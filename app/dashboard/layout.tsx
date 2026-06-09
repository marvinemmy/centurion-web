import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardNav from '@/components/dashboard/DashboardNav'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let navUser = { name: 'Member', email: '', plan: 'free', avatarUrl: undefined as string | undefined }

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, plan, avatar_url')
      .eq('id', user.id)
      .single()

    navUser = {
      name:      profile?.full_name ?? user.email?.split('@')[0] ?? 'Member',
      email:     user.email ?? '',
      plan:      profile?.plan ?? 'free',
      avatarUrl: profile?.avatar_url ?? undefined,
    }
  } catch {
    // Supabase unavailable — show dashboard with default nav user
  }

  return (
    <div className="db-layout">
      <DashboardNav user={navUser} />
      <main className="db-main">
        {children}
      </main>
      <style>{`
        .db-layout { display: flex; min-height: 100vh; }
        .db-main   { flex: 1; margin-left: 260px; min-height: 100vh; background: var(--bg); }
        @media (max-width: 900px) { .db-main { margin-left: 0; padding-bottom: 64px; } }
      `}</style>
    </div>
  )
}
