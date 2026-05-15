import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { saveLesson } from '../../../actions'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function LessonEditorPage({ params }: { params: Promise<{ id: string; lessonId: string }> }) {
  const { id, lessonId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const { data: lesson } = await supabase.from('lessons').select('*').eq('id', lessonId).single()
  if (!lesson) notFound()

  const { data: course } = await supabase.from('courses').select('title, slug').eq('id', id).single()

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href={`/admin/courses/${id}`} className="back-crumb">← {course?.title ?? 'Course'}</Link>
          <h1 className="adm-title">{lesson.title}</h1>
          <p className="adm-sub">{lesson.lesson_type} · {lesson.is_preview ? 'Preview' : 'Locked'}</p>
        </div>
        <Link href={`/courses/${course?.slug}/learn/${lessonId}`} className="ct-btn" target="_blank">Preview ↗</Link>
      </div>

      <form action={saveLesson} className="les-editor-form">
        <input type="hidden" name="id" value={lessonId} />
        <input type="hidden" name="course_id" value={id} />
        <input type="hidden" name="section_id" value={lesson.section_id} />
        <input type="hidden" name="sort_order" value={lesson.sort_order} />

        <div className="form-row">
          <div className="form-group">
            <label>Title</label>
            <input name="title" defaultValue={lesson.title} required className="form-input" />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select name="lesson_type" defaultValue={lesson.lesson_type} className="form-input">
              <option value="lesson">Lesson</option>
              <option value="quiz">Quiz</option>
              <option value="video">Video</option>
            </select>
          </div>
          <div className="form-group">
            <label>Visibility</label>
            <select name="is_preview" defaultValue={String(lesson.is_preview)} className="form-input">
              <option value="false">Members only</option>
              <option value="true">Free preview</option>
            </select>
          </div>
        </div>

        <div className="form-group" style={{ flex: 1 }}>
          <label>Content (HTML)</label>
          <textarea
            name="content"
            defaultValue={lesson.content ?? ''}
            className="form-input code-input content-editor"
            placeholder="<h2>Lesson Title</h2><p>Content here...</p>"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-gold" style={{ fontSize: 13 }}>Save Lesson</button>
          <Link href={`/admin/courses/${id}`} className="ct-btn">Back to course</Link>
        </div>
      </form>

      <style>{`
        .adm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 28px; flex-wrap: wrap; }
        .back-crumb { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-decoration: none; display: block; margin-bottom: 8px; }
        .back-crumb:hover { color: var(--gold2); }
        .adm-title { font-family: var(--H); font-size: clamp(20px,2.5vw,30px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 4px; }
        .adm-sub { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); margin: 0; text-transform: uppercase; }
        .les-editor-form { display: flex; flex-direction: column; gap: 20px; height: calc(100vh - 200px); }
        .form-row { display: grid; grid-template-columns: 1fr 120px 140px; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
        .form-input { background: var(--bg1); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: var(--fg); outline: none; font-family: inherit; width: 100%; box-sizing: border-box; }
        .form-input:focus { border-color: rgba(196,150,58,.4); }
        .code-input { font-family: var(--MONO) !important; font-size: 12px !important; line-height: 1.7; }
        .content-editor { flex: 1; resize: none; height: 100%; min-height: 400px; }
        .form-actions { display: flex; gap: 12px; align-items: center; }
        .ct-btn { font-family: var(--MONO); font-size: 9px; letter-spacing: .06em; padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; background: none; cursor: pointer; transition: border-color .15s, color .15s; }
        .ct-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        @media(max-width:768px){.form-row{grid-template-columns:1fr 1fr}}
      `}</style>
    </>
  )
}
