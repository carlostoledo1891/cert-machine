#!/usr/bin/env python3
"""weight-edits-session2.py: session 2's manifest for the weight-edits lane (plan.py's shape for kind 2), written from
the committed records and nothing else: corpus/weight-edits/FINALISTS.json (the queue and its order), SEALED.json (the
pin of test-1's generation file), session 1b's S82 calibration (the rates the planner projects with), and the ceiling
amendment A4 states. A desk helper: the planner (instruments/weight-edits/plan.py) checks what it writes.

  the queue   the base, then FINALISTS.json's finalists in its order, each on test-1 at S82
  the set     corpus/weight-edits/test-1-gen.jsonl (id, problem, seed), pinned by SEALED.json's gen_file_sha256; the
              file exists only after the operator's unlock, and its bytes must then hash to that pin
  the rates   S82: bulk 5.512 s per answer, tail 1,635 s (session 1b, the base on dev-B at S82: 245 answers in
              2,985.2 s; tail = from the last moment with more than 50 sequences in flight to the end; cost.py)
  the ceiling US$51 (amendment A4)

usage: python3 -I tools/weight-edits-session2.py OUT.json [--allow-missing-set]
       (--allow-missing-set: write the manifest before the unlock, for a rehearsal; the set's pin is still SEALED.json's)
MIT"""
import hashlib
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CW = "corpus/weight-edits/"
CAP_USD = 51
RATES = {"S82": {"bulk": 5.512, "tail": 1635}}


def sha(p):
    return hashlib.sha256(open(os.path.join(ROOT, p), "rb").read()).hexdigest()


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    out, allow = a[0], "--allow-missing-set" in a
    F = json.load(open(os.path.join(ROOT, CW + "FINALISTS.json")))
    S = json.load(open(os.path.join(ROOT, CW + "SEALED.json")))
    gen, pin = CW + "test-1-gen.jsonl", S["packages"]["test-1"]["gen_file_sha256"]
    if os.path.exists(os.path.join(ROOT, gen)):
        if sha(gen) != pin:
            sys.exit("REFUSED: %s does not hash to SEALED.json's pin" % gen)
    elif not allow:
        sys.exit("REFUSED: %s does not exist (the unlock has not been committed); --allow-missing-set for a rehearsal" % gen)
    if F["code_list_sha256"] != sha(CW + "CODE.sha256"):
        sys.exit("REFUSED: the code list is not the one FINALISTS.json froze")
    fins = F["finalists"]
    if [f["label"] for f in fins] != F["session_2_order"][1:] or F["session_2_order"][0] != "base" or \
            [f["identity"] for f in fins] != F["finalists_order"]:
        sys.exit("REFUSED: FINALISTS.json's orders disagree")
    steps = [{"type": "arm", "label": "base", "weights": "base", "sets": ["test-1"], "settings": "S82"}]
    inputs = [CW + "SEALED.json", CW + "FINALISTS.json"]
    for f in fins:
        c = CW + "candidates/%s.json" % f["identity"]
        steps.append({"type": "arm", "label": f["label"], "weights": "candidate", "candidate": c, "identity": f["identity"],
                      "sets": ["test-1"], "settings": "S82", "arm_of": f["arm"]})
        inputs.append(c)
    m = {"kind": "2", "session": "2", "cap_usd": CAP_USD,
         "note": "session 2 of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md, 'Cost and stop "
                 "rules'; amendment A4): the base and the frozen finalists on sealed set 1 (1,000 problems) at S82, in "
                 "FINALISTS.json's order. The pod receives the generation file only (id, problem, seed). The rates are "
                 "session 1b's S82 calibration; the ceiling is A4's.",
         "sets": {"test-1": {"file": gen, "sha256": pin}},
         "inputs": [{"path": p, "sha256": sha(p)} for p in inputs],
         "rates": RATES, "finalists_order": F["finalists_order"], "started": [], "steps": steps}
    with open(out, "w") as fo:
        fo.write(json.dumps(m, indent=1) + "\n")
    print(out, hashlib.sha256(open(out, "rb").read()).hexdigest(), "arms", len(steps))


if __name__ == "__main__":
    main()
