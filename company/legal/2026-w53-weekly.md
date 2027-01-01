# Legal and privacy, week 53

`legal-privacy`, Fri 1 Jan 2027. Not a lawyer's opinion.

**Verdict:** one live risk, the false prices (R67), and it reaches further than
the inbox says. It affects tomorrow's story and the email to the Comune.
Nothing new on personal data, cookies, scraping or the app stores.

**How this was checked:** no shell this session, so no `git log` or diffs. I
used the local files, the GitHub API (PR list, files in #72, recent pushes) and
the live API, all read through a summarising fetch tool. The only pushes seen
since 25 Dec are to the w52 and w53 company branches. No venue site was visited.

## 1. False prices (R67): live, and not only on arte.it

- **An official-source show is affected too.** Carlo Maria Mariani comes from
  palazzocitterio.org, opened on 9 Oct and shows 9 €. Web search results give
  12 €, or 8 € reduced (not checked on the museum's site). The inbox describes
  the bug as arte.it only.
- **A false "free" is possible.** The same fallback in
  `server/scripts/scrapeEvents.ts` (lines 303 to 315) can search the whole page
  for "gratuito" or "ingresso libero". Paolo Tilche (Triennale) is stored as
  `FREE` and also with a price of 21 €. I don't know which is right.
- **"Price = opening day" misses some cases.** Tilche opened on 11 Dec, so that
  test does not catch its 21 €.

**Why it matters:** people may choose a show, or turn up, on a wrong price, and
museums may complain. Whether consumer law applies to a free app is a question
for a lawyer. Fixing the bug is cheaper than asking.

**Action (engineer, in R67):**
- Cover every scraped source, not only arte.it.
- Apply the same rule to "free" as to prices: only when the source states it.
- Have the one-off clear also reset scraped `FREE` rows, and any row that is
  `FREE` with a price.
- The app already shows "Price not listed" when admission is unknown, so no new
  wording is needed.

**Action (CEO):** merge #66. R67 cannot start until a code PR merges.

## 2. Outreach drafts

| Draft | View |
|---|---|
| Story 2, Sat 2 Jan (`w53-stories.md`) | **Change before posting.** It links to the Mariani page, which shows 9 €, and does not say the app's prices are wrong. Replace "Orari e prezzi sul sito del museo." with the line below, or skip the story |
| r/milano and expat post, Sun 3 Jan | **Hold.** Its own rule is "not until the price fix is live", and the fix has not started. Mod permission is also needed |
| Story 1 (dated 30 Dec) | If it went out with the show link, that page says 2 € while the story says free entry. Correct it if anyone asks |
| Personal messages | OK. They say some prices are wrong |
| Gallery emails, from 7 Jan (`outreach/galleries.md`) | **Fix one claim.** They say the listing is based on the gallery's own site. For shows taken from arte.it that is untrue: write "dalle informazioni pubblicate su arte.it" / "on the information published on arte.it". Send after R67 |

Replacement line for story 2:

> IT: Orari e prezzi sul sito del museo: alcuni prezzi nell'app sono sbagliati, li stiamo correggendo.
>
> EN: Hours and prices are on the museum's site: some prices in the app are wrong, and we're fixing them.

## 3. Email to the Comune (R7g): wait for R67

New reason to wait: we would be asking the Comune for access while showing wrong
prices at its own venues. Mattia Preti at Palazzo Marino shows 2 €; growth's
notes say press reports free entry. The sentence flagged in week 52 is also
still uncorrected in the draft. The Art Around email (R7f) is not affected.

## Checked, nothing new

- **R62 (first visits):** not built. The roadmap now has the safe version
  (`app_opened` after the notice). It waits for the CEO's yes.
- **`crawl-places.yml`, `snapshot-pages.yml`:** not built. The week 52
  conditions are in the R59a, R63 and R66 rows. They still apply.
- **Scrape sources:** none added.

## Risk table

| Area | Risk | Likelihood | Impact | Action | Owner |
|---|---|---|---|---|---|
| Prices in the app | False price shown to visitors | Certain today | Medium | Merge #66, then R67 for all sources | CEO, engineer |
| "Free" label | Paid show shown as free | Possible, one suspect row | Medium | Same rule and clear-out in R67 | engineer |
| Story 2 | We promote a page with a wrong price | Certain if posted as is | Low to medium | Add the line above or skip | CEO |
| Community post | Public post sends people to wrong prices | Certain if posted before the fix | Medium | Hold until R67 is live | CEO |
| R7g email | Comune finds wrong prices at its own venues | Medium if sent now | Medium | Send after R67, with the sentence corrected | CEO |
| Gallery emails | Untrue statement about where the data came from | Certain for arte.it listings | Low | Name the real source | growth |
