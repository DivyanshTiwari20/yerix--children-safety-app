-- The API uses the server-only service role, which bypasses RLS.

create table if not exists profiles (
  user_id uuid primary key,
  full_name text not null,
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  phone text not null,
  created_at timestamptz default now()
);

create table if not exists settings (
  user_id text primary key,
  alert_message text default 'I need help. Here is my live location:',
  sensitivity int default 5,
  phrases jsonb default '{"yerix":true,"help me":true,"save me":true}'::jsonb
);

create table if not exists emergencies (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  trigger text not null,
  status text default 'active',
  created_at timestamptz default now(),
  ended_at timestamptz
);

create table if not exists location_points (
  id bigserial primary key,
  emergency_id uuid references emergencies(id) on delete cascade,
  lat double precision not null,
  lng double precision not null,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.contacts enable row level security;
alter table public.settings enable row level security;
alter table public.emergencies enable row level security;
alter table public.location_points enable row level security;

grant usage on schema public to service_role;
grant select, insert, update on table public.profiles to service_role;
grant select, insert, delete on table public.contacts to service_role;
grant select, insert, update on table public.settings to service_role;
grant select, insert, update on table public.emergencies to service_role;
grant select, insert on table public.location_points to service_role;
grant usage, select on sequence public.location_points_id_seq to service_role;
