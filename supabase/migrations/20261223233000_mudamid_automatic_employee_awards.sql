-- Automatic employee achievement catalogue: 1,000 milestones across 10 tracks.
create table if not exists public.mudamid_achievement_goals (
  id uuid primary key default gen_random_uuid(),
  goal_code text not null unique,
  track_key text not null,
  track_name text not null,
  level integer not null check (level between 1 and 100),
  threshold bigint not null check (threshold > 0),
  title text not null,
  description text not null,
  badge_icon text not null,
  created_at timestamptz not null default now(),
  unique(track_key, level)
);
create table if not exists public.mudamid_employee_awards (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  goal_id uuid not null references public.mudamid_achievement_goals(id) on delete restrict,
  center_id uuid references public.health_centers(id) on delete set null,
  awarded_at timestamptz not null default now(),
  unique(employee_id, goal_id)
);
create index if not exists mudamid_employee_awards_employee_awarded_idx on public.mudamid_employee_awards(employee_id, awarded_at desc);
create index if not exists mudamid_employee_awards_center_awarded_idx on public.mudamid_employee_awards(center_id, awarded_at desc);

insert into public.mudamid_achievement_goals(goal_code,track_key,track_name,level,threshold,title,description,badge_icon)
select t.track_key||'-'||lpad(level::text,3,'0'),t.track_key,t.track_name,level,level::bigint*level::bigint,
       t.track_name||' · المستوى '||level,
       t.description_prefix||' '||(level::bigint*level::bigint)::text||' '||t.unit_label||'.',t.badge_icon
from (values
 ('daily_records','الأعمال اليومية','وثّق','سجل عمل يومي','📝'),
 ('work_days','الاستمرارية المهنية','أكمل','يوم عمل موثق','📅'),
 ('room_preparation','تجهيز الغرف','جهّز','غرفة','🏥'),
 ('coverage_records','خدمة غرفة المعاينة','سجّل','فترة تغطية','🩺'),
 ('sterilization_batches','دورات التعقيم','أكمل','دورة تعقيم','✨'),
 ('external_tasks','المهام الخارجية','أنجز','مهمة خارجية','🚑'),
 ('initiatives','المبادرات','شارك في','مبادرة','💡'),
 ('supplies_units','تجهيز المستلزمات','جهّز','قطعة من المستلزمات','📦'),
 ('all_records','توثيق الإنجازات','سجّل','إنجاز موثق عبر أقسام العمل','🏅'),
 ('sterilized_units','معالجة الأدوات','عالج','قطعة ضمن سجلات التعقيم','🧼')
) as t(track_key,track_name,description_prefix,unit_label,badge_icon)
cross join generate_series(1,100) as level
on conflict(goal_code) do nothing;

alter table public.mudamid_achievement_goals enable row level security;
alter table public.mudamid_employee_awards enable row level security;
revoke all on public.mudamid_achievement_goals from anon;
revoke all on public.mudamid_employee_awards from anon;
grant select on public.mudamid_achievement_goals to authenticated;
grant select on public.mudamid_employee_awards to authenticated;
drop policy if exists "Authenticated users can read achievement goals" on public.mudamid_achievement_goals;
create policy "Authenticated users can read achievement goals" on public.mudamid_achievement_goals for select to authenticated using(true);
drop policy if exists "Employees and center managers can read permitted awards" on public.mudamid_employee_awards;
create policy "Employees and center managers can read permitted awards" on public.mudamid_employee_awards for select to authenticated using (
 employee_id=(select private.mudamid_my_employee_id())
 or exists(select 1 from public.employees viewer where viewer.id=(select private.mudamid_my_employee_id()) and viewer.role='center_admin' and viewer.center_id=mudamid_employee_awards.center_id)
 or exists(select 1 from public.employees viewer where viewer.id=(select private.mudamid_my_employee_id()) and viewer.role='super_admin')
);

create or replace function private.mudamid_evaluate_employee_awards()
returns trigger language plpgsql security definer set search_path=''
as $function$
declare
 v_row jsonb:=to_jsonb(new);
 v_employee_id uuid;
 v_employee public.employees%rowtype;
 v_metrics jsonb;
 v_new_award record;
 v_message_id uuid;
 v_sender_id uuid;
