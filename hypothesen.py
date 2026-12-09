#!/usr/bin/env python3
"""
Stelle 4 des Benachrichtigungscodes: Deutungen gegen alle Karten prüfen.

Liest test_vectors.json und rechnet für jede Karte nach, welche Ziffer eine
Deutung an Stelle 4 vorhersagt. Eine einzige Abweichung widerlegt die Deutung.
Nach jeder neuen Karte einfach erneut ausführen:

    python hypothesen.py
"""
from __future__ import annotations
import datetime as dt
import json
import pathlib


def tag(v: dict, feld: str) -> dt.date | None:
    return dt.date.fromisoformat(v[feld]) if v.get(feld) else None


def wochentag(feld: str, basis: str):
    """Wochentag eines Datumsfelds in drei gängigen Zählweisen."""
    def f(v: dict) -> int | None:
        d = tag(v, feld)
        if d is None:
            return None
        return {"Mo=0": d.weekday(), "Mo=1": d.isoweekday(), "So=0": d.isoweekday() % 7}[basis]
    return f


def tage_bis_abholung(v: dict) -> int | None:
    a, z = tag(v, "abholung_ab"), tag(v, "zustellversuch")
    return (a - z).days if a and z else None


def stunde_letzte_ziffer(v: dict) -> int | None:
    t = v.get("zustellversuch_uhrzeit")
    return int(t[:2]) % 10 if t else None


def lagerfrist_zahl(v: dict) -> int | None:
    ziffern = "".join(c for c in v.get("lagerfrist", "") if c.isdigit())
    return int(ziffern) % 10 if ziffern else None


HYPOTHESEN = [
    ("feste Ziffer 5", lambda v: 5),
    ("Wochentag Zustellversuch (Mo=0)", wochentag("zustellversuch", "Mo=0")),
    ("Wochentag Zustellversuch (Mo=1)", wochentag("zustellversuch", "Mo=1")),
    ("Wochentag Zustellversuch (So=0)", wochentag("zustellversuch", "So=0")),
    ("Wochentag erster Abholtag (Mo=0)", wochentag("abholung_ab", "Mo=0")),
    ("Wochentag erster Abholtag (Mo=1)", wochentag("abholung_ab", "Mo=1")),
    ("Wochentag erster Abholtag (So=0)", wochentag("abholung_ab", "So=0")),
    ("Tage bis zum ersten Abholtag", tage_bis_abholung),
    ("Stunde des Zustellversuchs (letzte Ziffer)", stunde_letzte_ziffer),
    ("Lagerfrist in Tagen", lagerfrist_zahl),
]


def main() -> None:
    vektoren = json.loads(
        pathlib.Path(__file__).with_name("test_vectors.json").read_text(encoding="utf-8")
    )["vektoren"]
    ids = [v.get("id", f"#{i + 1}") for i, v in enumerate(vektoren)]
    breite = max(len(name) for name, _ in HYPOTHESEN)

    print("Stelle 4 auf den Karten:  " + "  ".join(f"{i}={v['code'][3]}" for i, v in zip(ids, vektoren)))
    print()
    print(f"{'Deutung':<{breite}}  " + "  ".join(f"{i:<5}" for i in ids) + "  Ergebnis")
    for name, regel in HYPOTHESEN:
        zellen, widerlegt, offen = [], [], []
        for i, v in zip(ids, vektoren):
            soll, ist = regel(v), int(v["code"][3])
            if soll is None:
                zellen.append("?"); offen.append(i)
            elif soll == ist:
                zellen.append(f"{soll} ok")
            else:
                zellen.append(f"{soll} ✗"); widerlegt.append(i)
        if widerlegt:
            ergebnis = "widerlegt durch " + ", ".join(widerlegt)
        elif offen:
            ergebnis = "passt, aber ohne Daten für " + ", ".join(offen)
        else:
            ergebnis = "passt zu allen Karten"
        print(f"{name:<{breite}}  " + "  ".join(f"{z:<5}" for z in zellen) + f"  {ergebnis}")


if __name__ == "__main__":
    main()
