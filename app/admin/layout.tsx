import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminLayoutClient from './AdminLayoutClient'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? ''

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !ADMIN_EMAIL || user.email !== ADMIN_EMAIL) redirect('/login')

  return <AdminLayoutClient>{children}</AdminLayoutClient>
}

  const nav = [
    { href: '/admin', label: 'Dashboard', icon: '▦', exact: true },
    { href: '/admin/courses', label: 'Courses', icon: '◈' },
    { href: '/admin/blog', label: 'Blog', icon: '◎' },
    { href: '/admin/refunds', label: 'Refunds', icon: '⊕' },
  ]

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href)

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${collapsed ? ' collapsed' : ''}`}>
        <div className="admin-header">
          {!collapsed && <span className="admin-brand">ADMIN</span>}
          <button className="admin-collapse" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '→' : '←'}
          </button>
        </div>
        <nav className="admin-nav">
          {nav.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item${isActive(item.href, item.exact) ? ' active' : ''}`}
              title={collapsed ? item.label : undefined}
            >
              <span className="nav-icon">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
        {!collapsed && (
          <div className="admin-footer-links">
            <Link href="/" className="admin-nav-item" style={{ fontSize: 9, opacity: .5 }}>
              <span className="nav-icon">↗</span>
              <span>View site</span>
            </Link>
          </div>
        )}
      </aside>
      <main className="admin-main">
        {children}
      </main>
      <style>{`
        body:has(.admin-shell) .v-nav        { display: none !important; }
        body:has(.admin-shell) .site-footer  { display: none !important; }
        body:has(.admin-shell) .sb-bar       { display: none !important; }
        .admin-shell { display: flex; min-height: 100vh; background: #050609; }
        .admin-sidebar {
          width: 220px; flex-shrink: 0;
          background: rgba(5,6,9,0.98);
          border-right: 1px solid var(--border);
          position: fixed; top: 0; left: 0; bottom: 0;
          display: flex; flex-direction: column; gap: 8px;
          transition: width .2s;
          z-index: 100;
        }
        .admin-sidebar.collapsed { width: 56px; }
        .admin-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 16px 12px;
          border-bottom: 1px solid var(--border);
        }
        .admin-brand { font-family: var(--MONO); font-size: 9px; letter-spacing: .18em; color: var(--gold); }
        .admin-collapse {
          background: none; border: 1px solid var(--border); color: var(--muted);
          width: 24px; height: 24px; border-radius: 6px; cursor: pointer;
          font-size: 11px; display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .admin-collapse:hover { border-color: var(--gold2); color: var(--gold2); }
        .admin-nav { display: flex; flex-direction: column; gap: 2px; padding: 12px 8px; flex: 1; }
        .admin-nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 10px; border-radius: 8px;
          font-family: var(--MONO); font-size: 10px; letter-spacing: .08em;
          text-transform: uppercase; color: var(--muted); text-decoration: none;
          transition: background .15s, color .15s; white-space: nowrap;
        }
        .admin-nav-item:hover { background: var(--glass); color: var(--fg); }
        .admin-nav-item.active { background: rgba(196,150,58,.08); color: var(--gold2); border: 1px solid rgba(196,150,58,.15); }
        .nav-icon { font-size: 14px; flex-shrink: 0; }
        .admin-footer-links { padding: 8px 8px 20px; border-top: 1px solid var(--border); margin-top: auto; }
        .admin-main { margin-left: 220px; flex: 1; padding: 48px; min-width: 0; }
        @media(max-width:768px) { .admin-sidebar { width: 56px !important; } .admin-main { margin-left: 56px; padding: 24px 16px; } .admin-brand, .admin-nav-item span:not(.nav-icon) { display: none !important; } }
      `}</style>
    </div>
  )
}
