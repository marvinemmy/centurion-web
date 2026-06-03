#!/usr/bin/env node
/**
 * build-full-curriculum.mjs  (v2 — Drive-cached)
 * Chaque cours = 4-6 sections × 5 leçons (4 HTML + 1 quiz)
 *
 * Nouveau flow :
 *  1. Ne charge PAS le champ content au démarrage → ~100MB I/O économisés
 *  2. Vérifie le cache Google Drive avant de générer (économise les crédits Claude)
 *  3. Sauvegarde le contenu sur Drive avant d'écrire sur Supabase (survit aux crashes)
 *  4. Checkpoint stocké sur Drive (survit au redémarrage machine)
 *  5. Concurrence réduite à 3 workers (était 6)
 *  6. Délai 500ms entre écritures Supabase (était 150ms)
 */
import Anthropic from '@anthropic-ai/sdk'
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ─── Config ───────────────────────────────────────────────────────────────────
const SUPABASE_URL  = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SERVICE_KEY   = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const CREDENTIALS   = path.join(process.env.USERPROFILE || process.env.HOME, '.claude', '.credentials.json')

// Google Drive cache (2TB disponible)
const DRIVE_ROOT    = 'G:\\My Drive\\Centurion'
const DRIVE_CONTENT = path.join(DRIVE_ROOT, 'content')
const CHECKPOINT    = path.join(DRIVE_ROOT, 'checkpoints', 'checkpoint-curriculum.json')

const CONCURRENCY          = 3   // workers parallèles
const SB_WRITE_DELAY_MS    = 500  // délai entre écritures Supabase
const TARGET_SECTIONS_MIN  = 5
const TARGET_SECTIONS_MAX  = 8
const TARGET_LESSONS       = 7   // par section : 6 leçons HTML + 1 quiz

const MODEL = 'claude-haiku-4-5-20251001'

// ─── Google Drive cache ───────────────────────────────────────────────────────
function cacheRead(lessonId, isQuiz) {
  try {
    const file = path.join(DRIVE_CONTENT, lessonId + (isQuiz ? '.json' : '.html'))
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8')
  } catch {}
  return null
}

function cacheWrite(lessonId, content, isQuiz) {
  try {
    const file = path.join(DRIVE_CONTENT, lessonId + (isQuiz ? '.json' : '.html'))
    fs.writeFileSync(file, content, 'utf8')
  } catch (e) {
    log(`⚠️  Drive write: ${e.message.slice(0, 40)}`)
  }
}

// ─── Checkpoint ───────────────────────────────────────────────────────────────
function loadCheckpoint() {
  // Try Drive first, fall back to local scripts dir
  const localFallback = path.join(__dirname, 'checkpoint-curriculum.json')
  for (const f of [CHECKPOINT, localFallback]) {
    try {
      const cp = JSON.parse(fs.readFileSync(f, 'utf8'))
      if (cp && Array.isArray(cp.doneLessons)) return cp
    } catch {}
  }
  return { doneLessons: [], failedLessons: [] }
}

function saveCheckpoint(cp) {
  const data = JSON.stringify(cp)
  try { fs.writeFileSync(CHECKPOINT, data) } catch {}
  try { fs.writeFileSync(path.join(__dirname, 'checkpoint-curriculum.json'), data) } catch {}
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
function getToken() {
  // OAuth token from Claude Code subscription = zero incremental cost
  try {
    const creds = JSON.parse(fs.readFileSync(CREDENTIALS, 'utf8'))
    const oauth = creds?.claudeAiOauth?.accessToken
    if (oauth) return oauth
  } catch {}
  // Fallback to API key only if OAuth unavailable
  return process.env.ANTHROPIC_API_KEY || null
}
let ai = new Anthropic({ apiKey: getToken() })

async function callClaude(messages, maxTokens = 6000) {
  ai = new Anthropic({ apiKey: getToken() })
  for (let a = 0; a < 8; a++) {
    try { return await ai.messages.create({ model: MODEL, max_tokens: maxTokens, messages }) }
    catch (e) {
      const msg = e.message || ''
      if (e.status === 401 && a < 7) {
        log(`⚠️  Token expiré, attente 30s...`)
        await new Promise(r => setTimeout(r, 30000))
        ai = new Anthropic({ apiKey: getToken() })
      } else if (e.status === 429 || msg.includes('rate_limit') || msg.includes('usage')) {
        const waitMin = 60
        log(`🚦 Limite usage — pause ${waitMin}min puis reprise...`)
        render()
        await new Promise(r => setTimeout(r, waitMin * 60 * 1000))
        ai = new Anthropic({ apiKey: getToken() })
      } else if ((e.status >= 500 || e.status === 529) && a < 7) {
        await new Promise(r => setTimeout(r, 5000 * (a + 1)))
      } else {
        throw e
      }
    }
  }
}

// ─── Supabase ─────────────────────────────────────────────────────────────────
function sbFetch(urlPath, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(SUPABASE_URL + '/rest/v1' + urlPath)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method,
      headers: {
        'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': method === 'POST' ? 'return=representation' : 'return=minimal',
      }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { resolve({ status: res.statusCode, body: d ? JSON.parse(d) : null }) } catch { resolve({ status: res.statusCode, body: d }) } })
    })
    req.setTimeout(60000, () => req.destroy(new Error('timeout')))
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

