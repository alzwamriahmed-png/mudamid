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
  let processingToken: string | null = null;
  let admin: ReturnType<typeof createClient> | null = null;

  async function releaseClaim() {
    if (!admin || !requestId || !processingToken) return;
    const { error } = await admin.rpc("mudamid_release_password_recovery_code", {
      p_request_id: requestId,
      p_processing_token: processingToken,
    });
    if (error) console.error("Password recovery claim release failed:", error.message);
  }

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

    admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    processingToken = crypto.randomUUID();
    const { data: claimRows, error: claimError } = await admin.rpc(
      "mudamid_validate_password_recovery_code",
      {
        p_identifier: identifier,
        p_code: code,
        p_processing_token: processingToken,
      },
    );
    if (claimError) {
      console.error("Password recovery validation failed:", claimError.message);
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
      await releaseClaim();
      console.error("Password update failed:", updateError.message);
      return json(503, { error: "password_update_failed_retry" });
    }

    let completion = await admin.rpc("mudamid_complete_password_recovery", {
      p_request_id: requestId,
      p_processing_token: processingToken,
    });
    if (completion.error || completion.data !== true) {
      completion = await admin.rpc("mudamid_complete_password_recovery", {
        p_request_id: requestId,
        p_processing_token: processingToken,
      });
    }
    if (completion.error || completion.data !== true) {
      console.error("Password changed but recovery audit completion needs attention:",
        completion.error?.message ?? "completion returned false");
      return json(200, { success: true, audit_pending: true });
    }

    return json(200, { success: true });
  } catch (error) {
    console.error("Password recovery request error:", error);
    await releaseClaim();
    return json(400, { error: "invalid_request" });
  }
});
