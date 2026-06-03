#!/usr/bin/env node
/**
 * live-dashboard.mjs — Tableau de bord en temps réel du LMS Centurion
 * Rafraîchit toutes les 30 secondes depuis Supabase
 */
import https from 'https'

const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'

function sbHead(path) {
  return new Promise((resolve, reject) => {
    const url = new URL('https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1' + path)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method: 'HEAD',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, Prefer: 'count=exact' }
    }, res => {
      const cr = res.headers['content-range'] || ''
      const match = cr.match(/\/(\d+)$/)
      resolve(match ? parseInt(match[1]) : 0)
    })
    req.setTimeout(15000, () => { req.destroy(); resolve(0) })
    req.on('error', () => resolve(0))
    req.end()
  })
}

function sbFetch(path) {
  return new Promise((resolve, reject) => {
    const url = new URL('https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1' + path)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method: 'GET',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => { try { resolve(JSON.parse(d)) } catch { resolve([]) } })
    })
    req.setTimeout(15000, () => { req.destroy(); resolve([]) })
    req.on('error', () => resolve([]))
    req.end()
  })
}

function bar(done, total, w = 24) {
  if (total === 0) return `[${'░'.repeat(w)}]   0%`
  const pct = Math.round(Math.min(done, total) / total * 100)
  const filled = Math.min(Math.round(Math.min(done, total) / total * w), w)
  return `[${'█'.repeat(filled)}${'░'.repeat(w - filled)}] ${String(pct).padStart(3)}%`
}

function fmt(n) { return String(n).padStart(6) }

function isOkContent(content, type) {
  if (!content || content.length < 200) return false
  if (type === 'quiz') {
    try { const d = JSON.parse(content); return Array.isArray(d.questions) && d.questions.length >= 3 }
    catch { return false }
  }
  const t = content.trimEnd()
  if (t.startsWith('```')) return false
  return !!t.match(/<\/(p|li|h[2-4]|blockquote|div|ul|ol)>\s*$/)
}

async function fetchStats() {
  // Parallel fetches
  const [
    totalCourses,
    totalSections,
    lessons,
  ] = await Promise.all([
    sbHead('/courses?select=id&limit=1'),
    sbHead('/course_sections?select=id&limit=1'),
    (async () => {
      const all = []
      for (let o = 0; o < 50000; o += 1000) {
        const b = await sbFetch(`/lessons?select=id,section_id,course_id,content,lesson_type&limit=1000&offset=${o}&order=id.asc`)
        if (!Array.isArray(b) || b.length === 0) break
        all.push(...b)
        if (b.length < 1000) break
      }
      return all
    })(),
  ])

  // Lesson analysis
  const totalLessons  = lessons.length
  const quizzes       = lessons.filter(l => l.lesson_type === 'quiz')
  const htmlLessons   = lessons.filter(l => l.lesson_type !== 'quiz')

  const lessonsOk     = lessons.filter(l => isOkContent(l.content, l.lesson_type))
  const quizzesOk     = quizzes.filter(l => isOkContent(l.content, 'quiz'))
  const htmlOk        = htmlLessons.filter(l => isOkContent(l.content, 'lesson'))
  const withoutContent = lessons.filter(l => !l.content || l.content.length < 100)

  // Sections with vs without lessons
  const sectionsWithLessons = new Set(lessons.map(l => l.section_id))
  const sectionsOk = sectionsWithLessons.size
  const sectionsEmpty = totalSections - sectionsOk

  // Courses: fully complete (all lessons OK)
  const courseOkMap = {}
  const courseTotalMap = {}
  for (const l of lessons) {
    if (!courseTotalMap[l.course_id]) courseTotalMap[l.course_id] = 0
    if (!courseOkMap[l.course_id]) courseOkMap[l.course_id] = 0
    courseTotalMap[l.course_id]++
    if (isOkContent(l.content, l.lesson_type)) courseOkMap[l.course_id]++
  }
  const coursesComplete = Object.keys(courseTotalMap).filter(
    id => courseTotalMap[id] > 0 && courseOkMap[id] === courseTotalMap[id]
  ).length
  const coursesPartial = Object.keys(courseTotalMap).filter(
    id => courseOkMap[id] > 0 && courseOkMap[id] < courseTotalMap[id]
  ).length
  const coursesEmpty2 = totalCourses - coursesComplete - coursesPartial

  return {
    totalCourses, coursesComplete, coursesPartial, coursesEmpty: coursesEmpty2,
    totalSections, sectionsOk, sectionsEmpty,
    totalLessons, htmlTotal: htmlLessons.length, htmlOk: htmlOk.length,
    quizTotal: quizzes.length, quizOk: quizzesOk.length,
    withoutContent: withoutContent.length,
    lessonsOk: lessonsOk.length,
  }
}

