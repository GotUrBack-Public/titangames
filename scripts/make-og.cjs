// Erzeugt die Vorschaubilder für geteilte Links (WhatsApp, Discord, X, Telegram, iMessage …).
//
// Läuft NACH `next build`: liest aus jeder Seite in out/ das unsichtbare
// <meta name="tg-card"> (Inhalt aus lib/seo.ts → pageMetadata) und rendert daraus
// ein Bild 1200 × 630 als JPEG unter out/og/… – genau dort, wohin og:image zeigt.
// Am Ende wird geprüft, dass jede Seite ein vorhandenes Bild unter 300 KB hat
// (WhatsApp zeigt größere Bilder oft nicht an).
//
// Aufruf: npm run build && npm run og
// Im GitHub-Workflow passiert das automatisch bei jedem Build.

const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "out");
const FONT = path.join(ROOT, "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2");
const MAX_BYTES = 300 * 1024;

function htmlFiles(dir) {
  const res = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) res.push(...htmlFiles(p));
    else if (e.name.endsWith(".html")) res.push(p);
  }
  return res;
}

const unescape = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function rgba(hex, a) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

const STUDIO = { bg: "#0F1316", fg: "#ECEEE9", muted: "#A3ACB1", text: "#C5CCD0", line: "rgba(236,238,233,.22)", accent: "#CFA243", accentInk: "#1A1E22" };
const HEAT = "linear-gradient(90deg,#CFA243 0%,#A85E36 34%,#5E46A0 68%,#2B67B0 100%)";

const LOGO = `<svg viewBox="0 0 32 32" width="40" height="40" aria-hidden="true"><defs><linearGradient id="h" x1="0" x2="1"><stop offset="0" stop-color="#CFA243"/><stop offset=".34" stop-color="#A85E36"/><stop offset=".68" stop-color="#5E46A0"/><stop offset="1" stop-color="#2B67B0"/></linearGradient></defs><rect x="2" y="3" width="28" height="8" fill="url(#h)"/><path d="M11.5 13h9v16h-9z" fill="currentColor"/></svg>`;

/** Spieltitel wie auf der Website: Doppelpunkt als zwei Punkte in der Spielfarbe */
function gameTitleHtml(title) {
  const parts = title.split(":");
  return parts
    .map((p, i) => `<span class="nw">${esc(p)}${i < parts.length - 1 ? '<span class="colon"><i></i><i></i></span>' : ""}</span>${i < parts.length - 1 ? "<wbr>" : ""}`)
    .join("");
}

