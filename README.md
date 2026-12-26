# busy-clawd im Terminal

Ein kleiner Clawd steht rechts auf der Eingabezeile von Claude Code und spielt nach, was Claude gerade macht: Er tippt am Laptop, liest, denkt nach, jubelt, wenn etwas fertig ist, und seine kleinen Helfer tauchen auf, sobald Agenten für ihn arbeiten.

Er braucht keine eigene Spalte und schneidet nichts ab. Die Linie über der Eingabe ist sein Boden. Steht dort ein Hinweis, setzt er sich darauf.

## Themes

Auf `auto` richtet sich das Theme nach dem Systemdatum.

| Theme | Zeitraum | Was steht da? | Was passiert in der Ruhe? |
| --- | --- | --- | --- |
| Weihnachten | 1. bis 26. Dezember | Mütze, Baum, zwei Geschenke, Schnee | Lichter gehen reihum, es schneit leise, er summt und lugt ins Geschenk |
| Silvester | 27. Dezember bis 3. Januar | Partyhut, Rakete, Sekt, Schild | Wunderkerze, Feuerwerk, in der letzten Stunde läuft der Countdown |
| Ostern | 14 Tage vor Ostersonntag bis Ostermontag | Hasenohren, Tulpe, großes Ei, Eierkorb | Ein Schmetterling fliegt vorbei, Eier hüpfen |
| ohne | sonst | Kaffee und Kaktus | Er nickt ein, streckt sich, und im Schlaf springt ein Schaf über ihn |

Nach 24 Sekunden ohne Neuigkeiten setzt er sich hin, nach drei Minuten schläft er ein.

## Klicken

Mütze, Gesicht, Bauch, Arme und Füße reagieren verschieden, ebenso jeder Helfer (Gesicht, Hut und was er hält) und jeder Gegenstand. Jedes Theme hat eigene Worte dafür.

## Befehle

```
/clawd                                         Einstellungen und nächste Themes
/clawd auto|weihnachten|silvester|ostern|ohne  Theme
/clawd klein|gross                             Größe
/clawd aus|an                                  verstecken oder zurückholen
```

## Technik

Gezeichnet wird mit Unicode-Oktanten (2 × 4 Punkte pro Zelle). Das Terminal muss sie selbst zeichnen können, wie Windows Terminal ab 1.25. Neu gemalt wird nur, wenn sich das Bild geändert hat: 20-mal pro Sekunde, wenn sich jemand bewegt, 10-mal bei der Arbeit und bei den kleinen Szenen in der Ruhe, dazwischen nur ein- bis zweimal.

Nach dem Original [samyin999/busy-clawd](https://github.com/samyin999/busy-clawd) für die Desktop-App (MIT). Figuren und Animationen sind für das Terminal neu gezeichnet.
