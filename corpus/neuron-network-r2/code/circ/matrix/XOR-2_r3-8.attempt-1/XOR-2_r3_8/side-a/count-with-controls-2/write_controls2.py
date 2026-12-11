"""Controls file 2 of the primary cell: count-with-controls-1's entries unchanged, except check 2 (run-wide, now shown)
and check 7 (both halves, now shown). Usage: write_controls2.py REPO CONTROLS1 LATEST_LIST OUT.json"""
import copy, hashlib, json, os, subprocess, sys
REPO, C1, LATEST, OUT = sys.argv[1:5]
R2 = "corpus/neuron-network-r2/code"
def sha(p):
    return hashlib.sha256(open(os.path.join(REPO, p), "rb").read()).hexdigest()
def ev(*paths):
    return [{"file": p, "sha256": sha(p)} for p in paths]
c1 = json.load(open(C1))
out = copy.deepcopy(c1)
counts = [R2 + "/circ/" + l.strip() + "/count-a.json" for l in open(LATEST) if l.strip()]
r = json.load(open(os.path.join(REPO, R2, "circ/matrix/check2-run-wide-1.json")))
assert r["check2_every_circuit_REFUTED_at_half"] is True and len(counts) == 14
out["evidence"]["check2_every_circuit_REFUTED_at_half"] = {
    "fired": True, "files": ev(R2 + "/circ/matrix/check2-run-wide-1.json", *counts),
    "note": "count_a.py check2 over the latest count-a.json of all 14 cells (exit 0): no circuit CERTIFIED at 1/2 "
            "in any cell, and none where check 2 was not shown (every queried circuit REFUTED at 1/2, every "
            "certificate accepted by B in its standing)."}
out["check2_every_circuit_REFUTED_at_half"] = True
e7 = c1["evidence"]["check7_data"]
out["evidence"]["check7_data"] = {
    "fired": True, "files": e7["files"] + ev(R2 + "/circ/controls-check7-seedfile/check7-seedfile.log",
                                            R2 + "/circ/controls-check7-seedfile/seeds-circ.one-byte-changed.json",
                                            R2 + "/circ/seeds-circ.json"),
    "note": "Both halves. Training set: a changed byte in the .f32 and in the header, each refused by sha256, in smoke "
            "attempts 1 and 2. Seed file (run by the session, on a scratch copy, 2026-12-11T05:17:41Z): one byte of "
            "seeds-circ.json changed (byte 247 in cmp's 1-based count, the first digit of master_seed; the copy's "
            "sha256 9a308834... differs from the pinned cc748ab2...), and run_matrix.py (f2125196...) refused it: "
            "'refused (data): seeds-circ.json sha256 differs from the pinned one', exit 1, nothing written. Side A "
            "re-hashed the kept copy and the pinned file and compared them byte by byte (one byte differs); it did "
            "not re-run run_matrix.py. At load, the matrix run checks sha256 as count-with-controls-1 states."}
out["check7_data"] = True
out["supersedes"] = {"file": os.path.relpath(os.path.abspath(C1), REPO), "sha256": hashlib.sha256(open(C1, "rb").read()).hexdigest(),
                     "changed_entries": ["check2_every_circuit_REFUTED_at_half", "check7_data"]}
out["written"] = subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()
if os.path.exists(OUT):
    sys.exit("refused: %s exists" % OUT)
open(OUT, "w").write(json.dumps(out, indent=1) + "\n")
print(OUT, hashlib.sha256(open(OUT, "rb").read()).hexdigest())
