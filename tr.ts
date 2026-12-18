// tr: Bangla → English for people reading the app in English (task titles, notices, labels the dictionary doesn't know).
// Results are cached forever in yg_tr_cache, so each text is translated by the AI only once.
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
let SK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
if (!SK) { try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); SK = k.default || Object.values(k)[0] as string || ""; } catch (_) {} }
const admin = createClient(Deno.env.get("SUPABASE_URL")!, SK, { auth: { persistSession: false } });

async function sha(s: string) {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return Array.from(h).map(v => v.toString(16).padStart(2, "0")).join("").slice(0, 40);
}
const PROMPT = `Translate each Bangla text below into natural, short, professional English for a company team app (travel agency "MY TRAVELMATE").
Rules: keep the meaning exactly; keep people's names, brand names, page names, numbers, dates, times, emojis, URLs and symbols as they are; keep any English that is already there; never add explanations.
Return ONLY a JSON object: {"t":["translation 1","translation 2",...]} with exactly one item per input, in the same order.`;

async function ai(texts: string[]): Promise<string[] | null> {
  const body = PROMPT + "\n\nInput (JSON array):\n" + JSON.stringify(texts);
  const tries: { url: string; key?: string; model: string }[] = [];
  const G = Deno.env.get("GROQ_API_KEY"), O = Deno.env.get("OPENROUTER_API_KEY"), M = Deno.env.get("MISTRAL_API_KEY");
  if (G) tries.push({ url: "https://api.groq.com/openai/v1/chat/completions", key: G, model: "openai/gpt-oss-120b" }, { url: "https://api.groq.com/openai/v1/chat/completions", key: G, model: "llama-3.3-70b-versatile" });
  if (M) tries.push({ url: "https://api.mistral.ai/v1/chat/completions", key: M, model: "mistral-small-latest" });
  if (O) tries.push({ url: "https://openrouter.ai/api/v1/chat/completions", key: O, model: "meta-llama/llama-3.3-70b-instruct:free" });
  for (const t of tries) {
    try {
      const r = await fetch(t.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t.key },
        body: JSON.stringify({ model: t.model, temperature: 0, max_tokens: 4000, messages: [{ role: "user", content: body }] }) });
      if (!r.ok) continue;
      const d = await r.json();
      const txt = String(d?.choices?.[0]?.message?.content || "");
      const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
      if (Array.isArray(o.t) && o.t.length === texts.length) return o.t.map((x: unknown) => String(x || ""));
    } catch (_) { /* next provider */ }
  }
  const GEM = Deno.env.get("GEMINI_API_KEY");
  if (GEM) {
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + GEM, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: body }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }) });
      const d = await r.json();
      const txt = ((d?.candidates?.[0]?.content?.parts) || []).map((p: any) => p.text || "").join("");
      const o = JSON.parse(txt.slice(txt.indexOf("{"), txt.lastIndexOf("}") + 1));
      if (Array.isArray(o.t) && o.t.length === texts.length) return o.t.map((x: unknown) => String(x || ""));
    } catch (_) {}
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await admin.auth.getUser(jwt);
    if (!u || !u.user) return json({ error: "AUTH" }, 401);
    const b = await req.json().catch(() => ({}));
    const texts: string[] = [...new Set((Array.isArray(b?.texts) ? b.texts : []).map((x: unknown) => String(x || "").trim()).filter((x: string) => x && x.length <= 800 && /[\u0980-\u09FF]/.test(x)))].slice(0, 40) as string[];
    if (!texts.length) return json({ t: {} });
    const hs = await Promise.all(texts.map(sha));
    const { data: rows } = await admin.from("yg_tr_cache").select("h,en").in("h", hs);
    const have: Record<string, string> = {}; (rows || []).forEach((r: any) => have[r.h] = r.en);
    const miss = texts.filter((_, i) => !(hs[i] in have));
    if (miss.length) {
      const out = await ai(miss);
      if (out) {
        const ins = miss.map((s, i) => ({ h: hs[texts.indexOf(s)], src: s, en: out[i] })).filter(x => x.en && !/[\u0980-\u09FF]/.test(x.en));
        ins.forEach(x => have[x.h] = x.en);
        if (ins.length) await admin.from("yg_tr_cache").upsert(ins, { onConflict: "h" });
      }
    }
    const t: Record<string, string> = {};
    texts.forEach((s, i) => { if (have[hs[i]]) t[s] = have[hs[i]]; });
    return json({ t });
  } catch (e) {
    return json({ error: String(e).slice(0, 200) }, 500);
  }
});
