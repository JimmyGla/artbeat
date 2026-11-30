/**
 * The privacy policy's words, kept apart from its layout.
 *
 * All copy lives here as plain strings so the Italian version (R14) is a
 * second object of the same shape, not a rewrite of the page component.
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
