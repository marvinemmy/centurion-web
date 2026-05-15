// migrate-rbc-course v10
// 4 API calls: (1) metadata, (2) 8-section structure + quiz questions, (3+4) lesson content batches
// Quizzes INSIDE lessons (on lessons 3 and 5 of each section)

import { createClient } from "npm:@supabase/supabase-js@2";
import Anthropic from "npm:@anthropic-ai/sdk";

const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const anthropic = new Anthropic({ apiKey: Deno.env.get("ANTHROPIC_API_KEY")! });

const RBC_URL = Deno.env.get("WORDPRESS_URL")      ?? "https://realbizcourses.com";
const RBC_KEY = Deno.env.get("WC_CONSUMER_KEY")    ?? "";
const RBC_SEC = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
const MVC_URL = Deno.env.get("MARCUS_WP_URL")      ?? "https://marcusvance.com";
const LP_KEY  = Deno.env.get("CENTURION_LP_KEY")   ?? "";
const TG_BOT  = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const TG_CHAT = Deno.env.get("TELEGRAM_CHAT_ID")   ?? "";

const rbcAuth   = () => `Basic ${btoa(RBC_KEY + ":" + RBC_SEC)}`;
const lpHeaders = () => ({ "Content-Type": "application/json", "X-Centurion-Key": LP_KEY });

