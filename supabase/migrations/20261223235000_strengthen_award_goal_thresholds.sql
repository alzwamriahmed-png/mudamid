-- Increase the difficulty of all 1,000 automatic employee achievement goals.
-- Previously awarded medals remain intact; only future thresholds are raised.
update public.mudamid_achievement_goals
set threshold = level::bigint * level::bigint * 5,
    description = regexp_replace(description, '[0-9]+', (level::bigint * level::bigint * 5)::text)
where threshold <> level::bigint * level::bigint * 5;
