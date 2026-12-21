-- Move the center-delete privileged implementation into the non-exposed private schema.
-- The public RPC remains available to signed-in users as an invoker wrapper; the private
-- implementation enforces super_admin authorization and protects every known center reference.

create or replace function private.mudamid_delete_health_center(p_center_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if (select auth.uid()) is null
     or (select private.mudamid_my_role()) is distinct from 'super_admin' then
    raise exception 'Not authorized';
  end if;

  if p_center_id is null then
    raise exception 'Center identifier is required';
  end if;

  perform 1
  from public.health_centers
  where id = p_center_id
  for update;

  if not found then
    raise exception 'Health center not found';
  end if;

  if exists (select 1 from public.employees where center_id = p_center_id)
     or exists (select 1 from public.employee_center_history where center_id = p_center_id)
     or exists (select 1 from public.coverage_records where center_id = p_center_id)
     or exists (select 1 from public.external_tasks where center_id = p_center_id)
     or exists (select 1 from public.incident_reports where center_id = p_center_id)
     or exists (select 1 from public.center_initiatives where center_id = p_center_id)
     or exists (select 1 from public.registration_requests where center_id = p_center_id)
     or exists (select 1 from public.center_admin_activation_codes where center_id = p_center_id) then
    raise exception 'Cannot delete a health center while employees, history, work records, reports, initiatives, activation codes, or registration requests are linked to it. Suspend it instead.';
  end if;

  delete from public.health_centers where id = p_center_id;
end;
$function$;

revoke all on function private.mudamid_delete_health_center(uuid) from public, anon;
grant execute on function private.mudamid_delete_health_center(uuid) to authenticated;

create or replace function public.mudamid_delete_health_center(p_center_id uuid)
returns void
language sql
security invoker
set search_path to ''
as $function$
  select private.mudamid_delete_health_center($1);
$function$;

revoke all on function public.mudamid_delete_health_center(uuid) from public, anon;
grant execute on function public.mudamid_delete_health_center(uuid) to authenticated;

-- Index foreign-key columns used by audit, activation-code, and registration relationships.
create index if not exists admin_audit_log_actor_employee_id_idx
  on public.admin_audit_log(actor_employee_id);
create index if not exists center_admin_activation_codes_created_by_idx
  on public.center_admin_activation_codes(created_by);
create index if not exists center_admin_activation_codes_used_by_auth_user_id_idx
  on public.center_admin_activation_codes(used_by_auth_user_id);
create index if not exists registration_requests_activation_code_id_idx
  on public.registration_requests(activation_code_id);
