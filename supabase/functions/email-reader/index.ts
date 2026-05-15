import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || 'https://vymqilweddwdsqqoyqaq.supabase.co'
const TELEGRAM_BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN') || ''
const TELEGRAM_CHAT_ID = Deno.env.get('TELEGRAM_CHAT_ID') || '221119360'

// ── IMAP CLIENT ────────────────────────────────────────────────────────────────
class ImapClient {
  private conn: Deno.TlsConn | null = null
  private buf = ''
  private tag = 0

  async connect(host: string, port: number) {
    this.conn = await Deno.connectTls({ hostname: host, port })
    await this.readLine() // greeting
  }

  async login(user: string, pass: string) {
    return await this.cmd(`LOGIN "${user}" "${pass}"`)
  }

  async select(mailbox: string) {
    return await this.cmd(`SELECT "${mailbox}"`)
  }

  async searchUnseen(): Promise<number[]> {
    const res = await this.cmd('SEARCH UNSEEN')
    const match = res.match(/\* SEARCH([\d\s]*)/)
    if (!match || !match[1].trim()) return []
    return match[1].trim().split(/\s+/).map(Number).filter(Boolean)
  }

  async fetch(seq: number): Promise<string> {
    const lines: string[] = []
    const tagStr = `A${++this.tag}`
    await this.write(`${tagStr} FETCH ${seq} (RFC822)\r\n`)
    while (true) {
      const line = await this.readLine()
      lines.push(line)
      if (line.startsWith(`${tagStr} OK`) || line.startsWith(`${tagStr} NO`) || line.startsWith(`${tagStr} BAD`)) break
    }
    return lines.join('\n')
  }

  async markSeen(seq: number) {
    await this.cmd(`STORE ${seq} +FLAGS (\\Seen)`)
  }

  async deleteMessage(seq: number) {
    await this.cmd(`STORE ${seq} +FLAGS (\\Seen \\Deleted)`)
    await this.cmd('EXPUNGE')
  }

  async logout() {
    try { await this.cmd('LOGOUT') } catch { /* ignore */ }
    try { this.conn?.close() } catch { /* ignore */ }
  }

  private async cmd(command: string): Promise<string> {
    const tagStr = `A${++this.tag}`
    await this.write(`${tagStr} ${command}\r\n`)
    const lines: string[] = []
    while (true) {
      const line = await this.readLine()
      lines.push(line)
      if (line.startsWith(`${tagStr} OK`) || line.startsWith(`${tagStr} NO`) || line.startsWith(`${tagStr} BAD`)) break
    }
    return lines.join('\n')
  }

  private async write(data: string) {
    const enc = new TextEncoder().encode(data)
    let offset = 0
    while (offset < enc.length) {
      const written = await this.conn!.write(enc.slice(offset))
      offset += written
    }
  }

  private async readLine(): Promise<string> {
    while (!this.buf.includes('\n')) {
      const chunk = new Uint8Array(4096)
      const n = await this.conn!.read(chunk)
      if (n === null) break
      this.buf += new TextDecoder().decode(chunk.slice(0, n))
    }
    const idx = this.buf.indexOf('\n')
    const line = this.buf.slice(0, idx).replace(/\r$/, '')
    this.buf = this.buf.slice(idx + 1)
    return line
  }
}

// ── HELPERS ────────────────────────────────────────────────────────────────────
function decodeRFC2047(str: string): string {
  if (!str) return str
  return str.replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_, charset, enc, text) => {
    try {
      if (enc.toUpperCase() === 'B') {
        const bin = atob(text)
        return new TextDecoder(charset).decode(new Uint8Array([...bin].map(c => c.charCodeAt(0))))
      } else {
        const decoded = text.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, (_: string, h: string) => String.fromCharCode(parseInt(h, 16)))
        return new TextDecoder(charset).decode(new Uint8Array([...decoded].map(c => c.charCodeAt(0))))
      }
    } catch { return str }
  })
}

