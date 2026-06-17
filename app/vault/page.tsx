'use client'

import { useState, useEffect, useRef } from 'react'

const PWD = '130465'

const SECTIONS = [
  { id: 'vision',   label: 'VISION',        icon: '◈' },
  { id: 'overview', label: 'SYS.CORE',      icon: '◉' },
  { id: 'web',      label: 'MARCUS.WEB',    icon: '◎' },
  { id: 'app',      label: 'MARCUS.APP',    icon: '✦' },
  { id: 'elise',    label: 'ELISE.CORE',    icon: '◆' },
  { id: 'agents',   label: 'ELISE.AGENTS',  icon: '◇' },
  { id: 'memory',   label: 'P2P.MEMORY',    icon: '⬡' },
  { id: 'server',   label: 'API.SERVER',    icon: '▣' },
  { id: 'infra',    label: 'INFRA.DEPLOY',  icon: '▲' },
  { id: 'security', label: 'SECURITY',      icon: '⬛' },
  { id: 'dataflow', label: 'DATA.FLOW',     icon: '↬' },
]

function formatDate(d: Date) {
  return d.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
}
function formatTime(d: Date) {
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

/* ── Password Gate ────────────────────────────────────────────────────────── */
function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [shake, setShake] = useState(false)
  const [dots, setDots]   = useState<string[]>(Array(6).fill(''))
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  function handleKey(i: number, e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value.replace(/\D/g, '').slice(-1)
    const next = [...dots]
    next[i] = v
    setDots(next)
    if (v && i < 5) inputs.current[i + 1]?.focus()
    if (next.every(c => c !== '')) {
      const code = next.join('')
      if (code === PWD) {
        sessionStorage.setItem('mv_vault', '1')
        onUnlock()
      } else {
        setShake(true)
        setTimeout(() => {
          setShake(false)
          setDots(Array(6).fill(''))
          inputs.current[0]?.focus()
        }, 620)
      }
    }
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !dots[i] && i > 0) inputs.current[i - 1]?.focus()
  }

  return (
    <div className="gate-wrap">
      <div className="gate-grid" aria-hidden />
      <div className="gate-scanline" aria-hidden />
      <div className={`gate-card${shake ? ' gate-shake' : ''}`}>
        <div className="gate-lock">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="8" y="22" width="32" height="22" rx="5" stroke="var(--gold)" strokeWidth="2" fill="none" />
            <path d="M16 22V16a8 8 0 0 1 16 0v6" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" fill="none" />
            <circle cx="24" cy="33" r="3" fill="var(--gold)" />
            <line x1="24" y1="36" x2="24" y2="40" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="gate-label">ACCÈS RESTREINT</p>
        <p className="gate-sub">Entrez le code d&apos;accès à 6 chiffres</p>
        <div className="gate-dots">
          {dots.map((d, i) => (
            <input
              key={i}
              ref={el => { inputs.current[i] = el }}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={e => handleKey(i, e)}
              onKeyDown={e => handleKeyDown(i, e)}
              className="gate-dot-input"
              autoFocus={i === 0}
            />
          ))}
        </div>
        {shake && <p className="gate-error">✗ CODE INCORRECT</p>}
      </div>
      <style>{`
        .gate-wrap {
          position: fixed; inset: 0;
          background: var(--bg);
          display: flex; align-items: center; justify-content: center;
          z-index: 100; overflow: hidden;
        }
        .gate-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(196,150,58,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(196,150,58,.06) 1px, transparent 1px);
          background-size: 48px 48px;
          animation: gridPulse 4s ease-in-out infinite;
        }
        @keyframes gridPulse { 0%,100%{opacity:.6} 50%{opacity:1} }
        .gate-scanline {
          position: absolute; inset: 0;
          background: linear-gradient(transparent 50%, rgba(196,150,58,.03) 50%);
          background-size: 100% 4px;
          pointer-events: none;
          animation: scanMove 8s linear infinite;
        }
        @keyframes scanMove { from{background-position:0 0} to{background-position:0 100vh} }
        .gate-card {
          position: relative;
          background: var(--bg1);
          border: 1px solid rgba(196,150,58,.25);
          border-radius: 20px;
          padding: 56px 40px 48px;
          text-align: center;
          box-shadow: 0 0 60px rgba(196,150,58,.08), 0 0 120px rgba(196,150,58,.04);
          width: 360px;
          max-width: calc(100vw - 32px);
        }
        .gate-card::before {
          content: '';
          position: absolute; inset: -1px;
          border-radius: 20px;
          background: linear-gradient(135deg, rgba(196,150,58,.3) 0%, transparent 50%, rgba(196,150,58,.15) 100%);
          z-index: -1; pointer-events: none;
        }
        @keyframes gateShake {
          0%,100%{transform:translateX(0)}
          15%,45%,75%{transform:translateX(-10px)}
          30%,60%,90%{transform:translateX(10px)}
        }
        .gate-shake { animation: gateShake .6s ease; }
        .gate-lock { margin-bottom: 24px; display: flex; justify-content: center; }
        .gate-lock svg { filter: drop-shadow(0 0 12px rgba(196,150,58,.5)); }
        .gate-label {
          font-family: var(--MONO); font-size: 11px; font-weight: 700;
          letter-spacing: .2em; color: var(--gold); margin-bottom: 8px;
        }
        .gate-sub { font-size: 13px; color: var(--muted); margin-bottom: 32px; }
        .gate-dots { display: flex; gap: 10px; justify-content: center; }
        .gate-dot-input {
          width: 44px; height: 52px;
          background: var(--bg2);
          border: 1px solid var(--border2);
          border-radius: 10px;
          text-align: center;
          font-family: var(--MONO); font-size: 20px; color: var(--gold2);
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }
        .gate-dot-input:focus {
          border-color: var(--gold);
          box-shadow: 0 0 0 3px rgba(196,150,58,.15);
        }
        .gate-error {
          font-family: var(--MONO); font-size: 11px; letter-spacing: .1em;
          color: #e05a5a; margin-top: 20px;
        }
      `}</style>
    </div>
  )
}

/* ── Status Badge ─────────────────────────────────────────────────────────── */
function StatusBadge({ status }: { status: 'online' | 'active' | 'standby' }) {
  const map = { online: '#4ade80', active: 'var(--gold2)', standby: 'var(--muted)' }
  return (
    <span className="status-badge">
      <span className="status-dot" style={{ background: map[status] }} />
      {status.toUpperCase()}
      <style>{`
        .status-badge {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: var(--MONO); font-size: 10px; letter-spacing: .1em;
          padding: 3px 10px; border-radius: 20px;
          background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08);
          color: var(--muted); white-space: nowrap;
        }
        .status-dot {
          width: 6px; height: 6px; border-radius: 50%;
          animation: statusPulse 2s ease-in-out infinite;
          flex-shrink: 0;
        }
        @keyframes statusPulse { 0%,100%{opacity:1} 50%{opacity:.3} }
      `}</style>
    </span>
  )
}

