
-- MUDAMID: Employee registration foundation
-- Additive changes only. Existing accounts and records are preserved.

ALTER TABLE public.employees
  ADD COLUMN IF NOT EXISTS employee_number text,
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

CREATE UNIQUE INDEX IF NOT EXISTS employees_employee_number_unique
ON public.employees (lower(btrim(employee_number)))
WHERE employee_number IS NOT NULL
  AND btrim(employee_number) <> '';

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
    CHECK (requested_role IN ('employee', 'center_admin')),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES auth.users(id),
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS registration_pending_number_unique
ON public.registration_requests (lower(btrim(employee_number)))
WHERE status = 'pending';

ALTER TABLE public.registration_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applicant reads own request"
ON public.registration_requests
FOR SELECT TO authenticated
USING (auth_user_id = (SELECT auth.uid()));

CREATE POLICY "Applicant submits own request"
ON public.registration_requests
FOR INSERT TO authenticated
WITH CHECK (
  auth_user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND requested_role = 'employee'
  AND lower(email) = lower(
    coalesce((SELECT auth.jwt() ->> 'email'), '')
  )
);

CREATE POLICY "Admins read registration requests"
ON public.registration_requests
FOR SELECT TO authenticated
USING (
  public.current_user_role() IN ('admin', 'super_admin')
);

CREATE POLICY "Center admins read their center requests"
ON public.registration_requests
FOR SELECT TO authenticated
USING (
  public.current_user_role() = 'center_admin'
  AND EXISTS (
    SELECT 1
    FROM public.employees e
    WHERE e.id = public.current_employee_id()
      AND e.role = 'center_admin'
      AND e.center_id = registration_requests.center_id
      AND e.is_active = true
  )
);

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
  v_role text;
  v_center uuid;
BEGIN
  IF (SELECT auth.uid()) IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid decision';
  END IF;

  v_role := public.current_user_role();

  IF v_role NOT IN ('admin', 'super_admin', 'center_admin') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT *
  INTO v_request
  FROM public.registration_requests
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND OR v_request.status <> 'pending' THEN
    RAISE EXCEPTION 'Request not found or already reviewed';
  END IF;

  IF v_request.requested_role <> 'employee' THEN
    RAISE EXCEPTION 'A verified invitation is required';
  END IF;

  IF v_role = 'center_admin' THEN
    SELECT center_id INTO v_center
    FROM public.employees
    WHERE id = public.current_employee_id()
      AND role = 'center_admin'
      AND is_active = true;

    IF v_center IS NULL OR v_center <> v_request.center_id THEN
      RAISE EXCEPTION 'Center access denied';
    END IF;
  END IF;

  IF p_decision = 'approved' THEN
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
      v_request.full_name,
      'emp_' || replace(v_request.id::text, '-', ''),
      v_request.center_id,
      'employee',
      v_request.auth_user_id,
      v_request.employee_number,
      true
    );
  END IF;

  UPDATE public.registration_requests
  SET status = p_decision,
      reviewed_by = (SELECT auth.uid()),
      reviewed_at = now(),
      review_note = nullif(btrim(coalesce(p_note, '')), '')
  WHERE id = p_request_id;
END;
$$;

REVOKE ALL ON FUNCTION
public.review_employee_registration(uuid, text, text)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION
public.review_employee_registration(uuid, text, text)
TO authenticated;

GRANT SELECT, INSERT ON public.registration_requests
TO authenticated;

COMMENT ON TABLE public.registration_requests IS
'Employee self-registration requests awaiting review.';
