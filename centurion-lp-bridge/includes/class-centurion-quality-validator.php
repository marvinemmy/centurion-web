<?php
declare(strict_types=1);

/**
 * Centurion Quality Validator — orchestrates all 3 check layers.
 *
 * Usage (inside centurion_create_course after inserts):
 *   $validator = new Centurion_Quality_Validator($course_id);
 *   $validator->set_original_payload($data);
 *   $report = $validator->run(['pre', 'post']);
 */
class Centurion_Quality_Validator {

    private int   $course_id;
    private array $original_payload = [];

    public function __construct(int $course_id) {
        $this->course_id = $course_id;
    }

    public function set_original_payload(array $data): void {
        $this->original_payload = $data;
    }

    /**
     * Run the requested layers and return a computed report.
     *
     * @param list<'pre'|'post'|'frontend'> $layers
     */
    public function run(array $layers = ['pre', 'post']): Centurion_Quality_Report {
        $report = new Centurion_Quality_Report();

        if (in_array('pre', $layers, true) && !empty($this->original_payload)) {
            $pre = new Centurion_Pre_Insertion_Checks($this->original_payload);
            $pre->run($report);
        }

        if (in_array('post', $layers, true)) {
            $post = new Centurion_Post_Insertion_Checks($this->course_id, $this->original_payload);
            $post->run($report);
        }

        if (in_array('frontend', $layers, true)) {
            // Centurion_Frontend_Checks self-aborts when option is false
            $front = new Centurion_Frontend_Checks($this->course_id);
            $front->run($report);
        }

        $report->compute();
        return $report;
    }

    /**
     * Convenience: run only pre-insertion checks on a payload (no course_id needed).
     */
    public static function validate_payload(array $data): Centurion_Quality_Report {
        $report = new Centurion_Quality_Report();
        $pre    = new Centurion_Pre_Insertion_Checks($data);
        $pre->run($report);
        $report->compute();
        return $report;
    }
}

// ── Course rollback ───────────────────────────────────────────────────────────

/**
 * Hard-delete a course and ALL its LP4 data from every relevant table.
 * Called when quality score < 60 (score = 'rolled_back').
 */
function centurion_rollback_course(int $course_id): void {
    global $wpdb;
    $tables = centurion_lp_tables();

    // 1. Clean LP4 section tables
    if ($tables['sections']) {
        $sec_ids = $wpdb->get_col(
            $wpdb->prepare("SELECT section_id FROM {$tables['sections']} WHERE section_course_id = %d", $course_id)
        );
        if ($sec_ids && $tables['section_items']) {
            $ph = implode(',', array_fill(0, count($sec_ids), '%d'));
            $wpdb->query($wpdb->prepare("DELETE FROM {$tables['section_items']} WHERE section_id IN ({$ph})", ...$sec_ids));
        }
        $wpdb->query($wpdb->prepare("DELETE FROM {$tables['sections']} WHERE section_course_id = %d", $course_id));
    }

    // 2. Clean lesson/quiz children and LP4 question tables
    $children = get_posts([
        'post_type'      => ['lp_lesson', 'lp_quiz'],
        'post_parent'    => $course_id,
        'posts_per_page' => -1,
        'post_status'    => 'any',
    ]);
    foreach ($children as $child) {
        if ($child->post_type === 'lp_quiz') {
            if ($tables['quiz_questions'])
                $wpdb->delete($tables['quiz_questions'], ['quiz_id' => $child->ID], ['%d']);

            $questions = get_posts([
                'post_type'      => 'lp_question',
                'post_parent'    => $child->ID,
                'posts_per_page' => -1,
                'post_status'    => 'any',
            ]);
            foreach ($questions as $q) {
                if ($tables['question_answers'])
                    $wpdb->delete($tables['question_answers'], ['question_id' => $q->ID], ['%d']);
                wp_delete_post($q->ID, true);
            }
        }
        wp_delete_post($child->ID, true);
    }

    // 3. Delete the course post itself
    wp_delete_post($course_id, true);

    // 4. Remove quality reports for this course
    if (class_exists('Centurion_Quality_DB')) {
        Centurion_Quality_DB::delete_reports_for_course($course_id);
    }

    error_log("[Centurion Quality] Rolled back course {$course_id} — all LP4 data deleted");
}
