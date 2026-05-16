'use client'

import { useState } from 'react'
import Link from 'next/link'
import SupportTicketForm from './SupportTicketForm'

// ── Knowledge base — prepopulated, grows as tickets are resolved ──────────────
const FAQ: Record<string, { q: string; a: React.ReactNode }[]> = {
  refund: [
    {
      q: 'How do I request a refund?',
      a: (
        <>
          No need to contact us. If you are within the 30-day window and have accessed 5 or fewer courses,
          a <strong>refund button appears automatically</strong> in your dashboard.{' '}
          Go to <Link href="/dashboard/billing" className="scf-link">Dashboard → Billing</Link>,
          look for the row showing your days remaining, and click <strong>"Request refund"</strong>.
          The refund fires instantly to your original payment method.
        </>
      ),
    },
    {
      q: 'My refund button is not visible',
      a: (
        <>
          The button disappears when: (a) more than 30 days have passed since your purchase,
          or (b) you have accessed more than 5 courses during the guarantee window.
          In both cases the refund guarantee is no longer applicable per our{' '}
          <Link href="/refund" className="scf-link">Refund Policy</Link>.
        </>
      ),
    },
    {
      q: 'Does the refund apply to the monthly plan?',
      a: 'No. The 30-day money-back guarantee applies exclusively to the Lifetime Access plan. Monthly subscribers can cancel at any time from the dashboard — no penalty, no refund required.',
    },
  ],
  billing: [
    {
      q: 'What payment methods are accepted?',
      a: 'We accept credit and debit cards via Stripe, and cryptocurrency (Bitcoin, Ethereum, USDC) via Coinbase Commerce. All card payments are processed securely by Stripe.',
    },
    {
      q: 'How do I cancel my monthly subscription?',
      a: (
        <>
          Go to <Link href="/dashboard/billing" className="scf-link">Dashboard → Billing</Link>.
          Your subscription details are displayed there. Contact support if you do not see a cancel option — we will process it within 24h.
          You retain access until the end of the current billing period.
        </>
      ),
    },
    {
      q: 'I was charged but my plan is still "free"',
      a: (
        <>
          Wait 5 minutes — plan activation can take a moment after payment confirmation.
          If it still shows "free" after 10 minutes, your payment may have failed or the webhook was delayed.{' '}
          <Link href="/dashboard/billing" className="scf-link">Check your billing page</Link> for your
          payment status. If the payment shows "completed" but your plan is wrong, contact support with your order email.
        </>
      ),
    },
    {
      q: 'Can I switch from monthly to lifetime?',
      a: 'Yes. Contact support and we apply your remaining paid months as credit toward the $597 lifetime price. You only pay the difference.',
    },
  ],
  course_access: [
    {
      q: 'I can\'t see my courses after purchase',
      a: (
        <>
          Make sure you are logged in with the same email used at checkout. Go to{' '}
          <Link href="/dashboard/courses" className="scf-link">Dashboard → My Courses</Link>.
          If your plan shows as "free", your payment may not have been confirmed yet — check{' '}
          <Link href="/dashboard/billing" className="scf-link">Billing</Link> for payment status.
        </>
      ),
    },
    {
      q: 'A specific course is locked even though I have a paid plan',
      a: 'All 1,000+ courses are included in both the Monthly and Lifetime plans. If a course appears locked, log out and log back in to refresh your session. If the issue persists, contact support with the course name.',
    },
    {
      q: 'Can I access courses on multiple devices?',
      a: 'Yes. Your account supports the Companion System — you can log in from your phone, tablet, and laptop simultaneously with the same account. Account sharing between different people is not permitted.',
    },
  ],
  technical: [
    {
      q: 'I forgot my password',
      a: (
        <>
          Go to <Link href="/forgot-password" className="scf-link">Forgot Password</Link>,
          enter your email, and we will send you a reset link. Check your spam folder if you
          do not receive it within 2 minutes.
        </>
      ),
    },
    {
      q: 'The platform is not loading correctly',
      a: 'Try clearing your browser cache (Ctrl+Shift+Delete), then reload. The platform is optimised for Chrome, Firefox, Safari, and Edge. If the issue persists on a second browser, contact support with a screenshot.',
    },
    {
      q: 'Videos are not playing',
      a: 'Ensure your browser is up to date and JavaScript is enabled. On mobile, disable any ad blockers or content blockers that may interfere with video playback. Try switching between WiFi and mobile data to rule out a network issue.',
    },
  ],
  account: [
    {
      q: 'How do I update my name or email?',
      a: (
        <>
          Go to <Link href="/dashboard/settings" className="scf-link">Dashboard → Settings</Link>
          {' '}to update your profile information.
          Email changes require re-verification. If you cannot access settings, contact support.
        </>
      ),
    },
    {
      q: 'How do I delete my account?',
      a: 'Contact support with your account email and a deletion request. We will process it within 5 business days. Note: account deletion is irreversible and any active subscription will not be refunded.',
    },
    {
      q: 'Can I create a second account?',
      a: 'No. Our platform enforces one account per person (enforced by email and phone number uniqueness). Creating duplicate accounts is a violation of our Terms of Service and results in permanent termination of all associated accounts without refund.',
    },
  ],
  partnership: [
    {
      q: 'How do I join the affiliate program?',
      a: (
        <>
          Visit the <Link href="/affiliate" className="scf-link">Affiliate Program page</Link>{' '}
          and fill out the application form. We review applications within 48 hours.
          Approved affiliates earn 40% commission, paid 45 days after the purchase date.
        </>
      ),
    },
    {
      q: 'I want to discuss a B2B or bulk purchase',
      a: 'For teams of 5 or more, or for institutional licensing inquiries, please submit a ticket below with "Partnership / B2B" selected. Include your company name, team size, and what you are looking for.',
    },
  ],
  other: [],
}

