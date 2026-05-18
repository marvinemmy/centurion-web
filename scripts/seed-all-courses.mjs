#!/usr/bin/env node
/**
 * seed-all-courses.mjs
 * Pipeline: génère du contenu HTML éducatif pour les 1000 cours via Claude Haiku
 * - 20 cours avec leçons existantes → remplit le contenu
 * - 980 cours sans leçons → crée sections + leçons + contenu
 * - Traitement en parallèle (CONCURRENCY cours simultanés)
 * - Dashboard temps réel dans le terminal
 * - Checkpoint: reprend là où il s'est arrêté si interrompu
 */

import Anthropic from '@anthropic-ai/sdk'
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ─── Config ──────────────────────────────────────────────────────────────────
const SUPABASE_URL   = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SERVICE_KEY    = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const CREDENTIALS    = path.join(process.env.USERPROFILE || process.env.HOME, '.claude', '.credentials.json')
const CHECKPOINT     = path.join(__dirname, 'checkpoint.json')
const CONCURRENCY    = 6   // cours en parallèle (respecte rate limits Haiku)
const MODEL          = 'claude-haiku-4-5-20251001'
const LESSONS_PER_NEW_COURSE = 4  // leçons à créer pour les cours sans structure

// ─── Anthropic Client — auto-refreshes token from credentials file ────────────
function getToken() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY
  try {
    const creds = JSON.parse(fs.readFileSync(CREDENTIALS, 'utf8'))
    return creds?.claudeAiOauth?.accessToken
  } catch { return null }
}

let ai = new Anthropic({ apiKey: getToken() })

async function callClaude(messages, retries = 5) {
  // Always use the freshest token before each call
  const fresh = getToken()
  if (fresh) ai = new Anthropic({ apiKey: fresh })

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await ai.messages.create({ model: MODEL, max_tokens: 6000, messages })
    } catch (err) {
      if (err.status === 401 && attempt < retries - 1) {
        // Wait for Claude Code to refresh the token, then re-read
        await new Promise(r => setTimeout(r, 30000))
        const refreshed = getToken()
        if (refreshed) ai = new Anthropic({ apiKey: refreshed })
      } else if ((err.status === 529 || err.status === 503 || err.status === 500) && attempt < retries - 1) {
        await new Promise(r => setTimeout(r, 5000 * (attempt + 1)))
      } else {
        throw err
      }
    }
  }
}

// ─── Supabase helpers ─────────────────────────────────────────────────────────
function sbFetch(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(SUPABASE_URL + '/rest/v1' + path)
    const opts = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': method === 'POST' ? 'return=representation' : 'return=minimal',
      }
    }
    const req = https.request(opts, res => {
      let data = ''
      res.on('data', d => data += d)
      res.on('end', () => {
        const status = res.statusCode
        try { resolve({ status, body: data ? JSON.parse(data) : null }) }
        catch { resolve({ status, body: data }) }
      })
    })
    req.setTimeout(60000, () => { req.destroy(new Error('Request timeout')) })
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

async function fetchAll(table, select = '*', extra = '') {
  const all = []
  let offset = 0
  while (true) {
    const { body } = await sbFetch(`/${table}?select=${select}&limit=1000&offset=${offset}${extra}`)
    if (!Array.isArray(body) || body.length === 0) break
    all.push(...body)
    if (body.length < 1000) break
    offset += 1000
  }
  return all
}

async function patchLesson(id, content) {
  await sbFetch(`/lessons?id=eq.${id}`, 'PATCH', { content })
}

async function createSection(courseId, title, sortOrder) {
  const { body, status } = await sbFetch('/course_sections', 'POST', {
    course_id: courseId, title, sort_order: sortOrder
  })
  if (status >= 400) throw new Error(`Section insert failed ${status}: ${JSON.stringify(body)}`)
  return Array.isArray(body) ? body[0] : body
}

async function createLesson(sectionId, courseId, title, sortOrder, type = 'lesson') {
  const { body, status } = await sbFetch('/lessons', 'POST', {
    section_id: sectionId,
    course_id: courseId,
    title,
    sort_order: sortOrder,
    lesson_type: type,
    is_preview: sortOrder === 0,
  })
  if (status >= 400) throw new Error(`Lesson insert failed: ${JSON.stringify(body)}`)
  return Array.isArray(body) ? body[0] : body
}

// ─── Content Generation ───────────────────────────────────────────────────────
function stripFences(text) {
  let s = text.trim()
  s = s.replace(/^```[a-zA-Z]*\r?\n?/, '')
  s = s.replace(/\n?```\s*$/, '')
  return s.trim()
}

