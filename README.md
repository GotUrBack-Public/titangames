# Titan Games — Studio Website

Professionelle Studio-Website mit **Beta-Vorregistrierung (E-Mail + Live-Zähler)**,
**Firebase-Accounts** und einem **gesperrten Kaufen/Download-Bereich**, der beim
Release freigeschaltet wird.

Gebaut mit **Next.js 15 (App Router, Static Export) · TypeScript · Tailwind CSS · Firebase**
(Auth + Firestore, kostenloser **Spark-/Free-Tier**).

---

## 1. Was enthalten ist

| Bereich | Datei | Beschreibung |
|---|---|---|
| Landingpage | `app/page.tsx` | Hero, Spiel, Studio, FAQ, Footer |
| Beta-Vorregistrierung + Zähler | `components/PreRegister.tsx`, `lib/preregister.ts` | E-Mail eintragen, Live-Zähler |
| Konto (Login/Registrierung) | `app/auth/page.tsx` | Firebase Auth (E-Mail + Google) |
| Geschützter Beta-Bereich | `app/beta/page.tsx` | Nur für eingeloggte Nutzer |
| Kaufen & Download | `components/BuySection.tsx` | Bis zum Release gesperrt |
| Firestore-Regeln | `firestore.rules` | Emails bleiben privat |
| Hosting-Konfig | `firebase.json` | Deploy auf Firebase Hosting |

---

## 2. Firebase einrichten (Free Tier)

1. Gehe zu <https://console.firebase.google.com> → **Projekt hinzufügen**.
2. **Authentication → Get started** → aktiviere **E-Mail/Passwort** und (optional) **Google**.
3. **Firestore Database → Create database** (Mode: *Production*).
4. **Project settings → General → Your apps → Web (`</>`)** registrieren.
   - Als Auth-Domain `titangames.store` eintragen (später unter *Authentication → Settings → Authorized domains* ergänzen).
5. Die angezeigten Werte in die `.env.local` kopieren (siehe unten).

### Umgebungsvariablen

```bash
cp .env.local.example .env.local
```

`.env.local` ausfüllen:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=titangames.store
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

> Diese Werte sind **öffentlich** (sie landen im Browser-Bundle) — das ist bei Firebase
> so vorgesehen. Der Schutz kommt aus den **Firestore-Regeln**, nicht aus Geheimhaltung.

### Firestore-Regeln deployen

```bash
npm install -g firebase-tools      # einmalig
firebase login
cp .firebaserc.example .firebaserc   # Projekt-ID eintragen
firebase deploy --only firestore:rules
```

Die Regeln (`firestore.rules`) sorgen dafür, dass:
- **E-Mails privat bleiben** (keine Client-Reads auf `preregistrations`),
- nur **valide Create-Operationen** möglich sind,
- der öffentliche Zähler (`stats/counter`) gelesen/erhöht werden darf.

---

## 3. Lokal entwickeln

```bash
npm install
npm run dev
# -> http://localhost:3000
```

Wichtige Marken-/Release-Settings in `.env.local`:

```
NEXT_PUBLIC_GAME_RELEASED=false        # true = Kaufen/Download freigeschaltet
NEXT_PUBLIC_GAME_NAME="Project Titan"
NEXT_PUBLIC_STUDIO_NAME="Titan Games"
NEXT_PUBLIC_GAME_PRICE="19.99"
NEXT_PUBLIC_STORE_STEAM_URL=...
NEXT_PUBLIC_STORE_ITCH_URL=...
NEXT_PUBLIC_DOWNLOAD_URL=...
```

---

## 4. Bauen & deployen (titangames.store)

```bash
npm run build          # erzeugt statischen Export in ./out
firebase deploy --only hosting
```

### Eigene Domain verbinden

1. Firebase Console → **Hosting → Add custom domain** → `titangames.store`.
2. Die angezeigten **DNS-TXT-/A-Records** bei deinem Domain-Registrar setzen.
3. In **Authentication → Settings → Authorized domains** die Domain hinzufügen.
4. SSL-Zertifikat wird automatisch ausgestellt (einige Minuten).

---

## 5. Wie die Vorregistrierung technisch funktioniert

- Die E-Mail wird **lowercase** normalisiert und als **SHA-256-Hash** als Dokument-ID
  verwendet → die Adresse steht **nicht** im Dokumentnamen, die Sammlung ist privat.
- `setDoc` auf eine neue ID = **Create** (erlaubt). Auf eine bestehende ID = **Update**
  (durch Regeln verboten) → wird als „bereits registriert“ erkannt.
- Der Zähler liegt in `stats/counter` (öffentlich lesbar) und wird bei jeder
  Registrierung um 1 erhöht. Er ist auf dem Free-Tier **manipulierbar**, dient aber
  nur als Marketing-Zahl.

### Skalierung / Spam (später, ohne Free-Tier zu verlassen)

- **Firebase App Check** aktivieren (schützt vor Bots) — kostenlos.
- Optional serverseitige Rate-Limits, sobald du auf Blaze (pay-as-you-go) gehst.

---

## 6. Release-Flip

Wenn das Spiel fertig ist:

1. `NEXT_PUBLIC_GAME_RELEASED=true` setzen.
2. Store-/Download-Links in `.env.local` eintragen.
3. `npm run build && firebase deploy --only hosting`.

Der Bereich **Kaufen & Download** erscheint dann automatisch; vorher sehen Besucher
einen „Release steht aus“-Hinweis mit Link zur Vorregistrierung.

---

## 7. Nächste sinnvolle Schritte

- Echte Screenshots/Trailer in `components/GameShowcase.tsx` einsetzen.
- Social-Links (Discord/X/YouTube) in `components/Footer.tsx` ergänzen.
- Datenschutz/Impressum (Pflicht in DE) als `/datenschutz` & `/impressum` ergänzen.
- E-Mail-Benachrichtigung an das Team bei neuer Vorregistrierung (z. B. via
  Firebase Extension „Trigger Email“ oder Webhook).