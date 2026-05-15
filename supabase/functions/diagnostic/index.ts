// ── CENTURION QUICK-CHECK — 15 secrets diagnostics ────────────────────────────

class ImapClient {
  private conn: Deno.TlsConn | null = null;
  private buf = "";
  private tag = 0;
  async connect(host: string, port: number) {
    this.conn = await Deno.connectTls({ hostname: host, port });
    await this.readLine();
  }
  async login(user: string, pass: string) { return await this.cmd(`LOGIN "${user}" "${pass}"`); }
  async select(mailbox: string) { return await this.cmd(`SELECT "${mailbox}"`); }
  async searchUnseen(): Promise<number[]> {
    const res = await this.cmd("SEARCH UNSEEN");
    const m = res.match(/\* SEARCH([\d\s]*)/);
    if (!m || !m[1].trim()) return [];
    return m[1].trim().split(/\s+/).map(Number).filter(Boolean);
  }
  async logout() { try { await this.cmd("LOGOUT"); } catch { /**/ } try { this.conn?.close(); } catch { /**/ } }
  private async cmd(c: string): Promise<string> {
    const t = `A${++this.tag}`; await this.write(`${t} ${c}\r\n`);
    const lines: string[] = [];
    while (true) { const l = await this.readLine(); lines.push(l); if (l.startsWith(`${t} OK`) || l.startsWith(`${t} NO`) || l.startsWith(`${t} BAD`)) break; }
    return lines.join("\n");
  }
  private async write(d: string) { const e = new TextEncoder().encode(d); let o = 0; while (o < e.length) { o += await this.conn!.write(e.slice(o)); } }
  private async readLine(): Promise<string> {
    while (!this.buf.includes("\n")) { const c = new Uint8Array(4096); const n = await this.conn!.read(c); if (n === null) break; this.buf += new TextDecoder().decode(c.slice(0, n)); }
    const i = this.buf.indexOf("\n"); const l = this.buf.slice(0, i).replace(/\r$/, ""); this.buf = this.buf.slice(i + 1); return l;
  }
}

type R = { status: string; detail: string; raw?: unknown };

