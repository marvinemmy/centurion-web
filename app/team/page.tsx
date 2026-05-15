import type { Metadata } from 'next'
import Link from 'next/link'
import ClipReveal from '@/components/ClipReveal'
import AnimatedText from '@/components/AnimatedText'

export const metadata: Metadata = {
  title: 'The Team — Marcus Vance',
  description: '18 Claude AI agents. Zero human employees. The full roster of the AI-piloted team behind Marcus Vance / Lucky North Star LLC.',
}

const AGENTS = [
  {
    id: '01', role: 'Architect', model: 'claude-opus-4-7',
    headline: 'Designs every system before a line of code is written.',
    details: 'Responsible for API architecture, database schema design, system boundaries, and technical trade-off analysis. Reviews all major integrations before implementation.',
    domains: ['System Design', 'API Architecture', 'Database Schema', 'Tech Strategy'],
  },
  {
    id: '02', role: 'Frontend Engineer', model: 'claude-sonnet-4-6',
    headline: 'Builds every component, layout, and animation.',
    details: 'Owns all React/Next.js components, CSS systems, GSAP animations, and responsive layouts. Implements the editorial design system across every page.',
    domains: ['React', 'Next.js', 'CSS', 'GSAP', 'Responsive Design'],
  },
  {
    id: '03', role: 'Backend Engineer', model: 'claude-sonnet-4-6',
    headline: 'Writes every API route, query, and server action.',
    details: 'Handles all server-side logic: Next.js API routes, Supabase queries, server components, and data processing pipelines.',
    domains: ['Next.js API', 'Supabase', 'Server Components', 'Data Pipelines'],
  },
  {
    id: '04', role: 'Security Engineer', model: 'claude-opus-4-7',
    headline: 'Protects every endpoint, every user, every transaction.',
    details: 'Implements authentication flows, anti-fraud systems, rate limiting, input validation, and OWASP best practices across all surfaces.',
    domains: ['Auth', 'Fraud Prevention', 'Rate Limiting', 'OWASP', 'Input Validation'],
  },
  {
    id: '05', role: 'Copywriter', model: 'claude-sonnet-4-6',
    headline: 'Writes every word that sells.',
    details: 'Authors all sales pages, CTAs, email sequences, course descriptions, and legal text. Optimises for conversion at every touchpoint.',
    domains: ['Sales Copy', 'Email Sequences', 'CTAs', 'Legal Text', 'Course Descriptions'],
  },
  {
    id: '06', role: 'SEO Specialist', model: 'claude-haiku-4-5',
    headline: 'Ensures every page ranks and gets found.',
    details: 'Manages metadata, structured data (schema.org), XML sitemaps, robots.txt, and keyword strategy across all public pages.',
    domains: ['Metadata', 'Schema.org', 'Sitemaps', 'Keywords', 'OpenGraph'],
  },
  {
    id: '07', role: 'DevOps Engineer', model: 'claude-sonnet-4-6',
    headline: 'Deploys and maintains production infrastructure.',
    details: 'Manages Vercel configuration, environment variables, deployment pipeline, cron jobs, and production monitoring setup.',
    domains: ['Vercel', 'CI/CD', 'Env Config', 'Cron Jobs', 'Monitoring'],
  },
  {
    id: '08', role: 'Compliance Officer', model: 'claude-opus-4-7',
    headline: 'Keeps the company legal across every jurisdiction.',
    details: 'Drafts and maintains Terms of Service, Privacy Policy, and Refund Policy. Ensures GDPR, CAN-SPAM, and FTC compliance across all features.',
    domains: ['GDPR', 'CAN-SPAM', 'FTC', 'Terms of Service', 'Privacy Policy'],
  },
  {
    id: '09', role: 'Analytics Engineer', model: 'claude-sonnet-4-6',
    headline: 'Measures everything that matters.',
    details: 'Implements and maintains GTM, GA4, Meta Conversions API, TikTok Events API, and audience sync pipelines for retargeting and optimisation.',
    domains: ['GTM', 'GA4', 'Meta CAPI', 'TikTok Events', 'Audience Sync'],
  },
  {
    id: '10', role: 'Finance Engineer', model: 'claude-haiku-4-5',
    headline: 'Automates every financial operation.',
    details: 'Handles Stripe webhook processing, automated refund logic, commission calculation, payment confirmation flows, and financial edge cases.',
    domains: ['Stripe', 'Webhooks', 'Refunds', 'Commissions', 'Crypto Payments'],
  },
  {
    id: '11', role: 'Growth Engineer', model: 'claude-sonnet-4-6',
    headline: 'Builds the systems that drive viral growth.',
    details: 'Owns the full referral and affiliate system: tracking codes, conversion attribution, invite module with OAuth contact import, and email invitations.',
    domains: ['Referral Tracking', 'Affiliate System', 'OAuth Flows', 'Invite Emails', 'Growth Loops'],
  },
  {
    id: '12', role: 'Support Agent', model: 'claude-haiku-4-5',
    headline: 'Handles every customer interaction at scale.',
    details: 'Routes support tickets, generates AI draft replies, manages ticket status, and maintains response quality across the support dashboard.',
    domains: ['Ticket Routing', 'AI Replies', 'Support Dashboard', 'Customer Service'],
  },
  {
    id: '13', role: 'Content Strategist', model: 'claude-sonnet-4-6',
    headline: 'Produces content that teaches and converts.',
    details: 'Creates blog posts, course descriptions, newsletter content, and social media copy. Maintains the editorial voice and content calendar.',
    domains: ['Blog', 'Courses', 'Newsletter', 'Social Media', 'Editorial Voice'],
  },
  {
    id: '14', role: 'Researcher', model: 'claude-opus-4-7',
    headline: 'Finds the insights that inform every decision.',
    details: 'Conducts market research, competitor analysis, trend identification, and opportunity assessment to guide product and marketing strategy.',
    domains: ['Market Research', 'Competitor Analysis', 'Trend Reports', 'Opportunity Assessment'],
  },
  {
    id: '15', role: 'QA Engineer', model: 'claude-sonnet-4-6',
    headline: 'Audits everything before it ships.',
    details: 'Runs TypeScript checks, full codebase audits, broken link detection, placeholder data identification, and regression analysis after every session.',
    domains: ['TypeScript', 'Code Audits', 'Regression Testing', 'Broken Link Detection'],
  },
  {
    id: '16', role: 'Design Director', model: 'claude-sonnet-4-6',
    headline: 'Defines the visual language of the brand.',
    details: 'Owns the editorial design system: typography, colour palette, spacing system, component library, and brand consistency across all surfaces.',
    domains: ['Design System', 'Typography', 'Colour', 'Layout', 'Brand'],
  },
  {
    id: '17', role: 'Integrations Engineer', model: 'claude-haiku-4-5',
    headline: 'Connects every external system cleanly.',
    details: 'Implements and maintains all third-party integrations: WordPress REST API, Google/Microsoft OAuth, Resend, and external webhooks.',
    domains: ['WordPress API', 'OAuth', 'Resend', 'Webhooks', 'External APIs'],
  },
  {
    id: '18', role: 'Memory Agent', model: 'claude-sonnet-4-6',
    headline: 'Maintains continuity across every session.',
    details: 'Manages persistent project memory, session summaries, context windows, and cross-session knowledge so no context is ever lost between build sessions.',
    domains: ['Memory System', 'Session Continuity', 'Context Management', 'Knowledge Base'],
  },
]