/* ── Code Block ───────────────────────────────────────────────────────────── */
function Code({ children }: { children: string }) {
  return (
    <pre className="v-code">
      <code>{children}</code>
      <style>{`
        .v-code {
          background: var(--bg);
          border: 1px solid var(--border);
          border-left: 3px solid var(--gold);
          border-radius: 8px;
          padding: 16px 20px;
          font-family: var(--MONO); font-size: 12px; color: var(--gold3);
          overflow-x: auto; line-height: 1.7; margin: 12px 0;
          white-space: pre;
        }
      `}</style>
    </pre>
  )
}

/* ── Section Card ─────────────────────────────────────────────────────────── */
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="v-card">
      <p className="v-card-title">{title}</p>
      {children}
      <style>{`
        .v-card {
          background: var(--glass);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 24px;
          margin-bottom: 20px;
        }
        .v-card-title {
          font-family: var(--MONO); font-size: 10px; letter-spacing: .15em;
          color: var(--gold); text-transform: uppercase;
          margin-bottom: 16px; padding-bottom: 10px;
          border-bottom: 1px solid var(--border);
        }
      `}</style>
    </div>
  )
}

/* ── Row ──────────────────────────────────────────────────────────────────── */
function Row({ k, v, highlight }: { k: string; v: string; highlight?: boolean }) {
  return (
    <div className="v-row">
      <span className="v-row-k">{k}</span>
      <span className={`v-row-v${highlight ? ' v-row-gold' : ''}`}>{v}</span>
      <style>{`
        .v-row {
          display: flex; justify-content: space-between; align-items: flex-start;
          padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,.04);
          gap: 16px; flex-wrap: wrap;
        }
        .v-row:last-child { border-bottom: none; }
        .v-row-k {
          font-family: var(--MONO); font-size: 12px; color: var(--muted);
          flex-shrink: 0;
        }
        .v-row-v {
          font-family: var(--MONO); font-size: 12px; color: var(--fg2);
          text-align: right; word-break: break-word;
        }
        .v-row-gold { color: var(--gold2) !important; }
        @media (max-width: 480px) {
          .v-row { flex-direction: column; gap: 4px; }
          .v-row-v { text-align: left; }
        }
      `}</style>
    </div>
  )
}

/* ── Explain Block ────────────────────────────────────────────────────────── */
function Explain({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="explain-block">
      <div className="explain-icon">{icon}</div>
      <div className="explain-body">
        <p className="explain-title">{title}</p>
        <div className="explain-content">{children}</div>
      </div>
      <style>{`
        .explain-block {
          display: flex; gap: 20px;
          background: var(--glass);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 16px;
          align-items: flex-start;
        }
        .explain-icon {
          font-size: 28px; flex-shrink: 0; width: 44px;
          text-align: center; line-height: 1; padding-top: 2px;
        }
        .explain-title {
          font-family: var(--H); font-size: 17px; font-weight: 700;
          color: var(--gold2); margin-bottom: 12px;
        }
        .explain-content {
          font-size: 14px; color: var(--muted); line-height: 1.8;
        }
        .explain-content p { margin-bottom: 8px; }
        .explain-content p:last-child { margin-bottom: 0; }
        .explain-content strong { color: var(--fg); }
        @media (max-width: 600px) {
          .explain-block { flex-direction: column; gap: 12px; }
          .explain-icon { width: auto; text-align: left; }
        }
      `}</style>
    </div>
  )
}

/* ── Flow Step ────────────────────────────────────────────────────────────── */
function FlowStep({ num, label, desc }: { num: string; label: string; desc: string }) {
  return (
    <div className="flow-step">
      <div className="flow-num">{num}</div>
      <div className="flow-text">
        <span className="flow-label">{label}</span>
        <span className="flow-desc">{desc}</span>
      </div>
      <style>{`
        .flow-step {
          display: flex; align-items: flex-start; gap: 16px;
          padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,.04);
        }
        .flow-step:last-child { border-bottom: none; }
        .flow-num {
          font-family: var(--MONO); font-size: 11px; font-weight: 700;
          color: var(--gold); background: rgba(196,150,58,.1);
          border: 1px solid rgba(196,150,58,.2);
          border-radius: 50%; width: 28px; height: 28px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .flow-text { display: flex; flex-direction: column; gap: 3px; }
        .flow-label { font-size: 14px; font-weight: 600; color: var(--fg); }
        .flow-desc { font-size: 13px; color: var(--muted); }
      `}</style>
    </div>
  )
}

/* ── Revenue Card ─────────────────────────────────────────────────────────── */
function RevenueCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="rev-card">
      <span className="rev-icon">{icon}</span>
      <p className="rev-title">{title}</p>
      <p className="rev-desc">{desc}</p>
      <style>{`
        .rev-card {
          background: var(--glass); border: 1px solid var(--border);
          border-radius: 14px; padding: 20px 18px; text-align: center;
        }
        .rev-icon { font-size: 24px; display: block; margin-bottom: 10px; }
        .rev-title {
          font-family: var(--MONO); font-size: 11px; font-weight: 700;
          letter-spacing: .1em; color: var(--gold2); margin-bottom: 8px;
        }
        .rev-desc { font-size: 13px; color: var(--muted); line-height: 1.6; }
      `}</style>
    </div>
  )
}

