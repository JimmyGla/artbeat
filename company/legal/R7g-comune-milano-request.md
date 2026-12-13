# R7g draft: request to the Comune di Milano (not sent)

**Status:** draft, 2026-12-04. **Do not send** until the CEO approves it and
`legal-privacy` has read it. The CEO sends it from the company address.
Findings behind it: `company/coverage.md`, section "R7g: civic sources".

**Before sending (checked 2026-12-11):** merge PR #50 first, so our bot's user agent links to `https://github.com/JimmyGla/artbeat` and no longer to `artbeat.app`, which isn't ours. Fill in the sender/reply-to address the CEO chooses; it's the same decision as the privacy page contact. Re-checked 11 Dec: milanocastello.it, museodelnovecento.org, gam-milano.com and museoarcheologicomilano.it still answer 403 to ArtBeatBot. The app lists a few civic shows from other listing sites (Castello 1, GAM 2, Novecento 2, Fabbrica del Vapore 4; Archeologico none), so the email says "missing or incomplete", not "missing".

**Why:** seven Comune di Milano sites (milanocastello.it,
museodelnovecento.org, gam-milano.com, fabbricadelvapore.org,
museoarcheologicomilano.it, casamuseoboschidistefano.it, comune.milano.it)
and also yesmilano.it and the dati.comune.milano.it web pages answer
`403 Forbidden` to ArtBeatBot from the same Azure Application Gateway,
robots.txt included. No open-data set, feed or API of civic exhibitions
exists that we may use (checked 2026-12-04). We don't work around a block,
so we ask.

**To:** `c.mostre@comune.milano.it`. This is the public address of the
Comune's exhibitions office, printed on palazzorealemilano.it (fetched
2026-12-04). It is the only institutional exhibitions address we verified.
Ask them to forward it to whoever runs the museum websites and the open-data
portal (Direzione Cultura, and the Direzione Innovazione Tecnologica e
Digitale, which maintains dati.comune.milano.it according to the Comune's
organisation chart).

**If no reply in 3 weeks:** send the same text through the "contatti" form or
address shown on dati.comune.milano.it. That page is 403 to our bot, so a
person has to look it up in a browser. Only use institutional addresses, never
a named staff member's personal mailbox.

**Reply-to:** `[REPLY-TO ADDRESS]` (the CEO fills it in).

---

## Italiano

**Oggetto:** Richiesta di accesso per ArtBeatBot ai siti dei musei civici, o pubblicazione delle mostre come open data

Gentile Ufficio Mostre,

vi scriviamo da ArtBeat, una web app gratuita che raccoglie in una mappa le
mostre in corso a Milano, per aiutare residenti e visitatori a scegliere cosa
vedere. Ogni scheda riporta solo i dati essenziali (titolo, date, sede) e
rimanda sempre alla pagina ufficiale del museo.

I siti dei musei civici (Castello Sforzesco, Museo del Novecento, GAM,
Fabbrica del Vapore, Museo Archeologico, Casa Museo Boschi Di Stefano e le
pagine di Palazzo Morando su comune.milano.it) rispondono con un errore 403 al
nostro programma di raccolta, che si identifica apertamente come
`ArtBeatBot/1.0`. Il blocco riguarda anche il file robots.txt, quindi non
possiamo sapere quali pagine siano consentite. Rispettiamo il blocco e non
cerchiamo di aggirarlo.

Per questo vi chiediamo, se possibile, una di queste due cose:

1. **consentire l'accesso ad ArtBeatBot** alle sole pagine pubbliche
   "mostre in corso" dei siti dei musei civici. Le leggiamo al massimo una
   volta al giorno, con poche richieste distanziate, e seguiamo il
   robots.txt; oppure
2. **pubblicare il calendario delle mostre dei musei civici come open data**
   su dati.comune.milano.it (per esempio un file CSV o JSON con titolo, sede,
   data di inizio e di fine e link alla pagina ufficiale), con licenza
   CC BY 4.0 come gli altri dataset del portale. Sarebbe utile anche ad altri
   servizi e alle guide della città.

Oggi su ArtBeat le mostre temporanee di alcune delle sedi più visitate di
Milano, come il Castello Sforzesco e il Museo Archeologico, mancano o sono
incomplete, e ci piacerebbe indicarle correttamente, con l'attribuzione al Comune di Milano.

Se la richiesta va inoltrata a un altro ufficio (per esempio chi gestisce i
siti dei musei o il portale open data), vi saremmo grati se poteste
girargliela. Restiamo a disposizione per qualsiasi informazione: potete
rispondere a [REPLY-TO ADDRESS].

Grazie per l'attenzione e cordiali saluti,

ArtBeat

---

## English gloss (for the CEO, not to be sent)

**Subject:** Access for ArtBeatBot to the civic museum sites, or the
exhibitions published as open data

Dear Exhibitions Office,

We're ArtBeat, a free web app that maps the exhibitions currently on in
Milan so residents and visitors can choose what to see. Each listing carries
only the basic facts (title, dates, venue) and always links to the museum's
official page.

The civic museum sites (Castello Sforzesco, Museo del Novecento, GAM,
Fabbrica del Vapore, Museo Archeologico, Casa Museo Boschi Di Stefano and the
Palazzo Morando pages on comune.milano.it) return a 403 error to our
crawler, which openly identifies itself as `ArtBeatBot/1.0`. The block covers
robots.txt too, so we can't tell which pages are allowed. We respect the block
and don't try to get around it.

So we'd like to ask for one of two things:

1. **Allow ArtBeatBot** to read only the public "current exhibitions" pages of
   the civic museum sites, at most once a day, with a few spaced requests,
   following robots.txt; or
2. **Publish the civic museums' exhibition calendar as open data** on
   dati.comune.milano.it (e.g. a CSV or JSON with title, venue, start and end
   date and a link to the official page), under CC BY 4.0 like the portal's
   other datasets. It would help other services and city guides too.

ArtBeat's listings of temporary shows at some of Milan's busiest venues, such
as the Castello Sforzesco and the Museo Archeologico, are missing or
incomplete, and we'd like to list them correctly, credited to the Comune di Milano.

If this should go to another office (whoever runs the museum sites or the
open-data portal), we'd be grateful if you could forward it. You can reply to
[REPLY-TO ADDRESS].

Thank you, and kind regards,

ArtBeat
