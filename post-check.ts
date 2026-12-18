// ✨ post-check: AI review of a banner + caption before posting (Groq free → Mistral free → Gemini)
import { createClient } from "npm:@supabase/supabase-js@2";
import { encodeBase64 } from "jsr:@std/encoding@1/base64";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const DAILY_LIMIT = 60;
let GROQ_MODELS: string[] | null = null; let GROQ_ALL = "";
async function groqModels(key: string): Promise<string[]> {
  if (GROQ_MODELS) return GROQ_MODELS;
  try {
    const r = await fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: "Bearer " + key } });
    const d = await r.json();
    GROQ_ALL = (d.data || []).map((m: any) => String(m.id)).join(","); const ids = (d.data || []).map((m: any) => String(m.id)).filter((n: string) => /scout|maverick|vision|qwen|-vl|llava|gemma/i.test(n) && !/guard|whisper|orpheus/i.test(n));
    ids.sort((a: string, b: string) => (/scout|vl|vision/.test(a) ? 0 : 1) - (/scout|vl|vision/.test(b) ? 0 : 1));
    GROQ_MODELS = ids.length ? ids.slice(0, 3) : ["meta-llama/llama-4-scout-17b-16e-instruct"];
  } catch (_) { GROQ_MODELS = ["meta-llama/llama-4-scout-17b-16e-instruct"]; }
  return GROQ_MODELS;
}
let OR_MODELS: string[] | null = null;
async function orModels(key: string): Promise<string[]> {
  if (OR_MODELS) return OR_MODELS;
  try {
    const r = await fetch("https://openrouter.ai/api/v1/models", { headers: { Authorization: "Bearer " + key } });
    const d = await r.json();
    const ids = (d.data || []).filter((m: any) => String(m.id).endsWith(":free") && ((m.architecture && (m.architecture.input_modalities || [])).includes("image") || /image/.test((m.architecture && m.architecture.modality) || "")))
      .map((m: any) => String(m.id));
    ids.sort((a: string, b: string) => (/qwen.*vl|gemma-3|llama-4|mistral/i.test(a) ? 0 : 1) - (/qwen.*vl|gemma-3|llama-4|mistral/i.test(b) ? 0 : 1));
    OR_MODELS = ids.slice(0, 4);
  } catch (_) { OR_MODELS = []; }
  return OR_MODELS;
}
type Att = { model: string; ok: boolean; status: number; text: string; err: string };
async function openaiStyle(url: string, key: string, model: string, prompt: string, img: string | null, jsonMode = true): Promise<Att> {
  const content: any[] = [{ type: "text", text: prompt }];
  if (img) content.push({ type: "image_url", image_url: { url: img } });
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ model, temperature: 0, max_tokens: 2048, ...(jsonMode ? { response_format: { type: "json_object" } } : {}), messages: [{ role: "user", content }] }) });
  const d = await r.json().catch(() => ({}));
  return { model, ok: r.ok, status: r.status, text: (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "", err: ((d.error && (d.error.message || d.error)) || "").toString().slice(0, 160) };
}
async function gemini(key: string, prompt: string, mime: string, b64: string | null): Promise<Att> {
  const parts: any[] = [{ text: prompt }]; if (b64) parts.push({ inline_data: { mime_type: mime, data: b64 } });
  const model = "gemini-flash-latest";
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + key, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0, responseMimeType: "application/json" } }) });
  const d = await r.json().catch(() => ({}));
  const text = ((d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts) || []).filter((p: any) => !p.thought).map((p: any) => p.text || "").join("");
  return { model, ok: r.ok, status: r.status, text, err: ((d.error && d.error.message) || "").slice(0, 160) };
}

