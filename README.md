# titan-games.de

Statische Website von Titan Games, ohne Abhängigkeiten. `node bauen.mjs` schreibt sie nach `out/`, jeder Push auf den Hauptbranch veröffentlicht sie über GitHub Pages.

- `events.mjs`: kommende Events mit Beginn und Ende. Der Countdown rechnet sich daraus selbst, abgelaufene Events verschwinden.
- `seiten.mjs`: alle Texte (Deutsch und Englisch). `recht.mjs`: Impressum und Datenschutz.
- `fest/`: Bilder, Schriften, Filme, Stil und Skript.
- Launcher, Versionsnummern, Neuigkeiten und Serverstand kommen live vom Spielserver (`SERVER` in `bauen.mjs`), `stand.json` ist nur der Rückfall.

Der frühere Stand der Seite liegt im Tag `archiv-website-2026-12`.
