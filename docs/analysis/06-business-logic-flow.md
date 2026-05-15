# 06 — Business Logic Flow

## Overview

The migration pipeline has two independent components:
1. **Supabase Edge Function** (`migrate-rbc-course/index.ts`) — fetches source data, generates AI content, POSTs to WordPress.
2. **PHP Plugin** (`centurion-lp-bridge.php`) — receives the payload, validates it, inserts into WordPress/LP4 tables, runs quality checks, decides publish/draft/rollback.

---

## Part 1: Supabase Edge Function — `migrate-rbc-course/index.ts`

### Entry point

`Deno.serve(async (req) => { ... })` [index.ts:432]

**Request body parameters:**
- `page` (int, default 1) — WooCommerce products page to fetch
- `batch_size` (int, default 1, max 5) — courses to migrate in parallel
- `dry_run` (bool) — if true, ping only, no migration
- `action` (string) — if `"cleanup"`, runs `cleanupBadCourses()` instead

### Step-by-step flow for a normal migration run

```
1. OPTIONS → return CORS headers
2. Parse body: page, batchSize (capped at 5), dryRun
3. if action==="cleanup" → cleanupBadCourses(dryRun) → respond
4. centurionPing() → GET /wp-json/centurion/v1/ping
   └─ if !ping.ok → Telegram alert + return failure
5. if !LP_KEY → return failure
6. if dryRun → return success (no migration)
7. Supabase: SELECT source_id FROM migration_log WHERE status='done'
   └─ Build migratedIds Set to skip already-done products
8. WC API: GET /wp-json/wc/v3/products?per_page=50&page={page}&status=publish&type=simple
9. Filter: remove migratedIds, slice to batchSize
10. Promise.all(toProcess.map(processProduct)) — all courses in parallel
11. Supabase: INSERT into audit_log
12. Return { success, migrated, total, page, results }
```

### `processProduct(p)` [index.ts:348]

```
1. Extract: id, name, slug, price, rawDesc, thumbUrl from WC product object
2. collectContent(p):
   a. Extract download URLs from product.downloads array
   b. Extract file URLs from description HTML (regex for .pdf/.zip/.docx)
   c. fetchProductMedia(id) → GET /wp-json/wp/v2/media?parent={id}&per_page=20
   d. For up to 1 PDF file:
      - Download PDF bytes
      - If < 10MB: base64-encode → analyzePdf() → Claude Haiku (800 tokens) → summary string
3. generateCourse(name, rawDesc, pdfContent, price)
4. Override key_features with actual counts from generated structure
5. centurionPost(payload) → POST /wp-json/centurion/v1/create-course
6. On success:
   - Supabase: UPSERT into migration_log (status='done')
   - Supabase: UPSERT into migration_redirects
7. Return { success, courseId, courseUrl, detail }
```

### `generateCourse()` — 4 AI calls in 2 parallel rounds [index.ts:306]

```
Round 1 (2 calls in parallel via Promise.all):
  Call A: buildPromptMeta(name, price, pdfCtx)
          → haikuCall(prompt) → max_tokens=8000
          → parseJson<CourseStructure>(raw, "metadata")
          → Extracts: title, description, excerpt, seo_title, meta_description,
                      focus_keyword, level, featured_review, target_audience,
                      requirements, key_features, faqs, tags, categories, announcements

  Call B: buildPromptStructure(name)
          → haikuCall(prompt) → max_tokens=8000
          → parseJson<Section[]>(raw, "structure")
          → Extracts: 8 sections × 5 lessons each, with 2 quizzes per section
                      (lessons 3 and 5), each quiz has 3 questions
          → lesson_description is left "" in this call

Round 2 (8 calls in parallel via Promise.all — one per section):
  For each of the 8 sections (5 lessons each):
    Call C/D/E/F/G/H/I/J: buildPromptLessonBatch(name, lessons[i*5 .. i*5+5])
    → haikuCall(prompt) → max_tokens=8000
    → parseLessonBatch(raw, lessons) — marker-delimited (==LESSON_START== / ==LESSON_END==)
    → Returns: [{ lesson_title, lesson_description }] × 5

Merge: lesson_description from Round 2 injected into Section structure from Round 1.
sanitizeDeep(cs): strip placeholder patterns from all string values.
```

**Total Haiku calls per course: 2 (Round 1) + 8 (Round 2) = 10**

> Note: the Telegram message says "Haiku×4" [index.ts:469] but the actual implementation uses 10 calls (2 + 8). The comment at the top of the file says "4 API calls" [index.ts:2] — this is outdated documentation from a previous version. The actual call count is 10.

