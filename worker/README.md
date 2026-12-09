# Worker: Tag des Zustellversuchs automatisch holen

Der Browser-Rechner braucht zwei Eingaben: Sendungsnummer und Tag des Zustellversuchs. Mit diesem Cloudflare-Worker holt er den Tag selbst aus der DHL-Sendungsverfolgung — man tippt nur noch die Sendungsnummer ein.

**Warum ein Worker?** Die offizielle DHL-API „Shipment Tracking – Unified" verlangt einen API-Schlüssel. Der darf nicht in einer öffentlichen Webseite stehen, sonst kann ihn jeder kopieren. Der Worker hält den Schlüssel als Secret und reicht nur das Ergebnis weiter.

> **Stand:** Lokal getestet mit nachgebildeten DHL-Antworten (`node worker/test.mjs`). Gegen die echte DHL-API ist der Worker **noch nicht gelaufen** — der erste echte Abruf nach der Einrichtung ist der eigentliche Test.

## Einrichtung (einmalig)

Menünamen bei DHL und Cloudflare können leicht abweichen.

1. **DHL-API-Schlüssel holen** (kostenlos)
   - Auf <https://developer.dhl.com> registrieren und anmelden.
   - Eine App anlegen und dabei die API **„Shipment Tracking – Unified"** auswählen.
   - Den API-Schlüssel der App kopieren (dort „API Key" bzw. „Consumer Key").

2. **Worker anlegen** (kostenloses Cloudflare-Konto reicht)
   - Im Cloudflare-Dashboard unter „Workers & Pages" einen neuen Worker erstellen, z. B. mit dem Namen `dhl-zustellversuch`.
   - Im Code-Editor den Beispielcode durch den Inhalt von [`dhl-track-worker.js`](dhl-track-worker.js) ersetzen und bereitstellen.
   - Alternativ per Kommandozeile in diesem Ordner: `npx wrangler deploy`

3. **Schlüssel als Secret hinterlegen**
   - In den Einstellungen des Workers unter „Variables and Secrets" ein **Secret** namens `DHL_API_KEY` mit dem DHL-Schlüssel anlegen.
   - Alternativ: `npx wrangler secret put DHL_API_KEY`

4. **Testen:** Im Browser `https://<dein-worker>.workers.dev/?nr=<Sendungsnummer>` öffnen. Erwartet wird JSON mit `"ok": true` und einem `"date"`.

5. **Im Rechner eintragen:** In [`index.html`](../index.html) die Zeile `var TRACK_API="";` mit der Worker-URL füllen, z. B. `var TRACK_API="https://dhl-zustellversuch.<konto>.workers.dev/";`. Solange sie leer ist, bleibt die Funktion unsichtbar und der Rechner arbeitet wie bisher.

## Antwort des Workers

`GET /?nr=<Sendungsnummer>`

```json
{
  "ok": true,
  "nr": "0034…",
  "date": "2026-12-04",
  "match": "text",
  "event": { "timestamp": "2026-12-04T15:01:00", "date": "2026-12-04", "text": "Die Sendung konnte nicht zugestellt werden …", "code": "failure" },
  "events": [ … ganzer Verlauf, älteste Zeile zuerst … ]
}
```

- `date` ist der Tag der Verlaufszeile **„… konnte nicht zugestellt werden …"** — der Tag, der im Benachrichtigungscode steht (siehe [`DATENPUNKTE.md`](../DATENPUNKTE.md)).
- `match: "text"` heißt: über den Wortlaut gefunden. `match: "statuscode"` heißt: Wortlaut unbekannt, nur der DHL-Statuscode passte — der Rechner zeigt das als „bitte prüfen".
- `date: null` heißt: kein gescheiterter Zustellversuch im Verlauf. Der Rechner zeigt dann den Verlauf zum Antippen.
- Fehler: `bad_number` (400), `not_found` (404), `rate_limited` (429), `config` (Schlüssel fehlt oder falsch), `upstream` (DHL nicht erreichbar).

## Grenzen

- **Kontingent:** Der Einstiegstarif der DHL-API erlaubt 250 Abrufe pro Tag und höchstens einen Abruf alle 5 Sekunden. Der Worker merkt sich jede Antwort 10 Minuten, damit dieselbe Nummer nicht mehrfach zählt.
- **Zugriff:** Browser lassen nur Aufrufe von `https://adriannoahwimmer.github.io` zu (CORS). Wer die Worker-URL kennt, kann sie trotzdem direkt aufrufen und Kontingent verbrauchen; an den Schlüssel kommt er dabei nicht. Andere erlaubte Seiten lassen sich über die Variable `ALLOWED_ORIGINS` (kommagetrennt) setzen.
- **Daten:** Der Worker gibt nur Zeitpunkte und Statustexte weiter. Er schickt keine Postleitzahl an DHL, bekommt also auch keine Empfängerdaten zurück.
- **Hinweis für Nutzer:** Mit aktivem Worker verlässt die Sendungsnummer den Browser (an den Worker und von dort an DHL). Der Rechner weist im Eingabefeld darauf hin.

## Test

```bash
node worker/test.mjs
```

Prüft den Worker gegen die Sendungsverläufe der Karten K1–K3: Er muss jeweils den Tag des Zustellversuchs liefern und nicht den Tag, an dem die Sendung abholbereit war.
