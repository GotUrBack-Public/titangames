// Alle Seiten mit Texten in Deutsch und Englisch. h = Helfer aus bauen.mjs
import { impressum, datenschutz, anbieter } from "./recht.mjs";
const mail = `<a href="mailto:${anbieter.support}">${anbieter.support}</a>`;

export const orte = [
  ["sarnhaven", 1920, 800, "Sarnhaven", { de: ["Hafenstadt im Süden", "Heller Putz, rote Ziegel und ein Markt, auf dem alles einen Preis hat."], en: ["Port city in the south", "Pale plaster, red tiles and a market where everything has a price."] }],
  ["khaz", 1920, 800, "Khaz Morul", { de: ["Zwergenstadt unter dem Berg", "Eine Halle so groß wie eine Stadt, mit Markt und Werkstätten. Der Eingang ist gut versteckt."], en: ["Dwarven city beneath the mountain", "A hall the size of a city, with a market and workshops. The entrance is well hidden."] }],
  ["sylvaran", 1920, 800, "Sylvaran", { de: ["Elfenstadt im Wald", "Plattformen und Hängebrücken zwischen Riesenbäumen, erreichbar über Wendeltreppen."], en: ["Elven city in the forest", "Platforms and rope bridges between giant trees, reached by spiral stairs."] }],
  ["vael", 1600, 720, "Versunkenes Vael", { de: ["Ruinen unter dem Vorgebirge", "Eine Stadt, die in einer Nacht versank. Der Ertrunkene König ist noch dort."], en: ["Ruins beneath the foothills", "A city that sank in a single night. The Drowned King is still down there."] }],
  ["dorf", 1600, 740, "Rauenfels", { de: ["Eines von neun Dörfern", "Taverne, Schmied und Arbeit für jeden, der sein Pferd noch nicht bezahlt hat."], en: ["One of nine villages", "A tavern, a smith and work for anyone who has yet to pay for a horse."] }],
];

const taten = {
  de: [
    ["Kämpfen", "Zielen, blocken, ausweichen. Jeder Spieler kann jeden angreifen, überall. Wer stirbt, verliert seinen Rucksack und die Hälfte seines Geldes."],
    ["Bosse jagen", "Elf Bosse tragen seltene Beute. Fünf Dungeons füllen sich alle 45 Minuten neu, der Drache kehrt alle drei Stunden zurück."],
    ["Arbeiten", "Angeln, Erz abbauen, Holz hacken, Ratten fangen oder Aufträge in den Läden annehmen. Das verdiente Geld liegt auf der Bank sicher."],
    ["Handeln", "Stell Waren selbst her und verkaufe sie im Auktionshaus an andere Spieler. Bis zu fünf Angebote gleichzeitig."],
    ["Reisen", "Ein Reitpferd kostet 40 Silber, eine Kutsche 80. Pferde gibt es in 16 Farben und Mustern."],
    ["Eine Gilde gründen", "Bis zu 20 Mitglieder. Mit Freunden schreibst du auch, wenn sie auf einem anderen Server spielen."],
  ],
  en: [
    ["Fight", "Aim, block, dodge. Any player can attack any other, anywhere. If you die, you lose your backpack and half your money."],
    ["Hunt bosses", "Eleven bosses carry rare loot. Five dungeons refill every 45 minutes, and the dragon returns every three hours."],
    ["Work", "Fish, mine ore, chop wood, catch rats or take on jobs in the shops. The money you earn is safe in the bank."],
    ["Trade", "Craft goods yourself and sell them to other players in the auction house, up to five offers at a time."],
    ["Travel", "A riding horse costs 40 silver, a wagon 80. Horses come in 16 colours and patterns."],
    ["Found a guild", "Up to 20 members. You can message friends even when they play on a different server."],
  ],
};
const dl = (l) => `<dl class="taten">${taten[l].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;

const orteWahl = (l, h) => `<div class="orte" data-orte>
<div class="orte-bild">${h.bild(orte[0][0], "", orte[0][1], orte[0][2], `id="ortbild"`)}</div>
<div class="orte-liste" role="group" aria-label="${l === "de" ? "Ort wählen" : "Choose a place"}">${orte.map(([b, , , n, t], i) => `<button type="button" aria-pressed="${i === 0}" data-bild="/bilder/${b}.webp"><strong>${n}</strong><span>${t[l][0]}</span></button>`).join("")}</div>
${orte.map(([, , , , t], i) => `<p class="orte-text"${i ? " hidden" : ""}>${t[l][1]}</p>`).join("")}</div>`;

const trailer = (l) => `<video class="trailer" controls preload="none" poster="/bilder/feuer.webp" width="1920" height="800" aria-label="${l === "de" ? "Trailer zu Last Crusade" : "Last Crusade trailer"}"><source src="/film/trailer.mp4" type="video/mp4"></video>`;

export const seiten = (h) => [
  {
    id: "start", pfad: { de: "/", en: "/en/" }, gross: true,
    titel: { de: "Titan Games: Last Crusade, jetzt als Alpha spielbar", en: "Titan Games: Last Crusade, alpha out now" },
    beschreibung: { de: "Last Crusade ist ein düsteres Mittelalter-Onlinespiel für Windows. Lade den Titan Games Launcher und spiel die Alpha kostenlos.", en: "Last Crusade is a dark medieval online game for Windows. Get the Titan Games Launcher and play the alpha for free." },
    inhalt: (l) => l === "de" ? `
