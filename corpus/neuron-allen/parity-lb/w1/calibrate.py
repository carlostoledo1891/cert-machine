#!/usr/bin/env python3
"""Calibration C1-C4 and red controls R1-R4 of PREREG-6, run through W1's command line.

Writes each candidate to calib/<id>.json, runs `python3 -I w1.py <file> --all`,
reads W1's exit status (0 accept, 10 reject) as its verdict, and compares
with what PREREG-6 requires.  For a red control it also evaluates the
PREREG's hand-checked point with its own evaluator (written here, not
imported from W1) and says whether W1's point is that point or another
valid failing point.  Every line goes to calib-log.jsonl with a time read
from `date -u` in the same step.  Exit 0 only if every line holds.
"""

import json
import os
import subprocess
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
CAL = os.path.join(HERE, "calib")
LOG = os.path.join(HERE, "calib-log.jsonl")


def utc():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True,
                          text=True, check=True).stdout.strip()


def cand(L, a, c, u, v, d, r):
    return {"L": L, "a": a, "c": c, "u": u, "v": v, "d": d, "r": r}


# P1's circuit G(G(y1+y2-1/2) + y3 - 1/2)
P1 = dict(a=["1", "1", "0"], c="-1/2", u=["0", "0", "1"], v="1", d="-1/2")
# C2 no-noise: h = G((y1+y2+y3-1)/2), out = G(y1+y2+y3 - 2h)
C2N = dict(a=["1/2", "1/2", "1/2"], c="-1/2", u=["1", "1", "1"], v="-2", d="0")
# C2 centred: h = G((y1+y2+y3-3/2)/2), out = G(y1+y2+y3 - 2h - 1/2)
C2C = dict(a=["1/2", "1/2", "1/2"], c="-3/4", u=["1", "1", "1"], v="-2", d="-1/2")
# E1 (L = 2): G(G(y1 - 1/2) + y2 - 1/2)
E1 = dict(a=["1", "0"], c="-1/2", u=["0", "1"], v="1", d="-1/2")
# C4 (L = 2): G(G(y1 - 1/2) + y2 - 1/4)
C4 = dict(a=["1", "0"], c="-1/2", u=["0", "1"], v="1", d="-1/4")
# one gate (L = 2): G(y1 + y2 - 1/2); v = 0 so the first gate is idle
ONE = dict(a=["0", "0"], c="0", u=["1", "1"], v="0", d="-1/2")

LINES = [
    # id, candidate, expected verdict, PREREG hand point (ball, y) for reds
    ("C1a", cand(3, r="1/5", **P1), "accept", None),
    ("C1b", cand(3, r="0", **P1), "accept", None),
    ("C2a", cand(3, r="0", **C2N), "accept", None),
    ("C2b", cand(3, r="1/7", **C2C), "accept", None),
    ("C3a", cand(2, r="1/4", **E1), "accept", None),
    ("C3b", cand(2, r="49/100", **E1), "accept", None),
    ("C4", cand(2, r="1/4", **C4), "accept", None),
    ("R1", cand(3, r="1/100", **C2N), "reject", ("000", ["1/100", "1/100", "1/100"])),
    ("R2", cand(3, r="1/4", **P1), "reject", ("100", ["3/4", "-1/4", "0"])),
    ("R3a", cand(2, r="26/100", **C4), "reject", ("00", ["0", "26/100"])),
    ("R3b", cand(2, r="1/4", **ONE), "reject", ("10", ["3/4", "-1/4"])),
    ("R4", cand(2, r="1/2", **E1), "reject", ("10", ["1/2", "0"])),
]


# an evaluator written here, apart from W1's
def window(t):
    return 1 if F(0) < t <= F(1) else 0


def run_circuit(cd, y):
    a = [F(x) for x in cd["a"]]
    u = [F(x) for x in cd["u"]]
    hidden = window(sum(ai * yi for ai, yi in zip(a, y)) + F(cd["c"]))
    return window(sum(ui * yi for ui, yi in zip(u, y)) + F(cd["v"]) * hidden + F(cd["d"]))


def fails_at(cd, ball, y):
    r = F(cd["r"])
    b = [int(ch) for ch in ball]
    inside = all(abs(yi - bi) <= r for yi, bi in zip(y, b))
    return inside and run_circuit(cd, y) != sum(b) % 2


def main():
    os.makedirs(CAL, exist_ok=True)
    allok = True
    with open(LOG, "a") as log:
        for lid, cd, want, hand in LINES:
            path = os.path.join(CAL, lid + ".json")
            with open(path, "w") as fh:
                json.dump(cd, fh, indent=1)
                fh.write("\n")
            t0 = utc()
            pr = subprocess.run([sys.executable, "-I", os.path.join(HERE, "w1.py"), path, "--all"],
                                capture_output=True, text=True)
            t1 = utc()
            verdict = {0: "accept", 10: "reject"}.get(pr.returncode, "error")
            out = json.loads(pr.stdout) if pr.stdout.strip() else {}
            ok = verdict == want
            line = {"line": lid, "candidate": "calib/%s.json" % lid, "expected": want,
                    "w1_exit": pr.returncode, "w1_verdict": verdict, "started_utc": t0,
                    "finished_utc": t1}
            if verdict == "accept":
                line["systems_infeasible_with_verified_certificate"] = out.get(
                    "infeasible_with_verified_certificate")
                line["systems"] = out.get("systems")
            if verdict == "reject":
                fsys = out["failing_system"]
                line["w1_failing_system"] = fsys["system"]
                line["w1_point"] = {"ball": fsys["ball"], "y": fsys["y"], "h": fsys["h"],
                                    "ell": fsys["ell"], "output": fsys["output"]}
                line["w1_feasible_systems"] = [s["system"] for s in out.get("feasible_systems", [])]
                wy = [F(t) for t in fsys["y"]]
                own_check = fails_at(cd, fsys["ball"], wy)
                line["w1_point_fails_by_calibrate_evaluator"] = own_check
                ok = ok and own_check
            if hand is not None:
                hb, hy = hand
                hyF = [F(t) for t in hy]
                hand_fails = fails_at(cd, hb, hyF)
                line["prereg_point"] = {"ball": hb, "y": hy, "fails_by_calibrate_evaluator": hand_fails}
                ok = ok and hand_fails
                if verdict == "reject":
                    same = (fsys["ball"] == hb and [F(t) for t in fsys["y"]] == hyF)
                    line["match"] = ("the PREREG's hand-checked point" if same
                                     else "another valid failing point")
            if verdict == "error":
                line["w1_error"] = out.get("error", pr.stderr[-500:])
            line["holds"] = ok
            allok = allok and ok
            log.write(json.dumps(line) + "\n")
            print("%-4s expected %-6s W1 %-6s %s%s" % (
                lid, want, verdict, "HOLDS" if ok else "FAILS",
                ("  [" + line.get("match", "") + "; W1 point ball %s y=(%s)]" % (
                    line["w1_point"]["ball"], ", ".join(line["w1_point"]["y"]))) if verdict == "reject" else ""))
        t = utc()
        log.write(json.dumps({"summary": "calibration C1-C4, R1-R4", "all_hold": allok,
                              "finished_utc": t}) + "\n")
    print("ALL HOLD" if allok else "CALIBRATION FAILED")
    return 0 if allok else 1


if __name__ == "__main__":
    sys.exit(main())
