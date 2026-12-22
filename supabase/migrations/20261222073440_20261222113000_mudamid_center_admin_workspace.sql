-- MUDAMID nursing manager workspace: immutable work reviews, employee replies, and center messages.
create table if not exists public.employee_work_reviews (
  id uuid primary key default gen_random_uuid(),
  work_type text not null check (work_type in ('daily_task','coverage_record','sterilization_batch','external_task','center_initiative')),
  work_id uuid not null,
  employee_id uuid not null references public.employees(id) on delete restrict,
  center_id uuid not null references public.health_centers(id) on delete restrict,
  reviewer_employee_id uuid not null references public.employees(id) on delete restrict,
  review_status text not null check (review_status in ('approved','needs_correction','observation')),
  note text not null check (length(btrim(note)) between 3 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists employee_work_reviews_employee_created_idx
  on public.employee_work_reviews(employee_id, created_at desc);
create index if not exists employee_work_reviews_reviewer_created_idx
  on public.employee_work_reviews(reviewer_employee_id, created_at desc);
create index if not exists employee_work_reviews_work_idx
  on public.employee_work_reviews(work_type, work_id, created_at desc);

create table if not exists public.employee_work_review_replies (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.employee_work_reviews(id) on delete restrict,
  author_employee_id uuid not null references public.employees(id) on delete restrict,
  body text not null check (length(btrim(body)) between 1 and 2000),
  attachment_paths text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  constraint employee_work_review_replies_attachments_limit check (cardinality(attachment_paths) <= 5)
);
create index if not exists employee_work_review_replies_review_created_idx
  on public.employee_work_review_replies(review_id, created_at);

create table if not exists public.center_messages (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.health_centers(id) on delete restrict,
  sender_employee_id uuid not null references public.employees(id) on delete restrict,
  recipient_employee_id uuid references public.employees(id) on delete restrict,
  audience text not null check (audience in ('center','employee')),
  title text not null check (length(btrim(title)) between 2 and 120),
  body text not null check (length(btrim(body)) between 1 and 1200),
  template_key text,
  created_at timestamptz not null default now()
);
create index if not exists center_messages_sender_created_idx
  on public.center_messages(sender_employee_id, created_at desc);
create index if not exists center_messages_center_created_idx
  on public.center_messages(center_id, created_at desc);

create table if not exists public.center_message_deliveries (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.center_messages(id) on delete restrict,
  recipient_employee_id uuid not null references public.employees(id) on delete restrict,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  unique(message_id, recipient_employee_id)
);
create index if not exists center_message_deliveries_recipient_pending_idx
  on public.center_message_deliveries(recipient_employee_id, created_at)
  where delivered_at is null;

alter table public.employee_work_reviews enable row level security;
alter table public.employee_work_review_replies enable row level security;
alter table public.center_messages enable row level security;
alter table public.center_message_deliveries enable row level security;

revoke all on public.employee_work_reviews from public, anon, authenticated;
revoke all on public.employee_work_review_replies from public, anon, authenticated;
revoke all on public.center_messages from public, anon, authenticated;
revoke all on public.center_message_deliveries from public, anon, authenticated;
grant select on public.employee_work_reviews, public.employee_work_review_replies,
  public.center_messages, public.center_message_deliveries to authenticated;

drop policy if exists "MUDAMID work reviews read scope" on public.employee_work_reviews;
create policy "MUDAMID work reviews read scope"
on public.employee_work_reviews for select to authenticated
using (
  employee_id = (select private.mudamid_my_employee_id())
  or (select private.mudamid_my_role()) = 'super_admin'
  or (
    (select private.mudamid_my_role()) = 'center_admin'
    and center_id = (select private.mudamid_my_center_id())
  )
);

drop policy if exists "MUDAMID work review replies read scope" on public.employee_work_review_replies;
create policy "MUDAMID work review replies read scope"
on public.employee_work_review_replies for select to authenticated
using (
  exists (
    select 1 from public.employee_work_reviews r
    where r.id = employee_work_review_replies.review_id
      and (
        r.employee_id = (select private.mudamid_my_employee_id())
        or (select private.mudamid_my_role()) = 'super_admin'
        or (
          (select private.mudamid_my_role()) = 'center_admin'
          and r.center_id = (select private.mudamid_my_center_id())
        )
      )
  )
);

drop policy if exists "MUDAMID center messages read scope" on public.center_messages;
create policy "MUDAMID center messages read scope"
on public.center_messages for select to authenticated
using (
  (select private.mudamid_my_role()) = 'super_admin'
  or (
    (select private.mudamid_my_role()) = 'center_admin'
    and center_id = (select private.mudamid_my_center_id())
  )
  or exists (
    select 1 from public.center_message_deliveries d
    where d.message_id = center_messages.id
      and d.recipient_employee_id = (select private.mudamid_my_employee_id())
  )
);

drop policy if exists "MUDAMID center message deliveries read scope" on public.center_message_deliveries;
create policy "MUDAMID center message deliveries read scope"
on public.center_message_deliveries for select to authenticated
using (
  recipient_employee_id = (select private.mudamid_my_employee_id())
  or (select private.mudamid_my_role()) = 'super_admin'
);

create or replace function public.mudamid_create_employee_work_review(
  p_work_type text, p_work_id uuid, p_employee_id uuid,
  p_review_status text, p_note text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_center uuid := (select private.mudamid_my_center_id());
  v_target_employee uuid;
  v_target_center uuid;
  v_record_center uuid;
  v_review_id uuid;
begin
  if (select auth.uid()) is null or v_actor is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;
  if p_work_id is null or p_employee_id is null
     or p_work_type not in ('daily_task','coverage_record','sterilization_batch','external_task','center_initiative')
     or p_review_status not in ('approved','needs_correction','observation')
     or p_note is null or length(btrim(p_note)) < 3 or length(p_note) > 2000 then
    raise exception 'Review details are invalid';
  end if;

  if p_work_type = 'daily_task' then
    select d.employee_id into v_target_employee
    from public.daily_tasks d where d.id = p_work_id;
  elsif p_work_type = 'coverage_record' then
    select c.employee_id, c.center_id into v_target_employee, v_record_center
    from public.coverage_records c where c.id = p_work_id;
  elsif p_work_type = 'sterilization_batch' then
    select s.employee_id into v_target_employee
    from public.sterilization_log s where s.batch_id = p_work_id
    limit 1;
  elsif p_work_type = 'external_task' then
    select x.employee_id, x.center_id into v_target_employee, v_record_center
    from public.external_tasks x where x.id = p_work_id;
  elsif p_work_type = 'center_initiative' then
    select i.created_by, i.center_id into v_target_employee, v_record_center
    from public.center_initiatives i where i.id = p_work_id;
  end if;

  if v_target_employee is null or v_target_employee <> p_employee_id then
    raise exception 'Work record does not belong to this employee';
  end if;
  select e.center_id into v_target_center
  from public.employees e where e.id = v_target_employee and e.is_active = true;
  if v_target_center is null then raise exception 'Employee is not active in a center'; end if;
  if v_role = 'center_admin' and (v_target_center <> v_center or (v_record_center is not null and v_record_center <> v_center)) then
    raise exception 'Employee is outside your center';
  end if;
  if p_review_status = 'needs_correction' and length(btrim(p_note)) < 5 then
    raise exception 'A clear correction note is required';
  end if;

  insert into public.employee_work_reviews(
    work_type, work_id, employee_id, center_id, reviewer_employee_id, review_status, note
  ) values (
    p_work_type, p_work_id, p_employee_id, v_target_center, v_actor, p_review_status, btrim(p_note)
  ) returning id into v_review_id;

  return v_review_id;
end;
$function$;

create or replace function public.mudamid_add_employee_work_review_reply(
  p_review_id uuid, p_body text, p_attachment_paths text[] default '{}'::text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_review public.employee_work_reviews%rowtype;
  v_reply_id uuid;
  v_path text;
begin
  if (select auth.uid()) is null or v_actor is null then raise exception 'Not authorized'; end if;
  if p_body is null or length(btrim(p_body)) < 1 or length(p_body) > 2000 then
    raise exception 'Reply text is required';
  end if;
  if coalesce(cardinality(p_attachment_paths),0) > 5 then raise exception 'Too many attachments'; end if;
  select * into v_review from public.employee_work_reviews where id = p_review_id for share;
  if not found or v_review.employee_id <> v_actor then
    raise exception 'Only the employee who owns this work can reply';
  end if;
  foreach v_path in array coalesce(p_attachment_paths,'{}'::text[]) loop
    if v_path not like '%/' || v_actor::text || '/review-replies/%' then
      raise exception 'Invalid attachment path';
    end if;
  end loop;
  insert into public.employee_work_review_replies(review_id, author_employee_id, body, attachment_paths)
  values(p_review_id, v_actor, btrim(p_body), coalesce(p_attachment_paths,'{}'::text[]))
  returning id into v_reply_id;
  return v_reply_id;
end;
$function$;

create or replace function public.mudamid_send_center_message(
  p_recipient_employee_id uuid, p_title text, p_body text, p_template_key text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_center uuid := (select private.mudamid_my_center_id());
  v_message_id uuid;
begin
  if (select auth.uid()) is null or v_actor is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;
  if p_title is null or length(btrim(p_title)) < 2 or length(p_title) > 120
     or p_body is null or length(btrim(p_body)) < 1 or length(p_body) > 1200 then
    raise exception 'Message title or body is invalid';
  end if;
  if v_role = 'center_admin' then
    if v_center is null then raise exception 'No center is assigned to this account'; end if;
  else
    raise exception 'Use the center-scoped message workflow for this account';
  end if;
  if p_recipient_employee_id is not null and not exists (
    select 1 from public.employees e
    where e.id = p_recipient_employee_id and e.center_id = v_center
      and e.role = 'employee' and e.is_active = true
  ) then raise exception 'Recipient is not an active employee in your center'; end if;

  insert into public.center_messages(center_id,sender_employee_id,recipient_employee_id,audience,title,body,template_key)
  values(v_center,v_actor,p_recipient_employee_id,case when p_recipient_employee_id is null then 'center' else 'employee' end,
         btrim(p_title),btrim(p_body),p_template_key)
  returning id into v_message_id;

  insert into public.center_message_deliveries(message_id,recipient_employee_id)
  select v_message_id,e.id from public.employees e
  where e.center_id = v_center and e.role = 'employee' and e.is_active = true
    and (p_recipient_employee_id is null or e.id = p_recipient_employee_id)
  on conflict(message_id,recipient_employee_id) do nothing;

  return v_message_id;
end;
$function$;

create or replace function public.mudamid_get_pending_center_message()
returns table(
  delivery_id uuid, message_id uuid, title text, body text,
  sender_name text, sender_title text, created_at timestamptz
)
language sql
security definer
set search_path = ''
as $function$
  select d.id, m.id, m.title, m.body, e.full_name,
         case when e.role='center_admin' then 'مسؤول التمريض' else coalesce(e.job_title, 'موظف') end, m.created_at
  from public.center_message_deliveries d
  join public.center_messages m on m.id = d.message_id
  join public.employees e on e.id = m.sender_employee_id
  where (select auth.uid()) is not null
    and d.recipient_employee_id = (select private.mudamid_my_employee_id())
    and d.delivered_at is null
  order by d.created_at asc
  limit 1;
$function$;

create or replace function public.mudamid_mark_center_message_delivered(p_delivery_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare v_actor uuid := (select private.mudamid_my_employee_id());
begin
  if (select auth.uid()) is null or v_actor is null then raise exception 'Not authorized'; end if;
  update public.center_message_deliveries
     set delivered_at = now()
   where id = p_delivery_id and recipient_employee_id = v_actor and delivered_at is null;
  return found;
end;
$function$;

revoke all on function public.mudamid_create_employee_work_review(text,uuid,uuid,text,text) from public, anon;
revoke all on function public.mudamid_add_employee_work_review_reply(uuid,text,text[]) from public, anon;
revoke all on function public.mudamid_send_center_message(uuid,text,text,text) from public, anon;
revoke all on function public.mudamid_get_pending_center_message() from public, anon;
revoke all on function public.mudamid_mark_center_message_delivered(uuid) from public, anon;
grant execute on function public.mudamid_create_employee_work_review(text,uuid,uuid,text,text) to authenticated;
grant execute on function public.mudamid_add_employee_work_review_reply(uuid,text,text[]) to authenticated;
grant execute on function public.mudamid_send_center_message(uuid,text,text,text) to authenticated;
grant execute on function public.mudamid_get_pending_center_message() to authenticated;
grant execute on function public.mudamid_mark_center_message_delivered(uuid) to authenticated;


-- Include submitted-but-not-yet-confirmed requests in the manager's red badge.
create or replace function public.mudamid_list_center_password_recovery_requests()
returns table(
  request_id uuid, employee_name text, employee_number text, employee_username text,
  center_name text, requested_at timestamptz, confirmed_at timestamptz, request_status text
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_center uuid := (select private.mudamid_my_center_id());
begin
  if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') then
    raise exception 'Not authorized';
  end if;
  return query
  select r.id,e.full_name,e.employee_number,e.username,c.center_name,r.created_at,r.confirmed_at,r.status
  from public.password_recovery_requests r
  join public.employees e on e.id=r.employee_id
  join public.health_centers c on c.id=r.center_id
  where r.status in ('pending','confirmed')
    and r.request_expires_at > now()
    and (v_role='super_admin' or r.center_id=v_center)
  order by r.created_at asc;
end;
$function$;
revoke all on function public.mudamid_list_center_password_recovery_requests() from public, anon;
grant execute on function public.mudamid_list_center_password_recovery_requests() to authenticated;


-- Allow the center manager to close a submitted request even if the employee has not confirmed it yet.
create or replace function public.mudamid_reject_password_recovery_request(p_request_id uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text := (select private.mudamid_my_role());
  v_actor uuid := (select private.mudamid_my_employee_id());
  v_center uuid := (select private.mudamid_my_center_id());
  v_request public.password_recovery_requests%rowtype;
begin
  if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') or v_actor is null then
    raise exception 'Not authorized';
  end if;
  if p_reason is null or length(btrim(p_reason)) < 3 or length(p_reason) > 500 then
    raise exception 'A rejection reason of 3 to 500 characters is required';
  end if;

  update public.password_recovery_requests
     set status='rejected', rejected_at=now(), rejection_reason=btrim(p_reason),
         code_hash=null, processing_token=null, updated_at=now()
   where id=p_request_id and status in ('pending','confirmed')
     and request_expires_at>now()
     and (v_role='super_admin' or center_id=v_center)
  returning * into v_request;
  if not found then raise exception 'Recovery request is unavailable'; end if;

  insert into public.password_recovery_events(
    request_id,employee_id,center_id,actor_employee_id,event_type,details
  ) values(
    v_request.id,v_request.employee_id,v_request.center_id,v_actor,'rejected',
    jsonb_build_object('reason',btrim(p_reason))
  );
end;
$function$;


-- Preserve who actually changed or closed each incident, with an immutable status-history row.
create or replace function private.mudamid_update_incident_report_status(
  p_report_id uuid, p_status text, p_closing_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_actor uuid := (select auth.uid());
  v_actor_employee uuid := (select private.mudamid_my_employee_id());
  v_role text := (select private.mudamid_my_role());
  v_center uuid := (select private.mudamid_my_center_id());
  v_report_center uuid;
  v_old_status text;
begin
  if v_actor is null or v_actor_employee is null
     or v_role not in ('super_admin','center_admin') then
    raise exception 'Not authorized';
  end if;
  if p_status is null or p_status not in ('new','in_progress','closed') then
    raise exception 'Invalid report status';
  end if;
  if p_status='closed' and length(btrim(coalesce(p_closing_reason,'')))<3 then
    raise exception 'A closing reason of at least 3 characters is required';
  end if;
  if p_closing_reason is not null and length(btrim(p_closing_reason))>2000 then
    raise exception 'Closing reason is too long';
  end if;

  select center_id,status into v_report_center,v_old_status
  from public.incident_reports where id=p_report_id for update;
  if not found then raise exception 'Incident report not found'; end if;
  if v_role='center_admin' and v_report_center is distinct from v_center then
    raise exception 'Center access denied';
  end if;

  update public.incident_reports
  set status=p_status,
      closing_reason=case when p_status='closed' then btrim(p_closing_reason) else null end,
      closed_by=case when p_status='closed' then v_actor_employee else null end,
      closed_at=case when p_status='closed' then now() else null end,
      updated_at=now()
  where id=p_report_id;

  insert into public.incident_report_updates(
    report_id,author_employee_id,update_type,body,old_status,new_status
  ) values(
    p_report_id,v_actor_employee,'status_change',
    case when p_status='closed'
      then 'تم إغلاق البلاغ ومعالجة المشكلة. السبب: '||btrim(p_closing_reason)
      else 'تم تحديث حالة البلاغ إلى: '||p_status end,
    v_old_status,p_status
  );
end;
$function$;

-- Keep the rejection and audit routines limited to authenticated manager accounts.
revoke all on function public.mudamid_reject_password_recovery_request(uuid,text) from public, anon;
grant execute on function public.mudamid_reject_password_recovery_request(uuid,text) to authenticated;
revoke all on function private.mudamid_update_incident_report_status(uuid,text,text) from public, anon;
grant execute on function private.mudamid_update_incident_report_status(uuid,text,text) to authenticated;
