import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Refund Policy — Marcus Vance',
  description: '30-day money-back guarantee on the Lifetime Access plan. Conditions apply — refund not available if more than 5 courses have been accessed.',
}

export default function RefundPage() {
  return (
    <>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">LEGAL — REFUNDS</span>
          <h1>Refund<br /><em className="grad-text">Policy.</em></h1>
          <p>Last updated: May 2026</p>
        </div>
      </section>

      <section className="legal-section">
        <div className="container">
          <div className="legal-body">
            <h2>30-Day Money-Back Guarantee</h2>
            <p>We stand fully behind the quality of our content. If you are not satisfied with your <strong>Lifetime Access</strong> purchase, you may request a full refund within 30 calendar days of the transaction date.</p>
            <p>This guarantee applies exclusively to the <strong>Lifetime Access plan</strong>. Monthly subscriptions are not eligible for refunds — subscribers may cancel at any time and retain access until the end of the paid period.</p>

            <h2>Consumption Threshold — Refund Ineligibility</h2>
            <p>The 30-day guarantee exists to protect buyers who genuinely found the content unsuitable. It is not intended for users who have substantially consumed the catalogue.</p>
            <p><strong>A refund request will not be approved if the account has accessed or unlocked more than 5 courses during the 30-day guarantee window.</strong> Accessing more than 5 courses constitutes significant consumption of the product. In such cases, the purchase is considered final and no refund will be issued.</p>
            <p>Course access is tracked automatically at the account level. Our support team reviews access history before processing any refund request.</p>

            <h2>How to Request a Refund — Self-Service</h2>
            <p>No need to contact support. If you are eligible, a <strong>refund button appears automatically in your dashboard</strong>:</p>
            <p>
              1. Log in to your account at <Link href="/dashboard/billing">/dashboard/billing</Link>.<br />
              2. Under <strong>Current Plan</strong>, you will see a row displaying your days remaining and courses accessed.<br />
              3. Click <strong>"Request refund"</strong>, confirm the dialog, and the refund fires instantly to your original payment method.<br />
              4. Your access is revoked immediately upon confirmation.
            </p>
            <p>If the button is not visible, one of the following conditions applies: the 30-day window has expired, you have accessed more than 5 courses, or your plan is not eligible. In these cases, the refund is not available. If you believe there is an error, <Link href="/contact">contact support</Link> with your order email.</p>

            <h2>Eligible Purchases</h2>
            <p>The 30-day guarantee applies to the Lifetime Access plan only, subject to the consumption threshold above. It does not apply to monthly subscriptions, promotional pricing, or purchases made under special discount offers unless explicitly stated.</p>

            <h2>Refund Method</h2>
            <p>Approved refunds are issued to the original payment method (credit card, Stripe, or bank transfer). Processing time depends on your bank or payment provider and may take 5–10 business days to appear.</p>

            <h2>After a Refund</h2>
            <p>Upon processing a refund, all access to the platform and its content will be revoked immediately. Refunded accounts are not eligible for re-purchase under promotional conditions.</p>

            <h2>Questions</h2>
            <p>For any refund-related questions, <Link href="/contact">contact us</Link> and our team will respond within 24 business hours.</p>
          </div>
        </div>
      </section>

      <style>{`
        .legal-hero { padding-bottom: 40px; }
        .legal-hero h1 { font-size:clamp(40px,6vw,80px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:16px 0 12px; }
        .legal-hero p { font-size:13px;color:var(--muted); }
        .legal-section { padding:40px 0 120px; }
        .legal-body { max-width:700px; }
        .legal-body h2 { font-family:var(--H);font-size:18px;font-weight:800;margin:40px 0 12px;letter-spacing:-.02em; }
        .legal-body p { font-size:15px;color:var(--muted);line-height:1.8;margin-bottom:8px; }
        .legal-body a { color:var(--gold2);text-decoration:underline;text-decoration-color:rgba(232,184,75,.3); }
      `}</style>
    </>
  )
}
