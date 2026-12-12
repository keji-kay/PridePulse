create extension if not exists "pgcrypto";

create type public.review_status as enum (
  'pending',
  'needs_changes',
  'approved',
  'rejected'
);

create type public.publication_status as enum (
  'draft',
  'in_review',
  'approved',
  'published',
  'archived',
  'rejected'
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text,
  description text,
  category text,
  website_url text,
  social_links jsonb not null default '{}'::jsonb,
  logo_url text,
  cover_image_url text,
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_publication_requires_review
    check (not is_published or human_reviewed)
);

create table public.creators (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  bio text,
  avatar_url text,
  links jsonb not null default '{}'::jsonb,
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint creators_publication_requires_review
    check (not is_published or human_reviewed)
);

create table public.community_updates (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  source_url text,
  project_id uuid references public.projects(id) on delete set null,
  creator_id uuid references public.creators(id) on delete set null,
  status public.publication_status not null default 'draft',
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_updates_publication_requires_review
    check (not is_published or (human_reviewed and status = 'published'))
);

create table public.digest_editions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  period_start date,
  period_end date,
  intro text,
  body text,
  status public.publication_status not null default 'draft',
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint digest_publication_requires_review
    check (
      not is_published
      or (
        human_reviewed
        and status = 'published'
        and reviewed_by is not null
        and reviewed_at is not null
      )
    )
);

create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id),
  project_name text not null,
  summary text,
  description text,
  category text,
  website_url text,
  social_links jsonb not null default '{}'::jsonb,
  review_status public.review_status not null default 'pending',
  review_notes text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  approved_project_id uuid references public.projects(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wallet_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  wallet_address text not null,
  chain_id integer,
  collection_address text,
  token_count integer not null default 0,
  status text not null default 'pending',
  checked_at timestamptz,
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wallet_verification_token_count_nonnegative
    check (token_count >= 0)
);

create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  user_id uuid references auth.users(id),
  page_path text,
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;
alter table public.creators enable row level security;
alter table public.community_updates enable row level security;
alter table public.digest_editions enable row level security;
alter table public.project_submissions enable row level security;
alter table public.wallet_verifications enable row level security;
alter table public.analytics_events enable row level security;

create policy "Public can read reviewed and published projects"
  on public.projects for select
  using (human_reviewed and is_published);

create policy "Public can read reviewed and published creators"
  on public.creators for select
  using (human_reviewed and is_published);

create policy "Public can read reviewed and published community updates"
  on public.community_updates for select
  using (
    human_reviewed
    and is_published
    and status = 'published'
  );

create policy "Public can read human-reviewed published digests"
  on public.digest_editions for select
  using (
    human_reviewed
    and is_published
    and status = 'published'
    and reviewed_by is not null
    and reviewed_at is not null
  );

create policy "Users can insert their own project submissions"
  on public.project_submissions for insert
  with check (
    auth.uid() = submitted_by
    and review_status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and approved_project_id is null
  );

create policy "Users can read their own project submissions"
  on public.project_submissions for select
  using (auth.uid() = submitted_by);

create policy "Users can read their own wallet verifications"
  on public.wallet_verifications for select
  using (auth.uid() = user_id);
