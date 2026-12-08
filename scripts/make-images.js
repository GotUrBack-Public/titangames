// Erzeugt die Vorschaubilder und Icons in public/:
//   og.png / og-en.png (Social-Vorschau DE/EN), apple-touch-icon.png,
//   icon-192.png, icon-512.png, icon-maskable-512.png (Web-Manifest, Google)
// Aufruf: node scripts/make-images.js  (benötigt Playwright)
const { chromium } = require("playwright");
const path = require("path");
const pub = (f) => path.resolve(__dirname, "../public", f);
const og = "file://" + path.resolve(__dirname, "og.html");
const icon = "file://" + pub("icon.svg");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [q, file] of [["", "og.png"], ["?lang=en", "og-en.png"]]) {
    await p.goto(og + q);
    await p.waitForTimeout(400);
    await p.screenshot({ path: pub(file) });
  }
  // Icons: Logo-Kachel randlos, maskable mit Sicherheitsabstand auf Graphit
  for (const [size, file, pad] of [
    [180, "apple-touch-icon.png", 0],
    [192, "icon-192.png", 0],
    [512, "icon-512.png", 0],
    [512, "icon-maskable-512.png", 0.12],
  ]) {
    await p.setViewportSize({ width: size, height: size });
    const inner = Math.round(size * (1 - pad * 2));
    await p.setContent(
      `<body style="margin:0;width:${size}px;height:${size}px;display:grid;place-items:center;background:#1A1E22"><img src="${icon}" width="${inner}" height="${inner}"></body>`
    );
    await p.waitForTimeout(150);
    await p.screenshot({ path: pub(file) });
  }
  await b.close();
})();
