
-- =========================================================
-- MUDAMID - Employee Registration Foundation
-- Version: 2026-12-19
-- Additive migration: preserves existing accounts and data.
-- General admin role is NOT authorized to review registrations.
-- =========================================================

BEGIN;

-- 1. Extend employees without deleting or changing existing rows.
ALTER TABLE public.employees
  ADD COLUMN IF NOT EXISTS employee_number text,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

-- Normalize employee numbers and prevent duplicate registered numbers.
CREATE UNIQUE INDEX IF NOT EXISTS employees_employee_number_unique
ON public.employees (pg_catalog.lower(pg_catalog.btrim(employee_number)))
WHERE employee_number IS NOT NULL
  AND pg_catalog.btrim(employee_number) <> '';

-- 2. Registration requests.
CREATE TABLE IF NOT EXISTS public.registration_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  auth_user_id uuid NOT NULL UNIQUE
    REFERENCES auth.users(id) ON DELETE CASCADE,

  email text NOT NULL,
  employee_number text NOT NULL,
  full_name text NOT NULL,

  center_id uuid NOT NULL
    REFERENCES public.health_centers(id),

  requested_role text NOT NULL DEFAULT 'employee'
    CHECK (requested_role = 'employee'),

  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),

  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  review_note text,

  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT registration_email_not_empty
    CHECK (pg_catalog.btrim(email) <> ''),

  CONSTRAINT registration_number_not_empty
    CHECK (pg_catalog.btrim(employee_number) <> ''),

  CONSTRAINT registration_name_not_empty
    CHECK (pg_catalog.btrim(full_name) <> '')
);

-- One pending request per employee number.
CREATE UNIQUE INDEX IF NOT EXISTS registration_pending_number_unique
ON public.registration_requests
  (pg_catalog.lower(pg_catalog.btrim(employee_number)))
WHERE status = 'pending';

ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;

-- 3. Remove old policies if this migration is re-run.
DROP POLICY IF EXISTS "Applicant reads own request"
  ON public.registration_requests;

DROP POLICY IF EXISTS "Applicant submits own request"
  ON public.registration_requests;

DROP POLICY IF EXISTS "Admins read registration requests"
  ON public.registration_requests;

DROP POLICY IF EXISTS "Center admins read their center requests"
  ON public.registration_requests;

-- 4. Applicants can read only their own request.
CREATE POLICY "Applicant reads own request"
ON public.registration_requests
FOR SELECT
TO authenticated
USING (
  auth_user_id = (SELECT auth.uid())
);

-- 5. Applicants can submit only an employee registration request
-- using their own authenticated account and verified auth email.
CREATE POLICY "Applicant submits own request"
ON public.registration_requests
FOR INSERT
TO authenticated
WITH CHECK (
  auth_user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND requested_role = 'employee'
  AND pg_catalog.lower(email) =
      pg_catalog.lower(
        pg_catalog.coalesce(
          (SELECT auth.jwt() ->> 'email'),
          ''
        )
      )
  AND NOT EXISTS (
    SELECT 1
    FROM public.employees e
    WHERE pg_catalog.lower(pg_catalog.btrim(e.employee_number)) =
          pg_catalog.lower(pg_catalog.btrim(employee_number))
  )
);

-- 6. Only the platform owner can read all registration requests.
-- The existing general admin role is deliberately excluded.
CREATE POLICY "Super admins read registration requests"
ON public.registration_requests
FOR SELECT
TO authenticated
USING (
  public.current_user_role() = 'super_admin'
);

-- 7. Center admins can read requests from their own center only.
CREATE POLICY "Center admins read their center requests"
ON public.registration_requests
FOR SELECT
TO authenticated
USING (
  public.current_user_role() = 'center_admin'
  AND EXISTS (
    SELECT 1
    FROM public.employees e
    WHERE e.id = public.current_employee_id()
      AND e.role = 'center_admin'
      AND e.is_active = true
      AND e.center_id = registration_requests.center_id
  )
);

-- 8. Prevent direct changes to registration decisions.
-- Decisions are made only through the secured review function.
REVOKE ALL ON TABLE public.registration_requests
FROM PUBLIC, anon;

GRANT SELECT, INSERT
ON TABLE public.registration_requests
TO authenticated;

-- 9. Secure review function.
-- It checks the actual reviewer account and its center.
CREATE OR REPLACE FUNCTION public.review_employee_registration(
  p_request_id uuid,
  p_decision text,
  p_note text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_request public.registration_requests%ROWTYPE;
  v_actor_role text;
  v_actor_center uuid;
  v_actor_id uuid;
BEGIN
  v_actor_id := (SELECT auth.uid());

  IF v_actor_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision';
  END IF;

  -- Read the authenticated reviewer's active employee record.
  SELECT e.role, e.center_id
  INTO v_actor_role, v_actor_center
  FROM public.employees e
  WHERE e.auth_user_id = v_actor_id
    AND e.is_active = true
  LIMIT 1;

  IF v_actor_role IS NULL THEN
    RAISE EXCEPTION 'Active employee account required';
  END IF;

  -- Only the owner or a center admin may review.
  -- General admin is intentionally excluded.
  IF v_actor_role NOT IN ('super_admin', 'center_admin') THEN
    RAISE EXCEPTION 'Not authorized to review registrations';
  END IF;

  SELECT *
  INTO v_request
  FROM public.registration_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND OR v_request.status <> 'pending' THEN
    RAISE EXCEPTION 'Request not found or already reviewed';
  END IF;

  -- A reviewer cannot approve or reject their own request.
  IF v_request.auth_user_id = v_actor_id THEN
    RAISE EXCEPTION 'You cannot review your own request';
  END IF;

  -- Center admins are restricted to their own center.
  IF v_actor_role = 'center_admin'
     AND (
       v_actor_center IS NULL
       OR v_actor_center <> v_request.center_id
     )
  THEN
    RAISE EXCEPTION 'Center access denied';
  END IF;

  IF p_decision = 'approved' THEN

    -- Re-check employee number before creating the employee record.
    IF EXISTS (
      SELECT 1
      FROM public.employees e
      WHERE pg_catalog.lower(pg_catalog.btrim(e.employee_number)) =
            pg_catalog.lower(pg_catalog.btrim(v_request.employee_number))
    ) THEN
      RAISE EXCEPTION 'Employee number already registered';
    END IF;

    INSERT INTO public.employees (
      full_name,
      username,
      center_id,
      role,
      auth_user_id,
      employee_number,
      is_active
    )
    VALUES (
      pg_catalog.btrim(v_request.full_name),
      'emp_' || pg_catalog.replace(v_request.id::text, '-', ''),
      v_request.center_id,
      'employee',
      v_request.auth_user_id,
      pg_catalog.btrim(v_request.employee_number),
      true
    );
  END IF;

  UPDATE public.registration_requests
  SET status = p_decision,
      reviewed_by = v_actor_id,
      reviewed_at = pg_catalog.now(),
      review_note = NULLIF(
        pg_catalog.btrim(pg_catalog.coalesce(p_note, '')),
        ''
      )
  WHERE id = p_request_id;

END;
$$;

-- 10. Restrict function execution.
REVOKE ALL ON FUNCTION
  public.review_employee_registration(uuid, text, text)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
  public.review_employee_registration(uuid, text, text)
TO authenticated;

COMMENT ON TABLE public.registration_requests IS
'Employee self-registration requests awaiting authorized review.';

COMMIT;
