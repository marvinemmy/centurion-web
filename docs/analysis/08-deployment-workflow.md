# 08 — Deployment Workflow

## Current Manual Workflow

### A. Deploying Edge Function changes (TypeScript)

1. Edit `C:\Users\User\Desktop\Centurion\supabase\functions\migrate-rbc-course\index.ts` locally.
2. Run from the project root:
   ```powershell
   npx supabase functions deploy migrate-rbc-course --no-verify-jwt
   ```
3. The `--no-verify-jwt` flag is required because the function accepts calls from Supabase cron jobs and external triggers that don't carry a user JWT.
4. Supabase deploys to the linked project (ref in `supabase\.temp\linked-project.json`).
5. **Verify:** call the function with `dry_run: true` to confirm it pings the plugin successfully.

**Friction:** Low. One terminal command. Supabase CLI handles bundling and upload automatically.

### B. Deploying PHP plugin changes

1. Edit one or more `.php` files under `C:\Users\User\Desktop\Centurion\centurion-lp-bridge\` locally.
2. Rebuild the plugin ZIP. **Only use the designated PowerShell script** — never manually edit files inside an existing ZIP.

   Example rebuild command (exact script path may vary):
   ```powershell
   Compress-Archive -Path "C:\Users\User\Desktop\Centurion\centurion-lp-bridge\*" `
     -DestinationPath "C:\Users\User\Desktop\centurion-lp-bridge.zip" -Force
   ```

3. Open `https://marcusvance.com/wp-admin/plugin-install.php` (Plugins → Add New → Upload Plugin).
4. Choose the rebuilt ZIP file → click **Install Now**.
5. When prompted "Replace current with uploaded version?" → click **Replace**.
6. Verify by hitting `/wp-json/centurion/v1/ping` and confirming `version` reflects the new build.

**Friction: HIGH.** Every PHP change requires:
- Rebuild ZIP locally (manual step, easy to forget)
- Browser upload to wp-admin (requires login, several clicks)
- No rollback mechanism beyond re-uploading the previous ZIP

---

## Bottlenecks

| Bottleneck | Impact | Notes |
|---|---|---|
| Manual ZIP upload for every PHP change | Highest friction | 5–8 clicks per deploy; no CI |
| No staging environment | High risk | Changes go directly to production WordPress |
| No version control on the deployed ZIP | Medium risk | No history of which ZIP is live |
| Header version not auto-incremented | Cosmetic | Developer must manually bump `Version:` in header |
| Supabase CLI requires local auth | Low friction | `npx supabase login` one-time setup |

---

## Improvement Proposals

### Option 1: WP-CLI remote deploy via SSH (if SSH access available)

If the Hostinger hosting plan provides SSH access:

```bash
# On local machine (or in CI):
rsync -avz centurion-lp-bridge/ user@marcusvance.com:~/public_html/wp-content/plugins/centurion-lp-bridge/
ssh user@marcusvance.com "cd ~/public_html && wp plugin deactivate centurion-lp-bridge && wp plugin activate centurion-lp-bridge"
```

- Eliminates ZIP step entirely.
- File-level sync — only changed files transferred.
- ⚠️ ZONE D'OMBRE: Hostinger SSH availability and plugin directory path need confirmation.

### Option 2: GitHub Actions — auto-ZIP and upload on push

Create a workflow at `.github/workflows/deploy-plugin.yml`:

```yaml
on:
  push:
    paths: ['centurion-lp-bridge/**']
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Zip plugin
        run: zip -r centurion-lp-bridge.zip centurion-lp-bridge/
      - name: Deploy via WP-CLI over SSH
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.WP_HOST }}
          username: ${{ secrets.WP_USER }}
          key: ${{ secrets.WP_SSH_KEY }}
          script: |
            cd ~/public_html/wp-content/plugins
            rm -rf centurion-lp-bridge/
            unzip -o ~/centurion-lp-bridge.zip
            wp plugin deactivate centurion-lp-bridge && wp plugin activate centurion-lp-bridge
```

**Benefit:** `git push` → auto-deploy. No manual steps.

### Option 3: WordPress REST API deploy via WP-CLI JSON

Hostinger's control panel may offer a one-click "install from URL" for plugins. A GitHub Release attachment (ZIP) could be pointed to from wp-admin → Plugins → Add New → Install from URL.

**Benefit:** No SSH needed. Still requires one browser click but eliminates local ZIP creation.

### Option 4: Direct rsync if SSH available (fastest iteration)

```powershell
# Windows-side (requires WSL or Cygwin for rsync):
wsl rsync -avz /mnt/c/Users/User/Desktop/Centurion/centurion-lp-bridge/ \
  user@marcusvance.com:~/public_html/wp-content/plugins/centurion-lp-bridge/
```

No deactivation/reactivation needed for most PHP changes (hooks re-register on next request). Exception: changes to activation hook or DB schema require plugin reactivation.

---

## Running a Migration

### Test run (single course, dry_run first)

```bash
curl -X POST https://{SUPABASE_PROJECT}.supabase.co/functions/v1/migrate-rbc-course \
  -H "Authorization: Bearer {ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"dry_run": true}'
```

Expected: `{"success":true, "plugin_active":true, "version":"9.0", "dry_run":true}`

### Real single-course run

```bash
curl -X POST https://{SUPABASE_PROJECT}.supabase.co/functions/v1/migrate-rbc-course \
  -H "Authorization: Bearer {ANON_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"page": 1, "batch_size": 1}'
```

### Bulk run (up to 5 per invocation)

```bash
-d '{"page": 1, "batch_size": 5}'
-d '{"page": 2, "batch_size": 5}'
# ...repeat for each page until "all done on this page"
```

### Cleanup (delete all migrated courses from WP and reset Supabase log)

```bash
-d '{"action": "cleanup", "dry_run": true}'   # preview
-d '{"action": "cleanup"}'                     # execute
```
