import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'
import SettingsForm from './SettingsForm'

export const metadata: Metadata = { title: 'Settings — Marcus Vance' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, plan, avatar_url')
    .eq('id', user!.id)
    .single()

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('plan, status, activated_at')
    .eq('user_id', user!.id)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const plan = profile?.plan || 'free'

  return (
    <>
      <div className="db-page-head" style={{ marginBottom: 40 }}>
        <div>
          <h1 className="db-page-title">Settings</h1>
          <p className="db-page-sub">Manage your account and subscription.</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-section glass-card">
          <h2>Profile</h2>
          <SettingsForm profile={{
            fullName:  profile?.full_name  || '',
            email:     user?.email         || '',
            avatarUrl: profile?.avatar_url || '',
            userId:    user!.id,
          }} />
        </section>

        <section className="settings-section glass-card">
          <h2>Subscription</h2>
          <div className="sub-info">
            <div className="sub-row">
              <span className="sub-label">Current plan</span>
              <span className="sub-val plan-badge">{plan.toUpperCase()}</span>
            </div>
            <div className="sub-row">
              <span className="sub-label">Status</span>
              <span className="sub-val" style={{ color: sub?.status === 'active' ? '#4caf50' : 'var(--muted)' }}>
                {sub?.status || 'No active plan'}
              </span>
            </div>
            {sub?.activated_at && (
              <div className="sub-row">
                <span className="sub-label">Member since</span>
                <span className="sub-val">{new Date(sub.activated_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
            )}
          </div>
          {plan === 'free' && (
            <Link href="/pricing" className="btn-gold" style={{ width: '100%', justifyContent: 'center', fontSize: 14, marginTop: 20 }}>
              Upgrade plan →
            </Link>
          )}
          {plan === 'monthly' && (
            <Link href="/pricing#lifetime" className="btn-outline" style={{ width: '100%', justifyContent: 'center', fontSize: 13, marginTop: 20 }}>
              Upgrade to Lifetime →
            </Link>
          )}
          <div className="sub-refund">
            <Link href="/contact" className="btn-text" style={{ fontSize: 12 }}>Request refund (30-day guarantee)</Link>
          </div>
        </section>

        <section className="settings-section glass-card">
          <h2>Security</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 20 }}>Change your password or update account security settings.</p>
          <Link href="/forgot-password" className="btn-outline" style={{ fontSize: 13, padding: '11px 20px' }}>Reset password →</Link>
        </section>
      </div>

      <style>{`
        .db-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
        .db-page-title { font-family: var(--H); font-size: clamp(28px,4vw,44px); font-weight: 900; letter-spacing: -.04em; margin: 0 0 6px; }
        .db-page-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .settings-grid { display: flex; flex-direction: column; gap: 20px; max-width: 600px; }
        .settings-section { padding: 28px 32px; }
        .settings-section h2 { font-family: var(--H); font-size: 16px; font-weight: 800; margin: 0 0 20px; padding-bottom: 16px; border-bottom: 1px solid var(--border); }
        .sub-info { display: flex; flex-direction: column; gap: 12px; }
        .sub-row { display: flex; align-items: center; justify-content: space-between; }
        .sub-label { font-size: 13px; color: var(--muted); }
        .sub-val { font-family: var(--H); font-size: 13px; font-weight: 700; color: var(--fg); }
        .plan-badge { color: var(--gold2); }
        .sub-refund { margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); }
        @media (max-width: 640px) { .settings-section { padding: 20px; } }
      `}</style>
    </>
  )
}
