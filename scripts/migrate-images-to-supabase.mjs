/**
 * migrate-images-to-supabase.mjs
 *
 * Uploads ALL site images to Supabase Storage bucket `assets`:
 *   1. /public/images/*  →  assets/images/*
 *   2. 982 course thumbnails from WordPress  →  assets/courses/{slug}.png
 *   3. Updates `thumbnail_url` in Supabase `courses` table for every course
 *
 * Run once (safe to re-run — upsert enabled):
 *   SUPABASE_SERVICE_ROLE_KEY=<key> node scripts/migrate-images-to-supabase.mjs
 *
 * Or add to .env.local and run:
 *   node -r dotenv/config scripts/migrate-images-to-supabase.mjs
 */

import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ── Config ────────────────────────────────────────────────────────────────────
const SUPABASE_URL     = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SERVICE_KEY      = process.env.SUPABASE_SERVICE_ROLE_KEY
  ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'

const BUCKET = 'assets'
const BASE   = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}`

// WP image URL pattern — every course image follows this naming
const WP_BASE = 'https://orchid-cassowary-140406.hostingersite.com/wp-content/uploads/2026/05'

const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

// ── Helpers ───────────────────────────────────────────────────────────────────
function mime(filename) {
  if (filename.endsWith('.png'))  return 'image/png'
  if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) return 'image/jpeg'
  if (filename.endsWith('.webp')) return 'image/webp'
  if (filename.endsWith('.svg'))  return 'image/svg+xml'
  return 'application/octet-stream'
}

async function upload(storagePath, data, contentType) {
  const { error } = await supabase.storage.from(BUCKET).upload(storagePath, data, {
    contentType,
    upsert: true,
  })
  if (error) throw new Error(`Upload failed [${storagePath}]: ${error.message}`)
}

// ── Step 0: Create bucket ─────────────────────────────────────────────────────
async function ensureBucket() {
  const { error } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: 10 * 1024 * 1024, // 10 MB
  })
  if (error && !error.message.toLowerCase().includes('already exists')) {
    throw error
  }
  console.log(`✓ Bucket "${BUCKET}" ready`)
}

// ── Step 1: Upload /public/images/* ──────────────────────────────────────────
async function uploadLocalImages() {
  const dir = path.join(__dirname, '..', 'public', 'images')
  const files = fs.readdirSync(dir)
  console.log(`\n📁 Uploading ${files.length} local images...`)

  for (const file of files) {
    const buf = fs.readFileSync(path.join(dir, file))
    await upload(`images/${file}`, buf, mime(file))
    console.log(`  ✓ images/${file}`)
  }
}

// ── Step 2: Download WP thumbnails + upload + update DB ───────────────────────
async function migrateCourses() {
  const { data: courses, error } = await supabase
    .from('courses')
    .select('id, slug, wp_id, thumbnail_url')
    .not('wp_id', 'is', null)

  if (error) throw error
  console.log(`\n🎓 Migrating ${courses.length} course thumbnails...`)

  let ok = 0, skip = 0, fail = 0

  for (const course of courses) {
    const dest = `courses/${course.slug}.png`
    const newUrl = `${BASE}/${dest}`

    // Skip if already migrated to Supabase Storage
    if (course.thumbnail_url === newUrl) {
      skip++
      continue
    }

    const wpUrl = `${WP_BASE}/mv-visual-${course.wp_id}.png`

    try {
      const res = await fetch(wpUrl)
      if (!res.ok) {
        console.warn(`  ⚠ WP 404 for ${course.slug} (wp_id: ${course.wp_id})`)
        fail++
        continue
      }

      const buf = await res.arrayBuffer()
      await upload(dest, buf, 'image/png')

      const { error: dbErr } = await supabase
        .from('courses')
        .update({ thumbnail_url: newUrl })
        .eq('id', course.id)

      if (dbErr) throw new Error(`DB update failed: ${dbErr.message}`)

      ok++
      if (ok % 50 === 0) console.log(`  ... ${ok} done`)
    } catch (err) {
      console.error(`  ✗ ${course.slug}: ${err.message}`)
      fail++
    }
  }

  console.log(`  ✓ ${ok} migrated | ${skip} already done | ${fail} failed`)
}

// ── Main ──────────────────────────────────────────────────────────────────────
console.log('═══════════════════════════════════════')
console.log(' Supabase Image Migration')
console.log('═══════════════════════════════════════')

await ensureBucket()
await uploadLocalImages()
await migrateCourses()

console.log('\n✅ Migration complete!')
console.log(`   Storage base URL: ${BASE}`)
console.log('\nUpdate code references to use lib/storage.ts constants.')
