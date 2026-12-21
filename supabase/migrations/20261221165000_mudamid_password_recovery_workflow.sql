-- MUDAMID password recovery workflow.
-- MUDAMID password recovery workflow. Keep this migration and its Edge Function in sync.

create table if not exists public.password_recovery_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete restrict,
  center_id uuid not null references public.health_centers(id),
  ticket_hash bytea not null unique,
  status text not null default 'pending'
    check (status in ('pending','confirmed','issued','processing','used','rejected','expired','locked','superseded')),
  code_hash bytea,
  code_expires_at timestamptz,
  attempts integer not null default 0 check (attempts between 0 and 5),
  issued_by uuid references public.employees(id),
  issued_at timestamptz,
  confirmed_at timestamptz,
  used_at timestamptz,
  rejected_at timestamptz,
  rejection_reason text,
  processing_token uuid,
  processing_at timestamptz,
  created_at timestamptz not null default now(),
  request_expires_at timestamptz not null default (now() + interval '30 minutes'),
  updated_at timestamptz not null default now(),
  constraint password_recovery_code_state_check check (
    (status in ('issued','processing') and code_hash is not null and code_expires_at is not null)
    or status not in ('issued','processing')
  )
);
create index if not exists password_recovery_requests_employee_status_idx
  on public.password_recovery_requests(employee_id,status,created_at desc);
create index if not exists password_recovery_requests_center_status_idx
  on public.password_recovery_requests(center_id,status,created_at desc);

create table if not exists public.password_recovery_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.password_recovery_requests(id) on delete set null,
  employee_id uuid not null references public.employees(id) on delete cascade,
  center_id uuid not null references public.health_centers(id),
  actor_employee_id uuid references public.employees(id),
  event_type text not null check (event_type in (
    'requested','employee_confirmed','code_issued','rejected',
    'code_failed','code_expired','password_changed'
  )),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists password_recovery_events_center_created_idx
  on public.password_recovery_events(center_id,created_at desc);
create index if not exists password_recovery_events_employee_created_idx
  on public.password_recovery_events(employee_id,created_at desc);

alter table public.password_recovery_requests enable row level security;
alter table public.password_recovery_events enable row level security;
revoke all on public.password_recovery_requests from anon,authenticated;
revoke all on public.password_recovery_events from anon,authenticated;
grant select on public.password_recovery_events to authenticated;

drop policy if exists "MUDAMID recovery events admin scope" on public.password_recovery_events;
create policy "MUDAMID recovery events admin scope"
on public.password_recovery_events for select to authenticated
using (
  (select private.mudamid_my_role())='super_admin'
  or (
    (select private.mudamid_my_role())='center_admin'
    and center_id=(select private.mudamid_my_center_id())
  )
);

create or replace function public.mudamid_request_password_recovery(p_identifier text)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare
  v_employee public.employees%rowtype;
  v_ticket uuid:=gen_random_uuid();
  v_request_id uuid;
begin
  if (select auth.uid()) is not null then raise exception 'Sign out before requesting password recovery'; end if;
  if p_identifier is null or length(btrim(p_identifier))<2 or length(btrim(p_identifier))>254 then
    return jsonb_build_object('ticket',v_ticket);
  end if;

  select e.* into v_employee
  from public.employees e
  where e.is_active=true and e.auth_user_id is not null and e.center_id is not null
    and (
      lower(e.username)=lower(btrim(p_identifier))
      or lower(e.email)=lower(btrim(p_identifier))
      or lower(coalesce(e.employee_number,''))=lower(btrim(p_identifier))
    )
  order by e.created_at desc limit 1;

  if found then
    perform pg_advisory_xact_lock(hashtextextended(v_employee.id::text, 0));
    update public.password_recovery_requests
       set status='superseded',code_hash=null,processing_token=null,updated_at=now()
     where employee_id=v_employee.id and status in ('pending','confirmed','issued','processing');

    insert into public.password_recovery_requests(employee_id,center_id,ticket_hash,status)
    values(v_employee.id,v_employee.center_id,
      extensions.digest(convert_to(v_ticket::text,'UTF8'),'sha256'),'pending')
    returning id into v_request_id;

    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
    values(v_request_id,v_employee.id,v_employee.center_id,'requested');
  end if;

  return jsonb_build_object('ticket',v_ticket);
end;
$function$;

create or replace function public.mudamid_confirm_password_recovery(p_ticket uuid)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare v_request public.password_recovery_requests%rowtype;
begin
  if p_ticket is null then return jsonb_build_object('ok',true); end if;

  update public.password_recovery_requests
     set status='confirmed',confirmed_at=now(),updated_at=now()
   where ticket_hash=extensions.digest(convert_to(p_ticket::text,'UTF8'),'sha256')
     and status='pending'
     and request_expires_at>now()
  returning * into v_request;

  if found then
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
    values(v_request.id,v_request.employee_id,v_request.center_id,'employee_confirmed');
  end if;
  return jsonb_build_object('ok',true);
