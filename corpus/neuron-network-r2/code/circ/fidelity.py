"""Check 5 of PREREG-CIRC (fidelity): each export, run through the exact forward, reproduces the hard outputs the
framework gave on its training samples. A failure is REFUSED (fidelity).

The exact forward is verifier A's own, IMPORTED unchanged from code/rv/ (forward.py, with netform.py, qnum.py and
units.py), each checked against its sha256 in code/rv/FROZEN.json before import; nothing in code/rv/ is edited.
It needs python-flint 0.9.0 (code/rv/PINS.json, the venv-r2 environment) and no numpy: the training samples are read
from their float32 bytes with struct, and every float32 is read as the exact rational it is.

What is compared: the output gate (the circuit's output, CERT-FORMAT "circuit") of the exact forward, at every training
sample y (exactly the stored float32 values), against the byte the framework wrote in hard_out.u8. The hidden gates
are not compared (the framework's hidden outputs are not recorded).

Usage:
  fidelity.py check <run_dir> <data_dir> <manifest_sha256>   writes <run_dir>/fidelity.json; exit 0 PASS, 1 otherwise
  fidelity.py red <run_dir> <data_dir> <manifest_sha256>     the planted mutations; exit 0 iff every one fires
Red controls (each must fire):
  M1  the export with the output gate's bias moved by +1 (if the framework gave any 1: every sample with t in (0, 1]
      then has t + 1 in (1, 2] and outputs 0) or, if the framework gave only 0, the output gate replaced by the
      constant G(1/2) = 1: the exact forward must disagree with the framework on some sample;
  M2  one recorded framework output flipped (the first sample): must disagree;
  M3  one byte of export.json changed (in a temporary copy of the run): must be refused by frozen.json's sha256
      before any forward.
"""
import hashlib
import json
import os
import shutil
import struct
import sys
import tempfile
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
RV = os.path.normpath(os.path.join(HERE, "..", "rv"))
FROZEN_RV = os.path.join(RV, "FROZEN.json")
A_FILES = {  # from code/rv/FROZEN.json, verifier_A.decision_code
    "forward.py": "e58b5668591966a4e562bb8425333b0d015fb25e79adc1f720e62a622457bfc6",
    "netform.py": "535f175f203f2abcedbce549537aa00d12862479acd03550d10bcdab62a50dc8",
    "qnum.py": "630c9314df6aae20b9904e7aa9fb599b3898ae4df4046f207b3e5099eec89bfb",
    "units.py": "2c112e89c00ebad519cf4a1e13710b2e0bea1a083b34b32f6dd9d86ab2679548",
}


class FidelityRefused(Exception):
    pass


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def import_a():
    fz = json.load(open(FROZEN_RV))["verifier_A"]["decision_code"]
    for fn, h in A_FILES.items():
        got = sha_bytes(open(os.path.join(RV, fn), "rb").read())
        if got != h or fz.get(fn) != h:
            raise FidelityRefused("A's %s is not the frozen file (sha256 %s)" % (fn, got))
    sys.path.insert(0, RV)
    import flint
    if flint.__version__ != "0.9.0":
        raise FidelityRefused("python-flint %s is not the pinned 0.9.0" % flint.__version__)
    import forward
    import netform
    return flint, forward, netform


