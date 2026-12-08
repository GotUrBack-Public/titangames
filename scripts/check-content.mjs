// Prüft vor dem Build, ob Pflichtangaben fehlen. Warnt nur, bricht den Build nicht ab.
// Mit STRICT=1 schlägt der Check fehl (z. B. kurz vor dem Livegang).
import { readFileSync } from "node:fs";

const site = readFileSync(new URL("../lib/site.ts", import.meta.url), "utf8");
const empty = (key) => new RegExp(`\\b${key}:\\s*""`).test(site);

const required = ["owner", "street", "postalCode", "city", "responsibleForContent"];
const missing = required.filter(empty);
const providers = ["database", "email", "downloads"].filter(empty);

let problems = 0;
if (missing.length) {
  problems++;
  console.warn(`⚠  Impressum unvollständig – in lib/site.ts ausfüllen: ${missing.map((k) => `legal.${k}`).join(", ")}`);
}
if (providers.length) {
  problems++;
  console.warn(
    `⚠  Datenschutzerklärung: Dienstleister fehlen – in lib/site.ts ausfüllen: ${providers.map((k) => `providers.${k}`).join(", ")}`
  );
}
if (!problems) console.log("✓ Inhalte vollständig.");
if (problems && process.env.STRICT === "1") process.exit(1);
