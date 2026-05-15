# 01 — Environment

## WordPress

| Field | Value | Source |
| --- | --- | --- |
| Site URL | <https://marcusvance.com> | REST API root |
| Site name | marcusvance.com | REST API `name` field |
| WordPress version | ⚠️ ZONE D'OMBRE: not exposed in `/wp-json/` REST root (suppressed by security hardening or plugin) | — |
| GMT offset | 0 (UTC) | REST API `gmt_offset` |

## Plugin

| Field | Value | Source |
| --- | --- | --- |
| Plugin name | Centurion LP REST Bridge | [centurion-lp-bridge.php:3] |
| Header version | 8.0 | [centurion-lp-bridge.php:5] |
| Ping-reported version | **9.0** | `/wp-json/centurion/v1/ping` live response |
| Author | Centurion AI | [centurion-lp-bridge.php:6] |

> Note: the plugin header says `Version: 8.0` [centurion-lp-bridge.php:5] but the ping endpoint hardcodes `'version' => '9.0'` [centurion-lp-bridge.php:34]. The header was not bumped when the ping string was updated.

## Course Audit — Course ID 5656

Fetched: `GET /wp-json/wp/v2/lp_quiz?post_parent=5656&per_page=50`

Result: **0 quizzes returned with post_parent=5656**. The quiz endpoint using `post_parent=5656` returned no results. The 50 quizzes visible in the live REST API belong to courses 5856, 5949, 6055, and 6161.

⚠️ ZONE D'OMBRE: Course 5656 may have been rolled back, deleted, or the quiz `post_parent` field may not correspond to the course ID in the LP data model (quizzes have `post_parent = course_id` via `wp_insert_post` [centurion-lp-bridge.php:131], so a zero-result query confirms no quizzes with that parent exist in `wp_posts`).

The `GET /wp-json/wp/v2/lp_question?per_page=100` endpoint returned 50 questions (page 1 of what may be multiple pages). The REST API does not include `post_parent` in the default lp_question response fields — quiz linkage is confirmed only via `learnpress_quiz_questions` table, not via REST.

---

## LearnPress

| Field | Value | Source |
| --- | --- | --- |
| LearnPress REST namespace present | `learnpress/v1` | REST API namespaces (live) |
| LearnPress add-on namespaces | `learnpress-package/v1/admin`, `learnpress-package/v1/frontend`, `learnpress-coupon/v1/admin`, `learnpress-coupon/v1/frontend`, `lp/notifications/v1`, `learnpress/notifications/v1`, `lp/certificate/admin/v1`, `lp/content-drip/v1`, `lp/fe/v1`, `lp-gradebook`, `lp/zoom/v1`, `lp/google/v1` | REST API namespaces (live) |
| Exact LP version | ⚠️ ZONE D'OMBRE: `/wp-json/learnpress/v1/` returned HTTP 401 — version not obtainable without credentials | — |
| LP4 custom tables confirmed | All 4 present (see below) | `/wp-json/centurion/v1/ping` live |

## LP4 Tables (confirmed present via ping endpoint)

```json
{
  "sections":         "wp_learnpress_sections",
  "section_items":    "wp_learnpress_section_items",
  "quiz_questions":   "wp_learnpress_quiz_questions",
  "question_answers": "wp_learnpress_question_answers"
}
```

Table prefix is `wp_` (standard WordPress default).

## PHP Server Limits

⚠️ ZONE D'OMBRE: `memory_limit`, `max_execution_time`, `upload_max_filesize`, `post_max_size` are NOT obtainable without server/SSH access or a diagnostic plugin. None are exposed via the REST API.

## Known Server Constraints (from observed behavior)

| Constraint | Detail |
| --- | --- |
| Supabase Edge Function timeout | Hard wall of 150 seconds per invocation. Observed to cause incomplete migrations when lesson content calls were sequential. Mitigated by parallelizing all 8 lesson-batch Haiku calls in Round 2 [index.ts:324]. |
| WooCommerce API page size | 50 products per page — `per_page=50` used in fetch [index.ts:457] |
| `batchSize` cap | Capped at 5 in the Edge Function to stay within timeout budget [index.ts:437] |
| Haiku `max_tokens` | 8000 tokens per call [index.ts:299]; PDF analysis call uses 800 tokens [index.ts:79] |

## Other Active Plugins (visible from REST namespaces)

| Namespace | Plugin |
| --- | --- |
| `hostinger-easy-onboarding/v1` | Hostinger Easy Onboarding |
| `hostinger-ai-assistant/v1` | Hostinger AI Assistant |
| `hostinger-amplitude/v1` | Hostinger Amplitude |
| `hostinger-reach/v1` | Hostinger Reach |
| `hostinger-tools-plugin/v1` | Hostinger Tools Plugin |
| `hostinger/v1` | Hostinger core plugin |
| `hostinger-ai-plugin/v1` | Hostinger AI Plugin |
| `litespeed/v1`, `litespeed/v3` | LiteSpeed Cache |
| `wpjm-internal/v1` | WP Job Manager (internal) |
| `wp-abilities/v1` | WP Abilities |
| `mcp` | MCP plugin (Model Context Protocol) |
| `lp/zoom/v1` | LearnPress Zoom add-on |
| `lp/google/v1` | LearnPress Google add-on |
| `lp-gradebook` | LearnPress Gradebook add-on |
