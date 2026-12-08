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

  /** Social-Links: leere Einträge werden nicht angezeigt. */
  social: [
    { label: "Discord", url: "" },
    { label: "YouTube", url: "" },
    { label: "X", url: "" },
    { label: "Instagram", url: "" },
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
   * Dienstleister für die Datenschutzerklärung (beide Sprachen).
   * Eintragen, sobald das Backend steht – z. B. "Google Firebase (Google Ireland Limited, Dublin, Irland)".
   */
  providers: {
    database: "", // speichert Vorregistrierungen
    email: "", // verschickt Bestätigungs- und Info-Mails
    downloads: "", // liefert Spieldateien aus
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
