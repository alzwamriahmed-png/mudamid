-- Achievement award expansion: independent cotton/gauze, daily-work and sterilization goals.
-- External tasks and exam-room coverage remain optional and never contribute to core aggregates.
begin;

alter table public.mudamid_achievement_goals
  add column if not exists is_optional boolean not null default false;

update public.mudamid_achievement_goals g
set threshold = b.base_threshold::bigint * g.level::bigint * g.level::bigint,
    track_name = b.track_name,
    title = b.track_name || ' · المستوى ' || g.level,
    description = 'حقق ' || (b.base_threshold::bigint * g.level::bigint * g.level::bigint)::text || ' ' || b.unit_label || '.'
from (values
  ('daily_records','الأعمال اليومية',100,'سجل عمل يومي'),
  ('room_preparation','تجهيز الغرف',80,'غرفة'),
  ('supplies_units','إجمالي المستلزمات',600,'قطعة من المستلزمات'),
  ('work_days','الاستمرارية المهنية',90,'يوم عمل موثق'),
  ('initiatives','المبادرات',12,'مبادرة معتمدة'),
  ('external_tasks','المهام الخارجية',30,'مهمة خارجية'),
  ('coverage_records','خدمة غرفة المعاينة',50,'فترة تغطية'),
  ('sterilization_batches','دورات التعقيم',20,'دورة تعقيم ناجحة'),
  ('sterilized_units','الأدوات المعقمة',100,'أداة معقمة'),
  ('all_records','إجمالي الإنجازات الأساسية',250,'إنجاز من الأعمال اليومية والتعقيم والمبادرات')
) as b(track_key,track_name,base_threshold,unit_label)
where g.track_key=b.track_key;

insert into public.mudamid_achievement_goals
  (goal_code,track_key,track_name,level,threshold,title,description,badge_icon,is_optional)
select x.track_key || '-' || lpad(level::text,3,'0'),x.track_key,x.track_name,level,
  x.base_threshold::bigint * level::bigint * level::bigint,
  x.track_name || ' · المستوى ' || level,
  x.description_prefix || ' ' || (x.base_threshold::bigint * level::bigint * level::bigint)::text || ' ' || x.unit_label || '.',
  x.badge_icon,false
from (values
  ('cotton_units','وسام القطن',300,'استخدم','وحدة قطن','🧻'),
  ('gauze_units','وسام الشاش',300,'استخدم','وحدة شاش','🩹'),
  ('additional_work_items','الأعمال الإضافية',30,'أنجز','عملاً إضافياً موثقاً','🛠️'),
  ('incident_reports','البلاغات والتقارير',10,'وثّق','بلاغاً','📣'),
  ('daily_active_days','أيام الإنجاز اليومي',30,'وثّق أعمالاً في','يوماً مختلفاً','📆'),
  ('sterilization_records','سجلات التعقيم',30,'وثّق','سجل تعقيم ناجحاً','📋'),
  ('sterilization_days','أيام التعقيم',10,'أنجز تعقيماً في','أيام مختلفة','🧼')
) as x(track_key,track_name,base_threshold,description_prefix,unit_label,badge_icon)
cross join generate_series(1,100) as level
on conflict(track_key,level) do update
set threshold=excluded.threshold,track_name=excluded.track_name,title=excluded.title,
    description=excluded.description,badge_icon=excluded.badge_icon;

update public.mudamid_achievement_goals
set is_optional = (track_key in ('coverage_records','external_tasks'));

create or replace function private.mudamid_evaluate_employee_awards()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare
  v_row jsonb := to_jsonb(new);
  v_employee_id uuid;
  v_employee public.employees%rowtype;
  v_metrics jsonb;
  v_new_award record;
  v_message_id uuid;
  v_sender_id uuid;
