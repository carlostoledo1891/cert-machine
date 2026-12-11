"""The torch side of the confirmation runner (round 1's torch environment, torch 2.15.0, one thread). It imports the
pilot's train.py (Net10, export, reload, classes; not copied) after checking train.py's sha256.

  fidelity_t.py untrained <out_dir> <model> <w> <lr> <knob> <seed> <synthetic_val.json>
      DRY RUN ONLY: an UNTRAINED network (torch.manual_seed(seed), Net10's default init, the RELU/HAT scale applied as
      train.py applies it), exported with train.export, plus a fit record in train.py's shape whose float classes are
      taken on the synthetic validation rows. No training step, no data file opened.
  fidelity_t.py fidelity <export.json> <fit.json> <model> <w> <knob> [<synthetic_val.json>]
      Reload the export (train.reload) and compare its float classes on the validation rows with the fit record's
      float_val_classes (DEV-PROTOCOL-R2 section 10, item 14; PREREG-R2 REFUSED (fidelity)). Real mode: the 5,000
      validation rows of the TRAINING file (pilot/fmnist.py); no test file.
  fidelity_t.py latency <export.json> <model> <w> <knob> [<synthetic_val.json>]
      Inference latency, round 1's method: 10 warm-up passes over the validation rows, then the median of 100
      (descriptive, section 9).
Prints one JSON line.
"""
import hashlib
import json
import os
import statistics
import sys
import time
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
PILOT = os.path.normpath(os.path.join(HERE, "..", "pilot"))
TRAIN_SHA = "797450c5f915d007050b1e8de395373ec68b601f781c1db77b129220cf209119"
with open(os.path.join(PILOT, "train.py"), "rb") as _f:
    if hashlib.sha256(_f.read()).hexdigest() != TRAIN_SHA:
        sys.exit("REFUSED (data): pilot/train.py does not match its sha256")
sys.path.insert(0, PILOT)
import train  # noqa: E402  (pilot/train.py: checks round 1's models.py itself, imports torch)
import torch  # noqa: E402


def knobs(model, knob):
    kq = Fraction(knob)
    tau = float(kq) if model in ("H-BAND", "H-STEP") else None
    scale = float(kq) if model in ("RELU", "HAT") else None
    return tau, scale


def val_rows(synthetic):
    if synthetic:
        rows = json.load(open(synthetic))["rows"]
        return torch.tensor(rows, dtype=torch.uint8).to(torch.float32) / 255.0
    import fmnist  # pilot/fmnist.py: training files only, sha-checked
    _, va = fmnist.split()
    pix = torch.frombuffer(bytearray(fmnist.train_images()), dtype=torch.uint8).reshape(60000, 784)
    return pix.to(torch.float32)[va] / 255.0


def untrained(out, model, w, lr, knob, seed, synthetic):
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    tau, scale = knobs(model, knob)
    name = "%s-w%d-lr%s-k%s-s%d" % (model, w, lr, knob.replace("/", "_"), seed)
    os.makedirs(out, exist_ok=True)
    if os.path.exists(os.path.join(out, name + ".fit.json")):
        sys.exit("exists: " + name)
    torch.manual_seed(seed)
    net = train.Net10(w, model, tau)
    if scale is not None and scale != 1.0:
        with torch.no_grad():
            for L in (net.l1, net.l2, net.l3):
                L.weight.mul_(scale)
    text = train.export(net, w, "DRY RUN: UNTRAINED network %s (torch.manual_seed(%d), no training step)" % (name, seed))
    body = text.encode()
    with open(os.path.join(out, name + ".export.json"), "wb") as f:
        f.write(body)
    X = val_rows(synthetic)
    with torch.no_grad():
        fc = train.classes(net(X))
        rc = train.classes(train.reload(text, w, model, tau)(X))
    rec = {"name": name, "model": model, "width": w, "lr": lr, "knob": knob, "seed": seed, "status": "done",
           "dry_run_untrained": True, "trainable": sum(p.numel() for p in net.parameters()), "epochs": 0,
           "train_wall_s": 0.0, "export_sha256": hashlib.sha256(body).hexdigest(), "export_bytes": len(body),
           "float_val_classes": fc, "reload_classes_equal": fc == rc,
           "reload_class_mismatches": sum(1 for a, b in zip(fc, rc) if a != b), "torch": torch.__version__,
           "threads": torch.get_num_threads()}
    assert rec["trainable"] == w * w + 796 * w + 10
    with open(os.path.join(out, name + ".fit.json"), "w") as f:
        json.dump(rec, f, separators=(",", ":"))
        f.write("\n")
    print(json.dumps({"name": name, "export_sha256": rec["export_sha256"], "reload_classes_equal": fc == rc}))


def fidelity(ep, fp, model, w, knob, synthetic):
    torch.set_num_threads(1)
    tau, _ = knobs(model, knob)
    fit = json.load(open(fp))
    text = open(ep, "rb").read().decode()
    with torch.no_grad():
        rc = train.classes(train.reload(text, w, model, tau)(val_rows(synthetic)))
    fc = fit["float_val_classes"]
    mism = sum(1 for a, b in zip(fc, rc) if a != b) + abs(len(fc) - len(rc))
    print(json.dumps({"export_sha256": hashlib.sha256(text.encode()).hexdigest(), "rows": len(rc),
                      "equal": mism == 0, "mismatches": mism}))


def latency(ep, model, w, knob, synthetic):
    torch.set_num_threads(1)
    tau, _ = knobs(model, knob)
    net = train.reload(open(ep, "rb").read().decode(), w, model, tau)
    X = val_rows(synthetic)
    with torch.no_grad():
        for _ in range(10):
            net(X)
        ts = []
        for _ in range(100):
            a = time.perf_counter_ns()
            net(X)
            ts.append(time.perf_counter_ns() - a)
    print(json.dumps({"rows": int(X.shape[0]), "latency_median_ns": int(statistics.median(ts)),
                      "method": "10 warm-up passes, then the median of 100 (round 1)"}))


def main():
    a = sys.argv[1:]
    if a[0] == "untrained":
        untrained(a[1], a[2], int(a[3]), a[4], a[5], int(a[6]), a[7])
    elif a[0] == "fidelity":
        fidelity(a[1], a[2], a[3], int(a[4]), a[5], a[6] if len(a) > 6 else None)
    elif a[0] == "latency":
        latency(a[1], a[2], int(a[3]), a[4], a[5] if len(a) > 5 else None)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
