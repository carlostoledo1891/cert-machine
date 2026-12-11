"""The noisy training sets of PREREG-CIRC (section "Training", "Noisy inputs").

One set per (seed, arm, n, r_train): for every vertex b of {0,1}^n, M samples y = b + u with u uniform in
[-r_train, r_train]^n, stored as float32, exactly (the file IS the float32 bytes). M = 256 for n <= 4 and 64 for n >= 5.
The ball's corners are not added. The target of a sample is the parity of its vertex (b_1 xor b_2 for XOR-2).

Generator (the rule, fixed here):
  - arm codes: XOR = 1, PAR = 2, CHAIN = 3; r_train = num/den in lowest terms (0 is 0/1);
  - rng = numpy.random.Generator(numpy.random.PCG64(numpy.random.SeedSequence([seed, arm_code, n, num, den])));
  - vertices in lexicographic order, b_1 most significant (itertools.product([0, 1], repeat=n));
  - for each vertex in that order: U = rng.uniform(-r, r, size=(M, n)) in float64 (r = num/den is a dyadic rational,
    exact in float64), y = float32(b + U) (round to nearest), and -0.0 is written as +0.0;
  - every y is checked to lie in the closed box [b - r, b + r] (exact comparisons of floats; r is exact in float32).
  float32 rounding is monotone and b +- r are float32 values, so no sample leaves its ball.

Files, for a set id  <ARM>-<n>_r<num>-<den>_s<seed>  (e.g. XOR-2_r0-1_s101):
  <id>.f32    the samples: float32 little-endian, row-major, S = 2^n * M rows of n values, grouped by vertex in order;
  <id>.json   the header: arm, n, r_train, seed, M, vertices, targets, layout, generator, the .f32's sha256;
  manifest.json in the folder: the sha256 of every header and every .f32 (written once, with all the sets).

Usage (numpy 2.5.5 of round 1's PINS.json environment):
  make_data.py write <dir> <arm> <n> <r_train> <seed> [<seed> ...]   write the sets and manifest.json (new folder)
  make_data.py check <dir>                                            re-derive every set byte for byte (exit 0 / 1)
  make_data.py red <dir> <tmpdir>                                     check 7's data control: a changed byte is refused
Other code reads a set only through load_set(), which refuses any sha256 mismatch (REFUSED (data)).
"""
import hashlib
import itertools
import json
import os
import shutil
import sys
from fractions import Fraction

import numpy as np

ARM_CODE = {"XOR": 1, "PAR": 2, "CHAIN": 3}
FORMAT = "circ-data/1"


class DataRefused(Exception):
    """A stored set does not match its sha256 (REFUSED (data))."""


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def m_for(n):
    return 256 if n <= 4 else 64


def arm_n_ok(arm, n):
    return (arm == "XOR" and n == 2) or (arm in ("PAR", "CHAIN") and n in (3, 4, 5, 6, 8))


def parse_r(s):
    r = Fraction(s)
    if r < 0 or r >= Fraction(1, 2):
        raise ValueError("r_train must lie in [0, 1/2)")
    if r.denominator & (r.denominator - 1):
        raise ValueError("r_train must be dyadic")
    return r


def r_str(r):
    return str(r.numerator) if r.denominator == 1 else "%d/%d" % (r.numerator, r.denominator)


def set_id(arm, n, r, seed):
    return "%s-%d_r%d-%d_s%d" % (arm, n, r.numerator, r.denominator, seed)


def vertices(n):
    return [list(b) for b in itertools.product([0, 1], repeat=n)]


def generate(arm, n, r, seed):
    """Returns (bytes of the .f32, header dict without the sha fields)."""
    if arm not in ARM_CODE or not arm_n_ok(arm, n):
        raise ValueError("unknown arm/n: %s %d" % (arm, n))
    M = m_for(n)
    rng = np.random.Generator(np.random.PCG64(np.random.SeedSequence([seed, ARM_CODE[arm], n, r.numerator,
                                                                      r.denominator])))
    rf = float(r)
    assert Fraction(rf) == r and Fraction(float(np.float32(rf))) == r
    blocks = []
    for b in vertices(n):
        bv = np.array(b, dtype=np.float64)
        U = rng.uniform(-rf, rf, size=(M, n))
        Y = (bv + U).astype(np.float32) + np.float32(0.0)   # + 0.0 turns -0.0 into +0.0
        lo, hi = (bv - rf).astype(np.float32), (bv + rf).astype(np.float32)
        if not (bool((Y >= lo).all()) and bool((Y <= hi).all())):
            raise AssertionError("a sample left its ball")
        blocks.append(Y)
    Y = np.concatenate(blocks, axis=0)
    data = Y.astype("<f4").tobytes(order="C")
    vs = vertices(n)
    header = {
        "format": FORMAT,
        "id": set_id(arm, n, r, seed),
        "arm": arm, "n": n, "r_train": r_str(r), "seed": seed, "M": M, "samples": len(vs) * M,
        "vertices": vs,
        "targets": [sum(b) % 2 for b in vs],
        "layout": "float32 little-endian, row-major, samples x n; grouped by vertex in the order of 'vertices', M each",
        "generator": "numpy %s PCG64(SeedSequence([seed, arm_code, n, num, den])), arm_code %d; uniform(-r, r) per "
                     "vertex in float64, then float32(b + u)" % (np.__version__, ARM_CODE[arm]),
    }
    return data, header


