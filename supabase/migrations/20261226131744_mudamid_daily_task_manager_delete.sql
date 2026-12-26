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