begin
 v_employee_id:=coalesce(nullif(v_row->>'employee_id','')::uuid,nullif(v_row->>'created_by','')::uuid);
 if v_employee_id is null then return new; end if;
 select * into v_employee from public.employees where id=v_employee_id and is_active=true and role in('employee','center_admin');
 if not found then return new; end if;
 select jsonb_build_object(
  'daily_records',(select count(*) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
  'work_days',(select count(*) from (
    select d.task_date as work_date from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'
    union select c.coverage_date from public.coverage_records c where c.employee_id=v_employee_id
    union select (s.sterilization_date at time zone 'Asia/Muscat')::date from public.sterilization_log s where s.employee_id=v_employee_id
    union select x.task_date from public.external_tasks x where x.employee_id=v_employee_id
    union select i.initiative_date from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved'
  ) days),
  'room_preparation',(select coalesce(sum(d.room_preparation_count),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
  'coverage_records',(select count(*) from public.coverage_records c where c.employee_id=v_employee_id),
  'sterilization_batches',(select count(distinct s.batch_id) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح'),
  'external_tasks',(select count(*) from public.external_tasks x where x.employee_id=v_employee_id),
  'initiatives',(select count(*) from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved'),
  'supplies_units',(select coalesce(sum(d.cotton_quantity+d.gauze_quantity),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
  'all_records',
    (select count(*) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed')+
    (select count(*) from public.coverage_records c where c.employee_id=v_employee_id)+
    (select count(distinct s.batch_id) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح')+
    (select count(*) from public.external_tasks x where x.employee_id=v_employee_id)+
    (select count(*) from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved'),
  'sterilized_units',(select coalesce(sum(s.quantity),0) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح')
 ) into v_metrics;
 for v_new_award in
  select g.id,g.title,g.track_name,g.badge_icon
  from public.mudamid_achievement_goals g
  where (v_metrics->>g.track_key)::bigint>=g.threshold
    and not exists(select 1 from public.mudamid_employee_awards a where a.employee_id=v_employee_id and a.goal_id=g.id)
  order by g.track_key,g.level
 loop
  insert into public.mudamid_employee_awards(employee_id,goal_id,center_id)
  values(v_employee_id,v_new_award.id,v_employee.center_id)
  on conflict(employee_id,goal_id) do nothing;
  if not found then continue; end if;
  select id into v_sender_id from public.employees where role='super_admin' and is_active=true order by created_at asc limit 1;
  if v_sender_id is not null and v_employee.center_id is not null then
   insert into public.center_messages(center_id,sender_employee_id,recipient_employee_id,audience,title,body,template_key)
   values(v_employee.center_id,v_sender_id,null,'center','🏅 تهنئة بوسام جديد',
    'تهانينا للزميل/ة '||v_employee.full_name||' لتحقيق هدف «'||v_new_award.title||'» والحصول على '||v_new_award.badge_icon||' وسام '||v_new_award.track_name||'. نبارك له/لها هذا الإنجاز ونتمنى له/لها مزيداً من التميز.',
    'achievement_award')
   returning id into v_message_id;
   insert into public.center_message_deliveries(message_id,recipient_employee_id)
   select v_message_id,e.id from public.employees e
   where e.center_id=v_employee.center_id and e.is_active=true and e.role in('employee','center_admin')
   on conflict do nothing;
  end if;
 end loop;
 return new;
end;
$function$;
revoke all on function private.mudamid_evaluate_employee_awards() from public,anon,authenticated;

drop trigger if exists mudamid_awards_after_daily_task on public.daily_tasks;
create trigger mudamid_awards_after_daily_task after insert or update of status,task_date,room_preparation_count,cotton_quantity,gauze_quantity on public.daily_tasks for each row execute function private.mudamid_evaluate_employee_awards();
drop trigger if exists mudamid_awards_after_coverage on public.coverage_records;
create trigger mudamid_awards_after_coverage after insert or update of coverage_date,patients_count on public.coverage_records for each row execute function private.mudamid_evaluate_employee_awards();
drop trigger if exists mudamid_awards_after_sterilization on public.sterilization_log;
create trigger mudamid_awards_after_sterilization after insert or update of batch_id,quantity,result,sterilization_date on public.sterilization_log for each row execute function private.mudamid_evaluate_employee_awards();
drop trigger if exists mudamid_awards_after_external_task on public.external_tasks;
create trigger mudamid_awards_after_external_task after insert or update of task_date on public.external_tasks for each row execute function private.mudamid_evaluate_employee_awards();
drop trigger if exists mudamid_awards_after_initiative on public.center_initiatives;
create trigger mudamid_awards_after_initiative after insert or update of initiative_date,status on public.center_initiatives for each row execute function private.mudamid_evaluate_employee_awards();

create or replace function public.mudamid_get_pending_center_message()
returns table(delivery_id uuid,message_id uuid,title text,body text,sender_name text,sender_title text,created_at timestamptz)
language sql security definer set search_path=''
as $function$
 select d.id,m.id,m.title,m.body,
  case when m.template_key='achievement_award' then 'بصمة مضمد' else e.full_name end,
  case when m.template_key='achievement_award' then 'تهنئة تلقائية' when e.role='center_admin' then 'مسؤول التمريض' else coalesce(e.job_title,'موظف') end,
  m.created_at
 from public.center_message_deliveries d
 join public.center_messages m on m.id=d.message_id
 join public.employees e on e.id=m.sender_employee_id
 where (select auth.uid()) is not null
  and d.recipient_employee_id=(select private.mudamid_my_employee_id())
  and d.delivered_at is null
 order by d.created_at asc limit 1;
$function$;

revoke all on function public.mudamid_get_pending_center_message() from public,anon;
grant execute on function public.mudamid_get_pending_center_message() to authenticated;
revoke all on function public.mudamid_mark_center_message_delivered(uuid) from public,anon;
grant execute on function public.mudamid_mark_center_message_delivered(uuid) to authenticated;
