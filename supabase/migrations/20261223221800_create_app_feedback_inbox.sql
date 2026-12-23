-- MUDAMID application feedback inbox: app issues, suggestions and feature requests.
create table if not exists public.app_feedback (
  id uuid primary key default gen_random_uuid(),
  reporter_employee_id uuid not null references public.employees(id) on delete cascade,
  center_id uuid references public.health_centers(id) on delete set null,
  category text not null check (category in ('bug','suggestion','feature_request','other')),
  title text not null check (length(btrim(title)) between 3 and 120),
  details text not null check (length(btrim(details)) between 5 and 2000),
  status text not null default 'new' check (status in ('new','reviewing','resolved','declined')),
  admin_reply text check (admin_reply is null or length(admin_reply) <= 1200),
  reviewed_by uuid references public.employees(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists app_feedback_status_created_idx on public.app_feedback(status, created_at desc);
create index if not exists app_feedback_reporter_created_idx on public.app_feedback(reporter_employee_id, created_at desc);
alter table public.app_feedback enable row level security;
revoke all on public.app_feedback from anon;
grant select, insert, update on public.app_feedback to authenticated;
drop policy if exists "MUDAMID app feedback insert own" on public.app_feedback;
create policy "MUDAMID app feedback insert own"
on public.app_feedback for insert to authenticated
with check (
  reporter_employee_id = (select public.mudamid_my_employee_id())
  and center_id is not distinct from (select public.mudamid_my_center_id())
  and (select public.mudamid_my_role()) in ('employee','center_admin')
  and status = 'new'
  and reviewed_by is null
  and admin_reply is null
);
drop policy if exists "MUDAMID app feedback read own or super admin" on public.app_feedback;
create policy "MUDAMID app feedback read own or super admin"
on public.app_feedback for select to authenticated
using (
  reporter_employee_id = (select public.mudamid_my_employee_id())
  or (select public.mudamid_my_role()) = 'super_admin'
);
drop policy if exists "MUDAMID app feedback super admin update" on public.app_feedback;
create policy "MUDAMID app feedback super admin update"
on public.app_feedback for update to authenticated
using ((select public.mudamid_my_role()) = 'super_admin')
with check ((select public.mudamid_my_role()) = 'super_admin');
create or replace function public.mudamid_app_feedback_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists app_feedback_touch_updated_at on public.app_feedback;
create trigger app_feedback_touch_updated_at
before update on public.app_feedback
for each row execute function public.mudamid_app_feedback_touch_updated_at();
