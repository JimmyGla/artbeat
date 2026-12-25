# Week 53 plan (28 Dec 2026 to 3 Jan 2027): last-chance shows

_Drafted Fri 25 Dec 2026 by growth. Drafts only; the CEO publishes._

## Starting point

- Nothing indicates the week 52 outreach was sent, so this plan assumes it wasn't. If you did send some of it, skip those people and groups.
- T2 and T3 are unknown. The little telemetry seen after launch showed almost no use, so the job this week is first users, not scale.
- Hook: several shows close between 6 and 10 January, and people have free days.

## Fix first: ticket prices in the app look wrong

Checked 25 Dec on the live API. In all 14 arte.it shows closing between 27 Dec and 17 Jan, the "price" equals the day of the month the show opened. Examples: Mattia Preti opened on 2 Dec and shows 2 €, but press reports say entry is free; Carla Cerati opened on 26 Sep and shows 26 €, but press reports 17 €. The rest of the listings were not checked.

- Hand to `product-manager`: hide or correct arte.it prices, including the ones already stored.
- **Action 2 waits for this fix.** Actions 1 and 3 can go before it, because their drafts tell people not to rely on the app's prices. Remove that sentence once the fix is live.

## The 3 actions

| # | Action | When | Draft | CEO time (estimate) |
|---|---|---|---|---|
| 1 | Personal WhatsApp messages to 10 people | Mon 28 to Wed 30 Dec | `w53-personal-messages.md` | 20 min |
| 2 | One useful "closing by 10 January" post on r/milano; English version for one expat group | Ask mods Mon 28 Dec, post Sun 3 Jan | `w53-community-post.md` | 15 min plus replies |
| 3 | Two stories or WhatsApp Statuses | Wed 30 Dec and Sat 2 Jan | `w53-stories.md` | 5 min each |

If you only do one, do action 1: it gives real feedback from people you can ask again.

Action 2 goes out on Sunday 3 January because "In chiusura" covers seven days: from that day it includes the shows closing on 10 January.

## Shows used in the drafts

Dates compared on 25 Dec between our API and web search results. I could not open the venues' own sites from here, so check each one before publishing.

| Show | Venue | Last day | Check |
|---|---|---|---|
| Mattia Preti, "La predica di San Giovanni Battista" | Palazzo Marino | 10 Jan | press agrees; press says free entry |
| Carla Cerati, "Plurale femminile" | Palazzo Reale | 10 Jan | press agrees |
| Carlo Maria Mariani, "L'eternità della pittura" | Palazzo Citterio | 10 Jan | press agrees |
| Shilpa Gupta, "One Palm Closer to the Sky" | GAM | 6 Jan | Fondazione Furla and e-flux say 6 Jan; two art magazines say 20 Dec. **Confirm or delete** |

Do not feature **Alex Da Corte at Fondazione Prada**: the app says it closes on 31 Dec, but press describes it as part of the permanent Atlas project. `data-editor` should check it, since it now appears under "In chiusura".

## Before anything goes out

1. Open `https://artbeat.pages.dev` on your phone that day.
2. Check the show's last day, holiday hours and entry price on the venue's site. The app has no holiday hours.
3. Paste the show link into a chat with yourself and check the preview.

## How we'll know it worked

- Run `npm run telemetry:report -- 7` in `server/` before the first message (Mon 28 Dec) and again on Mon 4 Jan. The signal is the change in "Distinct installs". It undercounts, because nothing is sent before the user has seen the diagnostics notice (R62).
- Count by hand: messages sent, replies, problems reported, post comments, story link taps.
- Links carry no tags, so a rise can't be credited to one action.
- T3 can't be read until R13 is merged.

## Not this week

- Gallery emails: from Thu 7 Jan, after the price fix, since they ask galleries to check their listing.
- Student groups: from about 11 Jan.
- A "free museums on Sunday 3 January" post: I found no confirmed 2027 list for Milan.
