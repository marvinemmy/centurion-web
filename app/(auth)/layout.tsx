import Image from 'next/image'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-shell">
      <div className="auth-bg">
        <div className="auth-bg-grad" />
        <div className="auth-bg-lines" />
      </div>
      <div className="auth-panel">
        <Link href="/" className="auth-logo">
          <Image src="/logo.png" alt="Marcus Vance" width={1330} height={680} style={{ height: 36, width: 'auto', display: 'block' }} />
        </Link>
        {children}
      </div>
      <style>{`
        .auth-shell {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 24px;
          position: relative;
        }
        .auth-bg {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }
        .auth-bg-grad {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 40% at 20% 20%, rgba(196,150,58,0.07) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%, rgba(196,150,58,0.05) 0%, transparent 60%);
        }
        .auth-bg-lines {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(196,150,58,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(196,150,58,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
        }
        .auth-panel {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .auth-logo { display: block; }
      `}</style>
    </div>
  )
}
