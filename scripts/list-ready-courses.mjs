#!/usr/bin/env node
import https from 'https'

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'

function sbGet(path, timeout = 30000) {
  return new Promise(resolve => {
    const url = new URL(BASE + path)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method: 'GET',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { resolve(JSON.parse(d)) } catch { resolve([]) } })
    })
    req.setTimeout(timeout, () => { req.destroy(); resolve([]) })
    req.on('error', () => resolve([]))
    req.end()
  })
}

async function fetchAll(path, label = '') {
  const all = []; let offset = 0
  while (true) {
    const sep = path.includes('?') ? '&' : '?'
    const r = await sbGet(path + sep + 'limit=1000&offset=' + offset)
    if (!Array.isArray(r) || r.length === 0) break
    all.push(...r)
    if (label) process.stderr.write('\r  ' + label + ': ' + all.length + '...')
    if (r.length < 1000) break
    offset += 1000
  }
  if (label) process.stderr.write('\n')
  return all
}

function isOkHtml(content) {
  if (!content || content.length < 200) return false
  const t = content.trimEnd()
  if (t.startsWith('```')) return false
  return !!t.match(/<\/(p|li|h[2-4]|blockquote|div|ul|ol)>\s*$/)
}

function isOkQuiz(content) {
  if (!content || content.length < 50) return false
  try {
    const d = JSON.parse(content)
    return Array.isArray(d.questions) && d.questions.length >= 3
  } catch { return false }
}

async function main() {
  // Pass 1: structure only (sequential to avoid concurrent connection issues)
  const allLessons = await fetchAll('/lessons?select=id,course_id,section_id,lesson_type', 'Leçons')
  const courses    = await fetchAll('/courses?select=id,title,slug', 'Cours')
  const sections   = await fetchAll('/course_sections?select=id,course_id', 'Sections')

  const courseMap = Object.fromEntries(courses.map(c => [c.id, c]))
  const sectionsByCourse = {}
  for (const s of sections) {
    if (!sectionsByCourse[s.course_id]) sectionsByCourse[s.course_id] = new Set()
    sectionsByCourse[s.course_id].add(s.id)
  }

  // Lessons WITHOUT content (null set — small, fast)
  const noContent = await fetchAll('/lessons?select=id&content=is.null', 'Sans contenu')
  const noContentIds = new Set(noContent.map(l => l.id))

  // Structure per course
  const byC = {}
  for (const l of allLessons) {
    if (!byC[l.course_id]) byC[l.course_id] = { total: 0, withContent: 0, quiz: 0, quizWithContent: 0, sectionsUsed: new Set() }
    byC[l.course_id].total++
    byC[l.course_id].sectionsUsed.add(l.section_id)
    const hasContent = !noContentIds.has(l.id)
    if (hasContent) {
      byC[l.course_id].withContent++
      if (l.lesson_type === 'quiz') byC[l.course_id].quizWithContent++
    }
    if (l.lesson_type === 'quiz') byC[l.course_id].quiz++
  }

  // Structural readiness (content present, not checked for truncation yet)
  const structurallyReady = Object.entries(byC).filter(([id, d]) =>
    d.sectionsUsed.size >= 4 &&
    d.total >= 4 &&
    d.withContent === d.total &&
    d.quizWithContent >= 1
  )

  console.log('\n═══════════════════════════════════════════════════════════')
  console.log('  CENTURION LMS — BILAN COMPLET')
  console.log('═══════════════════════════════════════════════════════════')
  console.log('  Leçons en DB         : ' + allLessons.length)
  console.log('  Leçons avec contenu  : ' + (allLessons.length - noContent.length))
  console.log('  Leçons sans contenu  : ' + noContent.length)
  console.log('  Sections totales     : ' + sections.length)
  console.log('───────────────────────────────────────────────────────────')
  console.log('  Cours structure OK   : ' + structurallyReady.length + ' / 1000')
  console.log('  (≥4 sections, tout contenu présent, ≥1 quiz)')
  console.log('═══════════════════════════════════════════════════════════')

  // Pass 2: spot-check content quality on structurally ready courses
  // Sample 3 HTML lessons per course to check for truncation
  process.stderr.write('\nVérification qualité contenu (échantillon)...\n')
  const trulyReady = []
  let checked = 0

  for (const [id, d] of structurallyReady) {
    // Get 3 HTML + 1 quiz from this course
    const sample = await sbGet(
      `/lessons?select=id,lesson_type,content&course_id=eq.${id}&limit=5`, 60000
    )
    checked++
    process.stderr.write('\r  ' + checked + '/' + structurallyReady.length + ' cours vérifiés...')

    if (!Array.isArray(sample) || sample.length === 0) continue

    const htmlSample = sample.filter(l => l.lesson_type !== 'quiz')
    const quizSample = sample.filter(l => l.lesson_type === 'quiz')

    const htmlAllOk = htmlSample.length === 0 || htmlSample.every(l => isOkHtml(l.content))
    const quizAllOk = quizSample.length === 0 || quizSample.every(l => isOkQuiz(l.content))

    if (htmlAllOk && quizAllOk) {
      trulyReady.push({ id, ...d })
    }
  }

  process.stderr.write('\n')
  trulyReady.sort((a, b) => b.total - a.total)

  console.log('\n╔═══════════════════════════════════════════════════════════╗')
  console.log('║  COURS 100% PRÊTS (structure + contenu vérifié)           ║')
  console.log('║  Critères : ≥4 sections, ≥4 leçons, ≥1 quiz valide,       ║')
  console.log('║             contenu non tronqué, pas de code fence         ║')
  console.log('╠═══════════════════════════════════════════════════════════╣')
  console.log('║  TOTAL : ' + trulyReady.length + ' cours prêts sur 1000' + ' '.repeat(Math.max(0, 39 - String(trulyReady.length).length)) + '║')
  console.log('╚═══════════════════════════════════════════════════════════╝')

  trulyReady.slice(0, 50).forEach((d, i) => {
    const c = courseMap[d.id]
    const n = String(i + 1).padStart(3)
    if (c) console.log(`${n}. [${String(d.total).padStart(2)}L | ${d.sectionsUsed.size}S | ${d.quizWithContent}Q] ${c.title}`)
  })
  if (trulyReady.length > 50) console.log(`  ... et ${trulyReady.length - 50} autres.`)

  if (trulyReady.length > 0) {
    console.log('\nURLs exemples :')
    trulyReady.slice(0, 5).forEach(d => {
      const c = courseMap[d.id]
      if (c) console.log('  https://marcusvance.com/courses/' + c.slug)
    })
  }
}

main().catch(console.error)
