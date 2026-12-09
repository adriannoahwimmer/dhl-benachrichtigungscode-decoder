# Datenpunkte

Jede Benachrichtigungskarte ist ein Datenpunkt. Diese Datei hält fest, was zu jeder Karte bekannt ist, woher die Angabe stammt und was die Karte über den Aufbau des Codes beweist.

Die vollständigen Rohdaten stehen maschinenlesbar in [`test_vectors.json`](test_vectors.json): pro Karte der Code, der Kartenaufdruck, der Strichcode und **jede Zeile des Sendungsverlaufs** mit Zeitpunkt. Hier steht die lesbare Auswertung; die Tabellen unten zeigen nur die entscheidenden Verlaufszeilen.

Stand: 09.12.2026 — drei Karten, alle aus Karlsruhe, alle DHL Paket, alle aus 2026.

## Überblick

| ID | Code | Zustellversuch | Erster Abholtag | Abholort | Lagerfrist | Stelle 4 |
|---|---|---|---|---|---|---|
| K1 | `3045 8178 9705 3451` | Sa 31.10.2026, 10:06 | Sa 31.10.2026 | Packstation | 9 Tage | 5 |
| K2 | `3045 3765 4115 8376` | Sa 31.10.2026, 10:05 | Mo 02.11.2026 | Filiale | – | 5 |
| K3 | `3385 1913 6881 3766` | Fr 04.12.2026, 15:01 | Sa 05.12.2026 | Filiale | 7 Werktage | 5 |

Die drei Karten unterscheiden sich im Wochentag des Zustellversuchs (Sa, Sa, Fr), im Wochentag des ersten Abholtags (Sa, Mo, Sa), im Abholort, in der Lagerfrist und in der Uhrzeit. Stelle 4 ist trotzdem immer `5`.

## Was die Karten zusammen beweisen

| Aussage | Beleg | Status |
|---|---|---|
| Stellen 5–15 = letzte 11 Ziffern der Sendungsnummer | K1, K2, K3 | belegt |
| Stelle 16 = mod-10-Prüfziffer (von rechts ×1, ×3) | K1, K2, K3 | belegt |
| Stellen 1–3 = Tag des Jahres des **Zustellversuchs** | K2: Versuch Tag 304, abholbereit Tag 306 → Code `304`. K3: Versuch Tag 338, abholbereit Tag 339 → Code `338`. | belegt |
| Stelle 4 = Wochentag des Zustellversuchs | K3: Freitag wäre 4 (Mo=0), Karte zeigt 5 | **widerlegt** |
| Stelle 4 = Wochentag des ersten Abholtags | K2: Montag wäre 0 (Mo=0), Karte zeigt 5 | **widerlegt** |
| Stelle 4 = feste Kennziffer `5` | K1, K2, K3 | passt; offen bleibt, ob sie von Jahr, Region oder Produkt abhängt |
| Strichcode auf der Karte = Interleaved 2 of 5 mit genau den 16 Ziffern des Codes | K3 (aus dem Kartenfoto ausgelesen) | belegt an einer Karte |

`python hypothesen.py` rechnet diese und weitere Deutungen gegen alle Karten nach.

## K1 — Samstag, Packstation

- **Code:** `3045 8178 9705 3451`, Sendungsnummer `00340433881789705345`
- **Karte:** „Eine persönliche Zustellung war am 31.10. um 10:06 Uhr leider nicht möglich", Abholort Packstation 219 (Mo–So 00:00–24:00), „Abholung innerhalb von 9 Tagen", „Ab Sa. 31.10. 19:00 Uhr". Anonymisiertes Foto: [`docs/beispiel-karte.jpg`](docs/beispiel-karte.jpg). Kennung unten rechts und Strichcode sind nicht dokumentiert.
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Sa 31.10., 08:32 | In das Zustellfahrzeug geladen |
  | Sa 31.10., 10:06 | „Die Sendung konnte nicht zugestellt werden und wird in eine Packstation gebracht." |
  | Sa 31.10., 10:14 | Liegt in der Packstation zur Abholung bereit |

- **Lücke:** Der Verlauf nach 10:14 (Abholung) ist nicht erfasst.
- **Beobachtung:** Die Uhrzeit auf der Karte (10:06) ist exakt die Uhrzeit der Verlaufszeile zum Zustellversuch. Die Karte nennt 19:00 Uhr als frühesten Abholzeitpunkt, laut Verlauf lag die Sendung schon acht Minuten nach dem Zustellversuch in der Packstation.

## K2 — Samstag, Filiale, abholbereit erst am Montag

- **Code:** `3045 3765 4115 8376`, Sendungsnummer `00340434637654115837`
- **Karte:** Foto nicht dokumentiert, nur der Code.
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Sa 31.10., 08:26 | In das Zustellfahrzeug geladen |
  | Sa 31.10., 10:05 | „Die Sendung konnte nicht zugestellt werden und wird in die Filiale … gebracht." |
  | Sa 31.10., 15:35 | Noch auf dem Weg in die Filiale, „voraussichtlich ab dem nächsten Werktag abholbereit" |
  | Mo 02.11., 09:00 | Liegt in der Filiale zur Abholung bereit |
  | ab Mi 11.11. | Nicht abgeholt, Rücksendung an den Absender (zugestellt Mi 18.11.) |

