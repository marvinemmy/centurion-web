import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createServiceClient } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { generateTicketResponse } from '@/lib/anthropic'

const schema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.string().min(4).max(200),
  category: z.enum(['course_access', 'billing', 'refund', 'technical', 'partnership', 'other']),
  message: z.string().min(10).max(4000),
})

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const data = schema.parse(body)

    const supabase = await createServiceClient()
    const authClient = await createClient()
    const { data: { user } } = await authClient.auth.getUser()

    // Determine priority
    let priority = 'normal'
    if (data.category === 'billing' || data.category === 'refund') priority = 'high'
    if (data.category === 'technical') priority = 'normal'

    // Create ticket
    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .insert({
        user_id: user?.id || null,
        name: data.name,
        email: data.email,
        subject: data.subject,
        category: data.category,
        priority,
        status: 'open',
      })
      .select()
      .single()

    if (ticketError || !ticket) {
      console.error('Ticket insert error:', ticketError)
      return NextResponse.json({ error: 'Failed to create ticket' }, { status: 500 })
    }

    // Store user message
    await supabase.from('ticket_messages').insert({
      ticket_id: ticket.id,
      sender_type: 'user',
      sender_name: data.name,
      content: data.message,
    })

    // Generate AI response asynchronously (don't await to keep response fast)
    generateTicketResponse(data.subject, data.category, data.message).then(async aiReply => {
      await supabase.from('ticket_messages').insert({
        ticket_id: ticket.id,
        sender_type: 'ai',
        sender_name: 'Marcus AI',
        content: aiReply,
      })
      // Update ticket status to in_progress after AI responds
      await supabase.from('tickets')
        .update({ status: 'in_progress', updated_at: new Date().toISOString() })
        .eq('id', ticket.id)
    })

    return NextResponse.json({ success: true, ticketId: ticket.id })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message ?? 'Validation error' }, { status: 400 })
    }
    console.error('Ticket API error:', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
