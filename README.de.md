<h1 align="center">busy-clawd im Terminal</h1>

<p align="center"><a href="README.md">English</a> · <b>Deutsch</b></p>

<p align="center">
Ein kleiner Clawd steht auf der Eingabezeile von Claude Code und spielt nach, was Claude gerade macht.<br>
Zu Weihnachten, Silvester und Ostern zieht er sich um.
</p>

<p align="center"><img src="docs/held-de.gif" alt="Clawd mit Weihnachtsmütze steht neben Geschenken und Tannenbaum auf der Eingabezeile. Er denkt nach, liest, schreibt Code, bekommt drei Helfer, führt einen Befehl aus und jubelt am Ende."></p>

<p align="center"><sub>Clawd kommt hier direkt aus dem Zeichencode des Mods, das Gespräch daneben ist ein Beispiel. Die Bilder weiter unten sind vergrößert.</sub></p>

> Er spricht Deutsch und Englisch. Am Anfang nimmt er die Sprache deines Computers, mit `/clawd deutsch` oder `/clawd english` stellst du ihn um.

## Installieren

In Claude Code:

```
/plugin install busy-clawd-terminal --marketplace FrediFrech/busy-clawd-terminal
```

Oder in der Shell:

```
claude plugin install busy-clawd-terminal --marketplace FrediFrech/busy-clawd-terminal
```

Danach Claude Code neu starten, und er steht da.

**Das braucht er:**

- ein Terminal, das Unicode-Oktanten selbst zeichnet, zum Beispiel Windows Terminal ab 1.25
- Claude Code in einer aktuellen Version (getestet mit 2.1.353 unter Windows 11)

<details>
<summary><b>Aktualisieren und entfernen</b></summary>

```
claude plugin marketplace update busy-clawd-terminal
claude plugin update busy-clawd-terminal@busy-clawd-terminal
```

```
claude plugin uninstall busy-clawd-terminal@busy-clawd-terminal
```

</details>

## Vier Themes

Auf `auto` richtet sich das Theme nach dem Systemdatum.

<table>
<tr>
<td align="center" width="50%"><img src="docs/weihnachten-de.gif" alt="Clawd mit Weihnachtsmütze im Schnee, ein Geschenk springt auf und der Baum funkelt"><br><b>Weihnachten</b><br>1. bis 26. Dezember</td>
<td align="center" width="50%"><img src="docs/silvester-de.gif" alt="Der Countdown auf dem Schild läuft ab, dann steht dort 2027 und Feuerwerk steigt auf"><br><b>Silvester</b><br>27. Dezember bis 3. Januar</td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/ostern-de.gif" alt="Clawd mit Hasenohren, aus dem großen Ei schaut ein Küken"><br><b>Ostern</b><br>14 Tage vor Ostersonntag bis Ostermontag</td>
<td align="center" width="50%"><img src="docs/ohne.gif" alt="Clawd schläft mit Nachtmütze, ein Schaf springt über ihn"><br><b>Ohne Theme</b><br>den Rest des Jahres, mit Kaffee und Kaktus</td>
</tr>
</table>

In der letzten Stunde des Jahres zählt sein Schild die Sekunden herunter.

## Während Claude arbeitet

<table>
<tr>
<td align="center" width="33%"><img src="docs/nachricht.gif" alt="Clawd steht unter einer Denkblase"><br><b>Deine Nachricht kommt an</b><br>Er denkt im Stehen nach</td>
<td align="center" width="33%"><img src="docs/lesen.gif" alt="Auf dem Laptop wandern Textzeilen vorbei"><br><b>Lesen und suchen</b><br>Zeile für Zeile</td>
<td align="center" width="33%"><img src="docs/code.gif" alt="Clawd tippt, bunte Codezeilen laufen über den Laptop"><br><b>Code schreiben</b><br>Bunte Zeilen</td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/befehl.gif" alt="Clawd tippt, grüne Zeilen laufen über ein dunkles Terminal"><br><b>Befehl ausführen</b><br>Ein kleines Terminal</td>
<td align="center" width="33%"><img src="docs/web.gif" alt="Auf dem Laptop lädt eine Webseite"><br><b>Im Web unterwegs</b><br>Seiten laden</td>
<td align="center" width="33%"><img src="docs/antwort.gif" alt="Clawd tippt, eine helle Seite füllt sich mit Text"><br><b>Antwort schreiben</b><br>Eine Seite füllt sich</td>
</tr>
<tr>
<td align="center" width="33%"><img src="docs/komprimieren.gif" alt="Clawd drückt einen Papierstapel zusammen"><br><b>Gespräch komprimieren</b><br>Er drückt den Papierstapel platt</td>
<td align="center" width="33%"><img src="docs/verbindung.gif" alt="Der Laptop zeigt ein Ausrufezeichen auf rotem Grund, Clawd schaut traurig"><br><b>Keine Verbindung</b><br>Rotes Ausrufezeichen</td>
<td align="center" width="33%"><img src="docs/fertig.gif" alt="Clawd hüpft mit erhobenen Armen im Konfetti"><br><b>Fertig</b><br>Drei Hüpfer und Konfetti</td>
</tr>
</table>

Nach 24 Sekunden ohne Neuigkeiten setzt er sich hin, nach drei Minuten schläft er ein. Ist dein Kontingent aufgebraucht, schläft er sofort.

## Seine Helfer

<table>
<tr>
<td align="center" width="50%"><img src="docs/agenten.gif" alt="Wichtel, Rentier und Schneemann tauchen neben Clawd auf, arbeiten mit und verschwinden wieder"><br><b>Agenten arbeiten für ihn</b><br>Für jeden kommt ein Helfer, bis zu fünf sind zu sehen</td>
<td align="center" width="50%"><img src="docs/brief.gif" alt="Ein Briefumschlag fliegt zwischen Clawd und seinen Helfern hin und her"><br><b>Nachrichten</b><br>Sie fliegen als Brief hin und her</td>
</tr>
</table>

