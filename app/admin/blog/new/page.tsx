import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { saveBlogPost } from '../actions'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function NewBlogPostPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin/blog" className="back-crumb">← Blog Posts</Link>
          <h1 className="adm-title">New Blog Post</h1>
        </div>
      </div>

      <form action={saveBlogPost} className="blog-editor-form">
        <div className="form-row">
          <div className="form-group">
            <label>Title</label>
            <input name="title" required className="form-input" placeholder="Article title" />
          </div>
          <div className="form-group">
            <label>Slug</label>
            <input name="slug" required className="form-input" placeholder="article-slug" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Status</label>
            <select name="is_published" defaultValue="true" className="form-input">
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
          <div className="form-group">
            <label>Published Date</label>
            <input name="published_at" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="form-input" />
          </div>
        </div>
        <div className="form-group">
          <label>Thumbnail URL</label>
          <input name="thumbnail_url" className="form-input" placeholder="https://..." />
        </div>
        <div className="form-group">
          <label>Excerpt</label>
          <textarea name="excerpt" className="form-input" rows={2} placeholder="Short description for cards and SEO" />
        </div>
        <div className="form-group">
          <label>Content (HTML)</label>
          <textarea name="content" className="form-input code-input content-editor" placeholder="<h2>Introduction</h2><p>Article content here...</p>" />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-gold" style={{ fontSize: 13 }}>Create Post</button>
          <Link href="/admin/blog" className="ct-btn">Cancel</Link>
        </div>
      </form>

      <style>{`
        .adm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 28px; }
        .back-crumb { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); text-decoration: none; display: block; margin-bottom: 8px; }
        .back-crumb:hover { color: var(--gold2); }
        .adm-title { font-family: var(--H); font-size: clamp(20px,2.5vw,30px); font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .blog-editor-form { display: flex; flex-direction: column; gap: 20px; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; }
        .form-group label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
        .form-input { background: var(--bg1); border: 1px solid var(--border); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: var(--fg); outline: none; font-family: inherit; resize: vertical; width: 100%; box-sizing: border-box; }
        .form-input:focus { border-color: rgba(196,150,58,.4); }
        .code-input { font-family: var(--MONO) !important; font-size: 12px !important; line-height: 1.7; }
        .content-editor { min-height: 500px; }
        .form-actions { display: flex; gap: 12px; align-items: center; padding-top: 8px; border-top: 1px solid var(--border); }
        .ct-btn { font-family: var(--MONO); font-size: 9px; padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; background: none; cursor: pointer; }
        .ct-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        @media(max-width:768px){.form-row{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