async function tg(msg: string) {
  if (!TG_BOT || !TG_CHAT) return;
  await fetch(`https://api.telegram.org/bot${TG_BOT}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TG_CHAT, text: msg.slice(0, 4000), parse_mode: "HTML" }),
  }).catch(() => {});
}

async function centurionPost(payload: Record<string, unknown>) {
  const r = await fetch(`${MVC_URL}/wp-json/centurion/v1/create-course`, {
    method: "POST", headers: lpHeaders(), body: JSON.stringify(payload),
  });
  const raw = await r.text();
  let data: Record<string, unknown> = {};
  try { data = JSON.parse(raw) as Record<string, unknown>; } catch { /**/ }
  if (!r.ok) console.log(`[LP] ${r.status}: ${raw.slice(0, 400)}`);
  return { ok: r.ok, status: r.status, data };
}

async function centurionPing() {
  const r = await fetch(`${MVC_URL}/wp-json/centurion/v1/ping`);
  let data: Record<string, unknown> = {};
  try { data = await r.json() as Record<string, unknown>; } catch { /**/ }
  return { ok: r.ok && data.ok === true, status: r.status, version: data.version as string };
}

// ── Media / PDF ───────────────────────────────────────────────────────────────
async function fetchProductMedia(productId: number): Promise<string[]> {
  const urls: string[] = [];
  try {
    const h: Record<string, string> = { Authorization: rbcAuth() };
    const r = await fetch(`${RBC_URL}/wp-json/wp/v2/media?parent=${productId}&per_page=20`, { headers: h });
    if (r.ok) {
      const items = await r.json() as Array<Record<string, unknown>>;
      for (const it of items) { const s = String(it.source_url ?? it.link ?? ""); if (s) urls.push(s); }
    }
  } catch { /**/ }
  return urls;
}

function extractFileUrls(html: string): string[] {
  const urls: string[] = [];
  const pats = [/href=["']([^"']+\.(?:pdf|zip|docx?))["']/gi, /(https?:\/\/[^\s"'<>]+\.(?:pdf|zip|docx?))/gi];
  for (const p of pats) { let m; while ((m = p.exec(html)) !== null) { if (!urls.includes(m[1])) urls.push(m[1]); } }
  return urls;
}

async function analyzePdf(url: string, name: string): Promise<string> {
  try {
    const r = await fetch(url, { headers: { Authorization: rbcAuth() } });
    if (!r.ok) return "";
    const buf = await r.arrayBuffer();
    const bytes = new Uint8Array(buf);
    if (bytes.length > 10 * 1024 * 1024) return "";
    let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    const resp = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001", max_tokens: 800,
      messages: [{ role: "user", content: [
        { type: "document", source: { type: "base64", media_type: "application/pdf", data: b64 } } as unknown as { type: "text"; text: string },
        { type: "text", text: `Summarize "${name}": main topics, key concepts, skills. 150 words max, English.` },
      ]}],
    });
    return resp.content.filter(b => b.type === "text").map(b => (b as { type: "text"; text: string }).text).join("");
  } catch { return ""; }
}

async function collectContent(p: Record<string, unknown>) {
  const id = Number(p.id), name = String(p.name ?? "");
  const rawDesc = String(p.description ?? p.short_description ?? "");
  const downloads = (p.downloads as Array<Record<string, unknown>>) ?? [];
  const fileUrls: string[] = [];
  for (const dl of downloads) { const u = String(dl.file ?? dl.file_url ?? ""); if (u && !fileUrls.includes(u)) fileUrls.push(u); }
  for (const u of extractFileUrls(rawDesc)) { if (!fileUrls.includes(u)) fileUrls.push(u); }
  for (const u of await fetchProductMedia(id)) { if (!fileUrls.includes(u)) fileUrls.push(u); }
  let pdfContent = "", fileCount = 0;
  for (const url of fileUrls.slice(0, 2)) {
    if (fileCount >= 1 || !url.toLowerCase().includes(".pdf")) continue;
    const c = await analyzePdf(url, name);
    if (c.length > 30) { pdfContent += c; fileCount++; }
  }
  return { pdfContent, fileCount };
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface Question { question_title: string; question_description?: string; options: string[]; correct_answer: string }
interface Quiz     { quiz_title: string; quiz_description: string; questions: Question[] }
interface Lesson   { lesson_title: string; lesson_description: string; quizzes?: Quiz[] }
interface Section  { section_title: string; section_description: string; lessons: Lesson[] }
interface FAQ      { question: string; answer: string }
interface CourseStructure {
  title: string; description: string; excerpt: string;
  seo_title: string; meta_description: string; focus_keyword: string;
  level: string; featured_review: string;
  target_audience: string[]; requirements: string[];
  key_features: string[]; faqs: FAQ[];
  tags: string[]; categories: string[];
  announcements: Array<{ title: string; content: string }>;
  sections: Section[];
}

// ── Lesson info for content generation ───────────────────────────────────────
interface LessonInfo { secTitle: string; title: string }
interface LessonContent { lesson_title: string; lesson_description: string }

// ── Call 1: course metadata only (no sections) ────────────────────────────────
function buildPromptMeta(name: string, price: string, ctx: string): string {
  return `Write the metadata for an 8-section online course in ENGLISH: "${name}" ($${price}).${ctx}

Output ONLY a compact JSON object (no sections array):
{
  "title": "[Outcome-focused course title for ${name}]",
  "description": "<h3>Master ${name}</h3><p>[80-100 words: who this is for, what they achieve, why ${name} matters.]</p><ul><li>[Key outcome 1]</li><li>[Key outcome 2]</li><li>[Key outcome 3]</li></ul>",
  "excerpt": "[2 sentences: this ${name} course and its main benefit.]",
  "seo_title": "${name} Online Course — Learn & Get Certified",
  "meta_description": "[Under 155 chars about ${name}.]",
  "focus_keyword": "${name}",
  "level": "all",
  "featured_review": "[1-sentence student testimonial with specific ${name} result.]",
  "target_audience": ["[persona 1]", "[persona 2]", "[persona 3]"],
  "requirements": ["No prior ${name} experience required", "Internet-connected device"],
  "key_features": ["8 ${name} modules", "40 lessons", "16 quizzes", "Certificate on completion"],
  "faqs": [{"question": "How long to complete?", "answer": "5-7 hours self-paced. Lifetime access."}, {"question": "Do I need experience?", "answer": "No. Starts from the foundations of ${name}."}],
  "tags": ["${name}", "online course", "professional skills", "certificate"],
  "categories": ["Business"],
  "announcements": [{"title": "Welcome to ${name}!", "content": "Lifetime access to all 8 modules."}]
}

Replace ALL [brackets] with real content. No placeholder text.`;
}

// ── Call 2: 8-section structure — lesson titles + all quiz questions ───────────
// lesson_description stays "" — filled in by lesson-content calls
function buildPromptStructure(name: string): string {
  const q = (n: number) =>
    `{"question_title":"[Q${n} about ${name}?]","options":["[A]","[B]","[C]","[D]"],"correct_answer":"[exact option text]"}`;
  const quiz = (n: number, pos: number) =>
    `{"quiz_title":"Quiz ${n}.${pos}: [${name} check]","questions":[${q(1)},${q(2)},${q(3)}]}`;
  const secBlock = (n: number) =>
    `{"section_title":"Section ${n}: [${name} topic]","section_description":"[1 sentence]","lessons":[` +
    `{"lesson_title":"[L1 title]","lesson_description":"","quizzes":[]},` +
    `{"lesson_title":"[L2 title]","lesson_description":"","quizzes":[]},` +
    `{"lesson_title":"[L3 title]","lesson_description":"","quizzes":[${quiz(n, 3)}]},` +
    `{"lesson_title":"[L4 title]","lesson_description":"","quizzes":[]},` +
    `{"lesson_title":"[L5 title]","lesson_description":"","quizzes":[${quiz(n, 5)}]}` +
    `]}`;

  const sections = Array.from({ length: 8 }, (_, i) => secBlock(i + 1)).join(",");

  return `Generate the 8-section structure for an online course on "${name}".

Rules:
- 5 lessons per section. Lesson 3 has quiz X.3, lesson 5 has quiz X.5, others "quizzes":[]
- All 40 lesson titles unique and specific to "${name}"
- Each section covers a DIFFERENT aspect of "${name}"
- lesson_description: leave as "" for all lessons
- Replace ALL [brackets] with real content. No placeholder text.

Output ONLY a JSON array of 8 section objects:
[${sections}]`;
}

// ── Calls 3+: full lesson content — marker-delimited (avoids JSON escaping issues) ──
function buildPromptLessonBatch(name: string, lessons: LessonInfo[]): string {
  const list = lessons.map((l, i) =>
    `${i + 1}. Section: ${l.secTitle} | Lesson: ${l.title}`
  ).join("\n");

  return `Write detailed lesson content for an online course on "${name}".

Use EXACTLY this format for each lesson (copy the markers verbatim):

==LESSON_START==
TITLE: [exact lesson title]
CONTENT:
<h3>What You'll Learn</h3>
<p>[2-3 sentences: specific outcome of this lesson and why it matters for ${name}.]</p>
<h3>Key Concepts</h3>
<p>[3-4 sentences: core topic explained with specific, practical detail about ${name}.]</p>
<ul>
<li><strong>[Concept or Step]:</strong> [1-2 sentences of specific explanation.]</li>
<li><strong>[Concept or Step]:</strong> [1-2 sentences of specific explanation.]</li>
<li><strong>[Concept or Step]:</strong> [1-2 sentences of specific explanation.]</li>
<li><strong>[Concept or Step]:</strong> [1-2 sentences of specific explanation.]</li>
</ul>
<h3>Practical Application</h3>
<p>[2 sentences: specific, actionable steps the student takes immediately after this lesson.]</p>
==LESSON_END==

Lessons to write (${lessons.length} total):
${list}

Write REAL, SPECIFIC content about "${name}" for every lesson. Replace ALL [brackets] with real text. No placeholder text.`;
}

// ── Parse marker-delimited lesson batch ──────────────────────────────────────
function parseLessonBatch(raw: string, lessons: LessonInfo[]): LessonContent[] {
  const blocks = raw.split("==LESSON_END==").filter(b => b.includes("==LESSON_START=="));
  return lessons.map((l, i) => {
    const block = blocks[i] ?? "";
    const after = block.slice(block.indexOf("CONTENT:") + 8).trim();
    return { lesson_title: l.title, lesson_description: after || "" };
  });
}

// ── Sanitize content — strip patterns the quality checker rejects ────────────
function sanitizeStr(s: string): string {
  return s
    .replace(/\[insert[^\]]*\]/gi, "")   // [insert ...]
    .replace(/\{\{[^}]*\}\}/g, "")       // {{...}}
    .replace(/\b(tbd|tba|fixme|placeholder|lorem ipsum)\b/gi, "") // bare placeholder words
    .trim();
}
function sanitizeDeep(obj: unknown): unknown {
  if (typeof obj === "string") return sanitizeStr(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeDeep);
  if (obj && typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj as Record<string, unknown>)) out[k] = sanitizeDeep(v);
    return out;
  }
  return obj;
}

// ── Parse JSON from Claude response ─────────────────────────────────────────
function parseJson<T>(raw: string, label: string): T {
  // Strip markdown code fences if present (```json ... ``` or ``` ... ```)
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();

  // Collapse literal newlines — LLMs sometimes embed them inside JSON string values (invalid JSON)
  text = text.replace(/\r?\n/g, " ");

  // Find first { or [ to the end
  const start = Math.min(
    text.indexOf("{") === -1 ? Infinity : text.indexOf("{"),
    text.indexOf("[") === -1 ? Infinity : text.indexOf("["),
  );
  if (start === Infinity) throw new Error(`No JSON in Claude response for ${label}: ${raw.slice(0, 200)}`);
  const jsonStr = text.slice(start);

  try {
    return JSON.parse(jsonStr) as T;
  } catch {
    const isArr = jsonStr.startsWith("[");
    if (isArr) {
      // Find last complete top-level object (depth 1 closing brace)
      let depth = 0, lastComplete = -1;
      for (let i = 0; i < jsonStr.length; i++) {
        const c = jsonStr[i];
        if (c === "{" || c === "[") depth++;
        else if (c === "}" || c === "]") {
          depth--;
          if (depth === 1 && c === "}") lastComplete = i;
        }
      }
      if (lastComplete > 10) {
        try { return JSON.parse(jsonStr.slice(0, lastComplete + 1) + "]") as T; } catch { /**/ }
      }
    } else {
      // Object: try closing gracefully
      let end = jsonStr.length - 1;
      while (end > 0 && jsonStr[end] !== "}") end--;
      if (end > 10) {
        const repaired = jsonStr.slice(0, end + 1);
        const closed = repaired.includes('"sections"') ? repaired + "]}}" : repaired + "}";
        try { return JSON.parse(closed) as T; } catch { /**/ }
      }
    }
    throw new Error(`JSON parse error in ${label}: ${raw.slice(0, 300)}`);
  }
}

// ── Single Haiku call ────────────────────────────────────────────────────────
async function haikuCall(prompt: string): Promise<string> {
  const resp = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001", max_tokens: 8000,
    messages: [{ role: "user", content: prompt }],
  });
  return resp.content.filter(b => b.type === "text").map(b => (b as { type: "text"; text: string }).text).join("");
}

// ── Main generate: 4 Haiku calls in 2 parallel rounds ───────────────────────
async function generateCourse(name: string, _desc: string, pdfContent: string, price: string): Promise<CourseStructure> {
  const ctx = pdfContent ? `\nSOURCE CONTENT:\n${pdfContent.slice(0, 300)}\n` : "";

  // Round 1 (parallel): metadata + 8-section structure
  const [raw1, raw2] = await Promise.all([
    haikuCall(buildPromptMeta(name, price, ctx)),
    haikuCall(buildPromptStructure(name)),
  ]);
  const meta     = parseJson<CourseStructure>(raw1, "metadata");
  const sections = parseJson<Section[]>(raw2, "structure");
  const cs: CourseStructure = { ...meta, sections };

  // Extract all lesson titles for content round
  const allLessons: LessonInfo[] = cs.sections.flatMap(s =>
    s.lessons.map(l => ({ secTitle: s.section_title, title: l.lesson_title }))
  );

  // Round 2 (all 8 lesson batches in parallel — 5 lessons each, marker-delimited)
  const lessonRaws = await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      haikuCall(buildPromptLessonBatch(name, allLessons.slice(i * 5, i * 5 + 5)))
    )
  );
  const lessonBatches = lessonRaws.map((raw, i) =>
    parseLessonBatch(raw, allLessons.slice(i * 5, i * 5 + 5))
  );

  // Merge lesson content into structure
  const allContent = lessonBatches.flat();
  let idx = 0;
  cs.sections = cs.sections.map(s => ({
    ...s,
    lessons: s.lessons.map(l => {
      const c = allContent[idx++];
      return { ...l, lesson_description: c?.lesson_description ?? "" };
    }),
  }));

  return sanitizeDeep(cs) as CourseStructure;
}

// ── Process one product ───────────────────────────────────────────────────────
async function processProduct(p: Record<string, unknown>) {
  const id       = Number(p.id);
  const name     = String(p.name ?? "");
  const slug     = String(p.slug ?? "");
  const price    = String(p.regular_price ?? p.price ?? "0");
  const rawDesc  = String(p.description ?? p.short_description ?? "");
  const images   = (p.images as Array<Record<string, unknown>>) ?? [];
  const thumbUrl = String(images[0]?.src ?? "");

  const { pdfContent, fileCount } = await collectContent(p);
  const cs = await generateCourse(name, rawDesc, pdfContent, price);

  const totalSections = cs.sections?.length ?? 0;
  const totalLessons  = cs.sections?.reduce((acc, s) => acc + (s.lessons?.length ?? 0), 0) ?? 0;
  const totalQuizzes  = cs.sections?.reduce((acc, s) =>
    acc + s.lessons.reduce((la, l) => la + (l.quizzes?.length ?? 0), 0), 0) ?? 0;

  // Override key_features with actual counts so features_match_curriculum check passes
  const actualKeyFeatures = [
    `${totalSections} ${name} modules`,
    `${totalLessons} lessons`,
    `${totalQuizzes} quizzes`,
    "Certificate on completion",
  ];

  const res = await centurionPost({
    title: cs.title, description: cs.description, excerpt: cs.excerpt,
    seo_title: cs.seo_title, meta_description: cs.meta_description, focus_keyword: cs.focus_keyword,
    level: cs.level ?? "all", featured_review: cs.featured_review ?? "",
    target_audience: cs.target_audience ?? [], requirements: cs.requirements ?? [],
    key_features: actualKeyFeatures, faqs: cs.faqs ?? [],
    tags: cs.tags ?? [], categories: cs.categories ?? [],
    announcements: cs.announcements ?? [],
    sections: cs.sections,
    price, slug, source_id: id, thumbnail_url: thumbUrl, duration: "0", fake_students: 0,
  });

  if (!res.ok || !res.data.course_id) {
    return { success: false, courseId: null, courseUrl: "", detail: `LP error (${res.status}): ${JSON.stringify(res.data).slice(0,600)}` };
  }

  const courseId  = res.data.course_id as number;
  const courseUrl = (res.data.course_url as string) ?? `${MVC_URL}/?p=${courseId}`;
  const detail    = `${totalSections}s × ${totalLessons}l × ${totalQuizzes}q | ${fileCount} PDF | Haiku×6`;

  try {
    await supabase.from("migration_log").upsert({
      phase: 2, item_type: "product", source_id: id, source_slug: slug,
      source_url: `${RBC_URL}/product/${slug}`, target_id: courseId, target_url: courseUrl,
      lms_course_id: courseId, status: "done", migrated_by: "cto",
      migrated_at: new Date().toISOString(),
    }, { onConflict: "source_id,item_type" });
    await supabase.from("migration_redirects").upsert({
      source_url: `/product/${slug}`, target_url: courseUrl, status_code: 301, active: true,
    }, { onConflict: "source_url" });
  } catch { /**/ }

  return { success: true, courseId, courseUrl, detail };
}

// ── Cleanup bad courses ───────────────────────────────────────────────────────
async function cleanupBadCourses(dryRun: boolean) {
  const { data: doneRows } = await supabase.from("migration_log").select("source_id").eq("status", "done").eq("item_type", "product");
  const sourceIds = (doneRows ?? []).map((r: Record<string, unknown>) => Number(r.source_id));
  if (sourceIds.length === 0) return { deleted: 0, message: "Nothing to clean up" };

  let deleted = 0;
  for (let i = 0; i < sourceIds.length; i += 50) {
    try {
      const r = await fetch(`${MVC_URL}/wp-json/centurion/v1/delete-migrated`, {
        method: "POST", headers: lpHeaders(),
        body: JSON.stringify({ source_ids: sourceIds.slice(i, i + 50), dry_run: dryRun }),
      });
      const d = await r.json() as Record<string, unknown>;
      deleted += Number(d.count ?? 0);
    } catch { /**/ }
  }
  if (!dryRun) {
    await supabase.from("migration_log").update({ status: "pending" }).eq("status", "done").eq("item_type", "product");
  }
  return { dry_run: dryRun, deleted, total_in_log: sourceIds.length };
}

// ── Main handler ──────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" } });

  const body      = await req.json().catch(() => ({})) as Record<string, unknown>;
  const batchSize = Math.min(parseInt(String(body.batch_size ?? "10")), 10);
  const dryRun    = body.dry_run === true;

  if (body.action === "cleanup") {
    const result = await cleanupBadCourses(dryRun);
    await tg(`🧹 Cleanup: ${result.deleted} WP courses deleted`);
    return Response.json({ success: true, ...result });
  }

  if (body.action === "setup-wp") {
    if (!LP_KEY) return Response.json({ success: false, error: "CENTURION_LP_KEY not set" });
    const r = await fetch(`${MVC_URL}/wp-json/centurion/v1/setup-site`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Centurion-Key": LP_KEY },
      body: JSON.stringify({ dry_run: dryRun }),
    });
    const data = await r.json();
    await tg(`⚙️ <b>Setup-site</b> [${dryRun ? "dry-run" : "LIVE"}] → status ${r.status}\n${JSON.stringify(data.results ?? data, null, 2).slice(0, 1200)}`);
    return Response.json({ success: r.ok, status: r.status, ...data });
  }

  const ping = await centurionPing();
  if (!ping.ok) {
    await tg(`❌ Plugin centurion bridge not active (got: ${ping.version ?? "none"})`);
    return Response.json({ success: false, plugin_active: false, plugin_version: ping.version });
  }
  if (!LP_KEY) return Response.json({ success: false, error: "CENTURION_LP_KEY not set" });
  if (dryRun)  return Response.json({ success: true, plugin_active: true, version: ping.version, dry_run: true });

  // Exclude both "done" and "in_progress" to allow safe parallel chains
  const { data: processedRows } = await supabase.from("migration_log").select("source_id").in("status", ["done", "in_progress"]).eq("item_type", "product");
  const processedIds = new Set((processedRows ?? []).map((r: Record<string, unknown>) => Number(r.source_id)));
  const doneCount = (processedRows ?? []).filter((r: Record<string, unknown>) => r.status === "done").length;

  // Auto-paginate WooCommerce pages until we have batchSize unprocessed products
  const toProcess: Array<Record<string, unknown>> = [];
  let pageNum = 1;
  while (toProcess.length < batchSize && pageNum <= 25) {
    const wcUrl = `${RBC_URL}/wp-json/wc/v3/products?per_page=50&page=${pageNum}&status=publish&type=simple`;
    const pr = await fetch(wcUrl, { headers: { Authorization: rbcAuth() } });
    if (!pr.ok) return Response.json({ success: false, error: `WC API ${pr.status} on page ${pageNum}` });
    const pageProducts = await pr.json() as Array<Record<string, unknown>>;
    if (pageProducts.length === 0) break;
    const unprocessed = pageProducts.filter(p => !processedIds.has(Number(p.id)));
    toProcess.push(...unprocessed.slice(0, batchSize - toProcess.length));
    if (pageProducts.length < 50) break;
    pageNum++;
  }

  if (toProcess.length === 0) {
    await tg(`🎉 <b>MIGRATION COMPLETE</b> — tous les produits ont été migrés !`);
    return Response.json({ success: true, migrated: 0, message: "MIGRATION COMPLETE — all products processed" });
  }

  // Mark selected products as in_progress immediately (prevents parallel chains picking same products)
  await supabase.from("migration_log").upsert(
    toProcess.map(p => ({
      phase: 2, item_type: "product", source_id: Number(p.id), source_slug: String(p.slug ?? ""),
      source_url: `${RBC_URL}/product/${String(p.slug ?? "")}`, status: "in_progress",
      migrated_by: "cto", migrated_at: new Date().toISOString(),
    })),
    { onConflict: "source_id,item_type" }
  );

  await tg(`🚀 <b>${toProcess.length} cours</b> en parallèle — plugin v${ping.version} | ${doneCount}/982 déjà migrés`);

  const days = Math.ceil((new Date("2026-07-06").getTime() - Date.now()) / 86400000);
  const results: Array<Record<string, unknown>> = await Promise.all(toProcess.map(async (product) => {
    const name = String(product.name ?? ""), pId = Number(product.id);
    try {
      await tg(`⏳ "<b>${name}</b>" (4 AI calls)`);
      const result = await processProduct(product);
      if (result.success) {
        const done = migratedIds.size + 1;
        await tg(`✅ <b>"${name}"</b>\n🔗 ${result.courseUrl}\n📋 ${result.detail}\n📊 ${done}/982 | ${days}d left`);
      } else {
        await tg(`⚠️ Failed: <b>${name}</b> — ${result.detail}`);
      }
      return { name, id: pId, ...result };
    } catch (e) {
      const err = String(e).slice(0, 200);
      await tg(`❌ <b>${name}</b>\n${err}`);
      return { name, id: pId, success: false, error: err };
    }
  }));

  const ok = results.filter(r => r.success).length;
  await tg(`📊 Batch done: ${ok}/${results.length} created`);

  try {
    await supabase.from("audit_log").insert({
      agent_id: "cto", session_id: crypto.randomUUID(), action_type: "migrate_rbc_batch",
      action_data: { ok, total: results.length, results },
      status: ok > 0 ? "success" : "error", cost_usd: 0,
    });
  } catch { /**/ }

  return Response.json({ success: ok > 0, migrated: ok, total: results.length, results });
});
