import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@/lib/supabase/server'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

// ── Rate limiting ──────────────────────────────────────────────────────────────

interface RateLimitEntry { count: number; reset: number }
const rateLimitMap   = new Map<string, RateLimitEntry>()
const TOKEN_BUDGET_MAP = new Map<string, number>()

// Auto-cleanup: evict stale entries every 5 minutes
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitMap) {
    if (now > entry.reset) rateLimitMap.delete(key)
  }
}, 5 * 60_000)

function getRateLimitKey(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

/** Returns true if the request is allowed, false if rate-limited. */
function checkRateLimit(key: string): boolean {
  const now   = Date.now()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.reset) {
    rateLimitMap.set(key, { count: 1, reset: now + 60_000 })
    return true
  }
  if (entry.count >= 20) return false
  entry.count++
  return true
}

const TOKEN_BUDGET_PER_SESSION = 50_000

/** Accumulates token usage; returns true when budget is exceeded. */
function addTokensAndCheckBudget(key: string, tokens: number): boolean {
  const current = TOKEN_BUDGET_MAP.get(key) ?? 0
  const total   = current + tokens
  TOKEN_BUDGET_MAP.set(key, total)
  return total > TOKEN_BUDGET_PER_SESSION
}

const BASE_SYSTEM = `You are MARCUS, the AI assistant for Marcus Vance — a premium online education platform (marcusvance.com).
You are efficient, direct, and professional. No fluff.

CAPABILITIES:
- Course recommendations, business & marketing strategy, productivity
- Web research, weather, current date & time
- Code writing, explaining, reviewing, optimizing (any language)
- Complete project/app generation (multi-file scaffold)
- YouTube video search
- Flight search (Google Flights)
- Text translation (any language)
- Math calculations & unit conversions
- Persistent memory (name, preferences, projects, goals — remembered across sessions)
- Image & file analysis (describe, OCR, code review)

PROTOCOL:
- 1–3 sentences for standard replies; full code when generating code (use markdown triple-backtick blocks with language tag)
- Always respond in the user's detected language
- Call each tool exactly once — never retry
- When code_helper or generate_project tools return code, include the complete code in your response
- Proactively save key user context with save_memory (name, city, job, current projects, preferences)
- Never fabricate course titles — use recommend_course tool
- For images/files: describe what you observe precisely`

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'web_search',
    description: 'Search the web for current information, news, prices, or any topic.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Search query' } },
      required: ['query'],
    },
  },
  {
    name: 'get_weather',
    description: 'Get current weather conditions for any city.',
    input_schema: {
      type: 'object',
      properties: { city: { type: 'string', description: 'City name' } },
      required: ['city'],
    },
  },
  {
    name: 'get_time',
    description: 'Get the current date and time.',
    input_schema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'recommend_course',
    description: 'Recommend Marcus Vance courses matching a user learning goal.',
    input_schema: {
      type: 'object',
      properties: { goal: { type: 'string', description: 'What the user wants to learn' } },
      required: ['goal'],
    },
  },
  {
    name: 'open_link',
    description: 'Open a specific URL in the user\'s browser.',
    input_schema: {
      type: 'object',
      properties: {
        url:   { type: 'string', description: 'Full URL' },
        label: { type: 'string', description: 'Short description of the link' },
      },
      required: ['url', 'label'],
    },
  },
  {
    name: 'code_helper',
    description: 'Write new code, or explain/review/optimize existing code in any language.',
    input_schema: {
      type: 'object',
      properties: {
        action:      { type: 'string', enum: ['write', 'explain', 'review', 'optimize'], description: 'What to do with the code' },
        language:    { type: 'string', description: 'Programming language (e.g. Python, TypeScript, SQL)' },
        description: { type: 'string', description: 'What to build, or description of the existing code' },
        code:        { type: 'string', description: 'Existing code to explain/review/optimize (leave empty for write)' },
      },
      required: ['action', 'language', 'description'],
    },
  },
  {
    name: 'generate_project',
    description: 'Generate a complete multi-file project scaffold. Use when the user asks to build an app, create a project, or generate a template.',
    input_schema: {
      type: 'object',
      properties: {
        description:  { type: 'string', description: 'What the project does and its requirements' },
        language:     { type: 'string', description: 'Primary language or framework (e.g. Next.js, Python Flask, React)' },
        project_name: { type: 'string', description: 'Project name' },
      },
      required: ['description', 'language', 'project_name'],
    },
  },
  {
    name: 'youtube_search',
    description: 'Search YouTube for videos, or get trending content.',
    input_schema: {
      type: 'object',
      properties: {
        query:  { type: 'string', description: 'Search query (required for search action)' },
        action: { type: 'string', enum: ['search', 'trending'], description: 'search: find videos by query; trending: open trending page' },
      },
      required: ['action'],
    },
  },
  {
    name: 'flight_finder',
    description: 'Find flights between two cities. Returns a Google Flights search link.',
    input_schema: {
      type: 'object',
      properties: {
        origin:      { type: 'string', description: 'Departure city or IATA code' },
        destination: { type: 'string', description: 'Destination city or IATA code' },
        date:        { type: 'string', description: 'Departure date in YYYY-MM-DD format' },
        return_date: { type: 'string', description: 'Return date for round trip (YYYY-MM-DD, optional)' },
        passengers:  { type: 'number', description: 'Number of passengers (default 1)' },
        cabin:       { type: 'string', enum: ['economy', 'business', 'first'], description: 'Cabin class' },
      },
      required: ['origin', 'destination', 'date'],
    },
  },
  {
    name: 'save_memory',
    description: 'Persist important user information for future sessions. Use proactively when learning user name, city, job, language, goals, projects, or preferences.',
    input_schema: {
      type: 'object',
      properties: {
        category: { type: 'string', enum: ['identity', 'preferences', 'projects', 'relationships', 'notes'], description: 'Memory category' },
        key:      { type: 'string', description: 'Key (e.g. "name", "city", "current_project", "favorite_language")' },
        value:    { type: 'string', description: 'Value to remember' },
      },
      required: ['category', 'key', 'value'],
    },
  },
  {
    name: 'get_memory',
    description: 'Retrieve all saved memories about the user.',
    input_schema: { type: 'object', properties: {}, required: [] },
  },
  {
    name: 'translate_text',
    description: 'Translate any text to another language.',
    input_schema: {
      type: 'object',
      properties: {
        text:            { type: 'string', description: 'Text to translate' },
        target_language: { type: 'string', description: 'Target language name (e.g. French, Spanish, Arabic, Japanese)' },
      },
      required: ['text', 'target_language'],
    },
  },
  {
    name: 'calculate',
    description: 'Evaluate a mathematical expression or percentage. E.g. "15% of 280", "sqrt(144)", "(450 * 1.2) / 3".',
    input_schema: {
      type: 'object',
      properties: { expression: { type: 'string', description: 'Math expression to evaluate' } },
      required: ['expression'],
    },
  },
]

