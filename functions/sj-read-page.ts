// Reads a photo for a shop with Gemini and returns rows for the owner to review:
// - a page of the paper debt book (mode "balance" or "detail")
// - a supplier's printed invoice (mode "invoice")
// Only shops with a valid ledger key may call it. The photo is not stored anywhere by us.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

// Gemini enums may not contain an empty value, so an unknown currency is "UNKNOWN"
const SCHEMA = {
  type: "OBJECT",
  properties: {
    rows: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          amount: { type: "NUMBER" },
          qty: { type: "NUMBER" },
          currency: { type: "STRING", enum: ["USD", "LBP", "UNKNOWN"] },
          kind: { type: "STRING", enum: ["take", "pay"] },
          date: { type: "STRING" },
          note: { type: "STRING" },
          sure: { type: "NUMBER" },
        },
        required: ["name", "amount", "currency", "kind", "sure"],
      },
    },
    supplier: { type: "STRING" },
    total: { type: "NUMBER" },
  },
  required: ["rows"],
};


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

const cur = (base: string) => base === "LBP" ? "Lebanese pounds" : "US dollars";

const bookPrompt = (mode: string, base: string, names: string[]) => `You read a photo of one page of a paper debt book (دفتر ديون) from a small shop in Lebanon. It is usually handwritten in Arabic (Lebanese dialect), often old, faded or messy, sometimes with English letters or Western/Arabic-Indic digits.
Return JSON rows only for what is really written on the page. Never invent names or amounts. If a line is hard to read, still return your best reading with a low "sure" value rather than skipping it.

For every row:
- name: the customer's name as written (Arabic script stays Arabic).
- amount: a positive number. Convert Arabic-Indic digits. "ألف"/"الف"/"k" after a number means thousands (e.g. 500 ألف = 500000). A comma or dot between groups of three digits is a thousands separator.
- currency: "USD" if written with $ or دولار; "LBP" if ل.ل / ليرة / ألف or the amount is clearly Lebanese pounds (usually ≥ 1000); otherwise "UNKNOWN" (this shop's book is normally in ${cur(base)}).
- kind: "take" for a debt the customer took (عليه، أخد، دين). "pay" for money the customer paid back (دفع، واصل، سدّد، minus).
- date: YYYY-MM-DD if a date is written for that line, otherwise "".
- note: what was bought or any short detail written on the line, otherwise "".
- sure: your confidence 0..1 that BOTH name and amount are read correctly. Use below 0.7 whenever the handwriting is unclear, a digit could be another digit (1/7, 0/6, 5/50), or the row is partly hidden.

${mode === "balance"
    ? "MODE = current balance only: return ONE row per customer with what that customer owes now. If the page shows several lines for the same customer, add the debts and subtract what was paid. Use kind \"take\" (or \"pay\" only if the result means the shop owes the customer). Leave date \"\"."
    : "MODE = detailed: return one row per written line, in the order written (top to bottom, right to left)."}
${names.length ? `The shop already has these customers; if a written name is clearly one of them, use that exact spelling: ${names.slice(0, 300).join("، ")}` : ""}
Ignore page totals, headings and doodles.`;

const invoicePrompt = (base: string, names: string[]) => `You read a photo of an invoice or delivery note (فاتورة) that a wholesaler / supplier gave to a small shop in Lebanon. It may be printed or handwritten, in Arabic, English or French.
Return one row per product line actually on the invoice. Never invent lines.
- name: product name as written (keep the language; keep size/weight such as 1 كغ or 500ml).
- qty: the quantity of that line (number of units/boxes); 1 if not shown.
- amount: the LINE TOTAL (qty × unit price) as a positive number. If only the unit price is shown, multiply by qty.
- currency: "USD" or "LBP" from the invoice ($, USD, دولار / L.L, LBP, ل.ل); otherwise "UNKNOWN" (the shop normally works in ${cur(base)}).
- kind: always "take".
- date: ""; note: "".
- sure: 0..1 confidence that name, qty and amount are right; below 0.7 if unclear.
Also return supplier = the supplier/company name printed on the invoice (or ""), and total = the invoice grand total if shown (or 0).
Ignore discounts lines, VAT lines and totals as rows.${names.length ? `\nKnown suppliers of this shop: ${names.slice(0, 100).join("، ")}.` : ""}`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const { key, image, mode, base, names, build } = await req.json();
    if (typeof key !== "string" || key.length < 20) return json({ error: "not_allowed" }, 403);
    if (!build && (typeof image !== "string" || image.length < 1000)) return json({ error: "no_image" }, 400);
    if (!build && image.length > 4_000_000) return json({ error: "too_large" }, 413);
    const bad = await shopOk(key);
    if (bad) return json({ error: bad }, 403);
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
    const b = base === "LBP" ? "LBP" : "USD";
    const nm = Array.isArray(names) ? names.map(String) : [];
    const text0 = mode === "invoice" ? invoicePrompt(b, nm) : bookPrompt(mode === "detail" ? "detail" : "balance", b, nm);
    const data = build ? "" : image.replace(/^data:image\/\w+;base64,/, "");
    const body = {
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: "image/jpeg", data } }, { text: text0 }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA, thinkingConfig: { thinkingBudget: 0 } },
    };
    // the shop has its own Gemini key: hand back the request, the phone sends it to Google itself (the key never comes here)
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
    if (!g.ok) { const t = await g.text(); console.error("gemini", g.status, t.slice(0, 500)); return json({ error: "ai_failed", status: g.status }, 502); }
    const out = await g.json();
    const text = out?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
    let parsed: { rows?: unknown[]; supplier?: string; total?: number } = {};
    try { parsed = JSON.parse(text); } catch { console.error("parse", text.slice(0, 300)); return json({ error: "ai_failed" }, 502); }
    const rows = (parsed.rows || []).filter((r: any) => r && (r.name || r.amount)).slice(0, 200)
      .map((r: any) => ({ ...r, currency: r.currency === "UNKNOWN" ? "" : r.currency }));
    console.log("read", mode, rows.length, "rows", JSON.stringify(out?.usageMetadata || {}));
    return json({ rows, supplier: parsed.supplier || "", total: parsed.total || 0, model, usage: out?.usageMetadata || null });
  } catch (e) {
    console.error(e);
    return json({ error: "server" }, 500);
  }
});

