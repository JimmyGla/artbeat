/**
 * The privacy policy's words, kept apart from its layout.
 *
 * All copy lives here as plain strings; the Italian version (R14),
 * `privacyIt`, is a second object of the same shape, sentence for sentence.
 * Change both in the same PR — privacyPage.test.tsx checks they keep the
 * same sections, placeholders and telemetry event names.
 * `{controller}`, `{email}`, `{renderRegion}` and `{supabaseRegion}` are
 * filled in at render time from lib/privacy.ts.
 *
 * Every statement here was checked against the code on 2026-11-29. If you
 * change what the app collects or stores, change this file in the same PR —
 * privacyPage.test.ts fails when a telemetry event is missing from it.
 */

export type PrivacyBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[] }
  /** Two-column rows: what, then why / where. */
  | { kind: 'rows'; rows: [string, string][] }
  | { kind: 'link'; label: string; href: string }

export interface PrivacySection {
  id:      string
  heading: string
  blocks:  PrivacyBlock[]
}

export interface PrivacyCopy {
  title:            string
  lastUpdated:      string
  back:             string
  diagnosticsLabel: string
  diagnosticsHint:  string
  sections:         PrivacySection[]
}

export const privacyEn: PrivacyCopy = {
  title:            'Privacy',
  lastUpdated:      'Last updated',
  back:             'Back',
  diagnosticsLabel: 'Send diagnostics',
  diagnosticsHint:  'Crash reports and usage counts. Switch off at any time.',

  sections: [
    {
      id: 'summary',
      heading: 'In short',
      blocks: [
        { kind: 'list', items: [
          'ArtBeat uses no cookies, no ads and no third-party analytics or advertising tools.',
          'You can use the map without an account. If you create one, we keep your email and what you save.',
          'We collect diagnostics (crash reports and usage counts) under a random ID made on your device, not your account. They start only after the app has shown you a short notice about them, and you can switch them off below.',
          'We never record what you search for, where you are, or which shows you save, in our diagnostics.',
          'We do not sell or share your data for marketing.',
        ] },
      ],
    },

    {
      id: 'who',
      heading: 'Who we are',
      blocks: [
        { kind: 'p', text: 'ArtBeat is a free map of art exhibitions in Milan. The data controller responsible for your data is {controller}.' },
        { kind: 'p', text: 'Contact for anything about privacy: {email}.' },
      ],
    },

    {
      id: 'collect',
      heading: 'What we collect and why',
      blocks: [
        { kind: 'p', text: 'Diagnostics — from everyone who has not switched them off. Nothing is sent, and no diagnostics ID is created, until the app has shown you a short notice about diagnostics on first launch; that notice has a "Turn off" button. Why: to find crashes and to learn which features are used and whether people come back, so we can fix and improve the app. Legal basis: our legitimate interest (GDPR Art. 6(1)(f)); you can object at any time with the switch below.' },
        { kind: 'list', items: [
          'Every report carries: a random install ID created on your device (not your account, not a hardware ID), the platform (web, iOS or Android), the app version, and the time.',
          'Crash reports add the error type, its message and a technical trace. Email addresses, sign-in tokens, passwords and the query part of web addresses are removed on your device and again on our server.',
          'Usage counts come from the fixed list of events the app may send: app opened (app_opened), exhibition viewed (exhibition_viewed), venue viewed (venue_viewed), search made (search_performed — only the length of the search and the number of results, never the words), filter applied (filter_applied), "Near me" used (near_me_used — only the number of results, never your position), saved or unsaved (saved_added, saved_removed — only whether it was a heart or a bookmark and whether it was a venue or a show, never which one), share opened (share_opened), reminders turned on (reminders_enabled — how many were scheduled), and external link opened (external_link_opened).',
        ] },

        { kind: 'p', text: 'Your account — only if you create one. Why: to give you an account and keep your saves across devices. Legal basis: providing the service you asked for (Art. 6(1)(b)).' },
        { kind: 'list', items: [
          'Email address, name (optional), a profile picture link (from Google if you sign in with Google, or one you enter), how you sign in (email or Google), and when the account was created and last updated.',
          'Your password goes to our sign-in provider, Supabase, which stores it in hashed form. We do not store it.',
        ] },

        { kind: 'p', text: 'What you save — only with an account. Hearts on venues and permanent collections, bookmarks on temporary shows, the date of each, an optional reminder time, and when you last looked at news from venues you follow. Legal basis: providing the service (Art. 6(1)(b)).' },

        { kind: 'p', text: 'Your location — only when you tap a "locate me" or "Near me" button, after your device asks your permission.' },
        { kind: 'list', items: [
          'On the map, your position stays on your device and is only used to centre the map.',
          'In Discover, "Near me" sends your position to our server once to find exhibitions within 5 km. It is used to answer that request and is not saved in our database.',
          'Like any web service, our hosting providers keep standard short-lived request logs (IP address and the address requested). For a "Near me" request, that address includes the approximate position sent.',
        ] },

        { kind: 'p', text: 'Closing reminders — in the iOS and Android apps, if you turn them on. They are scheduled by your phone itself; the show title and venue stay on your device.' },

        { kind: 'p', text: 'Your IP address — every internet request reveals it. Our server keeps it in memory for about a minute to stop floods of diagnostic reports, and never writes it to our database. Our hosting providers also process it to deliver the app.' },

        { kind: 'p', text: '"Suggest an event" opens your own email app. Anything you send that way is an ordinary email to us.' },
      ],
    },

    {
      id: 'not-collected',
      heading: 'What we do not collect',
      blocks: [
        { kind: 'list', items: [
          'No cookies of any kind.',
          'No advertising, no third-party analytics, no tracking pixels, no fingerprinting.',
          'No search text, no location history, no contacts or photos.',
          'Nothing in our diagnostics that links to your account.',
        ] },
      ],
    },

    {
      id: 'device',
      heading: 'What is stored on your device',
      blocks: [
        { kind: 'p', text: 'We do not use cookies. The app keeps a few items in your browser\'s or phone\'s storage, only so that it works:' },
        { kind: 'rows', rows: [
          ['artbeat.installId', 'The random diagnostics ID. Created only while diagnostics are on, and deleted when you switch them off.'],
          ['artbeat.telemetryOptOut', 'Remembers that you switched diagnostics off.'],
          ['artbeat.noticeSeen', 'Remembers that the diagnostics notice was shown, so it is not shown again.'],
          ['artbeat_token', 'Keeps you signed in. Removed when you sign out.'],
          ['sb-…-auth-token', 'Sign-in session kept by Supabase, our sign-in provider. Removed when you sign out.'],
          ['artbeat_city', 'The city you chose.'],
          ['artbeat.lang', 'The language you chose, or, if you had not chosen one, the language of a shared link you opened (Italian or English).'],
          ['Offline copy (web only)', 'The app\'s own files and the last public lists of cities, exhibitions, venues and art forms, so the map opens offline or while our server starts up. Public show data only — nothing about you, your account or your location.'],
        ] },
        { kind: 'p', text: 'You can remove them all by clearing this site\'s data in your browser, or by uninstalling the app.' },
      ],
    },

    {
      id: 'where',
      heading: 'Where your data is stored, and who else is involved',
      blocks: [
        { kind: 'rows', rows: [
          ['Render', 'Runs our server (API). Region: {renderRegion}.'],
          ['Supabase', 'Our database and sign-in service. Region: {supabaseRegion}.'],
          ['Cloudflare', 'The web app is served by Cloudflare Pages (web only).'],
          ['OpenStreetMap', 'Your device loads map images directly from OpenStreetMap\'s tile servers, which see your IP address and the area of the map you view.'],
          ['Venue websites', 'Exhibition pictures load directly from the museums\' and galleries\' own websites, which see your IP address.'],
          ['Google', 'Only if you choose "Sign in with Google", and only if you tap "Directions", which opens Google Maps.'],
        ] },
        { kind: 'p', text: 'Links you tap to tickets or venue websites open those sites, which have their own privacy policies.' },
        { kind: 'p', text: 'When your device loads map images or exhibition pictures from these sites, the app tells them only that the request comes from ArtBeat, not which page you are viewing.' },
        { kind: 'p', text: 'Render, Supabase and Cloudflare act as our processors: they handle data only on our instructions, under data processing agreements.' },
        { kind: 'p', text: 'Some of these providers are based in, or process data in, the USA. Where that happens, the transfer relies on the European Commission\'s Standard Contractual Clauses and/or the provider\'s certification under the EU-US Data Privacy Framework, as set out in each provider\'s data processing agreement.' },
      ],
    },

    {
      id: 'retention',
      heading: 'How long we keep it',
      blocks: [
        { kind: 'list', items: [
          'Diagnostics: deleted automatically each night once they are older than 90 days. They are not linked to your account, so deleting your account does not delete them early.',
          'Account and saves: until you delete your account. "Delete account" in Profile removes your sign-in, profile and saves straight away.',
          'Location: not kept.',
          'Items on your device: until you sign out, clear the site\'s data, or uninstall.',
        ] },
      ],
    },

    {
      id: 'rights',
      heading: 'Your rights',
      blocks: [
        { kind: 'p', text: 'Under the GDPR you can ask to see your data, correct it, delete it, take a copy of it, limit how we use it, or object to how we use it.' },
        { kind: 'list', items: [
          'Correct: Profile → Edit profile.',
          'Delete: Profile → Delete account.',
          'Object to diagnostics: use the switch on this page. Switching off also deletes the diagnostics ID from your device.',
          'Anything else: email {email}. We reply within one month.',
        ] },
        { kind: 'p', text: 'Diagnostics carry no name or account, so we usually cannot tell which reports are yours.' },
        { kind: 'p', text: 'You can also complain to the Italian data protection authority, the Garante per la protezione dei dati personali.' },
        { kind: 'link', label: 'garanteprivacy.it', href: 'https://www.garanteprivacy.it' },
      ],
    },

    {
      id: 'content-sources',
      heading: 'Content from other websites',
      blocks: [
        { kind: 'p', text: 'Most listings come from public exhibition pages on other websites, which our listings tool (it identifies itself as "ArtBeatBot") visits once a night. From each page we keep the facts — title, dates, venue, price, links — and at most a short opening excerpt of its description (up to 320 characters). We read the rest of the text only to work out the art form, and do not store it.' },
        { kind: 'p', text: 'Every excerpt is shown with a "Source" link to the page it came from.' },
        { kind: 'p', text: 'If you run one of these websites or own rights in its text and want an excerpt, a listing or a picture removed, or want our tool to stop visiting your site, email {email}.' },
      ],
    },

    {
      id: 'children',
      heading: 'Children',
      blocks: [
        { kind: 'p', text: 'ArtBeat is not aimed at children under 14.' },
      ],
    },

    {
      id: 'changes',
      heading: 'Changes',
      blocks: [
        { kind: 'p', text: 'If this policy changes, we update it here and change the date at the top.' },
      ],
    },
  ],
}