begin
  v_employee_id := coalesce(nullif(v_row->>'employee_id','')::uuid,
    nullif(v_row->>'created_by','')::uuid,
    nullif(v_row->>'reporter_employee_id','')::uuid);
  if v_employee_id is null then return new; end if;
  select * into v_employee from public.employees
  where id=v_employee_id and is_active=true and role='employee';
  if not found then return new; end if;

  select jsonb_build_object(
    'daily_records',(select count(*) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'daily_active_days',(select count(distinct d.task_date) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'work_days',(select count(*) from (
      select d.task_date work_date from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'
      union select (s.sterilization_date at time zone 'Asia/Muscat')::date from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح'
      union select i.initiative_date from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved'
    ) core_days),
    'room_preparation',(select coalesce(sum(d.room_preparation_count),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'cotton_units',(select coalesce(sum(d.cotton_quantity),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'gauze_units',(select coalesce(sum(d.gauze_quantity),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'additional_work_items',(select coalesce(sum(jsonb_array_length(case when jsonb_typeof(d.additional_work_items)='array' then d.additional_work_items else '[]'::jsonb end)),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'incident_reports',(select count(*) from public.incident_reports r where r.reporter_employee_id=v_employee_id),
    'coverage_records',(select count(*) from public.coverage_records c where c.employee_id=v_employee_id),
    'sterilization_batches',(select count(distinct s.batch_id) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح'),
    'sterilization_records',(select count(*) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح'),
    'sterilization_days',(select count(distinct (s.sterilization_date at time zone 'Asia/Muscat')::date) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح'),
    'external_tasks',(select count(*) from public.external_tasks x where x.employee_id=v_employee_id),
    'initiatives',(select count(*) from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved'),
    'supplies_units',(select coalesce(sum(d.cotton_quantity+d.gauze_quantity),0) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed'),
    'all_records',(
      (select count(*) from public.daily_tasks d where d.employee_id=v_employee_id and coalesce(d.status,'completed')='completed')+
      (select count(distinct s.batch_id) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح')+
      (select count(*) from public.center_initiatives i where i.created_by=v_employee_id and i.status='approved')
    ),
    'sterilized_units',(select coalesce(sum(s.quantity),0) from public.sterilization_log s where s.employee_id=v_employee_id and coalesce(s.result,'نجاح')='نجاح')
  ) into v_metrics;

  for v_new_award in
    select g.id,g.title,g.description,g.badge_icon,g.track_name,g.level
    from public.mudamid_achievement_goals g
    where coalesce((v_metrics->>g.track_key)::bigint,0)>=g.threshold
      and not exists(select 1 from public.mudamid_employee_awards a where a.employee_id=v_employee_id and a.goal_id=g.id)
    order by g.track_key,g.level
  loop
    insert into public.mudamid_employee_awards(employee_id,goal_id,center_id)
    values(v_employee_id,v_new_award.id,v_employee.center_id)
    on conflict(employee_id,goal_id) do nothing;
    if not found then continue; end if;
    select id into v_sender_id from public.employees
    where role='super_admin' and is_active=true order by created_at asc limit 1;
    if v_sender_id is not null and v_employee.center_id is not null then
      insert into public.center_messages(center_id,sender_employee_id,recipient_employee_id,audience,title,body,template_key)
      values(v_employee.center_id,v_sender_id,null,'center','🏅 تهنئة بوسام جديد',
        'تهانينا للزميل/ة '||v_employee.full_name||' لتحقيق هدف «'||v_new_award.title||'» والحصول على '||
        v_new_award.badge_icon||' وسام '||v_new_award.track_name||
        '. نبارك له/لها هذا الإنجاز ونتمنى له/لها مزيداً من التميز.','achievement_award')
      returning id into v_message_id;
      insert into public.center_message_deliveries(message_id,recipient_employee_id)
      select v_message_id,e.id from public.employees e
      where e.center_id=v_employee.center_id and e.is_active=true and e.role in ('employee','center_admin')
      on conflict do nothing;
    end if;
  end loop;
  return new;
end;
$function$;

drop trigger if exists mudamid_awards_incident_reports on public.incident_reports;
create trigger mudamid_awards_incident_reports after insert or update on public.incident_reports
for each row execute function private.mudamid_evaluate_employee_awards();

commit;
