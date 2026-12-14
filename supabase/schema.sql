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
  approval_status text not null default 'Pending',
  verification_status text not null default 'Unverified',
  approval_date date,
  verified_at date,
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_publication_requires_review
    check (
      not is_published
      or (
        human_reviewed
        and approval_status = 'Approved'
        and verification_status = 'Verified'
      )
    )
);

create table public.creators (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  bio text,
  contribution_category text,
  avatar_url text,
  image_consent boolean not null default false,
  consent_to_publish boolean not null default false,
  attribution_source text,
  source_url text,
  links jsonb not null default '{}'::jsonb,
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint creators_publication_requires_review
    check (
      not is_published
      or (
        human_reviewed
        and consent_to_publish
        and (
          nullif(trim(attribution_source), '') is not null
          or source_url ~* '^https?://'
        )
      )
    ),
  constraint creators_permitted_image_requires_url
    check (not image_consent or avatar_url is not null),
  constraint creators_unpermitted_image_has_no_url
    check (image_consent or avatar_url is null),
  constraint creators_source_url_http
    check (source_url is null or source_url ~* '^https?://')
);

create table public.community_updates (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  title text not null,
  summary text,
  body text,
  category text,
  publication_date date,
  source_url text,
  image_url text,
  image_permitted boolean not null default false,
  project_id uuid references public.projects(id) on delete set null,
  creator_id uuid references public.creators(id) on delete set null,
  status public.publication_status not null default 'draft',
  human_reviewed boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_updates_publication_requires_review
    check (
      not is_published
      or (
        human_reviewed
        and status = 'published'
        and source_url is not null
        and source_url ~* '^https?://'
      )
    ),
  constraint community_update_permitted_image_requires_url
    check (not image_permitted or image_url is not null),
  constraint community_update_unpermitted_image_has_no_url
    check (image_permitted or image_url is null)
);

create table public.digest_editions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  period_start date,
  period_end date,
  edition_date date,
  intro text,
  body text,
  highlights jsonb not null default '[]'::jsonb,
  source_references jsonb not null default '[]'::jsonb,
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
        and jsonb_typeof(source_references) = 'array'
        and source_references <> '[]'::jsonb
      )
    )
);

create table public.creator_projects (
  creator_id uuid not null references public.creators(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (creator_id, project_id)
);

create table public.digest_projects (
  digest_edition_id uuid not null references public.digest_editions(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (digest_edition_id, project_id)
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
alter table public.creator_projects enable row level security;
alter table public.digest_projects enable row level security;
alter table public.project_submissions enable row level security;
alter table public.wallet_verifications enable row level security;
alter table public.analytics_events enable row level security;

create policy "Public can read reviewed and published projects"
  on public.projects for select
  using (
    human_reviewed
    and is_published
    and approval_status = 'Approved'
    and verification_status = 'Verified'
  );

create policy "Public can read consented reviewed and published creators"
  on public.creators for select
  using (
    human_reviewed
    and is_published
    and consent_to_publish
    and (
      nullif(trim(attribution_source), '') is not null
      or source_url ~* '^https?://'
    )
  );

create policy "Public can read reviewed and published community updates"
  on public.community_updates for select
  using (
    human_reviewed
    and is_published
    and status = 'published'
    and source_url is not null
    and source_url ~* '^https?://'
  );

create policy "Public can read human-reviewed published digests"
  on public.digest_editions for select
  using (
    human_reviewed
    and is_published
    and status = 'published'
    and reviewed_by is not null
    and reviewed_at is not null
    and jsonb_typeof(source_references) = 'array'
    and source_references <> '[]'::jsonb
  );

create policy "Public can read associations for published creators and projects"
  on public.creator_projects for select
  using (
    exists (
      select 1 from public.creators c
      where c.id = creator_id
        and c.human_reviewed
        and c.is_published
        and c.consent_to_publish
        and (
          nullif(trim(c.attribution_source), '') is not null
          or c.source_url ~* '^https?://'
        )
    )
    and exists (
      select 1 from public.projects p
      where p.id = project_id
        and p.human_reviewed
        and p.is_published
        and p.approval_status = 'Approved'
        and p.verification_status = 'Verified'
    )
  );

create policy "Public can read associations for reviewed digests and projects"
  on public.digest_projects for select
  using (
    exists (
      select 1 from public.digest_editions d
      where d.id = digest_edition_id
        and d.human_reviewed
        and d.is_published
        and d.status = 'published'
        and d.reviewed_by is not null
        and d.reviewed_at is not null
        and jsonb_typeof(d.source_references) = 'array'
        and d.source_references <> '[]'::jsonb
    )
    and exists (
      select 1 from public.projects p
      where p.id = project_id
        and p.human_reviewed
        and p.is_published
        and p.approval_status = 'Approved'
        and p.verification_status = 'Verified'
    )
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

-- Submitters can read their own workflow fields without exposing reviewer-only notes.
revoke insert on table public.project_submissions
  from public, anon, authenticated;
grant insert (
  submitted_by,
  project_name,
  summary,
  description,
  category,
  website_url,
  social_links
)
  on table public.project_submissions
  to authenticated;
revoke select on table public.project_submissions
  from public, anon, authenticated;
revoke select (review_notes) on table public.project_submissions
  from public, anon, authenticated;
grant select (
  id,
  submitted_by,
  project_name,
  summary,
  description,
  category,
  website_url,
  social_links,
  review_status,
  reviewed_by,
  reviewed_at,
  approved_project_id,
  created_at,
  updated_at
)
  on table public.project_submissions
  to authenticated;

create policy "Users can read their own wallet verifications"
  on public.wallet_verifications for select
  using (auth.uid() = user_id);
