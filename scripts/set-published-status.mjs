#!/usr/bin/env node
/**
 * set-published-status.mjs
 * - is_published=true  pour les cours qui respectent les critères qualité
 * - is_published=false pour tous les autres
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'

function sbGet(p, t = 45000) {
  return new Promise(r => {
    const u = new URL(BASE + p)
    const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: 'GET', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { r(JSON.parse(d)) } catch { r([]) } })
    })
    req.setTimeout(t, () => { req.destroy(); r([]) })
    req.on('error', () => r([]))
    req.end()
  })
}

function sbPatch(p, body) {
  return new Promise(r => {
    const u = new URL(BASE + p)
    const data = JSON.stringify(body)
    const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: 'PATCH', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' } }, res => { res.resume(); r(res.statusCode) })
    req.setTimeout(30000, () => { req.destroy(); r(0) })
    req.on('error', () => r(0))
    req.write(data); req.end()
  })
}

async function fetchAll(p) {
  const all = []; let offset = 0
  while (true) {
    const sep = p.includes('?') ? '&' : '?'
    const r = await sbGet(p + sep + 'limit=1000&offset=' + offset)
    if (!Array.isArray(r) || r.length === 0) break
    all.push(...r)
    process.stderr.write('\r  ' + all.length + '...')
    if (r.length < 1000) break
    offset += 1000
  }
  process.stderr.write('\n')
  return all
}

function isOkHtml(c) {
  if (!c || c.length < 300) return false
  if (c.trimStart().startsWith('```')) return false
  return c.includes('<h2') || c.includes('<h3') || c.includes('<p>')
}

function isOkQuiz(c) {
  if (!c || c.length < 50) return false
  try { const d = JSON.parse(c); return Array.isArray(d.questions) && d.questions.length >= 3 } catch { return false }
}

async function main() {
  process.stderr.write('Leçons...\n')
  const allLessons = await fetchAll('/lessons?select=id,course_id,section_id,lesson_type')
  process.stderr.write('Cours...\n')
  const courses = await fetchAll('/courses?select=id,title,slug,thumbnail_url,is_published')
  process.stderr.write('Sans contenu...\n')
  const noContent = await fetchAll('/lessons?select=id&content=is.null')
  const noContentIds = new Set(noContent.map(l => l.id))
  const courseMap = Object.fromEntries(courses.map(c => [c.id, c]))

  // Build stats
  const byC = {}
  for (const l of allLessons) {
    if (!byC[l.course_id]) byC[l.course_id] = { total: 0, withContent: 0, quizOk: 0, sectionsUsed: new Set() }
    byC[l.course_id].total++
    byC[l.course_id].sectionsUsed.add(l.section_id)
    if (!noContentIds.has(l.id)) {
      byC[l.course_id].withContent++
      if (l.lesson_type === 'quiz') byC[l.course_id].quizOk++
    }
  }

  const structuralOk = Object.entries(byC).filter(([id, d]) =>
    d.sectionsUsed.size >= 4 && d.total >= 4 && d.withContent === d.total && d.quizOk >= 1
  )

  console.log(`\nStructure OK: ${structuralOk.length}`)
  console.log('Vérification contenu...')

  const readyIds = new Set()
  for (const [id] of structuralOk) {
    const sample = await sbGet(`/lessons?select=id,lesson_type,content&course_id=eq.${id}&limit=5`)
    if (!Array.isArray(sample) || sample.length === 0) continue
    const htmlOk = sample.filter(l => l.lesson_type !== 'quiz').every(l => isOkHtml(l.content))
    const quizOk = sample.filter(l => l.lesson_type === 'quiz').every(l => isOkQuiz(l.content))
    if (htmlOk && quizOk) readyIds.add(id)
    process.stderr.write(`\r  ${readyIds.size}/${structuralOk.indexOf(structuralOk.find(([i]) => i === id)) + 1}...`)
  }
  process.stderr.write('\n')

  console.log(`\n✅ Cours PRÊTS: ${readyIds.size}`)
  console.log(`⬜ Cours à dépublier: ${1000 - readyIds.size}`)

  // Batch unpublish non-ready (50 at a time)
  const allCourseIds = courses.map(c => c.id)
  const notReadyIds = allCourseIds.filter(id => !readyIds.has(id))

  console.log('\nDépublication des cours non prêts...')
  let unpublished = 0
  for (let i = 0; i < notReadyIds.length; i += 50) {
    const batch = notReadyIds.slice(i, i + 50)
    const inClause = '(' + batch.join(',') + ')'
    await sbPatch(`/courses?id=in.${inClause}`, { is_published: false })
    unpublished += batch.length
    process.stderr.write(`\r  ${unpublished}/${notReadyIds.length} dépubliés...`)
  }
  process.stderr.write('\n')

  // Confirm ready courses are published
  let confirmed = 0
  for (const id of readyIds) {
    await sbPatch(`/courses?id=eq.${id}`, { is_published: true })
    confirmed++
  }

  console.log('\n════════════════════════════════════════')
  console.log('  MISE À JOUR TERMINÉE')
  console.log('════════════════════════════════════════')
  console.log(`  ✅ Publiés   : ${confirmed}`)
  console.log(`  🔒 Cachés    : ${unpublished}`)
  console.log('\nCOURS PUBLIÉS SUR LE SITE :')
  let n = 1
  for (const id of readyIds) {
    const c = courseMap[id]
    const hasThumb = c?.thumbnail_url && c.thumbnail_url.length > 10
    if (c) console.log(`  ${n++}. [${hasThumb ? '🖼️ ' : '❌ NO THUMB'}] ${c.title}`)
  }

  const noThumbCount = [...readyIds].filter(id => !courseMap[id]?.thumbnail_url?.length).length
  if (noThumbCount > 0) {
    console.log(`\n⚠️  ${noThumbCount} cours sans thumbnail — ajoutez OPENAI_API_KEY dans .env.local puis relancez: node scripts/publish-ready-courses.mjs`)
  }
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
