-- Rate-limit password recovery requests per employee to prevent repeated
-- request creation from invalidating an active request.
create index if not exists password_recovery_events_employee_requested_recent_idx
  on public.password_recovery_events (employee_id, created_at desc)
  where event_type = 'requested';

create or replace function public.mudamid_request_password_recovery(p_identifier text)
returns jsonb
language plpgsql
security definer
set search_path=''
as $function$
declare
  v_employee public.employees%rowtype;
  v_ticket uuid:=gen_random_uuid();
  v_request_id uuid;
  v_recent_requests integer:=0;
begin
  if (select auth.uid()) is not null then
    raise exception 'Sign out before requesting password recovery';
  end if;

  if p_identifier is null or length(btrim(p_identifier))<2 or length(btrim(p_identifier))>254 then
    return jsonb_build_object('ticket',v_ticket);
  end if;

  select e.* into v_employee
  from public.employees e
  where e.is_active=true
    and e.auth_user_id is not null
    and e.center_id is not null
    and (
      lower(e.username)=lower(btrim(p_identifier))
      or lower(e.email)=lower(btrim(p_identifier))
      or lower(coalesce(e.employee_number,''))=lower(btrim(p_identifier))
    )
  order by e.created_at desc
  limit 1;

  if found then
    perform pg_advisory_xact_lock(hashtextextended(v_employee.id::text, 0));

    select count(*)::integer into v_recent_requests
    from public.password_recovery_events
    where employee_id=v_employee.id
      and event_type='requested'
      and created_at > now() - interval '15 minutes';

    -- Keep the response indistinguishable from an unknown account.
    -- Five requests per employee per 15-minute window are allowed.
    if v_recent_requests >= 5 then
      return jsonb_build_object('ticket',v_ticket);
    end if;

    update public.password_recovery_requests
       set status='superseded',
           code_hash=null,
           processing_token=null,
           updated_at=now()
     where employee_id=v_employee.id
       and status in ('pending','confirmed','issued','processing');

    insert into public.password_recovery_requests(
      employee_id,center_id,ticket_hash,status
    )
    values(
      v_employee.id,
      v_employee.center_id,
      extensions.digest(convert_to(v_ticket::text,'UTF8'),'sha256'),
      'pending'
    )
    returning id into v_request_id;

    insert into public.password_recovery_events(
      request_id,employee_id,center_id,event_type
    )
    values(
      v_request_id,
      v_employee.id,
      v_employee.center_id,
      'requested'
    );
  end if;

  return jsonb_build_object('ticket',v_ticket);
end;
$function$;
