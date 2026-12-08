/**
 * Zentrale Studio-Daten. Alles, was du regelmäßig anpasst, steht hier
 * oder in `content/` – Komponenten musst du dafür nicht anfassen.
 */
export const site = {
  name: "Titan Games",
  domain: "titan-games.de",
  url: "https://titan-games.de",

  /** Öffentliche Kontaktadressen */
  contact: {
    /** Hilfe zu Vorregistrierung, Downloads, Installation und Fehlern */
    support: "support@titan-games.de",
    /** Bewerbungen, Feedback, Änderungswünsche, Presse, Kooperationen – alles andere */
    info: "info@titan-games.de",
  },

  /**
   * Unterstützen / Spenden: erscheint in Kopfzeile, Startseite, Footer, Studio-, Store-,
   * Spiel- und Support-Seite. Leer lassen ("") blendet alle Spenden-Buttons aus.
   */
  donateUrl: "https://buymeacoffee.com/titangames",
  donateService: "Buy Me a Coffee",

  /**
   * Community-Box oben auf der Startseite (Instagram + Discord).
   * Follower und Mitglieder zählt die Edge Function "social" automatisch (supabase/functions/social/).
   */
  community: {
    /** Instagram-Name ohne @ – die Follower-Zahl braucht einmalig einen Schlüssel (docs/LIVEGANG.md, Abschnitt 8) */
    instagram: "titan_games.de",
    /**
     * Einladungscode des Discord-Servers, z. B. "AbCd1234" aus https://discord.gg/AbCd1234.
     * Leer = Platzhalter „Startet bald“. Denselben Code auch in supabase/functions/social/handler.ts
     * (DISCORD_INVITE) eintragen, dann zählt die Box die Mitglieder automatisch.
     */
    discordInvite: "",
  },

  /** Social-Links: leere Einträge werden nicht angezeigt. */
  social: [
    { label: "Discord", url: "" },
    { label: "YouTube", url: "" },
    { label: "X", url: "" },
    { label: "Instagram", url: "https://www.instagram.com/titan_games.de/" },
    { label: "TikTok", url: "" },
  ],

  /**
   * Google Search Console: Bei „HTML-Tag“ den Wert aus content="…" hier eintragen.
   * Leer lassen, wenn du die Domain per DNS-Eintrag bestätigst (empfohlen, siehe docs/LIVEGANG.md).
   */
  googleSiteVerification: "",
  /** Bing Webmaster Tools (optional), Wert aus content="…" */
  bingSiteVerification: "",

  /**
   * Vorregistrierung: Adresse der Supabase Edge Function (Code in supabase/functions/preregister/).
   * Die Umgebungsvariable NEXT_PUBLIC_PREREG_ENDPOINT hat Vorrang, z. B. für Tests.
   */
  preregEndpoint: "https://itpeyslgalhmwfqdpxex.supabase.co/functions/v1/preregister",
  /** Öffentliche Zugangsdaten für die Konto-Anmeldung (Code in supabase/functions/public-config/) */
  publicConfigEndpoint: "https://itpeyslgalhmwfqdpxex.supabase.co/functions/v1/public-config",
  /** Feedback-Formular (Code in supabase/functions/feedback/) */
  feedbackEndpoint: "https://itpeyslgalhmwfqdpxex.supabase.co/functions/v1/feedback",
  /** Follower-/Mitgliederzahlen für die Community-Box (Code in supabase/functions/social/) */
  socialEndpoint: "https://itpeyslgalhmwfqdpxex.supabase.co/functions/v1/social",
  /**
   * Zähler „X Vorregistrierte“ erst ab dieser Zahl anzeigen (darunter: „Sei unter den Ersten“).
   * 0 = immer anzeigen. Gezählt werden nur bestätigte Anmeldungen.
   */
  preregCounterMin: 50,

  /**
   * Dienstleister für die Datenschutzerklärung (beide Sprachen).
   * Database und E-Mail sind in der Datenschutzerklärung ausführlich beschrieben (views/legal.tsx).
   */
  providers: {
    database: "Supabase", // speichert Vorregistrierungen (Server in Frankfurt am Main)
    email: "Resend", // verschickt Bestätigungs- und Info-Mails (Versand aus Irland)
    downloads: "", // liefert Spieldateien aus – eintragen, sobald es Downloads gibt
  },

  /**
   * Impressum (Pflicht nach § 5 DDG für geschäftsmäßige Websites in Deutschland).
   * BITTE VOR DEM LIVEGANG AUSFÜLLEN – `npm run check` warnt, solange etwas fehlt.
   */
  legal: {
    owner: "Titan Games", // bei UG/GmbH mit Rechtsform, z. B. "Titan Games UG (haftungsbeschränkt)"
    managingDirector: "Damian Proksch", // erscheint als „Geschäftsführer“ / „Managing director“
    // PFLICHT: ladungsfähige Anschrift (kein Postfach). Ohne Privatadresse: Geschäftsadresse mieten.
    street: "",
    postalCode: "", // z. B. "63739"
    city: "", // z. B. "Aschaffenburg"
    region: "Bayern",
    regionEn: "Bavaria",
    regionCode: "BY",
    country: "Deutschland",
    countryCode: "DE",
    email: "info@titan-games.de",
    phone: "",
    register: "", // z. B. "Amtsgericht Musterstadt, HRB 12345" – leer lassen, falls nicht vorhanden
    vatId: "", // USt-IdNr. – leer lassen, falls nicht vorhanden
    responsibleForContent: "Damian Proksch", // nach § 18 Abs. 2 MStV; Anschrift wie oben
  },
} as const;

export type Site = typeof site;
