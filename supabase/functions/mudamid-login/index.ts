import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
};

function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  try {
    const contentLength = Number(req.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > 8192) {
      return json(413, { error: "request_too_large" });
    }

    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8192) {
      return json(413, { error: "request_too_large" });
    }

    const body = JSON.parse(rawBody);
    const login = body?.login;
    const password = body?.password;
    if (typeof login !== "string" || !login.trim() ||
        typeof password !== "string" || password.length < 1) {
      return json(400, { error: "invalid_credentials" });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
      Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
      Deno.env.get("SUPABASE_SECRET_KEY");

    if (!supabaseUrl || !anonKey || !serviceKey) {
      return json(503, { error: "auth_service_unavailable" });
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const normalized = login.trim().toLowerCase();
    let email = normalized;

    if (!normalized.includes("@")) {
      const { data: employee, error: lookupError } = await admin
        .from("employees")
        .select("email,is_active")
        .eq("username", normalized)
        .maybeSingle();

      if (lookupError || !employee || employee.is_active !== true || !employee.email) {
        return json(401, { error: "invalid_credentials" });
      }
      email = employee.email;
    }

    const { data: activeEmployee, error: activeLookupError } = await admin
      .from("employees")
      .select("is_active")
      .eq("email", email)
      .maybeSingle();

    if (activeLookupError || !activeEmployee || activeEmployee.is_active !== true) {
      return json(401, { error: "invalid_credentials" });
    }

    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.session || !data.user) {
      return json(401, { error: "invalid_credentials" });
    }

    return json(200, {
      session: data.session,
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch {
    return json(400, { error: "invalid_request" });
  }
});