function parseEmail(raw: string): { from: string; fromName: string; subject: string; body: string; messageId: string; inReplyTo: string } {
  // Unfold headers (RFC 2822 header folding: CRLF followed by whitespace)
  const unfolded = raw.replace(/\r?\n([ \t])/g, ' ')
  const lines = unfolded.split(/\r?\n/)

  let from = '', fromName = '', subject = '', messageId = '', inReplyTo = ''
  let headersDone = false
  let isBase64 = false
  let isHtml = false
  const bodyLines: string[] = []

  for (const line of lines) {
    if (!headersDone) {
      // Blank line = end of headers
      if (line.trim() === '') {
        headersDone = true
        continue
      }

      const lower = line.toLowerCase()

      // Case-insensitive header matching
      if (lower.startsWith('from:')) {
        const val = line.slice(5).trim()
        const m = val.match(/^"?([^"<]*?)"?\s*<([^>]+)>/)
        if (m) {
          fromName = decodeRFC2047(m[1].trim())
          from = m[2].trim()
        } else {
          from = decodeRFC2047(val.replace(/[<>]/g, '').trim())
        }
      } else if (lower.startsWith('subject:')) {
        subject = decodeRFC2047(line.slice(8).trim())
      } else if (lower.startsWith('message-id:')) {
        messageId = line.slice(11).trim()
      } else if (lower.startsWith('in-reply-to:')) {
        inReplyTo = line.slice(12).trim()
      } else if (lower.includes('content-transfer-encoding: base64')) {
        isBase64 = true
      } else if (lower.includes('content-type: text/html')) {
        isHtml = true
      }
    } else {
      // Skip IMAP protocol lines in body
      if (/^A\d+ (OK|NO|BAD)/.test(line)) continue
      if (line.startsWith('* ') && line.includes('FETCH')) continue
      if (line === ')') continue
      bodyLines.push(line)
    }
  }

  let body = bodyLines.join('\n').trim()

  // Decode base64 if needed
  if (isBase64) {
    try {
      const b64 = body.replace(/\s+/g, '')
      body = new TextDecoder('utf-8').decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)))
    } catch { /* keep raw */ }
  }

  // Strip HTML
  if (isHtml || /<[a-z]+/i.test(body)) {
    body = body.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  }

  body = body.replace(/\s{3,}/g, '\n\n').trim()
  if (body.length > 2000) body = body.slice(0, 2000) + '...'

  // Fallback: try to extract from directly from raw if still empty
  if (!from) {
    const m = raw.match(/\nfrom:\s*(.+)/i)
    if (m) {
      const val = m[1].trim()
      const em = val.match(/<([^>]+)>/)
      from = em ? em[1] : val.replace(/[<>]/g, '').trim()
    }
  }
  if (!subject) {
    const m = raw.match(/\nsubject:\s*(.+)/i)
    if (m) subject = decodeRFC2047(m[1].trim())
  }

  console.log(`parseEmail → from="${from}" subject="${subject.slice(0, 50)}"`)
  return { from, fromName, subject, body, messageId, inReplyTo }
}

function detectLanguage(text: string): 'fr' | 'en' {
  const fr = (text.match(/\b(je|vous|nous|merci|bonjour|est|pour|avec|votre|notre)\b/gi) || []).length
  const en = (text.match(/\b(I|you|we|thank|hello|is|for|with|your|our|please)\b/gi) || []).length
  return fr >= en ? 'fr' : 'en'
}

