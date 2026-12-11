"""The confirmation runner of PREREG-R2 (DEV-PROTOCOL-R2 sections 3, 4, 9 and 10). Mac only. NOT RUN on a confirmation
seed before PREREG-R2 is sealed: a real run refuses to start unless it is given the commit that seals PREREG-R2, whose
tree holds corpus/neuron-network-r2/PREREG-R2.md (the guard pattern of code/circ/train.py's check_seal), and whose
confirm/inputs.sha256 equals the working copy's, and every input matches inputs.sha256.

  run_confirm.sh run --attempt N --seal-commit C [--jobs 6] [--b-jobs 6] [--b-when after|parallel] [--resume]
                     [--skip-secondary]
  run_confirm.sh dry --attempt dry-N [--k 4] [--n-syn 120] ...    UNTRAINED networks and synthetic inputs only
  run_confirm.sh run --attempt N --seal-commit C --resume         continue an attempt: the guard runs again, stages
                                                                   marked done are skipped, an interrupted pass seed is
                                                                   kept aside (seed-S.partial-k) and redone
  run_confirm.sh pins --write | --check                           confirm/inputs.sha256

Stages of a run (each writes stages/<stage>.done; every line of run.log carries a time read from date -u, D9):
  guard     the seal (real), the input pins, the frozen verifier files (code/rv/FROZEN.json), the environment
  train     every fit of PREREG-R2's matrix, by the pilot's train.py (called, not copied) with P1's configurations:
            primary H-BAND and RELU at their matched widths, secondary H-STEP and HAT at theirs, secondary H-BAND and
            RELU at w = 64, x 10 seeds = 60 fits; JOBS at once, one thread each. Every fit is kept (D8).
            Dry run: fidelity_t.py untrained (no training step), and synthetic data.
  freeze    frozen.json: the sha256 of fits.jsonl, of every fit record and of every export, BEFORE any test read
  latency   inference latency of every export on the validation rows (descriptive, round 1's method)
  accuracy  exact test accuracy of every export by A's frozen forward (flint) and by B's forward-images.js (Node);
            A and B must agree on the class of every image
  select    per seed, the first K = 50 test images in order-confirm.json's order that BOTH primary arms classify
            correctly by both evaluators (check T3)
  pass1     verifier A on every primary query: one process per seed, one query at a time, one thread, arms
            alternating per image (H-BAND first on even positions), eps = 1/255, the ball clipped to [0,1], the 30 s
            CPU cap, tau = the certificate's stats.cpu_ns, a REFUSED query charged C (code/rv/cost.py)
  pass2     the second timing pass (check T2): the same queries in the same order, in new processes, after pass 1
  checkb    checker B (code/checkb/checkb.js, frozen) on every pass-1 certificate (check T1); with --b-when parallel,
            B runs beside pass 1 and 2 under taskpolicy -b (background QoS); default: after pass 2
  summary   per seed T_s, rho_s, the accuracies; the reading by the count (here) and by the 9th order statistic
            (rule_b.js, Node), which must agree, for pass 1 and pass 2; T1, T2, T3; refusals
  controls  the red controls of section 10 (controls.py) -> controls.json
  final     readings.json: the provisional verdict of V+ and V- by PREREG-R2's verdict rules (the record decides)
  secondary section 9's descriptive cells (no verdict): H-STEP and HAT at their widths, H-BAND and RELU at w = 64,
            the primary arms at eps 2/255 and 4/255, on each seed's selected images; B checks them
Exit status (D10): 0 when every stage ran to its end (whatever the readings), 1 when a stage failed or a guard
refused, 2 on a usage error.
"""
import argparse
import gzip
import hashlib
import json
import os
import shutil
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
R2 = os.path.dirname(HERE)
REPO = os.path.normpath(os.path.join(R2, "..", ".."))
RV = os.path.join(R2, "code", "rv")
CHECKB = os.path.join(R2, "code", "checkb")
PILOT = os.path.join(R2, "pilot")
PREREG_PATH = "corpus/neuron-network-r2/PREREG-R2.md"
INPUTS = os.path.join(HERE, "inputs.sha256")
INPUTS_REPO_PATH = "corpus/neuron-network-r2/confirm/inputs.sha256"
SCR = "/private/tmp/claude-501/s/750449882107/scratchpad"
PY_T = os.environ.get("PY_T", SCR + "/venv-torch/bin/python")
PY_R = os.environ.get("PY_R", SCR + "/venv-r2/bin/python")
NODE = os.environ.get("NODE", "node")
HOME = os.path.expanduser("~")
sys.path.insert(0, HERE)
import testdata  # noqa: E402

K = 50
EPS = "1/255"
C_NS = 30 * 10 ** 9
DELTA = Fraction(1, 100)
KTH = 9
PRIMARY = ["H-BAND", "RELU"]
DRY_SEEDS = [9001, 9002]
SEC_EPS = ["2/255", "4/255"]
INPUT_FILES = [  # relative to confirm/; every file the runner reads as an input, pinned by inputs.sha256
    "make_seeds.py", "seeds-confirm.json", "order-confirm.json", "make_budgets.py", "budgets.json",
    "run_confirm.py", "run_confirm.sh", "testdata.py", "fidelity_t.py", "controls.py", "rule_b.js",
    "../pilot/train.py", "../pilot/fmnist.py", "../pilot/data-pins.json", "../pilot/val-index.json",
    "../pilot/val-index.sha256", "../pilot/PINS.json", "../pilot/seeds-dev.json",
    "../pilot/out/attempt-1/configs.json", "../pilot/out/attempt-1/widths.json",
    "../code/rv/FROZEN.json", "../code/rv/PINS.json", "../../neuron-network/confirm/models.py",
]
ENV = dict(os.environ, PYTHONDONTWRITEBYTECODE="1", OMP_NUM_THREADS="1", MKL_NUM_THREADS="1",
           OPENBLAS_NUM_THREADS="1", VECLIB_MAXIMUM_THREADS="1", NUMEXPR_NUM_THREADS="1")


class Refused(Exception):
    def __init__(self, kind, why):
        super().__init__("REFUSED (%s): %s" % (kind, why))
        self.kind, self.why = kind, why


# ---------------------------------------------------------------- small helpers

def utc():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()


def sha_file(p):
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def tilde(s):
    return s.replace(HOME, "~")


def jdump(path, obj, indent=1):
    with open(path, "w") as f:
        json.dump(obj, f, indent=indent, sort_keys=True)
        f.write("\n")


def jload(path):
    with open(path) as f:
        return json.load(f)


class Attempt:
    def __init__(self, path):
        self.d = path
        self.lock = threading.Lock()

    def p(self, *a):
        return os.path.join(self.d, *a)

    def log(self, msg):
        line = "%s %s\n" % (utc(), tilde(msg))
        with self.lock:
            with open(self.p("run.log"), "a") as f:
                f.write(line)
        sys.stdout.write(line)
        sys.stdout.flush()

    def done(self, stage):
        return os.path.exists(self.p("stages", stage + ".done"))

    def mark(self, stage, info=None):
        os.makedirs(self.p("stages"), exist_ok=True)
        jdump(self.p("stages", stage + ".done"), {"stage": stage, "end": utc(), "info": info})

    def ctx(self):
        return jload(self.p("context.json"))


def run_rusage(cmd, out_path=None, err_path=None, env=None):
    """Run cmd; return (exit status, child user+sys CPU ns, wall ns). Output goes to files (no pipe to wait on)."""
    w0 = time.perf_counter_ns()
    fo = open(out_path, "w") if out_path else subprocess.DEVNULL
    fe = open(err_path, "w") if err_path else subprocess.STDOUT if out_path else subprocess.DEVNULL
    p = subprocess.Popen(cmd, stdout=fo, stderr=fe, env=env or ENV)
    _, status, ru = os.wait4(p.pid, 0)
    p.returncode = os.waitstatus_to_exitcode(status)
    wall = time.perf_counter_ns() - w0
    for f in (fo, fe):
        if hasattr(f, "close"):
            f.close()
    return p.returncode, int((ru.ru_utime + ru.ru_stime) * 1e9), wall


# ---------------------------------------------------------------- pins, seal and frozen files

