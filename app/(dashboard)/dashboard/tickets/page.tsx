import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Support — Marcus Vance' }

const STATUS_STYLES: Record<string, string> = {
  open: 'rgba(232,184,75,.08)|rgba(232,184,75,.2)|var(--gold2)',
  in_progress: 'rgba(196,150,58,.08)|rgba(196,150,58,.2)|var(--gold)',
  resolved: 'rgba(76,175,80,.08)|rgba(76,175,80,.2)|#4caf50',
  closed: 'var(--glass2)|var(--border)|var(--muted)',
}

export default async function TicketsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: tickets } = await supabase
    .from('tickets')
    .select('*, ticket_messages(count)')
    .eq('user_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <>
      <div className="db-page-head">
        <div>
          <h1 className="db-page-title">Support</h1>
          <p className="db-page-sub">Your tickets, answered by Marcus AI within minutes.</p>
        </div>
        <Link href="/contact" className="btn-gold" style={{ fontSize: 13, padding: '11px 24px' }}>New ticket →</Link>
      </div>

      {!tickets || tickets.length === 0 ? (
        <div className="db-empty glass-card">
          <div className="db-empty-icon">◎</div>
          <h3>No tickets yet</h3>
          <p>Submit a support request and Marcus AI will respond instantly.</p>
          <Link href="/contact" className="btn-gold" style={{ fontSize: 14, marginTop: 8 }}>Open a ticket →</Link>
        </div>
      ) : (
        <div className="tkt-list">
          {tickets.map((t: { id: string; subject: string; category: string; status: string; created_at: string }) => {
            const [bg, border, color] = (STATUS_STYLES[t.status] || STATUS_STYLES.open).split('|')
            return (
              <Link key={t.id} href={`/dashboard/tickets/${t.id}`} className="tkt-row glass-card">
                <div className="tkt-main">
                  <div className="tkt-subject">{t.subject}</div>
                  <div className="tkt-cat cat-num">{t.category.replace('_', ' ').toUpperCase()}</div>
                </div>
                <div className="tkt-meta">
                  <span className="tkt-badge" style={{ background: bg, border: `1px solid ${border}`, color }}>
                    {t.status.replace('_', ' ')}
                  </span>
                  <span className="tkt-date cat-num">
                    {new Date(t.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 40px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px,4vw,44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .db-empty { padding: 60px 40px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .db-empty-icon { font-size: 32px; color: var(--border2); }
        .db-empty h3 { font-family: var(--H); font-size: 20px; font-weight: 800; margin: 0; }
        .db-empty p { font-size: 14px; color: var(--muted); margin: 0; }
        .tkt-list { display: flex; flex-direction: column; gap: 8px; }
        .tkt-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 20px 24px; text-decoration: none; transition: border-color .2s; flex-wrap: wrap; }
        .tkt-row:hover { border-color: rgba(196,150,58,.2); }
        .tkt-main { display: flex; flex-direction: column; gap: 4px; }
        .tkt-subject { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); }
        .tkt-cat { font-size: 10px; color: var(--muted); letter-spacing: .1em; }
        .tkt-meta { display: flex; align-items: center; gap: 16px; }
        .tkt-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; padding: 4px 12px; border-radius: 100px; text-transform: uppercase; }
        .tkt-date { font-size: 11px; color: var(--muted); white-space: nowrap; }
      `}</style>
    </>
  )
}
