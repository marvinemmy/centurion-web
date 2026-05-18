/**
 * generate-course-thumbnails.mjs
 *
 * Génère 1 thumbnail DALL-E 3 par cours (ou blog post),
 * upload vers Supabase Storage, et met à jour thumbnail_url dans la DB.
 *
 * PRÉREQUIS :
 *   1. Créer un bucket PUBLIC "thumbnails" dans Supabase Dashboard → Storage
 *   2. $env:OPENAI_API_KEY = "sk-proj-..."
 *
 * Usage :
 *   node scripts/generate-course-thumbnails.mjs
 *   node scripts/generate-course-thumbnails.mjs --type=blog
 *   node scripts/generate-course-thumbnails.mjs --dry
 *   node scripts/generate-course-thumbnails.mjs --limit=50
 *   node scripts/generate-course-thumbnails.mjs --from=100
 */

import { createClient } from '@supabase/supabase-js'
import { writeFileSync, readFileSync, existsSync } from 'fs'

// ── Config ────────────────────────────────────────────────────────────────────

const SUPABASE_URL = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SUPABASE_SK  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const OPENAI_KEY   = process.env.OPENAI_API_KEY
const BUCKET       = 'thumbnails'
const PROGRESS_FILE = './scripts/.thumbnail-progress.json'
const RATE_DELAY_MS = 4200   // ~14 img/min (DALL-E 3 tier-1 = 15/min max)
const COST_PER_IMG  = 0.04   // DALL-E 3 standard 1024×1024

const isDry    = process.argv.includes('--dry')
const type     = process.argv.find(a => a.startsWith('--type='))?.split('=')[1] ?? 'courses'
const limitArg = process.argv.find(a => a.startsWith('--limit='))
const fromArg  = process.argv.find(a => a.startsWith('--from='))
const LIMIT    = limitArg ? parseInt(limitArg.split('=')[1]) : Infinity
const FROM     = fromArg  ? parseInt(fromArg.split('=')[1])  : 0

if (!OPENAI_KEY) {
  console.error('\n\x1b[31m❌  OPENAI_API_KEY manquant.\x1b[0m\n')
  console.error('   Dans PowerShell :  \x1b[33m$env:OPENAI_API_KEY = "sk-proj-..."\x1b[0m')
  console.error('   Puis relancer  :   \x1b[33mnode scripts/generate-course-thumbnails.mjs\x1b[0m\n')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SK, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// ── Prompts par catégorie ─────────────────────────────────────────────────────

const BASE_PROMPTS = {
  marketing: `Cinematic dark editorial photograph. Abstract digital marketing concept: holographic golden data streams and glowing amber analytics graphs floating in deep black space, dynamic particle networks connecting nodes, warm amber-gold luminous light against pure matte black background. Dramatic volumetric lighting, ultra-sharp lens, fine film grain, premium editorial luxury aesthetic. No text, no people, no watermark.`,
  funnels:   `Cinematic dark architectural photograph. Abstract golden conversion funnel: luminous amber pathway narrowing through a dark obsidian corridor into a single brilliant vanishing point of warm light, precise geometric lines, particles of gold flowing inward. Deep black shadows, dramatic rim lighting, editorial luxury quality. No text, no people, no watermark.`,
  business:  `Dark luxury editorial photograph. Penthouse office at night overlooking a city skyline, warm amber city lights through floor-to-ceiling glass, dark polished marble surfaces, single directional golden desk lamp, deep contrast. Cinematic Rembrandt lighting, premium atmosphere, hyper-realistic. No text, no people, no watermark.`,
  content:   `Cinematic dark studio editorial photograph. Professional cinema camera on carbon fiber tripod in complete darkness, single warm amber key light illuminating the lens with dramatic bokeh, subtle golden rim light on equipment edges, deep black background. Editorial luxury aesthetic, ultra-sharp focus, premium commercial photography. No text, no people, no watermark.`,
  mindset:   `Epic dark landscape photograph. Dramatic mountain summit rising above storm clouds at golden hour, powerful amber-gold light rays breaking through darkness, symbolic and aspirational scale, cinematic ultra-wide composition, long exposure quality. No people visible, premium nature editorial. No text, no watermark.`,
}

const FALLBACK_PROMPT = BASE_PROMPTS.business

// ── Terminal UI ───────────────────────────────────────────────────────────────

const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  gold:   '\x1b[33m',
  green:  '\x1b[32m',
  red:    '\x1b[31m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
  white:  '\x1b[97m',
}

function bar(pct, width = 28) {
  const filled = Math.round(pct * width)
  return C.gold + '█'.repeat(filled) + C.gray + '░'.repeat(width - filled) + C.reset
}

function fmtTime(seconds) {
  if (seconds < 60)  return `${Math.round(seconds)}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`
}

function fmtCost(n) { return `$${(n * COST_PER_IMG).toFixed(2)}` }

let _statusLine = ''
function printDone(msg) {
  process.stdout.write('\r\x1b[K' + msg + '\n')
  process.stdout.write(_statusLine)
}
function setStatus(msg) {
  _statusLine = msg
  process.stdout.write('\r\x1b[K' + msg)
}

