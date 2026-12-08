# titan-games.de live schalten

Die Seite wird automatisch über **GitHub Pages** veröffentlicht. Jeder Push auf den
Hauptbranch des Repositorys baut sie neu. Aktuell heißt er `kilo/witty-sector-vh8`, später
gern `main` (siehe Schritt 2). Du musst nur einmal ein paar Dinge erledigen, dann ist sie
unter **https://titan-games.de** erreichbar.

---

## 1. Impressum ausfüllen (Pflicht in Deutschland)

In `lib/site.ts` den Block `legal` ausfüllen: Name bzw. Firma, Straße, PLZ, Ort und die
verantwortliche Person. Falls vorhanden, auch Registereintrag und USt-IdNr. Die Angaben
erscheinen automatisch im deutschen und englischen Impressum, auf der Studio-Seite unter
„Unternehmen“ und in den Daten für Google. Solange etwas fehlt, steht im Impressum ein
gelber Hinweis `[… fehlt]`, und `npm run check` warnt.

Lass die Datenschutzerklärung vor dem Livegang einmal prüfen, am besten mit einem Generator
wie dem von eRecht24 oder durch eine Anwältin bzw. einen Anwalt. Supabase und Resend stehen
schon drin. Schließe mit beiden den Vertrag zur Auftragsverarbeitung (DPA) ab:

- Supabase: Dashboard → Organization → Legal Documents → DPA
- Resend: Settings → Documents bzw. resend.com/legal/dpa

## 2. Änderungen in den Hauptbranch bringen

Den Pull Request auf GitHub mergen. Danach startet unter **Actions** der Workflow
„Website veröffentlichen“.

Empfohlen, aber optional: Den Hauptbranch in `main` umbenennen, unter **Settings → General →
Default branch → Stift-Symbol**. Der Workflow erkennt den neuen Namen automatisch.

## 3. GitHub Pages einschalten

Im Repository **GotUrBack-Public/titangames**:

1. **Settings → Pages**
2. Bei **Source** die Option **GitHub Actions** wählen.
3. Bei **Custom domain** `titan-games.de` eintragen und **Save** klicken.
4. Sobald der DNS-Check grün ist (nach Schritt 4), den Haken bei **Enforce HTTPS** setzen.
5. **Seite einmal neu bauen:** **Actions → Website veröffentlichen → Run workflow**. Ohne
   eigene Domain liegt die Seite unter `goturback-public.github.io/titangames/`. Erst der neue
   Lauf baut sie für das Hauptverzeichnis von `titan-games.de`.

Empfohlen gegen Domain-Übernahme: Unter **Organisation → Settings → Pages → Verified
domains** die Domain verifizieren. GitHub zeigt dir dafür einen TXT-Eintrag, den du wie in
Schritt 4 bei deinem Domain-Anbieter anlegst.

## 4. DNS-Einträge setzen

Die Einträge in der Tabelle unten gelten bei jedem Domain-Anbieter (IONOS, Strato,
Namecheap, Cloudflare …). Nur die Menüs heißen anders, meist „DNS-Einstellungen“ oder
„DNS verwalten“. Bei anderen Anbietern steht für `@` manchmal ein leeres Feld oder
`titan-games.de` selbst.

Hier der Weg bei Namecheap: **Domain List → titan-games.de → Manage**.

1. Unter **Nameservers** muss **Namecheap BasicDNS** ausgewählt sein.
2. Wechsle zum Reiter **Advanced DNS**.
3. **Lösche** die Standard-Einträge von Namecheap, falls vorhanden:
   - `CNAME Record  www  parkingpage.namecheap.com`
   - `URL Redirect Record  @  …`
4. **Füge diese Einträge hinzu** (*Add New Record*):

| Type  | Host | Value                          | TTL       |
|-------|------|--------------------------------|-----------|
| A     | @    | `185.199.108.153`              | Automatic |
| A     | @    | `185.199.109.153`              | Automatic |
| A     | @    | `185.199.110.153`              | Automatic |
| A     | @    | `185.199.111.153`              | Automatic |
| CNAME | www  | `goturback-public.github.io.`  | Automatic |

Optional für IPv6 kommen vier **AAAA**-Einträge mit Host `@` dazu:
`2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`.

Die Umstellung dauert meist nur Minuten, im Extremfall bis zu 24 Stunden. Danach in
GitHub **Enforce HTTPS** aktivieren (Schritt 3.4) und die Seite einmal neu bauen
(Schritt 3.5). Fertig.

## 5. E-Mail-Adressen einrichten

Die Seite nennt zwei Adressen:

