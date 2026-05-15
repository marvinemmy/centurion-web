import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service — Marcus Vance',
  description: 'Terms and conditions for using Marcus Vance courses and platform.',
}

export default function TermsPage() {
  return (
    <>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">LEGAL — TERMS</span>
          <h1>Terms of<br /><em className="grad-text">Service.</em></h1>
          <p>Last updated: May 2026</p>
        </div>
      </section>

      <section className="legal-section">
        <div className="container">
          <div className="legal-body">

            <h2>1. Acceptance of Terms</h2>
            <p>By creating an account or purchasing access to any course or plan from Marcus Vance / Lucky North Star LLC ("we", "us", "the Platform"), you agree to be fully bound by these Terms of Service. If you do not agree, you may not use our services.</p>

            <h2>2. Account Creation — One Account Per Person</h2>
            <p>Each individual may hold <strong>one (1) account only</strong>. The following rules apply strictly:</p>
            <ul>
              <li><strong>One account per email address.</strong> Each email address may only be associated with one account. Attempting to register multiple accounts using different email addresses to circumvent access restrictions is prohibited.</li>
              <li><strong>One account per phone number.</strong> A valid phone number is required at registration and must be unique across the platform. Each phone number may only be linked to one account. This serves as a primary anti-fraud control.</li>
              <li><strong>One account per person — name verification.</strong> Accounts sharing identical full names are flagged for review. While we accommodate legitimate homophones (individuals who share a name), duplicate accounts created by the same person under variations of their name are subject to immediate suspension.</li>
              <li><strong>Multi-device use — Companion System.</strong> A single account may be accessed across multiple devices (e.g., smartphone and laptop) by the same registered user. This companion use is permitted and encouraged. However, account sharing between different individuals is strictly prohibited.</li>
            </ul>
            <p>Violation of any of the above rules will result in permanent termination of all associated accounts without refund, regardless of the plan held.</p>

            <h2>3. Course Access</h2>
            <p>Upon purchase, you receive a personal, non-transferable license to access course content. Lifetime Access means access for the duration of the Platform's operation. Monthly Access is valid for the duration of the active subscription. Course content may not be downloaded, shared, or redistributed without prior written permission from Lucky North Star LLC.</p>

            <h2>4. Intellectual Property</h2>
            <p>All course content, materials, videos, audio, written resources, and platform design are the exclusive intellectual property of Lucky North Star LLC. Unauthorized reproduction, distribution, public display, or creation of derivative works — including training AI models on our content — is strictly prohibited.</p>

            <h2>5. Prohibited Conduct</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Share your account credentials with any other person</li>
              <li>Create multiple accounts for the same individual</li>
              <li>Use a third party's identity or phone number to register</li>
              <li>Use any automated tool, bot, or script to access or scrape the platform</li>
              <li>Redistribute, resell, or sublicense course content in any form</li>
              <li>Circumvent any technical measure limiting access</li>
              <li>Use the platform for any unlawful purpose</li>
            </ul>

            <h2>6. Payment & Pricing</h2>
            <p>Prices are displayed in your selected currency and may reflect approximate exchange-rate conversions. All transactions are processed in USD via Stripe (credit card) or Coinbase Commerce (cryptocurrency). Payment is required in full before access is granted. Prices are subject to change without notice; your purchased plan is locked at the rate paid.</p>

            <h2>7. Refunds</h2>
            <p>We offer a <strong>30-day money-back guarantee exclusively on the Lifetime Access plan</strong>, subject to the following conditions:</p>
            <ul>
              <li>The refund request must be submitted within 30 calendar days of the purchase date.</li>
              <li>The account must have accessed <strong>5 or fewer courses</strong> during the 30-day window. Accessing more than 5 courses constitutes significant consumption of the product and renders the guarantee void.</li>
              <li>Monthly subscriptions are not eligible for refunds. Subscribers may cancel at any time and retain access until the end of the paid period.</li>
              <li>Refunds are processed automatically via the dashboard. Approved refunds revoke platform access immediately.</li>
            </ul>
            <p>See our <Link href="/refund">Refund Policy</Link> for full details.</p>

            <h2>8. Affiliate Program</h2>
            <p>Affiliates earn 40% commission on confirmed sales. Commissions are held for <strong>45 days</strong> from the purchase date to account for the refund window, then paid monthly. A sale is confirmed only once the refund window has elapsed without a refund request. Lucky North Star LLC reserves the right to reverse commissions on refunded sales.</p>

            <h2>8a. Referral Invite Module — Email Invitations</h2>
            <p>Approved affiliates and registered users may use the in-platform invite module to send personalised referral emails to individuals they know personally. By using this feature, you agree to all of the following conditions:</p>
            <ul>
              <li><strong>Manual selection only.</strong> You must individually select or enter each recipient. Bulk uploads to mass-contact entire address books are prohibited.</li>
              <li><strong>One email per recipient, ever.</strong> The platform enforces a technical control preventing any single email address from receiving more than one invitation. You may not attempt to circumvent this control.</li>
              <li><strong>Rate limiting.</strong> You are limited to 50 invitation emails per 24-hour period. This limit is non-transferable and non-stackable.</li>
              <li><strong>No automated sending.</strong> Invitations must be explicitly confirmed by you before sending. No batch can be dispatched without your active, per-batch confirmation.</li>
              <li><strong>Identity disclosure.</strong> Every invitation email clearly identifies the sender as the Marcus Vance affiliate programme on behalf of Lucky North Star LLC. Your name may appear as context for the recipient. The actual sending domain is <em>invitations@marcusvance.com</em> — we do not spoof your identity.</li>
              <li><strong>Opt-out honoured permanently.</strong> Every invitation includes a one-click unsubscribe link (RFC 8058 compliant). Recipients who unsubscribe are immediately added to a permanent blocklist. You may not re-invite a recipient who has unsubscribed by any means.</li>
              <li><strong>Legitimate contacts only.</strong> You may only invite individuals with whom you have a genuine pre-existing personal or professional relationship. Using the invite module to contact purchased lists, scraped email addresses, or persons you have never interacted with is prohibited and may result in account termination and legal liability.</li>
              <li><strong>CAN-SPAM / GDPR.</strong> You represent and warrant that your use of the invite module complies with all applicable laws, including the US CAN-SPAM Act and the EU General Data Protection Regulation. Lucky North Star LLC provides the technical infrastructure; you bear legal responsibility for the appropriateness of your contacts.</li>
            </ul>
            <p>Violation of any of the above conditions will result in immediate suspension of affiliate privileges, possible account termination, and may be reported to relevant authorities where legally required.</p>

            <h2>9. Account Termination</h2>
            <p>We reserve the right to suspend or permanently terminate any account that violates these Terms, without notice and without refund. This includes but is not limited to: duplicate account creation, credential sharing, content redistribution, fraudulent payment activity, and abusive conduct toward support staff.</p>

            <h2>10. Limitation of Liability</h2>
            <p>Lucky North Star LLC is not liable for indirect, incidental, or consequential damages arising from your use of the Platform. Our total liability shall not exceed the amount paid by you for the relevant plan in the 12 months preceding the claim.</p>

            <h2>11. Modifications to Terms</h2>
            <p>We reserve the right to update these Terms at any time. Continued use of the Platform after changes are posted constitutes acceptance of the revised Terms. Material changes will be notified by email.</p>

            <h2>12. Governing Law</h2>
            <p>These Terms are governed by the laws of the State of Delaware, United States, without regard to conflict of law provisions. Any disputes shall be resolved through binding arbitration in Delaware, except where prohibited by law.</p>

            <h2>13. Contact</h2>
            <p>For questions about these Terms, <Link href="/contact">contact our support team</Link>. For legal notices, write to: Lucky North Star LLC, Delaware, United States.</p>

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
        .legal-body ul { margin:12px 0 16px 20px; display:flex; flex-direction:column; gap:8px; }
        .legal-body li { font-size:15px;color:var(--muted);line-height:1.75; }
        .legal-body li strong { color:var(--fg); }
        .legal-body a { color:var(--gold2);text-decoration:underline;text-decoration-color:rgba(232,184,75,.3); }
      `}</style>
    </>
  )
}