end;
$function$;

create or replace function public.mudamid_list_password_recovery_requests()
returns table(
  request_id uuid,employee_name text,employee_number text,employee_username text,
  center_name text,requested_at timestamptz,confirmed_at timestamptz
)
language plpgsql security definer set search_path='' as $function$
declare
  v_role text:=(select private.mudamid_my_role());
  v_center uuid:=(select private.mudamid_my_center_id());
begin
  if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;

  return query
  select r.id,e.full_name,e.employee_number,e.username,c.center_name,r.created_at,r.confirmed_at
  from public.password_recovery_requests r
  join public.employees e on e.id=r.employee_id
  join public.health_centers c on c.id=r.center_id
  where r.status='confirmed' and r.request_expires_at>now() and (v_role='super_admin' or r.center_id=v_center)
  order by r.confirmed_at asc;
end;
$function$;

create or replace function public.mudamid_issue_password_recovery_code(p_request_id uuid)
returns table(recovery_code text,expires_at timestamptz)
language plpgsql security definer set search_path='' as $function$
declare
  v_role text:=(select private.mudamid_my_role());
  v_actor uuid:=(select private.mudamid_my_employee_id());
  v_center uuid:=(select private.mudamid_my_center_id());
  v_request public.password_recovery_requests%rowtype;
  v_code text;
  v_expiry timestamptz:=now()+interval '10 minutes';
  v_random bytea:=extensions.gen_random_bytes(4);
  v_number bigint;
begin
  if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') or v_actor is null then
    raise exception 'Not authorized';
  end if;

  select * into v_request
  from public.password_recovery_requests
  where id=p_request_id and status='confirmed' and request_expires_at>now()
    and (v_role='super_admin' or center_id=v_center)
  for update;
  if not found then raise exception 'Recovery request is unavailable'; end if;

  v_number:=(get_byte(v_random,0)::bigint<<24)
    +(get_byte(v_random,1)::bigint<<16)
    +(get_byte(v_random,2)::bigint<<8)
    +get_byte(v_random,3)::bigint;
  v_code:=lpad((v_number%100000000)::text,8,'0');

  update public.password_recovery_requests
     set status='issued',
         code_hash=extensions.digest(convert_to(id::text||':'||v_code,'UTF8'),'sha256'),
         code_expires_at=v_expiry,attempts=0,issued_by=v_actor,issued_at=now(),
         processing_token=null,processing_at=null,updated_at=now()
   where id=v_request.id;

  insert into public.password_recovery_events(request_id,employee_id,center_id,actor_employee_id,event_type)
  values(v_request.id,v_request.employee_id,v_request.center_id,v_actor,'code_issued');

  return query select v_code,v_expiry;
end;
$function$;

create or replace function public.mudamid_reject_password_recovery_request(p_request_id uuid,p_reason text)
returns void language plpgsql security definer set search_path='' as $function$
declare
  v_role text:=(select private.mudamid_my_role());
  v_actor uuid:=(select private.mudamid_my_employee_id());
  v_center uuid:=(select private.mudamid_my_center_id());
  v_request public.password_recovery_requests%rowtype;
begin
  if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') or v_actor is null then
    raise exception 'Not authorized';
  end if;
  if p_reason is null or length(btrim(p_reason))<3 or length(p_reason)>500 then
    raise exception 'A rejection reason of 3 to 500 characters is required';
  end if;

  update public.password_recovery_requests
     set status='rejected',rejected_at=now(),rejection_reason=btrim(p_reason),
         code_hash=null,processing_token=null,updated_at=now()
   where id=p_request_id and status='confirmed' and request_expires_at>now()
     and (v_role='super_admin' or center_id=v_center)
  returning * into v_request;
  if not found then raise exception 'Recovery request is unavailable'; end if;

  insert into public.password_recovery_events(request_id,employee_id,center_id,actor_employee_id,event_type,details)
  values(v_request.id,v_request.employee_id,v_request.center_id,v_actor,'rejected',
         jsonb_build_object('reason',btrim(p_reason)));
end;
$function$;

create or replace function public.mudamid_validate_password_recovery_code(
  p_identifier text,p_code text,p_processing_token uuid
)
returns table(auth_user_id uuid,request_id uuid)
language plpgsql security definer set search_path='' as $function$
declare
  v_employee public.employees%rowtype;
  v_request public.password_recovery_requests%rowtype;