| Adresse                  | Wofür                                                          |
|--------------------------|----------------------------------------------------------------|
| `support@titan-games.de` | Hilfe bei Vorregistrierung, Downloads, Installation, Fehlern    |
| `info@titan-games.de`    | Feedback, Änderungswünsche, Bewerbungen, Presse, alles andere   |

Damit dort Mails ankommen, gibt es zwei Wege:

- **Kostenlos:** Die meisten Anbieter bieten eine E-Mail-Weiterleitung auf deine private
  Adresse an. Bei Namecheap heißt sie **Domain → Redirect Email**, dabei wird unter
  *Mail Settings* automatisch „Email Forwarding“ gesetzt.
- **Professionell:** Ein Postfach wie Google Workspace, Zoho Mail oder Namecheap Private
  Email. Der Anbieter nennt dir die MX-Einträge.

Die A- und CNAME-Einträge aus Schritt 4 bleiben davon unberührt.

## 6. Bei Google anmelden (Search Console)

Damit Google die Seite schnell findet und du siehst, wie sie gefunden wird:

1. **https://search.google.com/search-console** öffnen, mit deinem Google-Konto anmelden.
2. **Property hinzufügen → Domain** wählen und `titan-games.de` eingeben.
3. Google zeigt einen **TXT-Eintrag** (`google-site-verification=…`). Bei Namecheap unter
   **Advanced DNS → Add New Record → TXT Record**, Host `@`, Value = der ganze Text.
   Danach in der Search Console auf **Bestätigen** klicken (kann ein paar Minuten dauern).
4. Links **Sitemaps** öffnen, `sitemap.xml` eintragen und **Senden**.
5. Optional dasselbe bei **Bing Webmaster Tools** (bing.com/webmasters): Dort kannst du die
   Daten direkt aus der Search Console übernehmen.

Statt des TXT-Eintrags geht auch die Methode „HTML-Tag“: Den Wert aus `content="…"` in
`lib/site.ts` bei `googleSiteVerification` eintragen und pushen.

Was die Seite für Google schon mitbringt: deutsche und englische Fassung mit
hreflang-Verweisen, eine Sitemap mit allen Seiten in beiden Sprachen, Canonical-Links,
Vorschaubilder für soziale Netzwerke (DE und EN) und strukturierte Daten (Unternehmen mit
Sitz in Deutschland, Website, Spiel, Fragen und Antworten, Artikel, Brotkrumen).

## 7. Benutzerkonten einschalten

Die Konto-Seite (`/konto/`) funktioniert erst, wenn diese Einstellungen im
**Supabase-Dashboard** gesetzt sind. Das geht nur dort, nicht über den Code. Dauer: etwa 10 Minuten.

**a) Adressen für die Links in den Mails** – *Authentication → URL Configuration*

- **Site URL:** `https://titan-games.de`
- **Redirect URLs** → *Add URL:* `https://titan-games.de/**`

Ohne diesen Schritt zeigen die Links in den Konto-Mails auf `localhost` und funktionieren nicht.

**b) Mails über Resend verschicken** – *Authentication → Emails → SMTP Settings* → *Enable custom SMTP*

| Feld         | Wert                         |
| ------------ | ---------------------------- |
| Sender email | `support@titan-games.de`     |
| Sender name  | `Titan Games`                |
| Host         | `smtp.resend.com`            |
| Port         | `465`                        |
| Username     | `resend`                     |
| Password     | ein Resend-API-Key           |

Tipp: Leg in Resend dafür einen eigenen Key an (*API Keys → Create*, Berechtigung *Sending access*,
Name z. B. `supabase-auth`) und füge ihn **nur hier im Dashboard** ein. Ohne eigenes SMTP schickt
Supabase Konto-Mails nur an Mitglieder deines Supabase-Teams.

**c) Mail-Vorlagen (Deutsch/Englisch)** – *Authentication → Emails → Templates*

Für jede Vorlage den **Betreff** aus der Tabelle eintragen und beim Inhalt auf *Source* klicken und
den kompletten Inhalt der Datei aus `supabase/templates/` einfügen. Pflicht sind die ersten beiden.

| Vorlage              | Datei                | Betreff |
| -------------------- | -------------------- | ------- |
| Confirm signup       | `confirmation.html`  | `{{ if eq .Data.lang "en" }}Confirm your Titan Games account{{ else }}Bestätige dein Konto bei Titan Games{{ end }}` |
| Reset password       | `recovery.html`      | `{{ if eq .Data.lang "en" }}Reset your Titan Games password{{ else }}Passwort für Titan Games zurücksetzen{{ end }}` |
| Change email address | `email_change.html`  | `{{ if eq .Data.lang "en" }}Confirm your new email address{{ else }}Neue E-Mail-Adresse bestätigen{{ end }}` |
| Magic link           | `magic_link.html`    | `{{ if eq .Data.lang "en" }}Your Titan Games sign-in link{{ else }}Dein Anmelde-Link für Titan Games{{ end }}` |