def write_pins():
    lines = ["%s  %s" % (sha_file(os.path.join(HERE, r)), r) for r in INPUT_FILES]
    with open(INPUTS, "w") as f:
        f.write("\n".join(lines) + "\n")
    print(sha_file(INPUTS), "inputs.sha256")


def check_pins():
    if not os.path.exists(INPUTS):
        raise Refused("data", "confirm/inputs.sha256 is missing (run_confirm.sh pins --write)")
    bad = []
    listed = []
    for line in open(INPUTS):
        h, r = line.rstrip("\n").split("  ", 1)
        listed.append(r)
        got = sha_file(os.path.join(HERE, r))
        if got != h:
            bad.append("%s: %s, pinned %s" % (r, got, h))
    if listed != INPUT_FILES:
        bad.append("inputs.sha256 does not list exactly INPUT_FILES")
    if bad:
        raise Refused("data", "; ".join(bad))
    return sha_file(INPUTS)


def check_seal(commit):
    """The seal commit must hold PREREG-R2.md (I8): code/circ/train.py's check_seal, for PREREG-R2. Also: the commit is
    an ancestor of HEAD, and its confirm/inputs.sha256 is byte for byte the working copy's (so the runner, the seeds
    and the orders that run are the sealed ones)."""
    ok = subprocess.run(["git", "-C", REPO, "cat-file", "-e", "%s:%s" % (commit, PREREG_PATH)],
                        capture_output=True).returncode == 0
    if not ok:
        raise Refused("statement", "commit %s does not hold %s" % (commit, PREREG_PATH))
    if subprocess.run(["git", "-C", REPO, "merge-base", "--is-ancestor", commit, "HEAD"],
                      capture_output=True).returncode != 0:
        raise Refused("statement", "commit %s is not an ancestor of HEAD" % commit)
    blob = subprocess.run(["git", "-C", REPO, "show", "%s:%s" % (commit, INPUTS_REPO_PATH)], capture_output=True)
    if blob.returncode != 0 or blob.stdout != open(INPUTS, "rb").read():
        raise Refused("statement", "the seal commit's confirm/inputs.sha256 differs from the working copy")
    full = subprocess.run(["git", "-C", REPO, "rev-parse", commit], capture_output=True, text=True).stdout.strip()
    prereg = subprocess.run(["git", "-C", REPO, "show", "%s:%s" % (commit, PREREG_PATH)], capture_output=True).stdout
    return {"commit": full, "prereg_sha256": hashlib.sha256(prereg).hexdigest()}


def check_frozen():
    fz = jload(os.path.join(RV, "FROZEN.json"))
    bad = []
    for fn, h in fz["verifier_A"]["decision_code"].items():
        if sha_file(os.path.join(RV, fn)) != h:
            bad.append("code/rv/" + fn)
    for fn, h in fz["checker_B"].items():
        if sha_file(os.path.normpath(os.path.join(RV, fn))) != h:
            bad.append(fn)
    for fn in ("static_check.py", "calib/run_calib.py", "calib/red_a.py", "calib/nets.py", "selfcheck.py"):
        if sha_file(os.path.join(RV, fn)) != fz["verifier_A"]["other"][fn]:
            bad.append("code/rv/" + fn)
    if bad:
        raise Refused("control", "files differ from code/rv/FROZEN.json: " + ", ".join(bad))
    return sha_file(os.path.join(RV, "FROZEN.json"))


def environment():
    def out(cmd):
        r = subprocess.run(cmd, capture_output=True, text=True, env=ENV)
        return (r.stdout + r.stderr).strip() if r.returncode == 0 else "FAILED: " + (r.stdout + r.stderr).strip()
    env = {"py_r": tilde(PY_R), "py_t": tilde(PY_T), "node": out([NODE, "--version"]),
           "flint": out([PY_R, "-c", "import flint; print(flint.__version__)"]),
           "py_r_has_torch": out([PY_R, "-c", "import importlib.util as u; print(u.find_spec('torch') is not None)"]),
           "torch": out([PY_T, "-c", "import torch; print(torch.__version__)"]),
           "python": out([PY_R, "--version"]), "uname": out(["uname", "-a"]),
           "cpu": out(["sysctl", "-n", "machdep.cpu.brand_string"]), "ncpu": out(["sysctl", "-n", "hw.ncpu"]),
           "power": out(["pmset", "-g", "batt"]).split("\n")[0], "caffeinate": os.environ.get("CONFIRM_CAFFEINATE")}
    bad = []
    if env["flint"] != "0.9.0":
        bad.append("python-flint is %s, not 0.9.0" % env["flint"])
    if env["py_r_has_torch"] != "False":
        bad.append("the timing Python has torch installed")
    if env["torch"] != "2.15.0":
        bad.append("torch is %s, not 2.15.0" % env["torch"])
    if env["node"] != "v24.14.1":
        bad.append("node is %s, not v24.14.1" % env["node"])
    return env, bad


# ---------------------------------------------------------------- the matrix

def matrix_cells():
    widths = jload(os.path.join(PILOT, "out", "attempt-1", "widths.json"))["widths"]
    cfg = jload(os.path.join(PILOT, "out", "attempt-1", "configs.json"))["models"]
    cells = []
    for m, role in (("H-BAND", "primary"), ("RELU", "primary"), ("H-STEP", "secondary"), ("HAT", "secondary")):
        pk = cfg[m]["pick"]
        cells.append({"cell": "%s@matched" % m, "model": m, "width": widths[m]["width"], "role": role,
                      "lr": pk["lr"], "knob": pk["knob"]})
    for m in PRIMARY:
        pk = cfg[m]["pick"]
        cells.append({"cell": "%s@64" % m, "model": m, "width": 64, "role": "secondary (equal width)",
                      "lr": pk["lr"], "knob": pk["knob"]})
    return cells


def fit_name(c, seed):
    return "%s-w%d-lr%s-k%s-s%d" % (c["model"], c["width"], c["lr"], c["knob"].replace("/", "_"), seed)


def cell_of(ctx, name):
    return next(c for c in ctx["cells"] if c["cell"] == name)


# ---------------------------------------------------------------- data access (after the freeze only)

def load_test(att, ctx):
    if not os.path.exists(att.p("frozen.json")):
        raise Refused("control", "a test read was attempted before frozen.json was written")
    d = testdata.load(ctx["data_dir"], ctx["pins_path"], ctx["dry"], ctx.get("n_test"))
    return d


def export_path(att, name):
    return att.p("fits", name + ".export.json")


def check_export(att, name):
    fz = jload(att.p("frozen.json"))
    body = open(export_path(att, name), "rb").read()
    if hashlib.sha256(body).hexdigest() != fz["exports"][name]:
        raise Refused("data", "export %s differs from frozen.json" % name)
    return body


# ---------------------------------------------------------------- stage: train

def stage_train(att, ctx, jobs):
    os.makedirs(att.p("fits"), exist_ok=True)
    plan = [(c, s) for c in ctx["cells"] for s in ctx["seeds"]]  # primary cells first, seed order
    att.log("train: %d fits, %d at once (%s)" % (len(plan), jobs, "UNTRAINED, dry run" if ctx["dry"] else "train.py"))
    log = open(att.p("fits.jsonl"), "a")

    def one(cs):
        c, s = cs
        n = fit_name(c, s)
        row = {"name": n, "cell": c["cell"], "model": c["model"], "width": c["width"], "lr": c["lr"], "knob": c["knob"],
               "seed": s, "role": c["role"], "start": utc()}
        if ctx["dry"]:
            assert s in DRY_SEEDS
            cmd = [PY_T, os.path.join(HERE, "fidelity_t.py"), "untrained", att.p("fits"), c["model"], str(c["width"]),
                   c["lr"], c["knob"], str(s), ctx["synthetic_val"]]
        else:
            cmd = [PY_T, os.path.join(PILOT, "train.py"), att.p("fits"), c["model"], str(c["width"]), c["lr"],
                   c["knob"], str(s)]
        p = subprocess.run(cmd, capture_output=True, text=True, env=ENV)
        row["exit"] = p.returncode
        row["out"] = tilde(p.stdout + p.stderr)[-1500:]
        fp = att.p("fits", n + ".fit.json")
        if p.returncode == 0 and os.path.exists(fp):
            fit = jload(fp)
            row["status"] = fit["status"]
            row["export_sha256"] = fit.get("export_sha256")
            row["fidelity_reload_equal"] = fit.get("reload_classes_equal")
            row["train_wall_s"] = fit.get("train_wall_s")
            if fit["status"] == "done" and not fit.get("reload_classes_equal"):
                row["status"] = "fidelity"   # REFUSED (fidelity): the reloaded export does not give the trained classes
        else:
            row["status"] = "error"          # REFUSED (resources), listed as missing
        row["end"] = utc()
        return row

    rows = []
    with ThreadPoolExecutor(jobs) as ex:
        for row in ex.map(one, plan):
            log.write(json.dumps(row, sort_keys=True) + "\n")
            log.flush()
            att.log("fit %s %s" % (row["name"], row["status"]))
            rows.append(row)
    log.close()
    return {"fits": len(rows), "done": sum(r["status"] == "done" for r in rows)}


