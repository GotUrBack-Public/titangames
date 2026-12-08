// Erzeugt public/og.png (Social-Vorschau) und public/apple-touch-icon.png.
// Aufruf: node scripts/make-images.js  (benötigt Playwright)
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto("file://" + path.resolve(__dirname, "og.html"));
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.resolve(__dirname, "../public/og.png") });
  await p.setViewportSize({ width: 180, height: 180 });
  await p.setContent(`<body style="margin:0"><img src="file://${path.resolve(__dirname, "../public/icon.svg")}" width="180" height="180"></body>`);
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.resolve(__dirname, "../public/apple-touch-icon.png") });
  await b.close();
})();
