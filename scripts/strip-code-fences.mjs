#!/usr/bin/env node
/**
 * strip-code-fences.mjs
 * Removes ```html ... ``` markdown fences from all lesson content in Supabase.
 * Safe to run multiple times (idempotent).
 */
import https from 'https'

const SUPABASE_URL = 'https://vymqilweddwdsqqoyqaq.supabase.co'
const SERVICE_KEY  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ5bXFpbHdlZGR3ZHNxcW95cWFxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODA4ODQ5MCwiZXhwIjoyMDkzNjY0NDkwfQ.98lOK0w29LT2F8gHVBpSHFawizePF-K-Dc7PudjGH0o'

function sbFetch(urlPath, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(SUPABASE_URL + '/rest/v1' + urlPath)
    const opts = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': method === 'POST' ? 'return=representation' : 'return=minimal',
      }
    }
    const req = https.request(opts, res => {
      let data = ''
      res.on('data', d => data += d)
      res.on('end', () => {
        const status = res.statusCode
        try { resolve({ status, body: data ? JSON.parse(data) : null }) }
        catch { resolve({ status, body: data }) }
      })
    })
    req.on('error', reject)
    if (body) req.write(JSON.stringify(body))
    req.end()
  })
}

function stripFences(content) {
  if (!content) return content
  let s = content.trim()
  // Remove opening ```html or ``` (with optional language tag)
  s = s.replace(/^```[a-zA-Z]*\r?\n?/, '')
  // Remove trailing ```
  s = s.replace(/\n?```\s*$/, '')
  return s.trim()
}

async function fetchPage(offset, limit = 1000) {
  const { body, status } = await sbFetch(
    `/lessons?select=id,content,lesson_type&limit=${limit}&offset=${offset}&order=id.asc`
  )
  if (!Array.isArray(body)) {
    console.error(`Error fetching offset ${offset}:`, status, body)
    return []
  }
  return body
}

async function main() {
  console.log('🔍 Fetching all lessons from Supabase...')
  const all = []
  let offset = 0
  while (true) {
    const page = await fetchPage(offset)
    if (page.length === 0) break
    all.push(...page)
    if (page.length < 1000) break
    offset += 1000
  }
  console.log(`📊 Total lessons fetched: ${all.length}`)

  // Filter lessons that start with code fences
  const toFix = all.filter(l => {
    if (!l.content) return false
    const trimmed = l.content.trim()
    // Only fix non-quiz lessons (quiz content is JSON)
    if (l.lesson_type === 'quiz') return false
    return trimmed.startsWith('```')
  })

  console.log(`🔧 Lessons needing fence strip: ${toFix.length}`)
  if (toFix.length === 0) {
    console.log('✅ Nothing to fix!')
    return
  }

  let fixed = 0
  let errors = 0
  const BATCH = 10

  for (let i = 0; i < toFix.length; i += BATCH) {
    const batch = toFix.slice(i, i + BATCH)
    await Promise.all(batch.map(async (lesson) => {
      const cleaned = stripFences(lesson.content)
      const { status } = await sbFetch(`/lessons?id=eq.${lesson.id}`, 'PATCH', { content: cleaned })
      if (status >= 400) {
        errors++
        console.error(`❌ Failed to patch lesson ${lesson.id}: status ${status}`)
      } else {
        fixed++
      }
    }))

    const pct = Math.round(((i + batch.length) / toFix.length) * 100)
    process.stdout.write(`\r   Progress: ${i + batch.length}/${toFix.length} (${pct}%)  `)
  }

  console.log(`\n\n✅ Done! Fixed: ${fixed} | Errors: ${errors}`)
}

main().catch(err => {
  console.error('\n💥 Fatal error:', err)
  process.exit(1)
})
