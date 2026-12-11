# Week 51 plan (14 to 20 Dec 2026): first users

_Drafted 2026-12-11 by growth. Drafts only; the CEO publishes._

**Context:** M1 launch is Mon 14 Dec. T2 (weekly active users) is unmeasured: telemetry is not reachable by the team (CEO_INBOX item 4). Nothing below claims audience numbers.

## The 3 actions

| # | Action | Draft | Depends on |
|---|---|---|---|
| 1 | Seed with your own network (Mon 14 to Wed 16): 10 to 20 personal WhatsApp messages | this file, below | R3b done + production URL on a phone |
| 2 | Community posts, one per day, max 3 (from Tue 15) | `launch-posts-students.md` | same as 1, plus reading each group's rules |
| 3 | First gallery emails, a batch of 5 (Thu 17 to Fri 18) | `outreach/galleries.md` | same as 1, plus R7a/R7b merged so the listings are checked |

## Blocked or at risk

- **Everything is blocked on R3b** (Cloudflare connect, `CLIENT_URL` on Render, production URL confirmed on a phone). If the URL is not confirmed by Tue 15 Dec, send nothing and tell growth; do not use a preview URL.
- **Measurement:** T2/T3 stay unknown until you run `npm run telemetry:report` weekly (CEO_INBOX item 4). Until then the only signal is `?ref=` visits, if the analyst can read them, and replies. Say so honestly in the week-52 review.
- **Art Around (R7f)** permission email is unsent; we launch without its shows. Do not mention them.
- **Holiday week 52:** no new posts planned; many venues change hours around 24 Dec to 6 Jan. Opening hours are never guessed in the app, so do not post "open on 25 Dec" lists without checking each venue.

## Action 1 draft: personal network message

**Audience:** friends, family, colleagues in Milan who like art but don't follow the scene.
**Message:** try it, tell me one thing that is wrong or missing. A personal ask beats a broadcast.
**Where it goes:** WhatsApp, one by one or small groups, from the CEO's own number. Not a mass broadcast to strangers.
**Success signal (analyst):** visits with `?ref=friends`; number of replies with feedback; items logged. Ask each person to share one show link they like (tests the share loop).

IT:
Ciao [NOME]! Ho lanciato ArtBeat, una web app gratuita con le mostre in corso a Milano. Niente account, si installa dal browser. Mi fai un favore? Aprila, guarda cosa c'è questo weekend e dimmi una cosa che non funziona o che manca. Se trovi una mostra che ti piace, mandala a qualcuno con il tasto condividi. [URL]?ref=friends

EN:
Hi [NAME]! I just launched ArtBeat, a free web app with the exhibitions on in Milan. No account, installs from the browser. Could you do me a favour? Open it, look at what's on this weekend and tell me one thing that's broken or missing. If you find a show you like, send it to someone with the share button. [URL]?ref=friends

## Action 3 notes (gallery batch)

- Pick 5 galleries whose current show is already in the app. Open each show page first and check title, dates, address against the gallery's own site; fix or skip if wrong.
- Fill in `[TITOLO]`, `[GALLERIA]`, `[LINK /e/ID]` by hand per email. Use the production URL.
- Send nothing before the link previews and opens correctly. No claims about visitors.
- Track in a list: gallery, date sent, reply, corrections. Targets stay: 5 replies, 3 galleries linking by 31 Jan.