async function fetchAll(table, select, extra = '') {
  const all = []; let offset = 0
  while (true) {
    const { body } = await sbFetch(`/${table}?select=${select}&limit=1000&offset=${offset}${extra}&order=id.asc`)
    if (!Array.isArray(body) || body.length === 0) break
    all.push(...body)
    if (body.length < 1000) break
    offset += 1000
  }
  return all
}

async function createSection(courseId, title, sortOrder) {
  const { body, status } = await sbFetch('/course_sections', 'POST', { course_id: courseId, title, sort_order: sortOrder })
  if (status >= 400) throw new Error(`Section create failed: ${JSON.stringify(body)}`)
  return Array.isArray(body) ? body[0] : body
}

async function createLesson(sectionId, courseId, title, sortOrder, type = 'lesson') {
  const { body, status } = await sbFetch('/lessons', 'POST', {
    section_id: sectionId, course_id: courseId, title,
    sort_order: sortOrder, lesson_type: type, is_preview: sortOrder === 0
  })
  if (status >= 400) throw new Error(`Lesson create failed: ${JSON.stringify(body)}`)
  return Array.isArray(body) ? body[0] : body
}

async function patchLesson(id, content) {
  const { status, body } = await sbFetch(`/lessons?id=eq.${id}`, 'PATCH', { content })
  if (status >= 400) throw new Error(`Patch failed: ${JSON.stringify(body)}`)
}

// ─── Content generation ───────────────────────────────────────────────────────
function stripFences(t) {
  return t.trim().replace(/^```[a-zA-Z]*\r?\n?/, '').replace(/\n?```\s*$/, '').trim()
}

async function generateHtml(courseTitle, sectionTitle, lessonTitle, idx) {
  // Split into 2 passes to hit 40 000+ chars: intro+theory then examples+practice
  const pass1 = await callClaude([{ role: 'user', content:
    `Tu es un expert en formation en ligne. Génère la PREMIÈRE PARTIE du contenu HTML complet en FRANÇAIS pour:
Cours: "${courseTitle}"
Section: "${sectionTitle}"
Leçon: "${lessonTitle}" (leçon ${idx + 1})

EXIGENCES PARTIE 1 — Introduction & Théorie :
- HTML pur : h2, h3, p, ul, li, strong, em, blockquote (AUCUN markdown, AUCUN backtick)
- Commence par <h2> directement
- Couvre : introduction approfondie, contexte, fondements théoriques, concepts clés, définitions
- 5 à 7 sous-sections avec h3, chaque sous-section minimum 300 mots
- Minimum 20 000 caractères au total
- TERMINE par une balise fermante complète (</p> ou </ul>)`
  }], 8000)

  const pass2 = await callClaude([{ role: 'user', content:
    `Tu es un expert en formation en ligne. Génère la DEUXIÈME PARTIE du contenu HTML en FRANÇAIS pour:
Cours: "${courseTitle}"
Section: "${sectionTitle}"
Leçon: "${lessonTitle}" (leçon ${idx + 1})

EXIGENCES PARTIE 2 — Pratique & Application :
- HTML pur : h2, h3, p, ul, li, strong, em, blockquote (AUCUN markdown, AUCUN backtick)
- Commence par <h2> directement (pas de balise html/head/body)
- Couvre : études de cas réels, exemples concrets étape par étape, exercices pratiques, erreurs à éviter, outils recommandés, stratégies avancées, plan d'action
- 5 à 7 sous-sections avec h3, chaque sous-section minimum 300 mots
- Minimum 20 000 caractères au total
- Termine par un <blockquote> récapitulatif des points clés et <p> conclusion motivante`
  }], 8000)

  return stripFences(pass1.content[0].text) + '\n\n' + stripFences(pass2.content[0].text)
}

