#!/usr/bin/env node
/**
 * publish-ready-courses.mjs
 * 1. Trouve les cours qui respectent les critères de publication
 * 2. Marque is_published=true dans Supabase
 * 3. Génère les thumbnails manquants via OpenAI DALL-E 3
 * 4. Met à jour thumbnail_url dans Supabase
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'
const STORAGE_BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object'

// Load OpenAI key
function getOpenAIKey() {
  try {
    const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8')
    const m = env.match(/^OPENAI_API_KEY=(.+)$/m)
    return m ? m[1].trim() : null
  } catch { return null }
}

function sbGet(path, timeout = 45000) {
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

function sbPatch(path, body) {
  return new Promise(resolve => {
    const url = new URL(BASE + path)
    const data = JSON.stringify(body)
    const req = https.request({
      hostname: url.hostname, path: url.pathname + url.search, method: 'PATCH',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
    }, res => { res.resume(); resolve(res.statusCode) })
    req.setTimeout(30000, () => { req.destroy(); resolve(0) })
    req.on('error', () => resolve(0))
    req.write(data); req.end()
  })
}

async function fetchAll(path, label = '', batchSize = 1000) {
  const all = []; let offset = 0
  while (true) {
    const sep = path.includes('?') ? '&' : '?'
    const r = await sbGet(path + sep + `limit=${batchSize}&offset=` + offset)
    if (!Array.isArray(r) || r.length === 0) break
    all.push(...r)
    if (label) process.stderr.write('\r  ' + label + ': ' + all.length + '...')
    if (r.length < batchSize) break
    offset += batchSize
  }
  if (label) process.stderr.write('\n')
  return all
}

function isOkHtml(content) {
  if (!content || content.length < 300) return false
  if (content.trimStart().startsWith('```')) return false
  // Must contain actual HTML structure
  return content.includes('<h2') || content.includes('<h3') || content.includes('<p>')
}

function isOkQuiz(content) {
  if (!content || content.length < 50) return false
  try {
    const d = JSON.parse(content)
    return Array.isArray(d.questions) && d.questions.length >= 3
  } catch { return false }
}

// DALL-E category prompts (same as generate-course-thumbnails.mjs)
const PROMPTS = {
  marketing: 'Cinematic dark editorial photograph. Abstract digital marketing concept: holographic golden data streams and glowing amber analytics graphs floating in dark space. Ultra-sharp, professional studio lighting, 8K resolution, luxury brand aesthetic.',
  funnels:   'Cinematic dark architectural photograph. Abstract golden conversion funnel: luminous amber pathway narrowing through a dark obsidian corridor, glowing at the edges. Professional editorial photography, ultra-sharp, 8K.',
  business:  'Dark luxury editorial photograph. Penthouse office at night overlooking a city skyline, warm amber city lights through floor-to-ceiling glass. Executive atmosphere, ultra-sharp, professional lighting, 8K resolution.',
  content:   'Cinematic dark studio editorial photograph. Professional cinema camera on carbon fiber tripod in complete darkness, single warm amber key light illuminating the lens. Ultra-sharp product photography, 8K resolution.',
  mindset:   'Epic dark landscape photograph. Dramatic mountain summit rising above storm clouds at golden hour, powerful amber-gold light rays breaking through. Motivational, ultra-sharp, 8K resolution, National Geographic quality.',
}

function getCategory(title) {
  const t = title.toLowerCase()
  if (t.includes('funnel') || t.includes('sales page') || t.includes('conversion') || t.includes('landing')) return 'funnels'
  if (t.includes('mindset') || t.includes('motivat') || t.includes('productiv') || t.includes('habit') || t.includes('focus') || t.includes('goal') || t.includes('success') || t.includes('mental')) return 'mindset'
  if (t.includes('video') || t.includes('podcast') || t.includes('content') || t.includes('youtube') || t.includes('tiktok') || t.includes('instagram') || t.includes('capcut') || t.includes('blog')) return 'content'
  if (t.includes('market') || t.includes('seo') || t.includes('ads') || t.includes('traffic') || t.includes('email') || t.includes('social') || t.includes('linkedin') || t.includes('facebook')) return 'marketing'
  return 'business'
}

function buildPrompt(title, category) {
  const stopWords = new Set(['the','a','an','and','or','for','to','of','in','on','with','how','your','from','build','create','master','learn','course'])
  const keywords = title.split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w.toLowerCase()))
    .slice(0, 4)
    .join(', ')
  return PROMPTS[category] + (keywords ? ` Visual theme inspired by: ${keywords}.` : '')
}

async function generateThumbnail(title, slug, openaiKey) {
  const category = getCategory(title)
  const prompt = buildPrompt(title, category)

  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model: 'gpt-image-1', prompt, n: 1, size: '1024x1024', quality: 'medium' })
    const req = https.request({
      hostname: 'api.openai.com', path: '/v1/images/generations', method: 'POST',
      headers: { Authorization: 'Bearer ' + openaiKey, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => {
        try {
          const r = JSON.parse(d)
          if (r.data?.[0]?.url) resolve({ type: 'url', value: r.data[0].url })
          else if (r.data?.[0]?.b64_json) resolve({ type: 'b64', value: r.data[0].b64_json })
          else reject(new Error(d.slice(0, 200)))
        } catch { reject(new Error(d.slice(0, 200))) }
      })
    })
    req.setTimeout(60000, () => { req.destroy(); reject(new Error('OpenAI timeout')) })
    req.on('error', reject)
    req.write(body); req.end()
  })
}

async function downloadAndUpload(imgResult, slug) {
  let imgData
  if (imgResult.type === 'b64') {
    imgData = Buffer.from(imgResult.value, 'base64')
  } else {
    // Download image from URL
    imgData = await new Promise((resolve, reject) => {
      const url = new URL(imgResult.value)
      const req = https.request({ hostname: url.hostname, path: url.pathname + url.search, method: 'GET' }, res => {
        const chunks = []; res.on('data', c => chunks.push(c))
        res.on('end', () => resolve(Buffer.concat(chunks)))
      })
      req.setTimeout(30000, () => { req.destroy(); reject(new Error('download timeout')) })
      req.on('error', reject); req.end()
    })
  }

  // Upload to Supabase Storage
  return new Promise((resolve, reject) => {
    const storagePath = `/object/assets/courses/${slug}.png`
    const req = https.request({
      hostname: 'vymqilweddwdsqqoyqaq.supabase.co',
      path: storagePath, method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'image/png', 'Content-Length': imgData.length, 'x-upsert': 'true' }
    }, res => {
      let d = ''; res.on('data', c => d += c)
      res.on('end', () => resolve(res.statusCode))
    })
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('upload timeout')) })
    req.on('error', reject)
    req.write(imgData); req.end()
  })
}

async function main() {
  const openaiKey = getOpenAIKey()
  if (!openaiKey || openaiKey.includes('REMPLACE')) {
    console.log('⚠️  OPENAI_API_KEY manquante dans .env.local — thumbnails ignorés')
  }

  // Load all data sequentially
  console.log('🔄 Chargement des données...')
  const allLessons = await fetchAll('/lessons?select=id,course_id,section_id,lesson_type', 'Leçons')
  const courses    = await fetchAll('/courses?select=id,title,slug,thumbnail_url,is_published', 'Cours', 200)
  const noContent  = await fetchAll('/lessons?select=id&content=is.null', 'Sans contenu')
  const noContentIds = new Set(noContent.map(l => l.id))
  const courseMap  = Object.fromEntries(courses.map(c => [c.id, c]))

  // Build course stats
  const byC = {}
  for (const l of allLessons) {
    if (!byC[l.course_id]) byC[l.course_id] = { total: 0, withContent: 0, quiz: 0, quizWithContent: 0, sectionsUsed: new Set() }
    const d = byC[l.course_id]
    d.total++
    d.sectionsUsed.add(l.section_id)
    const has = !noContentIds.has(l.id)
    if (has) { d.withContent++; if (l.lesson_type === 'quiz') d.quizWithContent++ }
    if (l.lesson_type === 'quiz') d.quiz++
  }

  // Structural filter
  const structuralOk = Object.entries(byC).filter(([id, d]) =>
    d.sectionsUsed.size >= 4 && d.total >= 4 && d.withContent === d.total && d.quizWithContent >= 1
  )

  console.log(`\n📊 Cours structure OK : ${structuralOk.length}`)
  console.log('🔍 Vérification contenu (échantillon 5 leçons/cours)...\n')

  const readyCourses = []
  let checked = 0

  for (const [id, d] of structuralOk) {
    const sample = await sbGet(`/lessons?select=id,lesson_type,content&course_id=eq.${id}&limit=5`)
    checked++
    process.stderr.write(`\r  ${checked}/${structuralOk.length} vérifiés...`)

    if (!Array.isArray(sample) || sample.length === 0) continue

    const htmlSample = sample.filter(l => l.lesson_type !== 'quiz')
    const quizSample = sample.filter(l => l.lesson_type === 'quiz')
    const htmlOk = htmlSample.length === 0 || htmlSample.every(l => isOkHtml(l.content))
    const quizOk = quizSample.length === 0 || quizSample.every(l => isOkQuiz(l.content))

    if (htmlOk && quizOk) readyCourses.push({ id, ...d })
  }

  process.stderr.write('\n\n')
  console.log(`✅ Cours prêts à publier : ${readyCourses.length}`)

  if (readyCourses.length === 0) {
    console.log('❌ Aucun cours ne passe le check — relance fix-truncated.mjs d\'abord.')
    return
  }

  const readyIds = new Set(readyCourses.map(d => d.id))

  // Step 1 — Unpublish courses that are NOT ready
  console.log('\n🔒 Dépublication des cours non prêts...')
  const notReadyIds = courses.map(c => c.id).filter(id => !readyIds.has(id))
  let unpublished = 0
  for (let i = 0; i < notReadyIds.length; i += 50) {
    const batch = notReadyIds.slice(i, i + 50)
    await sbPatch(`/courses?id=in.(${batch.join(',')})`, { is_published: false })
    unpublished += batch.length
    process.stderr.write(`\r  ${unpublished}/${notReadyIds.length} dépubliés...`)
  }
  process.stderr.write('\n')

  // Step 2 — Publish ready + generate thumbnails
  let published = 0, thumbsGenerated = 0, thumbErrors = 0
  const delay = ms => new Promise(r => setTimeout(r, ms))

  for (const d of readyCourses) {
    const c = courseMap[d.id]
    if (!c) continue

    // Ensure published
    await sbPatch(`/courses?id=eq.${d.id}`, { is_published: true })
    published++

    // Generate thumbnail if missing
    const hasThumb = c.thumbnail_url && c.thumbnail_url.length > 10
    if (!hasThumb && openaiKey && !openaiKey.includes('REMPLACE')) {
      try {
        process.stdout.write(`  🎨 ${c.title.slice(0, 55)}...`)
        const imgResult = await generateThumbnail(c.title, c.slug, openaiKey)
        await downloadAndUpload(imgResult, c.slug)
        const pubUrl = `https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/assets/courses/${c.slug}.png`
        await sbPatch(`/courses?id=eq.${d.id}`, { thumbnail_url: pubUrl })
        thumbsGenerated++
        process.stdout.write(' ✅\n')
        await delay(4500) // ~14 images/min
      } catch (e) {
        thumbErrors++
        process.stdout.write(` ❌ ${e.message.slice(0, 60)}\n`)
      }
    }
  }

  const noThumbCount = readyCourses.filter(d => !courseMap[d.id]?.thumbnail_url?.length).length

  console.log('\n════════════════════════════════════════════')
  console.log('  PUBLICATION TERMINÉE')
  console.log('════════════════════════════════════════════')
  console.log(`  ✅ Publiés            : ${published}`)
  console.log(`  🔒 Dépubliés          : ${unpublished}`)
  console.log(`  🎨 Thumbnails générés : ${thumbsGenerated}`)
  if (thumbErrors > 0) console.log(`  ❌ Erreurs thumb      : ${thumbErrors}`)
  if (noThumbCount > 0) console.log(`  ⚠️  Sans thumbnail     : ${noThumbCount} (ajoutez OPENAI_API_KEY dans .env.local)`)
  console.log('\nCOURS PUBLIÉS SUR MARCUSVANCE.COM :')
  readyCourses.forEach((d, i) => {
    const c = courseMap[d.id]
    const thumb = c?.thumbnail_url ? '🖼️ ' : '⬜'
    if (c) console.log(`  ${i+1}. ${thumb} ${c.title}`)
  })
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
