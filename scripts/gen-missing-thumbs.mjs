#!/usr/bin/env node
/**
 * gen-missing-thumbs.mjs
 * Generate thumbnails only for published courses that have no thumbnail_url
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'

function getOpenAIKey() {
  try {
    const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8')
    const m = env.match(/^OPENAI_API_KEY=(.+)$/m)
    return m ? m[1].trim() : null
  } catch { return null }
}

function sbGet(p, timeout = 30000) {
  return new Promise(resolve => {
    const url = new URL(BASE + p)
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

function sbPatch(p, body) {
  return new Promise(resolve => {
    const url = new URL(BASE + p)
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
    .slice(0, 4).join(', ')
  return PROMPTS[category] + (keywords ? ` Visual theme inspired by: ${keywords}.` : '')
}

async function generateThumbnail(title, openaiKey) {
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
          else reject(new Error(d.slice(0, 300)))
        } catch { reject(new Error(d.slice(0, 300))) }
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

  return new Promise((resolve, reject) => {
    const storagePath = `/storage/v1/object/assets/courses/${slug}.png`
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
  if (!openaiKey) { console.error('❌ OPENAI_API_KEY manquante'); process.exit(1) }

  console.log('🔍 Chargement des cours publiés sans thumbnail...')
  const courses = await sbGet('/courses?select=id,title,slug,thumbnail_url&is_published=eq.true&limit=200', 45000)

  if (!Array.isArray(courses) || courses.length === 0) {
    console.error('❌ Aucun cours publié trouvé — Supabase inaccessible ?')
    process.exit(1)
  }

  const missing = courses.filter(c => !c.thumbnail_url || c.thumbnail_url.length < 10)
  console.log(`📊 Cours publiés : ${courses.length} | Sans thumbnail : ${missing.length}\n`)

  if (missing.length === 0) {
    console.log('✅ Tous les cours publiés ont déjà un thumbnail.')
    return
  }

  const delay = ms => new Promise(r => setTimeout(r, ms))
  let ok = 0, errors = 0

  for (const c of missing) {
    process.stdout.write(`  🎨 ${c.title.slice(0, 55)}...`)
    try {
      const imgResult = await generateThumbnail(c.title, openaiKey)
      await downloadAndUpload(imgResult, c.slug)
      const pubUrl = `https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/assets/courses/${c.slug}.png`
      await sbPatch(`/courses?id=eq.${c.id}`, { thumbnail_url: pubUrl })
      ok++
      process.stdout.write(' ✅\n')
      if (missing.indexOf(c) < missing.length - 1) await delay(4500)
    } catch (e) {
      errors++
      process.stdout.write(` ❌ ${e.message.slice(0, 80)}\n`)
    }
  }

  console.log(`\n════════════════════════════════════`)
  console.log(`  ✅ Thumbnails générés : ${ok}`)
  if (errors > 0) console.log(`  ❌ Erreurs            : ${errors}`)
  console.log('════════════════════════════════════')
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
