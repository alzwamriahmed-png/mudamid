import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGINS = new Set(["https://alzwamriahmed-png.github.io"]);
const headersFor = (origin: string | null): HeadersInit => ({
  "Content-Type": "application/json",
  "Cache-Control": "no-store, max-age=0",
  "Pragma": "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  ...(origin && ALLOWED_ORIGINS.has(origin) ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin" } : {}),
});
const reply = (req: Request, status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: headersFor(req.headers.get("origin")) });

function isImage(path: string) {
  return /\.(?:jpe?g|png|webp)$/i.test(path);
}
function uniqueStrings(values: unknown[]) {
  return [...new Set(values.filter((x): x is string => typeof x === "string" && x.length > 0))];
}
async function exists(query: any): Promise<boolean> {
  const { data, error } = await query.limit(1);
  if (error) throw new Error("reference_check_failed");
  return Array.isArray(data) && data.length > 0;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && !ALLOWED_ORIGINS.has(origin)) return reply(req, 403, { error: "origin_not_allowed" });
  if (req.method === "OPTIONS") return new Response("ok", { status: 204, headers: headersFor(origin) });
  if (req.method !== "POST") return reply(req, 405, { error: "method_not_allowed" });

  try {
    const authorization = req.headers.get("authorization") ?? "";
    const token = authorization.replace(/^Bearer\s+/i, "").trim();
    if (!token || token.length > 8192) return reply(req, 401, { error: "unauthorized" });

    console.log("cleanup:start");
    const body = await req.json();
    const reviewId = body?.review_id;
    if (typeof reviewId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(reviewId)) {
      return reply(req, 400, { error: "invalid_review_id" });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
    if (!url || !service) return reply(req, 503, { error: "service_unavailable" });

    const admin = createClient(url, service, { auth: { autoRefreshToken: false, persistSession: false } });
    console.log("cleanup:service-client-ready");
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    if (authError) console.error("cleanup:auth-error", authError.message);
    if (authError || !authData.user) return reply(req, 401, { error: "unauthorized" });

    const { data: actor, error: actorError } = await admin.from("employees")
      .select("id,role,center_id,is_active")
      .eq("auth_user_id", authData.user.id).maybeSingle();
    if (actorError || !actor || actor.is_active !== true || !["center_admin", "super_admin"].includes(actor.role)) {
      return reply(req, 403, { error: "not_authorized" });
    }

    console.log("cleanup:actor-authorized", actor.id, actor.role);
    const { data: review, error: reviewError } = await admin.from("employee_work_reviews")
      .select("id,work_type,work_id,employee_id,center_id,reviewer_employee_id")
      .eq("id", reviewId).maybeSingle();
    if (reviewError || !review) { console.error("cleanup:review-lookup-failed", reviewId, reviewError?.message); return reply(req, 404, { error: "review_not_found", detail: reviewError?.message ?? "no matching row" }); }
    console.log("cleanup:review-found", review.work_type, review.work_id);
    if (review.reviewer_employee_id !== actor.id ||
        (actor.role === "center_admin" && review.center_id !== actor.center_id)) {
      return reply(req, 403, { error: "review_access_denied" });
    }

    const { data: target, error: targetError } = await admin.from("employees")
      .select("id,center_id,is_active").eq("id", review.employee_id).maybeSingle();
    if (targetError || !target || target.is_active !== true || target.center_id !== review.center_id) {
      return reply(req, 409, { error: "work_owner_changed" });
    }

    let paths: string[] = [];
    if (review.work_type === "daily_task") {
      const { data, error } = await admin.from("daily_tasks").select("attachment_paths,attachment_metadata")
        .eq("id", review.work_id).eq("employee_id", review.employee_id).maybeSingle();
      if (error || !data) return reply(req, 409, { error: "work_record_not_found" });
      const metadataPaths = Array.isArray(data.attachment_metadata)
        ? data.attachment_metadata.map((item: any) => item?.path) : [];
      paths = uniqueStrings([...(data.attachment_paths ?? []), ...metadataPaths]);
    } else if (review.work_type === "coverage_record") {
      const { data, error } = await admin.from("coverage_records").select("attachment_paths")
        .eq("id", review.work_id).eq("employee_id", review.employee_id).eq("center_id", review.center_id).maybeSingle();
      if (error || !data) return reply(req, 409, { error: "work_record_not_found" });
      paths = uniqueStrings(data.attachment_paths ?? []);
    } else if (review.work_type === "sterilization_batch") {
      const [logs, evidence] = await Promise.all([
        admin.from("sterilization_log").select("photo_path").eq("batch_id", review.work_id).eq("employee_id", review.employee_id),
        admin.from("sterilization_cycle_evidence").select("photo_path").eq("batch_id", review.work_id).eq("employee_id", review.employee_id).eq("center_id", review.center_id),
      ]);
      if (logs.error || evidence.error) { console.error("cleanup:evidence-query-failed", logs.error?.message, evidence.error?.message); return reply(req, 503, { error: "work_evidence_lookup_failed", detail: logs.error?.message ?? evidence.error?.message }); }
      paths = uniqueStrings([...(logs.data ?? []).map((x: any) => x.photo_path), ...(evidence.data ?? []).map((x: any) => x.photo_path)]);
    } else if (review.work_type === "external_task") {
      const { data, error } = await admin.from("external_tasks").select("attachment_path")
        .eq("id", review.work_id).eq("employee_id", review.employee_id).eq("center_id", review.center_id).maybeSingle();
      if (error || !data) return reply(req, 409, { error: "work_record_not_found" });
      paths = uniqueStrings([data.attachment_path]);
    } else if (review.work_type === "center_initiative") {
      const { data, error } = await admin.from("center_initiatives").select("attachment_path")
        .eq("id", review.work_id).eq("created_by", review.employee_id).eq("center_id", review.center_id).maybeSingle();
      if (error || !data) return reply(req, 409, { error: "work_record_not_found" });
      paths = uniqueStrings([data.attachment_path]);
    } else {
      return reply(req, 400, { error: "unsupported_work_type" });
    }

    // Autoclave cycle evidence is a permanent audit record: reviewing a cycle must never delete its original photo.
    if (review.work_type === "sterilization_batch") {
      console.log("cleanup:sterilization-evidence-retained", review.work_id);
      return reply(req, 200, { success: true, removed_count: 0, retained_shared_count: paths.length, retained_non_image_count: 0 });
    }

    const imagePaths = paths.filter(path =>
      isImage(path) && path.startsWith(review.center_id + "/" + review.employee_id + "/") &&
      !path.includes("..") && !path.startsWith("/")
    );
    const retainedNonImages = paths.length - imagePaths.length;
    const safeToDelete: string[] = [];
    let retainedShared = 0;

    async function hasUnreviewedWorkReference(workType: string, workId: string): Promise<boolean> {
      const { data, error } = await admin.from("employee_work_reviews").select("id")
        .eq("work_type", workType).eq("work_id", workId).limit(1);
      if (error) throw new Error("review_reference_check_failed");
      return !Array.isArray(data) || data.length === 0;
    }
    async function hasBlockingReference(path: string): Promise<boolean> {
      // Run checks sequentially so logs identify the exact failing PostgREST filter.
      const checks: Array<{ label: string; data: any[] }> = [];
      const runCheck = async (label: string, query: any) => {
        const { data, error } = await query.limit(1);
        if (error) {
          console.error("cleanup:reference-check-failed", { check: label, code: error.code, message: error.message });
          throw new Error("reference_check_failed:" + label);
        }
        checks.push({ label, data: Array.isArray(data) ? data : [] });
      };

      await runCheck("daily_task_attachment_paths",
        admin.from("daily_tasks").select("id").contains("attachment_paths", [path]));
      await runCheck("daily_task_attachment_metadata",
        admin.from("daily_tasks").select("id").filter("attachment_metadata", "cs", JSON.stringify([{ path }])));
      await runCheck("coverage_attachment_paths",
        admin.from("coverage_records").select("id").contains("attachment_paths", [path]));
      await runCheck("review_reply_attachment_paths",
        admin.from("employee_work_review_replies").select("id").contains("attachment_paths", [path]));
      await runCheck("center_initiative_attachment_path",
        admin.from("center_initiatives").select("id").eq("attachment_path", path));
      await runCheck("external_task_attachment_path",
        admin.from("external_tasks").select("id").eq("attachment_path", path));
      await runCheck("incident_report_image_path",
        admin.from("incident_reports").select("id").eq("image_path", path));
      await runCheck("sterilization_evidence_photo_path",
        admin.from("sterilization_cycle_evidence").select("batch_id").eq("photo_path", path));
      await runCheck("sterilization_log_photo_path",
        admin.from("sterilization_log").select("batch_id").eq("photo_path", path));
      await runCheck("sterilization_log_item_image_path",
        admin.from("sterilization_log").select("id").eq("item_image_path", path));
      await runCheck("sterilization_item_image_path",
        admin.from("sterilization_items").select("id").eq("image_path", path));

      const byLabel = (label: string) => checks.find(x => x.label === label)?.data ?? [];
      // Replies, incident photos and catalogue/item images are not reviewed work evidence.
      if (byLabel("review_reply_attachment_paths").length ||
          byLabel("incident_report_image_path").length ||
          byLabel("sterilization_log_item_image_path").length ||
          byLabel("sterilization_item_image_path").length) return true;

      const refs = new Map<string, string>();
      for (const row of byLabel("daily_task_attachment_paths")) refs.set("daily_task:" + row.id, row.id);
      for (const row of byLabel("daily_task_attachment_metadata")) refs.set("daily_task:" + row.id, row.id);
      for (const row of byLabel("coverage_attachment_paths")) refs.set("coverage_record:" + row.id, row.id);
      for (const row of byLabel("center_initiative_attachment_path")) refs.set("center_initiative:" + row.id, row.id);
      for (const row of byLabel("external_task_attachment_path")) refs.set("external_task:" + row.id, row.id);
      for (const row of byLabel("sterilization_evidence_photo_path")) if (row.batch_id) refs.set("sterilization_batch:" + row.batch_id, row.batch_id);
      for (const row of byLabel("sterilization_log_photo_path")) if (row.batch_id) refs.set("sterilization_batch:" + row.batch_id, row.batch_id);

      for (const [key, id] of refs) {
        const split = key.indexOf(":");
        const type = key.slice(0, split);
        if (type === review.work_type && id === review.work_id) continue;
        if (await hasUnreviewedWorkReference(type, id)) return true;
      }
      return false;
    }

    for (const path of imagePaths) {
      if (await hasBlockingReference(path)) retainedShared++;
      else safeToDelete.push(path);
    }

    let removedCount = 0;
    if (safeToDelete.length) {
      const { data: removed, error: removeError } = await admin.storage.from("mudamid-files").remove(safeToDelete);
      if (removeError) { console.error("cleanup:storage-remove-failed", removeError.message); return reply(req, 503, {
        error: "storage_cleanup_failed",
        retryable: true,
        removed_count: 0,
        retained_shared_count: retainedShared,
        detail: removeError.message,
      }); }
      removedCount = Array.isArray(removed) ? removed.length : safeToDelete.length;
    }

    console.log("cleanup:success", { removedCount, retainedShared, retainedNonImages });
    return reply(req, 200, {
      success: true,
      removed_count: removedCount,
      retained_shared_count: retainedShared,
      retained_non_image_count: retainedNonImages,
    });
  } catch (error) {
    console.error("Reviewed evidence cleanup failed:", error);
    return reply(req, 500, { error: "cleanup_failed", detail: error instanceof Error ? error.message : "unknown", retryable: true });
  }
});