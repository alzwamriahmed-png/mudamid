-- MUDAMID password recovery workflow (review before applying).
-- This file is intentionally committed to GitHub only; it is NOT applied to Supabase.

create table if not exists public.password_recovery_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete restrict,
  center_id uuid not null references public.health_centers(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending','issued','processing','completed','rejected','expired')),
  confirmation_ticket_hash text,
  requested_at timestamptz not null default now(),
  request_expires_at timestamptz not null default (now() + interval '30 minutes'),
  confirmed_at timestamptz,
  code_hash text,
  code_expires_at timestamptz,
  code_attempts integer not null default 0 check (code_attempts between 0 and 5),
  issued_by_employee_id uuid references public.employees(id) on delete restrict,
  issued_at timestamptz,
  processing_at timestamptz,
  completed_at timestamptz,
  rejected_by_employee_id uuid references public.employees(id) on delete restrict,
  rejected_at timestamptz,
  rejection_reason text,
  constraint password_recovery_ticket_hash_format
    check (confirmation_ticket_hash is null or confirmation_ticket_hash ~ '^[0-9a-f]{64}$'),
  constraint password_recovery_code_hash_format
    check (code_hash is null or code_hash ~ '^[0-9a-f]{64}$')
);

create unique index if not exists password_recovery_one_open_request_per_employee
  on public.password_recovery_requests(employee_id)
  where status in ('pending','issued','processing');
create index if not exists password_recovery_center_pending_idx
  on public.password_recovery_requests(center_id, requested_at desc)
  where status = 'pending';

create table if not exists public.password_recovery_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.password_recovery_requests(id) on delete restrict,
  employee_id uuid not null references public.employees(id) on delete restrict,
  center_id uuid not null references public.health_centers(id) on delete restrict,
  event_type text not null check (event_type in ('requested','employee_confirmed','code_issued','rejected','code_failed','password_changed','code_expired')),
  actor_employee_id uuid references public.employees(id) on delete restrict,
  created_at timestamptz not null default now(),
  details jsonb not null default '{}'::jsonb
);
create index if not exists password_recovery_events_request_idx
  on public.password_recovery_events(request_id, created_at);

alter table public.password_recovery_requests enable row level security;
alter table public.password_recovery_events enable row level security;
revoke all on public.password_recovery_requests, public.password_recovery_events from anon, authenticated;
grant select on public.password_recovery_requests, public.password_recovery_events to authenticated;

drop policy if exists "MUDAMID password recovery request read scope" on public.password_recovery_requests;
create policy "MUDAMID password recovery request read scope"
on public.password_recovery_requests for select to authenticated
using (
  (select private.mudamid_my_role()) = 'super_admin'
  or (
    (select private.mudamid_my_role()) = 'center_admin'
    and center_id = (select private.mudamid_my_center_id())
  )
);

drop policy if exists "MUDAMID password recovery event read scope" on public.password_recovery_events;
create policy "MUDAMID password recovery event read scope"
on public.password_recovery_events for select to authenticated
using (
  (select private.mudamid_my_role()) = 'super_admin'
  or (
    (select private.mudamid_my_role()) = 'center_admin'
    and center_id = (select private.mudamid_my_center_id())
  )
);

