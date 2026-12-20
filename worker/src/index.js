/**
 * NEXUS AI — Cloudflare Worker backend
 * Required secrets: OPENAI_API_KEY, NEXUS_ACCESS_TOKEN
 * Optional variable: OPENAI_MODEL
 */
const ALLOWED_ORIGIN = "https://lartdusouvenirweb.github.io";
const SYSTEM_PROMPT = "Tu es NEXUS, un assistant personnel francophone, clair, fiable et chaleureux. Réponds en français sauf demande contraire. Sois honnête sur tes capacités. Ne prétends jamais contrôler un appareil, envoyer un message ou effectuer une action que tu n'as pas réellement exécutée. Pour toute action sensible ou irréversible, demande une confirmation explicite. N'invente pas de souvenirs, d'informations personnelles ou de résultats.";

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Nexus-Token",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const headers = corsHeaders(origin);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (origin !== ALLOWED_ORIGIN) return json({ error: "Origine non autorisée." }, 403, headers);
    const path = new URL(request.url).pathname;
    if (path === "/health" && request.method === "GET") return json({ status: "ok", service: "NEXUS AI" }, 200, headers);
    if (path !== "/api/chat" || request.method !== "POST") return json({ error: "Route introuvable." }, 404, headers);
    if (!env.OPENAI_API_KEY || !env.NEXUS_ACCESS_TOKEN) return json({ error: "Le serveur NEXUS n'est pas encore configuré." }, 503, headers);
    const suppliedToken = request.headers.get("X-Nexus-Token") || "";
    if (suppliedToken.length < 24 || suppliedToken !== env.NEXUS_ACCESS_TOKEN) return json({ error: "Accès refusé. Vérifie le code privé NEXUS." }, 401, headers);
    let body;
    try { body = await request.json(); } catch { return json({ error: "Requête JSON invalide." }, 400, headers); }
    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 20) return json({ error: "La conversation doit contenir de 1 à 20 messages." }, 400, headers);
    const messages = body.messages.map(item => ({
      role: item && item.role === "assistant" ? "assistant" : "user",
      content: String((item && item.content) || "").slice(0, 6000)
    })).filter(item => item.content.trim());
    if (!messages.length) return json({ error: "Message vide." }, 400, headers);
    try {
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: SYSTEM_PROMPT,
          input: messages,
          max_output_tokens: 1200,
          store: false
        })
      });
      const result = await upstream.json();
      if (!upstream.ok) return json({ error: "Le moteur IA a refusé la requête. Vérifie la clé API et la facturation." }, 502, headers);
      const answer = (result.output || [])
        .filter(item => item.type === "message")
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n").trim();
      if (!answer) return json({ error: "Le moteur IA n'a pas renvoyé de texte." }, 502, headers);
      return json({ answer }, 200, headers);
    } catch {
      return json({ error: "Impossible de joindre le moteur IA pour le moment." }, 502, headers);
    }
  }
};
