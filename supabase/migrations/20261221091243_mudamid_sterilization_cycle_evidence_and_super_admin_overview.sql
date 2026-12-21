
-- MUDAMID: one-time autoclave evidence and global platform overview.
create table if not exists public.sterilization_cycle_evidence (
  batch_id uuid primary key,
  employee_id uuid not null references public.employees(id),
  center_id uuid not null references public.health_centers(id),
  photo_path text not null,
  photo_sha256 text not null,
  captured_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint sterilization_evidence_sha256_format check (photo_sha256 ~ '^[0-9a-f]{64}$')
);
create unique index if not exists sterilization_cycle_evidence_sha256_uidx
  on public.sterilization_cycle_evidence(photo_sha256);
alter table public.sterilization_cycle_evidence enable row level security;
drop policy if exists "MUDAMID sterilization evidence read scope" on public.sterilization_cycle_evidence;
create policy "MUDAMID sterilization evidence read scope"
on public.sterilization_cycle_evidence for select to authenticated
using (
  employee_id = (select private.mudamid_my_employee_id())
  or (select private.mudamid_my_role()) = 'super_admin'
  or ((select private.mudamid_my_role()) = 'center_admin'
      and center_id = (select private.mudamid_my_center_id()))
);
revoke all on public.sterilization_cycle_evidence from anon, authenticated;
grant select on public.sterilization_cycle_evidence to authenticated;

drop function if exists public.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text);
drop function if exists private.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text);

create or replace function private.mudamid_create_sterilization_batch(
  p_items jsonb,p_sterilization_date timestamptz,p_result text default null,p_notes text default null,
  p_photo_sha256 text default null,p_photo_captured_at timestamptz default null
) returns uuid language plpgsql security definer set search_path = '' as $function$
declare
  v_employee_id uuid := (select private.mudamid_my_employee_id());
  v_center_id uuid := (select private.mudamid_my_center_id());
  v_role text := (select private.mudamid_my_role());
  v_batch_id uuid := gen_random_uuid();
  v_item jsonb; v_item_id uuid; v_quantity integer; v_method text; v_name text;
  v_photo_path text; v_batch_photo_path text; v_catalog public.sterilization_items%rowtype;
  v_seen uuid[] := array[]::uuid[]; v_has_machine boolean; v_mime text; v_size bigint;
