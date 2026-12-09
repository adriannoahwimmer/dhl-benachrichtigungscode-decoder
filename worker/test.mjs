// Lokaler Test des Workers ohne Cloudflare und ohne DHL:   node worker/test.mjs
//
// Die DHL-Antworten sind nachgebildet. Aufbau nach der öffentlichen Doku der API
// "Shipment Tracking - Unified" (shipments[0].events[] mit timestamp, statusCode,
// status, description). Zeiten und Texte kommen aus den echten Sendungsverläufen
// der Karten in ../test_vectors.json. Gegen die echte API ist das NICHT getestet.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker, { simplify, findAttempt } from "./dhl-track-worker.js";

const ev = (timestamp, statusCode, text) => ({ timestamp, statusCode, status: text, description: text });
const dhl = (id, events) => ({ shipments: [{ id, service: "parcel-de", events: [...events].reverse() }] }); // DHL: neueste zuerst

// Karten aus der Datenbasis. Wo nur die letzten 11 Ziffern gespeichert sind, wird die Nummer mit Nullen aufgefüllt.
const KARTEN = JSON.parse(readFileSync(new URL("../test_vectors.json", import.meta.url), "utf8")).vektoren
  .map((v) => ({ ...v, nr: v.sendungsnummer || v.sendungsnummer_letzte_11.padStart(20, "0") }));

const FIXTURES = Object.fromEntries(KARTEN.map((v) => [
  v.nr,
  // Statuscodes zeigt dhl.de nicht an; hier bewusst neutral, damit der Test nur am Wortlaut hängt.
  dhl(v.nr, v.sendungsverlauf.map((z) => ev(z.zeit + ":00", "transit", z.text))),
]));
// Normal zugestellt, kein Zustellversuch gescheitert
FIXTURES["00340434000000000001"] = dhl("00340434000000000001", [
  ev("2026-12-01T09:00:00", "transit", "Die Sendung wurde in das Zustellfahrzeug geladen."),
  ev("2026-12-01T12:00:00", "delivered", "Die Sendung wurde zugestellt."),
]);

// --- Umgebung nachstellen: Cache + Aufruf bei DHL ---------------------------
const store = new Map();
globalThis.caches = { default: {
  match: async (req) => (store.has(req.url) ? store.get(req.url).clone() : undefined),
  put: async (req, res) => { store.set(req.url, res); },
} };
let dhlCalls = [];
let dhlStatus = null; // gesetzt = DHL antwortet mit diesem Fehlerstatus
globalThis.fetch = async (url, init) => {
  dhlCalls.push({ url: String(url), headers: init.headers });
  if (dhlStatus) return new Response("{}", { status: dhlStatus });
  const nr = new URL(url).searchParams.get("trackingNumber");
  return FIXTURES[nr]
    ? new Response(JSON.stringify(FIXTURES[nr]), { status: 200 })
    : new Response(JSON.stringify({ title: "No result found", status: 404 }), { status: 404 });
};

const ENV = { DHL_API_KEY: "test-key" };
const PAGE = "https://adriannoahwimmer.github.io";
const pending = [];
const ctx = { waitUntil: (p) => pending.push(p) };
async function call(path, { origin = PAGE, method = "GET", env = ENV } = {}) {
  const res = await worker.fetch(new Request("https://worker.example" + path, { method, headers: origin ? { Origin: origin } : {} }), env, ctx);
  await Promise.all(pending.splice(0));
  const text = await res.text();
  return { res, json: text ? JSON.parse(text) : null };
}

// --- Tests -----------------------------------------------------------------
let n = 0;
const ok = (name) => console.log(`  ok  ${++n}. ${name}`);

for (const v of KARTEN) {
  // erwartet: Tag des Zustellversuchs – nicht der Tag, an dem die Sendung abholbereit war oder zurückging
  const { res, json } = await call("/?nr=" + v.nr);
  assert.equal(res.status, 200);
  assert.equal(json.ok, true);
  assert.equal(json.date, v.zustellversuch);
  assert.equal(json.match, "text");
  assert.match(json.event.text, /konnte nicht zugestellt werden/);
  assert.equal(json.event.timestamp.slice(11, 16), v.zustellversuch_uhrzeit);
  assert.equal(json.events.length, v.sendungsverlauf.length);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), PAGE);
  ok(`${v.id} → Zustellversuch ${json.date} ${v.zustellversuch_uhrzeit} (${json.events.length} Verlaufszeilen)`);
}

