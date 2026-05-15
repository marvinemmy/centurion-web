'use server'
import { createServiceClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export async function saveCourse(formData: FormData) {
  const supabase = await createServiceClient()
  const id = formData.get('id') as string | null

  const payload = {
    slug:          (formData.get('slug') as string).toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    title:         formData.get('title') as string,
    excerpt:       formData.get('excerpt') as string || null,
    content:       formData.get('content') as string || null,
    category:      formData.get('category') as string,
    thumbnail_url: formData.get('thumbnail_url') as string || null,
    is_published:  formData.get('is_published') === 'true',
    updated_at:    new Date().toISOString(),
  }

  if (id) {
    await supabase.from('courses').update(payload).eq('id', id)
  } else {
    const { data } = await supabase.from('courses').insert({ ...payload, sort_order: 0 }).select('id').single()
    revalidatePath('/admin/courses')
    revalidatePath('/courses')
    redirect(`/admin/courses/${data?.id}`)
  }

  revalidatePath('/admin/courses')
  revalidatePath(`/courses/${payload.slug}`)
  revalidatePath('/courses')
}

export async function deleteCourse(id: string) {
  const supabase = await createServiceClient()
  await supabase.from('courses').delete().eq('id', id)
  revalidatePath('/admin/courses')
  revalidatePath('/courses')
  redirect('/admin/courses')
}

export async function saveSection(formData: FormData) {
  const supabase = await createServiceClient()
  const id       = formData.get('id') as string | null
  const courseId = formData.get('course_id') as string

  const payload = {
    course_id:   courseId,
    title:       formData.get('title') as string,
    description: formData.get('description') as string || null,
    sort_order:  parseInt(formData.get('sort_order') as string) || 0,
  }

  if (id) await supabase.from('course_sections').update(payload).eq('id', id)
  else     await supabase.from('course_sections').insert(payload)

  revalidatePath(`/admin/courses/${courseId}`)
}

export async function deleteSection(id: string, courseId: string) {
  const supabase = await createServiceClient()
  await supabase.from('course_sections').delete().eq('id', id)
  revalidatePath(`/admin/courses/${courseId}`)
}

export async function saveLesson(formData: FormData) {
  const supabase = await createServiceClient()
  const id        = formData.get('id') as string | null
  const courseId  = formData.get('course_id') as string
  const sectionId = formData.get('section_id') as string

  const payload = {
    section_id:  sectionId,
    course_id:   courseId,
    title:       formData.get('title') as string,
    content:     formData.get('content') as string || null,
    sort_order:  parseInt(formData.get('sort_order') as string) || 0,
    is_preview:  formData.get('is_preview') === 'true',
    lesson_type: (formData.get('lesson_type') as string) || 'lesson',
    updated_at:  new Date().toISOString(),
  }

  if (id) await supabase.from('lessons').update(payload).eq('id', id)
  else     await supabase.from('lessons').insert(payload)

  revalidatePath(`/admin/courses/${courseId}`)
}

export async function deleteLesson(id: string, courseId: string) {
  const supabase = await createServiceClient()
  await supabase.from('lessons').delete().eq('id', id)
  revalidatePath(`/admin/courses/${courseId}`)
}
