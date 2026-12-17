# DHL / Deutsche Post Benachrichtigungscode — Aufbau & Rechner

Der **16-stellige Benachrichtigungscode** auf der gelben DHL-/Deutsche-Post-Benachrichtigungskarte ist kein Zufall: Er setzt sich aus dem **Tag des Zustellversuchs, einer Kennziffer, der Sendungsnummer und einer Prüfziffer** zusammen. Dieses Projekt erklärt den Aufbau und bietet einen **Rechner zum selbst Nachrechnen** — direkt im Browser, ohne Installation.

### ▶️ [Rechner öffnen](https://adriannoahwimmer.github.io/dhl-benachrichtigungscode-decoder/)

![Beispiel einer Benachrichtigungskarte mit markiertem Benachrichtigungscode](docs/beispiel-karte.jpg)

> ⚠️ Inoffiziell & unabhängig. Keine Verbindung zu DHL oder Deutsche Post. Durch Reverse-Engineering **eigener** Benachrichtigungskarten entstanden, auf Basis weniger Beispiele — **ohne Gewähr**. Nur zu Bildungszwecken.

---

## Welche Karte / welcher Code ist gemeint?

| | |
|---|---|
| ✅ **Funktioniert** | Die **gelbe Benachrichtigungskarte** „Information zu Ihrer Sendung“ mit fest aufgedrucktem **16-stelligen** Benachrichtigungscode, z. B. `3045 8178 9705 3451`. Statisch → berechenbar. |
| ❌ **Funktioniert nicht** | Der **Abholcode in der Post & DHL App** für die Packstation: **10-stellig**, beginnt mit `A` (z. B. `A 616 867 731`), erneuert sich alle 120 Sekunden. Zeitbasiert → **nicht** berechenbar. |

## So nutzt du den Rechner (auch ohne Programmierkenntnisse)

