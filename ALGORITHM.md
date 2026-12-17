# Spezifikation: DHL / Deutsche Post Benachrichtigungscode

Kanonische Beschreibung des Aufbaus des **16-stelligen Benachrichtigungscodes**, der auf der gelben Benachrichtigungskarte („Information zu Ihrer Sendung") aufgedruckt ist.

> Durch Reverse-Engineering eigener Karten rekonstruiert. Inoffiziell, keine Verbindung zu DHL/Deutsche Post, ohne Gewähr. Primärquelle: <https://github.com/adriannoahwimmer/dhl-benachrichtigungscode-decoder>

## Abgrenzung

Dies betrifft **nur** den statischen, aufgedruckten Benachrichtigungscode (16 Ziffern). Es betrifft **nicht** den zeitbasierten Abholcode der Post-&-DHL-App (10 Zeichen, beginnt mit `A`, erneuert sich alle 120 Sekunden) — dieser ist nicht aus festen Daten ableitbar.

## Felder (16 Stellen)

| Stellen | Feld | Beschreibung |
|--------:|------|--------------|
| 1–3 | `DDD` | Tag des Jahres (`001`–`366`) des **Zustellversuchs** — das Datum aus dem Kartensatz „Eine persönliche Zustellung war am … leider nicht möglich". **Nicht** der Tag, ab dem die Sendung abholbereit ist. |
| 4 | `K` | Feste Kennziffer **`5`** — bei allen bisher bekannten Karten, unabhängig von Wochentag und Abholort. Kein Wochentag (siehe [Belegstatus](#belegstatus)). |
| 5–15 | `SSSSSSSSSSS` | die **letzten 11 Ziffern** der Sendungsnummer |
| 16 | `P` | Prüfziffer über die Stellen 1–15 |

## Prüfziffer

Mod-10-Verfahren im GS1-Stil über die ersten 15 Stellen:

1. Stellen 1–15 **von rechts** durchnummerieren (rechte Stelle = Index 0).
2. Index gerade → Gewicht **1**, Index ungerade → Gewicht **3**.
3. Gewichtete Summe bilden.
4. `Prüfziffer = (10 − (Summe mod 10)) mod 10`.

### Pseudocode

```
function pruefziffer(body15):
    summe = 0
    for i, ziffer in enumerate(reverse(body15)):   # i = 0 rechts
        gewicht = 1 if i even else 3
        summe += ziffer * gewicht
    return (10 - summe % 10) % 10

function code(sendungsnummer, zustellversuch):
    DDD = tag_des_jahres(zustellversuch)   # 3-stellig, führende Nullen
    K   = 5                                # bei K1–K6 immer 5; bei K7 6 (Ursache offen)
    S   = sendungsnummer[-11:]             # letzte 11 Ziffern
    body = DDD + K + S                      # 15 Stellen
    return body + pruefziffer(body)        # 16 Stellen
```

## Testvektoren

| ID | Benachrichtigungscode | Sendungsnummer | Zustellversuch | Erster Abholtag | Abholort |
|---|---|---|---|---|---|
| K1 | `3045817897053451` | `00340433881789705345` | Sa, 2026-10-31 | Sa, 2026-10-31 | Packstation |
| K2 | `3045376541158376` | `00340434637654115837` | Sa, 2026-10-31 | Mo, 2026-11-02 | Filiale |
| K3 | `3385191368813766` | `…19136881376` | Fr, 2026-12-04 | Sa, 2026-12-05 | Filiale |
| K4 | `3245376541408220` | `00340434637654140822` | Fr, 2026-11-20 | Sa, 2026-11-21 | Filiale (Brief) |
| K5 | `3415376541563117` | `00340434637654156311` | Mo, 2026-12-07 | Di, 2026-12-08 | Filiale (Brief) |
| K6 | `3495529620439674` | `152962043967` | Di, 2026-12-15 | Di, 2026-12-15 | Packstation (kein Aufdruck: berechnet, von der Packstation angenommen; siehe Einschränkung in DATENPUNKTE.md) |
| K7 | `3516265018199714` | `00340434726501819971` | Do, 2026-12-17 | Do, 2026-12-17 | Packstation (kein Aufdruck: berechnet, mit Stelle 4 = 6 angenommen; Stelle 4 = 5 nicht) |

Maschinenlesbar in [`test_vectors.json`](test_vectors.json), ausführlich mit Sendungsverlauf in [`DATENPUNKTE.md`](DATENPUNKTE.md). Referenzimplementierung in [`decode.py`](decode.py) (`python decode.py` rechnet alle Vektoren nach).

## Belegstatus

- **Belegt (5 von 5 Karten):** Felder 5–15 und 16.
- **Belegt:** Der per Post verschickte Benachrichtigungsbrief (K4, K5) trägt denselben Code mit demselben Aufbau wie die eingeworfene gelbe Karte (K1–K3).
- **Belegt:** Feld 1–3 ist der Tag des **Zustellversuchs**, nicht der erste Abholtag. K2: Versuch Tag 304, abholbereit Tag 306 → Code beginnt mit `304`. K3: Versuch Tag 338, abholbereit Tag 339 → Code beginnt mit `338`. K4 und K5 bestätigen das (Versuch Tag 324 bzw. 341, Abholung laut Brief einen Tag später).
- **Nicht mehr geklärt:** Feld 4 war bei K1–K6 immer `5`. Bei K7 ist eine Packstation mit `6` (und nicht mit `5`) durchgekommen. Feld 4 ist also keine feste Konstante. Sie ist kein Wochentag, aber ihr Wert ist offen.

### Was über Stelle 4 bekannt ist

| Deutung | K1 (Sa → Sa) | K2 (Sa → Mo) | K3 (Fr → Sa) | K4 (Fr → Sa) | K5 (Mo → Di) | Status |
|---|---|---|---|---|---|---|
| Wochentag des Zustellversuchs (Mo=0) | 5 ✓ | 5 ✓ | 4 ✗ | 4 ✗ | 0 ✗ | **widerlegt** durch K3, K4, K5 |
| Wochentag des ersten Abholtags (Mo=0) | 5 ✓ | 0 ✗ | 5 ✓ | 5 ✓ | 1 ✗ | **widerlegt** durch K2, K5 |
| Uhrzeit, Lagerfrist, Art des Abholorts, Karte/Brief | – | – | – | – | – | widerlegt: die Werte unterscheiden sich, die Ziffer nicht |
| Feste Kennziffer `5` | 5 ✓ | 5 ✓ | 5 ✓ | 5 ✓ | 5 ✓ | passt zu allen Karten |

(Spalten: Wochentag Zustellversuch → Wochentag erster Abholtag)

`python hypothesen.py` rechnet diese und weitere Deutungen nach.

**Was offen bleibt:** Alle fünf Karten stammen aus Karlsruhe, aus 2026, und betreffen DHL-Pakete. Ob die `5` wirklich überall gilt oder von Jahr, Region oder Produkt abhängt, zeigt erst eine Karte, die sich in einem dieser Punkte unterscheidet. Bei K2 stammt der erste Abholtag aus dem Sendungsverlauf, nicht vom Kartenaufdruck.
