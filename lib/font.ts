import localFont from "next/font/local";

/**
 * Archivo (variable, mit Breiten-Achse) – lokal ausgeliefert, nicht von Google.
 * next/font lädt die Datei vorab (preload) und erzeugt eine angepasste Ersatzschrift,
 * damit beim Nachladen nichts springt.
 */
export const archivo = localFont({
  src: "../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  variable: "--font-archivo",
  display: "swap",
  weight: "100 900",
  style: "normal",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  adjustFontFallback: "Arial",
});
