import type { Metadata } from 'next'
import ResetPasswordForm from './ResetPasswordForm'

export const metadata: Metadata = {
  title: 'Reset Password — Marcus Vance',
}

export default function ResetPasswordPage() {
  return (
    <div className="auth-card glass-card">
      <div className="auth-head">
        <span className="eyebrow">SECURITY</span>
        <h1 className="auth-title">New password.</h1>
        <p className="auth-sub">Choose a strong password for your account.</p>
      </div>
      <ResetPasswordForm />
      <style>{`
        .auth-card { padding: 40px; display: flex; flex-direction: column; gap: 28px; }
        .auth-head { display: flex; flex-direction: column; gap: 8px; }
        .auth-title { font-family: var(--H); font-size: clamp(28px,5vw,38px); font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .auth-sub { font-size: 14px; color: var(--muted); margin: 0; }
      `}</style>
    </div>
  )
}
