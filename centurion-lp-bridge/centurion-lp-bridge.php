<?php
/*
Plugin Name: Centurion LP REST Bridge
Description: REST API bridge for LearnPress 4.x + Marcus Vance design system (dark/gold theme, LP/WooCommerce CSS, nav/footer injection, push notifications, geo-detection).
Version: 11.1.0
Author: Centurion AI
Update URI: https://github.com/CENTURION-OWNER/centurion-lp-bridge
*/

// ── Auto-update via Plugin Update Checker (GitHub releases) ──────────────────
require_once __DIR__ . '/vendor/plugin-update-checker/plugin-update-checker.php';
use YahnisElsts\PluginUpdateChecker\v5\PucFactory;

$centurionUpdater = PucFactory::buildUpdateChecker(
    'https://github.com/CENTURION-OWNER/centurion-lp-bridge/',
    __FILE__,
    'centurion-lp-bridge'
);
if (defined('CENTURION_GITHUB_TOKEN') && CENTURION_GITHUB_TOKEN) {
    $centurionUpdater->setAuthentication(CENTURION_GITHUB_TOKEN);
}
$centurionUpdater->getVcsApi()->enableReleaseAssets();

// Auto-update without manual click
add_filter('auto_update_plugin', function ($update, $item) {
    return (isset($item->slug) && $item->slug === 'centurion-lp-bridge') ? true : $update;
}, 10, 2);

// Telegram notification after update
add_action('upgrader_process_complete', function ($upgrader, $options) {
    if (($options['type'] ?? '') !== 'plugin') return;
    foreach ((array)($options['plugins'] ?? []) as $plugin) {
        if (!str_contains($plugin, 'centurion-lp-bridge')) continue;
        $data    = get_plugin_data(WP_PLUGIN_DIR . '/' . $plugin);
        $version = $data['Version'] ?? '?';
        $token   = defined('TELEGRAM_BOT_TOKEN') ? TELEGRAM_BOT_TOKEN : '';
        $chat    = defined('TELEGRAM_CHAT_ID')   ? TELEGRAM_CHAT_ID   : '';
        if ($token && $chat) {
            wp_remote_post("https://api.telegram.org/bot{$token}/sendMessage", [
                'body' => [
                    'chat_id'    => $chat,
                    'text'       => "✅ <b>Centurion LP Bridge</b> mis à jour → <b>v{$version}</b> (auto-update WordPress)",
                    'parse_mode' => 'HTML',
                ],
                'timeout' => 10,
            ]);
        }
        break;
    }
}, 10, 2);

// ── Security hardening (applied automatically on every request) ───────────────
add_filter('xmlrpc_enabled', '__return_false');

add_action('send_headers', function() {
    if (!headers_sent()) {
        header('X-Frame-Options: SAMEORIGIN');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Permissions-Policy: geolocation=(), camera=(), microphone=()');
        if (is_ssl()) {
            header('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload');
        }
    }
});

// Hide user list from public REST API
add_filter('rest_endpoints', function($endpoints) {
    if (!is_user_logged_in()) {
        unset($endpoints['/wp/v2/users'], $endpoints['/wp/v2/users/(?P<id>[\d]+)']);
    }
    return $endpoints;
});

// Remove users from wp-sitemap
add_filter('wp_sitemaps_add_provider', function($provider, $name) {
    return ($name === 'users') ? false : $provider;
}, 10, 2);

// Force HTTPS for site URL / home (fixes HTTP → HTTPS mismatch)
add_filter('option_siteurl', 'centurion_force_https');
add_filter('option_home',    'centurion_force_https');
function centurion_force_https(string $url): string {
    return str_starts_with($url, 'http://') ? 'https://' . substr($url, 7) : $url;
}

// Close comments on lp_course CPT by default
add_filter('get_default_comment_status', function($status, $post_type) {
    return in_array($post_type, ['lp_course', 'lp_quiz', 'lp_lesson', 'lp_question'], true) ? 'closed' : $status;
}, 10, 2);

// ── Expose LP CPTs via REST ───────────────────────────────────────────────────
add_action('init', function() {
    global $wp_post_types;
    foreach (['lp_course','lp_lesson','lp_quiz','lp_question'] as $cpt) {
        if (!empty($wp_post_types[$cpt])) {
            $wp_post_types[$cpt]->show_in_rest = true;
            $wp_post_types[$cpt]->rest_base = $cpt;
            $wp_post_types[$cpt]->rest_controller_class = 'WP_REST_Posts_Controller';
        }
    }
}, 20);

