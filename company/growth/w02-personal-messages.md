# 4-10 January, action 1: telemetry check, then 5 personal messages

_Drafted Fri 1 Jan 2027 by growth. Drafts only; the CEO sends. Replaces `w53-personal-messages.md`._

**Audience:** 5 people you know who live in Milan and like art without following the scene.
**Message:** one show worth seeing before it closes, and one question about the app.
**Where it goes:** WhatsApp, one by one, from your own number, Mon 4 or Tue 5 Jan. No broadcast list.
**Can go before the price fix (R67):** yes. This show's page says "Prezzo non indicato", so it shows no false price. Other shows in the app still do, and the message says so. Once the fix is live, delete the last sentence.

## Steps

1. **Telemetry check.** Run `npm run telemetry:report -- 7` in `server/` and note "Distinct installs". Open https://artbeat.pages.dev on a phone or browser that has never used it, accept the notice, search once, and run the report again. If the number doesn't go up, tell the team. Send the messages anyway and count replies by hand.
2. **Show check.** Confirm the last day (12 January) on the [Ambrosiana's page](https://www.ambrosiana.it/events/pinacoteca-ambrosiana-il-segno-di-san-francesco-immagini-di-una-vita/). That date comes from our nightly read of their site; I couldn't open the page from here. One listing says the museum is closed on Wednesdays, so don't suggest it for 6 January.
3. **Preview check.** Paste the link into a chat with yourself, then send the 5 messages.

## Italiano

Ciao [NOME], buon anno! All'Ambrosiana c'è una mostra su San Francesco, fino al 12 gennaio: https://artbeat.pages.dev/e/7c24a3eb-6a5d-4bd7-9bb1-09e5d5704c2b

Il link è di ArtBeat, la mappa gratuita delle mostre di Milano che ho fatto io. Si usa dal browser, senza account. Mi dai una mano? Prova a scegliere una mostra per questo weekend e dimmi dove ti blocchi o cosa manca.

Per orari e prezzi guarda il sito del museo: molti prezzi nell'app per ora sono sbagliati.

## English

Hi [NAME], happy new year! The Ambrosiana has a show about Saint Francis, on until 12 January: https://artbeat.pages.dev/e/7c24a3eb-6a5d-4bd7-9bb1-09e5d5704c2b

The link is from ArtBeat, a free map of Milan's exhibitions that I built. It runs in your browser, no account needed. Could you help me out? Try picking a show for this weekend and tell me where you get stuck or what's missing.

Check the museum's site for hours and prices: many prices in the app are wrong at the moment.

## How we'll know it worked

- By hand: replies out of 5, and problems reported. Goal: 3 replies by Sun 10 Jan.
- From the analyst: change in "Distinct installs" between the reading after your test and Mon 11 Jan. It undercounts, because people who don't accept the notice send nothing.
