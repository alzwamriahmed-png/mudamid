-- Add private evidence attachments to room coverage and autoclave sterilization batches.
-- Coverage files remain in the existing private bucket and inherit its employee/center RLS rules.
-- A sterilization batch may reference one uploaded image of the autoclave cycle display.
-- The private RPC validates ownership, folder, extension, and the uploaded Storage object.

alter table public.coverage_records
  add column if not exists attachment_paths text[] not null default '{}'::text[];

create or replace function private.mudamid_create_sterilization_batch(
  p_items jsonb,p_sterilization_date timestamptz,p_result text default null,p_notes text default null
)
returns uuid language plpgsql security definer set search_path to ''
as $function$
declare
  v_employee_id uuid := (select private.mudamid_my_employee_id());
  v_center_id uuid := (select private.mudamid_my_center_id());
  v_role text := (select private.mudamid_my_role());
  v_batch_id uuid := gen_random_uuid();
  v_item jsonb; v_item_id uuid; v_quantity integer; v_method text; v_name text;
  v_photo_path text; v_catalog public.sterilization_items%rowtype; v_seen uuid[] := array[]::uuid[];
begin
  if (select auth.uid()) is null or v_employee_id is null or v_role not in ('employee','center_admin','super_admin') then raise exception 'Not authorized'; end if;
  if p_sterilization_date is null then raise exception 'Sterilization date is required'; end if;
  if p_result is not null and p_result not in ('نجاح','إعادة التعقيم','مرفوض') then raise exception 'Invalid sterilization result'; end if;
  if p_notes is not null and length(btrim(p_notes)) > 2000 then raise exception 'Notes are too long'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 40 then raise exception 'Select between 1 and 40 instruments'; end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(v_item) <> 'object' then raise exception 'Invalid instrument entry'; end if;
    begin
      v_item_id := (v_item->>'item_id')::uuid;
      v_quantity := (v_item->>'quantity')::integer;
    exception when others then raise exception 'Invalid instrument identifier or quantity';
    end;
    v_method := v_item->>'sterilization_method';
    v_photo_path := nullif(btrim(v_item->>'photo_path'),'');
    if v_item_id is null or v_quantity is null or v_quantity < 1 then raise exception 'Instrument quantity must be a positive whole number'; end if;
    if v_method not in ('يدوي','بالجهاز') then raise exception 'Choose a valid sterilization method for every instrument'; end if;
    if v_item_id = any(v_seen) then raise exception 'An instrument cannot be repeated in the same batch'; end if;
    v_seen := array_append(v_seen,v_item_id);

    if v_photo_path is not null then
      if v_center_id is null
         or v_photo_path !~* ('^' || v_center_id::text || '/' || v_employee_id::text ||
             '/sterilization/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$')
         or not exists (
           select 1 from storage.objects o
           where o.bucket_id='mudamid-files' and o.name=v_photo_path
             and coalesce(o.metadata->>'mimetype','') in ('image/jpeg','image/png','image/webp')
         ) then raise exception 'Invalid or inaccessible autoclave cycle image';
      end if;
    end if;

    select * into v_catalog from public.sterilization_items where id=v_item_id and is_active=true;
    if not found then raise exception 'Instrument is unavailable in the catalogue'; end if;
    if v_catalog.item_code='other' then
      v_name:=btrim(coalesce(v_item->>'item_name',''));
      if length(v_name)<2 or length(v_name)>120 then raise exception 'Enter a valid custom instrument name'; end if;
    else v_name:=v_catalog.item_name;
    end if;

    insert into public.sterilization_log(
      batch_id,employee_id,item_id,item_name,quantity,item_image_path,sterilization_date,
      sterilization_method,result,notes,is_custom_item,photo_path
    ) values (
      v_batch_id,v_employee_id,v_catalog.id,v_name,v_quantity,v_catalog.image_path,p_sterilization_date,
      v_method,p_result,nullif(btrim(coalesce(p_notes,'')),''),v_catalog.item_code='other',v_photo_path
    );
  end loop;
  return v_batch_id;
end;
$function$;

revoke all on function private.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text) from public,anon;
grant execute on function private.mudamid_create_sterilization_batch(jsonb,timestamptz,text,text) to authenticated;

 
-- Validate all attached work files against the authenticated employee's own private folder.
-- This prevents a client from linking another employee's files or arbitrary Storage objects.
create or replace function private.mudamid_validate_work_attachments()
returns trigger
language plpgsql
security invoker
set search_path to ''
as $function$
declare
  v_employee_id uuid := new.employee_id;
  v_center_id uuid;
  v_folder text;
  v_path text;
  v_mime text;
begin
  if v_employee_id is null
     or v_employee_id is distinct from (select private.mudamid_my_employee_id()) then
    raise exception 'Not authorized to attach files to another employee record';
  end if;

  select e.center_id into v_center_id from public.employees e where e.id=v_employee_id;
  if v_center_id is null then raise exception 'Employee must belong to an active health center to attach files'; end if;

  if tg_table_name='daily_tasks' then
    v_folder:='daily-work';
  elsif tg_table_name='coverage_records' then
    v_folder:='coverage';
    if new.center_id is distinct from v_center_id then raise exception 'Coverage center does not match the employee center'; end if;
  else
    raise exception 'Unsupported attachment table';
  end if;

  new.attachment_paths:=coalesce(new.attachment_paths,'{}'::text[]);
  if cardinality(new.attachment_paths)>5 then raise exception 'A maximum of five attachments is allowed'; end if;

  foreach v_path in array new.attachment_paths loop
    if v_path !~* ('^' || v_center_id::text || '/' || v_employee_id::text || '/' || v_folder ||
      '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp|pdf)$') then
      raise exception 'Attachment path is outside the employee work folder';
    end if;
    select o.metadata->>'mimetype' into v_mime
    from storage.objects o where o.bucket_id='mudamid-files' and o.name=v_path;
    if not found or coalesce(v_mime,'') not in ('image/jpeg','image/png','image/webp','application/pdf') then
      raise exception 'Attachment is missing or has an unsupported file type';
    end if;
  end loop;
  return new;
end;
$function$;

revoke all on function private.mudamid_validate_work_attachments() from public,anon,authenticated;

drop trigger if exists mudamid_validate_daily_task_attachments on public.daily_tasks;
create trigger mudamid_validate_daily_task_attachments
before insert or update of employee_id,attachment_paths on public.daily_tasks
for each row execute function private.mudamid_validate_work_attachments();

drop trigger if exists mudamid_validate_coverage_attachments on public.coverage_records;
create trigger mudamid_validate_coverage_attachments
before insert or update of employee_id,center_id,attachment_paths on public.coverage_records
for each row execute function private.mudamid_validate_work_attachments();
