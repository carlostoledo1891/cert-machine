#!/usr/bin/env python3
"""Make a fresh finish task that no model has seen: a new relabelling of the same hidden code, with any number of sets shown.

Usage: python3 new_instance.py <n> <shown> <seed> [out_dir]
       python3 new_instance.py 64 15 my-seed-1          -> tasks-new/finish-64-15-my-seed-1/

<n> is 64, 81 or 97 (the codes the finish tasks use), <shown> how many sets of the hidden code the task shows,
<seed> any string. The folder is a Harbor task like the others. Before it is kept, the reference solution is run
and graded against it, and the build stops if it does not pass.

Difficulty moves with the seed as well as with <shown>: which sets happen to be shown matters. The pass rates in
results/ were measured on the seeds in registry.json only; a fresh seed is a new, unmeasured task.          MIT
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import build_tasks as bt

ROOT = Path(__file__).resolve().parent


def main(a):
    if len(a) not in (4, 5):
        sys.exit(__doc__)
    n, shown, seed = int(a[1]), int(a[2]), a[3]
    base = [t for t in bt.REG["tasks"] if t["kind"] == "finish" and t["n"] == n]
    if not base:
        sys.exit("no finish task uses a %d-point code; use one of %s" % (n, sorted({t["n"] for t in bt.REG["tasks"] if t["kind"] == "finish"})))
    t = dict(base[0])
    if not 1 <= shown < t["target"]:
        sys.exit("<shown> must be between 1 and %d" % (t["target"] - 1))
    name = "finish-%d-%d-%s" % (n, shown, "".join(c if c.isalnum() or c in "-_" else "_" for c in seed))
    t.update(name=name, given=shown, seed=seed, measured="not measured (a fresh instance made by new_instance.py)",
             provenance=t["provenance"].rsplit(", relabelled with seed ", 1)[0] + ", relabelled with seed " + seed,
             desc="Extend %d given subsets of size %d of a %d-point set to %d subsets, pairwise sharing at most one point." % (shown, t["w"], n, t["target"]),
             how="Develop the generating orbits in solution/source.json and apply the seeded relabelling; the first %d blocks are the given ones." % shown)
    out = Path(a[4]) if len(a) == 5 else ROOT / "tasks-new"
    d = out / name
    if d.exists():
        sys.exit("%s exists already" % d)
    bt.build_one(t, d)
    # the reference solution must pass the task's own grader, or the folder is removed
    with tempfile.TemporaryDirectory() as app:
        sol = d / "solution"
        subprocess.run([sys.executable, "-I", str(sol / "solve.py")], cwd=sol, check=True, capture_output=True, env={**os.environ, "CTT_APP": app})
        g = subprocess.run([sys.executable, "-I", str(ROOT / "grade.py"), str(n), str(t["w"]), str(t["target"]),
                            os.path.join(app, "answer.json"), str(d / "environment" / "given.json")], capture_output=True, text=True)
    if g.returncode != 0:
        shutil.rmtree(d)
        sys.exit("the reference solution failed its grader, nothing kept: " + g.stdout.strip())
    print("wrote %s (reference solution passes: %s)" % (d, json.loads(g.stdout)["reason"]))


if __name__ == "__main__":
    main(sys.argv)