const RULES = `তুমি "Yaqeen Group"-এর সিনিয়র সোশ্যাল মিডিয়া এডিটর। টিম মেম্বার Facebook-এ পোস্ট দেওয়ার আগে তার ব্যানার (ছবি) আর ক্যাপশন যাচাই করছ। বাংলাদেশের দর্শকের জন্য লেখা। তুমি ন্যায্য ও বাস্তববাদী রিভিউয়ার — পরিষ্কার, পড়া যায় এমন, টপিকের সাথে মেলে এমন ব্যানার পাস করাবে; শুধু সত্যিকারের বড় সমস্যায় আটকাবে, ছোটখাটো বিষয় পরামর্শ (tips) হিসেবে দেবে। পোস্টার/ক্যাপশন বাংলায় বা ইংরেজিতে হতে পারে, কিন্তু একটা ব্যানারে একটাই ভাষা।

কোম্পানির তথ্য:
- MY TRAVELMATE: Malaysia-তে উচ্চশিক্ষা (student consultancy) + সব ভিসার কাজ (Malaysia tourist/student visa)।
- Halal Safaar: এয়ার টিকিট, ট্যুর প্যাকেজ, হালাল ট্রাভেল, হোটেল।
- পাকুল্লা ব্রাঞ্চ: MY TRAVELMATE-এরই শাখা — পাকুল্লার পোস্টে "MY TravelMate" নাম/লোগো থাকা সম্পূর্ণ ঠিক, এটাকে ব্র্যান্ড মেশানো ধরবে না। টাঙ্গাইলের পাকুল্লা বাজারের লোকাল দোকান (প্রিন্ট, ফটোকপি, অনলাইন আবেদন, টিকিট, কাউন্সেলিং)।
- "হেল্প পোস্ট" (ওয়েবসাইট/Yaqeen Hisab/অ্যাপ বিষয়ে তথ্য): কোনো কোম্পানির নাম/লোগো/ব্র্যান্ডিং থাকবে না।
- Yaqeen Business Solution: ওয়েবসাইট তৈরি, Yaqeen Hisab, অ্যাপ/সফটওয়্যার, ডিজিটাল মার্কেটিং সার্ভিসের পেজ — নিজের নাম/লোগো থাকতে পারে।
- Yaqeen Shifa: স্বাস্থ্য ও ওষুধ সচেতনতার পেজ — ভ্রমণ কোম্পানির নিয়ম (ভিসা ইত্যাদি) এখানে প্রযোজ্য না। ওষুধের ব্র্যান্ডের প্রচার, "রোগ নিশ্চিত সেরে যাবে" ধরনের দাবি, বা নিজে থেকে ওষুধের ডোজ লেখা থাকলে high issue; স্পষ্ট ভুল স্বাস্থ্য তথ্য থাকলে ধরো, শেষে "ডাক্তার/ফার্মাসিস্টের পরামর্শ নিন" ধরনের লাইন থাকলে ভালো।

নিয়ম (ভাঙলে issue দাও):
1. ব্যানার ও ক্যাপশন — দুটোই টপিকের সাথে মিলতে হবে।
2. ভিসার পোস্ট শুধু Malaysia নিয়ে। টিকিটের পোস্ট শুধু এয়ার টিকিট — বাস টিকিট না।
3. "ভিসা গ্যারান্টি", "১০০% ভিসা", "নিশ্চিত ভিসা" — এমন দাবি একদম নিষেধ (high)।
4. বানানো দাম/পরিসংখ্যান/অফার নিষেধ। দাম বা ভাড়া থাকলে মনে করিয়ে দাও যেন আসল পোর্টাল থেকে মিলিয়ে নেয় (medium)।
5. ছবিতে কোনো নারী/মেয়ের ছবি থাকবে না (high)।
6. এক ব্র্যান্ডের পোস্টে অন্য ব্র্যান্ডের লোগো/নাম থাকবে না (MY TRAVELMATE আর Halal Safaar মেশানো যাবে না) (high)।
7. গ্রুপের তথ্যভিত্তিক পোস্ট বিক্রির বিজ্ঞাপনের মতো হবে না — মানুষকে দরকারি তথ্য দেবে। শেষে "প্রশ্ন থাকলে কমেন্টে জানান" ধরনের লাইন থাকলে ভালো।
8. ক্যাপশন ছোট ও সহজ (মোটামুটি ৪০–১২০ শব্দ), প্রথম লাইনে আকর্ষণীয় hook, ভুল তথ্য নেই।
9. ব্যানারে বড় করে একটা আকর্ষণীয় hook লাইন + ব্র্যান্ড; লেখা পড়া যায়; ছবি টপিকের সাথে সম্পর্কিত; অতিরিক্ত লেখা ঠাসা না। (ব্র্যান্ড বা hook না থাকলে medium issue — high না।)
10. ব্যানারের লেখা আর ক্যাপশনে বানান ও ব্যাকরণ ভুল খুঁজে বের করো — বাংলা হলে বাংলা বানান, English হলে English spelling, grammar ও punctuation।
11. অভ্যন্তরীণ/গোপন ব্যবসায়িক তথ্য (কমিশন, ভেতরের দাম, ক্লায়েন্টের ব্যক্তিগত তথ্য) থাকলে high issue।
12. Malaysia-র ভিসা/নিয়ম সম্পর্কে স্পষ্ট ভুল তথ্য থাকলে ধরো; নিশ্চিত না হলে "যাচাই করে নিন" বলো — নিজে নতুন তথ্য বানাবে না।
13. এক ভাষা: ব্যানারের মূল লেখা (হেডলাইন ও বাক্য) একটা ভাষায় হওয়া উচিত — হয় বাংলা, নয় English। হেডলাইন বা পুরো বাক্য দুই ভাষায় মেশানো থাকলে medium issue দাও। ব্র্যান্ডের নাম/লোগো, ওয়েবসাইট, ফোন, ইমেইল এবং প্রচলিত দু-একটা ইংরেজি শব্দ (যেমন Visa, Malaysia, Online, Air Ticket) থাকলে সমস্যা না।
14. AI-এর ছাপ: শুধু স্পষ্ট ও চোখে পড়ার মতো ত্রুটি ধরবে — ভাঙা/অর্থহীন অক্ষর, ছবির লেখায় ভুল বানান, বিকৃত হাত-মুখ। এগুলো medium issue। সামান্য "AI-এর মতো" স্টাইল হলে শুধু tip দেবে, স্কোর কাটবে না।
15. ডিজাইন: লেখা পড়া যায় কিনা, লেখা কেটে যায়নি (cropped না), ছবি ঝাপসা না, টপিকের সাথে মেলে — এগুলোই মূল শর্ত। লেখা কেটে যাওয়া, পড়াই যায় না, বা ছবি নষ্ট — এগুলো high issue। লেআউট, ফন্ট, রঙ উন্নতির কথা tips হিসেবে দেবে।
16. স্কোর: পরিষ্কার, পড়া যায়, টপিকের সাথে মেলে এবং বড় কোনো নিয়ম ভাঙেনি — এমন ব্যানার ৭ বা তার বেশি পাবে। ছোটখাটো উন্নতির সুযোগ থাকলেও ৭ দেওয়া যাবে। ভাষা মেশানো বা AI-এর স্পষ্ট ত্রুটি থাকলে ৬ দাও।

স্কোর ০–১০। verdict: "ok" (৭+ — পোস্ট করা যাবে), "fix" (৪–৬ — পোস্ট করা যাবে না, ঠিক করতে হবে), "redo" (০–৩ — নতুন করে বানাতে হবে)। কোম্পানির নিয়ম: ৭-এর নিচে স্কোর মানে পোস্ট করা যাবে না, তাই স্কোর সাবধানে ও ন্যায্যভাবে দাও। ভিসা গ্যারান্টি, নারীর ছবি, দুই ব্র্যান্ড (MY TRAVELMATE ও Halal Safaar) মেশানো, গোপন তথ্য, টপিকের সাথে একদম না মেলা, বা লেখা কেটে যাওয়া/পড়া না যাওয়া — এগুলোর যেকোনোটা থাকলে স্কোর অবশ্যই ৬ বা তার নিচে দেবে। শুধু medium/low issue থাকলে স্কোর ৭ বা বেশি দিতে পারো।
ফিডব্যাক (summary, issues, tips, good) সহজ বাংলায় লেখো (প্রয়োজনে ইংরেজি শব্দ রাখো)। কিন্তু improved_caption আর spelling-এর \"right\" অবশ্যই মূল লেখার ভাষাতেই হবে — English ক্যাপশন হলে ঠিক করা ক্যাপশনও English-এ। ভদ্র, উৎসাহ দেওয়ার মতো, কিন্তু সৎ।

শুধু এই JSON দাও:
{"score":0,"verdict":"ok|fix|redo","summary":"এক লাইনে মূল কথা","banner_match":true,"caption_match":true,"good":["যা ভালো হয়েছে"],"issues":[{"severity":"high|medium|low","where":"banner|caption","text":"সমস্যা আর কীভাবে ঠিক করবে"}],"spelling":[{"wrong":"ভুল","right":"সঠিক"}],"banner_tips":["ব্যানার উন্নতির পরামর্শ"],"improved_caption":"ঠিক করা ক্যাপশন (ক্যাপশন না দিলে টপিক অনুযায়ী একটা ছোট ক্যাপশন লিখে দাও)"}`;

