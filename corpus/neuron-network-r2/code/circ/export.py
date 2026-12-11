"""Export of a trained circuit (PREREG-CIRC section "Training", "Export"; DEV-PROTOCOL-R2 4.1; CERT-FORMAT.md 1-3).

The float32 weights are read as exact dyadic rationals (Fraction of the float, which is exact) and written as a
gate network, format gate-network/1: every gate is a G unit; gate k's raw-input weights go to "a" and its weights on
earlier gates to "v"; a weight that is exactly 0.0 (or a read the wiring mask excludes) is not listed, as CERT-FORMAT
section 3 requires; the output is {"kind": "circuit"} (the last gate). Numbers are canonical rational strings
(CERT-FORMAT section 1). The bytes are json.dumps(obj, sort_keys=True, separators=(",", ":")) + "\\n".

No torch here: the exporter reads float32 bit patterns (hex) so that it can run, and re-run, anywhere.

Usage:
  export.py check <run_dir>   re-derive export.json from fit.json's float32 bit patterns and compare it, byte for byte,
                              with export.json and with frozen.json's sha256 (exit 0 / 1)
"""
import hashlib
import json
import math
import os
import struct
import sys
from fractions import Fraction


def f32_from_hex(h):
    """'3f800000' -> the float32 value as a Python float (exact)."""
    return struct.unpack(">f", bytes.fromhex(h))[0]


def f32_hex(x):
    return struct.pack(">f", x).hex()


def qstr(x):
    """A finite float (a float32 value) as a canonical exact rational string."""
    if not math.isfinite(x):
        raise ValueError("non-finite weight")
    f = Fraction(x)
    return str(f.numerator) if f.denominator == 1 else "%d/%d" % (f.numerator, f.denominator)


def build(n, gates, meta):
    """gates: list of {"reads": [feature indices into y_0..y_{n-1}, h_0..h_{k-1}], "w_hex": [...], "b_hex": "..."};
    meta: a free-text string (CERT-FORMAT section 3). Returns the export bytes."""
    if not isinstance(meta, str):
        raise ValueError("meta must be a string")
    units = []
    for k, g in enumerate(gates):
        a, v = [], []
        if len(g["reads"]) != len(g["w_hex"]):
            raise ValueError("gate %d: reads and weights differ in length" % k)
        for j, wh in sorted(zip(g["reads"], g["w_hex"])):
            if not 0 <= j < n + k:
                raise ValueError("gate %d reads feature %d, outside the DAG" % (k, j))
            w = f32_from_hex(wh)
            if not math.isfinite(w):
                raise ValueError("non-finite weight")
            if w == 0.0:
                continue
            (a if j < n else v).append([j if j < n else j - n, qstr(w)])
        units.append({"act": "G", "a": a, "v": v, "c": qstr(f32_from_hex(g["b_hex"]))})
    obj = {"format": "gate-network/1", "n": n, "units": units, "output": {"kind": "circuit"}, "meta": meta}
    return (json.dumps(obj, sort_keys=True, separators=(",", ":")) + "\n").encode()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def check(run_dir):
    fit = json.load(open(os.path.join(run_dir, "fit.json")))
    frozen = json.load(open(os.path.join(run_dir, "frozen.json")))
    if fit.get("export_meta") is None:
        print("no export (status %s): nothing to re-derive" % fit.get("status"))
        return frozen.get("export_sha256") is None
    b = build(fit["n"], fit["gates"], fit["export_meta"])
    have = open(os.path.join(run_dir, "export.json"), "rb").read()
    ok = b == have and sha(have) == frozen["export_sha256"]
    print(("export re-derives: " if ok else "export DOES NOT re-derive: ") + sha(b))
    return ok


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "check":
        sys.exit(0 if check(sys.argv[2]) else 1)
    sys.exit(__doc__)
