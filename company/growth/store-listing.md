# Store listing draft: Google Play first, App Store second

**Status:** draft only. Nothing is submitted. The charter's store trigger
(T2 and T3 met for 2 weeks running) comes first: Play costs $25 once, Apple
€99 a year, and both are CEO cost decisions (`CHARTER.md`).
**Written:** 2026-12-13 by growth-marketer, from the client code on `main`
and the live public API.
**Owner of the copy:** growth. **Owner of the privacy answers:** legal-privacy,
which must sign them off before anything is filled in.

## Who this is for, and what it has to say

- **Audience:** people searching the stores for "mostre Milano" or "Milan
  exhibitions". That means residents who like art but don't follow the scene,
  students (Brera, Politecnico, Bocconi, IULM, NABA), and visitors who are in
  town for a few days.
- **Message:** you can see what's on in Milan today or this week on a map,
  and you'll know before a show closes. It's free, with no ads and no
  third-party tracking.
- **Where it goes:** the Play Console listing (it-IT default, en-GB or en-US
  second), then App Store Connect (Italian primary, English second).
- **How we'll know it worked** (analyst, once the listing is live):
  - Play Console store listing conversion rate: store visitors to installs,
    split by it-IT and en. A first benchmark is the Play peer median for the
    category.
  - Play Console search terms report: do "mostre milano" and
    "milan exhibitions" bring visitors?
  - First-party telemetry: `app_opened` with platform `android`, then the
    week-2 return of android installs compared with web (T3).

## Ground rules this draft follows

- **Only features that exist in the native app today.** I checked each one
  in `client/src`, listed in the screenshot section.
- **No "every show in Milan".** Coverage of the top venues is 51% (T4
  baseline, `coverage.md`, 2026-12-04), and the civic museums (Castello, GAM,
  Novecento) aren't in yet. The copy says "the shows on in Milan", never "all".
- **No show or venue counts in the store copy.** They go stale and the
  listing can't be updated nightly. For the record, the public API
  (`GET /api/cities/milan/exhibitions`, read 2026-12-13) returned 103 entries:
  about 88 temporary shows and 15 permanent collections across about 52
  venues, of which only 3 are marked free entry. I read these counts with a
  web-fetch summariser, not a script, so the analyst should re-count them
  before anyone quotes them.
- **No "offline" claim.** The offline copy is web only. `lib/serviceWorker.ts`
  deliberately never registers the service worker inside Capacitor, and the
  privacy page says "Offline copy (web only)". The native app needs the API
  to load shows. The only thing that works offline is a reminder that's
  already scheduled.
- **Character counts** were done by hand, because there was no counter in
  this session. Paste each field into the console, which counts as you type,
  and adjust there if needed. The short fields have at least 2 characters to
  spare, except the EN keywords and the Play titles, which I checked twice.

---

## 1. App name / title

Avoid "ArtBeat Milano": Art Beat Milano (artbeatmilano.it) is an unrelated
event venue in Via Savona. A K-pop group is called ARTBEAT. **Also note:**
Tokyo Art Beat and NYArtBeat are long-running exhibition-listing apps in
exactly our category (both on the App Store). See the open questions.

| Field | IT | chars | EN | chars |
|---|---|---|---|---|
| Play title (≤30) | `ArtBeat – Mostre a Milano` | 25 | `ArtBeat – Milan Exhibitions` | 27 |
| App Store name (≤30) | `ArtBeat – Mostre a Milano` | 25 | `ArtBeat – Milan Exhibitions` | 27 |
| App Store subtitle (≤30) | `Cosa vedere questa settimana` | 28 | `What to see this week` | 21 |

Notes:
- The "–" is an en dash (1 character). If a console rejects it, use a plain
  hyphen ("ArtBeat - Mostre a Milano", still 25).
- The subtitle doesn't repeat words from the name, because Apple indexes
  name and subtitle together and a repeat adds nothing. "This week" matches
  the Discover filter.
- The launcher label under the icon stays `ArtBeat` (`capacitor.config.ts`
  `appName`). The store title doesn't change it.

