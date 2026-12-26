-- Enforce the employee 24-hour edit window and center-admin-only deletion
-- for daily work records. Reviewed records are immutable to preserve the review trail.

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

drop policy if exists "MUDAMID daily tasks delete scope" on public.daily_tasks;
create policy "MUDAMID daily tasks delete scope"
on public.daily_tasks for delete to authenticated
using (
  (select public.mudamid_my_role()) = 'super_admin'
  or (
    (select public.mudamid_my_role()) = 'center_admin'
    and exists (
      select 1 from public.employees e
      where e.id = daily_tasks.employee_id
        and e.center_id = (select public.mudamid_my_center_id())
    )
    and not exists (
      select 1 from public.employee_work_reviews r
      where r.work_type = 'daily_task' and r.work_id = daily_tasks.id
    )
  )
);
