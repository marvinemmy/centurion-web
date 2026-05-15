import { redirect } from 'next/navigation'

// /formations permanently redirects to /courses (SEO canonical)
export default function FormationsPage() {
  redirect('/courses')
}
