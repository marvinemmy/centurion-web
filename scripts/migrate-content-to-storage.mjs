#!/usr/bin/env node
/**
 * migrate-content-to-storage.mjs
 *
 * MIGRATION ZERO-COST :
 * Déplace le contenu des leçons de la colonne `content` (DB = disk I/O)
 * vers Supabase Storage (S3 = zero disk I/O, 5GB gratuit).
 *
 * Après migration :
 * - lessons.content = NULL  → plus de disk I/O
 * - lessons.content_url = URL publique Storage
 * - L'app/site fetch le HTML directement depuis Storage (CDN)
 *
 * Résultat : Supabase free tier OK indéfiniment.
 *
 * Usage : node scripts/migrate-content-to-storage.mjs
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const KEY      = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE     = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'
const STORAGE  = 'https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1'
const BUCKET   = 'lesson-content'
const PUB_BASE = `https://vymqilweddwdsqqoyqaq.supabase.co/storage/v1/object/public/${BUCKET}`

const delay = ms => new Promise(r => setTimeout(r, ms))

function sbGet(p, timeout = 30000) {
  return new Promise(resolve => {
    const url = new URL(BASE + p)
    const req = https.request({ hostname: url.hostname, path: url.pathname + url.search, method: 'GET',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }, res => {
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
    const req = https.request({ hostname: url.hostname, path: url.pathname + url.search, method: 'PATCH',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' } },
      res => { res.resume(); resolve(res.statusCode) })
    req.setTimeout(30000, () => { req.destroy(); resolve(0) })
    req.on('error', () => resolve(0))
    req.write(data); req.end()
  })
}

function uploadToStorage(lessonId, content, isJson = false) {
  return new Promise((resolve, reject) => {
    const ext = isJson ? '.json' : '.html'
    const storagePath = `/object/${BUCKET}/${lessonId}${ext}`
    const buf = Buffer.from(content, 'utf8')
    const contentType = isJson ? 'application/json' : 'text/html; charset=utf-8'
    const req = https.request({
      hostname: 'vymqilweddwdsqqoyqaq.supabase.co',
      path: STORAGE + storagePath, method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': contentType,
        'Content-Length': buf.length, 'x-upsert': 'true' }
    }, res => { let d=''; res.on('data',c=>d+=c); res.on('end',()=>resolve(res.statusCode)) })
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('upload timeout')) })
    req.on('error', reject)
    req.write(buf); req.end()
  })
}

async function createBucketIfNeeded() {
  return new Promise(resolve => {
    const body = JSON.stringify({ id: BUCKET, name: BUCKET, public: true })
    const req = https.request({
      hostname: 'vymqilweddwdsqqoyqaq.supabase.co',
      path: '/storage/v1/bucket', method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body) }
    }, res => { res.resume(); resolve(res.statusCode) })
    req.setTimeout(15000, () => { req.destroy(); resolve(0) })
    req.on('error', () => resolve(0))
    req.write(body); req.end()
  })
}

async function main() {
  console.log('🔍 Vérification Supabase...')
  const test = await sbGet('/courses?select=id&limit=1')
  if (!Array.isArray(test) || test.length === 0) {
    console.error('❌ Supabase inaccessible — upgrade le plan d\'abord.')
    process.exit(1)
  }
  console.log('✅ Supabase accessible')

  console.log(`\n📦 Création du bucket "${BUCKET}"...`)
  const bucketStatus = await createBucketIfNeeded()
  console.log(`   Statut: ${bucketStatus} (200=créé, 409=existe déjà, les deux sont OK)`)

  console.log('\n📋 Chargement des leçons avec contenu...')
  const all = []
  let offset = 0
  while (true) {
    const r = await sbGet(`/lessons?select=id,lesson_type&content=not.is.null&limit=1000&offset=${offset}`)
    if (!Array.isArray(r) || r.length === 0) break
    all.push(...r)
    process.stdout.write(`\r  ${all.length} leçons à migrer...`)
    if (r.length < 1000) break
    offset += 1000
  }
  console.log(`\n📊 ${all.length} leçons à migrer vers Storage\n`)

  let migrated = 0, errors = 0
  const BATCH = 10  // traiter 10 à la fois

  for (let i = 0; i < all.length; i += BATCH) {
    const batch = all.slice(i, i + BATCH)
    await Promise.all(batch.map(async lesson => {
      try {
        // Fetch content
        const [row] = await sbGet(`/lessons?select=id,content,lesson_type&id=eq.${lesson.id}`)
        if (!row?.content) return

        const isJson = lesson.lesson_type === 'quiz'

        // Upload to Storage
        await uploadToStorage(lesson.id, row.content, isJson)

        // Update DB: set content_url, clear content
        const pubUrl = `${PUB_BASE}/${lesson.id}${isJson ? '.json' : '.html'}`
        await sbPatch(`/lessons?id=eq.${lesson.id}`, { content_url: pubUrl, content: null })

        migrated++
      } catch (e) {
        errors++
      }
    }))

    process.stdout.write(`\r  ✅ ${migrated}/${all.length} migrés (${errors} erreurs)...`)
    await delay(300) // rate limit
  }

  console.log(`\n\n════════════════════════════════════════════`)
  console.log('  MIGRATION TERMINÉE')
  console.log('════════════════════════════════════════════')
  console.log(`  ✅ Migrés vers Storage : ${migrated}`)
  console.log(`  ❌ Erreurs             : ${errors}`)
  console.log('\n📌 ÉTAPE SUIVANTE — Ajoute content_url dans le schéma Supabase :')
  console.log('   ALTER TABLE lessons ADD COLUMN IF NOT EXISTS content_url TEXT;')
  console.log('\n📌 Puis mets à jour le LMS pour lire content_url en priorité.')
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