def write(d, arm, n, r, seeds):
    if os.path.exists(d) and os.listdir(d):
        raise SystemExit("refused: %s exists and is not empty (nothing is overwritten, D8)" % d)
    os.makedirs(d, exist_ok=True)
    man = {"format": "circ-data-manifest/1", "sets": {}}
    for s in seeds:
        data, h = generate(arm, n, r, s)
        h["f32_sha256"], h["f32_bytes"] = sha_bytes(data), len(data)
        hb = (json.dumps(h, indent=1) + "\n").encode()
        with open(os.path.join(d, h["id"] + ".f32"), "wb") as f:
            f.write(data)
        with open(os.path.join(d, h["id"] + ".json"), "wb") as f:
            f.write(hb)
        man["sets"][h["id"]] = {"header_sha256": sha_bytes(hb), "f32_sha256": h["f32_sha256"]}
        print(h["f32_sha256"], h["id"] + ".f32")
        print(sha_bytes(hb), h["id"] + ".json")
    mb = (json.dumps(man, indent=1) + "\n").encode()
    with open(os.path.join(d, "manifest.json"), "wb") as f:
        f.write(mb)
    print(sha_bytes(mb), "manifest.json")


def load_set(d, sid, manifest_sha256=None):
    """Read a set, refusing any sha256 mismatch. Returns (Y float32 array S x n, targets uint8 array S, header).
    If manifest_sha256 is given, manifest.json itself must have it."""
    mb = open(os.path.join(d, "manifest.json"), "rb").read()
    if manifest_sha256 is not None and sha_bytes(mb) != manifest_sha256:
        raise DataRefused("manifest.json sha256 differs")
    man = json.loads(mb)
    if sid not in man["sets"]:
        raise DataRefused("set %s is not in the manifest" % sid)
    ent = man["sets"][sid]
    hb = open(os.path.join(d, sid + ".json"), "rb").read()
    if sha_bytes(hb) != ent["header_sha256"]:
        raise DataRefused("header of %s: sha256 differs from the manifest" % sid)
    h = json.loads(hb)
    data = open(os.path.join(d, sid + ".f32"), "rb").read()
    if sha_bytes(data) != ent["f32_sha256"] or sha_bytes(data) != h["f32_sha256"]:
        raise DataRefused("samples of %s: sha256 differs" % sid)
    n, M = h["n"], h["M"]
    Y = np.frombuffer(data, dtype="<f4").reshape(len(h["vertices"]) * M, n)
    T = np.repeat(np.array(h["targets"], dtype=np.uint8), M)
    return Y, T, h


def check(d):
    man = json.load(open(os.path.join(d, "manifest.json")))
    bad = 0
    for sid in man["sets"]:
        h = json.load(open(os.path.join(d, sid + ".json")))
        data, h2 = generate(h["arm"], h["n"], Fraction(h["r_train"]), h["seed"])
        h2["f32_sha256"], h2["f32_bytes"] = sha_bytes(data), len(data)
        ok = (data == open(os.path.join(d, sid + ".f32"), "rb").read()) and h2 == h
        try:
            load_set(d, sid)
        except DataRefused:
            ok = False
        print(("re-derives " if ok else "DOES NOT re-derive ") + sid)
        bad += not ok
    return bad == 0


def red(d, tmp):
    """Check 7 (data): a byte changed in a stored set, or in its header, is refused by its sha256."""
    man = json.load(open(os.path.join(d, "manifest.json")))
    sid = sorted(man["sets"])[0]
    fired = []
    for target in (sid + ".f32", sid + ".json"):
        work = os.path.join(tmp, "red-" + target.replace(".", "-"))
        shutil.copytree(d, work)
        p = os.path.join(work, target)
        b = bytearray(open(p, "rb").read())
        b[len(b) // 2] ^= 0x01
        open(p, "wb").write(bytes(b))
        try:
            load_set(work, sid)
            fired.append(False)
            print("red control DID NOT fire: one byte changed in %s was accepted" % target)
        except DataRefused as e:
            fired.append(True)
            print("red control fired: one byte changed in %s -> refused (%s)" % (target, e))
        shutil.rmtree(work)
    return all(fired)


def main():
    a = sys.argv[1:]
    if len(a) >= 6 and a[0] == "write":
        write(a[1], a[2], int(a[3]), parse_r(a[4]), [int(s) for s in a[5:]])
    elif len(a) == 2 and a[0] == "check":
        sys.exit(0 if check(a[1]) else 1)
    elif len(a) == 3 and a[0] == "red":
        sys.exit(0 if red(a[1], a[2]) else 1)
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