create or replace function public.mudamid_request_password_recovery(p_identifier text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_identifier text := lower(btrim(coalesce(p_identifier,'')));
  v_matches integer;
  v_employee public.employees%rowtype;
  v_ticket text := replace(gen_random_uuid()::text,'-','') || replace(gen_random_uuid()::text,'-','');
  v_request_id uuid;
begin
  if (select auth.uid()) is not null then raise exception 'Sign out before requesting password recovery'; end if;
  if length(v_identifier) < 2 or length(v_identifier) > 254 then
    return jsonb_build_object('ticket', v_ticket);
  end if;

  select count(*) into v_matches
  from public.employees e
  where e.is_active = true
    and e.auth_user_id is not null
    and (
      lower(e.username) = v_identifier
      or lower(e.email) = v_identifier
      or lower(coalesce(e.employee_number,'')) = v_identifier
    );

  if v_matches <> 1 then return jsonb_build_object('ticket', v_ticket); end if;

  select e.* into v_employee
  from public.employees e
  where e.is_active = true
    and e.auth_user_id is not null
    and (
      lower(e.username) = v_identifier
      or lower(e.email) = v_identifier
      or lower(coalesce(e.employee_number,'')) = v_identifier
    )
  limit 1;

  if v_employee.center_id is null then return jsonb_build_object('ticket', v_ticket); end if;

  -- Expire stale open requests so they cannot block a fresh recovery attempt.
  update public.password_recovery_requests
    set status='expired',confirmation_ticket_hash=null
  where employee_id=v_employee.id and status='pending' and request_expires_at<=now();

  update public.password_recovery_requests
    set status='expired',code_hash=null
  where employee_id=v_employee.id and status='issued' and code_expires_at<=now();

  -- Allow the employee to reconfirm an existing pending request without creating duplicates.
  select r.id into v_request_id
  from public.password_recovery_requests r
  where r.employee_id=v_employee.id and r.status='pending'
  order by r.requested_at desc limit 1
  for update;

  if v_request_id is not null then
    update public.password_recovery_requests
      set confirmation_ticket_hash=encode(sha256(convert_to(v_ticket,'UTF8')),'hex'),
          request_expires_at=now()+interval '30 minutes',
          confirmed_at=null
    where id=v_request_id;
    return jsonb_build_object('ticket', v_ticket);
  end if;

  -- Cool down repeated requests after a terminal decision.
  if exists (
    select 1 from public.password_recovery_requests r
    where r.employee_id=v_employee.id and r.requested_at > now()-interval '10 minutes'
  ) then
    return jsonb_build_object('ticket', v_ticket);
  end if;

  insert into public.password_recovery_requests(
    employee_id, center_id, confirmation_ticket_hash
  )
  values (
    v_employee.id,
    v_employee.center_id,
    encode(sha256(convert_to(v_ticket,'UTF8')),'hex')
  )
  on conflict (employee_id) where status in ('pending','issued','processing') do nothing
  returning id into v_request_id;

  if v_request_id is not null then
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,details)
    values(v_request_id,v_employee.id,v_employee.center_id,'requested','{}'::jsonb);
  end if;

  return jsonb_build_object('ticket', v_ticket);
end;
$function$;

