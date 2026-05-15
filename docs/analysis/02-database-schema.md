# 02 — Database Schema

All table names use the `wp_` prefix (confirmed from ping endpoint). All `$wpdb` references are in `centurion-lp-bridge.php` and `includes/class-centurion-quality-validator.php` unless otherwise noted.

---

## 1. `wp_posts` (native WordPress table)

Post types used by the plugin:

| post_type | Created by | wp_insert_post call |
|---|---|---|
| `lp_course` | `centurion_create_course()` | [centurion-lp-bridge.php:264] |
| `lp_lesson` | `centurion_create_course()` loop | [centurion-lp-bridge.php:358] |
| `lp_quiz` | `centurion_create_quiz()` | [centurion-lp-bridge.php:126] |
| `lp_question` | `centurion_create_quiz()` loop | [centurion-lp-bridge.php:149] |

These CPTs are exposed to REST by force-setting `show_in_rest = true` on the existing LearnPress-registered objects [centurion-lp-bridge.php:10–19].

---

## 2. `wp_postmeta` (native WordPress table)

### Meta keys set on `lp_course` posts

| Meta key | Value / type | Code location |
|---|---|---|
| `_lp_price` | string, from payload | [centurion-lp-bridge.php:279] |
| `_lp_sale_price` | `''` (empty) | [centurion-lp-bridge.php:280] |
| `_lp_passing_condition` | `'80'` | [centurion-lp-bridge.php:281] |
| `_lp_duration` | string from payload | [centurion-lp-bridge.php:282] |
| `_lp_level` | string from payload | [centurion-lp-bridge.php:283] |
| `_lp_block_expire_duration` | `'no'` | [centurion-lp-bridge.php:284] |
| `_lp_allow_repurchase` | `'no'` | [centurion-lp-bridge.php:285] |
| `_lp_repurchase_action` | `'reset-progress'` | [centurion-lp-bridge.php:286] |
| `_lp_fake_students` | string int | [centurion-lp-bridge.php:287] |
| `_lp_max_students` | `'0'` | [centurion-lp-bridge.php:288] |
| `_lp_retake_count` | `'3'` | [centurion-lp-bridge.php:289] |
| `_lp_external_link` | `''` | [centurion-lp-bridge.php:290] |
| `_lp_featured` | `'yes'` | [centurion-lp-bridge.php:291] |
| `_lp_offline_course` | `'no'` | [centurion-lp-bridge.php:292] |
| `_lp_evaluation` | `'evaluate_via_quizzes'` | [centurion-lp-bridge.php:293] |
| `_migrated_from_rbc` | int string (source WC product ID) | [centurion-lp-bridge.php:294] |
| `_source_slug` | string slug | [centurion-lp-bridge.php:295] |
| `_last_content_update` | MySQL datetime | [centurion-lp-bridge.php:296] |
| `_lp_target_audience` | array of strings | [centurion-lp-bridge.php:299] |
| `_lp_requirement` | array of strings | [centurion-lp-bridge.php:300] |
| `_lp_key_features` | array of strings | [centurion-lp-bridge.php:301] |
| `_lp_faqs` | array of `{question, answer}` | [centurion-lp-bridge.php:302] |
| `_lp_announcements` | array of `{title, content, date}` | [centurion-lp-bridge.php:303] |
| `_yoast_wpseo_metadesc` | string | [centurion-lp-bridge.php:310] |
| `_yoast_wpseo_title` | string | [centurion-lp-bridge.php:311] |
| `_yoast_wpseo_focuskw` | string | [centurion-lp-bridge.php:312] |
| `rank_math_description` | string | [centurion-lp-bridge.php:313] |
| `rank_math_title` | string | [centurion-lp-bridge.php:314] |
| `rank_math_focus_keyword` | string | [centurion-lp-bridge.php:315] |
| `_lp_featured_review` | string (optional) | [centurion-lp-bridge.php:318–319] |
| `_lp_course_curriculum` | array of section IDs | [centurion-lp-bridge.php:407] |

### Meta keys set on `lp_quiz` posts

