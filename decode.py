#!/usr/bin/env python3
"""
DHL / Deutsche Post Benachrichtigungscode — Decoder & Generator
================================================================
Analysiert den 16-stelligen *Benachrichtigungscode* von der gelben
Benachrichtigungskarte ("Information zu Ihrer Sendung").

ACHTUNG: Das ist NICHT der zeitbasierte Abholcode aus der App
(beginnt mit "A", 10-stellig, erneuert sich alle 120 Sekunden).

Aufbau (16 Stellen):
  [1-3]  Tag des Jahres (001-366) des Zustellversuchs — das Datum aus
         "Eine persönliche Zustellung war am … leider nicht möglich".
         NICHT der Tag, ab dem die Sendung abholbereit ist.
  [4]    Feste Kennziffer 5 (bei allen bisher bekannten Karten). Kein
         Wochentag: weder des Zustellversuchs noch des ersten Abholtags
         (siehe DATENPUNKTE.md, hypothesen.py).
  [5-15] die letzten 11 Ziffern der Sendungsnummer
  [16]   Prüfziffer (GS1-/mod-10-Verfahren über Stelle 1-15)

Prüfziffer: Stellen 1-15 von rechts abwechselnd ×1, ×3 gewichten,
summieren, Prüfziffer = (10 - Summe mod 10) mod 10.

Reverse-engineered aus eigenen Benachrichtigungskarten. Keine
Verbindung zu DHL/Deutsche Post. Nur zu Bildungszwecken.
"""
from __future__ import annotations
import datetime as dt
import json
import pathlib

STELLE4_DEFAULT = 5   # bei allen bisher bekannten Karten

def check_digit(body15: str) -> int:
    """GS1-/mod-10-Prüfziffer über 15 Stellen (von rechts ×1,×3)."""
    s = sum(int(c) * (1 if i % 2 == 0 else 3) for i, c in enumerate(reversed(body15)))
    return (10 - s % 10) % 10

def generate(tracking: str, attempt_date: dt.date, stelle4: int = STELLE4_DEFAULT) -> str:
    """Baut den 16-stelligen Code aus Sendungsnummer + Tag des Zustellversuchs."""
    tracking = "".join(ch for ch in tracking if ch.isdigit())
    if len(tracking) < 11:
        raise ValueError("Sendungsnummer braucht mindestens 11 Ziffern.")
    if not 0 <= stelle4 <= 9:
        raise ValueError("Stelle 4 muss eine Ziffer 0-9 sein.")
    doy = f"{attempt_date.timetuple().tm_yday:03d}"
    body = doy + str(stelle4) + tracking[-11:]
    return body + str(check_digit(body))

def decode(code: str) -> dict:
    """Zerlegt einen 16-stelligen Code und prüft die Prüfziffer."""
    code = "".join(ch for ch in code if ch.isdigit())
    if len(code) != 16:
        raise ValueError(f"Code muss 16 Ziffern haben, hat {len(code)}.")
    body, cd = code[:15], int(code[15])
    return {
        "tag_des_jahres": int(code[:3]),
        "stelle4": int(code[3]),
        "sendungsnr_ende_11": code[4:15],
        "pruefziffer": cd,
        "pruefziffer_erwartet": check_digit(body),
        "pruefziffer_ok": cd == check_digit(body),
    }

def load_vectors() -> list[dict]:
    """Testvektoren aus test_vectors.json (reale Karten, Personendaten entfernt)."""
    path = pathlib.Path(__file__).with_name("test_vectors.json")
    return json.loads(path.read_text(encoding="utf-8"))["vektoren"]

def selftest() -> bool:
    """Rechnet jeden Testvektor nach: generate() muss den Karten-Code treffen."""
    ok = True
    for v in load_vectors():
        trk = v.get("sendungsnummer") or v["sendungsnummer_letzte_11"]
        day = dt.date.fromisoformat(v["zustellversuch"])
        got = generate(trk, day, v.get("stelle4", STELLE4_DEFAULT))
        hit = got == v["code"] and decode(v["code"])["pruefziffer_ok"]
        ok &= hit
        print(f"  {'ok  ' if hit else 'FAIL'} {v['code']}  Zustellversuch {day:%d.%m.%Y} "
              f"({v['wochentag_zustellversuch']}), berechnet {got}")
    return ok

if __name__ == "__main__":
    import sys
    if len(sys.argv) == 1:
        print("Selbsttest:")
        good = selftest()
        print("\nNutzung:")
        print("  python decode.py decode 3045817897053451")
        print("  python decode.py gen 00340433881789705345 2026-10-31      # Datum = Tag des Zustellversuchs")
        print("  python decode.py gen 00340433881789705345 2026-10-31 5    # optional: Stelle 4")
        sys.exit(0 if good else 1)
    elif sys.argv[1] == "decode":
        print(json.dumps(decode(sys.argv[2]), ensure_ascii=False, indent=2))
    elif sys.argv[1] == "gen":
        s4 = int(sys.argv[4]) if len(sys.argv) > 4 else STELLE4_DEFAULT
        print(generate(sys.argv[2], dt.date.fromisoformat(sys.argv[3]), s4))
