# PridePulse UX Wireframes

## Foundation

- Mobile: 320-767 px, single-column layouts, 16 px page gutters, 44 px minimum interactive targets.
- Desktop: 768 px and above, 24 px gutters, 72 rem maximum content width.
- Base background: `#0B0A10`.
- Primary text: `#FFFFFF`.
- Secondary text: `#C4C7D0`.
- Gold accent: `#F5A623`.
- Purple accent: `#9D00FF`.
- Dark mode is the default; Light Purple Mode is an optional persisted theme.
- No animated hero, parallax, or overcrowded tables.
- All public project content must come from the approved seed data and pass the publication/review checks.
- The 4 pending/outreach items are never rendered or linked.

## Shared shell

### Mobile

```text
+--------------------------------+
| [PridePulse logo] [sun] [hamb] |
+--------------------------------+
| [drawer links]                 |
| Home                           |
| Explore                        |
| Projects                       |
| Creators                       |
| Updates                        |
| Weekly Digest                  |
| About                          |
| [Submit a Project]             |
+--------------------------------+
| Main page content              |
+--------------------------------+
| Disclaimer                     |
| Copyright                      |
+--------------------------------+
```

### Desktop

```text
+------------------------------------------------------------------+
| [PridePulse logo] Home Explore Projects Creators Updates Digest |
|                                      About [sun] [Submit Project]|
+------------------------------------------------------------------+
| Main page content                                                |
+------------------------------------------------------------------+
| Disclaimer                                                       |
+------------------------------------------------------------------+
```

## Home

### Mobile hierarchy

```text
1. Navigation
2. Hero
   - Independent community discovery label
   - Beyond the Roar. Lots to Discover.
   - Short plain-language description
   - Explore button
   - Submit a Project button
3. Approved directory
   - Search field
   - Source-domain filter chips
   - Compact project cards
   - View all link
4. Footer bar
   - PridePulse logo only on the left
   - Independence disclaimer and attribution on the right
```

### Desktop hierarchy

```text
+------------------------------------------------------------------+
| Hero copy                            | Lion P emblem             |
| Eyebrow                                                           |
| Beyond the Roar. Lots to Discover.                                |
| Description                                                       |
| [Explore] [Submit]                                                |
+------------------------------------------------------------------+
| Approved directory                                                |
| [Search]                                           [View all]     |
| [All] [loadedlions.com] [crypto.com] [github.com] ...            |
| [Card] [Card] [Card]                                              |
+------------------------------------------------------------------+
```

The cards show a logo/emblem slot, approved name, Approved and Verified pills, and an external source link. Use a supplied logo when present, otherwise `/assets/lion-p-icon.png`. No counts or metrics appear.

## Explore / Directory

### Mobile

```text
Page title: Directory
Plain-language explanation
[Search project or source]
[All] [Source domain chips]
Card list
Empty state if no match
```

### Desktop

```text
[Search project or source]             [Source-domain filters]
[Emblem + title + badges] [Emblem + title + badges]
[Emblem + title + badges] [Emblem + title + badges]
```

Filters are derived from the supplied `website_url` domains only. The 11 approved items are the only source records. No fake categories or rankings are introduced.

## Project Detail

### Mobile

```text
Back / breadcrumb
Approved project name
Overview panel
Source panel
  Domain
  Status
  Verification
  Approved date
[Visit source]
```

### Desktop

```text
+--------------------------------------------------+
| Project name                                      |
+--------------------------------------------------+
| Overview panel (2 columns) | Source panel        |
|                              | Domain             |
|                              | Status             |
|                              | Verification       |
|                              | Approved date      |
+--------------------------------------------------+
```

Unknown slugs use a clear 404 state.

## Creators

Mobile and desktop use a future-ready page header followed by a calm empty state until real human-reviewed creator records exist.

```text
Creators
Plain-language description
[No published content yet]
```

Do not render pending spotlight slots.

## Updates

Use a vertical chronological-style list on desktop and mobile, but do not display it until real reviewed records exist.

```text
Community updates
No content published yet
```

Publication must require `human_reviewed` and `is_published`.

## Weekly Digest

```text
Weekly Digest
Human-reviewed AI-assisted digest editions
No content published yet
```

Only published digest editions with `human_reviewed = true` may render. AI draft, review, and internal fields stay out of public UI.

## About

Present the mission, independence statement, curation approach, and submission/review process in a single-column document layout. Reuse this exact statement:

> PridePulse is an independent community platform and is not officially endorsed by Crypto.com or the Loaded Lions team.

## Submit a Project

Desktop modal; mobile bottom-sheet modal.

```text
+--------------------------------------------------+
| Submit a Project                               X |
| Project name                                     |
| Website or source URL                            |
| Description                                      |
| [Submit for review] [Cancel]                     |
+--------------------------------------------------+
```

On success:

```text
Submission received
Your project is saved as Pending Review.
It will not appear publicly until reviewed and approved.
[Done]
```

The foundation stores submissions locally as `Pending Review`. A production implementation must validate and store them server-side with RLS and never expose pending submissions publicly.

## Footer

```text
Desktop: [PridePulse full logo]        [Independence disclaimer]
                                        [Attribution]

Mobile:
[PridePulse full logo]
[Independence disclaimer]
[Attribution]
```

## Accessibility

- Semantic header, nav, main, sections, and footer.
- Visible keyboard focus.
- Skip link.
- Labelled search and form fields.
- Dialog role, labelled title, initial focus, and close control.
- External links open in a new tab with rel metadata.
- Avoid color-only status communication.

## Routes

- `#/`
- `#/explore`
- `#/projects`
- `#/projects/:slug`
- `#/creators`
- `#/updates`
- `#/digest`
- `#/about`
