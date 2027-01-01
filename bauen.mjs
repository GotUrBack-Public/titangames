// Baut die ganze Website nach out/. Aufruf: node bauen.mjs
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash, X509Certificate } from "node:crypto";
import { events } from "./events.mjs";
import { seiten as liste, umleitungen } from "./seiten.mjs";

const SERVER = "https://45.156.84.29:8443"; // EU#1: Launcher und stand.json
const POST = "https://itpeyslgalhmwfqdpxex.supabase.co/functions/v1/preregister"; // nur noch An- und Abmeldelinks alter Mails
const DOMAIN = "https://titan-games.de";

let stand = JSON.parse(readFileSync("stand.json", "utf8"));
try { stand = await (await fetch(SERVER + "/stand.json", { signal: AbortSignal.timeout(8000) })).json(); } catch { console.log("Server nicht erreichbar, nehme stand.json"); }

rmSync("out", { recursive: true, force: true });
cpSync("fest", "out", { recursive: true });
const sicher = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const stempel = (f) => `/${f}?${createHash("sha1").update(readFileSync("fest/" + f)).digest("hex").slice(0, 8)}`;
const marke = `<svg class="marke" viewBox="0 0 64 64" aria-hidden="true"><path d="M6,10 H58 V25 H48 L43,20 H38 V50 L32,60 L26,50 V20 H21 L16,25 H6 Z"/></svg>`;
const schreiben = (pfad, text) => { const d = "out" + pfad; mkdirSync(d, { recursive: true }); writeFileSync(d + "index.html", text); };
const T = (l, de, en) => (l === "de" ? de : en);
const offen = events.filter((e) => Date.parse(e.ende) > Date.now()).sort((a, b) => Date.parse(a.beginn) - Date.parse(b.beginn));
const naechstes = offen[0];
const mb = (n) => Math.round(n / 1048576);

