#!/usr/bin/env python3
# read_a2.py -- method A of corpus/neuron-allen/lane2.plan.json, the second record of the neuron-allen lane
# (certs/neuron-allen-2.json), which adds HOL4, the second prover the PREREG names for Step 1 (b) and (c).
#
# It decides nothing new. It runs read_a.py unchanged (method A of the first record: decider A's red controls live,
# decider A's results, the Lean build and the nanoda kernel's line) and adds one block, "hol4", read from the logs
# of instruments/neuron-allen/hol4/run.sh in hol4/check: the HOL4 sources re-hashed against check/SHA256SUMS, the
# exit of the clean build, the tag of every theorem as tagcheck.sml printed it, the statements tagcheck.sml held to
# their written form, the three red controls, and the calibration on model 573430216 (HOL4's theta*G, read from
# glif1calibScript.sml, set beside decider A's exact rheobase for that model). HOL4 is not run here.
# Method B (read_b2.mjs, Node.js) reads the same logs apart. Written 2026-12-10 by Claude (the AI model). MIT.
import hashlib, json, os, re, subprocess, sys
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HOL = os.path.join(ROOT, "instruments", "neuron-allen", "hol4")
CHECK = os.path.join(HOL, "check")
CALIB_MODEL = 573430216
NAMED = ["glif1.glif_rheobase", "glif1.glif_spike_gap", "glif1.glif_spike_gap_time", "glif1.glif_isi_exact",
         "glif1rat.glif_rheobase_rat", "glif1rat.glif_spike_gap_rat", "glif1rat.glif_spike_gap_time_rat",
         "glif1calib.m573430216_hyp", "glif1calib.m573430216_rheobase", "glif1calib.m573430216_isi_100nA",
         "glif1calib.glif_rheobase_ge_false", "glif1calib.glif_spike_gap_plus2_false"]


def text(name):
    with open(os.path.join(CHECK, name), encoding="utf-8") as f:
        return f.read()


def last_int(t, prefix):
    v = None
    for line in t.splitlines():
        if line.startswith(prefix):
            v = int(line[len(prefix):].split()[0])
    return v


def hol4(perModel):
    sums = {}
    for line in text("SHA256SUMS").splitlines():
        h, f = line.split("  ", 1)
        sums[f] = h
    match = len(sums) > 0
    for f, h in sums.items():
        with open(os.path.join(HOL, f), "rb") as fh:
            match = match and hashlib.sha256(fh.read()).hexdigest() == h
    build = text("build.out")
    tc = text("tagcheck.out")
    tags, stmts, bad = {}, {}, 0
    for line in tc.splitlines():
        parts = line.split("\t")
        if parts[0] == "THM":
            tags[parts[1]] = parts[2][len("oracles="):]
            if parts[5] != "ok" or parts[3] != "axioms=0" or parts[4] != "hyps=0":
                bad += 1
        elif parts[0] == "STATEMENT":
            stmts[parts[1]] = parts[2]
    m = re.search(r"theorems checked: (\d+) in ", tc)
    counted = int(m.group(1)) if m else None
    oracles = sorted(set(tags.values()))
    theorems = {n: {"tag": tags.get(n), "statement": stmts.get(n)} for n in NAMED}
    # the calibration: theta*G as glif1calibScript.sml states it, against decider A's exact rheobase
    with open(os.path.join(HOL, "glif1calibScript.sml"), encoding="utf-8") as f:
        src = f.read()
    blk = src[src.index("Theorem m573430216_thetaG:"):]
    blk = blk[:blk.index("Proof")]
    p, q = re.search(r"=\s*(\d+)\s*/\s*(\d+)", blk).groups()
    hol_tg = Fraction(int(p), int(q))
    row = [r for r in perModel if r[0] == CALIB_MODEL]
    agree = bool(row) and Fraction(row[0][7]) == hol_tg
    ge, gap2, cb, ct = text("red-ge-build.out"), text("red-gap2-build.out"), text("red-cheat-build.out"), text("red-cheat-tagcheck.out")
    caught = any(l.startswith("THM\tglif1redcheat.glif_rheobase_ge_cheat\t") and "cheat" in l.split("\t")[2].split("=", 1)[1].split(",")
                 and l.endswith("\tBAD") for l in ct.splitlines())
    return {
        "version": text("hol4-version.txt").splitlines()[0].split(" ")[2],
        "sourcesChecked": sorted(sums), "sourcesMatch": match,
        "buildExit": last_int(build, "holmake exit="),
        "tagcheckExit": last_int(tc, "tagcheck exit="),
        "theoremsChecked": counted, "allTagsOk": bad == 0 and counted == len(tags) and oracles == ["DISK_THM"],
        "oracles": oracles,
        "theorems": theorems,
        "calibration": {"model": CALIB_MODEL, "thetaG": str(hol_tg), "agreesWithDecider": agree},
        "red": {
            "ge": {"exit": last_int(ge, "red ge holmake exit="), "failedProving": "Tactic failure proving \"glif_rheobase_ge\"" in ge},
            "gap2": {"exit": last_int(gap2, "red gap2 holmake exit="), "failedProving": "Tactic failure proving \"glif_spike_gap_plus2\"" in gap2},
            "cheat": {"buildExit": last_int(cb, "red cheat holmake exit="), "cheated": "CHEATED" in cb,
                      "tagcheckExit": last_int(ct, "tagcheck exit="), "caught": caught},
        },
    }


def main():
    out = json.loads(subprocess.run(["python3", "-I", os.path.join(ROOT, "instruments", "neuron-allen", "read_a.py")],
                                    check=True, stdout=subprocess.PIPE).stdout)
    out["reader"] = "A: decider A (instruments/neuron-allen/decider_a.py), the nanoda kernel and the HOL4 logs (read_a2.py)"
    out["hol4"] = hol4(out["species"]["human"]["step1"]["perModel"])
    sys.stdout.write(json.dumps(out, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
