#!/usr/bin/env python3
# decider_a.py -- decider A for corpus/neuron-allen/bridge/PREREG-4.md (the raw-data bridge), sealed in 45c4673c.
#
# Written by a Claude agent (model opus), 2026-12-10/11, from PREREG-4.md (the text that binds), the AllenSDK source
# at commit a56bd8ea (read only, never run), the two neuron_config.json files and the sweep metadata. MIT licence.
# Decider B is written apart in Node.js; nothing of it was read.
#
# CLI:  python -I decider_a.py --out out_a        (exit 0: ran to the end, whatever the verdicts;
#                                                   exit 2: an input check failed; nothing decided)
#
# Every decision is made with integers and fractions.Fraction. A stored float32/float64 is decoded from its bits
# into an exact rational (f32_frac / f64_frac below), never through a decimal string. Python floats appear only
# in arm R (the binary64 replica) and to propose a start point for an exact search that is then verified exactly
# (rule I2); no float ever breaks a tie or decides a spike. The giant powers of the exact closed form are handled as
# unreduced integer numerator/denominator pairs (exact rationals without a gcd), because a gcd of 10^7-bit
# integers would not finish; every comparison on them is an exact integer comparison.
#
# Source abbreviations: gn = allensdk/model/glif/glif_neuron.py, gm = .../glif_neuron_methods.py,
# nds = allensdk/core/nwb_data_set.py, sn = allensdk/model/glif/simulate_neuron.py (all at a56bd8ea, sha256 in
# NWB-PINS.json). P4 = PREREG-4.md.
#
# ---------------------------------------------------------------------------------------------------------------
# READINGS (numbered; where the text leaves a choice, the choice made here)
#
# A1  Model (P4 "Model semantics", first lane R1-R8). theta = coeffs.th_inf * th_inf (gm 354-367, 413-415);
#     G = 1/R_input (gn 135) times coeffs.G (=1); C times coeffs.C (=1); El = config "El" (0 here); after-spike
#     currents are zero after the first step and zero at the first (init_AScurrents = [0, 0]; gm 157-159, gn 361).
#     Update V1 = V0 + (I - G(V0 - El)) dt / C (gm 162-164), i.e. V1 = r V0 + (1 - r) V*, r = 1 - G dt / C,
#     V* = I/G + El. Spike iff V1 > theta, strict (gn 392), recorded at loop index t, the index of the stimulus
#     sample used (gn 389, 395). Reset V = 0 absolute (gm 409-411); next loop index t + spike_cut_length + 1
#     (gn 427), so held samples are skipped, in samples (P4). Bad reset (0 > theta) breaks the loop (gn 434-438;
#     cannot occur here, theta > 0, checked). The loop runs over the whole array, t < len(stim) (gn 384).
# A2  Closed form (P4 "The arithmetic ladder"). On a constant run of current I with entering value V(s):
#     V(s+u) = V* + (V(s) - V*) r^u. With 0 < r < 1 (checked exactly) the sequence is monotone between V(s) and V*.
#     If V* <= theta no update in the run exceeds theta (V(s) <= theta always holds: otherwise the previous update
#     would have spiked). If V* > theta the first spike is at the least u >= 1 with delta r^u < gamma,
#     delta = V* - V(s) > 0, gamma = V* - theta > 0; u is proposed from floats and verified exactly by
#     cond(u) true and cond(u-1) false (strictly decreasing in u), with exact galloping/bisection if the proposal is
#     off. The voltage history is kept symbolically, V(t) = A + sum_j c_j r^(t - tau_j) (one term per run boundary
#     since the last reset, c_j small rationals); it is materialised exactly, as integers, only when a run with
#     V* > theta begins. No outward-rounded enclosure is used anywhere: every segment is constant (the run
#     partition is by exact value equality), so the closed form decides every step.
# A3  Spike "in W": a spike whose loop index t (the stimulus sample index whose update crossed) satisfies
#     W.start <= t < W.start + |W|. Spikes at other indices are reported beside (before W / after W), not counted.
# A4  E0 (the lane's reading, first lane R9-R10): constant I = A_meta * 10^-12 A over N = ceil(duration/dt) steps
#     of the configuration dt, from V0 = 0; parameters as exact rationals of the decimal strings; held steps =
#     spike_cut_length steps of the configuration dt. K_E0 is in configuration steps from onset (B3(a) compares
#     counts only).
# A5  E1: parameters as exact rationals of the config's decimal strings (theta = exact product of the two
#     strings); dt = 1/rate with rate the exact value of the stored float64 attribute; stimulus = the file's
#     samples under the reading of record, exact; start at index 0 from V = init_voltage (P4 "Pre-stimulus
#     history"). E1 runs only if the file has a reading of record.
# A6  E2: config numbers as the binary64 values of their strings; G = binary64(1.0 / R_input) (gn 135);
#     dt = binary64(1.0 / (1.0 * rate)) (sn 118, nds 152-153); stimulus = the stored float32 values (R-SI, nds
#     106-109); then exact arithmetic. theta = the exact product of the two binary64 inputs coeffs.th_inf and
#     th_inf: the product is an operation of the loop (gm 367), not an input the SDK holds, so E2 does not round
#     it; arm R does. coeffs.G and coeffs.C are the integer 1, so G*coeffs.G and C*coeffs.C are exact anyway.
# A7  Arm R (binary64 replica, gn 389-449, gm 162-164, 367): inj = the float32 sample widened to binary64
#     (exact), plus np.sum(AScurrents_t0) = +0.0, minus (G*coeffs.G)*(v - El), times dt, divided by (C*coeffs.C),
#     added to v, left to right in Python floats (IEEE binary64, no fused multiply-add); threshold =
#     coeffs.th_inf * th_inf rounded once; strict test; reset to 0.0; skip spike_cut_length + 1.
# A8  Readings R-conv / R-SI (P4 "Two candidate readings"). conversion = the exact value of the stored attribute
#     (decoded from its bits, float64 here). The two readings coincide in a file when every stimulus and response
#     conversion attribute of its three sweeps is exactly 1; then there is one reading (P4's last sentence).
#     The reading of record is the one under which B1(b) is CERTIFIED on all three sweeps of the file; if neither
#     or both, every item of that file after B1 is REFUSED for statement (P4, literal).
# A9  W (P4 "Window"): the maximal run of stimulus samples whose exact value equals the value at index i0 under the
#     reading (equality is reading-independent because a conversion factor is a nonzero constant; -0 equals +0).
#     i0 = start_s * rate and L = duration_s * rate must be integers. B1(a) is true by this definition whenever W
#     is defined; it is still evaluated sample by sample, and the metadata window [i0, i0 + L] is reported beside.
# A10 B1(b): d = the number of decimal places of the metadata string (from its exponent as written);
#     |s* 10^12 - A_meta| <= 10^-d / 2, exact.
# A11 B1(c): the decoded unit attribute strings equal "Amps" (stimulus) and "Volts" (response) exactly.
# A12 B0 "Experiment epoch covers W": for both the stimulus and the response Experiment entries,
#     idx_start <= W.start and W.start + |W| <= idx_start + count. B0 also requires: every P4 object path present,
#     stimulus and response datasets of equal length, rate/unit/conversion readable, Sweep idx_start = 0 (nds 144).
# A13 D0/D1 (P4 B5): a crossing is an index i in W, i >= 1, with V[i-1] < 0 <= V[i] (V[i-1] may lie just before W);
#     it is counted if it is the first crossing in W, or if some sample j with (previous counted index) < j < i
#     has V[j] < level (-0.030 V for D0, -0.020 V for D1), strict. Values under the reading of record, exact.
# A14 B5(a): Allen's spike_times t (float64, decoded exactly, seconds from sweep start, nds 232-260) counted with
#     i0 * Delta <= t < (i0 + |W|) * Delta, Delta = 1/rate exact. If B5(a) is REFUTED in a specimen, its B5(b) and
#     B5(c) are REFUSED for control (P4).
# A15 B3 rung classes (PROGRAM 11.6): B3(a) E0 vs E1 = preprocessing (input contract: native stimulus, Delta,
#     history, held steps in samples); B3(b) E1 vs E2 = preprocessing (input conversion); B3(c) E2 vs R = numerical
#     decision. The witness is the first position where the two spike lists part (index into the list, and the
#     two step indices).
# A16 B4: settled from the source and the stored types: get_pipeline_version (nds 203-230) on these files reaches
#     the old-file branch on every path (the bytes/str comparison does not match, or if it did, bytes.split('.')
#     raises; either way (0, 0) is returned; and even version "1.0" fails (major == 1 and minor > 0) or
#     major > 1), so stimulus = stimulus_dataset[()] (nds 107-108), the stored float32 array as h5py returns it
#     (no dtype conversion). B4 is CERTIFIED when the stored dtype is float32 and E2's array is decoded from exactly
#     those stored bits; the bytes/str comparison is evaluated here with this venv's numpy and recorded.
# A17 Red control 1: on the human file, the reading B1 did not certify; on a file where the readings coincide, the
#     stimulus read with a factor 10^12 applied. Fires when B1(b) is REFUTED on all three sweeps under the wrong
#     reading AND n_E1(clear) under the wrong reading differs from n_E1(clear) under the reading of record.
# A18 Red control 2: the planted window W' starts at W.start + 1 and holds |W| + 1 samples. Fires when B2(a) and
#     B2(b) are both REFUTED on W' and a fixture spike list with one spike at the last step of the planted window
#     changes count between W and W'. Read this way because a spike at the last step of the true W stays inside W'
#     (W' = [W.start+1, W.start+|W|+1]) and cannot change count; that fixture, and one with a spike at the first
#     step of W (which W' drops), are reported beside.
# A19 Red control 3: fixture El = 0, R_input = 1, C = 1, dt = 1/2 (r = 1/2), theta = 3/4, spike_cut_length = 0,
#     V0 = 0, input [1, 1, 0]: V = 1/2, 3/4 (= theta exactly at loop index 1), 3/8. Run through the exact engine and
#     the binary64 engine, each with > and with >=. Fires when each engine's >= count differs from its > count and
#     B3(c) (exact > against binary64 >=) is REFUTED.
# A20 Red control 4: on a copy of the null sweep's decoded response, the samples W.start + floor(|W|/2) ...
#     + rate/1000 - 1 (1 ms) are set to +0.040 V exactly (the value, not an increment, in volts under the reading
#     of record). Fires when D0 counts exactly one more AND B5(b) on the copy is REFUTED AND B5(a) with num_spikes
#     + 1 on the clear sweep is REFUTED.
# A21 Red control 5: each NWB file is copied to a temporary folder outside the repository, one byte (at the
#     middle offset) is XOR-ed with 0xFF, and the same pin gate the run uses is applied: it must refuse (REFUSED
#     for data). The copies are deleted.
# A22 Guards (I9: "A required control that does not fire makes every item it guards REFUSED for control"):
#     C1 guards B1(b) and the items that read the reading of record (B3(a), B3(b), B5, B6) of its file; C2 guards
#     B2, B3, B5; C3 guards B3; C4 guards B5; C5 guards every item.
# A23 Amendment 1 (4786006d, arm S only) asks each decider for sha256 over a stated byte layout: E2's stimulus as
#     little-endian float32, C order (the stored bits), and arm R's voltage array as little-endian float64, C order.
#     Arm R's voltage array is the SDK's voltage_out rebuilt (gn 368-449): NaN everywhere (np.nan's bits), v1 at
#     each non-spiking step, the reset value 0.0 at t + spike_cut_length after a spike at t (gn 422-423) unless that
#     index is past the end; the spike step and the held steps stay NaN. These digests are printed beside arm S;
#     no verdict reads them. The amended PREREG-4 is pinned and checked to equal the sealed text above its
#     Amendments section (decider B's copy is the sealed text).
# ---------------------------------------------------------------------------------------------------------------
import argparse
import bisect
import hashlib
import json
import math
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
from decimal import Decimal, localcontext
from fractions import Fraction