- **Beobachtung:** Diese Karte trennt zwei Deutungen. Der Code beginnt mit `304` (Samstag, Tag des Zustellversuchs) und nicht mit `306` (Montag, abholbereit). Und Stelle 4 ist `5`, obwohl der erste Abholtag ein Montag war.
- **Einschränkung:** Der erste Abholtag stammt aus dem Sendungsverlauf, nicht vom Kartenaufdruck „Ab …". Ein Abholtag am Samstag ist aber ausgeschlossen: Um 15:35 war die Sendung noch unterwegs.

## K3 — Freitag, Filiale

- **Code:** `3385 1913 6881 3766`, Sendungsnummer endet auf `19136881376` (Sendung an Dritte, deshalb nur die letzten 11 Ziffern)
- **Karte:** „Eine persönliche Zustellung war am 04.12. um 15:01 Uhr leider nicht möglich", Abholort Postfiliale 504 (Mo–Fr 09:00–19:30, Sa 09:00–20:00), „Abholung innerhalb von 7 Werktagen", „Ab Sa. 05.12. 14:00 Uhr", Sendungsinfo „DHL Paket". Kennung unten rechts: `76.15.052.RE` (vermutlich Zustellbezirk; „RE" steht laut [Paketda](https://www.paketda.de/firmenkunden/dhl-paketaufkleber.html) für Regelzustellung).
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Fr 04.12., 11:16 | In das Zustellfahrzeug geladen |
  | Fr 04.12., 15:01 | „Die Sendung konnte nicht zugestellt werden und wird in die Filiale … gebracht." |
  | Fr 04.12., 18:01 | Noch auf dem Weg in die Filiale, „voraussichtlich ab dem nächsten Werktag abholbereit" |
  | Sa 05.12., 13:33 | Liegt in der Filiale zur Abholung bereit |
  | Sa 05.12., 16:38 | In der Filiale abgeholt |

- **Strichcode:** Aus dem Kartenfoto ausgelesen (zxing-cpp): Typ **Interleaved 2 of 5 (ITF)**, Inhalt `3385191368813766` — exakt der aufgedruckte Code, ohne Zusatzzeichen. Der Rechner erzeugt seither denselben Typ.
- **Beobachtung:** Erste Karte mit Zustellversuch an einem Freitag. Sie widerlegt die ursprüngliche Deutung „Stelle 4 = Wochentag des Zustellversuchs" und zeigt, dass der Tag in den Stellen 1–3 der Zustellversuch ist (338), nicht der Abholtag (339).

## Was im Sendungsverlauf zu suchen ist

Der Tag für den Rechner steht in genau einer Zeile. Ihr Wortlaut bisher:

- Filiale: „Die Sendung konnte nicht zugestellt werden und wird in die Filiale *Adresse* gebracht. …"
- Packstation: „Die Sendung konnte nicht zugestellt werden und wird in eine Packstation gebracht."

Gemeinsamer Teil: **„konnte nicht zugestellt werden"**. Danach sucht auch der [Worker](worker/README.md).

## Welche Karten jetzt am meisten helfen

Alle bisherigen Karten teilen Jahr (2026), Region (Karlsruhe) und Produkt (DHL Paket). Ob die `5` an Stelle 4 davon abhängt, zeigt erst eine Karte, die sich in einem dieser Punkte unterscheidet:

1. Karte aus einer **anderen Stadt oder Region**
2. Karte aus einem **anderen Jahr** (ab Januar 2027 oder eine aufgehobene ältere)
3. Karte für einen **Brief oder ein Einschreiben** statt für ein Paket
4. Karte, die **per Post nachgeschickt** wurde, und der Code aus einer **digitalen Zustellbenachrichtigung** — ob beide denselben Aufbau haben, ist ungeprüft
5. Jedes **Kartenfoto mit lesbarem Strichcode** — der Strichcode ist bisher nur an K3 ausgelesen

## Neue Karte eintragen

Pro Karte werden gebraucht:

| Angabe | Wo sie steht |
|---|---|
| 16-stelliger Code | Karte, „Benachrichtigungscode zur Abholung" |
| Sendungsnummer (die letzten 11 Ziffern reichen) | Karte unter „Sendungsinfo" oder Versandbestätigung |
| Datum und Uhrzeit des Zustellversuchs | Karte, erster Satz; oder Verlaufszeile „konnte nicht zugestellt werden" |
| „Abholung ab" (Datum, Uhrzeit) | Karte; ersatzweise Verlaufszeile „liegt … zur Abholung bereit" |
| Abholort (Filiale/Packstation), Lagerfrist | Karte |
| Ort bzw. PLZ-Region, Kennung unten rechts | Karte |
| Strichcode | scharfes Foto der Karte |
| alle Zeilen des Sendungsverlaufs | Screenshots von dhl.de, solange die Sendung dort noch abrufbar ist |

Dann einen Eintrag in [`test_vectors.json`](test_vectors.json) ergänzen (Felder wie bei K1–K3, erklärt unter `felder`) und die Prüfungen laufen lassen:

```bash
python decode.py       # trifft der Rechner den Code?
python hypothesen.py   # welche Deutungen für Stelle 4 überleben?
node worker/test.mjs    # findet der Worker im Verlauf den richtigen Tag?
```

> 🔒 Keine Namen, keine Anschriften von Empfängern. Bei Sendungen an andere Personen nur die letzten 11 Ziffern der Sendungsnummer.