Deno.serve(async () => {
  const results: Record<string, R> = {};

  const env = (k: string) => Deno.env.get(k) || "";
  const has = (k: string) => !!Deno.env.get(k);

  // ── 1. GOOGLE_SEARCH_API_KEY ─────────────────────────────────────────────────
  {
    const key = env("GOOGLE_SEARCH_API_KEY");
    const cx  = env("GOOGLE_SEARCH_CX");
    if (!key) {
      results["1_GOOGLE_SEARCH_API_KEY"] = { status: "❌", detail: "Manquant" };
    } else if (!cx) {
      results["1_GOOGLE_SEARCH_API_KEY"] = { status: "⚠️", detail: "Clé présente mais GOOGLE_SEARCH_CX manquant — test impossible" };
    } else {
      try {
        const res  = await fetch(`https://www.googleapis.com/customsearch/v1?q=lucky+north+star&cx=${cx}&key=${key}&num=3`);
        const data = await res.json() as { items?: unknown[]; error?: { message: string } };
        results["1_GOOGLE_SEARCH_API_KEY"] = data.error
          ? { status: "⚠️", detail: `Clé présente — erreur API: ${data.error.message}`, raw: data.error }
          : { status: "✅", detail: `Fonctionnel — ${data.items?.length ?? 0} résultat(s)` };
      } catch (e) { results["1_GOOGLE_SEARCH_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 2. GOOGLE_SEARCH_CX ──────────────────────────────────────────────────────
  results["2_GOOGLE_SEARCH_CX"] = has("GOOGLE_SEARCH_CX")
    ? { status: "✅", detail: "Présent" }
    : { status: "❌", detail: "Manquant — à ajouter via: supabase secrets set GOOGLE_SEARCH_CX=xxx" };

  // ── 3. GOOGLE_SERVICE_ACCOUNT_JSON ───────────────────────────────────────────
  {
    const sa = env("GOOGLE_SERVICE_ACCOUNT_JSON");
    if (!sa) {
      results["3_GOOGLE_SERVICE_ACCOUNT_JSON"] = { status: "❌", detail: "Manquant — Google Drive, GA4, Google Ads non fonctionnels" };
    } else {
      try {
        const parsed = JSON.parse(sa) as { client_email?: string; private_key?: string };
        results["3_GOOGLE_SERVICE_ACCOUNT_JSON"] = (parsed.client_email && parsed.private_key)
          ? { status: "✅", detail: `Présent et valide — email: ${parsed.client_email}` }
          : { status: "⚠️", detail: "JSON présent mais champs manquants (client_email/private_key)" };
      } catch { results["3_GOOGLE_SERVICE_ACCOUNT_JSON"] = { status: "⚠️", detail: "Présent mais JSON invalide" }; }
    }
  }

  // ── 4. WORDPRESS_APP_PASSWORD (realbizcourses.com) ───────────────────────────
  {
    const wpUrl  = env("WORDPRESS_URL");
    const wpUser = env("WORDPRESS_USER");
    const wpPass = env("WORDPRESS_APP_PASSWORD");
    if (!wpPass) {
      results["4_WORDPRESS_APP_PASSWORD"] = { status: "❌", detail: "Manquant dans Supabase — WooCommerce fonctionne (consumer key/secret) mais REST API WordPress non" };
    } else {
      try {
        const res  = await fetch(`${wpUrl}/wp-json/wp/v2/pages?per_page=3`, {
          headers: { "Authorization": `Basic ${btoa(wpUser + ":" + wpPass)}` },
        });
        const data = await res.json() as unknown[];
        results["4_WORDPRESS_APP_PASSWORD"] = Array.isArray(data)
          ? { status: "✅", detail: `Fonctionnel — ${data.length} page(s) accessible(s)` }
          : { status: "⚠️", detail: `HTTP ${res.status} — erreur auth`, raw: data };
      } catch (e) { results["4_WORDPRESS_APP_PASSWORD"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 5. AIRTABLE_API_KEY — lecture + écriture ──────────────────────────────────
  {
    const key    = env("AIRTABLE_API_KEY");
    const baseId = env("AIRTABLE_BASE_ID");
    if (!key || !baseId) {
      results["5_AIRTABLE_API_KEY"] = { status: "❌", detail: "Clé ou Base ID manquant" };
    } else {
      try {
        // Lecture
        const readRes  = await fetch(`https://api.airtable.com/v0/${baseId}/Contacts?maxRecords=3`, {
          headers: { "Authorization": `Bearer ${key}` },
        });
        const readData = await readRes.json() as { records?: unknown[]; error?: { message: string } };

        if (!readRes.ok) {
          results["5_AIRTABLE_API_KEY"] = { status: "⚠️", detail: `Clé présente — lecture KO: ${readData.error?.message ?? readRes.status}`, raw: readData };
        } else {
          // Écriture test
          const writeRes  = await fetch(`https://api.airtable.com/v0/${baseId}/Contacts`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({ records: [{ fields: { Name: "Test Diagnostic", Email: "test@centurion.ai" } }] }),
          });
          const writeData = await writeRes.json() as { records?: Array<{ id: string }>; error?: { message: string } };
          results["5_AIRTABLE_API_KEY"] = writeRes.ok
            ? { status: "✅", detail: `Lecture OK (${readData.records?.length ?? 0} contacts) — Écriture OK (ID: ${writeData.records?.[0]?.id})` }
            : { status: "⚠️", detail: `Lecture OK — Écriture KO: ${writeData.error?.message ?? writeRes.status}`, raw: writeData };
        }
      } catch (e) { results["5_AIRTABLE_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 6. BUFFER_API_KEY ─────────────────────────────────────────────────────────
  {
    const key = env("BUFFER_API_KEY");
    if (!key) {
      results["6_BUFFER_API_KEY"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res  = await fetch("https://api.bufferapp.com/1/profiles.json", {
          headers: { "Authorization": `Bearer ${key}` },
        });
        const data = await res.json() as unknown;
        const isArray = Array.isArray(data);
        results["6_BUFFER_API_KEY"] = (isArray && (data as unknown[]).length > 0)
          ? { status: "✅", detail: `${(data as unknown[]).length} profil(s) — ${(data as Array<{service?: string; formatted_username?: string}>).map(p => `${p.service}(${p.formatted_username})`).join(", ")}` }
          : { status: "⚠️", detail: `Clé présente — ${isArray ? "0 profil (token OIDC non accepté, générer Access Token classique sur buffer.com/developers)" : JSON.stringify(data).slice(0, 120)}` };
      } catch (e) { results["6_BUFFER_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 7. STRIPE_SECRET_KEY ─────────────────────────────────────────────────────
  {
    const key = env("STRIPE_SECRET_KEY");
    if (!key) {
      results["7_STRIPE_SECRET_KEY"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res  = await fetch("https://api.stripe.com/v1/products?limit=5&active=true", {
          headers: { "Authorization": `Bearer ${key}` },
        });
        const data = await res.json() as { data?: unknown[]; error?: { message: string } };
        results["7_STRIPE_SECRET_KEY"] = res.ok
          ? { status: "✅", detail: `Fonctionnel — ${data.data?.length ?? 0} produit(s) actif(s)` }
          : { status: "⚠️", detail: `Clé présente — erreur: ${data.error?.message}` };
      } catch (e) { results["7_STRIPE_SECRET_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 8. WISE_API_KEY ───────────────────────────────────────────────────────────
  {
    const key = env("WISE_API_KEY");
    if (!key) {
      results["8_WISE_API_KEY"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res     = await fetch("https://api.transferwise.com/v1/profiles", {
          headers: { "Authorization": `Bearer ${key}` },
        });
        const profiles = await res.json() as Array<{ id: number; type: string }>;
        results["8_WISE_API_KEY"] = (res.ok && Array.isArray(profiles) && profiles.length > 0)
          ? { status: "✅", detail: `Fonctionnel — profile_id: ${profiles[0].id} (${profiles[0].type})` }
          : { status: "⚠️", detail: `Réponse inattendue HTTP ${res.status}`, raw: profiles };
      } catch (e) { results["8_WISE_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 9. SENDGRID_API_KEY — quota ───────────────────────────────────────────────
  {
    const key = env("SENDGRID_API_KEY");
    if (!key) {
      results["9_SENDGRID_API_KEY"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res  = await fetch("https://api.sendgrid.com/v3/user/credits", {
          headers: { "Authorization": `Bearer ${key}` },
        });
        const data = await res.json() as { remain?: number; total?: number; next_reset?: string; used?: number };
        if (res.ok) {
          const remain = data.remain ?? 0;
          results["9_SENDGRID_API_KEY"] = {
            status: remain > 0 ? "✅" : "⚠️",
            detail: `Fonctionnel — Quota: ${remain}/${data.total} restant(s) — Reset: ${data.next_reset ?? "minuit UTC"} — Utilisés: ${data.used ?? "?"}`,
          };
        } else {
          results["9_SENDGRID_API_KEY"] = { status: "⚠️", detail: `Clé présente — HTTP ${res.status}`, raw: data };
        }
      } catch (e) { results["9_SENDGRID_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 10. IMAP_PASSWORD ─────────────────────────────────────────────────────────
  {
    const pass = env("IMAP_PASSWORD");
    if (!pass) {
      results["10_IMAP_PASSWORD"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const imap = new ImapClient();
        await imap.connect("imap.hostinger.com", 993);
        const loginRes = await imap.login("admin@marcusvance.com", pass);
        if (!/A\d+\s+OK/i.test(loginRes)) throw new Error("Login échoué: " + loginRes.slice(0, 80));
        await imap.select("INBOX");
        const unseen = await imap.searchUnseen();
        await imap.logout();
        results["10_IMAP_PASSWORD"] = { status: "✅", detail: `Connecté — ${unseen.length} email(s) non lu(s)` };
      } catch (e) { results["10_IMAP_PASSWORD"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 11. WC_CONSUMER_KEY + WC_CONSUMER_SECRET ─────────────────────────────────
  {
    const key    = env("WC_CONSUMER_KEY");
    const secret = env("WC_CONSUMER_SECRET");
    const wpUrl  = env("WORDPRESS_URL");
    if (!key || !secret) {
      results["11_WC_CONSUMER_KEY_SECRET"] = { status: "❌", detail: `Manquant: ${!key ? "WC_CONSUMER_KEY" : ""} ${!secret ? "WC_CONSUMER_SECRET" : ""}`.trim() };
    } else {
      try {
        const res  = await fetch(`${wpUrl}/wp-json/wc/v3/products?per_page=3&status=publish`, {
          headers: { "Authorization": `Basic ${btoa(key + ":" + secret)}` },
        });
        const data = await res.json() as Array<{ name: string; price: string }>;
        results["11_WC_CONSUMER_KEY_SECRET"] = Array.isArray(data)
          ? { status: "✅", detail: `Fonctionnel — ${data.length} produit(s) — ex: "${data[0]?.name}" à ${data[0]?.price}$` }
          : { status: "⚠️", detail: `HTTP ${res.status}`, raw: data };
      } catch (e) { results["11_WC_CONSUMER_KEY_SECRET"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 12. ANTHROPIC_API_KEY ────────────────────────────────────────────────────
  results["12_ANTHROPIC_API_KEY"] = has("ANTHROPIC_API_KEY")
    ? { status: "✅", detail: "Présent (utilisé par tous les agents Claude)" }
    : { status: "❌", detail: "Manquant — aucun agent ne peut tourner" };

  // ── 13. TELEGRAM_BOT_TOKEN ───────────────────────────────────────────────────
  {
    const token = env("TELEGRAM_BOT_TOKEN");
    if (!token) {
      results["13_TELEGRAM_BOT_TOKEN"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res  = await fetch(`https://api.telegram.org/bot${token}/getMe`);
        const data = await res.json() as { ok?: boolean; result?: { username?: string; first_name?: string } };
        results["13_TELEGRAM_BOT_TOKEN"] = (data.ok)
          ? { status: "✅", detail: `Fonctionnel — Bot: @${data.result?.username} (${data.result?.first_name})` }
          : { status: "⚠️", detail: "Token présent mais bot invalide", raw: data };
      } catch (e) { results["13_TELEGRAM_BOT_TOKEN"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 14. CLOCKIFY_API_KEY ─────────────────────────────────────────────────────
  {
    const key = env("CLOCKIFY_API_KEY");
    if (!key) {
      results["14_CLOCKIFY_API_KEY"] = { status: "❌", detail: "Manquant" };
    } else {
      try {
        const res  = await fetch("https://api.clockify.me/api/v1/user", { headers: { "X-Api-Key": key } });
        const data = await res.json() as { name?: string; email?: string; defaultWorkspace?: string };
        results["14_CLOCKIFY_API_KEY"] = res.ok
          ? { status: "✅", detail: `Fonctionnel — User: ${data.name} (${data.email}) — Workspace: ${data.defaultWorkspace}` }
          : { status: "⚠️", detail: `HTTP ${res.status}`, raw: data };
      } catch (e) { results["14_CLOCKIFY_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── 15. ELEVENLABS_API_KEY ───────────────────────────────────────────────────
  {
    const key = env("ELEVENLABS_API_KEY");
    if (!key) {
      results["15_ELEVENLABS_API_KEY"] = { status: "❌", detail: "Manquant — à créer sur elevenlabs.io puis: supabase secrets set ELEVENLABS_API_KEY=xxx" };
    } else {
      try {
        const res  = await fetch("https://api.elevenlabs.io/v1/user", { headers: { "xi-api-key": key } });
        const data = await res.json() as { subscription?: { character_count?: number; character_limit?: number } };
        results["15_ELEVENLABS_API_KEY"] = res.ok
          ? { status: "✅", detail: `Fonctionnel — Chars: ${data.subscription?.character_count}/${data.subscription?.character_limit}` }
          : { status: "⚠️", detail: `Clé présente — HTTP ${res.status}`, raw: data };
      } catch (e) { results["15_ELEVENLABS_API_KEY"] = { status: "❌", detail: String(e) }; }
    }
  }

  // ── Résumé console ───────────────────────────────────────────────────────────
  const ok    = Object.values(results).filter(r => r.status === "✅").length;
  const warn  = Object.values(results).filter(r => r.status.startsWith("⚠")).length;
  const ko    = Object.values(results).filter(r => r.status === "❌").length;
  console.log(`=== DIAGNOSTIC SECRETS === ✅${ok} ⚠️${warn} ❌${ko}`);
  Object.entries(results).forEach(([k, v]) => console.log(`${v.status} ${k}: ${v.detail}`));

  return new Response(JSON.stringify(results, null, 2), {
    headers: { "Content-Type": "application/json" },
  });
});