import h5py
import numpy as np

sys.set_int_max_str_digits(0)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))  # repository root

# The binding texts, pinned here (their sha256 was checked against the sealed commit before this file was written).
# PREREG-4 as sealed (45c4673c; decider B's copy) and as amended (Amendment 1, arm S only, 4786006d; the corpus file)
PREREG4 = ("corpus/neuron-allen/bridge/PREREG-4.md", "9c5eff7d644e14887f8e0d6ceb52224658f34157d69f335b5cafd0047caf2cd3")
PREREG4_SEALED = "86797b9d6643a44a7f15019a2f5a85f4e7ab94915ac65e02c53903d1373209a7"
NWBPINS = ("corpus/neuron-allen/bridge/NWB-PINS.json", "ec8e992b1829ec60bc83384859fd26ab9785f569d594e9bb91f2bdf2f6aeb23c")
BRIEFB = ("corpus/neuron-allen/bridge/BRIEF-B.md", "549fd08c2bbbccf5de27212f63c79152c8ad27490658e007d9aac57a3c4d5eb7")
BINPUTS = "notes/neuron-next-2026-12-10/raw-bridge/decider-b-astra/work/inputs"  # only its inputs/ is read

SPECIMENS = [
    {"species": "human", "specimen": 488386504, "model": 500862514, "wkf": 618225494,
     "nwb": "notes/neuron-allen-2026-12-10/data/nwb/nwb-618225494.nwb",
     "config": "notes/neuron-allen-2026-12-10/data/configs/neuron_config-500862514.json",
     "sweeps": "notes/neuron-allen-2026-12-10/data/sweeps-488386504.json",
     "roles": {"null": 43, "onset": 35, "clear": 42}},
    {"species": "mouse", "specimen": 479492800, "model": 480068523, "wkf": 496573484,
     "nwb": "notes/neuron-allen-2026-12-10/data/nwb/nwb-496573484.nwb",
     "config": "notes/neuron-allen-2026-12-10/data/configs/neuron_config-480068523.json",
     "sweeps": "notes/neuron-allen-2026-12-10/data/sweeps-479492800.json",
     "roles": {"null": 40, "onset": 31, "clear": 38}},
]
ROLE_ORDER = ["null", "onset", "clear"]
PICO = Fraction(1, 10 ** 12)
T0 = time.time()


def log(msg):
    sys.stderr.write("[%8.1fs] %s\n" % (time.time() - T0, msg))
    sys.stderr.flush()


def utc_now():
    # rule D9: the clock is read with date -u in the run that writes the time
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True,
                          check=True).stdout.strip()


class InputMismatch(Exception):
    pass


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def pin_gate(path, expected):
    """The one gate every input passes before use. Raises InputMismatch on any difference."""
    if not os.path.isfile(path):
        raise InputMismatch("absent: %s" % os.path.basename(path))
    got = sha256_file(path)
    if got != expected:
        raise InputMismatch("sha256 mismatch on %s: expected %s, got %s" % (os.path.basename(path), expected, got))
    return got


# ---------------------------------------------------------------------------------------------------- bit decoding
def f32_frac(bits):
    bits = int(bits)
    s, e, m = bits >> 31, (bits >> 23) & 0xFF, bits & 0x7FFFFF
    if e == 0xFF:
        raise ValueError("non-finite float32 (bits %08x)" % bits)
    if e == 0:
        v = Fraction(m, 1 << 149)
    else:
        mant, ex = m | (1 << 23), e - 150
        v = Fraction(mant << ex) if ex >= 0 else Fraction(mant, 1 << -ex)
    return -v if s else v


def f64_frac(bits):
    bits = int(bits)
    s, e, m = bits >> 63, (bits >> 52) & 0x7FF, bits & ((1 << 52) - 1)
    if e == 0x7FF:
        raise ValueError("non-finite float64 (bits %016x)" % bits)
    if e == 0:
        v = Fraction(m, 1 << 1074)
    else:
        mant, ex = m | (1 << 52), e - 1075
        v = Fraction(mant << ex) if ex >= 0 else Fraction(mant, 1 << -ex)
    return -v if s else v


def pyfloat_frac(x):
    """Exact value of a Python float, by its bits."""
    return f64_frac(np.array([x], dtype="<f8").view("<u8")[0])


def scalar_exact(val):
    """Exact value of a numpy scalar attribute (float32/float64), by its bits; returns (Fraction, dtype str)."""
    arr = np.array([val])
    if arr.dtype.kind != "f":
        raise ValueError("attribute is not a float (%s)" % arr.dtype)
    if arr.dtype.itemsize == 8:
        return f64_frac(arr.astype("<f8").view("<u8")[0]), "float64"
    if arr.dtype.itemsize == 4:
        return f32_frac(arr.astype("<f4").view("<u4")[0]), "float32"
    raise ValueError("unsupported float width %d" % arr.dtype.itemsize)


# ---------------------------------------------------------------------------------------------------- display
def dec(x, digits=25):
    if x is None:
        return None
    with localcontext() as ctx:
        ctx.prec = digits
        return str(Decimal(x.numerator) / Decimal(x.denominator))


def fx(x, digits=25):
    """An exact value for the record: a decimal with `digits` significant digits and the exact rational if short."""
    if x is None:
        return None
    x = Fraction(x)
    out = {"decimal": dec(x, digits), "digits": digits}
    nd = len(str(abs(x.numerator))) + len(str(x.denominator))
    if nd <= 240:
        out["exact"] = "%d/%d" % (x.numerator, x.denominator)
    else:
        out["exact"] = "omitted (%d digits)" % nd
    return out


# ---------------------------------------------------------------------------------------------------- exact engine
class ExactModel:
    def __init__(self, label, El, G, C, dt, theta, scl, V0, strict=True):
        self.label = label
        self.El, self.G, self.C, self.dt, self.theta = El, G, C, dt, theta
        self.scl, self.V0, self.strict = int(scl), V0, strict
        self.a = G * dt / C
        if not (0 < self.a < 1):
            raise ValueError("stability fails: a = G dt / C = %s" % self.a)
        self.r = 1 - self.a
        self.P, self.Q = self.r.numerator, self.r.denominator
        self.log_r = math.log1p(-float(self.a))
        self.fresh_cache = {}
        self.stats = {"materialisations": 0, "max_exponent": 0, "cond_evals": 0}

    def vstar(self, I):
        return I / self.G + self.El

    def params(self):
        return {"El": fx(self.El), "G": fx(self.G), "C": fx(self.C), "dt": fx(self.dt), "theta": fx(self.theta),
                "spike_cut_length": self.scl, "V0": fx(self.V0), "a=G*dt/C": fx(self.a),
                "comparison": ">" if self.strict else ">="}


def _cmp(lhs, rhs, strict):
    return lhs < rhs if strict else lhs <= rhs


def _first_true(cond, u0, ucap):
    """Least u in [1, ucap] with cond(u) (cond monotone false..true, cond(0) false), or None. ucap None = unbounded."""
    u0 = max(1, u0)
    if ucap is not None:
        u0 = min(u0, ucap)
    if cond(u0):
        hi, step, lo = u0, 1, u0 - 1
        while lo >= 1 and cond(lo):
            hi = lo
            lo = max(0, hi - step)
            step *= 2
        lo = max(lo, 0)
    else:
        if ucap is not None and u0 >= ucap:
            return None
        lo, step = u0, 1
        while True:
            hi = lo + step
            if ucap is not None and hi >= ucap:
                hi = ucap
                if not cond(hi):
                    return None
                break
            if cond(hi):
                break
            lo, step = hi, step * 2
    while hi - lo > 1:  # cond(lo) false (or lo == 0), cond(hi) true
        mid = (lo + hi) // 2
        if cond(mid):
            hi = mid
        else:
            lo = mid
    return hi


