"""budgets.json of PREREG-R2 ([seal] blank): every model's trainable parameter count at its width in the confirmation
matrix, P = w^2 + 796 w + 10 (DEV-PROTOCOL-R2 section 2; the same for every model at a width, no activation
parameters), read from the pilot's widths.json (checked against its sha256 first).

The matrix (PREREG-R2, "The matrix"): primary H-BAND and RELU at their matched widths; secondary H-STEP and HAT at
theirs; secondary H-BAND and RELU at the equal width w = 64.

Usage:
  make_budgets.py --written <date -u stamp>   write budgets.json; refuses to overwrite
  make_budgets.py --check                     re-derive budgets.json byte for byte (exit 0 / 1)
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTHS = os.path.normpath(os.path.join(HERE, "..", "pilot", "out", "attempt-1", "widths.json"))
WIDTHS_SHA = "18d61ca3185c98199bcdeb50dd25f68725e64cd2b381dd11505424b245442d07"
OUT = os.path.join(HERE, "budgets.json")
EQUAL_W = 64


def P(w):
    return w * w + 796 * w + 10


def text(written):
    body = open(WIDTHS, "rb").read()
    if hashlib.sha256(body).hexdigest() != WIDTHS_SHA:
        sys.exit("REFUSED (data): widths.json does not match its sha256")
    wj = json.loads(body)
    W = {m: wj["widths"][m]["width"] for m in ("H-BAND", "RELU", "H-STEP", "HAT")}
    cells = [
        {"cell": "H-BAND@matched", "model": "H-BAND", "role": "primary", "width": W["H-BAND"]},
        {"cell": "RELU@matched", "model": "RELU", "role": "primary", "width": W["RELU"]},
        {"cell": "H-STEP@matched", "model": "H-STEP", "role": "secondary", "width": W["H-STEP"],
         "below_a_star": wj["widths"]["H-STEP"]["below_a_star"]},
        {"cell": "HAT@matched", "model": "HAT", "role": "secondary", "width": W["HAT"],
         "below_a_star": wj["widths"]["HAT"]["below_a_star"]},
        {"cell": "H-BAND@64", "model": "H-BAND", "role": "secondary (equal width)", "width": EQUAL_W},
        {"cell": "RELU@64", "model": "RELU", "role": "secondary (equal width)", "width": EQUAL_W},
    ]
    for c in cells:
        c["parameters"] = P(c["width"])
        c["formula"] = "%d^2 + 796*%d + 10" % (c["width"], c["width"])
    obj = {"what": "PREREG-R2 budgets.json: trainable parameters of every model at its width in the confirmation "
                   "matrix, P = w^2 + 796 w + 10 (784*w + w + w*w + w + 10*w + 10)",
           "written": written, "writtenNote": "date -u read in the command that wrote this file (D9)",
           "from": {"file": "pilot/out/attempt-1/widths.json", "sha256": WIDTHS_SHA, "a_star": wj["a_star"]},
           "cells": cells, "writer": "confirm/make_budgets.py"}
    return json.dumps(obj, indent=1) + "\n"


def main():
    if sys.argv[1:] == ["--check"]:
        have = json.load(open(OUT))
        ok = open(OUT).read() == text(have["written"])
        print("budgets.json re-derives" if ok else "budgets.json does NOT re-derive")
        sys.exit(0 if ok else 1)
    if len(sys.argv) != 3 or sys.argv[1] != "--written":
        sys.exit(__doc__)
    if os.path.exists(OUT):
        sys.exit("refused: budgets.json exists (D8)")
    t = text(sys.argv[2])
    with open(OUT, "w") as f:
        f.write(t)
    print(hashlib.sha256(t.encode()).hexdigest(), "budgets.json")


if __name__ == "__main__":
    main()
