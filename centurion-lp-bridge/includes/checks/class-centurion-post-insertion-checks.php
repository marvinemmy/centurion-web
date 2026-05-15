<?php
declare(strict_types=1);

/**
 * Centurion Post-Insertion Checks — validates the DB state AFTER all wp_insert_post calls.
 * Reads directly from LP4 custom tables to verify structural integrity.
 */
class Centurion_Post_Insertion_Checks {

    const LAYER = 'post';

    private int   $course_id;
    private array $original_payload;
    private Centurion_Quality_Report $report;

    public function __construct(int $course_id, array $original_payload = []) {
        $this->course_id       = $course_id;
        $this->original_payload = $original_payload;
    }

    public function run(Centurion_Quality_Report $report): void {
        $this->report = $report;

        $checks = [
            'course_post_exists',
            'sections_count_match',
            'section_items_count_match',
            'lessons_have_section_link',
            'quizzes_have_section_link',
            'quizzes_have_questions_linked',
            'questions_have_answers_in_table',
            'questions_have_one_correct_in_table',
            'thumbnail_attached',
            'categories_assigned',
            'seo_meta_present',
            'lp_curriculum_renders',
        ];

        foreach ($checks as $check) {
            if ($report->is_disabled($check)) continue;
            try {
                $this->$check();
            } catch (Throwable $e) {
                error_log("[Centurion Quality] Post-check '{$check}' threw: " . $e->getMessage());
                $report->fail($check, self::LAYER, 'BLOCKING',
                    "Check threw an exception: " . $e->getMessage());
            }
        }
    }

    // ── Checks ────────────────────────────────────────────────────────────────

    private function course_post_exists(): void {
        $post = get_post($this->course_id);
        if (!$post || $post->post_type !== 'lp_course') {
            $this->report->fail('course_post_exists', self::LAYER, 'BLOCKING',
                "Post {$this->course_id} does not exist or is not an lp_course",
                'Verify wp_insert_post succeeded and returned a valid ID',
                "course_id:{$this->course_id}");
            return;
        }
        if (!in_array($post->post_status, ['publish', 'draft'], true)) {
            $this->report->fail('course_post_exists', self::LAYER, 'BLOCKING',
                "Course {$this->course_id} has unexpected status: {$post->post_status}",
                "Expected 'publish' or 'draft'",
                "course_id:{$this->course_id}");
            return;
        }
        $this->report->pass('course_post_exists', self::LAYER, 'BLOCKING',
            "Course {$this->course_id} exists as lp_course ({$post->post_status})");
    }

    private function sections_count_match(): void {
        global $wpdb;
        $tables  = centurion_lp_tables();
        if (!$tables['sections']) {
            $this->report->fail('sections_count_match', self::LAYER, 'BLOCKING',
                'learnpress_sections table not found',
                'Ensure LearnPress 4.x is active and its tables exist');
            return;
        }

        $db_count  = (int) $wpdb->get_var(
            $wpdb->prepare("SELECT COUNT(*) FROM {$tables['sections']} WHERE section_course_id = %d", $this->course_id)
        );
        $expected  = count($this->original_payload['sections'] ?? []);

        if ($expected > 0 && $db_count !== $expected) {
            $this->report->fail('sections_count_match', self::LAYER, 'BLOCKING',
                "DB has {$db_count} sections but JSON had {$expected}",
                'Check for wp_insert errors on section inserts',
                "course_id:{$this->course_id}");
        } else {
            $this->report->pass('sections_count_match', self::LAYER, 'BLOCKING',
                "{$db_count} sections confirmed in learnpress_sections");
        }
    }

    private function section_items_count_match(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['sections'] || !$tables['section_items']) {
            $this->report->fail('section_items_count_match', self::LAYER, 'BLOCKING',
                'learnpress_section_items table not found');
            return;
        }

        $sec_ids = $wpdb->get_col(
            $wpdb->prepare("SELECT section_id FROM {$tables['sections']} WHERE section_course_id = %d", $this->course_id)
        );
        if (!$sec_ids) {
            $this->report->fail('section_items_count_match', self::LAYER, 'BLOCKING',
                'No sections found in DB — cannot count items');
            return;
        }

        $ph       = implode(',', array_fill(0, count($sec_ids), '%d'));
        $db_items = (int) $wpdb->get_var(
            $wpdb->prepare("SELECT COUNT(*) FROM {$tables['section_items']} WHERE section_id IN ({$ph})", ...$sec_ids)
        );

