-- =====================================================================
-- NEXORA Recruitment Platform — Database Schema (Supabase PostgreSQL)
-- =====================================================================
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- Requires the pgcrypto extension for gen_random_uuid().
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------------------
do $$ begin
  create type user_role as enum ('ADMIN', 'SUPER_ADMIN');
exception when duplicate_object then null; end $$;

do $$ begin
  create type application_status as enum (
    'PENDING_REVIEW',
    'SHORTLISTED',
    'REJECTED',
    'INTERVIEW_INVITED',
    'INTERVIEW_COMPLETED',
    'FINAL_ACCEPTED',
    'FINAL_REJECTED'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type current_status_enum as enum ('STUDENT', 'GRADUATE', 'EMPLOYED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type interview_status as enum ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW');
exception when duplicate_object then null; end $$;

do $$ begin
  create type email_type as enum (
    'APPLICATION_RECEIVED',
    'INTERVIEW_INVITED',
    'APPLICATION_REJECTED',
    'INTERVIEW_SCHEDULED',
    'FINAL_ACCEPTED',
    'FINAL_REJECTED'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type email_status as enum ('SENT', 'FAILED', 'QUEUED');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- users  (administrators — mirrors auth.users via id)
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null unique,
  full_name   text,
  role        user_role not null default 'ADMIN',
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- jobs
-- ---------------------------------------------------------------------
create table if not exists public.jobs (
  id                uuid primary key default gen_random_uuid(),
  title             text not null,
  slug              text not null unique,
  short_description text,
  description       text not null,
  responsibilities  text[] not null default '{}',
  requirements      text[] not null default '{}',
  preferred_skills  text[] not null default '{}',
  education         text,
  languages         text[] not null default '{}',
  location          text,
  work_mode         text,          -- e.g. Remote / Hybrid / On-site
  experience_level  text,
  active            boolean not null default true,
  display_order     int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_jobs_active on public.jobs(active);
create index if not exists idx_jobs_slug on public.jobs(slug);

-- ---------------------------------------------------------------------
-- skills (master list)
-- ---------------------------------------------------------------------
create table if not exists public.skills (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  category    text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- applications
-- ---------------------------------------------------------------------
create table if not exists public.applications (
  id                  uuid primary key default gen_random_uuid(),
  application_number  text not null unique,

  -- Personal
  first_name          text not null,
  last_name           text not null,
  email               text not null,
  phone               text not null,
  date_of_birth       date,
  country             text not null,
  city                text not null,
  current_location    text,
  address             text,

  -- Professional
  job_id              uuid not null references public.jobs(id) on delete restrict,
  current_status      current_status_enum not null,
  current_position    text,
  years_experience     numeric(4,1),
  education           text,
  university           text,
  degree              text,
  graduation_year     int,

  -- Links
  linkedin_url        text,
  github_url          text,
  facebook_url        text,
  portfolio_url       text,

  -- CV
  cv_path             text not null,      -- Supabase Storage object path (private bucket)
  cv_original_name    text,

  -- Meta
  status              application_status not null default 'PENDING_REVIEW',
  consent_given       boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists idx_applications_job on public.applications(job_id);
create index if not exists idx_applications_status on public.applications(status);
create index if not exists idx_applications_email on public.applications(email);
create index if not exists idx_applications_created_at on public.applications(created_at desc);
create index if not exists idx_applications_app_number on public.applications(application_number);

-- ---------------------------------------------------------------------
-- application_skills (join table)
-- ---------------------------------------------------------------------
create table if not exists public.application_skills (
  application_id  uuid not null references public.applications(id) on delete cascade,
  skill_id        uuid not null references public.skills(id) on delete cascade,
  primary key (application_id, skill_id)
);

-- ---------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  name            text not null,
  role            text,
  description     text,
  methodology     text,          -- technologies / methodology used
  duration        text,
  team_size       int,
  project_url     text,
  created_at      timestamptz not null default now()
);

create index if not exists idx_projects_application on public.projects(application_id);

-- ---------------------------------------------------------------------
-- certificates
-- ---------------------------------------------------------------------
create table if not exists public.certificates (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  name            text not null,
  organization    text,
  date            date,
  url             text,
  file_path       text,          -- optional Supabase Storage object path
  created_at      timestamptz not null default now()
);

create index if not exists idx_certificates_application on public.certificates(application_id);

-- ---------------------------------------------------------------------
-- interviews
-- ---------------------------------------------------------------------
create table if not exists public.interviews (
  id              uuid primary key default gen_random_uuid(),
  application_id  uuid not null references public.applications(id) on delete cascade,
  scheduled_at    timestamptz,
  meeting_url     text,
  status          interview_status not null default 'SCHEDULED',
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists idx_interviews_application on public.interviews(application_id);
create unique index if not exists idx_interviews_one_active_per_app
  on public.interviews(application_id)
  where status = 'SCHEDULED';

-- ---------------------------------------------------------------------
-- email_logs
-- ---------------------------------------------------------------------
create table if not exists public.email_logs (
  id                   uuid primary key default gen_random_uuid(),
  application_id       uuid references public.applications(id) on delete set null,
  type                 email_type not null,
  recipient            text not null,
  status               email_status not null default 'QUEUED',
  provider_message_id  text,
  sent_at              timestamptz,
  error_message        text,
  created_at           timestamptz not null default now()
);

create index if not exists idx_email_logs_application on public.email_logs(application_id);
create index if not exists idx_email_logs_type on public.email_logs(type);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_jobs_updated_at on public.jobs;
create trigger trg_jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

drop trigger if exists trg_interviews_updated_at on public.interviews;
create trigger trg_interviews_updated_at before update on public.interviews
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Application number sequence (per year): NEX-2026-0001
--
-- MIGRATION NOTE: this sequence/function previously generated numbers
-- prefixed "NVZ-" with 6-digit padding. This migration only changes the
-- prefix and padding for NEWLY generated numbers going forward — it does
-- NOT rename the sequence object or touch existing application_number
-- values already stored in the applications table, so no backfill/rename
-- is required and no production data is broken.
-- ---------------------------------------------------------------------
create sequence if not exists public.application_number_seq;

create or replace function public.generate_application_number()
returns text as $$
declare
  next_val bigint;
  yr text := to_char(now(), 'YYYY');
begin
  next_val := nextval('public.application_number_seq');
  return 'NEX-' || yr || '-' || lpad(next_val::text, 4, '0');
end;
$$ language plpgsql;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.application_skills enable row level security;
alter table public.skills enable row level security;
alter table public.interviews enable row level security;
alter table public.email_logs enable row level security;
alter table public.users enable row level security;

-- Public can read only active jobs and the skills master list.
create policy "public read active jobs" on public.jobs
  for select using (active = true);

create policy "public read skills" on public.skills
  for select using (true);

-- All writes and all candidate-data reads go through the backend using the
-- Supabase SERVICE ROLE key (bypasses RLS). No anon/public policies are
-- defined for applications, projects, certificates, interviews, email_logs,
-- or users — the frontend never talks to those tables directly.

-- ---------------------------------------------------------------------
-- Seed: initial jobs
-- ---------------------------------------------------------------------
insert into public.jobs (title, slug, short_description, description, responsibilities, requirements, preferred_skills, work_mode, experience_level, display_order)
values
(
  'Software Developer',
  'software-developer',
  'Build and ship full-stack products across modern JavaScript, microservices, and cloud-native tooling.',
  'Nexora is looking for a Software Developer to design, build, and maintain full-stack applications across our product suite. You will work across the stack — from database schema to API to UI — in a team that values clean code and pragmatic engineering.',
  array['Design and implement REST APIs and microservices','Build responsive, accessible frontend interfaces','Write automated tests and maintain CI/CD pipelines','Participate in code review and architecture discussions','Debug and resolve production issues'],
  array['Full-Stack JavaScript','Docker','MongoDB','PostgreSQL','SQL','SQLite','Java','Software Testing','FastAPI','Microservices Architecture','REST APIs','Git','GitHub','Database Design','Authentication & Authorization','Clean Code'],
  array['Data Visualization','Basic DevOps','CI/CD'],
  'Hybrid',
  'Mid-level',
  1
),
(
  'Network & Cybersecurity Engineer',
  'network-cybersecurity-engineer',
  'Secure and operate the infrastructure, networks, and systems that power Nexora.',
  'Nexora is looking for a Network & Cybersecurity Engineer to design, secure, and monitor our infrastructure — from network architecture to application deployment and incident response.',
  array['Administer and monitor network and server infrastructure','Implement and audit security controls and firewalls','Manage cloud deployments on Azure','Respond to and document security incidents','Maintain backup and disaster recovery procedures'],
  array['Network Administration','Network Security','Cybersecurity','Linux','Windows Server','TCP/IP','DNS','HTTP/HTTPS','Firewalls','VPN','Access Control','Application Security','Docker','Cloud Deployment','Microsoft Azure','Backup & Recovery'],
  array['Incident Monitoring','DevOps fundamentals','CI/CD'],
  'On-site',
  'Mid-level',
  2
),
(
  'Project Manager',
  'project-manager',
  'Plan, coordinate, and deliver Nexora projects from kickoff to launch.',
  'Nexora is looking for a Project Manager to lead cross-functional teams through planning, execution, and delivery, using Agile and Scrum practices to keep projects on time and on budget.',
  array['Own project planning, scheduling, and budgeting','Coordinate cross-functional teams and stakeholders','Manage risk, scope, and quality throughout delivery','Run Agile/Scrum ceremonies and reporting','Document requirements and track project outcomes'],
  array['Project Management','Project Planning','Team Management','Risk Management','Resource Management','Agile','Scrum','Kanban','Stakeholder Management','Requirements Management','Time Management','English Communication'],
  array['PMP','CAPM','Scrum certification','Agile certification','English-language certification'],
  'Hybrid',
  'Managed at least 3 projects preferred',
  3
)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- Seed: skills master list
-- ---------------------------------------------------------------------
insert into public.skills (name, category) values
('Docker','DevOps'),('React','Frontend'),('Node.js','Backend'),('FastAPI','Backend'),
('PostgreSQL','Database'),('MongoDB','Database'),('SQL','Database'),('SQLite','Database'),
('Java','Programming'),('TypeScript','Programming'),('Microservices','Architecture'),
('REST APIs','Architecture'),('Git','Tools'),('GitHub','Tools'),('CI/CD','DevOps'),
('Azure','Cloud'),('Cybersecurity','Security'),('Network Security','Security'),
('Linux','Systems'),('Windows Server','Systems'),('Firewalls','Security'),('VPN','Security'),
('Scrum','Project Management'),('Agile','Project Management'),('Kanban','Project Management'),
('Business Model Canvas','Project Management'),('Data Visualization','Data'),
('Software Testing','Quality'),('Authentication','Security'),('Authorization','Security')
on conflict (name) do nothing;
