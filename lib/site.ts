/**
 * Zentrale Studio-Daten. Alles, was du regelmäßig anpasst, steht hier
 * oder in `content/` – Komponenten musst du dafür nicht anfassen.
 */
export const site = {
  name: "Titan Games",
  domain: "titangames.store",
  url: "https://titangames.store",
  description:
    "Titan Games ist ein unabhängiges Spielestudio. Hier findest du unsere Spiele, kannst dich für kommende Titel vorregistrieren und veröffentlichte Spiele direkt herunterladen.",
  locale: "de_DE",

  /** Öffentliche Kontaktadressen */
  contact: {
    general: "hallo@titangames.store",
    support: "support@titangames.store",
    press: "presse@titangames.store",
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
   * Impressum (Pflicht nach § 5 DDG für geschäftsmäßige Websites in Deutschland).
   * BITTE VOR DEM LIVEGANG AUSFÜLLEN – `npm run check` warnt, solange etwas fehlt.
   */
  legal: {
    owner: "", // z. B. "Max Mustermann" oder "Titan Games UG (haftungsbeschränkt)"
    representative: "", // nur bei Firmen: "vertreten durch …"
    street: "",
    city: "", // z. B. "12345 Musterstadt"
    country: "Deutschland",
    email: "hallo@titangames.store",
    phone: "",
    register: "", // z. B. "Amtsgericht Musterstadt, HRB 12345" – leer lassen, falls nicht vorhanden
    vatId: "", // USt-IdNr. – leer lassen, falls nicht vorhanden
    responsibleForContent: "", // nach § 18 Abs. 2 MStV, Name + Anschrift
  },
} as const;

export type Site = typeof site;
