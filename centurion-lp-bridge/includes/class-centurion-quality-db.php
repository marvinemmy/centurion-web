<?php
declare(strict_types=1);

/**
 * Centurion Quality DB — table migration + persistence layer for quality reports.
 *
 * Manages wp_centurion_quality_reports:
 *   id, course_id, score, final_status, blocking_failures,
 *   warning_failures, report_json, created_at
 */
class Centurion_Quality_DB {

    const TABLE_SUFFIX   = 'centurion_quality_reports';
    const SCHEMA_VERSION = 1;
    const OPT_VERSION    = 'centurion_quality_db_version';

    // ── Schema ────────────────────────────────────────────────────────────────

    public static function install(): void {
        global $wpdb;
        $table   = $wpdb->prefix . self::TABLE_SUFFIX;
        $charset = $wpdb->get_charset_collate();

        $sql = "CREATE TABLE {$table} (
            id                BIGINT UNSIGNED     AUTO_INCREMENT PRIMARY KEY,
            course_id         BIGINT UNSIGNED     NOT NULL,
            score             TINYINT UNSIGNED    NOT NULL,
            final_status      VARCHAR(20)         NOT NULL,
            blocking_failures SMALLINT UNSIGNED   DEFAULT 0,
            warning_failures  SMALLINT UNSIGNED   DEFAULT 0,
            report_json       LONGTEXT            NOT NULL,
            created_at        DATETIME            NOT NULL,
            KEY idx_course  (course_id),
            KEY idx_score   (score),
            KEY idx_created (created_at)
        ) ENGINE=InnoDB {$charset};";

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        dbDelta($sql);
        update_option(self::OPT_VERSION, self::SCHEMA_VERSION);
    }

    public static function needs_install(): bool {
        return (int) get_option(self::OPT_VERSION, 0) < self::SCHEMA_VERSION;
    }

    public static function table(): string {
        global $wpdb;
        return $wpdb->prefix . self::TABLE_SUFFIX;
    }

    public static function table_exists(): bool {
        global $wpdb;
        $t = self::table();
        return (string) $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $t)) === $t;
    }

    // ── Write ─────────────────────────────────────────────────────────────────

    /**
     * Persist a quality report.
     *
     * @param int                    $course_id
     * @param Centurion_Quality_Report $report
     * @return int|false  Inserted row ID, or false on failure.
     */
    public static function save_report(int $course_id, Centurion_Quality_Report $report): int|false {
        global $wpdb;

        if (!in_array($report->final_status, ['publish', 'draft', 'rolled_back'], true)) {
            error_log("[Centurion Quality] save_report: invalid final_status '{$report->final_status}' for course {$course_id}");
            return false;
        }

        if (!self::table_exists()) {
            self::install();
        }

        $result = $wpdb->insert(
            self::table(),
            [
                'course_id'         => $course_id,
                'score'             => $report->score,
                'final_status'      => $report->final_status,
                'blocking_failures' => $report->blocking_failures,
                'warning_failures'  => $report->warning_failures,
                'report_json'       => (string) wp_json_encode($report->to_array()),
                'created_at'        => current_time('mysql'),
            ],
            ['%d', '%d', '%s', '%d', '%d', '%s', '%s']
        );

        return $result !== false ? (int) $wpdb->insert_id : false;
    }

    // ── Read ──────────────────────────────────────────────────────────────────

    /**
     * Fetch the latest report row for a course.
     *
     * @return array{id:int,course_id:int,score:int,final_status:string,blocking_failures:int,warning_failures:int,created_at:string,report:array<mixed>}|null
     */
    public static function get_latest_report(int $course_id): ?array {
        global $wpdb;
        if (!self::table_exists()) return null;

        $row = $wpdb->get_row(
            $wpdb->prepare(
                'SELECT * FROM ' . self::table() . ' WHERE course_id = %d ORDER BY id DESC LIMIT 1',
                $course_id
            ),
            ARRAY_A
        );

        if (!$row) return null;

        $decoded = json_decode((string) $row['report_json'], true);
        $row['report'] = is_array($decoded) ? $decoded : [];
        return $row;
    }

    /**
     * Paginated list of latest reports (one per course).
     *
     * @param array{
     *   min_score?:int, max_score?:int, final_status?:string,
     *   per_page?:int, offset?:int, order_by?:string, order?:string
     * } $args
     * @return list<array<string,mixed>>
     */
    public static function get_reports(array $args = []): array {
        global $wpdb;
        if (!self::table_exists()) return [];

        $t          = self::table();
        $min_score  = max(0,   (int)($args['min_score'] ?? 0));
        $max_score  = min(100, (int)($args['max_score'] ?? 100));
        $per_page   = min((int)($args['per_page'] ?? 50), 200);
        $offset     = max(0, (int)($args['offset'] ?? 0));
        $order_by   = in_array($args['order_by'] ?? '', ['score', 'course_id', 'created_at', 'final_status', 'blocking_failures'], true)
                      ? $args['order_by'] : 'score';
        $order      = strtoupper($args['order'] ?? 'ASC') === 'DESC' ? 'DESC' : 'ASC';

        $wheres  = ['r.score BETWEEN %d AND %d'];
        $params  = [$min_score, $max_score];

        if (!empty($args['final_status'])) {
            $wheres[] = 'r.final_status = %s';
            $params[]  = $args['final_status'];
        }

        // Only the most recent report per course
        $where_sql = implode(' AND ', $wheres);
        $params[]  = $per_page;
        $params[]  = $offset;

        $sql = "SELECT r.*
                FROM {$t} r
                INNER JOIN (
                    SELECT course_id, MAX(id) AS max_id
                    FROM {$t}
                    GROUP BY course_id
                ) latest ON r.id = latest.max_id
                WHERE {$where_sql}
                ORDER BY r.{$order_by} {$order}
                LIMIT %d OFFSET %d";

        return $wpdb->get_results($wpdb->prepare($sql, ...$params), ARRAY_A) ?: [];
    }

    /**
     * Total number of distinct courses with reports (for pagination).
     *
     * @param array{min_score?:int,max_score?:int,final_status?:string} $args
     */
    public static function count_courses(array $args = []): int {
        global $wpdb;
        if (!self::table_exists()) return 0;

        $t         = self::table();
        $min_score = max(0,   (int)($args['min_score'] ?? 0));
        $max_score = min(100, (int)($args['max_score'] ?? 100));

        $wheres = ['r.score BETWEEN %d AND %d'];
        $params = [$min_score, $max_score];

        if (!empty($args['final_status'])) {
            $wheres[] = 'r.final_status = %s';
            $params[]  = $args['final_status'];
        }

        $where_sql = implode(' AND ', $wheres);

        $sql = "SELECT COUNT(DISTINCT r.course_id)
                FROM {$t} r
                INNER JOIN (
                    SELECT course_id, MAX(id) AS max_id
                    FROM {$t}
                    GROUP BY course_id
                ) latest ON r.id = latest.max_id
                WHERE {$where_sql}";

        return (int) $wpdb->get_var($wpdb->prepare($sql, ...$params));
    }

    /**
     * Export all latest reports as CSV rows (for bulk export).
     * Capped at 5000 rows — sufficient for the 982-course migration target.
     *
     * @return list<array{course_id:string,score:string,final_status:string,blocking_failures:string,warning_failures:string,created_at:string}>
     */
    public static function export_csv_rows(int $limit = 5000): array {
        global $wpdb;
        if (!self::table_exists()) return [];

        $t   = self::table();
        $sql = $wpdb->prepare(
            "SELECT r.course_id, r.score, r.final_status, r.blocking_failures, r.warning_failures, r.created_at
             FROM {$t} r
             INNER JOIN (
                 SELECT course_id, MAX(id) AS max_id FROM {$t} GROUP BY course_id
             ) latest ON r.id = latest.max_id
             ORDER BY r.score ASC
             LIMIT %d",
            max(1, $limit)
        );

        return $wpdb->get_results($sql, ARRAY_A) ?: [];
    }

    // ── Cleanup ───────────────────────────────────────────────────────────────

    /**
     * Keep only the N most recent reports per course; delete the rest.
     * Returns the number of rows deleted.
     */
    public static function prune_old_reports(int $keep_per_course = 5): int {
        global $wpdb;
        if (!self::table_exists()) return 0;

        $t = self::table();

        // IDs to keep: top N per course ordered by id DESC
        $keep_ids = $wpdb->get_col(
            $wpdb->prepare(
                "SELECT id FROM (
                    SELECT id, ROW_NUMBER() OVER (PARTITION BY course_id ORDER BY id DESC) AS rn
                    FROM {$t}
                ) ranked
                WHERE rn <= %d",
                max(1, $keep_per_course)
            )
        );

        if (empty($keep_ids)) return 0;

        $ph  = implode(',', array_fill(0, count($keep_ids), '%d'));
        $del = $wpdb->query(
            $wpdb->prepare("DELETE FROM {$t} WHERE id NOT IN ({$ph})", ...$keep_ids)
        );

        return (int) $del;
    }

    /**
     * Delete all reports for a specific course (e.g. after rollback).
     * Returns the number of rows deleted.
     */
    public static function delete_reports_for_course(int $course_id): int {
        global $wpdb;
        if (!self::table_exists()) return 0;

        $result = $wpdb->delete(self::table(), ['course_id' => $course_id], ['%d']);
        return (int) $result;
    }
}