${h.held(l, "Ein düsteres Mittelalter, das du mit bis zu 100 Spielern teilst. Kostenlos für Windows.")}
${h.events(l)}
<section class="teil" aria-labelledby="welt"><h2 id="welt">Valdrun, zwölf mal zwölf Kilometer</h2><p class="vor">Zwei Königreiche, eine Elfenstadt, eine Zwergenstadt, neun Dörfer und alles, was dazwischen auf dich wartet.</p>${orteWahl(l, h)}</section>
<section class="teil"><h2>Was du in der Alpha tun kannst</h2>${dl(l)}<p><a class="mehr" href="/last-crusade/">Mehr über Last Crusade</a></p></section>
<section class="teil"><h2>Trailer</h2>${trailer(l)}</section>
<section class="teil zwei"><div><h2>Zuletzt neu</h2>${h.neues(l, 1)}<p><a class="mehr" href="/neuigkeiten/">Alle Updates</a></p></div><div><h2 id="server">Server</h2>${h.server(l)}</div></section>
${h.ruf(l)}` : `
${h.held(l, "A dark medieval world you share with up to 100 players. Free for Windows.")}
${h.events(l)}
<section class="teil" aria-labelledby="welt"><h2 id="welt">Valdrun, twelve by twelve kilometres</h2><p class="vor">Two kingdoms, an elven city, a dwarven city, nine villages and everything that waits for you in between.</p>${orteWahl(l, h)}</section>
<section class="teil"><h2>What you can do in the alpha</h2>${dl(l)}<p><a class="mehr" href="/en/last-crusade/">More about Last Crusade</a></p></section>
<section class="teil"><h2>Trailer</h2>${trailer(l)}</section>
<section class="teil zwei"><div><h2>Latest update</h2>${h.neues(l, 1)}<p><a class="mehr" href="/en/news/">All updates</a></p></div><div><h2 id="server">Servers</h2>${h.server(l)}</div></section>
${h.ruf(l)}`,
  },
  {
    id: "spiel", pfad: { de: "/last-crusade/", en: "/en/last-crusade/" }, menue: { de: "Last Crusade", en: "Last Crusade" }, bild: "drache",
    titel: { de: "Last Crusade", en: "Last Crusade" },
    beschreibung: { de: "Was dich in der Alpha von Last Crusade erwartet: Welt, Kampf, Bosse, Handel und Pferde.", en: "What to expect from the Last Crusade alpha: world, combat, bosses, trade and horses." },
    vorspann: { de: "In Valdrun gebiert jede große Sünde ein Monster. Solange der Sünder lebt, kommt es wieder.", en: "In Valdrun, every great sin gives birth to a monster. As long as the sinner lives, it will return." },
    inhalt: (l) => l === "de" ? `
