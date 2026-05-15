# 05 — Third-Party Plugins

## LearnPress

### Presence and version

- **Confirmed active** — all 4 LP4 custom tables exist (verified via ping endpoint).
- **Exact version:** ⚠️ ZONE D'OMBRE — `/wp-json/learnpress/v1/` returns HTTP 401, version string not obtainable without credentials.
- **Inferred minimum version:** LP 4.x (LP4 schema with `learnpress_sections`, `learnpress_section_items`, `learnpress_quiz_questions`, `learnpress_question_answers` is LP4-specific).

### LP internals used directly

| LP internal | Usage | File:Line |
|---|---|---|
| `LP_Course_Cache::instance()` | Singleton to get the LP cache object | centurion-lp-bridge.php:410 |
| `LP_Course_Cache->clean_sections($course_id)` | Purge section cache after inserts — guarded with `method_exists()` | centurion-lp-bridge.php:411–412 |
| `LP_Course_Cache->clean_total_items_course($course_id)` | Purge item count cache — guarded with `method_exists()` | centurion-lp-bridge.php:413–414 |
| `learn_press_get_course($course_id)` | Fetch LP course object for curriculum render check | class-centurion-post-insertion-checks.php:397 |
| `$course->get_curriculum()` | LP method to retrieve curriculum array | class-centurion-post-insertion-checks.php:404 |
| `lp_course`, `lp_lesson`, `lp_quiz`, `lp_question` CPTs | Post types registered by LP, mutated by plugin | centurion-lp-bridge.php:12 |
| `course_tag` taxonomy | Assigned via `wp_set_object_terms()` | centurion-lp-bridge.php:322 |
| `course_category` taxonomy | Assigned via `wp_set_object_terms()` | centurion-lp-bridge.php:323, class-centurion-post-insertion-checks.php:365 |
| `do_action('learn-press/after-update-curriculum')` | LP hook to refresh internal curriculum cache | centurion-lp-bridge.php:416 |

### `is_true` column version detection

LP4 minor versions differ in the schema of `learnpress_question_answers`. Some versions have an `is_true` column (int) to flag the correct answer; others do not. The plugin detects this at runtime:

```php
// centurion-lp-bridge.php:72–81
function centurion_qa_has_is_true(): bool {
    $cols   = $wpdb->get_col("DESCRIBE {$tables['question_answers']}", 0);
    $result = in_array('is_true', $cols);
    return $result;
}
```

Result is statically cached per request. If `is_true` is absent, correctness is stored only in `_lp_question_answer` post meta with `value = 'true'/'false'` [centurion-lp-bridge.php:167].

### LP add-ons installed (from REST namespaces)

| Namespace | Add-on |
|---|---|
| `learnpress-package/v1/admin` + `/frontend` | LearnPress Course Bundle / Package add-on |
| `learnpress-coupon/v1/admin` + `/frontend` | LearnPress Coupon add-on |
| `lp/notifications/v1` + `learnpress/notifications/v1` | LP Notifications add-on |
| `lp/certificate/admin/v1` | LP Certificate add-on |
| `lp/content-drip/v1` | LP Content Drip add-on |
| `lp/fe/v1` | LP Frontend (course frontend API) |
| `lp-gradebook` | LP Gradebook add-on |
| `lp/zoom/v1` | LP Zoom integration |
| `lp/google/v1` | LP Google Meet / Classroom integration |

---

## Hostinger

Multiple Hostinger-branded plugins are active (hosting-platform-specific tooling, not relevant to the migration logic):

- `hostinger-easy-onboarding/v1`
- `hostinger-ai-assistant/v1`
- `hostinger-amplitude/v1`
- `hostinger-reach/v1`
- `hostinger-tools-plugin/v1`
- `hostinger/v1`
- `hostinger-ai-plugin/v1`

No interactions with the Centurion plugin observed.

---

## LiteSpeed Cache

Namespaces: `litespeed/v1`, `litespeed/v3`.

⚠️ ZONE D'OMBRE: It is unknown whether LiteSpeed caches `wp-json/` responses. If object caching is active for REST endpoints, stale data could be returned after a course creation. The plugin does call `clean_post_cache($course_id)` [centurion-lp-bridge.php:408] but does not explicitly purge LiteSpeed page cache.

---

## Yoast SEO / RankMath

The plugin writes meta keys for both SEO plugins simultaneously:

```php
// centurion-lp-bridge.php:310–316
'_yoast_wpseo_metadesc'   => $meta_desc,
'_yoast_wpseo_title'      => $seo_title,
'_yoast_wpseo_focuskw'    => $focus_kw,
'rank_math_description'   => $meta_desc,
'rank_math_title'         => $seo_title,
'rank_math_focus_keyword' => $focus_kw,
```

The `seo_meta_present` check accepts either plugin [class-centurion-post-insertion-checks.php:377–387]. Which SEO plugin is actually active is ⚠️ ZONE D'OMBRE — both namespaces would be visible in the REST API if active, but neither appeared in the observed namespace list.

---

## MCP Plugin

Namespace `mcp` is present in the REST API root. ⚠️ ZONE D'OMBRE: This appears to be a Model Context Protocol plugin giving Claude API-level access to the WordPress site. No interaction with the Centurion plugin is observed in the code.

---

## WP Job Manager

Namespace `wpjm-internal/v1`. No interaction with Centurion plugin.

---

## Known Compatibility Notes

### `LP_Course_Cache::clean_sections()` — missing method

**Issue:** This method was called without a `method_exists()` guard in an earlier version of the plugin, causing a fatal error when LP's cache class existed but didn't have that specific method.

**Fix applied:** The plugin now wraps both cache calls with `method_exists()` guards [centurion-lp-bridge.php:411–414]:

```php
if (method_exists($lp_cache, 'clean_sections'))
    $lp_cache->clean_sections($course_id);
if (method_exists($lp_cache, 'clean_total_items_course'))
    $lp_cache->clean_total_items_course($course_id);
```

**Status:** Fixed. Safe for any LP4 minor version.

### `learn_press_get_course()` availability

The `lp_curriculum_renders` post-check guards against LP not being loaded [class-centurion-post-insertion-checks.php:391]:

```php
if (!function_exists('learn_press_get_course')) {
    $this->report->fail('lp_curriculum_renders', self::LAYER, 'BLOCKING', ...);
    return;
}
```
