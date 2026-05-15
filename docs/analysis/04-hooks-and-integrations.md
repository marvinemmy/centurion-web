# 04 — Hooks and Integrations

## `add_action()` Calls

| Hook | Callback | Priority | Args | File:Line | Purpose |
|---|---|---|---|---|---|
| `init` | anonymous fn | 1 | 0 | centurion-lp-bridge.php:668 | Ensure `centurion_lp_api_key` option exists |
| `init` | anonymous fn | 20 | 0 | centurion-lp-bridge.php:10 | Expose LP CPTs to REST by mutating `$wp_post_types` |
| `rest_api_init` | anonymous fn | default (10) | 0 | centurion-lp-bridge.php:22 | Register all 6 `centurion/v1` REST routes |
| `plugins_loaded` | anonymous fn | 5 | 0 | centurion-lp-bridge.php:662 | Lazy DB schema upgrade via `dbDelta` |
| `admin_notices` | anonymous fn | default (10) | 0 | centurion-lp-bridge.php:672 | Display API key admin notice |
| `admin_init` | anonymous fn | default (10) | 0 | admin/class-centurion-quality-admin.php:175 | Initialize `Centurion_Quality_Admin` (registers menu + AJAX hooks) |
| `admin_menu` | `Centurion_Quality_Admin::register_menu` | default (10) | 0 | admin/class-centurion-quality-admin.php:11 | Add WP admin top-level menu + submenu |
| `admin_enqueue_scripts` | `Centurion_Quality_Admin::enqueue_assets` | default (10) | 1 | admin/class-centurion-quality-admin.php:12 | Enqueue CSS/JS on Centurion admin pages |
| `wp_ajax_centurion_revalidate_single` | `Centurion_Quality_Admin::ajax_revalidate_single` | default (10) | 0 | admin/class-centurion-quality-admin.php:13 | AJAX: re-run validation for one course |
| `wp_ajax_centurion_export_csv` | `Centurion_Quality_Admin::ajax_export_csv` | default (10) | 0 | admin/class-centurion-quality-admin.php:14 | AJAX: stream CSV of all report rows |
| `wp_ajax_centurion_bulk_revalidate` | `Centurion_Quality_Admin::ajax_bulk_revalidate` | default (10) | 0 | admin/class-centurion-quality-admin.php:15 | AJAX: re-validate multiple courses |
| `wp_ajax_centurion_toggle_quality` | `Centurion_Quality_Admin::ajax_toggle_quality` | default (10) | 0 | admin/class-centurion-quality-admin.php:16 | AJAX: toggle quality system on/off |

**Custom `do_action` calls (plugin emits):**

| Hook | Location | Purpose |
|---|---|---|
| `learn-press/after-update-curriculum` | centurion-lp-bridge.php:416 | Signal LearnPress to refresh its curriculum cache after inserts |

---

## `add_filter()` Calls

None. The plugin does not register any `add_filter()` hooks.

---

## REST API Routes

All routes are registered under the `centurion/v1` namespace in the `rest_api_init` hook [centurion-lp-bridge.php:22–43].

### Protected routes (require `X-Centurion-Key` header)

| Namespace | Route | Method | Callback | Auth | File:Line |
|---|---|---|---|---|---|
| `centurion/v1` | `/create-course` | POST | `centurion_create_course` | `centurion_check_api_key` | centurion-lp-bridge.php:24 |
| `centurion/v1` | `/update-course` | POST | `centurion_update_course` | `centurion_check_api_key` | centurion-lp-bridge.php:25 |
| `centurion/v1` | `/delete-migrated` | POST | `centurion_delete_migrated` | `centurion_check_api_key` | centurion-lp-bridge.php:26 |
| `centurion/v1` | `/validate-course` | POST | `centurion_rest_validate_course` | `centurion_check_api_key` | centurion-lp-bridge.php:27 |
| `centurion/v1` | `/revalidate-all` | POST | `centurion_rest_revalidate_all` | `centurion_check_api_key` | centurion-lp-bridge.php:28 |
| `centurion/v1` | `/quality-report/{course_id}` | GET | `centurion_rest_quality_report` | `centurion_check_api_key` | centurion-lp-bridge.php:37–42 |

### Public route (no auth)

| Namespace | Route | Method | Callback | Auth | File:Line |
|---|---|---|---|---|---|
| `centurion/v1` | `/ping` | GET | anonymous fn → returns `ok`, `version`, `tables`, `quality_enabled` | `__return_true` | centurion-lp-bridge.php:32–36 |

