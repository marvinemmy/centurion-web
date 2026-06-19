/**
 * generate-funnel-images.mjs
 *
 * Génère 5 visuels pour le funnel de conversion avec gpt-image-1 (OpenAI).
 * Sauvegarde dans public/images/funnel/
 *
 * Usage:
 *   node scripts/generate-funnel-images.mjs
 *
 * Prérequis:
 *   OPENAI_API_KEY dans .env.local ou en variable d'environnement
 */

import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT_DIR = join(ROOT, 'public', 'images', 'funnel')

// Load .env.local if no OPENAI_API_KEY in process.env
let OPENAI_KEY = process.env.OPENAI_API_KEY
if (!OPENAI_KEY) {
  try {
    const envContent = readFileSync(join(ROOT, '.env.local'), 'utf-8')
    const match = envContent.match(/OPENAI_API_KEY=([^\r\n]+)/)
    if (match) OPENAI_KEY = match[1].trim()
  } catch {}
}

if (!OPENAI_KEY) {
  console.error('\n❌  OPENAI_API_KEY manquant.\n')
  console.error('   Vérifier .env.local ou $env:OPENAI_API_KEY\n')
  process.exit(1)
}

// Create output directory
mkdirSync(OUT_DIR, { recursive: true })

const IMAGES = [
  {
    filename: 'benefit-courses.jpg',
    prompt: `Cinematic dark editorial photograph. Ultra-premium open book or digital tablet glowing with golden light, floating pages of knowledge transforming into streams of amber gold coins and currency symbols in deep black space. Volumetric golden rays, dramatic depth of field, warm amber luminescence against obsidian black. Premium luxury editorial aesthetic. Ultra-sharp. No text, no watermarks, no people.`,
  },
  {
    filename: 'benefit-podcasts.jpg',
    prompt: `Cinematic dark studio editorial photograph. Professional studio-quality microphone on carbon fiber stand, single warm amber key light sculpting dramatic shadows, golden sound wave visualizations radiating outward in concentric rings of light against pure matte black. Editorial luxury aesthetic, ultra-sharp focus, premium commercial quality. No text, no watermarks, no people.`,
  },
  {
    filename: 'benefit-ai.jpg',
    prompt: `Cinematic dark editorial photograph. Abstract artificial intelligence visualization: intricate neural network of glowing amber-gold nodes and luminous connection lines forming an intelligent network structure, particles of data flowing through golden pathways in deep black space. Dramatic directional light, ultra-fine detail, premium editorial technology aesthetic. No text, no watermarks, no people.`,
  },
  {
    filename: 'benefit-offline.jpg',
    prompt: `Cinematic dark dramatic landscape photograph. First class airplane seat by window at 35,000 feet, golden sunrise light flooding through the porthole window illuminating a dark minimal workspace, warm amber glow on carbon fiber surfaces, storm clouds below catching golden light. Premium luxury travel editorial aesthetic. Ultra-sharp lens, cinematic color grade. No text, no watermarks, no people.`,
  },
  {
    filename: 'benefit-network.jpg',
    prompt: `Cinematic dark editorial photograph. Abstract distributed network visualization from above: glowing amber-gold nodes of light connected by luminous golden threads across a dark landscape, like a constellation map of interconnected cities seen from space. Warm golden light points against deep obsidian black, premium editorial aesthetic. No text, no watermarks, no people.`,
  },
]

async function generateImage(prompt, filename) {
  const outPath = join(OUT_DIR, filename)

  if (existsSync(outPath)) {
    console.log(`  ⏭  ${filename} — déjà présent, skip.`)
    return
  }

  console.log(`  🎨  Génération de ${filename}…`)

  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      output_format: 'jpeg',
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    // gpt-image-1 might not be available on all tiers — fallback to dall-e-3
    console.warn(`  ⚠  gpt-image-1 failed (${response.status}), trying dall-e-3…`)
    return generateWithDalle3(prompt, filename)
  }

  const data = await response.json()

  // gpt-image-1 returns base64 b64_json
  if (data.data?.[0]?.b64_json) {
    const buf = Buffer.from(data.data[0].b64_json, 'base64')
    writeFileSync(outPath, buf)
    console.log(`  ✅  ${filename} sauvegardé (${(buf.length / 1024).toFixed(0)} KB)`)
    return
  }

  // url fallback
  if (data.data?.[0]?.url) {
    const imgRes = await fetch(data.data[0].url)
    const buf = Buffer.from(await imgRes.arrayBuffer())
    writeFileSync(outPath, buf)
    console.log(`  ✅  ${filename} sauvegardé via URL (${(buf.length / 1024).toFixed(0)} KB)`)
    return
  }

  throw new Error(`Réponse inattendue: ${JSON.stringify(data).slice(0, 200)}`)
}

async function generateWithDalle3(prompt, filename) {
  const outPath = join(OUT_DIR, filename)

  const response = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size: '1024x1024',
      quality: 'standard',
      response_format: 'b64_json',
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`OpenAI API error ${response.status}: ${err}`)
  }

  const data = await response.json()

  if (data.data?.[0]?.b64_json) {
    const buf = Buffer.from(data.data[0].b64_json, 'base64')
    writeFileSync(outPath, buf)
    console.log(`  ✅  ${filename} (dall-e-3) sauvegardé (${(buf.length / 1024).toFixed(0)} KB)`)
    return
  }

  throw new Error(`Réponse dall-e-3 inattendue: ${JSON.stringify(data).slice(0, 200)}`)
}

// ── Main ──────────────────────────────────────────────────────────────────────

console.log('\n🚀  Marcus Vance Funnel — Génération des visuels\n')
console.log(`📁  Dossier de sortie: ${OUT_DIR}\n`)

let generated = 0
let skipped   = 0
let failed    = 0

for (const img of IMAGES) {
  try {
    const before = existsSync(join(OUT_DIR, img.filename))
    await generateImage(img.prompt, img.filename)
    if (before) skipped++
    else generated++
  } catch (err) {
    console.error(`  ❌  Erreur pour ${img.filename}:`, err.message)
    failed++
  }

  // Rate limit — 5 req/min for DALL-E 3 tier 1
  if (IMAGES.indexOf(img) < IMAGES.length - 1) {
    process.stdout.write('  ⏳  Pause 13s (rate limit)…')
    await new Promise(r => setTimeout(r, 13000))
    process.stdout.write(' OK\n')
  }
}

console.log('\n─────────────────────────────────────────')
console.log(`  ✅  Générés  : ${generated}`)
console.log(`  ⏭  Skippés  : ${skipped}`)
console.log(`  ❌  Échoués  : ${failed}`)
console.log('\n📂  Fichiers dans public/images/funnel/:\n')

import { readdirSync, statSync } from 'fs'
try {
  const files = readdirSync(OUT_DIR)
  files.forEach(f => {
    const stat = statSync(join(OUT_DIR, f))
    console.log(`  ${f}  (${(stat.size / 1024).toFixed(0)} KB)`)
  })
} catch {}
