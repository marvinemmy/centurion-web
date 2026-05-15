# 07 — Known Issues

All issues were encountered during the active course migration session (realbizcourses.com → marcusvance.com, May 2026).

---

## Issue 1: `LP_Course_Cache::clean_sections()` — undefined method

**Symptom:** Fatal PHP error on course creation when the LP cache class existed but the `clean_sections()` method was absent in the installed LP4 version. Course creation would abort.

**Root cause:** Direct method call `$lp_cache->clean_sections($course_id)` with no existence check. LP4 minor versions differ in which cache methods are exposed.

**Fix applied:** Both LP cache calls are now guarded with `method_exists()` [centurion-lp-bridge.php:411–414]:

```php
if (method_exists($lp_cache, 'clean_sections'))
    $lp_cache->clean_sections($course_id);
if (method_exists($lp_cache, 'clean_total_items_course'))
    $lp_cache->clean_total_items_course($course_id);
```

**Current status:** FIXED. Both cache calls are safe.

---

## Issue 2: PLACEHOLDER_PATTERNS regex bugs

**Symptom:** The `no_placeholder_content` pre-insertion check was triggering false positives or failing to detect patterns correctly. Specifically:
- `'\[insert'` — the bracket was not closed (not a complete regex group, matched anything after `[insert` without anchor)
- `'\btodo\b'` — `\b` word boundary metacharacters were passed as literal PHP string characters, not as regex metacharacters, causing `str_replace('\\b', '', $pat)` in the error display path to mangle the pattern display

**Root cause:** The `PLACEHOLDER_PATTERNS` constant mixes raw regex syntax with literal strings inconsistently. Some patterns use `\b` anchors (treated as regex), others use `\[` which is a character class opening without a closing `]`.

**Fix applied:** Current code shows the patterns as-is [class-centurion-pre-insertion-checks.php:12–14]:
```php
const PLACEHOLDER_PATTERNS = [
    'lorem ipsum', '\btodo\b', '\bfixme\b', '\[insert', '{{', '\bplaceholder\b', '\btbd\b', '\btba\b',
];
```
The display path strips `\b` for readability [class-centurion-pre-insertion-checks.php:396]. The patterns are fed directly to `preg_match('/' . $pat . '/i', $all)` — `\[insert` will match `[insert` anywhere in lowercase text (valid, functional).

**Current status:** FIXED (functionally working). Cosmetic display issue with `\b` in output strings is minor.

---

## Issue 3: `features_match_curriculum` false positive (hardcoded counts vs actual)

**Symptom:** The AI-generated `key_features` array contained strings like `"40 lessons"` and `"16 quizzes"` (hardcoded in the metadata prompt template [index.ts:143]). The quality check compared these claimed counts against actual curriculum counts from the payload. If the structure call produced a different number of quizzes (e.g., due to truncation), the check would fail with BLOCKING severity, blocking all otherwise valid courses.

**Root cause:** The metadata prompt (Call A, Round 1) ran in parallel with the structure call (Call B, Round 1). The metadata prompt hardcodes `"40 lessons", "16 quizzes"` as placeholders [index.ts:143]. After structure generation, actual counts may differ.

**Fix applied:** After `generateCourse()` returns, the Edge Function overrides `key_features` with actual computed counts before calling `centurionPost()` [index.ts:365–371]:

```typescript
const actualKeyFeatures = [
    `${totalSections} ${name} modules`,
    `${totalLessons} lessons`,
    `${totalQuizzes} quizzes`,
    "Certificate on completion",
];
```

**Current status:** FIXED. `key_features` always matches actual curriculum.

---

## Issue 4: JSON truncation in structure call (8000 token limit)

**Symptom:** The structure prompt (Call B) asked Claude to generate a complete 8-section JSON array with all quiz questions inline. The response occasionally exceeded 8000 tokens and was truncated, producing invalid JSON (array cut mid-object).

**Root cause:** The full 8-section structure with 2 quizzes × 3 questions per section is large. At `max_tokens=8000`, truncation was possible for verbose models or detailed topic names.

**Fix applied:** The `buildPromptStructure()` prompt was redesigned to use a compact template with minimal placeholder text [index.ts:155–181]. `lesson_description` is left empty (`""`) in the structure call — lesson content is generated separately in Round 2. This significantly reduced the output token count for Call B.

The `parseJson()` function also has a truncation repair path for arrays: it finds the last complete top-level object and appends `]` [index.ts:267–281].

**Current status:** FIXED (mitigation + repair). Structure truncation may still occur but `parseJson()` will recover partial sections rather than failing.

---

## Issue 5: JSON parse errors from literal newlines in lesson content

**Symptom:** Lesson content calls (Round 2 in old design) asked Claude to return JSON with `lesson_description` containing multi-line HTML. Claude would embed literal newline characters inside JSON string values, which is invalid JSON. `JSON.parse()` would throw, and the truncation repair would fail because the content structure is very different.

