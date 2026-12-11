"""Writes the primary cell's controls file for count_a.py (each entry: fired true/false, evidence files with sha256).
Usage: write_controls.py REPO OUT.json"""
import hashlib, json, os, subprocess, sys
REPO, OUT = sys.argv[1], sys.argv[2]
R2 = "corpus/neuron-network-r2/code"
CELL = R2 + "/circ/matrix/XOR-2_r3-8.attempt-1/XOR-2_r3_8"
def sha(p):
    return hashlib.sha256(open(os.path.join(REPO, p), "rb").read()).hexdigest()
def ev(*paths):
    return [{"file": p, "sha256": sha(p)} for p in paths]
E = {
 "check1_calibration_K1_K5": (True, ev(R2 + "/rv/FROZEN.json", R2 + "/rv/calib/out/attempt-7/summary.json",
     R2 + "/rv/calib/out/attempt-7/calib.log", R2 + "/rv/calib/out/runs.log", R2 + "/checkb/logs/run-attempt-7.log"),
     "A, calibration attempt 7 (the engine as frozen): K1 28/28, K2 4/4, K3 8/8, K4 3560/3560, K5 1932/1932 as "
     "CALIB.md states, miss 0, RESULT PASS, run.sh exit 0; B on attempt 7: K1-K5 every case ACCEPT, run.sh exit 0."),
 "check2_every_circuit_REFUTED_at_half": (False, ev(CELL + "/side-a/attempt-2/count-a.json"),
     "NOT FIRED (not shown yet). Side A reads 'the whole run' as every cell. The primary cell shows it: 100 of 100 "
     "circuits REFUTED at 1/2 (400 balls, B accepted every certificate; check2_failed [] and check2_not_shown []). "
     "The 13 secondary cells were still training and have no count; re-evaluate with count_a.py check2 over every "
     "cell's count-a.json."),
 "check3_match_A": (True, ev(R2 + "/circ/CALIB-MATCH.md", R2 + "/circ/controls-a/attempt-3/controls.json",
     R2 + "/circ/controls-a/runs.log"),
     "A's classifier on every CALIB-MATCH item through the real pipeline with frozen B: attempt 3, 116 of 116 "
     "expectations, exit 0 (attempts 1 and 2: 107/107 and 109/109)."),
 "check3_match_B": (True, ev(R2 + "/checkb/logs/run-circ.log", R2 + "/checkb/logs/run-a.log",
     R2 + "/checkb/out-a/run-a-check3.stdout", R2 + "/checkb/README-CIRC.md"),
     "B after its amendment 1: run-circ.sh exit 0 (88 controls, 0 failures); run-a.sh exit 0 on A's check-3 "
     "outputs (controls-a attempts 1 and 2): the five check-3 circuits agree with A (E1 MATCH at every radius, E1' "
     "MATCH, AND pair one-gate, E4 permuted MATCH, planted 3-gate other structure), as do extras 6 and 7. The 4 rows "
     "that disagree are readings, not check-3 items: item 4b is labelled CHAIN-4 but its gate 1 reads y3, outside "
     "the CHAIN mask (read as PAR-4, B agrees: MATCH, signs - + + +); item 8 is a one-unit export, not XOR-2 (r* "
     "only, no class). B ran on A's attempts 1-2, not 3; match_a.py is unchanged by amendment 2."),
 "check4_moved_weight": (True, ev(R2 + "/circ/check4_eighth.py", CELL + "/side-a/check4-eighth-1/check4.json",
     CELL + "/side-a/check4-eighth-1/move-2/b-check4.jsonl", CELL + "/side-a/check4-eighth-1/move-2/moved-export.json",
     CELL + "/side-a/attempt-2/fits/XOR-2_s1038170283/verify/standing.json"),
     "The lane lead's reading (at r = 1/8): seed 1038170283, the first of the cell in seeds-circ.json order, "
     "CERTIFIED at 1/8 (B accepted all 4 certificates). Gate 1's bias moved by +1/4 (list fixed before looking: "
     "1/8, -1/8, 1/4, ...; +1/8 and -1/8 left every ball CERTIFIED): REFUTED at ball (1,0) with witness (7/8, 1/8), "
     "frozen B ACCEPT, no B rejection."),
 "check5_fidelity_red": (True, ev(CELL + "/manifest.json", R2 + "/circ/smoke/attempt-1/smoke.log",
     R2 + "/circ/smoke/attempt-2/smoke.log", R2 + "/circ/smoke/runs.log", R2 + "/circ/SHA256SUMS"),
     "Fidelity on the matrix: manifest counts fidelity_PASS 100, fidelity_REFUSED 0. The planted mutations M1, M2, "
     "M3 fired in smoke attempts 1 and 2. They did NOT run in the matrix run itself: run_matrix.py runs "
     "fidelity.py check only, not red. The smoke logs do not record fidelity.py's sha256; the manifest's "
     "(45e7ed7f...) is the one PREREG-CIRC and SHA256SUMS pin, and the file's mtime precedes smoke attempt 1."),
 "check6_rule_edges_A": (True, ev(R2 + "/circ/controls-a/attempt-3/controls.json"),
     "count_a.py: R = 50 S+, 49 not; R = 10 S-, 11 not; one REFUSED (resources) moves each; a REFUSED (fidelity) "
     "counts against S+; Clopper-Pearson 50/100, 10/100, 0/100, 100/100; a missing control gives REFUSED (control)."),
 "check6_rule_edges_B": (True, ev(R2 + "/checkb/logs/run-circ.log", R2 + "/checkb/out-circ/circ-controls.stdout"),
     "count_b.js: check6 end to end R50 S+, R49 neither, R50-1refused neither, R10 S-, R11 neither, R10-1refused "
     "neither; cli-count R50 and R10 as required; run-circ.sh exit 0."),
 "check7_data": (False, ev(R2 + "/circ/smoke/attempt-1/smoke.log", R2 + "/circ/smoke/attempt-2/smoke.log",
     R2 + "/circ/make_data.py", R2 + "/circ/train.py", R2 + "/circ/run_matrix.py"),
     "NOT FIRED as a whole. The stored-training-set half fired in smoke attempts 1 and 2 (a changed byte in the .f32 "
     "and in the header, each refused by sha256). The seed-file half has NO kept evidence: the circ README says the "
     "seed-file refusals ran only in a scratch test that was deleted. At load, the matrix run checks sha256: "
     "run_matrix.py step 0 and train.py's guard check seeds-circ.json against its pinned sha256; train.py reads the "
     "set through make_data.load_set with the manifest's sha256 (header and .f32 checked); fidelity.py re-checks the "
     "set; side A's verify_circ.py checks export.json against frozen.json and frozen.json against frozen-cell.json."),
 "check8_checker": (True, ev(R2 + "/checkb/logs/run-attempt-7.log", R2 + "/rv/FROZEN.json"),
     "Frozen B on calibration attempt 7: RC4 (2 REJECT), RC6 (1), RC7 (2), RC8 (1), RC9 (2) rejected, each "
     "untampered original ACCEPT, every step exit as required, run.sh exit 0."),
}
out = {k: v[0] for k, v in E.items()}
out["evidence"] = {k: {"fired": v[0], "files": v[1], "note": v[2]} for k, v in E.items()}
out["format"] = "circ-controls/1"
out["cell"] = "XOR-2/r=3/8"
out["written"] = subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()
out["writtenNote"] = "date -u read by the process that wrote this file (D9); paths relative to the repository root"
if os.path.exists(OUT):
    sys.exit("refused: %s exists" % OUT)
open(OUT, "w").write(json.dumps(out, indent=1) + "\n")
print(OUT, hashlib.sha256(open(OUT, "rb").read()).hexdigest())