const uhr = (l, klasse) => `<div class="${klasse}" data-uhr role="timer">${[["t", T(l, "Tage", "days")], ["h", T(l, "Stunden", "hours")], ["m", T(l, "Minuten", "minutes")], ["s", T(l, "Sekunden", "seconds")]].map(([k, n]) => `<div data-teil="${k}"${k === "t" ? " hidden" : ""}><b>--</b><span>${n}</span></div>`).join("")}</div>`;
const zone = (l, z) => new Intl.DateTimeFormat(l === "de" ? "de-DE" : "en-GB", { timeZone: z, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(naechstes.beginn)) + T(l, " bis ", " to ") + new Intl.DateTimeFormat("en-GB", { timeZone: z, hour: "2-digit", minute: "2-digit" }).format(new Date(naechstes.ende));

// Das Setup liegt hier auf der Website und aendert sich nie, es holt selbst den neuesten Launcher
const exe = readFileSync("fest/TitanGamesSetup.exe"), setup = { kb: Math.round(exe.length / 1024), sha256: createHash("sha256").update(exe).digest("hex") };
const zip = readFileSync("fest/titan-protect/TitanProtectLightweight-1.0.0.zip"), schutz = { datei: "/titan-protect/TitanProtectLightweight-1.0.0.zip", version: "1.0.0", kb: Math.round(zip.length / 1024), sha256: createHash("sha256").update(zip).digest("hex"), lizenz: readFileSync("fest/titan-protect/LICENSE.txt", "utf8") };
const zert = (d) => { const z = new X509Certificate(readFileSync(`fest/zertifikate/${d}.cer`)); return { datei: `/zertifikate/${d}.cer`, abdruck: z.fingerprint256.replaceAll(":", ""), bis: new Date(z.validTo) }; };

const h = {
  stand, setup, zert, schutz,
  bild: (n, alt, b, ho, extra = "") => `<img ${extra} src="/bilder/${n}.webp" srcset="/bilder/${n}-k.webp ${b === 1920 ? 960 : 800}w, /bilder/${n}.webp ${b}w" sizes="(max-width: 1240px) 100vw, 1160px" width="${b}" height="${ho}" alt="${sicher(alt)}" loading="lazy">`,
  fig: (n, text, b, ho) => `<figure>${h.bild(n, "", b, ho)}<figcaption>${text}</figcaption></figure>`,
  frage: (f, a) => `<details><summary>${f}</summary><p>${a}</p></details>`,
  knopf: (l) => `<div class="laden-block"><a class="knopf" href="/TitanGamesSetup.exe" download>${T(l, "Launcher herunterladen", "Download launcher")}</a><p class="klein">${T(l, `Für Windows 10 und 11. Das Setup (${setup.kb} KB) holt den neuesten Launcher, Version`, `For Windows 10 and 11. The setup (${setup.kb} KB) fetches the latest launcher, version`)} <span data-launcher>${stand.launcher.version}</span>.</p></div>`,
  held: (l, satz) => `<section class="held"><video class="held-film" autoplay muted loop playsinline poster="/bilder/ritter.webp" aria-hidden="true" tabindex="-1"><source src="/film/ritter.mp4" type="video/mp4"></video>
<div class="held-text"><h1>Last Crusade</h1><p class="alpha">Alpha <span data-spiel>${stand.spiel}</span>${T(l, ", jetzt spielbar", ", out now")}</p><p>${satz}</p>${h.knopf(l)}</div>
${naechstes ? `<aside class="banner" data-event aria-labelledby="bannername"><div class="tuch"><p class="banner-was" data-vorher>${T(l, "Nächstes Event", "Next event")}</p><h2 id="bannername">${naechstes[l].name}</h2><p data-vorher>${T(l, "beginnt in", "begins in")}</p><p class="laeuft" data-laeuft hidden>${naechstes[l].laeuft}<br>${T(l, "Das Event läuft.", "The event is live.")}</p><p data-laeuft hidden>${T(l, "Der Boss bleibt noch", "The boss stays for")}</p>${uhr(l, "uhr")}<p class="banner-wann">${naechstes[l].wann}</p><a href="#events">${T(l, "Alles zum Event", "Event details")}</a></div></aside>` : ""}</section>`,
  events: (l) => naechstes ? `<section class="events" id="events" data-event><div class="events-innen"><h2>${T(l, "Kommende Events", "Upcoming events")}</h2>
<div class="event"><div><h3>${naechstes[l].name}</h3><p class="vor">${naechstes[l].text} ${T(l, "Das Event startet auf EU#1 und US#1 im selben Moment.", "It starts at the same moment on EU#1 and US#1.")}</p><p class="laeuft" data-laeuft hidden>${naechstes[l].laeuft} ${T(l, "Der Boss bleibt noch:", "The boss stays for:")}</p>${uhr(l, "uhr breit")}</div>
<div><h4>${T(l, "Wann es bei dir losgeht", "When it starts for you")}</h4><p class="deine" data-deine hidden>${T(l, "Auf deiner Uhr:", "On your clock:")} <strong></strong></p><table><tbody>${[["Europe/Berlin", T(l, "Berlin, Wien, Zürich", "Berlin, Paris, Madrid")], ["Europe/London", "London"], ["America/New_York", "New York"], ["America/Los_Angeles", "Los Angeles"]].map(([z, n]) => `<tr><th scope="row">${n}</th><td>${zone(l, z)}</td></tr>`).join("")}</tbody></table><p><a href="/${naechstes.id}-${l}.ics">${T(l, "In deinen Kalender eintragen", "Add to your calendar")}</a></p></div></div>${naechstes[l].inhalt ? `<h3 class="was">${T(l, "Das erwartet dich", "What to expect")}</h3><div class="beute">${naechstes[l].inhalt.map(([a, b, n]) => `<article class="${n ? `mit ${n}` : "ohne"}">${n ? `<div class="schau"><img src="/bilder/${n}.webp" srcset="/bilder/${n}-k.webp ${n === "malgrim" ? "800w" : "450w"}, /bilder/${n}.webp ${n === "malgrim" ? "1500w" : "900w"}" sizes="(max-width: 760px) 92vw, ${n === "malgrim" ? "700px" : "420px"}" width="${n === "malgrim" ? 1500 : 900}" height="${n === "malgrim" ? 1260 : 900}" alt="${sicher(a)}" loading="lazy"></div>` : ""}<div class="wort"><h4>${a}</h4><p>${b}</p></div></article>`).join("")}</div>` : ""}
<p class="tipp">${T(l, "Noch nicht dabei? Das Spiel ist rund 16 GB groß. Lade den Launcher früh genug, dann bist du um Mitternacht startklar.", "Not in yet? The game is around 16 GB. Get the launcher early and you will be ready at midnight.")}</p></div></section>` : "",
  neues: (l, n) => `<div data-neues="${n}">${stand.verlauf.filter((v) => n > 1 || v.teil !== "launcher").slice(0, n).map((v) => `<article><h3>${v.teil === "launcher" ? "Launcher" : "Last Crusade"} ${sicher(v.version)}</h3><p class="klein"><time datetime="${v.datum}">${new Intl.DateTimeFormat(l === "de" ? "de-DE" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(v.datum))}</time></p><ul>${(v.texte[l] || "").split("\n").filter(Boolean).map((z) => `<li>${sicher(z)}</li>`).join("")}</ul></article>`).join("")}</div>`,
  server: (l) => `<ul class="server" data-server>${stand.server.map((s) => `<li><strong>${sicher(s.name)}</strong> <span>${s.zustand === "online" ? T(l, `online, Platz für ${s.slots} Spieler`, `online, room for ${s.slots} players`) : s.hinweis === "next month" ? T(l, "kommt nächsten Monat", "coming next month") : T(l, "kommt bald", "coming soon")}</span></li>`).join("")}</ul>`,
  ruf: (l) => `<section class="ruf">${marke}<h2>${T(l, "Wir sehen uns in Valdrun", "See you in Valdrun")}</h2>${h.knopf(l)}</section>`,
};

const alle = liste(h), pf = (id, l) => alle.find((s) => s.id === id).pfad[l];
const seite = (s, l) => {
  const a = l === "de" ? "en" : "de", start = pf("start", l), titel = s.id === "start" ? s.titel[l] : `${s.titel[l]} | Titan Games`;
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titel}</title>
<meta name="description" content="${sicher(s.beschreibung[l])}"><meta name="theme-color" content="#151A20">${s.still ? `<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">` : `
<link rel="canonical" href="${DOMAIN}${s.pfad[l]}"><link rel="alternate" hreflang="de" href="${DOMAIN}${s.pfad.de}"><link rel="alternate" hreflang="en" href="${DOMAIN}${s.pfad.en}"><link rel="alternate" hreflang="x-default" href="${DOMAIN}${s.pfad.en}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Titan Games"><meta property="og:title" content="${sicher(titel)}"><meta property="og:description" content="${sicher(s.beschreibung[l])}"><meta property="og:url" content="${DOMAIN}${s.pfad[l]}"><meta property="og:image" content="${DOMAIN}/teilen.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`}
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; connect-src 'self' ${SERVER} ${new URL(POST).origin}; object-src 'none'; base-uri 'self'; form-action 'none'">
<link rel="icon" href="/marke.svg" type="image/svg+xml"><link rel="icon" href="/icon-192.png" sizes="192x192"><link rel="apple-touch-icon" href="/icon-192.png"><link rel="preload" href="/schrift/vollkorn-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${stempel("stil.css")}"><script src="${stempel("seite.js")}" defer></script>${s.id === "start" ? `
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [{ "@type": "Organization", name: "Titan Games", url: DOMAIN, logo: DOMAIN + "/icon-512.png" }, { "@type": "VideoGame", name: "Last Crusade", url: DOMAIN + pf("spiel", l), operatingSystem: "Windows", applicationCategory: "Game", gamePlatform: "PC", image: DOMAIN + "/teilen.jpg", offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" } }] })}</script>` : ""}</head>
<body class="${s.gross ? "start" : "unter"}" data-server-adresse="${SERVER}" data-post-adresse="${POST}"${naechstes ? ` data-beginn="${naechstes.beginn}" data-ende="${naechstes.ende}"${naechstes.feuerwerk ? " data-feuerwerk" : ""}` : ""}>
<a class="sprung" href="#inhalt">${T(l, "Zum Inhalt", "Skip to content")}</a>
${naechstes ? `<a class="leiste" data-event href="${start}#events"><strong>${naechstes[l].kurz}</strong> <span data-vorher>${T(l, "in", "in")} <span data-kurz></span></span><span data-laeuft hidden>${T(l, "läuft, noch", "is live for another")} <span data-kurz></span></span></a>` : ""}
<header class="kopf"><a class="name" href="${start}">${marke}<span>Titan Games</span></a><nav aria-label="${T(l, "Hauptmenü", "Main menu")}">${alle.filter((x) => x.menue).map((x) => `<a href="${x.pfad[l]}"${x.id === s.id ? ` aria-current="page"` : ""}>${x.menue[l]}</a>`).join("")}</nav><a class="sprache" href="${s.pfad[a]}" lang="${a}" hreflang="${a}">${a === "de" ? "Deutsch" : "English"}</a><a class="knopf kopf-knopf" href="${pf("download", l)}">Download</a></header>
<main id="inhalt">${s.gross ? "" : `<div class="titel${s.bild ? " mit-bild" : ""}${s.zeichen ? " mit-zeichen" : ""}">${s.bild ? `<img src="/bilder/${s.bild}.webp" width="1920" height="800" alt="">` : ""}${s.zeichen ? `<img class="zeichen" src="${s.zeichen}" width="150" height="150" alt="">` : ""}<div><h1>${s.titel[l]}</h1>${s.vorspann ? `<p>${s.vorspann[l]}</p>` : ""}</div></div>`}${s.inhalt(l)}</main>
<footer><a class="name" href="${start}">${marke}<span>Titan Games</span></a><nav aria-label="${T(l, "Fußzeile", "Footer")}"><a href="${pf("download", l)}">Download</a><a href="${pf("support", l)}">Support</a><a href="https://www.instagram.com/titan_games.de/" rel="noopener">Instagram</a><a href="https://buymeacoffee.com/titangames" rel="noopener">${T(l, "Uns unterstützen", "Support us")}</a><a href="${pf("zertifikate", l)}">${T(l, "Zertifikate", "Certificates")}</a><a href="${pf("impressum", l)}">${T(l, "Impressum", "Legal notice")}</a><a href="${pf("datenschutz", l)}">${T(l, "Datenschutz", "Privacy")}</a></nav><p class="klein">© ${new Date().getFullYear()} Titan Games</p></footer>
</body></html>`;
};
for (const s of alle) for (const l of ["de", "en"]) schreiben(s.pfad[l], seite(s, l));
for (const [von, nach] of Object.entries(umleitungen)) schreiben(von, `<!doctype html><html lang="de"><meta charset="utf-8"><title>Titan Games</title><meta name="robots" content="noindex"><link rel="canonical" href="${DOMAIN}${nach}"><meta http-equiv="refresh" content="0; url=${nach}"><p><a href="${nach}">titan-games.de${nach}</a></p></html>`);
writeFileSync("out/404.html", seite({ id: "404", still: true, pfad: { de: "/", en: "/en/" }, titel: { de: "Diese Seite gibt es nicht" }, beschreibung: { de: "Seite nicht gefunden." }, vorspann: { de: "Vielleicht ist sie umgezogen. Page not found." }, inhalt: () => `<section class="teil schmal"><p><a class="mehr" href="/">Zur Startseite</a></p><p><a class="mehr" href="/en/" lang="en">Go to the English home page</a></p></section>` }, "de"));
for (const e of offen) for (const l of ["de", "en"]) {
  const z = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, "");
  writeFileSync(`out/${e.id}-${l}.ics`, ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Titan Games//Website//DE", "BEGIN:VEVENT", `UID:${e.id}@titan-games.de`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(e.beginn)}`, `DTEND:${z(e.ende)}`, `SUMMARY:Last Crusade: ${e[l].name}`, `URL:${DOMAIN}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${e[l].name}`, "TRIGGER:-PT15M", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"));
}
writeFileSync("out/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${alle.filter((s) => !s.still).flatMap((s) => [s.pfad.de, s.pfad.en]).map((p) => `<url><loc>${DOMAIN}${p}</loc></url>`).join("")}</urlset>`);
writeFileSync("out/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`);
console.log("fertig, Spiel", stand.spiel, "Launcher", stand.launcher.version);
