import type { Metadata } from 'next'
import Link from 'next/link'
import LoginForm from './LoginForm'

export const metadata: Metadata = {
  title: 'Sign In — Marcus Vance',
  description: 'Sign in to access your Marcus Vance courses and dashboard.',
}

export default function LoginPage() {
  return (
    <div className="auth-card glass-card">
      <div className="auth-head">
        <span className="eyebrow">MEMBER AREA</span>
        <h1 className="auth-title">Welcome back.</h1>
        <p className="auth-sub">Sign in to access your courses and dashboard.</p>
      </div>
      <LoginForm />
      <div className="auth-footer">
        <span>No account yet?</span>
        <Link href="/register" className="auth-link">Create one →</Link>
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
