import Link from "next/link";
import { PageIntro } from "@/components/StudioBlocks";
import { paths, type Lang } from "@/lib/i18n";
import { graph, homeCrumb, ldBreadcrumbs, ldWebPage, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { JsonLd } from "./shell";

/** Fehlende Pflichtangaben werden auffällig markiert, damit sie vor dem Livegang auffallen. */
function V({ value, label }: { value: string; label: string }) {
  if (value) return <>{value}</>;
  return <mark className="bg-heat-gold/40 px-1 text-graphite">[{label}]</mark>;
}

const l = site.legal;
const cityLine = [l.postalCode, l.city].filter(Boolean).join(" ");
const addressLine = (de: boolean) => (de ? `${l.region}, ${l.country}` : `${l.regionEn}, Germany`);

/* ===================================================================== */
/* Impressum / Legal notice                                              */
/* ===================================================================== */

export function imprintMetadata(lang: Lang) {
  return pageMetadata({
    lang,
    path: paths.imprint,
    title: lang === "de" ? "Impressum" : "Legal notice",
    description:
      lang === "de"
        ? "Impressum von Titan Games – Anbieterkennzeichnung nach § 5 DDG. Titan Games ist ein in Deutschland angemeldetes Unternehmen."
        : "Legal notice (Impressum) of Titan Games under German law (§ 5 DDG). Titan Games is a company registered in Germany.",
  });
}

export function ImprintView({ lang }: { lang: Lang }) {
  const de = lang === "de";
  const title = de ? "Impressum" : "Legal notice";
  const missing = de ? " fehlt" : " missing";
  return (
    <>
      <PageIntro title={title}>
        {!de && <p>Information pursuant to German law (Impressum). The German version is legally binding.</p>}
      </PageIntro>
      <section className="bg-titan-50">
        <div className="page-x py-14 sm:py-20">
          <div className="prose-titan">
            <h2>{de ? "Angaben gemäß § 5 DDG" : "Information pursuant to § 5 DDG (German Digital Services Act)"}</h2>
            <p>
              <V value={l.owner} label={(de ? "Name / Firma" : "Name / company") + missing} />
              <br />
              {l.managingDirector && (
                <>
                  {de ? "Geschäftsführer" : "Managing director"}: {l.managingDirector}
                  <br />
                </>
              )}
              <V value={l.street} label={(de ? "Straße und Hausnummer" : "Street and number") + missing} />
              <br />
              <V value={cityLine} label={(de ? "PLZ und Ort" : "Postcode and city") + missing} />
              <br />
              {addressLine(de)}
            </p>

            <h2>{de ? "Kontakt" : "Contact"}</h2>
            <p>
              {de ? "E-Mail" : "Email"}: <a href={`mailto:${l.email}`}>{l.email}</a>
              <br />
              Support: <a href={`mailto:${site.contact.support}`}>{site.contact.support}</a>
              {l.phone && (
                <>
                  <br />
                  {de ? "Telefon" : "Phone"}: {l.phone}
                </>
              )}
            </p>

            {l.register && (
              <>
                <h2>{de ? "Registereintrag" : "Register entry"}</h2>
                <p>{l.register}</p>
              </>
            )}

            {l.vatId && (
              <>
                <h2>{de ? "Umsatzsteuer-ID" : "VAT ID"}</h2>
                <p>
                  {de
                    ? "Umsatzsteuer-Identifikationsnummer gemäß § 27 a UStG"
                    : "VAT identification number pursuant to § 27 a UStG"}
                  : {l.vatId}
                </p>
              </>
            )}

            <h2>
              {de
                ? "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV"
                : "Responsible for content pursuant to § 18 (2) MStV"}
            </h2>
            <p>
              <V value={l.responsibleForContent} label={(de ? "Name" : "Name") + missing} />
              {l.responsibleForContent && (
                <>
                  <br />
                  {de ? "Anschrift wie oben" : "Address as above"}
                </>
              )}
            </p>

            <h2>{de ? "Verbraucherstreitbeilegung" : "Consumer dispute resolution"}</h2>
            <p>
              {de
                ? "Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen."
                : "We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board."}
            </p>

            <h2>{de ? "Haftung für Inhalte und Links" : "Liability for content and links"}</h2>
            <p>
              {de
                ? "Die Inhalte dieser Seiten wurden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität können wir jedoch keine Gewähr übernehmen. Für Inhalte externer Links sind ausschließlich deren Betreiber verantwortlich; zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar."
                : "The content of these pages has been created with care. However, we cannot guarantee that it is accurate, complete or up to date. The operators of linked external sites are solely responsible for their content; no legal violations were apparent at the time of linking."}
            </p>

            <h2>{de ? "Urheberrecht" : "Copyright"}</h2>
            <p>
              {de
                ? `Die Inhalte, Spiele, Grafiken und Marken auf dieser Website sind urheberrechtlich geschützt. Eine Verwendung außerhalb der Grenzen des Urheberrechts bedarf der schriftlichen Zustimmung von ${site.name}. Für Presse- und Creator-Material gelten die Hinweise auf der Presseseite.`
                : `The content, games, graphics and trademarks on this website are protected by copyright. Any use beyond the limits of copyright law requires the written consent of ${site.name}. Press and creator assets are covered by the notes on our press page.`}
            </p>
          </div>
        </div>
      </section>
      <JsonLd
        data={graph(
          ldWebPage(lang, paths.imprint[lang], title, imprintMetadata(lang).description ?? ""),
          ldBreadcrumbs([homeCrumb(lang), { name: title, path: paths.imprint[lang] }])
        )}
      />
    </>
  );
}

/* ===================================================================== */
/* Datenschutz / Privacy                                                 */
/* ===================================================================== */

function P({ value, de }: { value: string; de: boolean }) {
  return <V value={value} label={de ? "Anbieter eintragen" : "provider to be added"} />;
}

export function privacyMetadata(lang: Lang) {
  return pageMetadata({
    lang,
    path: paths.privacy,
    title: lang === "de" ? "Datenschutz" : "Privacy policy",
    description:
      lang === "de"
        ? "Datenschutzerklärung von Titan Games: keine Tracking-Cookies, keine Analyse-Tools, E-Mail-Adressen nur mit Double-Opt-in."
        : "Privacy policy of Titan Games: no tracking cookies, no analytics, email addresses only with double opt-in.",
  });
}

export function PrivacyView({ lang }: { lang: Lang }) {
  const de = lang === "de";
  const pr = site.providers;
  const title = de ? "Datenschutz" : "Privacy policy";
  const controller = (
    <p>
      {l.owner || (de ? "[Name / Firma – siehe Impressum]" : "[Name / company – see legal notice]")}
      {l.managingDirector && (
        <>
          <br />
          {de ? "Geschäftsführer" : "Managing director"}: {l.managingDirector}
        </>
      )}
      <br />
      {l.street || (de ? "[Straße]" : "[Street]")}, {cityLine || (de ? "[PLZ Ort]" : "[Postcode city]")}
      <br />
      {addressLine(de)}
      <br />
      {de ? "E-Mail" : "Email"}: <a href={`mailto:${l.email}`}>{l.email}</a>
    </p>
  );

  return (
    <>
      <PageIntro title={title}>
        <p>
          {de
            ? "Welche Daten wir verarbeiten, wenn du diese Website nutzt – und welche nicht."
            : "What data we process when you use this website – and what we don't. The German version is legally binding."}
        </p>
      </PageIntro>
      <section className="bg-titan-50">
        <div className="page-x py-14 sm:py-20">
          {de ? (
            <div className="prose-titan">
              <h2>Kurz gesagt</h2>
              <ul>
                <li>Wir setzen keine Tracking- oder Werbe-Cookies und keine Analyse-Tools ein.</li>
                <li>Schriften und Grafiken werden von unserem eigenen Server geladen, nicht von Google.</li>
                <li>Deine Wahl für helles oder dunkles Design speichern wir nur lokal in deinem Browser.</li>
                <li>Deine E-Mail-Adresse speichern wir nur, wenn du dich vorregistrierst und das bestätigst.</li>
              </ul>

              <h2>Verantwortlicher</h2>
              {controller}

              <h2>Hosting</h2>
              <p>
                Diese Website wird über GitHub Pages (GitHub Inc., 88 Colin P. Kelly Jr. St, San Francisco, CA 94107,
                USA) ausgeliefert. Beim Aufruf verarbeitet der Hoster technisch notwendige Daten wie IP-Adresse, Datum
                und Uhrzeit, aufgerufene Seite und Browser, um die Seite auszuliefern und vor Missbrauch zu schützen.
                Rechtsgrundlage ist unser berechtigtes Interesse an einer sicheren und stabilen Bereitstellung (Art. 6
                Abs. 1 lit. f DSGVO). Eine Übermittlung in die USA erfolgt auf Grundlage des EU-US Data Privacy
                Framework.
              </p>

              <h2>Lokale Speicherung im Browser</h2>
              <p>
                Wenn du das Design (hell/dunkel) umschaltest, merken wir uns deine Wahl im lokalen
                Speicher deines Browsers (localStorage). Diese Information verlässt dein Gerät nicht und dient nur
                dazu, die Seite so anzuzeigen, wie du es gewählt hast (§ 25 Abs. 2 Nr. 2 TDDDG). Du kannst sie
                jederzeit in deinem Browser löschen.
              </p>
              <p>
                Wenn du dich in deinem Konto anmeldest, legen wir dort außerdem ein Anmelde-Token ab, damit du beim
                nächsten Besuch angemeldet bleibst. Das ist für das von dir gewünschte Konto technisch unbedingt
                erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Beim Abmelden wird es gelöscht. Wir setzen keine Cookies und
                keine Analyse- oder Werbe-Tools ein.
              </p>

              <h2>Vorregistrierung und E-Mails</h2>
              <p>
                Wenn du dich für ein Spiel vorregistrierst, verarbeiten wir deine E-Mail-Adresse, das gewählte Spiel,
                deine Sprache, den Zeitpunkt deiner Einwilligung und – falls du den Haken setzt – deinen Wunsch, Alpha-
                oder Beta-Tester zu werden. Du bekommst zuerst eine Bestätigungs-Mail
                (Double-Opt-in); erst nach deinem Klick auf den Link darin wirst du in die Liste aufgenommen. Wir
                nutzen die Adresse ausschließlich, um dich über das Spiel zu informieren – etwa zu Alpha, Beta,
                exklusiven Inhalten, Release und Neuigkeiten.
              </p>
              <p>
                Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst sie jederzeit über den
                Abmelde-Link in jeder E-Mail oder per Nachricht an uns widerrufen; deine Adresse wird dann gelöscht.
              </p>
              <p>
                Unbestätigte Anmeldungen löschen wir nach 7 Tagen automatisch. Zum Schutz vor Missbrauch (z. B.
                massenhaft eingetragene fremde Adressen) speichern wir beim Absenden des Formulars außerdem einen
                nicht umkehrbaren Hashwert deiner IP-Adresse für höchstens 24 Stunden; die IP-Adresse selbst speichern
                wir nicht (Art. 6 Abs. 1 lit. f DSGVO).
              </p>
              <p>
                Für Speicherung und Versand setzen wir Dienstleister ein, mit denen ein Vertrag zur
                Auftragsverarbeitung (Art. 28 DSGVO) besteht:
              </p>
              <ul>
                <li>
                  <strong>{pr.database}</strong> (Supabase Inc.) – Datenbank und Anmelde-Schnittstelle. Die Daten
                  liegen auf Servern in Frankfurt am Main (Deutschland).
                </li>
                <li>
                  <strong>{pr.email}</strong> (Resend, USA) – Versand der E-Mails über Server in Irland (EU). Dabei
                  werden deine E-Mail-Adresse und der Inhalt der Mail verarbeitet.
                </li>
              </ul>
              <p>
                Da beide Anbieter ihren Sitz außerhalb der EU haben, kann ein Zugriff aus Drittländern nicht völlig
                ausgeschlossen werden. Er ist durch die EU-Standardvertragsklauseln abgesichert (Art. 46 Abs. 2 lit. c
                DSGVO).
              </p>

              <h2>Benutzerkonto</h2>
              <p>
                Du kannst freiwillig ein Konto erstellen. Dafür verarbeiten wir deine E-Mail-Adresse, dein Passwort
                (nur als nicht umkehrbarer Hashwert – wir kennen es nicht), optional deinen Anzeigenamen, deine
                Sprache sowie die Zeitpunkte von Registrierung, Bestätigung und Anmeldung. Zu deinem Konto speichern
                wir außerdem, welche Spiele du besitzt oder als Tester freigeschaltet bekommen hast (Bibliothek).
                Rechtsgrundlage ist der Nutzungsvertrag über das Konto (Art. 6 Abs. 1 lit. b DSGVO).
              </p>
              <p>
                Nach der Registrierung bekommst du eine Bestätigungs-Mail; erst nach dem Klick auf den Link ist das
                Konto aktiv. Unbestätigte Konten löschen wir nach 7 Tagen automatisch. Wenn du dich aus dem Konto für
                ein Spiel vorregistrierst, ist kein weiterer Bestätigungslink nötig, weil deine Adresse bereits
                bestätigt ist; für die Vorregistrierung gilt ansonsten der Abschnitt oben.
              </p>
              <p>
                Zum Schutz deines Kontos (z. B. gegen das Durchprobieren von Passwörtern) protokolliert der
                Anmelde-Dienst Supabase Auth Anmeldevorgänge mit IP-Adresse. Diese Protokolle löschen wir nach
                spätestens 30 Tagen automatisch (Art. 6 Abs. 1 lit. f DSGVO).
              </p>
              <p>
                Du kannst dein Konto jederzeit selbst unter „Konto“ löschen. Dabei löschen wir sofort dein Profil,
                deine Bibliothek und alle Vorregistrierungen deiner E-Mail-Adresse. Die Daten liegen bei Supabase in
                Frankfurt am Main; die E-Mails zum Konto versenden wir über Resend (siehe oben).
              </p>

              <h2>Downloads</h2>
              <p>
                Spieldateien werden über <P value={pr.downloads} de /> ausgeliefert. Dabei werden technisch notwendige
                Verbindungsdaten (z. B. IP-Adresse) verarbeitet, um die Datei zu übertragen (Art. 6 Abs. 1 lit. b und
                f DSGVO).
              </p>

              <h2>YouTube-Videos</h2>
              <p>
                Trailer sind über eine Zwei-Klick-Lösung eingebunden: Erst wenn du auf „Trailer abspielen“ klickst,
                wird das Video im erweiterten Datenschutzmodus von YouTube (Google Ireland Limited) geladen. Dabei
                werden Daten wie deine IP-Adresse an Google übertragen. Rechtsgrundlage ist deine Einwilligung durch
                den Klick (Art. 6 Abs. 1 lit. a DSGVO).
              </p>

              <h2>Feedback-Formular</h2>
              <p>
                Über das Feedback-Formular schickst du uns die Art deiner Nachricht, optional ein Spiel, deinen Text
                und – nur wenn du möchtest – deine E-Mail-Adresse für Rückfragen; außerdem die Seite, auf der du das
                Formular abgeschickt hast. Wir speichern das bei Supabase (Frankfurt) und leiten es per E-Mail über
                Resend an {site.contact.info} weiter, um dein Feedback zu bearbeiten und das Spiel zu verbessern
                (Art. 6 Abs. 1 lit. f DSGVO, bei Fragen zu deinem Konto oder Kauf lit. b). Zum Schutz vor Missbrauch
                speichern wir wie bei der Vorregistrierung einen Hashwert deiner IP-Adresse für höchstens 24 Stunden.
                Feedback löschen wir spätestens nach 12 Monaten automatisch.
              </p>

              <h2>Zähler und Teilen-Buttons</h2>
              <p>
                Der Zähler „bereits vorregistriert“ wird beim Laden der Seite von unserem Server bei Supabase abgerufen
                und enthält nur die Gesamtzahl – keine Daten über dich. Die Teilen-Buttons sind einfache Links: Erst
                wenn du auf einen Dienst wie WhatsApp oder X klickst, wird dessen Seite geöffnet und es gelten dessen
                Datenschutzbestimmungen.
              </p>

              <h2>Instagram und Discord (Community-Box)</h2>
              <p>
                Die Community-Box auf der Startseite zeigt, wie viele Follower unser Instagram-Konto und wie viele
                Mitglieder unser Discord-Server haben. Diese Zahlen und unsere Profilbilder holt unser Server bei
                Supabase direkt bei Instagram (Meta Platforms Ireland Ltd.) und Discord (Discord Inc., USA) ab und
                speichert sie kurz zwischen. Dein Browser lädt sie nur von unserem Server – beim Besuch der Website
                werden also keine Daten über dich an Instagram oder Discord übertragen. Erst wenn du auf „Folgen“
                oder „Beitreten“ klickst, öffnet sich deren Seite, und es gelten deren Datenschutzbestimmungen.
              </p>

              <h2>Unterstützen über Buy Me a Coffee</h2>
              <p>
                Die Buttons „Unterstützen“ und „Kaffee spendieren“ sind einfache Links auf unsere Seite bei Buy Me a
                Coffee (USA). Erst wenn du darauf klickst, öffnet sich deren Website; dort gelten deren
                Datenschutzbestimmungen, die Zahlung wickelt Buy Me a Coffee mit seinen Zahlungsdienstleistern ab.
                Wenn du uns unterstützt, erhalten wir von Buy Me a Coffee die Angaben, die du dort machst – etwa
                Name, Nachricht, Betrag und E-Mail-Adresse –, um die Zahlung zu verbuchen und uns bei dir bedanken
                zu können (Art. 6 Abs. 1 lit. b DSGVO). Buchungsbelege bewahren wir so lange auf, wie es das
                Steuer- und Handelsrecht verlangt (Art. 6 Abs. 1 lit. c DSGVO). Die Unterstützung ist freiwillig
                und keine steuerlich absetzbare Spende.
              </p>

              <h2>E-Mail-Kontakt</h2>
              <p>
                Wenn du uns schreibst – etwa an {site.contact.support} oder mit Feedback und Bewerbungen an{" "}
                {site.contact.info} –, verarbeiten wir deine Nachricht und Kontaktdaten, um deine Anfrage zu
                bearbeiten (Art. 6 Abs. 1 lit. b bzw. f DSGVO), und löschen sie, sobald sie nicht mehr benötigt
                werden. Bewerbungsunterlagen löschen wir spätestens sechs Monate nach Abschluss des Verfahrens, sofern
                du keiner längeren Speicherung zustimmst.
              </p>

              <h2>Deine Rechte</h2>
              <p>
                Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
                Datenübertragbarkeit und Widerspruch sowie das Recht, eine erteilte Einwilligung jederzeit zu
                widerrufen. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren. Schreib uns dazu
                an <a href={`mailto:${l.email}`}>{l.email}</a>.
              </p>

              <p className="!mt-12 text-sm">
                Stand: Dezember 2026. Angaben zum Anbieter findest du im{" "}
                <Link href={paths.imprint.de}>Impressum</Link>.
              </p>
            </div>
          ) : (
            <div className="prose-titan">
              <h2>In short</h2>
              <ul>
                <li>We don't use tracking or advertising cookies, and no analytics tools.</li>
                <li>Fonts and graphics are served from our own server, not from Google.</li>
                <li>Your choice of light or dark mode is only stored locally in your browser.</li>
                <li>We only store your email address if you pre-register and confirm it.</li>
              </ul>

              <h2>Controller</h2>
              {controller}

              <h2>Hosting</h2>
              <p>
                This website is delivered via GitHub Pages (GitHub Inc., 88 Colin P. Kelly Jr. St, San Francisco, CA
                94107, USA). When you visit, the host processes technically necessary data such as your IP address,
                date and time, the page requested and your browser in order to deliver the page and protect it against
                abuse. The legal basis is our legitimate interest in secure and stable delivery (Art. 6(1)(f) GDPR).
                Transfers to the USA are based on the EU-US Data Privacy Framework.
              </p>

              <h2>Local storage in your browser</h2>
              <p>
                When you switch the design (light/dark), we remember your choice in your browser&apos;s
                local storage (localStorage). This information never leaves your device and is only used to show the
                page the way you chose (§ 25(2) no. 2 TDDDG). You can delete it in your browser at any time.
              </p>
              <p>
                When you sign in to your account, we also store a sign-in token there so that you stay signed in on
                your next visit. This is strictly necessary for the account you asked for (§ 25(2) no. 2 TDDDG). It is
                deleted when you sign out. We use no cookies and no analytics or advertising tools.
              </p>

              <h2>Pre-registration and emails</h2>
              <p>
                When you pre-register for a game, we process your email address, the selected game, your language, the
                time of your consent and – if you tick the box – your wish to become an alpha or beta tester. You first receive a confirmation email (double opt-in); you are only added to
                the list after clicking the link inside. We use your address solely to keep you informed about the game
                – for example about the alpha, beta, exclusive content, release and news.
              </p>
              <p>
                The legal basis is your consent (Art. 6(1)(a) GDPR). You can withdraw it at any time via the
                unsubscribe link in every email or by contacting us; your address will then be deleted.
              </p>
              <p>
                Unconfirmed sign-ups are deleted automatically after 7 days. To prevent abuse (e.g. mass sign-ups of
                other people&apos;s addresses), we also store an irreversible hash of your IP address for no more than 24
                hours when you submit the form; we do not store the IP address itself (Art. 6(1)(f) GDPR).
              </p>
              <p>
                For storage and delivery we use service providers bound by a data processing agreement (Art. 28
                GDPR):
              </p>
              <ul>
                <li>
                  <strong>{pr.database}</strong> (Supabase Inc.) – database and sign-up interface. The data is stored
                  on servers in Frankfurt am Main (Germany).
                </li>
                <li>
                  <strong>{pr.email}</strong> (Resend, USA) – sending emails via servers in Ireland (EU). Your email
                  address and the content of the email are processed for this.
                </li>
              </ul>
              <p>
                As both providers are based outside the EU, access from third countries cannot be completely ruled out.
                It is safeguarded by the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).
              </p>

              <h2>User account</h2>
              <p>
                You can choose to create an account. For this we process your email address, your password (only as an
                irreversible hash – we don&apos;t know it), optionally your display name, your language and the times of
                sign-up, confirmation and sign-in. For your account we also store which games you own or have been
                given tester access to (library). The legal basis is the user agreement for the account (Art. 6(1)(b)
                GDPR).
              </p>
              <p>
                After signing up you receive a confirmation email; the account only becomes active once you click the
                link. Unconfirmed accounts are deleted automatically after 7 days. If you pre-register for a game from
                your account, no extra confirmation link is needed because your address is already confirmed;
                otherwise the pre-registration section above applies.
              </p>
              <p>
                To protect your account (e.g. against password guessing), the sign-in service Supabase Auth logs
                sign-in events with the IP address. We delete these logs automatically after 30 days at the latest
                (Art. 6(1)(f) GDPR).
              </p>
              <p>
                You can delete your account yourself at any time under “Account”. This immediately deletes your
                profile, your library and all pre-registrations of your email address. The data is stored at Supabase
                in Frankfurt am Main; account emails are sent via Resend (see above).
              </p>

              <h2>Downloads</h2>
              <p>
                Game files are delivered via <P value={pr.downloads} de={false} />. Technically necessary connection
                data (e.g. IP address) is processed to transfer the file (Art. 6(1)(b) and (f) GDPR).
              </p>

              <h2>YouTube videos</h2>
              <p>
                Trailers are embedded with a two-click solution: only when you click “Play trailer” is the video loaded
                from YouTube (Google Ireland Limited) in privacy-enhanced mode. Data such as your IP address is then
                transferred to Google. The legal basis is your consent given by clicking (Art. 6(1)(a) GDPR).
              </p>

              <h2>Feedback form</h2>
              <p>
                With the feedback form you send us the type of your message, optionally a game, your text and – only if
                you want – your email address for follow-up questions, plus the page you sent the form from. We store
                this with Supabase (Frankfurt) and forward it by email via Resend to {site.contact.info} in order to
                handle your feedback and improve the game (Art. 6(1)(f) GDPR, or (b) for questions about your account or
                a purchase). As with pre-registration, we store a hash of your IP address for no more than 24 hours to
                prevent abuse. Feedback is deleted automatically after 12 months at the latest.
              </p>

              <h2>Counter and share buttons</h2>
              <p>
                The “already pre-registered” counter is loaded from our server at Supabase when the page loads and only
                contains the total number – no data about you. The share buttons are plain links: only when you click a
                service such as WhatsApp or X is its page opened, and its privacy policy applies.
              </p>

              <h2>Instagram and Discord (community box)</h2>
              <p>
                The community box on the home page shows how many followers our Instagram account and how many members
                our Discord server have. Our server at Supabase fetches these numbers and our profile pictures directly
                from Instagram (Meta Platforms Ireland Ltd.) and Discord (Discord Inc., USA) and caches them briefly.
                Your browser only loads them from our server – so visiting the website does not send any data about you
                to Instagram or Discord. Only when you click “Follow” or “Join” is their page opened, and their privacy
                policy applies.
              </p>

              <h2>Support via Buy Me a Coffee</h2>
              <p>
                The “Support us” and “Buy us a coffee” buttons are plain links to our page at Buy Me a Coffee (USA).
                Only when you click them is their website opened; their privacy policy applies there, and Buy Me a
                Coffee processes the payment with its payment providers. If you support us, we receive the details you
                enter there – such as name, message, amount and email address – to record the payment and thank you
                (Art. 6(1)(b) GDPR). We keep accounting records for as long as tax and commercial law require (Art.
                6(1)(c) GDPR). Support is voluntary and not a tax-deductible donation.
              </p>

              <h2>Email contact</h2>
              <p>
                When you write to us – for example to {site.contact.support}, or with feedback and job applications to{" "}
                {site.contact.info} – we process your message and contact details to handle your request (Art. 6(1)(b)
                or (f) GDPR) and delete them once they are no longer needed. Application documents are deleted no later
                than six months after the process ends, unless you agree to longer storage.
              </p>

              <h2>Your rights</h2>
              <p>
                You have the right to access, rectification, erasure, restriction of processing, data portability and
                objection, and the right to withdraw any consent at any time. You can also lodge a complaint with a data
                protection supervisory authority. To exercise your rights, email{" "}
                <a href={`mailto:${l.email}`}>{l.email}</a>.
              </p>

              <p className="!mt-12 text-sm">
                Last updated: December 2026. Provider details are in our{" "}
                <Link href={paths.imprint.en}>legal notice</Link>.
              </p>
            </div>
          )}
        </div>
      </section>
      <JsonLd
        data={graph(
          ldWebPage(lang, paths.privacy[lang], title, privacyMetadata(lang).description ?? ""),
          ldBreadcrumbs([homeCrumb(lang), { name: title, path: paths.privacy[lang] }])
        )}
      />
    </>
  );
}