async function generateQuiz(courseTitle, sectionTitle) {
  const prompt = `Génère un quiz de 10 questions en FRANÇAIS pour:
Cours: "${courseTitle}" — Section: "${sectionTitle}"
RETOURNE UNIQUEMENT du JSON valide (pas de texte avant ou après):
{"title":"Quiz de validation — ${sectionTitle.slice(0,40)}","passingScore":80,"questions":[{"q":"Question complète?","opts":["Option A détaillée","Option B détaillée","Option C détaillée","Option D détaillée"],"correct":0,"explanation":"Explication complète de la bonne réponse."},{"q":"Q2?","opts":["A","B","C","D"],"correct":1,"explanation":"Expl."},{"q":"Q3?","opts":["A","B","C","D"],"correct":2,"explanation":"Expl."},{"q":"Q4?","opts":["A","B","C","D"],"correct":3,"explanation":"Expl."},{"q":"Q5?","opts":["A","B","C","D"],"correct":0,"explanation":"Expl."},{"q":"Q6?","opts":["A","B","C","D"],"correct":1,"explanation":"Expl."},{"q":"Q7?","opts":["A","B","C","D"],"correct":2,"explanation":"Expl."},{"q":"Q8?","opts":["A","B","C","D"],"correct":3,"explanation":"Expl."},{"q":"Q9?","opts":["A","B","C","D"],"correct":0,"explanation":"Expl."},{"q":"Q10?","opts":["A","B","C","D"],"correct":1,"explanation":"Expl."}]}`
  for (let a = 0; a < 3; a++) {
    const msg = await callClaude([{ role: 'user', content: prompt }], 3000)
    let raw = stripFences(msg.content[0].text.trim())
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) raw = match[0]
    try { const d = JSON.parse(raw); if (d.questions?.length >= 5) return raw } catch {}
    if (a === 2) throw new Error('Quiz JSON invalide')
  }
}

// ─── Lesson title templates ───────────────────────────────────────────────────
function buildLessonTitles(sectionTitle, courseBase) {
  const topic = sectionTitle.replace(/^Section\s*\d+\s*[:–-]\s*/i, '').trim() || courseBase
  return [
    { title: `Introduction Complète à ${topic}`,             type: 'lesson' },
    { title: `Fondements et Théorie de ${topic}`,            type: 'lesson' },
    { title: `Stratégies Avancées de ${topic}`,              type: 'lesson' },
    { title: `Mise en Pratique Étape par Étape : ${topic}`,  type: 'lesson' },
    { title: `Études de Cas et Exemples Réels de ${topic}`,  type: 'lesson' },
    { title: `Optimisation, Erreurs à Éviter et ${topic}`,   type: 'lesson' },
    { title: `Quiz de Validation — ${topic}`,                type: 'quiz'   },
  ]
}