<section class="teil"><h2>Wer du bist</h2><p class="vor">Du beginnst mit leeren Taschen. Wähle Bauer, Assassine, Ritter oder Magier und gib deiner Figur ein Gesicht. Rang und Reichtum verdienst du dir auf dem Server.</p>${h.bild("duell", "Zwei Kämpfer im Zweikampf, Funken fliegen von den Klingen", 1920, 800)}</section>
<section class="teil"><h2>Dein Alltag in Valdrun</h2>${dl(l)}</section>
<section class="teil paar">${h.fig("spinne", "In der Nebelgrotte. Eine Truhe wartet, aber nicht allein.", 1600, 750)}${h.fig("golem", "Golems schlafen, bis jemand zu nahe kommt.", 1920, 800)}${h.fig("pferde", "Sechs von 16 Fellfarben. Sättel und Rüstung gibt es auch für Pferde.", 1600, 640)}${h.fig("markt", "Markttag in der Stadt.", 1600, 740)}</section>
<section class="teil schmal"><h2>Was Alpha heißt</h2><p>Last Crusade ist nicht fertig. Du wirst auf Fehler stoßen, Preise und Werte ändern sich, und neue Inhalte kommen oft in kurzen Abständen. Der Launcher hält dein Spiel von selbst aktuell. Fehler meldest du dort unter „Support“.</p><p>Das Spiel zeigt drastische Gewalt und richtet sich an Erwachsene.</p></section>
${h.ruf(l)}` : `
<section class="teil"><h2>Who you are</h2><p class="vor">You start with empty pockets. Choose farmer, assassin, knight or mage and give your character a face. Rank and riches are earned on the server.</p>${h.bild("duell", "Two fighters in a duel, sparks flying from their blades", 1920, 800)}</section>
<section class="teil"><h2>Your days in Valdrun</h2>${dl(l)}</section>
<section class="teil paar">${h.fig("spinne", "Inside the mist grotto. A chest is waiting, but not alone.", 1600, 750)}${h.fig("golem", "Golems sleep until someone comes too close.", 1920, 800)}${h.fig("pferde", "Six of 16 coat colours. Saddles and armour are made for horses too.", 1600, 640)}${h.fig("markt", "Market day in the city.", 1600, 740)}</section>
<section class="teil schmal"><h2>What alpha means</h2><p>Last Crusade is not finished. You will run into bugs, prices and values will change, and new content often arrives in quick succession. The launcher keeps your game up to date by itself. Report bugs there under “Support”.</p><p>The game shows graphic violence and is intended for adults.</p></section>
${h.ruf(l)}`,
  },
  {
    id: "download", pfad: { de: "/download/", en: "/en/download/" }, titel: { de: "Launcher herunterladen", en: "Download the launcher" },
    beschreibung: { de: "Die neueste Version des Titan Games Launchers für Windows, direkt vom Spielserver.", en: "The latest version of the Titan Games Launcher for Windows, straight from the game server." },
    vorspann: { de: "Der Launcher installiert Last Crusade und hält es aktuell. Du bekommst hier immer die neueste Version, direkt von unserem Server EU#1.", en: "The launcher installs Last Crusade and keeps it up to date. You always get the latest version here, straight from our EU#1 server." },
    inhalt: (l) => l === "de" ? `