begin
  if p_identifier is null or p_code !~ '^[0-9]{8}$' or p_processing_token is null then return; end if;

  select e.* into v_employee
  from public.employees e
  where e.is_active=true and e.auth_user_id is not null
    and (
      lower(e.username)=lower(btrim(p_identifier))
      or lower(e.email)=lower(btrim(p_identifier))
      or lower(coalesce(e.employee_number,''))=lower(btrim(p_identifier))
    )
  order by e.created_at desc limit 1;
  if not found then return; end if;

  select * into v_request
  from public.password_recovery_requests r
  where r.employee_id=v_employee.id and r.status in ('issued','processing')
  order by r.issued_at desc limit 1
  for update;
  if not found then return; end if;

  if v_request.code_expires_at<=now() then
    update public.password_recovery_requests
       set status='expired',code_hash=null,processing_token=null,updated_at=now()
     where id=v_request.id;
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
    values(v_request.id,v_employee.id,v_employee.center_id,'code_expired');
    return;
  end if;

  if v_request.status<>'issued' or v_request.attempts>=5 then return; end if;

  if v_request.code_hash<>extensions.digest(convert_to(v_request.id::text||':'||p_code,'UTF8'),'sha256') then
    update public.password_recovery_requests
       set attempts=attempts+1,
           status=case when attempts+1>=5 then 'locked' else 'issued' end,
           updated_at=now()
     where id=v_request.id;
    insert into public.password_recovery_events(request_id,employee_id,center_id,event_type,details)
    values(v_request.id,v_employee.id,v_employee.center_id,'code_failed',
           jsonb_build_object('attempt',v_request.attempts+1));
    return;
  end if;

  update public.password_recovery_requests
     set status='processing',processing_token=p_processing_token,processing_at=now(),updated_at=now()
   where id=v_request.id and status='issued';
  if not found then return; end if;
  return query select v_employee.auth_user_id,v_request.id;
end;
$function$;

create or replace function public.mudamid_complete_password_recovery(p_request_id uuid,p_processing_token uuid)
returns boolean language plpgsql security definer set search_path='' as $function$
declare v_request public.password_recovery_requests%rowtype;
begin
  update public.password_recovery_requests
     set status='used',used_at=now(),code_hash=null,processing_token=null,processing_at=null,updated_at=now()
   where id=p_request_id and status='processing'
     and processing_token=p_processing_token
  returning * into v_request;
  if not found then
    return exists(select 1 from public.password_recovery_requests where id=p_request_id and status='used' and used_at is not null);
  end if;

  insert into public.password_recovery_events(request_id,employee_id,center_id,event_type)
  values(v_request.id,v_request.employee_id,v_request.center_id,'password_changed');
  return true;
end;
$function$;

create or replace function public.mudamid_release_password_recovery_code(p_request_id uuid,p_processing_token uuid)
returns void language sql security definer set search_path='' as $function$
  update public.password_recovery_requests
     set status=case when code_expires_at>now() then 'issued' else 'expired' end,
         processing_token=null,processing_at=null,updated_at=now()
   where id=p_request_id and status='processing' and processing_token=p_processing_token;
$function$;

revoke all on function public.mudamid_request_password_recovery(text) from public;
revoke all on function public.mudamid_confirm_password_recovery(uuid) from public;
revoke all on function public.mudamid_list_password_recovery_requests() from public;
revoke all on function public.mudamid_issue_password_recovery_code(uuid) from public;
revoke all on function public.mudamid_reject_password_recovery_request(uuid,text) from public;
revoke all on function public.mudamid_validate_password_recovery_code(text,text,uuid) from public;
revoke all on function public.mudamid_complete_password_recovery(uuid,uuid) from public;
revoke all on function public.mudamid_release_password_recovery_code(uuid,uuid) from public;

grant execute on function public.mudamid_request_password_recovery(text) to anon,authenticated;
grant execute on function public.mudamid_confirm_password_recovery(uuid) to anon,authenticated;
grant execute on function public.mudamid_list_password_recovery_requests() to authenticated;
grant execute on function public.mudamid_issue_password_recovery_code(uuid) to authenticated;
grant execute on function public.mudamid_reject_password_recovery_request(uuid,text) to authenticated;
grant execute on function public.mudamid_validate_password_recovery_code(text,text,uuid) to service_role;
grant execute on function public.mudamid_complete_password_recovery(uuid,uuid) to service_role;
grant execute on function public.mudamid_release_password_recovery_code(uuid,uuid) to service_role;


-- Cover the two foreign keys reported by the database performance advisor.
create index if not exists sterilization_cycle_evidence_center_id_idx
  on public.sterilization_cycle_evidence(center_id);
create index if not exists sterilization_cycle_evidence_employee_id_idx
  on public.sterilization_cycle_evidence(employee_id);
