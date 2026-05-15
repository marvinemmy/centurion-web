import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { saveCourse, deleteCourse, saveSection, deleteSection, saveLesson, deleteLesson } from '../actions'
import type { CourseSection, Lesson } from '@/lib/lms'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function AdminCourseEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const isNew = id === 'new'
  let course: Record<string, unknown> | null = null

  if (!isNew) {
    const { data } = await supabase
      .from('courses')
      .select(`*, course_sections(*, lessons(*))`)
      .eq('id', id)
      .single()
    if (!data) notFound()
    if (data.course_sections) {
      data.course_sections.sort((a: CourseSection, b: CourseSection) => a.sort_order - b.sort_order)
      data.course_sections.forEach((s: CourseSection) => {
        if (s.lessons) s.lessons.sort((a: Lesson, b: Lesson) => a.sort_order - b.sort_order)
      })
    }
    course = data
  }

  const sections = (course?.course_sections ?? []) as (CourseSection & { lessons: Lesson[] })[]

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin/courses" className="back-crumb">← Courses</Link>
          <h1 className="adm-title">{isNew ? 'New Course' : (course?.title as string)}</h1>
        </div>
        {!isNew && (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link href={`/courses/${course?.slug}`} className="ct-btn" target="_blank">View live ↗</Link>
          </div>
        )}
      </div>

      {/* Course metadata form */}
      <form action={saveCourse} className="adm-form glass-card">
        {!isNew && <input type="hidden" name="id" value={id} />}
        <div className="form-row">
          <div className="form-group">
            <label>Title</label>
            <input name="title" defaultValue={course?.title as string ?? ''} required className="form-input" placeholder="Course title" />
          </div>
          <div className="form-group">
            <label>Slug</label>
            <input name="slug" defaultValue={course?.slug as string ?? ''} required className="form-input" placeholder="course-slug" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <select name="category" defaultValue={course?.category as string ?? 'business'} className="form-input">
              <option value="marketing">Marketing</option>
              <option value="funnels">Funnels</option>
              <option value="business">Business</option>
              <option value="content">Content</option>
              <option value="mindset">Mindset</option>
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="is_published" defaultValue={String(course?.is_published ?? true)} className="form-input">
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Thumbnail URL</label>
          <input name="thumbnail_url" defaultValue={course?.thumbnail_url as string ?? ''} className="form-input" placeholder="https://..." />
        </div>
        <div className="form-group">
          <label>Excerpt</label>
          <textarea name="excerpt" defaultValue={course?.excerpt as string ?? ''} className="form-input" rows={2} placeholder="Short description (shown on cards)" />
        </div>
        <div className="form-group">
          <label>Course Overview (HTML)</label>
          <textarea name="content" defaultValue={course?.content as string ?? ''} className="form-input code-input" rows={8} placeholder="<p>Full course description...</p>" />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-gold" style={{ fontSize: 13 }}>Save Course</button>
          {!isNew && (
            <form action={deleteCourse.bind(null, id)} style={{ display: 'inline' }}>
              <button type="submit" className="btn-danger" onClick={(e) => { if (!confirm('Delete this course and all its lessons?')) e.preventDefault() }}>Delete</button>
            </form>
          )}
        </div>
      </form>

      {/* Sections + Lessons */}
      {!isNew && (
        <div className="sections-wrap">
          <div className="sec-head">
            <h2 className="adm-section-title">Curriculum — {sections.length} sections · {sections.reduce((t, s) => t + (s.lessons?.length ?? 0), 0)} lessons</h2>
          </div>

          {sections.map((sec, si) => (
            <div key={sec.id} className="sec-block glass-card">
              <div className="sec-header">
                <form action={saveSection} className="sec-edit-form">
                  <input type="hidden" name="id" value={sec.id} />
                  <input type="hidden" name="course_id" value={id} />
                  <input type="hidden" name="sort_order" value={si} />
                  <div className="sec-title-row">
                    <span className="sec-num">{String(si + 1).padStart(2, '0')}</span>
                    <input name="title" defaultValue={sec.title} className="sec-title-input" />
                    <button type="submit" className="ct-btn">Save</button>
                    <form action={deleteSection.bind(null, sec.id, id)} style={{ display: 'inline' }}>
                      <button type="submit" className="ct-btn danger" onClick={(e) => { if (!confirm('Delete section and all lessons?')) e.preventDefault() }}>Del</button>
                    </form>
                  </div>
                </form>
              </div>

              <div className="lessons-list">
                {(sec.lessons ?? []).map((les, li) => (
                  <form key={les.id} action={saveLesson} className="les-row">
                    <input type="hidden" name="id" value={les.id} />
                    <input type="hidden" name="course_id" value={id} />
                    <input type="hidden" name="section_id" value={sec.id} />
                    <input type="hidden" name="sort_order" value={li} />
                    <span className="les-num">{String(li + 1).padStart(2,'0')}</span>
                    <span className={`les-type-badge ${les.lesson_type}`}>{les.lesson_type}</span>
                    <input name="title" defaultValue={les.title} className="les-title-input" />
                    <select name="lesson_type" defaultValue={les.lesson_type} className="les-select">
                      <option value="lesson">Lesson</option>
                      <option value="quiz">Quiz</option>
                      <option value="video">Video</option>
                    </select>
                    <select name="is_preview" defaultValue={String(les.is_preview)} className="les-select">
                      <option value="false">Locked</option>
                      <option value="true">Preview</option>
                    </select>
                    <button type="submit" className="ct-btn">Save</button>
                    <Link href={`/admin/courses/${id}/lessons/${les.id}`} className="ct-btn">Edit Content</Link>
                    <form action={deleteLesson.bind(null, les.id, id)} style={{ display: 'inline' }}>
                      <button type="submit" className="ct-btn danger">Del</button>
                    </form>
                  </form>
                ))}

                {/* Add new lesson */}
                <form action={saveLesson} className="les-row new-les">
                  <input type="hidden" name="course_id" value={id} />
                  <input type="hidden" name="section_id" value={sec.id} />
                  <input type="hidden" name="sort_order" value={sec.lessons?.length ?? 0} />
                  <span className="les-num">+</span>
                  <span className="les-type-badge lesson">lesson</span>
                  <input name="title" className="les-title-input" placeholder="New lesson title..." required />
                  <select name="lesson_type" className="les-select">
                    <option value="lesson">Lesson</option>
                    <option value="quiz">Quiz</option>
                    <option value="video">Video</option>
                  </select>
                  <select name="is_preview" className="les-select">
                    <option value="false">Locked</option>
                    <option value="true">Preview</option>
                  </select>
                  <button type="submit" className="ct-btn add">Add</button>
                </form>
              </div>
            </div>
          ))}

          {/* Add new section */}
          <form action={saveSection} className="add-section-form glass-card">
            <input type="hidden" name="course_id" value={id} />
            <input type="hidden" name="sort_order" value={sections.length} />
            <input name="title" className="form-input" placeholder="New section title..." required style={{ flex: 1 }} />
            <button type="submit" className="btn-gold" style={{ fontSize: 12, padding: '10px 20px', flexShrink: 0 }}>+ Add Section</button>
          </form>
        </div>
      )}

      <style>{`
        .adm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 32px; flex-wrap: wrap; }
        .back-crumb { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-decoration: none; display: block; margin-bottom: 8px; }
        .back-crumb:hover { color: var(--gold2); }
        .adm-title { font-family: var(--H); font-size: clamp(22px,3vw,36px); font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .adm-form { padding: 28px; margin-bottom: 32px; display: flex; flex-direction: column; gap: 20px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
        .form-input { background: var(--bg1); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: var(--fg); outline: none; font-family: inherit; resize: vertical; width: 100%; box-sizing: border-box; }
        .form-input:focus { border-color: rgba(196,150,58,.4); }
        .code-input { font-family: var(--MONO); font-size: 12px; }
        .form-actions { display: flex; gap: 12px; align-items: center; padding-top: 8px; border-top: 1px solid var(--border); }
        .btn-danger { background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.3); color: #ef4444; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; }
        .btn-danger:hover { background: rgba(239,68,68,.2); }
        .adm-section-title { font-family: var(--H); font-size: 16px; font-weight: 800; margin: 0; }
        .sec-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .sections-wrap { display: flex; flex-direction: column; gap: 16px; }
        .sec-block { padding: 20px; }
        .sec-header { margin-bottom: 12px; }
        .sec-edit-form { display: flex; flex-direction: column; gap: 8px; }
        .sec-title-row { display: flex; align-items: center; gap: 10px; }
        .sec-num { font-family: var(--MONO); font-size: 11px; color: var(--border2); min-width: 24px; }
        .sec-title-input { flex: 1; background: transparent; border: none; border-bottom: 1px solid var(--border); padding: 6px 0; font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); outline: none; }
        .sec-title-input:focus { border-bottom-color: var(--gold2); }
        .lessons-list { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); }
        .les-row { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
        .new-les { padding-top: 8px; border-top: 1px dashed var(--border); margin-top: 4px; }
        .les-num { font-family: var(--MONO); font-size: 10px; color: var(--border2); min-width: 22px; }
        .les-type-badge { font-family: var(--MONO); font-size: 8px; letter-spacing: .08em; padding: 2px 8px; border-radius: 100px; text-transform: uppercase; min-width: 48px; text-align: center; }
        .les-type-badge.lesson { background: rgba(196,150,58,.08); color: var(--gold2); border: 1px solid rgba(196,150,58,.15); }
        .les-type-badge.quiz   { background: rgba(99,102,241,.08); color: #818cf8; border: 1px solid rgba(99,102,241,.2); }
        .les-type-badge.video  { background: rgba(236,72,153,.08); color: #f472b6; border: 1px solid rgba(236,72,153,.2); }
        .les-title-input { flex: 1; background: transparent; border: none; border-bottom: 1px solid transparent; padding: 4px 0; font-size: 12px; color: var(--fg); outline: none; }
        .les-title-input:focus { border-bottom-color: var(--gold2); }
        .les-select { background: var(--bg1); border: 1px solid var(--border); border-radius: 6px; padding: 4px 8px; font-size: 10px; color: var(--muted); outline: none; cursor: pointer; }
        .ct-btn { font-family: var(--MONO); font-size: 9px; letter-spacing: .06em; padding: 5px 12px; border-radius: 6px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; background: none; cursor: pointer; transition: border-color .15s, color .15s; white-space: nowrap; }
        .ct-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        .ct-btn.danger { border-color: rgba(239,68,68,.3); color: rgba(239,68,68,.7); }
        .ct-btn.danger:hover { border-color: #ef4444; color: #ef4444; }
        .ct-btn.add { border-color: rgba(196,150,58,.3); color: var(--gold2); }
        .add-section-form { padding: 16px 20px; display: flex; gap: 12px; align-items: center; }
        @media(max-width:768px){.form-row{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
