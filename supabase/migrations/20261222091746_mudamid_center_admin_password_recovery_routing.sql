-- Route center-admin password recovery to super_admin and enforce role boundaries.
create or replace function public.mudamid_list_center_password_recovery_requests()
returns table(request_id uuid,employee_name text,employee_number text,employee_username text,center_name text,requested_at timestamptz,confirmed_at timestamptz,request_status text)
language plpgsql security definer set search_path=''
as $function$
declare v_role text:=(select private.mudamid_my_role()); v_center uuid:=(select private.mudamid_my_center_id());
begin
 if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') then raise exception 'Not authorized'; end if;
 return query
 select r.id,e.full_name,e.employee_number,e.username,c.center_name,r.created_at,r.confirmed_at,r.status
 from public.password_recovery_requests r join public.employees e on e.id=r.employee_id
 join public.health_centers c on c.id=r.center_id
 where r.status in ('pending','confirmed') and r.request_expires_at>now()
 and e.role='employee' and (v_role='super_admin' or r.center_id=v_center)
 order by r.created_at asc;
end;
$function$;

drop function if exists public.mudamid_list_password_recovery_requests();
create function public.mudamid_list_password_recovery_requests()
returns table(request_id uuid,employee_name text,employee_number text,employee_username text,center_name text,requested_at timestamptz,confirmed_at timestamptz,employee_role text)
language plpgsql security definer set search_path=''
as $function$
declare v_role text:=(select private.mudamid_my_role()); v_center uuid:=(select private.mudamid_my_center_id());
begin
 if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') then raise exception 'Not authorized'; end if;
 return query
 select r.id,e.full_name,e.employee_number,e.username,c.center_name,r.created_at,r.confirmed_at,e.role
 from public.password_recovery_requests r join public.employees e on e.id=r.employee_id
 join public.health_centers c on c.id=r.center_id
 where r.status='confirmed' and r.request_expires_at>now()
 and (v_role='super_admin' or (r.center_id=v_center and e.role='employee'))
 order by r.confirmed_at asc;
end;
$function$;
revoke all on function public.mudamid_list_password_recovery_requests() from public,anon,authenticated;
grant execute on function public.mudamid_list_password_recovery_requests() to authenticated;

drop function if exists public.mudamid_issue_password_recovery_code(uuid);
create function public.mudamid_issue_password_recovery_code(p_request_id uuid,p_identity_verified boolean)
returns table(recovery_code text,expires_at timestamptz)
language plpgsql security definer set search_path=''
as $function$
declare
 v_role text:=(select private.mudamid_my_role());
 v_actor uuid:=(select private.mudamid_my_employee_id());
 v_center uuid:=(select private.mudamid_my_center_id());
 v_request public.password_recovery_requests%rowtype;
 v_target_role text;
 v_code text;
 v_expiry timestamptz:=now()+interval '10 minutes';
 v_random bytea:=extensions.gen_random_bytes(4);
 v_number bigint;
begin
 if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') or v_actor is null then raise exception 'Not authorized'; end if;
 if p_identity_verified is distinct from true then raise exception 'Identity verification is required'; end if;
 select r.* into v_request
 from public.password_recovery_requests r join public.employees e on e.id=r.employee_id
 where r.id=p_request_id and r.status='confirmed' and r.request_expires_at>now()
 and ((v_role='super_admin' and e.role in ('employee','center_admin'))
   or (v_role='center_admin' and r.center_id=v_center and e.role='employee'))
 for update of r;
 if not found then raise exception 'Recovery request is unavailable or outside your permissions'; end if;
 select e.role into v_target_role from public.employees e where e.id=v_request.employee_id;
 v_number:=(get_byte(v_random,0)::bigint<<24)+(get_byte(v_random,1)::bigint<<16)+(get_byte(v_random,2)::bigint<<8)+get_byte(v_random,3)::bigint;
 v_code:=lpad((v_number%100000000)::text,8,'0');
 update public.password_recovery_requests set status='issued',
 code_hash=extensions.digest(convert_to(id::text||':'||v_code,'UTF8'),'sha256'),
 code_expires_at=v_expiry,attempts=0,issued_by=v_actor,issued_at=now(),
 processing_token=null,processing_at=null,updated_at=now() where id=v_request.id;
 insert into public.password_recovery_events(request_id,employee_id,center_id,actor_employee_id,event_type,details)
 values(v_request.id,v_request.employee_id,v_request.center_id,v_actor,'code_issued',
 jsonb_build_object('identity_verified',true,'target_role',v_target_role));
 return query select v_code,v_expiry;
end;
$function$;
revoke all on function public.mudamid_issue_password_recovery_code(uuid,boolean) from public,anon,authenticated;
grant execute on function public.mudamid_issue_password_recovery_code(uuid,boolean) to authenticated;

create or replace function public.mudamid_reject_password_recovery_request(p_request_id uuid,p_reason text)
returns void language plpgsql security definer set search_path=''
as $function$
declare v_role text:=(select private.mudamid_my_role()); v_actor uuid:=(select private.mudamid_my_employee_id());
v_center uuid:=(select private.mudamid_my_center_id()); v_request public.password_recovery_requests%rowtype;
begin
 if (select auth.uid()) is null or v_role not in ('center_admin','super_admin') or v_actor is null then raise exception 'Not authorized'; end if;
 if p_reason is null or length(btrim(p_reason))<3 or length(p_reason)>500 then raise exception 'A rejection reason of 3 to 500 characters is required'; end if;
 update public.password_recovery_requests r set status='rejected',rejected_at=now(),rejection_reason=btrim(p_reason),
 code_hash=null,processing_token=null,updated_at=now()
 where r.id=p_request_id and r.status in ('pending','confirmed') and r.request_expires_at>now()
 and (v_role='super_admin' or (r.center_id=v_center and exists(select 1 from public.employees e where e.id=r.employee_id and e.role='employee')))
 returning r.* into v_request;
 if not found then raise exception 'Recovery request is unavailable or outside your permissions'; end if;
 insert into public.password_recovery_events(request_id,employee_id,center_id,actor_employee_id,event_type,details)
 values(v_request.id,v_request.employee_id,v_request.center_id,v_actor,'rejected',jsonb_build_object('reason',btrim(p_reason)));
end;
$function$;
revoke all on function public.mudamid_reject_password_recovery_request(uuid,text) from public,anon;
grant execute on function public.mudamid_reject_password_recovery_request(uuid,text) to authenticated;
