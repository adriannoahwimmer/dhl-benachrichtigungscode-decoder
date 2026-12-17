# To-do

Stand: 15.12.2026. Was offen ist, getrennt nach dem, was einen Rechner braucht, und dem, was unterwegs geht.

## Am Rechner (geht nicht am Handy)

### Automatische Datumsabfrage einschalten

Der Worker ist fertig, aber noch nicht eingerichtet. Solange `TRACK_API` in `index.html` leer ist, trägt man das Datum von Hand ein. Schritt-für-Schritt-Anleitung: [`worker/README.md`](worker/README.md).

- [ ] DHL-API-Schlüssel holen: auf <https://developer.dhl.com> registrieren, App anlegen, API „Shipment Tracking – Unified" auswählen, Schlüssel kopieren
- [ ] Cloudflare-Worker anlegen und den Inhalt von [`worker/dhl-track-worker.js`](worker/dhl-track-worker.js) einfügen (oder im Ordner `worker/`: `npx wrangler deploy`)
- [ ] DHL-Schlüssel im Worker als Secret `DHL_API_KEY` hinterlegen
- [ ] **Erster echter Test:** `https://<worker>.workers.dev/?nr=00340433881789705345` im Browser öffnen. Erwartet: `"ok": true` und `"date": "2026-10-31"`. Der Worker ist bisher nur gegen nachgebaute DHL-Antworten getestet — kommt etwas anderes zurück, die Antwort aufheben und den Worker anpassen. Hinweis: DHL hält Sendungsdaten nur begrenzt vor; ist die Sendung nicht mehr abrufbar, mit einer aktuellen Nummer testen.
- [ ] Worker-URL in [`index.html`](index.html) eintragen (`var TRACK_API="https://…workers.dev/";`) und pushen
- [ ] Im Rechner prüfen: nur die Sendungsnummer tippen → Datum und Code erscheinen von selbst
- [ ] Wenn alles läuft: den Hinweis „noch nicht gegen die echte DHL-API gelaufen" in `worker/README.md` streichen

## Geht auch am Handy

- [ ] Nach diesem Update den [Rechner auf GitHub Pages](https://adriannoahwimmer.github.io/dhl-benachrichtigungscode-decoder/) öffnen und K3 nachrechnen: Sendungsnummer mit Endziffern `19136881376`, Zustellversuch 04.12.2026 → `3385 1913 6881 3766`
- [ ] Bei jeder neuen Karte: Foto der Karte (Strichcode scharf) und Screenshots des ganzen Sendungsverlaufs machen

## Datenpunkte sammeln

Was pro Karte gebraucht wird, steht in [`DATENPUNKTE.md`](DATENPUNKTE.md#neue-karte-eintragen).

- [ ] Karte aus einer **anderen Stadt/Region** (Freunde, Familie)
- [ ] Karte aus einem **anderen Jahr** (ab Januar 2027 oder eine alte, aufgehobene)
- [ ] Karte für einen **Brief oder ein Einschreiben** statt für ein Paket
- [x] Eine **per Post nachgeschickte** Benachrichtigung — erledigt mit K4 und K5 (Brief): gleicher Code-Aufbau, gleicher Strichcode-Typ
- [ ] Eine **digitale Zustellbenachrichtigung** (E-Mail/App) — steht darin derselbe 16-stellige Code?
- [ ] K1: Originalfoto heraussuchen → Kennung unten rechts notieren und Strichcode auslesen (Vergleich mit K3)
- [ ] K2: Kartenfoto, falls noch vorhanden → Aufdruck „Ab …" bestätigt den ersten Abholtag (bisher nur aus dem Sendungsverlauf)

## Offene Fragen

- **Stelle 4:** Bei allen fünf Karten `5`. Gilt das auch außerhalb von Karlsruhe, 2026 und DHL-Paketen? Klärt sich über die Datenpunkte oben.
- **Stelle 4 nicht fest:** K7 (Stelle 4 = 6) wurde angenommen, Stelle 4 = 5 nicht. Ursache offen. Gegentest mit weiteren Sendungen: Absender, Region, Produkt notieren.
- **Strichcode am Gerät:** Einmal erprobt (K6): Die Packstation hat den großen, scharfen Strichcode vom Handybildschirm angenommen, den kleinen aus der alten Rechner-Version nicht. Offen: Filial-Scanner, und ein Versuch, bei dem nur **ein** Strichcode auf dem Bildschirm ist (bei K6 waren zwei Kandidaten sichtbar).
- **12-stellige Sendungsnummern:** K6 (12 Ziffern) passt zur Regel „letzte 11 Ziffern“ — sofern die Packstation Kandidat 1 gelesen hat.
- **Sendungsnummern mit Buchstaben** (16-stellig, beginnen mit `JJD`): Welche Zeichen dann als „letzte 11 Ziffern" in den Code eingehen, ist ungeprüft. Alle bisherigen Karten haben 20-stellige, rein numerische Nummern.

## Neue Datenpunkte einarbeiten

1. Eintrag in [`test_vectors.json`](test_vectors.json) ergänzen (Felder wie bei K1–K5).
2. `python decode.py`, `python hypothesen.py` und `node worker/test.mjs` laufen lassen.
3. Karte in [`DATENPUNKTE.md`](DATENPUNKTE.md) beschreiben; wenn sich am Aufbau etwas ändert, auch [`ALGORITHM.md`](ALGORITHM.md), [`README.md`](README.md) und den Rechner anpassen.