const STRICT = `

=== অফিসিয়াল পেজের পোস্ট — কড়া যাচাই (আগের যেকোনো নরম নির্দেশনার চেয়ে এগুলো অগ্রাধিকার পাবে) ===
এই পোস্ট কোম্পানির অফিসিয়াল Facebook পেজে যাবে, তাই খুব কড়াভাবে যাচাই করো। সাধারণ বা দায়সারা ব্যানার পাস করাবে না; সন্দেহ থাকলে কম স্কোর দেবে।
A. এক ভাষা: ব্যানারের সব লেখা একটাই ভাষায় — পুরো বাংলা বা পুরো English। হেডলাইন/বাক্যে বাংলা-English মেশানো থাকলে high issue। ব্যতিক্রম শুধু ব্র্যান্ডের নাম/লোগো, ওয়েবসাইট, ফোন, ইমেইল।
B. AI-এর ছাপ থাকবে না: ভাঙা/বিকৃত অক্ষর (বিশেষ করে বাংলা যুক্তাক্ষর), ছবির লেখায় ভুল বানান, অস্বাভাবিক হাত-মুখ, গলে যাওয়া বস্তু, অবাস্তব চকচকে চেহারা, অতিরিক্ত গ্লো — যেকোনোটা থাকলে high issue।
C. প্রফেশনাল ডিজাইন: পরিষ্কার লেআউট, স্পষ্ট হেডলাইন, সর্বোচ্চ ২ ধরনের ফন্ট, ভালো কনট্রাস্ট, মোবাইলে পড়া যায়, ঝকঝকে ছবি, ব্র্যান্ড স্পষ্ট। অগোছালো, সস্তা টেমপ্লেটের মতো বা দায়সারা হলে স্কোর ৬ বা কম।
D. স্কোর: ৭ তখনই দেবে যখন একজন অভিজ্ঞ গ্রাফিক ডিজাইনার এটা অফিসিয়াল পেজে দিতে রাজি হবেন। ৯–১০ খুব কম দেবে। কোনো high issue থাকলে স্কোর সর্বোচ্চ ৫।`;
const HONEST = `

=== সত্যতার নিয়ম (সবচেয়ে গুরুত্বপূর্ণ) ===
- শুধু সেই সমস্যাই লিখবে যা ছবিতে বা ক্যাপশনে তুমি নিজের চোখে স্পষ্ট দেখছ। অনুমান বা সন্দেহ থেকে কোনো issue লিখবে না।
- "লেখা কেটে গেছে / cropped" তখনই বলবে যখন অক্ষর সত্যিই ছবির কিনারায় এসে অর্ধেক কাটা। পুরো শব্দ পড়া গেলে সেটা cropped না।
- দুটো লেখা/নম্বর "মিলছে না" বলার আগে দুটোই হুবহু উদ্ধৃত করো; হুবহু এক হলে সেটা সমস্যা না।
- প্রতিটা high issue-তে ছবির ঠিক কোন লেখা/অংশ নিয়ে সমস্যা, সেটা উদ্ধৃতিসহ লিখবে।`;
const VERIFY = `তুমি একজন কঠোর কিন্তু সৎ যাচাইকারী। আরেকটি AI নিচের ব্যানার ও ক্যাপশন দেখে কিছু সমস্যা বলেছে — এর মধ্যে কিছু ভুল (hallucination) হতে পারে।
ছবিটা খুব মনোযোগ দিয়ে, প্রতিটা লেখা পড়ে দেখো। প্রতিটা সমস্যার জন্য বলো সেটা সত্যিই ছবিতে/ক্যাপশনে স্পষ্টভাবে আছে কিনা (real=true/false)। লেখা পুরোপুরি পড়া গেলে "কেটে গেছে" দাবি false। দুইটা নম্বর/লেখা হুবহু এক হলে "মিলছে না" দাবি false।
তারপর শুধু সত্যিকারের সমস্যাগুলো বিবেচনা করে ব্যানার+ক্যাপশনকে ১০-এর মধ্যে নতুন স্কোর দাও (৭ = অফিসিয়াল পেজে দেওয়ার মতো)।
শুধু এই JSON দেবে: {"checks":[{"n":1,"real":true,"why":"এক লাইনে কারণ"}],"score":0}`;
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uac00-\ud7af]+/;
const FOREIGN_CLAIM = /চাইনিজ|চীনা|জাপানি|কোরিয়ান|chinese|japanese|korean|cjk/i;
async function sha(x: Uint8Array | string): Promise<string> {
  const data = typeof x === "string" ? new TextEncoder().encode(x) : x;
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", data as BufferSource));
  return Array.from(h).map(v => v.toString(16).padStart(2, "0")).join("").slice(0, 32);
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const GROQ = Deno.env.get("GROQ_API_KEY"), MISTRAL = Deno.env.get("MISTRAL_API_KEY"), GEM = Deno.env.get("GEMINI_API_KEY"), OR = Deno.env.get("OPENROUTER_API_KEY");
    if (!GROQ && !MISTRAL && !GEM && !OR) return json({ error: "NO_KEY" }, 500);
    let SK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    if (!SK) { try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); SK = k.default || Object.values(k)[0] as string || ""; } catch (_) {} }
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, SK, { auth: { persistSession: false } });
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await admin.auth.getUser(jwt);
    const user = u && u.user; if (!user) return json({ error: "AUTH" }, 401);
    const b = await req.json();
    const topic = String(b.topic || "").slice(0, 400), caption = String(b.caption || "").slice(0, 4000), title = String(b.title || "").slice(0, 300);
    const path = b.image_path ? String(b.image_path) : null;
    if (!topic) return json({ error: "টপিক দরকার" }, 400);
    if (!path && caption.length < 10) return json({ error: "ব্যানার অথবা ক্যাপশন দিন" }, 400);
    if (path && !path.startsWith(user.id + "/")) return json({ error: "ভুল ফাইল" }, 403);
    const since = new Date(Date.now() - 864e5).toISOString();
    const { count } = await admin.from("yg_post_checks").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", since);
    if ((count || 0) >= DAILY_LIMIT) return json({ error: "আজকের চেক লিমিট শেষ (" + DAILY_LIMIT + "টা)। কাল আবার চেষ্টা করুন।" }, 429);

    // max 3 real AI checks per post slot — after that the banner goes straight to admin review (saves the daily AI limit)
    if (b.item_id && path) {
      const { count: tried } = await admin.from("yg_post_checks").select("id", { count: "exact", head: true }).eq("item_id", b.item_id).eq("ai_unavailable", false);
      if ((tried || 0) >= 3) {
        const note = { ai_unavailable: true, max_tries: true, summary: "এই পোস্টে ৩ বার AI চেক হয়ে গেছে — ব্যানার এখন অ্যাডমিনের রিভিউতে গেছে", issues: [] };
        const { data: row } = await admin.from("yg_post_checks").insert({ user_id: user.id, task_id: b.task_id || null, item_id: b.item_id, topic, caption, image_path: path, model: "none", score: 0, verdict: "redo", result: note, ai_unavailable: true }).select("id").single();
        return json({ id: row && row.id, model: "none", score: 0, verdict: "redo", ...note });
      }
    }
    let mime = "image/jpeg", b64: string | null = null, imgHash = "";
    if (path) {
      const { data: f, error: fe } = await admin.storage.from("proofs").download(path);
      if (fe || !f) return json({ error: "ব্যানার পাওয়া যায়নি" }, 400);
      mime = f.type || "image/jpeg"; const bytes = new Uint8Array(await f.arrayBuffer()); imgHash = await sha(bytes); b64 = encodeBase64(bytes);
    }
    const capHash = await sha(caption.trim());
    // same banner + same caption as an earlier AI check of this post → same result (no lottery by re-submitting)
    let prev: any = null;
    if (b.item_id) {
      const { data: pv } = await admin.from("yg_post_checks").select("id,score,verdict,result,model").eq("item_id", b.item_id).eq("ai_unavailable", false).order("created_at", { ascending: false }).limit(5);
      const same = (pv || []).find((r: any) => r.result && r.result.h && r.result.h.img === imgHash && r.result.h.cap === capHash);
      if (same) { const rr = { ...same.result, repeat: true, summary: "♻️ আগের মতোই একই ব্যানার ও ক্যাপশন — ফলাফল বদলাবে না। " + String(same.result.summary || "") }; return json({ id: same.id, model: same.model, ...rr, score: same.score, verdict: same.verdict }); }
      prev = (pv || []).find((r: any) => r.verdict !== "ok" && r.result && Array.isArray(r.result.issues) && r.result.issues.some((i: any) => i && (i.severity === "high" || i.severity === "medium")));
    }
    const official = /ফেসবুক পোস্ট|শিফা/.test(title);
    // learning from the admin: past AI mistakes the admin corrected are shown to the AI as "do not repeat"
    let LESSONS = "";
    try {
      const { data: fp } = await admin.from("yg_post_checks").select("result,admin_note").eq("admin_verdict", "approved").eq("ai_unavailable", false).lt("score", 7).order("reviewed_at", { ascending: false }).limit(8);
      const { data: fn } = await admin.from("yg_post_checks").select("admin_note").eq("admin_verdict", "rejected").not("admin_note", "is", null).order("reviewed_at", { ascending: false }).limit(6);
      const wrong: string[] = [];
      (fp || []).forEach((r: any) => {
        const hi = (r.result && Array.isArray(r.result.issues) ? r.result.issues : []).filter((i: any) => i && i.severity !== "low").map((i: any) => String(i.text || "").slice(0, 160));
        if (hi.length) wrong.push("- ভুল দাবি: " + hi.slice(0, 2).join(" / ") + (r.admin_note ? " → অ্যাডমিন: " + String(r.admin_note).slice(0, 160) : ""));
      });
      const missed = (fn || []).map((r: any) => "- " + String(r.admin_note).slice(0, 200)).filter((x: string) => x.length > 3);
      if (wrong.length) LESSONS += "\n\n=== আগের ভুল থেকে শেখো: নিচের দাবিগুলো তুমি আগে করেছিলে, কিন্তু অ্যাডমিন ছবি দেখে ব্যানারটা ঠিক বলে পাস করিয়েছেন (দাবিগুলো ভুল ছিল)। এমন দাবি আবার করবে না, যদি না ছবিতে একদম স্পষ্ট দেখো ===\n" + wrong.join("\n");
      if (missed.length) LESSONS += "\n\n=== অ্যাডমিন যেসব সত্যিকারের সমস্যার কারণে ব্যানার বাতিল করেছেন — এগুলো খেয়াল রাখবে ===\n" + missed.join("\n");
    } catch (_) {}
    let PRIOR = "";
    if (prev) PRIOR = "\n\n=== এই পোস্টের আগের চেকে নিচের সমস্যাগুলো ধরা পড়েছিল (স্কোর " + prev.score + ")। নতুন ব্যানার/ক্যাপশনে প্রতিটা সত্যিই ঠিক হয়েছে কিনা মনোযোগ দিয়ে দেখো। যেটা এখনো আছে সেটা আবার issue হিসেবে একই severity-তে দেবে; যেটা ঠিক হয়েছে সেটা good-এ লিখবে ===\n" + prev.result.issues.filter((i: any) => i && i.severity !== "low").slice(0, 6).map((i: any, k: number) => (k + 1) + ". [" + i.severity + "/" + (i.where || "") + "] " + String(i.text || "").slice(0, 300)).join("\n");
    const prompt = RULES + (official ? STRICT : "") + HONEST + LESSONS + PRIOR + "\n\n---\nটাস্ক: " + title + "\nটপিক: " + topic + "\nক্যাপশন:\n" + (caption || "(ক্যাপশন দেওয়া হয়নি)") + "\nব্যানার: " + (path ? "সাথে দেওয়া ছবি" : "(ব্যানার দেওয়া হয়নি — শুধু ক্যাপশন যাচাই করো, banner_match null)");
    const img = b64 ? "data:" + mime + ";base64," + b64 : null;
    const tries: (() => Promise<Att>)[] = [];
    if (GROQ) for (const m of await groqModels(GROQ)) tries.push(() => openaiStyle("https://api.groq.com/openai/v1/chat/completions", GROQ!, m, prompt, img, false));
    if (GROQ && !img) tries.push(async () => { const a = await openaiStyle("https://api.groq.com/openai/v1/chat/completions", GROQ!, "openai/gpt-oss-120b", prompt + (img ? "\n\n(নোট: ব্যানারের ছবি এই মডেল দেখতে পারছে না — শুধু ক্যাপশন যাচাই করো, banner_match null দাও, আর summary-তে লেখো যে ব্যানার আলাদা করে দেখে নিতে হবে)" : ""), null, true); a.model += img ? " (text-only)" : ""; return a; });
    if (MISTRAL) for (const m of ["mistral-medium-latest", "mistral-small-latest", "pixtral-12b-latest"]) tries.push(() => openaiStyle("https://api.mistral.ai/v1/chat/completions", MISTRAL!, m, prompt, img));
    if (GEM) tries.push(() => gemini(GEM!, prompt, mime, b64));
    if (OR) for (const m of await orModels(OR)) tries.push(() => openaiStyle("https://openrouter.ai/api/v1/chat/completions", OR!, m, prompt, img, false));
    let out: any = null, used = "", lastErr = "";
    const parse = (t: string) => { const tx = t.trim().replace(/^```(json)?/, "").replace(/```$/, "").trim(); return JSON.parse(tx.slice(tx.indexOf("{"), tx.lastIndexOf("}") + 1)); };
    for (const t of tries) {
      const t1 = Date.now(); let a: Att; try { a = await t(); } catch (e) { lastErr += " | " + String(e).slice(0, 120) + " (" + (Date.now() - t1) + "ms)"; continue; }
      if (!a.ok) a.err += " (" + (Date.now() - t1) + "ms)";
      if (!a.ok) { lastErr += " | " + a.model + ": " + a.status + " " + a.err; continue; }
      try { const tx = a.text.trim().replace(/^```(json)?/, "").replace(/```$/, "").trim(); out = JSON.parse(tx.slice(tx.indexOf("{"), tx.lastIndexOf("}") + 1)); used = a.model; break; } catch (_) { lastErr += " | " + a.model + ": bad json " + a.text.slice(0, 80); }
    }
    if (!out && path) {
      const note = { ai_unavailable: true, summary: "AI এখন ব্যস্ত বা আজকের লিমিট শেষ — ব্যানার অ্যাডমিনের রিভিউতে গেছে", issues: [], detail: lastErr.slice(0, 600) };
      const { data: row } = await admin.from("yg_post_checks").insert({ user_id: user.id, task_id: b.task_id || null, item_id: b.item_id || null, topic, caption, image_path: path, model: "none", score: 0, verdict: "redo", result: note, ai_unavailable: true }).select("id").single();
      return json({ id: row && row.id, model: "none", score: 0, verdict: "redo", ...note });
    }
    if (!out) return json({ error: "AI এখন ব্যস্ত বা লিমিট শেষ — কিছুক্ষণ পরে আবার চেষ্টা করুন", detail: lastErr.slice(0, 900), groq_models: GROQ_ALL, providers: { groq: !!GROQ, mistral: !!MISTRAL, gemini: !!GEM } }, 503);
    let score = Math.max(0, Math.min(10, Math.round(Number(out.score) || 0)));
    // second look: when the post would fail, a verifier re-checks each claimed issue against the image and drops hallucinated ones
    const claimed = Array.isArray(out.issues) ? out.issues.filter((i: any) => i && (i.severity === "high" || i.severity === "medium")) : [];
    if (score < 7 && claimed.length) {
      const vp = VERIFY + "\n\n---\nটাস্ক: " + title + "\nটপিক: " + topic + "\nক্যাপশন:\n" + (caption || "(নেই)") + "\n\nদাবি করা সমস্যা:\n" + claimed.map((i: any, k: number) => (k + 1) + ". [" + i.severity + "] " + String(i.text || "").slice(0, 400)).join("\n");
      const vTries: (() => Promise<Att>)[] = [];
      if (GROQ) for (const m of await groqModels(GROQ)) vTries.push(() => openaiStyle("https://api.groq.com/openai/v1/chat/completions", GROQ!, m, vp, img, false));
      if (GEM) vTries.push(() => gemini(GEM!, vp, mime, b64));
      if (OR) for (const m of (await orModels(OR)).slice(0, 3)) vTries.push(() => openaiStyle("https://openrouter.ai/api/v1/chat/completions", OR!, m, vp, img, false));
      for (const t of vTries) {
        let a: Att; try { a = await t(); } catch (_) { continue; }
        if (!a.ok) continue;
        let v: any; try { v = parse(a.text); } catch (_) { continue; }
        if (!v || !Array.isArray(v.checks)) continue;
        const fake = new Set<number>(); v.checks.forEach((c: any) => { if (c && c.real === false && Number(c.n) >= 1) fake.add(Number(c.n) - 1); });
        const drop = new Set(claimed.filter((_: any, k: number) => fake.has(k)));
        out.issues = out.issues.filter((i: any) => !drop.has(i));
        out.verified = { by: a.model, removed: drop.size, claimed: claimed.length };
        const vs = Number(v.score);
        if (drop.size && Number.isFinite(vs)) score = Math.max(score, Math.max(0, Math.min(10, Math.round(vs))));
        if (drop.size && !out.issues.some((i: any) => i && i.severity === "high") && score < 7 && claimed.filter((i: any) => i.severity === "high").length) score = Math.max(score, 7);
        break;
      }
    }
    // foreign script in the caption is checked by code, not by the AI
    if (!Array.isArray(out.issues)) out.issues = [];
    const cj = caption.match(CJK);
    if (cj) {
      const at = caption.indexOf(cj[0]); const snip = caption.slice(Math.max(0, at - 15), at + cj[0].length + 5).replace(/\s+/g, " ");
      out.issues = out.issues.filter((i: any) => !(i && FOREIGN_CLAIM.test(String(i.text || ""))));
      out.issues.unshift({ severity: "high", where: "caption", text: "ক্যাপশনে চাইনিজ/জাপানি/কোরিয়ান অক্ষর আছে (সিস্টেম যাচাই করেছে): \"" + snip + "\" — \"" + cj[0] + "\" মুছে বাংলা শব্দ দিন। ChatGPT থেকে কপি করলে এমন হয়।", code: true });
      score = Math.min(score, 6);
    } else {
      const before = out.issues.length;
      out.issues = out.issues.filter((i: any) => !(i && i.where !== "banner" && FOREIGN_CLAIM.test(String(i.text || ""))));
      if (FOREIGN_CLAIM.test(String(out.summary || ""))) out.summary = String(out.summary).replace(/[^।.]*(চাইনিজ|চীনা|জাপানি|কোরিয়ান|Chinese|Japanese|Korean)[^।.]*[।.]?/gi, "").trim() || "ক্যাপশনে কোনো বিদেশি (চাইনিজ ইত্যাদি) অক্ষর নেই — সিস্টেম যাচাই করেছে।";
      if (out.issues.length < before) { out.code_removed = (out.code_removed || 0) + before - out.issues.length; if (!out.issues.some((i: any) => i && i.severity === "high") && score < 7 && score >= 5) score = 7; }
    }
    if (official && Array.isArray(out.issues) && out.issues.filter((i: any) => i && i.severity === "high").length >= 2) score = Math.min(score, 6);
    const verdict = score >= 7 ? "ok" : score >= 4 ? "fix" : "redo";
    out.score = score; out.verdict = verdict; out.h = { img: imgHash, cap: capHash };
    const { data: row } = await admin.from("yg_post_checks").insert({ user_id: user.id, task_id: b.task_id || null, item_id: b.item_id || null, topic, caption, image_path: path, model: used, score, verdict, result: out }).select("id").single();
    return json({ id: row && row.id, model: used, attempts: lastErr.slice(0, 900), ...out });
  } catch (e) {
    return json({ error: "সার্ভার সমস্যা", detail: String(e).slice(0, 200) }, 500);
  }
});

