# R7a / R7b: Grande Brera sites and Pinacoteca Ambrosiana

`legal-privacy`, 2026-12-11. Not a lawyer's opinion. Based on the notes the
engineer recorded in `server/scripts/sources.ts` (robots/legal pages read
2026-12-04). I could NOT re-fetch the sites: WebFetch cannot reach
www.ambrosiana.it from this session (host outside the allowed network list).
Re-verify robots.txt and terms by hand before launch if you want certainty.

## Verdict: OK to run, images off, titles/dates/short excerpt only

| Source | robots.txt (per notes) | Terms (per notes) | What we copy | Verdict |
|---|---|---|---|---|
| pinacotecabrera.org | Yoast, allow all | Note legali: links need no permission; images, logos, third-party content not reproducible without consent; nothing on automated access | title, dates, og:description excerpt, link | OK. `skipImage` stays on. |
| palazzocitterio.org | allow all | No legal page; image-request form | same | OK. `skipImage` stays on. |
| bibliotecabraidense.org | allow all | No legal page | same | OK. `skipImage` stays on. |
| ambrosiana.it | allow all except `/wp-content/immagini-opere/`; footer forbids use of content to train generative AI | none read | title, dates, short excerpt, link | OK for facts. Images: see below. |

## Action for the engineer

- Ambrosiana has no `skipImage`. Its og:image would be stored and hotlinked
  (and put in share-link previews). Its robots.txt excludes an artwork-image
  folder, which signals image sensitivity. Add `skipImage: true` until the
  data-editor asks the museum for permission. Cheapest safe option.
- We do not train AI on any of it, so the footer clause is not triggered.
  Keep descriptions at the 320-character excerpt cap, with a "Source" link.

## Optional ask (CEO, low priority)

A short email to each press office ("we list your shows with a link back;
may we show your press image?") would unlock images later. Not needed for launch.

## Risks

| Area | Risk | Likelihood | Impact | Action | Owner |
|---|---|---|---|---|---|
| Scraping Ambrosiana | Image reuse against site's stated sensitivity | Low to medium | Low to medium (takedown) | `skipImage: true` | engineer |
| Scraping Brera group | Images without consent | Low (already skipped) | Medium | Keep `skipImage` | engineer |
| Scraping Ambrosiana | AI-use clause | Very low | Low | Nothing: we do not train AI | none |
