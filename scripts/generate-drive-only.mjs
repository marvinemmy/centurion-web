#!/usr/bin/env node
/**
 * generate-drive-only.mjs
 * Génère tout le contenu des cours et le sauvegarde UNIQUEMENT sur Google Drive.
 * Aucune écriture Supabase — utilisé quand Supabase est restreint.
 *
 * Structure Drive :
 *   G:\My Drive\Centurion\content\{lesson_id}.html   — leçons HTML
 *   G:\My Drive\Centurion\content\{lesson_id}.json   — quiz JSON
 *   G:\My Drive\Centurion\courses\{course_id}.json   — plan du cours (sections + titres)
 *   G:\My Drive\Centurion\checkpoints\drive-only.json — checkpoint de reprise
 *
 * Quand Supabase sera de nouveau accessible : node scripts/sync-drive-to-supabase.mjs
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CREDENTIALS = path.join(process.env.USERPROFILE || process.env.HOME, '.claude', '.credentials.json')

const DRIVE_ROOT     = 'G:\\My Drive\\Centurion'
const DRIVE_CONTENT  = path.join(DRIVE_ROOT, 'content')
const DRIVE_COURSES  = path.join(DRIVE_ROOT, 'courses')
const CHECKPOINT     = path.join(DRIVE_ROOT, 'checkpoints', 'drive-only.json')

const CONCURRENCY = 12   // 4 → 12 pour finir en 3h
const MODEL = 'claude-haiku-4-5-20251001'

// ─── Auth — OAuth Bearer (zero cost, covered by Claude Code subscription) ─────
function getToken() {
  try {
    const creds = JSON.parse(fs.readFileSync(CREDENTIALS, 'utf8'))
    const oauth = creds?.claudeAiOauth?.accessToken
    if (oauth) return { token: oauth, bearer: true }
  } catch {}
  const key = process.env.ANTHROPIC_API_KEY
  if (key) return { token: key, bearer: false }
  return null
}

function callClaude(messages, maxTokens = 8000) {
  const auth = getToken()
  if (!auth) throw new Error('No token available')

  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model: MODEL, max_tokens: maxTokens, messages })
    const headers = {
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01',
      'Content-Length': Buffer.byteLength(body),
    }
    if (auth.bearer) {
      headers['Authorization'] = 'Bearer ' + auth.token
    } else {
      headers['x-api-key'] = auth.token
    }

    const req = https.request({
      hostname: 'api.anthropic.com', path: '/v1/messages', method: 'POST', headers
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', async () => {
        try {
          const r = JSON.parse(d)
          if (r.error) {
            const err = new Error(r.error.message)
            err.status = res.statusCode
            reject(err)
          } else {
            resolve(r)
          }
        } catch (e) { reject(e) }
      })
    })
    req.setTimeout(120000, () => { req.destroy(); reject(new Error('Claude timeout')) })
    req.on('error', reject)
    req.write(body); req.end()
  })
}

async function callClaudeWithRetry(messages, maxTokens = 8000) {
  for (let a = 0; a < 8; a++) {
    try {
      return await callClaude(messages, maxTokens)
    } catch (e) {
      const msg = e.message || ''
      if (e.status === 429 || msg.includes('rate_limit') || msg.includes('usage')) {
        log(`🚦 Rate limit — pause 60 min...`)
        await delay(60 * 60 * 1000)
      } else if ((e.status >= 500 || e.status === 529) && a < 7) {
        await delay(5000 * (a + 1))
      } else if (a < 7) {
        await delay(3000)
      } else throw e
    }
  }
}

// ─── Drive helpers ────────────────────────────────────────────────────────────
function ensureDirs() {
  for (const d of [DRIVE_CONTENT, DRIVE_COURSES, path.dirname(CHECKPOINT)]) {
    try { fs.mkdirSync(d, { recursive: true }) } catch {}
  }
}

function driveRead(id, isQuiz) {
  try { return fs.readFileSync(path.join(DRIVE_CONTENT, id + (isQuiz ? '.json' : '.html')), 'utf8') } catch { return null }
}

function driveWrite(id, content, isQuiz) {
  try { fs.writeFileSync(path.join(DRIVE_CONTENT, id + (isQuiz ? '.json' : '.html')), content) } catch {}
}

// ─── Checkpoint ───────────────────────────────────────────────────────────────
function loadCp() {
  try {
    const raw = JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8'))
    return { done: new Set(raw.done || []), failed: raw.failed || [] }
  } catch { return { done: new Set(), failed: [] } }
}

function saveCp(cp) {
  try { fs.writeFileSync(CHECKPOINT, JSON.stringify({ done: [...cp.done], failed: cp.failed })) } catch {}
}

// ─── Content generation ───────────────────────────────────────────────────────
function strip(t) { return t.trim().replace(/^```[a-zA-Z]*\r?\n?/, '').replace(/\n?```\s*$/, '').trim() }

async function genHtml(courseTitle, sectionTitle, lessonTitle) {
  // Single-pass — 1 appel, ~6 000 chars, 3× plus rapide que double-pass
  const m = await callClaudeWithRetry([{ role: 'user', content:
    `Expert formateur. HTML FRANÇAIS complet pour:
Cours: "${courseTitle}" | Section: "${sectionTitle}" | Leçon: "${lessonTitle}"

RÈGLES:
- HTML pur: <h2> <h3> <p> <ul> <li> <strong> <em> <blockquote>
- Commence par <h2>, minimum 4 sous-sections <h3>
- Contenu: intro, théorie clé, exemples concrets, exercice pratique
- TERMINE par </p> ou </ul>
- ZÉRO backtick, ZÉRO balise html/head/body` }], 2000)
  return strip(m.content[0].text ?? '')
}

async function genQuiz(courseTitle, sectionTitle) {
  const prompt = `Quiz 5 questions FRANÇAIS pour: "${courseTitle}" — "${sectionTitle}"
JSON UNIQUEMENT:
{"title":"Quiz — ${sectionTitle.slice(0,35)}","passingScore":80,"questions":[{"q":"Q?","opts":["A","B","C","D"],"correct":0,"explanation":"Expl."},{"q":"Q?","opts":["A","B","C","D"],"correct":1,"explanation":"Expl."},{"q":"Q?","opts":["A","B","C","D"],"correct":2,"explanation":"Expl."},{"q":"Q?","opts":["A","B","C","D"],"correct":3,"explanation":"Expl."},{"q":"Q?","opts":["A","B","C","D"],"correct":0,"explanation":"Expl."}]}`
  for (let a = 0; a < 3; a++) {
    const m = await callClaudeWithRetry([{ role: 'user', content: prompt }], 1000)
    let raw = strip((m.content[0].text ?? '').trim())
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) raw = match[0]
    try { const d = JSON.parse(raw); if (d.questions?.length >= 3) return raw } catch {}
    if (a === 2) throw new Error('Quiz invalide')
  }
}

// ─── Course catalog (1000 courses offline) ───────────────────────────────────
function buildCourseCatalog() {
  const cats = {
    marketing: ['SEO Mastery','Email Marketing','Google Ads Pro','Facebook Ads','Content Marketing','Social Media Strategy','LinkedIn Leads','TikTok Marketing','YouTube Growth','Influencer Marketing','Affiliate Marketing','Brand Building','PR & Media','Marketing Automation','Analytics & Data','Copywriting','Video Marketing','Podcast Marketing','Mobile Marketing','Conversion Optimization','Retargeting Mastery','Local SEO','E-commerce Marketing','B2B Marketing','Growth Hacking','Instagram Marketing','Twitter/X Marketing','Pinterest Marketing','Snapchat Ads','Community Building','Customer Acquisition','Referral Marketing','Product Hunt Launch','AppSumo Launch','Viral Marketing','Storytelling','Newsletter Strategy','Cold Email','Outbound Sales','Account-Based Marketing'],
    funnels: ['Sales Funnel Design','Lead Magnet Creation','Squeeze Page','Tripwire Offers','Upsell Strategy','Downsell Strategy','Order Bumps','Membership Funnels','Webinar Funnels','Product Launch','VSL Funnels','Application Funnels','Challenge Funnels','Summit Funnels','Clickfunnels Mastery','Kartra Funnels','Systeme.io','GoHighLevel','ActiveCampaign','Kajabi','Teachable Setup','Thinkific','ClickBank','JVZoo','Warrior Plus','High-Ticket Funnels','Done-For-You Funnels','Funnel Hacking','Split Testing','Funnel Analytics','Retargeting Funnels','Abandoned Cart','Post-Purchase','Ascension Funnels','Continuity Programs','Book Funnel','Consulting Funnel','Agency Funnel','SaaS Funnel','Franchise Funnel'],
    business: ['Business Model Design','Pricing Strategy','Financial Planning','Legal Basics','Team Building','Remote Work','Productivity Systems','Time Management','Goal Setting','OKR Framework','Delegation','Hiring & Firing','Company Culture','Leadership Skills','Decision Making','Strategic Planning','Market Research','Competitive Analysis','SWOT Analysis','Business Plan','Investor Pitch','Bootstrapping','Venture Capital','Angel Investors','Revenue Streams','Passive Income','Cash Flow','Profit Margins','Cost Reduction','Revenue Growth','Customer Retention','Client Success','B2B Sales','Enterprise Sales','SaaS Business','Agency Business','Consulting Business','Coaching Business','E-commerce Store','Amazon FBA'],
    content: ['Content Strategy','Blog Writing','Video Production','Podcast Creation','Short-Form Content','Long-Form Content','Content Calendar','Repurposing Content','YouTube Channel','Instagram Reels','TikTok Content','Twitter Threads','LinkedIn Content','Newsletter Writing','Case Studies','White Papers','eBook Creation','Online Course Creation','Webinar Content','Live Streaming','Content SEO','Pillar Content','Topic Clusters','Content Distribution','Content Analytics','AI Content Creation','Ghostwriting','Technical Writing','Copyediting','Proofreading','CapCut Editing','Premiere Pro','DaVinci Resolve','Canva Design','Figma Basics','Midjourney','DALL-E Creation','Notion Content OS','Content Monetization','UGC Content'],
    mindset: ['Growth Mindset','Morning Routine','Evening Routine','Meditation Practice','Journaling','Deep Work','Focus & Flow','Habit Building','Breaking Bad Habits','Motivation Systems','Self-Discipline','Confidence Building','Fear of Failure','Imposter Syndrome','Stress Management','Resilience Building','Emotional Intelligence','Social Skills','Public Speaking','Negotiation','Persuasion','Influence','Networking','Relationship Building','Mentorship','Personal Branding','Life Purpose','Vision Board','Visualization','Affirmations','Gratitude Practice','Mindfulness','Energy Management','Sleep Optimization','Exercise Habits','Nutrition for Performance','Reading Habits','Learning Speed','Memory Techniques','Critical Thinking']
  }
  const courses = []
  let globalIdx = 0
  for (const [cat, titles] of Object.entries(cats)) {
    // 20 cours par catégorie = 100 cours total (au lieu de 200) → génération en 3h
    const slice = titles.slice(0, 20)
    for (let i = 0; i < slice.length; i++) {
      const id = `${cat.slice(0,3)}-${String(globalIdx+1).padStart(4,'0')}`
      const slug = slice[i].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      courses.push({ id, slug, title: slice[i], category: cat })
      globalIdx++
    }
  }
  return courses
}


function buildSections(courseTitle) {
  const base = courseTitle.replace(/:.+/, '').trim()
  return [
    `Fondamentaux de ${base}`,
    `Stratégies et Méthodologies de ${base}`,
    `Mise en Pratique de ${base}`,
    `Outils et Ressources pour ${base}`,
    `Optimisation et Scaling de ${base}`,
    `Études de Cas et Plan d'Action de ${base}`,
  ]
}

function buildLessons(sectionTitle) {
  const t = sectionTitle.replace(/^[^:–-]+[:–-]\s*/, '').trim()
  return [
    { title: `Introduction à ${t}`, isQuiz: false },
    { title: `Fondements Théoriques de ${t}`, isQuiz: false },
    { title: `Stratégies Avancées de ${t}`, isQuiz: false },
    { title: `Application Pratique de ${t}`, isQuiz: false },
    { title: `Études de Cas de ${t}`, isQuiz: false },
    { title: `Optimisation de ${t}`, isQuiz: false },
    { title: `Quiz de Validation — ${t}`, isQuiz: true },
  ]
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const stats = { total: 0, done: 0, fromCache: 0, failed: 0, start: Date.now(), active: [], log: [] }
const delay = ms => new Promise(r => setTimeout(r, ms))