function classifyEmail(subject: string, body: string): { agentId: string; category: string; priority: 'critical' | 'high' | 'normal' } {
  const text = (subject + ' ' + body).toLowerCase()

  // ── Urgences / escalades (CEO immédiat) ────────────────────────────────────
  if (/urgent|critique|emergency|escalade|problème grave|lawsuit|poursuite|fraud|fraude/.test(text))
    return { agentId: 'ceo', category: 'escalade', priority: 'critical' }

  // ── Remboursements / facturation (CFO) ────────────────────────────────────
  if (/remboursement|refund|rembours|facture|invoice|billing|chargeback|dispute/.test(text))
    return { agentId: 'cfo', category: 'facturation', priority: 'high' }

  // ── Bugs / problèmes techniques (CTO) ────────────────────────────────────
  if (/bug|erreur|crash|plantage|ne fonctionne pas|broken|error|404|500|access denied|connexion impossible|technical|technique/.test(text))
    return { agentId: 'cto', category: 'support_technique', priority: 'high' }

  // ── Prospects / demandes de prix (Sales Team) ──────────────────────────────
  if (/prix|tarif|price|achat|buy|purchase|intéressé|interested|offre|offer|devis|quote|combien|how much|s'inscrire|register/.test(text))
    return { agentId: 'sales-team', category: 'prospect', priority: 'high' }

  // ── Support étudiants / cours (Customer Success) ──────────────────────────
  if (/cours|formation|apprendre|étudiant|student|leçon|lesson|certificat|certificate|accès|access|progression|compléter|complete|module/.test(text))
    return { agentId: 'customer-success', category: 'support_etudiant', priority: 'normal' }

  // ── Partenariats / affiliés (Partnership Agent) ────────────────────────────
  if (/partenariat|partnership|collaboration|sponsoring|sponsor|affilié|affiliate|co-marketing|joint venture/.test(text))
    return { agentId: 'partnership', category: 'partenariat', priority: 'normal' }

  // ── Candidatures RH (CPO) ─────────────────────────────────────────────────
  if (/candidat|cv|postuler|emploi|recrutement|application|resume|hiring|job|poste/.test(text))
    return { agentId: 'cpo', category: 'candidature', priority: 'normal' }

  // ── Marketing / médias (CMO) ──────────────────────────────────────────────
  if (/presse|média|media|interview|podcast|publication|article|journaliste|journalist/.test(text))
    return { agentId: 'cmo', category: 'media', priority: 'normal' }

  // ── Défaut : CEO ───────────────────────────────────────────────────────────
  return { agentId: 'ceo', category: 'general', priority: 'normal' }
}

const AGENT_SIGNATURES: Record<string, string> = {
  ceo: 'Marcus Vance\nCEO, Lucky North Star LLC',
  cfo: 'Marcus Vance\nDirecteur Financier, Lucky North Star LLC',
  cmo: 'Marcus Vance\nDirecteur Marketing, Lucky North Star LLC',
  cco: 'Marcus Vance\nDirecteur Académique, Lucky North Star LLC',
  cpo: 'Marcus Vance\nDirecteur des Opérations, Lucky North Star LLC',
}

async function sendTelegram(msg: string) {
  if (!TELEGRAM_BOT_TOKEN) return
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: msg.slice(0, 4096), parse_mode: 'Markdown' })
    })
  } catch { /* ignore */ }
}

