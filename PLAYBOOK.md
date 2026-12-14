# PridePulse Playbook

## Project purpose

PridePulse is an independent Loaded Lions ecosystem discovery and community intelligence platform. It is not officially endorsed by Crypto.com or the Loaded Lions team.

Keep that disclaimer visible. Do not invent project details, metrics, rankings, ownership claims, or verification results.

## Run and build

```sh
npm install
npm run dev
npm run build
```

The current app is a Vite front end. Supabase is not connected yet, so the public directory is loaded from `supabase/seed_approved_projects.json`.

## Main routes

- `#/` - home and a compact approved-directory preview
- `#/explore` - searchable directory with source-domain filters
- `#/search?q=...` - global results for approved projects and published creator/update records
- `#/projects` and `#/projects/:slug` - project directory and detail pages
- `#/creators` and `#/creators/:slug` - consented creator spotlights and profiles
- `#/updates` and `#/updates/:slug` - source-linked Ecosystem Pulse updates
- `#/digest` and `#/digest/:slug` - reviewed Weekly Roar archive and editions
- `#/about` - mission and independence statement
- `#/editorial-policy` - review, sourcing, AI, and image-permission standards
- `#/verification-methodology` - status scope and limitations
- `#/submission-guidelines` - submission and correction guidance

The Submit a Project flow is currently a modal. It stores entries in browser `localStorage` as `Pending Review`; it is not connected to a database.

## Content and publication rules

- The only current public project source is `supabase/seed_approved_projects.json`.
- Render only records with `human_reviewed: true`, `is_published: true`, `approval_status: "Approved"`, and `verification_status: "Verified"`.
- Keep `supabase/pending_outreach_items.json` separate. Do not import or display its entries publicly.
- Project cards may use supplied artwork from `logo_url`; otherwise show a labeled category-based fallback, not the PridePulse logo as project art. Do not add made-up logos or project descriptions.
- Create or publish curated content only after its details have been supplied and reviewed.
- Creator spotlights require explicit publication consent, human review, and source attribution. Show supplied images only when image permission is recorded.
- Updates require human review, publication status, and a safe HTTP(S) source. Show supplied images only when image permission is recorded.
- Digest editions require human review, reviewer identity and timestamp, publication status, and at least one safe source reference. AI-assisted digest material must receive human review before publication.
- Empty states are expected while no approved creators, updates, or editions exist. Do not populate them with fabricated records.

## Visual system and assets

- Dark mode is the default: `#0B0A10` background, `#9D00FF` purple, and `#F5A623` gold.
- Light Purple Mode uses the tokens in `src/theme.css` and is persisted in browser `localStorage`.
- Keep mobile layouts single-column and desktop navigation on one line. Respect reduced-motion preferences.
- Keep supplied and approved artwork in `public/assets/`; the app currently uses the PridePulse wordmark, Lion P emblem, and card fallback emblem.

## Supabase and security

- `supabase/schema.sql` is a starter schema; it has not been applied to a Supabase project.
- The starter schema includes publication gates and association tables for consented creators and reviewed digest editions. It has not been exercised against a live Supabase project.
- Configure and verify RLS before connecting public or authenticated writes.
- Public content must be both reviewed and published; submissions remain private/pending until approved into curated content.
- Submitters can read only their own non-sensitive submission fields; reviewer-only `review_notes` must not be selectable by `anon` or `authenticated`. Submitter inserts are limited to submission fields.
- Never put service-role keys, wallet signatures, or other secrets in browser code or Git.
- Put machine-specific credentials in a local `.env` file, which is ignored by `.gitignore`. Share variable names/placeholders only in `.env.example`; never include real values.
- Cronos Loaded Lions ownership verification is not implemented. Use `SETUP_CHECKLIST.md` to track the still-needed network, collection, and verification decisions.

## Collaboration workflow

1. Before editing, run `git pull origin main`.
2. Agree on a clear owner for the next task and avoid simultaneous edits to the same files.
3. Keep changes scoped, run `npm run build`, and check that pending content is still hidden.
4. Review staged files before committing. Never stage `.env`, `node_modules/`, or `dist/`.
