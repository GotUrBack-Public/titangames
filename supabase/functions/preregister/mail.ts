/**
 * E-Mails der Vorregistrierung (Deutsch und Englisch).
 * Bewusst schlicht: funktioniert in jedem Mailprogramm, auch im Dunkelmodus.
 */

export type Lang = "de" | "en";

export type Mail = { subject: string; html: string; text: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function layout(opts: {
  lang: Lang;
  preheader: string;
  heading: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  after?: string[];
  footer: string;
}): string {
  const p = (t: string) =>
    `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#1A1E22;">${t}</p>`;
  const small = (t: string) =>
    `<p style="margin:0 0 10px;font-size:13px;line-height:1.6;color:#59626A;">${t}</p>`;
  const button = opts.button
    ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 24px;">
        <tr><td style="border-radius:6px;background:#1A1E22;">
          <a href="${esc(opts.button.url)}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:bold;color:#FFFFFF;text-decoration:none;border-radius:6px;">${esc(opts.button.label)}</a>
        </td></tr>
      </table>`
    : "";

  return `<!DOCTYPE html>
<html lang="${opts.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(opts.heading)}</title>
</head>
<body style="margin:0;padding:0;background:#F1F3F4;font-family:Arial,Helvetica,sans-serif;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#F1F3F4;">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:#FFFFFF;border:1px solid #D5D9DC;border-radius:8px;">
      <tr><td style="padding:28px 32px 8px;">
        <p style="margin:0;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#59626A;">Titan Games</p>
      </td></tr>
      <tr><td style="padding:8px 32px 16px;">
        <h1 style="margin:0 0 20px;font-size:24px;line-height:1.3;color:#1A1E22;">${esc(opts.heading)}</h1>
        ${opts.paragraphs.map(p).join("\n        ")}
        ${button}
        ${(opts.after ?? []).map(small).join("\n        ")}
      </td></tr>
      <tr><td style="padding:16px 32px 28px;border-top:1px solid #E6E9EB;">
        ${small(opts.footer)}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

function footer(lang: Lang, site: string, support: string): string {
  return lang === "de"
    ? `Titan Games · Unabhängiges Spielestudio aus Deutschland · <a href="${esc(site)}" style="color:#59626A;">titan-games.de</a> · Fragen? <a href="mailto:${esc(support)}" style="color:#59626A;">${esc(support)}</a>`
    : `Titan Games · Independent game studio from Germany · <a href="${esc(site)}/en/" style="color:#59626A;">titan-games.de</a> · Questions? <a href="mailto:${esc(support)}" style="color:#59626A;">${esc(support)}</a>`;
}

function footerText(lang: Lang, site: string, support: string): string {
  return lang === "de"
    ? `Titan Games · Unabhängiges Spielestudio aus Deutschland · ${site} · Fragen? ${support}`
    : `Titan Games · Independent game studio from Germany · ${site}/en/ · Questions? ${support}`;
}

/** Double-Opt-in: Bitte E-Mail-Adresse bestätigen */
export function confirmMail(opts: {
  lang: Lang;
  game: string;
  url: string;
  site: string;
  support: string;
}): Mail {
  const { lang, url, site, support } = opts;
  const game = esc(opts.game);

  if (lang === "de") {
    const subject = `Bitte bestätige deine Vorregistrierung für ${opts.game}`;
    return {
      subject,
      html: layout({
        lang,
        preheader: "Ein Klick, dann ist dein Platz gesichert.",
        heading: "Fast geschafft!",
        paragraphs: [
          `Du hast dich für <strong>${game}</strong> vorregistriert. Bitte bestätige deine E-Mail-Adresse – erst dann nehmen wir dich in die Liste auf.`,
          `Als Vorregistrierter bekommst du exklusive Inhalte und erfährst als Erster von Alpha, Beta und Release.`,
        ],
        button: { label: "E-Mail-Adresse bestätigen", url },
        after: [
          `Der Button funktioniert nicht? Kopiere diesen Link in deinen Browser:<br><a href="${esc(url)}" style="color:#59626A;word-break:break-all;">${esc(url)}</a>`,
          `Der Link ist 7 Tage gültig. Du hast dich nicht angemeldet? Dann ignoriere diese Mail einfach – ohne Bestätigung speichern wir nichts dauerhaft und schreiben dir nicht wieder.`,
        ],
        footer: footer(lang, site, support),
      }),
      text: [
        "Fast geschafft!",
        "",
        `Du hast dich für ${opts.game} vorregistriert. Bitte bestätige deine E-Mail-Adresse – erst dann nehmen wir dich in die Liste auf:`,
        "",
        url,
        "",
        "Als Vorregistrierter bekommst du exklusive Inhalte und erfährst als Erster von Alpha, Beta und Release.",
        "",
        "Der Link ist 7 Tage gültig. Du hast dich nicht angemeldet? Dann ignoriere diese Mail einfach – ohne Bestätigung speichern wir nichts dauerhaft und schreiben dir nicht wieder.",
        "",
        "--",
        footerText(lang, site, support),
      ].join("\n"),
    };
  }

  const subject = `Please confirm your pre-registration for ${opts.game}`;
  return {
    subject,
    html: layout({
      lang,
      preheader: "One click and your spot is secured.",
      heading: "Almost there!",
      paragraphs: [
        `You pre-registered for <strong>${game}</strong>. Please confirm your email address – only then will we add you to the list.`,
        `As a pre-registered player you get exclusive content and are the first to hear about the alpha, beta and release.`,
      ],
      button: { label: "Confirm email address", url },
      after: [
        `Button not working? Copy this link into your browser:<br><a href="${esc(url)}" style="color:#59626A;word-break:break-all;">${esc(url)}</a>`,
        `The link is valid for 7 days. Didn't sign up? Just ignore this email – without confirmation we don't keep your address and won't write to you again.`,
      ],
      footer: footer(lang, site, support),
    }),
    text: [
      "Almost there!",
      "",
      `You pre-registered for ${opts.game}. Please confirm your email address – only then will we add you to the list:`,
      "",
      url,
      "",
      "As a pre-registered player you get exclusive content and are the first to hear about the alpha, beta and release.",
      "",
      "The link is valid for 7 days. Didn't sign up? Just ignore this email – without confirmation we don't keep your address and won't write to you again.",
      "",
      "--",
      footerText(lang, site, support),
    ].join("\n"),
  };
}

/** Nach der Bestätigung: Willkommen + Abmelde-Link */
export function welcomeMail(opts: {
  lang: Lang;
  game: string;
  gameUrl: string;
  unsubscribeUrl: string;
  site: string;
  support: string;
  info: string;
  /** hat sich als Alpha-/Beta-Tester gemeldet */
  tester?: boolean;
}): Mail {
  const { lang, gameUrl, unsubscribeUrl, site, support, info, tester } = opts;
  const testerDe = `Du hast dich außerdem als Alpha-/Beta-Tester gemeldet. Sobald Testplätze frei werden, melden wir uns per Mail bei dir.`;
  const testerEn = `You've also signed up as an alpha/beta tester. As soon as testing spots open up, we'll get in touch by email.`;
  const game = esc(opts.game);

  if (lang === "de") {
    return {
      subject: `Du bist dabei: ${opts.game}`,
      html: layout({
        lang,
        preheader: "Deine Vorregistrierung ist bestätigt.",
        heading: "Willkommen an Bord!",
        paragraphs: [
          `Deine Vorregistrierung für <strong>${game}</strong> ist bestätigt. Du erfährst als Erster von Alpha, Beta und Release – und bekommst exklusive Inhalte, die es nur für Vorregistrierte gibt.`,
          ...(tester ? [testerDe] : []),
          `Du hast Ideen oder Feedback? Schreib uns an <a href="mailto:${esc(info)}" style="color:#1A1E22;">${esc(info)}</a>. Jedes Feedback wird geprüft, und was das Spiel sinnvoll besser macht, setzen wir um.`,
        ],
        button: { label: `Zur Seite von ${opts.game}`, url: gameUrl },
        after: [
          `Du möchtest keine Mails mehr zu ${game}? <a href="${esc(unsubscribeUrl)}" style="color:#59626A;">Hier abmelden</a> – deine Adresse wird dann gelöscht.`,
        ],
        footer: footer(lang, site, support),
      }),
      text: [
        "Willkommen an Bord!",
        "",
        `Deine Vorregistrierung für ${opts.game} ist bestätigt. Du erfährst als Erster von Alpha, Beta und Release – und bekommst exklusive Inhalte, die es nur für Vorregistrierte gibt.`,
        "",
        ...(tester ? [testerDe, ""] : []),
        `Du hast Ideen oder Feedback? Schreib uns an ${info}. Jedes Feedback wird geprüft, und was das Spiel sinnvoll besser macht, setzen wir um.`,
        "",
        `Zur Spielseite: ${gameUrl}`,
        "",
        `Abmelden (deine Adresse wird gelöscht): ${unsubscribeUrl}`,
        "",
        "--",
        footerText(lang, site, support),
      ].join("\n"),
    };
  }

  return {
    subject: `You're in: ${opts.game}`,
    html: layout({
      lang,
      preheader: "Your pre-registration is confirmed.",
      heading: "Welcome aboard!",
      paragraphs: [
        `Your pre-registration for <strong>${game}</strong> is confirmed. You'll be the first to hear about the alpha, beta and release – and you'll get exclusive content reserved for pre-registered players.`,
        ...(tester ? [testerEn] : []),
        `Got ideas or feedback? Write to us at <a href="mailto:${esc(info)}" style="color:#1A1E22;">${esc(info)}</a>. Every piece of feedback is reviewed, and whatever genuinely improves the game, we implement.`,
      ],
      button: { label: `Visit the ${opts.game} page`, url: gameUrl },
      after: [
        `Don't want emails about ${game} any more? <a href="${esc(unsubscribeUrl)}" style="color:#59626A;">Unsubscribe here</a> – your address will then be deleted.`,
      ],
      footer: footer(lang, site, support),
    }),
    text: [
      "Welcome aboard!",
      "",
      `Your pre-registration for ${opts.game} is confirmed. You'll be the first to hear about the alpha, beta and release – and you'll get exclusive content reserved for pre-registered players.`,
      "",
      ...(tester ? [testerEn, ""] : []),
      `Got ideas or feedback? Write to us at ${info}. Every piece of feedback is reviewed, and whatever genuinely improves the game, we implement.`,
      "",
      `Game page: ${gameUrl}`,
      "",
      `Unsubscribe (your address will be deleted): ${unsubscribeUrl}`,
      "",
      "--",
      footerText(lang, site, support),
    ].join("\n"),
  };
}
