# WorldVision Studio

**Benutzerhandbuch und Entwicklerdokumentation – Version 4.7**

Dokumentiert den aktuellen Stand mit `index.html`, `style.css`, `script.js`, `race-start-lights.js` und `host-confetti.js`.

Die Datei `script.js` bleibt die zentrale Anwendungsdatei. Das Rennstart-Ampelgerät und die Konfetti-Animation sind als eigenständige Hilfsmodule gekapselt.

---

## Inhaltsverzeichnis

1. [Überblick](#1-überblick)
2. [Dateien, Voraussetzungen und Start](#2-dateien-voraussetzungen-und-start)
3. [Eine Show vorbereiten](#3-eine-show-vorbereiten)
   - [My Shows](#31-my-shows--shows-verwalten)
   - [Participants](#32-participants--teilnehmer-und-beiträge)
   - [Juries & Points](#33-juries--points--jurys-und-punkte)
   - [Televote](#34-televote--publikumsabstimmung)
   - [Settings](#35-settings--regeln-und-einstellungen)
4. [Live-Präsentation bedienen](#4-live-präsentation-bedienen)
5. [Punkte, Rangliste und Gastgeberentscheidung](#5-punkte-rangliste-und-gastgeberentscheidung)
6. [Sprintstrecke und Präsentationsanimationen](#6-sprintstrecke-und-präsentationsanimationen)
7. [Musik und Audio](#7-musik-und-audio)
8. [Speicherung, Backup und Import](#8-speicherung-backup-und-import)
9. [Fehlerbehebung](#9-fehlerbehebung)
10. [Technischer Aufbau](#10-technischer-aufbau)
11. [Wichtige Funktionen und Codebereiche](#11-wichtige-funktionen-und-codebereiche)
12. [Debugging und Leistungstests](#12-debugging-und-leistungstests)
13. [Änderungen sicher entwickeln und testen](#13-änderungen-sicher-entwickeln-und-testen)
14. [Bekannte Hinweise zum Versionsstand](#14-bekannte-hinweise-zum-versionsstand)

---

## 1. Überblick

WorldVision Studio ist eine lokal im Browser laufende Anwendung zum Vorbereiten und Präsentieren einer eigenen Musik- und Abstimmungsshow. Sie eignet sich beispielsweise für einen Wettbewerb im Familien- oder Freundeskreis. Teilnehmer können Länder, Personen oder frei benannte Teams sein.

Die Anwendung umfasst:

- die Verwaltung mehrerer voneinander getrennter Shows;
- Teilnehmer mit Flagge, Namen, Interpret, Songtitel und Reihenfolge;
- eine frei konfigurierbare Jury-Liste;
- mehrere Punkteverteilungen einschließlich einer 44-stufigen F-Zero-GX-Verteilung;
- manuell eingetragene Publikums- bzw. Televote-Punkte;
- kombinierte Gesamtwertungen und eine animierte Rangliste;
- eine Live-Präsentation mit manueller und automatischer Steuerung;
- PNG-Screenshots der laufenden Präsentation mit automatisch erzeugtem Dateinamen;
- eine automatische Gastgeberentscheidung mit Sonderbehandlung von Gleichständen;
- optionale, in den Show-Ablauf integrierte Musik und Soundeffekte;
- eine vertikale Sprintstrecke, auf der die Teilnehmerflaggen mit dem Punktestand nach oben wandern;
- lokale Datenspeicherung sowie JSON-Export und -Import.

Die Anwendung benötigt keinen eigenen Server und keinen Build-Schritt. Die Verwaltungsdaten werden lokal im Browser gespeichert. Für Flaggenbilder und die integrierte Online-Musik werden jedoch externe Dienste verwendet.

## 2. Dateien, Voraussetzungen und Start

### 2.1 Benötigte Dateien

Die v4.7-Anwendung besteht aus drei Kern-Dateien für Struktur, Darstellung und zentrale Anwendungslogik sowie zwei separat gekapselten JavaScript-Hilfsmodulen. `script.js` bleibt die zentrale Anwendungsdatei. `race-start-lights.js` enthält die Logik des Rennstart-Ampelgeräts; `host-confetti.js` steuert die Konfetti-Animation. Alle Dateien müssen neben `index.html` liegen.

```text
WorldVision_Studio/
├── index.html
├── style.css
├── race-start-lights.js
├── host-confetti.js
├── script.js
├── README.md
├── F-Zero GX - SFX/
│   └── Many sound files
├── Ridge Racer 5 - SFX/
│   └── Many sound files
```

Alle fünf Anwendungsdateien (`index.html`, `style.css`, `race-start-lights.js`, `host-confetti.js` und `script.js`) sowie die benötigten Audio-Unterordner müssen ihre relative Ordnerstruktur beibehalten. `race-start-lights.js` muss vor `script.js` eingebunden werden, weil das Hauptskript dessen Funktionen aufruft. `host-confetti.js` muss dagegen nach `script.js` eingebunden werden, weil es die von der Hauptanwendung bereitgestellten Präsentationsfunktionen erweitert. Die Audioordner sind Teil des Projektpakets. Audiodateien dürfen nicht umbenannt werden, weil die Anwendung sie über ihre relativen Pfade lädt.

### 2.2 Voraussetzungen

- Ein aktueller Desktop-Browser. Chrome oder Edge sind geeignete Referenzbrowser; andere moderne Browser können ebenfalls funktionieren.
- JavaScript muss aktiviert sein.
- Eine Internetverbindung für FlagCDN-Flaggen, die SoundCloud-Player-API, die online geladenen Musikstücke von SoundCloud bzw. Internet Archive und die Screenshot-Bibliothek html2canvas von cdnjs.
- Erlaubte Audio-Wiedergabe im Browser, wenn die Musikfunktion genutzt werden soll.

### 2.3 Anwendung starten

1. Lege `index.html`, `style.css`, `race-start-lights.js`, `host-confetti.js` und `script.js` in denselben Projektordner.
2. Binde die JavaScript-Dateien in `index.html` in dieser Reihenfolge ein: zuerst `race-start-lights.js`, danach `script.js` und zuletzt `host-confetti.js`.
3. Belasse die zwei Audio-Unterordner aus dem Quellpaket unverändert neben den Anwendungsdateien.
4. Öffne `index.html` mit einem Doppelklick oder über **Datei öffnen** im Browser.
5. Erstelle unter **My Shows → New Show** eine neue Show oder öffne eine bereits gespeicherte.

Es ist keine Installation von Python, PHP, Node.js oder einem lokalen Webserver erforderlich.

### 2.4 Externe Verbindungen

| Dienst | Verwendung | Was bei Nichterreichbarkeit passiert |
|---|---|---|
| FlagCDN (`flagcdn.com`) | Länderflaggen anhand des ISO-Ländercodes | Die Flagge kann nicht geladen werden; die übrigen Show-Daten bleiben nutzbar. |
| SoundCloud Widget API | Zwei versteckte Player für die integrierte Musik und die Final-Lap-Versionen | Die entsprechende Online-Musik kann ausfallen. |
| Internet Archive (`archive.org`) | Einstiegs-Musik, Long Course Pre-View und Winning Run | Die jeweilige Audiodatei kann nicht geladen werden. |
| cdnjs (`cdnjs.cloudflare.com`) | Lädt html2canvas für PNG-Aufnahmen der Live-Präsentation | Die Screenshot-Funktion ist nicht verfügbar; die übrige Anwendung bleibt nutzbar. |

Die Anwendung selbst und ihre Show-Daten werden nicht auf diese Dienste hochgeladen. Die externen Dienste liefern Medieninhalte bzw. die Flaggenbilder.

## 3. Eine Show vorbereiten

Die Navigation auf der linken Seite enthält fünf Bereiche: **My Shows**, **Participants**, **Juries & Points**, **Televote** und **Settings**. Die Daten dieser Bereiche gehören immer zur aktuell ausgewählten Show.

### 3.1 My Shows – Shows verwalten

Auf der Startseite werden die vorhandenen Shows als einzelne Karten angezeigt. Jede Show besitzt ihre eigenen Teilnehmer, Jurys, Punkte und Einstellungen.

| Aktion | Bedeutung |
|---|---|
| **New Show** | Erstellt eine neue, leere Show und aktiviert sie. |
| **Open / Switch to show** | Aktiviert die ausgewählte gespeicherte Show. |
| **Duplicate** | Erstellt eine Kopie der Show einschließlich Teilnehmern, Jury-Zuordnungen und Televote-Werten. Die Kopie erhält neue interne IDs. |
| **Delete** | Löscht die ausgewählte Show nach Bestätigung. Die letzte verbliebene Show kann nicht gelöscht werden. |
| **Reset** | Leert die aktuelle Show: Teilnehmer, Jurys, Punkte und zugehörige Wertungen werden zurückgesetzt. Name, Jahr und Veranstaltungsort bleiben erhalten. |

Die Startseite zeigt außerdem Kennzahlen wie die Anzahl der Teilnehmer und Jurys sowie den Bearbeitungsstatus der Jurys. Ein Zwischenstand kann nur nach bewusster Freigabe über **Reveal Spoilers** angezeigt werden.

### 3.2 Participants – Teilnehmer und Beiträge

Jeder Teilnehmer repräsentiert ein Land, eine Person oder ein frei benanntes Team. Die Tabelle enthält folgende Felder:

| Feld | Bedeutung | Beispiel |
|---|---|---|
| **Flag code** | Zweistelliger ISO-3166-1-alpha-2-Code für die Flagge | `DE`, `SE`, `FI` |
| **Country / Team** | Anzeigename des Landes oder Teams | `Germany`, `Team Mom` |
| **Artist** | Interpret bzw. Künstler | `Example Artist` |
| **Song** | Titel des Beitrags | `Example Song` |
| **Running order** | Nummer zur Sortierung der Teilnehmerliste | `1`, `2`, `3` |

Über **Country template** werden 14 vorbereitete Länder auf einmal hinzugefügt. Zusätzliche Teilnehmer lassen sich mit **Add participant** einzeln anlegen. Eigene Teams sind ausdrücklich möglich; in diesem Fall kann das Flaggenfeld leer bleiben.

Mit **Sort by running order** werden die Teilnehmer anhand des eingetragenen Reihenfolgewertes sortiert. Die Flaggen werden anhand des ISO-Codes von FlagCDN geladen und behalten ihr Seitenverhältnis.

### 3.3 Juries & Points – Jurys und Punkte

Eine Jury vergibt die Punkte einer Abstimmungsrunde. Jurys können einzeln angelegt oder aus den Teilnehmern übernommen werden.

**Verwaltungsaktionen:**

- **Add jury:** Eine Jury manuell hinzufügen.
- **Copy participants as juries:** Für Teilnehmer, zu denen noch keine Jury mit gleichem Namen besteht, eine Jury anlegen.
- **Shuffle order:** Die Reihenfolge der Jurys zufällig mischen.
- **Pfeil hoch / Pfeil runter:** Eine Jury in der Liste verschieben.
- **Fill random votes:** Für Testzwecke zufällige Jury-Punkte verteilen.
- **Clear all jury points:** Alle Jury-Zuordnungen nach Bestätigung entfernen.

Für jeden Punktewert wird genau ein Empfänger ausgewählt. Ein Punktewert darf innerhalb einer Jury nicht mehrfach vergeben werden. Nicht vergebene Werte dürfen leer bleiben; eine Jury kann somit unvollständig gespeichert werden. Der Status **Complete / Incomplete** zeigt, ob alle für diese Jury vorgesehenen Punkte vergeben wurden.

Ist **Exclude own entry** aktiviert, kann eine Jury dem eigenen Teilnehmer keinen Punkt zuweisen. Die Zuordnung wird anhand des Jury- und Teilnehmernamens erkannt.

#### Verfügbare Punkteverteilungen

Die Punkteverteilung wird in **Settings → Scoring system** ausgewählt:

| Bezeichnung | Punktewerte | Beschreibung |
|---|---|---|
| **Classic: 12, 10, 8–1** | `12, 10, 8, 7, 6, 5, 4, 3, 2, 1` | Klassische ESC-Verteilung mit zehn Empfängern. |
| **Top 5** | `5, 4, 3, 2, 1` | Fünf Empfänger erhalten Punkte. |
| **F-Zero GX + Extra: 44 values** | 44 absteigende Werte von 100 bis 1 | Erweiterte Verteilung mit bis zu 44 Empfängern. |
| **Custom scoring** | Frei definierbare Werte | Eigene Liste aus eindeutigen positiven Ganzzahlen. |

Die vollständige F-Zero-GX-Verteilung lautet:

```text
100, 93, 87, 81, 76, 71, 66, 62, 58, 54, 50,
47, 44, 41, 38, 35, 33, 31, 29, 27, 25, 23,
22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12,
11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1
```

Bei der 44er-Verteilung zeigt eine Jury nur so viele der höchsten Werte an, wie für die teilnahmeberechtigten Einträge benötigt werden. Dadurch werden bei aktivem Ausschluss des eigenen Beitrags keine unnötigen Punktefelder angezeigt.

**Eigene Punkteskala:** Werte können durch Kommas, Semikolons oder Leerzeichen getrennt eingegeben werden. Erlaubt sind eindeutige positive Ganzzahlen zwischen 1 und 1.000.000. Doppelte Werte, Dezimalzahlen und negative Werte werden abgelehnt.

**Wichtige Warnung beim Wechsel der Punkteskala:** Wenn bereits Jury-Punkte zugewiesen wurden und sich die Punkteskala ändert, fragt WorldVision Studio vor dem Anwenden nach einer Bestätigung. Bei Zustimmung werden alle bestehenden Jury-Zuordnungen gelöscht. Das verhindert, dass Punktewerte der alten Skala versehentlich in der neuen Skala verbleiben.

### 3.4 Televote – Publikumsabstimmung

Im Televote-Bereich werden die kombinierten Publikumspunkte pro Teilnehmer eingetragen. Es werden keine einzelnen Stimmen oder Anrufzahlen verwaltet, sondern die bereits berechnete Gesamtpunktzahl, die ein Beitrag vom Publikum erhält.

- Die Punktzahl wird pro Teilnehmer eingetragen; der Eingabebereich ist auf Werte von 0 bis 20.000 ausgelegt.
- **Distribute randomly** verteilt zum Testen zufällige Werte.
- **Clear televote** entfernt alle eingetragenen Televote-Punkte nach Bestätigung.
- Unter **Presentation Order** wird festgelegt, in welcher Reihenfolge die Publikumspunkte angekündigt werden.

Für die Ansagereihenfolge gibt es zwei Möglichkeiten:

- **Jury ranking:** Teilnehmer mit den niedrigsten Jury-Punktzahlen werden zuerst aufgerufen.
- **Televote ranking:** Teilnehmer mit den niedrigsten Televote-Punktzahlen werden zuerst aufgerufen.

**Enable televote** entscheidet, ob die Televote-Punkte in die kombinierte Gesamtwertung eingehen und ob der Televote-Abschnitt in der Präsentation erscheint. Wird die Funktion deaktiviert, bleiben bereits eingetragene Werte gespeichert, werden aber nicht zur Gesamtwertung addiert und nicht als Televote-Runde präsentiert.

### 3.5 Settings – Regeln und Einstellungen

In den Einstellungen werden die allgemeinen Angaben und Regeln der aktuellen Show gepflegt:

| Einstellung | Wirkung |
|---|---|
| **Show title** | Name der Show. |
| **Year** | Veranstaltungsjahr. |
| **Host / Location** | Gastgeber oder Veranstaltungsort; wird unter anderem in der Eröffnungsfolie und als optionaler Zusatz im Screenshot-Dateinamen verwendet. |
| **Scoring system** | Classic, Top 5, F-Zero GX + Extra oder Custom scoring. |
| **Passende Musik je nach Jury-Runde abspielen** | Aktiviert oder deaktiviert sämtliche Musik und Soundeffekte der Show. |
| **Exclude own entry** | Verhindert, dass eine Jury den eigenen Beitrag bewertet. |
| **Use televoting** | Aktiviert oder deaktiviert die Einbeziehung der Publikumswertung. |

Die Musik-Einstellung ist standardmäßig deaktiviert. Bei deaktivierter Einstellung soll während der gesamten Show keine Audiodatei abgespielt werden. Das schließt auch Einstiegs-Musik, Countdown- und Final-Lap-Soundeffekte, Finish-Sound und Winning Run ein. Präsentation, Punktberechnung und Animationen sind davon getrennte Bestandteile.

Der Bereich **Backup & Data** bietet außerdem **Export**, **Import** und **Reset current show**.

## 4. Live-Präsentation bedienen

Die Präsentation kann aus **Juries & Points** oder **Televote** gestartet werden. Es müssen mindestens zwei Teilnehmer vorhanden sein. Nicht jede Jury muss vollständig sein: Es werden die tatsächlich zugewiesenen Punkte in den Präsentationsablauf übernommen.

Die Präsentation öffnet sich als eigene Vollbild-ähnliche Ebene innerhalb der Anwendung. Oben befinden sich Fortschrittsanzeige, Screenshot-Funktion, Vollbild-Umschaltung und Schließen. Unten liegen die Navigations- und Wiedergabesteuerungen.

### 4.1 Steuerung

| Steuerung | Funktion |
|---|---|
| **Screenshot** | Erstellt eine PNG-Aufnahme der aktuellen Präsentationsansicht und startet den Download im Browser. |
| **Next** / Pfeil rechts | Zum nächsten Präsentationsschritt wechseln. |
| **Pfeil links** | Einen Präsentationsschritt zurückgehen. |
| **Space** | Automatische Wiedergabe starten oder pausieren. |
| **Home** | Präsentation an den Anfang zurücksetzen. |
| **Pfeil hoch** | Automatische Präsentation beschleunigen. |
| **Pfeil runter** | Automatische Präsentation verlangsamen. |
| **Fullscreen** | Browser-Vollbild ein- oder ausschalten. |
| **Esc** bzw. **Close** | Präsentation schließen. |
| **♫ Mute** | Musik und Soundeffekte global stummschalten bzw. wieder freigeben. |

Die Screenshot-Funktion rendert den Präsentationsbereich mit html2canvas und nimmt nicht den gesamten Desktop oder den Betriebssystem-Bildschirm auf. Der Browser bestimmt anhand seiner Download-Einstellungen, wo die PNG-Datei gespeichert wird. Der Dateiname basiert auf dem Showtitel und – sofern unter **Settings → Host / Location** ein Eintrag vorhanden ist – zusätzlich auf diesem Veranstaltungsort. Ein Zeitstempel wird nicht verwendet. Ungültige Zeichen werden für einen gültigen Dateinamen ersetzt.

Beispiele für die Benennung:

- Mit Location: `WorldVision-Studio-WorldVision 2026 from Germany.png`
- Ohne Location: `WorldVision-Studio-WorldVision 2026.png`

Beim Drücken der Screenshot-Taste kann ein kurzer lokaler Soundeffekt abgespielt werden. Dieser Effekt ist unabhängig davon, ob die anschließende PNG-Erstellung erfolgreich ist.

Die automatische Schrittgeschwindigkeit beginnt bei **3.000 Millisekunden (3 Sekunden) pro Schritt**. Sie kann innerhalb der Anwendung zwischen **250 und 8.000 Millisekunden** angepasst werden. Die Geschwindigkeit ist nicht mit jeder Animationsdauer gleichzusetzen: Punktanzeige, Ranglistenbewegung, Flaggenanimationen und Musikübergänge besitzen zusätzliche Zeitsteuerungen.

### 4.2 Ablauf der Präsentation

Der Ablauf wird aus den gespeicherten Show-Daten erzeugt. Je nach Einstellungen enthält er:

1. Eröffnungsfolie mit Show-Namen und gegebenenfalls Gastgeber/Veranstaltungsort;
2. für jede Jury eine Einleitungsfolie, die vergebenen Punkte und eine Abschlussfolie;
3. eine Übersicht der Jury-Gesamtwertung;
4. sofern aktiviert, die Ansage der Televote-Punkte und die Gesamtwertung;
5. die Gewinnerfolie mit allen Personen bzw. Teams auf dem ersten Platz;
6. gegebenenfalls eine gesonderte Gastgeberauswahl oder Gastgeberbekanntgabe.

Innerhalb einer Jury werden die vorhandenen Punktewerte von klein nach groß präsentiert. So wird die höchste Auszeichnung der jeweiligen Jury zuletzt bekanntgegeben. Die Rangliste zeigt die laufenden Gesamtpunkte und wird während der Punktvergabe aktualisiert.

### 4.3 Animierte Rangliste

Wenn Punkte vergeben werden, wird der Punktestand des betroffenen Teilnehmers animiert. Die Rangliste ordnet sich anschließend neu. Der betroffene Eintrag wird in der Rangliste hervorgehoben und bei Bedarf in den sichtbaren Bereich gescrollt. Überholt ein Teilnehmer den bisherigen Führenden und übernimmt Platz 1, erhält seine Flagge eine zusätzliche Hervorhebung.

Nach der Gewinnerfolie wird die Rangliste wieder an den Anfang gescrollt, damit Platz 1 sichtbar ist.

### 4.4 Spoiler-Schutz

Die Verwaltungsansichten halten Jury-Gesamtwertung und Zwischenstände zunächst verborgen. Zum Anzeigen muss **Reveal Spoilers** gewählt und die Nachfrage bestätigt werden. Die Freigabe ist ein Sitzungszustand der aktuellen Anwendung; sie ist keine dauerhafte Show-Einstellung.

## 5. Punkte, Rangliste und Gastgeberentscheidung

Die Jury-Gesamtwertung ergibt sich aus allen tatsächlich vergebenen Jury-Punkten. Wenn Televote aktiviert ist, werden die Publikumspunkte pro Teilnehmer addiert:

```text
Gesamtpunkte = Jury-Punkte + Televote-Punkte
```

Ist Televote deaktiviert, besteht die kombinierte Gesamtwertung nur aus den Jury-Punkten. Gleichstände erhalten denselben Rang. Mehrere Teilnehmer auf dem höchsten Rang werden gemeinsam als Gewinner präsentiert; die Gewinnerliste wird durch die Gastgeberentscheidung nicht auf eine einzelne Person reduziert.

### 5.1 Gastgeberentscheidung ohne Gleichstand

Gibt es genau einen Gesamtsieger, wird dieser automatisch als Gastgeber für die nächste Ausgabe bestimmt.

### 5.2 Gastgeberentscheidung bei Gleichstand

Gibt es mehrere gemeinsame Gesamtsieger, wird die Gastgeberrolle separat bestimmt. Die Kriterien werden in dieser Reihenfolge angewendet:

1. **Televote-Punkte:** Wenn Televote aktiviert ist, werden die aufgezeichneten Televote-Punktzahlen der gemeinsamen Gewinner verglichen. Der Kandidat mit dem höchsten Wert bleibt übrig, sofern damit ein eindeutiger Kandidat bestimmt ist.
2. **Jury-Punktewerte:** Besteht weiterhin Gleichstand, werden die Werte der aktiven Jury-Punkteskala vom höchsten zum niedrigsten Wert geprüft. Verglichen wird, wie oft jeder Kandidat genau diesen Punktewert erhalten hat. Der erste eindeutig führende Kandidat wird Gastgeber.
3. **Manuelle Auswahl:** Bleiben mehrere Kandidaten übrig, wird während der Präsentation eine manuelle Auswahl unter den noch berechtigten gemeinsamen Gewinnern verlangt.

Die Gewinnerliste bleibt in allen Fällen unverändert. Die Gastgeberentscheidung bestimmt nur, wer die nächste Ausgabe veranstaltet.

Bei aktivierter Musik wird die Gastgeberbekanntgabe bis zum tatsächlichen Start des Winning Run zurückgehalten. Dadurch werden die gemeinsamen Gewinner zuerst vollständig gezeigt; der nächste Gastgeber wird erst im dafür vorgesehenen späteren Präsentationsschritt bekanntgegeben.

## 6. Sprintstrecke und Präsentationsanimationen

Die Sprintstrecke wurde in einer früheren Version ergänzt und befindet sich weiterhin links neben der Score Table als vertikale Visualisierung. Sie visualisiert den Punktefortschritt aller Teilnehmer während der Jury- und Televote-Ansagen.

### 6.1 Aufbau der Strecke

- Die Strecke beginnt an der unteren Startlinie.
- Ein grüner Pfeil markiert die Startposition.
- Die Teilnehmerflaggen befinden sich innerhalb des Streckenbereichs.
- Oben befindet sich die Ziellinie; das Zielflaggen-Symbol bleibt während der laufenden Wertung verborgen.
- Nach der Gewinnerermittlung wird das Zielflaggen-Symbol eingeblendet.

### 6.2 Berechnung der Flaggenposition

Beim Start der Präsentation wird der höchste kombinierte Endpunktestand der Teilnehmer als Referenzwert gespeichert. Die Flaggenposition wird anschließend anhand der bis zum jeweiligen Präsentationsschritt erreichten Punkte relativ zu diesem Referenzwert berechnet.

Die vertikale Flaggenposition wird linear anhand des aktuellen Punktestands berechnet. Teilnehmer ohne Punkte beginnen bei 90 % der Streckenhöhe. Mit steigendem Punktestand bewegen sich ihre Flaggen nach oben. Der höchste Referenzpunktestand entspricht einer Position von 10 %. Damit reicht die Bewegung von 90 % am unteren Startbereich bis 10 % am oberen Streckenbereich. Ist der Referenzwert null, bleiben alle Flaggen bei 90 %.

### 6.3 Gleichstände und Anordnung

Teilnehmer mit gleicher Punktzahl erhalten dieselbe vertikale Position. Ihre Flaggen werden horizontal nebeneinander angeordnet. Bei größeren Gleichstandsgruppen wird der Abstand reduziert. Reicht der vorhandene Platz selbst dann nicht aus, dürfen Flaggen teilweise überlappen, damit sie innerhalb des vorgesehenen Div-Bereichs bleiben.

Die Positionen werden bei jeder Punktevergabe aktualisiert. Vorhandene Flaggen-Elemente werden wiederverwendet, damit Positionsänderungen über CSS-Übergänge animiert werden können. Die Flaggen mit dem höchsten Punktestand werden zuletzt gezeichnet und liegen dadurch visuell vor den anderen Flaggen.

Das Zielflaggen-Symbol erscheint ab der Gewinnerfolie und bleibt auch während der anschließenden Gastgeberauswahl bzw. Gastgeberbekanntgabe sichtbar.

### 6.4 Startlinie und Startposition

Die grüne Startlinie und der dazugehörige grüne Pfeil liegen jeweils **12 % oberhalb des unteren Streckenrands**. Die Startposition ist damit gegenüber dem unteren Rand leicht nach oben versetzt.

### 6.5 Regenbogen-Sprintstrecke bei Phantom Road

Wenn das Phantom-Road-Präsentationsthema aktiv ist, erhält die Sprintstrecke eine zusätzliche, animierte Regenbogenüberlagerung. Die Farbreihenfolge verläuft von Rot über Violett, Blau, Grün, Gelb und Orange zurück zu Rot. Die Farben bewegen sich kontinuierlich von oben nach unten; ein vollständiger Durchlauf dauert **30 Sekunden**. Die Überlagerung wird mit einer weichen Ein- und Ausblendung von **1.600 Millisekunden** aktiviert und deaktiviert.

### 6.6 Rennstart-Ampelgerät

Das F1-inspirierte Ampelgerät ist direkt im Startbereich der Sprintstrecke platziert. Es wird bereits zu Beginn der ersten Jury-Runde sichtbar und über **1.600 Millisekunden** eingeblendet. Die einzelnen roten und grünen Lichter behalten ihre eigene Übergangsanimation von **250 Millisekunden**.

Beim Countdown werden die roten Lichter nacheinander aktiviert. Bei GO erlöschen die roten Lichter und die drei grünen Lichter leuchten auf. Eine Sekunde nach GO beginnt das Ampelgerät, mit einer **1.500 Millisekunden** langen Animation nach links aus dem Bild zu fliegen. Die Logik dafür liegt in `race-start-lights.js`; `script.js` ruft die Funktionen zum Einblenden, Starten und Zurücksetzen des Ampelgeräts passend zum Präsentationsablauf auf.

## 7. Musik und Audio

Die Musik ist optional und wird zentral über **Settings → Passende Musik je nach Jury-Runde abspielen** gesteuert. Die Einstellung ist showbezogen und standardmäßig ausgeschaltet.

### 7.1 Zentrale Musikregel

- **Aktiviert:** Die Anwendung darf die Einstiegs-Musik, Long Course Pre-View, reguläre Jury-Musik, saisonale Finale-Musik, Final-Lap-Musik, lokale Soundeffekte und den Winning Run abspielen.
- **Deaktiviert:** Während der gesamten Show wird keine Audiodatei abgespielt. Die Präsentation, Punkte, Rangliste, Animationen und Gewinnerlogik sind davon getrennte Funktionen.

Die Schaltfläche **♫ Mute** in der Präsentation ist eine zusätzliche Laufzeit-Stummschaltung. Sie ersetzt die zentrale Show-Einstellung nicht.

### 7.2 Einstiegs-Musik: U-Rays (Tutorial)

Wenn die Musik-Einstellung aktiviert ist, versucht WorldVision Studio beim Öffnen der Seite den Titel **U-Rays (Tutorial)** aus dem Internet Archive abzuspielen. Der verwendete Loop springt bei 52,000 Sekunden zurück zu 8,300 Sekunden. Die Wiedergabe endet, sobald die Live-Präsentation geöffnet wird.

Browser blockieren automatische Wiedergabe häufig, solange noch keine Benutzerinteraktion stattgefunden hat. In diesem Fall wartet die Anwendung und versucht den Start nach der ersten Benutzerinteraktion erneut. Wird die Live-Präsentation vorher geöffnet, wird die Einstiegs-Musik nicht nachträglich gestartet.

### 7.3 Long Course Pre-View

Die Long Course Pre-View wird beim Öffnen der Live-Präsentation vorab geladen. Sie beginnt nicht schon während des Vorladens. Sobald die automatische Präsentation gestartet und die Vorschau tatsächlich abgespielt wird, startet sie bei 0 % Lautstärke und blendet sich über **3.000 Millisekunden (3 Sekunden)** auf die Ziel-Lautstärke ein.

Wird die Präsentation zunächst manuell über die Folien gesteuert und erst später die automatische Wiedergabe gestartet, wird die Vorschau nicht nachträglich mitten in den Ablauf eingeschoben.

### 7.4 Reguläre Jury-Musik

Die regulären SoundCloud-Titel werden in zufälliger Reihenfolge ausgewählt. Zwei versteckte SoundCloud-Player (A und B) ermöglichen es, den nächsten Titel vorzubereiten, während der aktuelle Titel noch läuft oder ausgeblendet wird.

Die letzten drei Jury-Runden sind für das saisonale Finale reserviert. Die davorliegenden Jury-Runden werden in Musikblöcke eingeteilt:

- Ein normaler Musikblock begleitet grundsätzlich zwei Jury-Runden.
- Ergibt sich vor dem saisonalen Finale eine ungerade Anzahl regulärer Runden, wird ein Dreierblock am Ende dieses Abschnitts verwendet. Dadurch entsteht kein einzelner Musikblock, der nur eine Runde lang wäre.
- Bei einem regulären Titelwechsel wird der aktuelle Titel über 3 Sekunden ausgeblendet. Danach folgt eine Stille von 2 Sekunden, bevor der nächste Titel beginnt.

Die regulären Titel stammen aus der F-Zero-GX-Musikauswahl. Das saisonale Finale ist davon getrennt.

### 7.5 Saisonales Finale und Final Lap

Für die letzten drei Jury-Runden wird abhängig vom aktuellen Kalendermonat ein saisonales Finale-Thema ausgewählt:

| Zeitraum | Finale-Thema |
|---|---|
| März bis Mai | Green Plant |
| Juni bis August | Fire Field |
| September bis November | Phantom Road |
| Dezember bis Februar | Aeropolis |

Die normale Finale-Version wird auf Player A geladen. Die passende Final-Lap-Version wird parallel auf Player B vorbereitet. Der Final-Lap-Wechsel wird im Show-Ablauf ausgelöst:

- Ist Televote aktiviert, beginnt der Final-Lap-Übergang mit dem Televote-Abschnitt.
- Ist Televote deaktiviert, wird der Übergang an der letzten Jury-Runde ausgelöst.

Zunächst ertönt der lokale Soundeffekt `Yeah, the final lap.mp3`. Der aktuelle SoundCloud-Titel läuft noch weitere 5 Sekunden. Danach wird auf die vorbereitete Final-Lap-Version gewechselt.

### 7.6 F-Zero-GX-Präsentationsthemen

Wenn ein passender SoundCloud-Titel tatsächlich startet, wird auch die Farbgestaltung der Präsentation angepasst. Die Hintergrundfarben wechseln weich zum jeweiligen Streckenthema.

Zwei Themen besitzen zusätzliche Effekte:

- **Phantom Road:** Die Präsentation erhält einen zusätzlichen Regenbogen-Effekt.
- **Fire Field:** Feuerstreifen beginnen 11 Sekunden nach dem Start des Fire-Field-Titels. Während der Final Lap wird die Erzeugungsrate der Streifen erhöht. Beim Verlassen des Themas werden die laufenden Effekte entfernt.

Diese visuellen Effekte sind an das erkannte Musikthema gebunden. Ein bloßes Laden einer Audiodatei löst den Themenwechsel noch nicht aus.

### 7.7 Countdown, Finish und Winning Run

Beim ersten Start eines regulären Musikblocks wird der lokale Countdown-Sound `Three two one go - louder.mp3` mit einer Verzögerung von 4.300 Millisekunden ausgelöst.

Sobald der Gewinner feststeht, wird die bisherige Jury-/Finale-Musik beendet. Danach laufen parallel:

- der lokale Finish-Soundeffekt `finiiish.mp3`;
- der SoundCloud-Titel **Finish to go**.

Die Ridge-Racer-5-Finish-Voicelines werden über eine gemeinsame Warteschlange abgespielt. Bei einem neuen All-Time-Rekord wird `F-Zero GX - SFX/New Course Record.mp3` als letzter Eintrag dieser Finish-Warteschlange angehängt. Bei einem alleinigen Sieger folgt er auf die Siegeransage und deren zusätzliche Wartezeit von 7 Sekunden. Bei einem geteilten Sieg folgt er auf „Finish, that was close“, die dafür vorgesehene Wartezeit von 10 Sekunden, „Gonna be a photo finish“ und dessen zusätzliche Wartezeit von 7 Sekunden. Die Toast-Meldung auf der Siegerfolie erscheint unabhängig davon sofort nach erfolgreicher Speicherung des neuen Rekords.

Nach dem Ende von **Finish to go** wartet die Anwendung weitere 5 Sekunden und startet anschließend den **Winning Run** aus dem Internet Archive. Die Gastgeberbekanntgabe wird erst freigegeben, wenn die Winning-Run-Wiedergabe tatsächlich begonnen hat.

### 7.8 Lokale Audiodateien

Die lokalen Soundeffekte und Sprachaufnahmen werden relativ zum Ordner von `index.html` geladen. Sie liegen in zwei Unterordnern:

- **`F-Zero GX - SFX/`** enthält den Countdown, den Final-Lap-Effekt, den Finish-Sound, den Whoosh-Effekt und `New Course Record.mp3`.
- **`Ridge Racer 5 - SFX/`** enthält die Countdown-, Runden-, Jury- und Finish-Voicelines. Die Rundenansagen werden anhand der passenden Dateinamen gesucht.

Die Dateien müssen exakt so heißen und in den angegebenen Unterordnern liegen. Die Long Course Pre-View, U-Rays (Tutorial), Finish to go und Winning Run werden dagegen über externe Audioquellen geladen.

## 8. Speicherung, Backup und Import

### 8.1 Lokale Speicherung

Die regulären Show-Daten werden automatisch im `localStorage` des Browsers gespeichert. Der zentrale Schlüssel lautet:

```js
const STORAGE_KEY = 'worldvision_studio_v1';
```

Gespeichert werden unter anderem:

- alle Shows und die aktuell aktive Show;
- Teilnehmer, Flaggen-Codes, Interpreten und Songtitel;
- Jurys und deren Punktzuordnungen;
- Televote-Werte;
- Punkteverteilung und Show-Einstellungen;
- Show-Name, Jahr, Gastgeber/Veranstaltungsort sowie Erstellungs- und Änderungszeitpunkt;
- die globalen All-Time-High-Score-Rekorde und die Record History.

Die Datenbank wird als zusammenhängender JSON-Datensatz unter dem zentralen `localStorage`-Schlüssel gespeichert. Die Anwendung zeigt in der Seitenleiste den Speicherstatus an. Bei einem fehlgeschlagenen Schreibvorgang wird zwischen einem erreichten Browser-Speicherlimit und einem sonstigen Speicherfehler unterschieden. Der Änderungszeitpunkt der aktiven Show wird bei einem fehlgeschlagenen Schreibvorgang zurückgesetzt.

Ein fehlgeschlagener Speicheraufruf bedeutet, dass die letzte Änderung nicht dauerhaft gesichert ist. Allgemeine Änderungen können bis zum Neuladen noch im Arbeitsspeicher sichtbar sein und sollten bei Bedarf sofort über **Export / Backup** gesichert werden. Die speziellen All-Time-High-Score-Änderungen und JSON-Importe werden bei einem fehlgeschlagenen Schreibvorgang dagegen zurückgerollt; sie werden dann nicht als erfolgreich abgeschlossen angezeigt.

### 8.2 JSON-Export

**Export / Backup** erzeugt eine JSON-Datei mit allen gespeicherten Shows sowie den All-Time-High-Score-Daten und der Record History. Die Datei enthält unter anderem den Namen der Anwendung, die Exportformatversion, den Exportzeitpunkt, die aktive Show-ID, das Show-Array und die globalen Rekorddaten.

Der Export enthält keine eingebetteten Audio-Dateien. Integrierte Online-Musik wird über die in der Anwendung hinterlegten Quellen geladen. Die lokalen Audioordner `F-Zero GX - SFX` und `Ridge Racer 5 - SFX` müssen neben `index.html` erhalten bleiben.

### 8.3 JSON-Import

**Import** liest eine JSON-Datei und fügt die darin enthaltenen Shows zur aktuellen lokalen Sammlung hinzu. Bereits vorhandene Shows werden nicht automatisch ersetzt.

Beim Import erhalten die importierten Shows neue interne Show-IDs. Die Teilnehmer- und Jury-Datensätze werden aus dem JSON übernommen. Die erste importierte Show wird anschließend aktiviert. Die Musik-Einstellung wird für importierte Shows aus Sicherheits- und Kompatibilitätsgründen deaktiviert; sie kann danach in **Settings** wieder eingeschaltet werden.

### 8.4 Backup-Empfehlungen

- Exportiere regelmäßig eine Sicherung.
- Bewahre Backups an einem anderen Ort als dem Projektordner auf.
- Erstelle vor größeren Änderungen an Teilnehmern, Jurys oder Punkteskalen einen zusätzlichen Export.
- Lösche Browserdaten oder lokale Website-Daten nicht, bevor ein aktueller Backup-Export vorliegt.
- Importiere nur JSON-Dateien aus einer vertrauenswürdigen Quelle.

Die Show-Daten liegen nicht automatisch in einer Cloud und werden nicht zwischen verschiedenen Browsern oder Geräten synchronisiert.

### 8.5 All-Time High Scores

WorldVision Studio speichert All-Time High Scores getrennt nach Punkteschema und Televote-Einstellung. Benutzerdefinierte Punkteschemata werden anhand ihrer konkreten Punkteverteilung unterschieden. Pro Kategorie wird nur ein strikt höherer Punktestand als neuer Rekord übernommen; bei einem Gleichstand auf dem höchsten Punktestand werden alle betroffenen Teilnehmer als Rekordhalter gespeichert.

Ein Rekordeintrag enthält die Punktzahl, Rekordhalter, Teilnehmerzahl, Juryanzahl, Punkteschema, Televote-Status, Show-Ausgabe sowie Datum und Uhrzeit. Die Rekordprüfung erfolgt unmittelbar beim Erreichen der Gewinnerfolie. Ein neuer Rekord wird dort direkt angezeigt und gespeichert; das Schließen der Präsentation ist dafür nicht erforderlich.

Die Rekorde und die Record History werden zusammen mit den Shows exportiert. Beim Import werden Rekorde ergänzt bzw. nur dann ersetzt, wenn der importierte Rekord höher ist. Die vorhandenen Rekorde werden dadurch nicht durch ältere Backup-Daten überschrieben.

Auf der Übersichtsseite kann eine einzelne Rekordkategorie über **Delete** entfernt werden. Nach einer Sicherheitsabfrage werden dabei auch alle History-Einträge genau dieser Kategorie gelöscht. **Clear all records** entfernt nach einer separaten Bestätigung sämtliche All-Time-Rekorde und die komplette Record History. Shows, Teilnehmer, Jurys und Abstimmungen bleiben dabei erhalten. Schlägt das Speichern einer neuen Rekordwertung oder einer Löschaktion fehl, werden die Rekorddaten im Arbeitsspeicher auf den vorherigen Stand zurückgesetzt und es erscheint keine Erfolgsmeldung. Ein fehlgeschlagener JSON-Import wird ebenfalls vollständig zurückgerollt.

## 9. Fehlerbehebung

**Die Anwendung startet nicht oder die Oberfläche bleibt leer.**  
Prüfe, ob `index.html`, `style.css`, `race-start-lights.js`, `host-confetti.js` und `script.js` im selben Ordner liegen. Öffne die Browser-Entwicklerkonsole und suche nach JavaScript- oder Ladefehlern. Die fünf Anwendungsdateien dürfen nicht voneinander getrennt werden.

**Änderungen werden nicht gespeichert.**  
Prüfe den Speicherstatus in der Seitenleiste. Bei einem erreichten Browser-Speicherlimit oder einem anderen Speicherfehler sofort einen JSON-Export anlegen. Allgemeine, noch sichtbare Änderungen können bis dahin nur im Arbeitsspeicher liegen. Browserdaten nicht löschen, bevor ein Backup erstellt wurde. Rekordlöschungen und JSON-Importe werden bei einem fehlgeschlagenen Speicherversuch nicht als erfolgreich übernommen.

**Flaggen fehlen.**  
Prüfe, ob der Flaggen-Code aus genau zwei Buchstaben besteht und ob eine Internetverbindung besteht. Flaggen werden über FlagCDN geladen. Eigene Teamnamen können ohne Flaggen-Code verwendet werden.

**Die Musik startet nicht.**  
Prüfe zunächst die zentrale Musik-Einstellung und die globale **Mute**-Schaltfläche. Für SoundCloud- und Internet-Archive-Inhalte ist eine Internetverbindung erforderlich. Der Browser kann die automatische Einstiegs-Musik blockieren; in diesem Fall wird nach einer Benutzerinteraktion erneut versucht, sie zu starten.

**Ein lokaler Soundeffekt oder eine Voiceline fehlt.**

Prüfe die Ordnernamen `F-Zero GX - SFX` und `Ridge Racer 5 - SFX` sowie die exakte Schreibweise des Dateinamens. Beide Audio-Unterordner müssen direkt neben `index.html` liegen. Wenn die zentrale Musik-Einstellung ausgeschaltet ist, werden absichtlich keine lokalen Soundeffekte abgespielt.

**Die Sprintstrecke zeigt keine Flaggen.**  
Die Sprintstrecke wird innerhalb der Live-Präsentation gerendert. Prüfe, ob mindestens zwei Teilnehmer vorhanden sind und ob die Präsentation tatsächlich gestartet wurde. Flaggenbilder benötigen zusätzlich einen gültigen Flaggen-Code oder werden als Platzhalter dargestellt.

**Der Screenshot kann nicht erstellt werden.**  
Prüfe, ob die html2canvas-Bibliothek von cdnjs geladen werden konnte und ob eine Internetverbindung besteht. Bei externen Bildern kann die CORS-Konfiguration des jeweiligen Bildservers verhindern, dass sie in der PNG-Datei erscheinen. Die Screenshot-Funktion ist eine DOM-/CSS-Rekonstruktion und keine pixelgenaue Betriebssystemaufnahme.

**Die gestrichelten Linien der Sprintstrecke sehen im Screenshot anders aus als in der Präsentation.**  
html2canvas bildet nicht jede CSS-Darstellung identisch ab. Die Fahrbahnmarkierungen können für die Screenshot-Kopie separat als SVG-Linien ergänzt werden. Diese Anpassung betrifft nur die Aufnahme und verändert nicht die normale Präsentation.

**Das Rennstart-Ampelgerät erscheint nicht oder die Countdown-Lichter reagieren nicht.**  
Prüfe, ob `race-start-lights.js` neben `index.html` liegt und in `index.html` vor `script.js` eingebunden wird. Kontrolliere außerdem, ob die Funktionen `showCountdownLightStage()`, `startCountdownLights()` und `resetCountdownLights()` aus dem Hauptskript an den vorgesehenen Ablaufstellen aufgerufen werden.

**Das Gastgeber-Konfetti wird nicht initialisiert oder meldet, dass es keine Verbindung zum Präsentations-Lifecycle herstellen kann.**  \nPrüfe, ob `host-confetti.js` in `index.html` **nach** `script.js` eingebunden wird. Das Konfetti-Modul benötigt die von der Hauptanwendung bereitgestellten Präsentationsfunktionen. `race-start-lights.js` bleibt hingegen vor `script.js`.

**Die Animationen wirken ruckelig oder laufen langsamer als erwartet.**  
Prüfe die Browser- und Systemleistung, die Bildschirmfrequenz und den Windows-Energiemodus. Bei einem Laptop kann der Akkubetrieb die verfügbare Systemleistung reduzieren. Ein Wechsel auf Netzbetrieb kann die Darstellung wieder flüssiger machen. Das ist nicht automatisch ein Fehler in der Punkte- oder Animationslogik. Zur Messung kann der integrierte FPS-Benchmark verwendet werden (siehe [Debugging und Leistungstests](#12-debugging-und-leistungstests)).

**Die Präsentation lässt sich nicht fortsetzen.**  
Prüfe, ob gerade eine Punkteanimation läuft, ob die Präsentation pausiert ist oder ob eine manuelle Gastgeberauswahl aussteht. Bei aktivierter Musik wird die Gastgeberbekanntgabe an den tatsächlichen Start des Winning Run gekoppelt. Audio-Ladefehler können diesen Teil des Ablaufs beeinflussen; die Browserkonsole hilft bei der Diagnose.

## 10. Technischer Aufbau

### 10.1 Projektdateien und Zuständigkeiten

Die v4.7-Ausgabe behält eine bewusst einfache Struktur bei. `script.js` bleibt die zentrale Anwendungsdatei. Spezialisierte, klar abgegrenzte Funktionen sind in eigenen Hilfsmodulen ausgelagert: das Rennstart-Ampelgerät in `race-start-lights.js` und die Konfetti-Animation in `host-confetti.js`. Die allgemeine Anwendungslogik bleibt in `script.js`.

| Datei | Zuständigkeit | Typische Inhalte |
|---|---|---|
| `index.html` | Struktur und Einbindung | Navigation, Verwaltungsbereiche, Präsentationscontainer, Audioelemente, SoundCloud-Iframes, Einbindung von CSS, JavaScript und html2canvas-CDN. |
| `style.css` | Darstellung | Layout, Farben, responsive Ansichten, Score Table, Ranglisten- und Flaggenanimationen, Musikthemen und Sprintstrecke. |
| `race-start-lights.js` | Rennstart-Ampel | Einblenden des Ampelgeräts, Synchronisierung der roten und grünen Lichter mit dem Countdown, Wegfluganimation sowie Timer- und Event-Listener-Bereinigung. |
| `host-confetti.js` | Konfetti-Hilfsmodul | Farbaufnahme aus der Gastgeberflagge, Partikelerzeugung, Animation und Bereinigung der Konfetti-Effekte. |
| `script.js` | Zentrale Anwendungslogik | Show-Daten, Speicherung, Punkteberechnung, Präsentationsereignisse, Timer, Aufrufe der Hilfsmodule, Musik- und Voice-Queue, Sprintpositionsberechnung, Screenshot-Erstellung und -Dateinamen, Screenshot-Soundeffekt, Event-Handler, All-Time High Scores und Debugfunktionen. |

Alle fünf Anwendungsdateien müssen zusammen im selben Projektordner bleiben. Die Einbindungsreihenfolge ist wichtig: `race-start-lights.js` wird vor `script.js` geladen; `host-confetti.js` wird erst nach `script.js` geladen, da es auf die von der Hauptanwendung bereitgestellten Präsentationsfunktionen zugreift. Die extern eingebundene SoundCloud Player API ist kein zusätzliches lokales Projekt-Skript.

### 10.2 Datenmodell – vereinfachte Orientierung

Der lokale Speicher enthält eine Datenbank mit mehreren Shows. Vereinfacht sieht die Struktur so aus:

```js
{
  version: 1,
  musicSettingMigratedV313: true,
  activeShowId: "...",
  shows: [
    {
      id: "...",
      name: "WorldVision 2026",
      year: 2026,
      host: "",
      participants: [
        {
          id: "...",
          flag: "DE",
          name: "Germany",
          artist: "",
          song: "",
          order: 1
        }
      ],
      juries: [
        {
          id: "...",
          flag: "🎤",
          name: "Jury 1",
          votes: {}
        }
      ],
      settings: {
        televoteEnabled: true,
        televoteOrder: "jury",
        excludeSelf: true,
        points: [12, 10, 8, 7, 6, 5, 4, 3, 2, 1],
        pointPreset: "esc",
        musicEnabled: false
      },
      televote: {},
      musicName: "",
      musicAssetId: null,
      createdAt: "...",
      updatedAt: "..."
    }
  ]
}
```

Das Schema ist bewusst vereinfacht und nicht als vollständige JSON-Spezifikation gedacht. Teilnehmer- und Jury-Einträge besitzen eindeutige interne IDs. Die Jury-Stimmen werden als Zuordnung von Teilnehmer-ID zu Punktewert gespeichert. Televote-Werte werden über die Teilnehmer-ID zugeordnet.

Es gibt unterschiedliche Versionsnummern, die nicht verwechselt werden dürfen:

- `4.5` ist die Versionsnummer der Anwendung.
- `db.version` ist die interne Version des lokalen Datenmodells.
- `version` im JSON-Export ist die Version des Exportformats.

Diese Werte erfüllen unterschiedliche Aufgaben.

### 10.3 Zentrale Zustände

Wichtige Zustände im JavaScript sind unter anderem:

- `db`: lokale Datenbank und Liste der Shows;
- `view`: aktuell geöffneter Verwaltungsbereich;
- `pres`: Zustand der laufenden Präsentation und die erzeugten Präsentationsereignisse;
- `presIndex`: aktuell angezeigter Präsentationsschritt;
- `presSpeed` und `presPaused`: automatische Wiedergabegeschwindigkeit und Pausenstatus;
- `musicSequence`: Zustand der Musikabfolge, bereits verarbeitete Runden und Übergänge;
- `soundcloudSlots.A` und `soundcloudSlots.B`: Zustand der beiden SoundCloud-Player;
- `globalAudioMuted`: globale Stummschaltung;
- `spoilersRevealed` und `jurySpoilersRevealed`: Freigabestatus für versteckte Wertungen;
- `pres.sprintMaxPoints`: Referenzwert für die vertikale Sprintstreckenposition.

### 10.4 Ereignissteuerung

Die Anwendung verwendet Event Delegation. Dynamisch erzeugte Schaltflächen erhalten nicht jeweils einen eigenen Listener. Stattdessen lauschen übergeordnete Elemente auf Ereignisse und werten `data-*`-Attribute aus.

| Attribut | Zweck |
|---|---|
| `data-view` | Wechselt den Verwaltungsbereich. |
| `data-action` | Löst eine Aktion aus und wird über `handleAction()` verarbeitet. |
| `data-edit` | Kennzeichnet bearbeitbare Teilnehmer- oder Jury-Felder. |
| `data-setting` | Kennzeichnet eine Show-Einstellung. |
| `data-juryvote` | Kennzeichnet eine Jury-Punktezuordnung. |
| `data-tv` | Kennzeichnet einen Televote-Eingabewert. |

Dieses Muster sollte bei neuen dynamischen Schaltflächen und Eingaben beibehalten werden.

## 11. Wichtige Funktionen und Codebereiche

Die folgende Tabelle ist ein Wegweiser für die Quellcode-Navigation. Zeilennummern sind absichtlich nicht festgehalten, weil sie sich mit Änderungen verschieben.

| Funktion / Bereich | Aufgabe |
|---|---|
| `blankShow()` / `initialDB()` | Erstellt eine leere Show bzw. die erste lokale Datenbank. |
| `loadDB()` / `saveDB()` | Lädt und speichert die lokalen Show-Daten; behandelt fehlgeschlagene Speicherzugriffe. |
| `persistAllTimeRecordState()` | Speichert globale Rekordänderungen mit Rollback, falls `localStorage` den Schreibvorgang ablehnt. |
| `scoringRecordCategory()` / `evaluateAllTimeRecord()` | Bestimmt die Rekordkategorie und prüft bzw. speichert neue All-Time High Scores. |
| `renderAllTimeRecords()` | Rendert Rekordkarten und die Record History auf der Übersichtsseite. |
| `exportShow()` / `importData()` | Erstellt JSON-Backups bzw. importiert Shows und Rekorddaten; der JSON-Import wird bei einem Speicherfehler zurückgerollt. |
| `activeShow()` | Liefert die aktuell ausgewählte Show. |
| `render()` | Rendert den aktuellen Verwaltungsbereich. |
| `renderHome()` | Show-Dashboard und Karten der gespeicherten Shows. |
| `renderParticipants()` | Teilnehmerverwaltung. |
| `renderJuries()` | Juryverwaltung und Punktezuweisung. |
| `renderTelevote()` | Eingabe und Übersicht der Publikumspunkte. |
| `renderSettings()` | Allgemeine Show-Einstellungen und Punkteskalen. |
| `pointsList()` / `juryPointValues()` | Liefert die aktive Punkteverteilung und die für eine Jury relevanten Punktewerte. |
| `totalJuryVotes()` | Berechnet die Jury-Punktesummen. |
| `totalTelevote()` | Berechnet die Televote-Summen. |
| `combinedTotals()` | Addiert Jury- und gegebenenfalls Televote-Punkte. |
| `rankedByScore()` / `standings()` | Erzeugt Rangfolgen einschließlich Gleichständen. |
| `calculateHostingDecision()` | Berechnet Gastgeberkandidaten und Tie-Breaker. |
| `buildEvents()` | Erstellt aus den Show-Daten die Reihenfolge der Präsentationsereignisse. |
| `startPresentation()` | Initialisiert die Live-Präsentation und den Sprint-Referenzwert. |
| `renderPres()` | Rendert den aktuellen Präsentationsschritt einschließlich Rangliste und Sprintstrecke. |
| `renderPresSprint()` | Positioniert die Teilnehmerflaggen auf der Sprintstrecke und steuert das Zielflaggen-Symbol. |
| `capturePresentationScreenshot()` | Rendert die aktuelle Präsentation mit html2canvas als PNG, erzeugt den Dateinamen aus Showtitel und optionaler Location und startet den Browser-Download. |
| `showCountdownLightStage()` / `startCountdownLights()` / `resetCountdownLights()` | Steuern das Einblenden, die Countdown-Synchronisierung und das Zurücksetzen des Ampelgeräts (`race-start-lights.js`). |
| `animatePresScore()` | Animiert die Veränderung der angezeigten Punktzahl. |
| `animateNewLeaderFlag()` | Hebt eine Flagge hervor, wenn ein Teilnehmer die Führung übernimmt. |
| `animatePresRanking()` | Animiert die Neuordnung der Rangliste. |
| `presNext()` / `presPrev()` / `presReset()` | Navigiert durch die Präsentation. |
| `scheduleAutoStep()` / `startAuto()` | Steuert die automatische Präsentationsfolge. |
| `debugFastForward()` / `debugFastForwardStop()` | Aktiviert bzw. beendet den Konsolen-Fast-Forward-Testmodus. |
| `startMusicAutoplay()` | Initialisiert die Musikplanung der Live-Präsentation. |
| `buildNormalTrackPlan()` | Plant die normalen Musiktitelblöcke vor den letzten drei Jury-Runden. |
| `preloadLongPreview()` / `playPreloadedLongPreview()` | Lädt und startet die Long Course Pre-View. |
| `triggerAutoplayMusicForCurrentEvent()` | Verknüpft Präsentationsereignisse mit der Musikabfolge. |
| `playSeasonalFinale()` / `beginFinalLap()` | Startet das saisonale Finale und den Final-Lap-Wechsel. |
| `beginWinnerSequence()` | Startet Finish to go und die Finish-Sequenz. |
| `handleSoundCloudFinish()` | Plant den Winning Run nach Ende von Finish to go. |
| `stopMusic()` / `resetMusicSequence()` | Stoppt Audio, Timer und Musikzustand. |
| `applyPresentationTrackTheme()` / `resetPresentationTrackTheme()` | Setzt bzw. entfernt F-Zero-GX-Hintergrundthemen. |
| `startFireField()` / `setFireFieldFinalLap()` / `stopFireField()` | Steuert die Fire-Field-Feuerstreifen. |
| `handleAction()` | Zentrale Verarbeitung der über `data-action` ausgelösten Aktionen. |

## 12. Debugging und Leistungstests

Die folgenden Funktionen sind für Tests über die Browser-Entwicklerkonsole vorgesehen. Sie sind keine normalen Bedienelemente für eine laufende Show.

### 12.1 Fast-Forward-Modus

Öffne zunächst eine Live-Präsentation und die Browser-Entwicklerkonsole. Danach kann der Konsolenmodus gestartet werden:

```js
debugFastForward();
```

Zum Beenden:

```js
debugFastForwardStop();
```

Der Fast-Forward-Modus reduziert Präsentationswartezeiten auf ungefähr 16 Millisekunden. Präsentationsanimationen und die Musik werden übersprungen. Die Jury- und Televote-Ereignisse werden weiterhin in der vorgesehenen Reihenfolge verarbeitet; die tatsächlichen Punkte und die Gewinnerlogik bleiben erhalten.

Muss bei einem Gleichstand ein Gastgeber manuell ausgewählt werden, hält der Testmodus an dieser Stelle an. Nach der Auswahl kann er fortfahren. Der Modus ist für schnelle Ablauf- und Logiktests gedacht und ersetzt keinen normalen Browserdurchlauf.

### 12.2 FPS-Benchmark

Der integrierte FPS-Benchmark kann unabhängig von einer Show über die Konsole gestartet werden:

```js
startFPSBenchmark();
```

Zum Stoppen:

```js
stopFPSBenchmark();
```

Der Benchmark zählt `requestAnimationFrame`-Aufrufe und gibt ungefähr einmal pro Sekunde die gemessenen FPS in der Konsole aus. Er misst die tatsächlich erreichte Bildrate des Browserfensters, nicht ausschließlich die Rechenzeit einer bestimmten WorldVision-Funktion.

### 12.3 Musik-Diagnose

`MUSIC_DEBUG` ist in v4.7 standardmäßig auf `false` gesetzt, damit die Browserkonsole im normalen Betrieb nicht mit Musikdiagnosen gefüllt wird. Für eine gezielte Fehlersuche kann die Variable vorübergehend in `script.js` (oder per F12) auf `true` gesetzt und die Seite neu geladen werden. Dadurch erscheinen zusätzliche Meldungen zur Musikauswahl, zu Playerwechseln und zu Audioübergängen.

## 13. Änderungen sicher entwickeln und testen

WorldVision Studio enthält voneinander abhängige Bereiche: Punkteberechnung, Präsentationsereignisse, Animationen, Audioübergänge und Speicherung. Eine Änderung in einem Bereich kann daher an anderer Stelle sichtbar werden.

### 13.1 Grundregeln

1. **Vor jeder Änderung eine Kopie erstellen.** Die letzte funktionierende Version sollte unangetastet bleiben.
2. **Eine Änderung nach der anderen durchführen.** So lässt sich ein Fehler leichter auf die zuletzt geänderte Stelle eingrenzen.
3. **Die bestehende Dateistruktur respektieren.** Struktur gehört in `index.html`, Darstellung in `style.css`, die zentrale Anwendungslogik bleibt in `script.js`. Klar abgegrenzte Spezialfunktionen dürfen in eigenen Hilfsmodulen liegen: `race-start-lights.js` für das Rennstart-Ampelgerät und `host-confetti.js` für die Konfetti-Animation. Die Hauptlogik soll nicht weiter aufgeteilt werden.
4. **Timer nicht pauschal verändern.** Es gibt getrennte Wartezeiten für Folien, Punktanimationen, Musik-Fades, Audio-Callbacks und Spezialeffekte.
5. **Audio ist asynchron.** SoundCloud-Player können verzögert bereit sein oder von Browser-Autoplay-Regeln blockiert werden. Lade- und Wiedergabestatus müssen bei Änderungen berücksichtigt werden.
6. **Datenänderungen mit Backup testen.** Besonders Änderungen an Punkteverteilungen, IDs oder Import-/Exportformaten können bestehende Shows betreffen.
7. **Syntaxprüfung ist kein Live-Test.** Ein fehlerfreier Syntaxcheck belegt nicht, dass ein kompletter Show-Ablauf oder die Audiowiedergabe im Browser fehlerfrei funktionieren.
8. **Nur tatsächlich getestete Funktionen als getestet dokumentieren.** Ein erfolgreicher Teiltest ersetzt keine vollständige Generalprobe.

### 13.2 Empfohlene Testfolge

- `index.html` öffnen und prüfen, ob alle fünf Verwaltungsbereiche angezeigt werden.
- Eine Testshow mit mindestens zwei Teilnehmern erstellen.
- Teilnehmer hinzufügen, bearbeiten, entfernen und nach Running Order sortieren.
- Eine Jury manuell anlegen, Teilnehmer als Jurys kopieren, Jurys verschieben und mischen.
- Vollständige und unvollständige Jurys testen.
- Selbstbewertung einmal erlauben und einmal ausschließen.
- Classic-, Top-5-, F-Zero-GX- und eigene Punkteverteilungen testen.
- Beim Wechsel der Punkteverteilung prüfen, ob die Bestätigungsabfrage bei vorhandenen Jury-Zuordnungen korrekt erscheint.
- Televote mit positiven Werten testen, deaktivieren und wieder aktivieren.
- Beide Ansagereihenfolgen des Televote testen.
- JSON-Backup exportieren und in einer Testumgebung importieren; prüfen, ob die vorhandenen Shows erhalten bleiben und importierte Shows neue IDs erhalten.
- In einer separaten Testumgebung einen fehlgeschlagenen `localStorage`-Schreibvorgang simulieren; prüfen, ob All-Time-High-Score-Neuanlage, Rekordlöschungen und JSON-Importe zurückgerollt werden und keine Erfolgsmeldung erscheint.
- Präsentation einmal manuell und einmal automatisch durchlaufen.
- Screenshot aus einer laufenden Präsentation erstellen; PNG-Inhalt, Showtitel im Dateinamen und optionalen Zusatz `from [Location]` prüfen.
- Screenshot ohne eingetragene Location testen; der Dateiname darf dann keinen `from`-Zusatz enthalten.
- Screenshot-Soundeffekt testen und prüfen, ob er beim Tastendruck ausgelöst wird.
- Vor- und Zurücknavigation, Pause, Geschwindigkeit, Reset und Schließen testen.
- Punktanimationen, Ranglistenwechsel, automatisches Scrollen und Sprintstrecke mit mehreren Punkteständen prüfen.
- Sprintpositionen kontrollieren: 0 Punkte bei 90 %, maximaler Referenzpunktestand bei 10 %.
- Startlinie und Startpfeil auf die Position 12 % vom unteren Streckenrand prüfen.
- Phantom-Road-Regenbogenüberlagerung, Bewegungsrichtung, 30-Sekunden-Durchlauf und Ein-/Ausblendung prüfen.
- Rennstart-Ampel beim Beginn der ersten Jury-Runde, die 1.600-ms-Einblendung, 250-ms-Lichtwechsel, GO-Signal und Wegflug testen.
- Mehrere Gleichstände testen, insbesondere große Gruppen mit horizontal engem Flaggenabstand.
- Gastgeberentscheidung ohne Gleichstand, mit Televote-Tie-Breaker, mit Jury-Tie-Breaker und mit manueller Auswahl testen.
- Musik vollständig deaktiviert testen und sicherstellen, dass keine Audiodatei abgespielt wird.
- Musik aktiviert testen: U-Rays, Long Course Pre-View, reguläre Titel, Übergänge, saisonales Finale, Final Lap, Finish to go und Winning Run.
- Lokale MP3-Dateien bei vorhandener und fehlender Datei prüfen.
- Fire-Field- und Phantom-Road-Effekte prüfen.
- Präsentation schließen und erneut starten; kontrollieren, ob Timer, Animationen und Musikzustände sauber zurückgesetzt werden.
- Fast-Forward- und FPS-Benchmark getrennt testen.

## 14. Bekannte Hinweise zum Versionsstand

- **Version 4.7 behält die zentrale Anwendungslogik bei.** `script.js` bleibt die Hauptdatei; `race-start-lights.js` und `host-confetti.js` kapseln jeweils eine klar abgegrenzte Spezialfunktion.
- **Screenshot-Funktion:** Die Live-Präsentation kann als PNG gespeichert werden. Dafür wird html2canvas von cdnjs geladen. Der Dateiname verwendet den Showtitel und optional den unter `Host / Location` gespeicherten Veranstaltungsort. Ein optionaler kurzer Screenshot-Soundeffekt wird lokal abgespielt.
- **Screenshot-Darstellung:** html2canvas rekonstruiert DOM und CSS; das Ergebnis ist nicht in jedem Detail pixelidentisch zur Browseransicht. Externe Bilder können von CORS-Freigaben abhängen. Die Sprint-Fahrbahnmarkierungen können in der Screenshot-Kopie separat als SVG nachgebildet werden.
- **Lokale Audio-Dateien gehören zum Projektpaket.** Die Ordner `F-Zero GX - SFX` und `Ridge Racer 5 - SFX` müssen beim Verschieben oder Veröffentlichen gemeinsam mit den Anwendungsdateien erhalten bleiben.
- **Speicherfehler werden ausdrücklich gemeldet.** Wenn der Browser einen `localStorage`-Schreibvorgang ablehnt, wird kein erfolgreicher Speichervorgang angezeigt. All-Time-High-Score-Änderungen und JSON-Importe werden in diesem Fall zurückgerollt. Allgemeine Änderungen können bis zu einem Neuladen noch im Arbeitsspeicher stehen; bei einem Speicherfehler sollte deshalb sofort ein JSON-Backup erstellt werden.
- **Musikdiagnosen sind standardmäßig deaktiviert.** `MUSIC_DEBUG` steht auf `false` und kann für gezielte Fehlersuche vorübergehend aktiviert werden.
- **Externe Medien bleiben netzwerkabhängig.** SoundCloud, Internet Archive und FlagCDN können unabhängig von der lokalen Anwendung zeitweise nicht erreichbar sein.
- **Browser-Autoplay ist nicht garantiert.** Insbesondere die Einstiegs-Musik kann eine erste Benutzerinteraktion erfordern.
- **Ein vollständiger Live-Show-Durchlauf ist durch Syntax- und Einzeltests nicht ersetzt.** Vor einer echten Veranstaltung sollte eine vollständige Generalprobe im Zielbrowser stattfinden.
- **Gastgeberfreigabe und Winning Run sollten gemeinsam getestet werden.** Die Gastgeberbekanntgabe ist im Musikablauf an den tatsächlichen Start des Winning Run gekoppelt. Lade- oder Autoplay-Probleme können deshalb die Freigabe dieses Präsentationsschritts beeinflussen.

---

## Abschließender Hinweis

Diese README ist sowohl als Benutzerhandbuch als auch als Einstieg in den Quellcode gedacht. Sie beschreibt WorldVision Studio v4.7 und den dazugehörigen Stand der Anwendungsdateien und Audioordner. Bei späteren Änderungen sollte sie erneut mit dem tatsächlichen Quellpaket abgeglichen werden.