def first_crossing(model, A, terms, s, m):
    """Least u in [1, m] at which the update spikes, on a run of value V* = A starting at loop index s, with the
    history V(t) = A + sum c r^(t - tau). None if no spike in the run. Exact."""
    theta = model.theta
    gamma = A - theta
    g1, g2 = gamma.numerator, gamma.denominator
    P, Q = model.P, model.Q
    fresh = len(terms) == 1 and terms[0][1] == s
    if fresh:
        delta = -terms[0][0]
        key = (A, delta)
        if key in model.fresh_cache:
            u = model.fresh_cache[key]
            return u if u <= m else None
        Nd, Dd = delta.numerator, delta.denominator
    else:
        model.stats["materialisations"] += 1
        M = 1
        for c, _ in terms:
            M = M * c.denominator // math.gcd(M, c.denominator)
        ks = sorted(((int(c * M), s - tau) for c, tau in terms), key=lambda z: z[1])
        E = ks[-1][1]
        model.stats["max_exponent"] = max(model.stats["max_exponent"], E)
        t_mat = time.time()
        total, pe, pexp = 0, 1, 0
        for k, e in ks:  # ascending e: P^e built incrementally
            pe = pe * pow(P, e - pexp)
            pexp = e
            total += k * pe * pow(Q, E - e)
        Nd, Dd = -total, M * pow(Q, E)
        if E > 20000:
            log("    materialised history: %d terms, exponent %d, %.1fs" % (len(ks), E, time.time() - t_mat))
    if Nd <= 0 or Dd <= 0:
        raise AssertionError("invariant broken: V(s) >= V* at a run start")
    # invariant V(s) <= theta (> engine) / V(s) < theta (>= engine): cond(0) must be false
    if _cmp(Nd * g2, g1 * Dd, model.strict):
        raise AssertionError("invariant broken: V(s) already beyond theta")

    def cond(u):
        model.stats["cond_evals"] += 1
        return _cmp(Nd * pow(P, u) * g2, g1 * Dd * pow(Q, u), model.strict)

    df = Nd / Dd  # float proposal only
    gf = float(gamma)
    if df <= gf:
        u0 = 1
    else:
        uf = math.log(gf / df) / model.log_r
        u0 = int(math.floor(uf)) + 1 if math.isfinite(uf) else 1
    if fresh:
        u = _first_true(cond, u0, None)
        model.fresh_cache[key] = u
        return u if u <= m else None
    return _first_true(cond, u0, m)


def run_exact(model, run_starts, run_vals, N):
    """The SDK loop (A1) by the closed form (A2) over a piecewise-constant input given as runs
    (run_starts ascending, run_starts[0] == 0, run k covers [run_starts[k], run_starts[k+1]) or [., N))."""
    theta, scl = model.theta, model.scl
    ends = list(run_starts[1:]) + [N]
    spikes = []
    k, t = 0, 0
    A = model.vstar(run_vals[0])
    terms = [(model.V0 - A, 0)]
    if not (model.V0 <= theta if model.strict else model.V0 < theta):
        raise AssertionError("initial voltage beyond theta")
    while t < N:
        end = ends[k]
        u = None
        if A > theta:
            u = first_crossing(model, A, terms, t, end - t)
        if u is None:  # no spike in the rest of this run
            t = end
            if t >= N:
                break
            k += 1
            newA = model.vstar(run_vals[k])
            terms.append((A - newA, t))
            A = newA
            continue
        ts = t + u - 1
        spikes.append(ts)
        if 0 > theta if model.strict else 0 >= theta:  # bad reset (gn 434-438): the loop breaks
            break
        t = ts + scl + 1
        if t >= N:
            break
        k = bisect.bisect_right(run_starts, t) - 1
        A = model.vstar(run_vals[k])
        terms = [(Fraction(0) - A, t)]
    return spikes


def naive_exact(model, vals, N):
    """Step-by-step exact loop, for calibration on short fixtures only."""
    v, t, spikes = model.V0, 0, []
    while t < N:
        v1 = v + (vals[t] - model.G * (v - model.El)) * model.dt / model.C
        hit = v1 > model.theta if model.strict else v1 >= model.theta
        if hit:
            spikes.append(t)
            v = Fraction(0)
            t += model.scl + 1
        else:
            v = v1
            t += 1
    return spikes


# ---------------------------------------------------------------------------------------------------- arm R
def run_float(stim, G, cG, dt, C, cC, El, th_inf, c_th, scl, v0, strict=True):
    """Binary64 replica of gn 359-449 with gm 162-164 and 367 (A7). stim: list of Python floats holding the
    float32 samples exactly."""
    theta = c_th * th_inf
    N = len(stim)
    v, t, spikes = v0, 0, []
    step = scl + 1
    vout = [NAN] * N  # gn 369-370: np.empty then [:] = np.nan
    while t < N:
        v1 = v + (stim[t] + 0.0 - G * cG * (v - El)) * dt / (C * cC)
        if (v1 > theta) if strict else (v1 >= theta):
            spikes.append(t)
            v = 0.0  # gm 409-411
            n = scl
            cut_past_end = (t + n) >= N  # gn 414-416: the NaN slice t..t+n-1 is already NaN
            if n > 0:
                if cut_past_end:
                    pass
                else:
                    vout[t + n] = v  # gn 422-423
            else:
                vout[t] = v  # gn 429
            if 0.0 > theta:
                break
            t += step
        else:
            vout[t] = v1  # gn 441
            v = v1
            t += 1
    return spikes, theta, vout


NAN = float(np.nan)
NAN_BITS = int(np.array([np.nan], dtype="<f8").view("<u8")[0])


def sha_f64_le(vals):
    """sha256 over little-endian float64, C order (Amendment 1); NaN as np.nan's bits."""
    return hashlib.sha256(np.array(vals, dtype="<f8").tobytes()).hexdigest()


# ---------------------------------------------------------------------------------------------------- inputs
def parse_brief_table(text):
    rows = {}
    for line in text.splitlines():
        m = re.match(r"\|\s*`([^`]+)`\s*\|.*\|\s*([0-9a-f]{64})\s*\|\s*$", line)
        if m:
            rows[m.group(1)] = m.group(2)
    return rows


def check_inputs():
    """Every input is checked against NWB-PINS.json and BRIEF-B.md's table before use (rule I4)."""
    checked = []

    def rec(path, expected_list, what):
        exp = set(e for e in expected_list if e)
        if len(exp) != 1:
            raise InputMismatch("pins disagree or are missing for %s: %s" % (path, sorted(exp)))
        got = pin_gate(os.path.join(ROOT, path), exp.pop())
        checked.append({"file": path, "what": what, "sha256": got})
        return got

    rec(PREREG4[0], [PREREG4[1]], "the pre-registration with Amendment 1 (binds)")
    rec(BINPUTS + "/PREREG-4.md", [PREREG4_SEALED], "PREREG-4 as sealed (decider B's copy)")
    amended = open(os.path.join(ROOT, PREREG4[0]), "rb").read()
    sealed = open(os.path.join(ROOT, BINPUTS + "/PREREG-4.md"), "rb").read()
    cut = b"\n## Amendments\n"
    if amended.split(cut)[0] != sealed.split(cut)[0] or sealed.split(cut)[1].strip() != b"None.":
        raise InputMismatch("the amended PREREG-4 differs from the sealed text above its Amendments section")
    rec(NWBPINS[0], [NWBPINS[1]], "the pins")
    rec(BRIEFB[0], [BRIEFB[1]], "decider B's brief (its table pins the sources)")
    pins = json.load(open(os.path.join(ROOT, NWBPINS[0])))
    if pins["briefB"]["sha256"] != BRIEFB[1]:
        raise InputMismatch("NWB-PINS.json pins another BRIEF-B.md")
    brief = parse_brief_table(open(os.path.join(ROOT, BRIEFB[0])).read())
    sdk = {f["path"].split("/")[-1]: f["sha256"] for f in pins["allensdk"]["files"]}
    if pins["allensdk"]["commit"] != "a56bd8ea7613a812334602b64746cdd30c325a96":
        raise InputMismatch("SDK commit differs")
    for name in ["glif_neuron.py", "glif_neuron_methods.py", "nwb_data_set.py", "simulate_neuron.py"]:
        rec(BINPUTS + "/sdk/" + name, [sdk[name], brief["inputs/sdk/" + name]], "AllenSDK a56bd8ea (read only)")
    sel = {s["specimen_id"]: s for s in pins["selected"]}
    for sp in SPECIMENS:
        s = sel[sp["specimen"]]
        if s["model_id"] != sp["model"] or s["nwb"]["well_known_file_id"] != sp["wkf"]:
            raise InputMismatch("selection differs for %d" % sp["specimen"])
        for role in ROLE_ORDER:
            if s[role]["sweep_number"] != sp["roles"][role]:
                raise InputMismatch("sweep for %s differs" % role)
        cfg = os.path.basename(sp["config"])
        rec(sp["config"], [s["config"]["sha256"], brief["inputs/configs/" + cfg]], "GLIF1 config")
        rec(BINPUTS + "/configs/" + cfg, [s["config"]["sha256"], brief["inputs/configs/" + cfg]],
            "decider B's copy of the config (same bytes)")
        sw = os.path.basename(sp["sweeps"])
        rec(sp["sweeps"], [s["sweepsFile"]["sha256"], brief["inputs/sweeps/" + sw]], "sweep metadata")
        brief_nwb = None
        for line in open(os.path.join(ROOT, BRIEFB[0])).read().splitlines():
            if ("nwb-%d.nwb" % sp["wkf"]) in line:
                mm = re.search(r"([0-9a-f]{64})", line)
                brief_nwb = mm.group(1) if mm else None
        sp["nwb_sha256"] = rec(sp["nwb"], [s["nwb"]["sha256"], brief_nwb], "NWB file (Allen; never copied)")
        sp["nwb_bytes"] = os.path.getsize(os.path.join(ROOT, sp["nwb"]))
        if sp["nwb_bytes"] != s["nwb"]["bytes"]:
            raise InputMismatch("NWB size differs")
    rec("notes/neuron-allen-2026-12-10/SWEEPS-SCHEMA.md", [brief["inputs/sweeps/SWEEPS-SCHEMA.md"]],
        "the sweep metadata format")
    rec("corpus/neuron-allen/bridge/selection-nonseparating.json", [pins["selectionOutputs"]["nonseparating"]["sha256"]],
        "the selection")
    for o in pins["structureRead"]["outputs"]:
        rec("corpus/neuron-allen/bridge/" + os.path.basename(o["file"]), [o["sha256"]], "the structure read")
    selj = json.load(open(os.path.join(ROOT, "corpus/neuron-allen/bridge/selection-nonseparating.json")))
    for sp in SPECIMENS:
        ss = [x for x in selj["selected"][sp["species"]] if x["specimen_id"] == sp["specimen"]][0]
        for role in ROLE_ORDER:
            if ss[role]["sweep_number"] != sp["roles"][role]:
                raise InputMismatch("selection file differs for %s" % role)
    return checked


