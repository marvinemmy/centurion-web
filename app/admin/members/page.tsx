import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Members — Admin' }
export const dynamic = 'force-dynamic'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function AdminMembersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const { data: members } = await supabase
    .from('profiles')
    .select('id, full_name, email, plan, created_at')
    .order('created_at', { ascending: false })

  const planCounts = { free: 0, monthly: 0, lifetime: 0 }
  ;(members ?? []).forEach(m => {
    const p = m.plan as keyof typeof planCounts
    if (p in planCounts) planCounts[p]++
  })

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin" className="adm-back">← Dashboard</Link>
          <h1 className="adm-title">Members</h1>
          <p className="adm-sub">{members?.length ?? 0} total · {planCounts.monthly} monthly · {planCounts.lifetime} lifetime</p>
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Plan</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {(members ?? []).map(m => (
              <tr key={m.id}>
                <td>{m.full_name || '—'}</td>
                <td>{m.email || '—'}</td>
                <td>
                  <span className={`plan-badge plan-badge--${m.plan}`}>{(m.plan ?? 'free').toUpperCase()}</span>
                </td>
                <td>{new Date(m.created_at).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(!members || members.length === 0) && (
          <div className="adm-empty">No members yet.</div>
        )}
      </div>

      <style>{`
        .adm-back { font-family: var(--MONO); font-size: 10px; letter-spacing: .12em; color: var(--muted); text-decoration: none; display: block; margin-bottom: 12px; }
        .adm-back:hover { color: var(--gold2); }
        .adm-table-wrap { overflow-x: auto; margin-top: 32px; }
        .adm-table { width: 100%; border-collapse: collapse; }
        .adm-table th {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .12em; text-transform: uppercase;
          color: var(--muted); padding: 12px 16px; text-align: left;
          border-bottom: 1px solid var(--border); background: var(--bg1);
        }
        .adm-table td {
          font-size: 13px; color: var(--fg2); padding: 14px 16px;
          border-bottom: 1px solid var(--border);
        }
        .adm-table tr:hover td { background: var(--glass); }
        .plan-badge {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          padding: 3px 10px; border-radius: 100px; border: 1px solid;
        }
        .plan-badge--free { color: var(--muted); border-color: var(--border); }
        .plan-badge--monthly { color: var(--gold2); border-color: rgba(196,150,58,.35); background: rgba(196,150,58,.06); }
        .plan-badge--lifetime { color: #e8b84b; border-color: rgba(232,184,75,.45); background: rgba(232,184,75,.1); }
        .adm-empty { text-align: center; padding: 60px; color: var(--muted); font-size: 14px; }
      `}</style>
    </>
  )
}
