// generate-courses-bulk v2 — OpenAI fallback when Anthropic credits are out
import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);
const TG_BOT  = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const TG_CHAT = Deno.env.get("TELEGRAM_CHAT_ID") ?? "";
const OPENAI_KEY = Deno.env.get("OPENAI_API_KEY") ?? "";

async function tg(msg: string) {
  if (!TG_BOT || !TG_CHAT) return;
  await fetch(`https://api.telegram.org/bot${TG_BOT}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: TG_CHAT, text: msg.slice(0, 4000), parse_mode: "HTML" }),
  }).catch(() => {});
}

function toSlug(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g,"").replace(/\s+/g,"-").replace(/-+/g,"-").slice(0,80);
}

function categorize(title: string): string {
  const t = title.toLowerCase();
  if (t.match(/\b(market|ads?|seo|email|brand|social|traffic|advertis|google|facebook|tiktok|instagram|linkedin|twitter|pinterest|youtube|paid|influenc|promot|campaign)\b/)) return "marketing";
  if (t.match(/\b(funnel|landing|convert|sales page|opt.in|lead magnet|cro|a\/b|split test|persuasion|copywrite|copy|headline|hook)\b/)) return "funnels";
  if (t.match(/\b(mindset|productiv|focus|habit|procrastin|success|mental|confidence|motivat|discipline|leader|emotional|resilience|stress|anxiety|burnout|mindful|meditation|goal|purpose|habit)\b/)) return "mindset";
  if (t.match(/\b(content|writ|video|podcast|story|blog|script|caption|newsletter|youtube channel|tiktok content|reel|short.form|audio|canva|design|graphic|publish|ebook|course creat)\b/)) return "content";
  return "business";
}

async function gptCall(prompt: string): Promise<string> {
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${OPENAI_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      max_tokens: 3000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const d = await r.json() as Record<string,unknown>;
  return (((d.choices as Array<{message:{content:string}}>)?.[0])?.message?.content) ?? "";
}

function parseJson<T>(raw: string): T | null {
  let text = raw.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```\s*$/,"").trim();
  text = text.replace(/\r?\n/g," ");
  const start = Math.min(text.indexOf("{") === -1 ? Infinity : text.indexOf("{"), text.indexOf("[") === -1 ? Infinity : text.indexOf("["));
  if (start === Infinity) return null;
  try { return JSON.parse(text.slice(start)) as T; } catch { return null; }
}

async function generateAndInsert(topic: string): Promise<{ok:boolean;slug:string;detail:string}> {
  const prompt = `Create an online course on: "${topic}"

Output ONLY valid compact JSON:
{
  "title": "[compelling outcome-focused title, 6-10 words]",
  "excerpt": "[2 sentences: who this is for and the transformation they get]",
  "sections": [
    {"title": "Section 1: [first aspect of ${topic}]", "lessons": [
      {"title": "[lesson title 1]", "type": "lesson"},
      {"title": "[lesson title 2]", "type": "lesson"},
      {"title": "[lesson title 3]", "type": "lesson"},
      {"title": "Quiz 1.3: [knowledge check]", "type": "quiz"},
      {"title": "[lesson title 4]", "type": "lesson"},
      {"title": "[lesson title 5]", "type": "lesson"},
      {"title": "Quiz 1.5: [mastery check]", "type": "quiz"}
    ]}
  ]
}

Generate exactly 8 sections with 7 items each (5 lessons + 2 quizzes at positions 3 and 6).
All content specific to "${topic}". No brackets in output. No placeholder text.`;

  const raw = await gptCall(prompt);
  const parsed = parseJson<{title:string;excerpt:string;sections:Array<{title:string;lessons:Array<{title:string;type:string}>}>}>(raw);
  if (!parsed?.title || !parsed?.sections?.length) return { ok:false, slug:toSlug(topic), detail:"parse failed" };

  const slug = toSlug(parsed.title);
  const { data: existing } = await supabase.from("courses").select("id").eq("slug",slug).maybeSingle();
  if (existing) return { ok:false, slug, detail:"duplicate slug" };

  const category = categorize(parsed.title + " " + topic);
  const { data: course, error: ce } = await supabase.from("courses").insert({
    slug, title: parsed.title, excerpt: parsed.excerpt,
    content: "", category, is_published: true, sort_order: 0,
  }).select("id").single();
  if (ce || !course) return { ok:false, slug, detail:`course insert: ${ce?.message}` };

  let lessonCount = 0;
  for (let si = 0; si < parsed.sections.length; si++) {
    const sec = parsed.sections[si];
    const { data: srow, error: se } = await supabase.from("course_sections").insert({
      course_id: course.id, title: sec.title, description: "", sort_order: si,
    }).select("id").single();
    if (se || !srow) continue;
    for (let li = 0; li < (sec.lessons ?? []).length; li++) {
      const l = sec.lessons[li];
      await supabase.from("lessons").insert({
        course_id: course.id, section_id: srow.id, title: l.title,
        lesson_type: l.type === "quiz" ? "quiz" : "lesson",
        is_preview: li === 0, sort_order: li, content: "",
      });
      lessonCount++;
    }
  }
  return { ok:true, slug, detail:`${parsed.sections.length}s × ${lessonCount}l` };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"*"} });

  const body = await req.json().catch(() => ({})) as Record<string,unknown>;
  const topics = (body.topics as string[]) ?? [];
  const batchSize = Math.min(parseInt(String(body.batch_size ?? "5")), 10);
  const dryRun = body.dry_run === true;

  if (topics.length === 0) {
    const { count } = await supabase.from("courses").select("*", { count:"exact", head:true });
    return Response.json({ ok:true, current_courses: count });
  }
  if (dryRun) return Response.json({ ok:true, dry_run:true, would_process: topics.slice(0, batchSize) });

  const batch = topics.slice(0, batchSize);
  await tg(`🚀 Generating <b>${batch.length} courses</b> via OpenAI`);

  const results = await Promise.all(batch.map(async (topic) => {
    try {
      const r = await generateAndInsert(topic);
      if (r.ok) await tg(`✅ <b>${r.slug}</b> — ${r.detail}`);
      else await tg(`⚠️ ${topic}: ${r.detail}`);
      return r;
    } catch (e) {
      const err = String(e).slice(0,200);
      await tg(`❌ ${topic}: ${err}`);
      return { ok:false, slug:toSlug(topic), detail:err };
    }
  }));

  const ok = results.filter(r => r.ok).length;
  const { count } = await supabase.from("courses").select("*", { count:"exact", head:true });
  await tg(`📊 Batch: ${ok}/${batch.length} | Total: ${count}/1000`);
  return Response.json({ ok: ok > 0, created: ok, total: batch.length, current_total: count, results });
});
