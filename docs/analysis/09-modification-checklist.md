# 09 — Modification Checklist

Use this checklist every time you modify any part of the Centurion migration system.

---

## Before Modifying the Edge Function (`index.ts`)

### Timeout budget

- [ ] Count all Haiku calls the modified flow will make **per course**
  - Current baseline: 2 (Round 1 parallel) + 8 (Round 2 parallel) = **10 calls per course**
  - Each Haiku call: ~5–20 seconds depending on prompt size and server load
  - Estimated per-course wall time: ~30–50 seconds (parallel rounds)
- [ ] Verify `batchSize` cap is still appropriate (currently: `Math.min(..., 5)` [index.ts:437])
  - Formula: `batchSize × per_course_seconds < 150s`
  - At 50s/course: max safe batch = 2. At 30s/course: max safe batch = 4.
- [ ] If adding a new sequential step inside `processProduct()`, recalculate: does a batch of 5 still fit in 150 seconds?

### Token limits

- [ ] `max_tokens` is 8000 for all main Haiku calls [index.ts:299]. If adding a new large prompt, estimate output size.
- [ ] PDF analysis call uses 800 tokens [index.ts:79] — sufficient for 150-word summaries.
- [ ] `buildPromptMeta` prompt context is capped at `pdfContent.slice(0, 300)` [index.ts:307]. Any change to PDF use must recalculate token budget.

### JSON parsing

- [ ] If changing any call that returns JSON (not marker-delimited), verify `parseJson()` handles the new shape.
  - `parseJson` collapses newlines to spaces [index.ts:254] — HTML content with `\n` inside JSON strings will be mangled. Prefer marker-delimited format for any content with multi-line HTML.
- [ ] If changing the structure call output shape, update the `Section[]` interface [index.ts:110] and verify `cs.sections.flatMap(...)` still works [index.ts:319].

### Quality check compatibility

- [ ] `key_features` MUST be overridden with actual counts after `generateCourse()` [index.ts:365–371]. Never rely on Claude-generated key_features counts.
- [ ] Every section must have `section_title`, `section_description`, and `lessons[]`.
- [ ] Every lesson must have `lesson_title` and `lesson_description` (non-empty after content calls).
- [ ] Every quiz must have `quiz_title` and `questions[]` with at least 3 items.
- [ ] Every question must have `question_title`, `options[]` (>= 2 items), and `correct_answer` (exact match of one option string).

### Dry run test

- [ ] Test with `dry_run: true` first — confirms plugin is reachable without creating any course.
- [ ] Then test with `batch_size: 1, page: X` (a page with an un-migrated product) to confirm end-to-end.
- [ ] Check Telegram for: `✅ "CourseName"` message with section×lesson×quiz counts.
- [ ] Check ping: `GET /wp-json/centurion/v1/ping` — verify `quality_enabled: true`.

### Supabase environment variables required

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `ANTHROPIC_API_KEY` | Claude API key |
| `WORDPRESS_URL` | Source site (realbizcourses.com) |
| `WC_CONSUMER_KEY` | WooCommerce API key for source |
| `WC_CONSUMER_SECRET` | WooCommerce API secret for source |
| `MARCUS_WP_URL` | Target site (marcusvance.com) |
| `CENTURION_LP_KEY` | API key for Centurion plugin |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token |
| `TELEGRAM_CHAT_ID` | Telegram chat ID for notifications |

---

## Before Modifying the PHP Plugin

### Rebuild and upload

- [ ] Edit files under `C:\Users\User\Desktop\Centurion\centurion-lp-bridge\` only — never inside a ZIP.
- [ ] Rebuild ZIP:
  ```powershell
  Compress-Archive -Path "C:\Users\User\Desktop\Centurion\centurion-lp-bridge\*" `
    -DestinationPath "C:\Users\User\Desktop\centurion-lp-bridge.zip" -Force
  ```
- [ ] Upload via WordPress admin: Plugins → Add New → Upload Plugin → Replace current.
- [ ] Bump the version string in **two places**:
  - Plugin header: `Version: X.Y` [centurion-lp-bridge.php:5]
  - Ping callback: `'version' => 'X.Y'` [centurion-lp-bridge.php:34]
- [ ] Verify new version: `GET /wp-json/centurion/v1/ping` → check `"version"` field.

### Before touching table access

- [ ] `centurion_lp_tables()` uses a static cache [centurion-lp-bridge.php:56] — if you call it at activation time (before a request), the cache may be empty. Call after `plugins_loaded`.
- [ ] `centurion_qa_has_is_true()` also uses a static cache [centurion-lp-bridge.php:73]. Safe to call multiple times.
- [ ] Any new `$wpdb->insert()` must check `false === $result` for error logging.
- [ ] Never add a `UNIQUE` constraint to `learnpress_question_answers(question_id, order)` without first verifying no duplicates exist — Issue 6 root cause may be a pre-existing constraint.

### Before touching the activation hook

- [ ] If changing `Centurion_Quality_DB::install()` schema, increment `SCHEMA_VERSION` [class-centurion-quality-db.php:14].
- [ ] Deactivate and reactivate the plugin after upload to trigger the activation hook.
- [ ] Or rely on the `plugins_loaded` lazy upgrade [centurion-lp-bridge.php:662–666] — it fires on every load if `needs_install()` returns true.

