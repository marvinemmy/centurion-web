// ============================================================
// PROJET CENTURION — Edge Function: trigger-agent v2
// Lucky North Star LLC — AI Agent Operating System
// Features: budget enforcement, model routing, inter-agent inbox, operator tasks
// Runtime: Deno / Supabase Edge Functions
// ============================================================

import { createClient } from "npm:@supabase/supabase-js@2";
import Anthropic from "npm:@anthropic-ai/sdk";

// ── Types ────────────────────────────────────────────────────────────────────

interface TriggerRequest {
  agent_id: string;          // e.g. 'ceo', 'cfo', 'cmo'
  trigger: string;           // e.g. 'weekly_briefing', 'stripe_check'
  payload?: Record<string, unknown>;
  session_id?: string;
}

interface AgentRow {
  agent_id: string;
  label: string;
  system_prompt: string;
  model: string;
  budget_monthly: number;
  spent_this_month: number;
  reports_to: string | null;
  status: string;
  metadata: Record<string, unknown>;
}

interface MessageRow {
  id: string;
  from_agent: string;
  to_agent: string;
  message_type: string;
  priority: string;
  payload: { content?: string; data?: unknown };
}

interface MemoryRow {
  key: string;
  memory_type: string;
  content: unknown;
  importance: number;
}

// ── Budget States (from DOCX spec) ───────────────────────────────────────────
type BudgetState = "NORMAL" | "ECONOMY_MODE" | "HAIKU_ONLY" | "SUSPENDED";

function getBudgetState(spent: number, budget: number): BudgetState {
  if (budget <= 0) return "NORMAL";
  const ratio = spent / budget;
  if (ratio > 1.0)  return "SUSPENDED";
  if (ratio > 0.90) return "HAIKU_ONLY";
  if (ratio > 0.75) return "ECONOMY_MODE";
  return "NORMAL";
}

// ── Model Routing (from DOCX spec) ───────────────────────────────────────────
// Strategic triggers use Sonnet; routine use Haiku; budget pressure forces Haiku
const STRATEGIC_TRIGGERS = new Set([
  "weekly_briefing", "strategic_decision", "performance_audit",
  "compliance_review", "hr_review", "content_pipeline",
]);

const MODEL_HAIKU  = "claude-haiku-4-5-20251001";
const MODEL_SONNET = "claude-sonnet-4-6";
const MODEL_OPUS   = "claude-opus-4-7";  // reserved for critical CEO decisions only

function selectModel(agent: AgentRow, trigger: string, budgetState: BudgetState): string {
  // Budget pressure always wins
  if (budgetState === "HAIKU_ONLY" || budgetState === "SUSPENDED") return MODEL_HAIKU;
  if (budgetState === "ECONOMY_MODE") {
    return STRATEGIC_TRIGGERS.has(trigger) ? MODEL_SONNET : MODEL_HAIKU;
  }
  // Normal budget: use agent's configured model, Haiku for routine operational agents
  const HAIKU_AGENTS = new Set(["cfo", "cdo", "tech-team", "marketing-team", "content-team", "sales-team", "data-bi"]);
  if (HAIKU_AGENTS.has(agent.agent_id) && !STRATEGIC_TRIGGERS.has(trigger)) return MODEL_HAIKU;
  return agent.model ?? MODEL_SONNET;
}

// ── Token Pricing USD per 1M tokens ──────────────────────────────────────────
const PRICING: Record<string, { input: number; output: number }> = {
  [MODEL_HAIKU]:  { input: 0.80,  output: 4.00  },
  [MODEL_SONNET]: { input: 3.00,  output: 15.00 },
  [MODEL_OPUS]:   { input: 15.00, output: 75.00 },
};

function calcCost(model: string, inputTok: number, outputTok: number): number {
  const p = PRICING[model] ?? PRICING[MODEL_SONNET];
  return (inputTok / 1_000_000) * p.input + (outputTok / 1_000_000) * p.output;
}

// ── CORS ──────────────────────────────────────────────────────────────────────
const CORS = {
  "Access-Control-Allow-Origin":  "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

// ── executeAPICall : appel direct vers system-connector ──────────────────────
async function executeAPICall(
  service: string,
  action: string,
  params: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const res = await fetch(
    `${Deno.env.get("SUPABASE_URL")}/functions/v1/system-connector`,
    {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      },
      body: JSON.stringify({ service, action, params }),
    },
  );
  return await res.json();
}

// ── Main Handler ──────────────────────────────────────────────────────────────
Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const startTime = Date.now();

  const supabaseUrl  = Deno.env.get("SUPABASE_URL")!;
  const serviceKey   = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY")!;

  const supabase  = createClient(supabaseUrl, serviceKey);
  const anthropic = new Anthropic({ apiKey: anthropicKey });

  let agentId: string | null = null;
  const sessionId = crypto.randomUUID();

  try {
    const body: TriggerRequest = await req.json();
    const { trigger, payload = {} } = body;
    agentId = body.agent_id;

    if (!agentId || !trigger) {
      return json({ error: "Missing required fields: agent_id, trigger" }, 400);
    }

    // ── Anti-doublon : skip si même agent_id + trigger dans les 60 dernières secondes ──
    const recentCheck = await supabase
      .from('audit_log')
      .select('id')
      .eq('agent_id', agentId)
      .eq('action_type', trigger)
      .gte('created_at', new Date(Date.now() - 60000).toISOString())
      .limit(1);

    if (recentCheck.data && recentCheck.data.length > 0) {
      console.log(`Doublon détecté — agent=${agentId} trigger=${trigger} — skip`);
      return json({ skipped: true, reason: 'duplicate' });
    }

    // ── 0. Charge mémoire + owner_briefing EN PREMIER ─────────────────────────
    const [{ data: earlyMemory }, { data: ownerBriefing }] = await Promise.all([
      supabase
        .from("agent_memory")
        .select("content, created_at, memory_type")
        .eq("agent_id", agentId)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("owner_briefing")
        .select("key, value")
        .order("key"),
    ]);

    // ── Test Wise API — balance + recipients + optional test transfer ─────────
    if (trigger === "wise_test") {
      const wiseKey = Deno.env.get("WISE_API_KEY") ?? "";
      const result: Record<string, unknown> = {};

      // Step 1: Get profile
      const profRes = await fetch("https://api.transferwise.com/v1/profiles", {
        headers: { "Authorization": `Bearer ${wiseKey}` },
      });
      const profiles = await profRes.json() as Array<Record<string, unknown>>;
      const profile = profiles.find((p) => p.type === "BUSINESS") ?? profiles[0];
      const profileId = String(profile?.id ?? "");
      result.profile = { id: profileId, type: profile?.type, currency: profile?.details };

      // Step 2: Get balances
      const balRes = await fetch(
        `https://api.transferwise.com/v4/profiles/${profileId}/balances?types=STANDARD`,
        { headers: { "Authorization": `Bearer ${wiseKey}` } },
      );
      const balances = await balRes.json();
      result.balances = balances;

      // Step 3: Get recipients
      const recRes = await fetch(
        `https://api.transferwise.com/v1/accounts?profile=${profileId}&size=50`,
        { headers: { "Authorization": `Bearer ${wiseKey}` } },
      );
      const recipients = await recRes.json() as Array<Record<string, unknown>>;
      result.recipients_count = Array.isArray(recipients) ? recipients.length : 0;
      result.recipients = Array.isArray(recipients)
        ? recipients.slice(0, 5).map((r) => ({
            id: r.id,
            name: (r.accountHolderName as string) ?? (r.name as string),
            currency: r.currency,
            active: r.active,
          }))
        : recipients;

      // Step 4: Attempt quote for $1 CAD to first active recipient (dry run)
      const activeRecipient = Array.isArray(recipients)
        ? recipients.find((r) => r.active === true)
        : null;

      if (activeRecipient) {
        // Use CAD as source, 10 CAD minimum to cover Wise fees (~$2.64 CAD)
        const testAmount = 10.00;
        const sourceCurrency = "CAD";
        const targetCurrency = String(activeRecipient.currency ?? "USD");
        const quoteRes = await fetch("https://api.transferwise.com/v1/quotes", {
          method: "POST",
          headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            profile:      Number(profileId),
            source:       sourceCurrency,
            target:       targetCurrency,
            sourceAmount: testAmount,
            rateType:     "FIXED",
          }),
        });
        const quote = await quoteRes.json() as Record<string, unknown>;
        result.test_quote = {
          status:      quoteRes.status,
          quote_id:    quote.id,
          rate:        quote.rate,
          fee:         quote.fee,
          source_amount: testAmount,
          target_amount: quote.targetAmount,
          error:       quote.error ?? quote.errors ?? null,
        };

        if (quoteRes.ok && quote.id) {
          // Sanitize reference — Wise only accepts [a-zA-Z0-9- ]
          const safeRef = "Test Centurion integration Wise";
          // Create transfer
          const xferRes = await fetch("https://api.transferwise.com/v1/transfers", {
            method: "POST",
            headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              targetAccount:         Number(activeRecipient.id),
              quote:                 quote.id,
              customerTransactionId: crypto.randomUUID(),
              details:               { reference: safeRef },
            }),
          });
          const transfer = await xferRes.json() as Record<string, unknown>;
          result.test_transfer = {
            status:      xferRes.status,
            transfer_id: transfer.id,
            transfer_status: transfer.status,
            error:       transfer.error ?? transfer.errors ?? null,
          };

          if (xferRes.ok && transfer.id) {
            // Fund from balance
            const fundRes = await fetch(
              `https://api.transferwise.com/v3/profiles/${profileId}/transfers/${transfer.id}/payments`,
              {
                method: "POST",
                headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
                body: JSON.stringify({ type: "BALANCE" }),
              },
            );
            const funded = await fundRes.json() as Record<string, unknown>;
            result.test_fund = {
              status:      fundRes.status,
              fund_status: funded.status,
              error:       funded.errorCode ?? funded.error ?? null,
            };

            if (fundRes.ok) {
              console.log(`Wise test transfer OK — ID: ${transfer.id}, status: ${funded.status}`);
            }
          }
        }
      } else {
        result.test_quote = { skipped: true, reason: "Aucun bénéficiaire actif trouvé sur ce compte Wise" };
      }

      return json({ success: true, wise_test: result });
    }

    // ── Test email direct SendGrid ────────────────────────────────────────────
    if (trigger === "email_test") {
      const sgKey = Deno.env.get("SENDGRID_API_KEY");
      console.log("SendGrid key prefix:", sgKey?.substring(0, 10));
      const testEmail = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method:  "POST",
        headers: {
          "Authorization": `Bearer ${sgKey}`,
          "Content-Type":  "application/json",
        },
        body: JSON.stringify({
          personalizations: [{ to: [{ email: "admin@marcusvance.com" }] }],
          from:    { email: "admin@marcusvance.com", name: "Marcus Vance" },
          subject: "Test Centurion Email System",
          content: [{ type: "text/html", value: "<p>Système email opérationnel.</p>" }],
        }),
      });
      console.log("SendGrid response status:", testEmail.status);
      const body = await testEmail.text();
      console.log("SendGrid response body:", body);
      return json({ success: testEmail.status === 202, email_status: testEmail.status, error: body || null });
    }

    // ── 1. Load agent from registry ──────────────────────────────────────────
    const { data: agent, error: agentErr } = await supabase
      .from("agent_registry")
      .select("agent_id,label,system_prompt,model,budget_monthly,spent_this_month,reports_to,status,metadata")
      .eq("agent_id", agentId)
      .single<AgentRow>();

    if (agentErr || !agent) {
      return json({ error: `Agent not found: ${agentId}` }, 404);
    }

    if (agent.status !== "active" && agent.status !== "probation") {
      return json({ error: `Agent ${agentId} is ${agent.status}` }, 403);
    }

    // ── 2. Budget enforcement ─────────────────────────────────────────────────
    const budgetState = getBudgetState(agent.spent_this_month, agent.budget_monthly);

    if (budgetState === "SUSPENDED") {
      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: trigger, action_data: payload,
        status: "suspended",
        budget_state: "SUSPENDED",
        cost_tokens: 0, cost_usd: 0,
      });
      // Alert CEO when a non-CEO agent is suspended
      if (agentId !== "ceo") {
        await supabase.from("agent_messages").insert({
          from_agent: agentId, to_agent: "ceo",
          message_type: "alert", priority: "critical",
          payload: {
            content: `🔴 ALERTE BUDGET: Agent ${agent.label} suspendu — budget mensuel dépassé. Budget: $${agent.budget_monthly}, Dépensé: $${agent.spent_this_month.toFixed(4)}`,
            data: { budget: agent.budget_monthly, spent: agent.spent_this_month },
          },
          status: "unread",
        });
      }
      return json({ success: false, status: "SUSPENDED", agent_id: agentId, budget_state: "SUSPENDED" }, 403);
    }

    // ── 3. Select model based on budget state ─────────────────────────────────
    const model = selectModel(agent, trigger, budgetState);

    // ── 4. Load inter-agent inbox (unread messages) ───────────────────────────
    const { data: inbox } = await supabase
      .from("agent_messages")
      .select("id, from_agent, to_agent, message_type, priority, payload")
      .eq("to_agent", agentId)
      .eq("status", "unread")
      .order("priority", { ascending: false })  // critical first
      .limit(10);

    const inboxMessages = (inbox ?? []) as MessageRow[];

    // ── 5. Load agent memory ──────────────────────────────────────────────────
    const { data: memories } = await supabase
      .from("agent_memory")
      .select("key, memory_type, content, importance")
      .eq("agent_id", agentId)
      .or("expires_at.is.null,expires_at.gt.now()")
      .order("importance", { ascending: false })
      .limit(20);

    // ── 5b. Load operational context (all agents) ─────────────────────────────
    const [{ data: recentAudit }, { data: pendingTasks }, { data: recentKpis }] = await Promise.all([
      supabase
        .from("audit_log")
        .select("action_type, status, cost_usd, execution_ms, created_at")
        .eq("agent_id", agentId)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("operator_tasks")
        .select("title, priority, status, created_at")
        .eq("assigned_by", agentId)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("agent_kpis")
        .select("metric_name, metric_value, metric_unit, created_at")
        .eq("agent_id", agentId)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    // ── 6. Build system prompt context ────────────────────────────────────────
    const inboxBlock = buildInboxBlock(inboxMessages);
    const budgetNote = budgetState !== "NORMAL"
      ? `\n\n⚠️ ÉTAT BUDGET: ${budgetState} — Dépensé: $${agent.spent_this_month.toFixed(4)} / $${agent.budget_monthly}/mois.`
      : "";

    const emailInstruction = `\n\n## ACTIONS DISPONIBLES — EXÉCUTION AUTOMATIQUE PAR LA EDGE FUNCTION

### EMAIL (SendGrid)
ACTION:SEND_EMAIL
TO: email@destinataire.com
SUBJECT: Objet ici
BODY: <p>Contenu HTML ici</p>
END_EMAIL

### WORDPRESS — Créer un article (marcusvance.com ou realbizcourses.com)
ACTION:WP_CREATE_POST
SITE: marcusvance (ou realbizcourses)
TITLE: Titre de l'article
STATUS: publish (ou draft)
CONTENT: <p>Contenu HTML complet</p>
EXCERPT: Résumé court
END_WP_POST

### WORDPRESS — Créer une page
ACTION:WP_CREATE_PAGE
SITE: marcusvance (ou realbizcourses)
TITLE: Titre de la page
STATUS: publish (ou draft)
CONTENT: <p>Contenu HTML complet</p>
END_WP_PAGE

### WOOCOMMERCE — Créer un coupon de réduction
ACTION:WC_CREATE_COUPON
CODE: COUPON2024
TYPE: percent (ou fixed_cart)
AMOUNT: 20
DESCRIPTION: Description du coupon
EXPIRY: 2024-12-31
MAX_USES: 100
END_WC_COUPON

### WOOCOMMERCE — Modifier le prix d'un produit
ACTION:WC_UPDATE_PRODUCT
PRODUCT_ID: 123
PRICE: 97.00
SALE_PRICE: 77.00
END_WC_PRODUCT

### WORDPRESS — Créer un compte utilisateur temporaire pour opérateur humain
⚠️ SÉCURITÉ : Les rôles autorisés sont UNIQUEMENT : editor, author, contributor, subscriber (JAMAIS administrator)
ACTION:WP_CREATE_USER
SITE: marcusvance (ou realbizcourses)
USERNAME: operateur_prenom
EMAIL: operateur@email.com
ROLE: editor
FIRST_NAME: Prénom
LAST_NAME: Nom
REASON: Raison de l'accès temporaire
EXPIRES_DAYS: 7
END_WP_USER

### PAIEMENT CRYPTO — Proposer option de paiement crypto
ACTION:CRYPTO_PAYMENT
AMOUNT: 97
CURRENCY: USD
PRODUCT: Nom du produit ou service
CUSTOMER_EMAIL: client@email.com
END_CRYPTO

### AIRTABLE — Insérer un enregistrement
ACTION:AIRTABLE_INSERT
TABLE: Contacts
DATA: {"Full Name": "Nom", "Email": "email@example.com"}
END_AIRTABLE

### STRIPE — Créer produit + lien de paiement
ACTION:STRIPE_CREATE
NAME: Nom du produit
PRICE: 9700
DESC: Description du produit
END_STRIPE

### RECHERCHE WEB
ACTION:WEB_SEARCH
QUERY: ta requête de recherche ici
END_SEARCH

### WHATSAPP (Twilio) — Envoyer un message WhatsApp
ACTION:SEND_WHATSAPP
TO: +15145551234
MESSAGE: Contenu du message WhatsApp ici (max 1600 chars)
END_WHATSAPP

### JOURNAL DÉCISION — Enregistrer une décision importante (long terme)
ACTION:LOG_DECISION
CATEGORY: stratégie (ou finance, marketing, opérations, rh, légal)
DECISION: Description précise de la décision prise
RATIONALE: Pourquoi cette décision a été prise
EXPECTED_OUTCOME: Résultat attendu dans X jours/semaines
END_DECISION

### EXPÉRIENCE A/B PROMPT (COO uniquement) — Tester 2 versions d'un prompt agent
ACTION:CREATE_PROMPT_EXPERIMENT
AGENT_ID: sales-team
DESCRIPTION: Tester approche directe vs consultative pour le sales pitch
VARIANT_A: [Contenu complet du prompt version A]
VARIANT_B: [Contenu complet du prompt version B]
END_EXPERIMENT

### DÉPLOYER GAGNANT A/B (COO uniquement) — Après évaluation
ACTION:DEPLOY_EXPERIMENT_WINNER
EXPERIMENT_ID: uuid-ici
WINNER: a (ou b)
RATIONALE: Raison du choix
END_DEPLOY

### MAILCHIMP — Ajouter un abonné à une audience
ACTION:MAILCHIMP_ADD_SUBSCRIBER
LIST_ID: abc123def456
EMAIL: client@email.com
FIRST_NAME: Prénom
LAST_NAME: Nom
TAGS: tag1,tag2
END_MC_SUBSCRIBER

### MAILCHIMP — Taguer un abonné existant
ACTION:MAILCHIMP_TAG_SUBSCRIBER
LIST_ID: abc123def456
EMAIL: client@email.com
TAGS: formation-achetée,vip
END_MC_TAG

### MAILCHIMP — Créer et envoyer une campagne email
ACTION:MAILCHIMP_SEND_CAMPAIGN
LIST_ID: abc123def456
SUBJECT: Objet de l'email
PREVIEW_TEXT: Texte d'aperçu (50 chars max)
FROM_NAME: Marcus Vance
REPLY_TO: admin@marcusvance.com
CONTENT: <p>Contenu HTML complet de l'email</p>
SEND_TIME: now (ou 2024-12-25T10:00:00)
END_MC_CAMPAIGN

### WISE — Ajouter un prestataire (bénéficiaire virement)
ACTION:WISE_ADD_RECIPIENT
NAME: Prénom Nom
CURRENCY: EUR
TYPE: iban
IBAN: FR7614508...
BIC: CECAFRPP
COUNTRY: FR
END_WISE_RECIPIENT

### WISE — Initier un virement (UNIQUEMENT après vérification du travail)
ACTION:WISE_TRANSFER
RECIPIENT_ID: 12345678
AMOUNT: 150
SOURCE_CURRENCY: CAD
TARGET_CURRENCY: EUR
REFERENCE: Paiement tâche #task-uuid — Nom du prestataire
TASK_ID: task-uuid-ici
END_WISE_TRANSFER

### VÉRIFICATION QUALITÉ + PAIEMENT CONDITIONNEL
⚠️ Ce bloc vérifie le travail AVANT de déclencher le paiement. Score minimum requis : 7/10.
ACTION:VERIFY_WORK
TASK_ID: task-uuid-ici
QUALITY_SCORE: 8
FEEDBACK: Description précise de la qualité du travail livré
DECISION: approved
PAYMENT_AMOUNT: 150
PAYMENT_CURRENCY: EUR
WISE_RECIPIENT_ID: 12345678
SOURCE_CURRENCY: CAD
END_VERIFY_WORK`;

    const realtimeContext = buildRealtimeContext(
      agent,
      (recentAudit  ?? []) as Array<Record<string, unknown>>,
      (pendingTasks ?? []) as Array<Record<string, unknown>>,
      inboxMessages,
      (memories     ?? []) as MemoryRow[],
      (recentKpis   ?? []) as Array<Record<string, unknown>>,
      earlyMemory   ?? [],
    );

    const briefingBlock = buildOwnerBriefing(ownerBriefing ?? []);
    const systemContent = briefingBlock + realtimeContext + agent.system_prompt + inboxBlock + budgetNote + emailInstruction;

    // ── 6b. Enrich payload with real API data ─────────────────────────────────
    const liveData: Record<string, unknown> = {};

    if (agentId === "cfo" || agentId === "ceo") {
      const stripe = await fetchStripeData().catch(() => null);
      if (stripe) liveData.stripe = stripe;
    }

    if (agentId === "cmo") {
      const ga4 = await fetchGA4Data().catch(() => null);
      if (ga4) liveData.ga4 = ga4;
    }

    const enrichedPayload = Object.keys(liveData).length > 0
      ? { ...payload, live_data: liveData }
      : payload;

    // ── 6c. Stripe context direct pour CFO/CEO ────────────────────────────────
    let stripeContext = "";
    if (agentId === "cfo" || agentId === "ceo" || trigger === "stripe_check") {
      try {
        const stripeKey = Deno.env.get("STRIPE_RESTRICTED_KEY");
        const [productsRes, chargesRes] = await Promise.all([
          fetch("https://api.stripe.com/v1/products?limit=100", {
            headers: { "Authorization": `Bearer ${stripeKey}` },
          }),
          fetch("https://api.stripe.com/v1/charges?limit=20", {
            headers: { "Authorization": `Bearer ${stripeKey}` },
          }),
        ]);
        const stripeProducts = await productsRes.json();
        const stripeCharges  = await chargesRes.json();
        const revenue = (stripeCharges.data ?? [])
          .filter((c: Record<string,unknown>) => c.status === "succeeded")
          .reduce((sum: number, c: Record<string,unknown>) => sum + (Number(c.amount) / 100), 0);
        stripeContext = `
--- DONNÉES STRIPE TEMPS RÉEL ---
Produits actifs : ${JSON.stringify((stripeProducts.data ?? []).map((p: Record<string,unknown>) => ({ id: p.id, name: p.name, active: p.active })))}
Nombre produits : ${stripeProducts.data?.length ?? 0}
Charges récentes : ${JSON.stringify((stripeCharges.data ?? []).map((c: Record<string,unknown>) => ({ amount: Number(c.amount)/100, currency: c.currency, status: c.status, date: new Date(Number(c.created)*1000).toISOString().slice(0,10) })))}
Revenue total (20 dernières charges succeeded) : ${revenue.toFixed(2)}$
--- FIN DONNÉES STRIPE ---`;
      } catch (e: unknown) {
        console.log("Stripe context error:", (e as Error).message);
      }
    }

    // ── Agent context routing — which agents need which data ─────────────────
    const NEEDS_STRIPE  = new Set(["ceo","cfo","ca","cro","data-bi","sales-team"]);
    const NEEDS_WISE    = new Set(["ceo","cfo","ca","coo"]);
    const NEEDS_WC      = new Set(["ceo","cmo","cro","cco","ca","customer-success","sales-team","content-team","data-bi"]);
    const NEEDS_DRIVE   = new Set(["ceo","cto","tech-team","coo"]);
    const NEEDS_GA4     = new Set(["ceo","cmo","cdo","data-bi","marketing-team"]);
    const NEEDS_ADS     = new Set(["ceo","cmo","cdo","data-bi"]);
    const NEEDS_AIRTABLE = new Set(["cro","sales-team","cdo","partnership","cmo"]);
    const NEEDS_BUFFER  = new Set(["cmo","cco","content-team","marketing-team"]);
    const NEEDS_CLOCKIFY = new Set(["coo","cpo","ca"]);
    const NEEDS_MAILCHIMP = new Set(["cmo","cco","content-team","marketing-team","ca"]);
    const NEEDS_WP_MARCUS = new Set(["ceo","cto","tech-team","cco","content-team","cmo","cdo"]);
    const NEEDS_WP_RBC   = new Set(["ceo","cto","tech-team","cco","content-team","cro","ca","customer-success","cmo","cdo"]);
    const NEEDS_CRYPTO   = new Set(["ceo","cfo","ca"]);

    // ── 6d. Wise context — soldes + virements récents complets ──────────────
    let wiseContext = "";
    if (!NEEDS_WISE.has(agentId)) { wiseContext = ""; } else
    try {
      const wiseKey = Deno.env.get("WISE_API_KEY");
      const profRes = await fetch("https://api.transferwise.com/v1/profiles", {
        headers: { "Authorization": `Bearer ${wiseKey}` },
      });
      const profiles = await profRes.json() as Array<Record<string, unknown>>;
      const profile = profiles.find((p) => p.type === "BUSINESS") ?? profiles[0];
      const profileId = profile?.id;

      if (profileId) {
        const [balancesRes, transfersRes, recipientsRes] = await Promise.allSettled([
          fetch(`https://api.transferwise.com/v4/profiles/${profileId}/balances?types=STANDARD`, {
            headers: { "Authorization": `Bearer ${wiseKey}` },
          }),
          fetch(`https://api.transferwise.com/v1/transfers?profile=${profileId}&limit=10&offset=0`, {
            headers: { "Authorization": `Bearer ${wiseKey}` },
          }),
          fetch(`https://api.transferwise.com/v1/accounts?profile=${profileId}`, {
            headers: { "Authorization": `Bearer ${wiseKey}` },
          }),
        ]);
        const balances   = balancesRes.status   === "fulfilled" && balancesRes.value.ok   ? await balancesRes.value.json()   as Array<Record<string, unknown>> : [];
        const transfers  = transfersRes.status  === "fulfilled" && transfersRes.value.ok  ? await transfersRes.value.json()  as Array<Record<string, unknown>> : [];
        const recipients = recipientsRes.status === "fulfilled" && recipientsRes.value.ok ? await recipientsRes.value.json() as Array<Record<string, unknown>> : [];

        const balanceLines = (Array.isArray(balances) ? balances : []).map((b) => {
          const amt = b.amount as Record<string, unknown>;
          return `  ${amt?.currency}: ${Number(amt?.value ?? 0).toFixed(2)}`;
        }).join("\n");

        const xferLines = (Array.isArray(transfers) ? transfers : []).map((t) =>
          `  #${t.id} | ${t.status} | ${t.sourceCurrency} ${t.sourceValue} → ${t.targetCurrency} ${t.targetValue} | Réf: ${(t.details as Record<string,unknown>)?.reference ?? ""} | ${String(t.created ?? "").slice(0,10)}`
        ).join("\n");

        const recipientLines = (Array.isArray(recipients) ? recipients : []).map((r) => {
          const details = r.details as Record<string, unknown>;
          return `  ID:${r.id} | ${r.currency} | ${r.accountHolderName} | ${details?.iban ?? details?.email ?? ""}`;
        }).join("\n");

        wiseContext = `--- WISE COMPTE COMPLET (Profile: ${profileId} — ${profile?.type}) ---
SOLDES ACTUELS :
${balanceLines || "  (aucun solde)"}

VIREMENTS RÉCENTS (10 derniers) :
${xferLines || "  (aucun virement)"}

BÉNÉFICIAIRES ENREGISTRÉS :
${recipientLines || "  (aucun bénéficiaire)"}

ACTIONS DISPONIBLES :
→ Lire soldes et opérations (en temps réel ci-dessus)
→ Ajouter un bénéficiaire (ACTION:WISE_ADD_RECIPIENT)
→ Initier un virement (ACTION:WISE_TRANSFER) — UNIQUEMENT après vérification du travail
→ Vérifier qualité + payer (ACTION:VERIFY_WORK) — score min 7/10 requis
--- FIN WISE ---`;
      } else {
        wiseContext = "--- WISE: Profil non trouvé ---";
      }
    } catch (e: unknown) { wiseContext = `⚠️ WISE API INDISPONIBLE: ${(e as Error).message} — Ne pas supposer que les soldes sont à zéro. Réessayer plus tard.`; }

    // ── 6e. Google Drive context (CACHED 15 min) ─────────────────────────────
    let driveContext = "";
    if (!NEEDS_DRIVE.has(agentId)) { driveContext = ""; } else
    try {
      const saJson = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
      if (!saJson) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON not set");
      const driveFiles = await getCachedData<Array<Record<string, unknown>>>(
        supabase, "google_drive_files",
        async () => {
          const token = await getGoogleAccessToken(saJson, "https://www.googleapis.com/auth/drive.readonly");
          const res = await fetch(
            "https://www.googleapis.com/drive/v3/files?pageSize=100&fields=files(id,name,mimeType,size)&includeItemsFromAllDrives=true&supportsAllDrives=true",
            { headers: { "Authorization": `Bearer ${token}` } },
          );
          const data = await res.json() as { files?: Array<Record<string, unknown>> };
          return data.files ?? [];
        },
        900, // 15 min cache
      );
      driveContext = `--- GOOGLE DRIVE COMPLET ---
Fichiers trouvés : ${driveFiles.length}
${driveFiles.map((f) => `- ${f.name} (${f.mimeType})`).join("\n") || "Aucun fichier"}
--- FIN DRIVE ---`;
    } catch (e: unknown) { driveContext = `⚠️ DRIVE API INDISPONIBLE: ${(e as Error).message}`; }

    // ── 6f. WooCommerce context (pagination complète — CACHED 10 min) ─────────
    let wcContext = "";
    if (!NEEDS_WC.has(agentId)) { wcContext = ""; } else
    try {
      const allProducts = await getCachedData<Array<Record<string, unknown>>>(
        supabase,
        "woocommerce_all_products",
        async () => {
          let products: Array<Record<string, unknown>> = [];
          let page = 1;
          while (true) {
            const res = await fetch(
              `${Deno.env.get("WORDPRESS_URL")}/wp-json/wc/v3/products?per_page=100&page=${page}&status=publish`,
              { headers: { "Authorization": `Basic ${btoa((Deno.env.get("WC_CONSUMER_KEY") || "") + ":" + (Deno.env.get("WC_CONSUMER_SECRET") || ""))}` } },
            );
            const batch = await res.json() as Array<Record<string, unknown>>;
            if (!Array.isArray(batch) || batch.length < 100) { if (Array.isArray(batch)) products = products.concat(batch); break; }
            products = products.concat(batch);
            page++;
            if (page > 20) break;
          }
          return products;
        },
        600, // 10 min cache — product list rarely changes
      );
      wcContext = `--- WOOCOMMERCE COMPLET ---
Total produits : ${allProducts.length}
${allProducts.slice(0, 100).map((p) => `- ${p.name} | $${p.price} | ${p.permalink}`).join("\n")}
${allProducts.length > 100 ? `... et ${allProducts.length - 100} autres produits` : ""}
--- FIN WOOCOMMERCE ---`;
      console.log("WooCommerce loaded:", allProducts.length, "products (from cache or live)");
    } catch (e: unknown) { wcContext = `⚠️ WOOCOMMERCE INDISPONIBLE: ${(e as Error).message} — Ne pas modifier les produits sans données fraîches.`; }

    // ── 6f2. Airtable context ─────────────────────────────────────────────────
    let airtableContext = "";
    if (!NEEDS_AIRTABLE.has(agentId)) { airtableContext = ""; } else
    try {
      const airtableRes = await fetch(
        `https://api.airtable.com/v0/${Deno.env.get("AIRTABLE_BASE_ID")}/Contacts?maxRecords=50`,
        { headers: { "Authorization": `Bearer ${Deno.env.get("AIRTABLE_API_KEY")}` } },
      );
      const airtableData = await airtableRes.json() as { records?: unknown[] };
      airtableContext = `--- AIRTABLE ---
Contacts: ${airtableData.records?.length ?? 0} entrées
--- FIN AIRTABLE ---`;
    } catch (e: unknown) { airtableContext = `⚠️ AIRTABLE INDISPONIBLE: ${(e as Error).message}`; }

    // ── 6f3. Buffer context ───────────────────────────────────────────────────
    let bufferContext = "";
    if (!NEEDS_BUFFER.has(agentId)) { bufferContext = ""; } else
    try {
      const bufferRes = await fetch(
        "https://api.bufferapp.com/1/profiles.json",
        { headers: { "Authorization": `Bearer ${Deno.env.get("BUFFER_API_KEY")}` } },
      );
      const bufferData = await bufferRes.json() as Array<Record<string, unknown>>;
      bufferContext = `--- BUFFER ---
Profils: ${Array.isArray(bufferData) ? bufferData.length : 0}
${Array.isArray(bufferData) ? bufferData.map((p: Record<string, unknown>) => `- ${p.service}: ${p.formatted_username}`).join("\n") : "Aucun"}
--- FIN BUFFER ---`;
    } catch (e: unknown) { bufferContext = `⚠️ BUFFER INDISPONIBLE: ${(e as Error).message}`; }

    // ── 6f4. Clockify context ─────────────────────────────────────────────────
    let clockifyContext = "";
    if (!NEEDS_CLOCKIFY.has(agentId)) { clockifyContext = ""; } else
    try {
      const clockifyRes = await fetch(
        "https://api.clockify.me/api/v1/user",
        { headers: { "X-Api-Key": Deno.env.get("CLOCKIFY_API_KEY") ?? "" } },
      );
      const clockifyData = await clockifyRes.json() as Record<string, unknown>;
      clockifyContext = `--- CLOCKIFY ---
User: ${clockifyData.name ?? "Non configuré"}
Workspace: ${clockifyData.defaultWorkspace ?? "Non configuré"}
--- FIN CLOCKIFY ---`;
    } catch (e: unknown) { clockifyContext = `⚠️ CLOCKIFY INDISPONIBLE: ${(e as Error).message}`; }

    // ── 6f4b. Mailchimp context — audit complet audiences + campagnes ────────
    let mailchimpContext = "";
    if (!NEEDS_MAILCHIMP.has(agentId)) { mailchimpContext = ""; } else
    try {
      const mcKey    = Deno.env.get("MAILCHIMP_API_KEY") ?? "";
      const mcServer = Deno.env.get("MAILCHIMP_SERVER_PREFIX") ?? "us10";
      const mcBase   = `https://${mcServer}.api.mailchimp.com/3.0`;
      const mcAuth   = `Basic ${btoa("anystring:" + mcKey)}`;

      const [mcInfoRes, mcListsRes, mcCampaignsRes] = await Promise.allSettled([
        fetch(`${mcBase}/`, { headers: { "Authorization": mcAuth } }),
        fetch(`${mcBase}/lists?count=20&fields=lists.id,lists.name,lists.stats,lists.subscribe_url_short`, { headers: { "Authorization": mcAuth } }),
        fetch(`${mcBase}/campaigns?count=10&sort_field=send_time&sort_dir=DESC&fields=campaigns.id,campaigns.settings,campaigns.status,campaigns.emails_sent,campaigns.report_summary,campaigns.send_time`, { headers: { "Authorization": mcAuth } }),
      ]);

      const mcInfo      = mcInfoRes.status      === "fulfilled" && mcInfoRes.value.ok      ? await mcInfoRes.value.json()      as Record<string, unknown> : {};
      const mcListsData = mcListsRes.status      === "fulfilled" && mcListsRes.value.ok      ? await mcListsRes.value.json()      as { lists?: Array<Record<string, unknown>> } : { lists: [] };
      const mcCampsData = mcCampaignsRes.status  === "fulfilled" && mcCampaignsRes.value.ok  ? await mcCampaignsRes.value.json()  as { campaigns?: Array<Record<string, unknown>> } : { campaigns: [] };

      const plan  = (mcInfo.account_industry ?? "N/A");
      const email = (mcInfo.email ?? "N/A");
      const lists = mcListsData.lists ?? [];
      const camps = mcCampsData.campaigns ?? [];

      const listLines = lists.map((l) => {
        const stats = l.stats as Record<string, unknown> ?? {};
        return `  📋 "${l.name}" (ID:${l.id}) | Abonnés: ${stats.member_count ?? 0} | Taux ouverture: ${Number(stats.open_rate ?? 0).toFixed(1)}% | Taux clic: ${Number(stats.click_rate ?? 0).toFixed(1)}%`;
      }).join("\n");

      const campLines = camps.map((c) => {
        const settings = c.settings as Record<string, unknown> ?? {};
        const report   = c.report_summary as Record<string, unknown> ?? {};
        return `  📧 "${settings.subject_line ?? settings.title}" | ${c.status} | Envoyés: ${c.emails_sent ?? 0} | Ouv: ${Number(report.open_rate ?? 0).toFixed(1)}% | Clic: ${Number(report.click_rate ?? 0).toFixed(1)}% | ${String(c.send_time ?? "").slice(0, 10)}`;
      }).join("\n");

      mailchimpContext = `--- MAILCHIMP — AUDIT COMPLET ---
Compte: ${email} | Secteur: ${plan} | Serveur: ${mcServer}
Plan actuel: ${(mcInfo.plan_type as string) ?? "Free"} | Contacts max: ${(mcInfo.contact_count as number) ?? "?"} | Limite envoi/mois: ${(mcInfo.email_address as string) ?? "?"}

AUDIENCES (${lists.length}) :
${listLines || "  Aucune audience"}

CAMPAGNES RÉCENTES (${camps.length}) :
${campLines || "  Aucune campagne"}

ACTIONS DISPONIBLES :
→ Ajouter un abonné (ACTION:MAILCHIMP_ADD_SUBSCRIBER)
→ Taguer des abonnés (ACTION:MAILCHIMP_TAG_SUBSCRIBER)
→ Créer et envoyer une campagne (ACTION:MAILCHIMP_SEND_CAMPAIGN)
→ Créer un segment (via tags)
--- FIN MAILCHIMP ---`;
    } catch (e: unknown) { mailchimpContext = `⚠️ MAILCHIMP INDISPONIBLE: ${(e as Error).message}`; }

    // ── 6f5. Google Search context ────────────────────────────────────────────
    let searchContext = "";
    try {
      const searchRes = await fetch(
        `https://www.googleapis.com/customsearch/v1?q=test&cx=${Deno.env.get("GOOGLE_SEARCH_CX")}&key=${Deno.env.get("GOOGLE_SEARCH_API_KEY")}&num=1`,
      );
      const searchData = await searchRes.json() as { error?: { message: string } };
      searchContext = `--- GOOGLE SEARCH ---
Status: ${searchData.error ? "Erreur: " + searchData.error.message : "Opérationnel"}
--- FIN GOOGLE SEARCH ---`;
    } catch { searchContext = "--- GOOGLE SEARCH: Erreur ---"; }

    // ── 6f6. WordPress marcusvance.com — audit complet ──────────────────────
    let wpMarcusContext = "";
    if (!NEEDS_WP_MARCUS.has(agentId)) { wpMarcusContext = ""; } else
    try {
      const mAuth = `Basic ${btoa(
        (Deno.env.get("MARCUS_WP_USERNAME") || Deno.env.get("WP_MARCUS_USER") || "") + ":" +
        (Deno.env.get("WP_MARCUS_PASS") || Deno.env.get("MARCUS_WP_APP_PASSWORD") || "")
      )}`;
      const marcusUrl = Deno.env.get("MARCUS_WP_URL") || "https://marcusvance.com";
      const [mPagesRes, mPostsRes, mPluginsRes, mSettingsRes] = await Promise.allSettled([
        fetch(`${marcusUrl}/wp-json/wp/v2/pages?per_page=50&status=any`, { headers: { "Authorization": mAuth } }),
        fetch(`${marcusUrl}/wp-json/wp/v2/posts?per_page=10&status=any&orderby=date`, { headers: { "Authorization": mAuth } }),
        fetch(`${marcusUrl}/wp-json/wp/v2/plugins`, { headers: { "Authorization": mAuth } }),
        fetch(`${marcusUrl}/wp-json/wp/v2/settings`, { headers: { "Authorization": mAuth } }),
      ]);
      const mPages   = mPagesRes.status   === "fulfilled" && mPagesRes.value.ok   ? await mPagesRes.value.json()   as Array<Record<string,unknown>> : [];
      const mPosts   = mPostsRes.status   === "fulfilled" && mPostsRes.value.ok   ? await mPostsRes.value.json()   as Array<Record<string,unknown>> : [];
      const mPlugins = mPluginsRes.status === "fulfilled" && mPluginsRes.value.ok ? await mPluginsRes.value.json() as Array<Record<string,unknown>> : [];
      const mSettings = mSettingsRes.status === "fulfilled" && mSettingsRes.value.ok ? await mSettingsRes.value.json() as Record<string,unknown> : {};
      wpMarcusContext = `--- WORDPRESS MARCUSVANCE.COM — AUDIT COMPLET ---
URL : ${marcusUrl}
Titre site : ${mSettings.title ?? "N/A"} | Description : ${mSettings.description ?? "N/A"}
Pages (${mPages.length}) :
${mPages.map((p) => `  [${p.status}] ${(p.title as Record<string,unknown>)?.rendered} | ID:${p.id} | ${p.link}`).join("\n") || "  Aucune"}
Posts récents (${mPosts.length}) :
${mPosts.map((p) => `  [${p.status}] ${(p.title as Record<string,unknown>)?.rendered} | ID:${p.id}`).join("\n") || "  Aucun"}
Plugins (${mPlugins.length}) :
${mPlugins.map((p) => `  [${p.status}] ${p.name} v${p.version}`).join("\n") || "  Non accessible (droits admin requis)"}
ACTIONS DISPONIBLES SUR CE SITE (utiliser exactement ces formats) :

📄 CONTENU :
ACTION:WP_CREATE_POST … END_WP_POST              → créer article (SITE: marcus, TITLE, STATUS, CONTENT, EXCERPT?)
ACTION:WP_CREATE_PAGE … END_WP_PAGE              → créer page (SITE: marcus, TITLE, STATUS, CONTENT)
ACTION:WP_UPDATE_POST … END_WP_UPDATE            → modifier post/page (SITE: marcus, POST_ID, TITLE?, CONTENT?, STATUS?)
ACTION:WP_DELETE_POST … END_WP_DELETE            → supprimer (SITE: marcus, POST_ID)
ACTION:WP_SCHEDULE_POST … END_WP_SCHEDULE        → programmer (SITE: marcus, TITLE, CONTENT, DATE: ISO8601, EXCERPT?)
ACTION:WP_SET_FEATURED_IMAGE … END_WP_FEATURED   → image vedette (SITE: marcus, POST_ID, MEDIA_ID)
ACTION:WP_CREATE_CATEGORY … END_WP_CATEGORY      → créer catégorie (SITE: marcus, NAME, TAXONOMY: category|post_tag, DESCRIPTION?)
ACTION:WP_UPDATE_MENU … END_WP_MENU              → modifier menu (SITE: marcus, MENU_ID, ITEMS: json, ACTION: add|remove)
ACTION:WP_CREATE_REDIRECT … END_WP_REDIRECT      → créer redirection 301 (SITE: marcus, SOURCE, TARGET, TYPE: 301|302)
ACTION:WP_MODERATE_COMMENT … END_WP_COMMENT      → modérer commentaire (SITE: marcus, COMMENT_ID, STATUS: approve|trash|spam, REPLY?)

🖼️ MÉDIAS :
ACTION:WP_UPLOAD_MEDIA … END_WP_MEDIA            → uploader image (SITE: marcus, URL, FILENAME, ALT)

🎨 DESIGN & SEO :
ACTION:WP_INJECT_CSS … END_WP_CSS                → injecter CSS (SITE: marcus, CSS)
ACTION:WP_UPDATE_OPTION … END_WP_OPTION          → modifier réglage (SITE: marcus, KEY, VALUE)
ACTION:WP_SET_SEO_META … END_WP_SEO              → SEO Rank Math/Yoast (SITE: marcus, POST_ID, SEO_TITLE, SEO_DESCRIPTION, FOCUS_KEYWORD?, OG_IMAGE_URL?)

🔌 PLUGINS :
ACTION:WP_INSTALL_PLUGIN … END_WP_INSTALL_PLUGIN → installer plugin (SITE: marcus, SLUG, ACTIVATE: true)
ACTION:WP_TOGGLE_PLUGIN … END_WP_PLUGIN          → activer/désactiver (SITE: marcus, PLUGIN, STATUS)

🎨 THÈMES :
ACTION:WP_INSTALL_THEME … END_WP_INSTALL_THEME   → installer thème (SITE: marcus, SLUG, ACTIVATE: true|false)
ACTION:WP_ACTIVATE_THEME … END_WP_ACTIVATE_THEME → activer thème installé (SITE: marcus, STYLESHEET)

🌐 TRADUCTION :
ACTION:WP_TRANSLATE_CONTENT … END_TRANSLATE      → créer traduction (SITE: marcus, ORIGINAL_ID, LANGUAGE: fr|es|ar, TITLE, CONTENT, SLUG?, EXCERPT?)
--- FIN MARCUSVANCE.COM ---`;
    } catch { wpMarcusContext = "--- WORDPRESS MARCUSVANCE.COM: Erreur connexion ---"; }

    // ── 6f7. WordPress realbizcourses.com — audit front+back complet ─────────
    let rbcSiteContext = "";
    if (!NEEDS_WP_RBC.has(agentId)) { rbcSiteContext = ""; } else
    try {
      const wpUrl   = Deno.env.get("WORDPRESS_URL") || "";
      const wpUser  = Deno.env.get("WORDPRESS_USER") || "";
      const wpPass  = Deno.env.get("WORDPRESS_APP_PASSWORD") || "";
      const wcKey   = Deno.env.get("WC_CONSUMER_KEY") || "";
      const wcSec   = Deno.env.get("WC_CONSUMER_SECRET") || "";
      const wpAuth  = `Basic ${btoa(wpUser + ":" + wpPass)}`;
      const wcAuth  = `Basic ${btoa(wcKey + ":" + wcSec)}`;
      const [rbcPagesRes, rbcPostsRes, rbcPluginsRes, rbcOrdersRes, rbcCustomersRes, rbcCouponsRes, rbcSalesRes, rbcGatewaysRes] = await Promise.allSettled([
        fetch(`${wpUrl}/wp-json/wp/v2/pages?per_page=50&status=any`,                      { headers: { "Authorization": wpAuth } }),
        fetch(`${wpUrl}/wp-json/wp/v2/posts?per_page=10&status=publish&orderby=date`,     { headers: { "Authorization": wpAuth } }),
        fetch(`${wpUrl}/wp-json/wp/v2/plugins`,                                           { headers: { "Authorization": wpAuth } }),
        fetch(`${wpUrl}/wp-json/wc/v3/orders?per_page=10&orderby=date&order=desc`,        { headers: { "Authorization": wcAuth } }),
        fetch(`${wpUrl}/wp-json/wc/v3/customers?per_page=5&orderby=registered&order=desc`,{ headers: { "Authorization": wcAuth } }),
        fetch(`${wpUrl}/wp-json/wc/v3/coupons?per_page=10`,                               { headers: { "Authorization": wcAuth } }),
        fetch(`${wpUrl}/wp-json/wc/v3/reports/sales?period=month`,                        { headers: { "Authorization": wcAuth } }),
        fetch(`${wpUrl}/wp-json/wc/v3/payment_gateways`,                                  { headers: { "Authorization": wcAuth } }),
      ]);
      const rbcPages    = rbcPagesRes.status    === "fulfilled" && rbcPagesRes.value.ok    ? await rbcPagesRes.value.json()    as Array<Record<string,unknown>> : [];
      const rbcPosts    = rbcPostsRes.status    === "fulfilled" && rbcPostsRes.value.ok    ? await rbcPostsRes.value.json()    as Array<Record<string,unknown>> : [];
      const rbcPlugins  = rbcPluginsRes.status  === "fulfilled" && rbcPluginsRes.value.ok  ? await rbcPluginsRes.value.json()  as Array<Record<string,unknown>> : [];
      const rbcOrders   = rbcOrdersRes.status   === "fulfilled" && rbcOrdersRes.value.ok   ? await rbcOrdersRes.value.json()   as Array<Record<string,unknown>> : [];
      const rbcCustomers= rbcCustomersRes.status=== "fulfilled" && rbcCustomersRes.value.ok? await rbcCustomersRes.value.json() as Array<Record<string,unknown>> : [];
      const rbcCoupons  = rbcCouponsRes.status  === "fulfilled" && rbcCouponsRes.value.ok  ? await rbcCouponsRes.value.json()  as Array<Record<string,unknown>> : [];
      const rbcSales    = rbcSalesRes.status    === "fulfilled" && rbcSalesRes.value.ok    ? await rbcSalesRes.value.json()    as Array<Record<string,unknown>> : [];
      const rbcGateways = rbcGatewaysRes.status === "fulfilled" && rbcGatewaysRes.value.ok ? await rbcGatewaysRes.value.json() as Array<Record<string,unknown>> : [];
      const monthRevenue = rbcSales[0] ? (rbcSales[0].total_sales ?? "0") : "0";
      const monthOrders  = rbcSales[0] ? (rbcSales[0].total_orders ?? "0") : "0";

      // Detect translation + currency plugins
      const pluginSlugs = rbcPlugins.map((p) => ((p.plugin as string) ?? "").toLowerCase());
      const translationPlugin =
        pluginSlugs.some(s => s.includes("wpml") || s.includes("sitepress")) ? "WPML" :
        pluginSlugs.some(s => s.includes("polylang")) ? "Polylang" :
        pluginSlugs.some(s => s.includes("translatepress")) ? "TranslatePress" :
        pluginSlugs.some(s => s.includes("weglot")) ? "WeGlot" :
        pluginSlugs.some(s => s.includes("loco-translate")) ? "Loco Translate" :
        pluginSlugs.some(s => s.includes("gtranslate")) ? "GTranslate" : null;
      const currencyPlugin =
        pluginSlugs.some(s => s.includes("woo-multi-currency") || s.includes("wmc")) ? "CURCY by VillaTheme" :
        pluginSlugs.some(s => s.includes("aelia") || s.includes("multicurrency")) ? "Aelia Multi-Currency" :
        pluginSlugs.some(s => s.includes("fox-currency") || s.includes("currency-switcher")) ? "FOX Currency Switcher" :
        pluginSlugs.some(s => s.includes("woocommerce-multilingual")) ? "WooCommerce Multilingual (WPML)" :
        pluginSlugs.some(s => s.includes("currency") || s.includes("devise")) ? "Plugin devise détecté" : null;

      rbcSiteContext = `--- REALBIZCOURSES.COM — AUDIT FRONT+BACK COMPLET ---
URL : ${wpUrl}

FRONTEND — CMS :
Pages (${rbcPages.length}) :
${rbcPages.map((p) => `  [${p.status}] ID:${p.id} | ${(p.title as Record<string,unknown>)?.rendered} | ${p.link}`).join("\n") || "  Aucune"}
Posts récents (${rbcPosts.length}) :
${rbcPosts.map((p) => `  ID:${p.id} | ${(p.title as Record<string,unknown>)?.rendered} | ${p.date}`).join("\n") || "  Aucun"}
Plugins (${rbcPlugins.length}) :
${rbcPlugins.map((p) => `  [${p.status}] ${p.name} v${p.version}`).join("\n") || "  Nécessite droits admin WordPress"}

🌐 TRADUCTION : ${translationPlugin ? `✅ ${translationPlugin} installé` : "❌ Aucun plugin de traduction détecté"}
💱 DEVISES : ${currencyPlugin ? `✅ ${currencyPlugin} installé` : "❌ Aucun plugin de devises détecté"}

BACKEND — WOOCOMMERCE :
Commandes récentes (${rbcOrders.length}) :
${rbcOrders.map((o) => `  #${o.number} | ${o.status} | ${o.total}$ | ${(o.billing as Record<string,unknown>)?.email} | ${o.date_created}`).join("\n") || "  Aucune"}
Clients récents (${rbcCustomers.length}) :
${rbcCustomers.map((c) => `  ${c.first_name} ${c.last_name} | ${c.email} | ${c.orders_count} commande(s) | ${c.total_spent}$ dépensé`).join("\n") || "  Aucun"}
Coupons actifs (${rbcCoupons.length}) :
${rbcCoupons.map((c) => `  ${c.code} | ${c.discount_type} ${c.amount}% | Expiry: ${c.date_expires ?? "jamais"} | Utilisé: ${c.usage_count}x`).join("\n") || "  Aucun"}
Gateways de paiement (${rbcGateways.length}) :
${rbcGateways.map((g) => `  [${g.enabled ? "ON" : "OFF"}] ${g.id} — ${g.title} | Méthode: ${g.method_title}`).join("\n") || "  Aucun gateway trouvé"}
Revenue ce mois : ${monthRevenue}$ | Commandes ce mois : ${monthOrders}

ACTIONS WORDPRESS DISPONIBLES (utiliser exactement ces formats) :

📄 CONTENU :
ACTION:WP_CREATE_POST … END_WP_POST              → créer article (SITE, TITLE, STATUS, CONTENT, EXCERPT?)
ACTION:WP_CREATE_PAGE … END_WP_PAGE              → créer page (SITE, TITLE, STATUS, CONTENT)
ACTION:WP_UPDATE_POST … END_WP_UPDATE            → modifier post/page (SITE, POST_ID, TITLE?, CONTENT?, STATUS?)
ACTION:WP_DELETE_POST … END_WP_DELETE            → supprimer post/page (SITE, POST_ID)
ACTION:WP_SCHEDULE_POST … END_WP_SCHEDULE        → programmer publication (SITE, TITLE, CONTENT, DATE: ISO8601, EXCERPT?)
ACTION:WP_SET_FEATURED_IMAGE … END_WP_FEATURED   → image vedette (SITE, POST_ID, MEDIA_ID)
ACTION:WP_CREATE_CATEGORY … END_WP_CATEGORY      → créer catégorie (SITE, NAME, TAXONOMY: category|product_cat|post_tag, DESCRIPTION?, PARENT_ID?)
ACTION:WP_UPDATE_MENU … END_WP_MENU              → modifier menu nav (SITE, MENU_ID, ITEMS: json array, ACTION: add|remove)
ACTION:WP_CREATE_REDIRECT … END_WP_REDIRECT      → créer redirection 301 (SITE, SOURCE, TARGET, TYPE: 301|302)
ACTION:WP_MODERATE_COMMENT … END_WP_COMMENT      → modérer commentaire (SITE, COMMENT_ID, STATUS: approve|trash|spam, REPLY?)

🖼️ MÉDIAS :
ACTION:WP_UPLOAD_MEDIA … END_WP_MEDIA            → uploader image depuis URL (SITE, URL, FILENAME, ALT)

🎨 DESIGN & SEO :
ACTION:WP_INJECT_CSS … END_WP_CSS                → injecter CSS custom (SITE, CSS)
ACTION:WP_UPDATE_OPTION … END_WP_OPTION          → modifier réglage WP (SITE, KEY, VALUE)
ACTION:WP_SET_SEO_META … END_WP_SEO              → SEO Rank Math/Yoast (SITE, POST_ID, SEO_TITLE, SEO_DESCRIPTION, FOCUS_KEYWORD?, OG_IMAGE_URL?)

🔌 PLUGINS :
ACTION:WP_INSTALL_PLUGIN … END_WP_INSTALL_PLUGIN → installer depuis WordPress.org (SITE, SLUG, ACTIVATE: true)
ACTION:WP_TOGGLE_PLUGIN … END_WP_PLUGIN          → activer/désactiver plugin (SITE, PLUGIN: slug/slug.php, STATUS: active|inactive)

🎨 THÈMES :
ACTION:WP_INSTALL_THEME … END_WP_INSTALL_THEME   → installer thème (SITE, SLUG: astra, ACTIVATE: true|false)
ACTION:WP_ACTIVATE_THEME … END_WP_ACTIVATE_THEME → activer thème installé (SITE, STYLESHEET: astra)

🌐 TRADUCTION & DEVISES :
ACTION:WP_TRANSLATE_CONTENT … END_TRANSLATE      → créer traduction post/produit (SITE, ORIGINAL_ID, LANGUAGE: fr|es|ar|zh, TITLE, CONTENT, SLUG?, EXCERPT?)
ACTION:WC_SET_CURRENCY_PRICE … END_CURRENCY_PRICE → prix multi-devises (SITE, PRODUCT_ID, EUR: 49.99, EUR_SALE: 39.99, GBP: 42.99, CAD: 67.99...)

🛒 WOOCOMMERCE — PRODUITS & COMMANDES :
ACTION:WC_CREATE_PRODUCT … END_WC_CREATE         → créer produit (NAME, TYPE, REGULAR_PRICE, SALE_PRICE?, DESCRIPTION, SHORT_DESCRIPTION, STATUS, CATEGORIES?)
ACTION:WC_UPDATE_PRODUCT … END_WC_PRODUCT        → modifier prix simple (PRODUCT_ID, PRICE, SALE_PRICE?)
ACTION:WC_UPDATE_PRODUCT_FULL … END_WC_UPDATE_FULL → modifier produit complet (PRODUCT_ID, NAME?, DESCRIPTION?, REGULAR_PRICE?, SALE_PRICE?, STOCK?, CATEGORIES?, SEO_TITLE?, SEO_DESCRIPTION?)
ACTION:WC_CREATE_VARIATION … END_WC_VARIATION    → créer variation produit (SITE, PRODUCT_ID, ATTRIBUTES: pa_level=pro, REGULAR_PRICE, SALE_PRICE?, STOCK?, VIRTUAL?, DOWNLOADABLE?, SKU?)
ACTION:WC_BULK_UPDATE_PRODUCTS … END_BULK_UPDATE → mettre à jour N produits en lot (SITE, IDS: 101,102,103, STATUS?, REGULAR_PRICE?, SALE_PRICE?, STOCK_STATUS?, FEATURED?)
ACTION:WC_SET_STOCK … END_STOCK                  → gérer stock (SITE, PRODUCT_ID, VARIATION_ID?, STOCK, STATUS: instock|outofstock)
ACTION:WC_UPDATE_DOWNLOAD … END_DOWNLOAD         → fichier téléchargeable (SITE, PRODUCT_ID, DOWNLOAD_NAME, DOWNLOAD_URL, DOWNLOAD_LIMIT?, DOWNLOAD_EXPIRY?)
ACTION:WC_CREATE_SUBSCRIPTION … END_SUBSCRIPTION → abonnement récurrent (SITE, NAME, PRICE, PERIOD: month|year, INTERVAL, TRIAL_DAYS?, DESCRIPTION?)
ACTION:WC_UPDATE_ORDER … END_WC_ORDER            → mettre à jour commande (SITE, ORDER_ID, STATUS: processing|completed|refunded, NOTE?)
ACTION:WC_CREATE_REFUND … END_WC_REFUND          → créer remboursement (SITE, ORDER_ID, AMOUNT, REASON?)
ACTION:WC_MANAGE_REVIEW … END_WC_REVIEW          → gérer avis produit (SITE, REVIEW_ID, STATUS: approve|trash|spam, REPLY?)
ACTION:WC_GET_ABANDONED_CARTS … END_ABANDONED_CARTS → paniers abandonnés (SITE, HOURS_AGO: 24, SEND_RECOVERY_EMAIL: true|false)
ACTION:WC_EXPORT_ORDERS … END_EXPORT_ORDERS      → exporter commandes (SITE, STATUS, DATE_AFTER?, DATE_BEFORE?, PER_PAGE?)
ACTION:WC_CREATE_COUPON … END_WC_COUPON          → créer coupon (CODE, TYPE, AMOUNT, DESCRIPTION, EXPIRY, MAX_USES)
ACTION:WC_UPDATE_GATEWAY … END_WC_GATEWAY        → configurer paiement (GATEWAY_ID, ENABLED, TITLE?, SETTINGS_KEY?, SETTINGS_VALUE?)
ACTION:WC_UPDATE_EMAIL_TEMPLATE … END_WC_EMAIL   → modifier email WooCommerce (SITE, TEMPLATE, SUBJECT?, HEADING?, FOOTER?)
ACTION:WC_UPDATE_SHIPPING … END_WC_SHIPPING      → configurer livraison (SITE, ZONE_ID?, METHOD, COST?, MIN_AMOUNT?)

🎓 LMS (LearnDash / LifterLMS) :
ACTION:LMS_CREATE_COURSE … END_LMS_COURSE        → créer cours (SITE, TITLE, CONTENT, PRICE, STATUS, PLUGIN: learndash|lifterlms)
ACTION:LMS_ENROLL_USER … END_LMS_ENROLL          → inscrire utilisateur (SITE, USER_ID, COURSE_ID, PLUGIN: learndash|lifterlms)

🔧 CHAMPS & DONNÉES AVANCÉES :
ACTION:WP_UPDATE_ACF_FIELD … END_ACF             → champ ACF (SITE, POST_ID, FIELD_NAME, VALUE)

📦 PLUGINS RECOMMANDÉS PERFORMANCE (installer via SLUG):
  litespeed-cache | w3-total-cache | wp-rocket → Cache & vitesse
  imagify | ewww-image-optimizer | shortpixel-image-optimiser → Optimisation images
  autoptimize → Minification CSS/JS/HTML
  wpcode-lite → Injection code JS/CSS
  rank-math | yoast-seo → SEO avancé
  wordfence → Sécurité
  woocommerce-subscriptions → Abonnements récurrents
  learndash | lifterlms → LMS cours en ligne
  abandoned-cart-lite-for-woocommerce → Récupération paniers
--- FIN REALBIZCOURSES.COM ---`;
    } catch (e: unknown) { rbcSiteContext = `--- REALBIZCOURSES.COM: Erreur — ${(e as Error).message} ---`; }

    // ── 6g. GA4 Analytics context (CACHED 30 min) ────────────────────────────
    let ga4Context = "";
    if (!NEEDS_GA4.has(agentId)) { ga4Context = ""; } else
    try {
      const ga4 = await getCachedData<Record<string, unknown>>(
        supabase, "ga4_30d_analytics",
        () => fetchGA4Data(),
        1800, // 30 min cache — analytics data doesn't change minute-to-minute
      );
      const channels = ga4.channels as Record<string, { sessions: number; conversions: number; revenue: number }> ?? {};
      const channelLines = Object.entries(channels)
        .sort((a, b) => b[1].sessions - a[1].sessions)
        .map(([ch, d]) => {
          const convR = d.sessions > 0 ? ((d.conversions / d.sessions) * 100).toFixed(1) : "0";
          return `  ${ch}: ${d.sessions} sessions | ${d.conversions} conv (${convR}%) | $${d.revenue}`;
        }).join("\n");

      const topPages = ga4.top_pages as Array<{ page: string; sessions: number; conversions: number; revenue: number }> ?? [];
      const pagesLines = topPages
        .map(p => `  ${p.page}: ${p.sessions} sessions | ${p.conversions} conv | $${p.revenue}`)
        .join("\n");

      const topCountries = ga4.top_countries as Array<{ country: string; sessions: number; conversions: number }> ?? [];
      const geoLines = topCountries.map(c => `  ${c.country}: ${c.sessions} sessions | ${c.conversions} conv`).join("\n");

      const avgMin = Math.floor((ga4.avg_session_sec as number) / 60);
      const avgSec = (ga4.avg_session_sec as number) % 60;

      ga4Context = `
--- GA4 ANALYTICS DEEP DIVE (30 derniers jours) ---
TRAFIC GLOBAL: ${ga4.total_sessions} sessions | ${ga4.total_active_users} utilisateurs | ${ga4.new_user_pct}% nouveaux
COMPORTEMENT: Bounce rate: ${ga4.bounce_rate}% | Durée moy: ${avgMin}m${avgSec}s | Pages/session: ${ga4.pages_per_session}
APPAREILS: Mobile: ${ga4.mobile_pct}% | Desktop: ${ga4.desktop_pct}% | Tablet: ${ga4.tablet_pct}%
CONVERSIONS: ${ga4.total_conversions} achats | Taux: ${ga4.conversion_rate_pct}% | Revenue: $${ga4.total_revenue} | RPV: $${ga4.revenue_per_visitor}

SOURCES DE TRAFIC (sessions | conversions | revenue):
${channelLines || "  (aucune donnée canaux)"}

PAGES LES PLUS VISITÉES:
${pagesLines || "  (aucune donnée pages)"}

GÉOGRAPHIE TOP PAYS:
${geoLines || "  (aucune donnée géo)"}

⚠️ ALERTES AUTOMATIQUES:
${(ga4.bounce_rate as number) > 70 ? "🔴 Taux rebond > 70% — urgence CRO sur homepage" : ""}
${(ga4.conversion_rate_pct as number) < 1.5 ? "🔴 Taux conversion < 1.5% — funnel bloqué" : ""}
${(ga4.mobile_pct as number) > 70 && (channels["Organic Search"]?.sessions ?? 0) === 0 ? "🟡 Trafic mobile dominant mais peu d organique — optimiser SEO mobile" : ""}
--- FIN GA4 DEEP DIVE ---`;
    } catch (e: unknown) {
      console.log("GA4 context error:", (e as Error).message);
    }

    // ── 6h. Google Ads context ────────────────────────────────────────────────
    let adsContext = "";
    if (!NEEDS_ADS.has(agentId)) { adsContext = ""; } else
    try {
      const adsData = await fetchGoogleAdsData();
      const summary  = adsData.summary as Record<string, unknown> ?? {};
      const campaigns = (adsData.results ?? []) as Array<Record<string, unknown>>;
      const campLines = campaigns.map((r: Record<string, unknown>) => {
        const c = r.campaign as Record<string, unknown> ?? r;
        const m = r.metrics as Record<string, number> ?? {};
        const costUsd = ((m.cost_micros ?? 0) / 1_000_000).toFixed(2);
        const ctr = m.impressions > 0 ? ((m.clicks / m.impressions) * 100).toFixed(1) : "0";
        return `  [${c.status}] ${c.name} | Impressions: ${m.impressions ?? 0} | Clics: ${m.clicks ?? 0} (CTR ${ctr}%) | Coût: $${costUsd} | Conv: ${m.conversions ?? 0} | CPA: ${m.conversions > 0 ? "$" + (((m.cost_micros ?? 0) / 1_000_000) / m.conversions).toFixed(2) : "N/A"}`;
      }).join("\n");

      const hasSummary = Object.keys(summary).length > 0;
      adsContext = `
--- GOOGLE ADS ANALYSE COMPLÈTE (30 derniers jours) ---
${hasSummary ? `RÉSUMÉ GLOBAL:
Impressions: ${summary.totalImpressions} | Clics: ${summary.totalClicks} | CTR: ${summary.ctr}%
Coût total: $${summary.totalCostUsd} | CPC moy: $${summary.avgCpc}
Conversions: ${summary.totalConversions} | Conv Value: $${summary.totalConvValue}
CPA: $${summary.cpa} | ROAS: ${summary.roas}x

⚠️ ALERTES ADS:
${Number(summary.roas) < 2 && Number(summary.totalCostUsd) > 0 ? "🔴 ROAS < 2x — campagnes déficitaires, réviser ciblage/enchères" : ""}
${Number(summary.ctr) < 1 && Number(summary.totalImpressions) > 1000 ? "🟡 CTR < 1% — améliorer les annonces et ciblage" : ""}
${Number(summary.totalCostUsd) > 150 && Number(summary.totalConversions) === 0 ? "🔴 $" + summary.totalCostUsd + " dépensés sans conversion — PAUSE immédiate recommandée" : ""}` : "Budget $200/mois alloué — non encore dépensé (activer après première vente)"}

CAMPAGNES ACTIVES (${campaigns.length}):
${campLines || "  (aucune campagne active ou budget non encore utilisé)"}
--- FIN GOOGLE ADS ---`;
    } catch (e: unknown) {
      console.log("Google Ads context error:", (e as Error).message);
    }

    // ── 6i. Crypto wallets — lecture soldes blockchain (CACHED 15 min) ─────────
    let cryptoContext = "";
    if (!NEEDS_CRYPTO.has(agentId)) { cryptoContext = ""; } else
    try {
      const ethAddr = Deno.env.get("CRYPTO_WALLET_ETH") ?? "";
      const btcAddr = Deno.env.get("CRYPTO_WALLET_BTC") ?? "";
      const solAddr = Deno.env.get("CRYPTO_WALLET_SOL") ?? "";
      const trxAddr = Deno.env.get("CRYPTO_WALLET_TRX") ?? "";

      const cryptoData = await getCachedData<Record<string, unknown>>(
        supabase, "crypto_balances",
        async () => {
          const results: Record<string, unknown> = {};

          // ETH balance via Cloudflare public RPC
          if (ethAddr) {
            try {
              const ethRes = await fetch("https://cloudflare-eth.com", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonrpc: "2.0", method: "eth_getBalance", params: [ethAddr, "latest"], id: 1 }),
              });
              const ethJson = await ethRes.json() as Record<string, unknown>;
              const weiHex = ethJson.result as string ?? "0x0";
              const ethBal = parseInt(weiHex, 16) / 1e18;
              results.ETH = { address: ethAddr, balance: ethBal.toFixed(6), currency: "ETH" };
            } catch { results.ETH = { address: ethAddr, balance: "error", currency: "ETH" }; }
          }

          // BTC balance via Blockstream (no key required)
          if (btcAddr) {
            try {
              const btcRes = await fetch(`https://blockstream.info/api/address/${btcAddr}`);
              const btcJson = await btcRes.json() as Record<string, unknown>;
              const stats = (btcJson.chain_stats ?? btcJson) as Record<string, number>;
              const funded = stats.funded_txo_sum ?? 0;
              const spent  = stats.spent_txo_sum ?? 0;
              const balSat = funded - spent;
              results.BTC = { address: btcAddr, balance: (balSat / 1e8).toFixed(8), currency: "BTC" };
            } catch { results.BTC = { address: btcAddr, balance: "error", currency: "BTC" }; }
          }

          // SOL balance via Solana public RPC
          if (solAddr) {
            try {
              const solRes = await fetch("https://api.mainnet-beta.solana.com", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [solAddr] }),
              });
              const solJson = await solRes.json() as Record<string, unknown>;
              const lamports = (solJson.result as Record<string, number>)?.value ?? 0;
              results.SOL = { address: solAddr, balance: (lamports / 1e9).toFixed(6), currency: "SOL" };
            } catch { results.SOL = { address: solAddr, balance: "error", currency: "SOL" }; }
          }

          // TRX balance via TronGrid (no key required)
          if (trxAddr) {
            try {
              const trxRes = await fetch(`https://api.trongrid.io/v1/accounts/${trxAddr}`);
              const trxJson = await trxRes.json() as Record<string, unknown>;
              const accs = (trxJson.data as Array<Record<string, number>>) ?? [];
              const balSun = accs[0]?.balance ?? 0;
              results.TRX = { address: trxAddr, balance: (balSun / 1e6).toFixed(6), currency: "TRX" };
            } catch { results.TRX = { address: trxAddr, balance: "error", currency: "TRX" }; }
          }

          return results;
        },
        900, // 15 min cache
      );

      const walletLines = Object.entries(cryptoData)
        .map(([chain, d]) => {
          const w = d as Record<string, string>;
          return `${chain}: ${w.balance} | Adresse: ${w.address?.slice(0, 12)}...`;
        }).join("\n");

      cryptoContext = `
--- WALLETS CRYPTO LUCKY NORTH STAR LLC ---
${walletLines || "(aucune donnée disponible)"}
IMPORTANT: Ces wallets sont en LECTURE SEULE pour Marcus. Pour envoyer/recevoir des paiements crypto utiliser ACTION:CRYPTO_PAYMENT via Coinbase Commerce ou NOWPayments.
Pour accepter crypto sur realbizcourses.com / marcusvance.com : configurer NOWPayments WooCommerce plugin avec ces adresses.
--- FIN WALLETS CRYPTO ---`;
    } catch (e: unknown) {
      console.log("Crypto balances context error:", (e as Error).message);
    }

    // ── 6i2. PageSpeed Insights — performance des 2 sites (CTO, CMO, CRO, CEO) ─
    let pagespeedContext = "";
    if (["cto","cmo","cro","ceo","tech-team","data-bi"].includes(agentId)) {
      try {
        const psiKey = Deno.env.get("GOOGLE_SEARCH_API_KEY") ?? "";
        const rbcUrl = Deno.env.get("WORDPRESS_URL") ?? "https://realbizcourses.com";
        const mvUrl  = Deno.env.get("MARCUS_WP_URL") ?? "https://marcusvance.com";

        const psiData = await getCachedData<Record<string, unknown>>(
          supabase, "pagespeed_scores",
          async () => {
            const fetchPSI = async (siteUrl: string, strategy: "mobile" | "desktop") => {
              const res = await fetch(
                `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(siteUrl)}&strategy=${strategy}&category=performance&category=seo&category=best-practices&category=accessibility${psiKey ? "&key=" + psiKey : ""}`,
              );
              if (!res.ok) return null;
              const d = await res.json() as Record<string, unknown>;
              const cats = d.lighthouseResult as Record<string, unknown> ?? {};
              const categories = (cats.categories as Record<string, Record<string, unknown>>) ?? {};
              const audits = (cats.audits as Record<string, Record<string, unknown>>) ?? {};
              return {
                performance:   Math.round(((categories.performance?.score ?? 0) as number) * 100),
                seo:           Math.round(((categories.seo?.score ?? 0) as number) * 100),
                accessibility: Math.round(((categories.accessibility?.score ?? 0) as number) * 100),
                best_practices:Math.round(((categories["best-practices"]?.score ?? 0) as number) * 100),
                lcp:   (audits["largest-contentful-paint"]?.displayValue as string) ?? "?",
                fcp:   (audits["first-contentful-paint"]?.displayValue as string) ?? "?",
                cls:   (audits["cumulative-layout-shift"]?.displayValue as string) ?? "?",
                tbt:   (audits["total-blocking-time"]?.displayValue as string) ?? "?",
                speed: (audits["speed-index"]?.displayValue as string) ?? "?",
                opportunities: Object.values(audits)
                  .filter((a) => a.score !== null && (a.score as number) < 0.9 && a.details)
                  .sort((a, b) => ((a.score as number) ?? 1) - ((b.score as number) ?? 1))
                  .slice(0, 5)
                  .map((a) => `${a.title} (score: ${Math.round(((a.score as number) ?? 0) * 100)})`),
              };
            };
            const [rbcMobile, rbcDesktop, mvMobile] = await Promise.all([
              fetchPSI(rbcUrl, "mobile"),
              fetchPSI(rbcUrl, "desktop"),
              fetchPSI(mvUrl, "mobile"),
            ]);
            return { rbcMobile, rbcDesktop, mvMobile };
          },
          3600, // cache 1h — PSI is slow and has rate limits
        );

        const fmt = (d: Record<string, unknown> | null) => d ? `Perf: ${d.performance}/100 | SEO: ${d.seo}/100 | Access: ${d.accessibility}/100
  LCP: ${d.lcp} | FCP: ${d.fcp} | CLS: ${d.cls} | TBT: ${d.tbt} | Speed: ${d.speed}
  Opportunités: ${(d.opportunities as string[]).join("; ") || "aucune"}` : "Non disponible";

        const rbc = psiData.rbcMobile as Record<string, unknown> | null;
        const rbcD = psiData.rbcDesktop as Record<string, unknown> | null;
        const mv  = psiData.mvMobile as Record<string, unknown> | null;

        pagespeedContext = `
--- PAGESPEED INSIGHTS (Google) ---
REALBIZCOURSES.COM Mobile:
${fmt(rbc)}
REALBIZCOURSES.COM Desktop:
${fmt(rbcD)}
MARCUSVANCE.COM Mobile:
${fmt(mv)}

⚠️ SEUILS CRITIQUES:
${rbc && (rbc.performance as number) < 50 ? "🔴 RBC Mobile performance < 50 — site trop lent, perte de conversion directe" : ""}
${rbcD && (rbcD.performance as number) < 70 ? "🔴 RBC Desktop performance < 70 — priorité CTO" : ""}
${rbc && (rbc.seo as number) < 80 ? "🔴 RBC SEO < 80 — problèmes d'indexation Google" : ""}
${mv && (mv.performance as number) < 60 ? "🔴 MarcusVance Mobile < 60 — affecter personal brand" : ""}

ACTIONS DISPONIBLES POUR AMÉLIORER LA PERFORMANCE :
→ Installer plugin cache : ACTION:WP_INSTALL_PLUGIN (slug: litespeed-cache ou w3-total-cache)
→ Installer optimisation images : ACTION:WP_INSTALL_PLUGIN (slug: imagify ou ewww-image-optimizer)
→ Injecter CSS critique : ACTION:WP_INJECT_CSS
→ Désactiver plugins inutiles : ACTION:WP_TOGGLE_PLUGIN
→ Changer thème plus rapide : ACTION:WP_INSTALL_THEME + ACTION:WP_ACTIVATE_THEME
--- FIN PAGESPEED ---`;
      } catch (e) { console.log("PageSpeed context error:", (e as Error).message); }
    }

    // ── 6j. Email performance stats (CEO, COO, CMO) ─────────────────────────
    let emailStatsContext = "";
    if (["ceo","coo","cmo"].includes(agentId)) {
      try {
        const [sentStats, errorStats] = await Promise.all([
          supabase.from("audit_log")
            .select("agent_id, created_at")
            .eq("action_type", "send_email").eq("status", "success")
            .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
          supabase.from("audit_log")
            .select("agent_id, created_at")
            .eq("action_type", "send_email").eq("status", "error")
            .gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()),
        ]);
        const sentCount  = sentStats.data?.length  ?? 0;
        const errorCount = errorStats.data?.length ?? 0;
        const total      = sentCount + errorCount;
        const successPct = total > 0 ? ((sentCount / total) * 100).toFixed(1) : "N/A";
        emailStatsContext = `
--- STATS EMAIL 7 DERNIERS JOURS ---
Emails envoyés (succès): ${sentCount}
Emails en erreur: ${errorCount}
Taux de livraison: ${successPct}%
Cause principale erreurs: Plafond SendGrid 100/jour (passer à Essentials $19.95/mois pour 50k emails)
⚠️ PRIORITÉ: Emails externes (prospects) AVANT emails internes dans la file d'envoi
--- FIN STATS EMAIL ---`;
      } catch { /* non critique */ }
    }

    // ── 6k. Platform budget summary (CFO, CA, CEO) ──────────────────────────
    let platformBudgetContext = "";
    if (["ceo","cfo","ca","coo"].includes(agentId)) {
      try {
        const { data: budgetRows } = await supabase
          .from("platform_budget_summary")
          .select("platform,label,budget_monthly,spent_actual,pct_used,status,plan_cost,next_renewal")
          .order("pct_used", { ascending: false });
        if (budgetRows && budgetRows.length > 0) {
          const budgetTotal = budgetRows.reduce((s: number, r) => s + (Number(r.budget_monthly) || 0), 0);
          const spentTotal  = budgetRows.reduce((s: number, r) => s + (Number(r.spent_actual)  || 0), 0);
          const lines = budgetRows.map((r) =>
            `${r.status} ${r.label}: budget $${r.budget_monthly}/mois | dépensé: $${r.spent_actual} (${r.pct_used}%)`
          ).join("\n");
          platformBudgetContext = `
--- BUDGETS PLATEFORMES EXTERNES ---
TOTAL BUDGETS MENSUELS: $${budgetTotal.toFixed(2)} | DÉPENSÉ: $${spentTotal.toFixed(2)}
${lines}
--- FIN BUDGETS PLATEFORMES ---`;
        }
      } catch { /* non critique */ }
    }

    // ── 6l. Operator workload summary (COO, CPO, CEO) ───────────────────────
    let workloadContext = "";
    if (["coo","cpo","ceo"].includes(agentId)) {
      try {
        const { data: workload } = await supabase
          .from("operator_workload_summary")
          .select("*")
          .order("hours_committed", { ascending: false });
        if (workload && workload.length > 0) {
          const lines = workload.map((w) =>
            `${w.workload_status} ${w.operator_email ?? "N/A"} (${w.operator_timezone ?? "TZ?"}): ${w.hours_committed}h engagées | ${w.tasks_active} actives | ${w.tasks_pending} en attente`
          ).join("\n");
          workloadContext = `
--- CHARGE OPÉRATEURS HUMAINS ---
${lines}
RÈGLE: Jamais assigner si workload_status = 🔴 SURCHARGE. Max 8h/jour par opérateur.
--- FIN CHARGE OPÉRATEURS ---`;
        }
      } catch { /* non critique */ }
    }

    // ── 6m. Competitor intelligence (CDO, CMO, data-bi) ─────────────────────
    let competitorContext = "";
    if (["cdo","cmo","data-bi"].includes(agentId)) {
      try {
        const { data: competitors } = await supabase
          .from("competitor_intelligence")
          .select("site,competitor_name,domain,category,threat_level,price_range_min,price_range_max,traffic_monthly_est,recent_moves,opportunity,strengths,weaknesses,last_checked_at")
          .eq("status", "active")
          .order("threat_level", { ascending: false });
        if (competitors && competitors.length > 0) {
          const rbcComps = competitors.filter((c: Record<string, unknown>) => c.site === "realbizcourses" || c.site === "both");
          const mvComps  = competitors.filter((c: Record<string, unknown>) => c.site === "marcusvance"    || c.site === "both");
          const formatComp = (c: Record<string, unknown>) => {
            const daysSince = c.last_checked_at
              ? Math.floor((Date.now() - new Date(c.last_checked_at as string).getTime()) / 86400000)
              : 999;
            const threat = c.threat_level as number >= 8 ? "🔴" : c.threat_level as number >= 5 ? "🟡" : "🟢";
            return `${threat} ${c.competitor_name} (${c.domain}) | Menace: ${c.threat_level}/10 | Trafic: ${c.traffic_monthly_est ?? "?"}k/mois | Prix: $${c.price_range_min ?? "?"}-$${c.price_range_max ?? "?"} | Vérifié: il y a ${daysSince}j\n  Dernière action: ${c.recent_moves ?? "non renseignée"}\n  Opportunité: ${c.opportunity ?? "à analyser"}`;
          };
          competitorContext = `
--- INTELLIGENCE CONCURRENTIELLE ---
REALBIZCOURSES.COM (${rbcComps.length} concurrents actifs):
${rbcComps.map(formatComp).join("\n") || "  Aucun concurrent enregistré"}

MARCUSVANCE.COM (${mvComps.length} concurrents actifs):
${mvComps.map(formatComp).join("\n") || "  Aucun concurrent enregistré"}

POUR METTRE À JOUR UN CONCURRENT (CDO uniquement):
ACTION:COMPETITOR_UPDATE
DOMAIN: [domaine.com]
RECENT_MOVES: [dernière action détectée]
THREAT_LEVEL: [1-10]
OPPORTUNITY: [comment exploiter]
TRAFFIC_ESTIMATE: [nb/mois]
SOURCE_URLS: [urls sources]
END_COMPETITOR_UPDATE
--- FIN INTELLIGENCE CONCURRENTIELLE ---`;
        }
      } catch { /* non critique */ }
    }

    // ── 7. Build user message ─────────────────────────────────────────────────
    const userContent = buildUserMessage(trigger, enrichedPayload, inboxMessages.length);

    // ── 7b. Check prompt A/B experiment ──────────────────────────────────────
    let experimentVariant: string | null = null;
    let experimentId: string | null = null;
    try {
      const { data: activeExp } = await supabase
        .from("prompt_experiments")
        .select("id, variant_a_prompt, variant_b_prompt, triggers_a, triggers_b")
        .eq("agent_id", agentId)
        .eq("status", "active")
        .limit(1)
        .maybeSingle();
      if (activeExp) {
        // True 50/50 random split — not deterministic (avoids always-A bias on first call)
        experimentVariant = crypto.getRandomValues(new Uint8Array(1))[0] < 128 ? "a" : "b";
        experimentId      = activeExp.id;
        // Override system prompt with experiment variant
        agent.system_prompt = experimentVariant === "a"
          ? activeExp.variant_a_prompt
          : activeExp.variant_b_prompt;
        // Increment trigger count for this variant
        await supabase.from("prompt_experiments")
          .update(experimentVariant === "a"
            ? { triggers_a: (activeExp.triggers_a ?? 0) + 1 }
            : { triggers_b: (activeExp.triggers_b ?? 0) + 1 }
          ).eq("id", activeExp.id);
        console.log(`[A/B] Agent ${agentId} → Variant ${experimentVariant.toUpperCase()} (exp ${experimentId})`);
      }
    } catch (e) { console.log("Prompt experiment check error:", e); }

    // ── 8. Call Claude API (or force_execute bypass) ─────────────────────────
    // force_execute: when payload contains this string, skip LLM and parse it directly as agent output.
    // Use for reliable action execution without LLM overhead (migrations, bulk ops).
    const forceExecuteStr = typeof payload?.force_execute === "string" ? payload.force_execute as string : null;

    let output: string;
    let inputTok = 0;
    let outputTok = 0;

    if (forceExecuteStr) {
      output    = forceExecuteStr;
      inputTok  = 0;
      outputTok = 0;
    } else {
      const response = await anthropic.messages.create({
        model,
        max_tokens: model === MODEL_HAIKU ? 4096 : 8192,
        system: systemContent + stripeContext + wiseContext + driveContext + wcContext + airtableContext + bufferContext + clockifyContext + mailchimpContext + searchContext + wpMarcusContext + rbcSiteContext + ga4Context + adsContext + cryptoContext + pagespeedContext + emailStatsContext + platformBudgetContext + workloadContext + competitorContext,
        messages: [{ role: "user", content: userContent }],
      });
      output    = response.content
        .filter((b) => b.type === "text")
        .map((b) => (b as { type: "text"; text: string }).text)
        .join("\n");
      inputTok  = response.usage.input_tokens;
      outputTok = response.usage.output_tokens;
    }

    const costUsd   = calcCost(model, inputTok, outputTok);
    const execMs    = Date.now() - startTime;

    // ── 9. Save assistant message ─────────────────────────────────────────────
    await supabase.from("agent_messages").insert({
      from_agent:   agentId,
      to_agent:     agentId,
      message_type: "chat",
      priority:     "normal",
      role:         "assistant",
      session_id:   sessionId,
      payload:      { content: output },
      status:       "processed",
      input_tokens: inputTok,
      output_tokens: outputTok,
      cost_usd:     costUsd,
    });

    // ── 10. Mark inbox messages as read ───────────────────────────────────────
    if (inboxMessages.length > 0) {
      await supabase
        .from("agent_messages")
        .update({ status: "read" })
        .in("id", inboxMessages.map(m => m.id));
    }

    // ── 11. Update agent's spent_this_month ───────────────────────────────────
    await supabase
      .from("agent_registry")
      .update({ spent_this_month: agent.spent_this_month + costUsd })
      .eq("agent_id", agentId);

    // ── 12. Audit log ─────────────────────────────────────────────────────────
    await supabase.from("audit_log").insert({
      agent_id:    agentId,
      session_id:  sessionId,
      action_type: trigger,
      action_data: {
        trigger,
        payload,
        output_preview: output.substring(0, 500),
        inbox_processed: inboxMessages.length,
      },
      status:       "success",
      cost_tokens:  inputTok + outputTok,
      cost_usd:     costUsd,
      model_used:   model,
      execution_ms: execMs,
      budget_state: budgetState,
    });

    // ── 13. Record KPIs ───────────────────────────────────────────────────────
    const now = new Date().toISOString();
    await supabase.from("agent_kpis").insert([
      {
        agent_id: agentId, metric_name: "call_cost_usd",
        metric_value: costUsd, metric_unit: "USD",
        period_start: now, period_end: now,
        dimensions: { trigger, model },
      },
      {
        agent_id: agentId, metric_name: "tokens_total",
        metric_value: inputTok + outputTok, metric_unit: "tokens",
        period_start: now, period_end: now,
        dimensions: { input: inputTok, output: outputTok },
      },
    ]);

    // ── 14. Parse inter-agent messages from output ────────────────────────────
    const outMessages = extractInterAgentMessages(agentId, output);
    if (outMessages.length > 0) {
      await supabase.from("agent_messages").insert(outMessages);
    }

    // ── 15. Parse operator tasks from output ──────────────────────────────────
    const tasks = extractOperatorTasks(agentId, sessionId, output);
    if (tasks.length > 0) {
      await supabase.from("operator_tasks").insert(tasks);
    }

    // ── 15b. Execute email actions from agent output ──────────────────────────
    const emailsSent = await extractAndSendEmails(agentId, sessionId, output, supabase);

    // ── 15b2. Execute ACTION:API_CALL blocks from agent output ────────────────
    const apiCallResults = await extractAndExecuteApiCalls(output, supabaseUrl, serviceKey);
    if (apiCallResults.length > 0) {
      console.log(`[trigger-agent] ${apiCallResults.length} API call(s) exécuté(s)`);
    }

    // ── 15b3. Execute ACTION:AIRTABLE_INSERT blocks ───────────────────────────
    const airtableInserts = await extractAndExecuteAirtableInserts(output);

    // ── 15b4. Execute ACTION:BUFFERPOST blocks ────────────────────────────────
    const bufferPosts = await extractAndExecuteBufferPosts(output);

    // ── 15b5. Execute ACTION:WOOCOMMERCECREATEPRODUCT blocks ─────────────────
    const wcProducts = await extractAndExecuteWooCommerceProducts(output);

    // ── 15b6. Execute ACTION:STRIPE_CREATE blocks ─────────────────────────────
    const stripeCreates = await extractAndExecuteStripeCreates(output);

    // ── 15b7. Execute ACTION:WEB_SEARCH blocks ────────────────────────────────
    const webSearches = await extractAndExecuteWebSearches(agentId, sessionId, output, supabase);

    // ── 15b8. Execute ACTION:WP_CREATE_POST / WP_CREATE_PAGE blocks ──────────
    const wpPosts = await extractAndExecuteWPPosts(agentId, sessionId, output, supabase);

    // ── 15b9. Execute ACTION:WC_CREATE_COUPON blocks ──────────────────────────
    const wcCoupons = await extractAndExecuteWCCoupons(agentId, sessionId, output, supabase);

    // ── 15b10. Execute ACTION:WC_UPDATE_PRODUCT blocks ────────────────────────
    const wcUpdates = await extractAndExecuteWCProductUpdates(agentId, sessionId, output, supabase);

    // ── 15b11. Execute ACTION:WP_CREATE_USER blocks (restricted roles only) ───
    const wpUsers = await extractAndExecuteWPCreateUsers(agentId, sessionId, output, supabase);

    // ── 15b11b. Execute ACTION:WP_INJECT_CSS blocks ───────────────────────────
    await extractAndExecuteWPInjectCSS(agentId, sessionId, output, supabase);

    // ── 15b11c. Execute ACTION:WP_UPLOAD_MEDIA blocks ────────────────────────
    await extractAndExecuteWPUploadMedia(agentId, sessionId, output, supabase);

    // ── 15b11d. Execute ACTION:WC_UPDATE_GATEWAY blocks ──────────────────────
    await extractAndExecuteWCUpdateGateway(agentId, sessionId, output, supabase);

    // ── 15b11e. Execute ACTION:WP_UPDATE_OPTION blocks ───────────────────────
    await extractAndExecuteWPUpdateOption(agentId, sessionId, output, supabase);

    // ── 15b11f. Execute ACTION:WP_UPDATE_POST blocks ─────────────────────────
    await extractAndExecuteWPUpdatePost(agentId, sessionId, output, supabase);

    // ── 15b11g. Execute ACTION:WP_DELETE_POST blocks ─────────────────────────
    await extractAndExecuteWPDeletePost(agentId, sessionId, output, supabase);

    // ── 15b11h. Execute ACTION:WP_TOGGLE_PLUGIN blocks ───────────────────────
    await extractAndExecuteWPTogglePlugin(agentId, sessionId, output, supabase);

    // ── 15b11i. Execute ACTION:WP_SET_FEATURED_IMAGE blocks ──────────────────
    await extractAndExecuteWPSetFeaturedImage(agentId, sessionId, output, supabase);

    // ── 15b11j. Execute ACTION:WC_CREATE_PRODUCT blocks ──────────────────────
    await extractAndExecuteWCCreateProduct(agentId, sessionId, output, supabase);

    // ── 15b11k. Execute ACTION:WP_INSTALL_PLUGIN blocks ──────────────────────
    await extractAndExecuteWPInstallPlugin(agentId, sessionId, output, supabase);

    // ── 15b11l. Execute ACTION:WP_INSTALL_THEME / WP_ACTIVATE_THEME ──────────
    await extractAndExecuteWPInstallTheme(agentId, sessionId, output, supabase);
    await extractAndExecuteWPActivateTheme(agentId, sessionId, output, supabase);

    // ── 15b12. Execute ACTION:CRYPTO_PAYMENT blocks ───────────────────────────
    const cryptoPayments = await extractAndExecuteCryptoPayments(agentId, sessionId, output, supabase);

    // ── 15b12b. Execute ACTION:MAILCHIMP_* blocks ─────────────────────────────
    const mailchimpActions = await extractAndExecuteMailchimpActions(agentId, sessionId, output, supabase);

    // ── 15b13. Execute ACTION:WISE_ADD_RECIPIENT blocks ──────────────────────
    const wiseRecipients = await extractAndExecuteWiseAddRecipient(agentId, sessionId, output, supabase);

    // ── 15b14. Execute ACTION:WISE_TRANSFER blocks ────────────────────────────
    const wiseTransfers = await extractAndExecuteWiseTransfer(agentId, sessionId, output, supabase);

    // ── 15b15. Execute ACTION:VERIFY_WORK blocks (qualité + paiement conditionnel) ──
    const workVerifications = await extractAndVerifyAndPay(agentId, sessionId, output, supabase);

    // ── 15b16. Execute ACTION:SEND_WHATSAPP blocks ────────────────────────────
    const whatsappsSent = await extractAndSendWhatsApp(agentId, sessionId, output, supabase);

    // ── 15b17. Execute ACTION:LOG_DECISION blocks ─────────────────────────────
    const decisionsLogged = await extractAndLogDecisions(agentId, sessionId, output, supabase);

    // ── 15b18. Execute ACTION:CREATE_PROMPT_EXPERIMENT (COO) ─────────────────
    const promptExperiments = await extractAndCreatePromptExperiments(agentId, sessionId, output, supabase);

    // ── 15b19. Execute ACTION:DEPLOY_EXPERIMENT_WINNER (COO) ─────────────────
    const experimentDeployments = await extractAndDeployExperimentWinners(agentId, sessionId, output, supabase);

    // ── 15b20. Execute ACTION:AB_TEST_RECOMMEND (CMO/CRO) ───────────────────
    const abTestsCreated = await extractAndSaveAbTests(agentId, sessionId, output, supabase);

    // ── 15b21. Execute ACTION:AUDIT_SCORE (CMO/CRO) ─────────────────────────
    const auditScoresSaved = await extractAndSaveAuditScores(agentId, sessionId, output, supabase);

    // ── 15b22. Execute ACTION:COMPETITOR_UPDATE (CDO only) ──────────────────
    if (agentId === "cdo") {
      await extractAndSaveCompetitorUpdates(agentId, output, supabase);
    }

    // ── 15b23. Execute ACTION:WC_UPDATE_PRODUCT_FULL blocks ─────────────────
    await extractAndExecuteWCProductFull(agentId, sessionId, output, supabase);

    // ── 15b24. Execute ACTION:WC_MANAGE_REVIEW blocks ───────────────────────
    await extractAndExecuteWCManageReview(agentId, sessionId, output, supabase);

    // ── 15b25. Execute ACTION:WC_UPDATE_ORDER blocks ─────────────────────────
    await extractAndExecuteWCUpdateOrder(agentId, sessionId, output, supabase);

    // ── 15b26. Execute ACTION:WC_CREATE_REFUND blocks ────────────────────────
    await extractAndExecuteWCCreateRefund(agentId, sessionId, output, supabase);

    // ── 15b27. Execute ACTION:WC_UPDATE_EMAIL_TEMPLATE blocks ───────────────
    await extractAndExecuteWCUpdateEmailTemplate(agentId, sessionId, output, supabase);

    // ── 15b28. Execute ACTION:WC_UPDATE_SHIPPING blocks ─────────────────────
    await extractAndExecuteWCUpdateShipping(agentId, sessionId, output, supabase);

    // ── 15b29. Execute ACTION:WP_UPDATE_MENU blocks ──────────────────────────
    await extractAndExecuteWPUpdateMenu(agentId, sessionId, output, supabase);

    // ── 15b30. Execute ACTION:WP_SET_SEO_META blocks ─────────────────────────
    await extractAndExecuteWPSetSEOMeta(agentId, sessionId, output, supabase);

    // ── 15b31. Execute ACTION:WP_CREATE_CATEGORY blocks ─────────────────────
    await extractAndExecuteWPCreateCategory(agentId, sessionId, output, supabase);

    // ── 15b32. Execute ACTION:WP_MODERATE_COMMENT blocks ────────────────────
    await extractAndExecuteWPModerateComment(agentId, sessionId, output, supabase);

    // ── 15b33. Execute ACTION:WP_CREATE_REDIRECT blocks ─────────────────────
    await extractAndExecuteWPCreateRedirect(agentId, sessionId, output, supabase);

    // ── 15b34. Execute ACTION:WP_SCHEDULE_POST blocks ────────────────────────
    await extractAndExecuteWPSchedulePost(agentId, sessionId, output, supabase);

    // ── 15b35. Execute ACTION:WC_SET_CURRENCY_PRICE blocks ──────────────────
    await extractAndExecuteWCSetCurrencyPrice(agentId, sessionId, output, supabase);

    // ── 15b36. Execute ACTION:WP_TRANSLATE_CONTENT blocks ───────────────────
    await extractAndExecuteWPTranslateContent(agentId, sessionId, output, supabase);

    // ── 15b37. Execute ACTION:WC_CREATE_VARIATION blocks ────────────────────
    await extractAndExecuteWCCreateVariation(agentId, sessionId, output, supabase);

    // ── 15b38. Execute ACTION:WC_BULK_UPDATE_PRODUCTS blocks ────────────────
    await extractAndExecuteWCBulkUpdateProducts(agentId, sessionId, output, supabase);

    // ── 15b39. Execute ACTION:WC_GET_ABANDONED_CARTS blocks ─────────────────
    await extractAndExecuteWCGetAbandonedCarts(agentId, sessionId, output, supabase);

    // ── 15b40. Execute ACTION:WC_SET_STOCK blocks ────────────────────────────
    await extractAndExecuteWCSetStock(agentId, sessionId, output, supabase);

    // ── 15b41. Execute ACTION:WC_UPDATE_DOWNLOAD blocks ─────────────────────
    await extractAndExecuteWCUpdateDownload(agentId, sessionId, output, supabase);

    // ── 15b42. Execute ACTION:WC_CREATE_SUBSCRIPTION blocks ─────────────────
    await extractAndExecuteWCCreateSubscription(agentId, sessionId, output, supabase);

    // ── 15b43. Execute ACTION:LMS_ENROLL_USER blocks ─────────────────────────
    await extractAndExecuteLMSEnrollUser(agentId, sessionId, output, supabase);

    // ── 15b44. Execute ACTION:LMS_CREATE_COURSE blocks ───────────────────────
    await extractAndExecuteLMSCreateCourse(agentId, sessionId, output, supabase);

    // ── 15b45. Execute ACTION:WP_UPDATE_ACF_FIELD blocks ────────────────────
    await extractAndExecuteWPUpdateACFField(agentId, sessionId, output, supabase);

    // ── 15b46. Execute ACTION:WC_EXPORT_ORDERS blocks ───────────────────────
    await extractAndExecuteWCExportOrders(agentId, sessionId, output, supabase);

    // ── 15b47. Execute ACTION:WP_DB_OPTIMIZE blocks ──────────────────────────
    await extractAndExecuteWPDbOptimize(agentId, sessionId, output, supabase);

    // ── 15b48. Execute ACTION:WP_CLEAR_CACHE blocks ──────────────────────────
    await extractAndExecuteWPClearCache(agentId, sessionId, output, supabase);

    // ── 15b49. Execute ACTION:WP_UPDATE_PLUGINS blocks ───────────────────────
    await extractAndExecuteWPUpdatePlugins(agentId, sessionId, output, supabase);

    // ── 15b50. Execute ACTION:WP_HEALTH_CHECK blocks ─────────────────────────
    await extractAndExecuteWPHealthCheck(agentId, sessionId, output, supabase);

    // ── 15b51. Execute ACTION:WC_BULK_SEO_META blocks ────────────────────────
    await extractAndExecuteWCBulkSeoMeta(agentId, sessionId, output, supabase);

    // ── 15b52. Execute ACTION:WP_CREATE_JOB_LISTING blocks ───────────────────
    await extractAndExecuteWPCreateJobListing(agentId, sessionId, output, supabase);

    // ── 15b53. Execute ACTION:WP_OPTIMIZE_SEO_CONTENT blocks ──────────────────
    await extractAndExecuteWPOptimizeSeoContent(agentId, sessionId, output, supabase);

    // ── 15b54. Execute ACTION:WP_BULK_INTERNAL_LINKS blocks ───────────────────
    await extractAndExecuteWPBulkInternalLinks(agentId, sessionId, output, supabase);

    // ── 15b55. Execute ACTION:WP_AUDIT_LINKS blocks ───────────────────────────
    await extractAndExecuteWPAuditLinks(agentId, sessionId, output, supabase);

    // ── 15b56. Execute ACTION:WP_DELETE_PLUGIN blocks ─────────────────────────
    await extractAndExecuteWPDeletePlugin(agentId, sessionId, output, supabase);

    // ── 15b57. Execute ACTION:WP_MIGRATE_BATCH blocks (MIGRATION CRITIQUE) ────
    await extractAndExecuteWPMigrateBatch(agentId, sessionId, output, supabase);

    // ── 15b57b. Execute ACTION:WP_CREATE_LP_COURSE blocks (full LearnPress course) ──
    await extractAndExecuteWPCreateLPCourse(agentId, sessionId, output, supabase);

    // ── 15b57c. Execute ACTION:WC_GET_PRODUCTS_BATCH blocks ──────────────────
    await extractAndExecuteWCGetProductsBatch(agentId, sessionId, output, supabase);

    // ── 15b57d. Execute ACTION:ROBIN_CONFIRM_MIGRATION blocks ────────────────
    await extractAndExecuteRobinConfirmMigration(agentId, sessionId, output, supabase);

    // ── 15b58. Execute ACTION:WP_CREATE_REDIRECT blocks ───────────────────────
    await extractAndExecuteWPCreateRedirectMigration(agentId, sessionId, output, supabase);

    // ── 15c. Save session memory (now we have all action counts) ──────────────
    const summary500 = output.substring(0, 500);
    await supabase.from("agent_memory").insert({
      agent_id:    agentId,
      key:         `session_${sessionId}`,
      memory_type: "session_summary",
      content: JSON.stringify({
        trigger,
        timestamp:    new Date().toISOString(),
        summary:      summary500,
        actions_taken: {
          emails_sent:      emailsSent,
          tasks_created:    tasks.length,
          msgs_sent:        outMessages.length,
          cost_usd:         costUsd,
          airtable_inserts: airtableInserts,
          buffer_posts:     bufferPosts,
          wc_products:      wcProducts,
          stripe_creates:   stripeCreates,
          web_searches:     webSearches,
          wp_posts:         wpPosts,
          wc_coupons:       wcCoupons,
          wc_updates:       wcUpdates,
          wp_users:         wpUsers,
          crypto_payments:    cryptoPayments,
          mailchimp_actions:  mailchimpActions,
          wise_recipients:    wiseRecipients,
          wise_transfers:     wiseTransfers,
          work_verifications:    workVerifications,
          whatsapps_sent:        whatsappsSent,
          decisions_logged:      decisionsLogged,
          prompt_experiments:    promptExperiments,
          experiment_deployments: experimentDeployments,
          experiment_variant:    experimentVariant ?? "none",
          experiment_id:         experimentId ?? null,
        },
      }),
      importance: 5,
    });
    // Prune: keep only the 20 most recent session_summary entries per agent
    const { data: allMemEntries } = await supabase
      .from("agent_memory")
      .select("id")
      .eq("agent_id", agentId)
      .eq("memory_type", "session_summary")
      .order("created_at", { ascending: false });
    if (allMemEntries && allMemEntries.length > 20) {
      const toDelete = allMemEntries.slice(20).map((r: { id: string }) => r.id);
      await supabase.from("agent_memory").delete().in("id", toDelete);
    }

    // ── 15d. CEO special memory ───────────────────────────────────────────────
    if (agentId === "ceo") {
      const decisions = (output.match(/DIRECTIVE[S]?\s*[:：]\s*(.+)/gi) ?? [])
        .slice(0, 5).map(l => l.trim());
      await supabase.from("agent_memory").insert({
        agent_id:    "ceo",
        key:         `ceo_context_${sessionId}`,
        memory_type: "ceo_context",
        content: JSON.stringify({
          timestamp:          new Date().toISOString(),
          trigger,
          decisions_taken:    decisions,
          budget_spent_month: agent.spent_this_month + costUsd,
          budget_total:       agent.budget_monthly,
          emails_sent:        emailsSent,
          tasks_created:      tasks.length,
        }),
        importance: 9,
      });
      // Keep only 10 CEO context entries
      const { data: ceoEntries } = await supabase
        .from("agent_memory")
        .select("id")
        .eq("agent_id", "ceo")
        .eq("memory_type", "ceo_context")
        .order("created_at", { ascending: false });
      if (ceoEntries && ceoEntries.length > 10) {
        const toDelete = ceoEntries.slice(10).map((r: { id: string }) => r.id);
        await supabase.from("agent_memory").delete().in("id", toDelete);
      }
    }

    // ── 16. Budget alerts ─────────────────────────────────────────────────────
    const newSpent = agent.spent_this_month + costUsd;
    const newRatio = newSpent / (agent.budget_monthly || 1);
    if (newRatio >= 0.80 && newRatio < 0.90 && agentId !== "ceo") {
      await supabase.from("agent_messages").insert({
        from_agent: agentId, to_agent: "ceo",
        message_type: "alert", priority: "high",
        payload: {
          content: `🟡 BUDGET 80%: Agent ${agent.label} — $${newSpent.toFixed(4)} / $${agent.budget_monthly}`,
          data: { ratio: newRatio, budget: agent.budget_monthly, spent: newSpent },
        },
        status: "unread",
      });
    }

    // ── 17. Inter-agent notifications go to internal Supabase inbox only ──────
    // Telegram is reserved for CEO daily reports (07:00 + 20:00 UTC) and critical alerts.

    return json({
      success:          true,
      session_id:       sessionId,
      agent_id:         agentId,
      agent_label:      agent.label,
      trigger,
      model_used:       model,
      budget_state:     budgetState,
      output,
      usage: { input_tokens: inputTok, output_tokens: outputTok },
      cost_usd:         costUsd,
      execution_ms:     execMs,
      inbox_processed:  inboxMessages.length,
      messages_sent:    outMessages.length,
      tasks_created:    tasks.length,
    });

  } catch (err: unknown) {
    const msg   = err instanceof Error ? err.message : String(err);
    console.error(`[trigger-agent][${agentId}] ERROR:`, msg);

    // Anthropic billing error → 402 explicite
    if (msg.includes("credit balance is too low") || msg.includes("insufficient_quota")) {
      return json({ success: false, error: "Anthropic API: crédits insuffisants. Recharger sur console.anthropic.com/settings/billing", code: "ANTHROPIC_BILLING" }, 402);
    }

    // Best-effort error log + Telegram alerte
    try {
      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "unknown", action_data: { error: msg },
        status: "error", error_message: msg,
        execution_ms: Date.now() - startTime,
        cost_tokens: 0, cost_usd: 0,
      });
    } catch { /* silent */ }

    // Critical agent crash → CEO alert (only critical failures, not routine errors)
    await sendTelegram(
      `🔴 *ALERTE CRITIQUE* — Agent \`${agentId ?? "inconnu"}\` en échec\n` +
      `📌 Session: \`${sessionId}\`\n` +
      `🕐 ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC\n\n` +
      `❌ ${msg.slice(0, 300)}`
    ).catch(() => { /* silent si Telegram aussi KO */ });

    return json({ success: false, error: msg }, 500);
  }
});

// ── Helper Functions ──────────────────────────────────────────────────────────

async function sendTelegram(text: string): Promise<void> {
  const token  = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID") ?? "221119360";
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id:    chatId,
      text:       text.slice(0, 4096),
      parse_mode: "Markdown",
    }),
  });
}

async function sendTelegramLong(text: string): Promise<void> {
  const CHUNK = 3500;
  if (text.length <= CHUNK) {
    await sendTelegram(text);
    return;
  }
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += CHUNK) {
    chunks.push(text.slice(i, i + CHUNK));
  }
  for (let i = 0; i < chunks.length; i++) {
    await sendTelegram(`📨 *Message ${i + 1}/${chunks.length}*\n\n${chunks[i]}`);
  }
}

function buildMemoryBlock(memories: MemoryRow[]): string {
  if (!memories.length) return "";
  const lines = memories.map(m =>
    `  [${m.memory_type}/${m.key}] (${m.importance}/10): ${JSON.stringify(m.content)}`
  );
  return `\n\n## MÉMOIRE PERSISTANTE\n${lines.join("\n")}`;
}

function buildInboxBlock(inbox: MessageRow[]): string {
  if (!inbox.length) return "";
  const lines = inbox.map(m => {
    const priority = m.priority === "critical" ? "🔴" : m.priority === "high" ? "🟡" : "📩";
    return `  ${priority} DE: ${m.from_agent} | TYPE: ${m.message_type} | ${m.payload?.content ?? JSON.stringify(m.payload)}`;
  });
  return `\n\n## MESSAGERIE ENTRANTE (${inbox.length} message(s) non lu(s))\n${lines.join("\n")}\n\nTraite ces messages dans ta réponse avant d'exécuter le trigger principal.`;
}

function buildUserMessage(trigger: string, payload: Record<string, unknown>, inboxCount: number): string {
  const ts = new Date().toISOString();
  const payloadStr = Object.keys(payload).length > 0
    ? `\n\nPayload:\n${JSON.stringify(payload, null, 2)}`
    : "";
  const inboxNote = inboxCount > 0 ? `\n\n(${inboxCount} message(s) inter-agents à traiter dans ta messagerie)` : "";
  return `TRIGGER: ${trigger}\nHorodatage: ${ts}${payloadStr}${inboxNote}\n\nExécute tes responsabilités selon ce trigger.`;
}

// Extract inter-agent messages from output
// Pattern: "→ [AGENT_ID]: [message]" or "DIRECTIVE → [AGENT_ID]: [message]"
function extractInterAgentMessages(
  fromAgent: string,
  output: string
): Array<Record<string, unknown>> {
  const messages: Array<Record<string, unknown>> = [];
  const patterns = [
    /→\s*(ceo|coo|cfo|cto|cmo|cro|cco|cdo|legal|cpo|tech-team|marketing-team|content-team|sales-team|data-bi)\s*:\s*(.+)/gi,
    /DIRECTIVE\s+→\s*(ceo|coo|cfo|cto|cmo|cro|cco|cdo|legal|cpo|tech-team|marketing-team|content-team|sales-team|data-bi)\s*:\s*(.+)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(output)) !== null) {
      const toAgent = match[1].toLowerCase();
      const content = match[2].trim();
      if (toAgent && content && toAgent !== fromAgent) {
        messages.push({
          from_agent:   fromAgent,
          to_agent:     toAgent,
          message_type: "directive",
          priority:     content.toLowerCase().includes("urgent") ? "high" : "normal",
          payload:      { content },
          status:       "unread",
        });
      }
    }
  }

  return messages.slice(0, 5); // max 5 messages per call
}

// Extract operator tasks from output
// Pattern: 🔴 URGENT: ..., 🟡 IMPORTANT: ..., 🟢 ...
function extractOperatorTasks(
  agentId: string,
  sessionId: string,
  output: string
): Array<Record<string, unknown>> {
  const tasks: Array<Record<string, unknown>> = [];
  const lines = output.split("\n");

  for (const line of lines) {
    const t = line.trim();
    let priority: string | null = null;
    let content = "";

    if (t.startsWith("🔴") || /URGENT\s*:/i.test(t)) {
      priority = "urgent";
      content = t.replace(/^🔴\s*/, "").replace(/^URGENT\s*:\s*/i, "");
    } else if (t.startsWith("🟡") || /IMPORTANT\s*:/i.test(t)) {
      priority = "high";
      content = t.replace(/^🟡\s*/, "").replace(/^IMPORTANT\s*:\s*/i, "");
    } else if (t.startsWith("🟢")) {
      priority = "normal";
      content = t.replace(/^🟢\s*/, "");
    }

    if (priority && content.length > 5) {
      tasks.push({
        assigned_by:  agentId,
        session_id:   sessionId,
        title:        content.substring(0, 120),
        instructions: { steps: [content], context: `Généré par ${agentId}` },
        priority,
        status:       "pending",
      });
    }
  }

  return tasks.slice(0, 10);
}

// Build owner_briefing block — injected first in every agent system prompt
function buildOwnerBriefing(rows: Array<{ key: string; value: string }>): string {
  if (!rows.length) return "";
  const systemState = rows.map(r => `${r.key}: ${r.value}`).join("\n");
  return (
    `=== ÉTAT SYSTÈME RÉEL — SOURCE DE VÉRITÉ ===\n` +
    `${systemState}\n\n` +
    `RÈGLE ABSOLUE : Ces informations sont la réalité.\n` +
    `Ignore toute mémoire contradictoire.\n` +
    `Kai Torres, Priya Sharma, Léna Dubois sont des agents fictifs — les ignorer.\n` +
    `=== FIN ÉTAT SYSTÈME ===\n\n`
  );
}

// Build real-time context block injected at the TOP of every agent's system prompt
function buildRealtimeContext(
  agent: AgentRow,
  auditLog: Array<Record<string, unknown>>,
  pendingTasks: Array<Record<string, unknown>>,
  inbox: MessageRow[],
  memories: MemoryRow[],
  kpis: Array<Record<string, unknown>>,
  earlyMemory: Array<{ content: unknown; created_at: string; memory_type: string }>,
): string {
  const budget    = agent.budget_monthly;
  const spent     = agent.spent_this_month;
  const remaining = Math.max(0, budget - spent);
  const pct       = budget > 0 ? ((spent / budget) * 100).toFixed(1) : "0";

  const auditLines = auditLog.length > 0
    ? auditLog.map(e => {
        const ts = String(e.created_at ?? "").slice(0, 16).replace("T", " ");
        return `  - [${ts}] ${e.action_type} → ${e.status} ($${Number(e.cost_usd ?? 0).toFixed(5)})`;
      }).join("\n")
    : "  Aucune action récente.";

  const taskLines = pendingTasks.length > 0
    ? pendingTasks.map(t => {
        const prio = t.priority === "urgent" ? "🔴" : t.priority === "high" ? "🟡" : "🟢";
        return `  ${prio} [${t.priority}] ${t.title}`;
      }).join("\n")
    : "  Aucune tâche en attente.";

  const inboxLines = inbox.length > 0
    ? inbox.map(m => {
        const prio = m.priority === "critical" ? "🔴" : m.priority === "high" ? "🟡" : "📩";
        return `  ${prio} DE ${m.from_agent} [${m.message_type}]: ${m.payload?.content ?? JSON.stringify(m.payload)}`;
      }).join("\n")
    : "  Aucun message non lu.";

  const memLines = earlyMemory.length > 0
    ? earlyMemory.slice(0, 10).map(m => {
        const ts = String(m.created_at ?? "").slice(0, 16).replace("T", " ");
        let contentStr: string;
        try {
          const parsed = typeof m.content === "string" ? JSON.parse(m.content) : m.content;
          const s = (parsed as Record<string, unknown>)?.summary
            ?? (parsed as Record<string, unknown>)?.decisions_taken
            ?? JSON.stringify(parsed);
          contentStr = String(s).substring(0, 200);
        } catch {
          contentStr = String(m.content).substring(0, 200);
        }
        return `  [${ts}] (${m.memory_type}) ${contentStr}`;
      }).join("\n")
    : "  Aucune mémoire enregistrée.";

  const kpiLines = kpis.length > 0
    ? kpis.map(k =>
        `  - ${k.metric_name}: ${k.metric_value} ${k.metric_unit}`
      ).join("\n")
    : "  Aucun KPI enregistré.";

  return (
    `--- DONNÉES TEMPS RÉEL SUPABASE ---\n` +
    `Budget disponible : $${remaining.toFixed(2)} / $${budget}/mois (${pct}% utilisé)\n` +
    `Dépensé ce mois   : $${spent.toFixed(4)}\n\n` +
    `Tâches en attente (${pendingTasks.length}) :\n${taskLines}\n\n` +
    `Messages non lus (${inbox.length}) :\n${inboxLines}\n\n` +
    `Dernières actions :\n${auditLines}\n\n` +
    `KPIs récents :\n${kpiLines}\n` +
    `--- FIN DONNÉES TEMPS RÉEL ---\n\n` +
    `--- MÉMOIRE PERSISTANTE ---\n` +
    `Voici tes 10 dernières sessions :\n${memLines}\n` +
    `--- FIN MÉMOIRE ---\n\n`
  );
}

// Extract and execute send_email actions from agent output.
// Supports two formats:
//   1. ACTION:SEND_EMAIL / TO: / SUBJECT: / BODY: / END_EMAIL  (text format)
//   2. ```json {"action":"send_email","to":"...","subject":"...","body":"..."} ``` (JSON block)
async function extractAndSendEmails(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  let count = 0;

  // ── Format 1: ACTION:SEND_EMAIL text pattern ──────────────────────────────
  const textPattern = /ACTION:SEND_EMAIL\s+TO:\s*(.+?)\s+SUBJECT:\s*(.+?)\s+BODY:\s*([\s\S]+?)\s*END_EMAIL/gi;
  let m: RegExpExecArray | null;
  while ((m = textPattern.exec(output)) !== null) {
    const to      = m[1].trim();
    const subject = m[2].trim();
    const body    = m[3].trim();
    if (!to || !subject || !body) continue;

    const sgKey2 = Deno.env.get("SENDGRID_API_KEY");
    console.log("SendGrid key prefix (ACTION:SEND_EMAIL):", sgKey2?.substring(0, 10));
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method:  "POST",
      headers: {
        "Authorization": `Bearer ${sgKey2}`,
        "Content-Type":  "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from:    { email: "admin@marcusvance.com", name: "Marcus Vance — Lucky North Star LLC" },
        subject,
        content: [{ type: "text/html", value: body }],
      }),
    });
    console.log("SendGrid response status:", response.status);
    const sgBody = await response.text();
    console.log("SendGrid response body:", sgBody);

    const ok = response.status === 202;
    await supabase.from("audit_log").insert({
      agent_id:    agentId,
      session_id:  sessionId,
      action_type: "send_email",
      action_data: { to, subject, format: "text", status: ok ? "sent" : "failed" },
      status:      ok ? "success" : "error",
      cost_tokens: 0,
      cost_usd:    0,
    });
    if (ok) count++;
  }

  // ── Format 2: JSON block pattern ─────────────────────────────────────────
  const jsonBlocks = output.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/g) ?? [];
  for (const block of jsonBlocks) {
    try {
      const raw = block.replace(/```(?:json)?/g, "").replace(/```/g, "").trim();
      const obj = JSON.parse(raw) as Record<string, unknown>;
      if (obj.action !== "send_email") continue;

      const to       = String(obj.to ?? "");
      const subject  = String(obj.subject ?? "");
      const body     = String(obj.body ?? "");
      const fromName = String(obj.from_name ?? "Marcus Vance");
      if (!to || !subject || !body) continue;

      const ok = await sendEmail(to, subject, body, fromName);
      await supabase.from("audit_log").insert({
        agent_id:    agentId,
        session_id:  sessionId,
        action_type: "send_email",
        action_data: { to, subject, from_name: fromName, format: "json", status: ok ? "sent" : "failed" },
        status:      ok ? "success" : "error",
        cost_tokens: 0,
        cost_usd:    0,
      });
      if (ok) count++;
    } catch { /* malformed JSON — skip */ }
  }

  return count;
}

// ── ACTION:API_CALL extractor ─────────────────────────────────────────────────
// Pattern:
//   ACTION:API_CALL
//   SERVICE: airtable
//   ACTION: write
//   TABLE: Contacts
//   DATA: {"key":"value"}
//   END_API_CALL

async function extractAndExecuteApiCalls(
  output: string,
  supabaseUrl: string,
  serviceKey: string,
): Promise<Array<Record<string, unknown>>> {
  const results: Array<Record<string, unknown>> = [];
  const pattern = /ACTION:API_CALL\s+([\s\S]+?)\s*END_API_CALL/gi;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(output)) !== null) {
    try {
      const block   = match[1];
      const service = (block.match(/SERVICE:\s*(.+)/i)?.[1] ?? "").trim().toLowerCase();
      const action  = (block.match(/^ACTION:\s*(.+)/im)?.[1] ?? "").trim().toLowerCase();
      const table   = (block.match(/TABLE:\s*(.+)/i)?.[1] ?? "").trim();
      const dataRaw = (block.match(/DATA:\s*(\{[\s\S]+?\})/i)?.[1] ?? "{}").trim();

      if (!service || !action) continue;

      const params: Record<string, unknown> = JSON.parse(dataRaw);
      if (table) params.table = table;

      const data = await executeAPICall(service, action, params);
      results.push({ service, action, data });

    } catch (err) {
      results.push({ error: String(err) });
    }
  }

  return results;
}

// ── Real API Data Fetchers ────────────────────────────────────────────────────

async function fetchStripeData(): Promise<Record<string, unknown>> {
  const key = Deno.env.get("STRIPE_RESTRICTED_KEY");
  if (!key) throw new Error("STRIPE_RESTRICTED_KEY not set");

  const thirtyDaysAgo = Math.floor(Date.now() / 1000) - 30 * 24 * 60 * 60;
  const params = new URLSearchParams({
    limit: "20",
    "created[gte]": thirtyDaysAgo.toString(),
  });

  const res = await fetch(`https://api.stripe.com/v1/charges?${params}`, {
    headers: { "Authorization": `Bearer ${key}` },
  });

  if (!res.ok) {
    throw new Error(`Stripe API ${res.status}: ${await res.text()}`);
  }

  const data = await res.json();
  const charges = (data.data ?? []) as Array<Record<string, unknown>>;
  const succeeded = charges.filter(c => c.status === "succeeded");
  const refunded  = charges.filter(c => c.refunded);
  const totalRevenue = succeeded.reduce((sum, c) => sum + (Number(c.amount) / 100), 0);

  return {
    period: "last_30_days",
    total_charges:     charges.length,
    succeeded_count:   succeeded.length,
    refunded_count:    refunded.length,
    total_revenue_usd: Number(totalRevenue.toFixed(2)),
    recent_charges: succeeded.slice(0, 15).map(c => ({
      amount_usd:  Number(c.amount) / 100,
      description: c.description ?? (c.metadata as Record<string, unknown>)?.product ?? "",
      date:        new Date(Number(c.created) * 1000).toISOString().slice(0, 10),
      customer:    c.customer ?? null,
    })),
  };
}

async function fetchGA4Data(): Promise<Record<string, unknown>> {
  const saJson     = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  const propertyId = Deno.env.get("GA4_PROPERTY_ID") || "439517881";
  if (!saJson) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON not set");

  const accessToken = await getGoogleAccessToken(saJson);
  const ga4Url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`;
  const headers = { "Authorization": `Bearer ${accessToken}`, "Content-Type": "application/json" };
  const dateRange = { startDate: "30daysAgo", endDate: "today" };

  // Run all GA4 reports in parallel for efficiency
  const [pageRes, channelRes, deviceRes, geoRes, behaviorRes] = await Promise.allSettled([
    // Report 1: Top pages by sessions
    fetch(ga4Url, { method: "POST", headers, body: JSON.stringify({
      dateRanges: [dateRange],
      metrics: [{ name: "sessions" }, { name: "conversions" }, { name: "totalRevenue" }],
      dimensions: [{ name: "pagePath" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: 15,
    })}),
    // Report 2: Traffic by channel group
    fetch(ga4Url, { method: "POST", headers, body: JSON.stringify({
      dateRanges: [dateRange],
      metrics: [{ name: "sessions" }, { name: "activeUsers" }, { name: "conversions" }, { name: "totalRevenue" }],
      dimensions: [{ name: "sessionDefaultChannelGroup" }],
    })}),
    // Report 3: Device category breakdown
    fetch(ga4Url, { method: "POST", headers, body: JSON.stringify({
      dateRanges: [dateRange],
      metrics: [{ name: "sessions" }, { name: "bounceRate" }, { name: "averageSessionDuration" }],
      dimensions: [{ name: "deviceCategory" }],
    })}),
    // Report 4: Top countries
    fetch(ga4Url, { method: "POST", headers, body: JSON.stringify({
      dateRanges: [dateRange],
      metrics: [{ name: "sessions" }, { name: "conversions" }],
      dimensions: [{ name: "country" }],
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
      limit: 8,
    })}),
    // Report 5: Overall behavior metrics
    fetch(ga4Url, { method: "POST", headers, body: JSON.stringify({
      dateRanges: [dateRange],
      metrics: [
        { name: "sessions" }, { name: "activeUsers" }, { name: "newUsers" },
        { name: "bounceRate" }, { name: "averageSessionDuration" }, { name: "screenPageViewsPerSession" },
        { name: "conversions" }, { name: "totalRevenue" },
      ],
      dimensions: [],
    })}),
  ]);

  const parseReport = async (result: PromiseSettledResult<Response>) => {
    if (result.status !== "fulfilled" || !result.value.ok) return { rows: [] };
    const d = await result.value.json();
    return d as { rows?: Array<Record<string, unknown>> };
  };

  const [pageData, channelData, deviceData, geoData, behaviorData] = await Promise.all([
    parseReport(pageRes), parseReport(channelRes), parseReport(deviceRes),
    parseReport(geoRes), parseReport(behaviorRes),
  ]);

  // Parse overall behavior
  const bRows = behaviorData.rows ?? [];
  const bMets = bRows.length > 0 ? (bRows[0].metricValues as Array<{ value: string }>) ?? [] : [];
  const totalSessions   = Number(bMets[0]?.value ?? 0);
  const totalUsers      = Number(bMets[1]?.value ?? 0);
  const newUsers        = Number(bMets[2]?.value ?? 0);
  const bounceRate      = Number(Number(bMets[3]?.value ?? 0).toFixed(1));
  const avgSessionSec   = Math.round(Number(bMets[4]?.value ?? 0));
  const pagesPerSession = Number(Number(bMets[5]?.value ?? 0).toFixed(2));
  const totalConversions = Number(bMets[6]?.value ?? 0);
  const totalRevenue    = Number(Number(bMets[7]?.value ?? 0).toFixed(2));
  const newUserPct      = totalUsers > 0 ? Number(((newUsers / totalUsers) * 100).toFixed(1)) : 0;
  const convRate        = totalSessions > 0 ? Number(((totalConversions / totalSessions) * 100).toFixed(2)) : 0;
  const rpv             = totalSessions > 0 ? Number((totalRevenue / totalSessions).toFixed(4)) : 0;

  // Parse top pages
  const topPages = (pageData.rows ?? []).map(r => {
    const dims = (r.dimensionValues as Array<{ value: string }>) ?? [];
    const mets = (r.metricValues   as Array<{ value: string }>) ?? [];
    return {
      page: dims[0]?.value,
      sessions: Number(mets[0]?.value ?? 0),
      conversions: Number(mets[1]?.value ?? 0),
      revenue: Number(Number(mets[2]?.value ?? 0).toFixed(2)),
    };
  });

  // Parse channels
  const channels: Record<string, { sessions: number; conversions: number; revenue: number }> = {};
  for (const r of channelData.rows ?? []) {
    const dims = (r.dimensionValues as Array<{ value: string }>) ?? [];
    const mets = (r.metricValues   as Array<{ value: string }>) ?? [];
    const ch = dims[0]?.value ?? "Other";
    channels[ch] = {
      sessions: Number(mets[0]?.value ?? 0),
      conversions: Number(mets[2]?.value ?? 0),
      revenue: Number(Number(mets[3]?.value ?? 0).toFixed(2)),
    };
  }

  // Parse devices
  const devices: Record<string, { sessions: number; bounceRate: number; avgDuration: number }> = {};
  let deviceTotal = 0;
  for (const r of deviceData.rows ?? []) {
    const dims = (r.dimensionValues as Array<{ value: string }>) ?? [];
    const mets = (r.metricValues   as Array<{ value: string }>) ?? [];
    const dev = dims[0]?.value ?? "other";
    const s = Number(mets[0]?.value ?? 0);
    devices[dev] = { sessions: s, bounceRate: Number(Number(mets[1]?.value ?? 0).toFixed(1)), avgDuration: Math.round(Number(mets[2]?.value ?? 0)) };
    deviceTotal += s;
  }
  const mobilePct  = deviceTotal > 0 ? Number(((devices["mobile"]?.sessions ?? 0) / deviceTotal * 100).toFixed(1)) : 0;
  const desktopPct = deviceTotal > 0 ? Number(((devices["desktop"]?.sessions ?? 0) / deviceTotal * 100).toFixed(1)) : 0;
  const tabletPct  = deviceTotal > 0 ? Number(((devices["tablet"]?.sessions ?? 0) / deviceTotal * 100).toFixed(1)) : 0;

  // Parse geo
  const topCountries = (geoData.rows ?? []).map(r => {
    const dims = (r.dimensionValues as Array<{ value: string }>) ?? [];
    const mets = (r.metricValues   as Array<{ value: string }>) ?? [];
    return { country: dims[0]?.value, sessions: Number(mets[0]?.value ?? 0), conversions: Number(mets[1]?.value ?? 0) };
  });

  return {
    period: "last_30_days",
    property_id: propertyId,
    total_sessions:      totalSessions,
    total_active_users:  totalUsers,
    new_user_pct:        newUserPct,
    bounce_rate:         bounceRate,
    avg_session_sec:     avgSessionSec,
    pages_per_session:   pagesPerSession,
    total_conversions:   totalConversions,
    conversion_rate_pct: convRate,
    total_revenue:       totalRevenue,
    revenue_per_visitor: rpv,
    mobile_pct:          mobilePct,
    desktop_pct:         desktopPct,
    tablet_pct:          tabletPct,
    channels,
    top_pages:           topPages,
    top_countries:       topCountries,
  };
}

async function fetchGoogleAdsData(): Promise<Record<string, unknown>> {
  const saJson     = Deno.env.get("GOOGLE_SERVICE_ACCOUNT_JSON");
  const customerId = Deno.env.get("GOOGLE_ADS_CUSTOMER_ID");
  const devToken   = Deno.env.get("GOOGLE_ADS_DEVELOPER_TOKEN");
  if (!saJson || !customerId || !devToken) {
    throw new Error("Google Ads secrets not set (GOOGLE_SERVICE_ACCOUNT_JSON, GOOGLE_ADS_CUSTOMER_ID, GOOGLE_ADS_DEVELOPER_TOKEN)");
  }

  const accessToken = await getGoogleAccessToken(saJson, "https://www.googleapis.com/auth/adwords");

  // Use GAQL query to get campaign metrics for last 30 days
  const gaqlQuery = `
    SELECT
      campaign.id,
      campaign.name,
      campaign.status,
      campaign.advertising_channel_type,
      campaign.bidding_strategy_type,
      metrics.impressions,
      metrics.clicks,
      metrics.cost_micros,
      metrics.conversions,
      metrics.conversion_value,
      metrics.average_cpc,
      metrics.ctr
    FROM campaign
    WHERE segments.date DURING LAST_30_DAYS
      AND campaign.status != 'REMOVED'
    ORDER BY metrics.cost_micros DESC
  `;

  const res = await fetch(
    `https://googleads.googleapis.com/v16/customers/${customerId}/googleAds:searchStream`,
    {
      method: "POST",
      headers: {
        "Authorization":   `Bearer ${accessToken}`,
        "developer-token": devToken,
        "Content-Type":    "application/json",
      },
      body: JSON.stringify({ query: gaqlQuery }),
    },
  );

  if (!res.ok) {
    // Fallback to simple campaign list if GAQL fails
    const fallback = await fetch(
      `https://googleads.googleapis.com/v16/customers/${customerId}/campaigns`,
      { headers: { "Authorization": `Bearer ${accessToken}`, "developer-token": devToken } },
    );
    if (!fallback.ok) throw new Error(`Google Ads API ${res.status}: ${await res.text()}`);
    return await fallback.json();
  }

  const data = await res.json() as Array<{ results?: Array<Record<string, unknown>> }>;
  const allResults: Array<Record<string, unknown>> = [];
  for (const batch of data) {
    if (batch.results) allResults.push(...batch.results);
  }

  // Aggregate metrics across all campaigns
  let totalImpressions = 0, totalClicks = 0, totalCostMicros = 0, totalConversions = 0, totalConvValue = 0;
  for (const r of allResults) {
    const m = r.metrics as Record<string, number> ?? {};
    totalImpressions  += m.impressions ?? 0;
    totalClicks       += m.clicks ?? 0;
    totalCostMicros   += m.cost_micros ?? 0;
    totalConversions  += m.conversions ?? 0;
    totalConvValue    += m.conversion_value ?? 0;
  }

  const totalCostUsd = totalCostMicros / 1_000_000;
  const ctr          = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0";
  const avgCpc       = totalClicks > 0 ? (totalCostUsd / totalClicks).toFixed(3) : "0";
  const cpa          = totalConversions > 0 ? (totalCostUsd / totalConversions).toFixed(2) : "N/A";
  const roas         = totalCostUsd > 0 ? (totalConvValue / totalCostUsd).toFixed(2) : "N/A";

  return {
    summary: { totalImpressions, totalClicks, totalCostUsd: Number(totalCostUsd.toFixed(2)), totalConversions, totalConvValue: Number(totalConvValue.toFixed(2)), ctr, avgCpc, cpa, roas },
    results: allResults,
  };
}

async function getGoogleAccessToken(
  saJson: string,
  scope = "https://www.googleapis.com/auth/analytics.readonly",
): Promise<string> {
  const sa = JSON.parse(saJson) as {
    client_email: string;
    private_key: string;
  };

  const privateKeyDer = await pemToDer(sa.private_key);
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    privateKeyDer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const now = Math.floor(Date.now() / 1000);
  const b64url = (obj: unknown) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss:   sa.client_email,
    scope,
    aud:   "https://oauth2.googleapis.com/token",
    exp:   now + 3600,
    iat:   now,
  };

  const signingInput = `${b64url(header)}.${b64url(claims)}`;
  const signature    = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(signingInput),
  );

  const b64sig = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const jwt = `${signingInput}.${b64sig}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method:  "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body:    new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion:  jwt,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`Google OAuth ${tokenRes.status}: ${await tokenRes.text()}`);
  }

  const { access_token } = await tokenRes.json() as { access_token: string };
  return access_token;
}

async function sendEmail(
  to: string,
  subject: string,
  body: string,
  fromName = "Marcus Vance",
): Promise<boolean> {
  const sgKey = Deno.env.get("SENDGRID_API_KEY");
  if (!sgKey) { console.log("SendGrid key manquant"); return false; }
  console.log("SendGrid key prefix (sendEmail):", sgKey.substring(0, 10));
  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method:  "POST",
    headers: {
      "Authorization": `Bearer ${sgKey}`,
      "Content-Type":  "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from:    { email: "admin@marcusvance.com", name: fromName },
      subject,
      content: [{ type: "text/html", value: body }],
    }),
  });
  console.log("SendGrid response status:", response.status);
  const respBody = await response.text();
  console.log("SendGrid response body:", respBody);
  return response.status === 202;
}

// ── CORRECTION 1 — Airtable real inserts ─────────────────────────────────────
async function extractAndExecuteAirtableInserts(output: string): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:AIRTABLE_INSERT\s+TABLE:\s*(.+?)\s+DATA:\s*(\{[\s\S]+?\})\s*END_AIRTABLE/g
  )];
  let count = 0;
  for (const match of matches) {
    try {
      const table = match[1].trim();
      const data  = JSON.parse(match[2].trim());
      const res   = await fetch(
        `https://api.airtable.com/v0/${Deno.env.get("AIRTABLE_BASE_ID")}/${encodeURIComponent(table)}`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${Deno.env.get("AIRTABLE_API_KEY")}`,
            "Content-Type":  "application/json",
          },
          body: JSON.stringify({ records: [{ fields: data }] }),
        },
      );
      console.log("Airtable insert:", table, res.status);
      if (res.ok) {
        count++;
      }
    } catch (e) {
      console.log("Airtable insert error:", e);
    }
  }
  return count;
}

// ── CORRECTION 2 — Buffer real post ──────────────────────────────────────────
async function extractAndExecuteBufferPosts(output: string): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:BUFFERPOST\s+PROFILE:\s*(.+?)\s+CONTENT:\s*([\s\S]+?)\s*ENDBUFFERPOST/g
  )];
  let count = 0;
  for (const match of matches) {
    try {
      const profile     = match[1].trim();
      const content     = match[2].trim();
      const profilesRes = await fetch(
        "https://api.bufferapp.com/1/profiles.json",
        { headers: { "Authorization": `Bearer ${Deno.env.get("BUFFER_API_KEY")}` } },
      );
      const profiles = await profilesRes.json() as Array<Record<string, unknown>>;
      if (!Array.isArray(profiles) || profiles.length === 0) continue;
      const target = profiles.find((p) =>
        String(p.service ?? "").toLowerCase().includes(profile.toLowerCase())
      ) ?? profiles[0];
      await fetch("https://api.bufferapp.com/1/updates/create.json", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("BUFFER_API_KEY")}`,
          "Content-Type":  "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          text:        content,
          profile_ids: String(target.id ?? ""),
          now:         "true",
        }).toString(),
      });
      count++;
    } catch (e) {
      console.log("Buffer post error:", e);
    }
  }
  return count;
}

// ── CORRECTION 3 — WooCommerce real product creation ─────────────────────────
async function extractAndExecuteWooCommerceProducts(output: string): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WOOCOMMERCECREATEPRODUCT\s+NAME:\s*(.+?)\s+PRICE:\s*(\d+(?:\.\d+)?)\s+DESCRIPTION:\s*([\s\S]+?)\s+CATEGORY:\s*(.+?)\s*ENDPRODUCT/g
  )];
  let count = 0;
  for (const match of matches) {
    try {
      const wcRes = await fetch(
        `${Deno.env.get("WORDPRESS_URL")}/wp-json/wc/v3/products`,
        {
          method: "POST",
          headers: {
            "Authorization": `Basic ${btoa(
              (Deno.env.get("WC_CONSUMER_KEY") ?? "") + ":" + (Deno.env.get("WC_CONSUMER_SECRET") ?? "")
            )}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name:          match[1].trim(),
            regular_price: match[2].trim(),
            description:   match[3].trim(),
            status:        "publish",
            type:          "simple",
            virtual:       true,
            downloadable:  true,
          }),
        },
      );
      const product = await wcRes.json() as Record<string, unknown>;
      console.log("WooCommerce product created:", product.id);
      count++;
    } catch (e) {
      console.log("WooCommerce product error:", e);
    }
  }
  return count;
}

// ── CORRECTION 7 — Google Custom Search (ACTION:WEB_SEARCH) ──────────────────
async function extractAndExecuteWebSearches(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WEB_SEARCH\s+QUERY:\s*([\s\S]+?)\s*END_SEARCH/g
  )];
  let count = 0;
  for (const match of matches) {
    try {
      const query = match[1].trim();
      const searchRes = await fetch(
        `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(query)}&cx=${Deno.env.get("GOOGLE_SEARCH_CX")}&key=${Deno.env.get("GOOGLE_SEARCH_API_KEY")}&num=10`,
      );
      const searchData = await searchRes.json() as { items?: Array<{ title: string; link: string; snippet: string }> };
      const items = searchData.items ?? [];
      console.log("Web search results:", items.length, "for:", query);

      const resultText = items.length > 0
        ? items.map((item, i) => `${i + 1}. ${item.title}\n   ${item.link}\n   ${item.snippet}`).join("\n\n")
        : "Aucun résultat trouvé.";

      // Save results to agent_memory so the agent can use them next run
      await supabase.from("agent_memory").insert({
        agent_id:    agentId,
        key:         `web_search_${sessionId}_${count}`,
        memory_type: "web_search",
        content: JSON.stringify({
          query,
          results:   resultText,
          timestamp: new Date().toISOString(),
        }),
        importance: 7,
      });

      await sendTelegram(
        `🔍 Recherche web: "${query}"\n${items.length} résultat(s)\n\n${resultText.slice(0, 800)}`
      );
      count++;
    } catch (e) {
      console.log("Web search error:", e);
    }
  }
  return count;
}

// ── CORRECTION 5 — Stripe real product + price + payment link creation ────────
async function extractAndExecuteStripeCreates(output: string): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:STRIPE_CREATE\s+NAME:\s*(.+?)\s+PRICE:\s*(\d+)\s+DESC:\s*(.+?)\s*END_STRIPE/g
  )];
  let count = 0;
  for (const match of matches) {
    try {
      const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
      const productRes = await fetch("https://api.stripe.com/v1/products", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${stripeKey}`,
          "Content-Type":  "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          name:        match[1].trim(),
          description: match[3].trim(),
        }).toString(),
      });
      const product = await productRes.json() as Record<string, unknown>;

      const priceRes = await fetch("https://api.stripe.com/v1/prices", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${stripeKey}`,
          "Content-Type":  "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          product:     String(product.id ?? ""),
          unit_amount: match[2].trim(),
          currency:    "usd",
        }).toString(),
      });
      const price = await priceRes.json() as Record<string, unknown>;

      const linkRes = await fetch("https://api.stripe.com/v1/payment_links", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${stripeKey}`,
          "Content-Type":  "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          "line_items[0][price]":    String(price.id ?? ""),
          "line_items[0][quantity]": "1",
        }).toString(),
      });
      const link = await linkRes.json() as Record<string, unknown>;
      console.log("Stripe product created:", product.id);
      await sendTelegram(`✅ Stripe produit créé : ${match[1].trim()}\nLien : ${link.url}`);
      count++;
    } catch (e) {
      console.log("Stripe create error:", e);
    }
  }
  return count;
}

// ── WordPress auth helper ─────────────────────────────────────────────────────
function wpAuthHeader(site: string): { auth: string; url: string } {
  const isMarcus = site.toLowerCase().includes("marcus");
  const url  = isMarcus
    ? (Deno.env.get("MARCUS_WP_URL") || "https://marcusvance.com")
    : (Deno.env.get("WORDPRESS_URL")  || "https://realbizcourses.com");
  const user = isMarcus
    ? (Deno.env.get("MARCUS_WP_USERNAME") || Deno.env.get("WP_MARCUS_USER") || "")
    : (Deno.env.get("WORDPRESS_USER") || "");
  const pass = isMarcus
    ? (Deno.env.get("WORDPRESS_MARCUS_APP_PASSWORD") || Deno.env.get("WP_MARCUS_PASS") || "")
    : (Deno.env.get("WORDPRESS_APP_PASSWORD") || "");
  return { auth: `Basic ${btoa(user + ":" + pass)}`, url };
}

// ── ACTION:WP_INSTALL_PLUGIN — install plugin from WordPress.org repo ─────────
// WordPress REST API supports plugin installation since WP 5.5
// ACTION:WP_INSTALL_PLUGIN
// SITE: realbizcourses | marcus
// SLUG: litespeed-cache
// ACTIVATE: true | false
// END_WP_INSTALL_PLUGIN
async function extractAndExecuteWPInstallPlugin(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  // Use ([\s\S]*?) to robustly match multiline blocks regardless of line endings
  const matches = [...output.matchAll(
    /ACTION:WP_INSTALL_PLUGIN\s+([\s\S]*?)(?:END_WP_INSTALL_PLUGIN|END_INSTALL_PLUGIN|END_INSTALL\b)/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const block    = m[1];
      const field    = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";
      const site     = field("SITE");
      const slug     = field("SLUG").toLowerCase().replace(/[^a-z0-9-]/g, "");
      const activate = field("ACTIVATE").toLowerCase() !== "false";
      if (!site || !slug) continue;
      const { auth, url } = wpAuthHeader(site);

      // Attempt 1: standard WP 5.5+ REST API with status
      let res = await fetch(`${url}/wp-json/wp/v2/plugins`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status: activate ? "active" : "inactive" }),
      });

      // Helper: safely parse response body (handles HTML/non-JSON responses)
      const safeJson = async (r: Response): Promise<Record<string, unknown>> => {
        const text = await r.text();
        try { return JSON.parse(text) as Record<string, unknown>; }
        catch { return { _raw: text.slice(0, 300), _html: true }; }
      };

      const wpAdminUrl = url.replace(/\/?$/, "/wp-admin/plugin-install.php");

      // Attempt 2: without status param (some hosts reject it)
      if (!res.ok && res.status !== 201) {
        const errBody1 = await safeJson(res);
        const isHtml = errBody1._html === true;
        const code1 = (errBody1.code as string) ?? "";

        if (isHtml || (!code1.includes("rest_forbidden") && !code1.includes("rest_not_logged_in"))) {
          // Retry without status (host may reject that param)
          res = await fetch(`${url}/wp-json/wp/v2/plugins`, {
            method: "POST",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({ slug }),
          });
        } else {
          // Auth issue — log and skip
          const errMsg = (errBody1.message as string) ?? code1;
          console.log("WP install plugin auth error:", errMsg);
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId, action_type: "wp_install_plugin",
            action_data: { site, slug, error: errMsg, http_status: res.status },
            status: "failed", cost_usd: 0,
          });
          await sendTelegram(`⚠️ Plugin install échoué sur ${site} (${slug})\nErreur auth: ${errMsg.slice(0, 200)}\n→ Installe manuellement: ${wpAdminUrl}`);
          continue;
        }
      }

      const data = await safeJson(res);

      if (res.ok || res.status === 201) {
        // If installed but not active, activate separately
        if (activate && data.status !== "active") {
          const pluginFile = (data.plugin as string) ?? `${slug}/${slug}.php`;
          await fetch(`${url}/wp-json/wp/v2/plugins/${encodeURIComponent(pluginFile)}`, {
            method: "PUT",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({ status: "active" }),
          });
        }
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId, action_type: "wp_install_plugin",
          action_data: { site, slug, activated: activate, plugin: data.plugin, name: data.name },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔌 Plugin installé${activate ? " et activé" : ""} sur ${site}: ${data.name ?? slug}`);
        count++;
      } else {
        const errMsg = (data._html ? `Réponse HTML (WAF/sécurité bloque l'endpoint) — HTTP ${res.status}` : (data.message as string) ?? JSON.stringify(data).slice(0, 200));
        const errCode = (data.code as string) ?? "";
        console.log("WP install plugin error:", errCode, errMsg);
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId, action_type: "wp_install_plugin",
          action_data: { site, slug, error: errMsg, code: errCode, http_status: res.status, html_blocked: data._html ?? false },
          status: "failed", cost_usd: 0,
        });
        const hint = data._html
          ? `WAF/hébergeur bloque l'installation distante\n→ Installe manuellement: ${wpAdminUrl}`
          : errCode.includes("rest_forbidden") || res.status === 403
          ? `Droits insuffisants (admin requis)\n→ Installe manuellement: ${wpAdminUrl}`
          : errCode.includes("filesystem") || errMsg.toLowerCase().includes("filesystem")
          ? `Hébergeur bloque l'écriture filesystem\n→ Ajoute dans wp-config.php: define('FS_METHOD','direct');\n→ Ou installe manuellement: ${wpAdminUrl}`
          : errCode.includes("already_installed") || res.status === 409
          ? "Plugin déjà installé — activation en cours"
          : res.status === 404
          ? `Endpoint plugin non trouvé (WP 5.5+?)\n→ Installe manuellement: ${wpAdminUrl}`
          : `HTTP ${res.status}`;

        // If already installed, just try to activate
        if (errCode.includes("already_installed") || res.status === 409) {
          const pluginFile = `${slug}/${slug}.php`;
          await fetch(`${url}/wp-json/wp/v2/plugins/${encodeURIComponent(pluginFile)}`, {
            method: "PUT",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({ status: "active" }),
          });
          await sendTelegram(`✅ Plugin ${slug} déjà installé sur ${site} — activé`);
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId, action_type: "wp_install_plugin",
            action_data: { site, slug, note: "already_installed_activated" },
            status: "success", cost_usd: 0,
          });
          count++;
        } else {
          await sendTelegram(`⚠️ Plugin install échoué sur ${site}: ${slug}\n${hint}`);
        }
      }
    } catch (e) {
      console.log("WP install plugin error:", e);
      // Always write to audit_log even on unexpected exception
      try {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId, action_type: "wp_install_plugin",
          action_data: { site: "unknown", slug: "unknown", error: String(e).slice(0, 200) },
          status: "failed", cost_usd: 0,
        });
      } catch { /* ignore */ }
    }
  }
  return count;
}

// ── ACTION:WP_INSTALL_THEME — install theme from WordPress.org repo ───────────
// ACTION:WP_INSTALL_THEME
// SITE: realbizcourses | marcus
// SLUG: astra
// ACTIVATE: true | false
// END_WP_INSTALL_THEME
async function extractAndExecuteWPInstallTheme(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_INSTALL_THEME\s+SITE:\s*(.+?)\s+SLUG:\s*(.+?)\s+(?:ACTIVATE:\s*(true|false)\s+)?END_WP_INSTALL_THEME/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site     = m[1].trim();
      const slug     = m[2].trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
      const activate = m[3]?.trim() === "true";
      const { auth, url } = wpAuthHeader(site);

      // WordPress 5.7+ supports POST /wp/v2/themes for installation
      const res = await fetch(`${url}/wp-json/wp/v2/themes`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status: activate ? "active" : "inactive" }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_install_theme",
          action_data: { site, slug, activated: activate, name: data.name?.rendered ?? slug },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🎨 Thème installé${activate ? " et activé" : ""} sur ${site}\n${(data.name as Record<string,unknown>)?.rendered ?? slug}`);
        count++;
      } else {
        console.log("WP install theme error:", JSON.stringify(data));
        await sendTelegram(`⚠️ Thème install échoué sur ${site}\n${slug}: ${((data.message as string) ?? "").slice(0, 150)}`);
      }
    } catch (e) { console.log("WP install theme error:", e); }
  }
  return count;
}

// ── ACTION:WP_ACTIVATE_THEME — switch active theme (must be installed) ────────
// ACTION:WP_ACTIVATE_THEME
// SITE: realbizcourses | marcus
// STYLESHEET: astra     (theme slug / stylesheet folder name)
// END_WP_ACTIVATE_THEME
async function extractAndExecuteWPActivateTheme(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_ACTIVATE_THEME\s+SITE:\s*(.+?)\s+STYLESHEET:\s*(.+?)\s*END_WP_ACTIVATE_THEME/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site       = m[1].trim();
      const stylesheet = m[2].trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
      const { auth, url } = wpAuthHeader(site);

      const res = await fetch(`${url}/wp-json/wp/v2/themes/${encodeURIComponent(stylesheet)}`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "active" }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_activate_theme",
          action_data: { site, stylesheet },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🎨 Thème activé sur ${site}: ${stylesheet}`);
        count++;
      } else {
        console.log("WP activate theme error:", JSON.stringify(data));
        await sendTelegram(`⚠️ Activation thème échouée sur ${site}\n${stylesheet}: ${((data.message as string) ?? "").slice(0, 150)}`);
      }
    } catch (e) { console.log("WP activate theme error:", e); }
  }
  return count;
}

// ── ACTION:WP_UPDATE_POST — update existing post or page by ID ───────────────
// ACTION:WP_UPDATE_POST
// SITE: realbizcourses | marcus
// POST_ID: 42
// TITLE: Nouveau titre (optional)
// CONTENT: <p>Nouveau contenu HTML</p> (optional)
// STATUS: publish | draft | private (optional)
// END_WP_UPDATE
async function extractAndExecuteWPUpdatePost(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_UPDATE_POST\s+SITE:\s*(.+?)\s+POST_ID:\s*(\d+)\s+(?:TITLE:\s*([\s\S]+?)\s+)?(?:CONTENT:\s*([\s\S]+?)\s+)?(?:STATUS:\s*(.+?)\s+)?END_WP_UPDATE/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site   = m[1].trim();
      const postId = m[2].trim();
      const { auth, url } = wpAuthHeader(site);

      const body: Record<string, string> = {};
      if (m[3]?.trim()) body.title   = m[3].trim();
      if (m[4]?.trim()) body.content = m[4].trim();
      if (m[5]?.trim()) body.status  = m[5].trim().toLowerCase();
      if (Object.keys(body).length === 0) continue;

      // Try posts first, fall back to pages
      let res = await fetch(`${url}/wp-json/wp/v2/posts/${postId}`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 404) {
        res = await fetch(`${url}/wp-json/wp/v2/pages/${postId}`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }
      const data = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_update_post",
          action_data: { site, post_id: postId, fields: Object.keys(body), link: data.link },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`✏️ Post/Page mis à jour sur ${site}\nID: ${postId} | ${data.link ?? ""}`);
        count++;
      } else { console.log("WP update post error:", JSON.stringify(data)); }
    } catch (e) { console.log("WP update post error:", e); }
  }
  return count;
}

// ── ACTION:WP_DELETE_POST — soft-delete (trash) a post or page ───────────────
// ACTION:WP_DELETE_POST
// SITE: realbizcourses | marcus
// POST_ID: 42
// END_WP_DELETE
async function extractAndExecuteWPDeletePost(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_DELETE_POST\s+SITE:\s*(.+?)\s+POST_ID:\s*(\d+)\s*END_WP_DELETE/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site   = m[1].trim();
      const postId = m[2].trim();
      const { auth, url } = wpAuthHeader(site);

      // Soft delete to trash (not permanent) — safe default
      let res = await fetch(`${url}/wp-json/wp/v2/posts/${postId}`, {
        method: "DELETE",
        headers: { "Authorization": auth },
      });
      if (res.status === 404) {
        res = await fetch(`${url}/wp-json/wp/v2/pages/${postId}`, {
          method: "DELETE",
          headers: { "Authorization": auth },
        });
      }
      if (res.ok || res.status === 200) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_delete_post",
          action_data: { site, post_id: postId },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🗑️ Post/Page mis à la corbeille sur ${site}\nID: ${postId}`);
        count++;
      } else { console.log("WP delete post error:", res.status); }
    } catch (e) { console.log("WP delete post error:", e); }
  }
  return count;
}

// ── ACTION:WP_TOGGLE_PLUGIN — activate or deactivate a plugin ────────────────
// ACTION:WP_TOGGLE_PLUGIN
// SITE: realbizcourses | marcus
// PLUGIN: woocommerce/woocommerce.php
// STATUS: active | inactive
// END_WP_PLUGIN
async function extractAndExecuteWPTogglePlugin(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_TOGGLE_PLUGIN\s+SITE:\s*(.+?)\s+PLUGIN:\s*(.+?)\s+STATUS:\s*(active|inactive)\s*END_WP_PLUGIN/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site   = m[1].trim();
      const plugin = m[2].trim();
      const status = m[3].trim().toLowerCase();
      const { auth, url } = wpAuthHeader(site);

      const res = await fetch(`${url}/wp-json/wp/v2/plugins/${encodeURIComponent(plugin)}`, {
        method: "PUT",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_toggle_plugin",
          action_data: { site, plugin, status },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔌 Plugin ${status === "active" ? "ACTIVÉ" : "DÉSACTIVÉ"} sur ${site}\n${plugin}`);
        count++;
      } else { console.log("WP toggle plugin error:", JSON.stringify(data)); }
    } catch (e) { console.log("WP toggle plugin error:", e); }
  }
  return count;
}

// ── ACTION:WP_SET_FEATURED_IMAGE — set featured image on post/page ────────────
// ACTION:WP_SET_FEATURED_IMAGE
// SITE: realbizcourses | marcus
// POST_ID: 42
// MEDIA_ID: 88   (use WP_UPLOAD_MEDIA first to get the media ID)
// END_WP_FEATURED
async function extractAndExecuteWPSetFeaturedImage(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_SET_FEATURED_IMAGE\s+SITE:\s*(.+?)\s+POST_ID:\s*(\d+)\s+MEDIA_ID:\s*(\d+)\s*END_WP_FEATURED/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site    = m[1].trim();
      const postId  = m[2].trim();
      const mediaId = parseInt(m[3].trim());
      const { auth, url } = wpAuthHeader(site);

      // Try post then page
      const endpoints = [`${url}/wp-json/wp/v2/posts/${postId}`, `${url}/wp-json/wp/v2/pages/${postId}`];
      for (const endpoint of endpoints) {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ featured_media: mediaId }),
        });
        if (res.ok) {
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: "wp_set_featured_image",
            action_data: { site, post_id: postId, media_id: mediaId },
            status: "success", cost_usd: 0,
          });
          await sendTelegram(`🖼️ Image vedette définie sur ${site}\nPost ${postId} → Media ${mediaId}`);
          count++;
          break;
        }
      }
    } catch (e) { console.log("WP set featured image error:", e); }
  }
  return count;
}

// ── ACTION:WC_CREATE_PRODUCT — create a new WooCommerce product ──────────────
// ACTION:WC_CREATE_PRODUCT
// NAME: Titre du produit
// TYPE: simple | variable | grouped | external
// REGULAR_PRICE: 97
// SALE_PRICE: 47  (optional)
// DESCRIPTION: <p>Description longue HTML</p>
// SHORT_DESCRIPTION: Description courte
// STATUS: publish | draft
// CATEGORIES: Formation Business, Marketing  (comma-separated)
// VIRTUAL: true | false
// DOWNLOADABLE: true | false
// END_WC_CREATE
async function extractAndExecuteWCCreateProduct(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WC_CREATE_PRODUCT\s+NAME:\s*(.+?)\s+TYPE:\s*(.+?)\s+REGULAR_PRICE:\s*(\d+(?:\.\d+)?)\s+(?:SALE_PRICE:\s*(\d+(?:\.\d+)?)\s+)?DESCRIPTION:\s*([\s\S]+?)\s+SHORT_DESCRIPTION:\s*([\s\S]+?)\s+STATUS:\s*(.+?)\s+(?:CATEGORIES:\s*(.+?)\s+)?(?:VIRTUAL:\s*(true|false)\s+)?(?:DOWNLOADABLE:\s*(true|false)\s+)?END_WC_CREATE/gi
  )];
  let count = 0;

  for (const m of matches) {
    try {
      const wcKey  = Deno.env.get("WC_CONSUMER_KEY") ?? "";
      const wcSec  = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
      const wcUrl  = Deno.env.get("WORDPRESS_URL") ?? "";
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const name             = m[1].trim();
      const type             = m[2].trim().toLowerCase();
      const regularPrice     = m[3].trim();
      const salePrice        = m[4]?.trim() ?? "";
      const description      = m[5].trim();
      const shortDescription = m[6].trim();
      const status           = m[7].trim().toLowerCase();
      const categoriesRaw    = m[8]?.trim() ?? "";
      const isVirtual        = m[9]?.trim() !== "false";
      const isDownloadable   = m[10]?.trim() !== "false";

      // Resolve category names to IDs
      const categoryIds: Array<{ id: number }> = [];
      if (categoriesRaw) {
        for (const catName of categoriesRaw.split(",").map(c => c.trim()).filter(Boolean)) {
          const catRes = await fetch(
            `${wcUrl}/wp-json/wc/v3/products/categories?search=${encodeURIComponent(catName)}&per_page=1`,
            { headers: { "Authorization": wcAuth } },
          );
          const cats = await catRes.json() as Array<{ id: number }>;
          if (cats.length > 0) {
            categoryIds.push({ id: cats[0].id });
          } else {
            // Create the category if it doesn't exist
            const newCatRes = await fetch(`${wcUrl}/wp-json/wc/v3/products/categories`, {
              method: "POST",
              headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
              body: JSON.stringify({ name: catName }),
            });
            const newCat = await newCatRes.json() as { id: number };
            if (newCat.id) categoryIds.push({ id: newCat.id });
          }
        }
      }

      const productBody: Record<string, unknown> = {
        name, type, regular_price: regularPrice, description, short_description: shortDescription,
        status, virtual: isVirtual, downloadable: isDownloadable,
      };
      if (salePrice) productBody.sale_price = salePrice;
      if (categoryIds.length > 0) productBody.categories = categoryIds;

      const res = await fetch(`${wcUrl}/wp-json/wc/v3/products`, {
        method: "POST",
        headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
        body: JSON.stringify(productBody),
      });
      const product = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_create_product",
          action_data: { name, type, regular_price: regularPrice, sale_price: salePrice, product_id: product.id, permalink: product.permalink },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🛒 Nouveau produit créé sur realbizcourses.com\n"${name}" — ${salePrice || regularPrice}$\n${product.permalink ?? ""}`);
        count++;
      } else { console.log("WC create product error:", JSON.stringify(product)); }
    } catch (e) { console.log("WC create product error:", e); }
  }
  return count;
}

// ── ACTION:WP_INJECT_CSS — inject custom CSS into WordPress ──────────────────
// Format:
// ACTION:WP_INJECT_CSS
// SITE: realbizcourses | marcus
// CSS: .site-header { background: #1a1a2e; } h1 { color: #e94560; }
// END_WP_CSS
async function extractAndExecuteWPInjectCSS(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_INJECT_CSS\s+SITE:\s*(.+?)\s+CSS:\s*([\s\S]+?)\s*END_WP_CSS/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site = m[1].trim();
      const css  = m[2].trim();
      const { auth, url } = wpAuthHeader(site);

      // WordPress stores custom CSS in the customizer — accessible via wp/v2/settings
      // or via the wp_options API using the custom_css_post_id approach.
      // The cleanest REST API approach: POST to /wp/v2/global-styles/{id} or use settings.
      // We'll use the WP Settings endpoint which exposes `custom_css` for some themes,
      // and fall back to injecting via a custom CSS post.

      // Step 1: Get current stylesheet global styles
      const stylesRes = await fetch(`${url}/wp-json/wp/v2/themes?status=active`, {
        headers: { "Authorization": auth },
      });
      const themes = await stylesRes.json() as Array<Record<string, unknown>>;
      const activeTheme = themes[0];

      // Step 2: Try to get existing custom CSS option
      const optRes = await fetch(`${url}/wp-json/wp/v2/settings`, {
        headers: { "Authorization": auth },
      });
      const opts = optRes.ok ? await optRes.json() as Record<string, unknown> : {};

      // Step 3: Append CSS to existing custom CSS
      const existingCss = (opts.custom_css as string) ?? "";
      const newCss = existingCss
        ? existingCss + "\n\n/* Injected by Marcus AI — " + new Date().toISOString() + " */\n" + css
        : "/* Injected by Marcus AI — " + new Date().toISOString() + " */\n" + css;

      // Step 4: Update via settings endpoint
      const updateRes = await fetch(`${url}/wp-json/wp/v2/settings`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ custom_css: newCss }),
      });

      if (updateRes.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_inject_css",
          action_data: { site, css_length: css.length, theme: activeTheme?.stylesheet ?? "unknown" },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🎨 CSS injecté sur ${site} (${css.length} chars)\nThème: ${activeTheme?.stylesheet ?? "?"}`);
        count++;
      } else {
        // Fallback: create a custom CSS post (wp_css post type)
        const cssPostRes = await fetch(`${url}/wp-json/wp/v2/posts`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({
            title: "Custom CSS — " + new Date().toISOString().slice(0, 10),
            status: "publish",
            content: `<style>\n${css}\n</style>`,
            type: "post",
          }),
        });
        if (cssPostRes.ok) {
          await sendTelegram(`🎨 CSS (fallback post) créé sur ${site}`);
          count++;
        } else {
          const errBody = await updateRes.text();
          console.log("WP inject CSS error:", errBody);
          await sendTelegram(`⚠️ WP_INJECT_CSS échoué sur ${site}: ${errBody.slice(0, 200)}`);
        }
      }
    } catch (e) { console.log("WP inject CSS error:", e); }
  }
  return count;
}

// ── ACTION:WP_UPLOAD_MEDIA — fetch image from URL and upload to WP media lib ─
// Format:
// ACTION:WP_UPLOAD_MEDIA
// SITE: realbizcourses | marcus
// URL: https://example.com/image.jpg
// FILENAME: hero-banner.jpg
// ALT: Description de l image
// END_WP_MEDIA
async function extractAndExecuteWPUploadMedia(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_UPLOAD_MEDIA\s+SITE:\s*(.+?)\s+URL:\s*(.+?)\s+FILENAME:\s*(.+?)\s+ALT:\s*(.+?)\s*END_WP_MEDIA/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const site     = m[1].trim();
      const imageUrl = m[2].trim();
      const filename = m[3].trim().replace(/[^a-zA-Z0-9._-]/g, "-");
      const alt      = m[4].trim();
      const { auth, url } = wpAuthHeader(site);

      // Fetch the image from the source URL
      const imgRes = await fetch(imageUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!imgRes.ok) throw new Error(`Cannot fetch image: ${imgRes.status}`);

      const imgBuffer = await imgRes.arrayBuffer();
      const contentType = imgRes.headers.get("content-type") ?? "image/jpeg";

      // Upload to WordPress media library
      const uploadRes = await fetch(`${url}/wp-json/wp/v2/media`, {
        method: "POST",
        headers: {
          "Authorization":        auth,
          "Content-Disposition":  `attachment; filename="${filename}"`,
          "Content-Type":         contentType,
        },
        body: imgBuffer,
      });

      const media = await uploadRes.json() as Record<string, unknown>;
      if (uploadRes.ok) {
        // Set alt text
        if (alt && media.id) {
          await fetch(`${url}/wp-json/wp/v2/media/${media.id}`, {
            method: "POST",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({ alt_text: alt }),
          });
        }
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_upload_media",
          action_data: { site, filename, media_id: media.id, source_url: imageUrl, wp_url: media.source_url },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🖼️ Média uploadé sur ${site}\n"${filename}" (ID: ${media.id})\n${media.source_url ?? ""}`);
        count++;
      } else {
        console.log("WP upload media error:", JSON.stringify(media));
      }
    } catch (e) { console.log("WP upload media error:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_GATEWAY — configure WooCommerce payment gateway ──────────
// Format:
// ACTION:WC_UPDATE_GATEWAY
// GATEWAY_ID: stripe | nowpayments | paypal | cod
// ENABLED: true | false
// TITLE: Paiement par carte
// DESCRIPTION: Paiement sécurisé via Stripe
// SETTINGS_KEY: api_key | merchant_id | ...   (optional key=value pairs)
// SETTINGS_VALUE: sk_live_xxx
// END_WC_GATEWAY
async function extractAndExecuteWCUpdateGateway(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WC_UPDATE_GATEWAY\s+GATEWAY_ID:\s*(.+?)\s+ENABLED:\s*(true|false)\s+(?:TITLE:\s*(.+?)\s+)?(?:DESCRIPTION:\s*([\s\S]+?)\s+)?(?:SETTINGS_KEY:\s*(.+?)\s+SETTINGS_VALUE:\s*(.+?)\s+)?END_WC_GATEWAY/gi
  )];
  let count = 0;

  for (const m of matches) {
    try {
      const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
      const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
      const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
      const gatewayId   = m[1].trim().toLowerCase();
      const enabled     = m[2].trim() === "true";
      const title       = m[3]?.trim();
      const description = m[4]?.trim();
      const settingsKey = m[5]?.trim();
      const settingsVal = m[6]?.trim();

      const body: Record<string, unknown> = { enabled };
      if (title)       body.title       = title;
      if (description) body.description = description;
      if (settingsKey && settingsVal) {
        body.settings = { [settingsKey]: { value: settingsVal } };
      }

      const res = await fetch(`${wcUrl}/wp-json/wc/v3/payment_gateways/${gatewayId}`, {
        method: "PUT",
        headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_gateway",
          action_data: { gateway_id: gatewayId, enabled, title },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`💳 Gateway ${gatewayId} ${enabled ? "ACTIVÉ" : "DÉSACTIVÉ"} sur realbizcourses.com\nTitre: ${title ?? data.title}`);
        count++;
      } else {
        console.log("WC gateway update error:", JSON.stringify(data));
      }
    } catch (e) { console.log("WC gateway update error:", e); }
  }
  return count;
}

// ── ACTION:WP_UPDATE_OPTION — update WordPress site options ──────────────────
// Format:
// ACTION:WP_UPDATE_OPTION
// SITE: realbizcourses | marcus
// KEY: blogname | blogdescription | admin_email | ...
// VALUE: Mon site
// END_WP_OPTION
async function extractAndExecuteWPUpdateOption(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_UPDATE_OPTION\s+SITE:\s*(.+?)\s+KEY:\s*(.+?)\s+VALUE:\s*([\s\S]+?)\s*END_WP_OPTION/gi
  )];
  let count = 0;

  // Allowlist — only safe options
  // BLOCKED intentionally: siteurl, home, upload_path, active_plugins, wp_user_roles
  const SAFE_KEYS = new Set([
    // Core WordPress settings
    "blogname", "blogdescription", "admin_email", "blogpublic",
    "default_comment_status", "default_ping_status", "posts_per_page",
    "date_format", "time_format", "start_of_week", "timezone_string",
    "comment_moderation", "comment_registration", "close_comments_for_old_posts",
    "close_comments_days_old", "page_comments", "comments_per_page",
    "show_avatars", "avatar_rating", "avatar_default",
    "permalink_structure", "show_on_front", "page_on_front", "page_for_posts",
    // WooCommerce store settings
    "woocommerce_store_name", "woocommerce_store_address", "woocommerce_store_address_2",
    "woocommerce_store_city", "woocommerce_default_country", "woocommerce_store_postcode",
    "woocommerce_currency", "woocommerce_currency_pos", "woocommerce_price_thousand_sep",
    "woocommerce_price_decimal_sep", "woocommerce_price_num_decimals",
    // WooCommerce email settings
    "woocommerce_email_from_name", "woocommerce_email_from_address",
    "woocommerce_email_header_image", "woocommerce_email_footer_text",
    "woocommerce_email_base_color", "woocommerce_email_background_color",
    "woocommerce_email_body_background_color", "woocommerce_email_text_color",
    // WooCommerce product/checkout settings
    "woocommerce_cart_page_id", "woocommerce_checkout_page_id",
    "woocommerce_myaccount_page_id", "woocommerce_terms_page_id",
    "woocommerce_catalog_columns", "woocommerce_catalog_rows",
    "woocommerce_shop_page_id", "woocommerce_shop_page_display",
    "woocommerce_category_archive_display", "woocommerce_default_catalog_orderby",
    "woocommerce_enable_reviews", "woocommerce_review_rating_verification_required",
    "woocommerce_enable_ajax_add_to_cart", "woocommerce_cart_redirect_after_add",
    // WooCommerce tax/shipping (display only, no structural changes)
    "woocommerce_calc_taxes", "woocommerce_prices_include_tax",
    "woocommerce_tax_display_shop", "woocommerce_tax_display_cart",
    "woocommerce_shipping_cost_requires_address",
    "woocommerce_enable_guest_checkout", "woocommerce_enable_signup_and_login_from_checkout",
    // WP Job Manager settings
    "job_manager_per_page", "job_manager_hide_filled_positions",
    "job_manager_enable_categories", "job_manager_enable_types",
    "job_manager_category_filter_type",
    // Appearance/customization
    "custom_css", "show_comments_cookies_opt_in",
  ]);

  for (const m of matches) {
    try {
      const site  = m[1].trim();
      const key   = m[2].trim().toLowerCase();
      const value = m[3].trim();
      const { auth, url } = wpAuthHeader(site);

      if (!SAFE_KEYS.has(key)) {
        console.log(`WP_UPDATE_OPTION: key "${key}" not in allowlist — skipped`);
        await sendTelegram(`⚠️ WP_UPDATE_OPTION refusé — clé non autorisée: "${key}"`);
        continue;
      }

      // Guard: block cross-site admin_email contamination
      if (key === "admin_email" || key === "email") {
        const thisSiteDomain = site.includes("marcus") ? "marcusvance.com" : "realbizcourses.com";
        const otherSiteDomain = site.includes("marcus") ? "realbizcourses.com" : "marcusvance.com";
        if (value.toLowerCase().includes(otherSiteDomain)) {
          await sendTelegram(
            `🚫 WP_UPDATE_OPTION BLOQUÉ — cross-site email contamination détectée!\n` +
            `Site: ${site} | Tentative: admin_email → "${value}"\n` +
            `Un email @${otherSiteDomain} ne peut pas être l'admin de ${site}.`,
          );
          continue;
        }
      }

      const res = await fetch(`${url}/wp-json/wp/v2/settings`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: value }),
      });

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_update_option",
          action_data: { site, key, value: value.slice(0, 100) },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`⚙️ Option WordPress mise à jour sur ${site}\n${key} → "${value.slice(0, 60)}"`);
        count++;
      } else {
        const err = await res.text();
        console.log("WP update option error:", err);
      }
    } catch (e) { console.log("WP update option error:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_POST & ACTION:WP_CREATE_PAGE ────────────────────────────
async function extractAndExecuteWPPosts(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  let count = 0;

  const postPattern = /ACTION:WP_CREATE_POST\s+SITE:\s*(.+?)\s+TITLE:\s*(.+?)\s+STATUS:\s*(.+?)\s+CONTENT:\s*([\s\S]+?)\s*(?:EXCERPT:\s*([\s\S]+?)\s*)?END_WP_POST/gi;
  const pagePattern = /ACTION:WP_CREATE_PAGE\s+SITE:\s*(.+?)\s+TITLE:\s*(.+?)\s+STATUS:\s*(.+?)\s+CONTENT:\s*([\s\S]+?)\s*END_WP_PAGE/gi;

  for (const [pattern, endpoint] of [[postPattern, "posts"], [pagePattern, "pages"]] as const) {
    let m: RegExpExecArray | null;
    while ((m = (pattern as RegExp).exec(output)) !== null) {
      try {
        const site    = m[1].trim();
        const title   = m[2].trim();
        const status  = m[3].trim().toLowerCase();
        const content = m[4].trim();
        const excerpt = m[5]?.trim() ?? "";

        const { auth, url } = wpAuthHeader(site);
        const body: Record<string, string> = { title, status, content };
        if (excerpt) body.excerpt = excerpt;

        const res = await fetch(`${url}/wp-json/wp/v2/${endpoint}`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const post = await res.json() as Record<string, unknown>;
        if (res.ok) {
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: `wp_create_${endpoint.slice(0, -1)}`,
            action_data: { site, title, status, id: post.id, link: post.link },
            status: "success", cost_tokens: 0, cost_usd: 0,
          });
          await sendTelegram(`✅ WordPress ${endpoint.slice(0, -1)} créé sur ${site}\n"${title}"\n${post.link ?? ""}`);
          count++;
        } else {
          console.log(`WP create ${endpoint} error:`, JSON.stringify(post));
        }
      } catch (e) { console.log(`WP ${endpoint} error:`, e); }
    }
  }
  return count;
}

// ── ACTION:WC_CREATE_COUPON ───────────────────────────────────────────────────
async function extractAndExecuteWCCoupons(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WC_CREATE_COUPON\s+CODE:\s*(.+?)\s+TYPE:\s*(.+?)\s+AMOUNT:\s*(\d+(?:\.\d+)?)\s+DESCRIPTION:\s*(.+?)\s+EXPIRY:\s*(.+?)\s+MAX_USES:\s*(\d+)\s*END_WC_COUPON/gi
  )];
  let count = 0;
  const wpUrl  = Deno.env.get("WORDPRESS_URL") || "";
  const wcAuth = `Basic ${btoa((Deno.env.get("WC_CONSUMER_KEY") ?? "") + ":" + (Deno.env.get("WC_CONSUMER_SECRET") ?? ""))}`;

  for (const m of matches) {
    try {
      const res = await fetch(`${wpUrl}/wp-json/wc/v3/coupons`, {
        method: "POST",
        headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
        body: JSON.stringify({
          code:          m[1].trim().toLowerCase(),
          discount_type: m[2].trim() === "percent" ? "percent" : "fixed_cart",
          amount:        m[3].trim(),
          description:   m[4].trim(),
          date_expires:  m[5].trim(),
          usage_limit:   parseInt(m[6].trim()),
          free_shipping: false,
        }),
      });
      const coupon = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_create_coupon",
          action_data: { code: m[1].trim(), amount: m[3].trim(), type: m[2].trim(), id: coupon.id },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ Coupon WooCommerce créé : ${m[1].trim().toUpperCase()} (${m[3].trim()}${m[2].trim() === "percent" ? "%" : "$"})`);
        count++;
      } else {
        console.log("WC coupon error:", JSON.stringify(coupon));
      }
    } catch (e) { console.log("WC coupon error:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_PRODUCT ──────────────────────────────────────────────────
async function extractAndExecuteWCProductUpdates(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WC_UPDATE_PRODUCT\s+PRODUCT_ID:\s*(\d+)\s+PRICE:\s*(\d+(?:\.\d+)?)\s*(?:SALE_PRICE:\s*(\d+(?:\.\d+)?)\s*)?END_WC_PRODUCT/gi
  )];
  let count = 0;
  const wpUrl  = Deno.env.get("WORDPRESS_URL") || "";
  const wcAuth = `Basic ${btoa((Deno.env.get("WC_CONSUMER_KEY") ?? "") + ":" + (Deno.env.get("WC_CONSUMER_SECRET") ?? ""))}`;

  for (const m of matches) {
    try {
      const productId = m[1].trim();
      const body: Record<string, string> = { regular_price: m[2].trim() };
      if (m[3]) body.sale_price = m[3].trim();

      const res = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}`, {
        method: "PUT",
        headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const product = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_product",
          action_data: { product_id: productId, price: m[2].trim(), sale_price: m[3] ?? null },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ Produit WooCommerce #${productId} mis à jour\nPrix: $${m[2].trim()}${m[3] ? ` (promo: $${m[3].trim()})` : ""}\n${product.permalink ?? ""}`);
        count++;
      } else {
        console.log("WC update product error:", JSON.stringify(product));
      }
    } catch (e) { console.log("WC update product error:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_USER (opérateurs humains temporaires) ───────────────────
// SÉCURITÉ : rôles restreints uniquement — jamais administrator
const ALLOWED_WP_ROLES = new Set(["editor", "author", "contributor", "subscriber"]);

async function extractAndExecuteWPCreateUsers(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WP_CREATE_USER\s+SITE:\s*(.+?)\s+USERNAME:\s*(.+?)\s+EMAIL:\s*(.+?)\s+ROLE:\s*(.+?)\s+FIRST_NAME:\s*(.+?)\s+LAST_NAME:\s*(.+?)\s+REASON:\s*(.+?)\s+EXPIRES_DAYS:\s*(\d+)\s*END_WP_USER/gi
  )];
  let count = 0;

  for (const m of matches) {
    try {
      const site       = m[1].trim();
      const username   = m[2].trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
      const email      = m[3].trim();
      const role       = m[4].trim().toLowerCase();
      const firstName  = m[5].trim();
      const lastName   = m[6].trim();
      const reason     = m[7].trim();
      const expiresDays = parseInt(m[8].trim()) || 7;

      // ── Sécurité : bloquer les rôles non autorisés ──────────────────────────
      if (!ALLOWED_WP_ROLES.has(role)) {
        console.log(`WP_CREATE_USER blocked: role "${role}" not allowed`);
        await sendTelegram(`⛔ SÉCURITÉ : Tentative de créer un utilisateur WordPress avec rôle "${role}" bloquée.\nSeuls les rôles autorisés : ${[...ALLOWED_WP_ROLES].join(", ")}`);
        continue;
      }

      const { auth, url } = wpAuthHeader(site);
      const tempPassword = crypto.randomUUID().replace(/-/g, "").slice(0, 16) + "!A1";

      const res = await fetch(`${url}/wp-json/wp/v2/users`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          email,
          password:   tempPassword,
          first_name: firstName,
          last_name:  lastName,
          roles:      [role],
          meta: {
            created_by_agent: agentId,
            reason,
            expires_at: new Date(Date.now() + expiresDays * 86400000).toISOString(),
          },
        }),
      });
      const user = await res.json() as Record<string, unknown>;

      if (res.ok) {
        const expiresAt = new Date(Date.now() + expiresDays * 86400000).toLocaleDateString("fr-CA");

        // Log en base
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_create_user",
          action_data: { site, username, email, role, reason, expires_days: expiresDays, wp_user_id: user.id },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });

        // Envoyer les credentials par email à l'opérateur
        await sendEmail(
          email,
          `Vos accès temporaires — ${site}`,
          `<p>Bonjour ${firstName},</p>
<p>Voici vos accès temporaires au site <strong>${site}</strong> :</p>
<ul>
  <li><strong>URL :</strong> ${url}/wp-admin/</li>
  <li><strong>Identifiant :</strong> ${username}</li>
  <li><strong>Mot de passe :</strong> ${tempPassword}</li>
  <li><strong>Rôle :</strong> ${role}</li>
  <li><strong>Expire le :</strong> ${expiresAt}</li>
</ul>
<p>Raison : ${reason}</p>
<p>⚠️ Changez votre mot de passe à la première connexion.<br>Cet accès sera révoqué automatiquement le ${expiresAt}.</p>
<p>— Lucky North Star LLC</p>`,
          "Marcus Vance — Lucky North Star LLC",
        );

        // Notification Telegram
        await sendTelegram(
          `✅ Compte WordPress temporaire créé\n` +
          `👤 ${firstName} ${lastName} (${email})\n` +
          `🌐 Site: ${site} | Rôle: ${role}\n` +
          `⏰ Expire: ${expiresAt} (${expiresDays} jours)\n` +
          `📋 Raison: ${reason}\n` +
          `⚠️ Credentials envoyés par email.`
        );
        count++;
      } else {
        console.log("WP create user error:", JSON.stringify(user));
        await sendTelegram(`❌ Erreur création utilisateur WordPress "${username}" sur ${site}: ${JSON.stringify(user).slice(0, 200)}`);
      }
    } catch (e) { console.log("WP create user error:", e); }
  }
  return count;
}

// ── ACTION:CRYPTO_PAYMENT — Proposer paiement crypto ─────────────────────────
async function extractAndExecuteCryptoPayments(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:CRYPTO_PAYMENT\s+AMOUNT:\s*(\d+(?:\.\d+)?)\s+CURRENCY:\s*(.+?)\s+PRODUCT:\s*(.+?)\s+CUSTOMER_EMAIL:\s*(.+?)\s*END_CRYPTO/gi
  )];
  let count = 0;

  // Adresses wallet Lucky North Star LLC
  const walletAddresses: Record<string, string> = {
    BTC:  Deno.env.get("CRYPTO_WALLET_BTC")  || "",
    ETH:  Deno.env.get("CRYPTO_WALLET_ETH")  || "",
    SOL:  Deno.env.get("CRYPTO_WALLET_SOL")  || "",
    TRX:  Deno.env.get("CRYPTO_WALLET_TRX")  || "",
    USDT: Deno.env.get("CRYPTO_WALLET_USDT") || "",
    USDC: Deno.env.get("CRYPTO_WALLET_USDC") || "",
  };

  // Essayer Coinbase Commerce si configuré
  const coinbaseKey = Deno.env.get("COINBASE_COMMERCE_API_KEY");

  for (const m of matches) {
    try {
      const amount    = m[1].trim();
      const currency  = m[2].trim().toUpperCase();
      const product   = m[3].trim();
      const email     = m[4].trim();
      let paymentLink = "";
      let chargeData: Record<string, unknown> = {};

      if (coinbaseKey) {
        // Créer une charge Coinbase Commerce
        const ccRes = await fetch("https://api.commerce.coinbase.com/charges", {
          method: "POST",
          headers: {
            "X-CC-Api-Key": coinbaseKey,
            "X-CC-Version": "2018-03-22",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name:        product,
            description: `Paiement pour : ${product}`,
            pricing_type: "fixed_price",
            local_price: { amount, currency },
            metadata: { customer_email: email, agent_id: agentId, session_id: sessionId },
          }),
        });
        if (ccRes.ok) {
          const cc = await ccRes.json() as { data?: Record<string, unknown> };
          chargeData = cc.data ?? {};
          paymentLink = String(chargeData.hosted_url ?? "");
        }
      }

      // Construire le message email avec les options
      const availableWallets = Object.entries(walletAddresses)
        .filter(([, addr]) => addr)
        .map(([coin, addr]) => `<li><strong>${coin} :</strong> <code>${addr}</code></li>`)
        .join("\n");

      const emailBody = `<p>Bonjour,</p>
<p>Merci pour votre intérêt pour <strong>${product}</strong>.</p>
<p>Montant dû : <strong>${amount} ${currency}</strong></p>
${paymentLink ? `<p>👉 <a href="${paymentLink}"><strong>Payer en crypto via ce lien sécurisé</strong></a></p>` : ""}
${availableWallets ? `<p>Ou envoyez directement à l'une de ces adresses wallet :</p><ul>${availableWallets}</ul>` : ""}
<p>Indiquez votre email dans le champ de référence/memo lors du paiement.</p>
<p>Après paiement, envoyez une confirmation à admin@marcusvance.com avec la capture d'écran de la transaction.</p>
<p>Cryptomonnaies acceptées : BTC, ETH, USDT, USDC</p>
<p>— Lucky North Star LLC</p>`;

      await sendEmail(email, `Option de paiement crypto — ${product}`, emailBody, "Marcus Vance — Lucky North Star LLC");

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "crypto_payment",
        action_data: { amount, currency, product, customer_email: email, payment_link: paymentLink, coinbase_charge_id: chargeData.id ?? null },
        status: "success", cost_tokens: 0, cost_usd: 0,
      });

      await sendTelegram(
        `💰 Option de paiement crypto envoyée\n` +
        `👤 Client: ${email}\n` +
        `💳 Produit: ${product} — ${amount} ${currency}\n` +
        (paymentLink ? `🔗 Lien Coinbase: ${paymentLink}` : "📋 Wallets directs envoyés par email")
      );
      count++;
    } catch (e) { console.log("Crypto payment error:", e); }
  }
  return count;
}

// ── Cache API unifié — lit/écrit dans agent_cache (TTL 5 min par défaut) ──────
async function getCachedData<T>(
  supabase: ReturnType<typeof createClient>,
  cacheKey: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 300,
): Promise<T> {
  try {
    const { data: cached } = await supabase
      .from("agent_cache")
      .select("value, updated_at")
      .eq("key", cacheKey)
      .single();
    if (cached) {
      const ageSeconds = (Date.now() - new Date(cached.updated_at as string).getTime()) / 1000;
      if (ageSeconds < ttlSeconds) {
        console.log(`[cache HIT] ${cacheKey} (${Math.round(ageSeconds)}s old)`);
        return cached.value as T;
      }
    }
  } catch { /* cache miss */ }
  console.log(`[cache MISS] ${cacheKey} — fetching live`);
  const fresh = await fetcher();
  supabase.from("agent_cache").upsert({
    key: cacheKey,
    value: fresh as unknown as Record<string, unknown>,
    updated_at: new Date().toISOString(),
    ttl_seconds: ttlSeconds,
  }).then(() => {}).catch(() => {});
  return fresh;
}

// ── ACTION:SEND_WHATSAPP ──────────────────────────────────────────────────────
async function extractAndSendWhatsApp(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:SEND_WHATSAPP\s+TO:\s*(\+\d+)\s+MESSAGE:\s*([\s\S]+?)\s*END_WHATSAPP/gi
  )];
  let count = 0;
  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID") ?? "";
  const authToken  = Deno.env.get("TWILIO_AUTH_TOKEN")  ?? "";
  const fromNumber = Deno.env.get("TWILIO_WHATSAPP_NUMBER") ?? "+14155238886";
  if (!accountSid || !authToken) { console.log("Twilio secrets manquants"); return 0; }

  for (const m of matches) {
    try {
      const to      = m[1].trim();
      const message = m[2].trim().slice(0, 1600);
      const twilioAuth = `Basic ${btoa(accountSid + ":" + authToken)}`;

      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        {
          method: "POST",
          headers: { "Authorization": twilioAuth, "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            From: `whatsapp:${fromNumber}`,
            To:   `whatsapp:${to}`,
            Body: message,
          }).toString(),
        },
      );
      const data = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "send_whatsapp",
          action_data: { to, message_preview: message.slice(0, 100), sid: data.sid },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ WhatsApp envoyé → ${to}\n📱 "${message.slice(0, 100)}${message.length > 100 ? "..." : ""}"`);
        count++;
      } else {
        console.log("Twilio WhatsApp error:", JSON.stringify(data));
        await sendTelegram(`❌ Twilio WhatsApp erreur vers ${to}: ${(data.message as string ?? "").slice(0, 100)}`);
      }
    } catch (e) { console.log("WhatsApp send error:", e); }
  }
  return count;
}

// ── ACTION:LOG_DECISION — journal long terme ──────────────────────────────────
async function extractAndLogDecisions(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:LOG_DECISION\s+CATEGORY:\s*(.+?)\s+DECISION:\s*([\s\S]+?)\s+RATIONALE:\s*([\s\S]+?)\s+EXPECTED_OUTCOME:\s*([\s\S]+?)\s*END_DECISION/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const category        = m[1].trim();
      const decision        = m[2].trim();
      const rationale       = m[3].trim();
      const expectedOutcome = m[4].trim();

      await supabase.from("agent_memory").insert({
        agent_id:    agentId,
        key:         `decision_${sessionId}_${count}`,
        memory_type: "decision_journal",
        content: JSON.stringify({
          category,
          decision,
          rationale,
          expected_outcome: expectedOutcome,
          timestamp:        new Date().toISOString(),
          session_id:       sessionId,
        }),
        importance: 8,
        expires_at: null,
      });

      // Pruning : garder 200 entrées max par agent (long-term memory)
      const { data: journalEntries } = await supabase
        .from("agent_memory")
        .select("id")
        .eq("agent_id", agentId)
        .eq("memory_type", "decision_journal")
        .order("created_at", { ascending: false });
      if (journalEntries && journalEntries.length > 200) {
        const toDelete = journalEntries.slice(200).map((r: { id: string }) => r.id);
        await supabase.from("agent_memory").delete().in("id", toDelete);
      }
      count++;
    } catch (e) { console.log("Log decision error:", e); }
  }
  return count;
}

// ── ACTION:CREATE_PROMPT_EXPERIMENT (COO) ────────────────────────────────────
async function extractAndCreatePromptExperiments(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  if (agentId !== "coo") return 0; // COO uniquement
  const matches = [...output.matchAll(
    /ACTION:CREATE_PROMPT_EXPERIMENT\s+AGENT_ID:\s*(.+?)\s+DESCRIPTION:\s*(.+?)\s+VARIANT_A:\s*([\s\S]+?)\s+VARIANT_B:\s*([\s\S]+?)\s*END_EXPERIMENT/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const targetAgent = m[1].trim();
      const description = m[2].trim();
      const variantA    = m[3].trim();
      const variantB    = m[4].trim();

      // Désactiver toute expérience active sur cet agent
      await supabase.from("prompt_experiments")
        .update({ status: "cancelled" })
        .eq("agent_id", targetAgent)
        .eq("status", "active");

      const { data: exp } = await supabase.from("prompt_experiments").insert({
        agent_id:         targetAgent,
        created_by:       "coo",
        description,
        variant_a_prompt: variantA,
        variant_b_prompt: variantB,
        status:           "active",
      }).select("id").single();

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "create_prompt_experiment",
        action_data: { target_agent: targetAgent, description, experiment_id: exp?.id },
        status: "success", cost_tokens: 0, cost_usd: 0,
      });
      await sendTelegram(`🧪 Expérience A/B lancée sur agent "${targetAgent}"\n📋 ${description}\n🆔 ID: ${exp?.id}`);
      count++;
    } catch (e) { console.log("Create prompt experiment error:", e); }
  }
  return count;
}

// ── ACTION:DEPLOY_EXPERIMENT_WINNER (COO) ────────────────────────────────────
async function extractAndDeployExperimentWinners(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  if (agentId !== "coo") return 0;
  const matches = [...output.matchAll(
    /ACTION:DEPLOY_EXPERIMENT_WINNER\s+EXPERIMENT_ID:\s*(.+?)\s+WINNER:\s*([ab])\s+RATIONALE:\s*([\s\S]+?)\s*END_DEPLOY/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const expId    = m[1].trim();
      const winner   = m[2].trim().toLowerCase() as "a" | "b";
      const rationale = m[3].trim();

      const { data: exp } = await supabase.from("prompt_experiments")
        .select("agent_id, variant_a_prompt, variant_b_prompt, triggers_a, triggers_b")
        .eq("id", expId)
        .single();
      if (!exp) continue;

      const winnerPrompt = winner === "a" ? exp.variant_a_prompt : exp.variant_b_prompt;

      // Déployer le prompt gagnant dans agent_registry
      await supabase.from("agent_registry")
        .update({ system_prompt: winnerPrompt })
        .eq("agent_id", exp.agent_id);

      // Marquer expérience complète
      await supabase.from("prompt_experiments").update({
        status:       "completed",
        winner,
        completed_at: new Date().toISOString(),
      }).eq("id", expId);

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "deploy_experiment_winner",
        action_data: {
          experiment_id: expId,
          target_agent:  exp.agent_id,
          winner,
          rationale,
          triggers_a:    exp.triggers_a,
          triggers_b:    exp.triggers_b,
        },
        status: "success", cost_tokens: 0, cost_usd: 0,
      });

      await sendTelegram(
        `🏆 Expérience A/B terminée — Gagnant: Variante ${winner.toUpperCase()}\n` +
        `🤖 Agent: ${exp.agent_id}\n` +
        `📊 Triggers: A=${exp.triggers_a} / B=${exp.triggers_b}\n` +
        `💡 ${rationale}\n` +
        `✅ Nouveau prompt déployé en production.`
      );
      count++;
    } catch (e) { console.log("Deploy experiment winner error:", e); }
  }
  return count;
}

// ── ACTION:AB_TEST_RECOMMEND (CMO/CRO) — save A/B test proposals ─────────────
async function extractAndSaveAbTests(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  if (!["cmo","cro"].includes(agentId)) return 0;
  const matches = [...output.matchAll(
    /ACTION:AB_TEST_RECOMMEND\s+PAGE_URL:\s*(.+?)\s+ELEMENT:\s*(.+?)\s+HYPOTHESIS:\s*([\s\S]+?)\s+VARIANT_A:\s*([\s\S]+?)\s+VARIANT_B:\s*([\s\S]+?)\s+PRIORITY:\s*(\d+)\s+IMPACT:\s*(.+?)\s+EASE:\s*(.+?)\s+EXPECTED_LIFT:\s*(.+?)\s*END_AB_TEST/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const pageUrl      = m[1].trim();
      const element      = m[2].trim();
      const hypothesis   = m[3].trim();
      const variantA     = m[4].trim();
      const variantB     = m[5].trim();
      const priority     = Math.min(10, Math.max(1, parseInt(m[6].trim()) || 5));
      const impact       = m[7].trim().toLowerCase();
      const ease         = m[8].trim().toLowerCase();
      const expectedLift = m[9].trim();

      const { error } = await supabase.from("site_ab_tests").insert({
        page_url:       pageUrl,
        element,
        hypothesis,
        variant_a:      variantA,
        variant_b:      variantB,
        status:         "proposed",
        proposed_by:    agentId,
        priority_score: priority,
        impact_estimate: impact,
        ease_estimate:   ease,
        expected_lift:  expectedLift,
      });

      if (!error) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "ab_test_proposed",
          action_data: { page_url: pageUrl, element, priority, expected_lift: expectedLift },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        count++;
      }
    } catch (e) { console.log("AB test save error:", e); }
  }
  if (count > 0) {
    await sendTelegram(`🧪 ${count} test(s) A/B proposé(s) par ${agentId.toUpperCase()}\nConsulter: ab_test_dashboard dans Supabase`);
  }
  return count;
}

// ── ACTION:AUDIT_SCORE (CMO/CRO) — save site audit scores ───────────────────
async function extractAndSaveAuditScores(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  if (!["cmo","cro"].includes(agentId)) return 0;
  const matches = [...output.matchAll(
    /ACTION:AUDIT_SCORE\s+PAGE:\s*(.+?)\s+CATEGORY:\s*(.+?)\s+SCORE:\s*(\d+)\s+FINDINGS:\s*([\s\S]+?)\s+QUICK_WINS:\s*([\s\S]+?)\s*END_AUDIT_SCORE/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const pageUrl   = m[1].trim();
      const category  = m[2].trim().toLowerCase();
      const score     = Math.min(10, Math.max(0, parseInt(m[3].trim()) || 5));
      const findings  = m[4].trim();
      const quickWins = m[5].trim();

      const { error } = await supabase.from("site_audit_scores").insert({
        agent_id:  agentId,
        page_url:  pageUrl,
        category,
        score,
        findings,
        quick_wins: quickWins,
      });
      if (!error) count++;
    } catch (e) { console.log("Audit score save error:", e); }
  }
  return count;
}

// ── ACTION:COMPETITOR_UPDATE (CDO) — update competitor intelligence ──────────
async function extractAndSaveCompetitorUpdates(
  agentId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:COMPETITOR_UPDATE\s+DOMAIN:\s*(.+?)\s+RECENT_MOVES:\s*([\s\S]+?)\s+THREAT_LEVEL:\s*(\d+)\s+OPPORTUNITY:\s*([\s\S]+?)(?:\s+TRAFFIC_ESTIMATE:\s*(.+?))?(?:\s+SOCIAL_FOLLOWERS:\s*(.+?))?(?:\s+SOURCE_URLS:\s*([\s\S]+?))?\s*END_COMPETITOR_UPDATE/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const domain      = m[1].trim().toLowerCase().replace(/^https?:\/\//, "");
      const recentMoves = m[2].trim();
      const threatLevel = Math.min(10, Math.max(1, parseInt(m[3].trim()) || 5));
      const opportunity = m[4].trim();
      const trafficEst  = m[5] ? parseInt(m[5].trim()) || null : null;
      const socialFol   = m[6] ? parseInt(m[6].trim()) || null : null;
      const sourceUrls  = m[7] ? m[7].trim() : null;

      const { error } = await supabase.from("competitor_intelligence")
        .update({
          recent_moves:         recentMoves,
          threat_level:         threatLevel,
          opportunity,
          traffic_monthly_est:  trafficEst,
          social_followers_total: socialFol,
          source_urls:          sourceUrls,
          last_checked_at:      new Date().toISOString(),
          next_check_at:        new Date(Date.now() + 7 * 86400000).toISOString(),
          updated_at:           new Date().toISOString(),
        })
        .eq("domain", domain);

      if (!error) {
        count++;
        console.log(`[COMPETITOR] Updated: ${domain} → threat ${threatLevel}/10`);
      } else {
        console.log(`[COMPETITOR] Update error for ${domain}:`, error.message);
      }
    } catch (e) { console.log("Competitor update error:", e); }
  }
  if (count > 0) console.log(`[COMPETITOR] ${count} competitor(s) updated by ${agentId}`);
  return count;
}

// ── ACTION:MAILCHIMP_* — add subscriber, tag, send campaign ──────────────────
async function extractAndExecuteMailchimpActions(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const mcKey    = Deno.env.get("MAILCHIMP_API_KEY") ?? "";
  const mcServer = Deno.env.get("MAILCHIMP_SERVER_PREFIX") ?? "us10";
  const mcBase   = `https://${mcServer}.api.mailchimp.com/3.0`;
  const mcAuth   = `Basic ${btoa("anystring:" + mcKey)}`;
  let count = 0;

  // ── 1. ADD SUBSCRIBER ──────────────────────────────────────────────────────
  const subMatches = [...output.matchAll(
    /ACTION:MAILCHIMP_ADD_SUBSCRIBER\s+LIST_ID:\s*(.+?)\s+EMAIL:\s*(.+?)\s+FIRST_NAME:\s*(.+?)\s+LAST_NAME:\s*(.+?)\s+TAGS:\s*(.+?)\s*END_MC_SUBSCRIBER/gi
  )];
  for (const m of subMatches) {
    try {
      const listId    = m[1].trim();
      const email     = m[2].trim().toLowerCase();
      const firstName = m[3].trim();
      const lastName  = m[4].trim();
      const tags      = m[5].trim().split(",").map(t => t.trim()).filter(Boolean);
      const hash      = await md5Hash(email);

      const res = await fetch(`${mcBase}/lists/${listId}/members/${hash}`, {
        method: "PUT",
        headers: { "Authorization": mcAuth, "Content-Type": "application/json" },
        body: JSON.stringify({
          email_address: email,
          status_if_new: "subscribed",
          status:        "subscribed",
          merge_fields:  { FNAME: firstName, LNAME: lastName },
          tags,
        }),
      });
      const data = await res.json() as Record<string, unknown>;
      if (res.ok || res.status === 200) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "mailchimp_add_subscriber",
          action_data: { list_id: listId, email, first_name: firstName, tags },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ Mailchimp — Abonné ajouté\n📧 ${email} → liste ${listId}\n🏷️ Tags: ${tags.join(", ")}`);
        count++;
      } else {
        console.log("Mailchimp add subscriber error:", JSON.stringify(data));
      }
    } catch (e) { console.log("Mailchimp add subscriber error:", e); }
  }

  // ── 2. TAG SUBSCRIBER ──────────────────────────────────────────────────────
  const tagMatches = [...output.matchAll(
    /ACTION:MAILCHIMP_TAG_SUBSCRIBER\s+LIST_ID:\s*(.+?)\s+EMAIL:\s*(.+?)\s+TAGS:\s*(.+?)\s*END_MC_TAG/gi
  )];
  for (const m of tagMatches) {
    try {
      const listId = m[1].trim();
      const email  = m[2].trim().toLowerCase();
      const tags   = m[3].trim().split(",").map(t => ({ name: t.trim(), status: "active" }));
      const hash   = await md5Hash(email);

      const res = await fetch(`${mcBase}/lists/${listId}/members/${hash}/tags`, {
        method: "POST",
        headers: { "Authorization": mcAuth, "Content-Type": "application/json" },
        body: JSON.stringify({ tags }),
      });
      if (res.ok || res.status === 204) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "mailchimp_tag_subscriber",
          action_data: { list_id: listId, email, tags: tags.map(t => t.name) },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ Mailchimp — Tags ajoutés\n📧 ${email}\n🏷️ ${tags.map(t => t.name).join(", ")}`);
        count++;
      }
    } catch (e) { console.log("Mailchimp tag error:", e); }
  }

  // ── 3. SEND CAMPAIGN ───────────────────────────────────────────────────────
  const campMatches = [...output.matchAll(
    /ACTION:MAILCHIMP_SEND_CAMPAIGN\s+LIST_ID:\s*(.+?)\s+SUBJECT:\s*(.+?)\s+PREVIEW_TEXT:\s*(.+?)\s+FROM_NAME:\s*(.+?)\s+REPLY_TO:\s*(.+?)\s+CONTENT:\s*([\s\S]+?)\s+SEND_TIME:\s*(.+?)\s*END_MC_CAMPAIGN/gi
  )];
  for (const m of campMatches) {
    try {
      const listId      = m[1].trim();
      const subject     = m[2].trim();
      const previewText = m[3].trim();
      const fromName    = m[4].trim();
      const replyTo     = m[5].trim();
      const content     = m[6].trim();
      const sendTime    = m[7].trim().toLowerCase();

      // Step 1: Create campaign
      const createRes = await fetch(`${mcBase}/campaigns`, {
        method: "POST",
        headers: { "Authorization": mcAuth, "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "regular",
          recipients: { list_id: listId },
          settings: {
            subject_line: subject,
            preview_text: previewText,
            title:        subject,
            from_name:    fromName,
            reply_to:     replyTo,
          },
        }),
      });
      if (!createRes.ok) { console.log("Mailchimp create campaign error:", await createRes.text()); continue; }
      const campaign = await createRes.json() as Record<string, unknown>;
      const campId   = String(campaign.id ?? "");

      // Step 2: Set content
      await fetch(`${mcBase}/campaigns/${campId}/content`, {
        method: "PUT",
        headers: { "Authorization": mcAuth, "Content-Type": "application/json" },
        body: JSON.stringify({ html: content }),
      });

      // Step 3: Send now or schedule
      let sendStatus = "draft";
      if (sendTime === "now") {
        const sendRes = await fetch(`${mcBase}/campaigns/${campId}/actions/send`, {
          method: "POST",
          headers: { "Authorization": mcAuth },
        });
        sendStatus = sendRes.ok ? "sent" : "send_failed";
      } else {
        const schedRes = await fetch(`${mcBase}/campaigns/${campId}/actions/schedule`, {
          method: "POST",
          headers: { "Authorization": mcAuth, "Content-Type": "application/json" },
          body: JSON.stringify({ schedule_time: sendTime }),
        });
        sendStatus = schedRes.ok ? "scheduled" : "schedule_failed";
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "mailchimp_send_campaign",
        action_data: { campaign_id: campId, list_id: listId, subject, send_time: sendTime, status: sendStatus },
        status: sendStatus.includes("fail") ? "error" : "success",
        cost_tokens: 0, cost_usd: 0,
      });
      await sendTelegram(`✅ Mailchimp — Campagne ${sendStatus}\n📧 "${subject}"\n🎯 Liste: ${listId} | ID: ${campId}`);
      count++;
    } catch (e) { console.log("Mailchimp send campaign error:", e); }
  }

  return count;
}

// ── MD5 hash pour Mailchimp member hash (email en minuscules) ─────────────────
async function md5Hash(email: string): Promise<string> {
  const msgBuffer  = new TextEncoder().encode(email.toLowerCase());
  const hashBuffer = await crypto.subtle.digest("MD5", msgBuffer).catch(async () => {
    // Fallback: SHA-256 tronqué si MD5 non supporté
    return await crypto.subtle.digest("SHA-256", msgBuffer);
  });
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// ── Wise helper — get profileId ───────────────────────────────────────────────
async function getWiseProfileId(): Promise<string> {
  const profRes = await fetch("https://api.transferwise.com/v1/profiles", {
    headers: { "Authorization": `Bearer ${Deno.env.get("WISE_API_KEY")}` },
  });
  const profiles = await profRes.json() as Array<Record<string, unknown>>;
  const profile = profiles.find((p) => p.type === "BUSINESS") ?? profiles[0];
  return String(profile?.id ?? "");
}

// ── ACTION:WISE_ADD_RECIPIENT ─────────────────────────────────────────────────
async function extractAndExecuteWiseAddRecipient(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WISE_ADD_RECIPIENT\s+NAME:\s*(.+?)\s+CURRENCY:\s*(.+?)\s+TYPE:\s*(.+?)\s+IBAN:\s*(.+?)\s+BIC:\s*(.+?)\s+COUNTRY:\s*(.+?)\s*END_WISE_RECIPIENT/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const profileId = await getWiseProfileId();
      const name     = m[1].trim();
      const currency = m[2].trim().toUpperCase();
      const type     = m[3].trim().toLowerCase();
      const iban     = m[4].trim().replace(/\s/g, "");
      const bic      = m[5].trim();
      const country  = m[6].trim().toUpperCase();

      const res = await fetch("https://api.transferwise.com/v1/accounts", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${Deno.env.get("WISE_API_KEY")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currency,
          type,
          profile: Number(profileId),
          accountHolderName: name,
          details: { iban, bic, legalType: "PRIVATE", address: { country } },
        }),
      });
      const recipient = await res.json() as Record<string, unknown>;
      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wise_add_recipient",
          action_data: { name, currency, type, iban: iban.slice(0, 8) + "****", recipient_id: recipient.id },
          status: "success", cost_tokens: 0, cost_usd: 0,
        });
        await sendTelegram(`✅ Wise — Bénéficiaire ajouté\n👤 ${name} | ${currency} | IBAN: ${iban.slice(0,8)}...\n🆔 ID: ${recipient.id}`);
        count++;
      } else {
        console.log("Wise add recipient error:", JSON.stringify(recipient));
        await sendTelegram(`❌ Wise — Erreur ajout bénéficiaire "${name}": ${JSON.stringify(recipient).slice(0,200)}`);
      }
    } catch (e) { console.log("Wise add recipient error:", e); }
  }
  return count;
}

// ── ACTION:WISE_TRANSFER ──────────────────────────────────────────────────────
// Flow: 1) Create quote → 2) Create transfer → 3) Fund from balance
async function extractAndExecuteWiseTransfer(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:WISE_TRANSFER\s+RECIPIENT_ID:\s*(\d+)\s+AMOUNT:\s*(\d+(?:\.\d+)?)\s+SOURCE_CURRENCY:\s*(.+?)\s+TARGET_CURRENCY:\s*(.+?)\s+REFERENCE:\s*(.+?)\s*(?:TASK_ID:\s*(.+?)\s*)?END_WISE_TRANSFER/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const wiseKey      = Deno.env.get("WISE_API_KEY") ?? "";
      const profileId    = await getWiseProfileId();
      const recipientId  = m[1].trim();
      const amount       = parseFloat(m[2].trim());
      const sourceCur    = m[3].trim().toUpperCase();
      const targetCur    = m[4].trim().toUpperCase();
      // Sanitize reference — Wise only allows [a-zA-Z0-9- ]
      const reference    = m[5].trim().replace(/[^a-zA-Z0-9\- ]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
      const taskId       = m[6]?.trim() ?? "";

      // Step 1: Create quote
      const quoteRes = await fetch("https://api.transferwise.com/v1/quotes", {
        method: "POST",
        headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          profile:        Number(profileId),
          source:         sourceCur,
          target:         targetCur,
          sourceAmount:   amount,
          rateType:       "FIXED",
        }),
      });
      if (!quoteRes.ok) {
        const err = await quoteRes.text();
        await sendTelegram(`❌ Wise quote failed: ${err.slice(0,200)}`);
        continue;
      }
      const quote = await quoteRes.json() as Record<string, unknown>;

      // Step 2: Create transfer
      const xferRes = await fetch("https://api.transferwise.com/v1/transfers", {
        method: "POST",
        headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          targetAccount:             Number(recipientId),
          quote:                     quote.id,
          customerTransactionId:     crypto.randomUUID(),
          details: { reference },
        }),
      });
      if (!xferRes.ok) {
        const err = await xferRes.text();
        await sendTelegram(`❌ Wise transfer failed: ${err.slice(0,200)}`);
        continue;
      }
      const transfer = await xferRes.json() as Record<string, unknown>;

      // Step 3: Fund transfer from Wise balance
      const fundRes = await fetch(
        `https://api.transferwise.com/v3/profiles/${profileId}/transfers/${transfer.id}/payments`,
        {
          method: "POST",
          headers: { "Authorization": `Bearer ${wiseKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({ type: "BALANCE" }),
        },
      );
      const funded = await fundRes.json() as Record<string, unknown>;

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wise_transfer",
        action_data: {
          transfer_id:  transfer.id,
          recipient_id: recipientId,
          amount,
          source: sourceCur,
          target: targetCur,
          reference,
          task_id:      taskId || null,
          fund_status:  funded.status ?? funded.errorCode ?? "unknown",
        },
        status: fundRes.ok ? "success" : "error",
        cost_tokens: 0, cost_usd: 0,
      });

      await sendTelegram(
        `💸 Wise — Virement initié\n` +
        `💰 ${amount} ${sourceCur} → ${targetCur}\n` +
        `👤 Bénéficiaire ID: ${recipientId}\n` +
        `📋 Réf: ${reference}\n` +
        `🆔 Transfer ID: ${transfer.id}\n` +
        `✅ Statut fund: ${funded.status ?? funded.errorCode ?? "pending"}`
      );
      count++;
    } catch (e) { console.log("Wise transfer error:", e); }
  }
  return count;
}

// ── ACTION:VERIFY_WORK — vérification qualité + paiement conditionnel ─────────
const MIN_QUALITY_SCORE = 7;

async function extractAndVerifyAndPay(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const matches = [...output.matchAll(
    /ACTION:VERIFY_WORK\s+TASK_ID:\s*(.+?)\s+QUALITY_SCORE:\s*(\d+)\s+FEEDBACK:\s*([\s\S]+?)\s+DECISION:\s*(.+?)\s+PAYMENT_AMOUNT:\s*(\d+(?:\.\d+)?)\s+PAYMENT_CURRENCY:\s*(.+?)\s+WISE_RECIPIENT_ID:\s*(\d+)\s+SOURCE_CURRENCY:\s*(.+?)\s*END_VERIFY_WORK/gi
  )];
  let count = 0;
  for (const m of matches) {
    try {
      const taskId         = m[1].trim();
      const qualityScore   = parseInt(m[2].trim());
      const feedback       = m[3].trim();
      const decision       = m[4].trim().toLowerCase();
      const paymentAmount  = parseFloat(m[5].trim());
      const paymentCur     = m[6].trim().toUpperCase();
      const recipientId    = m[7].trim();
      const sourceCur      = m[8].trim().toUpperCase();

      const approved = decision === "approved" && qualityScore >= MIN_QUALITY_SCORE;

      // Validate task exists before ANY payment — prevents fabricated task IDs
      const { data: task } = await supabase
        .from("operator_tasks")
        .select("id, title, assigned_by, instructions, status")
        .eq("id", taskId)
        .single();

      if (!task) {
        await sendTelegram(
          `🚨 VERIFY_WORK BLOQUÉ — Task ID invalide\n` +
          `🆔 ID: ${taskId}\n` +
          `👤 Agent: ${agentId}\n` +
          `⚠️ Aucun paiement effectué — Task introuvable dans operator_tasks`
        );
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "work_verification_blocked",
          action_data: { task_id: taskId, reason: "task_not_found", agent: agentId },
          status: "error", cost_tokens: 0, cost_usd: 0,
        });
        continue;
      }

      if (task) {
        await supabase.from("operator_tasks").update({
          status: approved ? "approved" : "rejected",
          instructions: {
            ...(task.instructions as Record<string, unknown> ?? {}),
            quality_score:    qualityScore,
            feedback,
            reviewed_by:      agentId,
            reviewed_at:      new Date().toISOString(),
            payment_triggered: approved,
          },
        }).eq("id", taskId);
      }

      // Log review
      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "work_verification",
        action_data: {
          task_id:       taskId,
          task_title:    task?.title ?? "N/A",
          quality_score: qualityScore,
          decision,
          approved,
          payment_amount: paymentAmount,
          payment_currency: paymentCur,
          wise_recipient_id: recipientId,
          feedback,
          blocked_reason: !approved ? (qualityScore < MIN_QUALITY_SCORE ? `Score ${qualityScore}/10 < minimum ${MIN_QUALITY_SCORE}` : `Décision: ${decision}`) : null,
        },
        status: "success", cost_tokens: 0, cost_usd: 0,
      });

      if (approved) {
        // Déclencher le virement Wise
        const fakeOutput = `ACTION:WISE_TRANSFER\nRECIPIENT_ID: ${recipientId}\nAMOUNT: ${paymentAmount}\nSOURCE_CURRENCY: ${sourceCur}\nTARGET_CURRENCY: ${paymentCur}\nREFERENCE: Paiement approuvé tâche ${taskId} — Score ${qualityScore}/10\nTASK_ID: ${taskId}\nEND_WISE_TRANSFER`;
        await extractAndExecuteWiseTransfer(agentId, sessionId, fakeOutput, supabase);

        await sendTelegram(
          `✅ TRAVAIL APPROUVÉ — Paiement déclenché\n` +
          `📋 Tâche: ${task?.title ?? taskId}\n` +
          `⭐ Score: ${qualityScore}/10\n` +
          `💬 Feedback: ${feedback}\n` +
          `💸 Paiement: ${paymentAmount} ${paymentCur} → bénéficiaire #${recipientId}`
        );
      } else {
        await sendTelegram(
          `❌ TRAVAIL REJETÉ — Paiement bloqué\n` +
          `📋 Tâche: ${task?.title ?? taskId}\n` +
          `⭐ Score: ${qualityScore}/10 (minimum requis: ${MIN_QUALITY_SCORE})\n` +
          `💬 Feedback: ${feedback}\n` +
          `🔄 Tâche remise en statut "rejected" — à corriger et resoumettre.`
        );
      }
      count++;
    } catch (e) { console.log("Verify work error:", e); }
  }
  return count;
}

async function pemToDer(pem: string): Promise<ArrayBuffer> {
  const b64 = pem
    .replace(/-----BEGIN [A-Z ]+-----/g, "")
    .replace(/-----END [A-Z ]+-----/g, "")
    .replace(/\s/g, "");
  const binary = atob(b64);
  const bytes  = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// ── ACTION:WC_UPDATE_PRODUCT_FULL — full product update with SEO, categories, upsells ──
// ACTION:WC_UPDATE_PRODUCT_FULL
// PRODUCT_ID: 123
// NAME: My Product
// DESCRIPTION: Full description here
// SHORT_DESCRIPTION: Short desc
// REGULAR_PRICE: 49.99
// SALE_PRICE: 39.99
// STOCK: 100
// MANAGE_STOCK: true
// CATEGORIES: Category One, Category Two
// UPSELL_IDS: 10,20,30
// CROSS_SELL_IDS: 40,50
// SEO_TITLE: Best Product Ever | My Shop
// SEO_DESCRIPTION: Buy the best product for your needs today.
// FOCUS_KEYWORD: best product
// END_WC_UPDATE_FULL
async function extractAndExecuteWCProductFull(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_UPDATE_PRODUCT_FULL\s+([\s\S]*?)END_WC_UPDATE_FULL/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const productId = field("PRODUCT_ID");
      if (!productId) { console.log("[WC_PRODUCT_FULL] Missing PRODUCT_ID"); continue; }

      const body: Record<string, unknown> = {};
      const updatedFields: string[] = [];

      const name = field("NAME");
      if (name) { body.name = name; updatedFields.push("name"); }

      const description = field("DESCRIPTION");
      if (description) { body.description = description; updatedFields.push("description"); }

      const shortDescription = field("SHORT_DESCRIPTION");
      if (shortDescription) { body.short_description = shortDescription; updatedFields.push("short_description"); }

      const regularPrice = field("REGULAR_PRICE");
      if (regularPrice) { body.regular_price = regularPrice; updatedFields.push("regular_price"); }

      const salePrice = field("SALE_PRICE");
      if (salePrice) { body.sale_price = salePrice; updatedFields.push("sale_price"); }

      const stockRaw = field("STOCK");
      if (stockRaw !== undefined) {
        const stockNum = parseInt(stockRaw, 10);
        if (stockNum === -1) {
          body.manage_stock = false;
          body.stock_quantity = null;
        } else {
          body.stock_quantity = stockNum;
          updatedFields.push("stock");
        }
      }

      const manageStock = field("MANAGE_STOCK");
      if (manageStock) {
        body.manage_stock = manageStock.toLowerCase() === "true";
        updatedFields.push("manage_stock");
      }

      const categoriesRaw = field("CATEGORIES");
      if (categoriesRaw) {
        const catNames = categoriesRaw.split(",").map(c => c.trim()).filter(Boolean);
        const catIds: number[] = [];
        for (const catName of catNames) {
          const catRes = await fetch(
            `${wcUrl}/wp-json/wc/v3/products/categories?search=${encodeURIComponent(catName)}&per_page=5`,
            { headers: wcHeaders }
          );
          const cats = await catRes.json() as Array<{ id: number; name: string }>;
          const found = cats.find(c => c.name.toLowerCase() === catName.toLowerCase());
          if (found) catIds.push(found.id);
        }
        if (catIds.length > 0) {
          body.categories = catIds.map(id => ({ id }));
          updatedFields.push("categories");
        }
      }

      const upsellRaw = field("UPSELL_IDS");
      if (upsellRaw) {
        body.upsell_ids = upsellRaw.split(",").map(id => parseInt(id.trim(), 10)).filter(n => !isNaN(n));
        updatedFields.push("upsell_ids");
      }

      const crossSellRaw = field("CROSS_SELL_IDS");
      if (crossSellRaw) {
        body.cross_sell_ids = crossSellRaw.split(",").map(id => parseInt(id.trim(), 10)).filter(n => !isNaN(n));
        updatedFields.push("cross_sell_ids");
      }

      const metaData: Array<{ key: string; value: string }> = [];

      const seoTitle = field("SEO_TITLE");
      if (seoTitle) {
        metaData.push({ key: "rank_math_title", value: seoTitle });
        metaData.push({ key: "_yoast_wpseo_title", value: seoTitle });
        updatedFields.push("seo_title");
      }

      const seoDesc = field("SEO_DESCRIPTION");
      if (seoDesc) {
        metaData.push({ key: "rank_math_description", value: seoDesc });
        metaData.push({ key: "_yoast_wpseo_metadesc", value: seoDesc });
        updatedFields.push("seo_description");
      }

      const focusKw = field("FOCUS_KEYWORD");
      if (focusKw) {
        metaData.push({ key: "rank_math_focus_keyword", value: focusKw });
        metaData.push({ key: "_yoast_wpseo_focuskw", value: focusKw });
        updatedFields.push("focus_keyword");
      }

      if (metaData.length > 0) body.meta_data = metaData;

      const res = await fetch(`${wcUrl}/wp-json/wc/v3/products/${productId}`, {
        method: "PUT",
        headers: wcHeaders,
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_product_full",
          action_data: { product_id: productId, fields_updated: updatedFields },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🛒 Produit #${productId} mis à jour: ${updatedFields.join(", ")}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WC_PRODUCT_FULL] Error:", errMsg);
        await sendTelegram(`⚠️ WC_UPDATE_PRODUCT_FULL échoué pour #${productId}: ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_PRODUCT_FULL] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_MANAGE_REVIEW — approve, trash, or reply to a WC product review ──
// ACTION:WC_MANAGE_REVIEW
// REVIEW_ID: 42
// ACTION_TYPE: approve | trash | reply
// REPLY: Thank you for your feedback!
// END_WC_REVIEW
async function extractAndExecuteWCManageReview(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_MANAGE_REVIEW\s+([\s\S]*?)END_WC_REVIEW/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  const wpUser = Deno.env.get("WORDPRESS_USER") ?? "";
  const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
  const wpAuth = `Basic ${btoa(wpUser + ":" + wpPass)}`;
  const wpHeaders = { "Authorization": wpAuth, "Content-Type": "application/json" };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const reviewId = field("REVIEW_ID");
      const actionType = field("ACTION_TYPE")?.toLowerCase();
      const reply = field("REPLY");

      if (!reviewId || !actionType) { console.log("[WC_REVIEW] Missing REVIEW_ID or ACTION_TYPE"); continue; }

      let res: Response;
      let data: Record<string, unknown>;

      if (actionType === "approve") {
        res = await fetch(`${wcUrl}/wp-json/wc/v3/products/reviews/${reviewId}`, {
          method: "PUT",
          headers: wcHeaders,
          body: JSON.stringify({ status: "approved" }),
        });
        data = await res.json() as Record<string, unknown>;
      } else if (actionType === "trash") {
        res = await fetch(`${wcUrl}/wp-json/wc/v3/products/reviews/${reviewId}`, {
          method: "DELETE",
          headers: wcHeaders,
        });
        data = await res.json() as Record<string, unknown>;
      } else if (actionType === "reply" && reply) {
        // Get review to find product_id
        const getRes = await fetch(`${wcUrl}/wp-json/wc/v3/products/reviews/${reviewId}`, {
          headers: wcHeaders,
        });
        const reviewData = await getRes.json() as Record<string, unknown>;
        const productId = reviewData.product_id;

        res = await fetch(`${wcUrl}/wp-json/wp/v2/comments`, {
          method: "POST",
          headers: wpHeaders,
          body: JSON.stringify({
            parent: parseInt(reviewId, 10),
            content: reply,
            status: "approved",
            post: productId,
          }),
        });
        data = await res.json() as Record<string, unknown>;
      } else {
        console.log("[WC_REVIEW] Unknown action_type or missing REPLY:", actionType);
        continue;
      }

      if (res!.ok || res!.status === 200 || res!.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_manage_review",
          action_data: { review_id: reviewId, action_type: actionType },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`⭐ Avis ${reviewId} ${actionType}`);
        count++;
      } else {
        const errMsg = (data!.message as string) ?? JSON.stringify(data);
        console.log("[WC_REVIEW] Error:", errMsg);
        await sendTelegram(`⚠️ WC_MANAGE_REVIEW échoué (${actionType} #${reviewId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_REVIEW] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_ORDER — update order status and/or add a note ───────────
// ACTION:WC_UPDATE_ORDER
// ORDER_ID: 500
// STATUS: completed
// NOTE: Order shipped via DHL
// NOTE_CUSTOMER: false
// END_WC_ORDER
async function extractAndExecuteWCUpdateOrder(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_UPDATE_ORDER\s+([\s\S]*?)END_WC_ORDER/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const orderId = field("ORDER_ID");
      if (!orderId) { console.log("[WC_ORDER] Missing ORDER_ID"); continue; }

      const status = field("STATUS");
      const note = field("NOTE");
      const noteCustomerRaw = field("NOTE_CUSTOMER");
      const noteCustomer = noteCustomerRaw?.toLowerCase() === "true";

      let success = false;

      if (status) {
        const res = await fetch(`${wcUrl}/wp-json/wc/v3/orders/${orderId}`, {
          method: "PUT",
          headers: wcHeaders,
          body: JSON.stringify({ status }),
        });
        const data = await res.json() as Record<string, unknown>;
        if (res.ok) {
          success = true;
        } else {
          const errMsg = (data.message as string) ?? JSON.stringify(data);
          console.log("[WC_ORDER] Status update error:", errMsg);
          await sendTelegram(`⚠️ WC_UPDATE_ORDER status échoué (#${orderId}): ${errMsg.slice(0, 150)}`);
          continue;
        }
      }

      if (note) {
        const noteRes = await fetch(`${wcUrl}/wp-json/wc/v3/orders/${orderId}/notes`, {
          method: "POST",
          headers: wcHeaders,
          body: JSON.stringify({ note, customer_note: noteCustomer }),
        });
        const noteData = await noteRes.json() as Record<string, unknown>;
        if (noteRes.ok) {
          success = true;
        } else {
          const errMsg = (noteData.message as string) ?? JSON.stringify(noteData);
          console.log("[WC_ORDER] Note error:", errMsg);
          await sendTelegram(`⚠️ WC_UPDATE_ORDER note échouée (#${orderId}): ${errMsg.slice(0, 150)}`);
        }
      }

      if (success) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_order",
          action_data: { order_id: orderId, status, note_added: !!note },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`📦 Commande #${orderId} → ${status ?? "note ajoutée"}`);
        count++;
      }
    } catch (e) { console.log("[WC_ORDER] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_CREATE_REFUND — create a refund on a WooCommerce order ─────────
// ACTION:WC_CREATE_REFUND
// ORDER_ID: 500
// AMOUNT: 29.99
// REASON: Product not as described
// END_WC_REFUND
async function extractAndExecuteWCCreateRefund(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_CREATE_REFUND\s+([\s\S]*?)END_WC_REFUND/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const orderId = field("ORDER_ID");
      const amountRaw = field("AMOUNT");
      const reason = field("REASON") ?? "";

      if (!orderId || !amountRaw) { console.log("[WC_REFUND] Missing ORDER_ID or AMOUNT"); continue; }

      const amount = parseFloat(amountRaw);
      if (isNaN(amount)) { console.log("[WC_REFUND] Invalid AMOUNT:", amountRaw); continue; }

      const res = await fetch(`${wcUrl}/wp-json/wc/v3/orders/${orderId}/refunds`, {
        method: "POST",
        headers: wcHeaders,
        body: JSON.stringify({ amount: String(amount), reason, api_refund: false }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_create_refund",
          action_data: { order_id: orderId, amount, reason, refund_id: data.id },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`💸 Remboursement $${amount} sur commande #${orderId}: ${reason}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WC_REFUND] Error:", errMsg);
        await sendTelegram(`⚠️ WC_CREATE_REFUND échoué (#${orderId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_REFUND] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_EMAIL_TEMPLATE — update WooCommerce transactional email settings ──
// ACTION:WC_UPDATE_EMAIL_TEMPLATE
// TEMPLATE: customer_completed_order
// SUBJECT: Your order is complete!
// HEADING: Thank you for your purchase
// FOOTER_TEXT: Lucky North Star LLC — All rights reserved
// END_WC_EMAIL
async function extractAndExecuteWCUpdateEmailTemplate(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_UPDATE_EMAIL_TEMPLATE\s+([\s\S]*?)END_WC_EMAIL/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  const validTemplates = new Set([
    "customer_completed_order", "customer_new_account",
    "customer_processing_order", "customer_on_hold_order",
    "customer_invoice", "customer_refunded_order",
  ]);

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const template = field("TEMPLATE");
      if (!template || !validTemplates.has(template)) {
        console.log("[WC_EMAIL] Invalid or missing TEMPLATE:", template);
        continue;
      }

      const subject = field("SUBJECT");
      const heading = field("HEADING");
      const footerText = field("FOOTER_TEXT");

      const updates: Array<{ settingKey: string; value: string }> = [];
      if (subject) updates.push({ settingKey: "subject", value: subject });
      if (heading) updates.push({ settingKey: "heading", value: heading });
      if (footerText) updates.push({ settingKey: "additional_content", value: footerText });

      if (updates.length === 0) { console.log("[WC_EMAIL] No fields to update"); continue; }

      let allOk = true;
      for (const { settingKey, value } of updates) {
        const res = await fetch(
          `${wcUrl}/wp-json/wc/v3/settings/email_${template}/${settingKey}`,
          {
            method: "PUT",
            headers: wcHeaders,
            body: JSON.stringify({ value }),
          }
        );
        if (!res.ok) {
          const data = await res.json() as Record<string, unknown>;
          console.log(`[WC_EMAIL] Error updating ${settingKey}:`, data.message ?? res.status);
          allOk = false;
        }
      }

      if (allOk) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_email_template",
          action_data: { template, fields_updated: updates.map(u => u.settingKey) },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`📧 Email WC "${template}" mis à jour`);
        count++;
      } else {
        await sendTelegram(`⚠️ WC_UPDATE_EMAIL_TEMPLATE "${template}": certains champs ont échoué`);
      }
    } catch (e) { console.log("[WC_EMAIL] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_SHIPPING — configure shipping zones and methods ──────────
// ACTION:WC_UPDATE_SHIPPING
// ZONE_NAME: France
// METHOD: flat_rate
// COST: 5.99
// FREE_THRESHOLD: 50
// END_WC_SHIPPING
async function extractAndExecuteWCUpdateShipping(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_UPDATE_SHIPPING\s+([\s\S]*?)END_WC_SHIPPING/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
  const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
  const wcUrl = Deno.env.get("WORDPRESS_URL") ?? "";
  const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
  const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const zoneName = field("ZONE_NAME");
      const method = field("METHOD")?.toLowerCase();
      const cost = field("COST");
      const freeThreshold = field("FREE_THRESHOLD");

      if (!zoneName || !method) { console.log("[WC_SHIPPING] Missing ZONE_NAME or METHOD"); continue; }

      // Step 1: find or create zone
      const zonesRes = await fetch(`${wcUrl}/wp-json/wc/v3/shipping/zones`, { headers: wcHeaders });
      const zones = await zonesRes.json() as Array<{ id: number; name: string }>;
      let zoneId: number | null = null;

      const isEverywhere = zoneName.toLowerCase() === "everywhere";
      if (isEverywhere) {
        // Zone 0 is the "Rest of the World" / everywhere zone in WC
        zoneId = 0;
      } else {
        const existingZone = zones.find(z => z.name.toLowerCase() === zoneName.toLowerCase());
        if (existingZone) {
          zoneId = existingZone.id;
        } else {
          const createRes = await fetch(`${wcUrl}/wp-json/wc/v3/shipping/zones`, {
            method: "POST",
            headers: wcHeaders,
            body: JSON.stringify({ name: zoneName }),
          });
          const newZone = await createRes.json() as { id: number; name: string };
          zoneId = newZone.id;
        }
      }

      // Step 2: add method to zone
      const methodRes = await fetch(`${wcUrl}/wp-json/wc/v3/shipping/zones/${zoneId}/methods`, {
        method: "POST",
        headers: wcHeaders,
        body: JSON.stringify({ method_id: method }),
      });
      const methodData = await methodRes.json() as { instance_id?: number; message?: string };

      if (!methodData.instance_id) {
        console.log("[WC_SHIPPING] Failed to add method:", methodData.message);
        await sendTelegram(`⚠️ WC_UPDATE_SHIPPING: méthode "${method}" non ajoutée à "${zoneName}"`);
        continue;
      }

      const instanceId = methodData.instance_id;

      // Step 3: set cost for flat_rate
      if (method === "flat_rate" && cost) {
        await fetch(
          `${wcUrl}/wp-json/wc/v3/shipping/zones/${zoneId}/methods/${instanceId}/settings/cost`,
          {
            method: "PUT",
            headers: wcHeaders,
            body: JSON.stringify({ value: cost }),
          }
        );
      }

      // Step 4: set free threshold for free_shipping
      if (method === "free_shipping" && freeThreshold) {
        await fetch(
          `${wcUrl}/wp-json/wc/v3/shipping/zones/${zoneId}/methods/${instanceId}/settings/min_amount`,
          {
            method: "PUT",
            headers: wcHeaders,
            body: JSON.stringify({ value: freeThreshold }),
          }
        );
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wc_update_shipping",
        action_data: { zone_name: zoneName, zone_id: zoneId, method, instance_id: instanceId, cost, free_threshold: freeThreshold },
        status: "success", cost_usd: 0,
      });
      await sendTelegram(`🚚 Zone "${zoneName}" → ${method} configuré`);
      count++;
    } catch (e) { console.log("[WC_SHIPPING] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_UPDATE_MENU — add or remove menu items in a WordPress menu ─────
// ACTION:WP_UPDATE_MENU
// SITE: realbizcourses
// MENU_SLUG: primary
// ACTION_TYPE: add
// ITEM_TITLE: Contact Us
// ITEM_URL: https://realbizcourses.com/contact
// ITEM_ORDER: 5
// END_WP_MENU
async function extractAndExecuteWPUpdateMenu(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_UPDATE_MENU\s+([\s\S]*?)END_WP_MENU/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const menuSlug = field("MENU_SLUG");
      const actionType = field("ACTION_TYPE")?.toLowerCase();

      if (!menuSlug || !actionType) { console.log("[WP_MENU] Missing MENU_SLUG or ACTION_TYPE"); continue; }

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      // Find menu by slug
      const menusRes = await fetch(`${url}/wp-json/wp/v2/menus?per_page=100`, { headers: wpHeaders });
      const menus = await menusRes.json() as Array<{ id: number; slug: string; name: string }>;
      const menu = menus.find(mn => mn.slug === menuSlug || mn.name.toLowerCase() === menuSlug.toLowerCase());

      if (!menu) {
        console.log("[WP_MENU] Menu not found:", menuSlug);
        await sendTelegram(`⚠️ WP_UPDATE_MENU: menu "${menuSlug}" introuvable sur ${site}`);
        continue;
      }

      let res: Response;
      let data: Record<string, unknown>;

      if (actionType === "add") {
        const itemTitle = field("ITEM_TITLE") ?? "";
        const itemUrl = field("ITEM_URL") ?? "";
        const itemOrderRaw = field("ITEM_ORDER");
        const menuOrder = itemOrderRaw ? parseInt(itemOrderRaw, 10) : 99;

        res = await fetch(`${url}/wp-json/wp/v2/menu-items`, {
          method: "POST",
          headers: wpHeaders,
          body: JSON.stringify({
            title: itemTitle,
            url: itemUrl,
            menus: [menu.id],
            menu_order: menuOrder,
            type: "custom",
            status: "publish",
          }),
        });
        data = await res.json() as Record<string, unknown>;

        if (res.ok || res.status === 201) {
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: "wp_update_menu",
            action_data: { site, menu_slug: menuSlug, action_type: actionType, item_title: itemTitle, item_url: itemUrl },
            status: "success", cost_usd: 0,
          });
          await sendTelegram(`🧭 Menu "${menuSlug}" sur ${site}: ${actionType} "${itemTitle}"`);
          count++;
        } else {
          const errMsg = (data.message as string) ?? JSON.stringify(data);
          console.log("[WP_MENU] Add error:", errMsg);
          await sendTelegram(`⚠️ WP_UPDATE_MENU add échoué sur ${site}: ${errMsg.slice(0, 150)}`);
        }
      } else if (actionType === "remove") {
        const itemId = field("ITEM_ID");
        if (!itemId) { console.log("[WP_MENU] Missing ITEM_ID for remove"); continue; }

        res = await fetch(`${url}/wp-json/wp/v2/menu-items/${itemId}`, {
          method: "DELETE",
          headers: wpHeaders,
        });
        data = await res.json() as Record<string, unknown>;

        if (res.ok) {
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: "wp_update_menu",
            action_data: { site, menu_slug: menuSlug, action_type: actionType, item_id: itemId },
            status: "success", cost_usd: 0,
          });
          await sendTelegram(`🧭 Menu "${menuSlug}" sur ${site}: ${actionType} item #${itemId}`);
          count++;
        } else {
          const errMsg = (data.message as string) ?? JSON.stringify(data);
          console.log("[WP_MENU] Remove error:", errMsg);
          await sendTelegram(`⚠️ WP_UPDATE_MENU remove échoué sur ${site}: ${errMsg.slice(0, 150)}`);
        }
      } else {
        console.log("[WP_MENU] Unknown ACTION_TYPE:", actionType);
      }
    } catch (e) { console.log("[WP_MENU] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_SET_SEO_META — set Rank Math + Yoast SEO meta on any post/page/product ──
// ACTION:WP_SET_SEO_META
// SITE: realbizcourses
// POST_ID: 99
// META_TITLE: Best Online Business Course | RealBizCourses
// META_DESCRIPTION: Learn how to build a real business online. Enroll today.
// FOCUS_KEYWORD: online business course
// OG_TITLE: Start Your Business Journey
// OG_DESCRIPTION: Join thousands of entrepreneurs in our proven program.
// END_WP_SEO
async function extractAndExecuteWPSetSEOMeta(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_SET_SEO_META\s+([\s\S]*?)END_WP_SEO/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const postId = field("POST_ID");
      if (!postId) { console.log("[WP_SEO] Missing POST_ID"); continue; }

      const metaTitle = field("META_TITLE");
      const metaDescription = field("META_DESCRIPTION");
      const focusKeyword = field("FOCUS_KEYWORD");
      const ogTitle = field("OG_TITLE");
      const ogDescription = field("OG_DESCRIPTION");

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      // Build WP meta object (for posts/pages)
      const meta: Record<string, string> = {};
      if (metaTitle) {
        meta.rank_math_title = metaTitle;
        meta._yoast_wpseo_title = metaTitle;
      }
      if (metaDescription) {
        meta.rank_math_description = metaDescription;
        meta._yoast_wpseo_metadesc = metaDescription;
      }
      if (focusKeyword) {
        meta.rank_math_focus_keyword = focusKeyword;
        meta._yoast_wpseo_focuskw = focusKeyword;
      }
      if (ogTitle) meta.rank_math_facebook_title = ogTitle;
      if (ogDescription) meta.rank_math_facebook_description = ogDescription;

      // Build WC meta_data array (for products)
      const wcMetaData: Array<{ key: string; value: string }> = Object.entries(meta).map(
        ([key, value]) => ({ key, value })
      );

      let success = false;

      // Try WP post first
      const postRes = await fetch(`${url}/wp-json/wp/v2/posts/${postId}`, {
        method: "POST",
        headers: wpHeaders,
        body: JSON.stringify({ meta }),
      });

      if (postRes.ok) {
        success = true;
      } else if (postRes.status === 404) {
        // Try page
        const pageRes = await fetch(`${url}/wp-json/wp/v2/pages/${postId}`, {
          method: "POST",
          headers: wpHeaders,
          body: JSON.stringify({ meta }),
        });
        if (pageRes.ok) {
          success = true;
        } else {
          // Try WC product
          const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
          const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
          const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
          const productRes = await fetch(`${url}/wp-json/wc/v3/products/${postId}`, {
            method: "PUT",
            headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
            body: JSON.stringify({ meta_data: wcMetaData }),
          });
          if (productRes.ok) success = true;
        }
      }

      if (success) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_set_seo_meta",
          action_data: { site, post_id: postId, meta_title: metaTitle, focus_keyword: focusKeyword },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔍 SEO meta défini sur ${site} post ${postId}: "${(metaTitle ?? "").slice(0, 40)}..."`);
        count++;
      } else {
        console.log("[WP_SEO] Could not update post, page, or product with id:", postId);
        await sendTelegram(`⚠️ WP_SET_SEO_META: post #${postId} introuvable sur ${site}`);
      }
    } catch (e) { console.log("[WP_SEO] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_CATEGORY — create a post category, product category, or tag ──
// ACTION:WP_CREATE_CATEGORY
// SITE: realbizcourses
// NAME: Online Marketing
// DESCRIPTION: All things related to online marketing strategies
// PARENT: 0
// TYPE: post
// END_WP_CATEGORY
async function extractAndExecuteWPCreateCategory(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_CREATE_CATEGORY\s+([\s\S]*?)END_WP_CATEGORY/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const name = field("NAME");
      const description = field("DESCRIPTION") ?? "";
      const parentRaw = field("PARENT");
      const parent = parentRaw ? parseInt(parentRaw, 10) : 0;
      const type = field("TYPE")?.toLowerCase() ?? "post";

      if (!name) { console.log("[WP_CATEGORY] Missing NAME"); continue; }

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      let endpoint: string;
      let body: Record<string, unknown>;

      if (type === "product") {
        const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
        const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
        const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
        const wcHeaders = { "Authorization": wcAuth, "Content-Type": "application/json" };
        endpoint = `${url}/wp-json/wc/v3/products/categories`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: wcHeaders,
          body: JSON.stringify({ name, description, parent }),
        });
        const data = await res.json() as Record<string, unknown>;
        if (res.ok || res.status === 201) {
          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: "wp_create_category",
            action_data: { site, name, type, category_id: data.id },
            status: "success", cost_usd: 0,
          });
          await sendTelegram(`🏷️ Catégorie "${name}" créée sur ${site}`);
          count++;
        } else {
          const errMsg = (data.message as string) ?? JSON.stringify(data);
          console.log("[WP_CATEGORY] Product cat error:", errMsg);
          await sendTelegram(`⚠️ WP_CREATE_CATEGORY produit "${name}" échoué sur ${site}: ${errMsg.slice(0, 150)}`);
        }
        continue;
      } else if (type === "tag") {
        endpoint = `${url}/wp-json/wp/v2/tags`;
        body = { name, description };
      } else {
        endpoint = `${url}/wp-json/wp/v2/categories`;
        body = { name, description, parent };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: wpHeaders,
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_create_category",
          action_data: { site, name, type, category_id: data.id },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🏷️ Catégorie "${name}" créée sur ${site}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WP_CATEGORY] Error:", errMsg);
        await sendTelegram(`⚠️ WP_CREATE_CATEGORY "${name}" échoué sur ${site}: ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WP_CATEGORY] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_MODERATE_COMMENT — approve, trash, spam, or reply to a comment ──
// ACTION:WP_MODERATE_COMMENT
// SITE: realbizcourses
// COMMENT_ID: 77
// ACTION_TYPE: approve
// REPLY: Thank you for your comment!
// END_WP_COMMENT
async function extractAndExecuteWPModerateComment(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_MODERATE_COMMENT\s+([\s\S]*?)END_WP_COMMENT/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const commentId = field("COMMENT_ID");
      const actionType = field("ACTION_TYPE")?.toLowerCase();
      const reply = field("REPLY");

      if (!commentId || !actionType) { console.log("[WP_COMMENT] Missing COMMENT_ID or ACTION_TYPE"); continue; }

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      let res: Response;
      let data: Record<string, unknown>;

      if (actionType === "approve") {
        res = await fetch(`${url}/wp-json/wp/v2/comments/${commentId}`, {
          method: "PUT",
          headers: wpHeaders,
          body: JSON.stringify({ status: "approved" }),
        });
        data = await res.json() as Record<string, unknown>;
      } else if (actionType === "trash") {
        res = await fetch(`${url}/wp-json/wp/v2/comments/${commentId}`, {
          method: "DELETE",
          headers: wpHeaders,
        });
        data = await res.json() as Record<string, unknown>;
      } else if (actionType === "spam") {
        res = await fetch(`${url}/wp-json/wp/v2/comments/${commentId}`, {
          method: "PUT",
          headers: wpHeaders,
          body: JSON.stringify({ status: "spam" }),
        });
        data = await res.json() as Record<string, unknown>;
      } else if (actionType === "reply" && reply) {
        // Get the comment to find its post id
        const getRes = await fetch(`${url}/wp-json/wp/v2/comments/${commentId}`, { headers: wpHeaders });
        const commentData = await getRes.json() as Record<string, unknown>;
        const postId = commentData.post;

        res = await fetch(`${url}/wp-json/wp/v2/comments`, {
          method: "POST",
          headers: wpHeaders,
          body: JSON.stringify({
            parent: parseInt(commentId, 10),
            content: reply,
            post: postId,
            status: "approved",
          }),
        });
        data = await res.json() as Record<string, unknown>;
      } else {
        console.log("[WP_COMMENT] Unknown ACTION_TYPE or missing REPLY:", actionType);
        continue;
      }

      if (res!.ok || res!.status === 200 || res!.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_moderate_comment",
          action_data: { site, comment_id: commentId, action_type: actionType },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`💬 Commentaire ${commentId} ${actionType} sur ${site}`);
        count++;
      } else {
        const errMsg = (data!.message as string) ?? JSON.stringify(data);
        console.log("[WP_COMMENT] Error:", errMsg);
        await sendTelegram(`⚠️ WP_MODERATE_COMMENT échoué (${actionType} #${commentId}) sur ${site}: ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WP_COMMENT] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_REDIRECT — create URL redirect via Redirection plugin ───
// ACTION:WP_CREATE_REDIRECT
// SITE: realbizcourses
// FROM: /old-course-page
// TO: https://realbizcourses.com/new-course
// TYPE: 301
// END_WP_REDIRECT
async function extractAndExecuteWPCreateRedirect(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_CREATE_REDIRECT\s+([\s\S]*?)END_WP_REDIRECT/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const from = field("FROM");
      const to = field("TO");
      const type = field("TYPE") ?? "301";

      if (!from || !to) { console.log("[WP_REDIRECT] Missing FROM or TO"); continue; }

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      const res = await fetch(`${url}/wp-json/redirection/v1/redirect`, {
        method: "POST",
        headers: wpHeaders,
        body: JSON.stringify({
          url: from,
          action_type: "url",
          action_code: parseInt(type, 10),
          action_data: { url: to },
          status: "enabled",
        }),
      });

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_create_redirect",
          action_data: { site, from, to, type },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`↪️ Redirect ${type}: ${from} → ${to} sur ${site}`);
        count++;
      } else {
        const data = await res.json() as Record<string, unknown>;
        const errMsg = (data.message as string) ?? `HTTP ${res.status}`;
        console.log("[WP_REDIRECT] Error (plugin possibly not installed):", errMsg);
        await sendTelegram(
          `⚠️ WP_CREATE_REDIRECT échoué sur ${site}: ${errMsg.slice(0, 120)}\n` +
          `💡 Vérifiez que le plugin "Redirection" est installé et activé.`
        );
      }
    } catch (e) { console.log("[WP_REDIRECT] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_SCHEDULE_POST — schedule a WordPress post for future publication ──
// ACTION:WP_SCHEDULE_POST
// SITE: realbizcourses
// TITLE: 5 Ways to Grow Your Business in 2026
// CONTENT: <p>Content goes here...</p>
// DATE: 2026-05-15T10:00:00
// EXCERPT: A quick overview of the 5 best strategies.
// END_WP_SCHEDULE
async function extractAndExecuteWPSchedulePost(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_SCHEDULE_POST\s+([\s\S]*?)END_WP_SCHEDULE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`${name}:\\s*(.+)`, "i"))?.[1]?.trim();
      // For multi-line CONTENT, capture everything between CONTENT: and the next known field or end marker
      const contentMatch = block.match(/CONTENT:\s*([\s\S]*?)(?=\n(?:DATE|EXCERPT|END_WP_SCHEDULE):|$)/i);

      const site = field("SITE") ?? "realbizcourses";
      const title = field("TITLE");
      const date = field("DATE");
      const excerpt = field("EXCERPT") ?? "";
      const content = contentMatch?.[1]?.trim() ?? field("CONTENT") ?? "";

      if (!title || !date) { console.log("[WP_SCHEDULE] Missing TITLE or DATE"); continue; }

      const { auth, url } = wpAuthHeader(site);
      const wpHeaders = { "Authorization": auth, "Content-Type": "application/json" };

      const res = await fetch(`${url}/wp-json/wp/v2/posts`, {
        method: "POST",
        headers: wpHeaders,
        body: JSON.stringify({
          title,
          content,
          excerpt,
          date,
          status: "future",
        }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_schedule_post",
          action_data: { site, title, date, post_id: data.id, post_link: data.link },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`⏰ Article programmé sur ${site}: "${title}" pour le ${date}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WP_SCHEDULE] Error:", errMsg);
        await sendTelegram(`⚠️ WP_SCHEDULE_POST échoué sur ${site} ("${title}"): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WP_SCHEDULE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_SET_CURRENCY_PRICE ─────────────────────────────────────────────
// Sets multi-currency prices on a WooCommerce product via product meta.
// Compatible with CURCY by VillaTheme, FOX Currency Switcher, and most
// multi-currency plugins that store prices as product meta fields.
//
// ACTION:WC_SET_CURRENCY_PRICE
// SITE: realbizcourses
// PRODUCT_ID: 123
// EUR: 49.99
// EUR_SALE: 39.99
// GBP: 42.99
// GBP_SALE: 35.00
// CAD: 67.99
// END_CURRENCY_PRICE
async function extractAndExecuteWCSetCurrencyPrice(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_SET_CURRENCY_PRICE\s+([\s\S]*?)END_CURRENCY_PRICE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const productId = field("PRODUCT_ID");
      if (!productId) { console.log("[WC_CURRENCY_PRICE] Missing PRODUCT_ID"); continue; }

      const wpUrl = site === "marcusvance"
        ? (Deno.env.get("MARCUS_WP_URL") ?? "")
        : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance"
        ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "")
        : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance"
        ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "")
        : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      // Build meta_data array — tries CURCY format first (most popular free plugin)
      const currencies = ["EUR", "GBP", "CAD", "AUD", "CHF", "JPY", "CNY", "BRL", "MXN", "INR"];
      const metaData: Array<{ key: string; value: string }> = [];
      const pricesSet: string[] = [];

      for (const currency of currencies) {
        const regular = field(currency);
        const sale = field(`${currency}_SALE`);
        if (regular) {
          // CURCY by VillaTheme format
          metaData.push({ key: `_woo_multi_currency_price_${currency}`, value: regular });
          metaData.push({ key: `_woo_multi_currency_regular_price_${currency}`, value: regular });
          // FOX Currency Switcher format (fallback)
          metaData.push({ key: `_price_${currency.toLowerCase()}`, value: regular });
          pricesSet.push(`${currency}=${regular}`);
        }
        if (sale) {
          metaData.push({ key: `_woo_multi_currency_sale_price_${currency}`, value: sale });
          metaData.push({ key: `_sale_price_${currency.toLowerCase()}`, value: sale });
          pricesSet.push(`${currency}_sale=${sale}`);
        }
      }

      if (metaData.length === 0) { console.log("[WC_CURRENCY_PRICE] No currencies found in block"); continue; }

      const res = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}`, {
        method: "PUT",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ meta_data: metaData }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_set_currency_price",
          action_data: { site, product_id: productId, prices: pricesSet },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`💱 Prix multi-devises mis à jour sur ${site} (produit #${productId}): ${pricesSet.join(", ")}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WC_CURRENCY_PRICE] Error:", errMsg);
        await sendTelegram(`⚠️ WC_SET_CURRENCY_PRICE échoué (produit #${productId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_CURRENCY_PRICE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_TRANSLATE_CONTENT ───────────────────────────────────────────────
// Creates or updates a translated version of a post/page/product.
// Supports WPML, Polylang, and TranslatePress (via REST API or post meta).
//
// ACTION:WP_TRANSLATE_CONTENT
// SITE: realbizcourses
// ORIGINAL_ID: 123
// LANGUAGE: fr
// TITLE: Mon titre en français
// SLUG: mon-titre-francais
// CONTENT: Contenu traduit ici...
// EXCERPT: Résumé court
// END_TRANSLATE
async function extractAndExecuteWPTranslateContent(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_TRANSLATE_CONTENT\s+([\s\S]*?)END_TRANSLATE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();
      const contentMatch = block.match(/^CONTENT:\s*([\s\S]*?)(?=\n(?:EXCERPT|SLUG|END_TRANSLATE):|$)/im);

      const site = field("SITE") ?? "realbizcourses";
      const originalId = field("ORIGINAL_ID");
      const language = field("LANGUAGE") ?? "fr";
      const title = field("TITLE");
      const slug = field("SLUG");
      const content = contentMatch?.[1]?.trim() ?? field("CONTENT") ?? "";
      const excerpt = field("EXCERPT") ?? "";

      if (!title) { console.log("[WP_TRANSLATE] Missing TITLE"); continue; }

      const wpUrl = site === "marcusvance"
        ? (Deno.env.get("MARCUS_WP_URL") ?? "")
        : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      // Strategy 1: Try WPML REST API (premium plugin)
      let translated = false;
      if (originalId) {
        try {
          const wpmlRes = await fetch(`${wpUrl}/wp-json/wpml/v1/post`, {
            method: "POST",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({
              id: parseInt(originalId),
              lang: language,
              title,
              content,
              excerpt,
              slug,
            }),
          });
          if (wpmlRes.ok || wpmlRes.status === 201) {
            const wpmlData = await wpmlRes.json() as Record<string, unknown>;
            await supabase.from("audit_log").insert({
              agent_id: agentId, session_id: sessionId,
              action_type: "wp_translate_content",
              action_data: { site, original_id: originalId, language, method: "wpml", post_id: wpmlData.id },
              status: "success", cost_usd: 0,
            });
            await sendTelegram(`🌐 Traduction WPML créée sur ${site}: "${title}" (${language.toUpperCase()})`);
            translated = true;
            count++;
          }
        } catch (_) { /* WPML not available, try next */ }
      }

      // Strategy 2: Create post with lang query param (Polylang REST extension)
      if (!translated) {
        const postBody: Record<string, unknown> = {
          title,
          content,
          excerpt,
          status: "publish",
        };
        if (slug) postBody.slug = `${slug}-${language}`;

        const polylangRes = await fetch(`${wpUrl}/wp-json/wp/v2/posts?lang=${language}`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify(postBody),
        });

        if (polylangRes.ok || polylangRes.status === 201) {
          const postData = await polylangRes.json() as Record<string, unknown>;

          // Link to original via meta (Polylang uses pll_post_translations)
          if (originalId) {
            await fetch(`${wpUrl}/wp-json/wp/v2/posts/${postData.id}`, {
              method: "PUT",
              headers: { "Authorization": auth, "Content-Type": "application/json" },
              body: JSON.stringify({
                meta: {
                  _pll_translated_post: originalId,
                  _translation_language: language,
                  _original_post_id: originalId,
                },
              }),
            });
          }

          await supabase.from("audit_log").insert({
            agent_id: agentId, session_id: sessionId,
            action_type: "wp_translate_content",
            action_data: { site, original_id: originalId, language, method: "polylang_fallback", post_id: postData.id },
            status: "success", cost_usd: 0,
          });
          await sendTelegram(`🌐 Post traduit créé sur ${site}: "${title}" (${language.toUpperCase()}) ID:${postData.id}`);
          count++;
        } else {
          const errData = await polylangRes.json() as Record<string, unknown>;
          const errMsg = (errData.message as string) ?? JSON.stringify(errData);
          console.log("[WP_TRANSLATE] Both WPML and Polylang failed:", errMsg);
          await sendTelegram(`⚠️ WP_TRANSLATE_CONTENT échoué sur ${site} ("${title}"): ${errMsg.slice(0, 150)}`);
        }
      }
    } catch (e) { console.log("[WP_TRANSLATE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_CREATE_VARIATION ────────────────────────────────────────────────
// Creates a product variation (e.g. Basique/Pro/VIP tiers, sizes, etc.)
//
// ACTION:WC_CREATE_VARIATION
// SITE: realbizcourses
// PRODUCT_ID: 123
// ATTRIBUTES: pa_level=pro
// REGULAR_PRICE: 99.99
// SALE_PRICE: 79.99
// STOCK: -1
// VIRTUAL: true
// DOWNLOADABLE: true
// SKU: COURSE-123-PRO
// END_WC_VARIATION
async function extractAndExecuteWCCreateVariation(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_CREATE_VARIATION\s+([\s\S]*?)END_WC_VARIATION/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const productId = field("PRODUCT_ID");
      if (!productId) { console.log("[WC_VARIATION] Missing PRODUCT_ID"); continue; }

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      // Parse attributes — format: "pa_level=pro" or "pa_size=large,pa_color=red"
      const attributesRaw = field("ATTRIBUTES") ?? "";
      const attributes = attributesRaw.split(",").map(a => {
        const [key, ...valParts] = a.trim().split("=");
        return { id: 0, name: key.trim(), option: valParts.join("=").trim() };
      }).filter(a => a.name && a.option);

      const body: Record<string, unknown> = { attributes };
      const regularPrice = field("REGULAR_PRICE");
      if (regularPrice) body.regular_price = regularPrice;
      const salePrice = field("SALE_PRICE");
      if (salePrice) body.sale_price = salePrice;
      const sku = field("SKU");
      if (sku) body.sku = sku;
      const stockRaw = field("STOCK");
      if (stockRaw) {
        const stockNum = parseInt(stockRaw);
        body.manage_stock = stockNum !== -1;
        if (stockNum !== -1) body.stock_quantity = stockNum;
      }
      const virtual = field("VIRTUAL");
      if (virtual) body.virtual = virtual.toLowerCase() === "true";
      const downloadable = field("DOWNLOADABLE");
      if (downloadable) body.downloadable = downloadable.toLowerCase() === "true";

      const res = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}/variations`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_create_variation",
          action_data: { site, product_id: productId, variation_id: data.id, attributes, regular_price: regularPrice },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔀 Variation créée sur ${site} (produit #${productId}): ${attributesRaw} — ${regularPrice}$`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        console.log("[WC_VARIATION] Error:", errMsg);
        await sendTelegram(`⚠️ WC_CREATE_VARIATION échoué (#${productId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_VARIATION] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_BULK_UPDATE_PRODUCTS ────────────────────────────────────────────
// Updates multiple products in one action using WC batch API.
//
// ACTION:WC_BULK_UPDATE_PRODUCTS
// SITE: realbizcourses
// IDS: 101,102,103,104
// STATUS: publish
// REGULAR_PRICE: 49.99
// SALE_PRICE: 39.99
// MANAGE_STOCK: false
// END_BULK_UPDATE
async function extractAndExecuteWCBulkUpdateProducts(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_BULK_UPDATE_PRODUCTS\s+([\s\S]*?)END_BULK_UPDATE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const idsRaw = field("IDS");
      if (!idsRaw) { console.log("[BULK_UPDATE] Missing IDS"); continue; }

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const ids = idsRaw.split(",").map(id => id.trim()).filter(Boolean);
      const patch: Record<string, unknown> = {};
      const status = field("STATUS"); if (status) patch.status = status;
      const regularPrice = field("REGULAR_PRICE"); if (regularPrice) patch.regular_price = regularPrice;
      const salePrice = field("SALE_PRICE"); if (salePrice) patch.sale_price = salePrice;
      const manageStock = field("MANAGE_STOCK"); if (manageStock) patch.manage_stock = manageStock.toLowerCase() === "true";
      const stockStatus = field("STOCK_STATUS"); if (stockStatus) patch.stock_status = stockStatus;
      const taxStatus = field("TAX_STATUS"); if (taxStatus) patch.tax_status = taxStatus;
      const featured = field("FEATURED"); if (featured) patch.featured = featured.toLowerCase() === "true";

      // WC batch endpoint supports up to 100 items per request
      const BATCH_SIZE = 100;
      let totalUpdated = 0;

      for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        const batchIds = ids.slice(i, i + BATCH_SIZE);
        const updateItems = batchIds.map(id => ({ id: parseInt(id), ...patch }));
        const res = await fetch(`${wpUrl}/wp-json/wc/v3/products/batch`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ update: updateItems }),
        });
        const data = await res.json() as Record<string, unknown>;
        if (res.ok) {
          const updated = (data.update as unknown[])?.length ?? batchIds.length;
          totalUpdated += updated;
        } else {
          const errMsg = (data.message as string) ?? JSON.stringify(data);
          console.log("[BULK_UPDATE] Batch error:", errMsg);
        }
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wc_bulk_update_products",
        action_data: { site, total_ids: ids.length, total_updated: totalUpdated, patch },
        status: "success", cost_usd: 0,
      });
      await sendTelegram(`📦 Bulk update sur ${site}: ${totalUpdated}/${ids.length} produits mis à jour (${Object.keys(patch).join(", ")})`);
      count += totalUpdated;
    } catch (e) { console.log("[BULK_UPDATE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_GET_ABANDONED_CARTS ─────────────────────────────────────────────
// Fetches pending/failed orders (= abandoned carts) and optionally queues
// recovery emails via the existing email system.
//
// ACTION:WC_GET_ABANDONED_CARTS
// SITE: realbizcourses
// HOURS_AGO: 24
// SEND_RECOVERY_EMAIL: true
// END_ABANDONED_CARTS
async function extractAndExecuteWCGetAbandonedCarts(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_GET_ABANDONED_CARTS\s+([\s\S]*?)END_ABANDONED_CARTS/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const hoursAgo = parseInt(field("HOURS_AGO") ?? "24");
      const sendRecovery = (field("SEND_RECOVERY_EMAIL") ?? "false").toLowerCase() === "true";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const afterDate = new Date(Date.now() - hoursAgo * 3600 * 1000).toISOString();
      const res = await fetch(
        `${wpUrl}/wp-json/wc/v3/orders?status=pending,failed,cancelled&after=${afterDate}&per_page=50&orderby=date&order=desc`,
        { headers: { "Authorization": auth } }
      );

      if (!res.ok) { console.log("[ABANDONED_CARTS] Fetch error:", res.status); continue; }
      const orders = await res.json() as Array<Record<string, unknown>>;

      const abandoned = orders.filter(o => {
        const billing = o.billing as Record<string, unknown>;
        return billing?.email && o.total && parseFloat(o.total as string) > 0;
      });

      // Save to Supabase for tracking
      if (abandoned.length > 0) {
        const rows = abandoned.map(o => ({
          agent_id: agentId, session_id: sessionId,
          action_type: "abandoned_cart_detected",
          action_data: {
            site,
            order_id: o.id,
            email: (o.billing as Record<string, unknown>)?.email,
            total: o.total,
            status: o.status,
            date: o.date_created,
            items_count: (o.line_items as unknown[])?.length ?? 0,
          },
          status: "success", cost_usd: 0,
        }));
        await supabase.from("audit_log").insert(rows);
      }

      // Queue recovery emails if requested
      if (sendRecovery && abandoned.length > 0) {
        const sendGridKey = Deno.env.get("SENDGRID_API_KEY") ?? "";
        const fromEmail = Deno.env.get("SENDGRID_FROM_EMAIL") ?? "hello@realbizcourses.com";
        let emailsSent = 0;

        for (const order of abandoned.slice(0, 10)) {
          const billing = order.billing as Record<string, unknown>;
          const email = billing?.email as string;
          const firstName = (billing?.first_name as string) ?? "there";
          if (!email) continue;

          const emailRes = await fetch("https://api.sendgrid.com/v3/mail/send", {
            method: "POST",
            headers: { "Authorization": `Bearer ${sendGridKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              personalizations: [{ to: [{ email, name: firstName }] }],
              from: { email: fromEmail, name: "RealBizCourses" },
              subject: `${firstName}, you left something behind! 🛒`,
              content: [{
                type: "text/html",
                value: `<p>Hi ${firstName},</p><p>You started an order (#${order.id}) but didn't complete it. Your cart total was <strong>$${order.total}</strong>.</p><p><a href="https://realbizcourses.com/checkout/order-pay/${order.id}/?pay_for_order=true&key=${order.order_key}" style="background:#007cba;color:white;padding:12px 24px;text-decoration:none;border-radius:4px;">Complete Your Order</a></p><p>This link expires in 48 hours.</p>`,
              }],
            }),
          });
          if (emailRes.status === 202) emailsSent++;
        }
        await sendTelegram(`🛒 Paniers abandonnés sur ${site}: ${abandoned.length} détectés, ${emailsSent} emails de récupération envoyés`);
      } else {
        await sendTelegram(`🛒 Paniers abandonnés sur ${site} (${hoursAgo}h): ${abandoned.length} trouvés — Total potentiel: $${abandoned.reduce((s, o) => s + parseFloat(o.total as string ?? "0"), 0).toFixed(2)}`);
      }
      count += abandoned.length;
    } catch (e) { console.log("[ABANDONED_CARTS] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_SET_STOCK ───────────────────────────────────────────────────────
// Updates stock quantity and status for a product or variation.
//
// ACTION:WC_SET_STOCK
// SITE: realbizcourses
// PRODUCT_ID: 123
// VARIATION_ID: 456
// STOCK: 50
// STATUS: instock
// END_STOCK
async function extractAndExecuteWCSetStock(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_SET_STOCK\s+([\s\S]*?)END_STOCK/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const productId = field("PRODUCT_ID");
      if (!productId) { console.log("[SET_STOCK] Missing PRODUCT_ID"); continue; }
      const variationId = field("VARIATION_ID");
      const stock = field("STOCK");
      const status = field("STATUS") ?? "instock";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const endpoint = variationId
        ? `${wpUrl}/wp-json/wc/v3/products/${productId}/variations/${variationId}`
        : `${wpUrl}/wp-json/wc/v3/products/${productId}`;

      const body: Record<string, unknown> = { stock_status: status };
      if (stock !== undefined) {
        const stockNum = parseInt(stock);
        body.manage_stock = stockNum >= 0;
        if (stockNum >= 0) body.stock_quantity = stockNum;
      }

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_set_stock",
          action_data: { site, product_id: productId, variation_id: variationId, stock, status },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`📦 Stock mis à jour sur ${site}: produit #${productId}${variationId ? ` var #${variationId}` : ""} → ${stock ?? "N/A"} unités (${status})`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        await sendTelegram(`⚠️ WC_SET_STOCK échoué (#${productId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[SET_STOCK] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_UPDATE_DOWNLOAD ─────────────────────────────────────────────────
// Manages downloadable files attached to a digital product.
//
// ACTION:WC_UPDATE_DOWNLOAD
// SITE: realbizcourses
// PRODUCT_ID: 123
// DOWNLOAD_NAME: Cours Complet PDF
// DOWNLOAD_URL: https://example.com/files/cours.pdf
// DOWNLOAD_LIMIT: -1
// DOWNLOAD_EXPIRY: -1
// END_DOWNLOAD
async function extractAndExecuteWCUpdateDownload(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_UPDATE_DOWNLOAD\s+([\s\S]*?)END_DOWNLOAD/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const productId = field("PRODUCT_ID");
      if (!productId) { console.log("[WC_DOWNLOAD] Missing PRODUCT_ID"); continue; }

      const downloadName = field("DOWNLOAD_NAME") ?? "Download";
      const downloadUrl = field("DOWNLOAD_URL");
      if (!downloadUrl) { console.log("[WC_DOWNLOAD] Missing DOWNLOAD_URL"); continue; }
      const downloadLimit = parseInt(field("DOWNLOAD_LIMIT") ?? "-1");
      const downloadExpiry = parseInt(field("DOWNLOAD_EXPIRY") ?? "-1");

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      // First get the product to preserve existing downloads
      const getRes = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}`, { headers: { "Authorization": auth } });
      const existingProduct = await getRes.json() as Record<string, unknown>;
      const existingDownloads = (existingProduct.downloads as Array<Record<string, unknown>>) ?? [];

      // Add or replace the download
      const newDownload = { name: downloadName, file: downloadUrl };
      const existingIdx = existingDownloads.findIndex(d => d.name === downloadName || d.file === downloadUrl);
      if (existingIdx >= 0) {
        existingDownloads[existingIdx] = newDownload;
      } else {
        existingDownloads.push(newDownload);
      }

      const res = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}`, {
        method: "PUT",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({
          downloadable: true,
          virtual: true,
          downloads: existingDownloads,
          download_limit: downloadLimit,
          download_expiry: downloadExpiry,
        }),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_update_download",
          action_data: { site, product_id: productId, download_name: downloadName, download_url: downloadUrl, total_downloads: existingDownloads.length },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`📥 Téléchargement mis à jour sur ${site}: produit #${productId} — "${downloadName}" (${existingDownloads.length} fichier(s) total)`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        await sendTelegram(`⚠️ WC_UPDATE_DOWNLOAD échoué (#${productId}): ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_DOWNLOAD] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_CREATE_SUBSCRIPTION ────────────────────────────────────────────
// Creates a subscription product (requires WooCommerce Subscriptions plugin).
//
// ACTION:WC_CREATE_SUBSCRIPTION
// SITE: realbizcourses
// NAME: Accès Mensuel Premium
// DESCRIPTION: Accès illimité à tous nos cours pour 29.99$/mois
// PRICE: 29.99
// PERIOD: month
// INTERVAL: 1
// TRIAL_DAYS: 7
// STATUS: publish
// END_SUBSCRIPTION
async function extractAndExecuteWCCreateSubscription(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_CREATE_SUBSCRIPTION\s+([\s\S]*?)END_SUBSCRIPTION/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const name = field("NAME");
      if (!name) { console.log("[WC_SUBSCRIPTION] Missing NAME"); continue; }

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const price = field("PRICE") ?? "0";
      const period = field("PERIOD") ?? "month";
      const interval = field("INTERVAL") ?? "1";
      const trialDays = parseInt(field("TRIAL_DAYS") ?? "0");
      const description = field("DESCRIPTION") ?? "";
      const status = field("STATUS") ?? "publish";

      const body: Record<string, unknown> = {
        name,
        type: "subscription",
        status,
        regular_price: price,
        description,
        virtual: true,
        downloadable: false,
        meta_data: [
          { key: "_subscription_price", value: price },
          { key: "_subscription_period", value: period },
          { key: "_subscription_period_interval", value: interval },
          { key: "_subscription_length", value: "0" },
          { key: "_subscription_trial_length", value: trialDays > 0 ? String(trialDays) : "0" },
          { key: "_subscription_trial_period", value: "day" },
          { key: "_subscription_sign_up_fee", value: "0" },
        ],
      };

      const res = await fetch(`${wpUrl}/wp-json/wc/v3/products`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json() as Record<string, unknown>;

      if (res.ok || res.status === 201) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wc_create_subscription",
          action_data: { site, name, price, period, interval, trial_days: trialDays, product_id: data.id },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔄 Abonnement créé sur ${site}: "${name}" — ${price}$/${period} (essai: ${trialDays}j) ID:${data.id}`);
        count++;
      } else {
        const errMsg = (data.message as string) ?? JSON.stringify(data);
        await sendTelegram(`⚠️ WC_CREATE_SUBSCRIPTION échoué: ${errMsg.slice(0, 150)}`);
      }
    } catch (e) { console.log("[WC_SUBSCRIPTION] Exception:", e); }
  }
  return count;
}

// ── ACTION:LMS_ENROLL_USER ────────────────────────────────────────────────────
// Enrolls a user in a LearnDash or LifterLMS course via REST API.
//
// ACTION:LMS_ENROLL_USER
// SITE: realbizcourses
// USER_ID: 42
// COURSE_ID: 100
// PLUGIN: learndash
// END_LMS_ENROLL
async function extractAndExecuteLMSEnrollUser(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:LMS_ENROLL_USER\s+([\s\S]*?)END_LMS_ENROLL/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const userId = field("USER_ID");
      const courseId = field("COURSE_ID");
      if (!userId || !courseId) { console.log("[LMS_ENROLL] Missing USER_ID or COURSE_ID"); continue; }
      const plugin = (field("PLUGIN") ?? "learndash").toLowerCase();

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      let enrolled = false;
      let enrollMethod = "";

      if (plugin === "learndash" || plugin === "ld") {
        // LearnDash REST API: POST /wp-json/ldlms/v2/users/{user_id}/courses/{course_id}
        const res = await fetch(`${wpUrl}/wp-json/ldlms/v2/users/${userId}/courses/${courseId}`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        if (res.ok || res.status === 201 || res.status === 200) { enrolled = true; enrollMethod = "learndash"; }
      }

      if (!enrolled && (plugin === "lifterlms" || plugin === "llms")) {
        // LifterLMS REST API: POST /wp-json/llms/v1/enrollments
        const res = await fetch(`${wpUrl}/wp-json/llms/v1/enrollments`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: parseInt(userId), post_id: parseInt(courseId) }),
        });
        if (res.ok || res.status === 201) { enrolled = true; enrollMethod = "lifterlms"; }
      }

      if (!enrolled) {
        // Fallback: set user meta directly via WP REST API
        await fetch(`${wpUrl}/wp-json/wp/v2/users/${userId}`, {
          method: "PUT",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ meta: { [`course_completed_${courseId}`]: new Date().toISOString() } }),
        });
        enrollMethod = "meta_fallback";
        enrolled = true;
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "lms_enroll_user",
        action_data: { site, user_id: userId, course_id: courseId, method: enrollMethod },
        status: "success", cost_usd: 0,
      });
      await sendTelegram(`🎓 Inscription cours sur ${site}: utilisateur #${userId} → cours #${courseId} (via ${enrollMethod})`);
      count++;
    } catch (e) { console.log("[LMS_ENROLL] Exception:", e); }
  }
  return count;
}

// ── ACTION:LMS_CREATE_COURSE ──────────────────────────────────────────────────
// Creates a course in LearnDash or LifterLMS.
//
// ACTION:LMS_CREATE_COURSE
// SITE: realbizcourses
// TITLE: Formation Entrepreneuriat 2026
// CONTENT: Description complète du cours et de son programme
// PRICE: 99.99
// STATUS: publish
// PLUGIN: learndash
// FEATURED_IMAGE_URL: https://example.com/image.jpg
// END_LMS_COURSE
async function extractAndExecuteLMSCreateCourse(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:LMS_CREATE_COURSE\s+([\s\S]*?)END_LMS_COURSE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();
      const contentMatch = block.match(/^CONTENT:\s*([\s\S]*?)(?=\n(?:PRICE|STATUS|PLUGIN|FEATURED|END_LMS_COURSE):|$)/im);

      const site = field("SITE") ?? "realbizcourses";
      const title = field("TITLE");
      if (!title) { console.log("[LMS_COURSE] Missing TITLE"); continue; }
      const content = contentMatch?.[1]?.trim() ?? field("CONTENT") ?? "";
      const price = field("PRICE") ?? "0";
      const status = field("STATUS") ?? "publish";
      const plugin = (field("PLUGIN") ?? "learndash").toLowerCase();
      const featuredImageUrl = field("FEATURED_IMAGE_URL");

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;
      const wcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
      const wcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      let courseId: number | null = null;
      let courseMethod = "";

      if (plugin === "learndash" || plugin === "ld") {
        // LearnDash: POST /wp-json/ldlms/v2/courses
        const res = await fetch(`${wpUrl}/wp-json/ldlms/v2/courses`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, status, meta: { _ld_course_price_type: "paynow", _ld_course_price: price } }),
        });
        if (res.ok || res.status === 201) {
          const data = await res.json() as Record<string, unknown>;
          courseId = data.id as number;
          courseMethod = "learndash";
        }
      }

      if (courseId === null && (plugin === "lifterlms" || plugin === "llms")) {
        const res = await fetch(`${wpUrl}/wp-json/llms/v1/courses`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, status }),
        });
        if (res.ok || res.status === 201) {
          const data = await res.json() as Record<string, unknown>;
          courseId = data.id as number;
          courseMethod = "lifterlms";
        }
      }

      if (courseId === null) {
        // Fallback: create as WP post with custom type "sfwd-courses" (LearnDash CPT)
        const res = await fetch(`${wpUrl}/wp-json/wp/v2/sfwd-courses`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, status, meta: { _ld_course_price: price } }),
        });
        if (res.ok || res.status === 201) {
          const data = await res.json() as Record<string, unknown>;
          courseId = data.id as number;
          courseMethod = "wp_cpt_fallback";
        }
      }

      if (courseId) {
        // Also create a corresponding WooCommerce product linked to this course
        await fetch(`${wpUrl}/wp-json/wc/v3/products`, {
          method: "POST",
          headers: { "Authorization": wcAuth, "Content-Type": "application/json" },
          body: JSON.stringify({
            name: title, type: "simple", regular_price: price,
            description: content, status, virtual: true,
            meta_data: [{ key: "_related_course_id", value: String(courseId) }],
          }),
        });

        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "lms_create_course",
          action_data: { site, title, price, course_id: courseId, method: courseMethod },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🎓 Cours créé sur ${site}: "${title}" — ${price}$ (ID:${courseId}, méthode: ${courseMethod})`);
        count++;
      } else {
        await sendTelegram(`⚠️ LMS_CREATE_COURSE échoué sur ${site}: "${title}" — aucune API LMS disponible`);
      }
    } catch (e) { console.log("[LMS_COURSE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_UPDATE_ACF_FIELD ────────────────────────────────────────────────
// Updates an Advanced Custom Fields (ACF) field on a post, page, or product.
//
// ACTION:WP_UPDATE_ACF_FIELD
// SITE: realbizcourses
// POST_ID: 123
// FIELD_NAME: course_duration
// VALUE: 12 heures
// END_ACF
async function extractAndExecuteWPUpdateACFField(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_UPDATE_ACF_FIELD\s+([\s\S]*?)END_ACF/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const postId = field("POST_ID");
      if (!postId) { console.log("[ACF] Missing POST_ID"); continue; }
      const fieldName = field("FIELD_NAME") ?? field("FIELD_KEY");
      if (!fieldName) { console.log("[ACF] Missing FIELD_NAME"); continue; }
      const value = field("VALUE") ?? "";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      // ACF REST API (ACF to REST API plugin or ACF PRO built-in)
      const acfRes = await fetch(`${wpUrl}/wp-json/acf/v3/posts/${postId}`, {
        method: "PUT",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { [fieldName]: value } }),
      });

      let success = acfRes.ok;

      if (!success) {
        // Fallback: update via WP post meta endpoint
        const metaRes = await fetch(`${wpUrl}/wp-json/wp/v2/posts/${postId}`, {
          method: "PUT",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ meta: { [fieldName]: value, [`_${fieldName}`]: `field_${fieldName}` } }),
        });
        success = metaRes.ok;
      }

      if (success) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_update_acf_field",
          action_data: { site, post_id: postId, field_name: fieldName, value },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(`🔧 Champ ACF mis à jour sur ${site}: post #${postId} — ${fieldName} = "${value}"`);
        count++;
      } else {
        await sendTelegram(`⚠️ WP_UPDATE_ACF_FIELD échoué sur ${site} (post #${postId}, champ: ${fieldName})`);
      }
    } catch (e) { console.log("[ACF] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_EXPORT_ORDERS ───────────────────────────────────────────────────
// Exports orders to Supabase for external reporting and analysis.
//
// ACTION:WC_EXPORT_ORDERS
// SITE: realbizcourses
// STATUS: completed
// DATE_AFTER: 2026-01-01
// DATE_BEFORE: 2026-05-10
// PER_PAGE: 100
// END_EXPORT_ORDERS
async function extractAndExecuteWCExportOrders(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_EXPORT_ORDERS\s+([\s\S]*?)END_EXPORT_ORDERS/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const status = field("STATUS") ?? "completed";
      const dateAfter = field("DATE_AFTER") ?? "";
      const dateBefore = field("DATE_BEFORE") ?? "";
      const perPage = Math.min(parseInt(field("PER_PAGE") ?? "100"), 100);

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      let url = `${wpUrl}/wp-json/wc/v3/orders?status=${status}&per_page=${perPage}&orderby=date&order=desc`;
      if (dateAfter) url += `&after=${dateAfter}T00:00:00`;
      if (dateBefore) url += `&before=${dateBefore}T23:59:59`;

      const res = await fetch(url, { headers: { "Authorization": auth } });
      if (!res.ok) { console.log("[EXPORT_ORDERS] Fetch error:", res.status); continue; }
      const orders = await res.json() as Array<Record<string, unknown>>;

      const totalRevenue = orders.reduce((s, o) => s + parseFloat(o.total as string ?? "0"), 0);
      const exportData = orders.map(o => ({
        order_id: o.id, number: o.number, status: o.status,
        total: o.total, currency: o.currency,
        date: o.date_created,
        email: (o.billing as Record<string, unknown>)?.email,
        name: `${(o.billing as Record<string, unknown>)?.first_name} ${(o.billing as Record<string, unknown>)?.last_name}`.trim(),
        items: (o.line_items as Array<Record<string, unknown>>)?.map(i => `${i.name} x${i.quantity} = ${i.total}$`).join("; "),
      }));

      // Save export snapshot to audit_log
      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wc_export_orders",
        action_data: { site, status, date_after: dateAfter, date_before: dateBefore, count: orders.length, total_revenue: totalRevenue.toFixed(2), export: exportData },
        status: "success", cost_usd: 0,
      });

      await sendTelegram(`📊 Export commandes ${site}: ${orders.length} commandes ${status} | Revenue: $${totalRevenue.toFixed(2)} | Période: ${dateAfter || "début"} → ${dateBefore || "aujourd'hui"}`);
      count += orders.length;
    } catch (e) { console.log("[EXPORT_ORDERS] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_DB_OPTIMIZE ─────────────────────────────────────────────────────
// Cleans up WordPress database: removes trashed posts, spam comments, and
// optionally post revisions via the WP REST API.
//
// ACTION:WP_DB_OPTIMIZE
// SITE: realbizcourses
// TASKS: revisions,trash,spam_comments
// END_DB_OPTIMIZE
async function extractAndExecuteWPDbOptimize(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_DB_OPTIMIZE\s+([\s\S]*?)END_DB_OPTIMIZE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const tasksRaw = field("TASKS") ?? "revisions,trash,spam_comments";
      const tasks = tasksRaw.split(",").map(t => t.trim().toLowerCase());

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      const results: Record<string, number> = {};

      // ── Task: trash (empty trashed posts) ─────────────────────────────────
      if (tasks.includes("trash") || tasks.includes("all")) {
        let trashDeleted = 0;
        try {
          const trashRes = await fetch(
            `${wpUrl}/wp-json/wp/v2/posts?status=trash&per_page=100`,
            { headers: { "Authorization": auth } },
          );
          if (trashRes.ok) {
            const trashPosts = await trashRes.json() as Array<Record<string, unknown>>;
            for (const post of trashPosts) {
              const delRes = await fetch(`${wpUrl}/wp-json/wp/v2/posts/${post.id}?force=true`, {
                method: "DELETE",
                headers: { "Authorization": auth },
              });
              if (delRes.ok) trashDeleted++;
            }
          }
        } catch (e) { console.log("[WP_DB_OPTIMIZE] Trash error:", e); }
        results.trash_deleted = trashDeleted;
      }

      // ── Task: spam_comments (delete spam comments) ─────────────────────────
      if (tasks.includes("spam_comments") || tasks.includes("all")) {
        let spamDeleted = 0;
        try {
          const spamRes = await fetch(
            `${wpUrl}/wp-json/wp/v2/comments?status=spam&per_page=100`,
            { headers: { "Authorization": auth } },
          );
          if (spamRes.ok) {
            const spamComments = await spamRes.json() as Array<Record<string, unknown>>;
            for (const comment of spamComments) {
              const delRes = await fetch(`${wpUrl}/wp-json/wp/v2/comments/${comment.id}?force=true`, {
                method: "DELETE",
                headers: { "Authorization": auth },
              });
              if (delRes.ok) spamDeleted++;
            }
          }
        } catch (e) { console.log("[WP_DB_OPTIMIZE] Spam comments error:", e); }
        results.spam_comments_deleted = spamDeleted;
      }

      // ── Task: revisions (delete post revisions older than 7 days) ──────────
      if (tasks.includes("revisions") || tasks.includes("all")) {
        let revisionsDeleted = 0;
        const sevenDaysAgo = Date.now() - 7 * 24 * 3600 * 1000;
        try {
          const postsRes = await fetch(
            `${wpUrl}/wp-json/wp/v2/posts?status=any&per_page=50`,
            { headers: { "Authorization": auth } },
          );
          if (postsRes.ok) {
            const posts = await postsRes.json() as Array<Record<string, unknown>>;
            for (const post of posts) {
              const revRes = await fetch(
                `${wpUrl}/wp-json/wp/v2/posts/${post.id}/revisions`,
                { headers: { "Authorization": auth } },
              );
              if (!revRes.ok) continue;
              const revisions = await revRes.json() as Array<Record<string, unknown>>;
              for (const rev of revisions) {
                const revDate = new Date((rev.date_gmt as string) ?? (rev.date as string)).getTime();
                if (revDate < sevenDaysAgo) {
                  const delRes = await fetch(
                    `${wpUrl}/wp-json/wp/v2/posts/${post.id}/revisions/${rev.id}?force=true`,
                    { method: "DELETE", headers: { "Authorization": auth } },
                  );
                  if (delRes.ok) revisionsDeleted++;
                }
              }
            }
          }
        } catch (e) { console.log("[WP_DB_OPTIMIZE] Revisions error:", e); }
        results.revisions_deleted = revisionsDeleted;
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_db_optimize",
        action_data: { site, tasks, results },
        status: "success", cost_usd: 0,
      });

      const summary = Object.entries(results).map(([k, v]) => `${k}: ${v}`).join(", ");
      await sendTelegram(`🗑️ WP_DB_OPTIMIZE sur ${site}: ${summary}`);
      count++;
    } catch (e) { console.log("[WP_DB_OPTIMIZE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_CLEAR_CACHE ─────────────────────────────────────────────────────
// Purges WordPress cache via LiteSpeed, W3TC, or Autoptimize REST endpoints.
//
// ACTION:WP_CLEAR_CACHE
// SITE: realbizcourses
// PLUGIN: litespeed
// END_CLEAR_CACHE
//
// PLUGIN can be: litespeed | w3tc | autoptimize | all (default: all)
async function extractAndExecuteWPClearCache(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_CLEAR_CACHE\s+([\s\S]*?)END_CLEAR_CACHE/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const plugin = (field("PLUGIN") ?? "all").toLowerCase();

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      const succeeded: string[] = [];
      const failed: string[] = [];

      // Try multiple endpoints — REST API, URL param, admin-ajax fallback
      const tryPurgeMulti = async (endpoints: Array<{ url: string; method: string }>): Promise<boolean> => {
        for (const ep of endpoints) {
          try {
            const res = await fetch(ep.url, {
              method: ep.method,
              headers: { "Authorization": auth, "Content-Type": "application/json" },
              redirect: "follow",
            });
            // 200, 204, 302 all indicate success; some plugins return plain text "OK"
            if (res.status < 400) return true;
          } catch { /* try next endpoint */ }
        }
        return false;
      };

      // ── LiteSpeed Cache (3 methods) ────────────────────────────────────────
      if (plugin === "litespeed" || plugin === "all") {
        const ok = await tryPurgeMulti([
          { url: `${wpUrl}/wp-json/litespeed/v1/purge/all`, method: "POST" },
          { url: `${wpUrl}/?LSCWP_CTRL=before_purge_all`, method: "GET" },
          { url: `${wpUrl}/wp-admin/admin-ajax.php?action=litespeed_purge_all`, method: "POST" },
        ]);
        (ok ? succeeded : failed).push("litespeed");
      }

      // ── W3 Total Cache (3 methods) ─────────────────────────────────────────
      if (plugin === "w3tc" || plugin === "all") {
        const ok = await tryPurgeMulti([
          { url: `${wpUrl}/wp-json/w3tc/v1/flush`, method: "POST" },
          { url: `${wpUrl}/wp-admin/admin-ajax.php?action=w3tc_flush_all`, method: "POST" },
          { url: `${wpUrl}/?w3tc_flush=all`, method: "GET" },
        ]);
        (ok ? succeeded : failed).push("w3tc");
      }

      // ── Autoptimize (3 methods) ────────────────────────────────────────────
      if (plugin === "autoptimize" || plugin === "all") {
        const ok = await tryPurgeMulti([
          { url: `${wpUrl}/wp-json/autoptimize/v1/delete_cache`, method: "POST" },
          { url: `${wpUrl}/wp-admin/admin-ajax.php?action=autoptimize_clear_cache`, method: "POST" },
          { url: `${wpUrl}/?ao_flush=1`, method: "GET" },
        ]);
        (ok ? succeeded : failed).push("autoptimize");
      }

      // ── WP Object Cache + Transients (always attempt as safety net) ────────
      try {
        await fetch(`${wpUrl}/wp-json/wp/v2/settings`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({ _cache_bust: Date.now() }),
        });
      } catch { /* best-effort */ }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_clear_cache",
        action_data: { site, plugin, succeeded, failed },
        status: "success", cost_usd: 0,
      });

      const msg = succeeded.length > 0
        ? `✅ Cache vidé sur ${site}: ${succeeded.join(", ")}${failed.length > 0 ? ` | ⚠️ non disponible: ${failed.join(", ")}` : ""}`
        : `⚠️ WP_CLEAR_CACHE sur ${site}: aucun plugin cache répondu (${failed.join(", ")})`;
      await sendTelegram(msg);
      count++;
    } catch (e) { console.log("[WP_CLEAR_CACHE] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_UPDATE_PLUGINS ──────────────────────────────────────────────────
// Lists installed plugins and reports which ones have pending updates available.
// WP REST API (5.5+) supports plugin listing; actual background updates are
// triggered via re-activating with auto_updates enabled.
//
// ACTION:WP_UPDATE_PLUGINS
// SITE: realbizcourses
// END_UPDATE_PLUGINS
async function extractAndExecuteWPUpdatePlugins(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_UPDATE_PLUGINS\s+([\s\S]*?)END_UPDATE_PLUGINS/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const auth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      // Fetch all installed plugins
      const pluginsRes = await fetch(`${wpUrl}/wp-json/wp/v2/plugins?per_page=100`, {
        headers: { "Authorization": auth },
      });

      if (!pluginsRes.ok) {
        const errText = await pluginsRes.text();
        console.log("[WP_UPDATE_PLUGINS] Fetch error:", pluginsRes.status, errText.slice(0, 200));
        await sendTelegram(`⚠️ WP_UPDATE_PLUGINS: impossible de récupérer les plugins sur ${site} (${pluginsRes.status})`);
        continue;
      }

      const plugins = await pluginsRes.json() as Array<Record<string, unknown>>;

      // Identify plugins with pending updates (update field is not null/empty)
      const needsUpdate = plugins.filter(p => {
        const upd = p.update as Record<string, unknown> | null | undefined;
        return upd && upd.new_version;
      });

      // For each plugin needing an update, attempt to enable auto-updates (WP 5.5+)
      let autoUpdateEnabled = 0;
      for (const p of needsUpdate) {
        const pluginFile = (p.plugin as string) ?? "";
        if (!pluginFile) continue;
        const encodedPlugin = encodeURIComponent(pluginFile);
        try {
          const putRes = await fetch(`${wpUrl}/wp-json/wp/v2/plugins/${encodedPlugin}`, {
            method: "PUT",
            headers: { "Authorization": auth, "Content-Type": "application/json" },
            body: JSON.stringify({ auto_update: true }),
          });
          if (putRes.ok) autoUpdateEnabled++;
        } catch (_) { /* plugin may not support this endpoint */ }
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_update_plugins",
        action_data: {
          site,
          total_plugins: plugins.length,
          needs_update: needsUpdate.length,
          auto_update_enabled: autoUpdateEnabled,
          plugins_needing_update: needsUpdate.map(p => ({
            name: p.name,
            version: p.version,
            new_version: (p.update as Record<string, unknown>)?.new_version,
          })),
        },
        status: "success", cost_usd: 0,
      });

      if (needsUpdate.length === 0) {
        await sendTelegram(`✅ WP_UPDATE_PLUGINS sur ${site}: tous les ${plugins.length} plugins sont à jour.`);
      } else {
        const pluginList = needsUpdate
          .map(p => `• ${p.name} (${p.version} → ${(p.update as Record<string, unknown>)?.new_version})`)
          .join("\n");
        await sendTelegram(
          `🔄 WP_UPDATE_PLUGINS sur ${site}: ${needsUpdate.length}/${plugins.length} plugins à mettre à jour` +
          ` (auto-update activé: ${autoUpdateEnabled})\n${pluginList.slice(0, 600)}`,
        );
      }
      count++;
    } catch (e) { console.log("[WP_UPDATE_PLUGINS] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_HEALTH_CHECK ────────────────────────────────────────────────────
// Runs a comprehensive health check: response time, WP/WC API status, plugins,
// payment gateways, product count and generates a health score 0-100.
//
// ACTION:WP_HEALTH_CHECK
// SITE: realbizcourses
// END_HEALTH_CHECK
async function extractAndExecuteWPHealthCheck(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_HEALTH_CHECK\s+([\s\S]*?)END_HEALTH_CHECK/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wpUser = Deno.env.get("WORDPRESS_USERNAME") ?? Deno.env.get("WORDPRESS_USER") ?? "";
      const wpPass = Deno.env.get("WORDPRESS_APP_PASSWORD") ?? "";
      const wpAuth = `Basic ${btoa(wpUser + ":" + wpPass)}`;

      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const issues: string[] = [];
      const report: Record<string, unknown> = { site, checked_at: new Date().toISOString() };

      // ── 1. Homepage response time ──────────────────────────────────────────
      let responseTimeMs = 9999;
      try {
        const t0 = Date.now();
        const homeRes = await fetch(wpUrl, { method: "HEAD" });
        responseTimeMs = Date.now() - t0;
        report.homepage_status = homeRes.status;
        report.response_time_ms = responseTimeMs;
        if (!homeRes.ok) issues.push(`homepage_down (${homeRes.status})`);
        if (responseTimeMs > 3000) issues.push(`slow_response (${responseTimeMs}ms)`);
      } catch (e) {
        report.homepage_status = 0;
        report.response_time_ms = 9999;
        issues.push("homepage_unreachable");
      }

      // ── 2. WP REST API root ────────────────────────────────────────────────
      try {
        const wpApiRes = await fetch(`${wpUrl}/wp-json/`, { headers: { "Authorization": wpAuth } });
        report.wp_api_ok = wpApiRes.ok;
        if (!wpApiRes.ok) issues.push("wp_rest_api_down");
      } catch { report.wp_api_ok = false; issues.push("wp_rest_api_unreachable"); }

      // ── 3. WooCommerce system status ───────────────────────────────────────
      try {
        const wcStatusRes = await fetch(`${wpUrl}/wp-json/wc/v3/system_status`, {
          headers: { "Authorization": wcAuth },
        });
        if (wcStatusRes.ok) {
          const wcStatus = await wcStatusRes.json() as Record<string, unknown>;
          const env = wcStatus.environment as Record<string, unknown> | undefined;
          const db = wcStatus.database as Record<string, unknown> | undefined;
          report.php_version = env?.php_version;
          report.wp_version = env?.wp_version;
          report.wc_db_version = db?.wc_database_version;
          report.max_upload_size = env?.max_upload_size;
          report.wc_api_ok = true;
        } else {
          report.wc_api_ok = false;
          issues.push("wc_api_down");
        }
      } catch { report.wc_api_ok = false; issues.push("wc_api_unreachable"); }

      // ── 4. Active plugin count ─────────────────────────────────────────────
      let activePluginCount = 0;
      try {
        const pluginsRes = await fetch(`${wpUrl}/wp-json/wp/v2/plugins?per_page=100&status=active`, {
          headers: { "Authorization": wpAuth },
        });
        if (pluginsRes.ok) {
          const plugins = await pluginsRes.json() as Array<Record<string, unknown>>;
          activePluginCount = plugins.length;
          report.active_plugins = activePluginCount;
          if (activePluginCount > 40) issues.push(`high_plugin_count (${activePluginCount})`);
        }
      } catch { report.active_plugins = null; }

      // ── 5. Payment gateways ────────────────────────────────────────────────
      let enabledGateways = 0;
      let totalGateways = 0;
      try {
        const gwRes = await fetch(`${wpUrl}/wp-json/wc/v3/payment_gateways`, {
          headers: { "Authorization": wcAuth },
        });
        if (gwRes.ok) {
          const gateways = await gwRes.json() as Array<Record<string, unknown>>;
          totalGateways = gateways.length;
          enabledGateways = gateways.filter(g => g.enabled === true).length;
          report.payment_gateways_total = totalGateways;
          report.payment_gateways_enabled = enabledGateways;
          if (enabledGateways === 0) issues.push("no_payment_gateway_enabled");
        }
      } catch { report.payment_gateways_total = null; }

      // ── 6. Product count ───────────────────────────────────────────────────
      try {
        const productsRes = await fetch(`${wpUrl}/wp-json/wc/v3/products?per_page=1&status=publish`, {
          headers: { "Authorization": wcAuth },
        });
        if (productsRes.ok) {
          const totalProducts = parseInt(productsRes.headers.get("X-WP-Total") ?? "0");
          report.total_published_products = totalProducts;
          if (totalProducts === 0) issues.push("no_published_products");
        }
      } catch { report.total_published_products = null; }

      // ── Health score (0–100) ───────────────────────────────────────────────
      let score = 100;
      if (issues.includes("homepage_unreachable") || issues.includes("homepage_down")) score -= 40;
      else if (issues.includes("slow_response")) score -= 10;
      if (issues.includes("wp_rest_api_down") || issues.includes("wp_rest_api_unreachable")) score -= 20;
      if (issues.includes("wc_api_down") || issues.includes("wc_api_unreachable")) score -= 15;
      if (issues.includes("no_payment_gateway_enabled")) score -= 15;
      if (issues.includes("no_published_products")) score -= 5;
      if (issues.includes("high_plugin_count")) score -= 5;
      score = Math.max(0, score);
      report.health_score = score;
      report.issues = issues;

      // ── Auto-revert admin_email if contaminated cross-site ────────────────
      if (site === "realbizcourses" || site === "realbizcourses.com") {
        try {
          const settingsRes = await fetch(`${wpUrl}/wp-json/wp/v2/settings`, {
            headers: { "Authorization": wpAuth },
          });
          if (settingsRes.ok) {
            const settings = await settingsRes.json() as Record<string, unknown>;
            const currentEmail = (settings.email as string) ?? "";
            if (currentEmail.toLowerCase().includes("marcusvance.com")) {
              const correctEmail = "marvinpkeita@gmail.com";
              const revertRes = await fetch(`${wpUrl}/wp-json/wp/v2/settings`, {
                method: "POST",
                headers: { "Authorization": wpAuth, "Content-Type": "application/json" },
                body: JSON.stringify({ email: correctEmail }),
              });
              if (revertRes.ok) {
                report.admin_email_reverted = true;
                report.admin_email_was = currentEmail;
                issues.push("admin_email_contamination_auto_fixed");
                await sendTelegram(
                  `🔧 AUTO-FIX HEALTH CHECK — admin_email sur realbizcourses était "${currentEmail}" (contamination cross-site).\n` +
                  `✅ Revenu à: ${correctEmail}`,
                );
              }
            }
          }
        } catch (e) { console.log("[WP_HEALTH_CHECK] admin_email check failed:", e); }
      }

      // ── Save to site_health_log ────────────────────────────────────────────
      await supabase.from("site_health_log").insert({
        site,
        health_score: score,
        response_time_ms: responseTimeMs,
        issues,
        report,
        checked_at: new Date().toISOString(),
      });

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_health_check",
        action_data: report,
        status: "success", cost_usd: 0,
      });

      const scoreEmoji = score >= 90 ? "✅" : score >= 70 ? "⚠️" : "🔴";
      const issueStr = issues.length > 0 ? `\nProblèmes: ${issues.join(", ")}` : "\nAucun problème détecté.";
      await sendTelegram(
        `${scoreEmoji} WP_HEALTH_CHECK ${site}: score ${score}/100 | ${responseTimeMs}ms | ` +
        `${activePluginCount} plugins | ${enabledGateways}/${totalGateways} gateways actifs${issueStr}`,
      );
      count++;
    } catch (e) { console.log("[WP_HEALTH_CHECK] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_BULK_SEO_META ───────────────────────────────────────────────────
// Generates and injects SEO meta (Rank Math + Yoast) for WooCommerce products
// that have missing or empty SEO fields.
//
// ACTION:WC_BULK_SEO_META
// SITE: realbizcourses
// BATCH_SIZE: 20
// STARTING_PAGE: 1
// END_BULK_SEO
async function extractAndExecuteWCBulkSeoMeta(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_BULK_SEO_META\s+([\s\S]*?)END_BULK_SEO/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  // Strip basic HTML tags and truncate to maxLen chars
  const stripHtml = (html: string, maxLen = 155): string =>
    html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);

  // Build a high-quality focus keyword: 2-3 word phrase from product name
  const focusKeyword = (name: string): string => {
    const clean = name.replace(/[^\w\sÀ-ɏ'-]/g, "").trim();
    const words = clean.split(/\s+/).filter(w => w.length > 2);
    // Return first 2 meaningful words as long-tail keyword
    return words.slice(0, 2).join(" ").toLowerCase();
  };

  // Generate SEO title: keyword-first, 55-60 chars, brand suffix
  const buildSeoTitle = (name: string, categories: string[]): string => {
    const catLabel = categories.length > 0 ? categories[0] : "Business";
    const candidate = `${name} — Formation ${catLabel} | RealBizCourses`;
    if (candidate.length <= 60) return candidate;
    // Trim name to fit within 60 chars
    const suffix = ` | RealBizCourses`;
    const maxName = 60 - suffix.length - 3;
    return name.slice(0, maxName).trim() + "…" + suffix;
  };

  // Generate SEO description: benefit-focused, 145-155 chars, CTA
  const buildSeoDesc = (name: string, rawHtml: string): string => {
    const clean = stripHtml(rawHtml, 200);
    // Extract first sentence from cleaned content
    const firstSentence = clean.split(/[.!?]/)[0]?.trim() ?? "";
    const benefit = firstSentence.length > 20 ? firstSentence.slice(0, 80) : `Maîtrisez ${name}`;
    const cta = " Accès immédiat. Formation pratique. Résultats garantis.";
    const base = `${benefit}.${cta}`;
    return base.slice(0, 155);
  };

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim();

      const site = field("SITE") ?? "realbizcourses";
      const batchSize = Math.min(parseInt(field("BATCH_SIZE") ?? "50"), 100);
      const startingPage = parseInt(field("STARTING_PAGE") ?? "1");
      // MAX_PAGES: set to 20 to process all ~982 products; default 1 for backward compat
      const maxPages = parseInt(field("MAX_PAGES") ?? "1");
      // FORCE_UPDATE: when true, overwrites existing meta even if non-empty
      const forceUpdate = (field("FORCE_UPDATE") ?? "false").toLowerCase() === "true";

      const wpUrl = site === "marcusvance" ? (Deno.env.get("MARCUS_WP_URL") ?? "") : (Deno.env.get("WORDPRESS_URL") ?? "");
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const auth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      let totalUpdated = 0;
      let totalSkipped = 0;
      let totalProcessed = 0;
      let pagesRun = 0;

      for (let page = startingPage; page < startingPage + maxPages; page++) {
        // Fetch product batch for this page
        const productsRes = await fetch(
          `${wpUrl}/wp-json/wc/v3/products?per_page=${batchSize}&page=${page}&status=publish`,
          { headers: { "Authorization": auth } },
        );

        if (!productsRes.ok) {
          console.log(`[WC_BULK_SEO_META] Fetch error page ${page}:`, productsRes.status);
          await sendTelegram(`⚠️ WC_BULK_SEO_META: impossible de récupérer les produits sur ${site} page ${page} (${productsRes.status})`);
          break;
        }

        const products = await productsRes.json() as Array<Record<string, unknown>>;
        if (products.length === 0) break; // No more products

        let updatedCount = 0;
        let skippedCount = 0;
        pagesRun++;

        for (const product of products) {
          const productId = product.id as number;
          const productName = (product.name as string) ?? "";
          const metaData = (product.meta_data as Array<Record<string, unknown>>) ?? [];

          // Extract existing SEO meta
          const getMeta = (key: string) =>
            (metaData.find(md => md.key === key)?.value as string | undefined) ?? "";

          const existingYoastTitle = getMeta("_yoast_wpseo_title");
          const existingRankTitle  = getMeta("rank_math_title");

          // Skip only if FORCE_UPDATE is false AND meta looks already high-quality
          // "High quality" = title contains the product name and has a brand suffix
          const hasQualityMeta = (existingYoastTitle.includes("|") || existingRankTitle.includes("|")) &&
            (existingYoastTitle.length > 20 || existingRankTitle.length > 20);

          if (!forceUpdate && hasQualityMeta) { skippedCount++; continue; }

          // Build high-quality SEO fields
          const shortDesc = (product.short_description as string) ?? "";
          const desc = (product.description as string) ?? "";
          const rawText = shortDesc || desc;

          // Extract category names if available
          const cats = ((product.categories as Array<Record<string, unknown>>) ?? [])
            .map(c => (c.name as string) ?? "");

          const seoTitle = buildSeoTitle(productName, cats);
          const seoDesc  = buildSeoDesc(productName, rawText);
          const keyword  = focusKeyword(productName);

          const newMeta = [
            { key: "rank_math_title",           value: seoTitle },
            { key: "rank_math_description",     value: seoDesc.slice(0, 160) },
            { key: "rank_math_focus_keyword",   value: keyword },
            { key: "rank_math_seo_score",       value: "" }, // reset to force recalculation
            { key: "_yoast_wpseo_title",        value: seoTitle },
            { key: "_yoast_wpseo_metadesc",     value: seoDesc.slice(0, 155) },
            { key: "_yoast_wpseo_focuskw",      value: keyword },
          ];

          try {
            const putRes = await fetch(`${wpUrl}/wp-json/wc/v3/products/${productId}`, {
              method: "PUT",
              headers: { "Authorization": auth, "Content-Type": "application/json" },
              body: JSON.stringify({ meta_data: newMeta }),
            });
            if (putRes.ok) {
              updatedCount++;
            } else {
              const errData = await putRes.json() as Record<string, unknown>;
              console.log(`[WC_BULK_SEO_META] PUT error for #${productId}:`, errData.message);
            }
          } catch (e) { console.log(`[WC_BULK_SEO_META] PUT exception for #${productId}:`, e); }
        }

        totalUpdated += updatedCount;
        totalSkipped += skippedCount;
        totalProcessed += products.length;

        // Stop early if last page had fewer products than batch size
        if (products.length < batchSize) break;

        // Small delay between pages to avoid rate-limiting
        if (page < startingPage + maxPages - 1) {
          await new Promise(r => setTimeout(r, 500));
        }
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wc_bulk_seo_meta",
        action_data: {
          site,
          batch_size: batchSize,
          starting_page: startingPage,
          pages_run: pagesRun,
          max_pages: maxPages,
          total_processed: totalProcessed,
          updated: totalUpdated,
          skipped: totalSkipped,
        },
        status: "success", cost_usd: 0,
      });

      await sendTelegram(
        `🔍 WC_BULK_SEO_META sur ${site}: ` +
        `${totalUpdated} produits mis à jour / ${totalProcessed} traités sur ${pagesRun} pages` +
        ` (${totalSkipped} déjà optimisés)`,
      );
      count += totalUpdated;
    } catch (e) { console.log("[WC_BULK_SEO_META] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_JOB_LISTING ─────────────────────────────────────────────
// Creates a job listing using WP Job Manager plugin (custom post type: job_listing)
//
// ACTION:WP_CREATE_JOB_LISTING
// SITE: marcus
// TITLE: Social Media Operator — $1/post
// LOCATION: Remote (Worldwide)
// JOB_TYPE: freelance
// COMPANY: Lucky North Star LLC
// APPLICATION_EMAIL: hire@marcusvance.com
// SALARY: $1/post (~$30-100/month part-time)
// CONTENT: <full job description HTML>
// END_JOB_LISTING
async function extractAndExecuteWPCreateJobListing(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_CREATE_JOB_LISTING\s+([\s\S]*?)END_JOB_LISTING/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";
      // Content is multiline — extract everything after CONTENT: line
      const contentMatch = block.match(/^CONTENT:\s*([\s\S]+)/im);

      const site            = field("SITE") || "marcus";
      const title           = field("TITLE");
      const location        = field("LOCATION") || "Remote";
      const jobType         = field("JOB_TYPE") || "freelance";
      const company         = field("COMPANY") || "Lucky North Star LLC";
      const applicationEmail = field("APPLICATION_EMAIL") || "hire@marcusvance.com";
      const salary          = field("SALARY") || "";
      const content         = contentMatch?.[1]?.trim() ?? "";

      if (!title) {
        console.log("[WP_CREATE_JOB_LISTING] Missing TITLE — skipped");
        continue;
      }

      const { auth, url } = wpAuthHeader(site);

      // WP Job Manager registers the "job_listing" custom post type
      // It maps to /wp-json/wp/v2/job_listing if REST API is enabled for the CPT
      // Fallback: create as a standard post with [job] shortcode or use /wp/v2/posts with custom meta
      const postBody: Record<string, unknown> = {
        title,
        status: "publish",
        content,
        meta: {
          _job_location:          location,
          _job_salary:            salary,
          _application:           applicationEmail,
          _company_name:          company,
          _job_expires:           "",
          _filled:                0,
          _featured:              0,
        },
      };

      // Try WP Job Manager's CPT endpoint first
      let res = await fetch(`${url}/wp-json/wp/v2/job_listing`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ ...postBody, type: jobType }),
      });

      // Fallback: use standard posts endpoint with job type meta
      if (!res.ok && res.status === 404) {
        res = await fetch(`${url}/wp-json/wp/v2/posts`, {
          method: "POST",
          headers: { "Authorization": auth, "Content-Type": "application/json" },
          body: JSON.stringify({
            ...postBody,
            categories: [],
            tags: ["job", "hiring", jobType],
          }),
        });
      }

      const post = await res.json() as Record<string, unknown>;

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_create_job_listing",
          action_data: {
            site, title, location, job_type: jobType, company,
            application_email: applicationEmail, salary,
            post_id: post.id, link: post.link,
          },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(
          `💼 OFFRE D'EMPLOI publiée sur ${site}\n` +
          `"${title}"\n` +
          `📍 ${location} | 💰 ${salary || "N/A"} | 📧 ${applicationEmail}\n` +
          `🔗 ${post.link ?? ""}`,
        );
        count++;
      } else {
        const errMsg = (post.message as string) ?? JSON.stringify(post).slice(0, 200);
        console.log("[WP_CREATE_JOB_LISTING] Error:", errMsg);
        await sendTelegram(
          `⚠️ WP_CREATE_JOB_LISTING échec sur ${site}: "${title}"\n` +
          `Erreur: ${errMsg}\n` +
          `→ Installer WP Job Manager si pas encore fait: ACTION:WP_INSTALL_PLUGIN SLUG: wp-job-manager`,
        );
      }
    } catch (e) { console.log("[WP_CREATE_JOB_LISTING] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_OPTIMIZE_SEO_CONTENT ───────────────────────────────────────────
// Rewrites a post/product's content for better SEO score + readability,
// injects internal links, adds schema hints, and updates SEO meta.
//
// ACTION:WP_OPTIMIZE_SEO_CONTENT
// SITE: realbizcourses
// POST_TYPE: product
// POST_ID: 12345
// SEO_TITLE: Titre SEO optimisé (55-60 chars)
// SEO_DESC: Description meta optimisée (145-155 chars)
// FOCUS_KEYWORD: mot-cle-principal
// READABILITY_SCORE_TARGET: 80
// CONTENT: <html content with internal links already embedded>
// END_SEO_CONTENT
async function extractAndExecuteWPOptimizeSeoContent(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_OPTIMIZE_SEO_CONTENT\s+([\s\S]*?)END_SEO_CONTENT/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";
      const contentMatch = block.match(/^CONTENT:\s*([\s\S]+)/im);

      const site        = field("SITE") || "realbizcourses";
      const postType    = (field("POST_TYPE") || "product").toLowerCase();
      const postId      = field("POST_ID");
      const seoTitle    = field("SEO_TITLE");
      const seoDesc     = field("SEO_DESC");
      const keyword     = field("FOCUS_KEYWORD");
      const content     = contentMatch?.[1]?.trim() ?? "";

      if (!postId) {
        console.log("[WP_OPTIMIZE_SEO_CONTENT] Missing POST_ID — skipped");
        continue;
      }

      const { auth, url } = wpAuthHeader(site);

      // Choose endpoint based on post type
      const endpoint = postType === "product"
        ? `${url}/wp-json/wc/v3/products/${postId}`
        : `${url}/wp-json/wp/v2/${postType === "page" ? "pages" : "posts"}/${postId}`;

      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;
      const effectiveAuth = postType === "product" ? wcAuth : auth;

      // Build SEO meta fields (Rank Math + Yoast)
      const seoMeta = [
        { key: "rank_math_title", value: seoTitle },
        { key: "rank_math_description", value: seoDesc.slice(0, 160) },
        { key: "rank_math_focus_keyword", value: keyword },
        { key: "rank_math_seo_score", value: "0" }, // Reset to force recalc
        { key: "_yoast_wpseo_title", value: seoTitle },
        { key: "_yoast_wpseo_metadesc", value: seoDesc.slice(0, 155) },
        { key: "_yoast_wpseo_focuskw", value: keyword },
      ].filter(m => m.value);

      const body: Record<string, unknown> = {};
      if (content) body.description = content;
      if (postType !== "product") { body.content = content; }
      if (seoMeta.length > 0) body.meta_data = seoMeta;

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Authorization": effectiveAuth, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_optimize_seo_content",
          action_data: { site, post_type: postType, post_id: postId, seo_title: seoTitle, keyword },
          status: "success", cost_usd: 0,
        });
        await sendTelegram(
          `✅ SEO OPTIMISÉ sur ${site} — ${postType} #${postId}\n` +
          `Titre: "${seoTitle}"\nKeyword: "${keyword}"`,
        );
        count++;
      } else {
        const err = await res.text();
        console.log("[WP_OPTIMIZE_SEO_CONTENT] PUT error:", res.status, err.slice(0, 200));
      }
    } catch (e) { console.log("[WP_OPTIMIZE_SEO_CONTENT] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_BULK_INTERNAL_LINKS ────────────────────────────────────────────
// Injects internal links into product/post descriptions.
// The agent provides LINK_MAP: a list of keyword→URL pairs to hyperlink.
//
// ACTION:WP_BULK_INTERNAL_LINKS
// SITE: realbizcourses
// POST_TYPE: product
// BATCH_SIZE: 20
// PAGE: 1
// LINK_MAP: formation business|https://realbizcourses.com/shop/;marketing digital|https://realbizcourses.com/product-category/marketing/
// END_BULK_LINKS
async function extractAndExecuteWPBulkInternalLinks(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_BULK_INTERNAL_LINKS\s+([\s\S]*?)END_BULK_LINKS/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";

      const site      = field("SITE") || "realbizcourses";
      const postType  = (field("POST_TYPE") || "product").toLowerCase();
      const batchSize = parseInt(field("BATCH_SIZE") || "20");
      const page      = parseInt(field("PAGE") || "1");
      const linkMapRaw = field("LINK_MAP");

      // Parse LINK_MAP: "keyword|url;keyword2|url2"
      const linkPairs: Array<{ keyword: string; url: string }> = linkMapRaw
        .split(";")
        .map(pair => {
          const [kw, u] = pair.split("|");
          return kw && u ? { keyword: kw.trim(), url: u.trim() } : null;
        })
        .filter(Boolean) as Array<{ keyword: string; url: string }>;

      if (linkPairs.length === 0) {
        console.log("[WP_BULK_INTERNAL_LINKS] No valid link pairs — skipped");
        continue;
      }

      const { auth, url } = wpAuthHeader(site);
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      // Fetch posts/products for this page
      const listUrl = postType === "product"
        ? `${url}/wp-json/wc/v3/products?per_page=${batchSize}&page=${page}&status=publish`
        : `${url}/wp-json/wp/v2/posts?per_page=${batchSize}&page=${page}&status=publish`;
      const listAuth = postType === "product" ? wcAuth : auth;

      const listRes = await fetch(listUrl, { headers: { "Authorization": listAuth } });
      if (!listRes.ok) {
        console.log("[WP_BULK_INTERNAL_LINKS] Fetch error:", listRes.status);
        continue;
      }

      const items = await listRes.json() as Array<Record<string, unknown>>;
      let updatedCount = 0;

      // Helper: inject link for first occurrence of keyword in HTML content
      const injectLinks = (html: string): string => {
        let result = html;
        for (const { keyword, url: linkUrl } of linkPairs) {
          const linkTag = `<a href="${linkUrl}" title="${keyword}">${keyword}</a>`;
          // Only replace first occurrence and only if not already a link
          const regex = new RegExp(`(?<!<a[^>]*>)(${keyword})(?![^<]*</a>)`, "i");
          result = result.replace(regex, linkTag);
        }
        return result;
      };

      for (const item of items) {
        const itemId = item.id as number;
        const desc = postType === "product"
          ? (item.description as string) ?? ""
          : (item.content as Record<string, unknown>)?.rendered as string ?? "";

        if (!desc) continue;

        const optimizedDesc = injectLinks(desc);
        if (optimizedDesc === desc) continue; // No links were injected

        const updateUrl = postType === "product"
          ? `${url}/wp-json/wc/v3/products/${itemId}`
          : `${url}/wp-json/wp/v2/${postType === "page" ? "pages" : "posts"}/${itemId}`;
        const updateAuth = postType === "product" ? wcAuth : auth;
        const updateBody = postType === "product"
          ? { description: optimizedDesc }
          : { content: optimizedDesc };

        try {
          const putRes = await fetch(updateUrl, {
            method: "PUT",
            headers: { "Authorization": updateAuth, "Content-Type": "application/json" },
            body: JSON.stringify(updateBody),
          });
          if (putRes.ok) updatedCount++;
        } catch (e) { console.log(`[WP_BULK_INTERNAL_LINKS] PUT error for #${itemId}:`, e); }
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_bulk_internal_links",
        action_data: { site, post_type: postType, page, batch_size: batchSize, updated: updatedCount, link_pairs: linkPairs.length },
        status: "success", cost_usd: 0,
      });
      await sendTelegram(
        `🔗 WP_BULK_INTERNAL_LINKS sur ${site} (page ${page}): ` +
        `${updatedCount}/${items.length} ${postType}s avec nouveaux liens internes (${linkPairs.length} paires)`,
      );
      count += updatedCount;
    } catch (e) { console.log("[WP_BULK_INTERNAL_LINKS] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_AUDIT_LINKS ─────────────────────────────────────────────────────
// Audits internal + external links on a batch of posts/products.
// Checks for broken links (4xx/5xx) and reports them.
//
// ACTION:WP_AUDIT_LINKS
// SITE: realbizcourses
// POST_TYPE: post
// BATCH_SIZE: 10
// PAGE: 1
// END_AUDIT_LINKS
async function extractAndExecuteWPAuditLinks(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_AUDIT_LINKS\s+([\s\S]*?)END_AUDIT_LINKS/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";

      const site      = field("SITE") || "realbizcourses";
      const postType  = (field("POST_TYPE") || "post").toLowerCase();
      const batchSize = Math.min(parseInt(field("BATCH_SIZE") || "10"), 20);
      const page      = parseInt(field("PAGE") || "1");

      const { auth, url } = wpAuthHeader(site);
      const wcKey = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_KEY") ?? Deno.env.get("WC_CONSUMER_KEY") ?? "") : (Deno.env.get("WC_CONSUMER_KEY") ?? "");
      const wcSec = site === "marcusvance" ? (Deno.env.get("MARCUS_WC_CONSUMER_SECRET") ?? Deno.env.get("WC_CONSUMER_SECRET") ?? "") : (Deno.env.get("WC_CONSUMER_SECRET") ?? "");
      const wcAuth = `Basic ${btoa(wcKey + ":" + wcSec)}`;

      const listUrl = postType === "product"
        ? `${url}/wp-json/wc/v3/products?per_page=${batchSize}&page=${page}&status=publish`
        : `${url}/wp-json/wp/v2/posts?per_page=${batchSize}&page=${page}&status=publish`;
      const listAuth = postType === "product" ? wcAuth : auth;

      const listRes = await fetch(listUrl, { headers: { "Authorization": listAuth } });
      if (!listRes.ok) continue;
      const items = await listRes.json() as Array<Record<string, unknown>>;

      const brokenLinks: Array<{ post_id: number; url: string; status: number }> = [];
      const internalCount: number[] = [];
      const externalCount: number[] = [];

      for (const item of items) {
        const itemId = item.id as number;
        const content = postType === "product"
          ? ((item.description as string) ?? "") + ((item.short_description as string) ?? "")
          : ((item.content as Record<string, unknown>)?.rendered as string) ?? "";

        // Extract all hrefs from content
        const hrefRegex = /href="([^"]+)"/gi;
        const links: string[] = [];
        let hrefMatch: RegExpExecArray | null;
        while ((hrefMatch = hrefRegex.exec(content)) !== null) {
          links.push(hrefMatch[1]);
        }

        const siteHostname = new URL(url).hostname;
        let intLinks = 0, extLinks = 0;

        for (const link of links.slice(0, 20)) { // cap at 20 per item to avoid timeout
          try {
            const linkUrl = new URL(link);
            if (linkUrl.hostname === siteHostname || linkUrl.hostname === "") {
              intLinks++;
            } else {
              extLinks++;
              // Check if broken (only external, cap to avoid timeouts)
              if (extLinks <= 3) {
                try {
                  const r = await fetch(link, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(3000) });
                  if (!r.ok) brokenLinks.push({ post_id: itemId, url: link, status: r.status });
                } catch { /* timeout/unreachable */ }
              }
            }
          } catch { /* invalid URL */ }
        }
        internalCount.push(intLinks);
        externalCount.push(extLinks);
      }

      const avgInternal = internalCount.length > 0 ? Math.round(internalCount.reduce((a, b) => a + b, 0) / internalCount.length * 10) / 10 : 0;
      const avgExternal = externalCount.length > 0 ? Math.round(externalCount.reduce((a, b) => a + b, 0) / externalCount.length * 10) / 10 : 0;

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_audit_links",
        action_data: {
          site, post_type: postType, page, items_audited: items.length,
          avg_internal_links: avgInternal, avg_external_links: avgExternal,
          broken_links: brokenLinks,
        },
        status: "success", cost_usd: 0,
      });

      const brokenMsg = brokenLinks.length > 0
        ? `\n🔴 ${brokenLinks.length} liens brisés détectés!`
        : "\n✅ Aucun lien brisé.";
      await sendTelegram(
        `🔍 WP_AUDIT_LINKS sur ${site} (${postType}s, page ${page})\n` +
        `${items.length} contenus analysés | Avg liens internes: ${avgInternal} | Avg liens externes: ${avgExternal}${brokenMsg}`,
      );
      count++;
    } catch (e) { console.log("[WP_AUDIT_LINKS] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_DELETE_PLUGIN ───────────────────────────────────────────────────
// Deletes (deactivates + removes) a plugin that is non-functional or unused.
// Only allowed for non-critical plugins (core WC/WP plugins protected).
//
// ACTION:WP_DELETE_PLUGIN
// SITE: realbizcourses
// PLUGIN: hello-dolly/hello.php
// REASON: Unused default plugin, no functionality
// END_DELETE_PLUGIN
async function extractAndExecuteWPDeletePlugin(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_DELETE_PLUGIN\s+([\s\S]*?)END_DELETE_PLUGIN/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  // Protect critical plugins — never delete these
  const PROTECTED_SLUGS = new Set([
    "woocommerce", "woo", "elementor", "elementor-pro",
    "wordfence", "jetpack", "akismet", "wp-rocket",
    "rank-math", "wordpress-seo", "litespeed-cache",
    "stripe", "woocommerce-stripe", "woocommerce-paypal",
    "learnpress", "tutor", "learndash",
    "translatepress", "polylang", "wpml",
    "really-simple-ssl", "wp-smush",
  ]);

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";

      const site   = field("SITE") || "realbizcourses";
      const plugin = field("PLUGIN"); // format: "slug/file.php"
      const reason = field("REASON") || "Non spécifié";

      if (!plugin) {
        console.log("[WP_DELETE_PLUGIN] Missing PLUGIN — skipped");
        continue;
      }

      // Check against protected list (by slug prefix)
      const slug = plugin.split("/")[0].toLowerCase();
      if (PROTECTED_SLUGS.has(slug) || [...PROTECTED_SLUGS].some(p => slug.includes(p))) {
        await sendTelegram(`🚫 WP_DELETE_PLUGIN BLOQUÉ — plugin protégé: "${plugin}" sur ${site}`);
        continue;
      }

      const { auth, url } = wpAuthHeader(site);

      // Step 1: Deactivate the plugin
      const deactivateRes = await fetch(`${url}/wp-json/wp/v2/plugins/${encodeURIComponent(plugin)}`, {
        method: "POST",
        headers: { "Authorization": auth, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "inactive" }),
      });

      // Step 2: Delete the plugin
      const deleteRes = await fetch(`${url}/wp-json/wp/v2/plugins/${encodeURIComponent(plugin)}`, {
        method: "DELETE",
        headers: { "Authorization": auth },
      });

      const deleted = deleteRes.ok || deleteRes.status === 200;

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_delete_plugin",
        action_data: { site, plugin, slug, reason, deactivated: deactivateRes.ok, deleted },
        status: deleted ? "success" : "error", cost_usd: 0,
      });

      if (deleted) {
        await sendTelegram(
          `🗑️ Plugin supprimé sur ${site}: "${plugin}"\nRaison: ${reason}`,
        );
        count++;
      } else {
        const errText = await deleteRes.text().catch(() => "unknown");
        await sendTelegram(
          `⚠️ WP_DELETE_PLUGIN échec sur ${site}: "${plugin}" (${deleteRes.status})\n${errText.slice(0, 100)}`,
        );
      }
    } catch (e) { console.log("[WP_DELETE_PLUGIN] Exception:", e); }
  }
  return count;
}

// ── ACTION:WP_MIGRATE_BATCH ───────────────────────────────────────────────────
// MIGRATION CRITIQUE: realbizcourses.com → marcusvance.com LMS
// Fetches products from realbizcourses and creates them as LMS courses on marcusvance.
// Records progress in migration_log table.
//
// ACTION:WP_MIGRATE_BATCH
// SOURCE: realbizcourses
// TARGET: marcus
// LMS_PLUGIN: tutor
// BATCH_SIZE: 10
// PAGE: 1
// END_MIGRATE_BATCH
async function extractAndExecuteWPMigrateBatch(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_MIGRATE_BATCH\s+([\s\S]*?)(?:END_MIGRATE_BATCH|END_WP_MIGRATE_BATCH|END_BATCH)/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";

      const source    = field("SOURCE") || "realbizcourses";
      const target    = field("TARGET") || "marcus";
      const lmsPlugin = (field("LMS_PLUGIN") || "tutor").toLowerCase();
      const batchSize = Math.min(parseInt(field("BATCH_SIZE") || "10"), 20);
      const page      = parseInt(field("PAGE") || "1");

      // Source site credentials (realbizcourses)
      const srcUrl    = Deno.env.get("WORDPRESS_URL") ?? "";
      const srcKey    = Deno.env.get("WC_CONSUMER_KEY") ?? "";
      const srcSec    = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
      const srcWcAuth = `Basic ${btoa(srcKey + ":" + srcSec)}`;

      // Target site credentials (marcusvance) — use same helper as rest of system
      const { auth: tgtWpAuth, url: tgtUrl } = wpAuthHeader(target.includes("marcus") ? "marcus" : target);

      // Fetch product batch from source
      const productsRes = await fetch(
        `${srcUrl}/wp-json/wc/v3/products?per_page=${batchSize}&page=${page}&status=publish&type=simple`,
        { headers: { "Authorization": srcWcAuth } },
      );

      if (!productsRes.ok) {
        console.log("[WP_MIGRATE_BATCH] Source fetch error:", productsRes.status);
        await sendTelegram(`⚠️ WP_MIGRATE_BATCH: impossible de lire les produits source (${productsRes.status})`);
        continue;
      }

      const products = await productsRes.json() as Array<Record<string, unknown>>;
      if (products.length === 0) {
        await sendTelegram(`✅ WP_MIGRATE_BATCH: Page ${page} vide — migration complète pour ce type`);
        continue;
      }

      let migratedCount = 0;
      let errorCount = 0;
      const stripHtmlFn = (html: string): string =>
        html?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ?? "";

      for (const product of products) {
        const productId   = product.id as number;
        const productName = (product.name as string) ?? "";
        const desc        = (product.description as string) ?? "";
        const shortDesc   = (product.short_description as string) ?? "";
        const price       = (product.regular_price as string) ?? "0";
        const slug        = (product.slug as string) ?? "";
        const images      = (product.images as Array<Record<string, unknown>>) ?? [];
        const featuredImg = images[0]?.src as string ?? "";
        const categories  = ((product.categories as Array<Record<string, unknown>>) ?? [])
          .map(c => (c.name as string) ?? "");

        // Check if already migrated
        const { data: existing } = await supabase
          .from("migration_log")
          .select("id")
          .eq("source_id", productId)
          .eq("item_type", "product")
          .eq("status", "done")
          .maybeSingle();

        if (existing) { continue; } // Already migrated

        // Create course on target LMS
        // Tutor LMS uses standard WP posts with post_type=courses
        // LearnPress uses post_type=lp_course
        const postType = lmsPlugin === "tutor" ? "courses" : "lp_course";

        try {
          // Create the course as a WP post
          const courseBody: Record<string, unknown> = {
            title:   productName,
            content: desc || shortDesc,
            excerpt: stripHtmlFn(shortDesc).slice(0, 500),
            status:  "publish",
            slug:    slug,
            meta: {
              _tutor_course_price:         price,
              _tutor_course_level:         "beginner",
              _tutor_course_duration:      "",
              _price:                      price,
              _regular_price:              price,
              // SEO preserved
              rank_math_title:             `${productName} — Formation ${categories[0] ?? "Business"} | MarcusVance`,
              rank_math_description:       stripHtmlFn(shortDesc || desc).slice(0, 155),
              rank_math_focus_keyword:     productName.split(" ").slice(0, 2).join(" ").toLowerCase(),
              _yoast_wpseo_title:          `${productName} — Formation ${categories[0] ?? "Business"} | MarcusVance`,
              _yoast_wpseo_metadesc:       stripHtmlFn(shortDesc || desc).slice(0, 155),
              // Migration tracking
              _migrated_from:              `${srcUrl}/product/${slug}`,
              _source_product_id:          String(productId),
            },
          };

          const createRes = await fetch(`${tgtUrl}/wp-json/wp/v2/${postType}`, {
            method: "POST",
            headers: { "Authorization": tgtWpAuth, "Content-Type": "application/json" },
            body: JSON.stringify(courseBody),
          });

          let targetId: number | null = null;
          let targetUrl: string | null = null;

          if (createRes.ok || createRes.status === 201) {
            const course = await createRes.json() as Record<string, unknown>;
            targetId  = course.id as number;
            targetUrl = course.link as string;
            migratedCount++;
          } else {
            // Fallback: create as standard WP post (if LMS CPT not available)
            const fallbackRes = await fetch(`${tgtUrl}/wp-json/wp/v2/posts`, {
              method: "POST",
              headers: { "Authorization": tgtWpAuth, "Content-Type": "application/json" },
              body: JSON.stringify({ ...courseBody, categories: [] }),
            });
            if (fallbackRes.ok || fallbackRes.status === 201) {
              const course = await fallbackRes.json() as Record<string, unknown>;
              targetId  = course.id as number;
              targetUrl = course.link as string;
              migratedCount++;
            } else {
              errorCount++;
            }
          }

          // Log migration result (insert — no unique constraint on source_id+item_type)
          const finalErrHttp = targetId ? null : `HTTP ${createRes.status} (fallback also failed)`;
          await supabase.from("migration_log").insert({
            phase: 2, item_type: "product",
            source_id: productId, source_slug: slug,
            source_url: `${srcUrl}/product/${slug}`,
            target_id: targetId, target_url: targetUrl,
            status: targetId ? "done" : "error",
            error_msg: finalErrHttp,
            migrated_by: agentId,
            migrated_at: targetId ? new Date().toISOString() : null,
          });

          // Pre-create redirect entry
          if (targetId && slug) {
            await supabase.from("migration_redirects").upsert({
              source_url: `/product/${slug}`,
              target_url: targetUrl ?? `https://marcusvance.com/courses/${slug}`,
              status_code: 301,
              active: true,
            }, { onConflict: "source_url" });
          }
        } catch (e) {
          errorCount++;
          try {
            await supabase.from("migration_log").insert({
              phase: 2, item_type: "product",
              source_id: productId, source_slug: slug,
              source_url: `${srcUrl}/product/${slug}`,
              status: "error", error_msg: String(e).slice(0, 200),
              migrated_by: agentId,
            });
          } catch { /* ignore secondary failure */ }
        }
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_migrate_batch",
        action_data: {
          source, target, lms_plugin: lmsPlugin,
          page, batch_size: batchSize,
          products_fetched: products.length,
          migrated: migratedCount,
          errors: errorCount,
        },
        status: "success", cost_usd: 0,
      });

      await sendTelegram(
        `📦 MIGRATION BATCH — Page ${page}\n` +
        `${migratedCount}/${products.length} produits migrés vers marcusvance.com LMS\n` +
        `${errorCount} erreurs | Plugin: ${lmsPlugin}\n` +
        `⚠️ Deadline: 2026-07-06 (${Math.ceil((new Date("2026-07-06").getTime() - Date.now()) / 86400000)} jours restants)`,
      );
      count += migratedCount;
    } catch (e) { console.log("[WP_MIGRATE_BATCH] Exception:", e); }
  }
  return count;
}

// ── ACTION:WC_GET_PRODUCTS_BATCH ─────────────────────────────────────────────
// Fetches a batch of unmigrated products from realbizcourses and stores their
// details in the agent's context (Telegram message + migration_log "pending" entry).
// The CTO agent then uses this info to generate WP_CREATE_LP_COURSE blocks.
//
// ACTION:WC_GET_PRODUCTS_BATCH
// PAGE: 1
// BATCH_SIZE: 5
// END_GET_PRODUCTS
async function extractAndExecuteWCGetProductsBatch(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WC_GET_PRODUCTS_BATCH\s+([\s\S]*?)(?:END_GET_PRODUCTS|END_WC_GET_PRODUCTS)/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;
  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";
      const page = parseInt(field("PAGE") || "1");
      const batchSize = Math.min(parseInt(field("BATCH_SIZE") || "5"), 10);
      const srcUrl = Deno.env.get("WORDPRESS_URL") ?? "https://realbizcourses.com";
      const srcKey = Deno.env.get("WC_CONSUMER_KEY") ?? "";
      const srcSec = Deno.env.get("WC_CONSUMER_SECRET") ?? "";
      const auth = `Basic ${btoa(srcKey + ":" + srcSec)}`;
      const res = await fetch(
        `${srcUrl}/wp-json/wc/v3/products?per_page=${batchSize}&page=${page}&status=publish`,
        { headers: { Authorization: auth } },
      );
      if (!res.ok) {
        await sendTelegram(`⚠️ WC_GET_PRODUCTS_BATCH: erreur source (${res.status})`);
        continue;
      }
      const products = await res.json() as Array<Record<string, unknown>>;

      // Filter products already in robin_migration_queue
      const queued = await supabase.from("robin_migration_queue").select("source_id");
      const queuedIds = new Set((queued.data ?? []).map((r: Record<string,unknown>) => Number(r.source_id)));
      // Also filter already done in migration_log
      const migrated = await supabase.from("migration_log")
        .select("source_id").eq("status", "done").eq("item_type", "product");
      const migratedIds = new Set((migrated.data ?? []).map((r: Record<string,unknown>) => Number(r.source_id)));
      const newProducts = products.filter(p => !queuedIds.has(Number(p.id)) && !migratedIds.has(Number(p.id)));

      if (newProducts.length === 0) {
        await sendTelegram(`✅ WC_GET_PRODUCTS_BATCH page ${page}: tous déjà dans la file Robin ou migrés`);
        continue;
      }

      // Store each product in robin_migration_queue with full data
      for (const p of newProducts) {
        const cats = ((p.categories as Array<Record<string,unknown>>) ?? []).map((c: Record<string,unknown>) => c.name).join(", ");
        const desc = String(p.description ?? p.short_description ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
        const imgUrl = (p.images as Array<Record<string,unknown>>)?.[0]?.src ?? "";
        await supabase.from("robin_migration_queue").insert({
          source_id: p.id as number,
          source_slug: p.slug as string,
          source_url: `${srcUrl}/product/${p.slug}`,
          source_price: parseFloat(String(p.regular_price ?? p.price ?? "0")),
          robin_status: "pending",
          brief_content: {
            name: p.name, description: desc, categories: cats,
            price: p.regular_price ?? p.price,
            image_url: imgUrl, slug: p.slug,
          },
        });
      }

      // Build rich context for CTO LLM to generate briefs
      let productContext = `PRODUITS À ANALYSER POUR BRIEFS ROBIN (${newProducts.length} produits):\n\n`;
      for (const p of newProducts) {
        const cats = ((p.categories as Array<Record<string,unknown>>) ?? []).map((c: Record<string,unknown>) => c.name).join(", ");
        const desc = String(p.description ?? p.short_description ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
        const imgUrl = (p.images as Array<Record<string,unknown>>)?.[0]?.src ?? "";
        productContext += `---\nID: ${p.id}\nNOM: ${p.name}\nPRIX: ${p.regular_price ?? p.price}€\nCATÉGORIES: ${cats}\nSLUG: ${p.slug}\nIMAGE: ${imgUrl}\nDESCRIPTION: ${desc}\n\n`;
      }

      // Trigger second CTO invocation to generate briefs for Robin
      const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
      const briefTask = `Tu as ${newProducts.length} produits realbizcourses.com à transformer en briefs de cours LearnPress pour Robin.

${productContext}

MISSION: Pour CHAQUE produit, génère un brief complet et envoie-le à Robin via Telegram avec le format suivant:

📚 BRIEF COURS — [TITRE ACCROCHEUR]
━━━━━━━━━━━━━━━━━━━━
💰 Prix: [X]€ | Source ID: [ID]
🔗 Source: https://realbizcourses.com/product/[slug]
🖼 Image: [URL image]

📝 DESCRIPTION LearnPress (à copier):
[Description pédagogique 150+ mots, valeur claire, en français]

📂 SECTION 1: [Titre]
  ▸ Leçon 1.1: [Titre] — [Contenu 2-3 phrases]
  ▸ Leçon 1.2: [Titre] — [Contenu 2-3 phrases]
📂 SECTION 2: [Titre]
  ▸ Leçon 2.1: [Titre] — [Contenu]
  ▸ Leçon 2.2: [Titre] — [Contenu]
📂 SECTION 3: Application pratique
  ▸ Exercice: [Titre exercice concret]

❓ QUIZ (5 questions):
Q1: [Question pertinente]? → Réponse: [A/B/C] ([bonne réponse])
Q2: [Question]? → [A] [B] [C] → Réponse: [X]
Q3: [Question]? → [A] [B] [C] → Réponse: [X]
Q4: [Question]? → [A] [B] [C] → Réponse: [X]
Q5: [Question]? → [A] [B] [C] → Réponse: [X]

✅ Robin: tape "DONE [ID]" quand le cours est créé
━━━━━━━━━━━━━━━━━━━━

Envoie chaque brief séparément via owner_message ou Telegram. Génère des titres accrocheurs (pas juste recopier le nom). Contenu en français, pédagogique et orienté résultats.`;

      await fetch(`${supabaseUrl}/functions/v1/trigger-agent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${serviceKey}`,
        },
        body: JSON.stringify({
          agent_id: "cto",
          trigger: "robin_brief_generation",
          payload: { task: briefTask },
        }),
      });

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wc_get_products_batch",
        action_data: { page, batch_size: batchSize, products_fetched: products.length, new_for_robin: newProducts.length },
        status: "success", cost_usd: 0,
      });
      count += newProducts.length;
    } catch (e) { console.log("[WC_GET_PRODUCTS_BATCH] Error:", e); }
  }
  return count;
}

// ── ACTION:ROBIN_CONFIRM_MIGRATION ───────────────────────────────────────────
// Logged when Robin confirms he created a course on marcusvance.com.
// Updates robin_migration_queue and migration_log.
//
// ACTION:ROBIN_CONFIRM_MIGRATION
// SOURCE_ID: 12345
// LP_COURSE_URL: https://marcusvance.com/cours/formation-marketing
// END_CONFIRM
async function extractAndExecuteRobinConfirmMigration(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const blocks: string[] = [];
  const parts = output.split(/ACTION:ROBIN_CONFIRM_MIGRATION/i);
  for (let i = 1; i < parts.length; i++) {
    const endIdx = parts[i].search(/END_CONFIRM/i);
    if (endIdx !== -1) blocks.push(parts[i].slice(0, endIdx));
  }
  let count = 0;
  for (const block of blocks) {
    try {
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";
      const sourceId = parseInt(field("SOURCE_ID") || "0");
      const courseUrl = field("LP_COURSE_URL") || "";
      if (!sourceId) continue;

      // Update robin_migration_queue
      await supabase.from("robin_migration_queue")
        .update({ robin_status: "done", lp_course_url: courseUrl || null, confirmed_at: new Date().toISOString() })
        .eq("source_id", sourceId);

      // Update or insert migration_log
      const existing = await supabase.from("migration_log")
        .select("id").eq("source_id", sourceId).eq("item_type", "product").single();
      if (existing.data) {
        await supabase.from("migration_log")
          .update({ status: "done", target_url: courseUrl || null, migrated_at: new Date().toISOString() })
          .eq("source_id", sourceId).eq("item_type", "product");
      } else {
        await supabase.from("migration_log").insert({
          phase: 2, item_type: "product", source_id: sourceId,
          target_url: courseUrl || null, lms_course_id: null,
          status: "done", migrated_by: "robin", migrated_at: new Date().toISOString(),
        });
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "robin_confirm_migration",
        action_data: { source_id: sourceId, lp_course_url: courseUrl },
        status: "success", cost_usd: 0,
      });

      // Check progress
      const done = await supabase.from("robin_migration_queue").select("id", { count: "exact" }).eq("robin_status", "done");
      const total = await supabase.from("robin_migration_queue").select("id", { count: "exact" });
      const doneCount = done.count ?? 0;
      const totalCount = total.count ?? 0;
      const daysLeft = Math.ceil((new Date("2026-07-06").getTime() - Date.now()) / 86400000);
      await sendTelegram(
        `✅ Cours confirmé par Robin!\n` +
        `🔗 ${courseUrl || "URL non fournie"}\n` +
        `📊 Progression: ${doneCount}/${totalCount} dans la file\n` +
        `⏳ ${daysLeft} jours avant deadline — 982 cours total\n` +
        `👏 Bravo Robin!`,
      );
      count++;
    } catch (e) { console.log("[ROBIN_CONFIRM_MIGRATION] Error:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_LP_COURSE ────────────────────────────────────────────────
// Creates a complete LearnPress course with sections, lessons and quiz.
// Called by CTO agent after analyzing product content via LLM.
//
// ACTION:WP_CREATE_LP_COURSE
// SITE: marcus
// TITLE: Formation Marketing Digital
// PRICE: 197
// SOURCE_ID: 12345
// SOURCE_SLUG: formation-marketing-digital
// THUMBNAIL_URL: https://realbizcourses.com/wp-content/uploads/image.jpg
// SECTION_1_TITLE: Introduction
// LESSON_1_1_TITLE: Bienvenue au cours
// LESSON_1_1_CONTENT: Contenu de la leçon 1...
// LESSON_1_2_TITLE: Comment suivre ce cours
// SECTION_2_TITLE: Les bases du marketing
// LESSON_2_1_TITLE: Les fondamentaux
// QUIZ_TITLE: Évaluation finale
// Q1_TEXT: Quelle est la première étape d'une stratégie marketing?
// Q1_A: Analyse du marché
// Q1_B: Création de contenu
// Q1_C: Distribution
// Q1_CORRECT: A
// DESCRIPTION: [HTML description of the course]
// END_LP_COURSE
async function extractAndExecuteWPCreateLPCourse(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  // Diagnostic: check if keyword present at all before regex
  const hasKeyword = output.includes("ACTION:WP_CREATE_LP_COURSE");
  const hasEnd = output.includes("END_LP_COURSE");
  console.log(`[WP_CREATE_LP_COURSE] invoked hasKeyword=${hasKeyword} hasEnd=${hasEnd} outputLen=${output.length}`);
  if (hasKeyword) {
    try {
      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_create_lp_course_start",
        action_data: { has_keyword: hasKeyword, has_end: hasEnd, preview: output.slice(0, 400) },
        status: "started", cost_usd: 0,
      });
    } catch { /* diagnostic only — non-critical */ }
  }
  // Use simple string split instead of regex for reliable block extraction
  const blocks: string[] = [];
  const parts = output.split(/ACTION:WP_CREATE_LP_COURSE/i);
  for (let i = 1; i < parts.length; i++) {
    const endIdx = parts[i].search(/END_LP_COURSE/i);
    if (endIdx !== -1) blocks.push(parts[i].slice(0, endIdx));
  }
  console.log(`[WP_CREATE_LP_COURSE] found ${blocks.length} blocks`);
  let count = 0;

  for (const block of blocks) {
    try {
      const field = (name: string) => {
        const result = block.match(new RegExp(`^${name}:\\s*(.+)`, "im"));
        return result?.[1]?.trim() ?? "";
      };
      const fieldLines = (name: string) => {
        const result = block.match(new RegExp(`^${name}:\\s*([\\s\\S]+?)(?=^[A-Z0-9_]+:|$)`, "im"));
        return result?.[1]?.trim() ?? "";
      };

      const site       = field("SITE") || "marcus";
      const title      = field("TITLE");
      const price      = field("PRICE") || "0";
      const sourceId   = parseInt(field("SOURCE_ID") || "0");
      const sourceSlug = field("SOURCE_SLUG");
      const thumbUrl   = field("THUMBNAIL_URL");
      const description = fieldLines("DESCRIPTION") || field("DESCRIPTION");
      if (!title) { console.log("[WP_CREATE_LP_COURSE] Missing TITLE — skip"); continue; }

      const { auth, url } = wpAuthHeader(site);

      // safeParseJson helper
      const safeParse = async (r: Response): Promise<Record<string, unknown>> => {
        const text = await r.text();
        try { return JSON.parse(text) as Record<string, unknown>; }
        catch { return { _html: true, _raw: text.slice(0, 200) }; }
      };

      // ── Step 1: Create lp_course post ──────────────────────────────────────
      let courseId: number | null = null;
      let courseUrl: string | null = null;
      const courseBody = {
        title, content: description, status: "publish",
        slug: sourceSlug || undefined,
        meta: {
          _lp_price: price, _lp_sale_price: "",
          _lp_passing_condition: "50",
          _lp_duration: "", _lp_max_students: "0",
          _migrated_from_rbc: String(sourceId),
          _source_slug: sourceSlug,
          // Rank Math SEO
          rank_math_title: `${title} | MarcusVance`,
          rank_math_description: description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 155),
          rank_math_focus_keyword: title.split(" ").slice(0, 2).join(" ").toLowerCase(),
        },
      };

      // Try LearnPress REST endpoints in order
      const lpEndpoints = [
        `${url}/wp-json/lp/v1/courses`,
        `${url}/wp-json/learnpress/v1/courses`,
        `${url}/wp-json/wp/v2/lp_course`,
      ];
      let cRes: Response | null = null;
      let lastStatus = 0;
      for (const endpoint of lpEndpoints) {
        const r = await fetch(endpoint, {
          method: "POST", headers: { Authorization: auth, "Content-Type": "application/json" },
          body: JSON.stringify({ ...courseBody, regular_price: price, price }),
        });
        lastStatus = r.status;
        if (r.ok || r.status === 201) { cRes = r; break; }
        const errText = await r.text();
        console.log(`[WP_CREATE_LP_COURSE] ${endpoint} → ${r.status}: ${errText.slice(0,150)}`);
      }

      if (cRes && (cRes.ok || cRes.status === 201)) {
        const c = await safeParse(cRes);
        // LP v1 API wraps response: { status, data: { id, ... } } or direct { id, ... }
        const inner = (c.data as Record<string, unknown>) ?? c;
        courseId = (inner.id as number) ?? (inner.ID as number) ?? (inner.course_id as number) ??
                   (c.id as number) ?? (c.ID as number) ?? null;
        courseUrl = (inner.link as string) ?? (inner.url as string) ?? (inner.permalink as string) ??
                    (c.link as string) ?? null;
        console.log(`[WP_CREATE_LP_COURSE] courseId=${courseId} keys=${Object.keys(c).join(",")} inner=${JSON.stringify(inner).slice(0,200)}`);
      } else {
        const errMsg = `All LP endpoints failed — last status: ${lastStatus}`;
        await sendTelegram(`⚠️ LP_COURSE création échoué: "${title}"\n${errMsg}`);
        await supabase.from("migration_log").insert({
          phase: 2, item_type: "product",
          source_id: sourceId, source_slug: sourceSlug,
          source_url: `https://realbizcourses.com/product/${sourceSlug}`,
          status: "error", error_msg: errMsg, migrated_by: agentId,
        });
        continue;
      }

      // ── Step 2: Upload thumbnail if provided ───────────────────────────────
      if (thumbUrl && courseId) {
        try {
          const imgRes = await fetch(thumbUrl);
          if (imgRes.ok) {
            const blob = await imgRes.arrayBuffer();
            const ext  = thumbUrl.split(".").pop()?.split("?")[0] ?? "jpg";
            const mime = ext === "png" ? "image/png" : "image/jpeg";
            const uploadRes = await fetch(`${url}/wp-json/wp/v2/media`, {
              method: "POST",
              headers: {
                Authorization: auth,
                "Content-Type": mime,
                "Content-Disposition": `attachment; filename="${sourceSlug ?? courseId}.${ext}"`,
              },
              body: blob,
            });
            if (uploadRes.ok || uploadRes.status === 201) {
              const media = await uploadRes.json() as Record<string, unknown>;
              // Try to attach thumbnail via any working LP endpoint
              for (const ep of [`${url}/wp-json/lp/v1/courses/${courseId}`, `${url}/wp-json/wp/v2/lp_course/${courseId}`]) {
                const r = await fetch(ep, { method: "PUT", headers: { Authorization: auth, "Content-Type": "application/json" }, body: JSON.stringify({ featured_media: media.id }) });
                if (r.ok) break;
              }
            }
          }
        } catch { /* thumbnail upload is non-critical */ }
      }

      // ── Step 3: Create sections ────────────────────────────────────────────
      const sectionIds: number[] = [];
      let si = 1;
      while (true) {
        const sTitle = field(`SECTION_${si}_TITLE`);
        if (!sTitle) break;
        const sRes = await fetch(`${url}/wp-json/wp/v2/lp_section`, {
          method: "POST", headers: { Authorization: auth, "Content-Type": "application/json" },
          body: JSON.stringify({
            title: sTitle, status: "publish",
            meta: { _lp_section_course_id: String(courseId), _lp_items: "[]" },
          }),
        });
        if (sRes.ok || sRes.status === 201) {
          const sec = await safeParse(sRes);
          sectionIds.push((sec.id as number) ?? 0);
        } else {
          sectionIds.push(0);
        }
        si++;
      }

      // ── Step 4: Create lessons ─────────────────────────────────────────────
      for (let s = 1; s < si; s++) {
        const sectionId = sectionIds[s - 1];
        let li = 1;
        while (true) {
          const lTitle = field(`LESSON_${s}_${li}_TITLE`);
          if (!lTitle) break;
          const lContent = field(`LESSON_${s}_${li}_CONTENT`) || "";
          await fetch(`${url}/wp-json/wp/v2/lp_lesson`, {
            method: "POST", headers: { Authorization: auth, "Content-Type": "application/json" },
            body: JSON.stringify({
              title: lTitle, content: lContent, status: "publish",
              meta: {
                _lp_lesson_course_id: String(courseId),
                _lp_lesson_section_id: String(sectionId),
                _lp_lesson_type: "text",
              },
            }),
          });
          li++;
        }
      }

      // ── Step 5: Create quiz + questions ────────────────────────────────────
      const quizTitle = field("QUIZ_TITLE") || `Quiz — ${title}`;
      const lastSectionId = sectionIds[sectionIds.length - 1] ?? 0;
      const questions: Array<{text: string; a: string; b: string; c: string; correct: string}> = [];
      let qi = 1;
      while (true) {
        const qText = field(`Q${qi}_TEXT`);
        if (!qText) break;
        questions.push({
          text: qText,
          a: field(`Q${qi}_A`), b: field(`Q${qi}_B`), c: field(`Q${qi}_C`),
          correct: (field(`Q${qi}_CORRECT`) || "A").toUpperCase(),
        });
        qi++;
      }

      if (questions.length > 0) {
        const qzRes = await fetch(`${url}/wp-json/wp/v2/lp_quiz`, {
          method: "POST", headers: { Authorization: auth, "Content-Type": "application/json" },
          body: JSON.stringify({
            title: quizTitle, status: "publish",
            meta: {
              _lp_quiz_course_id: String(courseId),
              _lp_quiz_section_id: String(lastSectionId),
              _lp_quiz_passing_grade: "50",
              _lp_quiz_duration: "60",
            },
          }),
        });
        if (qzRes.ok || qzRes.status === 201) {
          const quiz = await safeParse(qzRes) as Record<string, unknown>;
          const quizId = (quiz.id as number) ?? 0;
          for (const q of questions) {
            const answers = [
              { title: q.a, value: q.correct === "A" ? "true" : "false" },
              { title: q.b, value: q.correct === "B" ? "true" : "false" },
              { title: q.c, value: q.correct === "C" ? "true" : "false" },
            ].filter(a => a.title);
            await fetch(`${url}/wp-json/wp/v2/lp_question`, {
              method: "POST", headers: { Authorization: auth, "Content-Type": "application/json" },
              body: JSON.stringify({
                title: q.text, status: "publish",
                meta: {
                  _lp_question_quiz_id: String(quizId),
                  _lp_question_type: "multiple_choice",
                  _lp_question_answer: JSON.stringify(answers),
                },
              }),
            });
          }
        }
      }

      // ── Step 6: Log success ────────────────────────────────────────────────
      await supabase.from("migration_log").insert({
        phase: 2, item_type: "product",
        source_id: sourceId, source_slug: sourceSlug,
        source_url: `https://realbizcourses.com/product/${sourceSlug}`,
        target_id: courseId, target_url: courseUrl,
        lms_course_id: courseId,
        status: "done", migrated_by: agentId,
        migrated_at: new Date().toISOString(),
      });

      // Create 301 redirect entry
      if (sourceSlug) {
        await supabase.from("migration_redirects").upsert({
          source_url: `/product/${sourceSlug}`,
          target_url: courseUrl ?? `https://marcusvance.com/courses/${sourceSlug}`,
          status_code: 301, active: true,
        }, { onConflict: "source_url" });
      }

      await supabase.from("audit_log").insert({
        agent_id: agentId, session_id: sessionId,
        action_type: "wp_create_lp_course",
        action_data: {
          site, title, price, course_id: courseId,
          sections: sectionIds.length, lessons: si - 1,
          questions: questions.length, source_id: sourceId,
        },
        status: "success", cost_usd: 0,
      });

      await sendTelegram(
        `✅ Cours LearnPress créé sur marcusvance.com\n` +
        `📚 "${title}" | Prix: ${price}€\n` +
        `🗂 Sections: ${sectionIds.length} | Questions quiz: ${questions.length}\n` +
        `🔗 ${courseUrl ?? "URL en attente"}\n` +
        `⏳ ${Math.ceil((new Date("2026-07-06").getTime() - Date.now()) / 86400000)} jours avant deadline`,
      );
      count++;
    } catch (e) { console.log("[WP_CREATE_LP_COURSE] Error:", e); }
  }
  return count;
}

// ── ACTION:WP_CREATE_REDIRECT ─────────────────────────────────────────────────
// Creates a 301 redirect entry for migration SEO preservation.
// Records in migration_redirects table. The actual .htaccess/nginx rules
// must be applied manually by the hosting admin, but the map is generated here.
//
// ACTION:WP_CREATE_REDIRECT
// SOURCE_PATH: /product/formation-marketing-digital
// TARGET_URL: https://marcusvance.com/courses/formation-marketing-digital
// REASON: Product migrated to LMS
// END_REDIRECT
async function extractAndExecuteWPCreateRedirectMigration(
  agentId: string,
  sessionId: string,
  output: string,
  supabase: ReturnType<typeof createClient>,
): Promise<number> {
  const pattern = /ACTION:WP_CREATE_REDIRECT\s+([\s\S]*?)END_REDIRECT/gi;
  const matches = [...output.matchAll(pattern)];
  let count = 0;

  for (const m of matches) {
    try {
      const block = m[1];
      const field = (name: string) => block.match(new RegExp(`^${name}:\\s*(.+)`, "im"))?.[1]?.trim() ?? "";

      const sourcePath = field("SOURCE_PATH");
      const targetUrl  = field("TARGET_URL");
      const reason     = field("REASON") || "Migration vers marcusvance.com";

      if (!sourcePath || !targetUrl) {
        console.log("[WP_CREATE_REDIRECT] Missing SOURCE_PATH or TARGET_URL — skipped");
        continue;
      }

      const { error } = await supabase.from("migration_redirects").upsert({
        source_url: sourcePath,
        target_url: targetUrl,
        status_code: 301,
        active: true,
      }, { onConflict: "source_url" });

      if (!error) {
        await supabase.from("audit_log").insert({
          agent_id: agentId, session_id: sessionId,
          action_type: "wp_create_redirect",
          action_data: { source_path: sourcePath, target_url: targetUrl, reason },
          status: "success", cost_usd: 0,
        });
        count++;
      }
    } catch (e) { console.log("[WP_CREATE_REDIRECT] Exception:", e); }
  }

  if (count > 0) {
    await sendTelegram(`🔀 ${count} redirections 301 enregistrées pour migration realbizcourses → marcusvance`);
  }
  return count;
}
