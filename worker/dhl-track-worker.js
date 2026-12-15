/**
 * Cloudflare Worker: Tag des Zustellversuchs aus der DHL-Sendungsverfolgung holen.
 *
 * Kleiner Proxy vor der offiziellen DHL-API "Shipment Tracking - Unified"
 * (https://developer.dhl.com/api-reference/shipment-tracking). Der Browser-Rechner ruft
 *
 *     GET <worker-url>/?nr=<Sendungsnummer>
 *
 * auf und bekommt zurück, an welchem Tag der Zustellversuch war. Der DHL-API-Schlüssel
 * bleibt als Secret im Worker und landet nie im Browser.
 *
 * Einrichtung: siehe README.md in diesem Ordner.
 *   Secret    DHL_API_KEY       Pflicht  – Schlüssel aus dem DHL Developer Portal
 *   Variable  ALLOWED_ORIGINS   optional – kommagetrennte Liste erlaubter Webseiten
 */

const DHL_API = "https://api-eu.dhl.com/track/shipments";
const DEFAULT_ORIGINS = ["https://adriannoahwimmer.github.io"];
const CACHE_SECONDS = 600; // schont das DHL-Kontingent (250 Abrufe/Tag im Einstiegstarif)

// Verlaufszeilen, die den Zustellversuch markieren. Der Tag dieser Zeile steht im Code.
const ATTEMPT_PATTERNS = [
  /konnte nicht zugestellt werden/i, // belegt für Filiale, Packstation und Brief-Benachrichtigung, siehe DATENPUNKTE.md
  /zustellung nicht möglich/i,       // ältere Formulierung
  /could not be delivered/i,         // englische Fassung
];

/** DHL-Antwort auf das Nötige eindampfen: Zeitpunkt + Text je Verlaufszeile, älteste zuerst. */
export function simplify(data) {
  const shipment = data && Array.isArray(data.shipments) ? data.shipments[0] : null;
  const events = shipment && Array.isArray(shipment.events) ? shipment.events : [];
  return events
    .map((e) => {
      const timestamp = typeof e.timestamp === "string" ? e.timestamp : "";
      return {
        timestamp,
        date: /^\d{4}-\d{2}-\d{2}/.test(timestamp) ? timestamp.slice(0, 10) : null,
        text: String(e.description || e.status || "").slice(0, 400),
        code: typeof e.statusCode === "string" ? e.statusCode : null,
      };
    })
    .filter((e) => e.date)
    .sort((a, b) => (a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0));
}

/**
 * Zustellversuch finden. Zuerst über den Wortlaut; nur wenn der nicht passt,
 * über den DHL-Statuscode "failure" (dann als unsicher markiert).
 */
export function findAttempt(events) {
  for (let i = events.length - 1; i >= 0; i--) {
    if (ATTEMPT_PATTERNS.some((p) => p.test(events[i].text))) return { match: "text", event: events[i] };
  }
  for (let i = events.length - 1; i >= 0; i--) {
    if (events[i].code === "failure") return { match: "statuscode", event: events[i] };
  }
  return null;
}

function corsHeaders(origin, env) {
  const allowed = env && env.ALLOWED_ORIGINS
    ? String(env.ALLOWED_ORIGINS).split(",").map((s) => s.trim()).filter(Boolean)
    : DEFAULT_ORIGINS;
  const headers = { Vary: "Origin" };
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, OPTIONS";
  }
  return headers;
}

const JSON_TYPE = { "Content-Type": "application/json; charset=utf-8" };

function reply(body, status, cors, extra) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
    headers: { ...JSON_TYPE, ...cors, ...(extra || {}) },
  });
}

export default {
  async fetch(request, env, ctx) {
    const cors = corsHeaders(request.headers.get("Origin"), env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return reply({ ok: false, error: "method" }, 405, cors);

    const url = new URL(request.url);
    const nr = (url.searchParams.get("nr") || "").replace(/\s+/g, "").toUpperCase();
    if (!/^[0-9A-Z]{10,39}$/.test(nr)) return reply({ ok: false, error: "bad_number" }, 400, cors);
    if (!env || !env.DHL_API_KEY) return reply({ ok: false, error: "config" }, 500, cors);

    // Gleiche Nummer kurz hintereinander: Antwort aus dem Cache statt erneut bei DHL fragen.
    const cache = caches.default;
    const cacheKey = new Request(url.origin + "/__cache/" + nr);
    const cached = await cache.match(cacheKey);
    if (cached) return reply(await cached.text(), 200, cors, { "X-Cache": "HIT" });

    const query = new URLSearchParams({ trackingNumber: nr, service: "parcel-de", language: "de" });
    let res;
    try {
      res = await fetch(DHL_API + "?" + query, {
        headers: { "DHL-API-Key": env.DHL_API_KEY, Accept: "application/json" },
      });
    } catch (e) {
      return reply({ ok: false, error: "upstream" }, 502, cors);
    }
    if (res.status === 404) return reply({ ok: false, error: "not_found" }, 404, cors);
    if (res.status === 429) return reply({ ok: false, error: "rate_limited" }, 429, cors);
    if (res.status === 401 || res.status === 403) return reply({ ok: false, error: "config" }, 502, cors);
    if (!res.ok) return reply({ ok: false, error: "upstream", status: res.status }, 502, cors);

    let data;
    try {
      data = await res.json();
    } catch (e) {
      return reply({ ok: false, error: "upstream" }, 502, cors);
    }

    const events = simplify(data);
    const hit = findAttempt(events);
    const body = JSON.stringify({
      ok: true,
      nr,
      date: hit ? hit.event.date : null,   // Tag des Zustellversuchs, JJJJ-MM-TT
      match: hit ? hit.match : null,       // "text" = sicher, "statuscode" = bitte prüfen
      event: hit ? hit.event : null,
      events,                              // ganzer Verlauf, falls der Nutzer selbst wählen muss
    });

    ctx.waitUntil(
      cache.put(cacheKey, new Response(body, {
        headers: { ...JSON_TYPE, "Cache-Control": "public, max-age=" + CACHE_SECONDS },
      }))
    );
    return reply(body, 200, cors, { "X-Cache": "MISS" });
  },
};
