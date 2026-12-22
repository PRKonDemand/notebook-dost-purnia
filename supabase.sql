-- Notebook Dost Purnia: run this once in Supabase -> SQL Editor
create table if not exists public.notebook_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  request_id text not null,
  student_name text not null,
  student_class text default '',
  school text default '',
  subject text default '',
  work_type text default '',
  copy_size text default '',
  pages int default 0,
  diagrams int default 0,
  charts int default 0,
  details text default '',
  address text default '',
  distance text default '',
  mobile text not null,
  parent_mobile text default '',
  social text default '',
  pickup_when text default '',
  urgent boolean default false,
  estimated_total text default '',
  estimated_days int default 0,
  status text not null default 'new'
);
-- Lock the table: only the server (service_role key) can read/write.
alter table public.notebook_requests enable row level security;
