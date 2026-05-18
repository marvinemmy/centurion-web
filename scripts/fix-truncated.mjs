#!/usr/bin/env node
/**
 * fix-truncated.mjs
 * 1. Régénère les leçons HTML tronquées (ne finissent pas par une balise fermante)
 * 2. Régénère les leçons dont le contenu commence encore par ``` (fences restantes)
 * 3. Retente les leçons en échec du checkpoint (401 / JSON invalide)
 */
import Anthropic from '@anthropic-ai/sdk'
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const SB   = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const CREDS = path.join(process.env.USERPROFILE || process.env.HOME, '.claude', '.credentials.json')
const CHECKPOINT = path.join(__dirname, 'checkpoint.json')
const CONCURRENCY = 4

function getToken() {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY
  try { return JSON.parse(fs.readFileSync(CREDS, 'utf8'))?.claudeAiOauth?.accessToken } catch { return null }
}
let ai = new Anthropic({ apiKey: getToken() })

async function callClaude(messages, maxTokens = 6000) {
  ai = new Anthropic({ apiKey: getToken() })
  for (let a = 0; a < 5; a++) {
    try { return await ai.messages.create({ model: 'claude-haiku-4-5-20251001', max_tokens: maxTokens, messages }) }
    catch (e) {
      if (e.status === 401 && a < 4) { await new Promise(r => setTimeout(r, 30000)); ai = new Anthropic({ apiKey: getToken() }) }
      else if (e.status >= 500 && a < 4) { await new Promise(r => setTimeout(r, 5000 * (a + 1))) }
      else throw e
    }
  }
}

function sbFetch(p, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(SB + '/rest/v1' + p)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method,
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: method === 'POST' ? 'return=representation' : 'return=minimal' }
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

function stripFences(t) {
  return t.trim().replace(/^```[a-zA-Z]*\r?\n?/, '').replace(/\n?```\s*$/, '').trim()
}

function isTruncated(c) {
  if (!c) return false
  const t = c.trimEnd()
  if (t.startsWith('```')) return true  // still has fences
  return !t.match(/<\/(p|li|h[2-4]|blockquote|div|ul|ol|strong|em)>\s*$/)
}

async function fetchPages(urlPath) {
  const all = []; let offset = 0
  while (true) {
    const { body } = await sbFetch(`${urlPath}&limit=1000&offset=${offset}&order=id.asc`)
    if (!Array.isArray(body) || body.length === 0) break
    all.push(...body)
    if (body.length < 1000) break
    offset += 1000
  }
  return all
}

async function main() {
  console.log('🔍 Chargement des leçons depuis Supabase...')

  const [htmlLessons, quizLessons, courses] = await Promise.all([
    fetchPages('/lessons?select=id,title,content,course_id&lesson_type=eq.lesson&content=not.is.null'),
    fetchPages('/lessons?select=id,title,content,course_id&lesson_type=eq.quiz&content=not.is.null'),
    fetchPages('/courses?select=id,title'),
  ])

  const courseMap = Object.fromEntries(courses.map(c => [c.id, c.title]))

  // 1. HTML tronqués
  const truncated = htmlLessons.filter(l => isTruncated(l.content))
  console.log(`📊 Leçons HTML: ${htmlLessons.length} | Tronquées: ${truncated.length}`)

  // 2. Quiz avec JSON invalide
  const badQuiz = quizLessons.filter(l => {
    try { const d = JSON.parse(l.content); return !d.questions || d.questions.length === 0 }
    catch { return true }
  })
  console.log(`📊 Quiz: ${quizLessons.length} | JSON invalide: ${badQuiz.length}`)

  // 3. Leçons failed du checkpoint (sans contenu)
  const cp = JSON.parse(fs.readFileSync(CHECKPOINT, 'utf8'))
  const failedIds = new Set(cp.failed.map(f => f.id))
  const allLessonsNoContent = await fetchPages('/lessons?select=id,title,course_id,lesson_type&content=is.null')
  const toRetry = allLessonsNoContent.filter(l => failedIds.has(l.id) || true) // retry all without content
  console.log(`📊 Leçons sans contenu: ${toRetry.length}`)

  const total = truncated.length + badQuiz.length + toRetry.length
  console.log(`\n🔧 Total à réparer: ${total}`)
  if (total === 0) { console.log('✅ Rien à réparer !'); return }

  let fixed = 0, errors = 0

  function progress() {
    process.stdout.write(`\r✅ ${fixed}/${total} réparées | ❌ ${errors} erreurs   `)
  }

  async function fixHtml(lesson) {
    const courseTitle = courseMap[lesson.course_id] || 'Cours'
    const msg = await callClaude([{ role: 'user', content: `Génère le contenu HTML complet en FRANÇAIS pour la leçon "${lesson.title}" du cours "${courseTitle}". HTML structuré (h2,h3,p,ul,li,strong,em,blockquote). Min 1200 mots. TERMINE obligatoirement par une balise fermante (</p> ou </ul> ou </li>). Pas de markdown, pas de backticks.` }])
    return stripFences(msg.content[0].text)
  }

  async function fixQuiz(lesson) {
    const courseTitle = courseMap[lesson.course_id] || 'Cours'
    const prompt = `Génère un quiz de 5 questions en FRANÇAIS pour le cours "${courseTitle}". UNIQUEMENT du JSON valide, rien d'autre:\n{"title":"Quiz de validation","passingScore":80,"questions":[{"q":"Question?","opts":["A","B","C","D"],"correct":0,"explanation":"Explication."},{"q":"Q2?","opts":["A","B","C","D"],"correct":1,"explanation":"Expl."},{"q":"Q3?","opts":["A","B","C","D"],"correct":2,"explanation":"Expl."},{"q":"Q4?","opts":["A","B","C","D"],"correct":3,"explanation":"Expl."},{"q":"Q5?","opts":["A","B","C","D"],"correct":0,"explanation":"Expl."}]}`
    for (let a = 0; a < 3; a++) {
      const msg = await callClaude([{ role: 'user', content: prompt }], 2000)
      let raw = stripFences(msg.content[0].text.trim())
      const match = raw.match(/\{[\s\S]*\}/)
      if (match) raw = match[0]
      try { JSON.parse(raw); return raw } catch { if (a === 2) throw new Error('JSON invalide') }
    }
  }

  async function repair(lesson, type) {
    try {
      const content = type === 'quiz' ? await fixQuiz(lesson) : await fixHtml(lesson)
      await sbFetch(`/lessons?id=eq.${lesson.id}`, 'PATCH', { content })
      fixed++
    } catch { errors++ }
    progress()
    await new Promise(r => setTimeout(r, 150))
  }

  // Build task queue
  const tasks = [
    ...truncated.map(l => () => repair(l, 'html')),
    ...badQuiz.map(l => () => repair(l, 'quiz')),
    ...toRetry.map(l => () => repair(l, l.lesson_type === 'quiz' ? 'quiz' : 'html')),
  ]

  let i = 0
  async function worker() { while (i < tasks.length) { const idx = i++; await tasks[idx]() } }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  console.log(`\n\n🎉 Réparation terminée ! Réparées: ${fixed} | Erreurs: ${errors}`)
  console.log(`📊 Bilan final Supabase :`)

  // Final count
  const script2 = `import https from 'https'`
  const { body: countBody } = await sbFetch('/lessons?select=id&content=not.is.null&limit=1')
  console.log(`   Leçons avec contenu : vérifiez Supabase`)
}

main().catch(e => { console.error('\n💥 Erreur:', e); process.exit(1) })
