/**
 * Zweisprachigkeit: Deutsch unter "/", Englisch unter "/en/".
 *
 * - `paths` legt fest, wie jede Seite in beiden Sprachen heißt.
 * - `ui` enthält die Texte, die auf vielen Seiten vorkommen (Navigation, Formular …).
 *   Seitenspezifische Texte stehen direkt in der jeweiligen Datei unter `views/`.
 * - Spiele und Neuigkeiten haben ihre Texte in `content/` jeweils als { de, en }.
 */

export const langs = ["de", "en"] as const;
export type Lang = (typeof langs)[number];
export type Loc<T = string> = Record<Lang, T>;

export const htmlLang: Loc = { de: "de", en: "en" };
export const ogLocale: Loc = { de: "de_DE", en: "en_US" };
export const numberLocale: Loc = { de: "de-DE", en: "en-GB" };

export const paths = {
  home: { de: "/", en: "/en/" },
  games: { de: "/spiele/", en: "/en/games/" },
  studio: { de: "/studio/", en: "/en/studio/" },
  news: { de: "/neuigkeiten/", en: "/en/news/" },
  support: { de: "/support/", en: "/en/support/" },
  press: { de: "/presse/", en: "/en/press/" },
  imprint: { de: "/impressum/", en: "/en/legal-notice/" },
  privacy: { de: "/datenschutz/", en: "/en/privacy/" },
  // Ziel der Links aus den E-Mails der Vorregistrierung (nicht in Sitemap/Navigation)
  confirm: { de: "/bestaetigen/", en: "/en/confirm/" },
  unsubscribe: { de: "/abmelden/", en: "/en/unsubscribe/" },
} satisfies Record<string, Loc>;

export type PageKey = keyof typeof paths;

export const gamePath = (lang: Lang, slug: string) => `${paths.games[lang]}${slug}/`;
export const postPath = (lang: Lang, slug: string) => `${paths.news[lang]}${slug}/`;

/** Abschnitts-Anker auf der Spielseite */
export const anchors = {
  about: { de: "ueber", en: "about" },
  preregister: { de: "vorregistrieren", en: "preregister" },
  download: { de: "download", en: "download" },
} satisfies Record<string, Loc>;

/** Pfad (ohne basePath) → dieselbe Seite in der anderen Sprache */
export function switchLangPath(pathname: string, to: Lang): string {
  const p = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const from: Lang = p === "/en/" || p.startsWith("/en/") ? "en" : "de";
  if (from === to) return p;
  // längste passende Basis zuerst, die Startseite zuletzt
  const entries = Object.values(paths)
    .filter((v) => v.de !== "/")
    .sort((a, b) => b[from].length - a[from].length);
  for (const v of entries) {
    if (p.startsWith(v[from])) return v[to] + p.slice(v[from].length);
  }
  return paths.home[to];
}

export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "de";
}