begin
  if (select auth.uid()) is null or v_employee_id is null or v_role not in ('employee','center_admin','super_admin') then raise exception 'Not authorized'; end if;
  if p_sterilization_date is null then raise exception 'Sterilization date is required'; end if;
  if p_result is not null and p_result not in ('نجاح','إعادة التعقيم','مرفوض') then raise exception 'Invalid sterilization result'; end if;
  if p_notes is not null and length(btrim(p_notes)) > 2000 then raise exception 'Notes are too long'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 40 then raise exception 'Select between 1 and 40 instruments'; end if;

  v_has_machine := exists(select 1 from jsonb_array_elements(p_items) x where x->>'sterilization_method'='بالجهاز');
  v_batch_photo_path := nullif(btrim(p_items->0->>'photo_path'),'');
  if v_has_machine then
    if v_center_id is null or v_batch_photo_path is null or p_photo_sha256 is null
       or p_photo_sha256 !~ '^[0-9a-f]{64}$' or p_photo_captured_at is null
       or p_photo_captured_at > now()+interval '5 minutes' then
      raise exception 'A fresh camera photo of the autoclave screen is required for every machine cycle';
    end if;
    select o.metadata->>'mimetype',
      case when coalesce(o.metadata->>'size','') ~ '^[0-9]+$' then (o.metadata->>'size')::bigint else null end
      into v_mime,v_size
    from storage.objects o where o.bucket_id='mudamid-files' and o.name=v_batch_photo_path;
    if not found or v_mime not in ('image/jpeg','image/png','image/webp') or v_size is null or v_size < 1 or v_size > 5242880
       or v_batch_photo_path !~* ('^'||v_center_id::text||'/'||v_employee_id::text||'/sterilization/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$') then
      raise exception 'Invalid or inaccessible autoclave cycle image';
    end if;
  else
    if p_photo_sha256 is not null or p_photo_captured_at is not null
       or exists(select 1 from jsonb_array_elements(p_items) x where nullif(btrim(x->>'photo_path'),'') is not null) then
      raise exception 'Manual sterilization records do not accept autoclave evidence';
    end if;
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item)<>'object' then raise exception 'Invalid instrument entry'; end if;
    begin v_item_id:=(v_item->>'item_id')::uuid; v_quantity:=(v_item->>'quantity')::integer;
    exception when others then raise exception 'Invalid instrument identifier or quantity'; end;
    v_method:=v_item->>'sterilization_method';v_photo_path:=nullif(btrim(v_item->>'photo_path'),'');
    if v_item_id is null or v_quantity is null or v_quantity<1 then raise exception 'Instrument quantity must be a positive whole number'; end if;
    if v_method not in ('يدوي','بالجهاز') then raise exception 'Choose a valid sterilization method for every instrument'; end if;
    if v_item_id=any(v_seen) then raise exception 'An instrument cannot be repeated in the same batch'; end if;
    v_seen:=array_append(v_seen,v_item_id);
    if v_has_machine and v_photo_path is distinct from v_batch_photo_path then raise exception 'Every item in this machine cycle must use the same cycle photo'; end if;
    select * into v_catalog from public.sterilization_items where id=v_item_id and is_active=true;
    if not found then raise exception 'Instrument is unavailable in the catalogue'; end if;
    if v_catalog.item_code='other' then
      v_name:=btrim(coalesce(v_item->>'item_name',''));
      if length(v_name)<2 or length(v_name)>120 then raise exception 'Enter a valid custom instrument name'; end if;
    else v_name:=v_catalog.item_name; end if;
    insert into public.sterilization_log(batch_id,employee_id,item_id,item_name,quantity,item_image_path,sterilization_date,sterilization_method,result,notes,is_custom_item,photo_path)
    values(v_batch_id,v_employee_id,v_catalog.id,v_name,v_quantity,v_catalog.image_path,p_sterilization_date,v_method,p_result,
      nullif(btrim(coalesce(p_notes,'')),''),v_catalog.item_code='other',case when v_has_machine then v_batch_photo_path else null end);
  end loop;
  if v_has_machine then
    insert into public.sterilization_cycle_evidence(batch_id,employee_id,center_id,photo_path,photo_sha256,captured_at)
    values(v_batch_id,v_employee_id,v_center_id,v_batch_photo_path,p_photo_sha256,p_photo_captured_at);
  end if;
  return v_batch_id;
end;
$function$;
revoke all on function private.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text,text,timestamptz) from public,anon;
grant execute on function private.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text,text,timestamptz) to authenticated;

create or replace function public.mudamid_create_sterilization_batch(
 p_items jsonb,p_sterilization_date timestamptz,p_result text default null,p_notes text default null,
 p_photo_sha256 text default null,p_photo_captured_at timestamptz default null
) returns uuid language sql security invoker set search_path = '' as $function$
 select private.mudamid_create_sterilization_batch(p_items,p_sterilization_date,p_result,p_notes,p_photo_sha256,p_photo_captured_at);
$function$;
revoke all on function public.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text,text,timestamptz) from public,anon;
grant execute on function public.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text,text,timestamptz) to authenticated;

