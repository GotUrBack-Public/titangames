// Prüft vor dem Build, ob Pflichtangaben fehlen. Warnt nur, bricht den Build nicht ab.
// Mit STRICT=1 schlägt der Check fehl (z. B. kurz vor dem Livegang).
import { readFileSync } from "node:fs";

const site = readFileSync(new URL("../lib/site.ts", import.meta.url), "utf8");
const required = ["owner", "street", "city", "responsibleForContent"];
const missing = required.filter((key) => new RegExp(`${key}:\\s*""`).test(site));

const privacy = readFileSync(new URL("../app/datenschutz/page.tsx", import.meta.url), "utf8");
const placeholders = (privacy.match(/\[[^\]]*eintragen\]/g) ?? []).length;

let problems = 0;
if (missing.length) {
  problems++;
  console.warn(`⚠  Impressum unvollständig – in lib/site.ts ausfüllen: ${missing.map((k) => `legal.${k}`).join(", ")}`);
}
if (placeholders) {
  problems++;
  console.warn(`⚠  Datenschutzerklärung enthält noch ${placeholders} Platzhalter "[… eintragen]" (Anbieter für Backend, Mails, Downloads).`);
}
if (!problems) console.log("✓ Inhalte vollständig.");
if (problems && process.env.STRICT === "1") process.exit(1);
