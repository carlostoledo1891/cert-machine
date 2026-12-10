#!/usr/bin/env python3
# compare_ab.py -- decider A against decider B on all 1,218 Allen GLIF1 models, field by field, from the committed
# outputs (corpus/neuron-allen/RESULTS-A.jsonl and corpus/neuron-allen/B-outputs.tar.gz, read in memory), with two
# planted differences that must be found. A battery row of tools/batteries.js. MIT.
#
# The comparison is the one run in the main session on 2026-12-10 (notes/neuron-allen-2026-12-10/decider-b-run/
# compare.py, sha256 bee3d132..., untracked), carried over field for field, with three changes made when it was
# committed on 2026-12-10 by Claude (the AI model): it reads the tar file directly instead of an unpacked folder; it
# also compares the window length, the binary64 reading's verdicts and the amendment's reading of each sweep (null
# read as 0, derived on decider B's side from its exact count and the recorded count); and it plants two differences
# in a copy of decider B's outputs (one exact spike count +1, one stability verdict flipped) and exits 1 unless each
# is found, exactly once. It decides nothing about the claims: certs/neuron-allen.json does that.
#
# Exit 0: no difference and both plants found. 1: a difference, a plant missed, or an input unreadable.
import copy, io, json, os, sys, tarfile
from fractions import Fraction as F

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
RESULTS = os.path.join(ROOT, "corpus", "neuron-allen", "RESULTS-A.jsonl")
TAR = os.path.join(ROOT, "corpus", "neuron-allen", "B-outputs.tar.gz")


def load_b():
    out = {}
    with tarfile.open(TAR, "r:gz") as t:
        for m in t.getmembers():
            name = m.name[2:] if m.name.startswith("./") else m.name
            if m.isfile() and name.startswith("out/") and name.endswith(".json"):
                out[name[4:-5]] = json.loads(t.extractfile(m).read().decode("utf-8"))
    return out


def compare(A, B):
    diff = []
    n_sw = 0
    if set(A) != set(B):
        diff.append(("*", "model set", sorted(set(A) - set(B))[:5], sorted(set(B) - set(A))[:5]))
    for mid in sorted(set(A) & set(B)):
        a, b = A[mid]["decider"], B[mid]

        def bad(what, x, y):
            diff.append((mid, what, str(x)[:80], str(y)[:80]))
        if a["a_stable"] != b["a_stable"]: bad("a_stable", a["a_stable"], b["a_stable"])
        if F(a["rheobase"]["exact_A"]) != F(b["rheobase_A"]): bad("rheobase", a["rheobase"]["exact_A"], b["rheobase_A"])
        if F(a["refractory_s"]["exact"]) != F(b["refractory_s"]): bad("refractory", a["refractory_s"], b["refractory_s"])
        if a["bracket"]["verdict"] != b["bracket"]["verdict"]: bad("bracket", a["bracket"]["verdict"], b["bracket"]["verdict"])
        if a["binary64_reading"]["a_stable"] != b["binary64"]["a_stable"]: bad("binary64 a_stable", a["binary64_reading"]["a_stable"], b["binary64"]["a_stable"])
        if a["binary64_reading"]["bracket_verdict"] != b["binary64"]["bracket"]["verdict"]: bad("binary64 bracket", a["binary64_reading"]["bracket_verdict"], b["binary64"]["bracket"]["verdict"])
        sa = {s["sweep_number"]: s for s in a["sweeps"]}
        sb = {s["sweep_number"]: s for s in b["sweeps"]}
        if set(sa) != set(sb): bad("sweep set", sorted(sa)[:5], sorted(sb)[:5])
        for k in sorted(set(sa) & set(sb)):
            n_sw += 1
            x, y = sa[k], sb[k]
            if x["N_steps"] != y["steps"]: bad("window s%d" % k, x["N_steps"], y["steps"])
            if x["exact_count"] != y["exact_spikes"]: bad("exact count s%d" % k, x["exact_count"], y["exact_spikes"])
            if x["float_count"] != y["float_spikes"]: bad("float count s%d" % k, x["float_count"], y["float_spikes"])
            cb = y["agrees_with_recorded"]
            cbw = "NEEDS DATA" if cb is None else ("equal" if cb else "differ")
            if x["compare"] != cbw: bad("compare s%d" % k, x["compare"], cbw)
            rec = 0 if y["num_spikes"] is None else y["num_spikes"]
            cz = "NEEDS DATA" if y["exact_spikes"] == "NEEDS DATA" else ("equal" if y["exact_spikes"] == rec else "differ")
            if x["compare_null_as_zero"] != cz: bad("null-as-0 compare s%d" % k, x["compare_null_as_zero"], cz)
    return n_sw, diff


def main():
    A = {}
    for line in open(RESULTS):
        d = json.loads(line)
        A[str(d["model_id"])] = d
    B = load_b()
    n_sw, diff = compare(A, B)
    print("models A %d, B %d; sweeps compared %d; differences %d" % (len(A), len(B), n_sw, len(diff)))
    for d in diff[:15]:
        print("  ", d)
    # the planted differences, each in a fresh copy of decider B's outputs
    first = sorted(B)[0]
    s0 = sorted(B[first]["sweeps"], key=lambda s: s["sweep_number"])[0]["sweep_number"]
    plants = []
    P1 = copy.deepcopy(B)
    sw = next(s for s in P1[first]["sweeps"] if s["sweep_number"] == s0)
    sw["exact_spikes"] += 1
    plants.append(("exact count +1, model %s sweep %d" % (first, s0), P1, ("exact count s%d" % s0)))
    P2 = copy.deepcopy(B)
    P2[first]["a_stable"] = not P2[first]["a_stable"]
    plants.append(("stability verdict flipped, model %s" % first, P2, "a_stable"))
    missed = 0
    for what, P, field in plants:
        _, d = compare(A, P)
        found = [x for x in d if x[0] == first and x[1] == field]
        ok = len(found) == 1 and len(d) - len(diff) >= 1
        missed += not ok
        print("planted (%s): %s" % (what, "found" if ok else "MISSED"), "-", len(d) - len(diff), "new difference(s)")
    ok = not diff and not missed and len(A) == len(B) == 1218
    print("exit %d" % (0 if ok else 1))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
