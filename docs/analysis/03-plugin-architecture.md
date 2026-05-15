# 03 — Plugin Architecture

## Plugin Header

```
Plugin Name: Centurion LP REST Bridge
Description: REST API bridge for LearnPress 4.x — uses learnpress_sections,
             learnpress_section_items, learnpress_quiz_questions,
             learnpress_question_answers tables.
Version:     8.0
Author:      Centurion AI
```
Source: [centurion-lp-bridge.php:2–7]

> Note: ping endpoint reports version `9.0` [centurion-lp-bridge.php:34] — header was not updated to match.

---

## File Tree

```
centurion-lp-bridge/
├── centurion-lp-bridge.php                          # Main plugin file — REST routes, course creation, helpers
├── includes/
│   ├── class-centurion-quality-db.php               # DB layer — schema install, save/read quality reports
│   ├── class-centurion-quality-report.php           # Value objects — Centurion_Check_Result, Centurion_Quality_Report
│   ├── class-centurion-quality-validator.php        # Orchestrator — runs all 3 check layers; rollback function
│   ├── class-centurion-similarity.php               # Utility — Jaccard trigram similarity
│   └── checks/
│       ├── class-centurion-pre-insertion-checks.php  # Layer 1 — JSON payload validation (14 checks)
│       ├── class-centurion-post-insertion-checks.php # Layer 2 — DB state verification (12 checks)
│       └── class-centurion-frontend-checks.php       # Layer 3 — live HTTP checks (3 checks, off by default)
└── admin/
    ├── class-centurion-quality-admin.php             # WP admin menus, AJAX handlers
    └── views/
        ├── dashboard.php                             # Admin dashboard template (reports table, bulk actions)
        └── report-detail.php                         # Per-course report detail template
```

---

## Class Inventory

### `Centurion_Quality_Validator`
**File:** `includes/class-centurion-quality-validator.php`

**Purpose:** Orchestrator. Instantiated per-course. Accepts a `course_id` and optional `original_payload`, then delegates to the three check layer classes and merges results into a single `Centurion_Quality_Report`.

**Key methods:**

| Method | Visibility | Purpose | Line |
|---|---|---|---|
| `__construct(int $course_id)` | public | Store course ID | 17 |
| `set_original_payload(array $data)` | public | Store original JSON for pre/post comparison | 21 |
| `run(array $layers)` | public | Execute requested layers, call `$report->compute()`, return report | 30 |
| `validate_payload(array $data)` | public static | Convenience: run only `pre` layer without a course_id | 56 |

**Standalone function in same file:**

| Function | Purpose | Line |
|---|---|---|
| `centurion_rollback_course(int $course_id)` | Hard-delete all LP4 data for a course on score < 60 | 71 |

---

### `Centurion_Quality_Report`
**File:** `includes/class-centurion-quality-report.php`

**Purpose:** Immutable-ish accumulator. All check layers call `pass()` / `fail()` on this object. After all checks run, `compute()` tallies the score.

**Constants:**

| Constant | Value |
|---|---|
| `BLOCKING_PENALTY` | 25 (points deducted per blocking failure) |
| `WARNING_PENALTY` | 5 (points deducted per warning) |
| `THRESHOLD_PUBLISH` | 85 (score >= 85 → publish) |
| `THRESHOLD_DRAFT` | 60 (60 <= score < 85 → draft; < 60 → rolled_back) |

Source: [class-centurion-quality-report.php:37–43]

**Key methods:** `add_result()`, `pass()`, `fail()`, `is_disabled()`, `compute()`, `has_blocking_failures()`, `get_failures()`, `get_warnings()`, `get_blocking()`, `get_summary_by_layer()`, `to_array()`, `to_rest_response()`.

---

### `Centurion_Check_Result`
**File:** `includes/class-centurion-quality-report.php`

**Purpose:** Read-only value object for a single check result. Constructor-promoted properties: `check` (slug), `layer`, `passed` (bool), `severity` (`BLOCKING`|`WARNING`), `message`, `fix_hint`, `target`.

Source: [class-centurion-quality-report.php:6–30]

---

### `Centurion_Pre_Insertion_Checks`
**File:** `includes/checks/class-centurion-pre-insertion-checks.php`

**Purpose:** Layer 1. Validates the raw JSON payload before any database writes.

**14 checks (in order):** `unique_section_titles`, `section_title_similarity`, `unique_lesson_titles_global`, `lesson_title_similarity`, `lesson_naming_consistency`, `quiz_has_questions`, `question_has_answers`, `question_has_exactly_one_correct`, `quiz_numbering_matches_position`, `section_min_lessons`, `content_min_length`, `features_match_curriculum`, `no_placeholder_content`, `no_generic_ai_phrases`.

Source: [class-centurion-pre-insertion-checks.php:44–59]

