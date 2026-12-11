"""One training run of PREREG-CIRC (section "Training"): one arm, one seed, one r_train; writes one run folder.

Arms (PREREG-CIRC "The trained circuits"):
  XOR   n = 2, 2 gates, full DAG (gate k reads every raw input and every earlier gate): 3 + 4 = 7 trainable values;
  PAR   n = L, L gates, full DAG: L(3L + 1)/2 values;
  CHAIN n = L, L gates, the chain's mask: gate 1 reads y_1; gate k reads y_k and h_{k-1}: 2 + 3(L - 1) values.
Each gate is one torch.nn.Linear(fan_in, 1) over the features it reads (raw inputs first, then earlier gates, in index
order), created in gate order after torch.manual_seed(seed), so its weights and bias get PyTorch's default (fan-in)
initialization. The mask is applied by giving each gate only its reads.

Hidden gates: round 1's BandFn (corpus/neuron-network/confirm/models.py, sha256 checked before use; its verified
bytes are the bytes executed). The output gate's hard forward is G(t) = 1 iff 0 < t <= 1; during training only, the
loss is BCE against the target with p = G~(t)/G~(1/2), G~(t) = sigmoid(t/tau)*sigmoid((1 - t)/tau), computed in log
form so that every sample keeps its gradient (the coordinator's fix of 2026-12-11, after smoke attempt-1):
  log p = logsigmoid(t/tau) + logsigmoid((1 - t)/tau) - log G~(1/2), with no cap from below;
  log p is capped from above only: log p <= log(1 - 1e-6);
  log(1 - p) = log(-expm1(log p));
  loss = -mean[T log p + (1 - T) log(1 - p)].
(The first version clamped p to [1e-6, 1 - 1e-6], which stopped the gradient of every sample whose output
preactivation lay far from the band; it ran only in smoke attempt-1 and is not in this file.) Adam lr 1e-2, tau = 1/4, full batch, grad-norm clip 1.0, at most 5,000 steps; early stop when the
hard forward classifies every training sample correctly on 100 consecutive evaluations (round 1's loop: evaluate,
count the streak, stop or step). torch 2.15.0, float32, CPU, one thread, deterministic algorithms.

Every fit is kept (D8): non-finite and non-converged fits are written; an exception is written as REFUSED
(resources). The run folder (new, never overwritten) holds:
  fit.json       the record: settings, status, steps, final loss, training accuracy, loss curve, float32 bit
                 patterns of every parameter, environment;
  hard_out.u8    the framework's hard output (0/1, one byte per training sample, in the set's order);
  export.json    the gate-network/1 export (export.py), if every weight is finite;
  frozen.json    the sha256 of the three files above and of the training set, written last, before any query.

Guard (I8): before PREREG-CIRC's seal only the smoke may run: --role dev, arm XOR, r_train 0, a development seed.
Every other run needs --seal-commit C, a commit in which corpus/neuron-network-r2/PREREG-CIRC.md exists, and a seed
of the cell in seeds-circ.json (its sha256 checked).

Usage:
  train.py --role dev|confirm --arm XOR|PAR|CHAIN --n N --r R --seed S --data-dir D --manifest-sha256 H --out RUN
           [--seal-commit C]
"""
import argparse
import hashlib
import importlib.metadata
import json
import os
import platform
import subprocess
import sys
import time
import types
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import export  # noqa: E402
import make_data  # noqa: E402

REPO = os.path.normpath(os.path.join(HERE, "..", "..", "..", ".."))
ROUND1_MODELS = os.path.join(REPO, "corpus", "neuron-network", "confirm", "models.py")
ROUND1_MODELS_SHA256 = "1986262cf01a2c47924930b7ee1fe8e7b6dab4bedff57dcf67a35c9073bbc5f4"
SEEDS_FILE = os.path.join(HERE, "seeds-circ.json")
SEEDS_SHA256 = "cc748ab24b2ebf121c719ab810bcfe91fec55d07726f1534d3cdfe51f7b301fa"
PREREG_PATH = "corpus/neuron-network-r2/PREREG-CIRC.md"
TORCH_VERSION = "2.15.0"