function cardHtml(card, fontUrl) {
  const isGame = card.kind === "game" && card.game;
  const c = isGame ? { ...card.game.theme, text: card.game.theme.fg, line: rgba(card.game.theme.fg, 0.22) } : STUDIO;
  const title = isGame ? gameTitleHtml(card.game.title) : esc(card.title || "Titan Games");
  const text = isGame ? card.game.tagline : card.text || "";
  const chips = isGame ? card.game.chips : [];
  const startSize = isGame ? 138 : card.kind === "article" ? 92 : 112;
  const maxLines = card.kind === "article" ? 3 : 2;

  return `<!doctype html><html lang="${card.lang}"><head><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url(${fontUrl}) format("woff2");font-weight:100 900;font-stretch:62% 125%}
*{box-sizing:border-box}
html,body{margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:${c.bg};color:${c.fg};font-family:Archivo,sans-serif;-webkit-font-smoothing:antialiased}
canvas{position:absolute;inset:0}
.fade{position:absolute;inset:0;background:linear-gradient(90deg,${c.bg} 0%,${rgba(c.bg, 0.9)} 42%,${rgba(c.bg, 0)} 78%)}
.bar{position:absolute;left:0;right:0;top:0;height:8px;background:${isGame ? c.accent : HEAT}}
.wrap{position:absolute;inset:0;padding:54px 72px 50px;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;gap:24px}
.brand{display:flex;align-items:center;gap:14px;font-stretch:125%;font-weight:800;font-size:28px;letter-spacing:-.02em;color:${c.fg}}
.eyebrow{font-stretch:80%;font-weight:600;font-size:22px;letter-spacing:.01em;color:${c.muted};border:1px solid ${c.line};padding:8px 14px;white-space:nowrap}
.main{flex:1;display:flex;flex-direction:column;justify-content:center;max-width:${isGame ? 1000 : 940}px}
.chips{display:flex;gap:22px;align-items:center;margin-bottom:22px;font-stretch:80%;font-weight:600;font-size:23px;color:${c.muted}}
.chips span:first-child{color:${c.fg};display:flex;align-items:center;gap:10px}
.chips span:first-child:before{content:"";width:13px;height:13px;background:${c.accent}}
h1{margin:0;font-stretch:125%;font-weight:800;line-height:.94;letter-spacing:-.035em;font-size:${startSize}px;overflow-wrap:normal}
.nw{white-space:nowrap}
.colon{position:relative;display:inline-block;height:.56em;width:.17em;margin:0 .02em 0 .04em}
.colon i{position:absolute;left:0;width:100%;aspect-ratio:1;background:${c.accent}}
.colon i:first-child{top:0}.colon i:last-child{bottom:0}
.text{margin-top:22px;font-size:${isGame ? 32 : 28}px;line-height:1.36;color:${c.text};max-width:880px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.bottom{display:flex;justify-content:space-between;align-items:center;gap:24px}
.url{display:flex;align-items:center;gap:12px;font-stretch:80%;font-weight:600;font-size:24px;color:${c.muted}}
.url i{width:12px;height:12px;background:${c.accent}}
.cta{display:flex;align-items:center;gap:14px;background:${c.accent};color:${c.accentInk};font-weight:700;font-stretch:108%;font-size:25px;padding:16px 26px;white-space:nowrap}
</style></head><body>
<canvas id="c" width="1200" height="630"></canvas><div class="fade"></div><div class="bar"></div>
<div class="wrap">
  <div class="top">
    <div class="brand">${LOGO}<span>Titan Games</span></div>
    ${card.eyebrow ? `<div class="eyebrow">${esc(card.eyebrow)}</div>` : ""}
  </div>
  <div class="main">
    ${chips.length ? `<div class="chips">${chips.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
    <h1 id="t">${title}</h1>
    ${text ? `<div class="text">${esc(text)}</div>` : ""}
  </div>
  <div class="bottom">
    <div class="url"><i></i>${esc(card.url)}</div>
    ${card.cta ? `<div class="cta">${esc(card.cta)}<span aria-hidden="true">→</span></div>` : ""}
  </div>
</div>
<script>
(async () => {
  // Hintergrund: Punktraster wie auf der Website, rechts ein Cluster
  const ctx = document.getElementById("c").getContext("2d");
  let s = ${[...String(card.url)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 2147483646, 7) + 1};
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const game = ${isGame ? "true" : "false"};
  const heat = ["#CFA243", "#A85E36", "#5E46A0", "#2B67B0"];
  const cx = 930, cy = 300;
  for (let y = 0; y < 630; y += 11) for (let x = 0; x < 1200; x += 11) {
    if (x % 66 === 0 || y % 55 === 0 || r() < 0.08) continue;
    const d = Math.hypot(x - cx, (y - cy) * 1.2) + r() * 60;
    if (game && d < 150) { ctx.fillStyle = "${rgba(c.accent, 0.35)}"; ctx.fillRect(x, y, 3, 3); }
    else if (d < 250) {
      const col = game ? "${c.accent}" : heat[Math.min(3, Math.max(0, Math.floor((x - (cx - 250)) / 125)))];
      ctx.globalAlpha = 0.2; ctx.fillStyle = col; ctx.fillRect(x - 3, y - 3, 8, 8);
      ctx.globalAlpha = 1; ctx.fillRect(x, y, 3, 3);
    } else { ctx.fillStyle = "${rgba(c.fg, 0.2)}"; ctx.fillRect(x, y, 2, 2); }
  }
  // Titel so groß wie möglich, höchstens ${maxLines} Zeilen
  await document.fonts.ready;
  const t = document.getElementById("t");
  let size = ${startSize};
  const fits = () => t.scrollWidth <= t.clientWidth + 1 && t.getBoundingClientRect().height <= size * 0.94 * ${maxLines} + 6;
  while (size > 40 && !fits()) { size -= 2; t.style.fontSize = size + "px"; }
  // Gesamthöhe prüfen: notfalls weiter verkleinern
  const main = document.querySelector(".main");
  while (size > 40 && main.scrollHeight > main.clientHeight) { size -= 2; t.style.fontSize = size + "px"; }
  document.body.dataset.ready = "1";
})();
</script></body></html>`;
}

async function launch() {
  const tries = process.env.CI ? [{ channel: "chrome" }, {}] : [{}, { channel: "chrome" }];
  let last;
  for (const opts of tries) {
    try {
      return await chromium.launch(opts);
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

(async () => {
  if (!fs.existsSync(OUT)) {
    console.error("out/ fehlt – zuerst `npm run build` ausführen.");
    process.exit(1);
  }
  const fontUrl = `data:font/woff2;base64,${fs.readFileSync(FONT).toString("base64")}`;

  // Seiten einsammeln
  const cards = new Map(); // Bilddatei → Karte
  const refs = []; // [Seite, Bilddatei]
  for (const file of htmlFiles(OUT)) {
    const html = fs.readFileSync(file, "utf8");
    const img = html.match(/<meta property="og:image" content="([^"]+)"/);
    if (!img) continue;
    const imgPath = decodeURI(new URL(unescape(img[1])).pathname);
    const target = path.join(OUT, imgPath);
    refs.push([path.relative(OUT, file), target]);
    const m = html.match(/<meta name="tg-card" content="([^"]+)"/);
    if (m && !cards.has(target)) cards.set(target, JSON.parse(Buffer.from(unescape(m[1]), "base64").toString("utf8")));
  }

  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [target, card] of cards) {
    await page.setContent(cardHtml(card, fontUrl));
    await page.waitForSelector("body[data-ready]", { timeout: 15000 });
    fs.mkdirSync(path.dirname(target), { recursive: true });
    let quality = 90;
    let buf = await page.screenshot({ type: "jpeg", quality });
    while (buf.length > MAX_BYTES && quality > 60) {
      quality -= 6;
      buf = await page.screenshot({ type: "jpeg", quality });
    }
    fs.writeFileSync(target, buf);
    console.log(`${path.relative(OUT, target).padEnd(40)} ${(buf.length / 1024).toFixed(0).padStart(4)} KB  ${card.kind}  „${card.kind === "game" ? card.game.title : card.title}“`);
  }
  await browser.close();

  // Prüfen: jede Seite zeigt auf ein vorhandenes, kleines Bild
  const problems = [];
  for (const [page, target] of refs) {
    if (!fs.existsSync(target)) problems.push(`${page}: Bild fehlt (${path.relative(OUT, target)})`);
    else if (target.endsWith(".jpg") && fs.statSync(target).size > MAX_BYTES) problems.push(`${page}: Bild über 300 KB`);
  }
  if (problems.length) {
    console.error("\nVorschaubilder unvollständig:\n" + problems.join("\n"));
    process.exit(1);
  }
  console.log(`\n${cards.size} Vorschaubilder für ${refs.length} Seiten erzeugt.`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