# ---------------------------------------------------------------- stage: freeze

def stage_freeze(att, ctx):
    rows = [json.loads(l) for l in open(att.p("fits.jsonl"))]
    exports, fits = {}, {}
    for r in rows:
        fp = att.p("fits", r["name"] + ".fit.json")
        if os.path.exists(fp):
            fits[r["name"]] = sha_file(fp)
        ep = export_path(att, r["name"])
        if os.path.exists(ep):
            exports[r["name"]] = sha_file(ep)
            if r.get("export_sha256") and exports[r["name"]] != r["export_sha256"]:
                raise Refused("data", "export %s differs from its fit record" % r["name"])
    obj = {"what": "PREREG-R2 frozen.json: the sha256 of the fit log and of every export (and fit record), written "
                   "before any test file is read and before any certificate",
           "written": utc(), "fits_jsonl": sha_file(att.p("fits.jsonl")), "exports": exports, "fit_records": fits,
           "fits": {r["name"]: {"status": r["status"], "cell": r["cell"], "seed": r["seed"]} for r in rows}}
    jdump(att.p("frozen.json"), obj)
    att.log("frozen.json written, sha256 %s, %d exports" % (sha_file(att.p("frozen.json")), len(exports)))
    return {"frozen_sha256": sha_file(att.p("frozen.json")), "exports": len(exports)}


# ---------------------------------------------------------------- stage: latency (descriptive)

def stage_latency(att, ctx, jobs):
    fz = jload(att.p("frozen.json"))
    os.makedirs(att.p("latency"), exist_ok=True)

    def one(name):
        f = fz["fits"][name]
        c = cell_of(ctx, f["cell"])
        cmd = [PY_T, os.path.join(HERE, "fidelity_t.py"), "latency", export_path(att, name), c["model"],
               str(c["width"]), c["knob"]] + ([ctx["synthetic_val"]] if ctx["dry"] else [])
        p = subprocess.run(cmd, capture_output=True, text=True, env=ENV)
        res = {"name": name, "exit": p.returncode}
        if p.returncode == 0:
            res.update(json.loads(p.stdout.strip().split("\n")[-1]))
        else:
            res["out"] = tilde(p.stdout + p.stderr)[-800:]
        return res
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(one, sorted(fz["exports"])))
    jdump(att.p("latency", "latency.json"), {"written": utc(), "rows": res})
    return {"ok": sum(r["exit"] == 0 for r in res), "of": len(res)}


# ---------------------------------------------------------------- stage: accuracy (A and B)

def cmd_acc_a(att_dir, name):
    """Internal, in PY_R (no torch): A's exact classes of one export on every test image (A's frozen forward)."""
    att = Attempt(att_dir)
    ctx = att.ctx()
    fz = jload(os.path.join(RV, "FROZEN.json"))["verifier_A"]["decision_code"]
    for fn in ("forward.py", "netform.py", "qnum.py", "units.py"):
        if sha_file(os.path.join(RV, fn)) != fz[fn]:
            raise Refused("control", "code/rv/%s differs from FROZEN.json" % fn)
    sys.path.insert(0, RV)
    from flint import fmpq
    from netform import parse_export
    from forward import forward, correct
    body = check_export(att, name)
    c0 = time.process_time_ns()
    net = parse_export(body)
    d = load_test(att, ctx)
    P = [fmpq(p, 255) for p in range(256)]
    cls, ok = [], 0
    for i in range(d["n"]):
        h = forward(net, [P[b] for b in d["pixels"][i * 784:(i + 1) * 784]])
        zs = [h[k] for k in net.out_units]
        top = max(zs)
        c = zs.index(top) if zs.count(top) == 1 else -1
        good = correct(net, h, d["labels"][i])
        assert good == (c == d["labels"][i])
        ok += good
        cls.append(c)
    jdump(att.p("acc", name + ".a.json"), {"name": name, "export_sha256": hashlib.sha256(body).hexdigest(),
                                           "n": d["n"], "correct": ok, "classes": cls, "data_sha256": d["sha256"],
                                           "cpu_ns": time.process_time_ns() - c0,
                                           "evaluator": {fn: fz[fn] for fn in ("forward.py", "netform.py", "qnum.py",
                                                                               "units.py")}}, indent=None)
    print(name, ok, d["n"])