LR, TAU, CLIP, MAX_STEPS, STREAK = 1e-2, 0.25, 1.0, 5000, 100
P_CAP = 1e-6  # log p <= log(1 - P_CAP)
OUTPUT_LOSS = "BCE in log form, p = G~(t)/G~(1/2), log p capped at log(1 - 1e-6)"
CURVE_EVERY = 50


class Refused(Exception):
    def __init__(self, kind, why):
        super().__init__("%s: %s" % (kind, why))
        self.kind, self.why = kind, why


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha_file(p):
    with open(p, "rb") as f:
        return sha_bytes(f.read())


def load_bandfn():
    """Round 1's BandFn, from the exact bytes whose sha256 was checked (not copied, not edited)."""
    src = open(ROUND1_MODELS, "rb").read()
    if sha_bytes(src) != ROUND1_MODELS_SHA256:
        raise Refused("data", "round 1's models.py sha256 is %s, not the pinned %s" % (sha_bytes(src),
                                                                                       ROUND1_MODELS_SHA256))
    mod = types.ModuleType("round1_models")
    mod.__file__ = ROUND1_MODELS
    exec(compile(src, ROUND1_MODELS, "exec"), mod.__dict__)
    return mod.BandFn


def wiring(arm, n):
    """reads[k]: the feature indices gate k reads, features = y_0..y_{n-1}, h_0..h_{k-1}."""
    m = n
    if arm in ("XOR", "PAR"):
        return [list(range(n + k)) for k in range(m)]
    if arm == "CHAIN":
        return [[0]] + [[k, n + k - 1] for k in range(1, m)]
    raise ValueError(arm)


def trainable_expected(arm, n):
    if arm == "XOR":
        return 7
    if arm == "PAR":
        return n * (3 * n + 1) // 2
    return 2 + 3 * (n - 1)


def check_seal(commit):
    """The seal commit must hold PREREG-CIRC.md (I8)."""
    ok = subprocess.run(["git", "-C", REPO, "cat-file", "-e", "%s:%s" % (commit, PREREG_PATH)],
                        capture_output=True).returncode == 0
    if not ok:
        raise Refused("statement", "commit %s does not hold %s" % (commit, PREREG_PATH))


def guard(a):
    """I8: before the seal only the smoke; after it only seeds of the cell, from the pinned seed file."""
    if sha_file(SEEDS_FILE) != SEEDS_SHA256:
        raise Refused("data", "seeds-circ.json sha256 differs from the pinned one")
    seeds = json.load(open(SEEDS_FILE))
    r = Fraction(a.r)
    if a.role == "dev":
        if not (a.arm == "XOR" and a.n == 2 and r == 0 and a.seed in seeds["development_seeds"]):
            raise Refused("statement", "a development run is the smoke only: XOR, n = 2, r_train = 0, a dev seed")
        return
    if a.role != "confirm":
        raise Refused("statement", "role must be dev or confirm")
    if not a.seal_commit:
        raise Refused("statement", "a confirmation run needs --seal-commit (PREREG-CIRC sealed first, I8)")
    check_seal(a.seal_commit)
    cell = "%s-%d/r=%s" % (a.arm, a.n, make_data.r_str(r))
    if cell not in seeds["confirmation_seeds"] or a.seed not in seeds["confirmation_seeds"][cell]:
        raise Refused("statement", "seed %d is not a confirmation seed of cell %s" % (a.seed, cell))


def environment(torch, np):
    def rec_sha(dist):
        try:
            return sha_bytes(importlib.metadata.distribution(dist).read_text("RECORD").encode())
        except Exception as e:  # recorded, not fatal
            return "unavailable: %r" % e
    return {"python": platform.python_version(), "platform": platform.platform(), "torch": torch.__version__,
            "numpy": np.__version__, "torch_RECORD_sha256": rec_sha("torch"), "numpy_RECORD_sha256": rec_sha("numpy"),
            "threads": torch.get_num_threads(), "deterministic": torch.are_deterministic_algorithms_enabled(),
            "executable": sys.executable.replace(os.path.expanduser("~"), "~")}


