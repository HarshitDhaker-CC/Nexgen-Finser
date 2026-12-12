begin;

create table public.leads (
  id text primary key,
  type text not null check (type in ('callback', 'portfolio_review', 'health_check')),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 10 and 15),
  email text check (char_length(email) <= 254),
  message text check (char_length(message) <= 1000),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'qualified', 'converted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index leads_created_at_id_idx on public.leads (created_at desc, id desc);

create table public.newsletter_subscribers (
  email text primary key
    check (char_length(email) between 3 and 254 and email = lower(trim(email))),
  name text check (char_length(name) <= 100),
  subscribed_at timestamptz not null default now()
);

create index newsletter_subscribers_subscribed_at_email_idx
  on public.newsletter_subscribers (subscribed_at desc, email);

alter table public.leads enable row level security;
alter table public.newsletter_subscribers enable row level security;

revoke all on public.leads, public.newsletter_subscribers from public, anon, authenticated;
grant select, insert, update, delete on public.leads to service_role;
grant select, insert on public.newsletter_subscribers to service_role;

commit;
