import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import AdminLayoutClient from './AdminLayoutClient'

// Primary check: email from env var (required)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? ''

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Must be authenticated and have matching admin email
  if (!user || !ADMIN_EMAIL || user.email !== ADMIN_EMAIL) redirect('/login')

  // Secondary check: verify is_admin flag in profiles table (fail-open: if field absent, allow by email)
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()

  // If profile exists and explicitly sets is_admin = false, deny access
  if (profile && profile.is_admin === false) redirect('/login')

  return <AdminLayoutClient>{children}</AdminLayoutClient>
}