def load_config(path):
    text = open(os.path.join(ROOT, path)).read()
    exact = json.loads(text, parse_float=lambda s: s, parse_int=lambda s: s)   # literals kept as text
    plain = json.loads(text)                                                    # as json.load gives the SDK
    return exact, plain


def decimal_places(s):
    exp = Decimal(s).as_tuple().exponent
    return max(0, -exp)


# ---------------------------------------------------------------------------------------------------- NWB read
def read_sweep(f, n):
    """Read every object P4's input contract names for sweep n. Returns (data, missing paths)."""
    paths = {
        "stim": "/epochs/Sweep_%d/stimulus/timeseries/data" % n,
        "resp": "/epochs/Sweep_%d/response/timeseries/data" % n,
        "start": "/epochs/Sweep_%d/stimulus/timeseries/starting_time" % n,
        "sw_idx": "/epochs/Sweep_%d/stimulus/idx_start" % n,
        "sw_cnt": "/epochs/Sweep_%d/stimulus/count" % n,
        "ex_s_idx": "/epochs/Experiment_%d/stimulus/idx_start" % n,
        "ex_s_cnt": "/epochs/Experiment_%d/stimulus/count" % n,
        "ex_r_idx": "/epochs/Experiment_%d/response/idx_start" % n,
        "ex_r_cnt": "/epochs/Experiment_%d/response/count" % n,
        "gen": "/general/generated_by",
        "spk": "/analysis/spike_times/Sweep_%d" % n,
    }
    missing = [p for p in paths.values() if p not in f]
    d = {"paths": paths, "missing": missing}
    if missing:
        return d
    sds, rds = f[paths["stim"]], f[paths["resp"]]
    d["stim_dtype"], d["resp_dtype"] = str(sds.dtype), str(rds.dtype)
    if sds.dtype.kind != "f" or sds.dtype.itemsize != 4 or rds.dtype.kind != "f" or rds.dtype.itemsize != 4:
        d["missing"] = ["float32 dtype"]
        return d
    stim = sds[()]
    resp = rds[()]
    d["stim_bits"] = stim.astype("<f4").view("<u4")
    d["resp_bits"] = resp.astype("<f4").view("<u4")
    d["stim_f32"] = stim  # for arm R (float32 values exactly as h5py returns them)

    def unit(ds):
        u = ds.attrs["unit"]
        return u.decode("utf-8") if isinstance(u, (bytes, np.bytes_)) else str(u)
    d["stim_unit"], d["resp_unit"] = unit(sds), unit(rds)
    d["stim_conv"], d["stim_conv_dtype"] = scalar_exact(sds.attrs["conversion"])
    d["resp_conv"], d["resp_conv_dtype"] = scalar_exact(rds.attrs["conversion"])
    rate_attr = f[paths["start"]].attrs["rate"]
    d["rate"], d["rate_dtype"] = scalar_exact(rate_attr)
    d["rate_float"] = float(np.array([rate_attr]).astype("<f8")[0])
    for k in ["sw_idx", "sw_cnt", "ex_s_idx", "ex_s_cnt", "ex_r_idx", "ex_r_cnt"]:
        d[k] = int(f[paths[k]][()])
    d["generated_by"] = [x.decode("utf-8") if isinstance(x, (bytes, np.bytes_)) else str(x) for x in f[paths["gen"]][()]]
    d["generated_by_types"] = sorted(set(type(x).__name__ for x in f[paths["gen"]][()]))
    spk = f[paths["spk"]][()]
    spk = np.atleast_1d(spk)
    if spk.size and spk.dtype.kind == "f":
        if spk.dtype.itemsize == 8:
            d["spike_times"] = [f64_frac(b) for b in spk.astype("<f8").view("<u8")]
        else:
            d["spike_times"] = [f32_frac(b) for b in spk.astype("<f4").view("<u4")]
    elif spk.size == 0:
        d["spike_times"] = []
    else:
        d["spike_times"] = None
    d["spike_times_dtype"] = str(spk.dtype)
    return d


def runs_from_bits(bits):
    """Exact run partition: (run_starts, run_value_fractions_raw) where equal exact values (-0 == +0) merge."""
    uniq, inv = np.unique(bits, return_inverse=True)
    vals = [f32_frac(b) for b in uniq]
    canon, cid = {}, np.empty(len(uniq), dtype=np.int64)
    for i, v in enumerate(vals):
        cid[i] = canon.setdefault(v, len(canon))
    ids = cid[inv]
    starts = np.concatenate(([0], np.flatnonzero(ids[1:] != ids[:-1]) + 1)).astype(np.int64)
    by_id = {c: v for v, c in canon.items()}
    run_vals = [by_id[int(ids[s])] for s in starts]
    return [int(s) for s in starts], run_vals, ids


def find_W(run_starts, N, i0):
    k = bisect.bisect_right(run_starts, i0) - 1
    start = run_starts[k]
    end = run_starts[k + 1] if k + 1 < len(run_starts) else N
    return k, start, end - start


# ---------------------------------------------------------------------------------------------------- detector
def detect(resp_vals_at, Wstart, Wlen, level):
    """D0/D1 (A13). resp_vals_at(i) -> exact value; works on classes computed from unique values."""
    lo = max(Wstart - 1, 0)
    idx = np.arange(lo, Wstart + Wlen)
    vals = resp_vals_at(idx)  # list of Fractions aligned to idx (via unique decoding)
    neg = np.array([v < 0 for v in vals], dtype=bool)
    below = np.array([v < level for v in vals], dtype=bool)
    off = Wstart - lo
    counted = []
    pref = np.concatenate(([0], np.cumsum(below)))
    for p in range(off, len(idx)):
        i = int(idx[p])
        if i < 1 or p < 1:
            continue
        if neg[p - 1] and not neg[p]:
            if not counted:
                counted.append(i)
            else:
                q = counted[-1] - lo  # position of the previous counted spike
                if pref[p] - pref[q + 1] > 0:  # some j with prev < j < i below the level
                    counted.append(i)
    return counted


def resp_decoder(bits, factor):
    """Exact response values under a reading: x * factor, x decoded by its bits; memoised per bit pattern."""
    memo = {}

    def at(idx):
        out = []
        for b in bits[idx]:
            b = int(b)
            v = memo.get(b)
            if v is None:
                v = f32_frac(b) * factor
                memo[b] = v
            out.append(v)
        return out
    return at


# ---------------------------------------------------------------------------------------------------- results
RESULTS = []


def item(**kw):
    base = {"item": None, "specimen": None, "sweep": None, "role": None, "reading": None, "arm": None,
            "verdict": None, "refusedKind": None, "statement": None, "values": {}, "witness": None}
    base.update(kw)
    RESULTS.append(base)
    return base


def verdict_of(b):
    return "CERTIFIED" if b else "REFUTED"


def first_parting(K1, K2):
    for i in range(max(len(K1), len(K2))):
        a = K1[i] if i < len(K1) else None
        b = K2[i] if i < len(K2) else None
        if a != b:
            return {"listIndex": i, "first": a, "second": b}
    return None


