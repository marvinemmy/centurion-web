// wp-deploy — push HTML pages to marcusvance.com WordPress
// Uses stored Supabase secrets: MARCUS_WP_USERNAME, WORDPRESS_MARCUS_APP_PASSWORD

import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const WP_URL  = Deno.env.get("MARCUS_WP_URL") ?? "https://marcusvance.com";
const WP_USER = Deno.env.get("MARCUS_WP_USERNAME") ?? Deno.env.get("WP_MARCUS_USER") ?? "";
const WP_PASS = Deno.env.get("WORDPRESS_MARCUS_APP_PASSWORD") ?? Deno.env.get("WP_MARCUS_PASS") ?? "";
const WP_AUTH = `Basic ${btoa(WP_USER + ":" + WP_PASS)}`;

interface PagePayload {
  title: string;
  slug: string;
  content: string;
  status?: string;
  update_id?: number;  // if set, update existing page instead of creating
}

async function wpFetch(path: string, method: string, body: unknown) {
  const r = await fetch(`${WP_URL}/wp-json/wp/v2/${path}`, {
    method,
    headers: { "Authorization": WP_AUTH, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  let json: Record<string, unknown> = {};
  try { json = JSON.parse(text) as Record<string, unknown>; } catch { /**/ }
  return { ok: r.ok, status: r.status, json, text };
}

async function findExistingPage(slug: string): Promise<number | null> {
  const r = await fetch(`${WP_URL}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&per_page=1`, {
    headers: { "Authorization": WP_AUTH },
  });
  if (!r.ok) return null;
  const pages = await r.json() as Array<Record<string, unknown>>;
  return pages.length > 0 ? (pages[0].id as number) : null;
}

Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, content-type",
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = await req.json() as { pages?: PagePayload[]; page?: PagePayload };

    // Single page or batch
    const pages: PagePayload[] = body.pages ?? (body.page ? [body.page] : []);

    if (pages.length === 0) {
      return new Response(JSON.stringify({ error: "No pages provided" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const results: Array<Record<string, unknown>> = [];

    for (const page of pages) {
      const { title, slug, content, status = "publish", update_id } = page;

      // Check if page exists already (by slug or explicit ID)
      const existingId = update_id ?? await findExistingPage(slug);

      let result: Record<string, unknown>;
      if (existingId) {
        // Update
        const r = await wpFetch(`pages/${existingId}`, "POST", { title, slug, content, status });
        result = { action: "updated", id: existingId, slug, ok: r.ok, wp: r.json };
      } else {
        // Create
        const r = await wpFetch("pages", "POST", { title, slug, content, status });
        result = { action: "created", slug, ok: r.ok, id: r.json.id, link: r.json.link, wp_status: r.status };
        if (!r.ok) result.error = r.text.slice(0, 400);
      }

      results.push(result);

      // Log to audit
      try {
        await supabase.from("audit_log").insert({
          agent_id: "wp-deploy",
          session_id: crypto.randomUUID(),
          action_type: result.action === "updated" ? "wp_update_page" : "wp_create_page",
          action_data: { slug, title, id: result.id, link: result.link },
          status: result.ok ? "success" : "error",
          cost_tokens: 0, cost_usd: 0,
        });
      } catch { /**/ }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