---

## 2. Google Play

### Short description (≤80)

| | Text | chars |
|---|---|---|
| IT | `Le mostre aperte a Milano su una mappa: cosa vedere oggi e cosa chiude presto.` | 78 |
| EN | `Exhibitions open in Milan on a map: what to see today and what closes soon.` | 75 |

### Full description (≤4000)

The IT text is about 2,100 characters and the EN text about 1,900, both
estimates with plenty of margin. Plain text only: Play doesn't render
Markdown, so the bullets are "•" characters.

#### IT

```
ArtBeat ti dice quali mostre sono aperte a Milano e dove sono: su una mappa o in una lista, con le date, il prezzo quando lo conosciamo e quanti giorni mancano alla chiusura.

È pensata per chi a Milano ci vive, ci studia o ci passa qualche giorno, e vuole decidere in fretta cosa andare a vedere senza aprire dieci siti di musei.

COSA PUOI FARE
• Mappa: ogni mostra sul suo museo, fondazione o galleria. Filtra per disciplina, oppure solo per quelle a ingresso libero.
• Scopri: le mostre aperte oggi, questa settimana o questo mese. Cerca per titolo, filtra per disciplina, sfoglia le sedi.
• Vicino a me: le mostre nel raggio di 5 km, dalla più vicina.
• Scheda della mostra: date, prezzo, sede, indicazioni per arrivarci, link ai biglietti quando c'è. Se la mostra chiude entro un mese, vedi quanti giorni restano.
• Salva: tieni da parte le mostre da non perdere e i luoghi che ti piacciono. Per salvare serve un account gratuito, con email o Google.
• Promemoria: per le mostre che hai salvato, il telefono ti avvisa 3 giorni prima della chiusura. Il promemoria lo programma il telefono stesso, quindi arriva anche senza connessione.
• Condividi: manda una mostra a un'amica con un link, che si apre anche a chi non ha l'app.
• Collezioni permanenti: ci sono anche quelle, in una sezione a parte, così non coprono le mostre temporanee.

DA DOVE ARRIVANO LE INFORMAZIONI
Le schede vengono dalle pagine pubbliche di musei, gallerie e portali d'arte, e si aggiornano ogni notte. Ogni descrizione riporta il link alla fonte. Non inventiamo nulla: se il prezzo non lo sappiamo, lo scriviamo; una mostra "gratis" è gratis davvero.
Non abbiamo ancora tutte le mostre della città e stiamo aggiungendo nuove sedi. Ne manca una? Segnalacela dal Profilo, con "Suggerisci un evento".

PRIVACY
• Niente pubblicità, niente cookie, nessuno strumento di analisi o di tracciamento di terze parti.
• Mappa e lista si usano senza account.
• L'app invia dati diagnostici (crash e conteggi d'uso) legati a un codice casuale creato sul telefono, non al tuo account. Non registra cosa cerchi né dove sei. Puoi disattivarli quando vuoi dalla pagina Privacy.
• La posizione serve solo quando tocchi "Vicino a me" o "trova la mia posizione", e non viene salvata.

ArtBeat è gratuita e non ha acquisti in-app.
Scrivici: artbeatmilano@proton.me
```

#### EN