{ // Aufruf bei DHL: Schlüssel im Header, nicht in der URL; Sprache deutsch
  const c = dhlCalls[0];
  assert.equal(c.headers["DHL-API-Key"], "test-key");
  assert.ok(c.url.startsWith("https://api-eu.dhl.com/track/shipments?"));
  assert.ok(!c.url.includes("test-key"));
  assert.equal(new URL(c.url).searchParams.get("language"), "de");
  ok("DHL-Aufruf: Schlüssel im Header, language=de");
}
{ // Verlauf ist aufsteigend sortiert und enthält nur Zeitpunkt, Datum, Text, Code
  const { json } = await call("/?nr=" + KARTEN[2].nr);
  assert.deepEqual(Object.keys(json.events[0]).sort(), ["code", "date", "text", "timestamp"]);
  assert.ok(json.events[0].timestamp < json.events.at(-1).timestamp);
  ok("Verlauf aufsteigend, nur vier Felder je Zeile");
}
{ // Cache: zweiter Abruf derselben Nummer fragt DHL nicht erneut
  const before = dhlCalls.length;
  const { res, json } = await call("/?nr=0034 0433 8817 8970 5345"); // mit Leerzeichen
  assert.equal(res.headers.get("X-Cache"), "HIT");
  assert.equal(json.date, "2026-10-31");
  assert.equal(dhlCalls.length, before);
  ok("Cache greift, Leerzeichen in der Nummer egal");
}
{ // Kein gescheiterter Zustellversuch → date null, Verlauf trotzdem da
  const { json } = await call("/?nr=00340434000000000001");
  assert.equal(json.ok, true); assert.equal(json.date, null); assert.equal(json.events.length, 2);
  ok("ohne Zustellversuch: date = null, Verlauf geliefert");
}
{ // Nur Statuscode "failure", unbekannter Wortlaut → unsicherer Treffer
  const hit = findAttempt(simplify(dhl("x", [ev("2026-12-07T10:00:00", "failure", "Unbekannter neuer Wortlaut")])));
  assert.equal(hit.match, "statuscode"); assert.equal(hit.event.date, "2026-12-07");
  ok("Fallback über Statuscode als unsicher markiert");
}
{ // Fehlerfälle
  assert.equal((await call("/?nr=123")).res.status, 400);
  assert.equal((await call("/?nr=<script>alert(1)</script>")).res.status, 400);
  assert.equal((await call("/")).res.status, 400);
  assert.equal((await call("/?nr=00340434999999999999")).json.error, "not_found");
  assert.equal((await call("/?nr=00340434000000000002", { env: {} })).json.error, "config");
  assert.equal((await call("/?nr=00340434000000000003", { method: "POST" })).res.status, 405);
  dhlStatus = 429; assert.equal((await call("/?nr=00340434000000000004")).json.error, "rate_limited");
  dhlStatus = 401; assert.equal((await call("/?nr=00340434000000000005")).json.error, "config");
  dhlStatus = 500; assert.equal((await call("/?nr=00340434000000000006")).json.error, "upstream");
  dhlStatus = null;
  ok("Fehlerfälle: ungültige Nummer, unbekannte Sendung, fehlender/falscher Schlüssel, DHL-Limit, DHL-Fehler");
}
{ // CORS: fremde Seite bekommt keine Freigabe, Preflight wird beantwortet
  const foreign = await call("/?nr=00340433881789705345", { origin: "https://evil.example" });
  assert.equal(foreign.res.headers.get("Access-Control-Allow-Origin"), null);
  const pre = await call("/?nr=00340433881789705345", { method: "OPTIONS" });
  assert.equal(pre.res.status, 204);
  assert.equal(pre.res.headers.get("Access-Control-Allow-Origin"), PAGE);
  const custom = await call("/?nr=00340433881789705345", { origin: "http://localhost:8000", env: { ...ENV, ALLOWED_ORIGINS: "http://localhost:8000, " + PAGE } });
  assert.equal(custom.res.headers.get("Access-Control-Allow-Origin"), "http://localhost:8000");
  ok("CORS: nur erlaubte Seiten, ALLOWED_ORIGINS überschreibt den Standard");
}
console.log(`\n${n} Testgruppen bestanden.`);