Jedes Theme hat fünf eigene Helfer:

<table>
<tr>
<td align="center" width="50%"><img src="docs/helfer-weihnachten.gif" alt="Wichtel, Rentier, Schneemann, Lebkuchen und Engel neben Clawd"><br><b>Weihnachten</b><br>Wichtel, Rentier, Schneemann, Lebkuchen, Engel</td>
<td align="center" width="50%"><img src="docs/helfer-silvester.gif" alt="Fünf Silvester-Helfer neben Clawd"><br><b>Silvester</b><br>Partygast, Glücksschwein, Schornsteinfeger, Sektkellner, Kleeblatt</td>
</tr>
<tr>
<td align="center" width="50%"><img src="docs/helfer-ostern.gif" alt="Hase, Küken, Schaf, Marienkäfer und Osterei neben Clawd"><br><b>Ostern</b><br>Hase, Küken, Schaf, Marienkäfer, Osterei</td>
<td align="center" width="50%"><img src="docs/helfer-ohne.gif" alt="Fünf kleine Clawds mit Stift, Schraubenschlüssel, Buch, Lupe und Tasse"><br><b>Ohne Theme</b><br>mit Stift, Schraubenschlüssel, Buch, Lupe und Tasse</td>
</tr>
</table>

## Klick ihn an

<p align="center"><img src="docs/klick-de.gif" alt="Ein Mauszeiger klickt nacheinander auf Mütze, Gesicht, Bauch und Füße. Clawd antwortet jedes Mal anders."></p>

Mütze, Gesicht, Bauch, Arme und Füße reagieren verschieden. Auch jeder Helfer und jeder Gegenstand antwortet, und jedes Theme hat eigene Worte dafür.

## Befehle

| Befehl | Was er macht |
| --- | --- |
| `/clawd` | zeigt die Einstellungen und die nächsten Themes |
| `/clawd auto` | wählt das Theme nach dem Datum |
| `/clawd weihnachten`, `silvester`, `ostern` oder `ohne` | legt ein Theme fest |
| `/clawd klein` oder `/clawd gross` | ändert die Größe |
| `/clawd aus` oder `/clawd an` | versteckt ihn oder holt ihn zurück |
| `/clawd deutsch` oder `/clawd english` | legt seine Sprache fest |

Die englischen Wörter, zum Beispiel `/clawd christmas`, gehen auch, egal welche Sprache er spricht.

## Gut zu wissen

- **Im Vollbild nimmt er keinen Platz weg.** Er schwebt über dem Gespräch, und die Linie über der Eingabe ist sein Boden. Steht dort ein Hinweis, setzt er sich darauf. Außerhalb des Vollbilds bekommt er sechs eigene Zeilen über der Eingabe.
- **In sehr kleinen Fenstern** bleibt er weg, damit vom Gespräch genug zu sehen ist.
- **Bei reduzierter Bewegung** hält er still.
- **Er schont den Prozessor.** Während Claude arbeitet, braucht er etwa 7 % eines Prozessorkerns, und etwa 3 %, wenn er sitzt und ruht. Das ist halb so viel wie bei Version 2.0, mit gleicher Bildrate und gleichem Bild. <sub>Gemessen in Claude Code 2.1.353 unter Windows 11 mit einem Ryzen 9 5900XT, als Unterschied zwischen mit und ohne ihn.</sub>
- **Er schaut nur auf die Art der Arbeit:** welches Werkzeug läuft, ob Agenten kommen oder gehen, ob eine Antwort fertig ist und ob dein Kontingent aufgebraucht ist. Er benutzt kein Netzwerk, öffnet keine Dateien und hat keine Abhängigkeiten. Dauerhaft gespeichert werden nur Theme, Größe, Sprache und ob er versteckt ist.

<details>
<summary><b>Technik und Mitbauen</b></summary>

Gezeichnet wird mit Unicode-Oktanten, das sind 2 × 4 Punkte pro Zelle. Neu gemalt wird nur, wenn sich das Bild geändert hat: 20-mal pro Sekunde, wenn sich jemand bewegt, 10-mal bei der Arbeit und bei den kleinen Szenen in der Ruhe, dazwischen nur ein- bis zweimal.

```
claude --plugin-dir .          # deine Kopie ausprobieren
claude plugin validate .
claude plugin test .
```

| Datei | Inhalt |
| --- | --- |
| `hooks/register.tsx` | verfolgt die Sitzung und stellt ihn auf die Eingabezeile |
| `hooks/terminal.tsx` | zeichnet jedes Bild und nimmt Klicks an |
| `hooks/show.ts` | Bewegungen, Szenen, Gegenstände und Helfer |
| `hooks/sprites.ts` | alle Figuren, ein Buchstabe pro Punkt |
| `hooks/dots.ts` | Farben und Oktanten |
| `hooks/season.ts` | wann welches Theme dran ist |
| `hooks/acts.ts` | welches Werkzeug er wie nachspielt |
| `hooks/words.ts` | was alle sagen, wenn man sie anklickt, in beiden Sprachen |

</details>

## Herkunft und Lizenz

Nach dem Original [samyin999/busy-clawd](https://github.com/samyin999/busy-clawd) für die Desktop-App. Figuren und Animationen sind für das Terminal neu gezeichnet. Der Code steht unter der [MIT-Lizenz](LICENSE).

Ein Fan-Projekt, nicht von Anthropic gemacht oder unterstützt. Clawd gehört Anthropic und ist von der Lizenz nicht erfasst.