function bar(done, total, w = 30) {
  const pct = total > 0 ? Math.round(done / total * 100) : 0
  const f = Math.min(Math.round(done / Math.max(total,1) * w), w)
  return `[${'█'.repeat(f)}${'░'.repeat(w-f)}] ${pct}%`
}

function render() {
  const elapsed = Math.round((Date.now() - stats.start) / 1000)
  const speed = stats.done / Math.max(elapsed, 1) * 60
  const eta = speed > 0 ? Math.round((stats.total - stats.done) / speed) : '?'
  process.stdout.write('\x1b[2J\x1b[0;0H')
  console.log('╔════════════════════════════════════════════════════════════════╗')
  console.log('║  🏗️  MARCUS VANCE — GÉNÉRATION DRIVE-ONLY (Supabase offline)   ║')
  console.log('╠════════════════════════════════════════════════════════════════╣')
  console.log(`║  ${bar(stats.done, stats.total)} ${String(stats.done).padStart(6)}/${stats.total} ║`)
  console.log(`║  ⏱ ${String(Math.round(elapsed/60)).padEnd(5)}min  🔥 ${speed.toFixed(1).padEnd(6)}/min  ⏳ ETA ~${String(eta).padEnd(5)}min ║`)
  console.log(`║  💾 Cache: ${String(stats.fromCache).padEnd(7)}  ❌ Erreurs: ${String(stats.failed).padEnd(6)}                  ║`)
  console.log('╠════════════════════════════════════════════════════════════════╣')
  const recent = stats.log.slice(-6)
  recent.forEach(l => console.log(`║  ${(l.length > 61 ? l.slice(0,58)+'...' : l).padEnd(61)} ║`))
  for (let i = recent.length; i < 6; i++) console.log('║                                                                ║')
  console.log('╚════════════════════════════════════════════════════════════════╝')
}