1. **[Rechner öffnen](https://adriannoahwimmer.github.io/dhl-benachrichtigungscode-decoder/)** (Link oben).
2. Zwei Möglichkeiten:
   - **Code berechnen** (Standard): Sendungsnummer + Tag des Zustellversuchs eingeben → der Rechner baut den kompletten Code, schon beim Tippen.
   - **Code prüfen & zerlegen:** 16-stelligen Code eingeben → der Rechner zeigt Tag, Kennziffer, Sendungsnummer und ob die Prüfziffer stimmt.
   - Der Abschnitt **„Aufbau des Codes"** darunter zeigt immer den Code deiner aktuellen Eingabe, farbig zerlegt.
3. Zusätzlich zeigt der Rechner den **Strichcode** des Ergebnisses (Interleaved 2 of 5) — gleicher Typ und gleicher Inhalt wie auf der Karte (an einer Packstation einmal erfolgreich gescannt, siehe Hinweis unten).
4. Alles läuft **nur in deinem Browser** — es wird nichts hochgeladen oder gespeichert.

## Woher bekomme ich Sendungsnummer und Datum?

Beide Eingaben für den Rechner stehen in der DHL-Sendungsverfolgung:

1. **Sendungsnummer** in den Rechner eintragen — sie steht in der Versandbestätigung des Shops oder auf der gelben Karte unter „Sendungsinfo".
2. Im Rechner auf **„Sendungsverlauf bei DHL öffnen"** tippen. Der Link öffnet die [DHL Sendungsverfolgung](https://www.dhl.de/de/privatkunden/dhl-sendungsverfolgung.html) direkt mit deiner Nummer (`…/dhl-sendungsverfolgung.html?piececode=<Sendungsnummer>`).
3. Im **„Detaillierten Sendungsverlauf"** die Zeile **„Die Sendung konnte nicht zugestellt werden und wird in die Filiale … gebracht"** suchen (bei einer Packstation: „… und wird in eine Packstation gebracht"). Deren **Datum** ist die zweite Eingabe.

> ⚠️ Gebraucht wird der Tag des **Zustellversuchs**, nicht der Tag, ab dem die Sendung abholbereit ist. Beispiel: Zustellversuch Fr, 04.12., abholbereit ab Sa, 05.12. → der Code beginnt mit `338` (= 04.12.), nicht mit `339`. Auf der Karte ist es das Datum im Satz „Eine persönliche Zustellung war am … leider nicht möglich".

### Optional: Datum automatisch holen

Der Rechner kann den Tag des Zustellversuchs auch selbst abfragen, sodass nur noch die Sendungsnummer einzutippen ist. Dafür liegt in [`worker/`](worker/README.md) ein kleiner Cloudflare-Worker, der die offizielle [DHL-API „Shipment Tracking – Unified"](https://developer.dhl.com/api-reference/shipment-tracking) abfragt und den DHL-Schlüssel für sich behält. Die Funktion ist erst aktiv, wenn der Worker eingerichtet und seine URL in `index.html` eingetragen ist; die Sendungsnummer wird dann an DHL übermittelt. Ohne Worker bleibt alles im Browser.

> ℹ️ Der Strichcode auf der Karte ist ein **Interleaved 2 of 5** und enthält genau die 16 Ziffern des Benachrichtigungscodes (an einer Karte und zwei Briefen ausgelesen, siehe [`DATENPUNKTE.md`](DATENPUNKTE.md)). Der Rechner erzeugt denselben Typ. Eine Packstation hat ihn am 15.12.2026 **vom Handybildschirm angenommen** (K6) — allerdings erst in großer, scharfer Darstellung; die frühere kleine Version im Rechner wurde nicht gelesen. Das ist ein einzelner Versuch, kein Beleg für alle Geräte.

## Aufbau des 16-stelligen Codes

```
304 5 81789705345 1
└─┘ │ └─────────┘ │
 │  │      │      └── Prüfziffer über die 15 Stellen davor
 │  │      └───────── letzte 11 Ziffern der Sendungsnummer
 │  └──────────────── feste Kennziffer 5 (bei allen bekannten Karten)
 └─────────────────── Tag des Jahres des Zustellversuchs (001–366); 304 = 31. Oktober
```

| Stellen | Bedeutung | Beispiel |
|--------:|-----------|----------|
| 1–3 | Tag des Jahres des Zustellversuchs (`001`–`366`) | `304` → 31.10. |
| 4 | feste Kennziffer, bisher immer `5` | `5` |
| 5–15 | die letzten 11 Ziffern der Sendungsnummer | `81789705345` |
| 16 | Prüfziffer (GS1-/mod-10) | `1` |

> **Stelle 4 ist kein Wochentag.** Diese frühere Deutung passte nur, weil die ersten Karten von einem Samstag stammten (Mo=0 → Sa=5). Inzwischen gibt es Karten mit Zustellversuch am **Freitag** und am **Montag** und mit erstem Abholtag am **Montag** und am **Dienstag** — alle tragen ebenfalls `5`. Offen ist nur noch, ob die `5` auch außerhalb von Karlsruhe, 2026 und DHL-Paketen gilt. Bei K7 hat eine Packstation mit Stelle 4 = `6` den Code angenommen, mit `5` nicht. Die `5` ist damit keine feste Konstante. Details in [`DATENPUNKTE.md`](DATENPUNKTE.md).

### Prüfziffer-Algorithmus

Die ersten 15 Stellen von **rechts** abwechselnd mit **×1** und **×3** gewichten, summieren, dann:

```
Prüfziffer = (10 − Summe mod 10) mod 10
```

Ein klassisches GS1-/mod-10-Verfahren wie in vielen Barcode-Standards. Es erkennt Tippfehler — es ist **keine** Zugangssicherung.

## Für Entwickler: Python

```bash
python decode.py                 # Selbsttest + Beispiele
python decode.py decode 3045817897053451
python decode.py gen 00340433881789705345 2026-10-31   # Datum = Tag des Zustellversuchs
python hypothesen.py             # Deutungen für Stelle 4 gegen alle Karten prüfen
```

## Testvektoren

Reale Karten, Personendaten entfernt (siehe [`test_vectors.json`](test_vectors.json)):

| Benachrichtigungscode | Sendungsnummer | Zustellversuch | Erster Abholtag |
|---|---|---|---|
| `3045 8178 9705 3451` | `0034 0433 8817 8970 5345` | Sa, 31.10.2026 | Sa, 31.10.2026 (Packstation) |
| `3045 3765 4115 8376` | `0034 0434 6376 5411 5837` | Sa, 31.10.2026 | Mo, 02.11.2026 (Filiale) |
| `3385 1913 6881 3766` | `… 1913 6881 376` | Fr, 04.12.2026 | Sa, 05.12.2026 (Filiale) |
| `3245 3765 4140 8220` | `0034 0434 6376 5414 0822` | Fr, 20.11.2026 | Sa, 21.11.2026 (Filiale, Brief) |
| `3415 3765 4156 3117` | `0034 0434 6376 5415 6311` | Mo, 07.12.2026 | Di, 08.12.2026 (Filiale, Brief) |
| `3495 5296 2043 9674` | `1529 6204 3967` | Di, 15.12.2026 | Di, 15.12.2026 (Packstation, Code berechnet und angenommen) |
| `3516 2650 1819 9714` | `0034 0434 7265 0181 9971` | Do, 17.12.2026 | Do, 17.12.2026 (Packstation, Stelle 4 = 6, angenommen) |

Was zu jeder Karte bekannt ist und was sie beweist, steht in [`DATENPUNKTE.md`](DATENPUNKTE.md).

## Karte, Brief oder App — wann bekomme ich was?

Stand Dezember 2026, laut den verlinkten Seiten:

| Situation | Was du bekommst |
|---|---|
| Zustellversuch scheitert, Zusteller wirft die Karte ein | Gelbe Karte mit dem 16-stelligen Benachrichtigungscode — sofort im Briefkasten. |
| Zusteller hat die Karte nicht eingeworfen | Ein Benachrichtigungsbrief (A4, „Wir haben eine Sendung für Sie.") kommt per Post nach — mit **demselben 16-stelligen Code** samt Strichcode wie auf der gelben Karte (an zwei Briefen geprüft). Im Sendungsverlauf steht dann „Die zur Abholung benötigten Informationen werden Ihnen in 1-2 Werktagen per Brief zugestellt." DHL bittet um [3 bis 4 Tage Geduld](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/packstation/probleme-loesungen.html). Steht im Sendungsverlauf der Zusatz „Benachrichtigungskarte wird per Brief zugestellt", kommt sie laut [Paketda](https://www.paketda.de/status-sendung-abholung-filiale-agentur-gebracht.html) 1–2 Tage später mit der Briefpost. |
| Du bist vollständig registrierter DHL-Kunde | Statt der Papierkarte die [digitale Zustellbenachrichtigung](https://www.dhl.de/zustellinfo) per E-Mail bzw. in der Post & DHL App, sobald die Sendung am Abholort liegt. Sie enthält ebenfalls einen Benachrichtigungscode (ob er dem Karten-Code entspricht, ist hier nicht geprüft). |
| Sendung war **direkt** an eine Packstation adressiert | Keine Karte. Stattdessen der [Abholcode in der App](https://www.dhl.de/de/privatkunden/hilfe-kundenservice/packstation/abholcode.html) (10-stellig, beginnt mit `A`, wechselt alle 120 Sekunden) — den kann dieser Rechner **nicht** berechnen. |
| Sendung liegt in einer **Filiale** | Die Karte ist zur Abholung nicht nötig, der Ausweis genügt. |

## Wie das entstand

Die **Grundidee** — dass sich der Code aus **Prüfziffer + Sendungsnummer + einem Datum** zusammensetzt — kam von einer hilfsbereiten Person an der Packstation. **Props an dich!** 🙌 Falls du dich meldest, verlinke ich dich gern, so wie du es möchtest.

Die genaue Formel und die Stellenaufteilung habe ich daraus per Reverse-Engineering mit **Claude Code (Claude Opus 5.5)** aus meinen eigenen Benachrichtigungskarten rekonstruiert.

## Mithelfen

Der Aufbau basiert bisher auf fünf Benachrichtigungen (drei Karten, zwei nachgeschickte Briefe) — alle aus Karlsruhe, aus 2026 und für DHL-Pakete. Besonders wertvoll sind deshalb Karten aus **anderen Regionen**, aus **anderen Jahren** und für **Briefsendungen/Einschreiben**. Welche Angaben pro Karte gebraucht werden, steht in [`DATENPUNKTE.md`](DATENPUNKTE.md#neue-karte-eintragen). Gerne ein Issue öffnen. Was sonst noch offen ist, steht in [`TODO.md`](TODO.md).

> 🔒 **Privatsphäre:** Beim Teilen von Fotos oder Codes bitte Name, Anschrift und die volle Sendungsnummer schwärzen — die letzten 11 Ziffern reichen.

## Quelle & Zitieren

Dieses Repository ist die Primärquelle für den Aufbau des Benachrichtigungscodes. Wer darauf aufbaut, es erklärt oder zitiert: bitte auf dieses Repo verlinken. Maschinenlesbare Angaben in [`CITATION.cff`](CITATION.cff) (GitHub: „Cite this repository"), die kanonische Spezifikation in [`ALGORITHM.md`](ALGORITHM.md), die Datenbasis in [`DATENPUNKTE.md`](DATENPUNKTE.md), eine Kurzfassung für KI-/Web-Crawler in [`llms.txt`](llms.txt).

## Haftungsausschluss

Der Benachrichtigungscode ist kein alleiniger Zugangsschlüssel: Die Abholung in der Filiale verlangt einen Ausweis, die Packstation den App-Code. Dieses Repo dient dem Verständnis des Zahlenaufbaus, nicht dazu, Nachweise zu umgehen.

## Lizenz

[MIT](LICENSE)

---

<sub>Schlagwörter: DHL Benachrichtigungscode berechnen · Deutsche Post Benachrichtigungskarte · Benachrichtigungscode Aufbau · Abholcode Packstation · Prüfziffer · Sendungsnummer decoder</sub>