const CATEGORIES = [
  { value: 'refund',        label: 'Refund',          icon: '↩' },
  { value: 'billing',       label: 'Billing',         icon: '◐' },
  { value: 'course_access', label: 'Course access',   icon: '▦' },
  { value: 'technical',     label: 'Technical issue', icon: '⊙' },
  { value: 'account',       label: 'My account',      icon: '◈' },
  { value: 'partnership',   label: 'Partnership',     icon: '◉' },
  { value: 'other',         label: 'Other',           icon: '…' },
]

type Stage = 'category' | 'faq' | 'ticket'

export default function SmartContactFlow() {
  const [category, setCategory]   = useState('')
  const [expanded, setExpanded]   = useState<number | null>(null)
  const [helpful, setHelpful]     = useState<boolean | null>(null)
  const [stage, setStage]         = useState<Stage>('category')

  const faqs = FAQ[category] ?? []
  const catLabel = CATEGORIES.find(c => c.value === category)?.label ?? ''

  function selectCategory(val: string) {
    setCategory(val)
    setExpanded(null)
    setHelpful(null)
    setStage(FAQ[val]?.length ? 'faq' : 'ticket')
  }

  return (
    <div className="scf-wrap">

      {/* ── STEP 1 — Category ─────────────────────── */}
      {stage === 'category' && (
        <div className="scf-step">
          <p className="scf-step-label cat-num">STEP 1 — WHAT CAN WE HELP WITH?</p>
          <div className="scf-cats">
            {CATEGORIES.map(c => (
              <button key={c.value} className="scf-cat-btn" onClick={() => selectCategory(c.value)}>
                <span className="scf-cat-icon">{c.icon}</span>
                <span className="scf-cat-label">{c.label}</span>
                <span className="scf-cat-arrow">→</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 2 — FAQ ──────────────────────────── */}
      {stage === 'faq' && (
        <div className="scf-step">
          <div className="scf-step-head">
            <button className="scf-back" onClick={() => setStage('category')}>← Back</button>
            <p className="scf-step-label cat-num">STEP 2 — {catLabel.toUpperCase()} — COMMON SOLUTIONS</p>
          </div>
          <p className="scf-faq-intro">
            We found answers that solve most {catLabel.toLowerCase()} issues instantly.
            Read through — your answer is likely here.
          </p>

          <div className="scf-faqs">
            {faqs.map((item, i) => (
              <div key={i} className={`scf-faq-item${expanded === i ? ' open' : ''}`}>
                <button className="scf-faq-q" onClick={() => setExpanded(expanded === i ? null : i)}>
                  <span>{item.q}</span>
                  <span className="scf-faq-chevron">{expanded === i ? '−' : '+'}</span>
                </button>
                {expanded === i && (
                  <div className="scf-faq-a">{item.a}</div>
                )}
              </div>
            ))}
          </div>

          {helpful === null && (
            <div className="scf-helpful">
              <p className="scf-helpful-q">Did one of these answers resolve your issue?</p>
              <div className="scf-helpful-btns">
                <button className="scf-helpful-yes" onClick={() => setHelpful(true)}>
                  Yes, problem solved ✓
                </button>
                <button className="scf-helpful-no" onClick={() => { setHelpful(false); setStage('ticket') }}>
                  No, I still need help →
                </button>
              </div>
            </div>
          )}

          {helpful === true && (
            <div className="scf-resolved">
              <span className="scf-resolved-icon">✓</span>
              <div>
                <strong>Great, issue resolved.</strong>
                <p>If you run into anything else, we&apos;re always here.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── STEP 3 — Ticket ───────────────────────── */}
      {stage === 'ticket' && (
        <div className="scf-step">
          <div className="scf-step-head">
            <button className="scf-back" onClick={() => setStage(faqs.length ? 'faq' : 'category')}>← Back</button>
            <p className="scf-step-label cat-num">STEP 3 — OPEN A SUPPORT TICKET</p>
          </div>
          <p className="scf-faq-intro">
            Our AI reviews your ticket within minutes and provides a personalised answer.
            A human agent follows up on all open tickets.
          </p>
          <SupportTicketForm prefillCategory={category} compact />
        </div>
      )}

      <style>{`
        .scf-wrap { display: flex; flex-direction: column; gap: 0; }

        .scf-step { display: flex; flex-direction: column; gap: 20px; }
        .scf-step-head { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .scf-step-label { font-size: 10px; }
        .scf-back {
          background: none; border: 1px solid var(--border); border-radius: 6px;
          padding: 5px 12px; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: var(--muted); cursor: pointer; transition: color .2s, border-color .2s;
          text-transform: uppercase; white-space: nowrap;
        }
        .scf-back:hover { color: var(--fg); border-color: var(--border2); }

        /* Category grid */
        .scf-cats { display: flex; flex-direction: column; gap: 1px; background: var(--border); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
        .scf-cat-btn {
          background: var(--bg);
          border: none;
          display: flex; align-items: center; gap: 14px;
          padding: 16px 20px;
          cursor: pointer;
          text-align: left;
          transition: background .15s;
          width: 100%;
        }
        .scf-cat-btn:hover { background: var(--glass); }
        .scf-cat-icon { font-size: 16px; color: var(--gold2); width: 20px; flex-shrink: 0; }
        .scf-cat-label { font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg); flex: 1; }
        .scf-cat-arrow { font-size: 12px; color: var(--dim); transition: transform .2s; }
        .scf-cat-btn:hover .scf-cat-arrow { transform: translateX(3px); color: var(--gold2); }

        /* FAQ */
        .scf-faq-intro { font-size: 13px; color: var(--muted); line-height: 1.7; }
        .scf-faqs { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
        .scf-faq-item { border-bottom: 1px solid var(--border); }
        .scf-faq-item:last-child { border-bottom: none; }
        .scf-faq-item.open { background: var(--glass); }
        .scf-faq-q {
          width: 100%; background: none; border: none;
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 16px 20px; text-align: left; cursor: pointer;
          font-family: var(--H); font-size: 14px; font-weight: 700; color: var(--fg);
          transition: color .15s;
        }
        .scf-faq-q:hover { color: var(--gold2); }
        .scf-faq-chevron { font-size: 18px; color: var(--gold); flex-shrink: 0; font-family: monospace; }
        .scf-faq-a {
          padding: 4px 20px 20px;
          font-size: 13px; color: var(--muted); line-height: 1.8;
        }
        .scf-link { color: var(--gold2); text-decoration: underline; text-decoration-color: rgba(232,184,75,.3); }

        /* Helpful */
        .scf-helpful { padding: 20px; border: 1px solid var(--border); border-radius: 10px; background: rgba(255,255,255,.015); display: flex; flex-direction: column; gap: 12px; }
        .scf-helpful-q { font-size: 14px; color: var(--fg); font-weight: 600; margin: 0; }
        .scf-helpful-btns { display: flex; gap: 10px; flex-wrap: wrap; }
        .scf-helpful-yes {
          background: rgba(74,222,128,.08); border: 1px solid rgba(74,222,128,.2);
          border-radius: 8px; padding: 9px 20px;
          font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: #4ade80; cursor: pointer; transition: background .2s; text-transform: uppercase;
        }
        .scf-helpful-yes:hover { background: rgba(74,222,128,.15); }
        .scf-helpful-no {
          background: none; border: 1px solid var(--border); border-radius: 8px;
          padding: 9px 20px; font-family: var(--MONO); font-size: 9px; letter-spacing: .1em;
          color: var(--muted); cursor: pointer; transition: color .2s; text-transform: uppercase;
        }
        .scf-helpful-no:hover { color: var(--fg); }

        .scf-resolved {
          display: flex; align-items: center; gap: 14px;
          padding: 16px 20px; border: 1px solid rgba(74,222,128,.2); border-radius: 10px;
          background: rgba(74,222,128,.04); font-size: 13px; color: var(--muted);
        }
        .scf-resolved-icon { font-size: 20px; color: #4ade80; flex-shrink: 0; }
        .scf-resolved strong { color: var(--fg); display: block; margin-bottom: 2px; font-size: 14px; }
        .scf-resolved p { margin: 0; }
      `}</style>
    </div>
  )
}
