<?php
declare(strict_types=1);

// ── Value object for a single check result ────────────────────────────────────

class Centurion_Check_Result {

    public function __construct(
        public readonly string  $check,       // slug e.g. 'unique_section_titles'
        public readonly string  $layer,       // 'pre' | 'post' | 'frontend'
        public readonly bool    $passed,
        public readonly string  $severity,    // 'BLOCKING' | 'WARNING'
        public readonly string  $message,
        public readonly ?string $fix_hint = null,
        public readonly ?string $target   = null,  // e.g. 'quiz_id:4521'
    ) {}

    public function to_array(): array {
        $a = [
            'check'    => $this->check,
            'layer'    => $this->layer,
            'passed'   => $this->passed,
            'severity' => $this->severity,
            'message'  => $this->message,
        ];
        if ($this->fix_hint !== null) $a['fix_hint'] = $this->fix_hint;
        if ($this->target   !== null) $a['target']   = $this->target;
        return $a;
    }
}

// ── Quality report ────────────────────────────────────────────────────────────

class Centurion_Quality_Report {

    // Scoring weights
    const BLOCKING_PENALTY = 25;
    const WARNING_PENALTY  = 5;

    // Status thresholds
    const THRESHOLD_PUBLISH = 85;
    const THRESHOLD_DRAFT   = 60;

    public int    $score            = 100;
    public string $final_status     = 'publish';
    public int    $blocking_failures = 0;
    public int    $warning_failures  = 0;

    /** @var Centurion_Check_Result[] */
    private array $results = [];

    /** @var string[]  check slugs that are disabled via WP option */
    private array $disabled_checks;

    public function __construct() {
        $raw = get_option('centurion_quality_disabled_checks', []);
        $this->disabled_checks = is_array($raw) ? $raw : [];
    }

    // ── Building the report ───────────────────────────────────────────────────

    /**
     * Add a pre-computed result object.
     */
    public function add_result(Centurion_Check_Result $result): void {
        $this->results[] = $result;
    }

    /**
     * Shorthand: record a passed check.
     */
    public function pass(string $check, string $layer, string $severity, string $message): void {
        $this->add_result(new Centurion_Check_Result($check, $layer, true, $severity, $message));
    }

    /**
     * Shorthand: record a failed check.
     */
    public function fail(
        string  $check,
        string  $layer,
        string  $severity,
        string  $message,
        ?string $fix_hint = null,
        ?string $target   = null
    ): void {
        $this->add_result(new Centurion_Check_Result($check, $layer, false, $severity, $message, $fix_hint, $target));
    }

    /**
     * Return true if this check slug is disabled via the WP option.
     */
    public function is_disabled(string $check): bool {
        return in_array($check, $this->disabled_checks, true);
    }

    // ── Compute score + status ────────────────────────────────────────────────

    /**
     * Tally blocking / warning failures and derive score + final_status.
     * Call once after all checks have been added.
     */
    public function compute(): void {
        $blocking = 0;
        $warnings = 0;

        foreach ($this->results as $r) {
            if ($r->passed) continue;
            if ($r->severity === 'BLOCKING') $blocking++;
            else                             $warnings++;
        }

        $this->blocking_failures = $blocking;
        $this->warning_failures  = $warnings;

        $raw = 100 - ($blocking * self::BLOCKING_PENALTY) - ($warnings * self::WARNING_PENALTY);
        $this->score = max(0, $raw);

        if ($this->score >= self::THRESHOLD_PUBLISH)     $this->final_status = 'publish';
        elseif ($this->score >= self::THRESHOLD_DRAFT)   $this->final_status = 'draft';
        else                                              $this->final_status = 'rolled_back';
    }

    // ── Accessors ─────────────────────────────────────────────────────────────

    public function has_blocking_failures(): bool {
        return $this->blocking_failures > 0;
    }

    /** @return Centurion_Check_Result[] */
    public function get_failures(): array {
        return array_values(array_filter($this->results, fn($r) => !$r->passed));
    }

    /** @return Centurion_Check_Result[] only WARNING failures */
    public function get_warnings(): array {
        return array_values(array_filter(
            $this->results,
            fn($r) => !$r->passed && $r->severity === 'WARNING'
        ));
    }

    /** @return Centurion_Check_Result[] only BLOCKING failures */
    public function get_blocking(): array {
        return array_values(array_filter(
            $this->results,
            fn($r) => !$r->passed && $r->severity === 'BLOCKING'
        ));
    }

    /**
     * Per-layer summary: passed / blocking_failed / warnings counts.
     *
     * @return array<string, array{passed:int, blocking_failed:int, warnings:int}>
     */
    public function get_summary_by_layer(): array {
        $layers = ['pre' => [], 'post' => [], 'frontend' => []];
        foreach ($this->results as $r) {
            $l = $r->layer;
            if (!isset($layers[$l])) $layers[$l] = [];
            $layers[$l][] = $r;
        }
        $out = [];
        foreach ($layers as $name => $checks) {
            $out[$name] = [
                'passed'          => count(array_filter($checks, fn($r) => $r->passed)),
                'blocking_failed' => count(array_filter($checks, fn($r) => !$r->passed && $r->severity === 'BLOCKING')),
                'warnings'        => count(array_filter($checks, fn($r) => !$r->passed && $r->severity === 'WARNING')),
            ];
        }
        return $out;
    }

    // ── Serialisation ─────────────────────────────────────────────────────────

    /**
     * Full report as array (stored in report_json and returned by REST).
     */
    public function to_array(): array {
        $failures = array_map(fn($r) => $r->to_array(), $this->get_failures());
        $warnings = array_map(fn($r) => $r->to_array(), $this->get_warnings());

        return [
            'score'            => $this->score,
            'final_status'     => $this->final_status,
            'blocking_failures'=> $this->blocking_failures,
            'warning_failures' => $this->warning_failures,
            'summary'          => $this->get_summary_by_layer(),
            'failures'         => $failures,
            'warnings'         => $warnings,
            'all_results'      => array_map(fn($r) => $r->to_array(), $this->results),
        ];
    }

    /**
     * Lightweight REST response body (without all_results for brevity).
     */
    public function to_rest_response(int $course_id): array {
        $failures = array_map(fn($r) => $r->to_array(), $this->get_blocking());
        $warnings = array_map(fn($r) => $r->to_array(), $this->get_warnings());

        return [
            'course_id'    => $course_id,
            'score'        => $this->score,
            'final_status' => $this->final_status,
            'summary'      => $this->get_summary_by_layer(),
            'failures'     => $failures,
            'warnings'     => $warnings,
            'report_url'   => admin_url("admin.php?page=centurion-quality&course={$course_id}"),
        ];
    }
}
