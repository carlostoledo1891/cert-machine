#!/usr/bin/env python3
"""record.py: the record of the Gaia DR4 black-hole audit, certs/gaia-dr4-bh.json (rules:
corpus/gaia-dr4-bh/PREREG.md). It decides nothing. It refuses unless the two deciders' outputs are equal value by
value, re-hashes every pinned table against pulls/INDEX.json, and then writes, per check, the counts and every row
that is not CERTIFIED with the printed numbers that say why. A page reads this file and nothing else.

usage: python3 -I instruments/gaia-bh/record.py [--check]      (--check: re-derive and compare, write nothing)
MIT"""
import csv
import hashlib
import json
import os
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CORPUS = os.path.join(ROOT, "corpus", "gaia-dr4-bh")
OUT = os.path.join(ROOT, "certs", "gaia-dr4-bh.json")
C, R, U = "CERTIFIED", "REFUTED", "REFUSED"


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def rel(path):
    return os.path.relpath(path, ROOT)


def die(msg):
    sys.exit("GAIA-BH RECORD REFUSED: " + msg)


def count(block, field="verdict"):
    return {w: sum(1 for v in block.values() if v[field] == w) for w in (C, R, U)}


def main():
    py = json.load(open(os.path.join(CORPUS, "out", "decide-py.json"), encoding="utf-8"))
    js = json.load(open(os.path.join(CORPUS, "out", "decide-js.json"), encoding="utf-8"))
    if py != js:
        die("the two deciders' outputs differ: run instruments/gaia-bh/compare.py")
    index = json.load(open(os.path.join(CORPUS, "pulls", "INDEX.json"), encoding="utf-8"))
    for name, e in index.items():
        if sha(os.path.join(CORPUS, "pulls", name + ".csv")) != e["sha256"]:
            die("pulls/%s.csv no longer hashes to pulls/INDEX.json" % name)
    pins = json.load(open(os.path.join(CORPUS, "PINS.json"), encoding="utf-8"))
    rows = {r["gaia_black_hole_candidate_id"]: r for r in csv.DictReader(open(os.path.join(CORPUS, "pulls", "bh_two_body_orbit.csv"), newline="", encoding="utf-8"))}
    ctl = py["controls"]
    if not (ctl["green_BH1"] == C and ctl["red_e"]["planted_id_breaks"] and ctl["red_period"]["C6"] == R
            and ctl["red_a0"]["refuted"] > 0 and ctl["red_m2"]["flipped"] > 0 and ctl["red_table1"]["period_central"] == R):
        die("a control did not behave: " + json.dumps(ctl))

    def who(i):
        r = rows[i]
        return {"id": i, "name": r["gaia_black_hole_name"] or None, "source_id": r["source_id"],
                "level": int(r["confidence_level"]), "solution_type": r["solution_type"],
                "refute_reason": r["refute_reason"] or None}

    def printed(i, keys):
        return {k: (rows[i][k] if rows[i][k] != "" else None) for k in keys}

    MF = ("mass_function_astro", "mass_function_astro_lower", "mass_function_astro_upper")
    MS = ("mass_function_spectro", "mass_function_spectro_lower", "mass_function_spectro_upper")
    M = ("m1", "m1_lower", "m1_upper", "m2", "m2_lower", "m2_upper")
    levels = py["C5"]["K2"]["levels"]
    checks = {
        "C1": {"what": "the printed astrometric mass function against the paper's Eq. 1, (a0 / corrected parallax)^3 / P^2, computed exactly from the row's printed orbit",
               "counts": count(py["C1"]), "rows_decided": len(py["C1"]),
               "not_certified": [dict(who(i), verdict=v["verdict"]) for i, v in sorted(py["C1"].items()) if v["verdict"] != C]},
        "C2": {"what": "the printed mass of the dark companion against the enclosure that the row's astrometric mass function and luminous mass give when the companion emits no light",
               "counts": count(py["C2"]), "rows_decided": len(py["C2"]),
               "by_solution_type": {t: count({i: v for i, v in py["C2"].items() if rows[i]["solution_type"] == t}) for t in ("Orbital", "AstroSpectroSB1")},
               "not_certified": [dict(who(i), verdict=v["verdict"], side=("below" if v["sign_low"] < 0 else "above"), enclosure=v["enclosure"],
                                      printed=printed(i, M + MF)) for i, v in sorted(py["C2"].items()) if v["verdict"] != C]},
        "C2s": {"what": "the same, with the row's spectroscopic mass function (inclination taken out) in place of the astrometric one; the combined-orbit rows only (amendment A1)",
                "counts": count(py["C2s"]), "rows_decided": len(py["C2s"]),
                "rows": [dict(who(i), verdict=v["verdict"], enclosure=v["enclosure"], enclosure_astro=py["C2"][i]["enclosure"], printed=printed(i, ("m2",)))
                         for i, v in sorted(py["C2s"].items())]},
        "C2x": {"what": "the two printed mass functions of a combined-orbit row, which stand for the same quantity when the companion is dark: do their printed 16th-to-84th-percentile intervals share a point (amendment A1)",
                "counts": count(py["C2x"]), "rows_decided": len(py["C2x"]),
                "by_level": {str(k): count({i: v for i, v in py["C2x"].items() if rows[i]["confidence_level"] == str(k)}) for k in (1, 2, 3)},
                "not_certified": [dict(who(i), verdict=v["verdict"], higher=v["higher"], printed=printed(i, MF + MS))
                                  for i, v in sorted(py["C2x"].items()) if v["verdict"] != C]},
        "C3": {"what": "the abstract's sentence on the solid black holes, 'masses higher than 5 Msun and more than twice the mass of the luminous star', over each row's printed bounds",
               "rows_decided": len(py["C3"]), "S5": count(py["C3"], "S5"), "S2": count(py["C3"], "S2"),
               "central_true": {"S5": sum(1 for v in py["C3"].values() if v["S5_central"]), "S2": sum(1 for v in py["C3"].values() if v["S2_central"])},
               "not_certified": [dict(who(i), S5=v["S5"], S2=v["S2"], printed=printed(i, M)) for i, v in sorted(py["C3"].items()) if v["S5"] != C or v["S2"] != C]},
        "C4": {"what": "four rules the paper states, against the archive's confidence levels",
               "rules": {
                   "R1": dict(py["C4"]["R1"], what="every row with an astrometric mass function prints one above 2 Msun (the paper's selection)"),
                   "R2": dict(py["C4"]["R2"], what="no solid or uncertain row has a scan-angle signal above 5 together with a period under a year (the paper flags those as unreliable)"),
                   "R3": dict(py["C4"]["R3"], what="no solid or uncertain combined-orbit row has an eccentricity above 0.98 (the paper: 'The eccentricity of two sources was higher than 0.98, and they were classified as unreliable')",
                              rows=[dict(who(i), printed=printed(i, ("eccentricity", "eccentricity_error"))) for i in py["C4"]["R3"]["breaking"]]),
                   "R4": dict(py["C4"]["R4"], what="every refuted or unreliable row prints a reason, and no other row does")}},
        "C5": {"what": "the counts of the paper and of ESA's story page against the archive",
               "K1": dict(py["C5"]["K1"], what="126 rows, 26 of them solid", paper={"rows": 126, "solid": 26}),
               "K2": dict(py["C5"]["K2"], what="solid / uncertain / refuted or unreliable", paper=[26, 28, 72], archive=levels,
                          paper_parts={"astrometric": {"solid": 21, "uncertain": 17, "refuted_or_unreliable": 65},
                                       "radial_velocity": {"solid": 1, "uncertain": 2, "refuted_or_unreliable": 5},
                                       "combined": {"solid": 4, "uncertain": 9, "refuted_or_unreliable": 2}}),
               "K3": dict(py["C5"]["K3"], what="ESA's page: 23 new black holes; 100 candidates from binaries",
                          new_black_holes={"esa": 23, "archive_solid_minus_three_known": levels[0] - 3},
                          candidates={"esa": 100, "archive_uncertain": levels[1], "archive_refuted_or_unreliable": levels[2]})},
        "C6": {"what": "the orbit fields a row shares with the orbit tables, as first written: every shared column", "counts": count(py["C6"]), "rows_decided": len(py["C6"]),
               "note": "superseded by C6a for the page: the seven REFUTED rows differ only in columns that one of the two tables leaves empty"},
        "C6a": {"what": "the same, on the columns both tables print (amendment A1)", "counts": count(py["C6a"]), "rows_decided": len(py["C6a"]),
                "rows_with_columns_one_table_leaves_empty": sum(1 for v in py["C6a"].values() if v["only_in_bh"] or v["only_in_orbit"])},
    }
    table1 = {t["name"]: t for t in json.load(open(os.path.join(CORPUS, "table1.json"), encoding="utf-8"))["rows"]}
    ARCH = {"parallax_corr": ("parallax", "tentative_parallax_bias", "parallax_error"), "period": ("period", "period_error"),
            "a0": ("semi_major_axis", "semi_major_axis_error"), "eccentricity": ("eccentricity", "eccentricity_error"),
            "m1": ("m1", "m1_lower", "m1_upper"), "m2": ("m2", "m2_lower", "m2_upper")}
    c7, tally, misses = py["C7"], {}, []
    for name in sorted(c7, key=lambda n: int(n[2:])):
        v = c7[name]
        for q in ARCH:
            for k, w in v[q].items():
                if k == "error_with_7uas":
                    continue
                tally.setdefault(k, {C: 0, R: 0, U: 0})[w] += 1
                if w != C:
                    misses.append({"name": "Gaia-" + name, "id": v["id"], "quantity": q, "part": k, "verdict": w,
                                   "table": table1[name]["cells"][q], "archive": printed(v["id"], ARCH[q]),
                                   "improved_orbit": rows[v["id"]]["special_solution_flag"].strip() == "true"})
    checks["C7"] = {"what": "the paper's Table 1 against the archive, each printed value at the digits the table prints (amendment A2)",
                    "rows_decided": len(c7), "values_decided": sum(sum(t.values()) for t in tally.values()), "counts": tally,
                    "not_certified": misses,
                    "rows_with_a_miss": sorted({m["name"] for m in misses}, key=lambda n: int(n[7:])),
                    "type": {w: sum(1 for v in c7.values() if v["type"]["verdict"] == w) for w in (C, R, U)},
                    "names_match": sum(1 for v in c7.values() if v["name_matches"]),
                    "parallax_error": {"agrees_as_printed": sum(1 for v in c7.values() if v["parallax_corr"]["error"] == C),
                                       "agrees_with_the_bias_term_added": sum(1 for v in c7.values() if v["parallax_corr"]["error_with_7uas"])},
                    "tolerance": "half a unit of the last printed digit for a value or a symmetric error; one unit for a lower or upper error"}
    rec = {
        "what": "the Gaia DR4 black-hole audit: the 126 rows of gaiadr4.bh_two_body_orbit, the paper arXiv:2612.04279v1 (its rules, counts and Table 1) and ESA's story page, decided for the agreement of their printed numbers. It does not decide whether any object is a black hole.",
        "claim_maker": "Gaia Collaboration (ESA/Gaia/DPAC)",
        "rules": {"file": rel(os.path.join(CORPUS, "PREREG.md")), "sha256": sha(os.path.join(CORPUS, "PREREG.md")), "amendments": ["A1", "A2"]},
        "inputs": {"tables": {k: {"rows": v["rows"], "fetched_utc": v["fetched_utc"], "sha256": v["sha256"]} for k, v in sorted(index.items())},
                   "texts": [{k: t[k] for k in ("id", "url", "fetched_utc", "sha256")} for t in pins["texts"]],
                   "licence": "CC BY-NC 3.0 IGO (corpus/gaia-dr4-bh/LICENSE.md)"},
        "deciders": {"python": {"file": "instruments/gaia-bh/decide.py", "sha256": sha(os.path.join(ROOT, "instruments", "gaia-bh", "decide.py"))},
                     "javascript": {"file": "instruments/gaia-bh/decide.js", "sha256": sha(os.path.join(ROOT, "instruments", "gaia-bh", "decide.js"))},
                     "outputs_equal": True,
                     "output_sha256": {"python": sha(os.path.join(CORPUS, "out", "decide-py.json")), "javascript": sha(os.path.join(CORPUS, "out", "decide-js.json"))}},
        "readings": {"numbers": "the exact decimal printed, as a rational", "year_days": "365.25", "corrected_parallax": "parallax - tentative_parallax_bias",
                     "printed_bounds": "16th and 84th percentiles, as the documentation states"},
        "rows": {"total": len(rows), "by_level": {"solid": levels[0], "uncertain": levels[1], "refuted_or_unreliable": levels[2]},
                 "by_solution_type": py["C5"]["K2"]["by_type"]},
        "checks": checks,
        "controls": ctl,
        "verdict_words": [C, R, U],
    }
    body = json.dumps(rec, indent=1, ensure_ascii=False, sort_keys=False)
    if "--check" in sys.argv:
        old = json.load(open(OUT, encoding="utf-8"))
        old.pop("generated_utc", None)
        if old != json.loads(body):
            die("certs/gaia-dr4-bh.json is not what its sources give: run record.py")
        print("certs/gaia-dr4-bh.json re-derived: equal")
        return
    rec = dict({"what": rec["what"], "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, **{k: v for k, v in rec.items() if k != "what"})
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(json.dumps(rec, indent=1, ensure_ascii=False) + "\n")
    print("certs/gaia-dr4-bh.json written:", {k: (v.get("counts") or "") for k, v in checks.items() if "counts" in v})


if __name__ == "__main__":
    main()
