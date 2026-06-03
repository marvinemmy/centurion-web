#!/usr/bin/env node
import https from 'https'

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'

function sbGet(path) {
  return new Promise(resolve => {
    const url = new URL(BASE + path)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method: 'GET',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { resolve(JSON.parse(d)) } catch { resolve([]) } })
    })
    req.setTimeout(30000, () => { req.destroy(); resolve([]) })
    req.on('error', () => resolve([]))
    req.end()
  })
}

async function fetchAll(path) {
  const all = []; let offset = 0
  while (true) {
    const sep = path.includes('?') ? '&' : '?'
    const r = await sbGet(path + sep + 'limit=1000&offset=' + offset)
    if (!Array.isArray(r) || r.length === 0) break
    all.push(...r)
    process.stderr.write('\r  ' + all.length + ' chargés...')
    if (r.length < 1000) break
    offset += 1000
  }
  return all
}

async function main() {
  process.stderr.write('Leçons totales...\n')
  const allLessons = await fetchAll('/lessons?select=id,course_id,lesson_type')
  process.stderr.write('\n')

  process.stderr.write('Leçons SANS contenu...\n')
  const noContent = await fetchAll('/lessons?select=id,course_id&content=is.null')
  process.stderr.write('\n')

  const noContentIds = new Set(noContent.map(l => l.id))

  const totalByCourse = {}
  const okByCourse = {}
  const quizByCourse = {}

  for (const l of allLessons) {
    totalByCourse[l.course_id] = (totalByCourse[l.course_id] || 0) + 1
    if (!noContentIds.has(l.id)) okByCourse[l.course_id] = (okByCourse[l.course_id] || 0) + 1
    if (l.lesson_type === 'quiz') quizByCourse[l.course_id] = (quizByCourse[l.course_id] || 0) + 1
  }

  const complete = Object.keys(totalByCourse).filter(id =>
    totalByCourse[id] >= 4 &&
    (okByCourse[id] || 0) === totalByCourse[id] &&
    (quizByCourse[id] || 0) >= 1
  )
  const hasAllContent = Object.keys(totalByCourse).filter(id =>
    totalByCourse[id] > 0 && (okByCourse[id] || 0) === totalByCourse[id]
  )
  const partial = Object.keys(totalByCourse).filter(id =>
    (okByCourse[id] || 0) > 0 && (okByCourse[id] || 0) < totalByCourse[id]
  )

  console.log('\n════════════════════════════════════════')
  console.log('   CENTURION LMS — ÉTAT DES COURS')
  console.log('════════════════════════════════════════')
  console.log('Total cours           : 1000')
  console.log('Leçons en DB          : ' + allLessons.length)
  console.log('  Sans contenu        : ' + noContent.length)
  console.log('  Avec contenu        : ' + (allLessons.length - noContent.length))
  console.log('────────────────────────────────────────')
  console.log('Cours PRÊTS (≥4 leçons, tout OK, quiz) : ' + complete.length)
  console.log('Cours tout contenu OK (toute taille)    : ' + hasAllContent.length)
  console.log('Cours partiels                          : ' + partial.length)
  console.log('Cours sans leçon                        : ' + (1000 - Object.keys(totalByCourse).length))
  console.log('════════════════════════════════════════')

  if (hasAllContent.length > 0) {
    const idList = hasAllContent.slice(0, 50).join(',')
    const courses = await sbGet('/courses?select=id,title,slug&id=in.(' + idList + ')')
    console.log('\nCOURS AVEC TOUT LE CONTENU OK :')
    if (Array.isArray(courses)) {
      courses.forEach(c => {
        const tot = totalByCourse[c.id]
        const quiz = quizByCourse[c.id] || 0
        console.log(`  ${String(tot).padStart(2)} leçons (${quiz} quiz) — ${c.title}`)
      })
    }
  }
}

main().catch(console.error)
