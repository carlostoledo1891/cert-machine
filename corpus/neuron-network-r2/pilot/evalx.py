"""Exact validation accuracy of one pilot export, by verifier A's frozen forward evaluator (no torch in this process).

  evalx.py <export.json> <fit.json> <out.json>

Imports code/rv/forward.py, netform.py, qnum.py and units.py unchanged, after checking each file's sha256 against
code/rv/FROZEN.json. Each validation image x (pixels p/255 as exact rationals) goes through forward(); the exact
class is the strict argmax of the 10 logits, -1 on a tie (a tie counts wrong, CERT-FORMAT.md 3); correctness is read
with forward.correct(). The exact classes are compared with the float classes the fit recorded (fidelity, descriptive
in the pilot). The export's sha256 is checked against the fit record first.
"""

import hashlib
import json
import os
import sys
import time

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
RV = os.path.normpath(os.path.join(HERE, "..", "code", "rv"))
FROZEN = json.load(open(os.path.join(RV, "FROZEN.json")))["verifier_A"]["decision_code"]
for fn in ("forward.py", "netform.py", "qnum.py", "units.py"):
    with open(os.path.join(RV, fn), "rb") as f:
        if hashlib.sha256(f.read()).hexdigest() != FROZEN[fn]:
            sys.exit("REFUSED (control): %s does not match FROZEN.json" % fn)
sys.path.insert(0, RV)
sys.path.insert(0, HERE)
from flint import fmpq  # noqa: E402
from netform import parse_export  # noqa: E402
from forward import forward, correct  # noqa: E402
import fmnist  # noqa: E402


def main():
    ep, fp, op = sys.argv[1:4]
    fit = json.load(open(fp))
    with open(ep, "rb") as f:
        body = f.read()
    if hashlib.sha256(body).hexdigest() != fit["export_sha256"]:
        sys.exit("REFUSED (data): export sha256 differs from the fit record")
    c0 = time.process_time()
    net = parse_export(body)
    _, va = fmnist.split()
    pix = fmnist.train_images()
    lab = fmnist.train_labels()
    P = [fmpq(p, 255) for p in range(256)]
    cls, ok = [], 0
    for r in va:
        y = [P[b] for b in pix[r * 784:(r + 1) * 784]]
        h = forward(net, y)
        zs = [h[k] for k in net.out_units]
        top = max(zs)
        c = zs.index(top) if zs.count(top) == 1 else -1
        good = correct(net, h, lab[r])
        assert good == (c == lab[r])
        ok += good
        cls.append(c)
    fc = fit["float_val_classes"]
    res = {"name": fit["name"], "export_sha256": fit["export_sha256"], "exact_val_correct": ok,
           "exact_val_accuracy": "%d/5000" % ok, "float_val_correct": fit["float_val_correct"],
           "float_exact_class_mismatches": sum(1 for a, b in zip(cls, fc) if a != b),
           "exact_ties": cls.count(-1), "exact_val_classes": cls,
           "evaluator": {fn: FROZEN[fn] for fn in ("forward.py", "netform.py", "qnum.py", "units.py")},
           "cpu_s": round(time.process_time() - c0, 3)}
    with open(op, "w") as f:
        json.dump(res, f, separators=(",", ":"))
        f.write("\n")
    print(fit["name"], ok, "mismatch", res["float_exact_class_mismatches"], "cpu %.1fs" % res["cpu_s"])


if __name__ == "__main__":
    main()
