"""The matrix runner of PREREG-CIRC: every fit of ONE cell, from seeds-circ.json. Not run before the seal.

Usage (the venv-torch Python: torch 2.15.0, numpy 2.5.5):
  run_matrix.py --cell "XOR-2/r=3/8" --seal-commit C --out DIR --fpy FPY [--procs 6]

What it does, in order, into a NEW folder DIR/<cell, with / and = written as _> (nothing is overwritten, D8):
  0. Refusals before anything is written: the cell must be in seeds-circ.json (its sha256 checked, as train.py does);
     the seal commit must hold corpus/neuron-network-r2/PREREG-CIRC.md (train.check_seal, I8); FPY must have
     python-flint 0.9.0; the folder must not exist.
  1. data:  make_data.py's sets for the cell's 100 seeds, in DIR/.../data, with their manifest.
  2. train: one train.py process per seed (--role confirm), at most --procs at once, each with one thread
            (train.py sets torch to one thread; OMP_NUM_THREADS = MKL_NUM_THREADS = 1 in its environment). Each
            fit's stdout and stderr go to its log; its exit status and its start and end (date -u) are recorded.
            Every fit is kept (D8): a non-finite, non-converged or REFUSED fit is a result; nothing is retried here
            (a retry is a new attempt, in a new folder).
  3. freeze: frozen-cell.json, the sha256 of every fit's frozen.json, written after the last fit and before any check.
  4. check: per fit, export.py check (the export re-derives) and fidelity.py check under FPY (PREREG-CIRC check 5).
  5. manifest.json: the cell, the seal commit, the sha256 of the code, the seed file and the data manifest, and per
     fit its seed, exit statuses, times, status, steps, training accuracy, fidelity verdict and the sha256 of
     fit.json, export.json, frozen.json and fidelity.json; the start and end of each phase (date -u, D9).
No robustness query is made here: verifier A and checker B run on frozen exports, in a later step.
Exit status (D10): 0 when every fit produced a frozen.json and every export check and fidelity check ran; 1 otherwise
(the counts of PASS, REFUSED (fidelity) and NO EXPORT are in manifest.json, whatever the exit).
"""
import argparse
import concurrent.futures as cf
import hashlib
import json
import os
import subprocess
import sys
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make_data  # noqa: E402
import train  # noqa: E402

CODE = ["make_data.py", "train.py", "export.py", "fidelity.py", "run_matrix.py", "seeds-circ.json"]


def utc():
    """The clock, read by date -u (D9)."""
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True,
                          check=True).stdout.strip()