export function formatDate(iso: string, lang: Lang): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(numberLocale[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatBytes(bytes: number, lang: Lang): string {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toLocaleString(numberLocale[lang], { maximumFractionDigits: n < 10 ? 1 : 0 })} ${units[i]}`;
}

/* ------------------------------------------------------------------ */
/* Gemeinsame Texte                                                    */
/* ------------------------------------------------------------------ */

export const ui = {
  de: {
    studioTagline: "Unabhängiges Spielestudio aus Deutschland",
    description:
      "Titan Games ist ein angemeldetes, unabhängiges Spielestudio aus Deutschland. Spiele vorregistrieren, exklusive Inhalte für Tester sichern und veröffentlichte Spiele direkt vom Studio herunterladen.",
    skip: "Zum Inhalt springen",
    homeLabel: "Titan Games – Startseite",
    nav: { games: "Spiele", studio: "Studio", news: "Neuigkeiten", support: "Support" },
    mainNav: "Hauptnavigation",
    mobileNav: "Mobile Navigation",
    menuOpen: "Menü öffnen",
    menuClose: "Menü schließen",
    preregister: "Vorregistrieren",
    preregisterFor: (t: string) => `Für ${t} vorregistrieren`,
    langLabel: "Sprache",
    langNames: { de: "Deutsch", en: "English" },
    themeToDark: "Dunkles Design einschalten",
    themeToLight: "Helles Design einschalten",
    company: {
      badge: "Angemeldetes Unternehmen in Deutschland",
      short: "Unternehmen aus Deutschland",
      text: "Titan Games ist ein in Deutschland angemeldetes Unternehmen. Es gilt deutsches Recht, und deine Daten verarbeiten wir nach der DSGVO.",
      imprintLink: "Alle Angaben im Impressum",
    },
    promises: {
      eyebrow: "Unser Versprechen",
      feedback: {
        title: "Dein Feedback kommt ins Spiel",
        text: "Wir lesen und prüfen jedes Feedback. Was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um.",
      },
      exclusive: {
        title: "Exklusive Inhalte für Tester",
        text: "Vorregistrierte sowie Alpha- und Beta-Tester bekommen immer exklusive Inhalte, die es nur für sie gibt.",
      },
      direct: {
        title: "Direkt vom Studio",
        text: "Kein Umweg, kein Abo: Veröffentlichte Spiele lädst du hier mit einem Klick herunter.",
      },
    },
    footer: {
      about:
        "Unabhängiges Spielestudio aus Deutschland. Unsere Spiele erscheinen zuerst hier – mit Vorregistrierung, exklusiven Inhalten für Tester und Download direkt vom Studio.",
      games: "Spiele",
      allGames: "Alle Spiele",
      studio: "Studio",
      aboutUs: "Über uns",
      news: "Neuigkeiten",
      press: "Presse",
      support: "Support",
      contact: "Kontakt",
      supportMail: "Support",
      infoMail: "Feedback, Bewerbungen & Anfragen",
      rights: "Alle Rechte vorbehalten.",
      imprint: "Impressum",
      privacy: "Datenschutz",
    },
    status: {
      announced: "Angekündigt",
      preregistration: "Vorregistrierung offen",
      beta: "Beta läuft",
      released: "Erhältlich",
    },
    game: {
      preregisterNow: "Jetzt vorregistrieren",
      downloadNow: "Jetzt herunterladen",
      moreAbout: (t: string) => `Mehr über ${t}`,
      aboutGame: "Über das Spiel",
      aboutHeading: (t: string) => `Über ${t}`,
      facts: { status: "Status", genre: "Genre", platforms: "Plattformen", release: "Release", developer: "Entwicklung" },
      trailer: "Trailer",
      images: "Bilder",
      download: "Herunterladen",
      downloadIntro: "Ein Klick, und der Download startet direkt vom Studio.",
      preregHeading: "Vorregistrieren",
      preregIntro:
        "Trag deine E-Mail-Adresse ein. Du bekommst eine Bestätigungs-Mail, danach die Einladung zur Alpha oder Beta, exklusive Inhalte für Vorregistrierte und den Release-Termin vor allen anderen.",
      roadmap: "Fahrplan",
      done: "Erledigt",
      now: "Jetzt",
      next: "Als Nächstes",
      requirements: "Systemanforderungen",
      component: "Komponente",
      minimum: "Minimum",
      recommended: "Empfohlen",
      faq: "Häufige Fragen",
      version: "Version",
      size: "Größe",
      published: "Veröffentlicht",
      file: "Datei",
      checksum: "Prüfsumme anzeigen",
      forPlatform: (t: string, p: string) => `${t} für ${p}`,
      inDevelopment: "In Entwicklung",
      nextProject: "Nächstes Projekt: ",
      nextProjectText:
        "Unser nächstes Projekt entsteht gerade. Mehr verraten wir, wenn es so weit ist – zuerst an alle Vorregistrierten.",
      closedBeta: "Geschlossene Beta",
    },
    trailer: {
      play: "Trailer abspielen",
      notice: "Beim Abspielen wird das Video von YouTube geladen. Dabei werden Daten an Google übertragen.",
      title: (t: string) => `Trailer: ${t}`,
    },
    canvas: {
      label:
        "Animierte Karte: Ein Ausbruch breitet sich von Patient Null über eine Stadt aus. Klicke, um einen neuen Herd zu setzen.",
      clock: (d: number, hh: string, mm: string) => `Tag ${d}, ${hh}:${mm} Uhr`,
      affected: "Betroffen",
    },
    form: {
      email: "E-Mail-Adresse",
      placeholder: "name@beispiel.de",
      submit: "Vorregistrieren",
      sending: "Wird gesendet …",
      consentBefore: (t: string) =>
        `Ich möchte per E-Mail über ${t} informiert werden – zu Alpha, Beta, exklusiven Inhalten, Release und Neuigkeiten. Abmeldung jederzeit über den Link in jeder Mail. Details in der `,
      privacy: "Datenschutzerklärung",
      consentError: "Setze den Haken, damit wir dir schreiben dürfen.",
      unavailable:
        "Die Vorregistrierung öffnet in Kürze. Schau in ein paar Tagen wieder vorbei – deine Eingabe wurde noch nicht gespeichert.",
      okTitle: "Bestätige jetzt deine E-Mail",
      okText: (email: string, t: string) =>
        `Wir haben eine Nachricht an ${email} geschickt. Klicke auf den Link darin, dann ist dein Platz für ${t} gesichert – inklusive exklusiver Inhalte für Vorregistrierte. Nichts angekommen? Schau im Spam-Ordner nach.`,
      dupTitle: "Du bist schon dabei",
      dupText: (email: string, t: string) =>
        `${email} ist bereits für ${t} vorregistriert. Alle Neuigkeiten kommen an diese Adresse.`,
      errEmpty: "Gib deine E-Mail-Adresse ein.",
      errInvalid: "Diese E-Mail-Adresse sieht nicht vollständig aus. Prüfe sie bitte noch einmal.",
      errGeneric: "Die Anmeldung hat nicht geklappt. Versuche es in ein paar Minuten erneut.",
      errNetwork: "Keine Verbindung zum Server. Prüfe deine Internetverbindung und versuche es erneut.",
    },
    counter: {
      count: (n: string) => `${n} bereits vorregistriert`,
      first: "Sei unter den Ersten",
      label: "Vorregistrierungen",
    },
    tester: {
      label: "Ich möchte mich auch als Alpha-/Beta-Tester melden (freiwillig).",
      hint: "Tester spielen vor allen anderen, geben Feedback und bekommen exklusive Inhalte. Wir melden uns, sobald Plätze frei sind.",
    },
    share: {
      heading: "Erzähl es weiter",
      text: (t: string) => `${t} von Titan Games – jetzt vorregistrieren und exklusive Inhalte sichern:`,
      native: "Teilen",
      copy: "Link kopieren",
      copied: "Link kopiert",
      email: "E-Mail",
      label: (t: string) => `${t} teilen`,
    },
    feedback: {
      eyebrow: "Feedback geben",
      heading: "Sag uns, was du denkst",
      intro:
        "Ideen, Kritik oder ein Fehler im Spiel? Jede Nachricht landet direkt bei uns und wird geprüft. Was das Spiel sinnvoll besser macht, setzen wir ausnahmslos um.",
      kind: "Worum geht es?",
      kinds: { feedback: "Feedback", idea: "Idee / Wunsch", bug: "Fehler melden", other: "Sonstiges" },
      game: "Spiel",
      gameGeneral: "Allgemein / Website",
      message: "Deine Nachricht",
      messagePlaceholder: "Was gefällt dir, was fehlt, was sollen wir ändern? Bei Fehlern: Was hast du gemacht, was ist passiert?",
      email: "E-Mail für Rückfragen (freiwillig)",
      emailHint: "Nur wenn du eine Antwort möchtest. Ohne Adresse bleibst du anonym.",
      privacyBefore: "Wir nutzen deine Angaben nur, um dein Feedback zu bearbeiten. Mehr in der ",
      privacy: "Datenschutzerklärung",
      submit: "Feedback senden",
      sending: "Wird gesendet …",
      okTitle: "Danke für dein Feedback!",
      okText: "Deine Nachricht ist bei uns angekommen. Wir lesen jede einzelne.",
      okReply: "Wenn du eine E-Mail-Adresse angegeben hast, melden wir uns bei Rückfragen.",
      again: "Noch etwas schreiben",
      errMessage: "Schreib uns bitte mindestens ein paar Worte (10 Zeichen).",
      errEmail: "Diese E-Mail-Adresse sieht nicht vollständig aus. Lass das Feld leer oder prüfe sie noch einmal.",
      errGeneric: "Das hat nicht geklappt. Versuche es später erneut oder schreib an info@titan-games.de.",
      chars: (n: number) => `${n} / 5.000`,
    },
    optin: {
      confirmTitle: "E-Mail-Adresse bestätigen",
      confirmDesc: "Bestätige deine Vorregistrierung bei Titan Games.",
      confirming: "Deine Adresse wird bestätigt …",
      confirmedTitle: "Bestätigt – du bist dabei!",
      confirmedText: (t: string) =>
        `Deine Vorregistrierung für ${t} ist aktiv. Wir haben dir eine Willkommens-Mail geschickt. Du erfährst als Erster von Alpha, Beta und Release – und bekommst exklusive Inhalte für Vorregistrierte.`,
      alreadyTitle: "Schon bestätigt",
      alreadyText: (t: string) => `Deine Vorregistrierung für ${t} war bereits bestätigt. Alles in Ordnung – du bist dabei.`,
      invalidTitle: "Dieser Link funktioniert nicht mehr",
      invalidText:
        "Der Bestätigungslink ist abgelaufen (nach 7 Tagen) oder wurde durch einen neueren ersetzt. Melde dich einfach noch einmal an – du bekommst sofort einen neuen Link.",
      unsubTitle: "Abmelden",
      unsubDesc: "Von den E-Mails zur Vorregistrierung abmelden.",
      unsubIntro: "Du möchtest keine E-Mails mehr zu diesem Spiel? Dann bestätige hier die Abmeldung. Deine E-Mail-Adresse wird dabei gelöscht.",
      unsubButton: "Jetzt abmelden",
      unsubbing: "Wird abgemeldet …",
      unsubDoneTitle: "Du bist abgemeldet",
      unsubDoneText:
        "Deine E-Mail-Adresse wurde gelöscht. Du bekommst von uns keine Mails mehr zu diesem Spiel. Falls du es dir anders überlegst, kannst du dich jederzeit wieder vorregistrieren.",
      unsubInvalid: "Dieser Abmelde-Link ist unvollständig. Kopiere den ganzen Link aus der E-Mail oder schreib uns, dann tragen wir dich von Hand aus.",
      missing: "In diesem Link fehlt der Code aus der E-Mail. Öffne den Link bitte direkt aus der Mail.",
      error: "Das hat gerade nicht geklappt. Versuche es in ein paar Minuten erneut oder schreib uns.",
      toGames: "Zu den Spielen",
      toGame: (t: string) => `Zur Seite von ${t}`,
    },
    news: {
      empty: "Noch keine Beiträge. Der erste Devlog ist in Arbeit.",
      all: "Alle Neuigkeiten",
    },
    breadcrumbHome: "Startseite",
  },

  en: {
    studioTagline: "Independent game studio from Germany",
    description:
      "Titan Games is a registered, independent game studio from Germany. Pre-register for upcoming games, get exclusive content as a tester and download released games straight from the studio.",
    skip: "Skip to content",
    homeLabel: "Titan Games – Home",
    nav: { games: "Games", studio: "Studio", news: "News", support: "Support" },
    mainNav: "Main navigation",
    mobileNav: "Mobile navigation",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    preregister: "Pre-register",
    preregisterFor: (t: string) => `Pre-register for ${t}`,
    langLabel: "Language",
    langNames: { de: "Deutsch", en: "English" },
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    company: {
      badge: "Registered company in Germany",
      short: "Company based in Germany",
      text: "Titan Games is a company registered in Germany. German law applies, and we process your data in line with the GDPR.",
      imprintLink: "Full details in the legal notice",
    },
    promises: {
      eyebrow: "Our promise",
      feedback: {
        title: "Your feedback makes it into the game",
        text: "We read and review every piece of feedback. Whatever genuinely makes the game better, we implement – without exception.",
      },
      exclusive: {
        title: "Exclusive content for testers",
        text: "Everyone who pre-registers and every alpha and beta tester always gets exclusive content that is theirs alone.",
      },
      direct: {
        title: "Straight from the studio",
        text: "No detours, no subscription: download released games here with a single click.",
      },
    },
    footer: {
      about:
        "Independent game studio from Germany. Our games launch here first – with pre-registration, exclusive content for testers and downloads straight from the studio.",
      games: "Games",
      allGames: "All games",
      studio: "Studio",
      aboutUs: "About us",
      news: "News",
      press: "Press",
      support: "Support",
      contact: "Contact",
      supportMail: "Support",
      infoMail: "Feedback, jobs & enquiries",
      rights: "All rights reserved.",
      imprint: "Legal notice",
      privacy: "Privacy",
    },
    status: {
      announced: "Announced",
      preregistration: "Pre-registration open",
      beta: "Beta live",
      released: "Available now",
    },
    game: {
      preregisterNow: "Pre-register now",
      downloadNow: "Download now",
      moreAbout: (t: string) => `More about ${t}`,
      aboutGame: "About the game",
      aboutHeading: (t: string) => `About ${t}`,
      facts: { status: "Status", genre: "Genre", platforms: "Platforms", release: "Release", developer: "Developer" },
      trailer: "Trailer",
      images: "Screenshots",
      download: "Download",
      downloadIntro: "One click and the download starts, straight from the studio.",
      preregHeading: "Pre-register",
      preregIntro:
        "Enter your email address. You'll get a confirmation email, then your invitation to the alpha or beta, exclusive content for pre-registered players and the release date before anyone else.",
      roadmap: "Roadmap",
      done: "Done",
      now: "Now",
      next: "Up next",
      requirements: "System requirements",
      component: "Component",
      minimum: "Minimum",
      recommended: "Recommended",
      faq: "FAQ",
      version: "Version",
      size: "Size",
      published: "Released",
      file: "File",
      checksum: "Show checksum",
      forPlatform: (t: string, p: string) => `${t} for ${p}`,
      inDevelopment: "In development",
      nextProject: "Next project: ",
      nextProjectText:
        "Our next project is in the works. We'll reveal more when the time is right – to everyone who pre-registered first.",
      closedBeta: "Closed beta",
    },
    trailer: {
      play: "Play trailer",
      notice: "Playing the video loads it from YouTube, which transfers data to Google.",
      title: (t: string) => `Trailer: ${t}`,
    },
    canvas: {
      label:
        "Animated map: an outbreak spreads from patient zero across a city. Click to start a new outbreak.",
      clock: (d: number, hh: string, mm: string) => `Day ${d}, ${hh}:${mm}`,
      affected: "Affected",
    },
    form: {
      email: "Email address",
      placeholder: "name@example.com",
      submit: "Pre-register",
      sending: "Sending …",
      consentBefore: (t: string) =>
        `I'd like to receive emails about ${t} – about the alpha, beta, exclusive content, release and news. Unsubscribe any time via the link in every email. Details in our `,
      privacy: "privacy policy",
      consentError: "Tick the box so we're allowed to email you.",
      unavailable:
        "Pre-registration opens soon. Check back in a few days – your details have not been saved yet.",
      okTitle: "Now confirm your email",
      okText: (email: string, t: string) =>
        `We've sent a message to ${email}. Click the link inside to secure your spot for ${t} – including exclusive content for pre-registered players. Nothing there? Check your spam folder.`,
      dupTitle: "You're already in",
      dupText: (email: string, t: string) =>
        `${email} is already pre-registered for ${t}. All news will be sent to this address.`,
      errEmpty: "Enter your email address.",
      errInvalid: "That email address doesn't look complete. Please check it again.",
      errGeneric: "Sign-up didn't work. Please try again in a few minutes.",
      errNetwork: "Couldn't reach the server. Check your connection and try again.",
    },
    counter: {
      count: (n: string) => `${n} already pre-registered`,
      first: "Be among the first",
      label: "Pre-registrations",
    },
    tester: {
      label: "I'd also like to sign up as an alpha/beta tester (optional).",
      hint: "Testers play before everyone else, give feedback and get exclusive content. We'll be in touch as soon as spots open up.",
    },
    share: {
      heading: "Spread the word",
      text: (t: string) => `${t} by Titan Games – pre-register now and secure exclusive content:`,
      native: "Share",
      copy: "Copy link",
      copied: "Link copied",
      email: "Email",
      label: (t: string) => `Share ${t}`,
    },
    feedback: {
      eyebrow: "Give feedback",
      heading: "Tell us what you think",
      intro:
        "Ideas, criticism or a bug in the game? Every message comes straight to us and gets reviewed. Whatever genuinely improves the game, we implement – without exception.",
      kind: "What's it about?",
      kinds: { feedback: "Feedback", idea: "Idea / wish", bug: "Report a bug", other: "Other" },
      game: "Game",
      gameGeneral: "General / website",
      message: "Your message",
      messagePlaceholder: "What do you like, what's missing, what should we change? For bugs: what did you do, and what happened?",
      email: "Email for follow-up questions (optional)",
      emailHint: "Only if you'd like a reply. Without an address you stay anonymous.",
      privacyBefore: "We only use your details to handle your feedback. More in our ",
      privacy: "privacy policy",
      submit: "Send feedback",
      sending: "Sending …",
      okTitle: "Thanks for your feedback!",
      okText: "Your message has reached us. We read every single one.",
      okReply: "If you left an email address, we'll get back to you with any questions.",
      again: "Write something else",
      errMessage: "Please write at least a few words (10 characters).",
      errEmail: "That email address doesn't look complete. Leave the field empty or check it again.",
      errGeneric: "That didn't work. Please try again later or email info@titan-games.de.",
      chars: (n: number) => `${n} / 5,000`,
    },
    optin: {
      confirmTitle: "Confirm email address",
      confirmDesc: "Confirm your pre-registration with Titan Games.",
      confirming: "Confirming your address …",
      confirmedTitle: "Confirmed – you're in!",
      confirmedText: (t: string) =>
        `Your pre-registration for ${t} is active. We've sent you a welcome email. You'll be the first to hear about the alpha, beta and release – and you'll get exclusive content for pre-registered players.`,
      alreadyTitle: "Already confirmed",
      alreadyText: (t: string) => `Your pre-registration for ${t} was already confirmed. All good – you're in.`,
      invalidTitle: "This link no longer works",
      invalidText:
        "The confirmation link has expired (after 7 days) or was replaced by a newer one. Just sign up again – you'll get a new link right away.",
      unsubTitle: "Unsubscribe",
      unsubDesc: "Unsubscribe from pre-registration emails.",
      unsubIntro: "Don't want any more emails about this game? Confirm below to unsubscribe. Your email address will be deleted.",
      unsubButton: "Unsubscribe now",
      unsubbing: "Unsubscribing …",
      unsubDoneTitle: "You're unsubscribed",
      unsubDoneText:
        "Your email address has been deleted. You won't receive any more emails about this game. If you change your mind, you can pre-register again at any time.",
      unsubInvalid: "This unsubscribe link is incomplete. Copy the full link from the email or write to us and we'll remove you manually.",
      missing: "This link is missing the code from the email. Please open the link directly from the email.",
      error: "That didn't work just now. Please try again in a few minutes or write to us.",
      toGames: "View games",
      toGame: (t: string) => `Visit the ${t} page`,
    },
    news: {
      empty: "No posts yet. The first devlog is in the works.",
      all: "All news",
    },
    breadcrumbHome: "Home",
  },
} as const;

export type UI = (typeof ui)[Lang];