function log(msg) { stats.log.push(msg); if (stats.log.length > 100) stats.log.shift() }

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  ensureDirs()

  const token = getToken()
  if (!token) { console.error('❌ Token manquant — assure-toi que Claude Code est connecté'); process.exit(1) }

  const courses = buildCourseCatalog()
  console.log(`📚 ${courses.length} cours dans le catalogue`)

  // Build all lesson IDs
  const allWork = []
  for (const course of courses) {
    const sections = buildSections(course.title)
    for (const sectionTitle of sections) {
      const lessons = buildLessons(sectionTitle)
      for (const lesson of lessons) {
        const fileKey = `${course.id}_${sectionTitle.slice(0,20).replace(/[^a-z0-9]/gi,'_')}_${lesson.title.slice(0,20).replace(/[^a-z0-9]/gi,'_')}`
        allWork.push({ course, sectionTitle, lesson, fileKey })
      }
    }
  }

  // Filter already done (from Drive cache)
  const cp = loadCp()
  const todo = allWork.filter(w => !cp.done.has(w.fileKey) && !driveRead(w.fileKey, w.lesson.isQuiz))
  const alreadyDone = allWork.length - todo.length

  stats.total = todo.length
  stats.done = 0
  stats.fromCache = alreadyDone
  stats.start = Date.now()

  console.log(`✅ Déjà générés (Drive): ${alreadyDone}`)
  console.log(`📝 À générer : ${todo.length}`)
  console.log(`⏱  ETA estimée : ~${Math.round(todo.length / 12 / 60)}h`)

  if (todo.length === 0) { console.log('🎉 Tout est déjà généré!'); return }

  console.log('\nDémarrage dans 3 secondes...')
  await delay(3000)
  render()

  let i = 0
  async function worker() {
    while (i < todo.length) {
      const idx = i++
      const { course, sectionTitle, lesson, fileKey } = todo[idx]

      if (!stats.active.includes(course.title.slice(0,30))) stats.active = [course.title.slice(0,30)]

      try {
        // Check Drive cache first
        let content = driveRead(fileKey, lesson.isQuiz)
        if (content) {
          stats.fromCache++
        } else {
          // Generate
          content = lesson.isQuiz
            ? await genQuiz(course.title, sectionTitle)
            : await genHtml(course.title, sectionTitle, lesson.title, 0)
          // Save to Drive immediately
          driveWrite(fileKey, content, lesson.isQuiz)
        }

        cp.done.add(fileKey)
        stats.done++
        log(`✅ ${course.title.slice(0,20)} › ${lesson.title.slice(0,25)}`)
        if (stats.done % 20 === 0) { saveCp(cp); render() }

      } catch (e) {
        stats.failed++
        log(`❌ ${lesson.title.slice(0,30)} — ${e.message.slice(0,20)}`)
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  saveCp(cp)

  process.stdout.write('\x1b[2J\x1b[0;0H')
  console.log('╔════════════════════════════════════╗')
  console.log('║  ✅  GÉNÉRATION DRIVE TERMINÉE      ║')
  console.log(`║  Générés   : ${String(stats.done).padEnd(7)}               ║`)
  console.log(`║  Depuis cache: ${String(stats.fromCache).padEnd(7)}             ║`)
  console.log(`║  Erreurs   : ${String(stats.failed).padEnd(7)}               ║`)
  console.log('╚════════════════════════════════════╝')
  console.log('\nLance sync-drive-to-supabase.mjs quand Supabase sera de retour.')
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