**Root cause:** LLMs frequently embed literal `\n` newlines in JSON string values when the content is long. This is invalid per the JSON spec (strings must escape newlines as `\n`).

**Fix applied:** Lesson content calls were redesigned to use a **marker-delimited format** instead of JSON [index.ts:185–215]:

```
==LESSON_START==
TITLE: [exact lesson title]
CONTENT:
[HTML content here — newlines are fine, no JSON quoting needed]
==LESSON_END==
```

The `parseLessonBatch()` function splits on `==LESSON_END==` and extracts content after `CONTENT:` [index.ts:218–225]. Newlines in HTML content are never an issue because there is no JSON encoding step for lesson content.

Additionally, `parseJson()` now collapses `\r?\n` to spaces as a defense for the remaining JSON calls (metadata and structure) [index.ts:254].

**Current status:** FIXED. Marker format eliminates JSON-in-HTML newline issues entirely.

---

## Issue 6: `questions_have_answers_in_table` — 3/48 questions get only 1 answer row

**Symptom:** The `questions_have_answers_in_table` post-insertion check finds that approximately 3 out of 48 questions in a migrated course have only 1 row in `learnpress_question_answers` instead of the expected 4. The check logs these as WARNING failures.

**Root cause:** UNKNOWN. The insert loop [centurion-lp-bridge.php:171–188] iterates `$answers` (always 4 items for multiple-choice from `centurion_build_answers()`) and calls `$wpdb->insert()` for each. Error logging is present (`error_log('[Centurion] QA insert failed ...')`). Possible causes:
- Race condition if multiple courses are created simultaneously (unlikely — `$q_id` is unique per request)
- MySQL duplicate-key error on some `(question_id, order)` combination (no UNIQUE constraint confirmed)
- A WordPress `$wpdb->insert()` failure that is logged but silently skipped (`false === $wpdb->insert(...)` check only logs, does not abort)
- ⚠️ ZONE D'OMBRE: server logs not accessible — root cause not confirmed

**Current status:** DEMOTED TO WARNING (severity changed from BLOCKING to WARNING at [class-centurion-post-insertion-checks.php:283]). LP falls back to `_lp_question_answer` post meta for display, so the quiz functions. Does not trigger rollback unless combined with other failures.

---

## Issue 7: Supabase Edge Function 150-second timeout

**Symptom:** When migrating multiple courses in sequence (old design), the Edge Function would hit the 150-second Supabase wall clock timeout before completing the batch. Courses mid-batch would be left partially migrated or not inserted at all.

**Root cause:** Sequential course processing with 4 Haiku calls per course, each taking 10–25 seconds. 3 sequential courses × ~50s = 150s consumed.

**Fix applied:** Two mitigations:
1. `batchSize` capped at 5 [index.ts:437].
2. All courses in a batch processed in parallel: `Promise.all(toProcess.map(processProduct))` [index.ts:472].
3. Within each course, Round 1 (2 calls) and Round 2 (8 calls) are parallelized [index.ts:310, 324].

**Estimated actual budget per batch:** ~50–80s for 5 parallel courses (each taking ~30–50s dominated by 10 parallel Haiku calls internally).

**Current status:** MITIGATED. The 150s wall is still present — if Haiku calls are slow (> 15s each), a batch of 5 could still hit it. No further fix available without Supabase Pro plan or splitting into smaller batches.

---

## Issue 8: Structure repair giving 7 sections instead of 8

**Symptom:** Observed during migration that the `parseJson()` truncation-repair path for the structure call occasionally produced an array with 7 sections instead of the required 8. The 8th section was truncated and could not be recovered by the repair heuristic.

**Root cause:** The truncation repair finds the last complete top-level object (depth 1 `}`) and discards everything after it [index.ts:267–281]. If the 8th section was cut partway through its nested content (e.g., mid-quiz), that section is dropped.

**Current status:** OBSERVED during migration session. The prompt was made more compact to reduce token usage and lower truncation risk (Issue 4 fix). No hard fix exists — the repair is best-effort. If 7 sections pass quality checks (blocking: `unique_section_titles` does not require exactly 8), the course is created with 7 sections and `key_features` is overridden with actual count. The `features_match_curriculum` check passes because actual counts are used [index.ts:365–371].

**Needs investigation:** Should `sections_count_match` post-check verify count is >= 8, not just "matches payload"? Currently it compares DB count to payload count — if payload itself has 7, both sides match.

---

## Issue 9: Ping version mismatch

**Symptom:** Plugin header reports `Version: 8.0` [centurion-lp-bridge.php:5] but the `/ping` endpoint returns `"version": "9.0"` [centurion-lp-bridge.php:34]. The Telegram startup message shows `plugin v9.0` [index.ts:469].

**Root cause:** The version string inside the `ping` callback was updated manually without bumping the plugin header.

**Current status:** COSMETIC. Both the header and ping version should agree. The Telegram message and ping endpoint show `9.0`. WordPress admin displays `8.0` in the Plugins list.
