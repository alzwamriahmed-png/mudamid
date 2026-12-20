alter table public.daily_tasks
  add column if not exists room_preparation_count integer not null default 0,
  add column if not exists additional_work text,
  add column if not exists attachment_paths text[] not null default '{}'::text[];

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.daily_tasks'::regclass
      and conname = 'daily_tasks_room_preparation_count_nonnegative'
  ) then
    alter table public.daily_tasks
      add constraint daily_tasks_room_preparation_count_nonnegative
      check (room_preparation_count >= 0);
  end if;
end $$;

comment on column public.daily_tasks.room_preparation_count is 'Number of rooms prepared by the employee for this daily work record.';
comment on column public.daily_tasks.additional_work is 'Optional description of additional work performed.';
comment on column public.daily_tasks.attachment_paths is 'Private storage paths for optional images or PDF attachments related to this daily work record.';
