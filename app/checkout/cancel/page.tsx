import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Payment Cancelled — Marcus Vance' }

export default function CheckoutCancel() {
  return (
    <>
      <div className="success-shell">
        <div className="success-card glass-card">
          <div className="cancel-icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="15" stroke="var(--muted)" strokeWidth="1.4"/>
              <path d="M10 22l12-12M22 22L10 10" stroke="var(--muted)" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="eyebrow">CANCELLED</span>
          <h1 style={{fontFamily:'var(--H)',fontSize:'clamp(28px,4vw,40px)',fontWeight:900,letterSpacing:'-.04em',margin:0}}>
            Payment cancelled.
          </h1>
          <p style={{fontSize:14,color:'var(--muted)',lineHeight:1.7,maxWidth:340,textAlign:'center',margin:0}}>
            No charge was made. You can return to pricing whenever you&apos;re ready.
          </p>
          <div style={{display:'flex',flexDirection:'column',gap:12,marginTop:8,width:'100%'}}>
            <Link href="/pricing" className="btn-gold" style={{justifyContent:'center',fontSize:15}}>Back to pricing →</Link>
            <Link href="/contact" className="btn-text" style={{fontSize:13}}>Need help? Contact support</Link>
          </div>
        </div>
      </div>
      <style>{`
        .success-shell { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 24px; }
        .success-card { max-width: 460px; width: 100%; padding: 60px 48px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 16px; }
        .cancel-icon { width: 72px; height: 72px; border-radius: 50%; background: var(--glass2); display: flex; align-items: center; justify-content: center; margin-bottom: 8px; }
      `}</style>
    </>
  )
}
