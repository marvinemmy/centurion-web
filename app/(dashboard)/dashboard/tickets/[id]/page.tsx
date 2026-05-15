import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Ticket — Marcus Vance' }

export default async function TicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: ticket } = await supabase
    .from('tickets')
    .select('*')
    .eq('id', id)
    .eq('user_id', user!.id)
    .single()

  if (!ticket) notFound()

  const { data: messages } = await supabase
    .from('ticket_messages')
    .select('*')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  return (
    <>
      <div className="db-page-head">
        <div>
          <Link href="/dashboard/tickets" className="back-link" style={{ marginBottom: 12 }}>← Back to tickets</Link>
          <h1 className="db-page-title" style={{ fontSize: 'clamp(20px,3vw,32px)' }}>{ticket.subject}</h1>
          <p className="db-page-sub">{ticket.category.replace('_', ' ')} · Opened {new Date(ticket.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        <span className="tkt-status-badge">{ticket.status.replace('_', ' ')}</span>
      </div>

      <div className="tkt-thread">
        {messages?.map((msg: { id: string; sender_type: string; sender_name: string; content: string; created_at: string }) => (
          <div key={msg.id} className={`tkt-msg ${msg.sender_type}`}>
            <div className="tkt-msg-head">
              <span className="tkt-msg-author">{msg.sender_type === 'user' ? 'You' : msg.sender_name || 'Marcus AI'}</span>
              <span className="tkt-msg-time cat-num">{new Date(msg.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="tkt-msg-body">{msg.content}</div>
          </div>
        ))}
        {!messages?.length && (
          <p style={{ color: 'var(--muted)', fontSize: 14 }}>No messages yet.</p>
        )}
      </div>

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 13px; color: var(--muted); margin: 0; text-transform: capitalize; }
        .back-link { display: inline-block; font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-decoration: none; transition: color .2s; }
        .back-link:hover { color: var(--gold2); }
        .tkt-status-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; padding: 6px 14px; border-radius: 100px; background: rgba(196,150,58,.08); border: 1px solid rgba(196,150,58,.2); color: var(--gold2); flex-shrink: 0; }
        .tkt-thread { display: flex; flex-direction: column; gap: 16px; max-width: 720px; }
        .tkt-msg { padding: 20px 24px; border-radius: 12px; border: 1px solid var(--border); }
        .tkt-msg.ai { background: rgba(196,150,58,.03); border-color: rgba(196,150,58,.12); }
        .tkt-msg.user { background: var(--glass); }
        .tkt-msg-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .tkt-msg-author { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); }
        .tkt-msg.ai .tkt-msg-author { color: var(--gold2); }
        .tkt-msg-time { font-size: 10px; color: var(--dim); }
        .tkt-msg-body { font-size: 14px; color: var(--muted); line-height: 1.75; white-space: pre-wrap; }
      `}</style>
    </>
  )
}
