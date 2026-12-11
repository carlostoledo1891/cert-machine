"""The second count of PREREG-NET (corpus/neuron-network/PREREG-NET.md, section Deciders, "The second count").

Written from PREREG-NET.md, DEV-PROTOCOL.md and PREREG-2.md, the task and partition files, and the frozen exports
alone. Standard library only; every value on the decision path is a fractions.Fraction or an int.

Recomputes, for the primary only (task mixed8, width 16, H-BAND and H-STEP, all 10 seeds):
  c_s(M) = test rows (of 64) the frozen exact network of model M at seed s classifies correctly;
  d_s    = c_s(H-BAND) - c_s(H-STEP);
  E+     = d_s >= 4 for at least 9 of 10 seeds;  E- = d_s <= -4 for at least 9 of 10 seeds.

Usage: python3 -I second_count.py   (writes out.json beside this file; exit 0 when every check and the red controls
hold, 1 otherwise)
"""

import copy
import hashlib
import json
import os
import struct
import subprocess
import sys
from fractions import Fraction

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
CONFIRM = os.path.join(ROOT, "corpus", "neuron-network", "confirm")
OUT = os.path.join(ROOT, "notes", "neuron-next-2026-12-10", "network", "confirm", "out", "attempt-1")
HERE = os.path.dirname(os.path.abspath(__file__))

TASK, WIDTH, N = "mixed8", 16, 8
ARMS = ["H-BAND", "H-STEP"]
DELTA, NEED = 4, 9
EXPECTED_ACTS = {"H-BAND": ["G", "G", "LINEAR"], "H-STEP": ["STEP", "STEP", "LINEAR"]}


def utc():
    # D9: the clock is read by date -u inside the command that writes out.json
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True,
                          check=True).stdout.strip()


