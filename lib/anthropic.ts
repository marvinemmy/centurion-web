import Anthropic from '@anthropic-ai/sdk'
import { getSiteStats } from './site-stats'

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })

export async function generateTicketResponse(
  subject: string,
  category: string,
  message: string
): Promise<string> {
  try {
    // getSiteStats() is ISR-cached (1h TTL) — this call is essentially free.
    // The prompt text is stable within each cache epoch, so Anthropic's 5-min
    // prompt cache still hits frequently despite being built dynamically.
    const stats = await getSiteStats()

    const system: Anthropic.TextBlockParam[] = [
      {
        type: 'text',
        text: `You are Marcus, AI support for marcusvance.com — a premium online education platform.

Platform: ${stats.courseCount}+ courses (marketing, funnels, business, content, mindset). Plans: Monthly $${stats.monthlyPrice}/mo | Lifetime $${stats.lifetimePrice}, both grant full library access. 30-day money-back guarantee. ${stats.studentCount.toLocaleString('en-US')}+ students.

Rules: Reply in 3–5 sentences. Help with course access, billing, and refunds (direct to /dashboard/settings → Billing). If unresolvable: "I've flagged this — a human agent will follow up within 24h." No unkeepable promises. End every reply with one actionable next step.`,
        cache_control: { type: 'ephemeral' },
      },
    ]

    const res = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 350,
      system,
      messages: [{ role: 'user', content: `[${category}] ${subject}\n${message}` }],
    })
    const block = res.content[0]
    return block.type === 'text' ? block.text : 'Thank you for reaching out. Our team will respond within 24h.'
  } catch {
    return 'Thank you for your message. Our support team will respond within 24 business hours.'
  }
}
