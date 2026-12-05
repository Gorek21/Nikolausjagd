/*
 * Nikolausjagd – Einstellungen
 * Hier kannst du Bild, Texte und die Lösung ändern, ohne app.js anzufassen.
 */
window.NIKOLAUS = {

  // Hinweis 1: Bildausschnitt
  bild: {
    datei: "bilder/hinweis1.webp",  // Bild in den Ordner "bilder" legen und hier den Dateinamen eintragen
    fokusX: 62,                     // wohin gezoomt wird, in Prozent von links (0–100). 62/54 = Bäumchen im Fahrradkorb
    fokusY: 54,                     // wohin gezoomt wird, in Prozent von oben (0–100)
    zoomStart: 2,                   // 200 %
    zoomTipp: 1.2                   // 120 % nach dem Aufschließen
  },

  // Hinweis 2: die Geschenke (Reihenfolge = Reihenfolge auf dem Bildschirm)
  geschenke: [
    "Der nächste Hinweis befindet sich in einem handgefertigten Objekt.",
    "Dieser Gegenstand ist ein Geschenk aus fernen Ländern.",
    "Der Hinweis ist am Ort, wo der Spaß angefangen hat.",
    "In der Nähe der Einführungszettel."
  ],

  // Nachricht von Rudolf
  rudolf: {
    nachrichten: [
      "Danke für das Fahndungsfoto! Den Bösewicht kennen wir jetzt.",
      "Aber Vorsicht: Ein zweiter Weihnachtsmann ist noch auf freiem Fuß. Hier ist der letzte Hinweis, bevor es zum Finale geht.",
      "Der Hinweis liegt unterm Kerzenschein."
    ],
    zweiterTipp: "Heute ist der 2. Kerzenschein entflammt."
  },

  // Anagramm
  code: {
    laengen: [5, 10],               // Wort 1 hat 5 Buchstaben, Wort 2 hat 10
    // Die Lösung, verschleiert (Base64), damit sie nicht im Klartext im Quelltext steht.
    // Erzeugen: im Browser-Konsolenfenster  btoa(unescape(encodeURIComponent("WORT1 WORT2")))
    // null = noch keine Lösung hinterlegt.
    loesung: "QsOEUkVOIEdFRkFOR0VORVI="   // = "BÄREN GEFANGENER"
  },

  // Nach dem Code: Wo ist der zweite Weihnachtsmann?
  finale: {
    text: "Der zweite Weihnachtsmann ist ein Gefangener des Bären. Finde ihn und befreie ihn!"
  },

  // Feier am Ende (mit Konfetti)
  jubel: {
    titel: "Befreit!",
    geschichte: [
      "Jetzt ist alles klar: Der Weihnachtsmann, der das Internet gestohlen hat, war gar kein richtiger Bösewicht. Er wollte nur seinen Bruder befreien, den ein Bär gefangen hielt.",
      "Du hast den Bären zur Seite geschoben und den zweiten Weihnachtsmann befreit. Glückwunsch!"
    ],
    wunsch: "Frohe Weihnachten und einen schönen Nikolaustag!"
  }
};
