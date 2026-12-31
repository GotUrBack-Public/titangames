// Prüft die gebaute Seite: jeder interne Verweis, jedes Bild und jeder Sprung muss existieren.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
const alle = readdirSync("out", { recursive: true }).map((p) => p.replaceAll("\\", "/")).filter((p) => p.endsWith(".html"));
let fehler = 0;
const datei = (u) => { const p = "out" + decodeURI(u); return existsSync(p) && statSync(p).isDirectory() ? p.replace(/\/?$/, "/index.html") : p; };
for (const s of alle) {
  const h = readFileSync("out/" + s, "utf8");
  const ziele = [...h.matchAll(/(?:href|src|poster|data-bild)="([^"]+)"/g)].map((m) => m[1]).concat([...h.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((x) => x.trim().split(" ")[0])));
  for (const z of ziele) {
    const [u, anker] = z.replace("https://titan-games.de", "").split("#");
    if (/^(https?:|mailto:|data:)/.test(u)) continue;
    const d = u ? datei(u.split("?")[0]) : "out/" + s;
    if (!existsSync(d)) { console.log(s, "fehlt:", z); fehler++; }
    else if (anker && !readFileSync(d, "utf8").includes(`id="${anker}"`)) { console.log(s, "Anker fehlt:", z); fehler++; }
  }
  if (/undefined|\[object/.test(h)) { console.log(s, "enthält undefined"); fehler++; }
}
console.log(alle.length, "Seiten,", fehler, "Fehler"); process.exit(fehler ? 1 : 0);
