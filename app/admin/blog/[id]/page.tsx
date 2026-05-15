import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { saveBlogPost, deleteBlogPost } from '../actions'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'marvinpkeita@gmail.com'

export default async function BlogPostEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/login')

  const isNew = id === 'new'
  let post: Record<string, unknown> | null = null

  if (!isNew) {
    const { data } = await supabase.from('blog_posts').select('*').eq('id', id).single()
    if (!data) notFound()
    post = data
  }

  const pubDate = post?.published_at
    ? new Date(post.published_at as string).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10)

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin/blog" className="back-crumb">← Blog Posts</Link>
          <h1 className="adm-title">{isNew ? 'New Blog Post' : (post?.title as string)}</h1>
        </div>
        {!isNew && (
          <Link href={`/blog/${post?.slug}`} className="ct-btn" target="_blank">View live ↗</Link>
        )}
      </div>

      <form action={saveBlogPost} className="blog-editor-form">
        {!isNew && <input type="hidden" name="id" value={id} />}
        <div className="form-row">
          <div className="form-group">
            <label>Title</label>
            <input name="title" defaultValue={post?.title as string ?? ''} required className="form-input" placeholder="Article title" />
          </div>
          <div className="form-group">
            <label>Slug</label>
            <input name="slug" defaultValue={post?.slug as string ?? ''} required className="form-input" placeholder="article-slug" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Status</label>
            <select name="is_published" defaultValue={String(post?.is_published ?? true)} className="form-input">
              <option value="true">Published</option>
              <option value="false">Draft</option>
            </select>
          </div>
          <div className="form-group">
            <label>Published Date</label>
            <input name="published_at" type="date" defaultValue={pubDate} className="form-input" />
          </div>
        </div>
        <div className="form-group">
          <label>Thumbnail URL</label>
          <input name="thumbnail_url" defaultValue={post?.thumbnail_url as string ?? ''} className="form-input" placeholder="https://..." />
          {typeof post?.thumbnail_url === 'string' && post.thumbnail_url && (
            <img src={post.thumbnail_url} alt="thumbnail" style={{ width: 240, height: 135, objectFit: 'cover', borderRadius: 8, marginTop: 8 }} />
          )}
        </div>
        <div className="form-group">
          <label>Excerpt</label>
          <textarea name="excerpt" defaultValue={post?.excerpt as string ?? ''} className="form-input" rows={2} placeholder="Short description for cards and SEO" />
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label>Content (HTML)</label>
          <textarea
            name="content"
            defaultValue={post?.content as string ?? ''}
            className="form-input code-input content-editor"
            placeholder="<h2>Introduction</h2><p>Article content here...</p>"
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-gold" style={{ fontSize: 13 }}>Save Post</button>
          {!isNew && (
            <form action={deleteBlogPost.bind(null, id)} style={{ display: 'inline' }}>
              <button type="submit" className="btn-danger" onClick={(e) => { if (!confirm('Delete this post?')) e.preventDefault() }}>Delete</button>
            </form>
          )}
          <Link href="/admin/blog" className="ct-btn">Cancel</Link>
        </div>
      </form>

      <style>{`
        .adm-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; margin-bottom: 28px; flex-wrap: wrap; }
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
        .btn-danger { background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.3); color: #ef4444; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-family: var(--MONO); font-size: 10px; letter-spacing: .08em; }
        .btn-danger:hover { background: rgba(239,68,68,.2); }
        .ct-btn { font-family: var(--MONO); font-size: 9px; letter-spacing: .06em; padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border); color: var(--muted); text-decoration: none; background: none; cursor: pointer; transition: border-color .15s, color .15s; }
        .ct-btn:hover { border-color: var(--gold2); color: var(--gold2); }
        @media(max-width:768px){.form-row{grid-template-columns:1fr}}
      `}</style>
    </>
  )
}