async function generateContent(courseTitle, sectionTitle, lessonTitle, lessonIndex, lessonType = 'lesson') {
  if (lessonType === 'quiz') {
    const prompt = `Génère un quiz de 5 questions en FRANÇAIS pour ce cours: "${courseTitle}".

IMPORTANT: Retourne UNIQUEMENT du JSON valide, rien d'autre. Pas de texte avant, pas de texte après, pas de markdown.

Format EXACT à respecter:
{"title":"Quiz de validation","passingScore":80,"questions":[{"q":"Question 1?","opts":["Réponse A","Réponse B","Réponse C","Réponse D"],"correct":0,"explanation":"Explication."},{"q":"Question 2?","opts":["Réponse A","Réponse B","Réponse C","Réponse D"],"correct":1,"explanation":"Explication."},{"q":"Question 3?","opts":["Réponse A","Réponse B","Réponse C","Réponse D"],"correct":2,"explanation":"Explication."},{"q":"Question 4?","opts":["Réponse A","Réponse B","Réponse C","Réponse D"],"correct":3,"explanation":"Explication."},{"q":"Question 5?","opts":["Réponse A","Réponse B","Réponse C","Réponse D"],"correct":0,"explanation":"Explication."}]}`

    for (let attempt = 0; attempt < 3; attempt++) {
      const msg = await callClaude([{ role: 'user', content: prompt }])
      let raw = stripFences(msg.content[0].text.trim())
      const match = raw.match(/\{[\s\S]*\}/)
      if (match) raw = match[0]
      try {
        JSON.parse(raw)
        return raw
      } catch {
        if (attempt === 2) throw new Error(`Quiz JSON invalide après 3 tentatives`)
      }
    }
  }

  // Regular lesson: generate HTML content
  const prompt = `Tu es un expert en formation en ligne (LMS). Génère le contenu complet d'une leçon en FRANÇAIS pour:

Cours: "${courseTitle}"
Section: "${sectionTitle}"
Leçon: "${lessonTitle}" (leçon n°${lessonIndex + 1})

EXIGENCES ABSOLUES:
- Contenu en français, ton professionnel et pédagogique
- HTML structuré avec les balises: h2, h3, p, ul, li, strong, em, blockquote
- Minimum 1800 mots de contenu éducatif de qualité
- Introduction captivante, 3-4 sections principales, exemples concrets, exercices pratiques
- Commence directement par le HTML (balise <h2> ou <p>), jamais par du markdown
- INTERDIT: backticks, \`\`\`, code fences, ou tout markdown
- INTERDIT: balise <html>, <head>, <body>, <div class="lesson-content">
- Retourne uniquement le HTML du contenu, sans aucun wrapper

Génère UNIQUEMENT le HTML du contenu de la leçon, commençant directement par une balise HTML.`

  const msg = await callClaude([{ role: 'user', content: prompt }])
  let content = stripFences(msg.content[0].text)
  // If Claude still wrapped in a div, keep it — otherwise it's fine
  return content
}

// ─── Checkpoint ───────────────────────────────────────────────────────────────
function loadCheckpoint() {
  try { return JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8')) }
  catch { return { done: [], failed: [] } }
}

function saveCheckpoint(cp) {
  fs.writeFileSync(CHECKPOINT, JSON.stringify(cp, null, 2))
}

// ─── Terminal Dashboard ───────────────────────────────────────────────────────
const stats = {
  totalCourses: 0, doneCourses: 0,
  totalLessons: 0, doneLessons: 0,
  failed: 0, startTime: Date.now(),
  currentCourses: [],
  log: []
}

function bar(done, total, width = 30) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const filled = Math.min(Math.round((done / Math.max(total, 1)) * width), width)
  return `[${'█'.repeat(filled)}${'░'.repeat(width - filled)}] ${pct}%`
}

