#!/usr/bin/env node
/**
 * sync-drive-to-supabase.mjs
 * Lit le contenu généré dans Google Drive et le sync vers Supabase.
 * À lancer APRÈS que Supabase soit de nouveau accessible.
 *
 * Usage : node scripts/sync-drive-to-supabase.mjs
 */
import https from 'https'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const BASE = 'https://vymqilweddwdsqqoyqaq.supabase.co/rest/v1'
const DRIVE_CONTENT = 'G:\\My Drive\\Centurion\\content'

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

async function main() {
  // Check Supabase accessibility
  console.log('🔍 Vérification Supabase...')
  const test = await sbGet('/courses?select=id&limit=1')
  if (!Array.isArray(test) || test.length === 0) {
    console.error('❌ Supabase toujours inaccessible. Réessaie plus tard.')
    console.error('   (Le plan doit être upgradé ou les spend caps supprimés)')
    process.exit(1)
  }
  console.log('✅ Supabase accessible')

  // Get all null-content lessons
  console.log('📋 Chargement des leçons sans contenu...')
  const allNullLessons = []
  let offset = 0
  while (true) {
    const r = await sbGet(`/lessons?select=id,title,course_id,section_id&content=is.null&limit=1000&offset=${offset}`)
    if (!Array.isArray(r) || r.length === 0) break
    allNullLessons.push(...r)
    process.stdout.write(`\r  ${allNullLessons.length} leçons sans contenu...`)
    if (r.length < 1000) break
    offset += 1000
  }
  console.log(`\n📊 ${allNullLessons.length} leçons à remplir`)

  // Get Drive content files
  const driveFiles = new Set(fs.readdirSync(DRIVE_CONTENT))
  console.log(`💾 ${driveFiles.size} fichiers dans le cache Drive`)

  let synced = 0, skipped = 0
  const delay = ms => new Promise(r => setTimeout(r, ms))

  for (const lesson of allNullLessons) {
    // Try to find matching file: lesson.id.html or lesson.id.json
    const htmlFile = lesson.id + '.html'
    const jsonFile = lesson.id + '.json'

    let content = null
    if (driveFiles.has(htmlFile)) {
      content = fs.readFileSync(path.join(DRIVE_CONTENT, htmlFile), 'utf8')
    } else if (driveFiles.has(jsonFile)) {
      content = fs.readFileSync(path.join(DRIVE_CONTENT, jsonFile), 'utf8')
    }

    if (content) {
      const status = await sbPatch(`/lessons?id=eq.${lesson.id}`, { content })
      if (status >= 200 && status < 300) {
        synced++
        process.stdout.write(`\r  ✅ ${synced} synchonisés...`)
        await delay(200) // rate limit
      }
    } else {
      skipped++
    }
  }

  console.log(`\n\n════════════════════════════════════`)
  console.log(`  ✅ Synchronisés : ${synced}`)
  console.log(`  ⏭️  Sans fichier Drive : ${skipped}`)
  console.log('════════════════════════════════════')
  console.log('\nRelance generate-drive-only.mjs pour les leçons restantes.')
}

main().catch(e => { console.error('💥', e.message); process.exit(1) })
