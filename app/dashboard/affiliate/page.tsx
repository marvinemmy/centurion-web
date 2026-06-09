import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Affiliate Dashboard — Marcus Vance' }
export const dynamic = 'force-dynamic'

export default async function AffiliateDashboardPage() {
  let affiliate: {
    id: string; status: string; referral_code: string | null;
    commission_rate: number; total_earned: number; pending_payout: number;
  } | null = null
  let userEmail = ''

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      userEmail = user.email ?? ''
      const { data } = await supabase
        .from('affiliate_applications')
        .select('id, status, referral_code, commission_rate, total_earned, pending_payout')
        .eq('user_id', user.id)
        .single()
      affiliate = data
    }
  } catch {}

  const refLink = affiliate?.referral_code
    ? `https://marcusvance.com?ref=${affiliate.referral_code}`
    : null

  return (
    <div className="db-page">
      <div className="db-page-header">
        <div>
          <h1 className="db-page-title">Affiliate</h1>
          <p className="db-page-sub">Earn commissions by referring new members</p>
        </div>
      </div>

      {!affiliate ? (
        <div className="aff-apply glass-card">
          <div className="aff-apply-icon">◇</div>
          <h2 className="aff-apply-title">Join the Affiliate Program</h2>
          <p className="aff-apply-desc">
            Earn 30% recurring commissions on every membership you refer. Apply now — approval is typically within 48 hours.
          </p>
          <div className="aff-perks">
            <div className="aff-perk"><span>◈</span> 30% recurring commission</div>
            <div className="aff-perk"><span>◈</span> Real-time tracking dashboard</div>
            <div className="aff-perk"><span>◈</span> Monthly payouts via PayPal or bank transfer</div>
            <div className="aff-perk"><span>◈</span> Exclusive promotional materials</div>
          </div>
          <a href="mailto:affiliates@marcusvance.com?subject=Affiliate Application" className="aff-btn">
            Apply now →
          </a>
        </div>
      ) : affiliate.status === 'pending' ? (
        <div className="aff-pending glass-card">
          <div className="aff-apply-icon">⊙</div>
          <h2 className="aff-apply-title">Application under review</h2>
          <p className="aff-apply-desc">Your affiliate application is being reviewed. We'll notify you at <strong>{userEmail}</strong> within 48 hours.</p>
        </div>
      ) : (
        <>
          <div className="aff-stats">
            <div className="glass-card aff-stat">
              <div className="aff-stat-val">${(affiliate.total_earned ?? 0).toFixed(2)}</div>
              <div className="aff-stat-label">Total earned</div>
            </div>
            <div className="glass-card aff-stat">
              <div className="aff-stat-val">${(affiliate.pending_payout ?? 0).toFixed(2)}</div>
              <div className="aff-stat-label">Pending payout</div>
            </div>
            <div className="glass-card aff-stat">
              <div className="aff-stat-val">{(affiliate.commission_rate ?? 30)}%</div>
              <div className="aff-stat-label">Commission rate</div>
            </div>
          </div>

          {refLink && (
            <div className="glass-card aff-link-card">
              <h2 className="aff-link-title">Your referral link</h2>
              <div className="aff-link-box">
                <span className="aff-link-url">{refLink}</span>
                <button
                  className="aff-copy-btn"
                  onClick={undefined}
                  data-url={refLink}
                  id="aff-copy"
                >
                  Copy
                </button>
              </div>
              <p className="aff-link-note">Share this link. You earn {affiliate.commission_rate ?? 30}% of every subscription purchase made through it.</p>
            </div>
          )}

          <div className="glass-card aff-payout-card">
            <h2 className="aff-link-title">Request a payout</h2>
            <p className="aff-link-note">
              Payouts are processed monthly (min. $50). To request a payout or update your payment details, email{' '}
              <a href="mailto:affiliates@marcusvance.com" className="aff-email-link">affiliates@marcusvance.com</a>
            </p>
          </div>
        </>
      )}

      <CopyScript />

      <style>{`
        .db-page { padding: 40px 48px; max-width: 900px; }
        .db-page-header { margin-bottom: 36px; }
        .db-page-title {
          font-family: var(--H); font-size: clamp(24px, 3vw, 36px);
          font-weight: 900; letter-spacing: -.04em; margin-bottom: 4px;
        }
        .db-page-sub { font-size: 13px; color: var(--muted); }
        .aff-apply { padding: 40px; max-width: 560px; display: flex; flex-direction: column; gap: 20px; }
        .aff-apply-icon { font-size: 28px; color: var(--gold2); }
        .aff-apply-title { font-family: var(--H); font-size: 22px; font-weight: 900; letter-spacing: -.04em; margin: 0; }
        .aff-apply-desc { font-size: 14px; color: var(--muted); line-height: 1.7; margin: 0; }
        .aff-perks { display: flex; flex-direction: column; gap: 8px; }
        .aff-perk { display: flex; gap: 10px; font-size: 13px; }
        .aff-perk span { color: var(--gold2); font-size: 10px; margin-top: 2px; }
        .aff-btn {
          display: inline-block; align-self: flex-start;
          background: var(--gold2); color: #000;
          padding: 12px 24px; border-radius: 8px;
          font-family: var(--MONO); font-size: 10px; letter-spacing: .1em; font-weight: 700;
          text-decoration: none; transition: opacity .2s;
        }
        .aff-btn:hover { opacity: .85; }
        .aff-pending { padding: 40px; max-width: 560px; display: flex; flex-direction: column; gap: 16px; }
        .aff-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
        .aff-stat { padding: 24px; text-align: center; }
        .aff-stat-val { font-family: var(--H); font-size: 28px; font-weight: 900; letter-spacing: -.04em; color: var(--gold2); }
        .aff-stat-label { font-family: var(--MONO); font-size: 9px; letter-spacing: .1em; color: var(--muted); margin-top: 4px; text-transform: uppercase; }
        .aff-link-card { padding: 28px; margin-bottom: 20px; display: flex; flex-direction: column; gap: 14px; }
        .aff-payout-card { padding: 28px; }
        .aff-link-title { font-family: var(--H); font-size: 16px; font-weight: 800; letter-spacing: -.02em; margin: 0; }
        .aff-link-box {
          display: flex; gap: 12px; align-items: center;
          background: var(--bg); border: 1px solid var(--border); border-radius: 8px;
          padding: 10px 16px;
        }
        .aff-link-url { font-family: var(--MONO); font-size: 11px; color: var(--muted); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .aff-copy-btn {
          background: none; border: 1px solid var(--border); border-radius: 6px;
          padding: 6px 14px; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: var(--muted); cursor: pointer; white-space: nowrap;
          transition: color .2s, border-color .2s;
        }
        .aff-copy-btn:hover { color: var(--gold2); border-color: rgba(196,150,58,.4); }
        .aff-link-note { font-size: 12px; color: var(--muted); margin: 0; line-height: 1.6; }
        .aff-email-link { color: var(--gold2); text-decoration: none; }
        .aff-email-link:hover { text-decoration: underline; }
        @media (max-width: 900px) { .db-page { padding: 24px 20px; } .aff-stats { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  )
}

function CopyScript() {
  return (
    <script dangerouslySetInnerHTML={{ __html: `
      const btn = document.getElementById('aff-copy');
      if (btn) btn.addEventListener('click', () => {
        navigator.clipboard.writeText(btn.dataset.url || '').then(() => {
          btn.textContent = 'Copied!';
          setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
        });
      });
    ` }} />
  )
}
