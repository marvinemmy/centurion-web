'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const NAV_ITEMS = [
  { href: '/dashboard',              label: 'Overview',   icon: '◈' },
  { href: '/dashboard/courses',      label: 'Courses',    icon: '▦' },
  { href: '/dashboard/podcasts',     label: 'Podcasts',   icon: '◉' },
  { href: '/dashboard/affiliate',     label: 'Affiliate',  icon: '◇' },
  { href: '/dashboard/billing',      label: 'Billing',    icon: '◐' },
  { href: '/dashboard/tickets',      label: 'Support',    icon: '◎' },
  { href: '/dashboard/settings',     label: 'Settings',   icon: '⊙' },
]

const PLAN_BADGES: Record<string, { label: string; color: string }> = {
  free:     { label: 'FREE',     color: 'var(--muted)' },
  monthly:  { label: 'MONTHLY',  color: 'var(--gold2)' },
  lifetime: { label: 'LIFETIME', color: '#e8b84b' },
}

export default function DashboardNav({ user }: { user: { name: string; email: string; plan: string; avatarUrl?: string } }) {
  const pathname = usePathname()
  const router = useRouter()
  const badge = PLAN_BADGES[user.plan] || PLAN_BADGES.free

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const initial = (user.name?.[0] || user.email?.[0] || 'U').toUpperCase()

  return (
    <>
      {/* ── SIDEBAR (desktop) ────────────── */}
      <aside className="db-sidebar">
        <div className="db-sidebar-inner">
          <Link href="/" className="db-logo">
            <Image src="/logo.png" alt="Marcus Vance" width={1330} height={680} style={{ height: 32, width: 'auto' }} />
          </Link>

          <nav className="db-nav">
            {NAV_ITEMS.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`db-nav-item${pathname === item.href ? ' active' : ''}`}
              >
                <span className="db-nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="db-sidebar-footer">
            <div className="db-user">
              <div className="db-avatar">
                {user.avatarUrl
                  ? <Image src={user.avatarUrl} alt={user.name} width={36} height={36} style={{ borderRadius: '50%', objectFit: 'cover', width: 36, height: 36 }} />
                  : initial
                }
              </div>
              <div className="db-user-info">
                <div className="db-user-name">{user.name || 'Member'}</div>
                <div className="db-user-plan" style={{ color: badge.color }}>{badge.label}</div>
              </div>
            </div>
            <button className="db-signout" onClick={handleSignOut}>Sign out</button>
          </div>
        </div>
      </aside>

      {/* ── BOTTOM NAV (mobile) ──────────── */}
      <nav className="db-mobile-nav">
        {NAV_ITEMS.map(item => (
          <Link
            key={item.href}
            href={item.href}
            className={`db-mob-item${pathname === item.href ? ' active' : ''}`}
          >
            <span className="db-mob-icon">{item.icon}</span>
            <span className="db-mob-label">{item.label}</span>
          </Link>
        ))}
        <button className="db-mob-item db-mob-signout" onClick={handleSignOut}>
          <span className="db-mob-icon">→</span>
          <span className="db-mob-label">Log out</span>
        </button>
      </nav>

      <style>{`
        /* ── SIDEBAR ─────────────────────── */
        .db-sidebar {
          position: fixed;
          top: 0; left: 0; bottom: 0;
          width: 260px;
          background: rgba(5,6,9,0.98);
          border-right: 1px solid var(--border);
          z-index: 100;
          display: flex;
          flex-direction: column;
        }
        .db-sidebar-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 28px 20px;
          gap: 32px;
        }
        .db-logo { display: block; flex-shrink: 0; }
        .db-nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }
        .db-nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 14px;
          border-radius: 8px;
          font-family: var(--MONO);
          font-size: 10px;
          letter-spacing: .1em;
          text-transform: uppercase;
          color: var(--muted);
          text-decoration: none;
          transition: background .15s, color .15s;
        }
        .db-nav-item:hover { background: var(--glass); color: var(--fg); }
        .db-nav-item.active { background: rgba(196,150,58,.08); color: var(--gold2); border: 1px solid rgba(196,150,58,.15); }
        .db-nav-icon { font-size: 13px; opacity: .7; }
        .db-nav-item.active .db-nav-icon { opacity: 1; }
        .db-sidebar-footer { display: flex; flex-direction: column; gap: 12px; }
        .db-user { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--border); border-radius: 8px; }
        .db-avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg,rgba(196,150,58,.3),rgba(232,184,75,.1));
          display: flex; align-items: center; justify-content: center;
          font-family: var(--H); font-weight: 700; font-size: 14px; color: var(--gold2);
          flex-shrink: 0; overflow: hidden;
        }
        .db-user-info { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
        .db-user-name { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .db-user-plan { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; font-weight: 700; }
        .db-signout { background: none; border: 1px solid var(--border); border-radius: 6px; padding: 8px 14px; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); cursor: pointer; transition: border-color .2s, color .2s; text-align: left; }
        .db-signout:hover { border-color: var(--border2); color: var(--fg); }

        /* ── MOBILE BOTTOM NAV ──────────── */
        .db-mobile-nav { display: none; }

        @media (max-width: 900px) {
          .db-sidebar { display: none; }
          .db-mobile-nav {
            display: flex;
            position: fixed;
            bottom: 0; left: 0; right: 0;
            height: 64px;
            background: rgba(5,6,9,0.97);
            border-top: 1px solid var(--border);
            z-index: 200;
            backdrop-filter: blur(12px);
          }
          .db-mob-item {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            text-decoration: none;
            color: var(--muted);
            transition: color .15s;
            padding: 8px 4px;
          }
          .db-mob-item.active { color: var(--gold2); }
          .db-mob-icon { font-size: 16px; line-height: 1; }
          .db-mob-label { font-family: var(--MONO); font-size: 8px; letter-spacing: .08em; text-transform: uppercase; }
          .db-mob-signout { background: none; border: none; cursor: pointer; color: var(--muted); }
          .db-mob-signout:hover { color: #f87171; }
        }
      `}</style>
    </>
  )
}