function renderDashboard() {
  const elapsed = ((Date.now() - stats.startTime) / 1000).toFixed(0)
  const speed = stats.doneLessons / Math.max(elapsed, 1) * 60
  const remaining = stats.totalLessons - stats.doneLessons
  const eta = speed > 0 ? Math.round(remaining / speed) : '?'

  process.stdout.write('\x1b[2J\x1b[0;0H')  // Clear screen
  console.log('╔══════════════════════════════════════════════════════════════╗')
  console.log('║        🚀  CENTURION LMS — SEED ALL COURSES PIPELINE         ║')
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log(`║ COURS    ${bar(stats.doneCourses, stats.totalCourses)} ${String(stats.doneCourses).padStart(4)}/${stats.totalCourses}  ║`)
  console.log(`║ LEÇONS   ${bar(stats.doneLessons, stats.totalLessons)} ${String(stats.doneLessons).padStart(4)}/${stats.totalLessons}  ║`)
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log(`║ ⏱  Elapsed: ${String(elapsed).padEnd(6)}s   🔥 Speed: ${speed.toFixed(1).padEnd(6)} leçons/min      ║`)
  console.log(`║ ⏳ ETA: ~${String(eta).padEnd(4)} min       ❌ Erreurs: ${String(stats.failed).padEnd(4)}               ║`)
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log('║ EN COURS:')
  stats.currentCourses.slice(0, 6).forEach(c => {
    const short = c.length > 55 ? c.substring(0, 52) + '...' : c.padEnd(55)
    console.log(`║   ⚡ ${short} ║`)
  })
  // pad to 6 lines
  for (let i = stats.currentCourses.length; i < 6; i++) {
    console.log('║                                                                ║')
  }
  console.log('╠══════════════════════════════════════════════════════════════╣')
  console.log('║ RÉCENT:')
  stats.log.slice(-5).forEach(l => {
    const short = l.length > 55 ? l.substring(0, 52) + '...' : l.padEnd(55)
    console.log(`║   ${short} ║`)
  })
  for (let i = stats.log.slice(-5).length; i < 5; i++) {
    console.log('║                                                                ║')
  }
  console.log('╚══════════════════════════════════════════════════════════════╝')
}

function log(msg) {
  stats.log.push(msg)
  if (stats.log.length > 50) stats.log.shift()
}

// ─── Process a single course ──────────────────────────────────────────────────
async function processCourse(course, existingLessons, existingSections, cp) {
  const courseTitle = course.title
  stats.currentCourses.push(courseTitle)
  renderDashboard()

  try {
    let lessons = existingLessons.filter(l => l.course_id === course.id)
    let sections = existingSections.filter(s => s.course_id === course.id)

    // ── Case 1: course has no lessons → create or reuse section + create lessons ──
    if (lessons.length === 0) {
      // Reuse existing section or create new one
      let section = sections[0]
      if (!section?.id) {
        const sectionTitle = `Introduction à ${courseTitle.split(':')[0].trim()}`
        try {
          section = await createSection(course.id, sectionTitle, 0)
        } catch (e) {
          log(`⚠️  Skip ${courseTitle.substring(0,40)} — section err: ${e.message.substring(0,30)}`)
          stats.currentCourses = stats.currentCourses.filter(c => c !== courseTitle)
          stats.failed++
          return
        }
      }

      if (!section?.id) {
        log(`⚠️  Skip ${courseTitle.substring(0,40)} — no section id`)
        stats.currentCourses = stats.currentCourses.filter(c => c !== courseTitle)
        stats.failed++
        return
      }

      const lessonDefs = buildLessonTitles(courseTitle)
      for (let i = 0; i < lessonDefs.length; i++) {
        const { title: lt, type: ltype } = lessonDefs[i]
        try {
          const lesson = await createLesson(section.id, course.id, lt, i, ltype)
          if (lesson?.id) {
            lessons.push({ id: lesson.id, title: lt, sort_order: i, section_id: section.id, lesson_type: ltype })
          } else {
            stats.failed++
          }
        } catch (e) {
          log(`❌ Lesson create fail: ${e.message.substring(0,50)}`)
          stats.failed++
        }
      }
      sections = [section]
      stats.totalLessons += lessons.length
    }

    // ── Case 2: fill content for each lesson ──
    for (const lesson of lessons) {
      if (cp.done.includes(lesson.id)) {
        stats.doneLessons++
        continue
      }

      const section = sections.find(s => s.id === lesson.section_id) || sections[0] || { title: 'Module Principal' }
      try {
        const content = await generateContent(courseTitle, section.title, lesson.title, lesson.sort_order ?? 0, lesson.lesson_type ?? 'lesson')
        await patchLesson(lesson.id, content)
        cp.done.push(lesson.id)
        stats.doneLessons++
        log(`✅ ${courseTitle.substring(0,30)}… → ${lesson.title.substring(0,25)}`)
        renderDashboard()
      } catch (err) {
        stats.failed++
        cp.failed.push({ id: lesson.id, err: err.message })
        log(`❌ ${lesson.title.substring(0,40)} — ${err.message.substring(0,20)}`)
      }

      // Save checkpoint every 10 lessons
      if (stats.doneLessons % 10 === 0) saveCheckpoint(cp)

      // Small delay to respect rate limits
      await new Promise(r => setTimeout(r, 200))
    }

    stats.doneCourses++
    log(`🎓 COURS TERMINÉ: ${courseTitle.substring(0,45)}`)
  } finally {
    stats.currentCourses = stats.currentCourses.filter(c => c !== courseTitle)
    renderDashboard()
  }
}

