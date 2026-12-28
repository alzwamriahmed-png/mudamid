-- Optional photo of sterilized instruments, stored separately from autoclave-screen evidence.
-- The attachment row is independent of sterilization_log so removing an image never removes a cycle.
create table if not exists public.sterilization_cycle_attachments (
  batch_id uuid primary key,
  employee_id uuid not null references public.employees(id),
  center_id uuid not null references public.health_centers(id),
  photo_path text not null,
  created_at timestamptz not null default now()
);
create index if not exists sterilization_cycle_attachments_employee_id_idx on public.sterilization_cycle_attachments(employee_id);
create index if not exists sterilization_cycle_attachments_center_id_idx on public.sterilization_cycle_attachments(center_id);
comment on table public.sterilization_cycle_attachments is
  'Optional photo of sterilized instruments for a sterilization batch; independent from the sterilization operation.';
alter table public.sterilization_cycle_attachments enable row level security;
drop policy if exists "MUDAMID sterilized instruments photo read scope" on public.sterilization_cycle_attachments;
create policy "MUDAMID sterilized instruments photo read scope"
on public.sterilization_cycle_attachments for select to authenticated
using (
  employee_id = (select private.mudamid_my_employee_id())
  or (select private.mudamid_my_role()) = 'super_admin'
  or ((select private.mudamid_my_role()) = 'center_admin'
      and center_id = (select private.mudamid_my_center_id()))
);
revoke all on public.sterilization_cycle_attachments from anon, authenticated;
grant select on public.sterilization_cycle_attachments to authenticated;

create or replace function private.mudamid_attach_sterilized_instruments_photo(
  p_batch_id uuid, p_photo_path text
) returns void
language plpgsql security definer set search_path = '' as $function$
declare
  v_employee_id uuid := (select private.mudamid_my_employee_id());
  v_center_id uuid := (select private.mudamid_my_center_id());
  v_mime text; v_size bigint;
begin
  if (select auth.uid()) is null or v_employee_id is null
     or (select private.mudamid_my_role()) not in ('employee','center_admin') then
    raise exception 'Not authorized';
  end if;
  if p_batch_id is null or p_photo_path is null
     or p_photo_path !~* ('^'||v_center_id::text||'/'||v_employee_id::text||'/sterilization/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.](jpg|png|webp)$') then
    raise exception 'Invalid sterilized instruments photo path';
  end if;
  if not exists (
    select 1 from public.sterilization_log s
    where s.batch_id = p_batch_id and s.employee_id = v_employee_id
  ) then raise exception 'Sterilization batch not found'; end if;
  select o.metadata->>'mimetype',
    case when coalesce(o.metadata->>'size','') ~ '^[0-9]+$'
      then (o.metadata->>'size')::bigint else null end
  into v_mime,v_size
  from storage.objects o
  where o.bucket_id='mudamid-files' and o.name=p_photo_path;
  if not found or v_mime not in ('image/jpeg','image/png','image/webp')
     or v_size is null or v_size < 1 or v_size > 5242880 then
    raise exception 'Invalid or inaccessible sterilized instruments image';
  end if;
  insert into public.sterilization_cycle_attachments(batch_id,employee_id,center_id,photo_path)
  values(p_batch_id,v_employee_id,v_center_id,p_photo_path);
end;
$function$;
revoke all on function private.mudamid_attach_sterilized_instruments_photo(uuid,text) from public,anon;
grant execute on function private.mudamid_attach_sterilized_instruments_photo(uuid,text) to authenticated;

create or replace function public.mudamid_create_sterilization_batch_with_attachment(
  p_items jsonb, p_sterilization_date timestamptz, p_result text default null,
  p_notes text default null, p_photo_sha256 text default null,
  p_photo_captured_at timestamptz default null, p_instruments_photo_path text default null
) returns uuid
language plpgsql security invoker set search_path = '' as $function$
declare v_batch_id uuid;
begin
  v_batch_id := private.mudamid_create_sterilization_batch(
    p_items,p_sterilization_date,p_result,p_notes,p_photo_sha256,p_photo_captured_at
  );
  if p_instruments_photo_path is not null then
    perform private.mudamid_attach_sterilized_instruments_photo(v_batch_id,p_instruments_photo_path);
  end if;
  return v_batch_id;
end;
$function$;
revoke all on function public.mudamid_create_sterilization_batch_with_attachment(jsonb,timestamptz,text,text,text,timestamptz,text) from public,anon;
grant execute on function public.mudamid_create_sterilization_batch_with_attachment(jsonb,timestamptz,text,text,text,timestamptz,text) to authenticated;