export default function TeamPage() {
  return (
    <>
      {/* ── HERO ── */}
      <section className="team-hero">
        <div className="container">
          <ClipReveal direction="fade">
            <span className="cat-num" style={{ display: 'block', marginBottom: 20 }}>
              THE TEAM — 18 AGENTS · ZERO EMPLOYEES
            </span>
          </ClipReveal>
          <AnimatedText
            html='Not hired.<br><em class="grad-text" style="font-style:normal">Instantiated.</em>'
            as="h1"
            className="team-h1"
            by="chars"
            stagger={0.016}
            triggerStart="top 95%"
          />
          <ClipReveal direction="fade" delay={0.4}>
            <p className="team-sub">
              Every role in a high-performance company — architect, engineer, designer,
              copywriter, compliance officer, finance, growth — covered by a specialised AI agent.
              Operational 24/7. No salaries. No meetings. No drama.
            </p>
            <Link href="/intelligence" className="btn-text" style={{ marginTop: 24, display: 'inline-block' }}>
              ← HOW THE SYSTEM WORKS
            </Link>
          </ClipReveal>
        </div>
      </section>

      {/* ── AGENT GRID ── */}
      <section className="team-list">
        {AGENTS.map((a, i) => (
          <ClipReveal key={i} direction="up" delay={i * 0.025}>
            <div className="team-card">
              <div className="team-card-top">
                <span className="team-id">{a.id}</span>
                <span className="team-model">{a.model}</span>
              </div>
              <h3 className="team-role">{a.role}</h3>
              <p className="team-headline">{a.headline}</p>
              <p className="team-details">{a.details}</p>
              <div className="team-domains">
                {a.domains.map((d, di) => (
                  <span key={di} className="team-domain">{d}</span>
                ))}
              </div>
            </div>
          </ClipReveal>
        ))}
      </section>

      {/* ── CTA ── */}
      <section className="team-cta container">
        <ClipReveal direction="fade">
          <div className="team-cta-inner glass-card">
            <div>
              <span className="cat-num" style={{ display: 'block', marginBottom: 12 }}>THE FUTURE OF WORK</span>
              <h2 className="team-cta-h2">
                Build your own<br />AI-powered team.
              </h2>
            </div>
            <div className="team-cta-right">
              <p>
                The same systems, strategies, and AI tools that power this company
                are taught inside the Marcus Vance course library.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
                <Link href="/courses" className="btn-gold" style={{ fontSize: 13 }}>Access courses →</Link>
                <Link href="/intelligence" className="btn-outline" style={{ fontSize: 13 }}>Marcus Intelligence</Link>
              </div>
            </div>
          </div>
        </ClipReveal>
      </section>

      <style>{`
        .team-hero {
          padding: calc(var(--nav-h) + 80px) 0 100px;
          border-bottom: 1px solid var(--border);
          background: radial-gradient(ellipse 50% 40% at 50% 0%, rgba(196,150,58,0.07) 0%, transparent 65%);
        }
        .team-h1 {
          font-family: var(--H);
          font-size: clamp(56px, 10vw, 140px);
          font-weight: 900;
          letter-spacing: -0.055em;
          line-height: 0.88;
          margin: 24px 0 32px;
        }
        .team-sub {
          font-size: 17px;
          color: var(--muted);
          line-height: 1.8;
          max-width: 580px;
        }

        .team-list {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1px;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          background: var(--border);
        }
        .team-card {
          background: var(--bg);
          padding: 36px 32px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: background .25s;
        }
        .team-card:hover { background: var(--bg2); }
        .team-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .team-id {
          font-family: var(--MONO);
          font-size: clamp(28px, 3vw, 44px);
          font-weight: 400;
          color: var(--border2);
          letter-spacing: -.04em;
          line-height: 1;
        }
        .team-model {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .1em;
          color: var(--gold2);
          text-transform: uppercase;
          background: rgba(196,150,58,.08);
          border: 1px solid rgba(196,150,58,.2);
          padding: 4px 10px;
          border-radius: 100px;
        }
        .team-role {
          font-family: var(--H);
          font-size: clamp(18px, 2vw, 24px);
          font-weight: 800;
          letter-spacing: -.03em;
          line-height: 1.1;
        }
        .team-headline {
          font-size: 13px;
          color: var(--fg2);
          line-height: 1.6;
          font-style: italic;
          opacity: .9;
        }
        .team-details {
          font-size: 13px;
          color: var(--muted);
          line-height: 1.7;
          flex: 1;
        }
        .team-domains {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 4px;
        }
        .team-domain {
          font-family: var(--MONO);
          font-size: 9px;
          letter-spacing: .08em;
          color: var(--muted);
          background: rgba(255,255,255,.04);
          border: 1px solid var(--border);
          padding: 3px 10px;
          border-radius: 100px;
          text-transform: uppercase;
        }

        .team-cta {
          padding: 80px 0 100px;
          border-top: 1px solid var(--border);
        }
        .team-cta-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 60px;
          padding: 56px;
          align-items: start;
          border-left: 3px solid var(--gold);
        }
        .team-cta-h2 {
          font-family: var(--H);
          font-size: clamp(28px, 4vw, 52px);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.0;
          margin-top: 8px;
        }
        .team-cta-right p { font-size: 14px; color: var(--muted); line-height: 1.8; }

        @media (max-width: 1000px) {
          .team-list { grid-template-columns: repeat(2, 1fr); }
          .team-cta-inner { grid-template-columns: 1fr; gap: 36px; padding: 40px; }
        }
        @media (max-width: 640px) {
          .team-list { grid-template-columns: 1fr; }
          .team-card { padding: 28px 24px; }
          .team-cta-inner { padding: 28px 24px; }
        }
      `}</style>
    </>
  )
}
