# Datenpunkte

Jede Benachrichtigungskarte ist ein Datenpunkt. Diese Datei hält fest, was zu jeder Karte bekannt ist, woher die Angabe stammt und was die Karte über den Aufbau des Codes beweist.

Die vollständigen Rohdaten stehen maschinenlesbar in [`test_vectors.json`](test_vectors.json): pro Karte der Code, der Kartenaufdruck, der Strichcode und **jede Zeile des Sendungsverlaufs** mit Zeitpunkt. Hier steht die lesbare Auswertung; die Tabellen unten zeigen nur die entscheidenden Verlaufszeilen.

Stand: 17.12.2026 — fünf Benachrichtigungen (drei eingeworfene Karten, zwei per Post nachgeschickte Briefe) und zwei Abholungen mit selbst berechnetem Code (K6, K7), alle aus Karlsruhe, alle DHL Paket, alle aus 2026.

## Überblick

| ID | Code | Zustellversuch | Erster Abholtag | Abholort | Lagerfrist | Stelle 4 |
|---|---|---|---|---|---|---|
| K1 | `3045 8178 9705 3451` | Sa 31.10.2026, 10:06 | Sa 31.10.2026 | Packstation | 9 Tage | 5 |
| K2 | `3045 3765 4115 8376` | Sa 31.10.2026, 10:05 | Mo 02.11.2026 | Filiale | – | 5 |
| K3 | `3385 1913 6881 3766` | Fr 04.12.2026, 15:01 | Sa 05.12.2026 | Filiale | 7 Werktage | 5 |
| K4 | `3245 3765 4140 8220` | Fr 20.11.2026, 14:45 | Sa 21.11.2026 (Brief) | Filiale, Brief | 7 Werktage | 5 |
| K5 | `3415 3765 4156 3117` | Mo 07.12.2026, 10:37 | Di 08.12.2026 (Brief) | Filiale, Brief | 7 Werktage | 5 |
| K6 | `3495 5296 2043 9674` (berechnet) | Di 15.12.2026, 10:03 | Di 15.12.2026 | Packstation, ohne Karte | – | 5 (vermutlich) |
| K7 | `3516 2650 1819 9714` (berechnet) | Do 17.12.2026, 11:00 | Do 17.12.2026 | Packstation, ohne Karte | – | **6** |

Die fünf Benachrichtigungen unterscheiden sich im Wochentag des Zustellversuchs (Sa, Sa, Fr, Fr, Mo), im Wochentag des ersten Abholtags (Sa, Mo, Sa, Sa, Di), im Abholort, in der Lagerfrist, in der Uhrzeit und in der Form (Karte oder Brief). Stelle 4 ist trotzdem immer `5`.

## Was die Karten zusammen beweisen

| Aussage | Beleg | Status |
|---|---|---|
| Stellen 5–15 = letzte 11 Ziffern der Sendungsnummer | K1–K5 | belegt |
| Stelle 16 = mod-10-Prüfziffer (von rechts ×1, ×3) | K1–K5 | belegt |
| Stellen 1–3 = Tag des Jahres des **Zustellversuchs** | K2: Versuch Tag 304, abholbereit Tag 306 → Code `304`. K3: Versuch Tag 338, abholbereit Tag 339 → Code `338`. K4 (`324`) und K5 (`341`) ebenso. | belegt |
| Stelle 4 = Wochentag des Zustellversuchs | K3, K4: Freitag wäre 4, K5: Montag wäre 0 (Mo=0), alle zeigen 5 | **widerlegt** |
| Stelle 4 = Wochentag des ersten Abholtags | K2: Montag wäre 0, K5: Dienstag wäre 1 (Mo=0), beide zeigen 5 | **widerlegt** |
| Stelle 4 = feste Kennziffer `5` | K1–K6 gleich 5, K7 nicht | **widerlegt** durch K7 (Stelle 4 = 6, angenommen). Ob die Ziffer von Absender, Region, Jahr oder Produkt abhängt, ist offen. |
| Strichcode auf der Karte = Interleaved 2 of 5 mit genau den 16 Ziffern des Codes | K3, K4, K5 (aus den Fotos ausgelesen) | belegt an einer Karte und zwei Briefen |
| Der nachgeschickte Brief trägt denselben Code wie eine eingeworfene Karte | K4, K5: gleicher Aufbau, gleiche Prüfziffer, gleicher Strichcode-Typ | belegt |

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

## K4 — Freitag, Filiale, Benachrichtigung per Brief, nicht abgeholt

