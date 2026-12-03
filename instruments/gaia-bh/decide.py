#!/usr/bin/env python3
"""decide.py: the first decider of the Gaia DR4 black-hole audit (corpus/gaia-dr4-bh/PREREG.md; the output contract
is instruments/gaia-bh/SPEC.md). Python standard library, exact rationals (fractions.Fraction) only: no float takes
part in a verdict. It reads the pinned tables under corpus/gaia-dr4-bh/pulls/ and writes
corpus/gaia-dr4-bh/out/decide-py.json. The second decider, decide.js, is written from the rules alone and shares no
code with this file; compare.py puts the two side by side.

usage: python3 -I instruments/gaia-bh/decide.py
MIT"""
import copy
import csv
import json
import os
import re
from fractions import Fraction as Fr

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PULLS = os.path.join(ROOT, "corpus", "gaia-dr4-bh", "pulls")
OUT = os.path.join(ROOT, "corpus", "gaia-dr4-bh", "out", "decide-py.json")
YEAR = Fr(36525, 100)
ASTRO = ("Orbital", "AstroSpectroSB1")
DEC = re.compile(r"^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$")
C, R, U = "CERTIFIED", "REFUTED", "REFUSED"


def num(cell):
    """the exact decimal a cell prints, or None for an empty or non-numeric cell"""
    s = (cell or "").strip()
    return Fr(s) if DEC.match(s) else None


def rat(x):
    return None if x is None else "%d/%d" % (x.numerator, x.denominator)


def sign(x):
    return (x > 0) - (x < 0)