// ── Prompt helpers ────────────────────────────────────────────────────────────

function extractTopicWords(title) {
  const stop = new Set(['the','a','an','and','or','of','in','on','to','for','with','how','your','my','our','all','get','can','will','this','that','its','at','by','from','as','into','what','when','why','which'])
  return title
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stop.has(w.toLowerCase()))
    .slice(0, 4)
    .join(', ')
}

function buildPrompt(title, category) {
  const base  = BASE_PROMPTS[category] ?? FALLBACK_PROMPT
  const topic = extractTopicWords(title)
  return topic ? `${base} Visual theme inspired by: ${topic}.` : base
}

// ── API / Storage helpers ─────────────────────────────────────────────────────

async function generateImage(prompt) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${OPENAI_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'dall-e-3', prompt, n: 1, size: '1024x1024', quality: 'standard' }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(`OpenAI ${res.status}: ${err?.error?.message ?? res.statusText}`)
  }
  return (await res.json()).data[0].url
}

async function downloadBuffer(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download ${res.status}`)
  return Buffer.from(await res.arrayBuffer())
}

async function uploadToStorage(id, buffer, folder) {
  const path = `${folder}/${id}.png`
  const { error } = await supabase.storage.from(BUCKET).upload(path, buffer, { contentType: 'image/png', upsert: true })
  if (error) throw new Error(`Storage: ${error.message}`)
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`
}

async function updateDB(table, id, url) {
  const { error } = await supabase.from(table).update({ thumbnail_url: url }).eq('id', id)
  if (error) throw new Error(`DB: ${error.message}`)
}

// ── Progress persistence ──────────────────────────────────────────────────────

function loadProgress() {
  if (!existsSync(PROGRESS_FILE)) return new Set()
  try { return new Set(JSON.parse(readFileSync(PROGRESS_FILE, 'utf8')).done ?? []) }
  catch { return new Set() }
}
function saveProgress(done) {
  writeFileSync(PROGRESS_FILE, JSON.stringify({ done: [...done], at: new Date().toISOString() }, null, 2))
}

// ── Main ──────────────────────────────────────────────────────────────────────

const TABLE  = type === 'blog' ? 'blog_posts' : 'courses'
const FOLDER = type === 'blog' ? 'blog'       : 'courses'

// Header
console.log(`\n${C.bold}${C.gold}  ╔══════════════════════════════════════════════════════╗`)
console.log(`  ║   Marcus Vance — AI Thumbnail Generator              ║`)
console.log(`  ╚══════════════════════════════════════════════════════╝${C.reset}\n`)
console.log(`  ${C.gray}Type    ${C.reset}${type}  ${C.gray}|  Model  ${C.reset}DALL-E 3 std 1024×1024  ${C.gray}|  ${isDry ? C.cyan + 'DRY RUN' : C.green + 'LIVE'}${C.reset}`)

// Fetch
process.stdout.write(`\n  ${C.gray}Fetching records from Supabase...${C.reset}`)
const { data: allRecords, error: fetchErr } = await supabase
  .from(TABLE)
  .select(type === 'blog' ? 'id, title, category:blog_categories(slug)' : 'id, title, category')
  .is('thumbnail_url', null)
  .eq('is_published', true)
  .order(type === 'courses' ? 'sort_order' : 'published_at', { ascending: true })

if (fetchErr) { console.error(`\n\n${C.red}❌  ${fetchErr.message}${C.reset}\n`); process.exit(1) }

const all   = allRecords ?? []
const slice = all.slice(FROM, FROM + LIMIT)

console.log(`\r  ${C.green}✓${C.reset}  ${C.bold}${all.length}${C.reset} records sans thumbnail trouvés\n`)
console.log(`  ${C.gray}À traiter   ${C.reset}${slice.length}  ${C.gray}(from=${FROM}${LIMIT < Infinity ? ', limit=' + LIMIT : ''})`)
console.log(`  ${C.gray}Coût estimé ${C.reset}${C.gold}${C.bold}${fmtCost(slice.length)}${C.reset}  ${C.gray}(${slice.length} × $${COST_PER_IMG})`)
console.log(`  ${C.gray}Durée est.  ${C.reset}~${fmtTime(slice.length * RATE_DELAY_MS / 1000)}  ${C.gray}(14 img/min DALL-E 3 tier-1)`)

if (isDry) {
  console.log(`\n  ${C.cyan}── DRY RUN : aperçu des 5 premiers prompts ──${C.reset}\n`)
  slice.slice(0, 5).forEach((r, i) => {
    const cat = type === 'blog' ? (r.category?.slug ?? 'business') : r.category
    console.log(`  ${C.bold}[${i + 1}]${C.reset} ${r.title}`)
    console.log(`      ${C.gray}cat :${C.reset} ${cat}`)
    console.log(`      ${C.gray}prompt :${C.reset} ${buildPrompt(r.title, cat).slice(0, 110)}...`)
    console.log()
  })
  process.exit(0)
}

console.log(`\n  ${C.gray}${'─'.repeat(54)}${C.reset}\n`)

