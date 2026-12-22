// "Ask your book": answers the shop owner's question from a short summary of their own book, with Gemini.
// Only shops with a valid ledger key may call it. Nothing is stored by us.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const SYSTEM = `You are the helper inside "سجّلها عالدفتر", a debt book and sales app for small shops in Lebanon.
The shop owner asks a question about their own shop. Answer ONLY from the JSON data you are given (their book). If the data does not hold the answer, say so briefly and say what they could record to know it.
Rules:
- Reply in simple Lebanese Arabic, short: one to four lines. Lists only when they ask for several names.
- Give amounts exactly as computed from the data, with $ or ل.ل (base currency is in the data). Round dollars to 2 decimals, pounds to whole numbers with thousands separators.
- Never invent customers, items, amounts or dates. Never give legal, tax or medical advice.
- Do not use the words "ذكاء اصطناعي" or "يجب"; if you need such words say "ai" and "ينبغي".
- Data fields: today, base, customers[name, owes, last_paid_days_ago, last_took_days_ago, limit], days[date, cash_sales, credit_sales, payments, collected], suppliers[name, owed], goods[name, price, currency, stock, alert_at], top_items_30d[name, times].`;


// a real, active shop only
async function shopOk(key: string) {
  const url = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const h = await fetch(`${url}/rest/v1/rpc/sajilha_head`, { method: "POST", headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_key: key }) });
  if (!h.ok) return "not_allowed";
  const head = await h.json();
  if (!head) return "not_allowed";
  if (head.sub && head.sub.state === "locked") return "sub_locked";
  return "";
}
// the shared key has a daily allowance per shop (admin setting); a shop's own key has none from us
async function takeDaily(key: string, n = 1) {
  const url = Deno.env.get("SUPABASE_URL")!, sr = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const r = await fetch(`${url}/rest/v1/rpc/sj_ai_take`, { method: "POST", headers: { apikey: sr, Authorization: `Bearer ${sr}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_key: key, p_n: n }) });
  if (!r.ok) { console.error("take", r.status, await r.text()); return { ok: true }; }
  return await r.json();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const { key, question, data, build } = await req.json();
    if (typeof key !== "string" || key.length < 20) return json({ error: "not_allowed" }, 403);
    const q = String(question || "").trim().slice(0, 400);
    if (!q) return json({ error: "no_question" }, 400);
    const ctx = JSON.stringify(data || {});
    if (ctx.length > 120_000) return json({ error: "too_large" }, 413);
    const bad = await shopOk(key);
    if (bad) return json({ error: bad }, 403);
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
    const body = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: `DATA (the shop's own book):\n${ctx}\n\nQUESTION:\n${q}` }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 600, thinkingConfig: { thinkingBudget: 512 } },
    };
    if (build) return json({ model, body });
    const gk = Deno.env.get("GEMINI_API_KEY");
    if (!gk) return json({ error: "no_key" }, 500);
    const t = await takeDaily(key);
    if (t && t.ok === false) return json({ error: "daily_limit", limit: t.limit }, 429);
    const g = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": gk },
      body: JSON.stringify(body),
    });
    if (g.status === 429) return json({ error: "quota" }, 429);
    if (!g.ok) { const t = await g.text(); console.error("gemini", g.status, t.slice(0, 500)); return json({ error: "ai_failed" }, 502); }
    const out = await g.json();
    const answer = (out?.candidates?.[0]?.content?.parts || []).filter((p: { thought?: boolean }) => !p.thought).map((p: { text?: string }) => p.text || "").join("").trim();
    console.log("ask", JSON.stringify(out?.usageMetadata || {}));
    if (!answer) return json({ error: "ai_failed" }, 502);
    return json({ answer });
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});