```
ArtBeat shows you which exhibitions are open in Milan and where: on a map or in a list, with dates, the price when we know it, and how many days are left before a show closes.

It's for people who live, study or spend a few days in Milan and want to decide quickly what to see, without checking ten museum websites.

WHAT YOU CAN DO
• Map: every show pinned to its museum, foundation or gallery. Filter by medium, or show free-entry shows only.
• Discover: what's open today, this week or this month. Search by title, filter by medium, browse venues.
• Near me: shows within 5 km, closest first.
• Show page: dates, price, venue, directions, and a ticket link when there is one. If a show closes within a month, you see how many days are left.
• Save: keep the shows you don't want to miss and the places you love. Saving needs a free account (email or Google).
• Reminders: for shows you've saved, your phone reminds you 3 days before they close. The phone schedules the reminder itself, so it arrives even without a connection.
• Share: send a show to a friend as a link that opens even if they don't have the app.
• Permanent collections: included too, in their own section, so they don't crowd out the temporary shows.

WHERE THE LISTINGS COME FROM
Listings come from the public pages of museums, galleries and art portals and are refreshed every night. Every description links to its source. We don't make things up: if we don't know the price, we say so, and "free" means free.
We don't have every show in the city yet and are adding venues. Missing one? Tell us from Profile with "Suggest an event".

PRIVACY
• No ads, no cookies, no third-party analytics or tracking tools.
• The map and list work without an account.
• The app sends diagnostics (crash reports and usage counts) under a random ID created on your phone, not your account. It never records what you search for or where you are. You can switch them off at any time on the Privacy page.
• Your location is used only when you tap "Near me" or "locate me", and is not stored.

ArtBeat is free, with no in-app purchases.
Contact: artbeatmilano@proton.me
```

Checks against the code (so a reviewer can verify each line):
- Map filters, art form and "Free entry only": `MapPage.tsx` (Filters
  sheet, `freeOnly`).
- Today / This week / This month, search by title, Venues tab, Permanent
  collections chip: `DiscoverPage.tsx`.
- Near me within 5 km, closest first: `DiscoverPage.tsx` `toggleNearMe`
  (`radius: '5'`).
- Closing label only within 30 days: `format.ts` `closingLabel`
  (`days <= 30`).
- Directions (Google Maps) and the ticket link: `ExhibitionDetailPage.tsx`.
- Saving requires sign-in: `SaveButton` `onUnauthenticated` sends you to
  `/login`. R41 (login-free saving) isn't built. If it ships first, change
  the "Save" line.
- Reminders 3 days before closing, at 10:00, scheduled on the device:
  `reminders.ts` (`LEAD_DAYS = 3`, `FIRE_HOUR = 10`). This is native only;
  the web gets an .ics file instead.
- Nightly refresh: `refresh-data.yml`. Source link: "Source:" in
  `ExhibitionDetailPage.tsx`.
- Suggest an event: `ProfilePage.tsx`. Diagnostics and opt-out: `telemetry.ts`
  and the privacy page.
- "Free means free": `format.ts` `admissionLabel` / `noTicketLinkNote`
  (unknown is never shown as free).

### Screenshot captions (phone, 5 to 8)

One caption per screenshot, shown above the screen in the image. Keep each
to two lines on a 1080x1920 frame (roughly ≤40 characters a line).

| # | Screen to capture | IT | EN | Feature in code |
|---|---|---|---|---|
| 1 | Map with pins, Milan centre | Le mostre aperte a Milano, sulla mappa | The shows on in Milan, on one map | `MapPage.tsx` |
| 2 | Discover, "This week" selected | Oggi, questa settimana, questo mese | Today, this week, this month | `DiscoverPage.tsx` `DATE_FILTERS` |
| 3 | Exhibition detail with the amber "closes in N days" label | Sai sempre quanti giorni restano | Always know how many days are left | `format.ts` `closingLabel` |
| 4 | Discover with Near me on, distances visible | Vicino a te: entro 5 km, dalla più vicina | Near you: within 5 km, closest first | `toggleNearMe` |
| 5 | Favorites list with bookmarked shows | Salva quelle da non perdere | Save the ones you can't miss | `FavoritesPage.tsx`, `SaveButton` |
| 6 | Android notification "Closes in 3 days at …" | Un promemoria 3 giorni prima che chiuda | A reminder 3 days before it closes | `reminders.ts` |
| 7 | Share sheet open on a show (WhatsApp visible) | Mandala a chi viene con te | Send it to whoever's coming with you | `handleShare` |
| 8 (optional) | Map Filters sheet, "Free entry only" on | Solo ingresso libero, con un tocco | Free entry only, in one tap | `MapPage.tsx` `freeOnly` |