def sha_file(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest() if os.path.exists(p) else None


def parse_cell(cell):
    """'PAR-5/r=3/8' -> ('PAR', 5, Fraction(3, 8))."""
    head, r = cell.split("/r=", 1)
    arm, n = head.split("-")
    return arm, int(n), Fraction(r)


def tilde(s):
    return s.replace(os.path.expanduser("~"), "~")


def run_fit(job):
    seed, cmd, run_dir, log = job
    env = dict(os.environ, OMP_NUM_THREADS="1", MKL_NUM_THREADS="1", VECLIB_MAXIMUM_THREADS="1")
    start = utc()
    with open(log, "w") as f:
        e = subprocess.run(cmd, stdout=f, stderr=subprocess.STDOUT, env=env).returncode
    end = utc()
    return seed, {"train_exit": e, "train_start": start, "train_end": end}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cell", required=True)
    ap.add_argument("--seal-commit", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--fpy", required=True)
    ap.add_argument("--procs", type=int, default=6)
    a = ap.parse_args()

    # 0. refusals, before anything is written
    if sha_file(train.SEEDS_FILE) != train.SEEDS_SHA256:
        sys.exit("refused (data): seeds-circ.json sha256 differs from the pinned one")
    seeds_obj = json.load(open(train.SEEDS_FILE))
    if a.cell not in seeds_obj["confirmation_seeds"]:
        sys.exit("refused (statement): %s is not a cell of seeds-circ.json" % a.cell)
    try:
        train.check_seal(a.seal_commit)
    except train.Refused as e:
        sys.exit("refused before any fit (%s): %s" % (e.kind, e.why))
    if subprocess.run([a.fpy, "-c", "import sys, flint; sys.exit(0 if flint.__version__ == '0.9.0' else 1)"],
                      capture_output=True).returncode != 0:
        sys.exit("refused: --fpy has not python-flint 0.9.0")
    arm, n, r = parse_cell(a.cell)
    seeds = seeds_obj["confirmation_seeds"][a.cell]
    cdir = os.path.join(a.out, a.cell.replace("/", "_").replace("=", ""))
    if os.path.exists(cdir):
        sys.exit("refused: %s exists (nothing is overwritten, D8; a retry is a new attempt in a new folder)" % cdir)
    os.makedirs(os.path.join(cdir, "runs"))
    os.makedirs(os.path.join(cdir, "logs"))
    man = {"format": "circ-cell-manifest/1", "cell": a.cell, "arm": arm, "n": n, "r_train": make_data.r_str(r),
           "seal_commit": a.seal_commit, "procs": a.procs, "threads_per_fit": 1,
           "code_sha256": {fn: sha_file(os.path.join(HERE, fn)) for fn in CODE},
           "python": tilde(sys.executable), "fpy": tilde(os.path.abspath(a.fpy)), "phases": {}}

    # 1. data
    t0 = utc()
    data = os.path.join(cdir, "data")
    make_data.write(data, arm, n, r, seeds)
    msha = sha_file(os.path.join(data, "manifest.json"))
    man["data_manifest_sha256"] = msha
    man["phases"]["data"] = [t0, utc()]

    # 2. train
    t0 = utc()
    jobs = []
    for s in seeds:
        rd = os.path.join(cdir, "runs", "%s-%d_s%d" % (arm, n, s))
        cmd = [sys.executable, os.path.join(HERE, "train.py"), "--role", "confirm", "--arm", arm, "--n", str(n),
               "--r", make_data.r_str(r), "--seed", str(s), "--data-dir", data, "--manifest-sha256", msha,
               "--out", rd, "--seal-commit", a.seal_commit]
        jobs.append((s, cmd, rd, os.path.join(cdir, "logs", "train-%d.log" % s)))
    fits = {s: {"seed": s, "run": os.path.relpath(rd, cdir)} for s, _c, rd, _l in jobs}
    with cf.ThreadPoolExecutor(max_workers=a.procs) as ex:
        for s, res in ex.map(run_fit, jobs):
            fits[s].update(res)
    man["phases"]["train"] = [t0, utc()]

    # 3. freeze the cell
    t0 = utc()
    frozen = {s: sha_file(os.path.join(cdir, fits[s]["run"], "frozen.json")) for s in seeds}
    fz = {"format": "circ-cell-frozen/1", "cell": a.cell, "frozen_json_sha256": {str(s): frozen[s] for s in seeds},
          "frozen_at": utc(), "frozen_note": "date -u read when this file was written (D9); before any check or query"}
    with open(os.path.join(cdir, "frozen-cell.json"), "w") as f:
        f.write(json.dumps(fz, indent=1) + "\n")
    man["frozen_cell_sha256"] = sha_file(os.path.join(cdir, "frozen-cell.json"))
    man["phases"]["freeze"] = [t0, utc()]

    # 4. export check and fidelity, one fit after another
    t0 = utc()
    for s, _c, rd, _l in jobs:
        rec = fits[s]
        if frozen[s] is None:
            rec.update({"export_check_exit": None, "fidelity_exit": None, "fidelity": "NO RUN FOLDER"})
            continue
        with open(os.path.join(cdir, "logs", "check-%d.log" % s), "w") as f:
            rec["export_check_exit"] = subprocess.run([sys.executable, os.path.join(HERE, "export.py"), "check", rd],
                                                      stdout=f, stderr=subprocess.STDOUT).returncode
            rec["fidelity_exit"] = subprocess.run([a.fpy, os.path.join(HERE, "fidelity.py"), "check", rd, data, msha],
                                                  stdout=f, stderr=subprocess.STDOUT).returncode
        fit = json.load(open(os.path.join(rd, "fit.json")))
        fid = json.load(open(os.path.join(rd, "fidelity.json"))) if os.path.exists(
            os.path.join(rd, "fidelity.json")) else {}
        rec.update({"status": fit.get("status"), "steps": fit.get("steps"), "final_loss": fit.get("final_loss"),
                    "train_accuracy": fit.get("train_accuracy"), "fidelity": fid.get("verdict"),
                    "fit_json_sha256": sha_file(os.path.join(rd, "fit.json")),
                    "export_sha256": sha_file(os.path.join(rd, "export.json")),
                    "frozen_json_sha256": frozen[s],
                    "fidelity_json_sha256": sha_file(os.path.join(rd, "fidelity.json"))})
    man["phases"]["check"] = [t0, utc()]

    # 5. manifest
    man["fits"] = [fits[s] for s in seeds]
    count = lambda k, v: sum(1 for x in man["fits"] if x.get(k) == v)
    man["counts"] = {"fits": len(seeds), "early_stop": count("status", "early_stop"), "budget": count("status", "budget"),
                     "nonfinite_loss": count("status", "nonfinite_loss"), "REFUSED": count("status", "REFUSED"),
                     "fidelity_PASS": count("fidelity", "PASS"),
                     "fidelity_REFUSED": count("fidelity", "REFUSED (fidelity)"),
                     "no_export": count("fidelity", "NO EXPORT")}
    ok = all(x.get("export_check_exit") is not None and x.get("fidelity") is not None for x in man["fits"])
    man["exit"] = 0 if ok else 1
    man["written"] = utc()
    man["writtenNote"] = "date -u read when this file was written (D9)"
    with open(os.path.join(cdir, "manifest.json"), "w") as f:
        f.write(json.dumps(man, indent=1) + "\n")
    print("%s: %s; manifest.json %s; exit %d" % (a.cell, json.dumps(man["counts"]),
                                               sha_file(os.path.join(cdir, "manifest.json")), man["exit"]))
    sys.exit(man["exit"])


if __name__ == "__main__":
    main()