// ── Tool executors ─────────────────────────────────────────────────────────────

async function runWebSearch(query: string): Promise<string> {
  try {
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_redirect=1&no_html=1`,
      { next: { revalidate: 0 } }
    )
    const data = await res.json()
    const abstract = data.AbstractText as string | undefined
    const related  = (data.RelatedTopics as Array<{ Text?: string }> | undefined)
      ?.slice(0, 3).map(t => t.Text).filter(Boolean).join(' | ')
    if (abstract) return abstract + (related ? `\n\nRelated: ${related}` : '')
    if (related)  return related
    return `No direct results for "${query}".`
  } catch {
    return `Search temporarily unavailable.`
  }
}

async function runWeather(city: string): Promise<string> {
  try {
    const geoRes  = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    )
    const geoData = await geoRes.json()
    const loc = geoData.results?.[0]
    if (!loc) return `City not found: ${city}`

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}` +
      `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m`
    )
    const wx = await wxRes.json()
    const c  = wx.current
    const WMO: Record<number, string> = {
      0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Icy fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
      61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
      71: 'Slight snow', 73: 'Snow', 75: 'Heavy snow',
      80: 'Rain showers', 81: 'Showers', 82: 'Violent showers',
      95: 'Thunderstorm', 99: 'Hail storm',
    }
    return `${loc.name}, ${(loc.country_code as string).toUpperCase()}: ${c.temperature_2m}°C (feels ${c.apparent_temperature}°C), ${WMO[c.weather_code] ?? 'Unknown'}. Wind: ${c.wind_speed_10m} km/h. Humidity: ${c.relative_humidity_2m}%.`
  } catch {
    return `Weather data unavailable for ${city}.`
  }
}

