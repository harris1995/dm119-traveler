-- ============================================================
--  DM119 Traveler — database schema
--  Paste this whole block into Supabase → SQL Editor → Run
-- ============================================================

create table if not exists travelers (
  id                uuid primary key default gen_random_uuid(),
  technician        text not null,
  team              text,
  traveler_date     date,
  steps_done        int  default 0,
  steps_total       int  default 0,
  fod_clear         boolean default false,
  discrepancy_count int  default 0,
  discrepancies     jsonb default '[]'::jsonb,
  record            jsonb default '{}'::jsonb,   -- full nested traveler state
  created_at        timestamptz default now()
);

-- helpful index for the instructor dashboard (newest first)
create index if not exists travelers_created_idx on travelers (created_at desc);

-- ------------------------------------------------------------
-- Row Level Security note:
-- We talk to this table only from the backend using the SERVICE
-- ROLE key, which bypasses RLS. So we do NOT need public policies.
-- Keep RLS ON (the default) so nobody can hit the table directly
-- with the public anon key. The Express API is the only door in.
-- ------------------------------------------------------------
alter table travelers enable row level security;