### Authentication mechanism

`centurion_check_api_key()` [centurion-lp-bridge.php:46–52]:
1. Reads stored key from `get_option('centurion_lp_api_key')`.
2. Reads request header `X-Centurion-Key` (falls back to `x_centurion_key`).
3. Compares with `hash_equals()` (timing-safe). Returns `WP_Error` 401 if missing, 403 if mismatch.

---

## AJAX Handlers

All AJAX handlers are admin-only (`wp_ajax_*`, not `wp_ajax_nopriv_*`).

| Action name | Callback | Nonce check | Capability check | File:Line |
|---|---|---|---|---|
| `centurion_revalidate_single` | `Centurion_Quality_Admin::ajax_revalidate_single` | `check_ajax_referer('centurion_quality_nonce', 'nonce')` | `current_user_can('manage_options')` | admin/class-centurion-quality-admin.php:99 |
| `centurion_export_csv` | `Centurion_Quality_Admin::ajax_export_csv` | `check_ajax_referer('centurion_quality_nonce', 'nonce')` | `current_user_can('manage_options')` | admin/class-centurion-quality-admin.php:142 |
| `centurion_bulk_revalidate` | `Centurion_Quality_Admin::ajax_bulk_revalidate` | `check_ajax_referer('centurion_quality_nonce', 'nonce')` | `current_user_can('manage_options')` | admin/class-centurion-quality-admin.php:124 |
| `centurion_toggle_quality` | `Centurion_Quality_Admin::ajax_toggle_quality` | `check_ajax_referer('centurion_quality_nonce', 'nonce')` | `current_user_can('manage_options')` | admin/class-centurion-quality-admin.php:166 |

Nonce is created with `wp_create_nonce('centurion_quality_nonce')` and localized to JS via `wp_localize_script` [admin/class-centurion-quality-admin.php:44].

---

## Shortcodes

None. No `add_shortcode()` calls anywhere in the plugin.

---

## Cron / Scheduled Events

None. No `wp_schedule_event()` or `wp_cron` usage in the plugin.

---

## LearnPress Hook Integration (CPT exposure)

The plugin does NOT call `register_post_type()`. Instead, it mutates the already-registered LearnPress post types at `init` priority 20 [centurion-lp-bridge.php:10–19]:

```php
$wp_post_types[$cpt]->show_in_rest = true;
$wp_post_types[$cpt]->rest_base    = $cpt;
$wp_post_types[$cpt]->rest_controller_class = 'WP_REST_Posts_Controller';
```

This makes `lp_course`, `lp_lesson`, `lp_quiz`, `lp_question` queryable via standard `/wp/v2/{cpt}` endpoints.

---

## External API Calls

All external calls originate from the **Supabase Edge Function** (`supabase/functions/migrate-rbc-course/index.ts`), not from the PHP plugin.

| Destination | Method | Purpose | index.ts:Line |
|---|---|---|---|
| `https://realbizcourses.com/wp-json/wc/v3/products` | GET | Fetch WooCommerce product list (50 per page) | 457 |
| `https://realbizcourses.com/wp-json/wp/v2/media?parent={id}` | GET | Fetch product media attachments | 53 |
| `{PDF_URL}` (from product downloads/description) | GET | Download PDF file for analysis | 70 |
| `https://api.anthropic.com` (via SDK) | POST | Claude Haiku calls (metadata, structure, 8 × lesson batches) | 78, 298 |
| `https://marcusvance.com/wp-json/centurion/v1/ping` | GET | Check plugin is active before migration | 42 |
| `https://marcusvance.com/wp-json/centurion/v1/create-course` | POST | Send generated course payload to WP plugin | 31 |
| `https://marcusvance.com/wp-json/centurion/v1/delete-migrated` | POST | Bulk-delete migrated courses (cleanup action) | 417 |
| `https://api.telegram.org/bot{TOKEN}/sendMessage` | POST | Progress/error notifications to Telegram | 24 |

**PHP plugin external calls:**

| Function | Purpose | File:Line |
|---|---|---|
| `download_url($url, 30)` | Download thumbnail image from URL (30s timeout) | centurion-lp-bridge.php:631 |
| `wp_remote_get($url, ...)` (frontend checks) | HTTP GET to course page and quiz pages | class-centurion-frontend-checks.php:58, 85, 149 |
