drop policy if exists "MUDAMID daily tasks update scope" on public.daily_tasks;
create policy "MUDAMID daily tasks update scope"
on public.daily_tasks for update to authenticated
using (
  employee_id = (select public.mudamid_my_employee_id())
  and created_at >= now() - interval '24 hours'
  and not exists (
    select 1 from public.employee_work_reviews r
    where r.work_type = 'daily_task' and r.work_id = daily_tasks.id
  )
)
with check (
  employee_id = (select public.mudamid_my_employee_id())
  and created_at >= now() - interval '24 hours'
  and not exists (
    select 1 from public.employee_work_reviews r
    where r.work_type = 'daily_task' and r.work_id = daily_tasks.id
  )
);
