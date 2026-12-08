// Ohne "use client": wird im Server-Layout als Text in den <head> geschrieben.
export type Theme = "light" | "dark";
export const THEME_KEY = "tg-theme";

/**
 * Läuft im <head> vor dem ersten Zeichnen: setzt data-theme auf <html>,
 * damit es beim Laden nicht hell aufblitzt. Gespeicherte Wahl hat Vorrang,
 * sonst gilt die Einstellung des Geräts.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","light")}})();`;