// ── Register REST routes ──────────────────────────────────────────────────────
add_action('rest_api_init', function() {
    foreach ([
        ['centurion/v1', '/create-course',    'POST', 'centurion_create_course'],
        ['centurion/v1', '/update-course',    'POST', 'centurion_update_course'],
        ['centurion/v1', '/delete-migrated',  'POST', 'centurion_delete_migrated'],
        ['centurion/v1', '/validate-course',  'POST', 'centurion_rest_validate_course'],
        ['centurion/v1', '/revalidate-all',   'POST', 'centurion_rest_revalidate_all'],
    ] as [$ns, $route, $method, $cb]) {
        register_rest_route($ns, $route, ['methods' => $method, 'callback' => $cb, 'permission_callback' => 'centurion_check_api_key']);
    }
    register_rest_route('centurion/v1', '/ping', [
        'methods'             => 'GET',
        'callback'            => function() { return ['ok' => true, 'version' => '10.0', 'tables' => array_filter(centurion_lp_tables()), 'quality_enabled' => (bool)get_option('centurion_quality_enabled', true)]; },
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('centurion/v1', '/setup-site', [
        'methods'             => 'POST',
        'callback'            => 'centurion_setup_site',
        'permission_callback' => 'centurion_check_api_key',
    ]);
    register_rest_route('centurion/v1', '/quality-report/(?P<course_id>\d+)', [
        'methods'             => 'GET',
        'callback'            => 'centurion_rest_quality_report',
        'permission_callback' => 'centurion_check_api_key',
        'args'                => ['course_id' => ['required' => true, 'validate_callback' => fn($v) => is_numeric($v)]],
    ]);
});

// ── API key ───────────────────────────────────────────────────────────────────
function centurion_check_api_key($request) {
    $key    = get_option('centurion_lp_api_key', '');
    $header = $request->get_header('X-Centurion-Key') ?: $request->get_header('x_centurion_key') ?: '';
    if (!$key || !$header) return new WP_Error('unauthorized', 'Missing API key', ['status' => 401]);
    if (!hash_equals($key, $header)) return new WP_Error('forbidden', 'Invalid API key', ['status' => 403]);
    return true;
}

// ── LP4 table registry ────────────────────────────────────────────────────────
function centurion_lp_tables(): array {
    static $cache = null;
    if ($cache !== null) return $cache;
    global $wpdb;
    $p       = $wpdb->prefix;
    $all     = $wpdb->get_col("SHOW TABLES LIKE '{$p}learnpress%'");
    $has     = fn($t) => in_array("{$p}{$t}", $all) ? "{$p}{$t}" : null;
    $cache   = [
        'sections'         => $has('learnpress_sections'),
        'section_items'    => $has('learnpress_section_items'),
        'quiz_questions'   => $has('learnpress_quiz_questions'),
        'question_answers' => $has('learnpress_question_answers') ?? $has('learnpress_question_answermeta'),
    ];
    return $cache;
}

// Detect columns of question_answers table (varies by LP4 minor version)
function centurion_qa_has_is_true(): bool {
    static $result = null;
    if ($result !== null) return $result;
    $tables = centurion_lp_tables();
    if (!$tables['question_answers']) { $result = false; return $result; }
    global $wpdb;
    $cols   = $wpdb->get_col("DESCRIBE {$tables['question_answers']}", 0);
    $result = in_array('is_true', $cols);
    return $result;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function centurion_sanitize_string_array(array $arr): array {
    return array_values(array_filter(array_map('sanitize_text_field', $arr)));
}

function centurion_assign_terms(int $post_id, array $names, string $taxonomy): void {
    if (empty($names) || !taxonomy_exists($taxonomy)) return;
    $ids = [];
    foreach ($names as $n) {
        $n    = trim($n);
        if (!$n) continue;
        $term = term_exists($n, $taxonomy);
        if (!$term || is_wp_error($term)) $term = wp_insert_term($n, $taxonomy);
        if (!is_wp_error($term)) $ids[] = is_array($term) ? (int)$term['term_id'] : (int)$term;
    }
    if ($ids) wp_set_object_terms($post_id, $ids, $taxonomy, false);
}

// ── Build answer array (post-meta compat format) ──────────────────────────────
function centurion_build_answers(array $q): array {
    if (isset($q['options']) && is_array($q['options'])) {
        $correct = (string)($q['correct_answer'] ?? '');
        return array_map(fn($opt) => [
            'title' => sanitize_text_field((string)$opt),
            'value' => ((string)$opt === $correct) ? 'true' : 'false',
        ], $q['options']);
    }
    // Old a/b/c format
    return [
        ['title' => sanitize_text_field($q['a'] ?? 'A'), 'value' => ($q['correct'] ?? '') === 'A' ? 'true' : 'false'],
        ['title' => sanitize_text_field($q['b'] ?? 'B'), 'value' => ($q['correct'] ?? '') === 'B' ? 'true' : 'false'],
        ['title' => sanitize_text_field($q['c'] ?? 'C'), 'value' => ($q['correct'] ?? '') === 'C' ? 'true' : 'false'],
    ];
}

// ── Create quiz + questions + link via LP4 tables ─────────────────────────────
function centurion_create_quiz(array $quiz_data, int $course_id, int $lp_sec_id): int {
    global $wpdb;
    $tables = centurion_lp_tables();

    $quiz_title = wp_kses_post($quiz_data['quiz_title'] ?? $quiz_data['title'] ?? 'Quiz');
    $quiz_desc  = wp_kses_post($quiz_data['quiz_description'] ?? $quiz_data['description'] ?? '');

    $quiz_id = wp_insert_post([
        'post_title'     => $quiz_title,
        'post_content'   => $quiz_desc,
        'post_status'    => 'publish',
        'post_type'      => 'lp_quiz',
        'post_parent'    => $course_id,
        'post_author'    => 1,
        'comment_status' => 'closed',
    ], true);
    if (is_wp_error($quiz_id) || !$quiz_id) return 0;

    update_post_meta($quiz_id, '_lp_course_id',        (string)$course_id);
    update_post_meta($quiz_id, '_lp_section_id',       (string)$lp_sec_id);
    update_post_meta($quiz_id, '_lp_passing_grade',    '80');
    update_post_meta($quiz_id, '_lp_retake_count',     '3');
    update_post_meta($quiz_id, '_lp_duration',         '0');
    update_post_meta($quiz_id, '_lp_instant_check',    'no');
    update_post_meta($quiz_id, '_lp_review_questions', 'yes');

    $q_order = 1;
    foreach ($quiz_data['questions'] ?? [] as $qd) {
        $q_title = wp_kses_post($qd['question_title'] ?? $qd['text'] ?? 'Question ' . $q_order);
        $q_desc  = wp_kses_post($qd['question_description'] ?? '');
        $q_type  = sanitize_text_field($qd['type'] ?? 'multiple_choice');

        $q_id = wp_insert_post([
            'post_title'     => $q_title,
            'post_content'   => $q_desc,
            'post_status'    => 'publish',
            'post_type'      => 'lp_question',
            'post_parent'    => $quiz_id,
            'post_author'    => 1,
            'comment_status' => 'closed',
        ], true);
        if (is_wp_error($q_id) || !$q_id) continue;

        // Set question type (true_or_false, multiple_choice, etc.)
        update_post_meta($q_id, '_lp_quiz_id',        (string)$quiz_id);
        update_post_meta($q_id, '_lp_question_type',  $q_type);
        update_post_meta($q_id, '_lp_question_mark',  '1');
        update_post_meta($q_id, '_lp_question_order', (string)$q_order);

        $answers = centurion_build_answers($qd);

        // Store answers in post meta (LP3 compat + some LP4 themes read this)
        update_post_meta($q_id, '_lp_question_answer', $answers);

        // Store answers in LP4 table (learnpress_question_answers)
        if ($tables['question_answers']) {
            $has_is_true = centurion_qa_has_is_true();
            foreach ($answers as $ai => $ans) {
                $row = [
                    'question_id' => $q_id,
                    'title'       => $ans['title'],
                    'value'       => $ans['title'],
                    'order'       => $ai + 1,
                ];
                $fmt = ['%d', '%s', '%s', '%d'];
                if ($has_is_true) {
                    $row['is_true'] = $ans['value'] === 'true' ? 1 : 0;
                    $fmt[]          = '%d';
                }
                if (false === $wpdb->insert($tables['question_answers'], $row, $fmt)) {
                    error_log('[Centurion] QA insert failed q=' . $q_id . ' ans=' . $ai . ': ' . $wpdb->last_error);
                }
            }
        }

        // Link question to quiz via LP4 table (learnpress_quiz_questions)
        if ($tables['quiz_questions']) {
            $wpdb->insert($tables['quiz_questions'], [
                'quiz_id'        => $quiz_id,
                'question_id'    => $q_id,
                'question_order' => $q_order,
            ], ['%d', '%d', '%d']);
        }

        $q_order++;
    }

    return $quiz_id;
}

// ── Course creation ───────────────────────────────────────────────────────────
function centurion_create_course($request) {
    global $wpdb;

    $data = $request->get_json_params();
    $course_title = $data['title'] ?? $data['course_title'] ?? null;
    if (!$data || !$course_title) {
        return new WP_Error('bad_request', 'Missing course title', ['status' => 400]);
    }

    // Verify LP4 tables exist
    $tables = centurion_lp_tables();
    if (!$tables['sections'] || !$tables['section_items']) {
        return new WP_Error('lp_missing', 'LearnPress 4 tables not found — is LearnPress active?', ['status' => 500]);
    }

    // ── Pre-insertion quality checks ──────────────────────────────────────────
    $quality_enabled = (bool) get_option('centurion_quality_enabled', true);
    if ($quality_enabled && class_exists('Centurion_Quality_Validator')) {
        try {
            $pre_report = Centurion_Quality_Validator::validate_payload($data);
            if ($pre_report->has_blocking_failures()) {
                return new WP_Error('pre_validation_failed',
                    'JSON payload failed quality checks — ' . $pre_report->blocking_failures . ' blocking failure(s)',
                    ['status' => 400, 'failures' => array_map(fn($r) => $r->to_array(), $pre_report->get_blocking())]
                );
            }
        } catch (Throwable $e) {
            error_log('[Centurion] Pre-quality-check error: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
        }
    }

    $price     = sanitize_text_field($data['price']       ?? '0');
    $slug      = sanitize_title($data['slug']             ?? '');
    $source_id = intval($data['source_id']                ?? 0);
    $sections  = $data['sections']                        ?? [];
    $thumb_url = esc_url_raw($data['thumbnail_url']       ?? '');
    $excerpt   = sanitize_textarea_field($data['excerpt'] ?? '');
    $level     = sanitize_text_field($data['level']       ?? 'all');
    $duration  = sanitize_text_field($data['duration']    ?? '0');
    $fake_s    = intval($data['fake_students']            ?? 0);

    $target_audience = is_array($data['target_audience'] ?? null) ? centurion_sanitize_string_array($data['target_audience']) : [];
    $requirements    = is_array($data['requirements']    ?? null) ? centurion_sanitize_string_array($data['requirements'])    : [];
    $key_features    = is_array($data['key_features']    ?? null) ? centurion_sanitize_string_array($data['key_features'])    : [];
    $faqs = [];
    foreach ($data['faqs'] ?? [] as $f) {
        if (!empty($f['question']) && !empty($f['answer']))
            $faqs[] = ['question' => sanitize_text_field($f['question']), 'answer' => sanitize_textarea_field($f['answer'])];
    }
    $tags          = is_array($data['tags']          ?? null) ? centurion_sanitize_string_array($data['tags'])          : [];
    $categories    = is_array($data['categories']    ?? null) ? centurion_sanitize_string_array($data['categories'])    : [];
    $announcements = [];
    foreach ($data['announcements'] ?? [] as $a) {
        if (!empty($a['title']))
            $announcements[] = ['title' => sanitize_text_field($a['title']), 'content' => sanitize_textarea_field($a['content'] ?? ''), 'date' => date('Y-m-d')];
    }

    // 1. Create lp_course post
    $course_id = wp_insert_post([
        'post_title'     => wp_kses_post($course_title),
        'post_content'   => wp_kses_post($data['description'] ?? $data['course_description'] ?? ''),
        'post_excerpt'   => $excerpt,
        'post_status'    => 'publish',
        'post_type'      => 'lp_course',
        'post_name'      => $slug ?: sanitize_title($course_title),
        'post_author'    => 1,
        'comment_status' => 'closed',
    ], true);

    if (is_wp_error($course_id)) {
        return new WP_Error('course_fail', $course_id->get_error_message(), ['status' => 500]);
    }

    // 2. Core LP meta
    foreach ([
        '_lp_price'                 => $price,
        '_lp_sale_price'            => '',
        '_lp_passing_condition'     => '80',
        '_lp_duration'              => $duration,
        '_lp_level'                 => $level,
        '_lp_block_expire_duration' => 'no',
        '_lp_allow_repurchase'      => 'no',
        '_lp_repurchase_action'     => 'reset-progress',
        '_lp_fake_students'         => (string)$fake_s,
        '_lp_max_students'          => '0',
        '_lp_retake_count'          => '3',
        '_lp_external_link'         => '',
        '_lp_featured'              => 'yes',
        '_lp_offline_course'        => 'no',
        '_lp_evaluation'            => 'evaluate_via_quizzes',
        '_migrated_from_rbc'        => (string)$source_id,
        '_source_slug'              => $slug,
        '_last_content_update'      => current_time('mysql'),
    ] as $k => $v) update_post_meta($course_id, $k, $v);

    if ($target_audience) update_post_meta($course_id, '_lp_target_audience', $target_audience);
    if ($requirements)    update_post_meta($course_id, '_lp_requirement',     $requirements);
    if ($key_features)    update_post_meta($course_id, '_lp_key_features',    $key_features);
    if ($faqs)            update_post_meta($course_id, '_lp_faqs',            $faqs);
    if ($announcements)   update_post_meta($course_id, '_lp_announcements',   $announcements);

    // 3. SEO meta
    $meta_desc = sanitize_text_field($data['meta_description'] ?? $excerpt);
    $seo_title = sanitize_text_field($data['seo_title']        ?? $course_title);
    $focus_kw  = sanitize_text_field($data['focus_keyword']    ?? '');
    foreach ([
        '_yoast_wpseo_metadesc'    => $meta_desc,
        '_yoast_wpseo_title'       => $seo_title,
        '_yoast_wpseo_focuskw'     => $focus_kw,
        'rank_math_description'    => $meta_desc,
        'rank_math_title'          => $seo_title,
        'rank_math_focus_keyword'  => $focus_kw,
    ] as $k => $v) update_post_meta($course_id, $k, $v);

    $fr = sanitize_textarea_field($data['featured_review'] ?? '');
    if ($fr) update_post_meta($course_id, '_lp_featured_review', $fr);

    // 4. Taxonomies + thumbnail
    centurion_assign_terms($course_id, $tags,       'course_tag');
    centurion_assign_terms($course_id, $categories, 'course_category');
    if ($thumb_url) {
        $tid = centurion_upload_thumbnail($thumb_url, $course_id);
        if ($tid) set_post_thumbnail($course_id, $tid);
    }

    // 5. Sections → learnpress_sections + learnpress_section_items
    $lp_sec_ids    = [];
    $total_lessons = 0;
    $total_quizzes = 0;
    $errors        = [];

    foreach ($sections as $si => $section) {
        $sec_title = wp_kses_post($section['section_title'] ?? $section['title'] ?? 'Section ' . ($si + 1));
        $sec_desc  = wp_kses_post($section['section_description'] ?? $section['description'] ?? '');

        $ok = $wpdb->insert($tables['sections'], [
            'section_course_id'   => $course_id,
            'section_name'        => $sec_title,
            'section_description' => $sec_desc,
            'section_order'       => $si + 1,
        ], ['%d', '%s', '%s', '%d']);

        if (!$ok) { $errors[] = "Section $si insert failed: " . $wpdb->last_error; continue; }
        $lp_sec_id = (int)$wpdb->insert_id;
        if (!$lp_sec_id) continue;
        $lp_sec_ids[] = $lp_sec_id;

        $item_order = 1;
        $is_first_lesson = true;

        foreach ($section['lessons'] ?? [] as $li => $lesson) {
            $les_title   = wp_kses_post($lesson['lesson_title']       ?? $lesson['title']   ?? 'Lesson ' . ($li + 1));
            $les_content = wp_kses_post($lesson['lesson_description'] ?? $lesson['content'] ?? '');

            $les_id = wp_insert_post([
                'post_title'   => $les_title,
                'post_content' => $les_content,
                'post_status'  => 'publish',
                'post_type'    => 'lp_lesson',
                'post_parent'  => $course_id,
            ], true);

            if (is_wp_error($les_id) || !$les_id) { $errors[] = "Lesson $li in section $si: " . (is_wp_error($les_id) ? $les_id->get_error_message() : 'returned 0'); continue; }

            update_post_meta($les_id, '_lp_course_id',   (string)$course_id);
            update_post_meta($les_id, '_lp_section_id',  (string)$lp_sec_id);
            update_post_meta($les_id, '_lp_lesson_type', 'text');
            // First lesson of each section is previewable
            if ($is_first_lesson) { update_post_meta($les_id, '_lp_preview', 'yes'); $is_first_lesson = false; }

            $wpdb->insert($tables['section_items'], [
                'section_id' => $lp_sec_id, 'item_id' => $les_id,
                'item_type'  => 'lp_lesson', 'item_order' => $item_order++,
            ], ['%d', '%d', '%s', '%d']);
            $total_lessons++;

            // Quizzes inside this lesson
            foreach ($lesson['quizzes'] ?? [] as $quiz_data) {
                $qid = centurion_create_quiz($quiz_data, $course_id, $lp_sec_id);
                if ($qid) {
                    $wpdb->insert($tables['section_items'], [
                        'section_id' => $lp_sec_id, 'item_id' => $qid,
                        'item_type'  => 'lp_quiz', 'item_order' => $item_order++,
                    ], ['%d', '%d', '%s', '%d']);
                    $total_quizzes++;
                }
            }
        }

        // Section-level quizzes (backward compat)
        foreach ($section['quizzes'] ?? [] as $quiz_data) {
            $qid = centurion_create_quiz($quiz_data, $course_id, $lp_sec_id);
            if ($qid) {
                $wpdb->insert($tables['section_items'], [
                    'section_id' => $lp_sec_id, 'item_id' => $qid,
                    'item_type'  => 'lp_quiz', 'item_order' => $item_order++,
                ], ['%d', '%d', '%s', '%d']);
                $total_quizzes++;
            }
        }
    }

    // 6. Course curriculum meta (for compat) + LP cache purge
    update_post_meta($course_id, '_lp_course_curriculum', $lp_sec_ids);
    clean_post_cache($course_id);
    if (class_exists('LP_Course_Cache')) {
        $lp_cache = LP_Course_Cache::instance();
        if (method_exists($lp_cache, 'clean_sections'))
            $lp_cache->clean_sections($course_id);
        if (method_exists($lp_cache, 'clean_total_items_course'))
            $lp_cache->clean_total_items_course($course_id);
    }
    do_action('learn-press/after-update-curriculum', $course_id);

    // ── Post-insertion quality checks + scoring ───────────────────────────────
    if ($quality_enabled && class_exists('Centurion_Quality_Validator')) {
        try {
            $validator = new Centurion_Quality_Validator($course_id);
            $validator->set_original_payload($data);
            $report = $validator->run(['post']); // pre already ran above; skip to avoid double-count

            if (class_exists('Centurion_Quality_DB')) {
                Centurion_Quality_DB::save_report($course_id, $report);
            }

            if ($report->score < 60) {
                $report_snapshot = $report->to_rest_response($course_id);
                centurion_rollback_course($course_id);
                return new WP_Error('quality_rejected',
                    "Course rejected — quality score {$report->score}/100 ({$report->blocking_failures} blocking failure(s))",
                    ['status' => 422, 'report' => $report_snapshot]
                );
            }

            if ($report->score < 85) {
                wp_update_post(['ID' => $course_id, 'post_status' => 'draft']);
            }

            return [
                'course_id'     => $course_id,
                'course_url'    => get_permalink($course_id),
                'quality_score' => $report->score,
                'final_status'  => get_post_status($course_id),
                'sections'      => count($lp_sec_ids),
                'lessons'       => $total_lessons,
                'quizzes'       => $total_quizzes,
                'errors'        => $errors,
                'report_url'    => admin_url("admin.php?page=centurion-quality&course={$course_id}"),
            ];
        } catch (Throwable $e) {
            error_log('[Centurion] Post-quality-check error: ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
            // Fall through to basic return — course was created successfully
        }
    }

    return [
        'course_id'  => $course_id,
        'course_url' => get_permalink($course_id),
        'sections'   => count($lp_sec_ids),
        'lessons'    => $total_lessons,
        'quizzes'    => $total_quizzes,
        'errors'     => $errors,
    ];
}

// ── Update course ─────────────────────────────────────────────────────────────
function centurion_update_course($request) {
    $data      = $request->get_json_params();
    $source_id = intval($data['source_id'] ?? 0);
    $course_id = intval($data['course_id'] ?? 0);
    if (!$course_id && $source_id) {
        $posts = get_posts(['post_type' => 'lp_course', 'meta_key' => '_migrated_from_rbc', 'meta_value' => (string)$source_id, 'posts_per_page' => 1, 'post_status' => 'any']);
        if (empty($posts)) return new WP_Error('not_found', "No course for source_id $source_id", ['status' => 404]);
        $course_id = $posts[0]->ID;
    }
    if (!$course_id) return new WP_Error('bad_request', 'course_id or source_id required', ['status' => 400]);
    $upd = [];
    if (isset($data['title']))       $upd['post_title']   = wp_kses_post($data['title']);
    if (isset($data['description'])) $upd['post_content'] = wp_kses_post($data['description']);
    if (isset($data['excerpt']))     $upd['post_excerpt'] = sanitize_textarea_field($data['excerpt']);
    if ($upd) { $upd['ID'] = $course_id; wp_update_post($upd); }
    $done = 0;
    foreach ($data['updated_lessons'] ?? [] as $lu) {
        $lid = intval($lu['lesson_id'] ?? 0);
        $p   = $lid ? get_post($lid) : null;
        if (!$p || $p->post_type !== 'lp_lesson') continue;
        wp_update_post(['ID' => $lid, 'post_content' => wp_kses_post($lu['content'] ?? $lu['lesson_description'] ?? $p->post_content), 'post_title' => wp_kses_post($lu['title'] ?? $lu['lesson_title'] ?? $p->post_title)]);
        $done++;
    }
    update_post_meta($course_id, '_last_content_update', current_time('mysql'));
    return ['course_id' => $course_id, 'updated_lessons' => $done, 'updated_at' => date('c')];
}

// ── Delete migrated courses ───────────────────────────────────────────────────
function centurion_delete_migrated($request) {
    global $wpdb;
    $data       = $request->get_json_params();
    $source_ids = $data['source_ids'] ?? [];
    $dry_run    = !empty($data['dry_run']);
    if (empty($source_ids) || !is_array($source_ids))
        return new WP_Error('bad_request', 'source_ids array required', ['status' => 400]);

    $tables  = centurion_lp_tables();
    $deleted = []; $not_found = [];

    foreach ($source_ids as $sid) {
        $posts = get_posts(['post_type' => 'lp_course', 'meta_key' => '_migrated_from_rbc', 'meta_value' => (string)intval($sid), 'posts_per_page' => 1, 'post_status' => 'any']);
        if (empty($posts)) { $not_found[] = $sid; continue; }
        $cid = $posts[0]->ID;

        if (!$dry_run) {
            // Clean LP4 section tables
            if ($tables['sections']) {
                $sec_ids = $wpdb->get_col($wpdb->prepare("SELECT section_id FROM {$tables['sections']} WHERE section_course_id = %d", $cid));
                if ($sec_ids && $tables['section_items']) {
                    $ph = implode(',', array_fill(0, count($sec_ids), '%d'));
                    $wpdb->query($wpdb->prepare("DELETE FROM {$tables['section_items']} WHERE section_id IN ($ph)", ...$sec_ids));
                }
                $wpdb->query($wpdb->prepare("DELETE FROM {$tables['sections']} WHERE section_course_id = %d", $cid));
            }
            // Delete lesson/quiz children and clean LP4 question tables
            foreach (get_posts(['post_type' => ['lp_lesson','lp_quiz'], 'post_parent' => $cid, 'posts_per_page' => -1, 'post_status' => 'any']) as $child) {
                if ($child->post_type === 'lp_quiz') {
                    if ($tables['quiz_questions'])
                        $wpdb->delete($tables['quiz_questions'], ['quiz_id' => $child->ID], ['%d']);
                    foreach (get_posts(['post_type' => 'lp_question', 'post_parent' => $child->ID, 'posts_per_page' => -1, 'post_status' => 'any']) as $q) {
                        if ($tables['question_answers'])
                            $wpdb->delete($tables['question_answers'], ['question_id' => $q->ID], ['%d']);
                        wp_delete_post($q->ID, true);
                    }
                }
                wp_delete_post($child->ID, true);
            }
            wp_delete_post($cid, true);
        }
        $deleted[] = ['source_id' => $sid, 'course_id' => $cid];
    }
    return ['dry_run' => $dry_run, 'deleted' => $deleted, 'not_found' => $not_found, 'count' => count($deleted)];
}

// ── Quality REST handlers ─────────────────────────────────────────────────────

function centurion_rest_validate_course($request) {
    $data      = $request->get_json_params();
    $course_id = intval($data['course_id'] ?? 0);
    $layers    = array_intersect((array)($data['layers'] ?? ['post']), ['pre', 'post', 'frontend']);
    $payload   = is_array($data['original_payload'] ?? null) ? $data['original_payload'] : [];

    if (!$course_id) return new WP_Error('bad_request', 'course_id required', ['status' => 400]);
    if (!get_post($course_id)) return new WP_Error('not_found', "Course {$course_id} not found", ['status' => 404]);

    $validator = new Centurion_Quality_Validator($course_id);
    if ($payload) $validator->set_original_payload($payload);
    $report = $validator->run(array_values($layers));

    Centurion_Quality_DB::save_report($course_id, $report);

    return rest_ensure_response($report->to_rest_response($course_id));
}

function centurion_rest_revalidate_all($request) {
    $data      = $request->get_json_params();
    $min_score = intval($data['min_score_filter'] ?? 0);
    $dry_run   = !empty($data['dry_run']);
    $time_limit = 25; // seconds
    $start      = time();

    // Get all migrated course IDs (lp_courses with _migrated_from_rbc meta)
    global $wpdb;
    $course_ids = $wpdb->get_col(
        "SELECT DISTINCT post_id FROM {$wpdb->postmeta}
         WHERE meta_key = '_migrated_from_rbc'
         AND post_id IN (
             SELECT ID FROM {$wpdb->posts} WHERE post_type='lp_course' AND post_status != 'trash'
         )"
    );

    if ($min_score > 0) {
        // Filter to courses whose latest report score <= min_score
        $reports = Centurion_Quality_DB::get_reports(['max_score' => $min_score, 'per_page' => 200]);
        $course_ids = array_intersect($course_ids, array_column($reports, 'course_id'));
    }

    $processed = 0; $updated = 0; $timed_out = false;
    foreach ($course_ids as $cid) {
        if ((time() - $start) >= $time_limit) { $timed_out = true; break; }
        $validator = new Centurion_Quality_Validator((int)$cid);
        $report    = $validator->run(['post']);
        $processed++;
        if ($dry_run) continue;
        Centurion_Quality_DB::save_report((int)$cid, $report);
        $status = get_post_status((int)$cid);
        $new_status = $report->score >= 85 ? 'publish' : ($report->score >= 60 ? 'draft' : 'draft');
        if ($new_status !== $status) { wp_update_post(['ID' => (int)$cid, 'post_status' => $new_status]); $updated++; }
    }

    return rest_ensure_response([
        'dry_run'        => $dry_run,
        'processed'      => $processed,
        'status_updated' => $updated,
        'total_in_pool'  => count($course_ids),
        'timed_out'      => $timed_out,
        'message'        => $timed_out ? 'Time limit reached — re-run to continue' : 'Done',
    ]);
}

function centurion_rest_quality_report($request) {
    $course_id = intval($request['course_id']);
    $row = Centurion_Quality_DB::get_latest_report($course_id);
    if (!$row) return new WP_Error('not_found', "No quality report for course {$course_id}", ['status' => 404]);
    return rest_ensure_response([
        'course_id'        => $course_id,
        'score'            => (int)$row['score'],
        'final_status'     => $row['final_status'],
        'blocking_failures'=> (int)$row['blocking_failures'],
        'warning_failures' => (int)$row['warning_failures'],
        'created_at'       => $row['created_at'],
        'report'           => $row['report'],
        'report_url'       => admin_url("admin.php?page=centurion-quality&course={$course_id}"),
    ]);
}

// ── Upload thumbnail ──────────────────────────────────────────────────────────
function centurion_upload_thumbnail($url, $post_id) {
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $tmp  = download_url($url, 30);
    if (is_wp_error($tmp)) return null;
    $ext  = pathinfo(parse_url($url, PHP_URL_PATH), PATHINFO_EXTENSION) ?: 'jpg';
    $id   = media_handle_sideload(['name' => "course-{$post_id}.{$ext}", 'tmp_name' => $tmp], $post_id);
    @unlink($tmp);
    return is_wp_error($id) ? null : $id;
}

// ── Site setup endpoint ───────────────────────────────────────────────────────
function centurion_setup_site(WP_REST_Request $req): WP_REST_Response {
    $dry = (bool)($req->get_param('dry_run') ?? false);
    $r   = [];

    // 1. Fix Site URL + Home to HTTPS
    foreach (['siteurl', 'home'] as $opt) {
        $v = get_option($opt, '');
        if (str_starts_with($v, 'http://')) {
            if (!$dry) update_option($opt, 'https://' . substr($v, 7));
            $r[$opt] = 'FIXED → https://';
        } else {
            $r[$opt] = 'OK';
        }
    }

    // 2. Set tagline if empty
    $tagline = get_option('blogdescription', '');
    if (!$tagline) {
        $new_tagline = 'Learn in-demand skills with expert-led online courses.';
        if (!$dry) update_option('blogdescription', $new_tagline);
        $r['tagline'] = 'SET: ' . $new_tagline;
    } else {
        $r['tagline'] = 'OK: ' . $tagline;
    }

    // 3. Create essential pages
    $pages = [
        'my-account'    => ['My Account',        '[learn_press_profile]'],
        'jobs'          => ['Missions & Jobs',    '[jobs]'],
        'submit-job'    => ['Submit a Mission',   '[submit_job_form]'],
        'job-dashboard' => ['Mission Dashboard',  '[job_dashboard]'],
        'privacy-policy'=> ['Privacy Policy',     '<!-- Add your privacy policy here -->'],
        'contact'       => ['Contact',            '<!-- Add your contact form here -->'],
    ];
    foreach ($pages as $slug => [$title, $content]) {
        $existing = get_page_by_path($slug, OBJECT, 'page');
        if ($existing) {
            $r["page_$slug"] = "EXISTS (ID:{$existing->ID})";
        } elseif ($dry) {
            $r["page_$slug"] = "WOULD CREATE: $title";
        } else {
            $id = wp_insert_post([
                'post_title'     => $title,
                'post_name'      => $slug,
                'post_content'   => $content,
                'post_status'    => 'publish',
                'post_type'      => 'page',
                'comment_status' => 'closed',
            ], true);
            $r["page_$slug"] = is_wp_error($id) ? 'ERROR: ' . $id->get_error_message() : "CREATED (ID:$id)";
        }
    }

    // 4. Link LP profile page
    if (!$dry) {
        $profile_page = get_page_by_path('my-account', OBJECT, 'page');
        if ($profile_page) {
            update_option('learn_press_profile_page_id', $profile_page->ID);
            $r['lp_profile_page'] = "SET → ID:{$profile_page->ID}";
        }
    }

    // 5. Configure WP Job Manager
    if (!$dry && function_exists('WP_Job_Manager')) {
        $jobs_page = get_page_by_path('jobs', OBJECT, 'page');
        $submit_page = get_page_by_path('submit-job', OBJECT, 'page');
        $dashboard_page = get_page_by_path('job-dashboard', OBJECT, 'page');
        if ($jobs_page)      update_option('job_manager_jobs_page_id', $jobs_page->ID);
        if ($submit_page)    update_option('job_manager_submit_job_form_page_id', $submit_page->ID);
        if ($dashboard_page) update_option('job_manager_job_dashboard_page_id', $dashboard_page->ID);
        update_option('job_manager_per_page', 20);
        update_option('job_manager_enable_categories', 1);
        update_option('job_manager_enable_types', 1);
        update_option('job_manager_submission_requires_approval', 1);
        $r['wpjm'] = 'CONFIGURED';
    }

    // 6. Create WP Job Manager job types
    if (!$dry && taxonomy_exists('job_listing_type')) {
        $types = ['Mission ponctuelle', 'Mission récurrente', 'Projet long', 'Urgence'];
        $created_types = [];
        foreach ($types as $t) {
            if (!get_term_by('name', $t, 'job_listing_type')) {
                wp_insert_term($t, 'job_listing_type');
                $created_types[] = $t;
            }
        }
        $r['job_types'] = $created_types ?: 'already exist';
    }

    // 7. Delete default "Hello world!" post
    if (!$dry) {
        $hello = get_posts(['title' => 'Hello world!', 'post_status' => 'any', 'post_type' => 'post', 'numberposts' => 5]);
        $deleted = [];
        foreach ($hello as $p) {
            wp_delete_post($p->ID, true);
            $deleted[] = $p->ID;
        }
        $r['deleted_hello_world'] = $deleted ?: 'not found';
    }

    // 8. Close comments on all existing lp_course posts
    if (!$dry) {
        global $wpdb;
        $updated = $wpdb->update($wpdb->posts, ['comment_status' => 'closed'], ['post_type' => 'lp_course', 'comment_status' => 'open'], ['%s'], ['%s', '%s']);
        $r['closed_course_comments'] = "$updated courses updated";
    }

    // 9. Block sensitive files via .htaccess (direct file write — no WP helpers needed)
    if (!$dry) {
        $htaccess = ABSPATH . '.htaccess';
        $block  = "\n# BEGIN CenturionSecurity\n";
        $block .= "<Files readme.html>\n  Order deny,allow\n  Deny from all\n</Files>\n";
        $block .= "<Files license.txt>\n  Order deny,allow\n  Deny from all\n</Files>\n";
        $block .= "# END CenturionSecurity\n";
        if (is_writable($htaccess)) {
            $current = file_get_contents($htaccess);
            if (strpos($current, 'CenturionSecurity') === false) {
                file_put_contents($htaccess, $block, FILE_APPEND | LOCK_EX);
                $r['htaccess'] = 'UPDATED';
            } else {
                $r['htaccess'] = 'ALREADY SET';
            }
        } else {
            $r['htaccess'] = 'NOT WRITABLE — add manually';
        }
    }

    // 10. Disable user enumeration via author archives
    if (!$dry) {
        // Already handled by REST filter above; also disable author archive redirect
        add_filter('author_rewrite_rules', '__return_empty_array');
        $r['author_enum'] = 'REST filter active, author archive disabled';
    }

    return new WP_REST_Response(['success' => true, 'dry_run' => $dry, 'version' => '10.0', 'results' => $r]);
}

// ── Autoload quality system ───────────────────────────────────────────────────
foreach ([
    'includes/class-centurion-quality-db.php',
    'includes/class-centurion-similarity.php',
    'includes/class-centurion-quality-report.php',
    'includes/class-centurion-quality-validator.php',
    'includes/checks/class-centurion-pre-insertion-checks.php',
    'includes/checks/class-centurion-post-insertion-checks.php',
    'includes/checks/class-centurion-frontend-checks.php',
    'admin/class-centurion-quality-admin.php',
] as $_centurion_file) {
    $p = __DIR__ . '/' . $_centurion_file;
    if (file_exists($p)) require_once $p;
}
unset($_centurion_file, $p);

// ── Activation ────────────────────────────────────────────────────────────────
register_activation_hook(__FILE__, function() {
    if (!get_option('centurion_lp_api_key')) update_option('centurion_lp_api_key', bin2hex(random_bytes(24)));
    if (class_exists('Centurion_Quality_DB')) Centurion_Quality_DB::install();
});

// Lazy schema upgrade on each load (safe — dbDelta is idempotent)
add_action('plugins_loaded', function() {
    if (class_exists('Centurion_Quality_DB') && Centurion_Quality_DB::needs_install()) {
        Centurion_Quality_DB::install();
    }
}, 5);

add_action('init', function() {
    if (!get_option('centurion_lp_api_key')) update_option('centurion_lp_api_key', bin2hex(random_bytes(24)));
}, 1);

add_action('admin_notices', function() {
    if (!current_user_can('manage_options')) return;
    $key = get_option('centurion_lp_api_key', '');
    if ($key) echo '<div class="notice notice-info is-dismissible"><p><strong>Centurion LP Bridge v10.0</strong> — API Key: <code>' . esc_html($key) . '</code> → Supabase secret <strong>CENTURION_LP_KEY</strong></p></div>';
});

// ╔══════════════════════════════════════════════════════════════════════════════╗
// ║  CENTURION v11 — MARCUS VANCE DESIGN SYSTEM                                ║
// ║  Favicon · Google Fonts · Unified CSS · Nav/Footer · Push · Geo             ║
// ╚══════════════════════════════════════════════════════════════════════════════╝

define('MV_LOGO_URL',  'https://marcusvance.com/wp-content/uploads/2026/05/marcus-vance-logo-transparent.png');
define('MV_SITE_URL',  'https://marcusvance.com');
define('MV_PLUGIN_VER', '11.0.0');

// ── Favicon & Meta ────────────────────────────────────────────────────────────
add_action('wp_head', function() {
    echo "\n<!-- Centurion v11: Favicon & Meta -->\n";
     = plugin_dir_url(__FILE__) . 'mv-favicon.jpg';
    echo '<link rel="icon" type="image/jpeg" sizes="32x32" href="' . esc_url() . '">' . "\n";
    echo '<link rel="icon" type="image/jpeg" sizes="192x192" href="' . esc_url() . '">' . "\n";
    echo '<link rel="apple-touch-icon" sizes="180x180" href="' . esc_url() . '">' . "\n";
    echo '<meta name="theme-color" content="#000000">' . "\n";
    echo '<meta name="msapplication-TileColor" content="#000000">' . "\n";
    // Open Graph default image
    if (!is_singular() || !has_post_thumbnail()) {
        echo '<meta property="og:image" content="' . MV_LOGO_URL . '">' . "\n";
        echo '<meta property="og:site_name" content="Marcus Vance">' . "\n";
    }
}, 1);

// ── Google Fonts ──────────────────────────────────────────────────────────────
add_action('wp_head', function() {
    if (!is_admin()) {
        echo '<link rel="preconnect" href="https://fonts.googleapis.com">' . "\n";
        echo '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' . "\n";
        echo '<link href="https://fonts.googleapis.com/css2?family=Sora:wght@200;300;400;600;700;800&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">' . "\n";
    }
}, 2);

// ── Enqueue unified CSS + JS ──────────────────────────────────────────────────
add_action('wp_enqueue_scripts', function() {
    wp_enqueue_style(
        'mv-unified',
        plugin_dir_url(__FILE__) . 'css/mv-unified.css',
        [],
        MV_PLUGIN_VER
    );
    wp_enqueue_script(
        'mv-push',
        plugin_dir_url(__FILE__) . 'js/mv-push.js',
        [],
        MV_PLUGIN_VER,
        true
    );
    wp_enqueue_script(
        'mv-geo',
        plugin_dir_url(__FILE__) . 'js/mv-geo.js',
        [],
        MV_PLUGIN_VER,
        true
    );
    wp_enqueue_script(
        'mv-notifications',
        plugin_dir_url(__FILE__) . 'js/mv-notifications.js',
        [],
        MV_PLUGIN_VER,
        true
    );
    // Localize push settings
    wp_localize_script('mv-push', 'mvPush', [
        'vapidPublicKey' => defined('MV_VAPID_PUBLIC') ? MV_VAPID_PUBLIC : '',
        'subscribeUrl'   => MV_SITE_URL . '/wp-json/centurion/v1/push-subscribe',
    ]);
});

// ── Service Worker registration (for push + offline) ─────────────────────────
add_action('wp_footer', function() {
    echo "\n<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('/mv-sw.js',{scope:'/'}).catch(function(){});}</script>\n";
}, 99);

// ── Push subscription REST endpoint ──────────────────────────────────────────
add_action('rest_api_init', function() {
    register_rest_route('centurion/v1', '/push-subscribe', [
        'methods'             => 'POST',
        'callback'            => function(WP_REST_Request $req) {
            $sub = $req->get_param('subscription');
            if (!$sub || !isset($sub['endpoint'])) return new WP_Error('invalid', 'Missing subscription', ['status' => 400]);
            $subs = get_option('mv_push_subscriptions', []);
            $endpoint = sanitize_text_field($sub['endpoint']);
            $subs[$endpoint] = $sub;
            update_option('mv_push_subscriptions', $subs, false);
            return ['ok' => true, 'count' => count($subs)];
        },
        'permission_callback' => '__return_true',
    ]);
});

// ── Determine if current page needs global nav/footer injection ───────────────
function centurion_needs_global_layout(): bool {
    if (is_admin()) return false;
    // Pages using wp:html custom blocks handle their own nav/footer
    // Inject on LP courses, WooCommerce, blog, archive, search, 404
    return (
        is_singular('lp_course') || is_singular('lp_lesson') ||
        is_singular('lp_quiz')   || is_post_type_archive('lp_course') ||
        is_woocommerce()         || is_cart() || is_checkout() ||
        is_home()                || is_archive() || is_search() ||
        is_404()                 || is_single()
    );
}

// ── Global Nav HTML (injected for LP/WooCommerce/Blog pages) ─────────────────
function centurion_nav_html(): string {
    return '
<nav id="mv-nav-global" aria-label="Navigation principale">
  <div class="nav-inner">
    <a href="/" class="nav-logo">
      <img src="' . MV_LOGO_URL . '" alt="Marcus Vance" height="40">
    </a>
    <div class="nav-links">
      <a href="/">Home</a>
      <a href="/formations/">Courses</a>
      <a href="/results/">Results</a>
      <a href="/blog/">Blog</a>
      <a href="/about/">About</a>
      <a href="/pricing/" class="nav-gold">Pricing</a>
      <a href="/formations/" class="nav-btn">START FREE &rarr;</a>
    </div>
    <button class="nav-hamburger" id="mvHam" aria-label="Menu" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>
</nav>
<div id="mv-mobile-nav" role="dialog" aria-label="Mobile navigation">
  <button style="position:absolute;top:24px;right:24px;background:none;border:none;color:#666;font-size:24px;cursor:pointer" id="mvMobClose">&times;</button>
  <a href="/">Home</a>
  <a href="/formations/">Courses</a>
  <a href="/results/">Results</a>
  <a href="/blog/">Blog</a>
  <a href="/about/">About</a>
  <a href="/pricing/">Pricing</a>
  <a href="/formations/" style="color:#C4963A">Start Now &rarr;</a>
</div>
<script>
(function(){
  var nav=document.getElementById("mv-nav-global"),h=document.getElementById("mvHam"),m=document.getElementById("mv-mobile-nav"),cl=document.getElementById("mvMobClose");
  if(nav) window.addEventListener("scroll",function(){nav.classList.toggle("scrolled",window.scrollY>40)},{passive:true});
  function toggle(){var o=m.classList.toggle("open");h&&h.setAttribute("aria-expanded",o);document.body.style.overflow=o?"hidden":"";}
  if(h) h.addEventListener("click",toggle);
  if(cl) cl.addEventListener("click",toggle);
  if(m) m.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){m.classList.remove("open");document.body.style.overflow="";});});
})();
</script>';
}

// ── Global Footer HTML ────────────────────────────────────────────────────────
function centurion_footer_html(): string {
    $year = date('Y');
    return '
<footer id="mv-footer-global">
  <div class="footer-grid">
    <div class="footer-brand">
      <img src="' . MV_LOGO_URL . '" alt="Marcus Vance" height="36">
      <p>Elite education for ambitious professionals. Expert-curated courses in business, marketing, finance, and personal development.</p>
      <p style="font-size:11px;color:#333;margin-top:8px">&copy; ' . $year . ' Lucky North Star LLC. All rights reserved.</p>
    </div>
    <div class="footer-col">
      <h4>Explore</h4>
      <a href="/">Home</a>
      <a href="/formations/">All Courses</a>
      <a href="/results/">Results</a>
      <a href="/blog/">Blog</a>
      <a href="/about/">About</a>
      <a href="/contact/">Contact</a>
    </div>
    <div class="footer-col">
      <h4>Categories</h4>
      <a href="/course-category/business/">Business</a>
      <a href="/course-category/marketing/">Marketing</a>
      <a href="/course-category/finance/">Finance</a>
      <a href="/course-category/entrepreneurship/">Entrepreneurship</a>
      <a href="/course-category/sales/">Sales</a>
      <a href="/courses/">All Courses &rarr;</a>
    </div>
    <div class="footer-col">
      <h4>Legal</h4>
      <a href="/privacy-policy/">Privacy Policy</a>
      <a href="/terms-of-service/">Terms of Service</a>
      <a href="/terms-of-sale/">Terms of Sale</a>
      <a href="/cookie-policy/">Cookie Policy</a>
      <a href="/refund-policy/">Refund Policy</a>
      <a href="/legal-notice/">Legal Notice</a>
    </div>
  </div>
  <div class="footer-bottom">
    <p>Lucky North Star LLC &middot; 1309 Coffeen Avenue STE 1200 &middot; Sheridan, Wyoming 82801 &middot; USA</p>
    <div class="footer-legal-links">
      <a href="/privacy-policy/">Privacy</a>
      <a href="/cookie-policy/">Cookies</a>
      <a href="/contact/">Contact</a>
    </div>
  </div>
</footer>
<!-- Push Notification Prompt -->
<div id="mv-push-prompt">
  <button class="push-close" aria-label="Fermer">&times;</button>
  <h4>&#128276; Stay Updated</h4>
  <p>Get notified of new courses, promotions, and free resources.</p>
  <div class="push-actions">
    <button class="mv-push-accept">Enable Notifications</button>
    <button class="mv-push-decline">Not now</button>
  </div>
</div>
<!-- Geo Detection Bar -->
<div id="mv-geo-bar">
  <span class="geo-msg">Detecting your location...</span>
  <div class="geo-actions">
    <button class="geo-btn-accept">Switch</button>
    <button class="geo-btn-dismiss">Dismiss</button>
  </div>
</div>';
}

// ── Inject nav via wp_body_open ───────────────────────────────────────────────
add_action('wp_body_open', function() {
    if (centurion_needs_global_layout()) {
        echo centurion_nav_html();
    }
});

// ── Inject footer before </body> ──────────────────────────────────────────────
add_action('wp_footer', function() {
    if (centurion_needs_global_layout()) {
        echo centurion_footer_html();
    }
}, 20);

// ── Fix footer logo on custom HTML pages (replace text "MARCUS VANCE" in footer) ─
add_filter('the_content', function($content) {
    // Replace text-only footer logo div with image in rendered page content
    $content = preg_replace(
        '/<div class="footer-brand-logo">MARCUS VANCE<\/div>/',
        '<div class="footer-brand-logo"><img src="' . MV_LOGO_URL . '" alt="Marcus Vance" height="36" style="height:36px;width:auto"></div>',
        $content
    );
    return $content;
});

// ── Blank Canvas template — for custom HTML landing pages ────────────────────
// Register so it appears in WP admin Page Attributes → Template dropdown
add_filter('theme_page_templates', function(array $templates): array {
    $templates['page-templates/blank-canvas.php'] = 'Centurion Blank Canvas';
    return $templates;
});

// Auto-apply blank canvas for known custom HTML pages (by slug or meta flag)
add_filter('template_include', function(string $template): string {
    if (is_admin() || !is_page()) return $template;
    $blank_slugs = [
        'accueil','formations','about','pricing',
        'terms-and-policies','privacy-policy','cookie-policy',
        'legal-notice','terms-of-sale','terms-of-service','refund-policy',
        'results','resources','press','affiliate','faq',
    ];
    $post = get_post();
    if (!$post) return $template;
    $use_blank = in_array($post->post_name, $blank_slugs, true)
              || get_post_meta($post->ID, '_centurion_blank_canvas', true);
    if ($use_blank) {
        $blank = plugin_dir_path(__FILE__) . 'page-templates/blank-canvas.php';
        if (file_exists($blank)) return $blank;
    }
    return $template;
});

// ── Ping endpoint: report version ────────────────────────────────────────────
add_filter('centurion_ping_version', function() { return '11.1'; });

// ── Admin notice v11.1 ────────────────────────────────────────────────────────
add_action('admin_notices', function() {
    if (!current_user_can('manage_options')) return;
    $key = get_option('centurion_lp_api_key', '');
    if ($key) {
        echo '<div class="notice notice-success is-dismissible"><p>';
        echo '<strong>Centurion LP Bridge v11.1</strong> — Design System Active ✅ | ';
        echo 'API Key: <code>' . esc_html($key) . '</code> → Supabase secret <strong>CENTURION_LP_KEY</strong>';
        echo '</p></div>';
    }
}, 20);