### `parseJson<T>()` — JSON repair logic [index.ts:248]

1. Strip markdown code fences (` ```json ... ``` `).
2. Collapse literal `\r?\n` to spaces (fixes LLM-embedded newlines in JSON string values).
3. Find first `{` or `[` — extract from there to end.
4. Try `JSON.parse()` directly.
5. On failure:
   - If array: find last complete top-level object (depth tracking), append `]`, retry.
   - If object: find last `}`, optionally append `}` or `]}}`  if `sections` key present, retry.
6. On all failures: throw `Error`.

### `cleanupBadCourses(dryRun)` [index.ts:409]

- Reads all `source_id` with `status='done'` from Supabase `migration_log`.
- Sends batches of 50 to `/wp-json/centurion/v1/delete-migrated`.
- If not dry_run: resets all done rows to `status='pending'` in Supabase.

---

## Part 2: PHP Plugin — Course Creation Flow

### `centurion_create_course($request)` [centurion-lp-bridge.php:206]

```
1. Parse JSON body from request
2. Validate: title required, tables present
3. Pre-insertion quality checks (if quality enabled and class exists):
   └─ Centurion_Quality_Validator::validate_payload($data)
      → runs all 14 Centurion_Pre_Insertion_Checks
      → report->compute()
      → if blocking failures → return WP_Error 400 (course NOT created)

4. Sanitize all input fields (sanitize_text_field, esc_url_raw, wp_kses_post, etc.)

5. wp_insert_post → create lp_course post (status: 'publish')

6. Write core LP meta (17 keys) + SEO meta (6 keys) + optional fields

7. centurion_assign_terms() for course_tag and course_category taxonomies

8. centurion_upload_thumbnail() if thumbnail_url provided
   └─ download_url() → media_handle_sideload() → set_post_thumbnail()

9. For each section in payload:
   a. $wpdb->insert(learnpress_sections, ...)
   b. For each lesson:
      - wp_insert_post → create lp_lesson
      - Write 3–4 postmeta keys
      - $wpdb->insert(learnpress_section_items, type='lp_lesson')
      - For each quiz inside lesson:
        → centurion_create_quiz(quiz_data, course_id, section_id)
        → $wpdb->insert(learnpress_section_items, type='lp_quiz')
   c. For any section-level quizzes (backward compat):
      → centurion_create_quiz(...) + section_items insert

10. update_post_meta(_lp_course_curriculum, $lp_sec_ids)
11. clean_post_cache($course_id)
12. LP_Course_Cache::instance() → clean_sections() + clean_total_items_course()
    (both guarded with method_exists())
13. do_action('learn-press/after-update-curriculum', $course_id)

14. Post-insertion quality checks:
    └─ new Centurion_Quality_Validator($course_id)
       → $validator->set_original_payload($data)
       → $report = $validator->run(['post'])
       → Centurion_Quality_DB::save_report($course_id, $report)

15. Score decision:
    score < 60  → centurion_rollback_course($course_id) → WP_Error 422
    score < 85  → wp_update_post(status='draft')
    score >= 85 → stays 'publish'

16. Return: course_id, course_url, quality_score, final_status, sections, lessons, quizzes, errors, report_url
```

### `centurion_create_quiz(array $quiz_data, int $course_id, int $lp_sec_id)` [centurion-lp-bridge.php:119]

```
1. wp_insert_post → create lp_quiz (post_parent = course_id)
2. Write 7 postmeta keys on quiz

For each question:
3. wp_insert_post → create lp_question (post_parent = quiz_id)
4. Write 4 postmeta keys on question
5. centurion_build_answers(qd):
   - If options[] present: map each option, mark correct by matching correct_answer string
   - Else: use old a/b/c/correct format
6. update_post_meta(_lp_question_answer, $answers) — LP3 compat format
7. If learnpress_question_answers table exists:
   - For each answer: $wpdb->insert with question_id, title, value, order [, is_true]
8. If learnpress_quiz_questions table exists:
   - $wpdb->insert with quiz_id, question_id, question_order

Return: quiz_id (or 0 on failure)
```

---

## Part 3: Quality System — 3-Layer Checks

### Layer 1: Pre-insertion checks (`Centurion_Pre_Insertion_Checks`)

Run on the raw payload BEFORE any database writes. 14 checks:

| Check slug | Severity | What it validates |
|---|---|---|
| `unique_section_titles` | BLOCKING | No duplicate section titles (case-insensitive) |
| `section_title_similarity` | BLOCKING | No pair of section titles with Jaccard >= 0.80 |
| `unique_lesson_titles_global` | BLOCKING | No duplicate lesson titles across entire course |
| `lesson_title_similarity` | WARNING | No pair of lesson titles with Jaccard >= 0.85 |
| `lesson_naming_consistency` | WARNING | All lessons use "Lesson X.Y:" prefix or none do |
| `quiz_has_questions` | BLOCKING | Every quiz has >= 3 questions |
| `question_has_answers` | BLOCKING | Every question has >= 2 options |
| `question_has_exactly_one_correct` | BLOCKING | `correct_answer` matches exactly one option string |
| `quiz_numbering_matches_position` | WARNING | Quiz title number matches section index |
| `section_min_lessons` | WARNING | Every section has >= 3 lessons |
| `content_min_length` | WARNING | Every lesson description has >= 200 chars of plain text |
| `features_match_curriculum` | BLOCKING | Counts in key_features match actual section/lesson/quiz counts |
| `no_placeholder_content` | BLOCKING | No `lorem ipsum`, `[insert`, `{{`, `todo`, etc. |
| `no_generic_ai_phrases` | WARNING | Fewer than 4 generic AI filler phrases |

### Layer 2: Post-insertion checks (`Centurion_Post_Insertion_Checks`)

Run after all inserts. 12 checks:

| Check slug | Severity | What it validates |
|---|---|---|
| `course_post_exists` | BLOCKING | Course post exists and has status publish/draft |
| `sections_count_match` | BLOCKING | DB section count = payload section count |
| `section_items_count_match` | BLOCKING | DB item count = lessons + quizzes from payload |
| `lessons_have_section_link` | BLOCKING | All lp_lesson posts appear in section_items |
| `quizzes_have_section_link` | BLOCKING | All lp_quiz posts appear in section_items |
| `quizzes_have_questions_linked` | BLOCKING | Every quiz has >= 3 rows in quiz_questions table |
| `questions_have_answers_in_table` | WARNING | Every question has >= 2 rows in question_answers table |
| `questions_have_one_correct_in_table` | WARNING | Every question has exactly 1 correct answer (is_true=1 or meta value='true') |
| `thumbnail_attached` | WARNING | `get_post_thumbnail_id()` returns non-zero |
| `categories_assigned` | WARNING | At least one course_category term assigned |
| `seo_meta_present` | WARNING | Yoast or RankMath meta description exists |
| `lp_curriculum_renders` | BLOCKING | `learn_press_get_course()->get_curriculum()` returns non-empty |

### Layer 3: Frontend checks (`Centurion_Frontend_Checks`)

**Disabled by default** (`centurion_quality_check_frontend` option must be true). 3 checks:

| Check slug | Severity | What it validates |
|---|---|---|
| `course_page_returns_200` | WARNING | Live HTTP GET to course URL returns 200 |
| `course_page_lesson_count_matches` | WARNING | Lesson links on page match DB count (tolerance: 2) |
| `quizzes_dont_show_zero_questions` | BLOCKING | Up to 3 sampled quiz pages don't show "0 Questions" |

### Scoring formula

```
score = 100 - (blocking_failures × 25) - (warning_failures × 5)
score = max(0, score)

if score >= 85  → final_status = 'publish'
if score >= 60  → final_status = 'draft'
if score < 60   → final_status = 'rolled_back' → centurion_rollback_course()
```

Source: [class-centurion-quality-report.php:103–122]

### Disabling individual checks

Any check slug can be added to the `centurion_quality_disabled_checks` option (array). The `is_disabled()` method is called before each check [class-centurion-quality-report.php:93].

---

## Part 4: Rollback (`centurion_rollback_course`) [class-centurion-quality-validator.php:71]

Triggered when `score < 60`. Hard-deletes everything:

1. DELETE from `learnpress_section_items` WHERE section_id IN (course sections)
2. DELETE from `learnpress_sections` WHERE section_course_id = course
3. For each lp_quiz child:
   - DELETE from `learnpress_quiz_questions` WHERE quiz_id
   - For each lp_question child:
     - DELETE from `learnpress_question_answers` WHERE question_id
     - `wp_delete_post($q->ID, true)`
   - `wp_delete_post($quiz->ID, true)`
4. `wp_delete_post($course_id, true)`
5. `Centurion_Quality_DB::delete_reports_for_course($course_id)`