### Before touching CPT exposure

- [ ] The CPT mutation runs at `init` priority 20 [centurion-lp-bridge.php:10]. If LearnPress registers its CPTs after priority 20, the mutation will silently do nothing. Do not lower priority below 15.

---

## Before Modifying Quality Checks

### Severity and scoring

Current severity assignments:

| Layer | Check | Severity |
|---|---|---|
| pre | unique_section_titles | BLOCKING (-25) |
| pre | section_title_similarity | BLOCKING (-25) |
| pre | unique_lesson_titles_global | BLOCKING (-25) |
| pre | lesson_title_similarity | WARNING (-5) |
| pre | lesson_naming_consistency | WARNING (-5) |
| pre | quiz_has_questions | BLOCKING (-25) |
| pre | question_has_answers | BLOCKING (-25) |
| pre | question_has_exactly_one_correct | BLOCKING (-25) |
| pre | quiz_numbering_matches_position | WARNING (-5) |
| pre | section_min_lessons | WARNING (-5) |
| pre | content_min_length | WARNING (-5) |
| pre | features_match_curriculum | BLOCKING (-25) |
| pre | no_placeholder_content | BLOCKING (-25) |
| pre | no_generic_ai_phrases | WARNING (-5) |
| post | course_post_exists | BLOCKING (-25) |
| post | sections_count_match | BLOCKING (-25) |
| post | section_items_count_match | BLOCKING (-25) |
| post | lessons_have_section_link | BLOCKING (-25) |
| post | quizzes_have_section_link | BLOCKING (-25) |
| post | quizzes_have_questions_linked | BLOCKING (-25) |
| post | questions_have_answers_in_table | **WARNING** (-5) |
| post | questions_have_one_correct_in_table | **WARNING** (-5) |
| post | thumbnail_attached | WARNING (-5) |
| post | categories_assigned | WARNING (-5) |
| post | seo_meta_present | WARNING (-5) |
| post | lp_curriculum_renders | BLOCKING (-25) |
| frontend | course_page_returns_200 | WARNING (-5) |
| frontend | course_page_lesson_count_matches | WARNING (-5) |
| frontend | quizzes_dont_show_zero_questions | BLOCKING (-25) |

- [ ] If promoting WARNING → BLOCKING, recalculate: does any currently-passing course now fall below 60 (rollback threshold)?
- [ ] Formula: `score = 100 - (blocking×25) - (warning×5)`. Max 4 BLOCKING failures → score = 0.
- [ ] To disable a single check without deleting it: add its slug to `centurion_quality_disabled_checks` option (array in wp_options).

### Rollback threshold

- [ ] Current threshold: `score < 60` → rollback [centurion-lp-bridge.php:429].
- [ ] Rollback is **irreversible** — all posts and LP table rows are hard-deleted [class-centurion-quality-validator.php:71–123].
- [ ] To change threshold: update the condition in `centurion_create_course()` [centurion-lp-bridge.php:429] AND the `THRESHOLD_DRAFT` constant [class-centurion-quality-report.php:43].

### Publish threshold

- [ ] Current threshold: `score >= 85` → publish, `60–84` → draft [class-centurion-quality-report.php:41–42].
- [ ] Changing `THRESHOLD_PUBLISH` affects both initial creation and `ajax_revalidate_single()` [admin/class-centurion-quality-admin.php:110].

### Adding a new check

1. Add the check method to the appropriate class (`Centurion_Pre_Insertion_Checks`, `Centurion_Post_Insertion_Checks`, or `Centurion_Frontend_Checks`).
2. Add the method name (as string) to the `$checks` array in that class's `run()` method.
3. Choose a unique slug string (used in `$report->pass()` / `$report->fail()` and in the disabled-checks option).
4. Decide severity (BLOCKING or WARNING) — see scoring impact above.
5. Wrap the body in a `try/catch (Throwable $e)` that calls `$report->fail(...)` — all checks do this [class-centurion-pre-insertion-checks.php:62–69].

---

## Before Any Migration Run

- [ ] Confirm `GET /wp-json/centurion/v1/ping` returns `{"ok":true, "quality_enabled":true, "version":"X.Y"}`.
- [ ] Confirm `tables` object in ping has all 4 LP tables (not null).
- [ ] Run `dry_run: true` first.
- [ ] Run `batch_size: 1` first on a real product to validate end-to-end before scaling up.
- [ ] Check Supabase `migration_log` to confirm `status='done'` rows are accumulating correctly.
- [ ] Check Telegram for success/failure messages.
- [ ] Monitor `wp-centurion_quality_reports` table (via quality dashboard at `/wp-admin/admin.php?page=centurion-quality`) for score distribution after batch.

---

## Progress Tracking

| Metric | Value at time of documentation |
|---|---|
| Target courses to migrate | 982 (realbizcourses.com) |
| Source site URL | https://realbizcourses.com |
| Target site URL | https://marcusvance.com |
| Source site domain expiry | 2026-07-06 |
| Days remaining (as of 2026-05-11) | 56 days |
| Confirmed migrated courses (from quiz REST data) | At least 4 courses (IDs: 5656 implied, 5856, 5949, 6055, 6161 confirmed from quiz parent IDs) |
