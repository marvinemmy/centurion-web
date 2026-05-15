<?php
declare(strict_types=1);

/**
 * Centurion Frontend Checks — layer 3 (optional, off by default).
 * Enabled via WP option: centurion_quality_check_frontend = true.
 *
 * Makes real HTTP requests to the live site — slower (~1-3s per check).
 */
class Centurion_Frontend_Checks {

    const LAYER   = 'frontend';
    const TIMEOUT = 10;

    private int   $course_id;
    private string $course_url;
    private Centurion_Quality_Report $report;

    public function __construct(int $course_id) {
        $this->course_id  = $course_id;
        $this->course_url = (string) get_permalink($course_id);
    }

    public function run(Centurion_Quality_Report $report): void {
        $this->report = $report;

        if (!get_option('centurion_quality_check_frontend', false)) {
            // Layer disabled — skip silently (no pass/fail logged)
            return;
        }
        if (!$this->course_url) {
            $report->fail('course_page_returns_200', self::LAYER, 'WARNING',
                "Could not resolve permalink for course {$this->course_id}");
            return;
        }

        $checks = [
            'course_page_returns_200',
            'course_page_lesson_count_matches',
            'quizzes_dont_show_zero_questions',
        ];

        foreach ($checks as $check) {
            if ($report->is_disabled($check)) continue;
            try {
                $this->$check();
            } catch (Throwable $e) {
                error_log("[Centurion Quality] Frontend-check '{$check}' threw: " . $e->getMessage());
                $report->fail($check, self::LAYER, 'WARNING',
                    "Check threw an exception: " . $e->getMessage());
            }
        }
    }

    // ── Checks ────────────────────────────────────────────────────────────────

    private function course_page_returns_200(): void {
        $response = wp_remote_get($this->course_url, [
            'timeout'    => self::TIMEOUT,
            'user-agent' => 'CenturionQualityBot/1.0',
            'sslverify'  => false,
        ]);

        if (is_wp_error($response)) {
            $this->report->fail('course_page_returns_200', self::LAYER, 'WARNING',
                "HTTP request failed: " . $response->get_error_message(),
                'Check the permalink and server reachability',
                "url:{$this->course_url}");
            return;
        }

        $code = (int) wp_remote_retrieve_response_code($response);
        if ($code !== 200) {
            $this->report->fail('course_page_returns_200', self::LAYER, 'WARNING',
                "Course page returned HTTP {$code} (expected 200)",
                'Check WordPress permalink settings and page visibility',
                "url:{$this->course_url}");
        } else {
            $this->report->pass('course_page_returns_200', self::LAYER, 'WARNING',
                "Course page returns 200 OK");
        }
    }

    private function course_page_lesson_count_matches(): void {
        $response = wp_remote_get($this->course_url, [
            'timeout'    => self::TIMEOUT,
            'user-agent' => 'CenturionQualityBot/1.0',
            'sslverify'  => false,
        ]);

        if (is_wp_error($response)) return; // already failed in course_page_returns_200

        $code = (int) wp_remote_retrieve_response_code($response);
        if ($code !== 200) return;

        $html = wp_remote_retrieve_body($response);

        // Count <a href="...lesson..."> links in the curriculum listing
        preg_match_all('/<a[^>]+href=["\'][^"\']*\/lesson\/[^"\']*["\']/i', $html, $matches);
        $found_on_page = count($matches[0]);

        // Expected lesson count from DB
        global $wpdb;
        $expected = (int) $wpdb->get_var(
            $wpdb->prepare(
                "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type='lp_lesson' AND post_parent=%d AND post_status='publish'",
                $this->course_id
            )
        );

        if ($expected > 0 && $found_on_page === 0) {
            $this->report->fail('course_page_lesson_count_matches', self::LAYER, 'WARNING',
                "No lesson links found on the course page (expected {$expected})",
                'Check if the curriculum is rendered by the active LP theme/template',
                "url:{$this->course_url}");
        } elseif ($expected > 0 && abs($found_on_page - $expected) > 2) {
            $this->report->fail('course_page_lesson_count_matches', self::LAYER, 'WARNING',
                "Course page shows {$found_on_page} lesson links but DB has {$expected} lessons (diff > 2)",
                'Check for LP caching or partial rendering issues');
        } else {
            $this->report->pass('course_page_lesson_count_matches', self::LAYER, 'WARNING',
                "Lesson count on page ({$found_on_page}) matches DB ({$expected})");
        }
    }

    private function quizzes_dont_show_zero_questions(): void {
        global $wpdb;
        $tables = centurion_lp_tables();

        $quiz_ids = $wpdb->get_col(
            $wpdb->prepare(
                "SELECT ID FROM {$wpdb->posts} WHERE post_type='lp_quiz' AND post_parent=%d AND post_status='publish'",
                $this->course_id
            )
        );

        if (!$quiz_ids) {
            $this->report->pass('quizzes_dont_show_zero_questions', self::LAYER, 'BLOCKING',
                'No published quizzes to check');
            return;
        }

        $failures = [];
        // Sample up to 3 quizzes to keep latency reasonable
        foreach (array_slice($quiz_ids, 0, 3) as $qid) {
            $quiz_url = (string) get_permalink((int)$qid);
            if (!$quiz_url) continue;

            $resp = wp_remote_get($quiz_url, [
                'timeout'    => self::TIMEOUT,
                'user-agent' => 'CenturionQualityBot/1.0',
                'sslverify'  => false,
            ]);
            if (is_wp_error($resp)) continue;

            $body = wp_remote_retrieve_body($resp);
            if (stripos($body, '0 Questions') !== false || stripos($body, '0 Question') !== false) {
                $title = get_the_title((int)$qid) ?: "Quiz #{$qid}";
                $failures[] = "\"{$title}\" shows '0 Questions' on page";
            }
        }

        if ($failures) {
            $this->report->fail('quizzes_dont_show_zero_questions', self::LAYER, 'BLOCKING',
                implode('; ', $failures),
                'Questions may not be linked in learnpress_quiz_questions — check plugin v8.0+ is active',
                "course_id:{$this->course_id}");
        } else {
            $this->report->pass('quizzes_dont_show_zero_questions', self::LAYER, 'BLOCKING',
                "Sampled " . min(3, count($quiz_ids)) . " quiz page(s) — none show '0 Questions'");
        }
    }
}
