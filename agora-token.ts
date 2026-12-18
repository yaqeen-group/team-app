// =====================================================================
//  Supabase Edge Function: agora-token
//  Gives a call token ONLY to logged-in, approved members of that chat.
//  Needs 2 secrets in Supabase: AGORA_APP_ID and AGORA_APP_CERT
// =====================================================================
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { RtcTokenBuilder, RtcRole } from "npm:agora-token@2.0.5";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Same number the app uses for each person (must match the app code)
function uidFor(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 2000000000) + 1;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const APP_ID = Deno.env.get("AGORA_APP_ID");
    const APP_CERT = Deno.env.get("AGORA_APP_CERT");
    if (!APP_ID || !APP_CERT) return json({ error: "Call service not configured" }, 500);

    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Not logged in" }, 401);

    // Acts as the logged-in user, so all database security rules apply
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: auth } },
    });

    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ error: "Not logged in" }, 401);

    const { channel } = await req.json().catch(() => ({}));
    if (!channel || typeof channel !== "string" || channel.length > 64) return json({ error: "Bad request" }, 400);

    // The channel is the id of the call message. If the user can read that
    // message, they are an approved member of that chat (database rules check this).
    const { data: msg } = await sb.from("messages")
      .select("id, attachment_type, attachment_name, created_at")
      .eq("id", channel).maybeSingle();
    if (!msg || msg.attachment_type !== "link" || !String(msg.attachment_name || "").startsWith("call:")) {
      return json({ error: "Not allowed" }, 403);
    }
    // Calls can be joined for 3 hours after they start
    if (Date.now() - new Date(msg.created_at).getTime() > 3 * 3600 * 1000) {
      return json({ error: "Call expired" }, 410);
    }

    const uid = uidFor(user.id);
    const expire = 2 * 3600; // token valid for 2 hours (auto-renewed by the app)
    const token = RtcTokenBuilder.buildTokenWithUid(APP_ID, APP_CERT, channel, uid, RtcRole.PUBLISHER, expire, expire);
    // meeting attendance: joining the automatic meeting call marks the person present (with the time)
    try { await sb.rpc("yg_call_join", { p_msg: channel }); } catch (_e) { /* attendance must never block the call */ }
    return json({ appId: APP_ID, token, uid });
  } catch (_e) {
    return json({ error: "Server error" }, 500);
  }
});

