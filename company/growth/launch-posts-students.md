# Launch posts: student groups and r/milano

**Audience:** students and young professionals (Brera, Politecnico, Bocconi, IULM, NABA groups), r/milano, expat groups.
**Message:** a free, no-account web app to find exhibitions in Milan this week; tell us what's missing.
**Where it goes:** CEO posts from 15 Dec, one community per day, not all at once. BEFORE posting each one, read that group's self-promotion rules; r/milano in particular often limits self-promotion, so check the sidebar and consider messaging the mods first. If a group forbids it, skip it. Post as yourself and say you built it.
**Success signal (analyst):** weekly active users from `telemetry:report` (T2 target 100). `?ref=<group>` tags are NOT recorded by telemetry yet (`ref` is not read in `client/src`; only `share_opened` exists), so either ask product-manager for an allowlisted scalar `ref` before 15 Dec or judge each post by visits in the 48 h after it. Reply count and feedback items logged.
**Before posting:** send the moderator asks in `outreach/mods-prelaunch.md` first and post only where answered yes or the rules clearly allow it. Gated on R3b.
**Prerequisites:** public URL (R3), share previews (R8), installable PWA (R4). Facts to confirm before posting: how many shows and venues are live (currently 79 shows / 29 venues; update to the day), and that free-entry filtering exists. Remove any line that isn't true on the day.

## Italiano (gruppi studenti / r/milano)

Titolo: Ho fatto una web app gratuita con le mostre di Milano [FEEDBACK BENVENUTO]

Testo:
Ciao a tutti, sono [NOME] e ho costruito ArtBeat: una mappa gratuita delle mostre in corso a Milano, per capire al volo cosa vedere in settimana senza aprire dieci siti di musei.

- Nessun account, nessuna pubblicità
- Si installa dal browser, come un'app
- Ogni mostra ha un link da mandare su WhatsApp

Ora ci sono [N] mostre in [N] sedi e so che mancano molte gallerie. Se ne conoscete una che non vedete, scrivetemelo nei commenti e la aggiungo.

[URL]?ref=[GRUPPO]

## English (expat groups / r/milano)

Title: I built a free map of current exhibitions in Milan (feedback welcome)

Body:
Hi all, I'm [NAME] and I built ArtBeat, a free web app showing the exhibitions on in Milan, so you can decide what to see this week without checking ten museum sites.

- No account, no ads
- Installs from your browser like an app
- Every show has a shareable link

It currently covers [N] shows at [N] venues, and I know gallery coverage has gaps. If a show or venue is missing, tell me in the comments and I'll add it.

[URL]?ref=[GROUP]
