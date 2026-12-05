# Projektstatus – Nikolausjagd

Arbeitsregel: Vor jeder Aufgabe hier eintragen, nach Abschluss abhaken (nur wenn die Anforderungen aus der Aufgabenbeschreibung erfüllt sind).

## Projektziel (Kurzfassung)
Web-App „Nikolausjagd“ (Schnitzeljagd), später auf Webhosting hochladbar.
- Nutzer öffnet App → sieht ersten Hinweis.
- Hinweis-Typen:
  - **Bildausschnitt**: Bild startet stark gezoomt (kleiner Ausschnitt); jedes Tippen zoomt ein Stück heraus → mehr vom Bild sichtbar.
  - **Frage**: mit 2 Tipps (aufdeckbar).
- Ablauf: 3 Hinweise → 1. Weihnachtsmann gefunden → 1 weiterer Hinweis → 2. Weihnachtsmann.
- Design: Weihnachtlich – Rot, Dunkelgrün, Weiß, Nikolausmützen, Tannenzweige, rote Glöckchen.
- Bilder liefert der Nutzer noch.

## Aufgaben

- [x] **1. Skills/Plugins installieren** (global, für alle Projekte)
  - [x] taste-skill: Plugin `taste-skill@taste-skill` installiert (Scope: User). Seine Prüfskripte brauchen Node 22+ und Chrome.
  - [x] frontend-design: Plugin `frontend-design@claude-plugins-official` installiert (Scope: User)
  - [x] claude-mem 17.2.4 installiert. `claude-mem doctor`: alle Checks ok, Worker läuft, Observer nutzt den Claude-Plan. Node v26.14.0 ist jetzt vorhanden.
  - [x] Globale Regel in `~/.claude/CLAUDE.md` (Statusdatei-Workflow + Skills nutzen)
- [x] **2. Web-App Nikolausjagd bauen** (statisch: HTML/CSS/JS, per FTP hochladbar, nur Mobile-Web)
  Anforderungen (aus der Nutzer-Beschreibung vom 2026-12-05). Alles in headless Chrome mit 390×844 durchgeklickt.
  - [x] **Intro**: „Ho, ho, ho! Bist du bereit für die Nikolausjagd?“ + „Es ist okay, wenn du Angst hast …“
  - [x] **Start**: „Bist du bereit für den ersten Hinweis? Lass uns die Jagd beginnen.“ + Mütze zum Starten nach rechts schieben
  - [x] **Hinweis 1 (Bild)**: Ausschnitt 200 %, Vorschau mit Pinch-Zoom ohne Blick über den Ausschnitt hinaus, Weichei-Aufklapper, Comic-Schloss mit 2 Tipps → 120 %, „In der Küche“. Bild: `bilder/hinweis1.webp` (aus dem WhatsApp-JPEG, 247 KB), Zoom auf das Bäumchen im Fahrradkorb (62 %/54 %)
  - [x] **Hinweis 2 (Geschenke)**: 4 Geschenke, gedrückt halten (1,3 s) → wackeln → Schleife fliegt weg → Zettel ploppt auf, bleibt offen (auch nach Neuladen). Kurz tippen öffnet nicht.
  - [x] **Hinweis 3 (Couch)**: „Hast du den Hinweis aus der geflochtenen Box?“ + Hilfe-Aufklapper („… erfühlen“)
  - [x] **Fahndungsfoto**: Live-Kamera (Rückkamera) mit Fallback auf die Handy-Kamera-App. Foto bleibt nur auf dem Gerät.
  - [x] **Rudolf (Polizeiwache Nordpol)**: Chat mit Tipp 1, Tipp 2 auf Knopfdruck
  - [x] **Anagramm**: eintippen → Bausteine → antippen oder ziehen (Felder tauschen), Mülleimer, prüft automatisch. Lösung **BÄREN GEFANGENER** (verschleiert in config.js). Vom Nutzer noch zu bestätigen.
  - [x] **Finale + Feier**: „Code geknackt“ → „Ich habe ihn befreit“ → Feier mit Konfetti + Hintergrundgeschichte (Bruder vom Bären befreit)
  - [x] **Weihnachtsdesign**: Tannengrün/Rot/Schneeweiß/Gold, Tannengirlande, Glöckchen, Nikolausmütze, Fraktur-Überschriften
  - [x] Fortschritt bleibt beim Neuladen erhalten. Neustart über den Knopf oben rechts.

## Hinweise für später
- Testen ohne Durchspielen: `index.html?schritt=bild` (auch: start, geschenke, couch, foto, rudolf, code, finale, jubel)
- Live-Kamera braucht HTTPS. Ohne HTTPS greift automatisch der Fallback auf die Kamera-App.

- [x] **3. Test auf dem Handy** über einen Server im WLAN. Fertig, wenn der Nutzer meldet: funktioniert, keine Korrekturen mehr. Danach lädt er die App selbst hoch.
- [x] **4. Anagramm in zwei Phasen**: (1) Wörter vom Zettel eintippen (jetzt nur noch „ANFÄNGER ERGEBEN“) + Knopf zum Bestätigen → (2) nur noch Klötze verschieben, die Tastatur geht beim Antippen nicht mehr auf.
- [x] **5. Feier-Geschichte als Steckbrief („Gesucht“-Zettel)** statt weißem Zettel, Abschluss: „Frohe Weihnachten und einen schönen Nikolaustag!“
  - Eingabe wird geprüft: falsche Buchstabenanzahl oder Tippfehler (Buchstaben passen nicht zur Lösung) → Hinweis. Klötze sind Buttons, die Tastatur bleibt zu. Phase bleibt beim Neuladen erhalten.
  - Steckbrief: „Gesucht wegen Internet-Diebstahl“, Fahndungsfoto (ohne Foto: Mütze), Stempel „Fall gelöst“, Geschichte.
- [x] **6. Schieberegler**: Rot endet mit gerader Kante in der Mitte des Knopfs, in Ruhestellung unsichtbar.
- [x] **7. Mützen-Knopf füllt den Schieberegler** (Höhe), Rot endet weiter in der Knopfmitte
- [x] **8. Code: Layout fest** – Ablage hat feste Höhe für alle Klötze (Knöpfe springen nicht hoch), kein versehentliches „Neu eintippen“ nach dem Antippen eines Klotzes
- [x] **9. Auf GitHub hochladen** (Gorek21/Nikolausjagd, main, inkl. PROJEKTSTATUS.md)
  - Vom Nutzer selbst gepusht, origin/main = 73cf408.
- [ ] **10. GitHub Pages**: Workflow, der nur die App-Dateien (ohne PROJEKTSTATUS.md) veröffentlicht. Fertig, wenn die Seite unter https://gorek21.github.io/Nikolausjagd/ erreichbar ist.
