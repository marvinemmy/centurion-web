import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Course } from '@/lib/lms'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

const CAT_COLORS: Record<string, string> = {
  marketing: '#e8b84b', funnels: '#c49c48', business: '#8d7236',
  content: '#6b8ec4', mindset: '#7ec46b',
}

export default async function AdminCoursesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const { data: courses } = await supabase
    .from('courses')
    .select('*, course_sections(id)')
    .order('sort_order')

  const list = (courses ?? []) as (Course & { course_sections: {id:string}[] })[]

  return (
    <>
      <div className="adm-head">
        <div>
          <h1 className="adm-title">Courses</h1>
          <p className="adm-sub">{list.length} total · {list.filter(c => c.is_published).length} published</p>
        </div>
        <Link href="/admin/courses/new" className="btn-gold" style={{ fontSize: 13, padding: '10px 20px' }}>+ New Course</Link>
      </div>

      <div className="course-table">
        <div className="ct-header">
          <span>Title</span>
          <span>Category</span>
          <span>Sections</span>
          <span>Status</span>
          <span></span>
        </div>
        {list.map(c => (
          <div key={c.id} className="ct-row">
            <div className="ct-title">
              {c.thumbnail_url && (
                <div className="ct-thumb" style={{ backgroundImage: `url(${c.thumbnail_url})` }} />
              )}
              <div>
                <div className="ct-name">{c.title}</div>
                <div className="ct-slug mono" style={{ fontSize: 9, color: 'var(--muted)' }}>{c.slug}</div>
              </div>
            </div>
            <span className="ct-cat" style={{ color: CAT_COLORS[c.category] ?? 'var(--muted)' }}>{c.category}</span>
            <span className="ct-num">{c.course_sections?.length ?? 0}</span>
            <span className={`ct-badge ${c.is_published ? 'pub' : 'draft'}`}>
              {c.is_published ? 'Published' : 'Draft'}
            </span>
            <div className="ct-actions">
              <Link href={`/admin/courses/${c.id}`} className="ct-btn">Edit</Link>
              <Link href={`/courses/${c.slug}`} className="ct-btn" target="_blank">View</Link>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .adm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 32px; flex-wrap: wrap; }
        .adm-title { font-family: var(--H); font-size: clamp(24px,3vw,36px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 4px; }
        .adm-sub { font-size: 13px; color: var(--muted); margin: 0; }
        .course-table { border: 1px solid var(--border); border-radius: 16px; overflow: hidden; }
        .ct-header { display: grid; grid-template-columns: 1fr 100px 80px 90px 120px; gap: 16px; padding: 12px 20px; background: var(--glass); font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-transform: uppercase; border-bottom: 1px solid var(--border); }
        .ct-row { display: grid; grid-template-columns: 1fr 100px 80px 90px 120px; gap: 16px; padding: 14px 20px; border-bottom: 1px solid var(--border); align-items: center; transition: background .15s; }
        .ct-row:last-child { border-bottom: none; }
        .ct-row:hover { background: var(--glass); }
        .ct-title { display: flex; align-items: center; gap: 12px; min-width: 0; }
        .ct-thumb { width: 44px; height: 28px; border-radius: 6px; background-size: cover; background-position: center; flex-shrink: 0; border: 1px solid var(--border); }
        .ct-name { font-family: var(--H); font-size: 13px; font-weight: 700; line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ct-slug { font-family: var(--MONO); }
        .ct-cat { font-family: var(--MONO); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; }
        .ct-num { font-family: var(--MONO); font-size: 13px; color: var(--muted); }
        .ct-badge { font-family: var(--MONO); font-size: 9px; letter-spacing: .08em; padding: 3px 10px; border-radius: 100px; text-transform: uppercase; }
        .ct-badge.pub { background: rgba(76,175,80,.08); color: #4caf50; border: 1px solid rgba(76,175,80,.2); }
        .ct-badge.draft { background: var(--glass); color: var(--muted); border: 1px solid var(--border); }
        .ct-actions { display: flex; gap: 8px; }
        .ct-btn { font-family: var(--MONO); font-size: 9px; letter-spacing: .08em; padding: 5px 12px; border-radius: 6px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; transition: border-color .15s, color .15s; }
        .ct-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        @media(max-width:900px){.ct-header,.ct-row{grid-template-columns:1fr 80px 80px 90px}.ct-header span:nth-child(3),.ct-row .ct-num{display:none}}
        @media(max-width:640px){.ct-header,.ct-row{grid-template-columns:1fr 90px 80px}.ct-header span:nth-child(2),.ct-row .ct-cat{display:none}}
      `}</style>
    </>
  )
}
