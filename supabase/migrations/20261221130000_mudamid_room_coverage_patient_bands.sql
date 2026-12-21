-- MUDAMID: room coverage type and patient-count bands
-- Existing records remain valid: coverage_type defaults to coverage and patients_range stays NULL.
alter table public.coverage_records
  add column if not exists coverage_type text not null default 'coverage',
  add column if not exists patients_range text;

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.coverage_records'::regclass and conname='coverage_type_allowed') then
    alter table public.coverage_records add constraint coverage_type_allowed check (coverage_type in ('coverage','assistance'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.coverage_records'::regclass and conname='coverage_patients_range_allowed') then
    alter table public.coverage_records add constraint coverage_patients_range_allowed check (patients_range is null or patients_range in ('lt_100','100_200','201_300','301_400','401_500','gt_500'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.coverage_records'::regclass and conname='coverage_patients_range_count_consistency') then
    alter table public.coverage_records add constraint coverage_patients_range_count_consistency check (patients_range is null or (patients_range='gt_500' and patients_count>500) or (patients_range<>'gt_500' and patients_count is null));
  end if;
end $$;
