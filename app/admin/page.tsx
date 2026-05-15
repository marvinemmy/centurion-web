import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const [coursesRes, lessonsRes, blogRes, usersRes] = await Promise.all([
    supabase.from('courses').select('id, is_published', { count: 'exact' }),
    supabase.from('lessons').select('id', { count: 'exact' }),
    supabase.from('blog_posts').select('id, is_published', { count: 'exact' }),
    supabase.from('profiles').select('id, plan', { count: 'exact' }),
  ])

  const stats = [
    { label: 'Courses', value: coursesRes.count ?? 0, sub: `${(coursesRes.data ?? []).filter(c => c.is_published).length} published`, href: '/admin/courses', icon: '◈' },
    { label: 'Lessons', value: lessonsRes.count ?? 0, sub: 'across all courses', href: '/admin/courses', icon: '▤' }, // no dedicated lessons admin page — managed via course editor
    { label: 'Blog Posts', value: blogRes.count ?? 0, sub: `${(blogRes.data ?? []).filter(p => p.is_published).length} published`, href: '/admin/blog', icon: '◎' },
    { label: 'Members', value: usersRes.count ?? 0, sub: `${(usersRes.data ?? []).filter(u => u.plan !== 'free').length} paid`, href: '/admin/members', icon: '◉' },
  ]

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-title">Dashboard</h1>
          <p className="adm-sub">Marcus Vance — Control Panel</p>
        </div>
      </div>

      <div className="adm-stats">
        {stats.map((s, i) => (
          <Link key={i} href={s.href} className="adm-stat glass-card">
            <span className="stat-icon">{s.icon}</span>
            <div className="stat-val">{s.value.toLocaleString()}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-sub">{s.sub}</div>
          </Link>
        ))}
      </div>

      <div className="adm-actions">
        <h2 className="adm-section-title">Quick Actions</h2>
        <div className="adm-action-grid">
          <Link href="/admin/courses/new" className="adm-action glass-card">
            <span className="action-icon">+</span>
            <span className="action-label">New Course</span>
          </Link>
          <Link href="/admin/blog/new" className="adm-action glass-card">
            <span className="action-icon">+</span>
            <span className="action-label">New Blog Post</span>
          </Link>
          <Link href="/admin/courses" className="adm-action glass-card">
            <span className="action-icon">◈</span>
            <span className="action-label">Manage Courses</span>
          </Link>
          <Link href="/admin/blog" className="adm-action glass-card">
            <span className="action-icon">◎</span>
            <span className="action-label">Manage Blog</span>
          </Link>
        </div>
      </div>

      <style>{`
        .adm-head { margin-bottom: 40px; }
        .adm-title { font-family: var(--H); font-size: clamp(28px,4vw,44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .adm-sub { font-size: 13px; color: var(--muted); }
        .adm-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 48px; }
        .adm-stat { padding: 24px; text-decoration: none; display: flex; flex-direction: column; gap: 6px; transition: border-color .2s; }
        .adm-stat:hover { border-color: rgba(196,150,58,.25); }
        .stat-icon { font-size: 18px; color: var(--gold2); margin-bottom: 4px; }
        .stat-val { font-family: var(--MONO); font-size: 36px; font-weight: 400; letter-spacing: -.04em; color: var(--fg); line-height: 1; }
        .stat-label { font-family: var(--H); font-size: 13px; font-weight: 700; }
        .stat-sub { font-size: 11px; color: var(--muted); }
        .adm-section-title { font-family: var(--H); font-size: 16px; font-weight: 800; margin-bottom: 16px; }
        .adm-action-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
        .adm-action { padding: 20px; text-decoration: none; display: flex; align-items: center; gap: 12px; transition: border-color .2s; }
        .adm-action:hover { border-color: rgba(196,150,58,.25); }
        .action-icon { font-size: 20px; color: var(--gold2); width: 32px; text-align: center; flex-shrink: 0; }
        .action-label { font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
        @media(max-width:1000px){.adm-stats{grid-template-columns:repeat(2,1fr)}.adm-action-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:640px){.adm-stats{grid-template-columns:1fr}.adm-action-grid{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