const done      = loadProgress()
const startTime = Date.now()
const times     = []
let ok = 0, fail = 0, skipped = 0

// ── Spinner live ──────────────────────────────────────────────────────────────
const SPIN  = ['⠋','⠙','⠹','⠸','⠼','⠴','⠦','⠧','⠇','⠏']
let spinIdx = 0
let phase   = ''   // updated by each step

function buildStatusLine(i, total) {
  const pct       = i / total
  const avgMs     = times.length ? times.reduce((a, b) => a + b, 0) / times.length : RATE_DELAY_MS
  const remaining = (total - i) * avgMs / 1000
  const speed     = times.length ? Math.round(60000 / avgMs) : '—'
  const s         = SPIN[spinIdx++ % SPIN.length]
  return (
    `  ${bar(pct)} ${C.bold}${i}/${total}${C.reset}  ${C.gold}${(pct * 100).toFixed(1)}%${C.reset}` +
    `  ${C.gray}⚡${C.reset}${speed}/min  ${C.gray}⏱${C.reset}${fmtTime(remaining)}  ${C.gray}💰${C.reset}${fmtCost(ok)}` +
    `  ${C.cyan}${s}${C.reset} ${phase}`
  )
}

function startSpinner(i, total) {
  return setInterval(() => setStatus(buildStatusLine(i, total)), 80)
}

// ── Loop ──────────────────────────────────────────────────────────────────────

for (let i = 0; i < slice.length; i++) {
  const r     = slice[i]
  const cat   = type === 'blog' ? (r.category?.slug ?? 'business') : r.category
  const total = slice.length
  const label = `${C.gray}[${FROM + i + 1}/${all.length}]${C.reset}`

  if (done.has(r.id)) {
    skipped++
    phase = `${C.dim}skip${C.reset}`
    setStatus(buildStatusLine(i, total))
    printDone(`  ${C.gray}⏭  ${label} ${C.dim}${r.title.slice(0, 60)}${C.reset}  ${C.gray}(déjà fait)${C.reset}`)
    continue
  }

  const t0 = Date.now()
  let spinner

  try {
    // Step 1 — Generate (longest ~8-12s)
    phase   = `${C.gold}Generating…${C.reset}  ${C.dim}${r.title.slice(0, 30)}${r.title.length > 30 ? '…' : ''}${C.reset}`
    spinner = startSpinner(i, total)
    const prompt = buildPrompt(r.title, cat)
    const imgUrl = await generateImage(prompt)

    // Step 2 — Download (~1-2s)
    phase = `${C.cyan}Downloading…${C.reset}`
    const buffer = await downloadBuffer(imgUrl)

    // Step 3 — Upload to Supabase (~1-2s)
    phase = `${C.cyan}Uploading…${C.reset}`
    const pubUrl = await uploadToStorage(r.id, buffer, FOLDER)

    // Step 4 — Update DB (~0.5s)
    phase = `${C.cyan}Saving DB…${C.reset}`
    await updateDB(TABLE, r.id, pubUrl)

    clearInterval(spinner)
    done.add(r.id)
    saveProgress(done)
    ok++
    times.push(Date.now() - t0)
    if (times.length > 20) times.shift()

    printDone(`  ${C.green}✓${C.reset}  ${label} ${r.title.slice(0, 65)}  ${C.gray}${fmtTime((Date.now() - t0) / 1000)}${C.reset}`)

  } catch (err) {
    clearInterval(spinner)
    fail++
    printDone(`  ${C.red}✗${C.reset}  ${label} ${r.title.slice(0, 50)}  ${C.red}${err.message.slice(0, 45)}${C.reset}`)
  }

  // Rate-limit pause (visible in spinner)
  if (i < slice.length - 1) {
    phase = `${C.gray}Rate-limit pause…${C.reset}`
    spinner = startSpinner(i + 1, total)
    await new Promise(r => setTimeout(r, RATE_DELAY_MS))
    clearInterval(spinner)
  }
}

// Final
setStatus(`  ${bar(1)} ${C.bold}${slice.length}/${slice.length}${C.reset}  ${C.gold}100%${C.reset}  ${C.gray}💰${C.reset}${fmtCost(ok)} dépensé`)
console.log('\n')

const elapsed = (Date.now() - startTime) / 1000
console.log(`  ${C.bold}${C.green}✅  Terminé en ${fmtTime(elapsed)}${C.reset}`)
console.log(`  ${C.green}✓${C.reset} ${ok} générées  ${C.gray}|${C.reset}  ${C.cyan}⏭${C.reset} ${skipped} skippées  ${C.gray}|${C.reset}  ${fail > 0 ? C.red : C.gray}✗${C.reset} ${fail} erreurs`)
console.log(`  ${C.gold}💰  Coût réel : ${fmtCost(ok)}${C.reset}  ${C.gray}(${ok} × $${COST_PER_IMG})${C.reset}`)
if (fail > 0) console.log(`\n  ${C.gold}🔄  Relancez — les succès sont skippés automatiquement.${C.reset}`)
console.log()