**d) Passwort-Regeln** – *Authentication → Sign In / Providers → Email*

- **Confirm email:** eingeschaltet lassen
- **Minimum password length:** `8`

**e) Bot-Schutz (CAPTCHA) ausgeschaltet lassen** – *Authentication → Attack Protection*

- **Enable Captcha protection:** aus. Die Website zeigt kein CAPTCHA an. Ist es eingeschaltet,
  scheitern Anmelden, Registrieren und „Passwort vergessen“ (Fehler `captcha_failed`).

**Testen:** `https://titan-games.de/konto/` → *Registrieren* mit deiner eigenen Adresse → Mail kommt
von support@titan-games.de → Link anklicken → du bist angemeldet. Danach *Passwort vergessen* einmal
ausprobieren.

---

## 8. Instagram-Follower in der Community-Box zählen

Die Community-Box oben auf der Startseite zeigt @titan_games.de schon jetzt mit Bild und
„Folgen“-Button. Damit sie Follower und Beiträge **automatisch zählt**, braucht der Server einmalig
einen Zugangsschlüssel von Instagram. Kostenlos, Dauer etwa 15 Minuten.

**a) Instagram-Konto auf „professionell“ umstellen** – in der Instagram-App: Profil → Menü (☰) →
*Kontotyp und Tools* → *Zu professionellem Konto wechseln* → *Creator* oder *Unternehmen*.
Für deine Follower ändert sich nichts.

**b) App bei Meta anlegen** – https://developers.facebook.com/apps (mit Facebook anmelden, beim ersten
Mal als Entwickler registrieren) → *App erstellen*

- **App-Name:** `Titan Games Website`
- **Anwendungsfall:** *Nachrichten und Inhalte auf Instagram verwalten* (Instagram API)
- Unternehmensportfolio: überspringen

**c) Schlüssel erzeugen** – in der App: *Anwendungsfälle* → Instagram → *Anpassen* →
*API-Einrichtung mit Instagram-Login* → bei *Zugriffsschlüssel generieren* auf *Konto hinzufügen*,
mit @titan_games.de anmelden und erlauben → beim Konto auf *Token generieren* → Schlüssel kopieren.

Meldet Meta, dass das Konto keine Rolle in der App hat: *App-Rollen → Rollen → Instagram-Tester
hinzufügen* → `titan_games.de`. Dann in Instagram unter *Einstellungen → Apps und Websites →
Tester-Einladungen* annehmen und c) wiederholen.

**d) Schlüssel in Supabase eintragen** – *Edge Functions → Secrets*
(https://supabase.com/dashboard/project/itpeyslgalhmwfqdpxex/functions/secrets) → *Add new secret*

| Name                     | Wert                   |
| ------------------------ | ---------------------- |
| `INSTAGRAM_ACCESS_TOKEN` | der Schlüssel aus c)   |

Den Schlüssel **nur dort** eintragen – nicht in den Code und nicht in einen Chat.

Fertig: Spätestens nach 30 Minuten stehen die Zahlen in der Box. Instagram-Schlüssel laufen nach
60 Tagen ab – die Website verlängert ihn automatisch, du musst nichts mehr tun. Die App darf im
Entwicklungsmodus bleiben; eine Prüfung durch Meta ist nicht nötig, weil nur dein eigenes Konto
gelesen wird.

**Discord:** Sobald der Server steht, einen Einladungslink erstellen (*Leute einladen* →
*Einladungslink bearbeiten* → *Läuft ab: Nie*) und den Code (z. B. `AbCd1234` aus
`discord.gg/AbCd1234`) in `lib/site.ts` (`community.discordInvite`) **und**
`supabase/functions/social/handler.ts` (`DISCORD_INVITE`) eintragen. Mitglieder und „online“ zählt
die Box dann ohne Schlüssel.

---

## Prüfen, ob alles läuft

- `https://titan-games.de` und `https://www.titan-games.de` öffnen die Seite.
- Im Browser erscheint das Schloss-Symbol (HTTPS).
- Unter GitHub **Actions** ist der letzte Lauf grün.
- `https://titan-games.de/en/` zeigt die englische Fassung, oben rechts wechselt **DE | EN**
  die Sprache, das Mond- bzw. Sonnen-Symbol das Design.
- Strukturierte Daten testen: **https://search.google.com/test/rich-results** mit
  `https://titan-games.de/spiele/outbreak-zero/`.

Wenn etwas hakt: In **Settings → Pages** zeigt GitHub an, ob die DNS-Einträge stimmen.
