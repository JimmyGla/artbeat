# Decisions

Newest first. One entry per decision: date, decision, why, who decided. Agents
append here when the CEO answers something in `CEO_INBOX.md`.

## 2026-12-17 — Her list comes first

- **Decision:** the master list (`company/luoghi.md`) is the scraper's starting
  point and the top of the roadmap, right after the fix for wrongly withdrawn
  shows (R54).
- **Why:** the CEO asked for everything on the list to be in ArtBeat on 4 Dec.
  By 17 Dec 39 of its 377 places were (10%), and no server code used the list.
  The work had been split into R20 to R33, held until after launch, then queued
  again behind the top-40 coverage target (T4) without asking the CEO.
- **What it means:**
  - New tasks R58 (the list as data), R61 (crawl rules), R59 (addresses from each
    site) and R60 (shows from each site). "Now" in `ROADMAP.md` has the order.
  - It replaces the 2026-12-10 order below.
  - Progress is reported weekly as "N of 377 live", with a reason for each place
    still missing.
  - M2 (T4 at 80% by 21 Dec) is expected to slip. The charter is unchanged until
    the CEO sets a new date (`CEO_INBOX.md`).
  - Unchanged: robots.txt and terms are respected, and addresses, dates and
    opening hours are never guessed.
- **Decided by:** CEO.

## 2026-12-04 — Save shows without an account

- **Decision:** the heart works with no account: saved shows are stored on
  the device (local-first). Sign-in becomes optional and later syncs the
  list. Built as R41 after R14.
- **Why:** sending a first-time visitor to `/login` is the biggest visible
  drop-off, and "closing soon" reminders (R10) should work on a first visit.
  Nothing new is collected, so the telemetry privacy boundary is unchanged.
- **Decided by:** CEO.

## 2026-12-04 — Every place on the master list goes into ArtBeat

- **Decision:** CEO, in their words: "if artbeat is missing something that's in
  my gf's list then artbeat should be made to have it." The list is committed
  verbatim as `company/luoghi.md` ("the master list": 387 lines, about 400
  Milan places in 11 sections). Everything on it ends up in ArtBeat.
- **What it means:**
  - ArtBeat's scope is now **dated shows and the permanent art places of
    Milan**: museums, house museums, foundations, galleries, independent
    spaces, churches with art, architecture, public art, street art, shops with
    artworks. Fairs and prizes become dated events when their dates are
    published. Until now the product was a map of exhibitions only.
  - `company/master-list-tracking.md` tracks every row (in ArtBeat / planned /
    blocked / duplicate). Duplicates are merged, never dropped.
  - Roadmap tasks R20 to R33 build it. Places are **venue records** (new kinds
    `PUBLIC_ART` and `ARCHITECTURE`), not `PERMANENT` shows, so they cannot
    flood What's on; the map gets a places layer after launch (R24, R25).
  - **Sequencing:** the 14 Dec launch (M1) is not moved. Nothing of this
    ships before it (see the 2026-12-10 line below). After it: the schema
    (R20) and the seeder with the 17 museums and house museums (R21), wave-1
    data (R22, R23), the places layer, then galleries, churches, architecture,
    public art, fairs.
  - Charter wording ("decide which exhibition to see") no longer covers this;
    the edit is proposed in `CEO_INBOX.md` (#8). The charter targets (T1 to T5)
    are unchanged: T4 still counts current shows at the 40 top venues.
- **2026-12-10 CEO:** master-list work R20-R23 starts after the 14 Dec launch;
  launch scope stays as is. No migration and no new seeder before launch.
  R24 (designer spec) may still start now, as it changes no code.
- **Decided by:** CEO.

## 2026-11-27 — Fast plan: web launch by 14 Dec

- **Decision:** web launch (M1) by 2026-12-14, user targets (T2, T3) by late
  January; 28 Feb stays as the hard deadline. The open agent code PR limit
  goes from 2 to 3, and the CEO reviews 2–3 times a week.
- **Why:** code isn't the bottleneck; CEO review speed and real users are.
  Reviewing more often roughly halves the time to launch, and the Christmas
  holidays are a good launch window.
- **Decided by:** CEO.

## 2026-11-27 — Targets confirmed; Cloudflare Pages for the web app

- **Decision:** the charter targets T1–T5 stand as proposed. The web app is
  hosted on Cloudflare Pages (free tier).
- **Why:** free with unlimited bandwidth and a preview URL per PR; fits the
  €0 budget. Vercel Hobby is the fallback if Pages causes trouble.
- **Decided by:** CEO.

## 2026-11-27 — Routines get read-only visibility only

- **Decision:** the standup and sprint-plan routines may read Render and
  Supabase (allow-listed read tools only). No routine can change a service.
- **Why:** routines run unattended; a write mistake would hit production
  with nobody watching. Service changes stay in the CEO inbox.
- **Decided by:** CEO.

## 2026-11-27 — Web app first, €0 budget

- **Decision:** launch as a free-hosted, installable web app (PWA). App store
  releases wait for the store trigger in `CHARTER.md` (Google Play first).
- **Why:** store fees and review add cost and delay before we know anyone
  returns; the web app can be shared by link, which is how it will spread.
- **Decided by:** CEO.

## 2026-11-27 — Run ArtBeat with an agent team

- **Decision:** a team of Claude subagents and scheduled routines does the
  day-to-day work; the CEO reviews and merges.
- **Goal:** real users in Milan in 3 months (see `CHARTER.md`).
- **Autonomy:** agents open PRs, the CEO merges. Production services are
  read-only for agents.
- **Cadence:** busy schedule (daily standup, nightly engineer, weekly planning
  and review). CEO time under 5 h/week, so at most 2 open agent code PRs.
- **Decided by:** CEO.

## Earlier (from the planning brief)

- Keep Render + Supabase; deploy only from CI; migrations run before code.
  A Terraform / Cloud Run setup was rejected as too heavy for one person.
