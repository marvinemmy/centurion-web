import type { Metadata } from 'next'
import Link from 'next/link'
import RegisterForm from './RegisterForm'

export const metadata: Metadata = {
  title: 'Create Account — Marcus Vance',
  description: 'Join 12,400+ entrepreneurs. Create your Marcus Vance account.',
}

export default function RegisterPage() {
  return (
    <div className="auth-card glass-card">
      <div className="auth-head">
        <span className="eyebrow">JOIN NOW</span>
        <h1 className="auth-title">Start learning.</h1>
        <p className="auth-sub">Create your account and access 1,000+ premium courses.</p>
      </div>
      <RegisterForm />
      <div className="auth-footer">
        <span>Already have an account?</span>
        <Link href="/login" className="auth-link">Sign in →</Link>
      </div>
      <style>{`
        .auth-card { padding: 40px; display: flex; flex-direction: column; gap: 28px; }
        .auth-head { display: flex; flex-direction: column; gap: 8px; }
        .auth-title { font-family: var(--H); font-size: clamp(28px, 5vw, 38px); font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .auth-sub { font-size: 14px; color: var(--muted); margin: 0; }
        .auth-footer { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); padding-top: 8px; border-top: 1px solid var(--border); }
        .auth-link { color: var(--gold2); text-decoration: none; font-weight: 600; transition: color .2s; }
        .auth-link:hover { color: var(--gold); }
      `}</style>
    </div>
  )
}
