// =====================================================================
//  Supabase Edge Function: proof-archive
//  Every night: proof photos older than 7 days are copied to the admin's
//  Google Drive ("Yaqeen Group - Proof Screenshots" folder) through the
//  Apps Script backup web app, then removed from app storage.
//  The app keeps working: yg_archived maps each old path to its Drive link.
//  Called by pg_cron with the backup secret header. Verify JWT = OFF.
// =====================================================================
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { encodeBase64 } from "jsr:@std/encoding@1.0.5/base64";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json" } });
const cfg = async (k: string) => { const { data } = await admin.from("yg_config").select("value").eq("key", k).maybeSingle(); const v = data?.value; return typeof v === "string" ? v : v == null ? null : String(v); };

Deno.serve(async (req) => {
  const sec = await cfg("backup_secret");
  if (!sec || req.headers.get("x-backup-secret") !== sec) return json({ ok: false, error: "unauthorized" }, 401);
  const url = await cfg("drive_backup_url");
  if (!url) return json({ ok: false, error: "no drive url" }, 500);
  const body = await req.json().catch(() => ({}));
  const limit = Math.min(Math.max(Number(body.limit) || 40, 1), 80);
  const started = Date.now();

  const nonce = crypto.randomUUID();
  const { error: ne } = await admin.from("yg_archive_nonce").insert({ nonce });
  if (ne) return json({ ok: false, error: "nonce " + ne.message }, 500);

  const { data: list, error } = await admin.rpc("yg_archive_candidates", { p_limit: limit });
  if (error) return json({ ok: false, error: error.message }, 500);

  let moved = 0, linked = 0, failed = 0; const errs: string[] = [];
  for (const f of list || []) {
    if (Date.now() - started > 110000) break;
    try {
      let link: string | null = f.drive_url && /^https?:/.test(f.drive_url) ? f.drive_url : null;
      if (!link) {
        const { data: blob, error: de } = await admin.storage.from("proofs").download(f.path);
        if (de || !blob) throw new Error("download " + (de?.message || "empty"));
        const b64 = encodeBase64(new Uint8Array(await blob.arrayBuffer()));
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "archive", nonce, data: b64, mime: blob.type || "image/jpeg", person: f.person, task: f.task, label: f.label, folder: f.folder, date: f.created_at }) });
        const j = await r.json().catch(() => null);
        if (!j || !j.ok || !j.url) throw new Error("drive " + (j?.error || r.status));
        link = j.url; moved++;
      } else linked++;
      const { error: ie } = await admin.from("yg_archived").upsert({ path: f.path, drive_url: link });
      if (ie) throw new Error("map " + ie.message);
      const { error: re } = await admin.storage.from("proofs").remove([f.path]);
      if (re) throw new Error("remove " + re.message);
    } catch (e) { failed++; if (errs.length < 5) errs.push(String((e as Error).message || e).slice(0, 160)); }
  }
  await admin.from("yg_archive_nonce").delete().lt("created_at", new Date(Date.now() - 3600e3).toISOString());
  return json({ ok: true, candidates: (list || []).length, moved, linked, failed, errs });
});
