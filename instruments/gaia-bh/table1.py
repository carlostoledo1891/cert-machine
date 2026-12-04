#!/usr/bin/env python3
"""table1.py: the paper's Table 1 ("Main parameters of the 'solid' BH candidates", arXiv:2612.04279v1) read out of
the pinned HTML into corpus/gaia-dr4-bh/table1.json, one row per black hole, every cell as the string the paper
prints. It interprets nothing: a value such as "0.432275(62)" or "6.03^{+1.54}_{-1.10}" is kept as printed, and the
deciders read the notation by the rule in instruments/gaia-bh/SPEC.md.

The HTML is not kept in this repository (corpus/gaia-dr4-bh/PINS.json holds its sha256). This script refuses a file
that does not hash to the pin.

usage: python3 -I instruments/gaia-bh/table1.py PATH/TO/bh-paper-2612.04279v1.html [--check]
MIT"""
import hashlib
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CORPUS = os.path.join(ROOT, "corpus", "gaia-dr4-bh")
OUT = os.path.join(CORPUS, "table1.json")
COLS = ["name", "source_id", "g_mag", "bp_rp", "abs_g", "metallicity", "parallax_corr", "period", "a0", "eccentricity", "m1", "m2", "type"]


def die(m):
    sys.exit("GAIA-BH TABLE 1 REFUSED: " + m)


def cell(raw):
    """a cell as printed: its math in the TeX the paper carries (alttext), else its text"""
    alt = re.findall(r'<math[^>]*\balttext="([^"]*)"', raw)
    text = re.sub(r"<annotation[^>]*>.*?</annotation>", "", raw, flags=re.S)
    text = re.sub(r"<span[^>]*class=\"[^\"]*ltx_note[^\"]*\".*?</span>\s*</span>\s*</span>", "", text, flags=re.S)
    text = html.unescape(re.sub(r"<[^>]+>", "", text))
    text = re.sub(r"[​⁢⁡\s]+", " ", text).strip()
    return {"tex": html.unescape(" ".join(alt)) if alt else None, "text": text}   # a cell can carry several formulas


def main():
    path = sys.argv[1]
    data = open(path, "rb").read()
    pins = json.load(open(os.path.join(CORPUS, "PINS.json"), encoding="utf-8"))
    pin = [t for t in pins["texts"] if t["id"] == "paper"][0]
    if hashlib.sha256(data).hexdigest() != pin["sha256"]:
        die("the HTML does not hash to the paper's pin in PINS.json")
    s = data.decode("utf-8", "replace")
    cap = s.find("Main parameters of the")
    if cap < 0:
        die("the caption of Table 1 is not in the HTML")
    t0 = s.find("<table", cap)
    t1 = s.find("</table>", t0)
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", s[t0:t1], flags=re.S):
        cells = [cell(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, flags=re.S)]
        if len(cells) < 13 or not re.fullmatch(r"\d{15,20}", cells[1]["text"]):
            continue
        row = {"name": re.match(r"BH\d+", cells[0]["text"]).group(0), "source_id": cells[1]["text"], "type": cells[12]["text"],
               "cells": {k: c["text"] for k, c in zip(COLS, cells)}, "tex": {k: c["tex"] for k, c in zip(COLS, cells)}}
        rows.append(row)
    if len(rows) != 26 or len({r["source_id"] for r in rows}) != 26:
        die("Table 1 did not read as 26 rows with distinct source ids (%d read)" % len(rows))
    rec = {"what": "Table 1 of arXiv:2612.04279v1 as the paper prints it, read from the pinned HTML by instruments/gaia-bh/table1.py; each value is the paper's own string (TeX where the cell is typeset as mathematics)",
           "source": {"url": pin["url"], "sha256": pin["sha256"], "licence": "CC BY 4.0 (the paper)"},
           "columns": COLS,
           "reading": "cells holds each cell's text as rendered (the deciders read these); tex holds the TeX of a cell typeset as mathematics, for reference: one cell (BH1, a0) carries its error outside the formula, so the text is the complete form",
           "rows": rows}
    body = json.dumps(rec, indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        if open(OUT, encoding="utf-8").read() != body:
            die("corpus/gaia-dr4-bh/table1.json is not what the pinned HTML gives")
        print("table1.json re-derived: equal (26 rows)")
        return
    open(OUT, "w", encoding="utf-8").write(body)
    print("corpus/gaia-dr4-bh/table1.json written: %d rows" % len(rows))


if __name__ == "__main__":
    main()
