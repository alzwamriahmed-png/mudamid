import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  let requestId: string | null = null;
  try {
    const body = await req.json();
    const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (identifier.length < 2 || identifier.length > 254 ||
        !/^[0-9]{8}$/.test(code) || password.length < 8 || password.length > 128) {
      return json(400, { error: "invalid_recovery_details" });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
      Deno.env.get("SUPABASE_SECRET_KEY");
    if (!supabaseUrl || !serviceKey) return json(503, { error: "recovery_service_unavailable" });

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: claimRows, error: claimError } = await admin.rpc(
      "mudamid_claim_password_recovery_code",
      { p_identifier: identifier, p_code: code },
    );
    if (claimError) {
      console.error("Password recovery claim failed:", claimError.message);
      return json(503, { error: "recovery_service_unavailable" });
    }

    const claim = Array.isArray(claimRows) ? claimRows[0] : claimRows;
    if (!claim?.request_id || !claim?.auth_user_id) {
      return json(400, { error: "invalid_or_expired_code" });
    }
    requestId = claim.request_id;

    const { error: updateError } = await admin.auth.admin.updateUserById(
      claim.auth_user_id,
      { password },
    );
    if (updateError) {
      await admin.rpc("mudamid_release_password_recovery_claim", {
        p_request_id: requestId,
      });
      console.error("Password update failed:", updateError.message);
      return json(503, { error: "password_update_failed_retry" });
    }

    const { error: completeError } = await admin.rpc("mudamid_complete_password_recovery", {
      p_request_id: requestId,
    });
    if (completeError) {
      console.error("Password updated but completion audit failed:", completeError.message);
      return json(503, { error: "password_updated_audit_pending" });
    }

    return json(200, { success: true });
  } catch (error) {
    console.error("Password recovery request error:", error);
    if (requestId) {
      // Best-effort release if the Auth update failed before completion.
      const supabaseUrl = Deno.env.get("SUPABASE_URL");
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
        Deno.env.get("SUPABASE_SECRET_KEY");
      if (supabaseUrl && serviceKey) {
        const admin = createClient(supabaseUrl, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        try {
          await admin.rpc("mudamid_release_password_recovery_claim", {
            p_request_id: requestId,
          });
        } catch {
          // The claim will remain unusable until an administrator issues a fresh code.
        }
      }
    }
    return json(400, { error: "invalid_request" });
  }
});
