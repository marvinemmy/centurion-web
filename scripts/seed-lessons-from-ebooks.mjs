/**
 * seed-lessons-from-ebooks.mjs
 * Reads ebook PDFs from the Google Drive export folder and populates
 * Supabase with sections + lessons (5000–6000 chars each).
 *
 * Usage:
 *   node scripts/seed-lessons-from-ebooks.mjs
 *   node scripts/seed-lessons-from-ebooks.mjs --limit=10   (process first 10 ebooks)
 *   node scripts/seed-lessons-from-ebooks.mjs --dry        (print without inserting)
 */

import { createClient } from '@supabase/supabase-js'
import { readFileSync, existsSync, readdirSync, statSync } from 'fs'
import { join, extname, basename } from 'path'
import { execSync } from 'child_process'

const SUPABASE_URL      = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SUPABASE_SK       = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'
const EBOOKS_ROOT       = 'G:\\My Drive\\[02] L01 LUCKYNORTHSTAR LCC\\Export realbiz robin\\Export zip\\courses unsip'
const LESSON_TARGET_LEN = 5500  // target chars per lesson
const MIN_LEN           = 4500
const MAX_LEN           = 6200

const isDry   = process.argv.includes('--dry')
const limitArg = process.argv.find(a => a.startsWith('--limit='))
const LIMIT   = limitArg ? parseInt(limitArg.split('=')[1]) : Infinity

const supabase = createClient(SUPABASE_URL, SUPABASE_SK, {
  auth: { autoRefreshToken: false, persistSession: false }
})

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Extract text from a PDF file using pdftotext (poppler) or fallback to basic extraction
function extractPdfText(pdfPath) {
  try {
    // Try pdftotext (poppler-utils)
    const text = execSync(`pdftotext -nopgbrk "${pdfPath}" -`, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 })
    return text.trim()
  } catch {
    // Fallback: read raw and strip binary
    try {
      const raw = readFileSync(pdfPath, 'utf8')
      return raw.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s{3,}/g, '\n\n').trim()
    } catch {
      return ''
    }
  }
}

// Split text into sections by detecting chapter/section headings
function splitIntoSections(text, ebookTitle) {
  // Normalize line endings
  const lines = text.split(/\r?\n/)

  const sections = []
  let currentSection = null
  let currentContent = []

  const isHeading = (line) => {
    const t = line.trim()
    if (!t || t.length > 100) return false
    // All-caps line, or starts with "Chapter", "Section", "Part", number + dot
    return /^(CHAPTER|SECTION|PART|MODULE|UNIT|LESSON)\s/i.test(t) ||
           /^\d+[\.\)]\s+\w/.test(t) ||
           (t === t.toUpperCase() && t.length > 4 && t.length < 80 && /[A-Z]{4,}/.test(t))
  }

  for (const line of lines) {
    if (isHeading(line) && line.trim()) {
      if (currentSection) {
        sections.push({ title: currentSection, content: currentContent.join('\n').trim() })
      }
      currentSection = line.trim()
      currentContent = []
    } else {
      currentContent.push(line)
    }
  }
  if (currentSection && currentContent.length) {
    sections.push({ title: currentSection, content: currentContent.join('\n').trim() })
  }

  // If no headings found, treat the whole thing as one section
  if (!sections.length) {
    sections.push({ title: `Introduction to ${ebookTitle}`, content: text })
  }

  return sections.filter(s => s.content.length > 200)
}

