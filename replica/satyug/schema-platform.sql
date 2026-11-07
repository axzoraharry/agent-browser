-- Satyug platform tables. Apply after replica/schema.sql.
-- profiles already exists. This file does not store private keys, votes, or medical records.

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  intent text not null,
  mode text not null default 'command'
    check (mode in ('travel', 'event', 'finance', 'safety', 'command', 'creation', 'governance')),
  status text not null default 'intent_received'
    check (status in (
      'intent_received', 'context_resolved', 'plan_created', 'risk_evaluated',
      'awaiting_approval', 'approved', 'executing', 'verifying',
      'succeeded', 'failed', 'cancelled'
    )),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_status_idx on tasks (user_id, status, created_at desc);

create table if not exists task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  position smallint not null,
  tool text not null,
  permission text not null
    check (permission in ('read', 'prepare', 'reversible', 'consequential', 'admin')),
  status text not null default 'queued'
    check (status in ('queued', 'running', 'awaiting_approval', 'confirmed', 'failed', 'unavailable', 'skipped')),
  input jsonb not null default '{}',
  output jsonb not null default '{}',
  error text,
  created_at timestamptz not null default now(),
  unique (task_id, position)
);

create index if not exists task_steps_task_idx on task_steps (task_id, position);

create table if not exists approvals (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references task_steps (id) on delete cascade,
  user_id uuid not null references profiles (id) on delete cascade,
  summary text not null,
  decision text check (decision in ('approved', 'rejected')),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists approvals_user_idx on approvals (user_id, created_at desc);

create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles (id) on delete set null,
  actor text not null,
  action text not null,
  target text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists audit_log_created_idx on audit_log (created_at desc);

create table if not exists villas (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references profiles (id) on delete cascade,
  code text not null unique,
  title text not null,
  capacity smallint not null check (capacity > 0),
  area_label text not null,
  address_ciphertext bytea,
  nightly_price_cents integer not null check (nightly_price_cents >= 0),
  currency char(3) not null default 'inr',
  rules text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint villa_code_format check (code ~ '^SV-[A-Z0-9-]{4,24}$')
);

create index if not exists villas_host_idx on villas (host_id);

create table if not exists villa_stays (
  id uuid primary key default gen_random_uuid(),
  villa_id uuid not null references villas (id) on delete restrict,
  host_id uuid not null references profiles (id) on delete cascade,
  guest_name text not null,
  guest_email text not null,
  start_date date not null,
  end_date date not null,
  party_size smallint not null check (party_size > 0),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'expired')),
  total_cents integer not null check (total_cents >= 0),
  currency char(3) not null default 'inr',
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  constraint stay_has_nights check (end_date > start_date),
  unique (host_id, idempotency_key)
);

alter table villa_stays
  drop constraint if exists villa_stays_no_overlap;

alter table villa_stays
  add constraint villa_stays_no_overlap
  exclude using gist (
    villa_id with =,
    daterange(start_date, end_date, '[)') with &&
  )
  where (status in ('pending', 'confirmed'));

create index if not exists villa_stays_villa_idx on villa_stays (villa_id, start_date);

create table if not exists experiences (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references profiles (id) on delete cascade,
  kind text not null check (kind in ('event', 'vendor_offer')),
  title text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  area_label text not null default '',
  capacity integer check (capacity is null or capacity > 0),
  price_cents integer check (price_cents is null or price_cents >= 0),
  currency char(3) not null default 'inr',
  status text not null default 'draft'
    check (status in ('draft', 'published', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint experience_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);

create index if not exists experiences_starts_idx on experiences (starts_at) where status = 'published';

create table if not exists payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  task_id uuid references tasks (id) on delete set null,
  purpose text not null check (purpose in ('villa_stay', 'event_ticket', 'other')),
  amount_cents integer not null check (amount_cents > 0),
  currency char(3) not null,
  token_symbol text not null,
  chain_id text not null,
  recipient text not null,
  status text not null default 'prepared'
    check (status in ('prepared', 'awaiting_approval', 'submitted', 'confirmed', 'failed', 'rejected')),
  tx_hash text,
  prepared_at timestamptz not null default now(),
  approved_at timestamptz,
  confirmed_at timestamptz
);

create index if not exists payment_requests_user_idx on payment_requests (user_id, prepared_at desc);

create table if not exists incidents (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references profiles (id) on delete set null,
  kind text not null check (kind in ('hazard', 'obstruction', 'other')),
  summary text not null,
  lat double precision,
  lng double precision,
  verification text not null default 'unverified'
    check (verification in ('unverified', 'verified', 'rejected', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists incidents_open_idx on incidents (verification, expires_at);

create table if not exists generation_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  task_id uuid references tasks (id) on delete set null,
  kind text not null check (kind in ('image', 'video')),
  status text not null default 'queued'
    check (status in ('queued', 'running', 'ready', 'failed')),
  labeled_generated boolean not null default true,
  constraint generated_must_be_labeled check (labeled_generated),
  created_at timestamptz not null default now()
);

alter table tasks enable row level security;
alter table task_steps enable row level security;
alter table approvals enable row level security;
alter table villas enable row level security;
alter table villa_stays enable row level security;
alter table experiences enable row level security;
alter table payment_requests enable row level security;
alter table incidents enable row level security;
alter table generation_jobs enable row level security;

drop policy if exists tasks_own on tasks;
create policy tasks_own on tasks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists task_steps_own on task_steps;
create policy task_steps_own on task_steps for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists approvals_own on approvals;
create policy approvals_own on approvals for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists villas_host on villas;
create policy villas_host on villas for all to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());

drop policy if exists villa_stays_host on villa_stays;
create policy villa_stays_host on villa_stays for select to authenticated
  using (host_id = auth.uid());

-- Public reads go through this view so the street address never leaves the table.
create or replace view villas_public as
  select id, code, title, capacity, area_label, nightly_price_cents, currency, rules
  from villas
  where active;

grant select on villas_public to anon, authenticated;

drop policy if exists experiences_host on experiences;
create policy experiences_host on experiences for all to authenticated
  using (host_id = auth.uid()) with check (host_id = auth.uid());

drop policy if exists experiences_public on experiences;
create policy experiences_public on experiences for select to anon, authenticated
  using (status = 'published');

drop policy if exists payment_requests_own on payment_requests;
create policy payment_requests_own on payment_requests for select to authenticated
  using (user_id = auth.uid());

drop policy if exists incidents_read on incidents;
create policy incidents_read on incidents for select to anon, authenticated
  using (verification = 'verified' and expires_at > now());

drop policy if exists generation_jobs_own on generation_jobs;
create policy generation_jobs_own on generation_jobs for select to authenticated
  using (user_id = auth.uid());