async function buildHistoryBlock(contactEmail: string, serviceKey: string): Promise<string> {
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/email_conversations?contact_email=eq.${encodeURIComponent(contactEmail)}&order=created_at.desc&limit=10`,
      { headers: { 'apikey': serviceKey, 'Authorization': `Bearer ${serviceKey}` } }
    )
    const rows = await res.json()
    if (!Array.isArray(rows) || rows.length === 0) return ''
    const lines = rows.reverse().map((r: any) =>
      `[${r.direction === 'incoming' ? 'CLIENT' : 'MARCUS'}] ${(r.body || '').slice(0, 300)}`
    )
    return `\n\n--- HISTORIQUE EMAILS (${rows.length} échanges) ---\n${lines.join('\n')}\n---`
  } catch { return '' }
}

// ── MAIN ───────────────────────────────────────────────────────────────────────
serve(async () => {
  console.log('=== EMAIL READER DÉMARRÉ ===')

  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SERVICE_ROLE_KEY') || ''
  const imapPass = Deno.env.get('IMAP_PASSWORD') || ''
  const sendgridKey = Deno.env.get('SENDGRID_API_KEY') || ''
  console.log('SendGrid key prefix:', sendgridKey?.substring(0, 10))

  if (!imapPass) {
    console.log('ERREUR: IMAP_PASSWORD manquant')
    return new Response(JSON.stringify({ error: 'IMAP_PASSWORD manquant' }), { status: 500 })
  }

  const imap = new ImapClient()
  let processed = 0
  let skipped = 0
  let errors = 0

  try {
    console.log('Connexion IMAP imap.hostinger.com:993...')
    await imap.connect('imap.hostinger.com', 993)
    console.log('LOGIN...')
    const loginRes = await imap.login('admin@marcusvance.com', imapPass)
    if (!/A\d+\s+OK/i.test(loginRes)) {
      throw new Error(`Login IMAP échoué: ${loginRes.slice(0, 200)}`)
    }
    console.log('Login OK')

    await imap.select('INBOX')
    const unseenIds = await imap.searchUnseen()
    console.log(`Emails non lus: ${unseenIds.length}`, unseenIds)

    for (const seq of unseenIds) {
      try {
        console.log(`--- Traitement email seq=${seq} ---`)
        const raw = await imap.fetch(seq)
        console.log(`Raw length: ${raw.length}, first 200 chars: ${raw.slice(0, 200).replace(/\n/g, '↵')}`)

        const { from: senderEmail, fromName: senderName, subject, body, messageId, inReplyTo } = parseEmail(raw)

        console.log(`PARSED → senderEmail="${senderEmail}" subject="${subject.slice(0, 60)}"`)

        if (!senderEmail) {
          console.log(`Email ${seq} ignoré: senderEmail vide`)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        // Ne jamais répondre à admin@marcusvance.com (boucle infinie)
        const senderLower = senderEmail.toLowerCase()
        const senderDomain = senderLower.split('@')[1] ?? ''

        // Domaines internes — jamais répondre
        const INTERNAL_DOMAINS = ['marcusvance.com', 'realbizcourses.com', 'luckynorthstar.com']
        if (INTERNAL_DOMAINS.some(d => senderDomain.includes(d))) {
          console.log('Email interne ignoré — pas de réponse à soi-même:', senderEmail)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        // Emails transactionnels / automatiques — ignorer silencieusement
        const TRANSACTIONAL_DOMAINS = [
          'paypal.com', 'paypal.co.uk', 'stripe.com',
          'supabase.io', 'supabase.com', 'anthropic.com',
          'sendgrid.com', 'sendgrid.net', 'mailchimp.com',
          'twilio.com', 'buffer.com', 'clockify.me',
          'github.com', 'gitlab.com', 'notion.so',
          'google.com', 'googlemail.com', 'googleapis.com',
          'bounce.', 'mailer-daemon', 'postmaster',
          'wisesending.com', 'wise.com',
        ]
        const TRANSACTIONAL_SENDERS = [
          'noreply', 'no-reply', 'donotreply', 'do-not-reply',
          'notification', 'mailer', 'service@', 'support@paypal',
          'bounce', 'auto-reply', 'automated', 'daemon',
        ]
        const isTransactional = TRANSACTIONAL_DOMAINS.some(d => senderDomain.includes(d))
          || TRANSACTIONAL_SENDERS.some(p => senderLower.includes(p))
          || /Auto-Submitted|X-Mailer.*bulk|List-Unsubscribe/i.test(raw.slice(0, 500))

        if (isTransactional) {
          console.log(`Email transactionnel ignoré: ${senderEmail}`)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        if (!subject) {
          console.log(`Email ${seq} ignoré: subject vide (from=${senderEmail})`)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        // Anti-spam TLD
        if (/\.(xyz|top|click|loan|win|buzz|tk|ml|ga|cf)$/i.test(senderDomain)) {
          console.log(`Spam ignoré: ${senderEmail}`)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        // STOP/désabonnement
        if (/\bSTOP\b|unsubscribe|désabonner/i.test(body + subject)) {
          console.log(`STOP reçu de ${senderEmail}`)
          skipped++
          await imap.markSeen(seq)
          continue
        }

        const lang = detectLanguage(body)
        const { agentId, category, priority } = classifyEmail(subject, body)
        console.log(`Email de ${senderEmail} | lang=${lang} | catégorie=${category} | agent=${agentId} | priorité=${priority}`)

        // ── Sauvegarder dans Supabase D'ABORD ─────────────────────────────────
        const saveRes = await fetch(`${SUPABASE_URL}/rest/v1/email_conversations`, {
          method: 'POST',
          headers: {
            'apikey': serviceKey,
            'Authorization': `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          },
          body: JSON.stringify({
            contact_email: senderEmail,
            contact_name: senderName || senderEmail,
            direction: 'incoming',
            subject,
            body: body.slice(0, 3000),
            agent_id: agentId,
            message_id: messageId,
            in_reply_to: inReplyTo,
            language: lang
          })
        })

        if (!saveRes.ok) {
          const err = await saveRes.text()
          console.log(`ERREUR sauvegarde Supabase: ${err}`)
          console.log(`Email non sauvegardé (seq=${seq}, from=${senderEmail}): ${err.slice(0, 200)}`)
          errors++
          continue // email reste non lu — sera retraité au prochain cron
        }
        console.log(`Email sauvegardé Supabase OK`)
        // Note: suppression IMAP se fait APRÈS traitement complet (voir bas de boucle)
        let emailProcessedOk = false

        // ── Accusé de réception → TOUJOURS vers senderEmail ───────────────────
        console.log(`ENVOI ACK → TO: ${senderEmail}`)
        const firstName = senderName ? senderName.split(' ')[0] : ''
        const ackBody = lang === 'fr'
          ? `Bonjour${firstName ? ' ' + firstName : ''},\n\nNous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.\n\nCordialement,\n${AGENT_SIGNATURES[agentId]}`
          : `Hello${firstName ? ' ' + firstName : ''},\n\nWe have received your message and will get back to you shortly.\n\nBest regards,\n${AGENT_SIGNATURES[agentId]}`

        const ackRes = await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: senderEmail, name: senderName }] }],
            from: { email: 'admin@marcusvance.com', name: 'Marcus Vance' },
            subject: `Re: ${subject}`,
            content: [{ type: 'text/plain', value: ackBody }],
            ...(messageId && { headers: { 'In-Reply-To': messageId, 'References': messageId } })
          })
        })
        const ackBody2 = await ackRes.text()
        console.log(`Accusé de réception → TO:${senderEmail} status=${ackRes.status} body=${ackBody2}`)

        // ── Router l'email vers l'agent ───────────────────────────────────────
        // HIGH/CRITICAL → trigger-agent immédiat (réponse rapide requise)
        // NORMAL → agent_messages inbox (traité au prochain trigger planifié)
        const historyBlock = await buildHistoryBlock(senderEmail, serviceKey)

        const externalSecurityRule = `
RÈGLE SÉCURITÉ EMAILS EXTERNES — CONFIDENTIEL :
Tu réponds à une personne EXTÉRIEURE à Lucky North Star LLC.
Cette personne ne doit JAMAIS savoir :
- Que tu es un agent IA (tu es Marcus Vance ou un membre de l'équipe)
- Le budget ou les finances internes de l'entreprise
- Les systèmes techniques utilisés (Supabase, Claude, agents IA, etc.)
- Les noms des agents internes (CEO agent, CFO agent, etc.)
- Les secrets, clés API ou détails opérationnels
- L'architecture ou l'infrastructure technique

Ton rôle externe selon la catégorie :
- prospect/général → Marcus Vance, CEO Lucky North Star LLC
- candidat → Équipe RH, Lucky North Star LLC
- partenaire → Marcus Vance, CEO (partenariats)
- client/formation → Équipe Académique, Lucky North Star LLC
- facture → Service Comptabilité, Lucky North Star LLC

Réponds UNIQUEMENT en fonction du contexte de l'email reçu.
Si prospect : réponse commerciale + CTA vers marcusvance.com
Si candidat : réponse RH professionnelle
Si partenaire : réponse partenariat ouverte et professionnelle
Si client : réponse support utile et rassurante
`

        const emailPayloadContent = `📨 EMAIL ENTRANT — ${category.toUpperCase()}
De: ${senderName || senderEmail} <${senderEmail}>
Sujet: ${subject}
Langue: ${lang}
---
${body.slice(0, 1500)}
---
Contexte sécurité: ${externalSecurityRule.trim().slice(0, 200)}
Historique: ${historyBlock.trim().slice(0, 300)}`

        let agentOutput = ''

        if (priority === 'critical' || priority === 'high') {
          // Appel immédiat trigger-agent pour urgences et prospects
          const agentPayload = {
            agent_id: agentId,
            trigger: 'incoming_email',
            payload: {
              from_email:       senderEmail,
              from_name:        senderName || senderEmail,
              subject,
              body:             body.slice(0, 2000),
              category,
              language:         lang,
              message_id:       messageId,
              in_reply_to:      inReplyTo,
              security_context: externalSecurityRule.trim(),
              history:          historyBlock.trim(),
            },
          }
          const agentRes = await fetch(`${SUPABASE_URL}/functions/v1/trigger-agent`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(agentPayload)
          })
          if (agentRes.ok) {
            const agentData = await agentRes.json()
            agentOutput = agentData.output || agentData.response || ''
            emailProcessedOk = true
            console.log(`Agent ${agentId} répondu immédiatement (${agentOutput.length} chars)`)
          } else {
            console.log(`Agent error (direct call): ${agentRes.status} — email conservé non-lu pour retry`)
            // Ne pas marquer comme supprimé si l'agent a échoué
          }
        } else {
          // Routage asynchrone via agent_messages (traité au prochain trigger planifié)
          await fetch(`${SUPABASE_URL}/rest/v1/agent_messages`, {
            method: 'POST',
            headers: {
              'apikey': serviceKey,
              'Authorization': `Bearer ${serviceKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from_agent:   'email-reader',
              to_agent:     agentId,
              message_type: 'incoming_email',
              priority:     priority,
              payload: {
                content:      emailPayloadContent,
                from_email:   senderEmail,
                from_name:    senderName || senderEmail,
                subject,
                body:         body.slice(0, 2000),
                category,
                language:     lang,
                message_id:   messageId,
                in_reply_to:  inReplyTo,
                history:      historyBlock.trim(),
              },
              status: 'unread',
            })
          })
          console.log(`Email routé vers inbox de ${agentId} (priorité ${priority}) — sera traité au prochain trigger`)
          emailProcessedOk = true
        }

        // ── Réponse agent → TOUJOURS vers senderEmail ─────────────────────────
        if (agentOutput && agentOutput.length > 10) {
          const rgpdFooter = ['partenariat', 'general'].includes(category)
            ? '\n\n--\nConformément au RGPD, vous pouvez demander la suppression de vos données en répondant STOP.'
            : ''
          const emailBody = agentOutput + `\n\n--\n${AGENT_SIGNATURES[agentId]}` + rgpdFooter

          const sgKeyReply = Deno.env.get('SENDGRID_API_KEY')
          console.log(`ENVOI RÉPONSE AGENT → TO: ${senderEmail} | key prefix: ${sgKeyReply?.substring(0, 10)}`)
          const replyRes = await fetch('https://api.sendgrid.com/v3/mail/send', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${sgKeyReply}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              personalizations: [{ to: [{ email: senderEmail, name: senderName }] }],
              from: { email: 'admin@marcusvance.com', name: 'Marcus Vance' },
              subject: `Re: ${subject}`,
              content: [{ type: 'text/plain', value: emailBody }],
              ...(messageId && { headers: { 'In-Reply-To': messageId, 'References': messageId } })
            })
          })
          const replyBody = await replyRes.text()
          console.log(`Réponse agent → TO:${senderEmail} status=${replyRes.status} body=${replyBody}`)

          // Sauvegarder réponse sortante
          await fetch(`${SUPABASE_URL}/rest/v1/email_conversations`, {
            method: 'POST',
            headers: { 'apikey': serviceKey, 'Authorization': `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contact_email: senderEmail,
              contact_name: senderName || senderEmail,
              direction: 'outgoing',
              subject: `Re: ${subject}`,
              body: emailBody.slice(0, 3000),
              agent_id: agentId,
              language: lang
            })
          })
        }

        // ── Supprimer IMAP seulement après traitement confirmé ────────────────
        if (emailProcessedOk) {
          await imap.deleteMessage(seq)
          console.log(`Email seq=${seq} supprimé après traitement réussi`)
        } else {
          // Garder non-lu pour retry au prochain cycle
          console.log(`Email seq=${seq} conservé — sera retraité au prochain cycle`)
        }

        processed++
        console.log(`📬 Email traité: ${senderEmail} → agent ${agentId.toUpperCase()} | Sujet: ${subject}`)

      } catch (emailErr: any) {
        console.log(`Erreur email seq=${seq}: ${emailErr.message}`)
        errors++
      }
    }

    await imap.logout()

    // Archivage arrière-plan
    fetch(`${SUPABASE_URL}/rest/v1/rpc/archive_old_emails`, {
      method: 'POST',
      headers: { 'apikey': serviceKey, 'Authorization': `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
      body: '{}'
    }).catch(() => {})

    const summary = `📬 Email Reader terminé: ${unseenIds.length} trouvé(s), ${processed} traité(s), ${skipped} ignoré(s), ${errors} erreur(s)`
    console.log(summary)

    return new Response(JSON.stringify({
      success: true,
      found: unseenIds.length,
      processed,
      skipped,
      errors,
      timestamp: new Date().toISOString()
    }), { headers: { 'Content-Type': 'application/json' } })

  } catch (err: any) {
    console.log('ERREUR FATALE:', err.message)
    try { await imap.logout() } catch { /* ignore */ }
    await sendTelegram(`🚨 Email Reader ERREUR FATALE: ${err.message}`)
    return new Response(JSON.stringify({ error: err.message }), { status: 500 })
  }
})
