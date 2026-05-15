<?php
declare(strict_types=1);

/**
 * Centurion Quality Admin — dashboard for quality reports.
 * Menu: top-level "Centurion Quality" in WP admin.
 */
class Centurion_Quality_Admin {

    public static function init(): void {
        add_action('admin_menu',            [self::class, 'register_menu']);
        add_action('admin_enqueue_scripts', [self::class, 'enqueue_assets']);
        add_action('wp_ajax_centurion_revalidate_single',  [self::class, 'ajax_revalidate_single']);
        add_action('wp_ajax_centurion_export_csv',         [self::class, 'ajax_export_csv']);
        add_action('wp_ajax_centurion_bulk_revalidate',    [self::class, 'ajax_bulk_revalidate']);
        add_action('wp_ajax_centurion_toggle_quality',     [self::class, 'ajax_toggle_quality']);
    }

    public static function register_menu(): void {
        add_menu_page(
            'Centurion Quality',
            'Centurion Quality',
            'manage_options',
            'centurion-quality',
            [self::class, 'render_dashboard'],
            'dashicons-shield-alt',
            58
        );
        add_submenu_page(
            'centurion-quality',
            'Report Detail',
            'Report Detail',
            'manage_options',
            'centurion-quality-report',
            [self::class, 'render_report_detail']
        );
    }

    public static function enqueue_assets(string $hook): void {
        if (!str_contains($hook, 'centurion-quality')) return;
        wp_enqueue_style('centurion-quality', plugins_url('admin/centurion-quality.css', dirname(__DIR__) . '/centurion-lp-bridge.php'), [], '9.0');
        wp_enqueue_script('centurion-quality', plugins_url('admin/centurion-quality.js', dirname(__DIR__) . '/centurion-lp-bridge.php'), ['jquery'], '9.0', true);
        wp_localize_script('centurion-quality', 'CenturionQuality', [
            'ajax_url' => admin_url('admin-ajax.php'),
            'nonce'    => wp_create_nonce('centurion_quality_nonce'),
        ]);
    }

    // ── Dashboard ─────────────────────────────────────────────────────────────

    public static function render_dashboard(): void {
        if (!current_user_can('manage_options')) wp_die('Unauthorized');

        // Filters from GET
        $score_filter  = sanitize_text_field($_GET['score'] ?? 'all');
        $status_filter = sanitize_text_field($_GET['status'] ?? '');
        $paged         = max(1, intval($_GET['paged'] ?? 1));
        $per_page      = 25;
        $order         = in_array($_GET['order'] ?? '', ['ASC', 'DESC'], true) ? $_GET['order'] : 'ASC';
        $order_by      = in_array($_GET['orderby'] ?? '', ['score','course_id','created_at','final_status'], true) ? $_GET['orderby'] : 'score';

        $range_map = [
            'critical' => ['min_score' => 0,  'max_score' => 59],
            'draft'    => ['min_score' => 60, 'max_score' => 84],
            'good'     => ['min_score' => 85, 'max_score' => 100],
            'all'      => ['min_score' => 0,  'max_score' => 100],
        ];
        $range = $range_map[$score_filter] ?? $range_map['all'];

        $args = array_merge($range, [
            'per_page'    => $per_page,
            'offset'      => ($paged - 1) * $per_page,
            'order_by'    => $order_by,
            'order'       => $order,
        ]);
        if ($status_filter) $args['final_status'] = $status_filter;

        $rows  = Centurion_Quality_DB::get_reports($args);
        $total = Centurion_Quality_DB::count_courses($args);
        $pages = (int) ceil($total / $per_page);

        $quality_on = (bool) get_option('centurion_quality_enabled', true);

        include __DIR__ . '/views/dashboard.php';
    }

    // ── Report detail ─────────────────────────────────────────────────────────

    public static function render_report_detail(): void {
        if (!current_user_can('manage_options')) wp_die('Unauthorized');
        $course_id = intval($_GET['course'] ?? 0);
        if (!$course_id) wp_die('course param required');
        $row = Centurion_Quality_DB::get_latest_report($course_id);
        include __DIR__ . '/views/report-detail.php';
    }

    // ── AJAX handlers ─────────────────────────────────────────────────────────

    public static function ajax_revalidate_single(): void {
        check_ajax_referer('centurion_quality_nonce', 'nonce');
        if (!current_user_can('manage_options')) wp_send_json_error('Unauthorized', 403);

        $course_id = intval($_POST['course_id'] ?? 0);
        if (!$course_id) wp_send_json_error('course_id required', 400);

        $validator = new Centurion_Quality_Validator($course_id);
        $report    = $validator->run(['post']);
        Centurion_Quality_DB::save_report($course_id, $report);

        $new_status = $report->score >= 85 ? 'publish' : 'draft';
        if (get_post_status($course_id) !== $new_status && $report->score >= 60) {
            wp_update_post(['ID' => $course_id, 'post_status' => $new_status]);
        }

        wp_send_json_success([
            'course_id'    => $course_id,
            'score'        => $report->score,
            'final_status' => $report->final_status,
            'blocking'     => $report->blocking_failures,
            'warnings'     => $report->warning_failures,
        ]);
    }

    public static function ajax_bulk_revalidate(): void {
        check_ajax_referer('centurion_quality_nonce', 'nonce');
        if (!current_user_can('manage_options')) wp_send_json_error('Unauthorized', 403);

        $course_ids = array_map('intval', (array)($_POST['course_ids'] ?? []));
        if (!$course_ids) wp_send_json_error('course_ids required', 400);

        $results = [];
        foreach ($course_ids as $cid) {
            if (!$cid) continue;
            $validator = new Centurion_Quality_Validator($cid);
            $report    = $validator->run(['post']);
            Centurion_Quality_DB::save_report($cid, $report);
            $results[] = ['course_id' => $cid, 'score' => $report->score, 'status' => $report->final_status];
        }
        wp_send_json_success(['processed' => count($results), 'results' => $results]);
    }

    public static function ajax_export_csv(): void {
        check_ajax_referer('centurion_quality_nonce', 'nonce');
        if (!current_user_can('manage_options')) wp_die('Unauthorized');

        $rows = Centurion_Quality_DB::export_csv_rows();
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="centurion-quality-' . date('Y-m-d') . '.csv"');
        $out = fopen('php://output', 'w');
        fputcsv($out, ['course_id', 'title', 'score', 'final_status', 'blocking_failures', 'warning_failures', 'created_at']);
        foreach ($rows as $row) {
            fputcsv($out, [
                $row['course_id'],
                get_the_title((int)$row['course_id']) ?: "Course #{$row['course_id']}",
                $row['score'],
                $row['final_status'],
                $row['blocking_failures'],
                $row['warning_failures'],
                $row['created_at'],
            ]);
        }
        fclose($out);
        exit;
    }

    public static function ajax_toggle_quality(): void {
        check_ajax_referer('centurion_quality_nonce', 'nonce');
        if (!current_user_can('manage_options')) wp_send_json_error('Unauthorized', 403);
        $enabled = (bool)intval($_POST['enabled'] ?? 1);
        update_option('centurion_quality_enabled', $enabled);
        wp_send_json_success(['quality_enabled' => $enabled]);
    }
}

add_action('admin_init', function() {
    if (class_exists('Centurion_Quality_Admin')) Centurion_Quality_Admin::init();
});
