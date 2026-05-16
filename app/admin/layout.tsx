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