def sha256_file(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


# ---- the task, written from its statement (PREREG-NET "Tasks") ----

def row_bits(i):
    return [(i >> (k - 1)) & 1 for k in range(1, N + 1)]   # x_k = (i >> (k-1)) & 1


def mixed8_target(x):
    x1, x2, x3, x4, x5, x6, x7, x8 = x
    left = (x1 ^ x2) & (x3 | x4)
    right = (x5 & x6) | (x7 & x8)
    return left ^ right


# ---- float32 reading ----

def f32_bits_to_fraction(bits):
    """Exact rational value of a finite float32 given its 32 bits; None if inf or nan."""
    sign = -1 if (bits >> 31) & 1 else 1
    exp = (bits >> 23) & 0xFF
    man = bits & 0x7FFFFF
    if exp == 0xFF:
        return None
    if exp == 0:
        mag = Fraction(man, 1 << 149)                      # subnormal: man * 2^-149
    else:
        e = exp - 127 - 23
        m = (1 << 23) | man
        mag = Fraction(m * (1 << e)) if e >= 0 else Fraction(m, 1 << -e)
    return sign * mag


def read_value(s):
    """An export entry -> (Fraction, bits) if it is a finite float32 value, else (None, None)."""
    try:
        q = Fraction(s)
    except (ValueError, ZeroDivisionError, TypeError):
        return None, None                                   # nan / inf / anything not a finite rational
    try:
        bits = struct.unpack(">I", struct.pack(">f", float(q)))[0]
    except (OverflowError, struct.error):
        return None, None
    back = f32_bits_to_fraction(bits)
    if back is None or back != q:
        raise ValueError("export entry %r is not exactly a float32 value" % (s,))
    return back, bits


# ---- the exact network (PREREG-NET "The objects"; PREREG-2 for G) ----

def G(t):
    return 1 if (Fraction(0) < t and t <= Fraction(1)) else 0     # 1 iff 0 < t <= 1


def STEP(t):
    return 1 if t > 0 else 0                                       # 1 iff t > 0


def load_net(d, model):
    acts = [L["act"] for L in d["layers"]]
    if d.get("model") != model or acts != EXPECTED_ACTS[model]:
        raise ValueError("export model/acts %r %r do not match %s" % (d.get("model"), acts, model))
    layers, finite = [], True
    for L in d["layers"]:
        W = [[read_value(v)[0] for v in r] for r in L["W"]]
        b = [read_value(v)[0] for v in L["b"]]
        if any(v is None for r in W for v in r) or any(v is None for v in b):
            finite = False
        layers.append((W, b))
    shapes = [(len(W), len(W[0]), len(b)) for W, b in layers]
    if shapes != [(WIDTH, N, WIDTH), (WIDTH, WIDTH, WIDTH), (1, WIDTH, 1)]:
        raise ValueError("unexpected shapes %r" % (shapes,))
    return layers, finite


def logit(layers, model, x):
    unit = G if model == "H-BAND" else STEP
    h = [Fraction(v) for v in x]
    for W, b in layers[:2]:
        h = [unit(sum((w * hv for w, hv in zip(row, h)), Fraction(0)) + bj) for row, bj in zip(W, b)]
        h = [Fraction(v) for v in h]
    W, b = layers[2]
    return sum((w * hv for w, hv in zip(W[0], h)), Fraction(0)) + b[0]


def count_correct(layers, finite, model, rows):
    if not finite:
        return 0, []                                       # a non-finite export scores 0
    c, zeros = 0, []
    for i in rows:
        z = logit(layers, model, row_bits(i))
        if z == 0:
            zeros.append(i)                                # a logit of exactly 0 counts as wrong
            continue
        cls = 1 if z > 0 else 0
        if cls == mixed8_target(row_bits(i)):
            c += 1
    return c, zeros


def decide(ds):
    plus = sum(1 for d in ds if d >= DELTA)
    minus = sum(1 for d in ds if d <= -DELTA)
    return plus >= NEED, minus >= NEED, plus, minus


def main():
    start = utc()
    fail = []

    # inputs against their pins
    pins = {}
    with open(os.path.join(CONFIRM, "inputs.sha256")) as f:
        for line in f:
            h, name = line.split()
            pins[name] = h
    inputs = {}
    for name in ["tasks.json", "seeds-confirm.json", "partitions-confirm.json", "configs.json", "tasks.py"]:
        got = sha256_file(os.path.join(CONFIRM, name))
        inputs[name] = got
        if got != pins[name]:
            fail.append("pin mismatch " + name)

    tasks = json.load(open(os.path.join(CONFIRM, "tasks.json")))["tasks"]
    X = [row_bits(i) for i in range(2 ** N)]
    y = [mixed8_target(x) for x in X]
    tt = hashlib.sha256(json.dumps({"X": X, "y": y}, sort_keys=True).encode()).hexdigest()
    tt_ok = tt == tasks[TASK]["truth_table_sha256"]
    if not tt_ok:
        fail.append("mixed8 truth table hash differs")

    seeds = json.load(open(os.path.join(CONFIRM, "seeds-confirm.json")))["seeds"]
    if len(seeds) != 10 or len(set(seeds)) != 10:
        fail.append("seed list is not 10 distinct seeds")
    parts = json.load(open(os.path.join(CONFIRM, "partitions-confirm.json")))["partitions"]
    frozen = json.load(open(os.path.join(OUT, "frozen.json")))

    rows, exports, nets = [], {}, {}
    for s in seeds:
        p = parts[str(s)][TASK]
        tr, va, te = p["train"], p["validation"], p["test"]
        if (len(tr), len(va), len(te)) != (128, 64, 64) or sorted(tr + va + te) != list(range(256)):
            fail.append("partition %s malformed" % s)
        rec = {"seed": s, "test_rows_sha256": hashlib.sha256(json.dumps(te).encode()).hexdigest()}
        for m in ARMS:
            key = "%d-%s-w%d-%s" % (s, TASK, WIDTH, m)
            path = os.path.join(OUT, "nets", key + ".json")
            h = sha256_file(path)
            exports[key] = h
            if frozen["exports"].get(key) != h:
                fail.append("export sha256 differs from frozen.json: " + key)
                rec["c_" + m] = None
                continue
            d = json.load(open(path))
            layers, finite = load_net(d, m)
            nets[key] = (d, layers, finite)
            c, zeros = count_correct(layers, finite, m, te)
            rec["c_" + m] = c
            rec["finite_" + m] = finite
            rec["zero_logit_test_rows_" + m] = zeros
            # orientation check only (not a metric): training rows correct, of 128
            rec["train_correct_" + m] = count_correct(layers, finite, m, tr)[0]
        if rec["c_H-BAND"] is not None and rec["c_H-STEP"] is not None:
            rec["d"] = rec["c_H-BAND"] - rec["c_H-STEP"]
        else:
            rec["d"] = None
        rows.append(rec)

    ds = [r["d"] for r in rows]
    if any(d is None for d in ds):
        Ep = Em = "REFUSED (data)"
        plus = minus = None
    else:
        ep, em, plus, minus = decide(ds)
        Ep, Em = ep, em

    # ---- red controls of my own (each must fire) ----
    controls = []
    s0 = seeds[0]
    key0 = "%d-%s-w%d-H-BAND" % (s0, TASK, WIDTH)
    d0, layers0, fin0 = nets[key0]
    te0 = parts[str(s0)][TASK]["test"]
    c0 = rows[0]["c_H-BAND"]

    # RC1: one planted flipped sign: readout weight j negated, for the first j (in index order) whose flip moves c.
    #      It must fire: some single readout-weight flip changes the count (checked over all 16, the first reported).
    fired, which, cnew = False, None, None
    for j in range(WIDTH):
        dm = copy.deepcopy(d0)
        v = dm["layers"][2]["W"][0][j]
        dm["layers"][2]["W"][0][j] = v[1:] if v.startswith("-") else "-" + v
        lm, fm = load_net(dm, "H-BAND")
        cm, _ = count_correct(lm, fm, "H-BAND", te0)
        if cm != c0:
            fired, which, cnew = True, j, cm
            break
    controls.append({"id": "RC1 one readout weight's sign flipped on %s" % key0, "c_before": c0,
                     "flipped_readout_index": which, "c_after": cnew, "fired": fired})

    # RC2: the whole readout negated (logit -> -logit): every nonzero-logit row changes class, so the count must
    #      become 64 - c - (zero-logit rows); fires if it moved and equals that.
    dm = copy.deepcopy(d0)
    L = dm["layers"][2]
    neg = lambda v: v[1:] if v.startswith("-") else ("-" + v if v not in ("0", "0/1") else v)
    L["W"][0] = [neg(v) for v in L["W"][0]]
    L["b"] = [neg(v) for v in L["b"]]
    lm, fm = load_net(dm, "H-BAND")
    cm, zm = count_correct(lm, fm, "H-BAND", te0)
    z0 = len(rows[0]["zero_logit_test_rows_H-BAND"])
    controls.append({"id": "RC2 readout negated on %s" % key0, "c_before": c0, "c_after": cm,
                     "expected": 64 - c0 - z0, "fired": cm != c0 and cm == 64 - c0 - z0})

    # RC3: a planted exact zero logit: readout bias moved so the first test row's logit is exactly 0; that row must
    #      be counted wrong (count drops by 1 if it was right, unchanged if it was wrong, and the row is listed).
    r = te0[0]
    z = logit(layers0, "H-BAND", row_bits(r))
    b_old = layers0[2][1][0]
    lz = [layers0[0], layers0[1], (layers0[2][0], [b_old - z])]
    cz, zz = count_correct(lz, True, "H-BAND", te0)
    was_right = (1 if z > 0 else 0) == mixed8_target(row_bits(r)) and z != 0
    # the other rows' logits all shift by -z; recount them with the shift to know the expected count
    exp_c = 0
    for i in te0:
        if i == r:
            continue
        zi = logit(layers0, "H-BAND", row_bits(i)) - z
        if zi != 0 and (1 if zi > 0 else 0) == mixed8_target(row_bits(i)):
            exp_c += 1
    controls.append({"id": "RC3 exact zero logit planted at test row %d on %s" % (r, key0),
                     "row_logit_was": str(z), "row_was_right": was_right, "zero_rows_after": zz,
                     "c_after": cz, "expected": exp_c, "fired": r in zz and cz == exp_c})

    # RC4: a non-finite weight: one hidden weight set to "inf" must score 0.
    dm = copy.deepcopy(d0)
    dm["layers"][0]["W"][0][0] = "inf"
    lm, fm = load_net(dm, "H-BAND")
    cm, _ = count_correct(lm, fm, "H-BAND", te0)
    controls.append({"id": "RC4 one weight set to inf on %s" % key0, "finite": fm, "c_after": cm,
                     "fired": (not fm) and cm == 0 and c0 != 0})

    # RC5: G's ends against STEP: a layer-1 preactivation of exactly 1 is active for G, and of exactly 0 inactive for
    #      both; a value just above 1 is inactive for G and active for STEP.
    rc5 = (G(Fraction(1)) == 1 and G(Fraction(0)) == 0 and STEP(Fraction(0)) == 0 and G(Fraction(1) + Fraction(1, 2 ** 149)) == 0
           and STEP(Fraction(1) + Fraction(1, 2 ** 149)) == 1)
    controls.append({"id": "RC5 band ends: G(0)=0, G(1)=1, G(1+2^-149)=0, STEP(0)=0, STEP(1+2^-149)=1", "fired": rc5})

    # RC6: one byte of an export copy changed: its sha256 no longer matches frozen.json.
    raw = open(os.path.join(OUT, "nets", key0 + ".json"), "rb").read()
    tampered = bytearray(raw)
    k = tampered.index(b"/")
    tampered[k - 1] = ord("0") if tampered[k - 1] != ord("0") else ord("1")
    controls.append({"id": "RC6 one byte changed in a copy of %s" % key0,
                     "fired": hashlib.sha256(bytes(tampered)).hexdigest() != frozen["exports"][key0]})

    # RC7: the rule at its 9-of-10 edge: with nine d >= 4 and one below, E+ holds; drop one more and it does not.
    edge = [4] * 9 + [0]
    controls.append({"id": "RC7 rule edge", "fired": decide(edge)[0] is True and decide([4] * 8 + [3, 0])[0] is False
                     and decide([-4] * 9 + [0])[1] is True and decide([-4] * 8 + [-3, 0])[1] is False})

    for c in controls:
        if not c["fired"]:
            fail.append("control did not fire: " + c["id"])

    end = utc()
    out = {
        "what": "second count of PREREG-NET primary (mixed8, w16, H-BAND vs H-STEP), written apart from the runner",
        "start_utc": start, "end_utc": end,
        "program_sha256": sha256_file(os.path.abspath(__file__)),
        "inputs_sha256": inputs,
        "frozen_json_sha256": sha256_file(os.path.join(OUT, "frozen.json")),
        "frozen_at": frozen.get("frozen_at"),
        "mixed8_truth_table_sha256": tt, "truth_table_matches_tasks_json": tt_ok,
        "exports_read_sha256": exports,
        "per_seed": rows,
        "d_s": ds,
        "seeds_d_ge_4": plus, "seeds_d_le_minus_4": minus,
        "E_plus": Ep, "E_minus": Em,
        "controls": controls,
        "failures": fail,
    }
    with open(os.path.join(HERE, "out.json"), "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")
    print("seed        c_H-BAND c_H-STEP  d_s")
    for r in rows:
        print("%-11s %8s %8s %4s" % (r["seed"], r["c_H-BAND"], r["c_H-STEP"], r["d"]))
    print("d>=4 on %s seeds, d<=-4 on %s seeds; E+ = %s, E- = %s" % (plus, minus, Ep, Em))
    for c in controls:
        print("control", "FIRED" if c["fired"] else "DID NOT FIRE", "-", c["id"])
    print("failures:", fail)
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