create or replace function private.mudamid_super_admin_overview()
returns jsonb language plpgsql security definer set search_path = '' as $function$
declare v_result jsonb;
begin
 if (select auth.uid()) is null or (select private.mudamid_my_role()) is distinct from 'super_admin' then raise exception 'Not authorized'; end if;
 select jsonb_build_object(
  'generated_at',now(),
  'centers',jsonb_build_object('total',(select count(*) from public.health_centers),'active',(select count(*) from public.health_centers where status='active'),'suspended',(select count(*) from public.health_centers where status='suspended')),
  'employees',jsonb_build_object('total',(select count(*) from public.employees),'active',(select count(*) from public.employees where is_active),'inactive',(select count(*) from public.employees where not is_active),'super_admin',(select count(*) from public.employees where role='super_admin' and is_active),'center_admin',(select count(*) from public.employees where role='center_admin' and is_active),'employee',(select count(*) from public.employees where role='employee' and is_active)),
  'registrations',coalesce((select jsonb_agg(jsonb_build_object('type',request_type,'status',status,'count',n)) from (select request_type,status,count(*) n from public.registration_requests group by request_type,status) r),'[]'::jsonb),
  'reports',coalesce((select jsonb_agg(jsonb_build_object('status',status,'count',n)) from (select status,count(*) n from public.incident_reports group by status) r),'[]'::jsonb),
  'work',jsonb_build_object('daily_tasks',(select count(*) from public.daily_tasks),'coverage',(select count(*) from public.coverage_records),'sterilization_rows',(select count(*) from public.sterilization_log),'sterilization_cycles',(select count(distinct batch_id) from public.sterilization_log),'sterilized_pieces',(select coalesce(sum(quantity),0) from public.sterilization_log),'external_tasks',(select count(*) from public.external_tasks),'initiatives',(select count(*) from public.center_initiatives),'attendance',(select count(*) from public.attendance)),
  'storage',jsonb_build_object('objects',(select count(*) from storage.objects where bucket_id='mudamid-files'),'bytes',(select coalesce(sum(case when coalesce(metadata->>'size','') ~ '^[0-9]+$' then (metadata->>'size')::bigint else 0 end),0) from storage.objects where bucket_id='mudamid-files'),'images',(select count(*) from storage.objects where bucket_id='mudamid-files' and coalesce(metadata->>'mimetype','') like 'image/%'),'pdfs',(select count(*) from storage.objects where bucket_id='mudamid-files' and metadata->>'mimetype'='application/pdf'),'bucket_limit_bytes',(select file_size_limit from storage.buckets where id='mudamid-files')),
  'database',jsonb_build_object('bytes',pg_database_size(current_database())),
  'audit',jsonb_build_object('count',(select count(*) from public.admin_audit_log),'last_at',(select max(created_at) from public.admin_audit_log)),
  'centers_breakdown',coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'name',c.center_name,'status',c.status,
   'employees',(select count(*) from public.employees e where e.center_id=c.id),'active_employees',(select count(*) from public.employees e where e.center_id=c.id and e.is_active),
   'daily_tasks',(select count(*) from public.daily_tasks d join public.employees e on e.id=d.employee_id where e.center_id=c.id),
   'sterilization_cycles',(select count(distinct s.batch_id) from public.sterilization_log s join public.employees e on e.id=s.employee_id where e.center_id=c.id),
   'coverage',(select count(*) from public.coverage_records cr where cr.center_id=c.id),'reports',(select count(*) from public.incident_reports ir where ir.center_id=c.id)) order by c.center_name) from public.health_centers c),'[]'::jsonb),
  'security',jsonb_build_object('audit_events',(select count(*) from public.admin_audit_log where created_at>=now()-interval '30 days'),'audit_events_total',(select count(*) from public.admin_audit_log),'login_attempts_available',false)
 ) into v_result;
 return v_result;
end;
$function$;
revoke all on function private.mudamid_super_admin_overview() from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.mudamid_super_admin_overview() to authenticated;
create or replace function public.mudamid_super_admin_overview()
returns jsonb language sql security invoker set search_path = '' as $function$
 select private.mudamid_super_admin_overview();
$function$;
revoke all on function public.mudamid_super_admin_overview() from public,anon;
grant execute on function public.mudamid_super_admin_overview() to authenticated;
