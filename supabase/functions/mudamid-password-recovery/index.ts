import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set([
  "https://alzwamriahmed-png.github.io",
]);

function headersFor(origin: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store, max-age=0",
    "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return headers;
}

function json(req: Request, status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: headersFor(req.headers.get("origin")),
  });
}

async function readJsonBody(req: Request, maxBytes: number): Promise<Record<string, unknown>> {
  const contentType = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") throw new Error("unsupported_media_type");
  const contentLength = req.headers.get("content-length");
  if (contentLength !== null) {
    const declaredLength = Number(contentLength);
    if (!Number.isSafeInteger(declaredLength) || declaredLength < 0 || declaredLength > maxBytes) {
      throw new Error("invalid_or_large_body");
    }
  }
  if (!req.body) throw new Error("invalid_request");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("invalid_or_large_body");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_request");
  return value as Record<string, unknown>;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return json(req, 403, { error: "origin_not_allowed" });
  }
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 204, headers: headersFor(origin) });
  }
  if (req.method !== "POST") return json(req, 405, { error: "method_not_allowed" });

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
    const body = await readJsonBody(req, 8 * 1024);
    const identifier = typeof body.identifier === "string" ? body.identifier.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (identifier.length < 2 || identifier.length > 254 ||
        !/^[0-9]{8}$/.test(code) || password.length < 10 || password.length > 128) {
      return json(req, 400, { error: "invalid_recovery_details" });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
      Deno.env.get("SUPABASE_SECRET_KEY");
    if (!supabaseUrl || !serviceKey) return json(req, 503, { error: "recovery_service_unavailable" });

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
      return json(req, 503, { error: "recovery_service_unavailable" });
    }

    const claim = Array.isArray(claimRows) ? claimRows[0] : claimRows;
    if (!claim?.request_id || !claim?.auth_user_id) {
      return json(req, 400, { error: "invalid_or_expired_code" });
    }
    requestId = claim.request_id;

    const { error: updateError } = await admin.auth.admin.updateUserById(
      claim.auth_user_id,
      { password },
    );
    if (updateError) {
      await releaseClaim();
      console.error("Password update failed:", updateError.message);
      return json(req, 503, { error: "password_update_failed_retry" });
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
      return json(req, 200, { success: true, audit_pending: true });
    }

    return json(req, 200, { success: true });
  } catch (error) {
    console.error("Password recovery request error:", error);
    await releaseClaim();
    return json(req, 400, { error: "invalid_request" });
  }
});