def load_samples(data_dir, sid, manifest_sha256):
    """The training samples as lists of exact Fractions, with the targets; every sha256 checked (stdlib only)."""
    mb = open(os.path.join(data_dir, "manifest.json"), "rb").read()
    if sha_bytes(mb) != manifest_sha256:
        raise FidelityRefused("data: manifest.json sha256 differs")
    ent = json.loads(mb)["sets"][sid]
    hb = open(os.path.join(data_dir, sid + ".json"), "rb").read()
    if sha_bytes(hb) != ent["header_sha256"]:
        raise FidelityRefused("data: header sha256 differs")
    h = json.loads(hb)
    data = open(os.path.join(data_dir, sid + ".f32"), "rb").read()
    if sha_bytes(data) != ent["f32_sha256"] or sha_bytes(data) != h["f32_sha256"]:
        raise FidelityRefused("data: samples sha256 differs")
    n, M = h["n"], h["M"]
    vals = [Fraction(x) for (x,) in struct.iter_unpack("<f", data)]
    ys = [vals[i * n:(i + 1) * n] for i in range(len(vals) // n)]
    if len(ys) != len(h["vertices"]) * M:
        raise FidelityRefused("data: wrong sample count")
    return ys, h


def compare(flint, forward, net, ys, hard):
    """Indices of the samples where the exact output gate differs from the framework's recorded output."""
    if len(hard) != len(ys):
        raise FidelityRefused("hard_out.u8 has %d bytes for %d samples" % (len(hard), len(ys)))
    out = net.out_units[0]
    bad = []
    for i, y in enumerate(ys):
        h = forward.forward(net, [flint.fmpq(f.numerator, f.denominator) for f in y])
        if (1 if h[out] == 1 else 0) != hard[i]:
            bad.append(i)
    return bad


def load_run(run_dir):
    """(frozen, fit, export bytes, hard bytes), every file checked against frozen.json."""
    frozen = json.load(open(os.path.join(run_dir, "frozen.json")))
    fb = open(os.path.join(run_dir, "fit.json"), "rb").read()
    if sha_bytes(fb) != frozen["fit_json_sha256"]:
        raise FidelityRefused("fit.json changed after the freeze")
    if frozen.get("export_sha256") is None:
        return frozen, json.loads(fb), None, None
    eb = open(os.path.join(run_dir, "export.json"), "rb").read()
    if sha_bytes(eb) != frozen["export_sha256"]:
        raise FidelityRefused("export.json changed after the freeze")
    hb = open(os.path.join(run_dir, "hard_out.u8"), "rb").read()
    if sha_bytes(hb) != frozen["hard_out_sha256"]:
        raise FidelityRefused("hard_out.u8 changed after the freeze")
    return frozen, json.loads(fb), eb, hb


def check(run_dir, data_dir, manifest_sha256):
    res = {"format": "circ-fidelity/1", "run": os.path.basename(os.path.normpath(run_dir)),
           "exact_forward": {fn: h for fn, h in A_FILES.items()}, "compared": "output gate, every training sample"}
    try:
        flint, forward, netform = import_a()
        frozen, fit, eb, hb = load_run(run_dir)
        res["export_sha256"] = frozen.get("export_sha256")
        if eb is None:
            res.update({"verdict": "NO EXPORT", "why": "status %s: no finite export" % fit.get("status")})
        else:
            net = netform.parse_export(eb)
            ys, h = load_samples(data_dir, frozen["data"]["set"], manifest_sha256)
            bad = compare(flint, forward, net, ys, hb)
            res.update({"samples": len(ys), "mismatches": len(bad), "first_mismatches": bad[:10],
                        "verdict": "PASS" if not bad else "REFUSED (fidelity)"})
    except FidelityRefused as e:
        res.update({"verdict": "REFUSED (fidelity)", "why": str(e)})
    p = os.path.join(run_dir, "fidelity.json")
    if os.path.exists(p):
        sys.exit("refused: %s exists (nothing is overwritten, D8)" % p)
    with open(p, "w") as f:
        f.write(json.dumps(res, indent=1) + "\n")
    print("%s fidelity %s (%s mismatches of %s samples)" % (res["run"], res["verdict"], res.get("mismatches"),
                                                           res.get("samples")))
    return res["verdict"] == "PASS"


def red(run_dir, data_dir, manifest_sha256):
    flint, forward, netform = import_a()
    frozen, fit, eb, hb = load_run(run_dir)
    if eb is None:
        print("red controls need a run with an export")
        return False
    ys, _h = load_samples(data_dir, frozen["data"]["set"], manifest_sha256)
    base = compare(flint, forward, netform.parse_export(eb), ys, hb)
    print("unmutated: %d mismatches of %d (must be 0)" % (len(base), len(ys)))
    fired = {}
    # M1: the export mutated
    obj = json.loads(eb)
    out = obj["units"][-1]
    if any(hb):
        out["c"] = str(Fraction(out["c"]) + 1).replace(" ", "")
        how = "output gate bias moved by +1"
    else:
        out.update({"a": [], "v": [], "c": "1/2"})
        how = "output gate replaced by the constant G(1/2) = 1"
    mb = (json.dumps(obj, sort_keys=True, separators=(",", ":")) + "\n").encode()
    bad = compare(flint, forward, netform.parse_export(mb), ys, hb)
    fired["M1"] = len(bad) > 0
    print("M1 (%s): %d mismatches -> %s" % (how, len(bad), "fired" if bad else "DID NOT FIRE"))
    # M2: one framework output flipped
    hb2 = bytes([hb[0] ^ 1]) + hb[1:]
    bad = compare(flint, forward, netform.parse_export(eb), ys, hb2)
    fired["M2"] = len(bad) > 0
    print("M2 (first recorded output flipped): %d mismatches -> %s" % (len(bad), "fired" if bad else "DID NOT FIRE"))
    # M3: one byte of the export changed is refused by its sha256
    work = tempfile.mkdtemp(prefix="circ-red-m3-")
    try:
        cp = os.path.join(work, "run")
        shutil.copytree(run_dir, cp)
        eb3 = bytearray(eb)
        eb3[len(eb3) // 2] ^= 0x01
        open(os.path.join(cp, "export.json"), "wb").write(bytes(eb3))
        try:
            load_run(cp)
            fired["M3"] = False
            why = "accepted"
        except FidelityRefused as e:
            fired["M3"] = True
            why = str(e)
    finally:
        shutil.rmtree(work)
    print("M3 (one byte of export.json changed, in a copy): %s -> %s" % (why, "fired" if fired["M3"] else
                                                                        "DID NOT FIRE"))
    return not base and all(fired.values())


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 4 and a[0] == "check":
        sys.exit(0 if check(a[1], a[2], a[3]) else 1)
    if len(a) == 4 and a[0] == "red":
        sys.exit(0 if red(a[1], a[2], a[3]) else 1)
    sys.exit(__doc__)