function render(s, refreshed) {
  process.stdout.write('\x1b[2J\x1b[0;0H')
  const time = new Date().toLocaleTimeString('fr-FR')
  console.log('╔══════════════════════════════════════════════════════════════════╗')
  console.log('║        📊  CENTURION LMS — TABLEAU DE BORD LIVE                  ║')
  console.log(`║        Mis à jour : ${time.padEnd(10)}  (rafraîchit ttes 30s)       ║`)
  console.log('╠══════════════════════════════════════════════════════════════════╣')

  // COURS
  console.log('║  COURS                                                            ║')
  console.log(`║  ${bar(s.coursesComplete, s.totalCourses)}  ${fmt(s.coursesComplete)} / ${s.totalCourses} complets  ║`)
  console.log(`║    ✅ 100% complets : ${fmt(s.coursesComplete)}   🔧 Partiels : ${fmt(s.coursesPartial)}   ⬜ Vides : ${fmt(s.coursesEmpty)} ║`)
  console.log('╠══════════════════════════════════════════════════════════════════╣')

  // SECTIONS
  console.log('║  SECTIONS                                                         ║')
  console.log(`║  ${bar(s.sectionsOk, s.totalSections)}  ${fmt(s.sectionsOk)} / ${s.totalSections} avec leçons ║`)
  console.log(`║    ✅ Avec leçons : ${fmt(s.sectionsOk)}   ❌ Vides : ${fmt(s.sectionsEmpty)}                      ║`)
  console.log('╠══════════════════════════════════════════════════════════════════╣')

  // LEÇONS HTML
  console.log('║  LEÇONS (HTML)                                                    ║')
  console.log(`║  ${bar(s.htmlOk, s.htmlTotal)}  ${fmt(s.htmlOk)} / ${s.htmlTotal} complètes  ║`)
  console.log(`║    ✅ Contenu OK : ${fmt(s.htmlOk)}   ❌ Tronquées/vides : ${fmt(s.htmlTotal - s.htmlOk)}              ║`)
  console.log('╠══════════════════════════════════════════════════════════════════╣')

  // QUIZ
  console.log('║  QUIZ (MCQ interactifs)                                           ║')
  console.log(`║  ${bar(s.quizOk, s.quizTotal)}  ${fmt(s.quizOk)} / ${s.quizTotal} valides      ║`)
  console.log(`║    ✅ JSON valide : ${fmt(s.quizOk)}   ❌ Invalides/vides : ${fmt(s.quizTotal - s.quizOk)}              ║`)
  console.log('╠══════════════════════════════════════════════════════════════════╣')

  // TOTAL
  const totalOk = s.htmlOk + s.quizOk
  const totalAll = s.totalLessons
  console.log('║  TOTAL LEÇONS (HTML + Quiz)                                       ║')
  console.log(`║  ${bar(totalOk, totalAll)}  ${fmt(totalOk)} / ${totalAll} OK           ║`)
  console.log(`║    📝 Sans contenu du tout : ${fmt(s.withoutContent)}                            ║`)
  console.log('╚══════════════════════════════════════════════════════════════════╝')
  console.log('\n  [Ctrl+C pour quitter]')
}

async function loop() {
  process.stdout.write('\x1b[2J\x1b[0;0H')
  console.log('🔄 Chargement des données Supabase...')
  while (true) {
    try {
      const stats = await fetchStats()
      render(stats, new Date())
    } catch (e) {
      console.error('\n❌ Erreur fetch:', e.message)
    }
    await new Promise(r => setTimeout(r, 30000))
  }
}

loop()