function buildSectionTitles(courseTitle, existing) {
  const base = courseTitle.replace(/:.+/, '').trim()
  const templates = [
    `Fondamentaux et Bases de ${base}`,
    `Stratégies et Méthodologies de ${base}`,
    `Mise en Pratique de ${base}`,
    `Outils, Ressources et Techniques de ${base}`,
    `Optimisation et Scaling de ${base}`,
    `Études de Cas Réels de ${base}`,
    `Erreurs à Éviter et Meilleures Pratiques de ${base}`,
    `Plan d'Action et Résultats avec ${base}`,
  ]
  const existingTitles = new Set(existing.map(s => s.title.toLowerCase()))
  return templates.filter(t => !existingTitles.has(t.toLowerCase()))
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
const stats = { total: 0, done: 0, fromCache: 0, failed: 0, start: Date.now(), active: [], log: [] }

function bar(done, total, w = 28) {
  const pct = total > 0 ? Math.round(done / total * 100) : 0
  const filled = Math.min(Math.round(done / Math.max(total, 1) * w), w)
  return `[${'█'.repeat(filled)}${'░'.repeat(w - filled)}] ${pct}%`
}

function render() {
  const elapsed = Math.round((Date.now() - stats.start) / 1000)
  const speed = stats.done / Math.max(elapsed, 1) * 60
  const eta = speed > 0 ? Math.round((stats.total - stats.done) / speed) : '?'
  process.stdout.write('\x1b[2J\x1b[0;0H')
  console.log('╔══════════════════════════════════════════════════════════════╗')
  console.log('║   🏗️  CENTURION — BUILD CURRICULUM  (Drive-cached, 3 workers) ║')
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log(`║ LEÇONS  ${bar(stats.done, stats.total)} ${String(stats.done).padStart(5)}/${stats.total} ║`)
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log(`║ ⏱  ${String(Math.round(elapsed/60)).padEnd(4)} min   🔥 ${speed.toFixed(1).padEnd(5)}/min   ⏳ ETA ~${String(eta).padEnd(5)} min ║`)
  console.log(`║ 💾 Cache Drive: ${String(stats.fromCache).padEnd(6)}   ❌ Erreurs: ${String(stats.failed).padEnd(6)}          ║`)
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log('║ EN COURS:')
  const active = stats.active.slice(0, 3)
  active.forEach(a => console.log(`║  ⚡ ${(a.length > 57 ? a.slice(0, 54) + '...' : a).padEnd(57)} ║`))
  for (let i = active.length; i < 3; i++) console.log('║                                                                ║')
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log('║ RÉCENT:')
  const recent = stats.log.slice(-5)
  recent.forEach(l => console.log(`║  ${(l.length > 59 ? l.slice(0, 56) + '...' : l).padEnd(59)} ║`))
  for (let i = recent.length; i < 5; i++) console.log('║                                                                ║')
  console.log('╚══════════════════════════════════════════════════════════════╝')
}

function log(msg) { stats.log.push(msg); if (stats.log.length > 100) stats.log.shift() }

// ─── Process one section ──────────────────────────────────────────────────────
async function processSection(course, section, noContentIds, cp) {
  const label = `${course.title.slice(0, 30)} › ${section.title.slice(0, 25)}`
  if (!stats.active.includes(label)) stats.active.push(label)

  try {
    const courseBase = course.title.replace(/:.+/, '').trim()
    const existing = section._lessons || []
    const needed = Math.max(0, TARGET_LESSONS - existing.length)
    const allDefs = buildLessonTitles(section.title, courseBase)
    const existingTitles = new Set(existing.map(l => l.title.toLowerCase()))
    const toCreate = allDefs.filter(d => !existingTitles.has(d.title.toLowerCase())).slice(0, needed)

    // Create missing lesson rows
    const newLessons = []
    for (let i = 0; i < toCreate.length; i++) {
      const { title, type } = toCreate[i]
      try {
        const lesson = await createLesson(section.id, course.id, title, existing.length + i, type)
        if (lesson?.id) newLessons.push({ ...lesson, lesson_type: type })
      } catch (e) {
        log(`❌ Create: ${e.message.slice(0, 40)}`); stats.failed++
      }
    }

    // Generate content for lessons without content
    const allToFill = [
      ...existing.filter(l => noContentIds.has(l.id)),
      ...newLessons,
    ]

    for (const lesson of allToFill) {
      if (cp.doneLessons.includes(lesson.id)) { stats.done++; continue }
      const isQuiz = lesson.lesson_type === 'quiz'

      try {
        // 1. Check Drive cache first
        let content = cacheRead(lesson.id, isQuiz)
        if (content) {
          stats.fromCache++
          log(`💾 Cache: ${lesson.title.slice(0, 35)}`)
        } else {
          // 2. Generate with Claude
          content = isQuiz
            ? await generateQuiz(course.title, section.title)
            : await generateHtml(course.title, section.title, lesson.title, lesson.sort_order ?? 0)
          // 3. Save to Drive immediately (before Supabase — crash-safe)
          cacheWrite(lesson.id, content, isQuiz)
        }

        // 4. Write to Supabase
        await patchLesson(lesson.id, content)
        cp.doneLessons.push(lesson.id)
        stats.done++
        log(`✅ ${course.title.slice(0, 20)}… › ${lesson.title.slice(0, 25)}`)
        if (stats.done % 20 === 0) { saveCheckpoint(cp); render() }

        // 5. Rate-limit Supabase writes
        await new Promise(r => setTimeout(r, SB_WRITE_DELAY_MS))

      } catch (e) {
        stats.failed++
        cp.failedLessons.push({ id: lesson.id, err: e.message })
        log(`❌ ${lesson.title.slice(0, 30)} — ${e.message.slice(0, 20)}`)
      }
    }
  } finally {
    stats.active = stats.active.filter(a => a !== label)
    render()
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  // Ensure Drive dirs exist
  try { fs.mkdirSync(DRIVE_CONTENT, { recursive: true }) } catch {}
  try { fs.mkdirSync(path.dirname(CHECKPOINT), { recursive: true }) } catch {}

  console.log('🔄 Chargement depuis Supabase (séquentiel pour économiser le disk I/O)...')

  // Sequential fetches — no concurrent reads to reduce disk I/O
  process.stdout.write('  courses...')
  const courses = await fetchAll('courses', 'id,title')
  console.log(` ${courses.length}`)

  process.stdout.write('  sections...')
  const allSections = await fetchAll('course_sections', 'id,course_id,title,sort_order')
  console.log(` ${allSections.length}`)

  // KEY CHANGE: load lessons WITHOUT content column (saves ~100MB disk I/O)
  process.stdout.write('  lessons (structure only, pas de content)...')
  const allLessons = await fetchAll('lessons', 'id,section_id,course_id,title,sort_order,lesson_type')
  console.log(` ${allLessons.length}`)

  // Get lessons without content via small targeted query
  process.stdout.write('  leçons sans contenu...')
  const nullContentLessons = await fetchAll('lessons', 'id', '&content=is.null')
  const noContentIds = new Set(nullContentLessons.map(l => l.id))
  console.log(` ${noContentIds.size} sans contenu`)

  console.log(`\n📊 ${courses.length} cours | ${allSections.length} sections | ${allLessons.length} leçons | ${noContentIds.size} à remplir`)

  // Build lookup maps
  const sectionsByCourse = {}
  for (const s of allSections) {
    if (!sectionsByCourse[s.course_id]) sectionsByCourse[s.course_id] = []
    sectionsByCourse[s.course_id].push(s)
  }
  const lessonsBySection = {}
  for (const l of allLessons) {
    if (!lessonsBySection[l.section_id]) lessonsBySection[l.section_id] = []
    lessonsBySection[l.section_id].push(l)
  }

  const cp = loadCheckpoint()
  cp.failedLessons = []

  // Build work list
  const workItems = []
  for (const course of courses) {
    let sections = sectionsByCourse[course.id] || []

    if (sections.length < TARGET_SECTIONS_MIN) {
      const newTitles = buildSectionTitles(course.title, sections)
        .slice(0, TARGET_SECTIONS_MIN - sections.length)
      for (let i = 0; i < newTitles.length; i++) {
        try {
          const sec = await createSection(course.id, newTitles[i], sections.length + i)
          if (sec?.id) sections.push(sec)
        } catch (e) { log(`❌ Section: ${e.message.slice(0, 40)}`) }
      }
    }

    for (const section of sections) {
      const sectionLessons = lessonsBySection[section.id] || []
      section._lessons = sectionLessons
      const needsWork = sectionLessons.length < TARGET_LESSONS ||
                        sectionLessons.some(l => noContentIds.has(l.id))
      if (needsWork) workItems.push({ course, section, noContentIds, cp })
    }
  }

  // Count total
  let totalNew = 0
  for (const { section } of workItems) {
    const lessons = section._lessons || []
    const emptyCount = lessons.filter(l => noContentIds.has(l.id)).length
    const missing = Math.max(0, TARGET_LESSONS - lessons.length)
    totalNew += emptyCount + missing
  }

  stats.total = totalNew
  stats.start = Date.now()

  const driveFiles = (() => { try { return fs.readdirSync(DRIVE_CONTENT).length } catch { return 0 } })()
  console.log(`\n🔧 Sections à traiter : ${workItems.length}`)
  console.log(`📝 Leçons à générer   : ${totalNew}`)
  console.log(`💾 Cache Drive        : ${driveFiles} fichiers dans ${DRIVE_CONTENT}`)
  console.log(`⏱  ETA estimée        : ~${Math.round(totalNew / 12 / 60)}h à 12/min`)
  console.log(`\nDémarrage dans 3 secondes...`)
  await new Promise(r => setTimeout(r, 3000))
  render()

  // Run with concurrency = 3
  let i = 0
  async function worker() {
    while (i < workItems.length) {
      const idx = i++
      const { course, section, noContentIds, cp } = workItems[idx]
      await processSection(course, section, noContentIds, cp)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))
  saveCheckpoint(cp)

  // Final report
  process.stdout.write('\x1b[2J\x1b[0;0H')
  console.log('\n╔══════════════════════════════════════════════════════════════╗')
  console.log('║   ✅  BUILD TERMINÉ                                          ║')
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log(`║  Leçons générées  : ${String(stats.done).padEnd(6)}                                  ║`)
  console.log(`║  Depuis le cache  : ${String(stats.fromCache).padEnd(6)}                                  ║`)
  console.log(`║  Erreurs          : ${String(stats.failed).padEnd(6)}                                  ║`)
  console.log('╚══════════════════════════════════════════════════════════════╝')
  if (stats.failed > 0) {
    console.log('\nRelance le script — les leçons en échec seront retraitées.')
  }
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