/* ── Section: Vision ──────────────────────────────────────────────────────── */
function SectionVision() {
  return (
    <div className="v-section">
      <div className="vision-intro">
        <p className="vision-intro-badge">POUR LES NON-INITIÉS</p>
        <h2 className="vision-intro-title">Comprendre Marcus Vance Network</h2>
        <p className="vision-intro-sub">
          Ce document explique l&apos;architecture complète du système — de sa vision jusqu&apos;aux détails techniques —
          pour que n&apos;importe qui puisse comprendre ce que nous construisons et pourquoi.
        </p>
      </div>

      <Explain icon="🌐" title="C'est quoi Marcus Vance Network ?">
        <p>
          Marcus Vance Network (MVN) est une <strong>plateforme d&apos;apprentissage augmentée par l&apos;IA</strong>.
          Elle permet aux utilisateurs d&apos;accéder à <strong>877+ cours de business</strong>, des podcasts, des quizzes
          et un assistant IA personnel — depuis un site web ou une app mobile Android.
        </p>
        <p>
          Ce qui la distingue : chaque élément du système est connecté et intelligent.
          L&apos;IA <strong>Élise</strong> apprend en permanence, les téléphones des utilisateurs
          contribuent à un réseau de calcul distribué, et chaque interaction génère des données
          qui améliorent l&apos;expérience globale.
        </p>
      </Explain>

      <Explain icon="🧱" title="Les 4 piliers du système">
        <div className="pillar-grid">
          {[
            { icon: '🖥️', label: 'Site Web', desc: 'marcusvance.com — cours, podcasts, IA Marcus, paiements Stripe. Propulsé par Next.js sur Vercel.' },
            { icon: '📱', label: 'App Mobile', desc: 'Centurion (Android) — apprentissage offline, mode nœud P2P, synchronisation automatique.' },
            { icon: '🤖', label: 'IA Élise', desc: 'Intelligence centrale — mémoire RAG, agents autonomes, orchestration P2P, fine-tuning continu.' },
            { icon: '⚙️', label: 'Serveur API', desc: 'FastAPI sur Render.com — auth JWT, cours, progression, crédits, analytics, webhooks Stripe.' },
          ].map(p => (
            <div key={p.label} className="pillar-item">
              <span className="pillar-item-icon">{p.icon}</span>
              <strong>{p.label}</strong>
              <span>{p.desc}</span>
            </div>
          ))}
        </div>
      </Explain>

      <Explain icon="⬡" title="Le réseau P2P — La vraie innovation">
        <p>
          Quand un utilisateur active le <strong>mode nœud</strong> dans l&apos;app Centurion,
          son téléphone devient une unité de calcul dans notre réseau distribué.
        </p>
        <p>
          <strong>Comment ça marche ?</strong> Uniquement en WiFi (jamais en données mobiles),
          le serveur envoie de petites tâches au téléphone : analyser du texte, tokeniser des phrases,
          calculer des n-grams… Le téléphone les traite en arrière-plan et renvoie le résultat en quelques millisecondes.
        </p>
        <p>
          <strong>En échange</strong>, l&apos;utilisateur reçoit des <strong>crédits P2P 🪙</strong>
          proportionnels à sa contribution (type d&apos;appareil × temps CPU utilisé).
          Ces crédits débloquent du contenu premium sans payer.
        </p>
        <p>
          <strong>Pour Élise</strong>, ce réseau permet de distribuer ses calculs sur une flotte
          de milliers d&apos;appareils — rendant l&apos;IA plus rapide et scalable sans coûts serveur supplémentaires.
        </p>
      </Explain>

      <Explain icon="🧠" title="Élise — L'IA qui apprend et s'améliore">
        <p>
          Élise n&apos;est pas un simple chatbot. C&apos;est un système d&apos;IA avec une <strong>mémoire persistante</strong>
          (RAG — Retrieval-Augmented Generation) qui se souvient de chaque interaction et contextualise ses réponses.
        </p>
        <div className="how-it-works">
          <FlowStep num="1" label="Vous posez une question" desc="Élise reçoit votre message" />
          <FlowStep num="2" label="Profil analysé" desc="Détecte vos préférences, langue, style de communication" />
          <FlowStep num="3" label="Mémoire RAG consultée" desc="Récupère le contexte pertinent de vos échanges passés" />
          <FlowStep num="4" label="LLM appelé" desc="Groq (ultra-rapide, 8s) → Pollinations → Ollama (fallback local)" />
          <FlowStep num="5" label="Réponse générée" desc="Contextuelle, personnalisée, cohérente avec l'historique" />
          <FlowStep num="6" label="Auto-apprentissage" desc="Lacunes détectées → dataset JSONL → fine-tuning continu" />
        </div>
      </Explain>

      <Explain icon="💰" title="Comment on génère des revenus">
        <div className="rev-grid">
          <RevenueCard icon="💳" title="Abonnements" desc="Mensuel / annuel via Stripe. Accès illimité à tous les cours, podcasts et à l'IA Marcus." />
          <RevenueCard icon="💎" title="Gems & Crédits" desc="Achats one-shot pour du contenu premium. Les crédits P2P permettent d'en obtenir gratuitement en contribuant au réseau." />
          <RevenueCard icon="🤝" title="Affiliation" desc="Programme de referral — commissions pour chaque nouvel abonné apporté par un membre existant." />
        </div>
        <p className="vision-capi-note">
          <strong>Attribution maximale :</strong> chaque conversion est mesurée deux fois — côté navigateur
          (GA4, Meta Pixel, TikTok) ET côté serveur (CAPI Google + CAPI Meta).
          Même avec un AdBlocker actif, la conversion est enregistrée. Cela maximise le ROI publicitaire.
        </p>
      </Explain>

      <Explain icon="🛡️" title="Pourquoi c'est sécurisé">
        <p>
          Chaque couche du système dispose de protections dédiées : <strong>JWT RS256</strong> pour l&apos;authentification,
          <strong> CSP stricte</strong> sur le web, <strong>Stripe PCI DSS</strong> pour les paiements
          (aucun numéro de carte n&apos;est jamais stocké), <strong>SQLAlchemy ORM</strong> contre les injections SQL,
          et un <strong>honeypot API</strong> pour détecter les bots automatisés.
        </p>
        <p>
          Le module <code className="vision-inline-code">biometric_guard.py</code> d&apos;Élise protège les données
          sensibles de Marvin contre toute fuite involontaire dans les réponses IA.
        </p>
      </Explain>

      <style>{`
        .vision-intro {
          text-align: center;
          padding: 40px 0 40px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 32px;
        }
        .vision-intro-badge {
          font-family: var(--MONO); font-size: 10px; letter-spacing: .2em;
          color: var(--gold); margin-bottom: 12px;
        }
        .vision-intro-title {
          font-family: var(--H); font-size: clamp(24px, 3.5vw, 38px);
          font-weight: 900; color: var(--fg); margin-bottom: 16px;
          letter-spacing: -.02em;
        }
        .vision-intro-sub {
          font-size: 15px; color: var(--muted); max-width: 580px;
          margin: 0 auto; line-height: 1.7;
        }
        .pillar-grid {
          display: grid; grid-template-columns: repeat(2,1fr); gap: 12px;
          margin-top: 4px;
        }
        .pillar-item {
          background: rgba(196,150,58,.05); border: 1px solid rgba(196,150,58,.15);
          border-radius: 10px; padding: 14px 16px;
          display: flex; flex-direction: column; gap: 6px;
        }
        .pillar-item-icon { font-size: 20px; }
        .pillar-item strong { font-size: 14px; color: var(--fg); }
        .pillar-item span { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .how-it-works { margin-top: 12px; }
        .rev-grid {
          display: grid; grid-template-columns: repeat(3,1fr); gap: 12px;
          margin-top: 4px;
        }
        .vision-capi-note {
          font-size: 13px; color: var(--muted); margin-top: 16px; line-height: 1.7;
        }
        .vision-capi-note strong { color: var(--fg); }
        .vision-inline-code {
          font-family: var(--MONO); font-size: 12px; color: var(--gold3);
          background: rgba(196,150,58,.08); padding: 1px 6px;
          border-radius: 4px;
        }
        @media (max-width: 700px) {
          .pillar-grid { grid-template-columns: 1fr; }
          .rev-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}

/* ── Section: Overview ────────────────────────────────────────────────────── */
function SectionOverview() {
  return (
    <div className="v-section">
      <p className="v-section-desc">
        Architecture globale de l&apos;écosystème <strong>Marcus Vance</strong> — plateforme e-learning, IA embarquée et infrastructure distribuée.
        Ce système est composé de 4 couches principales opérant en synergie.
      </p>
      <div className="arch-grid">
        {[
          { label: 'MARCUS.WEB', desc: 'Site web Next.js 16 — cours, podcasts, IA, paiements', color: '#C4963A' },
          { label: 'MARCUS.APP', desc: 'App mobile Android (Centurion) — OTA, offline, P2P', color: '#E0B86A' },
          { label: 'ELISE.CORE', desc: 'IA Python — mémoire RAG, P2P, agents autonomes', color: '#F5D07A' },
          { label: 'API.SERVER', desc: 'FastAPI sur Render.com — données, auth, analytics', color: '#C4963A' },
        ].map(item => (
          <div key={item.label} className="arch-node" style={{ borderColor: item.color + '33' }}>
            <span className="arch-node-dot" style={{ background: item.color }} />
            <p className="arch-node-label" style={{ color: item.color }}>{item.label}</p>
            <p className="arch-node-desc">{item.desc}</p>
          </div>
        ))}
      </div>
      <Card title="Stack technique global">
        <Row k="Langage frontend" v="TypeScript 5 + React 19" />
        <Row k="Framework web" v="Next.js 16.2.6 (App Router)" />
        <Row k="Langage backend" v="Python 3.11" />
        <Row k="Framework API" v="FastAPI + SQLAlchemy" />
        <Row k="Base de données" v="PostgreSQL (Supabase)" />
        <Row k="Authentification" v="Supabase Auth (JWT, OAuth)" />
        <Row k="Paiements" v="Stripe (mensuel + lifetime)" />
        <Row k="IA principale" v="Groq → Pollinations → Ollama (fallback chain)" highlight />
        <Row k="IA web (chat)" v="Anthropic Claude Haiku-4-5" highlight />
        <Row k="i18n" v="next-intl — 20 langues" />
        <Row k="Animations" v="GSAP + Lenis smooth scroll" />
        <Row k="Tests" v="Playwright E2E" />
        <Row k="Monitoring" v="Structlog (Python)" />
      </Card>
      <style>{`
        .v-section-desc {
          font-size: 14px; color: var(--muted); line-height: 1.8; margin-bottom: 28px;
        }
        .v-section-desc strong { color: var(--fg); }
        .arch-grid {
          display: grid; grid-template-columns: repeat(2,1fr); gap: 14px; margin-bottom: 24px;
        }
        .arch-node {
          background: var(--glass); border: 1px solid;
          border-radius: 12px; padding: 18px 20px;
        }
        .arch-node-dot {
          display: block; width: 8px; height: 8px; border-radius: 50%;
          margin-bottom: 12px; animation: statusPulse 2s ease-in-out infinite;
        }
        .arch-node-label {
          font-family: var(--MONO); font-size: 11px; font-weight: 700;
          letter-spacing: .1em; margin-bottom: 6px;
        }
        .arch-node-desc { font-size: 12px; color: var(--muted); line-height: 1.6; }
        @media(max-width:600px){ .arch-grid{ grid-template-columns:1fr; } }
      `}</style>
    </div>
  )
}

/* ── Section: Marcus Web ──────────────────────────────────────────────────── */
function SectionWeb() {
  return (
    <div className="v-section">
      <Card title="Infrastructure">
        <Row k="URL production" v="marcusvance.com" highlight />
        <Row k="Hébergement" v="Vercel (Edge Network)" />
        <Row k="CDN" v="Vercel Edge — mondial" />
        <Row k="SSL" v="Auto-provisionnée par Vercel" />
        <Row k="Framework" v="Next.js 16.2.6 — App Router" />
        <Row k="Rendu" v="SSR + ISR (revalidation ciblée)" />
        <Row k="PWA" v="Service Worker — offline /offline" />
      </Card>
      <Card title="Routes principales">
        <Code>{`/                → Home (SSR, ISR 60s)
/about           → À propos
/blog            → Liste articles (ISR)
/blog/[slug]     → Article (ISR)
/courses         → Catalogue cours (ISR)
/download        → APK Android
/intelligence    → Page ELISE
/podcasts/[slug] → Série podcasts
/l/marcus        → Landing Marcus AI
/l/b,/l/c,/l/d  → Landings A/B test
/dashboard/*     → Espace membre (auth)
/admin/*         → Admin (admin only)
/privacy, /terms → Légal
/offline         → PWA offline page`}</Code>
      </Card>
      <Card title="API Routes (23 endpoints)">
        <Code>{`POST /api/auth/register       → Inscription
GET  /api/auth/callback       → OAuth callback
POST /api/marcus              → Chat Marcus AI (SSE streaming)
GET  /api/marcus/memory       → Mémoire utilisateur
POST /api/ai/chat             → Chat générique
GET  /api/ai/learning-path    → Parcours IA
POST /api/ai/recommend        → Recommandations cours
POST /api/quiz                → Soumission quiz
POST /api/progress            → Progression leçons
POST /api/podcasts/progress   → Progression podcasts
POST /api/podcasts/favorites  → Favoris podcasts
POST /api/courses/rating      → Notes cours
POST /api/favorites/course    → Favoris cours
POST /api/newsletter          → Inscription newsletter
POST /api/tickets             → Support tickets
POST /api/capi/google         → CAPI Google Ads
POST /api/capi/meta           → CAPI Meta Ads
POST /api/centurion/waitlist  → Waitlist Centurion
POST /api/track               → Analytics interne
GET  /api/_id                 → Visiteur ID unique
POST /api/webhooks/stripe     → Webhook Stripe
POST /api/revalidate-stats    → ISR revalidation
POST /api/revalidate-podcasts → ISR podcasts`}</Code>
      </Card>
      <Card title="Intégrations & Services">
        <Row k="Base de données" v="Supabase (PostgreSQL + Realtime)" />
        <Row k="Auth" v="Supabase Auth — magic link + OAuth" />
        <Row k="Paiements" v="Stripe — abonnements + one-shot" />
        <Row k="Email" v="Resend — transactionnel" />
        <Row k="IA" v="Anthropic Claude Haiku-4-5 (streaming SSE)" />
        <Row k="Analytics" v="GTM + GA4 + Meta Pixel + TikTok" />
        <Row k="Ads CAPI" v="Conversion API Google + Meta (server-side)" />
        <Row k="Fonts" v="Figtree + IBM Plex Mono + Inter" />
        <Row k="Tests" v="Playwright — E2E automatisés" />
        <Row k="SEO" v="Sitemap.xml + robots.txt auto-générés" />
        <Row k="i18n" v="next-intl — 20 langues — RTL (Arabe)" />
      </Card>
      <Card title="Design System">
        <Row k="Couleurs bg" v="#0A0A0A / #111 / #1A1A1A / #222" />
        <Row k="Brand gold" v="#C4963A / #E0B86A / #F5D07A" highlight />
        <Row k="Texte" v="#F2F2F2 (fg) / #797d82 (muted)" />
        <Row k="Typographie" v="Figtree / Inter / IBM Plex Mono" />
        <Row k="CSS" v="CSS Variables — 0 dépendance Tailwind" />
        <Row k="Effets" v="Grain noise + scrollbar gold + cursor custom" />
        <Row k="Animations" v="GSAP + clip-path reveals + cubic-bezier" />
      </Card>
    </div>
  )
}

/* ── Section: Marcus App ──────────────────────────────────────────────────── */
function SectionApp() {
  return (
    <div className="v-section">
      <Card title="Centurion — App Android">
        <Row k="Nom" v="Centurion" highlight />
        <Row k="Platform" v="Android (APK natif)" />
        <Row k="Distribution" v="marcusvance.com/download (direct APK)" />
        <Row k="OTA updates" v="Serveur OTA — mise à jour silencieuse" />
        <Row k="Auth" v="JWT — synchronisé avec API.SERVER" />
        <Row k="Offline" v="Cache local — cours + podcasts" />
        <Row k="Langues" v="20 langues — synchronisé avec web" />
        <Row k="Features" v="Cours, Podcasts, Quizzes, Crédits, P2P" />
      </Card>
      <Card title="Fonctionnalités clés">
        <Code>{`✦ Bibliothèque cours (877+)
✦ Podcasts avec progression
✦ Quizzes interactifs + crédits
✦ Marcus AI chat (Haiku-4-5 streaming)
✦ Dashboard membre
✦ Affiliation / referral
✦ Facturation Stripe
✦ Protection screenshot
✦ P2P — nœud réseau distribué
✦ Téléchargement offline
✦ OTA mises à jour silencieuses
✦ 20 langues`}</Code>
      </Card>
      <Card title="Architecture App">
        <Row k="API base URL" v="marcus-vance-api.onrender.com" />
        <Row k="Auth flow" v="Login → JWT → Bearer header" />
        <Row k="Sync" v="Supabase Realtime + REST fallback" />
        <Row k="Push" v="FCM (Firebase Cloud Messaging)" />
        <Row k="P2P" v="WiFi direct — nœuds distribués" />
        <Row k="Cache" v="SQLite local — persistance offline" />
      </Card>
    </div>
  )
}

/* ── Section: Elise Core ──────────────────────────────────────────────────── */
function SectionElise() {
  return (
    <div className="v-section">
      <p className="v-section-desc">
        <strong>ELISE</strong> est l&apos;IA centrale du système — orchestratrice de personnalité, mémoire RAG et LLM.
        Elle opère avec une chaîne de fallback LLM garantissant une disponibilité maximale.
      </p>
      <Card title="Chaîne LLM (fallback)">
        <Code>{`Priorité 1 → GROQ          (timeout: 8s — ultra-rapide)
Priorité 2 → Pollinations  (fallback API gratuite)
Priorité 3 → Ollama        (local — si disponible)

Note: Claude Haiku-4-5 = utilisé côté WEB uniquement`}</Code>
      </Card>
      <Card title="Modules principaux">
        <Row k="elise.py" v="Orchestrateur central — personnalité + RAG + LLM" highlight />
        <Row k="personality.py" v="Prompt système + injection de contexte" />
        <Row k="memory.py" v="Mémoire RAG — stockage + retrieval sémantique" />
        <Row k="p2p_router.py" v="Router P2P — actif si MVN_P2P_NODES défini" />
        <Row k="marvin_profile.py" v="Profil Marvin — auto-détection préférences" />
        <Row k="gap_detector.py" v="Détection lacunes + auto-entraînement" />
        <Row k="gap_trainer.py" v="Entraînement sur gaps détectés" />
        <Row k="biometric_guard.py" v="Protection données confidentielles" />
        <Row k="autonomous_worker.py" v="Worker autonome — tâches planifiées" />
        <Row k="content_audit_agent.py" v="Audit qualité contenus" />
        <Row k="drive_ingestor.py" v="Ingestion Google Drive → mémoire" />
        <Row k="elise_ads_agent.py" v="Gestion publicités autonome" />
        <Row k="content_orchestrator.py" v="Orchestration production contenu" />
        <Row k="skillquest_ingest.py" v="Ingestion quêtes de compétences" />
        <Row k="business_agent.py" v="Agent stratégie business" />
      </Card>
      <Card title="Système de mémoire">
        <Row k="Type" v="RAG — Retrieval-Augmented Generation" highlight />
        <Row k="Stockage" v="Vectoriel + JSON local" />
        <Row k="Profil user" v="marvin_profile.json — préférences auto-détectées" />
        <Row k="Fine-tuning" v="conversation_logger.py → dataset JSONL" />
        <Row k="Gap learning" v="Lacunes détectées → auto-entraînement ciblé" />
      </Card>
      <Card title="Fine-tuning pipeline">
        <Code>{`1. conversation_logger.py log chaque échange
2. gap_detector.py analyse les réponses incertaines
3. gap_trainer.py génère des exemples d'entraînement
4. Dataset JSONL → finetune/ directory
5. Intégration modèle custom (Groq/Ollama)`}</Code>
      </Card>
    </div>
  )
}

/* ── Section: Agents ──────────────────────────────────────────────────────── */
function SectionAgents() {
  return (
    <div className="v-section">
      <Card title="Agents autonomes — elise_core/">
        <Code>{`autonomous_worker.py     → Exécution tâches planifiées (cron-like)
content_audit_agent.py  → Audit qualité + cohérence contenus
elise_ads_agent.py      → Gestion autonome campagnes pub
business_agent.py       → Analyse stratégie + opportunités
content_orchestrator.py → Pipeline production contenu IA
gap_detector.py         → Veille lacunes connaissance
drive_ingestor.py       → Sync automatique Google Drive`}</Code>
      </Card>
      <Card title="Agents — server/">
        <Code>{`analytics_agent.py       → Analyse métriques + KPIs
api_cost_agent.py        → Surveillance coûts API LLM
backup_agent.py          → Sauvegardes automatiques DB
blog_engine.py           → Génération articles IA
churn_agent.py           → Détection risque désabonnement
content_ingestor_agent.py→ Ingestion catalogue cours
dispute_agent.py         → Gestion litiges paiements
initiative_engine.py     → Moteur d'initiatives auto
invoice_agent.py         → Facturation automatique
learning_scheduler.py    → Planification parcours apprenant
auto_heal.py             → Auto-réparation serveur`}</Code>
      </Card>
      <Card title="Agents — agents/ (sous-modules)">
        <Row k="agents/learner/" v="Agent apprenant autonome — amélioration continue" />
        <Row k="agents/scroller/" v="Agent web scroller — veille + collecte données" />
      </Card>
    </div>
  )
}

/* ── Section: P2P Memory ──────────────────────────────────────────────────── */
function SectionMemory() {
  return (
    <div className="v-section">
      <p className="v-section-desc">
        Architecture distribuée <strong>P2P</strong> — chaque instance ELISE devient un nœud du réseau.
        La communication inter-nœuds est conditionnée à la disponibilité WiFi.
      </p>
      <Card title="Architecture P2P">
        <Row k="Activation" v="Variable MVN_P2P_NODES définie" highlight />
        <Row k="Transport" v="WiFi obligatoire (LAN + WAN)" />
        <Row k="Découverte" v="Scoring nœuds — latence + disponibilité" />
        <Row k="Orchestrateur" v="Nœud à score max → orchestrateur auto" />
        <Row k="Fonctions dist." v="chunk_text + ngram distribués" />
        <Row k="Fallback" v="Local si réseau indisponible" />
      </Card>
      <Card title="p2p_router.py — fonctions clés">
        <Code>{`score_node(node)          → Calcule score latence/dispo
elect_orchestrator(nodes) → Élit le nœud orchestrateur
distribute_chunk_text()   → Tokenisation distribuée
distribute_ngram()        → N-grams sur flotte
broadcast_memory()        → Sync mémoire entre nœuds
heartbeat_loop()          → Vérification vie nœuds`}</Code>
      </Card>
      <Card title="Mémoire distribuée — memory/">
        <Row k="Type" v="Fichiers JSON + vecteurs" />
        <Row k="Sync" v="Broadcast entre nœuds actifs" />
        <Row k="Accès" v="Lecture locale + merge réseau" />
        <Row k="Persistance" v="Disk-first — RAM cache" />
        <Row k="Namespace" v="Par user — isolé + partagé" />
      </Card>
      <Card title="Profil Marvin (marvin_profile.py)">
        <Code>{`Détecte automatiquement dans chaque message :
→ Préférences de style (formel/casual)
→ Langue dominante
→ Domaines d'intérêt
→ Historique décisions
→ Objets récurrents
→ Mise à jour JSON en temps réel`}</Code>
      </Card>
    </div>
  )
}

/* ── Section: Server ──────────────────────────────────────────────────────── */
function SectionServer() {
  return (
    <div className="v-section">
      <Card title="Infrastructure serveur">
        <Row k="Hébergement" v="Render.com (migré de GCP)" highlight />
        <Row k="URL" v="marcus-vance-api.onrender.com" highlight />
        <Row k="Framework" v="FastAPI (Python 3.11)" />
        <Row k="Base de données" v="PostgreSQL (Supabase)" />
        <Row k="ORM" v="SQLAlchemy async" />
        <Row k="Conteneur" v="Docker (Dockerfile + Procfile)" />
        <Row k="Process" v="Gunicorn + Uvicorn workers" />
        <Row k="Logs" v="Structlog — JSON structuré" />
      </Card>
      <Card title="Routers FastAPI">
        <Code>{`app_router.py    → /api/* — courses, lessons, progress,
                   podcasts, favorites, profiles,
                   licenses, credits, quizzes, OTA
auth_router.py   → /auth/* — login, register, refresh
admin_router.py  → /admin/* — CRUD admin panel`}</Code>
      </Card>
      <Card title="Services background">
        <Code>{`background_tasks.py  → Queue tâches async
auto_heal.py         → Watchdog — restart si crash
backup_agent.py      → Cron backup PostgreSQL
analytics_agent.py   → Agrégation métriques quotidiennes
churn_agent.py       → Scan hebdo risques churn
learning_scheduler.py→ Rappels parcours (email)
blog_engine.py       → Génération posts auto
initiative_engine.py → Moteur initiatives IA`}</Code>
      </Card>
      <Card title="Auth flow (server-side)">
        <Code>{`1. POST /auth/login         → email + password
2. Supabase vérifie JWT
3. Retourne access_token + refresh_token
4. Client stocke en secure storage
5. Chaque requête → Authorization: Bearer <token>
6. auth_router.get_current_user() → valide JWT
7. Refresh auto via /auth/refresh (TTL: 7j)`}</Code>
      </Card>
      <Card title="Déploiement Render.com">
        <Row k="Branche" v="master → auto-deploy" />
        <Row k="Build" v="Docker build depuis Dockerfile" />
        <Row k="Start" v="Procfile: web: gunicorn main:app" />
        <Row k="Env vars" v="Dashboard Render → secrets" />
        <Row k="Health check" v="GET / → 200 OK" />
        <Row k="Scaling" v="Instance Standard (512MB RAM)" />
      </Card>
    </div>
  )
}

/* ── Section: Infrastructure ──────────────────────────────────────────────── */
function SectionInfra() {
  return (
    <div className="v-section">
      <Card title="Hébergements">
        <Row k="Web (marcusvance.com)" v="Vercel — Edge Network" highlight />
        <Row k="API" v="Render.com — Python FastAPI" highlight />
        <Row k="Base de données" v="Supabase — AWS us-east-1" />
        <Row k="Stockage media" v="Supabase Storage (S3 compatible)" />
        <Row k="Email" v="Resend — relay SMTP" />
        <Row k="Paiements" v="Stripe — US + international" />
        <Row k="Analytics" v="Google Analytics 4 (G-6GH8EPE9MX)" />
        <Row k="Pub Google" v="Google Ads (AW-17344143222)" />
        <Row k="Pub Meta" v="Meta Pixel + CAPI server-side" />
        <Row k="Pub TikTok" v="TikTok Pixel" />
      </Card>
      <Card title="Variables d'environnement — Web (Vercel)">
        <Code>{`NEXT_PUBLIC_SUPABASE_URL      → URL projet Supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY → Clé publique Supabase
SUPABASE_SERVICE_ROLE_KEY     → Clé service (server-side)
ANTHROPIC_API_KEY             → Claude Haiku-4-5
STRIPE_SECRET_KEY             → Stripe (webhook + charges)
STRIPE_WEBHOOK_SECRET         → Validation webhooks
NEXT_PUBLIC_GTM_ID            → Google Tag Manager
GOOGLE_SITE_VERIFICATION      → Search Console
ADMIN_EMAIL                   → Email admin panel`}</Code>
      </Card>
      <Card title="Variables d'environnement — Elise Core">
        <Code>{`MVN_P2P_NODES   → Liste nœuds P2P (active le P2P si défini)
GROQ_API_KEY    → Groq LLM (priorité 1)
OLLAMA_HOST     → URL Ollama local (fallback 3)
BIOMETRIC_KEY   → Clé guard biométrique`}</Code>
      </Card>
      <Card title="CI/CD">
        <Row k="Web" v="Vercel auto-deploy sur push master" />
        <Row k="Server" v="Render.com auto-deploy sur push master" />
        <Row k="Git" v="github.com — marvinemmy" />
        <Row k="Branches" v="master (prod) — feature branches" />
        <Row k="Hooks" v="post-commit auto-push GitHub → Render" />
      </Card>
    </div>
  )
}

/* ── Section: Security ────────────────────────────────────────────────────── */
function SectionSecurity() {
  return (
    <div className="v-section">
      <Card title="Headers de sécurité (next.config.ts)">
        <Code>{`Content-Security-Policy    → CSP stricte — sources whitelistées
X-Frame-Options           → DENY — protection clickjacking
X-Content-Type-Options    → nosniff
Strict-Transport-Security → HSTS max-age=31536000
Referrer-Policy           → strict-origin-when-cross-origin
Permissions-Policy        → Restriction caméra/micro/géo`}</Code>
      </Card>
      <Card title="Authentification">
        <Row k="Provider" v="Supabase Auth" highlight />
        <Row k="Méthode" v="Magic link + OAuth (Google)" />
        <Row k="Tokens" v="JWT — RS256 — auto-refresh" />
        <Row k="Session" v="Cookie httpOnly — SameSite=Strict" />
        <Row k="Admin" v="Vérification email exact (ADMIN_EMAIL env)" />
        <Row k="Server auth" v="Bearer token — vérifié chaque requête" />
      </Card>
      <Card title="Protection données">
        <Row k="Emails invitations" v="SHA-256 hash avant stockage" />
        <Row k="Paiements" v="Stripe PCI DSS — jamais stocké" />
        <Row k="Mots de passe" v="Gérés exclusivement par Supabase" />
        <Row k="IPs analytics" v="Hash SHA-256 avant log" />
        <Row k="Biométrie ELISE" v="biometric_guard.py — données sensibles" />
        <Row k="Console warning" v="Alert injection via console.log" />
        <Row k="Honeypot API" v="POST /api/trap — détection bots" />
      </Card>
      <Card title="Validations">
        <Row k="Schémas" v="Zod (TypeScript) + Pydantic (Python)" />
        <Row k="Requêtes" v="Rate limiting via Vercel Edge" />
        <Row k="Webhooks" v="Signature HMAC Stripe vérifiée" />
        <Row k="CSRF" v="SameSite cookies + token rotation" />
        <Row k="XSS" v="CSP stricte + sanitisation inputs" />
        <Row k="SQL injection" v="SQLAlchemy ORM — requêtes paramétrées" />
      </Card>
    </div>
  )
}

/* ── Section: Data Flow ───────────────────────────────────────────────────── */
function SectionDataFlow() {
  return (
    <div className="v-section">
      <Card title="Flux inscription → achat">
        <Code>{`User → /l/marcus (landing) → CTA "Rejoindre"
     → /login (magic link email)
     → Supabase Auth → session JWT
     → /dashboard (redirect post-login)
     → /dashboard/billing → plans Stripe
     → Stripe Checkout → paiement
     → Webhook /api/webhooks/stripe
     → Supabase: user.is_pro = true
     → Email confirmation (Resend)
     → Accès cours déverrouillé`}</Code>
      </Card>
      <Card title="Flux cours → progression">
        <Code>{`User → /courses → liste (ISR Supabase)
     → /courses/[id] → détail + leçons
     → /api/progress (POST: lesson_id, completed)
     → Supabase: user_progress table
     → /api/quiz (POST: answers)
     → Crédits attribués (credit_system.py)
     → Dashboard badge + streak mis à jour`}</Code>
      </Card>
      <Card title="Flux Marcus AI (chat)">
        <Code>{`User → /l/marcus → chat input
     → POST /api/marcus (streaming SSE)
     → GET /api/marcus/memory (contexte user)
     → Anthropic Claude Haiku-4-5 (stream)
     → SSE chunks → UI en temps réel
     → POST /api/marcus/memory (update)
     → Supabase: marcus_memory table`}</Code>
      </Card>
      <Card title="Flux analytics (CAPI double)">
        <Code>{`Event (conversion, achat)
     → Client: GTM → GA4 + Meta Pixel + TikTok
     → Server: POST /api/capi/google
     → Server: POST /api/capi/meta
     Avantage: double mesure navigateur + serveur
     → Attribution maximale malgré AdBlockers`}</Code>
      </Card>
      <Card title="Flux ELISE → Marvin">
        <Code>{`Message Marvin → ELISE (elise.py)
     → marvin_profile.py: détecte préférences
     → memory.py: retrieval RAG contexte
     → biometric_guard.py: filtre données sensibles
     → build_context_injection(): prompt enrichi
     → Groq (8s) → Pollinations → Ollama
     → Réponse → conversation_logger.py
     → gap_detector.py: analyse lacunes
     → Réponse affichée + profil mis à jour`}</Code>
      </Card>
    </div>
  )
}

/* ── Main Vault Content ───────────────────────────────────────────────────── */
function VaultContent() {
  const [active, setActive] = useState('vision')
  const [now, setNow] = useState(new Date())
  const navRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const btn = nav.querySelector<HTMLElement>('.vault-nav-btn.active')
    if (btn) btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }, [active])

  const sectionMap: Record<string, React.ReactNode> = {
    vision:   <SectionVision />,
    overview: <SectionOverview />,
    web:      <SectionWeb />,
    app:      <SectionApp />,
    elise:    <SectionElise />,
    agents:   <SectionAgents />,
    memory:   <SectionMemory />,
    server:   <SectionServer />,
    infra:    <SectionInfra />,
    security: <SectionSecurity />,
    dataflow: <SectionDataFlow />,
  }

  const current = SECTIONS.find(s => s.id === active)

  return (
    <div className="vault">

      {/* Top bar */}
      <div className="vault-topbar">
        <div className="vault-topbar-left">
          <span className="vault-badge">◈ VAULT</span>
          <span className="vault-version">SYS_DOC v2.1</span>
        </div>
        <div className="vault-topbar-right">
          <span className="vault-date">{formatDate(now)}</span>
          <span className="vault-time">{formatTime(now)}</span>
          <StatusBadge status="online" />
        </div>
      </div>

      {/* Header */}
      <div className="vault-header">
        <div className="vault-header-bg" aria-hidden />
        <div className="vault-container">
          <p className="vault-eyebrow">DOCUMENTATION SYSTÈME — CONFIDENTIEL</p>
          <h1 className="vault-title">
            Marcus<span className="vault-title-gold"> Vance</span>
            <span className="vault-title-sub">Workspace Intelligence</span>
          </h1>
          <div className="vault-meta">
            <div className="vault-meta-item">
              <span className="vault-meta-label">DERNIÈRE MÀJ</span>
              <span className="vault-meta-val">{now.toLocaleDateString('fr-FR')}</span>
            </div>
            <div className="vault-meta-item">
              <span className="vault-meta-label">STATUT</span>
              <StatusBadge status="online" />
            </div>
            <div className="vault-meta-item">
              <span className="vault-meta-label">SECTIONS</span>
              <span className="vault-meta-val">{SECTIONS.length} modules</span>
            </div>
            <div className="vault-meta-item">
              <span className="vault-meta-label">CLEARANCE</span>
              <span className="vault-meta-val vault-gold">ADMIN</span>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="vault-body vault-container">

        {/* Nav */}
        <nav className="vault-nav" ref={navRef} aria-label="Sections">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              className={`vault-nav-btn${active === s.id ? ' active' : ''}`}
              onClick={() => setActive(s.id)}
              aria-current={active === s.id ? 'page' : undefined}
            >
              <span className="vault-nav-icon">{s.icon}</span>
              <span className="vault-nav-label">{s.label}</span>
            </button>
          ))}
          <div className="vault-nav-footer">
            <p className="vault-nav-note">MàJ automatique quotidienne</p>
            <p className="vault-nav-note">{now.toLocaleDateString('fr-FR')}</p>
          </div>
        </nav>

        {/* Content */}
        <main className="vault-main">
          <div className="vault-section-header">
            <span className="vault-section-icon">{current?.icon}</span>
            <h2 className="vault-section-title">{current?.label}</h2>
          </div>
          {sectionMap[active]}
        </main>

      </div>

      <style>{`
        /* ── Container ── */
        .vault-container {
          max-width: 1200px;
          margin: 0 auto;
          padding-left: var(--page-px);
          padding-right: var(--page-px);
        }

        /* ── Page ── */
        .vault {
          min-height: 100vh;
          background: var(--bg);
          padding-top: var(--nav-h);
        }

        /* ── Topbar ── */
        .vault-topbar {
          position: fixed;
          top: var(--nav-h); left: 0; right: 0;
          height: 36px;
          background: rgba(10,10,10,.96);
          border-bottom: 1px solid rgba(196,150,58,.15);
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 var(--page-px);
          z-index: 50;
          backdrop-filter: blur(10px);
        }
        .vault-topbar-left,
        .vault-topbar-right {
          display: flex; align-items: center; gap: 14px;
          min-width: 0;
        }
        .vault-topbar-right { flex-shrink: 0; }
        .vault-badge {
          font-family: var(--MONO); font-size: 10px; font-weight: 700;
          letter-spacing: .15em; color: var(--gold);
          padding: 2px 8px; border: 1px solid rgba(196,150,58,.3); border-radius: 4px;
          white-space: nowrap; flex-shrink: 0;
        }
        .vault-version {
          font-family: var(--MONO); font-size: 10px; color: var(--muted);
          letter-spacing: .1em; white-space: nowrap;
        }
        .vault-date,
        .vault-time {
          font-family: var(--MONO); font-size: 11px; color: var(--muted);
          white-space: nowrap;
        }
        .vault-time { color: var(--gold2); }

        /* ── Header ── */
        .vault-header {
          position: relative;
          padding: 72px 0 56px;
          margin-top: 36px;
          border-bottom: 1px solid var(--border);
          overflow: hidden;
        }
        .vault-header-bg {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(196,150,58,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(196,150,58,.04) 1px, transparent 1px);
          background-size: 40px 40px;
          pointer-events: none;
        }
        .vault-header .vault-container { position: relative; }
        .vault-eyebrow {
          font-family: var(--MONO); font-size: 10px; letter-spacing: .2em;
          color: var(--gold); margin-bottom: 20px;
        }
        .vault-title {
          font-family: var(--H); font-size: clamp(36px, 5.5vw, 68px);
          font-weight: 900; letter-spacing: -.04em; line-height: .92;
          margin-bottom: 32px;
        }
        .vault-title-gold { color: var(--gold2); }
        .vault-title-sub {
          display: block; font-size: clamp(16px, 2.2vw, 26px);
          color: var(--muted); font-weight: 400; letter-spacing: .02em;
          margin-top: 10px;
        }
        .vault-meta {
          display: flex; gap: 32px; flex-wrap: wrap; align-items: flex-end;
        }
        .vault-meta-item { display: flex; flex-direction: column; gap: 4px; }
        .vault-meta-label {
          font-family: var(--MONO); font-size: 9px; letter-spacing: .2em; color: var(--muted);
        }
        .vault-meta-val {
          font-family: var(--MONO); font-size: 12px; color: var(--fg2);
        }
        .vault-gold { color: var(--gold2) !important; }

        /* ── Body grid ── */
        .vault-body {
          display: grid;
          grid-template-columns: 210px 1fr;
          gap: 36px;
          padding-top: 36px;
          padding-bottom: 80px;
          align-items: start;
        }

        /* ── Sidebar nav ── */
        .vault-nav {
          position: sticky;
          top: calc(var(--nav-h) + 36px + 16px);
          background: var(--bg1);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 10px;
          display: flex; flex-direction: column; gap: 2px;
        }
        .vault-nav-btn {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 11px;
          background: transparent;
          border: 1px solid transparent; border-radius: 8px;
          font-family: var(--MONO); font-size: 11px; letter-spacing: .06em;
          color: var(--muted);
          cursor: pointer;
          transition: background .15s, color .15s, border-color .15s;
          text-align: left;
          width: 100%;
        }
        .vault-nav-btn:hover { background: var(--glass2); color: var(--fg); }
        .vault-nav-btn.active {
          background: rgba(196,150,58,.1);
          color: var(--gold2);
          border-color: rgba(196,150,58,.2);
        }
        .vault-nav-icon { font-size: 13px; width: 16px; flex-shrink: 0; text-align: center; }
        .vault-nav-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .vault-nav-footer {
          margin-top: 10px; padding-top: 10px;
          border-top: 1px solid var(--border);
        }
        .vault-nav-note {
          font-family: var(--MONO); font-size: 9px; color: var(--muted);
          letter-spacing: .08em; text-align: center; margin-bottom: 2px;
        }

        /* ── Main content ── */
        .vault-main { min-width: 0; }
        .vault-section-header {
          display: flex; align-items: center; gap: 12px; margin-bottom: 28px;
        }
        .vault-section-icon { font-size: 18px; color: var(--gold); flex-shrink: 0; }
        .vault-section-title {
          font-family: var(--MONO); font-size: 14px; font-weight: 700;
          letter-spacing: .12em; color: var(--gold2);
        }

        /* ── Responsive: tablet (≤900px) ── */
        @media (max-width: 900px) {
          .vault-body {
            grid-template-columns: 1fr;
            gap: 0;
            padding-top: 0;
          }
          .vault-nav {
            position: static;
            flex-direction: row;
            flex-wrap: nowrap;
            overflow-x: auto;
            border-radius: 0;
            border-left: none; border-right: none; border-top: none;
            padding: 8px 16px;
            gap: 6px;
            scrollbar-width: thin;
            scrollbar-color: rgba(196,150,58,.3) transparent;
          }
          .vault-nav::-webkit-scrollbar { height: 2px; }
          .vault-nav::-webkit-scrollbar-thumb { background: rgba(196,150,58,.3); border-radius: 2px; }
          .vault-nav-btn {
            width: auto;
            flex-shrink: 0;
            padding: 7px 12px;
          }
          .vault-nav-footer { display: none; }
          .vault-main { padding-top: 28px; }
        }

        /* ── Responsive: mobile (≤640px) ── */
        @media (max-width: 640px) {
          .vault-topbar { padding: 0 16px; }
          .vault-topbar-right .vault-date { display: none; }
          .vault-container { padding-left: 16px; padding-right: 16px; }
          .vault-header { padding: 48px 0 36px; }
          .vault-meta { gap: 16px; }
          .vault-body { padding-bottom: 60px; }
        }

        /* ── Responsive: small mobile (≤420px) ── */
        @media (max-width: 420px) {
          .vault-version { display: none; }
          .vault-topbar-right .status-badge { display: none; }
        }
      `}</style>
    </div>
  )
}

/* ── Page Root ────────────────────────────────────────────────────────────── */
export default function VaultPage() {
  const [unlocked, setUnlocked] = useState(false)
  const [checked, setChecked]   = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem('mv_vault') === '1') setUnlocked(true)
    setChecked(true)
  }, [])

  if (!checked) return null
  if (!unlocked) return <PasswordGate onUnlock={() => setUnlocked(true)} />
  return <VaultContent />
}