/**
 * The Italian policy. It must say exactly what the English says: no
 * softening, no additions. Names of buttons are the Italian UI's own.
 * GDPR terms follow Italian usage (titolare del trattamento, legittimo
 * interesse, responsabili del trattamento, Clausole Contrattuali Standard).
 * Telemetry event names are code identifiers and stay as they are.
 */
export const privacyIt: PrivacyCopy = {
  title:            'Privacy',
  lastUpdated:      'Ultimo aggiornamento',
  back:             'Indietro',
  diagnosticsLabel: 'Invia dati diagnostici',
  diagnosticsHint:  "Segnalazioni di errori e conteggi d'uso. Puoi disattivarli in qualsiasi momento.",

  sections: [
    {
      id: 'summary',
      heading: 'In breve',
      blocks: [
        { kind: 'list', items: [
          'ArtBeat non usa cookie, pubblicità né strumenti di analisi o pubblicitari di terze parti.',
          "Puoi usare la mappa senza un account. Se ne crei uno, conserviamo la tua email e ciò che salvi.",
          "Raccogliamo dati diagnostici (segnalazioni di errori e conteggi d'uso) associati a un identificativo casuale creato sul tuo dispositivo, non al tuo account. La raccolta inizia solo dopo che l'app ti ha mostrato un breve avviso al riguardo, e puoi disattivarla qui sotto.",
          'Nei dati diagnostici non registriamo mai cosa cerchi, dove ti trovi o quali mostre salvi.',
          'Non vendiamo né condividiamo i tuoi dati per finalità di marketing.',
        ] },
      ],
    },

    {
      id: 'who',
      heading: 'Chi siamo',
      blocks: [
        { kind: 'p', text: 'ArtBeat è una mappa gratuita delle mostre d\'arte a Milano. Il titolare del trattamento dei tuoi dati è {controller}.' },
        { kind: 'p', text: 'Contatto per qualsiasi questione relativa alla privacy: {email}.' },
      ],
    },

    {
      id: 'collect',
      heading: 'Quali dati raccogliamo e perché',
      blocks: [
        { kind: 'p', text: 'Dati diagnostici: da chiunque non li abbia disattivati. Non viene inviato nulla, e non viene creato alcun identificativo diagnostico, finché l\'app non ti ha mostrato, al primo avvio, un breve avviso sui dati diagnostici; l\'avviso ha un pulsante "Disattiva". Perché: per individuare gli errori e capire quali funzioni vengono usate e se le persone tornano, così da correggere e migliorare l\'app. Base giuridica: il nostro legittimo interesse (art. 6, par. 1, lett. f) GDPR); puoi opporti in qualsiasi momento con l\'interruttore qui sotto.' },
        { kind: 'list', items: [
          'Ogni segnalazione contiene: un identificativo di installazione casuale creato sul tuo dispositivo (non il tuo account, non un identificativo hardware), la piattaforma (web, iOS o Android), la versione dell\'app, la data e l\'ora.',
          'Le segnalazioni di errore aggiungono il tipo di errore, il relativo messaggio e una traccia tecnica. Indirizzi email, token di accesso, password e la parte di query degli indirizzi web vengono rimossi sul tuo dispositivo e di nuovo sul nostro server.',
          'I conteggi d\'uso provengono dall\'elenco fisso di eventi che l\'app può inviare: app aperta (app_opened), mostra visualizzata (exhibition_viewed), luogo visualizzato (venue_viewed), ricerca effettuata (search_performed — solo la lunghezza della ricerca e il numero di risultati, mai le parole), filtro applicato (filter_applied), "Vicino a me" usato (near_me_used — solo il numero di risultati, mai la tua posizione), salvato o rimosso (saved_added, saved_removed — solo se si trattava di un cuore o di un segnalibro e se era un luogo o una mostra, mai quale), condivisione aperta (share_opened), promemoria attivati (reminders_enabled — quanti ne sono stati programmati) e link esterno aperto (external_link_opened).',
        ] },

        { kind: 'p', text: 'Il tuo account: solo se ne crei uno. Perché: per fornirti un account e conservare ciò che salvi su tutti i tuoi dispositivi. Base giuridica: la fornitura del servizio che hai richiesto (art. 6, par. 1, lett. b) GDPR).' },
        { kind: 'list', items: [
          'Indirizzo email, nome (facoltativo), un link all\'immagine del profilo (da Google se accedi con Google, oppure uno che inserisci tu), il modo in cui accedi (email o Google) e la data di creazione e dell\'ultimo aggiornamento dell\'account.',
          'La tua password viene inviata al nostro fornitore del servizio di accesso, Supabase, che la conserva in forma di hash. Noi non la conserviamo.',
        ] },

        { kind: 'p', text: 'Ciò che salvi: solo con un account. I cuori sui luoghi e sulle collezioni permanenti, i segnalibri sulle mostre temporanee, la data di ciascuno, un eventuale orario di promemoria e l\'ultima volta che hai guardato le novità dei luoghi che segui. Base giuridica: la fornitura del servizio (art. 6, par. 1, lett. b) GDPR).' },

        { kind: 'p', text: 'La tua posizione: solo quando tocchi un pulsante per localizzarti o "Vicino a me", dopo che il tuo dispositivo ti ha chiesto il permesso.' },
        { kind: 'list', items: [
          'Sulla mappa, la tua posizione resta sul tuo dispositivo e serve solo a centrare la mappa.',
          'In Esplora, "Vicino a me" invia una volta la tua posizione al nostro server per trovare le mostre entro 5 km. Viene usata per rispondere a quella richiesta e non viene salvata nel nostro database.',
          'Come per qualsiasi servizio web, i nostri fornitori di hosting conservano i normali log delle richieste per un breve periodo (indirizzo IP e indirizzo richiesto). Per una richiesta "Vicino a me", quell\'indirizzo include la posizione approssimativa inviata.',
        ] },

        { kind: 'p', text: 'Promemoria di chiusura: nelle app iOS e Android, se li attivi. Li programma il tuo telefono stesso; il titolo della mostra e il luogo restano sul tuo dispositivo.' },

        { kind: 'p', text: 'Il tuo indirizzo IP: ogni richiesta su internet lo rivela. Il nostro server lo tiene in memoria per circa un minuto per bloccare raffiche di segnalazioni diagnostiche, e non lo scrive mai nel nostro database. Anche i nostri fornitori di hosting lo trattano per fornirti l\'app.' },

        { kind: 'p', text: '"Suggerisci un evento" apre la tua app di posta. Qualsiasi cosa ci invii in questo modo è una normale email.' },
      ],
    },

    {
      id: 'not-collected',
      heading: 'Quali dati non raccogliamo',
      blocks: [
        { kind: 'list', items: [
          'Nessun cookie di alcun tipo.',
          'Nessuna pubblicità, nessuno strumento di analisi di terze parti, nessun pixel di tracciamento, nessun fingerprinting.',
          'Nessun testo delle ricerche, nessuno storico delle posizioni, nessun contatto o foto.',
          'Nei nostri dati diagnostici non c\'è nulla che li colleghi al tuo account.',
        ] },
      ],
    },

    {
      id: 'device',
      heading: 'Cosa viene memorizzato sul tuo dispositivo',
      blocks: [
        { kind: 'p', text: 'Non usiamo cookie. L\'app conserva alcuni elementi nella memoria del tuo browser o del tuo telefono, solo per poter funzionare:' },
        { kind: 'rows', rows: [
          ['artbeat.installId', 'L\'identificativo diagnostico casuale. Viene creato solo mentre i dati diagnostici sono attivi, e cancellato quando li disattivi.'],
          ['artbeat.telemetryOptOut', 'Ricorda che hai disattivato i dati diagnostici.'],
          ['artbeat.noticeSeen', 'Ricorda che l\'avviso sui dati diagnostici è stato mostrato, così da non mostrarlo di nuovo.'],
          ['artbeat_token', 'Ti mantiene connesso. Viene rimosso quando esci.'],
          ['sb-…-auth-token', 'Sessione di accesso conservata da Supabase, il nostro fornitore del servizio di accesso. Viene rimossa quando esci.'],
          ['artbeat_city', 'La città che hai scelto.'],
          ['artbeat.lang', 'La lingua che hai scelto o, se non ne avevi scelta una, quella di un link condiviso che hai aperto (italiano o inglese).'],
          ['Copia offline (solo web)', 'I file dell\'app e gli ultimi elenchi pubblici di città, mostre, luoghi e discipline artistiche, così che la mappa si apra offline o mentre il nostro server si avvia. Solo dati pubblici sulle mostre: niente su di te, sul tuo account o sulla tua posizione.'],
        ] },
        { kind: 'p', text: 'Puoi rimuoverli tutti cancellando i dati di questo sito nel tuo browser, oppure disinstallando l\'app.' },
      ],
    },

    {
      id: 'where',
      heading: 'Dove sono conservati i tuoi dati e chi altro è coinvolto',
      blocks: [
        { kind: 'rows', rows: [
          ['Render', 'Fa funzionare il nostro server (API). Regione: {renderRegion}.'],
          ['Supabase', 'Il nostro database e servizio di accesso. Regione: {supabaseRegion}.'],
          ['Cloudflare', 'L\'app web è servita da Cloudflare Pages (solo web).'],
          ['OpenStreetMap', 'Il tuo dispositivo carica le immagini della mappa direttamente dai server di OpenStreetMap, che vedono il tuo indirizzo IP e la zona della mappa che stai guardando.'],
          ['Siti dei luoghi espositivi', 'Le immagini delle mostre vengono caricate direttamente dai siti dei musei e delle gallerie, che vedono il tuo indirizzo IP.'],
          ['Google', 'Solo se scegli "Continua con Google", e solo se tocchi "Indicazioni stradali", che apre Google Maps.'],
        ] },
        { kind: 'p', text: 'I link che tocchi verso biglietterie o siti dei luoghi aprono quei siti, che hanno le proprie informative sulla privacy.' },
        { kind: 'p', text: 'Quando il tuo dispositivo carica immagini della mappa o delle mostre da questi siti, l\'app comunica loro solo che la richiesta proviene da ArtBeat, non quale pagina stai guardando.' },
        { kind: 'p', text: 'Render, Supabase e Cloudflare agiscono come nostri responsabili del trattamento: trattano i dati solo secondo le nostre istruzioni, in base ad accordi sul trattamento dei dati.' },
        { kind: 'p', text: 'Alcuni di questi fornitori hanno sede negli Stati Uniti o vi trattano dati. In tal caso, il trasferimento si basa sulle Clausole Contrattuali Standard della Commissione europea e/o sulla certificazione del fornitore nell\'ambito dell\'EU-US Data Privacy Framework, come previsto dall\'accordo sul trattamento dei dati di ciascun fornitore.' },
      ],
    },

    {
      id: 'retention',
      heading: 'Per quanto tempo li conserviamo',
      blocks: [
        { kind: 'list', items: [
          'Dati diagnostici: cancellati automaticamente ogni notte quando hanno più di 90 giorni. Non sono collegati al tuo account, quindi eliminare l\'account non li cancella prima.',
          'Account e salvataggi: finché non elimini il tuo account. "Elimina account" nel Profilo rimuove subito il tuo accesso, il profilo e i salvataggi.',
          'Posizione: non conservata.',
          'Elementi sul tuo dispositivo: finché non esci, non cancelli i dati del sito o non disinstalli l\'app.',
        ] },
      ],
    },

    {
      id: 'rights',
      heading: 'I tuoi diritti',
      blocks: [
        { kind: 'p', text: 'In base al GDPR puoi chiedere di accedere ai tuoi dati, rettificarli, cancellarli, riceverne una copia, limitarne il trattamento od opporti al trattamento.' },
        { kind: 'list', items: [
          'Rettifica: Profilo → Modifica profilo.',
          'Cancellazione: Profilo → Elimina account.',
          'Opposizione ai dati diagnostici: usa l\'interruttore in questa pagina. Disattivandoli cancelli anche l\'identificativo diagnostico dal tuo dispositivo.',
          'Per qualsiasi altra richiesta: scrivi a {email}. Rispondiamo entro un mese.',
        ] },
        { kind: 'p', text: 'I dati diagnostici non contengono nomi né account, quindi di solito non possiamo sapere quali segnalazioni sono tue.' },
        { kind: 'p', text: 'Puoi anche proporre reclamo all\'autorità italiana per la protezione dei dati, il Garante per la protezione dei dati personali.' },
        { kind: 'link', label: 'garanteprivacy.it', href: 'https://www.garanteprivacy.it' },
      ],
    },

    {
      id: 'content-sources',
      heading: 'Contenuti da altri siti web',
      blocks: [
        { kind: 'p', text: 'La maggior parte delle schede proviene da pagine pubbliche di mostre su altri siti web, che il nostro strumento di raccolta delle schede (si identifica come "ArtBeatBot") visita una volta per notte. Da ogni pagina conserviamo i dati di fatto (titolo, date, luogo, prezzo, link) e al massimo un breve estratto iniziale della descrizione (fino a 320 caratteri). Il resto del testo lo leggiamo solo per individuare la disciplina artistica, e non lo conserviamo.' },
        { kind: 'p', text: 'Ogni estratto è mostrato con un link "Fonte" alla pagina da cui proviene.' },
        { kind: 'p', text: 'Se gestisci uno di questi siti o sei titolare di diritti sui suoi testi e vuoi che un estratto, una scheda o un\'immagine vengano rimossi, oppure vuoi che il nostro strumento smetta di visitare il tuo sito, scrivi a {email}.' },
      ],
    },

    {
      id: 'children',
      heading: 'Minori',
      blocks: [
        { kind: 'p', text: 'ArtBeat non è rivolta ai minori di 14 anni.' },
      ],
    },

    {
      id: 'changes',
      heading: 'Modifiche',
      blocks: [
        { kind: 'p', text: 'Se questa informativa cambia, la aggiorniamo qui e modifichiamo la data in alto.' },
      ],
    },
  ],
}

/** The policy in `lang`. */
export function privacyCopy(lang: 'it' | 'en'): PrivacyCopy {
  return lang === 'it' ? privacyIt : privacyEn
}