# ---------------------------------------------------------------------------------------------------- main work
def calibrate():
    """D2: the closed form reproduces the literal exact loop on short fixtures (known answers)."""
    import random
    rng = random.Random(20261210)
    n_cases, n_spikes = 0, 0
    for case in range(300):
        G = Fraction(rng.randint(1, 9), rng.randint(1, 9))
        C = Fraction(rng.randint(5, 40), rng.randint(1, 5))
        dt = Fraction(1, rng.randint(2, 12))
        if not (0 < G * dt / C < 1):
            continue
        theta = Fraction(rng.randint(1, 30), rng.randint(1, 7))
        strict = rng.random() < 0.7
        model = ExactModel("cal", Fraction(0), G, C, dt, theta, rng.randint(0, 5), Fraction(0), strict)
        N = rng.randint(5, 400)
        vals, runs, rv, t = [], [], [], 0
        while t < N:
            L = rng.randint(1, 60)
            v = Fraction(rng.randint(-20, 60), rng.randint(1, 3))
            if rv and v == rv[-1]:
                v += 1
            runs.append(t)
            rv.append(v)
            vals.extend([v] * min(L, N - t))
            t += L
        a = run_exact(model, runs, rv, N)
        b = naive_exact(model, vals, N)
        if a != b:
            raise AssertionError("calibration failed on case %d: %s vs %s" % (case, a, b))
        n_cases += 1
        n_spikes += len(a)
    return {"cases": n_cases, "spikes_compared": n_spikes, "agree": True}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    out = args.out if os.path.isabs(args.out) else os.path.join(HERE, args.out)
    os.makedirs(out, exist_ok=True)
    start_utc = utc_now()
    log("start %s" % start_utc)
    try:
        checked = check_inputs()
    except InputMismatch as e:
        log("INPUT CHECK FAILED: %s" % e)
        json.dump({"start": start_utc, "end": utc_now(), "inputCheck": "FAILED", "reason": str(e)},
                  open(os.path.join(out, "inputs.json"), "w"), indent=1)
        return 2
    log("inputs checked (%d files)" % len(checked))

    controls = []
    cal = calibrate()
    log("calibration: %s" % cal)

    # ---- control 5 first: the pin gate on tampered copies
    c5_obs = []
    tmpd = tempfile.mkdtemp(prefix="decA-c5-")
    try:
        for sp in SPECIMENS:
            src = os.path.join(ROOT, sp["nwb"])
            dst = os.path.join(tmpd, "tampered.nwb")
            shutil.copyfile(src, dst)
            off = os.path.getsize(dst) // 2
            with open(dst, "r+b") as fh:
                fh.seek(off)
                b = fh.read(1)
                fh.seek(off)
                fh.write(bytes([b[0] ^ 0xFF]))
            try:
                pin_gate(dst, sp["nwb_sha256"])
                stopped, why = False, "gate passed"
            except InputMismatch as e:
                stopped, why = True, "REFUSED (data): " + str(e).replace(tmpd, "<tmp>")
            c5_obs.append({"file": "nwb-%d.nwb" % sp["wkf"], "byteOffset": off, "stopped": stopped, "observed": why})
            os.remove(dst)
    finally:
        shutil.rmtree(tmpd, ignore_errors=True)
    controls.append({"control": 5, "name": "tampered file",
                     "planted": "a copy of each NWB file with the byte at the middle offset XOR 0xFF (temporary folder "
                                "outside the repository, deleted after)",
                     "expected": "the pin gate stops before any HDF5 object is opened: REFUSED for data",
                     "observed": c5_obs, "fired": all(o["stopped"] for o in c5_obs)})
    log("control 5: %s" % controls[-1]["fired"])

    # ---- numpy semantics needed by B4 (the bytes/str comparison in get_pipeline_version, nds 220)
    cmp_result = None
    try:
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            cmp_result = bool(np.array([b"version"], dtype="S9")[0] == "version")
    except Exception as e:  # noqa
        cmp_result = "raises %s" % type(e).__name__

    per_file = {}
    for sp in SPECIMENS:
        species = sp["species"]
        log("=== %s %d" % (species, sp["specimen"]))
        cfg_exact, cfg_plain = load_config(sp["config"])
        meta = json.load(open(os.path.join(ROOT, sp["sweeps"])))
        meta_by = {s["sweep_number"]: s for s in meta["sweeps"]}
        # the pin gate again, immediately before opening (rule: digest before any HDF5 object)
        pin_gate(os.path.join(ROOT, sp["nwb"]), sp["nwb_sha256"])
        sweeps = {}
        with h5py.File(os.path.join(ROOT, sp["nwb"]), "r") as f:
            for role in ROLE_ORDER:
                n = sp["roles"][role]
                sweeps[role] = read_sweep(f, n)
                sweeps[role]["n"] = n
                sweeps[role]["meta"] = meta_by.get(n)
        per_file[species] = {"sp": sp, "cfg_exact": cfg_exact, "cfg_plain": cfg_plain, "sweeps": sweeps}

        # ---- B0
        for role in ROLE_ORDER:
            sw = sweeps[role]
            n = sw["n"]
            m = sw["meta"]
            vals = {"missing": sw["missing"]}
            ok = not sw["missing"] and m is not None
            why = []
            if ok:
                N = len(sw["stim_bits"])
                vals.update({"stimulusLength": N, "responseLength": len(sw["resp_bits"]),
                             "rate": fx(sw["rate"]), "rateDtype": sw["rate_dtype"],
                             "stimulusUnit": sw["stim_unit"], "responseUnit": sw["resp_unit"],
                             "stimulusConversion": fx(sw["stim_conv"]), "responseConversion": fx(sw["resp_conv"]),
                             "conversionDtypes": [sw["stim_conv_dtype"], sw["resp_conv_dtype"]],
                             "sweepIdxStart": sw["sw_idx"], "sweepCount": sw["sw_cnt"],
                             "experimentStimulus": [sw["ex_s_idx"], sw["ex_s_cnt"]],
                             "experimentResponse": [sw["ex_r_idx"], sw["ex_r_cnt"]],
                             "stimulusDtype": sw["stim_dtype"], "responseDtype": sw["resp_dtype"]})
                if len(sw["resp_bits"]) != N:
                    why.append("stimulus and response lengths differ")
                if sw["sw_idx"] != 0:
                    why.append("Sweep idx_start != 0")
                i0f = Fraction(m["stimulus_start_s"]) * sw["rate"]
                Lf = Fraction(m["stimulus_duration_s"]) * sw["rate"]
                vals["i0"], vals["L"] = fx(i0f), fx(Lf)
                if i0f.denominator != 1 or Lf.denominator != 1:
                    why.append("i0 or L not an integer")
                    sw["W"] = None
                else:
                    i0, L = int(i0f), int(Lf)
                    sw["i0"], sw["L"] = i0, L
                    try:
                        rs, rv_raw, ids = runs_from_bits(sw["stim_bits"])
                    except ValueError as e:
                        why.append("stimulus: " + str(e))
                        rs = None
                    if rs is not None:
                        sw["run_starts"], sw["run_raw"] = rs, rv_raw
                        k, Ws, Wl = find_W(rs, N, i0)
                        sw["W_run"] = k
                        if rv_raw[k] == 0:
                            sw["W"] = None
                            sw["W_zero"] = True
                        else:
                            sw["W"] = (Ws, Wl)
                            vals["W"] = {"start": Ws, "length": Wl}
                            vals["runsInStimulus"] = len(rs)
                            for nm, (a, c) in (("stimulus", (sw["ex_s_idx"], sw["ex_s_cnt"])),
                                               ("response", (sw["ex_r_idx"], sw["ex_r_cnt"]))):
                                if not (a <= Ws and Ws + Wl <= a + c):
                                    why.append("Experiment epoch (%s) does not cover W" % nm)
            else:
                if m is None:
                    why.append("no metadata row")
                why.extend("missing: " + p for p in sw["missing"])
            sw["B0"] = ok and not why
            item(item="B0", specimen=sp["specimen"], sweep=n, role=role,
                 verdict="CERTIFIED" if sw["B0"] else "REFUSED", refusedKind=None if sw["B0"] else "data",
                 statement="every P4 object path exists; stimulus and response lengths equal; rate, unit and "
                           "conversion readable; Sweep idx_start = 0; the Experiment epoch (stimulus and response) "
                           "covers W", values=vals, witness=None if sw["B0"] else why)

        # ---- readings and B1
        all_one = all(sweeps[r]["B0"] and sweeps[r]["stim_conv"] == 1 and sweeps[r]["resp_conv"] == 1
                      for r in ROLE_ORDER)
        readings = ["R-conv=R-SI"] if all_one else ["R-conv", "R-SI"]
        per_file[species]["readings"] = readings
        b1b = {X: {} for X in readings}
        for role in ROLE_ORDER:
            sw = sweeps[role]
            n, m = sw["n"], sw["meta"]
            if not sw["B0"]:
                for X in readings:
                    for part in ("B1(a)", "B1(b)"):
                        item(item=part, specimen=sp["specimen"], sweep=n, role=role, reading=X, verdict="REFUSED",
                             refusedKind="data", statement="blocked by B0")
                    b1b[X][role] = None
                item(item="B1(c)", specimen=sp["specimen"], sweep=n, role=role, verdict="REFUSED", refusedKind="data",
                     statement="blocked by B0")
                continue
            if sw.get("W") is None:
                for X in readings:
                    for part in ("B1(a)", "B1(b)"):
                        item(item=part, specimen=sp["specimen"], sweep=n, role=role, reading=X, verdict="REFUSED",
                             refusedKind="statement", statement="the stimulus value at i0 is zero: W not defined")
                    b1b[X][role] = None
                continue
            Ws, Wl = sw["W"]
            raw = sw["run_raw"][sw["W_run"]]
            A_meta = Fraction(m["stimulus_amplitude_pA"])
            d = decimal_places(m["stimulus_amplitude_pA"])
            tol = Fraction(1, 2 * 10 ** d)
            # metadata window [i0, i0+L]: all equal to the value at i0? (beside)
            i0, L = sw["i0"], sw["L"]
            seg = sw["stim_bits"][i0:i0 + L + 1]
            meta_window_equal = bool(np.all(np.array([f32_frac(b) == raw for b in np.unique(seg)])))
            for X in readings:
                factor = sw["stim_conv"] if X == "R-conv" else Fraction(1)
                sstar = raw * factor
                # B1(a): every sample of W equals s*_X (true by A9; evaluated)
                wvals = np.unique(sw["stim_bits"][Ws:Ws + Wl])
                a_ok = all(f32_frac(b) * factor == sstar for b in wvals)
                item(item="B1(a)", specimen=sp["specimen"], sweep=n, role=role, reading=X, verdict=verdict_of(a_ok),
                     statement="every sample of W equals s*_X (true by the definition of W, A9; evaluated)",
                     values={"s*_X (A)": fx(sstar), "W": {"start": Ws, "length": Wl},
                             "metadataWindow[i0,i0+L]AllEqual (beside)": meta_window_equal})
                diff = abs(sstar * 10 ** 12 - A_meta)
                b_ok = diff <= tol
                b1b[X][role] = b_ok
                item(item="B1(b)", specimen=sp["specimen"], sweep=n, role=role, reading=X, verdict=verdict_of(b_ok),
                     statement="|s*_X * 10^12 - A_meta| <= 10^-d / 2 (A_meta the metadata amplitude string, d its "
                               "decimal places)",
                     values={"s*_X*10^12": fx(sstar * 10 ** 12), "A_meta": m["stimulus_amplitude_pA"], "d": d,
                             "|difference|": fx(diff), "bound": fx(tol), "conversionApplied": fx(factor)},
                     witness=None if b_ok else {"sample": i0, "s*_X*10^12": dec(sstar * 10 ** 12),
                                                "A_meta": m["stimulus_amplitude_pA"]})
            c_ok = sw["stim_unit"] == "Amps" and sw["resp_unit"] == "Volts"
            item(item="B1(c)", specimen=sp["specimen"], sweep=n, role=role, verdict=verdict_of(c_ok),
                 statement='stimulus unit attribute is "Amps" and response unit attribute is "Volts"',
                 values={"stimulusUnit": sw["stim_unit"], "responseUnit": sw["resp_unit"]},
                 witness=None if c_ok else [sw["stim_unit"], sw["resp_unit"]])
        cert = [X for X in readings if all(b1b[X].get(r) is True for r in ROLE_ORDER)]
        record = cert[0] if len(cert) == 1 else None
        per_file[species]["record"] = record
        per_file[species]["b1b"] = b1b
        item(item="B1-reading-of-record", specimen=sp["specimen"],
             verdict="CERTIFIED" if record else "REFUSED", refusedKind=None if record else "statement",
             reading=record,
             statement="the reading under which B1(b) is CERTIFIED on all three sweeps of the file (P4 rule; "
                       "coinciding readings are one reading)",
             values={"readingsConsidered": readings,
                     "B1(b) per reading": {X: {r: b1b[X].get(r) for r in ROLE_ORDER} for X in readings},
                     "readingsCertifyingAllThree": cert})
        log("reading of record: %s (B1(b): %s)" % (record, {X: b1b[X] for X in readings}))

        # ---- B2 and B4
        for role in ROLE_ORDER:
            sw = sweeps[role]
            n = sw["n"]
            if not sw["B0"] or sw.get("W") is None or record is None:
                kind = "data" if not sw["B0"] else "statement"
                for part in ("B2(a)", "B2(b)", "B4"):
                    item(item=part, specimen=sp["specimen"], sweep=n, role=role, verdict="REFUSED", refusedKind=kind,
                         statement="blocked: " + ("B0" if not sw["B0"] else "no reading of record or W undefined"))
                continue
            Ws, Wl = sw["W"]
            item(item="B2(a)", specimen=sp["specimen"], sweep=n, role=role, reading=record,
                 verdict=verdict_of(Ws == sw["i0"]), statement="W begins at i0",
                 values={"W.start": Ws, "i0": sw["i0"]}, witness=None if Ws == sw["i0"] else {"W.start": Ws})
            item(item="B2(b)", specimen=sp["specimen"], sweep=n, role=role, reading=record,
                 verdict=verdict_of(Wl == sw["L"] + 1), statement="W holds L + 1 samples",
                 values={"|W|": Wl, "L+1": sw["L"] + 1}, witness=None if Wl == sw["L"] + 1 else {"|W|": Wl})
            gen = sw["generated_by"]
            ok4 = sw["stim_dtype"] in ("float32",) or np.dtype(sw["stim_dtype"]) == np.dtype("<f4") or \
                np.dtype(sw["stim_dtype"]) == np.dtype(">f4")
            item(item="B4", specimen=sp["specimen"], sweep=n, role=role,
                 verdict="CERTIFIED" if ok4 else "REFUSED", refusedKind=None if ok4 else "fidelity",
                 statement="the stimulus array E2 holds is the array get_sweep returns for this file (R-SI branch, "
                           "float32), sample for sample, as settled from the pinned source and the stored types (A16)",
                 values={"generated_by": gen, "generated_by element types": sw["generated_by_types"],
                         "np.bytes_ == str in this venv (nds 220)": cmp_result,
                         "branch": "old file version (nds 106-109): stimulus = stimulus_dataset[()]",
                         "why every path reaches it": "no element compares equal (bytes vs str), so `version` is "
                         "unbound and the NameError is caught (nds 227-229) -> (0, 0); had it matched, "
                         "bytes.split('.') raises TypeError -> (0, 0); version '1.0' would give (1, 0); "
                         "(major == 1 and minor > 0) or major > 1 is false in every case (nds 97)",
                         "storedDtype": sw["stim_dtype"],
                         "E2 stimulus": "decoded from exactly the stored float32 bits of stimulus_dataset[()]"})

    # ---- arms, B3, D0/D1, B5, B6
    arms = {}
    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        cfg, cfp, sweeps, record = F["cfg_exact"], F["cfg_plain"], F["sweeps"], F["record"]
        coeffs = cfg["coeffs"]
        # exact decimal (E0, E1)
        ex = {k: Fraction(cfg[k]) for k in ["El", "C", "R_input", "th_inf", "init_voltage", "dt"]}
        theta1 = Fraction(coeffs["th_inf"]) * ex["th_inf"]
        G1 = Fraction(coeffs.get("G", "1")) / ex["R_input"]
        C1 = Fraction(coeffs.get("C", "1")) * ex["C"]
        scl = int(cfg["spike_cut_length"])
        if any(Fraction(x) != 0 for x in cfg["init_AScurrents"]):
            raise AssertionError("init_AScurrents not zero")
        assert cfp["voltage_dynamics_method"]["name"] == "linear_forward_euler"
        assert cfp["threshold_dynamics_method"]["name"] == "inf" and cfp["threshold_reset_method"]["name"] == "inf"
        assert cfp["voltage_reset_method"]["name"] == "zero"
        assert cfp["AScurrent_dynamics_method"]["name"] == "none" and cfp["AScurrent_reset_method"]["name"] == "none"
        # binary64 (E2, R)
        f64 = {k: float(cfg[k]) for k in ["El", "C", "R_input", "th_inf", "init_voltage"]}
        Gf = 1.0 / cfp["R_input"]
        cG, cC, cth = cfp["coeffs"]["G"], cfp["coeffs"]["C"], cfp["coeffs"]["th_inf"]
        theta2 = pyfloat_frac(float(coeffs["th_inf"])) * pyfloat_frac(f64["th_inf"])
        G2 = pyfloat_frac(Gf) * Fraction(cG)
        C2 = pyfloat_frac(f64["C"]) * Fraction(cC)
        F["params"] = {"theta_E1": theta1, "G_E1": G1, "C_E1": C1, "theta_E2": theta2, "G_E2": G2, "C_E2": C2,
                       "scl": scl}
        for role in ROLE_ORDER:
            sw = sweeps[role]
            n, m = sw["n"], sw["meta"]
            key = (species, role)
            A = arms[key] = {}
            usable = sw["B0"] and sw.get("W") is not None and record is not None
            # E0 (independent of the file)
            dt0 = ex["dt"]
            N0 = math.ceil(Fraction(m["stimulus_duration_s"]) / dt0)
            I0 = Fraction(m["stimulus_amplitude_pA"]) * PICO
            mod0 = ExactModel("E0", ex["El"], G1, C1, dt0, theta1, scl, Fraction(0))
            K0 = run_exact(mod0, [0], [I0], N0)
            A["E0"] = {"n": len(K0), "K": K0, "N": N0, "params": mod0.params(), "I": fx(I0),
                       "durationOverDtInteger": (Fraction(m["stimulus_duration_s"]) / dt0).denominator == 1}
            item(item="arm", arm="E0", specimen=sp["specimen"], sweep=n, role=role,
                 statement="the lane's reading: constant I = A_meta * 1e-12 A over ceil(duration/dt) configuration "
                           "steps from V0 = 0 (A4); K in configuration steps from onset",
                 values={"n_in_window": len(K0), "K": K0, "N": N0, "I": fx(I0), "params": mod0.params()})
            log("%s %s E0: n=%d" % (species, role, len(K0)))
            if not usable:
                continue
            Ws, Wl = sw["W"]
            N = len(sw["stim_bits"])
            rs, rraw = sw["run_starts"], sw["run_raw"]
            Delta = 1 / sw["rate"]
            dt2 = pyfloat_frac(1.0 / (1.0 * sw["rate_float"]))

            def split(K):
                return ([k for k in K if k < Ws], [k for k in K if Ws <= k < Ws + Wl], [k for k in K if k >= Ws + Wl])
            # E1
            fac = sw["stim_conv"] if record == "R-conv" else Fraction(1)
            mod1 = ExactModel("E1", ex["El"], G1, C1, Delta, theta1, scl, ex["init_voltage"])
            t1 = time.time()
            K1 = run_exact(mod1, rs, [v * fac for v in rraw], N)
            b, w, a_ = split(K1)
            A["E1"] = {"K_all": K1, "before": b, "K": w, "after": a_, "n": len(w), "stats": dict(mod1.stats),
                       "seconds": round(time.time() - t1, 1)}
            item(item="arm", arm="E1", specimen=sp["specimen"], sweep=n, role=role, reading=record,
                 statement="exact decimal parameters, the file's samples under the reading of record, dt = 1/rate, "
                           "native start (A5)",
                 values={"n_in_W": len(w), "K_in_W": w, "spikes_before_W": b, "spikes_after_W": a_,
                         "params": mod1.params(), "runs": len(rs), "engine": dict(mod1.stats),
                         "stimulusRuns (beside: start index, stored float32 value in A, exact)":
                             [[s_, fx(v_)] for s_, v_ in zip(rs, rraw)]})
            log("%s %s E1: n=%d (%.1fs, %s)" % (species, role, len(w), time.time() - t1, mod1.stats))
            # E2
            mod2 = ExactModel("E2", pyfloat_frac(f64["El"]), G2, C2, dt2, theta2, scl, pyfloat_frac(f64["init_voltage"]))
            t1 = time.time()
            K2 = run_exact(mod2, rs, rraw, N)
            b, w, a_ = split(K2)
            A["E2"] = {"K_all": K2, "before": b, "K": w, "after": a_, "n": len(w), "stats": dict(mod2.stats)}
            item(item="arm", arm="E2", specimen=sp["specimen"], sweep=n, role=role, reading="R-SI (the SDK's)",
                 statement="binary64 parses of the config, G = binary64(1/R_input), dt = binary64(1/(1.0*rate)), the "
                           "stored float32 stimulus; exact arithmetic (A6)",
                 values={"n_in_W": len(w), "K_in_W": w, "spikes_before_W": b, "spikes_after_W": a_,
                         "params": mod2.params(), "engine": dict(mod2.stats),
                         "stimulus_sha256 (Amendment 1: little-endian float32, C order, the stored bits)":
                             hashlib.sha256(sw["stim_bits"].astype("<u4").tobytes()).hexdigest(),
                         "stimulus_length": N})
            log("%s %s E2: n=%d (%.1fs, %s)" % (species, role, len(w), time.time() - t1, mod2.stats))
            # R
            t1 = time.time()
            stim_list = sw["stim_f32"].astype(np.float64).tolist()
            KR, thetaR, vR = run_float(stim_list, Gf, cG, 1.0 / (1.0 * sw["rate_float"]), cfp["C"], cC, cfp["El"],
                                   cfp["th_inf"], cth, int(cfp["spike_cut_length"]), cfp["init_voltage"])
            b, w, a_ = split(KR)
            A["R"] = {"K_all": KR, "before": b, "K": w, "after": a_, "n": len(w)}
            item(item="arm", arm="R", specimen=sp["specimen"], sweep=n, role=role, reading="R-SI (the SDK's)",
                 statement="binary64 replica of the SDK loop in source order (A7)",
                 values={"n_in_W": len(w), "K_in_W": w, "spikes_before_W": b, "spikes_after_W": a_,
                         "voltage_sha256 (Amendment 1: little-endian float64, C order, length N, NaN bits as np.nan)":
                             sha_f64_le(vR), "voltage_length": len(vR), "nanBits": "%016x" % NAN_BITS,
                         "theta_binary64": fx(pyfloat_frac(thetaR)), "dt_binary64": fx(dt2),
                         "G_binary64": fx(pyfloat_frac(Gf))})
            log("%s %s R: n=%d (%.1fs)" % (species, role, len(w), time.time() - t1))

    # ---- detectors per sweep
    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        record = F["record"]
        for role in ROLE_ORDER:
            sw = F["sweeps"][role]
            if not (sw["B0"] and sw.get("W") is not None and record is not None):
                continue
            Ws, Wl = sw["W"]
            fac = sw["resp_conv"] if record == "R-conv" else Fraction(1)
            dec_at = resp_decoder(sw["resp_bits"], fac)
            sw["resp_at"] = dec_at
            try:
                c0 = detect(dec_at, Ws, Wl, Fraction(-3, 100))
                c1 = detect(dec_at, Ws, Wl, Fraction(-2, 100))
                sw["D0"], sw["D1"] = c0, c1
            except ValueError as e:
                sw["D0"] = sw["D1"] = None
                sw["D_err"] = str(e)
            Delta = 1 / sw["rate"]
            st = sw["spike_times"]
            sw["allen_in_W"] = None if st is None else \
                sum(1 for t in st if sw["i0"] * Delta <= t < (sw["i0"] + Wl) * Delta)
            item(item="detector", specimen=sp["specimen"], sweep=sw["n"], role=role, reading=record,
                 statement="D0 (level -0.030 V) and D1 (level -0.020 V, beside) on the response in W (A13)",
                 values={"D0_count": None if sw["D0"] is None else len(sw["D0"]), "D0_indices": sw["D0"],
                         "D1_count": None if sw["D1"] is None else len(sw["D1"]), "D1_indices": sw["D1"],
                         "allen_spike_times_total": None if st is None else len(st),
                         "allen_spike_times_in_[i0*Delta,(i0+|W|)*Delta)": sw["allen_in_W"],
                         "allen_spike_times_dtype": sw["spike_times_dtype"],
                         "allen_num_spikes": sw["meta"]["num_spikes"]})
            log("%s %s D0=%s D1=%s allenW=%s num_spikes=%s" % (species, role, None if sw["D0"] is None else len(sw["D0"]),
                None if sw["D1"] is None else len(sw["D1"]), sw["allen_in_W"], sw["meta"]["num_spikes"]))

    # ---- controls 1-4
    # control 1
    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        record, readings = F["record"], F["readings"]
        sweeps = F["sweeps"]
        if record is None:
            controls.append({"control": 1, "file": species, "name": "unit factor", "fired": False,
                             "observed": "no reading of record in this file: the control cannot be formed"})
            continue
        if readings == ["R-conv=R-SI"]:
            wrong_name, wrong = "factor 10^12 applied", {r: Fraction(10 ** 12) for r in ROLE_ORDER}
        else:
            wrong_name = [X for X in readings if X != record][0]
            wrong = {r: (sweeps[r]["stim_conv"] if wrong_name == "R-conv" else Fraction(1)) for r in ROLE_ORDER}
        b1 = {}
        for role in ROLE_ORDER:
            sw = sweeps[role]
            raw = sw["run_raw"][sw["W_run"]]
            m = sw["meta"]
            A_meta = Fraction(m["stimulus_amplitude_pA"])
            tol = Fraction(1, 2 * 10 ** decimal_places(m["stimulus_amplitude_pA"]))
            b1[role] = "CERTIFIED" if abs(raw * wrong[role] * 10 ** 12 - A_meta) <= tol else "REFUTED"
        sw = sweeps["clear"]
        P_ = F["params"]
        ex_V0 = Fraction(F["cfg_exact"]["init_voltage"])
        modw = ExactModel("E1-wrong", Fraction(F["cfg_exact"]["El"]), P_["G_E1"], P_["C_E1"], 1 / sw["rate"],
                          P_["theta_E1"], P_["scl"], ex_V0)
        t1 = time.time()
        Kw = run_exact(modw, sw["run_starts"], [v * wrong["clear"] for v in sw["run_raw"]], len(sw["stim_bits"]))
        Ws, Wl = sw["W"]
        nw = sum(1 for k in Kw if Ws <= k < Ws + Wl)
        n_rec = arms[(species, "clear")]["E1"]["n"]
        fired = all(v == "REFUTED" for v in b1.values()) and nw != n_rec
        controls.append({"control": 1, "file": species, "name": "unit factor",
                         "planted": "the stimulus read under: %s" % wrong_name,
                         "expected": "B1(b) REFUTED on the three sweeps; n_E1(clear) differs from the reading of record",
                         "observed": {"B1(b)": b1, "n_E1_clear_wrong": nw, "n_E1_clear_record": n_rec,
                                      "seconds": round(time.time() - t1, 1)},
                         "fired": fired})
        log("control 1 %s: %s (n wrong %d vs %d)" % (species, fired, nw, n_rec))

    # control 2 (per file, on the clear sweep's W)
    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        sw = F["sweeps"]["clear"]
        if sw.get("W") is None:
            controls.append({"control": 2, "file": species, "fired": False, "observed": "W undefined"})
            continue
        Ws, Wl = sw["W"]
        Wp = (Ws + 1, Wl + 1)
        b2a = "CERTIFIED" if Wp[0] == sw["i0"] else "REFUTED"
        b2b = "CERTIFIED" if Wp[1] == sw["L"] + 1 else "REFUTED"

        def cnt(K, Wx):
            return sum(1 for k in K if Wx[0] <= k < Wx[0] + Wx[1])
        fx_last_planted = [Wp[0] + Wp[1] - 1]
        fx_last_true = [Ws + Wl - 1]
        fx_first_true = [Ws]
        obs = {"W": [Ws, Wl], "W'": list(Wp), "B2(a) on W'": b2a, "B2(b) on W'": b2b,
               "fixture spike at the last step of W' (index %d): count W, W'" % fx_last_planted[0]:
                   [cnt(fx_last_planted, (Ws, Wl)), cnt(fx_last_planted, Wp)],
               "beside: spike at the last step of the true W (index %d): count W, W'" % fx_last_true[0]:
                   [cnt(fx_last_true, (Ws, Wl)), cnt(fx_last_true, Wp)],
               "beside: spike at the first step of W (index %d): count W, W'" % fx_first_true[0]:
                   [cnt(fx_first_true, (Ws, Wl)), cnt(fx_first_true, Wp)]}
        fired = b2a == "REFUTED" and b2b == "REFUTED" and cnt(fx_last_planted, (Ws, Wl)) != cnt(fx_last_planted, Wp)
        controls.append({"control": 2, "file": species, "name": "off-by-one window",
                         "planted": "W' = W shifted by one sample (start W.start + 1) and lengthened by one (A18)",
                         "expected": "B2(a), B2(b) REFUTED on W'; the fixture spike at the window's last step changes count",
                         "observed": obs, "fired": fired})

    # control 3
    fixture = {"El": 0, "R_input": 1, "C": 1, "dt": "1/2", "theta": "3/4", "spike_cut_length": 0, "V0": 0,
               "input": [1, 1, 0]}
    res3 = {}
    for strict in (True, False):
        mo = ExactModel("fixture", Fraction(0), Fraction(1), Fraction(1), Fraction(1, 2), Fraction(3, 4), 0,
                        Fraction(0), strict)
        res3["exact" + (">" if strict else ">=")] = run_exact(mo, [0, 2], [Fraction(1), Fraction(0)], 3)
        res3["naive" + (">" if strict else ">=")] = naive_exact(mo, [Fraction(1)] * 2 + [Fraction(0)], 3)
        Kf, _, _ = run_float([1.0, 1.0, 0.0], 1.0, 1, 0.5, 1.0, 1, 0.0, 0.75, 1, 0, 0.0, strict)
        res3["binary64" + (">" if strict else ">=")] = Kf
    b3c = "CERTIFIED" if (len(res3["exact>"]) == len(res3["binary64>="]) and res3["exact>"] == res3["binary64>="]) \
        else "REFUTED"
    fired3 = (len(res3["exact>"]) != len(res3["exact>="]) and len(res3["binary64>"]) != len(res3["binary64>="])
              and b3c == "REFUTED" and res3["exact>"] == res3["naive>"] and res3["exact>="] == res3["naive>="])
    controls.append({"control": 3, "name": ">= for >", "planted": fixture,
                     "expected": "V = theta exactly at loop index 1: > gives no spike, >= gives one; B3(c) between an "
                                 "exact > arm and a binary64 >= arm REFUTED",
                     "observed": {"spike lists": res3, "B3(c) exact> vs binary64>=": b3c,
                                  "witness": first_parting(res3["exact>"], res3["binary64>="])},
                     "fired": fired3})

    # control 4
    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        nsw, csw = F["sweeps"]["null"], F["sweeps"]["clear"]
        if F["record"] is None or nsw.get("D0") is None or csw.get("D0") is None:
            controls.append({"control": 4, "file": species, "fired": False,
                             "observed": "no reading of record or detector not run"})
            continue
        Ws, Wl = nsw["W"]
        mid = Ws + Wl // 2
        width = int(nsw["rate"] / 1000)
        base_at = nsw["resp_at"]
        plant = Fraction(1, 25)

        def planted_at(idx, base_at=base_at, mid=mid, width=width):
            vals = base_at(idx)
            return [plant if mid <= int(i) < mid + width else v for i, v in zip(idx, vals)]
        c_pl = detect(planted_at, Ws, Wl, Fraction(-3, 100))
        b5b_copy = "CERTIFIED" if len(c_pl) == 0 else "REFUTED"
        cD0_clear = len(csw["D0"])
        ns = csw["meta"]["num_spikes"]
        b5a_copy = "CERTIFIED" if (ns is not None and cD0_clear == ns + 1 and cD0_clear == csw["allen_in_W"]) \
            else "REFUTED"
        fired = len(c_pl) == len(nsw["D0"]) + 1 and b5b_copy == "REFUTED" and b5a_copy == "REFUTED"
        controls.append({"control": 4, "file": species, "name": "planted spike",
                         "planted": "null sweep response copy: samples [%d, %d) set to +0.040 V (1 ms at W's midpoint); "
                                    "clear sweep metadata copy with num_spikes + 1 (A20)" % (mid, mid + width),
                         "expected": "D0 counts exactly one more; B5(b) on the copy REFUTED; B5(a) with num_spikes+1 REFUTED",
                         "observed": {"D0 null original": len(nsw["D0"]), "D0 null planted": len(c_pl),
                                      "planted indices counted": [i for i in c_pl if i not in nsw["D0"]],
                                      "B5(b) on copy": b5b_copy, "B5(a) with num_spikes+1": b5a_copy,
                                      "num_spikes+1": None if ns is None else ns + 1, "D0 clear": cD0_clear},
                         "fired": fired})
    log("controls: %s" % [(c["control"], c.get("file"), c["fired"]) for c in controls])

    # ---- B3, B5, B6 (verdicts), then guards
    def fired_of(num, species=None):
        cs = [c for c in controls if c["control"] == num and (species is None or c.get("file") in (None, species))]
        return bool(cs) and all(c["fired"] for c in cs)

    for sp in SPECIMENS:
        species = sp["species"]
        F = per_file[species]
        record = F["record"]
        sweeps = F["sweeps"]
        # B5(a) on the clear sweep
        b5a = None
        csw = sweeps["clear"]
        for role in ROLE_ORDER:
            sw = sweeps[role]
            n = sw["n"]
            if not (sw["B0"] and sw.get("W") is not None and record is not None):
                kind = "data" if not sw["B0"] else "statement"
                for part in ("B3(a)", "B3(b)", "B3(c)", "B5", "B6"):
                    item(item=part, specimen=sp["specimen"], sweep=n, role=role, verdict="REFUSED", refusedKind=kind,
                         statement="blocked: " + ("B0" if not sw["B0"] else "no reading of record or W undefined"))
                continue
            A = arms[(species, role)]
            # B3(a)
            ok = A["E1"]["n"] == A["E0"]["n"]
            item(item="B3(a)", specimen=sp["specimen"], sweep=n, role=role, reading=record, verdict=verdict_of(ok),
                 statement="n_E1 = n_E0", values={"n_E0": A["E0"]["n"], "n_E1": A["E1"]["n"]},
                 witness=None if ok else {"class": "preprocessing (input contract)",
                                          "firstParting (E0 configuration steps from onset vs E1 sample - W.start)":
                                              first_parting(A["E0"]["K"], [k - sw["W"][0] for k in A["E1"]["K"]])})
            ok = A["E1"]["n"] == A["E2"]["n"] and A["E1"]["K"] == A["E2"]["K"]
            item(item="B3(b)", specimen=sp["specimen"], sweep=n, role=role, reading=record, verdict=verdict_of(ok),
                 statement="n_E1 = n_E2 and K_E1 = K_E2 (in W)",
                 values={"n_E1": A["E1"]["n"], "n_E2": A["E2"]["n"],
                         "outside W equal (beside)": A["E1"]["before"] == A["E2"]["before"] and
                                                     A["E1"]["after"] == A["E2"]["after"]},
                 witness=None if ok else {"class": "preprocessing (input conversion)",
                                          "firstParting": first_parting(A["E1"]["K"], A["E2"]["K"])})
            ok = A["E2"]["n"] == A["R"]["n"] and A["E2"]["K"] == A["R"]["K"]
            item(item="B3(c)", specimen=sp["specimen"], sweep=n, role=role, verdict=verdict_of(ok),
                 statement="n_E2 = n_R and K_E2 = K_R (in W)",
                 values={"n_E2": A["E2"]["n"], "n_R": A["R"]["n"],
                         "whole sweep equal (beside)": A["E2"]["K_all"] == A["R"]["K_all"]},
                 witness=None if ok else {"class": "numerical decision",
                                          "firstParting": first_parting(A["E2"]["K"], A["R"]["K"])})
        # B5
        if csw.get("D0") is None:
            b5a = None
        else:
            ns = csw["meta"]["num_spikes"]
            c = len(csw["D0"])
            b5a = (ns is not None and c == ns and c == csw["allen_in_W"])
            item(item="B5(a)", specimen=sp["specimen"], sweep=csw["n"], role="clear", reading=record,
                 verdict=verdict_of(b5a),
                 statement="c_D0 = Allen's num_spikes and c_D0 = #Allen spike_times in [i0*Delta, (i0+|W|)*Delta)",
                 values={"c_D0": c, "num_spikes": ns, "allen_spike_times_in_window": csw["allen_in_W"]},
                 witness=None if b5a else {"c_D0": c, "num_spikes": ns, "allen_in_window": csw["allen_in_W"]})
        for role, part in (("null", "B5(b)"), ("onset", "B5(c)")):
            sw = sweeps[role]
            if sw.get("D0") is None:
                continue
            c = len(sw["D0"])
            ns = sw["meta"]["num_spikes"]
            if b5a is not True:
                item(item=part, specimen=sp["specimen"], sweep=sw["n"], role=role, reading=record, verdict="REFUSED",
                     refusedKind="control", statement="B5(a) did not validate the detector in this specimen",
                     values={"c_D0": c, "num_spikes": ns, "allen_in_window": sw["allen_in_W"]})
                continue
            if role == "null":
                ok = c == 0
                st = "c_D0 = 0 on the null sweep (Allen's spike_times count in W printed beside)"
            else:
                ok = ns is not None and c == ns
                st = "c_D0 = Allen's recorded num_spikes on the onset sweep"
            item(item=part, specimen=sp["specimen"], sweep=sw["n"], role=role, reading=record, verdict=verdict_of(ok),
                 statement=st, values={"c_D0": c, "num_spikes": ns, "allen_spike_times_in_window": sw["allen_in_W"]},
                 witness=None if ok else {"D0_indices": sw["D0"][:50]})
        # B6
        for role in ROLE_ORDER:
            sw = sweeps[role]
            if sw.get("D0") is None or (species, role) not in arms or "E1" not in arms[(species, role)]:
                continue
            nE1 = arms[(species, role)]["E1"]["n"]
            c = len(sw["D0"])
            item(item="B6", specimen=sp["specimen"], sweep=sw["n"], role=role, reading=record, verdict=None,
                 statement="measurement, no verdict: n_E1, c_D0, Allen's count (null kept), n_E1 - c_D0, 0 - c_D0",
                 values={"n_E1": nE1, "c_D0": c, "allen_num_spikes": sw["meta"]["num_spikes"],
                         "signed_error_n_E1_minus_c_D0": nE1 - c, "always_zero_predictor_error": -c})

    # guards (A22)
    guards = {1: ["B1(b)", "B3(a)", "B3(b)", "B5(a)", "B5(b)", "B5(c)", "B6"],
              2: ["B2(a)", "B2(b)", "B3(a)", "B3(b)", "B3(c)", "B5(a)", "B5(b)", "B5(c)"],
              3: ["B3(a)", "B3(b)", "B3(c)"], 4: ["B5(a)", "B5(b)", "B5(c)"], 5: None}
    spec_species = {sp["specimen"]: sp["species"] for sp in SPECIMENS}
    for r in RESULTS:
        for num, its in guards.items():
            per_file_control = num in (1, 2, 4)
            sp_ = spec_species.get(r["specimen"])
            fired = fired_of(num, sp_ if per_file_control else None)
            if not fired and (its is None or r["item"] in its) and r["item"] not in ("arm", "detector"):
                r["guardedBy"] = r.get("guardedBy", []) + [num]
                if r["verdict"] in ("CERTIFIED", "REFUTED") or r["item"] == "B6":
                    r["verdictBeforeGuard"] = r["verdict"]
                    r["verdict"] = "REFUSED"
                    r["refusedKind"] = "control"

    end_utc = utc_now()
    inputs = {"start": start_utc, "end": end_utc, "inputCheck": "PASSED", "checked": checked,
              "decider": {"file": "decider_a.py", "sha256": sha256_file(os.path.abspath(__file__))},
              "python": platform.python_version(), "h5py": h5py.__version__, "hdf5": h5py.version.hdf5_version,
              "numpy": np.__version__, "platform": platform.platform(terse=True),
              "calibration": cal, "wallSeconds": round(time.time() - T0, 1),
              "note": "Allen NWB files are read in place from the git-ignored data folder and never copied into "
                      "this folder; control 5 copies them to a temporary folder outside the repository and deletes them"}
    json.dump(RESULTS, open(os.path.join(out, "results.json"), "w"), indent=1)
    json.dump(controls, open(os.path.join(out, "controls.json"), "w"), indent=1)
    json.dump(inputs, open(os.path.join(out, "inputs.json"), "w"), indent=1)
    log("done %s" % end_utc)
    return 0


if __name__ == "__main__":
    sys.exit(main())
