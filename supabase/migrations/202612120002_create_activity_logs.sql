-- Migration: Create administrative activity_logs table
-- Purpose: Persistent, append-only security and administrative audit log distinguishing super_admin and business_admin actions.
-- Retention: Review and archive/prune logs older than 12-24 months per internal compliance policy.
-- Rollback: drop table if exists public.activity_logs;

begin;

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (char_length(event_type) between 1 and 80),
  actor_id text not null check (char_length(actor_id) between 1 and 120),
  actor_role text not null default 'unknown'
    check (actor_role in ('super_admin', 'business_admin', 'unknown')),
  target_type text check (char_length(target_type) <= 60),
  target_id text check (char_length(target_id) <= 120),
  ip_address text check (char_length(ip_address) <= 64),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_at_idx
  on public.activity_logs (created_at desc);

create index if not exists activity_logs_event_type_idx
  on public.activity_logs (event_type);

create index if not exists activity_logs_actor_role_idx
  on public.activity_logs (actor_role);

alter table public.activity_logs enable row level security;

revoke all on public.activity_logs from public, anon, authenticated, service_role;
grant select, insert on public.activity_logs to service_role;

commit;