**Placeholder patterns:** `['lorem ipsum', '\btodo\b', '\bfixme\b', '\[insert', '{{', '\bplaceholder\b', '\btbd\b', '\btba\b']` [class-centurion-pre-insertion-checks.php:12–14]

**Generic AI phrases:** 7 phrases including `"in today's fast-paced world"`, `"delve into"`, `"in conclusion"` etc. [class-centurion-pre-insertion-checks.php:16–24]

---

### `Centurion_Post_Insertion_Checks`
**File:** `includes/checks/class-centurion-post-insertion-checks.php`

**Purpose:** Layer 2. Reads database state after all `wp_insert_post` calls to verify structural integrity.

**12 checks (in order):** `course_post_exists`, `sections_count_match`, `section_items_count_match`, `lessons_have_section_link`, `quizzes_have_section_link`, `quizzes_have_questions_linked`, `questions_have_answers_in_table`, `questions_have_one_correct_in_table`, `thumbnail_attached`, `categories_assigned`, `seo_meta_present`, `lp_curriculum_renders`.

Source: [class-centurion-post-insertion-checks.php:24–37]

---

### `Centurion_Frontend_Checks`
**File:** `includes/checks/class-centurion-frontend-checks.php`

**Purpose:** Layer 3 (optional). Makes real HTTP requests to the live site using `wp_remote_get()`. Disabled by default — requires `centurion_quality_check_frontend = true` in `wp_options` [class-centurion-frontend-checks.php:27].

**3 checks:** `course_page_returns_200`, `course_page_lesson_count_matches`, `quizzes_dont_show_zero_questions`.

Timeout per request: 10 seconds [class-centurion-frontend-checks.php:13]. Samples up to 3 quizzes to keep latency reasonable [class-centurion-frontend-checks.php:145].

---

### `Centurion_Similarity`
**File:** `includes/class-centurion-similarity.php`

**Purpose:** Stateless utility. Provides Jaccard similarity on character trigrams with space-padding.

**Key methods:** `normalize(string)`, `trigrams(string)`, `jaccard(string, string): float`, `find_similar(array, float)`, `has_similar_pair(array, float)`, `first_similar_pair(array, float)`.

Used by pre-insertion checks: section titles threshold 0.80, lesson titles threshold 0.85 [class-centurion-pre-insertion-checks.php:165, 196].

---

### `Centurion_Quality_DB`
**File:** `includes/class-centurion-quality-db.php`

**Purpose:** Static-method persistence layer. Creates and manages the `wp_centurion_quality_reports` table via `dbDelta()`. Provides save, read, paginated list, count, CSV export, pruning, and per-course deletion.

**Key static methods:** `install()`, `needs_install()`, `table()`, `table_exists()`, `save_report()`, `get_latest_report()`, `get_reports()`, `count_courses()`, `export_csv_rows()`, `prune_old_reports()`, `delete_reports_for_course()`.

---

### `Centurion_Quality_Admin`
**File:** `admin/class-centurion-quality-admin.php`

**Purpose:** WordPress admin integration. Registers a top-level "Centurion Quality" menu and a "Report Detail" submenu. Hooks AJAX handlers. Renders dashboard and detail views via `include` of view files.

---

## Activation / Deactivation Hooks

| Hook | Callback | Purpose | Line |
|---|---|---|---|
| `register_activation_hook` | anonymous function | Generate `centurion_lp_api_key` if absent; call `Centurion_Quality_DB::install()` | [centurion-lp-bridge.php:656] |
| `add_action('plugins_loaded', ...)` | anonymous function, priority 5 | Lazy schema upgrade via `dbDelta` on every load if `needs_install()` returns true | [centurion-lp-bridge.php:662] |

No deactivation hook is registered.

---

## Plugin Initialization Flow

1. **File loaded by WordPress** — `centurion-lp-bridge.php` begins executing.
2. **`init` hook (priority 1)** — ensure `centurion_lp_api_key` option exists [centurion-lp-bridge.php:668].
3. **`init` hook (priority 20)** — expose LP CPTs (`lp_course`, `lp_lesson`, `lp_quiz`, `lp_question`) to REST by mutating the global `$wp_post_types` registry [centurion-lp-bridge.php:10–19].
4. **`rest_api_init` hook** — register 6 REST routes under `centurion/v1` [centurion-lp-bridge.php:22–43].
5. **`plugins_loaded` hook (priority 5)** — lazy DB schema install/upgrade [centurion-lp-bridge.php:662].
6. **`admin_init` hook** — `Centurion_Quality_Admin::init()` registers admin menus and AJAX hooks [admin/class-centurion-quality-admin.php:175].
7. **`admin_notices` hook** — displays API key notice for `manage_options` users [centurion-lp-bridge.php:672].
8. **Autoload block** — `foreach` loop at file bottom `require_once`s all 7 dependency files in order [centurion-lp-bridge.php:640–653].

> The autoload block runs at file inclusion time (global scope), before any hooks fire. This means all classes are available by the time any hook callback executes.