def stage_accuracy(att, ctx, jobs, names, out_file="accuracy.json"):
    """A and B on the exports named. Before the timed passes: the primary exports only (B's forward on a w = 256 ReLU
    or HAT export is slow); the secondary exports are evaluated in the secondary stage (descriptive)."""
    fz = jload(att.p("frozen.json"))
    fz = dict(fz, exports={n: h for n, h in fz["exports"].items() if n in names})
    os.makedirs(att.p("acc"), exist_ok=True)
    d = load_test(att, ctx)
    raw = att.p("testdata-raw")
    os.makedirs(raw, exist_ok=True)
    with open(os.path.join(raw, "images.idx3"), "wb") as f:
        f.write(d["raw_images"])
    with open(os.path.join(raw, "labels.idx1"), "wb") as f:
        f.write(d["raw_labels"])
    att.log("accuracy: test data read after the freeze; raw IDX sha256 images %s labels %s; %d exports, %d jobs"
            % (d["sha256"]["images_raw"], d["sha256"]["labels_raw"], len(fz["exports"]), jobs))
    # longest first: B's forward on a ReLU or HAT export (about 0.35 s per image at w = 256 in the dry run) dwarfs
    # B on G or S units (0.07 s) and A (0.02 s); starting them first shortens the stage (scheduling only)
    def cost_rank(t):
        who, n = t
        if who == "B" and (n.startswith("RELU-") or n.startswith("HAT-")):
            return 0
        return 1 if who == "B" else 2
    tasks = sorted([(w, n) for n in sorted(fz["exports"]) for w in ("A", "B")], key=cost_rank)

    def one(t):
        who, name = t
        if who == "A":
            e, cpu, wall = run_rusage([PY_R, os.path.join(HERE, "run_confirm.py"), "_acc_a", att.d, name],
                                      att.p("acc", name + ".a.stdout"))
            return {"who": "A", "name": name, "exit": e, "cpu_ns": cpu, "wall_ns": wall}
        check_export(att, name)
        e, cpu, wall = run_rusage([NODE, os.path.join(CHECKB, "forward-images.js"), "--images",
                                   os.path.join(raw, "images.idx3"), "--labels", os.path.join(raw, "labels.idx1"),
                                   "--export", export_path(att, name), "--out", att.p("acc", name + ".b.jsonl")],
                                  att.p("acc", name + ".b.stdout"))
        return {"who": "B", "name": name, "exit": e, "cpu_ns": cpu, "wall_ns": wall}
    with ThreadPoolExecutor(jobs) as ex:
        runs = list(ex.map(one, tasks))
    shutil.rmtree(raw)  # derived from the pinned files; its sha256 is in accuracy.json
    # compare A and B on every image
    out = {}
    for name in sorted(fz["exports"]):
        r = {"name": name}
        a = att.p("acc", name + ".a.json")
        b = att.p("acc", name + ".b.jsonl")
        if not (os.path.exists(a) and os.path.exists(b)):
            r["status"] = "missing"
            out[name] = r
            continue
        A = jload(a)
        lines = [json.loads(l) for l in open(b) if l.strip()]
        try:
            summ = json.loads(open(att.p("acc", name + ".b.stdout")).read().strip().split("\n")[-1])
        except ValueError:
            r["status"] = "B's summary line is missing"
            out[name] = r
            continue
        if summ["pins"]["images"] != d["sha256"]["images_raw"] or summ["pins"]["labels"] != d["sha256"]["labels_raw"] \
                or summ["pins"]["exports"][0] != fz["exports"][name]:
            r["status"] = "B read other inputs"
            out[name] = r
            continue
        bcls = [(-1 if l["class"][0] is None else l["class"][0]) for l in lines]
        bok = [bool(l["correct"][0]) for l in lines]
        labels_b = [l["label"] for l in lines]
        dis = [i for i in range(d["n"]) if bcls[i] != A["classes"][i]]
        r.update({"n": d["n"], "a_correct": A["correct"], "b_correct": sum(bok), "disagreements": len(dis),
                  "disagreement_indices": dis[:50], "labels_equal": labels_b == d["labels"],
                  "a_cpu_ns": A["cpu_ns"], "status": "agree" if not dis and labels_b == d["labels"] and
                  sum(bok) == A["correct"] else "DISAGREE"})
        out[name] = r
    jdump(att.p(out_file), {"written": utc(), "data_sha256": d["sha256"], "files": d["files"],
                            "per_export": out, "runs": runs})
    return {"agree": sum(v["status"] == "agree" for v in out.values()), "of": len(out),
            "a_cpu_s_median": sorted(r["cpu_ns"] for r in runs if r["who"] == "A")[len(out) // 2] / 1e9,
            "b_cpu_s_median": sorted(r["cpu_ns"] for r in runs if r["who"] == "B")[len(out) // 2] / 1e9}


# ---------------------------------------------------------------- stage: select (T3)

def stage_select(att, ctx):
    fz = jload(att.p("frozen.json"))
    acc = jload(att.p("accuracy.json"))["per_export"]
    labels = load_test(att, ctx)["labels"]
    orders = ctx["orders"]
    sel = {"what": "per seed, the first K test images in the sealed order that BOTH primary arms classify correctly, "
                   "by A's and B's exact forwards (DEV-PROTOCOL-R2 section 3; check T3)",
           "k": ctx["k"], "seeds": {}, "written": utc()}
    for s in ctx["seeds"]:
        e = {"nets": {}, "refused": None}
        okA = {}
        for m in PRIMARY:
            n = fit_name(cell_of(ctx, "%s@matched" % m), s)
            st = fz["fits"][n]["status"]
            e["nets"][m] = {"name": n, "status": st, "sha256": fz["exports"].get(n)}
            if st != "done":
                okA[m] = None
                continue
            a = jload(att.p("acc", n + ".a.json"))
            if acc[n]["status"] != "agree":
                e["refused"] = "control (A and B disagree on a test image of %s)" % n
            okA[m] = [c == y for c, y in zip(a["classes"], labels)]
        live = [m for m in PRIMARY if okA[m] is not None]
        order = orders[str(s)]
        testdata.check_order(order, len(labels))
        both = [j for j in order if live and all(okA[m][j] for m in live)]
        e["both_correct_count"] = len(both)
        e["live_arms"] = live
        e["images"] = both[:ctx["k"]]
        if len(both) < ctx["k"]:
            e["refused"] = e["refused"] or "data (T3: %d images both arms classify correctly, fewer than K = %d)" % (
                len(both), ctx["k"])
        sel["seeds"][str(s)] = e
    jdump(att.p("selection.json"), sel)
    return {str(s): sel["seeds"][str(s)]["both_correct_count"] for s in ctx["seeds"]}


# ---------------------------------------------------------------- stages: pass 1 and pass 2 (verifier A, timed)

def cmd_pass(att_dir, pas, seed, cell_names=None, eps=EPS, k=None, out_name=None):
    """Internal, in PY_R (no torch, one thread): verifier A on one seed's queries, one query at a time, in this one
    process. Primary (cell_names None): the two primary arms alternating per image. Secondary: the cells given."""
    att = Attempt(att_dir)
    ctx = att.ctx()
    fz = jload(os.path.join(RV, "FROZEN.json"))
    for fn, h in fz["verifier_A"]["decision_code"].items():
        if sha_file(os.path.join(RV, fn)) != h:
            raise Refused("control", "code/rv/%s differs from FROZEN.json" % fn)
    sys.path.insert(0, RV)
    from netform import parse_export
    from verify import verify, to_json
    import cost
    sel = jload(att.p("selection.json"))["seeds"][str(seed)]
    imgs = sel["images"] if k is None else sel["images"][:k]
    d = load_test(att, ctx)
    primary = cell_names is None
    arms = PRIMARY if primary else cell_names
    nets, load_ns = {}, {}
    for a in arms:
        n = sel["nets"][a]["name"] if primary else fit_name(cell_of(ctx, a), seed)
        if jload(att.p("frozen.json"))["fits"][n]["status"] != "done":
            nets[a] = None
            continue
        body = check_export(att, n)
        t0 = time.process_time_ns()
        nets[a] = (n, parse_export(body))
        load_ns[a] = time.process_time_ns() - t0
    od = att.p(out_name or ("pass%d" % pas), "seed-%d" % seed)
    os.makedirs(os.path.join(od, "certs"), exist_ok=True)
    os.makedirs(os.path.join(od, "queries"), exist_ok=True)
    meta = {"pass": pas, "seed": seed, "pid": os.getpid(), "start": utc(), "loadavg_start": os.getloadavg(),
            "export_load_cpu_ns": load_ns, "eps": eps, "arms": arms, "images": imgs}
    res = open(os.path.join(od, "results.jsonl"), "a")
    for pos, j in enumerate(imgs):
        order = arms if (not primary or pos % 2 == 0) else arms[::-1]
        x = [str(Fraction(b, 255)) for b in d["pixels"][j * 784:(j + 1) * 784]]
        for a in order:
            fid = "s%d-%s-t%d" % (seed, a.replace("@", "_"), j)
            if nets[a] is None:   # a non-finite or failed fit: its queries are not run, charged C (PREREG-R2)
                res.write(json.dumps({"seed": seed, "arm": a, "position": pos, "test_index": j, "verdict": "NOT RUN",
                                      "charged_ns": C_NS, "fid": fid}, sort_keys=True) + "\n")
                continue
            n, net = nets[a]
            q = {"format": "rv-query/1", "id": "r2c/s%d/%s/t%d" % (seed, a, j), "network_sha256": net.sha256,
                 "x": x, "eps": eps, "clip": True, "label": d["labels"][j]}
            qtext = json.dumps(q, sort_keys=True) + "\n"
            with open(os.path.join(od, "queries", fid + ".query.json"), "w") as f:
                f.write(qtext)
            load1 = os.getloadavg()
            w_start = utc()
            w0 = time.perf_counter_ns()
            cert = to_json(verify(net, q))
            wall_ns = time.perf_counter_ns() - w0
            body = (json.dumps(cert, sort_keys=True) + "\n").encode()
            cpath = os.path.join(od, "certs", fid + ".cert.json" + (".gz" if pas == 2 else ""))
            if pas == 2:
                with gzip.GzipFile(cpath, "wb", mtime=0) as f:
                    f.write(body)
            else:
                with open(cpath, "wb") as f:
                    f.write(body)
            st = cert["stats"]
            row = {"seed": seed, "arm": a, "net": n, "network_sha256": net.sha256, "position": pos,
                   "first_at_image": order[0] == a, "test_index": j, "label": d["labels"][j], "eps": eps,
                   "verdict": cert["verdict"], "refusal": cert["refusal"], "cpu_ns": st["cpu_ns"],
                   "charged_ns": cost.charged_ns(cert), "wall_ns": wall_ns, "nodes": st["nodes"], "lps": st["lps"],
                   "pivots": st["pivots"], "max_depth": st["max_depth"], "cpu_cap_ns": st["cpu_cap_ns"],
                   "node_cap": st["node_cap"], "cert_bytes": len(body), "cert_sha256": hashlib.sha256(body).hexdigest(),
                   "query_sha256": hashlib.sha256(qtext.encode()).hexdigest(), "fid": fid,
                   "loadavg_before": [round(v, 2) for v in load1], "start_utc": w_start, "pid": os.getpid()}
            res.write(json.dumps(row, sort_keys=True) + "\n")
            res.flush()
            print("%s s%d %-14s t%-5d %-9s cpu %6d ms nodes %5d bytes %8d" % (
                "pass%d" % pas, seed, a, j, cert["verdict"], st["cpu_ns"] // 10 ** 6, st["nodes"], len(body)),
                flush=True)
    res.close()
    meta["end"] = utc()
    meta["loadavg_end"] = os.getloadavg()
    jdump(os.path.join(od, "meta.json"), meta)


def stage_pass(att, ctx, pas, b_pool=None):
    sel = jload(att.p("selection.json"))["seeds"]
    os.makedirs(att.p("pass%d" % pas), exist_ok=True)
    for s in ctx["seeds"]:
        od = att.p("pass%d" % pas, "seed-%d" % s)
        mark = "pass%d-seed-%d" % (pas, s)
        if att.done(mark):
            continue
        if os.path.exists(od):   # an interrupted seed: kept aside, redone as a new attempt of that seed (D8)
            k = 1
            while os.path.exists(od + ".partial-%d" % k):
                k += 1
            os.rename(od, od + ".partial-%d" % k)
            att.log("pass%d seed %d: interrupted output kept as seed-%d.partial-%d; the seed is redone" % (pas, s, s, k))
        if sel[str(s)]["refused"] and not sel[str(s)]["images"]:
            att.log("pass%d seed %d: no images (%s)" % (pas, s, sel[str(s)]["refused"]))
            att.mark(mark, {"skipped": sel[str(s)]["refused"]})
            continue
        att.log("pass%d seed %d: start (one process, loadavg %s)" % (pas, s, os.getloadavg()))
        e, cpu, wall = run_rusage([PY_R, os.path.join(HERE, "run_confirm.py"), "_pass", att.d, str(pas), str(s)],
                                  att.p("pass%d" % pas, "seed-%d.stdout" % s))
        att.log("pass%d seed %d: exit %d, process CPU %.1f s, wall %.1f s" % (pas, s, e, cpu / 1e9, wall / 1e9))
        if e != 0:
            raise Refused("resources", "pass %d seed %d exited %d" % (pas, s, e))
        att.mark(mark, {"cpu_ns": cpu, "wall_ns": wall})
        if b_pool is not None and pas == 1:
            for r in (json.loads(l) for l in open(os.path.join(od, "results.jsonl"))):
                b_pool.submit(r)


# ---------------------------------------------------------------- stage: checkb (T1)

class BPool:
    """Checker B on certificates, one node process per certificate, `jobs` at once. background=True runs each B
    under `taskpolicy -b` (background QoS: on Apple silicon, the efficiency cores), for --b-when parallel."""

    def __init__(self, att, jobs, background, out_name="checkb", pass_dir="pass1"):
        self.att, self.background, self.pass_dir = att, background, pass_dir
        self.ex = ThreadPoolExecutor(jobs)
        self.futs = []
        self.od = att.p(out_name)
        os.makedirs(os.path.join(self.od, "out"), exist_ok=True)
        self.res = open(os.path.join(self.od, "checkb.jsonl"), "a")
        self.lock = threading.Lock()

    def submit(self, row):
        if row["verdict"] == "NOT RUN":
            return
        self.futs.append(self.ex.submit(self.one, row))

    def one(self, r):
        sd = self.att.p(self.pass_dir, "seed-%d" % r["seed"])
        e = export_path(self.att, r["net"])
        q = os.path.join(sd, "queries", r["fid"] + ".query.json")
        c = os.path.join(sd, "certs", r["fid"] + ".cert.json")
        o = os.path.join(self.od, "out", r["fid"] + ".jsonl")
        cmd = ([("/usr/sbin/taskpolicy"), "-b"] if self.background else []) + \
              [NODE, os.path.join(CHECKB, "checkb.js"), "files", e, q, c, "--out", o]
        start = utc()
        ex, cpu, wall = run_rusage(cmd, os.path.join(self.od, "out", r["fid"] + ".stdout"))
        got = json.loads(open(o).readline()) if os.path.exists(o) else None
        line = {"fid": r["fid"], "seed": r["seed"], "arm": r["arm"], "test_index": r["test_index"],
                "a_verdict": r["verdict"], "a_refusal_kind": (r["refusal"] or {}).get("kind"), "b_exit": ex,
                "b_result": got and got.get("result"), "b_verdict": got and got.get("verdict"),
                "b_reason": got and got.get("reason"), "b_cpu_ns": cpu, "b_wall_ns": wall, "start_utc": start,
                "cert_bytes": r["cert_bytes"], "background": self.background}
        with self.lock:
            self.res.write(json.dumps(line, sort_keys=True) + "\n")
            self.res.flush()
        return line

    def finish(self):
        out = [f.result() for f in self.futs]
        self.ex.shutdown()
        self.res.close()
        return out


def t1_status(a_verdict, a_kind, b_result, b_verdict):
    """T1: B accepts every CERTIFIED or REFUTED primary verdict; a REFUSED (resources) certificate is not judged by B
    (NO-CLAIM). Returns None when the query stands, else the reason it is REFUSED (control)."""
    if a_verdict == "NOT RUN":
        return None
    if a_verdict in ("CERTIFIED", "REFUTED"):
        if b_result == "ACCEPT" and b_verdict == a_verdict:
            return None
        return "B %s (%s) on A's %s" % (b_result, b_verdict, a_verdict)
    if a_verdict == "REFUSED":
        if a_kind != "resources":
            return "A refused for %s" % a_kind
        return None if b_result == "NO-CLAIM" else "B %s on a REFUSED (resources) certificate" % b_result
    return "unknown A verdict %s" % a_verdict


# ---------------------------------------------------------------- stage: summary (the two rule implementations)

def rule_count(rows, k=KTH):
    """The first implementation (Python, a count). rows: per seed {T_band, T_relu, c_band, c_relu, n_test}."""
    nplus = nminus = 0
    per = []
    for r in rows:
        if r["T_relu"] == 0:   # a seed with no query run (refused upstream): it meets neither condition
            per.append({"seed": r["seed"], "rho": None, "plus": False, "minus": False})
            continue
        rho = Fraction(r["T_band"], r["T_relu"])
        ab, ar = Fraction(r["c_band"], r["n_test"]), Fraction(r["c_relu"], r["n_test"])
        p = rho <= Fraction(1, 2) and ab >= ar - DELTA
        m = rho >= 2 and ar >= ab - DELTA
        nplus += p
        nminus += m
        per.append({"seed": r["seed"], "rho": str(rho), "plus": p, "minus": m})
    vplus, vminus = nplus >= k, nminus >= k
    return {"implementation": "count (run_confirm.py, Python Fraction)", "k": k, "per_seed": per, "n_plus": nplus,
            "n_minus": nminus, "vplus": vplus, "vminus": vminus,
            "reading": "V+" if vplus else ("V-" if vminus else "inconclusive")}


def rule_order(plan_or_rows, mode, att_dir, tag):
    path = os.path.join(att_dir, "rule_b.%s.in.json" % tag)
    jdump(path, plan_or_rows)
    out = os.path.join(att_dir, "rule_b.%s.out.json" % tag)
    p = subprocess.run([NODE, os.path.join(HERE, "rule_b.js"), mode, path, "--out", out], capture_output=True,
                       text=True)
    if p.returncode != 0:
        return {"error": tilde(p.stdout + p.stderr)}
    return jload(out)


def pass_rows(att, ctx, pas):
    sel = jload(att.p("selection.json"))["seeds"]
    acc = jload(att.p("accuracy.json"))["per_export"]
    rows, queries = [], []
    for s in ctx["seeds"]:
        e = sel[str(s)]
        res = [json.loads(l) for l in open(att.p("pass%d" % pas, "seed-%d" % s, "results.jsonl"))] \
            if os.path.exists(att.p("pass%d" % pas, "seed-%d" % s, "results.jsonl")) else []
        queries += res
        T = {m: sum(r["charged_ns"] for r in res if r["arm"] == m) for m in PRIMARY}
        c = {m: (acc[e["nets"][m]["name"]]["a_correct"] if e["nets"][m]["status"] == "done" else 0) for m in PRIMARY}
        rows.append({"seed": s, "T_band": T["H-BAND"], "T_relu": T["RELU"], "c_band": c["H-BAND"],
                     "c_relu": c["RELU"], "n_test": ctx["n_test"], "queries": len(res),
                     "refused": e["refused"]})
    return rows, queries


def b_plan(att, ctx, pas):
    sel = jload(att.p("selection.json"))["seeds"]
    seeds = []
    for s in ctx["seeds"]:
        e = sel[str(s)]
        res = [json.loads(l) for l in open(att.p("pass%d" % pas, "seed-%d" % s, "results.jsonl"))]
        qs = {m: [] for m in PRIMARY}
        for r in res:
            if r["verdict"] == "NOT RUN":
                continue
            qs[r["arm"]].append(att.p("pass%d" % pas, "seed-%d" % s, "certs",
                                      r["fid"] + ".cert.json" + (".gz" if pas == 2 else "")))
        seeds.append({"seed": s, "n_test": ctx["n_test"], "queries": qs,
                      "b_forward": {m: (att.p("acc", e["nets"][m]["name"] + ".b.jsonl")
                                        if e["nets"][m]["status"] == "done" else None) for m in PRIMARY}})
    return {"k": ctx["kth"], "c_ns": str(C_NS), "seeds": seeds}


def stage_summary(att, ctx):
    fz = jload(att.p("frozen.json"))
    sel = jload(att.p("selection.json"))["seeds"]
    acc = jload(att.p("accuracy.json"))["per_export"]
    kth = ctx["kth"]
    out = {"what": "PREREG-R2 summary: per seed T_s, rho_s and the accuracies, the two rule implementations on pass 1 "
                   "and pass 2, and checks T1 to T3. A reading, not a verdict: the record decides (I5).",
           "written": utc(), "k_images": ctx["k"], "k_seeds": kth, "dry": ctx["dry"], "passes": {}}
    refusals = []
    for f, v in fz["fits"].items():
        if f in [sel[str(s)]["nets"][m]["name"] for s in ctx["seeds"] for m in PRIMARY]:
            if v["status"] == "error":
                refusals.append(("resources", "primary fit %s raised an error" % f))
            elif v["status"] == "fidelity":
                refusals.append(("fidelity", "primary fit %s: the reloaded export does not give its classes" % f))
    for s in ctx["seeds"]:
        e = sel[str(s)]
        if e["refused"]:
            kind = e["refused"].split(" ")[0]
            refusals.append((kind, "seed %d: %s" % (s, e["refused"])))
        for m in PRIMARY:
            n = e["nets"][m]["name"]
            if e["nets"][m]["status"] == "done" and acc[n]["status"] != "agree":
                refusals.append(("control", "%s: A and B disagree (%s)" % (n, acc[n]["status"])))
    for pas in (1, 2):
        rows, queries = pass_rows(att, ctx, pas)
        cnt = rule_count(rows, kth)
        order = rule_order(b_plan(att, ctx, pas), "files", att.d, "pass%d" % pas)
        agree = "error" not in order and order["vplus"] == cnt["vplus"] and order["vminus"] == cnt["vminus"]
        # the order statistic read B's accuracies and the certificate files; check its per-seed numbers too
        if "error" not in order:
            for r, o in zip(rows, order["per_seed"]):
                if (str(r["T_band"]), str(r["T_relu"]), str(r["c_band"]), str(r["c_relu"])) != \
                        (o["T_band"], o["T_relu"], o["c_band"], o["c_relu"]):
                    agree = False
        verd = {}
        for r in queries:
            key = r["verdict"] if r["verdict"] != "REFUSED" else "REFUSED (%s)" % r["refusal"]["kind"]
            verd.setdefault(r["arm"], {}).setdefault(key, 0)
            verd[r["arm"]][key] += 1
        out["passes"][str(pas)] = {"per_seed": [dict(r, rho=str(Fraction(r["T_band"], r["T_relu"]))
                                                     if r["T_relu"] else None) for r in rows],
                                   "count": cnt, "order_statistic": order, "implementations_agree": agree,
                                   "verdict_counts": verd}
        if not agree:
            refusals.append(("control", "pass %d: the two rule implementations disagree" % pas))
    # T1, from pass 1's certificates and B's results
    t1 = []
    bres = {}
    if os.path.exists(att.p("checkb", "checkb.jsonl")):
        for l in open(att.p("checkb", "checkb.jsonl")):
            r = json.loads(l)
            bres[r["fid"]] = r
    _, q1 = pass_rows(att, ctx, 1)
    for r in q1:
        b = bres.get(r["fid"])
        why = t1_status(r["verdict"], (r.get("refusal") or {}).get("kind"), b and b["b_result"], b and b["b_verdict"])
        if why:
            t1.append({"fid": r["fid"], "why": why})
    if t1:
        refusals.append(("control", "T1: %d primary queries not accepted by B" % len(t1)))
    out["T1"] = {"failures": t1, "b_checked": len(bres), "queries": len(q1),
                 "b_cpu_s_by_arm_and_verdict": b_times(bres.values())}
    r1 = out["passes"]["1"]["count"]["reading"]
    r2 = out["passes"]["2"]["count"]["reading"]
    out["T2"] = {"pass1": r1, "pass2": r2, "equal": r1 == r2, "comparator": t2_compare(
        [dict(r) for r in pass_rows(att, ctx, 1)[0]], [dict(r) for r in pass_rows(att, ctx, 2)[0]], kth)}
    if r1 != r2:
        refusals.append(("control", "T2: pass 1 reads %s, pass 2 reads %s" % (r1, r2)))
    out["T3"] = {str(s): sel[str(s)]["both_correct_count"] for s in ctx["seeds"]}
    out["refusals"] = [{"kind": k, "why": w} for k, w in refusals]
    jdump(att.p("summary.json"), out)
    return {"pass1": r1, "pass2": r2, "refusals": len(refusals)}


def t2_compare(rows1, rows2, kth):
    """The T2 comparator: the reading of pass 2 against pass 1, from the per-seed rows (red control 15 uses it)."""
    a, b = rule_count(rows1, kth)["reading"], rule_count(rows2, kth)["reading"]
    return {"pass1": a, "pass2": b, "mismatch": a != b}


def b_times(rows):
    out = {}
    for r in rows:
        k = "%s %s" % (r["arm"], r["a_verdict"])
        out.setdefault(k, []).append(round(r["b_cpu_ns"] / 1e9, 2))
    return {k: {"n": len(v), "min": min(v), "median": sorted(v)[len(v) // 2], "max": max(v), "sum": round(sum(v), 1)}
            for k, v in out.items()}


# ---------------------------------------------------------------- stage: final

def stage_final(att, ctx):
    s = jload(att.p("summary.json"))
    c = jload(att.p("controls", "controls.json")) if os.path.exists(att.p("controls", "controls.json")) else None
    refusals = list(s["refusals"])
    if c is None:
        refusals.append({"kind": "control", "why": "controls.json is missing"})
    else:
        for item in c["controls"]:
            if not item["fired"]:
                refusals.append({"kind": "control", "why": "red control %s did not fire" % item["id"]})
    reading = s["passes"]["1"]["count"]
    if refusals:
        kinds = sorted(set(r["kind"] for r in refusals))
        vp = vm = "REFUSED (%s)" % ", ".join(kinds)
    else:
        vp = "CERTIFIED" if reading["vplus"] else "REFUTED"
        vm = "CERTIFIED" if reading["vminus"] else "REFUTED"
    if ctx["dry"]:   # a dry run decides nothing: its readings are labelled so no verdict word stands alone
        vp, vm = "DRY RUN, untrained networks, no verdict (the rules would give %s)" % vp, \
            "DRY RUN, untrained networks, no verdict (the rules would give %s)" % vm
    obj = {"what": "provisional verdicts by PREREG-R2's rules from this attempt's files; the record (with its own two "
                   "readers and --check) decides" + ("; DRY RUN on UNTRAINED networks and synthetic inputs: no "
                                                     "statement is decided" if ctx["dry"] else ""),
           "written": utc(), "V+": vp, "V-": vm, "reading_pass1": reading["reading"],
           "reading_pass2": s["passes"]["2"]["count"]["reading"], "refusals": refusals,
           "controls_fired": None if c is None else sum(i["fired"] for i in c["controls"]),
           "controls": None if c is None else len(c["controls"])}
    jdump(att.p("readings.json"), obj)
    return {"V+": vp, "V-": vm}


# ---------------------------------------------------------------- stage: secondary (descriptive)

def secondary_plan(ctx):
    plan = []
    for s in ctx["seeds"]:
        for cell in ("H-STEP@matched", "HAT@matched", "H-BAND@64", "RELU@64"):
            plan.append({"seed": s, "cells": [cell], "eps": EPS, "tag": "%s-eps1" % cell.replace("@", "_")})
        for e in SEC_EPS:
            plan.append({"seed": s, "cells": ["H-BAND@matched", "RELU@matched"], "eps": e,
                         "tag": "primary-eps%s" % e.split("/")[0]})
    return plan


def primary_names(ctx):
    return [fit_name(cell_of(ctx, "%s@matched" % m), s) for s in ctx["seeds"] for m in PRIMARY]


def stage_secondary(att, ctx, jobs, b_jobs, k=None):
    plan = secondary_plan(ctx)
    if not os.path.exists(att.p("accuracy-secondary.json")):
        fz = jload(att.p("frozen.json"))
        rest = [n for n in fz["exports"] if n not in primary_names(ctx)]
        att.log("secondary: accuracy of %d secondary exports by A and B" % len(rest))
        info = stage_accuracy(att, ctx, jobs, rest, "accuracy-secondary.json")
        att.log("secondary accuracy: %s" % json.dumps(info, sort_keys=True))
    att.log("secondary: %d (cell, seed, eps) jobs, %d at once, no verdict" % (len(plan), jobs))
    os.makedirs(att.p("secondary"), exist_ok=True)

    def one(p):
        name = "secondary/%s" % p["tag"]
        mark = "sec-%s-%d" % (p["tag"], p["seed"])
        if att.done(mark):
            return {"job": mark, "exit": 0, "skipped": True}
        cmd = [PY_R, os.path.join(HERE, "run_confirm.py"), "_secondary", att.d, str(p["seed"]), p["eps"],
               ",".join(p["cells"]), name] + ([str(k)] if k else [])
        os.makedirs(att.p(name), exist_ok=True)
        e, cpu, wall = run_rusage(cmd, att.p(name, "seed-%d.stdout" % p["seed"]))
        if e == 0:
            att.mark(mark, {"cpu_ns": cpu, "wall_ns": wall})
        return {"job": mark, "exit": e, "cpu_ns": cpu, "wall_ns": wall}
    with ThreadPoolExecutor(jobs) as ex:
        runs = list(ex.map(one, plan))
    # B on every secondary certificate
    rows = []
    for p in plan:
        rp = att.p("secondary", p["tag"], "seed-%d" % p["seed"], "results.jsonl")
        if os.path.exists(rp):
            rows += [dict(json.loads(l), tag=p["tag"]) for l in open(rp)]
    pools = {}
    for r in rows:
        if r["tag"] not in pools:
            pools[r["tag"]] = BPool(att, b_jobs, False, out_name="secondary/%s/checkb" % r["tag"],
                                    pass_dir="secondary/%s" % r["tag"])
        pools[r["tag"]].submit(r)
    blines = []
    for t, bp in pools.items():
        blines += [dict(l, tag=t) for l in bp.finish()]
    cells = {}
    for r in rows:
        key = "%s eps %s" % (r["arm"], r["eps"])
        c = cells.setdefault(key, {"queries": 0, "verdicts": {}, "charged_s": 0.0, "cpu_s": []})
        c["queries"] += 1
        v = r["verdict"] if r["verdict"] != "REFUSED" else "REFUSED (%s)" % (r.get("refusal") or {}).get("kind")
        c["verdicts"][v] = c["verdicts"].get(v, 0) + 1
        c["charged_s"] += r["charged_ns"] / 1e9
        if "cpu_ns" in r:
            c["cpu_s"].append(round(r["cpu_ns"] / 1e9, 3))
    bsum = {}
    for l in blines:
        bsum.setdefault(l["b_result"] or "none", 0)
        bsum[l["b_result"] or "none"] += 1
    jdump(att.p("secondary", "summary.json"), {"what": "DEV-PROTOCOL-R2 section 9, descriptive, no verdict",
                                               "written": utc(), "cells": cells, "b_results": bsum,
                                               "b_rejects": [l for l in blines if l["b_result"] == "REJECT"],
                                               "runs": runs})
    return {"queries": len(rows), "b": bsum, "failed_jobs": sum(r["exit"] != 0 for r in runs)}


# ---------------------------------------------------------------- the pipeline

STAGES = ["guard", "train", "freeze", "latency", "accuracy", "select", "pass1", "pass2", "checkb", "summary",
          "controls", "final"]


def guard(att, ctx, seal_commit):
    g = {"start": utc(), "dry": ctx["dry"]}
    if ctx["dry"]:
        g["seal"] = "BYPASSED: dry run on UNTRAINED networks and synthetic inputs only"
        if set(ctx["seeds"]) & set(jload(os.path.join(HERE, "seeds-confirm.json"))["seeds"]):
            raise Refused("statement", "a dry run may not use a confirmation seed")
    else:
        if not seal_commit:
            raise Refused("statement", "a confirmation run needs --seal-commit (PREREG-R2 sealed first, I8)")
        g["seal"] = check_seal(seal_commit)
        if os.environ.get("CONFIRM_CAFFEINATE") != "1":
            raise Refused("statement", "run through run_confirm.sh (caffeinate -i -s)")
    g["inputs_sha256"] = check_pins()
    g["frozen_json_sha256"] = check_frozen()
    env, bad = environment()
    g["environment"] = env
    if bad:
        raise Refused("resources", "; ".join(bad))
    sd = jload(os.path.join(HERE, "seeds-confirm.json"))
    seeds_dev = jload(os.path.join(PILOT, "seeds-dev.json"))["seeds"]
    if set(sd["seeds"]) & set(seeds_dev):
        raise Refused("statement", "a confirmation seed is a development seed")
    g["end"] = utc()
    if not os.path.exists(att.p("guard.json")):
        jdump(att.p("guard.json"), g)
    with open(att.p("guards.jsonl"), "a") as f:
        f.write(json.dumps(g, sort_keys=True) + "\n")
    return g


def new_context(args, dry):
    if dry:
        seeds = [int(s) for s in args.seeds.split(",")]
        kth = max(1, len(seeds) - 1)
    else:
        seeds = jload(os.path.join(HERE, "seeds-confirm.json"))["seeds"]
        kth = KTH
        assert len(seeds) == 10
    return {"dry": dry, "seeds": seeds, "k": args.k if dry else K, "kth": kth, "cells": matrix_cells(),
            "eps": EPS, "c_ns": C_NS, "seal_commit": getattr(args, "seal_commit", None)}


def dry_data(att, ctx, n_syn, n_val):
    """Dry run only: synthetic validation rows (for fidelity and latency) and a synthetic 'test' set whose labels are
    the majority float class of the UNTRAINED primary networks (so that some images pass the both-correct filter)."""
    import random
    rng = random.Random("r2-confirm-dry-run")

    def img(i):
        if i % 2 == 0:
            return [rng.randint(0, 255) for _ in range(784)]
        return [0 if rng.random() < 0.8 else rng.randint(1, 255) for _ in range(784)]
    syn = att.p("synthetic")
    os.makedirs(syn, exist_ok=True)
    jdump(os.path.join(syn, "val.json"), {"what": "dry run synthetic validation rows", "rows": [img(i) for i in
                                                                                                range(n_val)]}, None)
    test_rows = [img(i) for i in range(n_syn)]
    jdump(os.path.join(syn, "test-rows.json"), {"rows": test_rows}, None)
    ctx["synthetic_val"] = os.path.join(syn, "val.json")
    return test_rows


def dry_labels(att, ctx, test_rows):
    names = [fit_name(cell_of(ctx, "%s@matched" % m), s) for s in ctx["seeds"] for m in PRIMARY]
    code = ("import sys, json, collections; sys.path.insert(0, %r); import train, torch\n"
            "torch.set_num_threads(1)\n"
            "rows = json.load(open(%r))['rows']; X = torch.tensor(rows, dtype=torch.float32) / 255\n"
            "cls = []\n"
            "for p, m, w, tau in json.loads(sys.argv[1]):\n"
            "    net = train.reload(open(p).read(), w, m, tau)\n"
            "    with torch.no_grad(): cls.append(train.classes(net(X)))\n"
            "lab = []\n"
            "for i in range(len(rows)):\n"
            "    c = collections.Counter(v[i] for v in cls if v[i] >= 0)\n"
            "    lab.append(min(c, key=lambda k: (-c[k], k)) if c else 0)\n"
            "print(json.dumps(lab))\n") % (PILOT, att.p("synthetic", "test-rows.json"))
    spec = []
    for n in names:
        m = n.split("-w")[0]
        c = cell_of(ctx, "%s@matched" % m)
        tau = float(Fraction(c["knob"])) if m in ("H-BAND", "H-STEP") else None
        spec.append([export_path(att, n), m, c["width"], tau])
    p = subprocess.run([PY_T, "-c", code, json.dumps(spec)], capture_output=True, text=True, env=ENV)
    if p.returncode != 0:
        raise Refused("resources", "dry labels: " + p.stderr[-500:])
    labels = json.loads(p.stdout)
    pins = testdata.write_synthetic(att.p("synthetic"), test_rows, labels)
    ctx["data_dir"] = att.p("synthetic")
    ctx["pins_path"] = pins
    ctx["n_test"] = len(test_rows)
    return labels


def pipeline(args, dry):
    base = os.path.join(HERE, "out")
    att = Attempt(os.path.join(base, args.attempt))
    if dry and not args.attempt.startswith("dry-"):
        raise Refused("statement", "a dry run's attempt name starts with dry-")
    if not dry and args.attempt.startswith("dry-"):
        raise Refused("statement", "dry-* attempt names are for dry runs")
    if os.path.exists(att.d) and not args.resume:
        raise Refused("statement", "attempt %s exists; a retry is a new attempt (D8), or pass --resume" % args.attempt)
    os.makedirs(att.d, exist_ok=True)
    if os.path.exists(att.p("context.json")):
        ctx = att.ctx()
        if ctx["dry"] != dry:
            raise Refused("statement", "the attempt's mode differs")
    else:
        ctx = new_context(args, dry)
        jdump(att.p("context.json"), ctx)
    att.log("run_confirm %s attempt %s start%s; pid %d; argv %s" % ("DRY" if dry else "CONFIRMATION", args.attempt,
                                                                    " (resume)" if args.resume else "", os.getpid(),
                                                                    " ".join(sys.argv[1:])))
    b_pool = None
    try:
        for st in STAGES:
            if att.done(st) and st != "guard":   # the guard runs at every start, a resume included
                continue
            att.log("stage %s: start" % st)
            if st == "guard":
                info = guard(att, ctx, getattr(args, "seal_commit", None))
                info = {"seal": info["seal"], "inputs_sha256": info["inputs_sha256"]}
            elif st == "train":
                if dry:
                    test_rows = dry_data(att, ctx, args.n_syn, args.n_val)
                    jdump(att.p("context.json"), ctx)
                info = stage_train(att, ctx, args.jobs)
                if dry:
                    dry_labels(att, ctx, test_rows)
                else:
                    ctx["data_dir"], ctx["pins_path"] = testdata.REAL_DATA, testdata.REAL_PINS
                    ctx["n_test"] = testdata.N_TEST
                order = jload(os.path.join(HERE, "order-confirm.json"))["order"]
                if dry:   # the dry run's order: random.Random(seed).shuffle over the synthetic indices
                    import random
                    ctx["orders"] = {}
                    for s in ctx["seeds"]:
                        o = list(range(ctx["n_test"]))
                        random.Random(s).shuffle(o)
                        ctx["orders"][str(s)] = o
                else:
                    ctx["orders"] = {str(s): order[str(s)] for s in ctx["seeds"]}
                jdump(att.p("context.json"), ctx)
            elif st == "freeze":
                info = stage_freeze(att, ctx)
            elif st == "latency":
                info = stage_latency(att, ctx, args.jobs)
            elif st == "accuracy":
                info = stage_accuracy(att, ctx, args.jobs, primary_names(ctx))
            elif st == "select":
                info = stage_select(att, ctx)
            elif st == "pass1":
                if args.b_when == "parallel":
                    b_pool = BPool(att, args.b_jobs, True)
                stage_pass(att, ctx, 1, b_pool)
                info = None
            elif st == "pass2":
                stage_pass(att, ctx, 2)
                info = None
            elif st == "checkb":
                if b_pool is None:
                    b_pool = BPool(att, args.b_jobs, False)
                    for s in ctx["seeds"]:
                        rp = att.p("pass1", "seed-%d" % s, "results.jsonl")
                        if os.path.exists(rp):
                            for l in open(rp):
                                b_pool.submit(json.loads(l))
                lines = b_pool.finish()
                b_pool = None
                info = {"checked": len(lines), "results": {k: sum(1 for l in lines if l["b_result"] == k)
                                                           for k in ("ACCEPT", "REJECT", "NO-CLAIM", "ERROR", None)
                                                           if any(l["b_result"] == k for l in lines)}}
            elif st == "summary":
                info = stage_summary(att, ctx)
            elif st == "controls":
                import controls
                info = controls.run(att, ctx)
            elif st == "final":
                info = stage_final(att, ctx)
            att.mark(st, info)
            att.log("stage %s: end %s" % (st, json.dumps(info, sort_keys=True) if info is not None else ""))
        if not args.skip_secondary:
            if not att.done("secondary"):
                att.log("stage secondary: start")
                info = stage_secondary(att, ctx, args.sec_jobs, args.b_jobs, args.sec_k if dry else None)
                att.mark("secondary", info)
                att.log("stage secondary: end %s" % json.dumps(info, sort_keys=True))
    except Refused as e:
        att.log(str(e))
        att.log("run_confirm: exit 1")
        return 1
    except Exception:
        import traceback
        att.log("an error stopped the run:\n" + traceback.format_exc())
        att.log("run_confirm: exit 1")
        return 1
    att.log("run_confirm: every stage ran; exit 0")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd")
    for name in ("run", "dry"):
        p = sub.add_parser(name)
        p.add_argument("--attempt", required=True)
        p.add_argument("--jobs", type=int, default=6)
        p.add_argument("--b-jobs", type=int, default=6)
        p.add_argument("--b-when", choices=["after", "parallel"], default="after")
        p.add_argument("--sec-jobs", type=int, default=7)
        p.add_argument("--resume", action="store_true")
        p.add_argument("--skip-secondary", action="store_true")
        if name == "run":
            p.add_argument("--seal-commit")
        else:
            p.add_argument("--seeds", default=",".join(str(s) for s in DRY_SEEDS))
            p.add_argument("--k", type=int, default=4)
            p.add_argument("--n-syn", type=int, default=120)
            p.add_argument("--n-val", type=int, default=50)
            p.add_argument("--sec-k", type=int, default=2)
    p = sub.add_parser("pins")
    p.add_argument("--write", action="store_true")
    p.add_argument("--check", action="store_true")
    a = sys.argv[1:]
    if a and a[0] == "_acc_a":
        return cmd_acc_a(a[1], a[2]) or 0
    if a and a[0] == "_pass":
        return cmd_pass(a[1], int(a[2]), int(a[3])) or 0
    if a and a[0] == "_secondary":
        return cmd_pass(a[1], 1, int(a[2]), cell_names=a[4].split(","), eps=a[3],
                        k=int(a[6]) if len(a) > 6 else None, out_name=a[5]) or 0
    args = ap.parse_args()
    if args.cmd == "pins":
        if args.write:
            write_pins()
            return 0
        try:
            print("inputs.sha256 holds:", check_pins())
            return 0
        except Refused as e:
            print(e)
            return 1
    if args.cmd in ("run", "dry"):
        if args.cmd == "dry":
            for s in args.seeds.split(","):
                if int(s) not in DRY_SEEDS:
                    print("REFUSED (statement): dry-run seeds are %s only" % DRY_SEEDS)
                    return 2
        try:
            return pipeline(args, args.cmd == "dry")
        except Refused as e:
            print(e)
            return 1
    ap.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
