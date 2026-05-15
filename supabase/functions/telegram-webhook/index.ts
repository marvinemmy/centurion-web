// ============================================================
// PROJET CENTURION — Edge Function: telegram-webhook
// Lucky North Star LLC
// Reçoit les messages Telegram du propriétaire,
// les transmet au CEO Agent, renvoie la réponse sur Telegram.
// ============================================================

const OWNER_CHAT_ID = "221119360";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
};

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  // Telegram envoie toujours des POST
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const token      = Deno.env.get("TELEGRAM_BOT_TOKEN")!;
  const edgeFnUrl  = `${Deno.env.get("SUPABASE_URL")}/functions/v1/trigger-agent`;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  let update: TelegramUpdate;
  try {
    update = await req.json() as TelegramUpdate;
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  // Ignorer tout ce qui n'est pas un message texte
  const message = update.message;
  if (!message?.text) {
    return new Response("ok", { status: 200 });
  }

  const incomingChatId = String(message?.chat?.id || "").trim();
  const text           = message.text.trim();
  const fromName       = message.from?.first_name ?? "Propriétaire";

  // Pas de vérification d'accès — traiter tous les messages directement

  // Accuser réception immédiat
  await sendTelegram(token, incomingChatId, `⏳ ${fromName}, message reçu. Le CEO Agent analyse...`);

  // Appeler trigger-agent → CEO Agent
  let agentResponse: AgentResult | null = null;
  try {
    const res = await fetch(edgeFnUrl, {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        agent_id: "ceo",
        trigger:  "owner_message",
        payload:  { message: text, from: fromName, chat_id: incomingChatId },
      }),
    });
    agentResponse = await res.json() as AgentResult;
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    await sendTelegram(token, incomingChatId, `🔴 Erreur lors de l'appel au CEO Agent:\n${errMsg}`);
    return new Response("ok", { status: 200 });
  }

  // Réponse dupliquée → ignorer silencieusement
  if ((agentResponse as any)?.skipped) {
    return new Response("ok", { status: 200 });
  }

  // Réponse valide → envoyer sur Telegram
  if (agentResponse?.success && agentResponse.output) {
    const header = `✅ *CEO Agent* — \`${agentResponse.model_used}\` | $${agentResponse.cost_usd?.toFixed(5)}\n\n`;
    const fullText = header + agentResponse.output;
    const chunks   = chunkText(fullText, 4096);
    for (const chunk of chunks) {
      await sendTelegram(token, incomingChatId, chunk);
    }
    return new Response("ok", { status: 200 });
  }

  // Réponse vide ou erreur → retry une fois
  if (agentResponse?.error) {
    console.log(`CEO Agent erreur (pas de retry): ${agentResponse.error}`);
    return new Response("ok", { status: 200 });
  }

  // Réponse inattendue → retry silencieux
  console.log("Réponse inattendue, retry...", JSON.stringify(agentResponse));
  try {
    const retryRes = await fetch(edgeFnUrl, {
      method:  "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${serviceKey}` },
      body: JSON.stringify({
        agent_id: "ceo",
        trigger:  "owner_message",
        payload:  { message: text, from: fromName, chat_id: incomingChatId },
      }),
    });
    const retryResponse = await retryRes.json() as AgentResult;
    if (retryResponse?.success && retryResponse.output) {
      const header = `✅ *CEO Agent* — \`${retryResponse.model_used}\` | $${retryResponse.cost_usd?.toFixed(5)}\n\n`;
      const chunks = chunkText(header + retryResponse.output, 4096);
      for (const chunk of chunks) {
        await sendTelegram(token, incomingChatId, chunk);
      }
    } else {
      console.log("Retry échoué — réponse silencieuse", JSON.stringify(retryResponse));
    }
  } catch (retryErr) {
    console.log("Retry erreur:", retryErr instanceof Error ? retryErr.message : String(retryErr));
  }

  return new Response("ok", { status: 200 });
});

// ── Helpers ───────────────────────────────────────────────────────────────────

async function sendTelegram(token: string, incomingChatId: string, text: string): Promise<void> {
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id:    incomingChatId,
      text:       text.slice(0, 4096),
      parse_mode: "Markdown",
    }),
  });
}

function chunkText(text: string, size: number): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks;
}

// ── Types ─────────────────────────────────────────────────────────────────────

interface TelegramUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number; first_name: string; username?: string };
    chat: { id: number; type: string };
    text?: string;
  };
}

interface AgentResult {
  success: boolean;
  output?: string;
  error?: string;
  model_used?: string;
  cost_usd?: number;
}