- **Code:** `3245 3765 4140 8220`, Sendungsnummer `00340434637654140822`
- **Form:** Keine eingeworfene Karte, sondern ein A4-Brief („Wir haben eine Sendung für Sie."), Absender DP AG ZB/ZSP Weingarten, Briefdatum 20.11.2026.
- **Brief:** „leider haben wir Sie am 20.11.2026 um 14:46 Uhr nicht persönlich angetroffen und Ihre Sendung in eine Filiale umgeleitet", Abholort Postfiliale 670 (Mo–Sa 08:00–20:00), „Ihre Sendung liegt 7 Werktage zur Abholung bereit", „Abholung ab 21.11.2026, 12:00 Uhr", Sendungsinfo „DHL PAKET". Foto nicht im Repo (enthält Empfängerdaten).
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Fr 20.11., 08:08 | In das Zustellfahrzeug geladen |
  | Fr 20.11., 14:45 | „Die Sendung konnte nicht zugestellt werden und wird zur Abholung in die Filiale … gebracht. Die zur Abholung benötigten Informationen werden Ihnen in 1-2 Werktagen per Brief zugestellt." |
  | Fr 20.11., 15:16 | Liegt in der Filiale zur Abholung bereit |
  | Mo 30.11., 11:05 | Innerhalb der siebentägigen Lagerfrist nicht abgeholt |
  | ab Di 01.12. | Rücksendung an den Absender (zugestellt Do 03.12.) |

- **Strichcode:** Aus dem Foto ausgelesen (zxing-cpp): **ITF**, Inhalt `3245376541408220` — exakt der aufgedruckte Code.
- **Beobachtung:** Erste Benachrichtigung per Brief. Code, Prüfziffer und Strichcode folgen demselben Aufbau wie bei den Karten. Die Uhrzeit im Brief (14:46) liegt eine Minute nach der Verlaufszeile (14:45); bei K1 und K3 waren beide gleich. „Abholung ab" im Brief ist der Folgetag, obwohl die Sendung laut Verlauf schon am 20.11. um 15:16 bereitlag.

## K5 — Montag, Filiale, Benachrichtigung per Brief

- **Code:** `3415 3765 4156 3117`, Sendungsnummer `00340434637654156311`
- **Form:** A4-Brief wie bei K4, Briefdatum 07.12.2026. Seitenaufdruck (vermutlich Druckauftrag): `0000 p02s/ PKBSVV0277561869_4_1_A1 // 284068 15780 15780 1/1`.
- **Brief:** „leider haben wir Sie am 07.12.2026 um 10:38 Uhr nicht persönlich angetroffen …", Abholort Postfiliale 401 (Mo–Fr 08:00–12:30 und 14:30–18:00, Sa 08:00–13:00), 7 Werktage, „Abholung ab 08.12.2026, 15:00 Uhr", „DHL PAKET". Foto nicht im Repo.
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Sa 05.12., 09:36 | „Die Zustellung der Sendung verzögert sich." (kein Zustellversuch) |
  | Mo 07.12., 09:09 | In das Zustellfahrzeug geladen |
  | Mo 07.12., 10:37 | „Die Sendung konnte nicht zugestellt werden und wird zur Abholung in die Filiale … gebracht. … per Brief zugestellt." |
  | Mo 07.12., 14:41 | Liegt in der Filiale zur Abholung bereit |
  | Do 10.12., 16:30 | In der Filiale abgeholt |

- **Strichcode:** ITF, Inhalt `3415376541563117` — exakt der aufgedruckte Code.
- **Beobachtung:** Erste Benachrichtigung mit Zustellversuch an einem **Montag** und erstem Abholtag an einem **Dienstag** — Stelle 4 ist trotzdem `5`. Wieder liegt die Uhrzeit im Brief (10:38) eine Minute nach der Verlaufszeile (10:37).

## K6 — Dienstag, Packstation, ohne Karte, Code selbst berechnet

- **Code:** `3495 5296 2043 9674` (berechnet), Sendungsnummer `152962043967` — die erste **12-stellige** Nummer (Absender MMS E-Commerce)
- **Form:** Keine Karte, kein Brief. dhl.de meldet: „Zur Abholung dieser Sendung benötigen Sie die Post & DHL App."
- **Sendungsverlauf (dhl.de):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Di 15.12., 08:59 | In das Zustellfahrzeug geladen |
  | Di 15.12., 10:03 | „Die Sendung konnte nicht zugestellt werden und wird in eine Packstation gebracht." |
  | Di 15.12., 11:16 | Liegt in der Packstation zur Abholung bereit |

- **Abholung:** Code mit dem Algorithmus berechnet (Tag 349, `5`, letzte 11 Ziffern `52962043967`) und als Strichcode vom Handybildschirm an der Packstation gescannt — **die Packstation hat geöffnet**. Der Strichcode aus der damaligen Rechner-Version (klein, 1,4-px-Module, 55 px hoch) wurde vorher nicht gelesen; eine große, scharfe Darstellung desselben Codes schon. Der Rechner zeigt seither die große Version.
- **Einschränkung:** Auf dem Bildschirm waren zwei Kandidaten zu sehen: `3495 5296 2043 9674` (Regel) und `3491 5296 2043 9676` (ganze 12-stellige Nummer). Vermutlich wurde der erste gelesen. Dafür spricht, dass `3491…` keiner bisherigen Karte entspricht; belegt ist es nicht.
- **Beobachtung:** Erster Beleg, dass ein Scanner den Strichcode vom Bildschirm annimmt, dass die Regel „letzte 11 Ziffern" auch für 12-stellige Nummern gilt und dass der Code auch bei „Abholung nur per App" funktioniert — jeweils unter der Einschränkung oben. Weil der Code berechnet und nicht abgelesen ist, belegt K6 die `5` an Stelle 4 nur, wenn Kandidat 1 gescannt wurde.

## K7 — Donnerstag, Packstation, ohne Karte, Stelle 4 = 6

- **Code:** `3516 2650 1819 9714` (berechnet), Sendungsnummer `00340434726501819971` (20-stellig, Absender MCC/YIBO)
- **Form:** Keine Karte, kein Brief. dhl.de (Anzeige auf Englisch): „You need the Post & DHL app to pick up this shipment.“ Angekündigt wird der Brief mit den Abholdaten.
- **Sendungsverlauf (dhl.de, übersetzt):**

  | Zeitpunkt | Eintrag |
  |---|---|
  | Do 17.12., 11:00 | Nicht zugestellt, wird in eine Packstation gebracht, Abholinformationen per Brief in 1–2 Werktagen |
  | Do 17.12., 11:04 | Liegt in der Packstation 219 zur Abholung bereit |

- **Abholung:** Zuerst Hauptkandidat (Stelle 4 = 5, `3515 2650 1819 9717`), dann nicht angenommen. Danach Nr. 6 der Liste (Stelle 4 = 6, `3516 2650 1819 9714`), **angenommen**. Derselbe Scan, derselbe Bildschirm, nur die Ziffer geändert.
- **Beobachtung:** Das ist der einzige Datenpunkt, bei dem sich nur Stelle 4 geändert hat und der Scan erst dann funktioniert. Damit ist die feste `5` nicht mehr zu halten, zumindest nicht für alle Sendungen.
- **Mögliche Gründe, ungeprüft:** (a) Die Ziffer hängt vom Absender ab (K7 MCC/YIBO, K1–K6 Ohngemach bzw. MMS). (b) Sie hängt von Region, Jahr oder Produkt ab. (c) Die Packstation prüft Stelle 4 anders als erwartet. Ein Gegentest mit mehr Sendungen würde das klären.
- **Einschränkung:** Der Sendungsverlauf ist nur teilweise erfasst (Anzeige auf Englisch, übersetzt), die Zeilen davor fehlen.

## K6 — Korrektur der Einschränkung

Bei K6 war „vermutlich Kandidat 1 (Stelle 4 = 5)“ gescannt. Nach K7 ist das nicht mehr sicher, weil dort Stelle 4 = 5 erst gescheitert ist. Die Angabe „5 (vermutlich)“ bleibt, ist aber schwächer belegt.

## Nebenbefund: Nummernkreis

K2, K4 und K5 stammen vom selben Absender und beginnen alle mit `0034043463765`. Bei dieser Sendungsnummer-Familie unterscheiden sich die Codes deshalb nur in Tag, den letzten Ziffern und der Prüfziffer.

## Was im Sendungsverlauf zu suchen ist

Der Tag für den Rechner steht in genau einer Zeile. Ihr Wortlaut bisher:

- Filiale: „Die Sendung konnte nicht zugestellt werden und wird in die Filiale *Adresse* gebracht. …"
- Packstation: „Die Sendung konnte nicht zugestellt werden und wird in eine Packstation gebracht."
- Filiale mit Brief-Benachrichtigung: „Die Sendung konnte nicht zugestellt werden und wird zur Abholung in die Filiale *Adresse* gebracht. Die zur Abholung benötigten Informationen werden Ihnen in 1-2 Werktagen per Brief zugestellt."

Gemeinsamer Teil: **„konnte nicht zugestellt werden"**. Danach sucht auch der [Worker](worker/README.md).

## Welche Karten jetzt am meisten helfen

Alle bisherigen Benachrichtigungen teilen Jahr (2026), Region (Karlsruhe) und Produkt (DHL Paket). Ob die `5` an Stelle 4 davon abhängt, zeigt erst eine Karte, die sich in einem dieser Punkte unterscheidet:

1. Karte aus einer **anderen Stadt oder Region**
2. Karte aus einem **anderen Jahr** (ab Januar 2027 oder eine aufgehobene ältere)
3. Karte für einen **Brief oder ein Einschreiben** statt für ein Paket
4. Der Code aus einer **digitalen Zustellbenachrichtigung** (E-Mail/App) — ob er denselben Aufbau hat, ist ungeprüft (der nachgeschickte Brief hat ihn, siehe K4/K5)
5. Jedes **Kartenfoto mit lesbarem Strichcode** — ausgelesen bisher an K3, K4 und K5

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

Dann einen Eintrag in [`test_vectors.json`](test_vectors.json) ergänzen (Felder wie bei K1–K5, erklärt unter `felder`) und die Prüfungen laufen lassen:

```bash
python decode.py       # trifft der Rechner den Code?
python hypothesen.py   # welche Deutungen für Stelle 4 überleben?
node worker/test.mjs    # findet der Worker im Verlauf den richtigen Tag?
```

> 🔒 Keine Namen, keine Anschriften von Empfängern. Bei Sendungen an andere Personen nur die letzten 11 Ziffern der Sendungsnummer.
