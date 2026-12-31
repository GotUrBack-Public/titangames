// Kommende Events. Zeiten immer mit Zeitzone (+01:00 Winter, +02:00 Sommer).
export const events = [
  {
    id: "neujahr-2027",
    beginn: "2027-01-01T00:00:00+01:00",
    ende: "2027-01-01T06:00:00+01:00", // so lange ist der Boss da, bis dahin steht "Das Event läuft" auf der Seite
    feuerwerk: true,
    de: { name: "Neujahr in Valdrun", kurz: "Neujahrs-Event", text: "Punkt Mitternacht deutscher Zeit erwacht vor Aldermark ein Boss, den es nur in dieser Nacht gibt. Besiege ihn und hol dir den 2027-Schild.", wann: "1. Januar 2027, 0 bis 6 Uhr deutscher Zeit", laeuft: "Frohes neues Jahr!",
      inhalt: [
        ["Malgrim, der erwachte Wasserspeier", "Drei Jahrhunderte saß er als Stein auf den Dächern von Aldermark. Die Neujahrsglocken wecken ihn. Er wartet vor den Toren der Startstadt, ruft kleine Gargoyles zu Hilfe und ist für 2 bis 3 Leute gemacht. Alle 15 Minuten steht er wieder auf, sechs Stunden lang.", "malgrim"],
        ["Der 2027-Schild", "Exklusives Event-Item. Schwarzer Stahl mit goldenem Feuerwerk, im Kampf unzerstörbar. Er übersteht fünf deiner Tode. Malgrim gibt ihn dir nur einmal, danach bekommst du weitere nur von anderen Spielern, im Handel oder im Auktionshaus.", "schild-2027"],
        ["Der Partyhut 2027", "Dein Geschenk: Wer während des Events ins Spiel kommt, bekommt ihn sofort und behält ihn für immer.", "hut-2027"],
        ["Feuerwerk über Valdrun", "Von 0 bis 1 Uhr steigen Raketen über allen Städten und Dörfern auf."],
      ] },
    en: { name: "New Year in Valdrun", kurz: "New Year event", text: "At midnight, German time, a boss awakens outside Aldermark that exists on this night only. Defeat it and claim the 2027 shield.", wann: "1 January 2027, midnight to 6 am German time", laeuft: "Happy New Year!",
      inhalt: [
        ["Malgrim, the Awakened Gargoyle", "For three centuries he sat as stone on the roofs of Aldermark. The New Year bells wake him. He waits outside the gates of the starting town, calls small gargoyles to his side and is made for 2 to 3 players. He rises again every 15 minutes, for six hours.", "malgrim"],
        ["The 2027 shield", "Exclusive event item. Black steel with golden fireworks, unbreakable in battle. It survives five of your deaths. Malgrim gives it to you only once. More of them only come from other players, by trade or at the auction house.", "schild-2027"],
        ["The 2027 party hat", "Your gift: everyone who joins during the event gets it at once and keeps it forever.", "hut-2027"],
        ["Fireworks above Valdrun", "From midnight to 1 am German time, rockets rise over every town and village."],
      ] },
  },
];