Screenshot notes:
- **Language:** until R14/R40 ship, the app UI is English. Italian captions
  over English screens look like a mistake and may count as a misleading
  listing. Either capture the it-IT screenshots after R14 and R40, or use the
  English screenshots in both listings and say so in the IT description.
  This is an open question for the CEO.
- **#8 is optional** because only about 3 shows are currently marked free
  (API, 2026-12-13), so the screen would look empty. Use it only if it shows
  several results on the day.
- **#6 can't be faked:** capture a real notification on a device. Set a
  bookmark on a show that closes within 3 days. `fireDateFor` then fires
  about 1 hour later.
- **Use real data, no mock-ups.** Use shows with a clear image licence, or
  shows without images (gradient placeholder). Venue images are hotlinked
  from venue sites, and legal-privacy hasn't cleared reusing them in
  marketing.
- **Not shown on purpose:** offline (web only), opening hours / "Open now"
  (not displayed; never guessed), "This weekend" and "Closing soon" chips
  (R12, not built), places and galleries without shows (R25, not built).

### Store settings (Play)

| Setting | Proposal | Note |
|---|---|---|
| App or game | App | |
| Category | **Events** | Alternatives: Travel & Local (visitors) or Art & Design. Events matches "what's on". Open question for the CEO. |
| Tags | Events, Museums, Art, Travel guides (pick from Play's list) | |
| Contains ads | No | No ad SDK in `client/package.json`; privacy page says so |
| In-app purchases | None | |
| Contact email | artbeatmilano@proton.me | `lib/privacy.ts` |
| Website | https://artbeat.pages.dev | Only once R3b/R16 confirm it's live |
| Privacy policy URL | https://artbeat.pages.dev/privacy | Same condition. The page is English only until R40. See questions for legal-privacy. |
| Default language | it-IT | en added as a translation (written, not machine-translated) |

### Content rating (IARC questionnaire)

These are suggested answers. The CEO fills in the questionnaire.

- Category: Reference, News or Educational? No. It's a utility/listing app,
  so choose "All other app types".
- Violence, fear, gambling, drugs, language: No.
- **Sexuality / nudity:** the app shows images that venues publish for their
  shows, which we don't control. Classical and contemporary art can include
  non-sexual nudity. Answer truthfully that the app may show artistic nudity.
  Expect PEGI 12 / IARC 12+ rather than 3. **Flag for legal-privacy and the
  CEO:** don't answer "No" just to get a lower rating.
- User interaction / user-generated content: No. "Suggest an event" opens the
  user's own email app, and nothing is shown to other users.
- Shares location with other users: No.
- Digital purchases: No.
- Unrestricted internet access: No in-app browser. Ticket and source links
  open the system browser.

### Target audience and content (Play)

- Target age groups: **18+ and 16–17**. Don't tick anything under 13, which
  would bring in the Families policy. The privacy page says "not aimed at
  children under 14", so don't tick 13–15 either.
- Appeals to children: No.

### Data safety (Play)

Derived from `client/src/lib/telemetry.ts`, `pages/privacyContent.ts`
(checked against the code 2026-11-29, updated 2026-12-13) and
`lib/privacy.ts`. **legal-privacy must approve this table before anyone
fills in the form.**

Overview answers:
- Does your app collect or share any of the required user data types? **Yes**
  (collect). Shared: **No**. Render, Supabase and Cloudflare act as
  processors under DPAs, which Play treats as service providers, not
  "sharing".
- Is all collected data encrypted in transit? **Yes.** The production API and
  Supabase are HTTPS only. Engineer to confirm the Android build's
  `VITE_PROD_API_URL` is https.
- Do you provide a way for users to request deletion? **Yes.** In-app:
  Profile → Delete account. On the web: the same at artbeat.pages.dev/profile,
  plus the email in the privacy policy. **Play requires a web URL for
  account deletion.** Proposal: https://artbeat.pages.dev/privacy#rights,
  which explains both routes.

| Play data type | Collected? | Shared? | Ephemeral? | Required or optional | Purposes | Source in code / policy |
|---|---|---|---|---|---|---|
| Location → Precise location | Yes | No | **Flag** (see below) | Optional | App functionality | Discover "Near me" sends lat/lng once (`DiscoverPage.tsx`). The map's "locate me" stays on the device. |
| Personal info → Email address | Yes | No | No | Optional (account only) | App functionality, Account management | Account (privacy page) |
| Personal info → Name | Yes | No | No | Optional | Account management | Optional name on the account |
| Personal info → User IDs | Yes | No | No | Optional | Account management | Supabase account id |
| App activity → App interactions | Yes | No | No | Diagnostics: **flag**; saves: optional | Analytics (diagnostic events); App functionality (saves, linked to the account) | `EVENTS` allowlist in `telemetry.ts`; saves with account |
| App activity → In-app search history | **No** | | | | | Only the query *length* and result count are sent, never the text |
| App info and performance → Crash logs | Yes | No | No | **Flag** | Analytics | `reportError`, scrubbed |
| Device or other IDs | Yes | No | No | **Flag** | Analytics | Random `artbeat.installId` (crypto.randomUUID, not a hardware or ad ID) |
| Photos, contacts, files, messages, health, financial, web browsing | No | | | | | Privacy page: "No contacts or photos" |

Flags for legal-privacy, Play:
1. **Near-me location, "processed ephemerally":** we don't save it in the
   database, but it travels in the URL query
   (`/exhibitions/nearby?lat=…&lng=…`). The privacy page says hosting
   providers keep that in short-lived request logs. Does that still count as
   ephemeral? If not, answer No. A possible engineering fix is to send it in
   a POST body, but that's not my call.
2. **"Optional" for diagnostics:** they're on by default after the first-run
   notice and can be switched off. Play's "optional" means the user can
   choose. My conservative suggestion is to answer **Required**, unless
   legal-privacy says opt-out qualifies.
3. **Profile picture link:** we store a URL (from Google or entered by the
   user), not an uploaded photo. Should it be declared under Photos?
4. **Saves:** I put them under App interactions. "Other user-generated
   content" is the alternative.
5. **Android permissions vs. the form:** the manifest declares
   `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION`. Engineer to check
   that the merged manifest includes `POST_NOTIFICATIONS` (Android 13+) for
   reminders, and whether `allowWhileIdle` pulls in an exact-alarm
   permission, which has its own Play policy declaration.

---

## 3. App Store (second)

Do this only after Play is live and the store trigger holds. It needs the
Apple fee, a Mac with Xcode, and the issues below.

### Name and subtitle

See section 1: IT `ArtBeat – Mostre a Milano` (25) / `Cosa vedere questa
settimana` (28). EN `ArtBeat – Milan Exhibitions` (27) / `What to see this
week` (21).

### Promotional text (≤170)

This can change without a new review, so use it for moments (Miart, Museo
City).

| | Text | chars |
|---|---|---|
| IT | `Gratis, senza pubblicità né tracker di terze parti. Apri la mappa, scegli una mostra per oggi o per questa settimana e salvala prima che chiuda.` | 144 |
| EN | `Free, no ads and no third-party trackers. Open the map, pick a show for today or this week, and save it before it closes.` | 118 |

### Description

Reuse the Play full description above, IT and EN, unchanged. It's under
4,000, and Apple doesn't index it for search. The reminder line holds on iOS
too: `reminders.ts` uses Capacitor Local Notifications on both platforms.

### Keywords (≤100, comma-separated, no spaces)

These avoid every word already in the name and subtitle (ArtBeat, Mostre,
Milano, Cosa, vedere, questa, settimana / Milan, Exhibitions, What, see,
this, week), because Apple already indexes the name and subtitle.

| | Keywords | chars |
|---|---|---|
| IT | `arte,musei,gallerie,esposizioni,eventi,mappa,cultura,fotografia,design,pittura,scultura,gratis` | 94 |
| EN | `art,museums,galleries,exhibits,events,map,culture,free,photography,design,painting,shows,milano` | 95 |

No venue names (Brera, Triennale, Prada…): Apple guideline 2.3.7 rejects
trademarked terms in keywords.

### Screenshot captions

Same eight as Play (6.9" and 6.5" iPhone sizes). For #6, capture an iOS
notification.

### Category and age rating

- Primary: **Travel**. Secondary: **Entertainment**. Apple has no "Events"
  category. Lifestyle is the other option. Open question for the CEO.
- Age rating questionnaire: same honest answer on artistic nudity as on Play
  (likely "infrequent/mild"). No in-app web browser, no user-generated
  content, no gambling, no ads. Expect 13+ under Apple's current tiers if
  nudity is declared, 4+ otherwise. **Flag for legal-privacy.**

### App Privacy ("nutrition label")

- **Tracking: No.** There are no ad identifiers, no data broker, and no
  linking with other companies' data.

| Apple data type | Collected | Linked to the user | Used for tracking | Purposes |
|---|---|---|---|---|
| Contact Info → Email Address | Yes (account only) | Yes | No | App Functionality |
| Contact Info → Name | Yes (optional) | Yes | No | App Functionality |
| Identifiers → User ID | Yes (account only) | Yes | No | App Functionality |
| Identifiers → Device ID | Yes (random install ID) | No | No | Analytics |
| Usage Data → Product Interaction | Yes (diagnostic events) | No | No | Analytics |
| Diagnostics → Crash Data | Yes | No | No | Analytics, App Functionality |
| Location → Precise Location | **Flag** | No | No | App Functionality |
| User Content → Other User Content (saves) | **Flag** | Yes | No | App Functionality |
| Search History | No (length only) | | | |
| Photos, Contacts, Health, Financial, Browsing History, Purchases | No | | | |

Flags for legal-privacy, Apple:
1. Apple doesn't count data as "collected" when it's processed in real time
   and not retained. Near-me location isn't stored by us, but it sits in
   hosting providers' request logs. Declare it or not? My suggestion is to
   declare it as not linked, which is the safe side.
2. Do saves belong under "Other User Content" or "Product Interaction
   (linked)"?
3. Does the install ID fit "Device ID"? It's random per install, not a device
   identifier, but Apple's examples include "other device-level ID". Declaring
   it is the safe side.

### App Review risks (not copy, but they decide whether this listing ever goes live)

1. **Guideline 4.8 (login services):** the app offers "Continue with Google".
   Apple then requires an equivalent option that limits data to name and
   email and lets users hide their email, which in practice means Sign in
   with Apple. That feature doesn't exist. Either build it or remove Google
   sign-in on iOS. R41 (login-free saving) would reduce how much sign-in
   matters.
2. **Guideline 4.2 (minimum functionality):** reviewers reject thin web
   wrappers. What the native app adds is on-device closing reminders and
   location. Describe those in the review notes.
3. **Account deletion (5.1.1(v)):** in-app deletion exists (Profile →
   Delete account). Good.
4. **The city selector lists Rome** (`GET /api/cities` returns milan and
   rome, 2026-12-13). The listing talks only about Milan. A reviewer or user
   who opens Rome and finds little there is a risk on both stores.

---

## Open questions

**For the CEO**
1. **Name:** Tokyo Art Beat and NYArtBeat are established exhibition-listing
   apps in our exact category. Should legal-privacy check whether "ArtBeat"
   is safe to file in the stores, or do we pick a different store title now?
2. **Language:** the native UI is English until R14 and R40 ship. Do we hold
   the Italian listing (and Italian screenshots) until then, or launch with
   English screenshots and an Italian description?
3. **Category:** Play: Events, Travel & Local, or Art & Design? App Store:
   Travel or Lifestyle as primary? Also, do we hide Rome in the store build
   or mention it?

**For legal-privacy:** the Play flags 1 to 5 and Apple flags 1 to 3 above,
plus whether an English-only privacy policy is acceptable for an Italian
listing.

**For the engineer:** `POST_NOTIFICATIONS` and the exact-alarm permission in
the merged Android manifest, and an https production API URL in the Android
build.