def table(name):
    with open(os.path.join(PULLS, name), newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def f_astro(a0, plx, bias, period):
    """the paper's Eq. 1 with the corrected parallax plx - bias and the period in 365.25-day years"""
    w = plx - bias
    if w == 0 or period == 0:
        return None
    return (a0 / w) ** 3 * (YEAR / period) ** 2


def c1(row):
    if row["solution_type"] not in ASTRO:
        return None
    v = [num(row[k]) for k in ("semi_major_axis", "parallax", "tentative_parallax_bias", "period",
                                 "mass_function_astro_lower", "mass_function_astro_upper")]
    if None in v:
        return {"verdict": U, "f": None}
    f = f_astro(*v[:4])
    if f is None:
        return {"verdict": U, "f": None}
    return {"verdict": C if v[4] <= f <= v[5] else R, "f": rat(f)}


def isqrt_root(f, m1, lower):
    """k/10^6: the largest k with h(k/10^6) <= 0 (lower) or the smallest with h >= 0 (upper), h(M) = M^3 - f (m1 + M)^2;
    h is negative at 0, has one positive root and is increasing beyond it, so integer bisection on k is exact"""
    h = lambda k: Fr(k, 10 ** 6) ** 3 - f * (m1 + Fr(k, 10 ** 6)) ** 2
    hi = 1
    while h(hi) < 0:
        hi *= 2
    lo = 0                      # h(lo) < 0 or root at 0; h(hi) >= 0
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if h(mid) < 0:
            lo = mid
        else:
            hi = mid
    if lower:
        return hi if h(hi) == 0 else lo
    return hi if h(lo) < 0 else lo


def six(k):
    return "%d.%06d" % (k // 10 ** 6, k % 10 ** 6)


def c2_with(row, lo_key, hi_key):
    flo, fhi, m1lo, m1hi, m2 = (num(row[k]) for k in (lo_key, hi_key, "m1_lower", "m1_upper", "m2"))
    if None in (flo, fhi, m1lo, m1hi, m2):
        return {"verdict": U, "sign_low": None, "sign_high": None, "enclosure": None}
    lo = sign(m2 ** 3 - flo * (m1lo + m2) ** 2)
    hi = sign(m2 ** 3 - fhi * (m1hi + m2) ** 2)
    return {"verdict": C if lo >= 0 and hi <= 0 else R, "sign_low": lo, "sign_high": hi,
            "enclosure": [six(isqrt_root(flo, m1lo, True)), six(isqrt_root(fhi, m1hi, False))]}


def c2(row):
    if row["solution_type"] not in ASTRO or row["m2_ref"].strip() != "recomputed":
        return None
    return c2_with(row, "mass_function_astro_lower", "mass_function_astro_upper")


def c2s(row):
    if row["solution_type"] != "AstroSpectroSB1" or row["m2_ref"].strip() != "recomputed":
        return None
    return c2_with(row, "mass_function_spectro_lower", "mass_function_spectro_upper")


def c2x(row):
    if row["solution_type"] != "AstroSpectroSB1":
        return None
    al, au, sl, su = (num(row[k]) for k in ("mass_function_astro_lower", "mass_function_astro_upper",
                                            "mass_function_spectro_lower", "mass_function_spectro_upper"))
    if None in (al, au, sl, su):
        return {"verdict": U, "higher": None}
    if al > su:
        return {"verdict": R, "higher": "astro"}
    if sl > au:
        return {"verdict": R, "higher": "spectro"}
    return {"verdict": C, "higher": None}


def c3(row):
    if row["confidence_level"].strip() != "1":
        return None
    m1, m1lo, m1hi, m2, m2lo, m2hi = (num(row[k]) for k in ("m1", "m1_lower", "m1_upper", "m2", "m2_lower", "m2_upper"))
    s5 = U if None in (m2lo, m2hi) else (C if m2lo > 5 else R if m2hi <= 5 else U)
    s2 = U if None in (m2lo, m2hi, m1lo, m1hi) else (C if m2lo > 2 * m1hi else R if m2hi <= 2 * m1lo else U)
    return {"S5": s5, "S2": s2, "S5_central": None if m2 is None else m2 > 5,
            "S2_central": None if None in (m1, m2) else m2 > 2 * m1}


def c4(rows, spur):
    r1, r2, r3, r4 = [], [], [], []
    for row in rows:
        i, lvl = row["gaia_black_hole_candidate_id"], row["confidence_level"].strip()
        mf = num(row["mass_function_astro"])
        if row["solution_type"] in ASTRO and mf is not None and mf <= 2:
            r1.append(i)
        amp, per = num(spur.get(row["source_id"], {}).get("astro_scanangle_ampl35_over_error")), num(row["period"])
        if lvl in ("1", "2") and amp is not None and per is not None and amp > 5 and per < YEAR:
            r2.append(i)
        ecc = num(row["eccentricity"])
        if row["solution_type"] == "AstroSpectroSB1" and lvl in ("1", "2") and ecc is not None and ecc > Fr(98, 100):
            r3.append(i)
        reason = row["refute_reason"].strip()
        if (lvl == "3" and not reason) or (lvl in ("1", "2") and reason):
            r4.append(i)
    return {k: {"verdict": R if b else C, "breaking": sorted(b)} for k, b in (("R1", r1), ("R2", r2), ("R3", r3), ("R4", r4))}


def c5(rows):
    lv = [sum(1 for r in rows if r["confidence_level"].strip() == k) for k in ("1", "2", "3")]
    by = {}
    for r in rows:
        by.setdefault(r["solution_type"], [0, 0, 0])
        k = r["confidence_level"].strip()
        if k in ("1", "2", "3"):
            by[r["solution_type"]][int(k) - 1] += 1
    hundred = "level2" if lv[1] == 100 else "level3" if lv[2] == 100 else "level2+level3" if lv[1] + lv[2] == 100 else "none"
    return {"K1": {"verdict": C if len(rows) == 126 and lv[0] == 26 else R, "rows": len(rows), "level1": lv[0]},
            "K2": {"verdict": C if lv == [26, 28, 72] else R, "levels": lv, "by_type": by},
            "K3": {"verdict_23": C if lv[0] - 3 == 23 else R, "hundred_equals": hundred}}


def same(a, b):
    x, y = num(a), num(b)
    if x is not None and y is not None:
        return x == y
    return (a or "").strip() == (b or "").strip()


def c6(row, orbit, shared):
    if row["special_solution_flag"].strip() != "false":
        return None
    o = orbit.get((row["source_id"], row["solution_type"]))
    if o is None:
        return {"verdict": U, "differ": []}
    d = sorted(k for k in shared if not same(row[k], o[k]))
    return {"verdict": R if d else C, "differ": d}


def c6a(row, orbit, shared):
    if row["special_solution_flag"].strip() != "false":
        return None
    o = orbit.get((row["source_id"], row["solution_type"]))
    if o is None:
        return {"verdict": U, "differ": [], "only_in_bh": [], "only_in_orbit": []}
    both = [k for k in shared if row[k].strip() and o[k].strip()]
    d = sorted(k for k in both if not same(row[k], o[k]))
    return {"verdict": R if d else C, "differ": d,
            "only_in_bh": sorted(k for k in shared if row[k].strip() and not o[k].strip()),
            "only_in_orbit": sorted(k for k in shared if o[k].strip() and not row[k].strip())}


def decide(rows, orbit, shared, spur):
    out = {"C1": {}, "C2": {}, "C2s": {}, "C2x": {}, "C3": {}, "C6": {}, "C6a": {}}
    for row in rows:
        i = row["gaia_black_hole_candidate_id"]
        for k, fn in (("C1", c1), ("C2", c2), ("C2s", c2s), ("C2x", c2x), ("C3", c3)):
            v = fn(row)
            if v is not None:
                out[k][i] = v
        for k, fn in (("C6", c6), ("C6a", c6a)):
            v = fn(row, orbit, shared)
            if v is not None:
                out[k][i] = v
    out["C4"], out["C5"] = c4(rows, spur), c5(rows)
    return out


def bump_last_digit(cell):
    """one unit added to the last printed digit of a plain decimal cell"""
    s = cell.strip()
    m = re.match(r"^([+-]?\d+)(?:\.(\d*))?$", s)
    if not m:
        raise SystemExit("the planted period is not a plain decimal: " + s)
    d = len(m.group(2) or "")
    return str(Fr(s) + Fr(1, 10 ** d)) if d == 0 else format_decimal(Fr(s) + Fr(1, 10 ** d), d)


def format_decimal(x, d):
    n = x.numerator * 10 ** d // x.denominator
    s = str(abs(n)).rjust(d + 1, "0")
    return ("-" if n < 0 else "") + s[:-d] + "." + s[-d:]


def main():
    rows = table("bh_two_body_orbit.csv")
    nss = table("nss_two_body_orbit.csv") + table("nss_two_body_orbit_supp.csv")
    orbit = {(r["source_id"], r["solution_type"]): r for r in nss}
    shared = [k for k in rows[0] if k in nss[0] and k not in ("source_id", "solution_type")]
    spur = {r["source_id"]: r for r in table("spurious_signal.csv")}
    out = decide(rows, orbit, shared, spur)

    ctl = {}
    f = f_astro(Fr("2.650966648724709"), Fr("2.059665567724631"), Fr("-0.05384551524471551"), Fr("185.4246044954436"))
    ctl["green_BH1"] = C if Fr("7.40835") <= f <= Fr("7.9132733") else R
    live = [r for r in rows if out["C1"].get(r["gaia_black_hole_candidate_id"], {}).get("verdict") in (C, R)]
    n = 0
    for r in live:
        a0 = num(r["semi_major_axis"]) * Fr(9, 10)
        v = [num(r[k]) for k in ("parallax", "tentative_parallax_bias", "period", "mass_function_astro_lower", "mass_function_astro_upper")]
        ff = f_astro(a0, v[0], v[1], v[2])
        n += 0 if v[3] <= ff <= v[4] else 1
    ctl["red_a0"] = {"refuted": n, "of": len(live)}
    live = [r for r in rows if out["C2"].get(r["gaia_black_hole_candidate_id"], {}).get("verdict") in (C, R)]
    n = 0
    for r in live:
        flo, fhi, m1lo, m1hi, m2 = (num(r[k]) for k in ("mass_function_astro_lower", "mass_function_astro_upper", "m1_lower", "m1_upper", "m2"))
        m2 = m2 * Fr(6, 5)
        n += 0 if sign(m2 ** 3 - flo * (m1lo + m2) ** 2) >= 0 and sign(m2 ** 3 - fhi * (m1hi + m2) ** 2) <= 0 else 1
    before = [r for r in live if out["C2"][r["gaia_black_hole_candidate_id"]]["verdict"] == C]
    flipped = 0
    for r in before:
        flo, fhi, m1lo, m1hi, m2 = (num(r[k]) for k in ("mass_function_astro_lower", "mass_function_astro_upper", "m1_lower", "m1_upper", "m2"))
        m2 = m2 * Fr(6, 5)
        flipped += 0 if sign(m2 ** 3 - flo * (m1lo + m2) ** 2) >= 0 and sign(m2 ** 3 - fhi * (m1hi + m2) ** 2) <= 0 else 1
    ctl["red_m2"] = {"refuted": n, "of": len(live), "certified_before": len(before), "flipped": flipped}
    tid = min(r["gaia_black_hole_candidate_id"] for r in rows if r["solution_type"] == "AstroSpectroSB1" and r["confidence_level"].strip() == "1")
    planted = copy.deepcopy(rows)
    for r in planted:
        if r["gaia_black_hole_candidate_id"] == tid:
            r["eccentricity"] = "0.99"
    r3 = c4(planted, spur)["R3"]
    ctl["red_e"] = {"id": tid, "R3": r3["verdict"], "planted_id_breaks": tid in r3["breaking"]}
    pid = min(r["gaia_black_hole_candidate_id"] for r in rows if r["special_solution_flag"].strip() == "false")
    planted = copy.deepcopy(rows)
    for r in planted:
        if r["gaia_black_hole_candidate_id"] == pid:
            r["period"] = bump_last_digit(r["period"])
            ctl["red_period"] = {"id": pid, "C6": c6(r, orbit, shared)["verdict"]}
    out["controls"] = ctl

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write(json.dumps(out, indent=1, sort_keys=True, ensure_ascii=False) + "\n")
    cnt = lambda k, f="verdict": {w: sum(1 for v in out[k].values() if v[f] == w) for w in (C, R, U)}
    print("C1", cnt("C1"), "| C2", cnt("C2"), "| C3 S5", cnt("C3", "S5"), "S2", cnt("C3", "S2"), "| C6", cnt("C6"))
    print("C2s", cnt("C2s"), "| C2x", cnt("C2x"), {i: v["higher"] for i, v in out["C2x"].items() if v["verdict"] == R}, "| C6a", cnt("C6a"))
    print("C4", {k: (v["verdict"], v["breaking"]) for k, v in out["C4"].items()})
    print("C5", json.dumps(out["C5"]))
    print("controls", json.dumps(ctl))


if __name__ == "__main__":
    main()