// Chunk a long section into lessons of ~5500 chars, split on paragraph boundaries
function chunkToLessons(content) {
  const paragraphs = content.split(/\n{2,}/).filter(p => p.trim())
  const lessons = []
  let current = ''

  for (const para of paragraphs) {
    const candidate = current ? current + '\n\n' + para : para
    if (candidate.length > MAX_LEN && current.length >= MIN_LEN) {
      lessons.push(current.trim())
      current = para
    } else if (candidate.length > MAX_LEN * 1.5) {
      // Force split: slice at word boundary near LESSON_TARGET_LEN
      const slice = candidate.slice(0, LESSON_TARGET_LEN)
      const lastSpace = slice.lastIndexOf(' ')
      lessons.push(candidate.slice(0, lastSpace).trim())
      current = candidate.slice(lastSpace + 1)
    } else {
      current = candidate
    }
  }
  if (current.trim().length > 200) lessons.push(current.trim())
  return lessons.length ? lessons : [content.slice(0, MAX_LEN)]
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🔍 Scanning ebook folders...')
  const entries = readdirSync(EBOOKS_ROOT)
  const ebookDirs = entries.filter(name => {
    const fullPath = join(EBOOKS_ROOT, name)
    return statSync(fullPath).isDirectory() && name.toLowerCase().includes('ebook')
  })

  console.log(`Found ${ebookDirs.length} ebook folders. Processing up to ${LIMIT === Infinity ? 'all' : LIMIT}...`)

  // Fetch existing courses from Supabase
  const { data: courses } = await supabase.from('courses').select('id, slug, title')
  const courseBySlug = new Map((courses ?? []).map(c => [c.slug, c]))

  let processed = 0
  let skipped = 0

  for (const dir of ebookDirs) {
    if (processed >= LIMIT) break

    const ebookTitle = dir.replace(/ - Ebook$/i, '').trim()
    const courseSlug = slugify(ebookTitle)
    const fullDir    = join(EBOOKS_ROOT, dir)

    // Find PDF file
    const files    = readdirSync(fullDir)
    const pdfFile  = files.find(f => extname(f).toLowerCase() === '.pdf')
    const coverImg = files.find(f => /book cover|artwork/i.test(f) && /\.(jpg|jpeg|png|webp)$/i.test(f))

    if (!pdfFile) {
      console.log(`  ⚠ No PDF in "${dir}" — skip`)
      skipped++
      continue
    }

    console.log(`\n📖 [${processed + 1}] ${ebookTitle}`)

    const pdfPath = join(fullDir, pdfFile)
    const text    = extractPdfText(pdfPath)

    if (!text || text.length < 500) {
      console.log(`  ⚠ Could not extract text (${text.length} chars) — skip`)
      skipped++
      continue
    }

    console.log(`  Extracted ${text.length} chars`)

    const rawSections = splitIntoSections(text, ebookTitle)
    console.log(`  → ${rawSections.length} sections detected`)

    if (isDry) {
      rawSections.forEach((s, i) => {
        const lessons = chunkToLessons(s.content)
        console.log(`    Section ${i+1}: "${s.title}" → ${lessons.length} lessons (${lessons.map(l=>l.length).join(', ')} chars)`)
      })
      processed++
      continue
    }

    // Upsert course into courses table (if it doesn't exist, create it)
    let course = courseBySlug.get(courseSlug)
    if (!course) {
      // Try to match by similar title in courses_cache
      const { data: cached } = await supabase
        .from('courses_cache')
        .select('slug, title, image_url, category')
        .ilike('title', `%${ebookTitle.slice(0, 20)}%`)
        .limit(1)
        .maybeSingle()

      const { data: inserted } = await supabase
        .from('courses')
        .insert({
          slug:          courseSlug,
          title:         ebookTitle,
          excerpt:       `Master ${ebookTitle}. A comprehensive guide with actionable strategies.`,
          category:      cached?.category ?? 'business',
          thumbnail_url: cached?.image_url ?? null,
          is_published:  true,
        })
        .select('id, slug, title')
        .single()

      if (!inserted) {
        console.log(`  ✗ Failed to insert course`)
        skipped++
        continue
      }
      course = inserted
      courseBySlug.set(courseSlug, course)
      console.log(`  ✓ Created course: ${courseSlug}`)
    } else {
      console.log(`  ✓ Using existing course: ${courseSlug}`)
    }

    // Delete existing sections for this course (fresh re-seed)
    await supabase.from('course_sections').delete().eq('course_id', course.id)

    // Insert sections + lessons
    let totalLessons = 0
    for (let si = 0; si < rawSections.length; si++) {
      const sec     = rawSections[si]
      const lessons = chunkToLessons(sec.content)

      const { data: sectionRow } = await supabase
        .from('course_sections')
        .insert({ course_id: course.id, title: sec.title, sort_order: si })
        .select('id')
        .single()

      if (!sectionRow) { console.log(`  ✗ Failed to insert section ${si+1}`); continue }

      const lessonRows = lessons.map((content, li) => ({
        section_id:  sectionRow.id,
        course_id:   course.id,
        title:       `${sec.title} — Part ${li + 1}`,
        content,
        sort_order:  li,
        is_preview:  li === 0 && si === 0,  // first lesson is free preview
        lesson_type: 'lesson',
        duration_min: Math.round(content.length / 1000),
      }))

      await supabase.from('lessons').insert(lessonRows)
      totalLessons += lessonRows.length
    }

    console.log(`  ✓ ${rawSections.length} sections, ${totalLessons} lessons inserted`)
    processed++
  }

  console.log(`\n✅ Done. Processed: ${processed} | Skipped: ${skipped}`)
}

main().catch(err => { console.error(err); process.exit(1) })
