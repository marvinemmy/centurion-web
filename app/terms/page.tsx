import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service — Marcus Vance',
  description: 'Terms and conditions governing your use of the Marcus Vance platform and courses operated by Lucky North Star LLC.',
}

export default function TermsPage() {
  return (
    <>
      <section className="page-hero legal-hero">
        <div className="container">
          <span className="eyebrow">LEGAL — TERMS</span>
          <h1>Terms of<br /><em className="grad-text">Service.</em></h1>
          <p>Last updated: May 2026 &nbsp;·&nbsp; Effective immediately upon account creation or purchase</p>
        </div>
      </section>

      <section className="legal-section">
        <div className="container">
          <div className="legal-body">

            <p className="intro-note">These Terms of Service ("Terms") constitute a legally binding agreement between you ("User", "you") and Lucky North Star LLC, a Wyoming limited liability company ("Lucky North Star LLC", "we", "us", "Company"), operating the online education platform accessible at <strong>marcusvance.com</strong> ("Platform"). By registering, purchasing, or using the Platform in any manner, you accept these Terms in full. <strong>If you do not agree, do not use the Platform.</strong></p>

            {/* ─────────────────────────────── 1 ─────────────────────────────── */}
            <h2>1. Acceptance of Terms</h2>
            <p>By creating an account, completing a purchase, or accessing any content on the Platform, you represent that: (a) you are at least 18 years of age, or at least the age of majority in your jurisdiction; (b) you have the legal capacity to enter into a binding agreement; and (c) your use of the Platform does not violate any applicable law or regulation. Use of the Platform by individuals under 18 is strictly prohibited without verifiable parental or guardian consent submitted in writing to support@marcusvance.com prior to registration.</p>

            {/* ─────────────────────────────── 2 ─────────────────────────────── */}
            <h2>2. Account Creation — One Account Per Person</h2>
            <p>Each individual may hold <strong>one (1) account only</strong>. The following rules apply strictly and without exception:</p>
            <ul>
              <li><strong>One account per email address.</strong> Each email address may only be associated with one account. Creating multiple accounts under different email addresses to circumvent access restrictions or refund limits is prohibited.</li>
              <li><strong>One account per phone number.</strong> A valid, non-VoIP phone number is required at registration and must be unique across the Platform. Each phone number may be linked to only one account and serves as a primary anti-fraud control.</li>
              <li><strong>One account per person — identity verification.</strong> Accounts sharing identical or substantially similar names are flagged for review. Duplicate accounts created by the same individual — including under name variations, aliases, or maiden names — are subject to immediate suspension.</li>
              <li><strong>Multi-device use — Companion Access.</strong> A single account may be accessed across multiple devices (e.g., smartphone, tablet, laptop) by the same registered user. This companion use is permitted. Account sharing between two or more different individuals, regardless of relationship, is strictly and permanently prohibited.</li>
            </ul>
            <p>Violation of any rule in this Section will result in permanent termination of all associated accounts without refund, regardless of plan type or purchase date.</p>

            {/* ─────────────────────────────── 3 ─────────────────────────────── */}
            <h2>3. Course Access & Licenses</h2>
            <p>Upon confirmed payment, you receive a personal, non-exclusive, non-transferable, non-sublicensable license to access the purchased course content solely for your own private educational use. This license does not convey ownership of any intellectual property.</p>
            <ul>
              <li><strong>Lifetime Access</strong> means access for as long as the Platform remains commercially operational. Lucky North Star LLC will use commercially reasonable efforts to maintain the Platform. In the event of a planned shutdown, users with active Lifetime Access will receive at least 90 days' written notice. No further refund obligation arises beyond that notice period.</li>
              <li><strong>Monthly / Subscription Access</strong> is valid for the duration of the active, paid subscription period only. Access terminates on the date of cancellation or failed renewal.</li>
              <li>Course content, including videos, audio, transcripts, PDFs, and supplemental materials, may not be downloaded (unless an explicit download feature is provided), screen-recorded, shared, republished, or redistributed in any form without prior written authorization from Lucky North Star LLC.</li>
            </ul>

            {/* ─────────────────────────────── 4 ─────────────────────────────── */}
            <h2>4. Subscription Auto-Renewal</h2>
            <p>Monthly subscription plans auto-renew at the end of each billing cycle using the payment method on file. By subscribing, you authorize Lucky North Star LLC to charge your selected payment method on a recurring basis until you cancel. Cancellation must be completed through your account dashboard before the next renewal date; cancellation requests received after the renewal date will take effect at the end of the then-current paid period. Lucky North Star LLC is not obligated to issue prorated refunds for unused days on a cancelled subscription.</p>

            {/* ─────────────────────────────── 5 ─────────────────────────────── */}
            <h2>5. Intellectual Property</h2>
            <p>All Platform content — including but not limited to course videos, audio recordings, written materials, slides, graphics, brand assets, software, and platform architecture — is the exclusive intellectual property of Lucky North Star LLC or its licensed contributors, protected under United States copyright law and applicable international treaties. Unauthorized reproduction, distribution, public performance, derivative creation, or use of Platform content to train, fine-tune, or prompt artificial intelligence systems is strictly prohibited and constitutes copyright infringement. Violation may result in civil litigation and criminal prosecution to the fullest extent permitted by law.</p>

            {/* ─────────────────────────────── 6 ─────────────────────────────── */}
            <h2>6. Prohibited Conduct</h2>
            <p>You agree not to, and agree not to facilitate any third party to:</p>
            <ul>
              <li>Share, sell, rent, or transfer account credentials to any other person</li>
              <li>Create multiple accounts for the same individual</li>
              <li>Use a third party's identity, payment method, or phone number to register</li>
              <li>Use automated tools, bots, crawlers, or scripts to access, scrape, or index Platform content</li>
              <li>Redistribute, resell, sublicense, or publish course content in any medium or format</li>
              <li>Circumvent, disable, or attempt to bypass any technical protection measure on the Platform</li>
              <li>Use the Platform for any purpose that violates applicable law or regulation in your jurisdiction or ours</li>
              <li>Upload, transmit, or distribute malware, harmful code, or unsolicited communications through Platform features</li>
              <li>Engage in abusive, harassing, defamatory, or threatening conduct toward Company staff, affiliates, or other users</li>
              <li>Use Platform content to build a competing product or service without express written consent</li>
            </ul>
            <p>Lucky North Star LLC reserves the right to take any legal action available to it against users who violate this Section, including referral to law enforcement authorities.</p>

            {/* ─────────────────────────────── 7 ─────────────────────────────── */}
            <h2>7. Payment & Pricing</h2>
            <p>All purchases are subject to the following conditions:</p>
            <ul>
              <li><strong>Currency.</strong> Prices are displayed in your selected currency for informational purposes. All transactions are settled in US Dollars (USD). Currency conversion rates are approximate and may fluctuate; Lucky North Star LLC bears no responsibility for exchange-rate differences applied by your bank or payment processor.</li>
              <li><strong>Payment Processors.</strong> Payments are processed exclusively via Stripe (credit and debit cards) or Coinbase Commerce (cryptocurrency). Lucky North Star LLC does not store card data. By completing a purchase, you also accept the terms of service of the applicable payment processor.</li>
              <li><strong>Full Payment Required.</strong> Access is granted only upon full and confirmed payment. Chargeback filings or payment disputes that Lucky North Star LLC determines to be fraudulent will result in immediate, permanent account termination and may be referred to collection agencies.</li>
              <li><strong>Pricing Changes.</strong> Published prices may change at any time without notice. Your confirmed purchase is locked at the price paid at the time of transaction.</li>
            </ul>

            {/* ─────────────────────────────── 8 ─────────────────────────────── */}
            <h2>8. Taxes & International Transactions</h2>
            <p>Lucky North Star LLC is registered and operated in Delaware, United States. Prices displayed on the Platform are exclusive of any applicable taxes, duties, levies, or government-imposed fees unless expressly stated otherwise.</p>
            <ul>
              <li><strong>US customers.</strong> You are responsible for any applicable state or local sales tax. Where required by law, applicable taxes may be collected at checkout by our payment processor.</li>
              <li><strong>EU / UK customers.</strong> Digital services sold to consumers in the European Union or United Kingdom may be subject to Value Added Tax (VAT) at the applicable local rate. Where legally required, VAT will be collected and remitted. EU and UK consumers retain statutory rights under applicable consumer protection laws to the extent those rights cannot be contractually waived; these Terms operate alongside, not in replacement of, such statutory rights.</li>
              <li><strong>Other international customers.</strong> You are solely responsible for determining and satisfying any import duties, withholding taxes, goods-and-services taxes, or other obligations imposed by your jurisdiction on digital products. Lucky North Star LLC does not guarantee compliance with the laws of every jurisdiction and makes no representation that the Platform or its content is appropriate or available for use in every country. Access from territories where doing so is prohibited by local law is at your own risk.</li>
              <li><strong>Sanctions.</strong> The Platform is not available to individuals or entities in jurisdictions subject to comprehensive US economic sanctions administered by OFAC (including but not limited to Cuba, Iran, North Korea, Russia, Syria, and the Crimea region). By purchasing, you represent that you are not located in, ordinarily resident in, or organized under the laws of any such jurisdiction.</li>
            </ul>

            {/* ─────────────────────────────── 9 ─────────────────────────────── */}
            <h2>9. Refunds</h2>
            <p>We offer a <strong>30-day money-back guarantee exclusively on the Lifetime Access plan</strong>, subject to all of the following conditions:</p>
            <ul>
              <li>The refund request must be submitted within 30 calendar days of the original purchase date.</li>
              <li>The account must have accessed <strong>5 or fewer courses</strong> during the 30-day window. Accessing 6 or more courses constitutes material consumption of the product and renders the guarantee void, without exception.</li>
              <li>Monthly subscriptions are not eligible for refunds under any circumstances. Subscribers may cancel at any time and retain access until the end of the paid billing period.</li>
              <li>Purchases made with cryptocurrency via Coinbase Commerce are not eligible for refunds due to the irreversible nature of blockchain transactions.</li>
              <li>Refunds approved under this policy are processed to the original payment method within 5–10 business days. Platform access is revoked immediately upon approval.</li>
              <li>Lucky North Star LLC reserves the right to deny any refund request it determines in its sole discretion to be abusive, fraudulent, or intended to exploit the guarantee.</li>
            </ul>
            <p>See our <Link href="/refund">Refund Policy</Link> for full procedural details.</p>

            {/* ─────────────────────────────── 10 ─────────────────────────────── */}
            <h2>10. Affiliate Program</h2>
            <p>Every customer who holds an active Marcus Vance account is automatically enrolled in the affiliate program and receives a unique personal referral link. No manual application is required. The following conditions govern all affiliate relationships:</p>
            <ul>
              <li><strong>Commission Rate.</strong> Affiliates earn a 40% commission on the net sale amount (excluding taxes and fees) of every confirmed, non-refunded purchase generated through their unique referral link or code.</li>
              <li><strong>Commission Hold — J+31.</strong> Commissions are placed on hold for 31 calendar days from the date of purchase. This hold period allows the 30-day client refund window to close. Commissions are approved automatically on day 31 if the underlying order has not been refunded or charged back.</li>
              <li><strong>Refunds & Cancellations within 30 days.</strong> If a referred purchase is refunded, cancelled, or charged back within 30 calendar days of the original transaction date, the associated commission is automatically cancelled and removed from the affiliate's balance. No appeal is available for commissions cancelled under this rule.</li>
              <li><strong>Commission Protection after 30 days.</strong> Once 30 calendar days have elapsed from the purchase date without a refund or chargeback, the commission is permanently protected and will not be reversed regardless of any subsequent customer action.</li>
              <li><strong>Active Account Requirement.</strong> Commissions are approved and paid only while the affiliate maintains an active Lucky North Star LLC account in good standing. For monthly subscribers, this means a current, paid subscription; for Lifetime Access holders, the one-time payment must remain non-refunded. If an account is cancelled, suspended, or falls into an unpaid state, pending commissions will not be approved until the account is reinstated. Commissions that remain unapproved for more than 90 days due solely to account inactivity will be permanently forfeited.</li>
              <li><strong>Minimum Payout Threshold.</strong> Commissions are paid only when the affiliate's approved balance reaches or exceeds <strong>USD $50</strong>. Balances below this threshold are carried forward to the next payout cycle.</li>
              <li><strong>Payment Schedule.</strong> Eligible commissions (approved balance ≥ $50, active account, valid banking details on file) are paid automatically on the <strong>1st day of each calendar month</strong> via Wise bank transfer. Lucky North Star LLC does not issue payments by any other method.</li>
              <li><strong>Banking Details.</strong> To receive payment, affiliates must submit valid bank or transfer account details through the secure in-dashboard onboarding form. Lucky North Star LLC will verify and configure the Wise recipient account within 48 hours of submission. Affiliates are responsible for the accuracy of their submitted details. Lucky North Star LLC bears no liability for misdirected payments resulting from incorrect information.</li>
              <li><strong>Prohibited Promotion Methods.</strong> Affiliates may not: (a) bid on "Marcus Vance", "Lucky North Star", or any brand-related keyword in paid search campaigns; (b) use spam, unsolicited mass emails, or robocalls; (c) make false, misleading, or unsubstantiated claims about the Platform or its results; (d) post fake reviews or fabricated testimonials; or (e) use any method that violates applicable law, these Terms, or platform rules.</li>
              <li><strong>FTC & Disclosure Compliance.</strong> Affiliates must clearly and conspicuously disclose their affiliate relationship in all promotional content, in accordance with the US FTC Endorsement Guides (16 CFR Part 255) and equivalent requirements in their jurisdiction. Failure to disclose constitutes a material breach of these Terms.</li>
              <li><strong>Self-Referral Prohibition.</strong> Using your own affiliate link or code to purchase a plan for yourself, or facilitating purchases through your link for individuals who are not genuine new customers, constitutes fraud. Self-referral commissions will be reversed and may result in account termination and legal action.</li>
              <li><strong>Termination for Cause.</strong> Lucky North Star LLC may suspend or permanently terminate affiliate status at any time for cause, including but not limited to fraud, policy violations, or reputational harm. All pending and approved commissions on a terminated account will be forfeited if termination was for cause. Termination for reasons other than cause will result in payment of any approved commissions meeting the minimum threshold at the next scheduled payout date.</li>
            </ul>

            {/* ─────────────────────────────── 11 ─────────────────────────────── */}
            <h2>11. Referral Invite Module — CSV Email Invitations</h2>
            <p>Registered users may use the in-platform invite module to send personalised referral emails to individuals they know personally. The module accepts CSV file uploads using the platform-provided template. By using this feature, you agree to all of the following:</p>
            <ul>
              <li><strong>Legitimate contacts only.</strong> You may only invite individuals with whom you have a genuine, pre-existing personal or professional relationship. Inviting purchased lists, scraped addresses, rented databases, or unknown persons is strictly prohibited and may result in account termination and legal liability.</li>
              <li><strong>CSV template compliance.</strong> Invitations must be submitted using the official CSV template provided in your dashboard (columns: email, firstName). Malformed files or files containing contacts beyond the session limit will be rejected.</li>
              <li><strong>One invitation per recipient, ever.</strong> The platform enforces a technical control preventing any single email address from receiving more than one invitation. You may not circumvent this control by re-uploading the same address under a different name or format.</li>
              <li><strong>Rate limiting.</strong> You are limited to 50 invitation emails per 24-hour period. This limit is non-transferable and non-stackable across accounts.</li>
              <li><strong>No automated sending.</strong> Invitations require your explicit per-batch confirmation before dispatch. No batch may be sent without active human confirmation.</li>
              <li><strong>Identity disclosure.</strong> Every invitation email clearly identifies the sender as the Marcus Vance affiliate programme on behalf of Lucky North Star LLC. The sending domain is <em>invitations@marcusvance.com</em>. We do not spoof your identity.</li>
              <li><strong>Opt-out honoured permanently.</strong> Every invitation includes a one-click unsubscribe link (RFC 8058 compliant). Recipients who unsubscribe are immediately added to a permanent blocklist. Re-inviting an unsubscribed recipient by any means is prohibited.</li>
              <li><strong>Legal compliance.</strong> You represent and warrant that your use of the invite module complies with all applicable laws, including the US CAN-SPAM Act, EU GDPR, Canada's CASL, and any other applicable anti-spam legislation. Lucky North Star LLC provides the technical infrastructure; you bear full legal responsibility for the appropriateness of your contact list.</li>
            </ul>
            <p>Violation of any condition in this Section will result in immediate suspension of affiliate privileges, possible account termination, and may be reported to relevant regulatory authorities.</p>

            {/* ─────────────────────────────── 12 ─────────────────────────────── */}
            <h2>12. No Earnings Guarantee — Educational Disclaimer</h2>
            <p>The Platform provides educational content for informational and skill-development purposes only. Lucky North Star LLC makes no representation, warranty, or guarantee that you will achieve any specific financial result, income level, business outcome, or career outcome from completing any course or program on the Platform. Any income figures, case studies, or testimonials displayed on the Platform represent individual results that are not typical and are not a promise of future earnings. Your results will depend on many factors, including but not limited to your level of effort, experience, market conditions, and economic factors beyond our control. You accept full responsibility for your own decisions and results.</p>

            {/* ─────────────────────────────── 13 ─────────────────────────────── */}
            <h2>13. Third-Party Services & Links</h2>
            <p>The Platform may integrate with or link to third-party services, tools, websites, or content providers (including but not limited to Stripe, Coinbase Commerce, YouTube embeds, and analytics providers). Lucky North Star LLC does not endorse, control, or assume responsibility for any third-party content, service, privacy practice, or terms of use. Your use of third-party services is governed by their respective terms and privacy policies. Lucky North Star LLC is not liable for any loss or damage arising from your use of third-party services accessed through or in connection with the Platform.</p>

            {/* ─────────────────────────────── 14 ─────────────────────────────── */}
            <h2>14. Account Suspension & Termination</h2>
            <p>Lucky North Star LLC reserves the right to suspend, restrict, or permanently terminate any account, at any time and without prior notice, for any of the following reasons (non-exhaustive):</p>
            <ul>
              <li>Violation of any provision of these Terms</li>
              <li>Duplicate account creation or credential sharing</li>
              <li>Content redistribution or intellectual property infringement</li>
              <li>Fraudulent payment activity or chargebacks determined to be in bad faith</li>
              <li>Abusive conduct toward Company staff, affiliates, or other users</li>
              <li>Any activity that exposes Lucky North Star LLC to legal liability or reputational harm</li>
            </ul>
            <p>Termination for cause carries no entitlement to refund, regardless of plan type or purchase date. Termination does not limit Lucky North Star LLC's right to pursue further legal remedies.</p>

            {/* ─────────────────────────────── 15 ─────────────────────────────── */}
            <h2>15. Disclaimer of Warranties</h2>
            <p>THE PLATFORM AND ALL CONTENT ARE PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, OR STATUTORY. TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, LUCKY NORTH STAR LLC EXPRESSLY DISCLAIMS ALL WARRANTIES, INCLUDING BUT NOT LIMITED TO: IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, ACCURACY, COMPLETENESS, OR UNINTERRUPTED ACCESS. LUCKY NORTH STAR LLC DOES NOT WARRANT THAT THE PLATFORM WILL BE ERROR-FREE, SECURE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS. YOU ASSUME ALL RISK ASSOCIATED WITH YOUR USE OF THE PLATFORM.</p>

            {/* ─────────────────────────────── 16 ─────────────────────────────── */}
            <h2>16. Limitation of Liability</h2>
            <p>TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, IN NO EVENT SHALL LUCKY NORTH STAR LLC, ITS OFFICERS, DIRECTORS, EMPLOYEES, AFFILIATES, AGENTS, LICENSORS, OR SERVICE PROVIDERS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING BUT NOT LIMITED TO: LOSS OF PROFITS, LOSS OF DATA, LOSS OF GOODWILL, BUSINESS INTERRUPTION, COST OF SUBSTITUTE GOODS OR SERVICES, OR ANY INTANGIBLE LOSS, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF OR INABILITY TO USE THE PLATFORM OR ITS CONTENT, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.</p>
            <p>IN ALL CASES, LUCKY NORTH STAR LLC'S TOTAL AGGREGATE LIABILITY TO YOU FOR ANY CLAIMS ARISING UNDER OR RELATED TO THESE TERMS SHALL NOT EXCEED THE GREATER OF: (A) THE TOTAL AMOUNT ACTUALLY PAID BY YOU TO LUCKY NORTH STAR LLC IN THE TWELVE (12) MONTHS IMMEDIATELY PRECEDING THE CLAIM; OR (B) ONE HUNDRED US DOLLARS (USD $100).</p>
            <p>SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OR LIMITATION OF CERTAIN WARRANTIES OR LIABILITY, SO CERTAIN LIMITATIONS ABOVE MAY NOT APPLY TO YOU. IN SUCH JURISDICTIONS, OUR LIABILITY SHALL BE LIMITED TO THE GREATEST EXTENT PERMITTED BY APPLICABLE LAW.</p>

            {/* ─────────────────────────────── 17 ─────────────────────────────── */}
            <h2>17. Indemnification</h2>
            <p>You agree to indemnify, defend, and hold harmless Lucky North Star LLC and its officers, directors, employees, affiliates, agents, licensors, and service providers from and against any and all claims, liabilities, damages, judgments, awards, losses, costs, expenses, and fees (including reasonable attorneys' fees) arising out of or relating to: (a) your violation of these Terms; (b) your use of the Platform or any content therein; (c) your violation of any third party's rights, including intellectual property or privacy rights; (d) your violation of any applicable law or regulation; or (e) any content you submit, transmit, or make available through the Platform.</p>

            {/* ─────────────────────────────── 18 ─────────────────────────────── */}
            <h2>18. Privacy & Data Protection</h2>
            <p>Your use of the Platform is subject to our <Link href="/privacy">Privacy Policy</Link>, which is incorporated into these Terms by reference. By using the Platform, you consent to the collection, use, and processing of your personal data as described in the Privacy Policy.</p>
            <ul>
              <li><strong>GDPR (EU/EEA/UK users).</strong> If you are located in the European Economic Area or United Kingdom, you have rights under the General Data Protection Regulation, including rights of access, rectification, erasure, portability, and objection. Requests may be submitted to privacy@marcusvance.com.</li>
              <li><strong>CCPA (California residents).</strong> California residents have rights under the California Consumer Privacy Act, including the right to know, delete, and opt-out of sale. Lucky North Star LLC does not sell personal information.</li>
              <li><strong>Data transfers.</strong> By using the Platform from outside the United States, you acknowledge and consent to the transfer and processing of your personal data in the United States, where data protection laws may differ from those in your country.</li>
            </ul>

            {/* ─────────────────────────────── 19 ─────────────────────────────── */}
            <h2>19. Dispute Resolution — Binding Arbitration</h2>
            <p>PLEASE READ THIS SECTION CAREFULLY. IT AFFECTS YOUR LEGAL RIGHTS.</p>
            <p>Except for claims that qualify for small claims court, all disputes, claims, or controversies arising out of or relating to these Terms or your use of the Platform ("Dispute") shall be resolved exclusively by final, binding arbitration administered by the American Arbitration Association (AAA) under its Consumer Arbitration Rules, seated in Cheyenne, Wyoming, United States, conducted in English.</p>
            <ul>
              <li><strong>Class Action Waiver.</strong> YOU WAIVE ANY RIGHT TO PARTICIPATE IN A CLASS ACTION LAWSUIT OR CLASS-WIDE ARBITRATION. All Disputes must be brought in your individual capacity only. This waiver is a material condition of this agreement. If this waiver is found unenforceable as to a particular claim, that claim must be litigated in court, severed from any arbitration proceeding.</li>
              <li><strong>Opt-Out.</strong> You may opt out of the arbitration agreement within 30 days of first accepting these Terms by sending written notice to: legal@marcusvance.com with subject line "Arbitration Opt-Out". Opting out does not affect any other provision of these Terms.</li>
              <li><strong>EU / UK exception.</strong> Nothing in this Section prevents consumers in the European Union or United Kingdom from bringing claims before their local national courts or alternative dispute resolution bodies where required by mandatory consumer protection law.</li>
            </ul>

            {/* ─────────────────────────────── 20 ─────────────────────────────── */}
            <h2>20. Governing Law</h2>
            <p>These Terms are governed by and construed in accordance with the laws of the State of Wyoming, United States, without regard to its conflict of law provisions. For any matter not subject to arbitration, you irrevocably submit to the exclusive personal jurisdiction and venue of the state and federal courts located in Laramie County, Wyoming. The United Nations Convention on Contracts for the International Sale of Goods does not apply to these Terms.</p>

            {/* ─────────────────────────────── 21 ─────────────────────────────── */}
            <h2>21. Force Majeure</h2>
            <p>Lucky North Star LLC shall not be liable for any failure or delay in performance of its obligations under these Terms to the extent such failure or delay is caused by circumstances beyond its reasonable control, including but not limited to: acts of God, natural disasters, war, terrorism, civil unrest, government action, pandemics, internet outages, cyber-attacks, power failures, or failures of third-party service providers. Lucky North Star LLC will use commercially reasonable efforts to resume normal operations as soon as practicable.</p>

            {/* ─────────────────────────────── 22 ─────────────────────────────── */}
            <h2>22. Modifications to Terms</h2>
            <p>Lucky North Star LLC reserves the right to modify these Terms at any time. When we make material changes, we will notify registered users by email and update the "Last Updated" date at the top of this page at least 14 days before changes take effect. Your continued use of the Platform after the effective date constitutes acceptance of the revised Terms. If you do not agree to the revised Terms, you must cease using the Platform and, if eligible, submit a refund request before the effective date.</p>

            {/* ─────────────────────────────── 23 ─────────────────────────────── */}
            <h2>23. General Provisions</h2>
            <ul>
              <li><strong>Entire Agreement.</strong> These Terms, together with the <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund">Refund Policy</Link>, constitute the entire agreement between you and Lucky North Star LLC with respect to the Platform and supersede all prior or contemporaneous communications, representations, and agreements, whether oral or written.</li>
              <li><strong>Severability.</strong> If any provision of these Terms is held invalid, illegal, or unenforceable by a court of competent jurisdiction, the remaining provisions shall continue in full force and effect. The invalid provision shall be modified to the minimum extent necessary to make it enforceable.</li>
              <li><strong>Waiver.</strong> Failure by Lucky North Star LLC to enforce any right or provision of these Terms shall not constitute a waiver of such right or provision in future instances. No waiver of any breach shall be construed as a waiver of any subsequent breach.</li>
              <li><strong>Assignment.</strong> You may not assign or transfer any rights or obligations under these Terms without our prior written consent. Lucky North Star LLC may freely assign these Terms, in whole or in part, including in connection with a merger, acquisition, or sale of assets, without notice to you.</li>
              <li><strong>No Agency.</strong> Nothing in these Terms creates any agency, partnership, joint venture, employment, or franchise relationship between you and Lucky North Star LLC.</li>
              <li><strong>Headings.</strong> Section headings are for convenience only and shall not affect the interpretation of these Terms.</li>
              <li><strong>Language.</strong> These Terms are drafted in English. Any translation provided is for convenience only; the English version controls in the event of any conflict.</li>
            </ul>

            {/* ─────────────────────────────── 24 ─────────────────────────────── */}
            <h2>24. Contact & Legal Notices</h2>
            <p>For general questions about these Terms, <Link href="/contact">contact our support team</Link>.</p>
            <p>For formal legal notices, send written correspondence to:</p>
            <address>
              Lucky North Star LLC<br />
              Registered Agent — Wyoming, United States
            </address>

          </div>
        </div>
      </section>

      <style>{`
        .legal-hero { padding-bottom: 40px; }
        .legal-hero h1 { font-size:clamp(40px,6vw,80px);font-weight:900;letter-spacing:-0.05em;line-height:0.92;margin:16px 0 12px; }
        .legal-hero p { font-size:13px;color:var(--muted); }
        .legal-section { padding:40px 0 120px; }
        .legal-body { max-width:720px; }
        .legal-body .intro-note { font-size:14px;color:var(--muted);line-height:1.9;padding:20px 24px;border-left:3px solid var(--gold2);background:rgba(232,184,75,.06);border-radius:0 6px 6px 0;margin-bottom:40px; }
        .legal-body h2 { font-family:var(--H);font-size:18px;font-weight:800;margin:48px 0 12px;letter-spacing:-.02em; }
        .legal-body p { font-size:15px;color:var(--muted);line-height:1.8;margin-bottom:8px; }
        .legal-body address { font-size:14px;color:var(--muted);line-height:2;font-style:normal;margin-top:8px;padding:16px 20px;background:rgba(255,255,255,.04);border-radius:8px; }
        .legal-body ul { margin:12px 0 16px 20px;display:flex;flex-direction:column;gap:8px; }
        .legal-body li { font-size:15px;color:var(--muted);line-height:1.75; }
        .legal-body li strong { color:var(--fg); }
        .legal-body a { color:var(--gold2);text-decoration:underline;text-decoration-color:rgba(232,184,75,.3); }
        .legal-body h2:not(:first-of-type) { border-top:1px solid rgba(255,255,255,.06);padding-top:48px; }
      `}</style>
    </>
  )
}