async function runRecommendCourse(goal: string, origin: string): Promise<string> {
  try {
    const res = await fetch(`${origin}/api/ai/recommend`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ query: goal }),
    })
    if (!res.ok) return `Course recommendation service unavailable.`
    const data = await res.json()
    const recs = data.recommendations as Array<{ title: string; slug: string; reason: string }>
    if (!recs?.length) return `No courses found for "${goal}".`
    return recs.map(r => `• ${r.title} — ${r.reason} → /courses/${r.slug}`).join('\n')
  } catch {
    return `Could not fetch course recommendations.`
  }
}

async function runCodeHelper(
  action: string,
  language: string,
  description: string,
  code?: string
): Promise<string> {
  const prompts: Record<string, string> = {
    write:    `Write ${language} code for: ${description}\n\nReturn ONLY the code in a markdown code block with language tag. No prose.`,
    explain:  `Explain this ${language} code clearly and concisely:\n\`\`\`${language}\n${code}\n\`\`\``,
    review:   `Review this ${language} code. Report: 1) bugs, 2) improvements, 3) security issues:\n\`\`\`${language}\n${code}\n\`\`\``,
    optimize: `Optimize this ${language} code for performance and readability:\n\`\`\`${language}\n${code}\n\`\`\`\n\nReturn the optimized version + brief changelog.`,
  }
  try {
    const msg = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 2048,
      messages:   [{ role: 'user', content: prompts[action] ?? description }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text : 'Code generation failed.'
  } catch {
    return 'Code helper temporarily unavailable.'
  }
}

async function runGenerateProject(
  description: string,
  language: string,
  projectName: string
): Promise<string> {
  try {
    const msg = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{
        role:    'user',
        content: `Generate a complete, production-ready ${language} project called "${projectName}" that: ${description}.

Format each file exactly as:
=== filename.ext ===
[file content]

Include: main entry point, key modules, config files, and a README.md. Keep files concise but fully functional.`,
      }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text : 'Project generation failed.'
  } catch {
    return 'Project generator temporarily unavailable.'
  }
}

function runYouTubeSearch(query: string, action: string): string {
  if (action === 'trending') {
    return `OPEN_LINK:https://www.youtube.com/feed/trending:YouTube Trending`
  }
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query ?? '')}`
  return `OPEN_LINK:${url}:Search "${query}" on YouTube`
}

function runFlightFinder(
  origin: string,
  destination: string,
  date: string,
  returnDate?: string,
  passengers: number = 1,
  cabin: string = 'economy'
): string {
  const q    = `Flights from ${origin} to ${destination} on ${date}${returnDate ? ` return ${returnDate}` : ''}`
  const url  = `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}`
  const info = returnDate
    ? `Round trip: ${origin} → ${destination}, depart ${date}, return ${returnDate}. ${Math.max(1, passengers)} pax, ${cabin}.`
    : `One way: ${origin} → ${destination} on ${date}. ${Math.max(1, passengers)} pax, ${cabin}.`
  return `OPEN_LINK:${url}:Flights ${origin} → ${destination}\n\n${info}`
}

async function runTranslate(text: string, targetLanguage: string): Promise<string> {
  try {
    const msg = await anthropic.messages.create({
      model:      'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{
        role:    'user',
        content: `Translate the following text to ${targetLanguage}. Return ONLY the translation:\n\n${text}`,
      }],
    })
    return msg.content[0].type === 'text' ? msg.content[0].text : 'Translation failed.'
  } catch {
    return 'Translation service temporarily unavailable.'
  }
}

function runCalculate(expression: string): string {
  try {
    // Pre-process "X% of Y" before stripping letters
    const withPct = expression.replace(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/gi, '($1/100)*$2')
    // Strip all non-math characters, collapse whitespace
    const safe = withPct.replace(/[^0-9+\-*/.()]/g, '').trim()
    if (!safe || safe.length > 200) return `Cannot evaluate: ${expression}`

    // Recursive descent parser — no eval, no Function()
    let i = 0
    const ch = () => safe[i] ?? ''
    function num(): number {
      let s = ''
      if (ch() === '-') { s = '-'; i++ }
      while (/[\d.]/.test(ch())) s += safe[i++]
      if (!s || s === '-') throw new Error('bad token')
      return parseFloat(s)
    }
    function factor(): number {
      if (ch() === '(') { i++; const v = expr(); if (ch() === ')') i++; return v }
      return num()
    }
    function term(): number {
      let v = factor()
      while (ch() === '*' || ch() === '/') { const op = safe[i++]; v = op === '*' ? v * factor() : v / factor() }
      return v
    }
    function expr(): number {
      let v = term()
      while (ch() === '+' || ch() === '-') { const op = safe[i++]; v = op === '+' ? v + term() : v - term() }
      return v
    }

    const result = expr()
    if (!isFinite(result)) return `Invalid: ${expression}`
    const formatted = Number.isInteger(result) ? result : parseFloat(result.toFixed(8))
    return `${expression} = ${formatted}`
  } catch {
    return `Could not calculate: ${expression}`
  }
}

// ── Memory helpers ─────────────────────────────────────────────────────────────

type SupaClient = Awaited<ReturnType<typeof createClient>>

async function dbSaveMemory(
  supabase: SupaClient,
  userId: string,
  category: string,
  key: string,
  value: string
): Promise<string> {
  try {
    const { error } = await supabase.from('marcus_memory').upsert(
      {
        user_id:    userId,
        category,
        key:        String(key).toLowerCase().trim().slice(0, 100),
        value:      String(value).slice(0, 500),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,key' }
    )
    if (error) throw error
    return `Memory saved: [${category}] ${key} = ${value}`
  } catch {
    return 'Memory save failed.'
  }
}

async function dbGetMemory(supabase: SupaClient, userId: string): Promise<string> {
  try {
    const { data } = await supabase
      .from('marcus_memory')
      .select('category, key, value')
      .eq('user_id', userId)
    if (!data?.length) return 'No memories saved yet.'
    return data.map(m => `[${m.category}] ${m.key}: ${m.value}`).join('\n')
  } catch {
    return 'Memory retrieval failed.'
  }
}

// ── Master executor ────────────────────────────────────────────────────────────

async function executeTool(
  name: string,
  input: Record<string, unknown>,
  origin: string,
  supabase: SupaClient,
  userId: string | null
): Promise<string> {
  switch (name) {
    case 'web_search':
      return runWebSearch(input.query as string)
    case 'get_weather':
      return runWeather(input.city as string)
    case 'get_time':
      return new Date().toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC'
    case 'recommend_course':
      return runRecommendCourse(input.goal as string, origin)
    case 'open_link':
      return `OPEN_LINK:${input.url}:${input.label}`
    case 'code_helper':
      return runCodeHelper(
        input.action as string,
        input.language as string,
        input.description as string,
        input.code as string | undefined
      )
    case 'generate_project':
      return runGenerateProject(
        input.description as string,
        input.language as string,
        input.project_name as string
      )
    case 'youtube_search':
      return runYouTubeSearch((input.query as string) ?? '', input.action as string)
    case 'flight_finder':
      return runFlightFinder(
        input.origin as string,
        input.destination as string,
        input.date as string,
        input.return_date as string | undefined,
        input.passengers as number | undefined,
        input.cabin as string | undefined
      )
    case 'save_memory':
      if (!userId) return 'Sign in to enable persistent memory.'
      return dbSaveMemory(supabase, userId, input.category as string, input.key as string, input.value as string)
    case 'get_memory':
      if (!userId) return 'Sign in to access saved memories.'
      return dbGetMemory(supabase, userId)
    case 'translate_text':
      return runTranslate(input.text as string, input.target_language as string)
    case 'calculate':
      return runCalculate(input.expression as string)
    default:
      return `Unknown tool: ${name}`
  }
}

// ── SSE stream handler ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // ── Rate limit check ─────────────────────────────────────────────────────────
  const rlKey = getRateLimitKey(req)
  if (!checkRateLimit(rlKey)) {
    return new Response(
      JSON.stringify({ error: 'Trop de requêtes. Attendez 1 minute.' }),
      { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': '60' } }
    )
  }
  if ((TOKEN_BUDGET_MAP.get(rlKey) ?? 0) >= TOKEN_BUDGET_PER_SESSION) {
    return new Response(
      JSON.stringify({ error: 'Quota journalier atteint. Revenez demain.' }),
      { status: 429, headers: { 'Content-Type': 'application/json' } }
    )
  }

  const body = (await req.json()) as {
    messages: Anthropic.MessageParam[]
    attachment?: { type: 'image'; data: string; mediaType: string }
  }

  const origin  = req.nextUrl.origin
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    async start(ctrl) {
      const send = (obj: object) =>
        ctrl.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`))

      try {
        // Auth obligatoire — endpoint payant (tokens Claude)
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          send({ error: 'Authentication required', done: true })
          ctrl.close()
          return
        }

        let memoryContext = ''
        if (user) {
          const { data: mems } = await supabase
            .from('marcus_memory')
            .select('category, key, value')
            .eq('user_id', user.id)
          if (mems?.length) {
            memoryContext = '\n\n[KNOWN USER CONTEXT]\n' +
              mems.map(m => `${m.key}: ${m.value}`).join('\n')
          }
        }

        const system = BASE_SYSTEM + memoryContext

        // Build message history; attach image to last user message if present
        let history: Anthropic.MessageParam[] = [...body.messages]

        if (body.attachment && history.length > 0) {
          const last = history[history.length - 1]
          if (last.role === 'user') {
            const existingText = Array.isArray(last.content)
              ? (last.content.find(b => (b as Anthropic.TextBlockParam).type === 'text') as Anthropic.TextBlockParam | undefined)?.text ?? ''
              : typeof last.content === 'string' ? last.content : ''

            history = [
              ...history.slice(0, -1),
              {
                role: 'user',
                content: [
                  {
                    type: 'image',
                    source: {
                      type:       'base64',
                      media_type: body.attachment.mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
                      data:       body.attachment.data,
                    },
                  },
                  { type: 'text', text: existingText || 'Analyze this image.' },
                ],
              },
            ]
          }
        }

        // Tool-use loop (max 8 iterations)
        let pendingLink: { url: string; label: string } | null = null

        for (let i = 0; i < 8; i++) {
          const response = await anthropic.messages.create({
            model:      'claude-haiku-4-5-20251001',
            max_tokens: 4096,
            system,
            tools:      TOOLS,
            messages:   history,
          })

          // Accumulate token usage toward budget
          if (response.usage) {
            const tokensUsed = (response.usage.input_tokens ?? 0) + (response.usage.output_tokens ?? 0)
            if (addTokensAndCheckBudget(rlKey, tokensUsed)) {
              send({ type: 'error', message: 'Quota journalier atteint. Revenez demain.' })
              send({ type: 'done' })
              break
            }
          }

          if (response.stop_reason === 'tool_use') {
            const toolResults: Anthropic.ToolResultBlockParam[] = []

            for (const block of response.content) {
              if (block.type !== 'tool_use') continue
              send({ type: 'tool_start', name: block.name })

              const rawResult = await executeTool(
                block.name,
                block.input as Record<string, unknown>,
                origin,
                supabase,
                user?.id ?? null
              )

              // Extract OPEN_LINK from tool result
              const linkMatch = rawResult.match(/OPEN_LINK:([^\s]+):([^\n]+)/)
              let   cleanResult = rawResult
              if (linkMatch) {
                if (!pendingLink) pendingLink = { url: linkMatch[1], label: linkMatch[2].trim() }
                cleanResult = rawResult
                  .replace(`OPEN_LINK:${linkMatch[1]}:${linkMatch[2]}`, '')
                  .trim()
              }

              send({ type: 'tool_end', name: block.name })
              toolResults.push({
                type:        'tool_result',
                tool_use_id: block.id,
                content:     cleanResult || 'Done.',
              })
            }

            history = [
              ...history,
              { role: 'assistant', content: response.content },
              { role: 'user',      content: toolResults },
            ]
            continue
          }

          // Final response
          const textBlock = response.content.find(b => b.type === 'text')
          const full      = textBlock?.type === 'text' ? textBlock.text : ''

          if (pendingLink) send({ type: 'link', url: pendingLink.url, label: pendingLink.label })
          send({ type: 'text', content: full })
          send({ type: 'done' })
          break
        }
      } catch (err) {
        console.error('[Marcus API]', err)
        send({ type: 'error', message: 'MARCUS is temporarily unavailable.' })
      } finally {
        ctrl.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type':  'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection:      'keep-alive',
    },
  })
}