// ─── Generate lesson titles for a new course ──────────────────────────────────
function buildLessonTitles(courseTitle) {
  const base = courseTitle.replace(/:.+/, '').trim()
  return [
    { title: `Introduction et Fondamentaux de ${base}`, type: 'lesson' },
    { title: `Stratégies Avancées pour ${base}`,        type: 'lesson' },
    { title: `Mise en Pratique: Cas Concrets de ${base}`, type: 'lesson' },
    { title: `Quiz de Validation — ${base}`,             type: 'quiz'   },
  ]
}

// ─── Concurrency helper ───────────────────────────────────────────────────────
async function runWithConcurrency(tasks, concurrency) {
  const results = []
  let i = 0
  async function worker() {
    while (i < tasks.length) {
      const idx = i++
      results[idx] = await tasks[idx]()
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, worker)
  await Promise.all(workers)
  return results
}

// ─── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🔄 Chargement des données depuis Supabase...')

  const [allCourses, allLessons, allSections] = await Promise.all([
    fetchAll('courses', 'id,title,slug', '&order=title.asc'),
    fetchAll('lessons', 'id,title,sort_order,course_id,section_id,content,lesson_type', ''),
    fetchAll('course_sections', 'id,title,course_id,sort_order', ''),
  ])

  console.log(`📊 ${allCourses.length} cours | ${allLessons.length} leçons existantes | ${allSections.length} sections`)

  // Count lessons without content
  const withoutContent = allLessons.filter(l => !l.content || l.content.length < 100)
  const withContent    = allLessons.length - withoutContent.length
  console.log(`📝 Leçons avec contenu: ${withContent} | Sans contenu: ${withoutContent.length}`)

  const cp = loadCheckpoint()
  cp.failed = []  // Reset failed list each run — will be retried since not in done
  console.log(`🔖 Checkpoint: ${cp.done.length} leçons déjà traitées`)
  console.log('\nDémarrage dans 2 secondes...')
  await new Promise(r => setTimeout(r, 2000))

  // Calculate total lessons to process
  const coursesWithLessons = new Set(allLessons.map(l => l.course_id))
  const newCourses = allCourses.filter(c => !coursesWithLessons.has(c.id))

  stats.totalCourses = allCourses.length
  stats.totalLessons = withoutContent.length + (newCourses.length * LESSONS_PER_NEW_COURSE)
  stats.startTime = Date.now()

  renderDashboard()

  // Build task list — one task per course
  const tasks = allCourses.map(course => () =>
    processCourse(course, allLessons, allSections, cp)
  )

  await runWithConcurrency(tasks, CONCURRENCY)

  saveCheckpoint(cp)

  // Final report
  process.stdout.write('\x1b[2J\x1b[0;0H')
  const elapsed = ((Date.now() - stats.startTime) / 1000).toFixed(0)
  console.log('\n╔══════════════════════════════════════════════════╗')
  console.log('║              🎉 PIPELINE TERMINÉ                 ║')
  console.log('╠══════════════════════════════════════════════════╣')
  console.log(`║  Cours traités   : ${String(stats.doneCourses).padEnd(6)} / ${stats.totalCourses}                  ║`)
  console.log(`║  Leçons générées : ${String(stats.doneLessons).padEnd(6)} / ${stats.totalLessons}                  ║`)
  console.log(`║  Erreurs         : ${String(stats.failed).padEnd(6)}                            ║`)
  console.log(`║  Durée totale    : ${String(Math.round(elapsed/60)).padEnd(6)} minutes                   ║`)
  console.log('╚══════════════════════════════════════════════════╝')
  console.log('\nCheckpoint sauvegardé:', CHECKPOINT)
  if (cp.failed.length > 0) {
    console.log('\n⚠️  Leçons en échec:', cp.failed.length)
    console.log('   Relancez le script pour réessayer (les succès sont checkpointés)')
  }
}

main().catch(err => {
  console.error('\n💥 ERREUR FATALE:', err)
  process.exit(1)
})
