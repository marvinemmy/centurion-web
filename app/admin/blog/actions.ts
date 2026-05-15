'use server'
import { createServiceClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function saveBlogPost(formData: FormData) {
  const supabase = await createServiceClient()
  const id = formData.get('id') as string | null

  const payload = {
    slug:          (formData.get('slug') as string).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    title:         formData.get('title') as string,
    excerpt:       formData.get('excerpt') as string || null,
    content:       formData.get('content') as string || '',
    thumbnail_url: formData.get('thumbnail_url') as string || null,
    author_name:   'Marcus Vance',
    is_published:  formData.get('is_published') === 'true',
    published_at:  formData.get('published_at') as string || new Date().toISOString(),
    updated_at:    new Date().toISOString(),
  }

  if (id) {
    await supabase.from('blog_posts').update(payload).eq('id', id)
  } else {
    const { data } = await supabase.from('blog_posts').insert(payload).select('id').single()
    revalidatePath('/admin/blog')
    revalidatePath('/blog')
    redirect(`/admin/blog/${data?.id}`)
  }

  revalidatePath('/admin/blog')
  revalidatePath(`/blog/${payload.slug}`)
  revalidatePath('/blog')
}

export async function deleteBlogPost(id: string) {
  const supabase = await createServiceClient()
  await supabase.from('blog_posts').delete().eq('id', id)
  revalidatePath('/admin/blog')
  revalidatePath('/blog')
  redirect('/admin/blog')
}