def run(a, rec):
    import numpy as np
    import torch
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    if torch.__version__ != TORCH_VERSION:
        raise Refused("data", "torch %s is not the pinned %s" % (torch.__version__, TORCH_VERSION))
    BandFn = load_bandfn()
    rec["round1_models_sha256"] = ROUND1_MODELS_SHA256
    rec["environment"] = environment(torch, np)

    Y_np, T_np, hdr = make_data.load_set(a.data_dir, make_data.set_id(a.arm, a.n, Fraction(a.r), a.seed),
                                         a.manifest_sha256)
    if (hdr["arm"], hdr["n"], Fraction(hdr["r_train"]), hdr["seed"]) != (a.arm, a.n, Fraction(a.r), a.seed):
        raise Refused("data", "the training set is not the one of this run")
    rec["data"] = {"set": hdr["id"], "f32_sha256": hdr["f32_sha256"], "manifest_sha256": a.manifest_sha256,
                   "samples": hdr["samples"], "M": hdr["M"]}
    Y = torch.from_numpy(Y_np.copy())
    T = torch.from_numpy(T_np.astype(np.float32))
    S = Y.shape[0]

    n = a.n
    reads = wiring(a.arm, n)
    m = len(reads)
    torch.manual_seed(a.seed)
    gates = torch.nn.ModuleList([torch.nn.Linear(len(r), 1) for r in reads])
    full = [r == list(range(n + k)) for k, r in enumerate(reads)]
    rec["trainable"] = sum(p.numel() for p in gates.parameters())
    if rec["trainable"] != trainable_expected(a.arm, n):
        raise Refused("statement", "trainable count %d is not the table's" % rec["trainable"])

    def forward(Yin):
        Z = Yin
        for k in range(m):
            X = Z if full[k] else torch.stack([Z[:, j] for j in reads[k]], dim=1)
            t = gates[k](X).squeeze(-1)
            if k < m - 1:
                Z = torch.cat([Z, BandFn.apply(t, TAU).unsqueeze(1)], dim=1)
        return t

    logsig = torch.nn.functional.logsigmoid

    def log_smooth(t):
        return logsig(t / TAU) + logsig((1 - t) / TAU)

    log_gmax = log_smooth(torch.tensor(0.5, dtype=torch.float32))
    logp_max = torch.log1p(torch.tensor(-P_CAP, dtype=torch.float32))

    def hard(t):
        return ((t > 0) & (t <= 1)).to(torch.float32)

    def loss_of(t):
        logp = torch.clamp(log_smooth(t) - log_gmax, max=logp_max)   # capped from above only
        log1mp = torch.log(-torch.expm1(logp))
        return -(T * logp + (1 - T) * log1mp).mean()

    opt = torch.optim.Adam(gates.parameters(), lr=LR)
    streak, steps, status, curve, last_loss = 0, 0, "budget", [], None
    t0 = time.perf_counter()
    for k in range(MAX_STEPS + 1):
        t = forward(Y)
        loss = loss_of(t)
        last_loss = float(loss.detach())
        if not torch.isfinite(loss):
            status = "nonfinite_loss"
            break
        corr = int((hard(t.detach()) == T).sum())
        streak = streak + 1 if corr == S else 0
        if k % CURVE_EVERY == 0:
            curve.append([k, last_loss, corr])
        if streak >= STREAK:
            status = "early_stop"
            break
        if k == MAX_STEPS:
            break
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(gates.parameters(), CLIP)
        opt.step()
        steps += 1
    rec["fit_seconds"] = time.perf_counter() - t0
    rec.update({"status": status, "steps": steps, "final_loss": last_loss,
                "final_loss_f32_hex": export.f32_hex(last_loss), "loss_curve": curve})
    rec["finite_weights"] = all(bool(torch.isfinite(p).all()) for p in gates.parameters())
    with torch.no_grad():
        t = forward(Y)
        h = hard(t)
        rec["train_correct"] = int((h == T).sum())
        rec["train_samples"] = S
        rec["train_accuracy"] = "%d/%d" % (rec["train_correct"], S)
        hard_bytes = bytes(int(v) for v in h.to(torch.uint8).tolist())
    rec["gates"] = []
    for k, g in enumerate(gates):
        w = g.weight.detach().reshape(-1).tolist()
        b = float(g.bias.detach().reshape(-1)[0])
        rec["gates"].append({"reads": reads[k], "w_hex": [export.f32_hex(x) for x in w],
                             "b_hex": export.f32_hex(b)})
    return hard_bytes


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--role", required=True)
    ap.add_argument("--arm", required=True, choices=["XOR", "PAR", "CHAIN"])
    ap.add_argument("--n", required=True, type=int)
    ap.add_argument("--r", required=True)
    ap.add_argument("--seed", required=True, type=int)
    ap.add_argument("--data-dir", required=True)
    ap.add_argument("--manifest-sha256", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--seal-commit")
    a = ap.parse_args()
    if os.path.exists(a.out):
        sys.exit("refused: %s exists (nothing is overwritten, D8)" % a.out)
    try:
        guard(a)
    except Refused as e:  # nothing was trained; no run folder is made
        sys.exit("refused before training (%s): %s" % (e.kind, e.why))
    os.makedirs(a.out)
    fid = "%s-%d_r%s_s%d" % (a.arm, a.n, make_data.r_str(Fraction(a.r)).replace("/", "-"), a.seed)
    rec = {"format": "circ-fit/1", "fit_id": fid, "role": a.role, "arm": a.arm, "n": a.n,
           "r_train": make_data.r_str(Fraction(a.r)), "seed": a.seed, "seal_commit": a.seal_commit,
           "settings": {"optimizer": "Adam", "lr": LR, "tau": TAU, "clip_grad_norm": CLIP, "max_steps": MAX_STEPS,
                        "early_stop_streak": STREAK, "log_p_cap": "log(1 - %g)" % P_CAP, "batch": "full",
                        "init": "torch.manual_seed(seed), then torch.nn.Linear default per gate, gates in order",
                        "hidden": "round 1 BandFn", "output_loss": OUTPUT_LOSS}}
    hard_bytes = None
    try:
        hard_bytes = run(a, rec)
    except Refused as e:
        rec.update({"status": "REFUSED", "refused_kind": e.kind, "why": e.why})
    except Exception as e:  # kept (D8): an error is REFUSED (resources)
        rec.update({"status": "REFUSED", "refused_kind": "resources", "why": "exception: %r" % (e,)})
    exp_sha = None
    if hard_bytes is not None and rec.get("finite_weights"):
        rec["export_meta"] = "PREREG-CIRC trained circuit %s, role %s; float32 weights as exact rationals" % (fid,
                                                                                                           a.role)
        eb = export.build(a.n, rec["gates"], rec["export_meta"])
        with open(os.path.join(a.out, "export.json"), "wb") as f:
            f.write(eb)
        exp_sha = sha_bytes(eb)
    else:
        rec["export_meta"] = None
    fb = (json.dumps(rec, indent=1) + "\n").encode()
    with open(os.path.join(a.out, "fit.json"), "wb") as f:
        f.write(fb)
    hsha = None
    if hard_bytes is not None:
        with open(os.path.join(a.out, "hard_out.u8"), "wb") as f:
            f.write(hard_bytes)
        hsha = sha_bytes(hard_bytes)
    frozen = {"format": "circ-frozen/1", "fit_id": fid, "fit_json_sha256": sha_bytes(fb),
              "export_sha256": exp_sha, "hard_out_sha256": hsha,
              "data": rec.get("data"),
              "frozen_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
              "frozen_note": "clock read by the process that wrote this file (D9); written before any query"}
    fz = (json.dumps(frozen, indent=1) + "\n").encode()
    with open(os.path.join(a.out, "frozen.json"), "wb") as f:
        f.write(fz)
    print("%s status=%s steps=%s final_loss=%s train=%s export=%s frozen=%s" % (
        fid, rec.get("status"), rec.get("steps"), rec.get("final_loss"), rec.get("train_accuracy"), exp_sha,
        sha_bytes(fz)))
    sys.exit(0 if rec.get("status") != "REFUSED" else 1)


if __name__ == "__main__":
    main()