create or replace function public.mudamid_confirm_password_recovery(p_ticket text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_id uuid;
begin
  if (select auth.uid()) is not null then raise exception 'Sign out before confirming password recovery'; end if;
  if p_ticket is not null and p_ticket ~ '^[0-9a-f]{64}$' then
    update public.password_recovery_requests
      set confirmed_at = now(), confirmation_ticket_hash = null
    where confirmation_ticket_hash = encode(sha256(convert_to(p_ticket,'UTF8')),'hex')
      and status = 'pending'
      and confirmed_at is null
      and request_expires_at > now()
    returning id into v_id;

    if v_id is not null then
      insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
      select id,employee_id,center_id,'employee_confirmed'
      from public.password_recovery_requests where id=v_id;
    end if;
  end if;
  return jsonb_build_object('received', true);
end;
$function$;

create or replace function public.mudamid_list_password_recovery_requests()
returns table(
  request_id uuid, employee_id uuid, employee_name text, employee_number text,
  employee_username text, center_id uuid, center_name text,
  requested_at timestamptz, confirmed_at timestamptz, status text
)
language plpgsql
security definer
set search_path = ''
as $function$
declare v_role text := (select private.mudamid_my_role());
declare v_center_id uuid := (select private.mudamid_my_center_id());
begin
  if (select auth.uid()) is null or v_role is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;
  return query
    select r.id,e.id,e.full_name,e.employee_number,e.username,r.center_id,c.center_name,
      r.requested_at,r.confirmed_at,r.status
    from public.password_recovery_requests r
    join public.employees e on e.id=r.employee_id
    join public.health_centers c on c.id=r.center_id
    where r.status='pending'
      and r.request_expires_at > now()
      and r.confirmed_at is not null
      and (v_role='super_admin' or r.center_id=v_center_id)
    order by r.requested_at asc;
end;
$function$;

create or replace function public.mudamid_issue_password_recovery_code(p_request_id uuid)
returns table(recovery_code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_center_id uuid := (select private.mudamid_my_center_id());
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_request public.password_recovery_requests%rowtype;
  v_code text;
  v_random uuid;
  v_random_bytes bytea;
  v_expires timestamptz;
begin
  if (select auth.uid()) is null or v_role is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;

  select * into v_request
  from public.password_recovery_requests
  where id=p_request_id
  for update;

  if not found or v_request.status <> 'pending'
     or v_request.confirmed_at is null
     or v_request.request_expires_at <= now()
     or (v_role='center_admin' and v_request.center_id is distinct from v_center_id) then
    raise exception 'Request is unavailable or outside your center';
  end if;

  -- gen_random_uuid() uses a cryptographically secure random source.
  v_random := gen_random_uuid();
  v_random_bytes := uuid_send(v_random);
  v_code := lpad((
    (
      (get_byte(v_random_bytes,0)::bigint << 24)
      + (get_byte(v_random_bytes,1)::bigint << 16)
      + (get_byte(v_random_bytes,2)::bigint << 8)
      + get_byte(v_random_bytes,3)::bigint
    ) % 100000000
  )::text,8,'0');
  v_expires := now() + interval '10 minutes';

  update public.password_recovery_requests
  set status='issued',
      code_hash=encode(sha256(convert_to(v_code,'UTF8')),'hex'),
      code_expires_at=v_expires,
      code_attempts=0,
      issued_by_employee_id=v_actor,
      issued_at=now(),
      processing_at=null
  where id=p_request_id;

  insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,actor_employee_id,details)
  values(p_request_id,v_request.employee_id,v_request.center_id,'code_issued',v_actor,
    jsonb_build_object('expires_at',v_expires));

  return query select v_code,v_expires;
end;
$function$;

create or replace function public.mudamid_reject_password_recovery_request(
  p_request_id uuid, p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_center_id uuid := (select private.mudamid_my_center_id());
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_request public.password_recovery_requests%rowtype;
  v_reason text := btrim(coalesce(p_reason,''));
begin
  if (select auth.uid()) is null or v_role is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;
  if length(v_reason)<3 or length(v_reason)>500 then raise exception 'A valid rejection reason is required'; end if;

  select * into v_request from public.password_recovery_requests
  where id=p_request_id for update;

  if not found or v_request.status <> 'pending'
     or (v_role='center_admin' and v_request.center_id is distinct from v_center_id) then
    raise exception 'Request is unavailable or outside your center';
  end if;

  update public.password_recovery_requests
  set status='rejected',rejected_by_employee_id=v_actor,rejected_at=now(),
      rejection_reason=v_reason,confirmation_ticket_hash=null
  where id=p_request_id;

  insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,actor_employee_id,details)
  values(p_request_id,v_request.employee_id,v_request.center_id,'rejected',v_actor,
    jsonb_build_object('reason',v_reason));
end;
$function$;

create or replace function public.mudamid_claim_password_recovery_code(
  p_identifier text, p_code text
)
returns table(request_id uuid, auth_user_id uuid)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_identifier text := lower(btrim(coalesce(p_identifier,'')));
  v_employee_id uuid;
  v_request public.password_recovery_requests%rowtype;
begin
  if (select auth.role()) is distinct from 'service_role' then raise exception 'Not authorized'; end if;
  if length(v_identifier)<2 or length(v_identifier)>254 or p_code !~ '^[0-9]{8}$' then return; end if;

  select e.id into v_employee_id
  from public.employees e
  where e.is_active=true and e.auth_user_id is not null
    and (lower(e.username)=v_identifier or lower(e.email)=v_identifier
      or lower(coalesce(e.employee_number,''))=v_identifier)
  limit 1;

  if v_employee_id is null then return; end if;

  select * into v_request
  from public.password_recovery_requests r
  where r.employee_id=v_employee_id and r.status='issued'
  order by r.issued_at desc limit 1
  for update;

  if not found then return; end if;

  if v_request.code_expires_at is null or v_request.code_expires_at <= now() then
    update public.password_recovery_requests set status='expired',code_hash=null
      where id=v_request.id;
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
      values(v_request.id,v_request.employee_id,v_request.center_id,'code_expired');
    return;
  end if;

  if v_request.code_attempts >= 5 then
    update public.password_recovery_requests set status='expired',code_hash=null
      where id=v_request.id;
    return;
  end if;

  if v_request.code_hash is distinct from encode(sha256(convert_to(p_code,'UTF8')),'hex') then
    update public.password_recovery_requests
      set code_attempts=least(code_attempts+1,5),
          status=case when code_attempts+1>=5 then 'expired' else 'issued' end,
          code_hash=case when code_attempts+1>=5 then null else code_hash end
    where id=v_request.id;
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,details)
      values(v_request.id,v_request.employee_id,v_request.center_id,'code_failed',
        jsonb_build_object('attempt',least(v_request.code_attempts+1,5)));
    return;
  end if;

  update public.password_recovery_requests
    set status='processing',processing_at=now()
  where id=v_request.id;

  return query
    select v_request.id,e.auth_user_id
    from public.employees e where e.id=v_request.employee_id and e.is_active=true
      and e.auth_user_id is not null;
