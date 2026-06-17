import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

const SYSTEM = `You are MARCUS, the AI assistant for the Marcus Vance app.
You help members with: course navigation, the P2P contribution network, podcast discovery, business questions, marketing, funnels, and productivity.
Be concise and actionable — 2-4 sentences max unless detail is explicitly needed.
Respond in the user's language (detect from their message).
Use tools only when the user asks for real-time info (web search, weather, time).
Never fabricate course titles or data — stick to general guidance if you don't have specifics.`

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'web_search',
    description: 'Search the web for current information.',
    input_schema: {
      type: 'object',
      properties: { query: { type: 'string' } },
      required: ['query'],
    },
  },
  {
    name: 'get_weather',
    description: 'Get current weather for a city.',
    input_schema: {
      type: 'object',
      properties: { city: { type: 'string' } },
      required: ['city'],
    },
  },
  {
    name: 'get_time',
    description: 'Get current date and time.',
    input_schema: { type: 'object', properties: {}, required: [] },
  },
]

async function runWebSearch(query: string): Promise<string> {
  try {
    const res = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_redirect=1&no_html=1`
    )
    const data = await res.json()
    const text = data.AbstractText as string | undefined
    if (text) return text
    const related = (data.RelatedTopics as Array<{ Text?: string }> | undefined)
      ?.slice(0, 2).map(t => t.Text).filter(Boolean).join(' | ')
    return related || `No results found for "${query}".`
  } catch {
    return `Search unavailable for "${query}".`
  }
}

async function runWeather(city: string): Promise<string> {
  try {
    const geo = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    )
    const geoData = await geo.json()
    const loc = geoData.results?.[0]
    if (!loc) return `City not found: ${city}`

    const wx = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}` +
      `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m`
    )
    const wxData = await wx.json()
    const c = wxData.current
    const WMO: Record<number, string> = {
      0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Foggy', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
      71: 'Snow', 80: 'Showers', 95: 'Thunderstorm',
    }
    return `${loc.name}: ${c.temperature_2m}°C (feels ${c.apparent_temperature}°C), ${WMO[c.weather_code] ?? 'Unknown'}. Wind: ${c.wind_speed_10m} km/h.`
  } catch {
    return `Weather unavailable for ${city}.`
  }
}

async function executeTool(name: string, input: Record<string, unknown>): Promise<string> {
  switch (name) {
    case 'web_search': return runWebSearch(input.query as string)
    case 'get_weather': return runWeather(input.city as string)
    case 'get_time':   return new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })
    default:           return `Unknown tool: ${name}`
  }
}

export async function POST(req: NextRequest) {
  try {
    const { message, history } = (await req.json()) as {
      message: string
      history?: Array<{ role: 'user' | 'assistant'; content: string }>
    }

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message required' }, { status: 400 })
    }
    if (message.length > 2000) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 })
    }

    // Auth obligatoire — endpoint payant (tokens Claude)
    const authHeader = req.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }
    const token = authHeader.slice(7)
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )
    const { data: { user } } = await supabase.auth.getUser(token)
    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 })
    }

    // Build message history for Claude
    const claudeMessages: Anthropic.MessageParam[] = [
      ...(history ?? []).slice(-8).map(m => ({
        role: m.role,
        content: [{ type: 'text' as const, text: m.content }],
      })),
      { role: 'user', content: [{ type: 'text', text: message.trim() }] },
    ]

    // Tool-use loop (max 5 turns)
    for (let i = 0; i < 5; i++) {
      const response = await anthropic.messages.create({
        model:      'claude-haiku-4-5-20251001',
        max_tokens: 512,
        system:     SYSTEM,
        tools:      TOOLS,
        messages:   claudeMessages,
      })

      if (response.stop_reason === 'tool_use') {
        const toolResults: Anthropic.ToolResultBlockParam[] = []
        for (const block of response.content) {
          if (block.type !== 'tool_use') continue
          const result = await executeTool(block.name, block.input as Record<string, unknown>)
          toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: result })
        }
        claudeMessages.push({ role: 'assistant', content: response.content })
        claudeMessages.push({ role: 'user', content: toolResults })
        continue
      }

      const text = response.content.find(b => b.type === 'text')
      const reply = text?.type === 'text' ? text.text : 'Je suis temporairement indisponible.'
      return NextResponse.json({ reply })
    }

    return NextResponse.json({ reply: 'Réponse indisponible.' })
  } catch (err) {
    console.error('[Marcus Chat]', err)
    return NextResponse.json(
      { error: 'Service temporarily unavailable.' },
      { status: 503 }
    )
  }
}
