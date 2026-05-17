import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardNav from '@/components/dashboard/DashboardNav'
import ContentProtection from '@/components/dashboard/ContentProtection'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, plan, avatar_url')
    .eq('id', user.id)
    .single()

  return (
    <div className="db-shell">
      <DashboardNav user={{ name: profile?.full_name || user.email || '', email: user.email || '', plan: profile?.plan || 'free', avatarUrl: profile?.avatar_url || '' }} />
      <main className="db-main">
        <ContentProtection>
          <div className="db-content">
            {children}
          </div>
        </ContentProtection>
      </main>
      <style>{`
        .db-shell { display: flex; min-height: 100vh; background: var(--bg1); }
        .db-main { flex: 1; margin-left: 260px; }
        .db-content { padding: 40px 48px; max-width: 1200px; }
        @media (max-width: 900px) { .db-main { margin-left: 0; } .db-content { padding: 24px 20px 88px; } }

        /* Hide global nav, footer, and sticky bar inside dashboard */
        body:has(.db-shell) .v-nav { display: none !important; }
        body:has(.db-shell) .site-footer { display: none !important; }
        body:has(.db-shell) .sb-bar { display: none !important; }
        body:has(.db-shell) #main-content { padding-top: 0; }
      `}</style>
    </div>
  )
}
