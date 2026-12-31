// Kommende Events. Zeiten immer mit Zeitzone (+01:00 Winter, +02:00 Sommer).
export const events = [
  {
    id: "neujahr-2027",
    beginn: "2027-01-01T00:00:00+01:00",
    ende: "2027-01-01T06:00:00+01:00", // so lange ist der Boss da, bis dahin steht "Das Event läuft" auf der Seite
    feuerwerk: true,
    de: { name: "Neujahr in Valdrun", kurz: "Neujahrs-Event", text: "Punkt Mitternacht deutscher Zeit kommt ein Boss nach Valdrun, den es nur in dieser Nacht gibt. Du hast sechs Stunden, um ihn zu besiegen.", wann: "1. Januar 2027, 0 bis 6 Uhr deutscher Zeit", laeuft: "Frohes neues Jahr!",
      inhalt: [
        ["Der Neujahrsboss", "Er bleibt sechs Stunden, dann ist er weg. Wer er ist, verraten wir noch."],
        ["Exklusive Beute", "Besiegst du ihn, bekommst du einen Gegenstand, den es nur bei diesem Event gibt. Er übersteht fünf deiner Tode."],
        ["Ein Geschenk für dich", "Wer während des Events ins Spiel kommt, bekommt ein kosmetisches Teil geschenkt."],
        ["Feuerwerk", "Um Mitternacht leuchtet der Himmel über Valdrun."],
      ] },
    en: { name: "New Year in Valdrun", kurz: "New Year event", text: "At midnight, German time, a boss arrives in Valdrun that exists on this night only. You have six hours to defeat it.", wann: "1 January 2027, midnight to 6 am German time", laeuft: "Happy New Year!",
      inhalt: [
        ["The New Year boss", "It stays for six hours, then it is gone. We will reveal who it is later."],
        ["Exclusive loot", "Defeat it and you get an item that only exists in this event. It survives five of your deaths."],
        ["A gift for you", "Everyone who joins the game during the event gets a free cosmetic."],
        ["Fireworks", "At midnight, the sky above Valdrun lights up."],
      ] },
  },
];
