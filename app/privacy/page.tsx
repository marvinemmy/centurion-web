import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy — Marcus Vance',
  description: 'How Marcus Vance / Lucky North Star LLC collects, uses, and protects your personal data.',
}

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">LEGAL — PRIVACY</span>
          <h1>Privacy<br /><em className="grad-text">Policy.</em></h1>
          <p>Last updated: May 2026</p>
        </div>
      </section>

      <section className="legal-section">
        <div className="container">
          <div className="legal-body">
            <h2>1. Data Controller</h2>
            <p>Lucky North Star LLC operates this website and related services under the brand Marcus Vance. For any privacy-related inquiries, contact us via the <Link href="/contact">contact page</Link>.</p>

            <h2>2. Data We Collect</h2>
            <p>We collect information you provide directly (name, email, payment data during purchase), data generated through your use of our platform (course progress, login activity), and technical data (IP address, browser type, cookies).</p>

            <h2>3. How We Use Your Data</h2>
            <p>Your data is used to process orders, provide course access, send transactional emails, improve our platform, and comply with legal obligations. We do not sell your personal data to third parties.</p>

            <h2>4. Data Retention</h2>
            <p>We retain your account data for as long as your account is active or as needed to provide services. Payment records are kept as required by applicable law.</p>

            <h2>5. Cookies</h2>
            <p>We use essential cookies for authentication and session management, and optional analytics cookies to understand usage patterns. You can disable non-essential cookies in your browser settings.</p>

            <h2>6. Your Rights</h2>
            <p>You have the right to access, correct, or delete your personal data. You may also request data portability or object to processing. Submit requests via our <Link href="/contact">contact page</Link>.</p>

            <h2>7. Referral Programme — Data Handling</h2>
            <p>Our affiliate referral programme processes personal data as follows:</p>
            <ul>
              <li><strong>Recipient email addresses</strong> submitted via the invite module are immediately converted to a one-way SHA-256 hash before storage. The plain-text email address is used solely to send a single transactional invitation email and is never stored in our database.</li>
              <li><strong>First name</strong> (if provided voluntarily by the sender) is stored temporarily to personalise the invitation email. This data is automatically purged 30 days after the invitation is sent.</li>
              <li><strong>Unsubscribe / opt-out</strong> requests are honoured immediately and permanently. The hashed email is added to an irrevocable blocklist ensuring no future invitations are sent. To exercise this right, click the unsubscribe link in any invitation email or <Link href="/contact">contact us directly</Link>.</li>
              <li><strong>Invitation metadata</strong> (hashed recipient, send timestamp, delivery status) is retained for up to 12 months for compliance and abuse-prevention purposes, then deleted.</li>
              <li><strong>OAuth contact access</strong>: If you connect Google or Microsoft contacts to import potential invitees, we request read-only access for the duration of the import only. We do not store OAuth tokens beyond the session, and we do not retain the full contact list — only the addresses you individually select to invite.</li>
              <li><strong>Referral click tracking</strong>: When someone follows your referral link, we record the visit with a hashed IP address and set a 90-day tracking cookie solely to attribute a subsequent purchase to your referral code. No personal data is shared with you about who clicked your link.</li>
            </ul>
            <p>The legal basis for this processing is our legitimate interest in operating the affiliate programme (Article 6(1)(f) GDPR) and, for recipients in the EU/EEA, your (the inviting user's) representation that you have a pre-existing personal relationship with the recipient.</p>

            <h2>8. Third-Party Services</h2>
            <p>We share data with trusted third party processors including payment gateways (Stripe), affiliate payout services (Wise), email delivery services (Resend), and analytics providers. These third party service providers are contractually bound to protect your data and may not use it for any other purpose.</p>

            <h2>9. California Privacy Rights (CCPA)</h2>
            <p>If you are a California resident, you have the following rights under the California Consumer Privacy Act (CCPA):</p>
            <ul>
              <li><strong>Right to Know:</strong> You may request information about the categories and specific pieces of personal data we have collected about you, the sources, our business purposes for collecting it, and the categories of third parties with whom we share it.</li>
              <li><strong>Right to Delete:</strong> You may request deletion of your personal data, subject to certain exceptions.</li>
              <li><strong>Right to Opt-Out:</strong> We do not sell your personal data to third parties. You may still submit an opt-out request via our <Link href="/contact">contact page</Link>.</li>
              <li><strong>Right to Non-Discrimination:</strong> We will not discriminate against you for exercising your CCPA rights.</li>
            </ul>
            <p>To exercise your California privacy rights, contact us via the <Link href="/contact">contact page</Link>. We will respond within 45 days as required by California law.</p>

            <h2>10. Contact</h2>
            <p>For any privacy questions, <Link href="/contact">contact our team</Link> and we will respond within 30 days.</p>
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
