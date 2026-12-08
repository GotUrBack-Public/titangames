# Titan Games – Studio-Website

Die Website von Titan Games unter **titan-games.de**: Spiele, Vorregistrierung, Downloads
und Neuigkeiten – auf Deutsch (`/`) und Englisch (`/en/`), mit hellem und dunklem Design.

- **Technik:** Next.js (statischer Export), React, TypeScript, Tailwind CSS
- **Hosting:** GitHub Pages, automatisch bei jedem Push auf den Hauptbranch
- **Live schalten:** siehe [`docs/LIVEGANG.md`](docs/LIVEGANG.md)

## Lokal starten

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # erzeugt den Ordner out/
npm run check      # warnt, wenn Pflichtangaben fehlen
```

## Inhalte pflegen

Fast alles steht in drei Dateien. An den Komponenten musst du dafür nichts ändern.

| Datei              | Inhalt                                                                  |
|--------------------|-------------------------------------------------------------------------|
| `lib/site.ts`      | Name, Kontaktadressen, Social-Links, Impressum, Dienstleister, Google   |
| `content/games.ts` | Alle Spiele mit Status, Texten, Farben (dunkel + hell), Fahrplan, FAQ   |
| `content/news.ts`  | Neuigkeiten und Devlogs                                                 |

Texte stehen immer in beiden Sprachen nebeneinander:

```ts
tagline: {
  de: "Jeder Ausbruch beginnt mit einem einzigen Fall.",
  en: "Every outbreak starts with a single case.",
},
```

Texte, die auf vielen Seiten vorkommen (Navigation, Formular, Versprechen), stehen in
`lib/i18n.ts` unter `ui`. Die Texte einer einzelnen Seite stehen oben in ihrer Datei unter
`views/` (zum Beispiel `views/studio.tsx`), jeweils als `de` und `en`.

### Aufbau

| Ordner / Datei      | Inhalt                                                             |
|---------------------|--------------------------------------------------------------------|
| `app/(de)/`         | Deutsche Adressen (`/spiele/`, `/studio/` …)                        |
| `app/(en)/en/`      | Englische Adressen (`/en/games/`, `/en/studio/` …)                  |
| `views/`            | Die eigentlichen Seiten, gemeinsam für beide Sprachen               |
| `lib/i18n.ts`       | Sprachen, Adressen beider Sprachen, gemeinsame Texte                |
| `lib/seo.ts`        | Titel, hreflang, Open Graph und strukturierte Daten für Google      |
| `lib/theme.ts`      | Helles/dunkles Design (Wahl wird im Browser gespeichert)            |

### Ein neues Spiel anlegen

Einen Eintrag in `content/games.ts` ergänzen. Startseite, Spieleliste, die Seite
`/spiele/<slug>/` bzw. `/en/games/<slug>/`, Navigation und Sitemap aktualisieren sich
automatisch. Jedes Spiel bringt seine eigene Farbwelt mit: `theme` für das dunkle und
`themeLight` für das helle Design.

### Status eines Spiels

| `status`          | Was die Seite zeigt                                 |
|-------------------|-----------------------------------------------------|
| `announced`       | Spielseite ohne Formular                            |
| `preregistration` | Vorregistrierungs-Formular                          |
| `beta`            | Formular, Hinweis „Beta läuft“                      |
| `released`        | 1-Klick-Download, sobald `download` ausgefüllt ist  |

### Ein Spiel veröffentlichen

1. Die Datei hochladen, zum Beispiel in Cloudflare R2. Damit der Klick direkt den Download
   startet, die Datei mit dem Header `Content-Disposition: attachment` ausliefern.
2. In `content/games.ts` setzen:

```ts
status: "released",
download: {
  url: "https://downloads.titan-games.de/outbreak-zero/1.0.0/OutbreakZero-Setup.exe",
  fileName: "OutbreakZero-Setup.exe",
  sizeBytes: 8_400_000_000,
  version: "1.0.0",
  platform: "Windows",
  releasedAt: "2027-03-14",
  sha256: "…", // optional
},
```

3. Committen und pushen. Ein paar Minuten später ist der Download live.

### Bilder und Trailer

- Screenshots nach `public/games/<slug>/` legen und in `media` eintragen, mit
  Bildbeschreibung in beiden Sprachen (`alt: { de: "…", en: "…" }`). Die Galerie erscheint
  automatisch.
- Vorschaubilder für soziale Netzwerke und App-Icons erzeugt `node scripts/make-images.js`.
- Für den Trailer die YouTube-ID in `trailerYouTubeId` eintragen. Das Video wird erst nach
  einem Klick geladen, also datenschutzfreundlich.

## Vorregistrierung und Backend

Die Vorregistrierung läuft über **Supabase** (Datenbank in Frankfurt) und **Resend**
(E-Mail-Versand aus Irland) mit Double-Opt-in:

1. Formular auf der Spielseite → Bestätigungs-Mail mit Link auf `/bestaetigen/?token=…`
2. Klick auf den Link → Adresse ist bestätigt, Willkommens-Mail mit Abmelde-Link
3. Abmelde-Link → `/abmelden/?token=…` → nach Klick auf „Jetzt abmelden“ wird die Adresse gelöscht

| Datei                                         | Inhalt                                                  |
| --------------------------------------------- | ------------------------------------------------------- |
| `supabase/migrations/`                        | Tabellen `preregistrations` und `preregistration_attempts` |
| `supabase/functions/preregister/handler.ts`   | Anmeldung, Bestätigung, Abmeldung, Rate-Limit           |
| `supabase/functions/preregister/mail.ts`      | Texte der E-Mails (Deutsch und Englisch)                |
| `supabase/config.toml`                        | Welche Funktionen veröffentlicht werden                 |
| `lib/preregister.ts`, `components/OptinPanel.tsx` | Website-Seite der Anmeldung                         |

**Veröffentlichen:** Supabase ist mit diesem Repository verbunden. Nach dem Merge in den
Hauptbranch spielt Supabase neue Migrationen und die Funktion automatisch ein.

**Neues Spiel für die Vorregistrierung freischalten:** Slug und Name in `GAMES` in
`supabase/functions/preregister/handler.ts` ergänzen (zusätzlich zu `content/games.ts`).

**Einträge ansehen:** Supabase → Table Editor → `preregistrations`. Bestätigt ist, wer bei
`confirmed_at` ein Datum hat, `wants_testing` zeigt Tester-Interesse. Unbestätigte Einträge werden
nach 7 Tagen automatisch gelöscht. Die Übersicht pro Spiel (bestätigt, Tester, neu in 7/30 Tagen)
steht in **`preregistration_stats`**.

**Zähler:** Auf der Spielseite steht „1.234 bereits vorregistriert“ (nur bestätigte). Unter
`preregCounterMin` in `lib/site.ts` (Standard 50) steht stattdessen „Sei unter den Ersten“.

**Feedback-Formular** (Studio- und Support-Seite): landet in Supabase in der Tabelle `feedback`
und als Mail bei info@titan-games.de – mit Antwortadresse, falls angegeben. Bearbeitetes
Feedback kannst du mit einem Datum in `handled_at` markieren. Code: `supabase/functions/feedback/`.

**RSS:** `/neuigkeiten/feed.xml` und `/en/news/feed.xml` entstehen automatisch aus `content/news.ts`.

**Geheime Schlüssel** stehen nur in Supabase unter Edge Functions → Secrets
(`RESEND_API_KEY`), nie im Code.

## Store und Benutzerkonten

**Store** (`/store/`, `/en/store/`): zeigt alle Spiele aus `content/games.ts` mit Status, Version,
Plattform, Größe, Release und Preis. Felder dafür in `content/games.ts`:

| Feld                      | Wirkung                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| `price`                   | `{ eur: 19.99 }` oder `"free"`; ohne Feld steht „Preis folgt“        |
| `checkoutUrl`             | Link zur Bezahlseite (z. B. Paddle, Lemon Squeezy, Stripe Payment Link). Ohne Link steht „Kauf bald möglich“ (inaktiv) |
| `versionLabel`            | Text für „Version“, solange es noch keinen Download gibt             |
| `downloadRequiresAccount` | Download-Button führt erst zur Anmeldung                             |

**Konten** (`/konto/`, `/en/account/`) laufen über **Supabase Auth**: Registrieren mit
Bestätigungs-Mail, Anmelden, Passwort vergessen (`/konto/passwort/`), Bibliothek, Vorregistrierung
mit einem Klick, Anzeigename, Passwort ändern, Konto löschen.

| Datei                                           | Inhalt                                                     |
| ----------------------------------------------- | ---------------------------------------------------------- |
| `supabase/migrations/20261208160000_accounts.sql` | Tabellen `profiles`, `entitlements` (Bibliothek), Funktionen fürs Konto, tägliches Aufräumen |
| `supabase/functions/public-config/`             | gibt der Website Projekt-URL und Publishable Key           |
| `supabase/templates/`                           | E-Mail-Vorlagen (Deutsch/Englisch) zum Einfügen im Dashboard |
| `lib/supabase.ts`, `components/AccountApp.tsx`  | Konto-Seiten im Browser                                    |

**Spiel in die Bibliothek eines Kontos legen** (z. B. Tester-Zugang oder Geschenk):
Supabase → Table Editor → `entitlements` → Insert row: `user_id` (aus Authentication → Users),
`game` (Slug, z. B. `outbreak-zero`), `kind` (`tester`, `gift`, `purchase` oder `free`).

**Aufräumen:** Jede Nacht löscht die Datenbank Anmelde-Protokolle älter als 30 Tage und Konten,
die nach 7 Tagen noch nicht bestätigt sind (Job `titan-cleanup-accounts`, siehe Integrations → Cron).

Einmalige Einstellungen im Supabase-Dashboard: siehe [docs/LIVEGANG.md](docs/LIVEGANG.md#7-benutzerkonten-einschalten).

## Link-Vorschau (WhatsApp, Discord, X …)

Jede Seite hat ihr eigenes Vorschaubild (1200 × 630), das beim Teilen eines Links erscheint:
Studio-Seiten im Studio-Design, Spielseiten in den Farben des Spiels, Neuigkeiten mit Datum.
Die Bilder entstehen automatisch bei jedem Build (`npm run og` im GitHub-Workflow) aus den
Angaben in `pageMetadata(… card: { … })` – für neue Spiele und Neuigkeiten ist nichts zu tun.
Lokal ansehen: `npm run build && npm run og`, dann liegen sie in `out/og/`.

Nach einer Änderung zeigt WhatsApp/Discord manchmal noch das alte Bild (Zwischenspeicher der
Apps). Neu laden lässt es sich z. B. mit dem Facebook Sharing Debugger
(developers.facebook.com/tools/debug → „Scrape Again“), der auch WhatsApp betrifft.

## Community-Box (Instagram und Discord)

Oben auf der Startseite, im ersten Bild: Instagram @titan_games.de mit Profilbild, Followern und
Beiträgen, darunter Discord mit Server-Bild, Mitgliedern und „online“ (bis der Server steht: Platzhalter
„Startet bald“). Die Zahlen holt die Edge Function `social` (`supabase/functions/social/`) und speichert
sie zwischen (Instagram 30 Minuten, Discord 10 Minuten). Besucher verbinden sich dabei nie selbst mit
Instagram oder Discord.

- **Instagram:** einmalig einen Schlüssel als Secret `INSTAGRAM_ACCESS_TOKEN` eintragen – Anleitung in
  [docs/LIVEGANG.md](docs/LIVEGANG.md#8-instagram-follower-in-der-community-box-zählen). Ohne Schlüssel zeigt
  die Box Link und Bild, aber keine Zahlen. Der Schlüssel wird automatisch verlängert.
- **Discord:** Einladungscode in `lib/site.ts` (`community.discordInvite`) und in
  `supabase/functions/social/handler.ts` (`DISCORD_INVITE`) eintragen.

## Design

- **Studio-Ebene:** gebürstetes Titan (hell), Graphit als Schriftfarbe. Die Signatur sind
  die Anlauffarben von erhitztem Titan (Gold, Bronze, Violett, Blau): im Logo, als Linie
  über dem Footer und als Markierung der aktiven Navigation.
- **Hell und dunkel:** Oben rechts umschaltbar, sonst gilt die Einstellung des Geräts. Die
  Studio-Farben sind CSS-Variablen (`app/globals.css`), der Footer bleibt immer dunkel.
- **Spiel-Ebene:** Jedes Spiel hat eine eigene Welt in seiner Farbe, in beiden Designs. Outbreak:Zero
  hat eine interaktive Ausbruchs-Karte im Hero: Ein Klick setzt einen neuen Herd.
- **Schrift:** Archivo als variable Schrift, selbst gehostet. Gestreckt für Überschriften,
  schmal für Metadaten.
- Barrierearm: Tastatur-Fokus, „Zum Inhalt springen“, reduzierte Bewegung wird respektiert.