<section class="teil laden">${h.knopf(l)}<p class="fehlt" data-fehlt hidden>Der Downloadserver antwortet gerade nicht. Versuch es in ein paar Minuten noch einmal.</p></section>
<section class="teil schmal"><h2>So kommst du ins Spiel</h2><ol class="schritte"><li><strong>Setup starten.</strong> Öffne <span class="datei">TitanGamesSetup.exe</span> und klick auf „Installieren“. Windows kennt uns noch nicht und zeigt vielleicht „Der Computer wurde durch Windows geschützt“. Vergleich dann im Zweifel die Prüfsumme unten, klick auf „Weitere Informationen“ und „Trotzdem ausführen“.</li><li><strong>Konto anlegen.</strong> Dafür brauchst du einen Namen, eine E-Mail-Adresse und ein Passwort.</li><li><strong>Spiel installieren.</strong> Es sind rund 16 GB. Wenn du zum Event pünktlich sein willst, fang früh genug an.</li><li><strong>Server wählen und spielen.</strong> Figuren und Gilden gehören immer zu einem Server, dein Konto gilt für alle.</li></ol>
<h2>Dein PC</h2><p>Windows 10 oder 11 mit 64 Bit, eine Grafikkarte mit DirectX 12 und etwa 20 GB freier Platz. Wir entwickeln auf einer GeForce RTX 4050 mit 16 GB Arbeitsspeicher.</p>
<h2>Datei prüfen</h2><p>Wer sichergehen will, vergleicht die SHA-256-Prüfsumme von <span class="datei">TitanGamesSetup.exe</span>:</p><p class="summe">${h.setup.sha256}</p><p>In PowerShell zeigt sie dir <span class="datei">Get-FileHash TitanGamesSetup.exe</span>. Womit wir unterschreiben, steht unter <a href="/zertifikate/">Zertifikate</a>. Das Setup lädt nur einen Launcher, der von uns unterschrieben ist. Unter „Installierte Apps“ wirst du ihn wieder los.</p></section>` : `
<section class="teil laden">${h.knopf(l)}<p class="fehlt" data-fehlt hidden>The download server is not responding right now. Try again in a few minutes.</p></section>
<section class="teil schmal"><h2>How to get into the game</h2><ol class="schritte"><li><strong>Run the setup.</strong> Open <span class="datei">TitanGamesSetup.exe</span> and click “Install”. Windows does not know us yet and may show “Windows protected your PC”. If in doubt, compare the checksum below, then click “More info” and “Run anyway”.</li><li><strong>Create an account.</strong> You need a name, an email address and a password.</li><li><strong>Install the game.</strong> It is around 16 GB. If you want to be on time for the event, start early.</li><li><strong>Pick a server and play.</strong> Characters and guilds belong to one server, your account works on all of them.</li></ol>
<h2>Your PC</h2><p>Windows 10 or 11, 64-bit, a graphics card with DirectX 12 and about 20 GB of free space. We develop on a GeForce RTX 4050 with 16 GB of memory.</p>
<h2>Verify the file</h2><p>To be sure, compare the SHA-256 checksum of <span class="datei">TitanGamesSetup.exe</span>:</p><p class="summe">${h.setup.sha256}</p><p>In PowerShell, <span class="datei">Get-FileHash TitanGamesSetup.exe</span> shows it. What we sign with is listed under <a href="/en/certificates/">Certificates</a>. The setup only accepts a launcher signed by us. You can remove it again under “Installed apps”.</p></section>`,
  },
  {
    id: "schutz", pfad: { de: "/titan-protect/", en: "/en/titan-protect/" }, menue: { de: "Titan Protect", en: "Titan Protect" }, zeichen: "/titan-protect/titan-protect.svg",
    titel: { de: "Titan Protect Lightweight", en: "Titan Protect Lightweight" },
    beschreibung: { de: "Kostenloser Anticheat für Spiele mit Unreal Engine 5.8. Auch für kommerzielle Spiele.", en: "Free anti-cheat for games made with Unreal Engine 5.8. Commercial games welcome." },
    vorspann: { de: "Unser Anticheat für Spiele mit Unreal Engine 5.8. Kostenlos, auch wenn du mit deinem Spiel Geld verdienst.", en: "Our anti-cheat for games made with Unreal Engine 5.8. Free, even if your game makes money." },
    inhalt: (l) => {
      const s = h.schutz, d = l === "de", lade = `<div class="laden-block"><a class="knopf" href="${s.datei}" download>${d ? "Titan Protect herunterladen" : "Download Titan Protect"}</a><p class="klein">${d ? `Version ${s.version}, ${s.kb} KB. Mit dem Download nimmst du die <a href="#lizenz">Lizenz</a> an.` : `Version ${s.version}, ${s.kb} KB. By downloading you accept the <a href="#lizenz">license</a>.`}</p></div>`;
      const liste = (x) => `<dl class="taten">${x.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
      return d ? `
<section class="teil laden">${lade}</section>
<section class="teil"><h2>Was passiert, wenn jemand schummelt</h2>${liste([
        ["Vor dem Start", "Läuft ein DLL-Injector oder ein Cheat-Werkzeug, startet das Spiel nicht. Erkannt werden auch umbenannte Injectoren, weil Titan Protect ihren Aufbau prüft und nicht nur den Namen."],
        ["Im Spiel", "Taucht eine fremde DLL, ein fremder Thread oder eingeschleuster Code auf, entfernt der Server den Spieler und das Spiel schließt sich."],
        ["Auf dem Server", "Alle fünf Sekunden stellt der Server jedem Spieler eine neue, signierte Frage. Wer den Schutz abschaltet oder Antworten fälscht, fliegt raus."],
        ["In deinen Regeln", "Tempo, Reichweite und Häufigkeit prüfst du mit fertigen Funktionen, in C++ oder Blueprint. Das wirkt auch gegen Cheats, die auf dem PC niemand findet."],
      ])}</section>
<section class="teil zwei"><div><h2>In vier Schritten eingebaut</h2><ol class="schritte"><li>Kopier den Ordner <span class="datei">TitanProtect</span> in den Ordner <span class="datei">Plugins</span> deines Projekts.</li><li>Pack dein Spiel wie gewohnt. Die Vorgaben funktionieren ohne Einstellungen.</li><li>Versiegle das fertige Spiel mit <span class="datei">TitanProtectStart.exe --seal</span>. Ab dann fallen veränderte Dateien auf.</li><li>Lass Spieler über <span class="datei">TitanProtectStart.exe</span> starten oder ruf sie aus deinem Launcher auf.</li></ol><p>Die ganze Anleitung liegt auf Deutsch und Englisch im Paket.</p></div>
<div><h2>Voraussetzungen</h2><p>Unreal Engine 5.8 und ein C++-Projekt, denn das Plugin wird mit deinem Spiel kompiliert.</p><p>Spieler: Windows 10 und 11.</p><p>Server: Windows Server, Debian und Ubuntu.</p><p class="klein">Für Linux-Server brauchst du Epics Linux-Toolchain. Geprüft haben wir Version 1.0.0 mit Windows-Servern, unter Windows 11 und mit Wine auf Debian 13. Der native Linux-Build ist noch ungetestet.</p></div></section>
<section class="teil schmal"><h2>Was es nicht kann</h2><p>Kein Anticheat findet alles. Die Lightweight-Version arbeitet ohne Kerneltreiber. Cheats, die selbst als Treiber oder auf einem zweiten Gerät laufen, können ihr entgehen. Deshalb solltest du Treffer, Beute und Geld immer auf dem Server prüfen.</p><p>Im Spiel gesperrt sind auch manche Overlays und die Spielaufnahme von OBS, die Fensteraufnahme geht. Das lässt sich abschalten.</p>
<h2>Welche Daten es sieht</h2><p>Titan Protect prüft laufende Programme, Fenstertitel, geladene Module und den Speicher des Spiels. Das bleibt auf dem PC des Spielers. Bei einem Fund bekommt der Spielserver den Code und den Dateinamen. Wir bekommen nichts.</p>
<h2 id="lizenz">Lizenz</h2><ul><li>Kostenlos, auch in kommerziellen Spielen.</li><li>Du darfst Titan Protect nicht verändern.</li><li>Deine Credits nennen Titan Games.</li><li>Spieler sehen, dass dein Spiel von Titan Protect Lightweight geschützt wird. Der Hinweis beim Spielstart erledigt das.</li><li>Als Kontakt gibst du ${mail} an.</li><li>Wenn wir es verlangen, entfernst du Titan Protect binnen 3 Tagen aus deinem Projekt.</li></ul><p>Es gilt der <a href="/titan-protect/LICENSE.txt">vollständige Lizenztext</a>.</p>
<h2>Datei prüfen</h2><p>SHA-256 der ZIP-Datei:</p><p class="summe">${s.sha256}</p><p><span class="datei">TitanProtectStart.exe</span> ist mit unserem <a href="/zertifikate/">Zertifikat</a> unterschrieben.</p>
<h2>Hilfe</h2><p>Fehlalarm, Frage zum Einbau oder ein Cheat, der durchkommt? Schreib an ${mail}.</p></section>` : `
<section class="teil laden">${lade}</section>
<section class="teil"><h2>What happens when someone cheats</h2>${liste([
        ["Before the start", "If a DLL injector or a cheat tool is running, the game does not start. Renamed injectors are caught too, because Titan Protect checks how they are built and not just what they are called."],
        ["In the game", "If a foreign DLL, a foreign thread or injected code appears, the server removes the player and the game closes."],
        ["On the server", "Every five seconds the server asks each player a new, signed question. Anyone who turns the protection off or forges answers is removed."],
        ["In your rules", "Check speed, range and frequency with ready-made functions, in C++ or Blueprint. They also work against cheats nobody can find on the PC."],
      ])}</section>
<section class="teil zwei"><div><h2>Installed in four steps</h2><ol class="schritte"><li>Copy the folder <span class="datei">TitanProtect</span> into the <span class="datei">Plugins</span> folder of your project.</li><li>Package your game as usual. The defaults work without any settings.</li><li>Seal the finished game with <span class="datei">TitanProtectStart.exe --seal</span>. From then on, changed files are noticed.</li><li>Let players start <span class="datei">TitanProtectStart.exe</span>, or call it from your own launcher.</li></ol><p>The full guide is in the package, in English and German.</p></div>
<div><h2>Requirements</h2><p>Unreal Engine 5.8 and a C++ project, because the plugin is compiled with your game.</p><p>Players: Windows 10 and 11.</p><p>Servers: Windows Server, Debian and Ubuntu.</p><p class="klein">For Linux servers you need Epic’s Linux toolchain. We have tested version 1.0.0 with Windows servers, on Windows 11 and with Wine on Debian 13. The native Linux build is still untested.</p></div></section>
<section class="teil schmal"><h2>What it cannot do</h2><p>No anti-cheat finds everything. The Lightweight version works without a kernel driver. Cheats that run as a driver themselves, or on a second device, can slip past it. So always check hits, loot and money on the server.</p><p>Some overlays and OBS game capture are blocked in the game as well. Window capture works. You can turn this off.</p>
<h2>What data it sees</h2><p>Titan Protect checks running programs, window titles, loaded modules and the memory of the game. All of this stays on the player's PC. If something is found, the game server receives the code and the file name. We receive nothing.</p>
<h2 id="lizenz">License</h2><ul><li>Free, in commercial games too.</li><li>You may not modify Titan Protect.</li><li>Your credits name Titan Games.</li><li>Players can see that your game is protected by Titan Protect Lightweight. The notice at the start of the game does this.</li><li>You name ${mail} as the contact.</li><li>If we ask you to, you remove Titan Protect from your project within 3 days.</li></ul><p>The <a href="/titan-protect/LICENSE.txt">full license text</a> applies.</p>
<h2>Verify the file</h2><p>SHA-256 of the ZIP file:</p><p class="summe">${s.sha256}</p><p><span class="datei">TitanProtectStart.exe</span> is signed with our <a href="/en/certificates/">certificate</a>.</p>
<h2>Help</h2><p>A false alarm, a question about installing it, or a cheat that gets through? Write to ${mail}.</p></section>`;
    },
  },
  {
    id: "neues", pfad: { de: "/neuigkeiten/", en: "/en/news/" }, menue: { de: "Neuigkeiten", en: "News" }, titel: { de: "Neuigkeiten", en: "News" },
    beschreibung: { de: "Alle Updates von Last Crusade und dem Titan Games Launcher.", en: "All updates to Last Crusade and the Titan Games Launcher." },
    vorspann: { de: "Was sich im Spiel und im Launcher geändert hat.", en: "What has changed in the game and the launcher." },
    inhalt: (l) => `<section class="teil schmal">${h.neues(l, 12)}</section>`,
  },
  {
    id: "support", pfad: { de: "/support/", en: "/en/support/" }, menue: { de: "Support", en: "Support" }, titel: { de: "Support", en: "Support" },
    beschreibung: { de: "Hilfe zu Launcher, Installation, Konto und Spiel.", en: "Help with the launcher, installation, account and game." },
    vorspann: { de: "Am schnellsten geht es im Launcher unter „Support“. Kommst du dort nicht hinein, schreib uns eine E-Mail.", en: "The quickest way is “Support” in the launcher. If you cannot get in there, send us an email." },
    inhalt: (l) => `<section class="teil schmal"><p class="gross">${mail}</p>` + (l === "de" ? `
<h2>Häufige Fragen</h2>
${h.frage("Windows warnt vor dem Launcher. Ist das normal?", "Ja. Wir unterschreiben mit einem eigenen Zertifikat, das Windows nicht kennt. Lade die Datei nur von titan-games.de, vergleich im Zweifel die Prüfsumme auf der Downloadseite und klick dann auf „Weitere Informationen“ und „Trotzdem ausführen“.")}
${h.frage("Kostet Last Crusade etwas?", "Nein, die Alpha ist kostenlos.")}
${h.frage("Wie lange dauert die Installation?", "Das Spiel ist rund 16 GB groß, die Dauer hängt also von deiner Leitung ab. Spätere Updates laden nur, was sich geändert hat.")}
${h.frage("Ich habe meine Figur gelöscht. Ist sie weg?", "Wir bewahren 30 Tage eine Kopie auf. Schreib dem Support, dann holen wir sie zurück.")}
${h.frage("Kann ich meine Figur auf einen anderen Server mitnehmen?", "Nein. Figuren, Gilden und Auktionshaus gehören zu einem Server. Konto, Freunde und Chat gelten überall.")}
${h.frage("Gibt es das Spiel für Mac, Linux oder Konsolen?", "Im Moment nur für Windows.")}
</section>` : `
<h2>Common questions</h2>
${h.frage("Windows warns me about the launcher. Is that normal?", "Yes. We sign with our own certificate, which Windows does not know. Only download the file from titan-games.de, compare the checksum on the download page if in doubt, then click “More info” and “Run anyway”.")}
${h.frage("Does Last Crusade cost anything?", "No, the alpha is free.")}
${h.frage("How long does installation take?", "The game is around 16 GB, so it depends on your connection. Later updates only download what has changed.")}
${h.frage("I deleted my character. Is it gone?", "We keep a copy for 30 days. Write to support and we will bring it back.")}
${h.frage("Can I take my character to another server?", "No. Characters, guilds and the auction house belong to one server. Your account, friends and chat work everywhere.")}
${h.frage("Is the game available on Mac, Linux or consoles?", "Windows only for now.")}
</section>`),
  },
  {
    id: "zertifikate", pfad: { de: "/zertifikate/", en: "/en/certificates/" }, titel: { de: "Zertifikate", en: "Certificates" },
    beschreibung: { de: "Mit diesen Zertifikaten unterschreibt Titan Games seine Programme.", en: "The certificates Titan Games signs its programs with." },
    vorspann: { de: "Mit diesen Zertifikaten unterschreiben wir unsere Programme. So kannst du prüfen, ob eine Datei wirklich von uns kommt.", en: "We sign our programs with these certificates, so you can check whether a file really comes from us." },
    inhalt: (l) => {
      const d = l === "de", z = (n, was, x) => { const c = h.zert(x); return `<h2>${n}</h2><p>${was}<br>${d ? "Gültig bis" : "Valid until"} ${new Intl.DateTimeFormat(d ? "de-DE" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(c.bis)}. <a href="${c.datei}" download>${d ? "Zertifikat herunterladen" : "Download certificate"}</a></p><p class="summe">${c.abdruck}</p>`; };
      return `<section class="teil schmal">
${z("Titan Games", d ? "Für das Setup des Titan Games Launchers und für Titan Protect." : "For the Titan Games Launcher setup and for Titan Protect.", "titan-games")}
${z("Unwritten Echoes", d ? "Für das Spiel Unwritten Echoes, ausgestellt von Titan Games." : "For the game Unwritten Echoes, issued by Titan Games.", "unwritten-echoes")}
${z(d ? "Zertifizierungsstelle Titan Games" : "Titan Games certificate authority", d ? "Stellt die beiden anderen Zertifikate aus." : "Issues the two certificates above.", "titan-games-stelle")}
<h2>${d ? "So prüfst du eine Datei" : "How to check a file"}</h2><p>${d ? "Klick mit der rechten Maustaste auf die Datei, dann auf „Eigenschaften“ und „Digitale Signaturen“. Öffne dort das Zertifikat und vergleich unter „Details“ den Fingerabdruck. Windows zeigt ihn kürzer an (SHA-1). Den langen Wert von hier siehst du, wenn du das Zertifikat in PowerShell prüfst:" : "Right-click the file, choose “Properties”, then “Digital Signatures”. Or read the long fingerprint shown here in PowerShell:"}</p><p class="summe">(Get-AuthenticodeSignature .\\TitanGamesSetup.exe).SignerCertificate.GetCertHashString("SHA256")</p>
<h2>${d ? "Warum Windows trotzdem warnt" : "Why Windows still warns you"}</h2><p>${d ? "Wir haben die Zertifikate selbst ausgestellt. Windows vertraut von sich aus nur gekauften Zertifikaten großer Anbieter. Du musst unsere Zertifikate nicht installieren, und wir werden dich nie darum bitten." : "We issued these certificates ourselves. Out of the box, Windows only trusts certificates bought from large providers. You do not need to install ours, and we will never ask you to."}</p>
<h2>${d ? "Fragen oder eine verdächtige Datei?" : "Questions or a suspicious file?"}</h2><p>${d ? "Schreib uns" : "Write to us"}: ${mail}</p></section>`;
    },
  },
  {
    id: "studio", pfad: { de: "/studio/", en: "/en/studio/" }, menue: { de: "Studio", en: "Studio" }, titel: { de: "Das Studio", en: "The studio" },
    beschreibung: { de: "Titan Games ist ein unabhängiges Spielestudio aus Deutschland.", en: "Titan Games is an independent game studio from Germany." },
    vorspann: { de: "Titan Games ist ein unabhängiges Spielestudio aus Deutschland. Wir bauen Spiele, die wir selbst spielen wollen.", en: "Titan Games is an independent game studio from Germany. We make the games we want to play ourselves." },
    inhalt: (l) => l === "de" ? `
<section class="teil schmal"><h2>Wie wir arbeiten</h2><p>Kein Publisher redet mit. Unsere Spiele bekommst du direkt von uns, über unseren eigenen Launcher und unsere eigenen Server. Wir zeigen früh, woran wir arbeiten, und ändern es, wenn Spieler uns sagen, was nicht stimmt.</p><h2>Kontakt</h2><p>Presse, Videos, Zusammenarbeit und Bewerbungen: <a href="mailto:${anbieter.mail}">${anbieter.mail}</a><br>Hilfe zum Spiel: ${mail}</p><h2>Presse und Creator</h2><p>Du darfst Last Crusade streamen, aufnehmen und deine Videos monetarisieren. Bilder und den Trailer von dieser Seite kannst du für Berichte verwenden. Nenne dabei Titan Games.</p></section>` : `
<section class="teil schmal"><h2>How we work</h2><p>No publisher has a say. You get our games directly from us, through our own launcher and our own servers. We show early what we are working on and change it when players tell us what is wrong.</p><h2>Contact</h2><p>Press, videos, collaborations and applications: <a href="mailto:${anbieter.mail}">${anbieter.mail}</a><br>Help with the game: ${mail}</p><h2>Press and creators</h2><p>You may stream and record Last Crusade and monetise your videos. Images and the trailer from this site may be used for coverage. Please credit Titan Games.</p></section>`,
  },
  { id: "impressum", pfad: { de: "/impressum/", en: "/en/legal-notice/" }, titel: { de: "Impressum", en: "Legal notice" }, beschreibung: { de: "Impressum von Titan Games.", en: "Legal notice of Titan Games." }, inhalt: (l) => `<section class="teil schmal recht">${impressum(l)}</section>` },
  { id: "datenschutz", pfad: { de: "/datenschutz/", en: "/en/privacy/" }, titel: { de: "Datenschutz", en: "Privacy" }, beschreibung: { de: "Welche Daten Titan Games verarbeitet und welche nicht.", en: "What data Titan Games processes and what it does not." }, inhalt: (l) => `<section class="teil schmal recht">${datenschutz(l)}</section>` },
  {
    id: "abmelden", still: true, pfad: { de: "/abmelden/", en: "/en/unsubscribe/" }, titel: { de: "Abmelden", en: "Unsubscribe" }, beschreibung: { de: "Von E-Mails abmelden.", en: "Unsubscribe from emails." },
    inhalt: (l) => l === "de" ? `<section class="teil schmal" data-post="unsubscribe" data-fertig="Du bist abgemeldet. Deine E-Mail-Adresse wurde gelöscht." data-ungueltig="Dieser Link ist unvollständig oder nicht mehr gültig. Schreib uns, dann tragen wir dich von Hand aus: ${anbieter.support}" data-fehler="Das hat nicht geklappt. Versuch es in ein paar Minuten noch einmal oder schreib an ${anbieter.support}."><p data-meldung role="status">Du möchtest keine E-Mails mehr von uns? Bestätige hier die Abmeldung. Deine E-Mail-Adresse wird dabei gelöscht.</p><button type="button" class="knopf" hidden>Jetzt abmelden</button></section>` : `<section class="teil schmal" data-post="unsubscribe" data-fertig="You are unsubscribed. Your email address has been deleted." data-ungueltig="This link is incomplete or no longer valid. Write to us and we will remove you by hand: ${anbieter.support}" data-fehler="That did not work. Try again in a few minutes or write to ${anbieter.support}."><p data-meldung role="status">No more emails from us? Confirm here to unsubscribe. Your email address will be deleted.</p><button type="button" class="knopf" hidden>Unsubscribe now</button></section>`,
  },
  {
    id: "bestaetigen", still: true, pfad: { de: "/bestaetigen/", en: "/en/confirm/" }, titel: { de: "E-Mail-Adresse bestätigen", en: "Confirm email address" }, beschreibung: { de: "E-Mail-Adresse bestätigen.", en: "Confirm your email address." },
    inhalt: (l) => l === "de" ? `<section class="teil schmal" data-post="confirm" data-fertig="Deine E-Mail-Adresse ist bestätigt." data-ungueltig="Dieser Link ist unvollständig oder abgelaufen." data-fehler="Das hat nicht geklappt. Versuch es in ein paar Minuten noch einmal oder schreib an ${anbieter.support}."><p data-meldung role="status">Bestätige hier deine E-Mail-Adresse.</p><button type="button" class="knopf" hidden>Adresse bestätigen</button></section>` : `<section class="teil schmal" data-post="confirm" data-fertig="Your email address is confirmed." data-ungueltig="This link is incomplete or has expired." data-fehler="That did not work. Try again in a few minutes or write to ${anbieter.support}."><p data-meldung role="status">Confirm your email address here.</p><button type="button" class="knopf" hidden>Confirm address</button></section>`,
  },
];

export const umleitungen = {
  "/spiele/": "/last-crusade/", "/spiele/outbreak-zero/": "/last-crusade/", "/store/": "/download/", "/presse/": "/studio/", "/konto/": "/support/", "/konto/passwort/": "/support/",
  "/en/games/": "/en/last-crusade/", "/en/games/outbreak-zero/": "/en/last-crusade/", "/en/store/": "/en/download/", "/en/press/": "/en/studio/", "/en/account/": "/en/support/", "/en/account/password/": "/en/support/",
};