| Meta key | Value | Code location |
|---|---|---|
| `_lp_course_id` | string int | [centurion-lp-bridge.php:135] |
| `_lp_section_id` | string int | [centurion-lp-bridge.php:136] |
| `_lp_passing_grade` | `'80'` | [centurion-lp-bridge.php:137] |
| `_lp_retake_count` | `'3'` | [centurion-lp-bridge.php:138] |
| `_lp_duration` | `'0'` | [centurion-lp-bridge.php:139] |
| `_lp_instant_check` | `'no'` | [centurion-lp-bridge.php:140] |
| `_lp_review_questions` | `'yes'` | [centurion-lp-bridge.php:141] |

### Meta keys set on `lp_question` posts

| Meta key | Value | Code location |
|---|---|---|
| `_lp_quiz_id` | string int | [centurion-lp-bridge.php:159] |
| `_lp_question_type` | string (e.g. `'multiple_choice'`) | [centurion-lp-bridge.php:160] |
| `_lp_question_mark` | `'1'` | [centurion-lp-bridge.php:161] |
| `_lp_question_order` | string int | [centurion-lp-bridge.php:162] |
| `_lp_question_answer` | serialized array of `{title, value}` | [centurion-lp-bridge.php:167] |

### Meta keys set on `lp_lesson` posts

| Meta key | Value | Code location |
|---|---|---|
| `_lp_course_id` | string int | [centurion-lp-bridge.php:368] |
| `_lp_section_id` | string int | [centurion-lp-bridge.php:369] |
| `_lp_lesson_type` | `'text'` | [centurion-lp-bridge.php:370] |
| `_lp_preview` | `'yes'` (first lesson per section only) | [centurion-lp-bridge.php:372] |

---

## 3. `wp_learnpress_sections`

Managed directly via `$wpdb->insert()`.

| Column | Type / Value | Code location |
|---|---|---|
| `section_course_id` | int — `$course_id` | [centurion-lp-bridge.php:340] |
| `section_name` | string — `$sec_title` | [centurion-lp-bridge.php:341] |
| `section_description` | string — `$sec_desc` | [centurion-lp-bridge.php:342] |
| `section_order` | int — `$si + 1` | [centurion-lp-bridge.php:343] |

**Read operations:**
- `SELECT section_id FROM {sections} WHERE section_course_id = %d` — used in delete, rollback, and post-checks [centurion-lp-bridge.php:517], [class-centurion-quality-validator.php:78], [class-centurion-post-insertion-checks.php:84]
- `SELECT COUNT(*) FROM {sections} WHERE section_course_id = %d` — used in `sections_count_match` check [class-centurion-post-insertion-checks.php:84]

**Delete operations:**
- `DELETE FROM {sections} WHERE section_course_id = %d` — in rollback and delete-migrated [class-centurion-quality-validator.php:84], [centurion-lp-bridge.php:522]

---

## 4. `wp_learnpress_section_items`

Managed directly via `$wpdb->insert()`.

| Column | Type / Value | Code location |
|---|---|---|
| `section_id` | int — LP section row ID | [centurion-lp-bridge.php:375] |
| `item_id` | int — lesson or quiz post ID | [centurion-lp-bridge.php:375] |
| `item_type` | `'lp_lesson'` or `'lp_quiz'` | [centurion-lp-bridge.php:376] |
| `item_order` | int — sequential within section | [centurion-lp-bridge.php:376] |

**Read operations:**
- `SELECT COUNT(*) FROM {section_items} WHERE section_id IN (...)` — items count check [class-centurion-post-insertion-checks.php:118]
- `SELECT COUNT(*) FROM {section_items} WHERE item_id IN (...) AND item_type='lp_lesson'` — lessons linked check [class-centurion-post-insertion-checks.php:159]
- `SELECT COUNT(*) FROM {section_items} WHERE item_id IN (...) AND item_type='lp_quiz'` — quizzes linked check [class-centurion-post-insertion-checks.php:193]

**Delete operations:**
- `DELETE FROM {section_items} WHERE section_id IN (...)` — in rollback and delete-migrated [class-centurion-quality-validator.php:82], [centurion-lp-bridge.php:520]

---

