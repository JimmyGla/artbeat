# Launch posts: student groups and r/milano

_Updated 2026-12-11 (week 51 plan: see `launch-plan-w51.md`)._

**Audience:** students and young professionals (Brera, Politecnico, Bocconi, IULM, NABA groups), r/milano, expat groups.
**Message:** a free, no-account web app to find exhibitions in Milan this week; tell us what's missing.
**Where it goes:** CEO posts from Tue 15 Dec, ONE community per day, max 3 that week (r/milano, one student group, one expat group). BEFORE each post, read that group's rules; r/milano often limits self-promotion, so check the sidebar and consider messaging the mods first. If a group forbids it, skip it. Post as yourself and say you built it. Reply to every comment within the day.
**Success signal (analyst):** weekly active users from `telemetry:report` (T2 target 100); comments and feedback items logged in a list.
**Do not post until (all true):**
1. R3b done: `CLIENT_URL` is set on Render (checked 11 Dec); the CEO has opened `https://artbeat.pages.dev` on a real phone. Use that exact URL, never a preview URL. No `?ref=` tags: nothing records them.
2. A real show link pasted into WhatsApp shows a proper preview (R8 check).
3. Numbers re-checked from the live app on the day. Last measured 11 Dec from the API: 85 shows (may include permanent collections) at 50 venues with something on; the drafts below use these. If unsure on the day, write "80+". Coverage of the top-40 venues is 51%, so "I know many galleries are missing" is true; keep it.
4. **Install line:** keep "installs from the browser" only once the CEO has seen "Install app" (Android Chrome) or "Add to Home Screen" (iPhone) work on a real phone; otherwise delete it. Checked 11 Dec: the install file is served, but the offline script would not register in the team's test browser.
5. Remove any bullet that isn't true that day (e.g. "free entry" filter: check it exists before mentioning it).

## Italiano (gruppi studenti / r/milano)

Titolo: Ho fatto una web app gratuita con le mostre di Milano (feedback benvenuto)

Testo:
Ciao a tutti, sono [NOME] e ho costruito ArtBeat: una mappa gratuita delle mostre in corso a Milano, per capire al volo cosa vedere in settimana senza aprire dieci siti di musei.

- Nessun account, nessuna pubblicità
- Si installa dal browser, come un'app
- Ogni mostra ha un link da mandare su WhatsApp

Ora ci sono 85 mostre in 50 sedi e so che mancano molte gallerie. Se ne conoscete una che non vedete, scrivetemelo nei commenti e la aggiungo.

[URL]

## English (expat groups / r/milano)

Title: I built a free map of current exhibitions in Milan (feedback welcome)

Body:
Hi all, I'm [NAME] and I built ArtBeat, a free web app showing the exhibitions on in Milan, so you can decide what to see this week without checking ten museum sites.

- No account, no ads
- Installs from your browser like an app
- Every show has a shareable link

It currently covers 85 shows at 50 venues, and I know gallery coverage has gaps. If a show or venue is missing, tell me in the comments and I'll add it.

[URL]

## Reply templates (for comments)

IT, show missing: "Grazie! Mi dici titolo e sede? Lo controllo sul sito della sede e lo aggiungo."
EN, show missing: "Thanks! Which show and venue? I'll check the venue's site and add it."
IT, "perché non un'app negli store?": "Per ora è una web app, si installa dal browser. Gli store verranno dopo, se la usate."