        // Expected: lessons + quizzes
        $expected_l = 0; $expected_q = 0;
        foreach ($this->original_payload['sections'] ?? [] as $sec) {
            $expected_l += count($sec['lessons'] ?? []);
            foreach ($sec['lessons'] ?? [] as $lesson) $expected_q += count($lesson['quizzes'] ?? []);
            $expected_q += count($sec['quizzes'] ?? []);
        }
        $expected = $expected_l + $expected_q;

        if ($expected > 0 && $db_items !== $expected) {
            $this->report->fail('section_items_count_match', self::LAYER, 'BLOCKING',
                "DB has {$db_items} section items but expected {$expected} (lessons:{$expected_l} + quizzes:{$expected_q})",
                'Check for insert failures in centurion_create_course loop');
        } else {
            $this->report->pass('section_items_count_match', self::LAYER, 'BLOCKING',
                "{$db_items} items confirmed in learnpress_section_items");
        }
    }

    private function lessons_have_section_link(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['section_items']) {
            $this->report->fail('lessons_have_section_link', self::LAYER, 'BLOCKING',
                'learnpress_section_items table not found');
            return;
        }

        $lesson_ids = $wpdb->get_col(
            $wpdb->prepare("SELECT ID FROM {$wpdb->posts} WHERE post_type='lp_lesson' AND post_parent=%d AND post_status!='trash'", $this->course_id)
        );
        if (!$lesson_ids) {
            $this->report->pass('lessons_have_section_link', self::LAYER, 'BLOCKING', 'No lp_lesson posts to check');
            return;
        }

        $ph      = implode(',', array_fill(0, count($lesson_ids), '%d'));
        $linked  = (int) $wpdb->get_var(
            $wpdb->prepare("SELECT COUNT(*) FROM {$tables['section_items']} WHERE item_id IN ({$ph}) AND item_type='lp_lesson'", ...$lesson_ids)
        );

        if ($linked < count($lesson_ids)) {
            $missing = count($lesson_ids) - $linked;
            $this->report->fail('lessons_have_section_link', self::LAYER, 'BLOCKING',
                "{$missing} lesson(s) are not linked in learnpress_section_items",
                'Insert missing rows into learnpress_section_items with item_type=lp_lesson',
                "course_id:{$this->course_id}");
        } else {
            $this->report->pass('lessons_have_section_link', self::LAYER, 'BLOCKING',
                "All {$linked} lessons are linked in learnpress_section_items");
        }
    }

    private function quizzes_have_section_link(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['section_items']) {
            $this->report->fail('quizzes_have_section_link', self::LAYER, 'BLOCKING',
                'learnpress_section_items table not found');
            return;
        }

        $quiz_ids = $wpdb->get_col(
            $wpdb->prepare("SELECT ID FROM {$wpdb->posts} WHERE post_type='lp_quiz' AND post_parent=%d AND post_status!='trash'", $this->course_id)
        );
        if (!$quiz_ids) {
            $this->report->pass('quizzes_have_section_link', self::LAYER, 'BLOCKING', 'No lp_quiz posts to check');
            return;
        }

        $ph     = implode(',', array_fill(0, count($quiz_ids), '%d'));
        $linked = (int) $wpdb->get_var(
            $wpdb->prepare("SELECT COUNT(*) FROM {$tables['section_items']} WHERE item_id IN ({$ph}) AND item_type='lp_quiz'", ...$quiz_ids)
        );

        if ($linked < count($quiz_ids)) {
            $missing = count($quiz_ids) - $linked;
            $this->report->fail('quizzes_have_section_link', self::LAYER, 'BLOCKING',
                "{$missing} quiz(zes) are not linked in learnpress_section_items",
                'Insert missing rows into learnpress_section_items with item_type=lp_quiz',
                "course_id:{$this->course_id}");
        } else {
            $this->report->pass('quizzes_have_section_link', self::LAYER, 'BLOCKING',
                "All {$linked} quizzes are linked in learnpress_section_items");
        }
    }

    private function quizzes_have_questions_linked(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['quiz_questions']) {
            $this->report->fail('quizzes_have_questions_linked', self::LAYER, 'BLOCKING',
                'learnpress_quiz_questions table not found — LP4 required');
            return;
        }

        $quiz_ids = $wpdb->get_col(
            $wpdb->prepare("SELECT ID FROM {$wpdb->posts} WHERE post_type='lp_quiz' AND post_parent=%d AND post_status!='trash'", $this->course_id)
        );
        if (!$quiz_ids) {
            $this->report->pass('quizzes_have_questions_linked', self::LAYER, 'BLOCKING', 'No quizzes to check');
            return;
        }

        $failures = [];
        foreach ($quiz_ids as $qid) {
            $count = (int) $wpdb->get_var(
                $wpdb->prepare("SELECT COUNT(*) FROM {$tables['quiz_questions']} WHERE quiz_id = %d", $qid)
            );
            if ($count < 3) {
                $title = get_the_title((int)$qid) ?: "Quiz #{$qid}";
                $failures[] = "\"{$title}\" (ID {$qid}): {$count} question(s)";
            }
        }

        if ($failures) {
            $this->report->fail('quizzes_have_questions_linked', self::LAYER, 'BLOCKING',
                count($failures) . " quiz(zes) have < 3 questions in learnpress_quiz_questions: "
                    . implode('; ', array_slice($failures, 0, 5)),
                'Insert missing rows into learnpress_quiz_questions (quiz_id, question_id, question_order)',
                'table:learnpress_quiz_questions');
        } else {
            $this->report->pass('quizzes_have_questions_linked', self::LAYER, 'BLOCKING',
                "All " . count($quiz_ids) . " quizzes have ≥ 3 questions in learnpress_quiz_questions");
        }
    }

    private function questions_have_answers_in_table(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['question_answers']) {
            $this->report->fail('questions_have_answers_in_table', self::LAYER, 'BLOCKING',
                'learnpress_question_answers table not found — LP4 required');
            return;
        }

        $q_ids = $wpdb->get_col(
            "SELECT q.ID FROM {$wpdb->posts} q
             INNER JOIN {$wpdb->posts} quiz ON quiz.ID = q.post_parent
             WHERE q.post_type = 'lp_question'
               AND quiz.post_type = 'lp_quiz'
               AND quiz.post_parent = {$this->course_id}
               AND q.post_status != 'trash'"
        );
        if (!$q_ids) {
            $this->report->pass('questions_have_answers_in_table', self::LAYER, 'BLOCKING', 'No questions to check');
            return;
        }

        $failures = [];
        foreach ($q_ids as $qid) {
            $count = (int) $wpdb->get_var(
                $wpdb->prepare("SELECT COUNT(*) FROM {$tables['question_answers']} WHERE question_id = %d", $qid)
            );
            if ($count < 2) {
                $title = get_the_title((int)$qid) ?: "Question #{$qid}";
                $failures[] = "\"{$title}\" (ID {$qid}): {$count} answer(s)";
            }
        }

        if ($failures) {
            $this->report->fail('questions_have_answers_in_table', self::LAYER, 'WARNING',
                count($failures) . " question(s) have < 2 answers in table: "
                    . implode('; ', array_slice($failures, 0, 5)),
                'Insert missing answer rows into learnpress_question_answers',
                'table:learnpress_question_answers');
        } else {
            $this->report->pass('questions_have_answers_in_table', self::LAYER, 'WARNING',
                "All " . count($q_ids) . " questions have ≥ 2 answers in learnpress_question_answers");
        }
    }

    private function questions_have_one_correct_in_table(): void {
        global $wpdb;
        $tables = centurion_lp_tables();
        if (!$tables['question_answers']) {
            $this->report->fail('questions_have_one_correct_in_table', self::LAYER, 'BLOCKING',
                'learnpress_question_answers table not found');
            return;
        }

        $has_is_true = centurion_qa_has_is_true();

        $q_ids = $wpdb->get_col(
            "SELECT q.ID FROM {$wpdb->posts} q
             INNER JOIN {$wpdb->posts} quiz ON quiz.ID = q.post_parent
             WHERE q.post_type = 'lp_question'
               AND quiz.post_type = 'lp_quiz'
               AND quiz.post_parent = {$this->course_id}
               AND q.post_status != 'trash'"
        );
        if (!$q_ids) {
            $this->report->pass('questions_have_one_correct_in_table', self::LAYER, 'BLOCKING', 'No questions to check');
            return;
        }

        $failures = [];
        foreach ($q_ids as $qid) {
            if ($has_is_true) {
                $correct = (int) $wpdb->get_var(
                    $wpdb->prepare("SELECT COUNT(*) FROM {$tables['question_answers']} WHERE question_id = %d AND is_true = 1", $qid)
                );
            } else {
                // Fallback: check post_meta _lp_question_answer for correctness
                $meta = get_post_meta((int)$qid, '_lp_question_answer', true);
                $correct = 0;
                if (is_array($meta)) {
                    foreach ($meta as $ans) { if (($ans['value'] ?? '') === 'true') $correct++; }
                }
            }

            if ($correct !== 1) {
                $title    = get_the_title((int)$qid) ?: "Question #{$qid}";
                $failures[] = "\"{$title}\" (ID {$qid}): {$correct} correct answer(s) (expected 1)";
            }
        }

        if ($failures) {
            $this->report->fail('questions_have_one_correct_in_table', self::LAYER, 'WARNING',
                count($failures) . " question(s) don't have exactly 1 correct answer: "
                    . implode('; ', array_slice($failures, 0, 5)),
                $has_is_true
                    ? 'Set is_true=1 on exactly one answer row per question in learnpress_question_answers'
                    : "Set value='true' on exactly one answer in _lp_question_answer post_meta");
        } else {
            $this->report->pass('questions_have_one_correct_in_table', self::LAYER, 'WARNING',
                "All " . count($q_ids) . " questions have exactly 1 correct answer");
        }
    }

    private function thumbnail_attached(): void {
        $tid = (int) get_post_thumbnail_id($this->course_id);
        if (!$tid) {
            $this->report->fail('thumbnail_attached', self::LAYER, 'WARNING',
                "Course {$this->course_id} has no featured image",
                'Upload a thumbnail via thumbnail_url in the payload');
        } else {
            $this->report->pass('thumbnail_attached', self::LAYER, 'WARNING',
                "Thumbnail attached (attachment ID {$tid})");
        }
    }

    private function categories_assigned(): void {
        $terms = wp_get_object_terms($this->course_id, 'course_category', ['fields' => 'ids']);
        if (is_wp_error($terms) || count($terms) === 0) {
            $this->report->fail('categories_assigned', self::LAYER, 'WARNING',
                'No course_category term assigned',
                'Add at least one category in the categories array of the payload');
        } else {
            $this->report->pass('categories_assigned', self::LAYER, 'WARNING',
                count($terms) . " category term(s) assigned");
        }
    }

    private function seo_meta_present(): void {
        $yoast = (string) get_post_meta($this->course_id, '_yoast_wpseo_metadesc', true);
        $rank  = (string) get_post_meta($this->course_id, 'rank_math_description', true);
        if (!$yoast && !$rank) {
            $this->report->fail('seo_meta_present', self::LAYER, 'WARNING',
                'Neither Yoast nor RankMath meta description found',
                'Provide meta_description in the payload');
        } else {
            $plugin = $yoast ? 'Yoast' : 'RankMath';
            $this->report->pass('seo_meta_present', self::LAYER, 'WARNING',
                "SEO meta description present ({$plugin})");
        }
    }

    private function lp_curriculum_renders(): void {
        if (!function_exists('learn_press_get_course')) {
            $this->report->fail('lp_curriculum_renders', self::LAYER, 'BLOCKING',
                'learn_press_get_course() function not found — LearnPress not active');
            return;
        }
        try {
            $course = learn_press_get_course($this->course_id);
            if (!$course) {
                $this->report->fail('lp_curriculum_renders', self::LAYER, 'BLOCKING',
                    "learn_press_get_course({$this->course_id}) returned null/false",
                    'Ensure the course post exists and LearnPress is installed');
                return;
            }
            $curriculum = $course->get_curriculum();
            if (empty($curriculum)) {
                $this->report->fail('lp_curriculum_renders', self::LAYER, 'BLOCKING',
                    'get_curriculum() returned an empty array — sections/items not linked',
                    'Check learnpress_sections and learnpress_section_items inserts',
                    "course_id:{$this->course_id}");
            } else {
                $this->report->pass('lp_curriculum_renders', self::LAYER, 'BLOCKING',
                    "get_curriculum() returned " . count($curriculum) . " section(s)");
            }
        } catch (Throwable $e) {
            $this->report->fail('lp_curriculum_renders', self::LAYER, 'BLOCKING',
                'get_curriculum() threw: ' . $e->getMessage(),
                'Investigate LP internal error for course ' . $this->course_id);
        }
    }
}