## 5. `wp_learnpress_quiz_questions`

| Column | Type / Value | Code location |
|---|---|---|
| `quiz_id` | int — quiz post ID | [centurion-lp-bridge.php:192] |
| `question_id` | int — question post ID | [centurion-lp-bridge.php:193] |
| `question_order` | int — `$q_order` | [centurion-lp-bridge.php:194] |

**Read operations:**
- `SELECT COUNT(*) FROM {quiz_questions} WHERE quiz_id = %d` — per-quiz question count check [class-centurion-post-insertion-checks.php:229]

**Delete operations:**
- `$wpdb->delete({quiz_questions}, ['quiz_id' => $child->ID], ['%d'])` — in rollback and delete-migrated [class-centurion-quality-validator.php:97], [centurion-lp-bridge.php:528]

---

## 6. `wp_learnpress_question_answers`

**Column variant detection:** The plugin checks for the existence of the `is_true` column at runtime [centurion-lp-bridge.php:72–81] because it varies by LP4 minor version.

### Common columns (always inserted):

| Column | Type / Value | Code location |
|---|---|---|
| `question_id` | int — question post ID | [centurion-lp-bridge.php:173] |
| `title` | string — answer text | [centurion-lp-bridge.php:174] |
| `value` | string — same as title | [centurion-lp-bridge.php:175] |
| `order` | int — `$ai + 1` (1-indexed) | [centurion-lp-bridge.php:176] |

### Optional column (when `is_true` column detected):

| Column | Type / Value | Code location |
|---|---|---|
| `is_true` | int — `1` if correct, `0` otherwise | [centurion-lp-bridge.php:181] |

**Read operations:**
- `SELECT COUNT(*) FROM {question_answers} WHERE question_id = %d` — answer count check [class-centurion-post-insertion-checks.php:274]
- `SELECT COUNT(*) FROM {question_answers} WHERE question_id = %d AND is_true = 1` — correct answer check (when `is_true` column exists) [class-centurion-post-insertion-checks.php:322]

**Delete operations:**
- `$wpdb->delete({question_answers}, ['question_id' => $q->ID], ['%d'])` — in rollback and delete-migrated [class-centurion-quality-validator.php:107], [centurion-lp-bridge.php:531]

---

## 7. `wp_centurion_quality_reports` (plugin-owned table)

Created by `Centurion_Quality_DB::install()` via `dbDelta()` [class-centurion-quality-db.php:19–41].

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY` | — |
| `course_id` | `BIGINT UNSIGNED NOT NULL` | FK to `wp_posts.ID` (not enforced) |
| `score` | `TINYINT UNSIGNED NOT NULL` | 0–100 |
| `final_status` | `VARCHAR(20) NOT NULL` | `'publish'`, `'draft'`, or `'rolled_back'` |
| `blocking_failures` | `SMALLINT UNSIGNED DEFAULT 0` | — |
| `warning_failures` | `SMALLINT UNSIGNED DEFAULT 0` | — |
| `report_json` | `LONGTEXT NOT NULL` | JSON blob of full report |
| `created_at` | `DATETIME NOT NULL` | — |

Indexes: `idx_course (course_id)`, `idx_score (score)`, `idx_created (created_at)` [class-centurion-quality-db.php:33–35].

Schema version tracked in `wp_options` under `centurion_quality_db_version` [class-centurion-quality-db.php:16].

---

## 8. `wp_options` keys

| Option key | Purpose | Default | Code location |
|---|---|---|---|
| `centurion_lp_api_key` | API authentication secret | generated on activation | [centurion-lp-bridge.php:47, 657, 669] |
| `centurion_quality_enabled` | Master on/off for quality system | `true` | [centurion-lp-bridge.php:222], [class-centurion-quality-report.php:57] |
| `centurion_quality_disabled_checks` | Array of check slugs to skip | `[]` | [class-centurion-quality-report.php:57] |
| `centurion_quality_check_frontend` | Enable frontend HTTP layer | `false` | [class-centurion-frontend-checks.php:27] |
| `centurion_quality_db_version` | DB schema migration version | `0` | [class-centurion-quality-db.php:43] |
