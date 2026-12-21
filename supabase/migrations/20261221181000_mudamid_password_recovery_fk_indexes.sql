-- Add covering indexes for foreign keys introduced by password recovery.
-- These indexes do not change or remove any user data.
create index if not exists password_recovery_events_request_id_idx
  on public.password_recovery_events(request_id);

create index if not exists password_recovery_events_actor_employee_id_idx
  on public.password_recovery_events(actor_employee_id);

create index if not exists password_recovery_requests_issued_by_idx
  on public.password_recovery_requests(issued_by);