end;
$function$;

create or replace function public.mudamid_complete_password_recovery(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare v_request public.password_recovery_requests%rowtype;
begin
  if (select auth.role()) is distinct from 'service_role' then raise exception 'Not authorized'; end if;
  select * into v_request from public.password_recovery_requests
    where id=p_request_id for update;
  if not found or v_request.status<>'processing' then raise exception 'Recovery claim is unavailable'; end if;

  update public.password_recovery_requests
    set status='completed',completed_at=now(),code_hash=null,code_expires_at=null,
        confirmation_ticket_hash=null
  where id=p_request_id;

  insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,details)
    values(p_request_id,v_request.employee_id,v_request.center_id,'password_changed','{}'::jsonb);
end;
$function$;

create or replace function public.mudamid_release_password_recovery_claim(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if (select auth.role()) is distinct from 'service_role' then raise exception 'Not authorized'; end if;
  update public.password_recovery_requests
    set status=case when code_expires_at > now() and code_attempts < 5 then 'issued' else 'expired' end,
        processing_at=null,
        code_hash=case when code_expires_at > now() and code_attempts < 5 then code_hash else null end
  where id=p_request_id and status='processing';
end;
$function$;

revoke all on function public.mudamid_request_password_recovery(text) from public,authenticated;
grant execute on function public.mudamid_request_password_recovery(text) to anon;
revoke all on function public.mudamid_confirm_password_recovery(text) from public,authenticated;
grant execute on function public.mudamid_confirm_password_recovery(text) to anon;

revoke all on function public.mudamid_list_password_recovery_requests() from public,anon;
grant execute on function public.mudamid_list_password_recovery_requests() to authenticated;
revoke all on function public.mudamid_issue_password_recovery_code(uuid) from public,anon;
grant execute on function public.mudamid_issue_password_recovery_code(uuid) to authenticated;
revoke all on function public.mudamid_reject_password_recovery_request(uuid,text) from public,anon;
grant execute on function public.mudamid_reject_password_recovery_request(uuid,text) to authenticated;

revoke all on function public.mudamid_claim_password_recovery_code(text,text) from public,anon,authenticated;
grant execute on function public.mudamid_claim_password_recovery_code(text,text) to service_role;
revoke all on function public.mudamid_complete_password_recovery(uuid) from public,anon,authenticated;
grant execute on function public.mudamid_complete_password_recovery(uuid) to service_role;
revoke all on function public.mudamid_release_password_recovery_claim(uuid) from public,anon,authenticated;
grant execute on function public.mudamid_release_password_recovery_claim(uuid) to service_role;
