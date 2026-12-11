#!/usr/bin/env python3
# g10.py -- implementation 1 of item G10 of corpus/neuron-allen/PREREG-3.md (sealed by commit 398881ce).
#
# G10 (as written): for each model whose bracket is formed under PREREG.md Amendment 1's reading (null read as 0,
# all amplitudes; decider A's bracket, the only one formed):
#   (i)  whether theta*G equals L or U exactly;
#   (ii) whether any of the cell's long-square amplitudes A lies in [theta*G, R_{N_A}], R_N = theta*G/(1 - q^N),
#        q = 1 - dt*G/C, N_A = ceil(duration/dt) from that sweep's duration.
# Counts, human and mouse apart, beside the old (L, U] verdicts. Changes no old verdict.
#
# Written by a Claude agent (model opus) on 2026-12-11 (UTC), apart from implementation 2. MIT licence.
# Python 3 standard library only; every decision is made with int and fractions.Fraction. No float decides anything.
#
# Usage:  python3 -I g10.py [--repo DIR] [--out out.json]
#
# Readings (decider A header R1-R14, adopted; see README.md):
#   numbers are the exact rational of the decimal string in the file (R14 primary reading);
#   theta = coeffs.th_inf * th_inf (R4); G = coeffs.G / R_input (R1); C' = C * coeffs.C (R2); coeffs default 1 (R1);
#   a = dt*G/C', q = 1 - a; amplitudes in pA, I = A * 10^-12 A (R10); N = ceil(duration/dt) (R9, reading W).
#   theta*G is compared with L, U and A in pA: rp = theta*G * 10^12.
import hashlib, json, os, subprocess, sys
from fractions import Fraction

TERA = 10 ** 12
GLIF1_METHODS = {
    "voltage_dynamics_method": "linear_forward_euler",
    "threshold_dynamics_method": "inf",
    "threshold_reset_method": "inf",
    "voltage_reset_method": "zero",
    "AScurrent_dynamics_method": "none",
    "AScurrent_reset_method": "none",
}
RESULTS_A_SHA_PREFIX = "d10e7b07"  # PREREG-3, "What had been seen", RESULTS-A.jsonl (d10e7b07...)
PRECS = (64, 128, 256, 512, 1024, 2048, 4096)
EXACT_BIT_BUDGET = 1 << 28  # exact fallback only if N * max(bitlen(num), bitlen(den)) stays below this


def utc_now():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True,
                          check=True).stdout.strip()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def pq(x):
    return None if x is None else "%d/%d" % (x.numerator, x.denominator)


def dec(x, places=6):
    """Display only: x rounded half away from zero, exact arithmetic."""
    s = -1 if x < 0 else 1
    m = abs(x) * 10 ** places
    q = int(m)
    if m - q >= Fraction(1, 2):
        q += 1
    t = str(q).rjust(places + 1, "0")
    return ("-" if s < 0 and q else "") + t[:-places] + "." + t[-places:]


def ceil_frac(x):
    return -((-x.numerator) // x.denominator)


def load_text(path):
    raw = open(path, "rb").read()
    return raw, json.loads(raw.decode("utf-8"), parse_float=lambda s: s, parse_int=lambda s: s)


# ------------------------------------------------------------------------------------------- outward-rounded powers
# A bound is (m, e): the value m * 2^e, m > 0 an int of at most `prec` bits.
def _round(m, e, prec, up):
    s = m.bit_length() - prec
    if s > 0:
        if up:
            m = -((-m) >> s)  # ceiling
        else:
            m >>= s  # floor
        e += s
    return m, e


def _from_frac(num, den, prec, up):
    """(m, e) with m*2^e <= num/den (up=False) or >= num/den (up=True); num, den > 0."""
    e = num.bit_length() - den.bit_length() - prec - 1
    if e < 0:
        n2, d2 = num << (-e), den
    else:
        n2, d2 = num, den << e
    m = -((-n2) // d2) if up else n2 // d2
    if m == 0:  # only possible rounding down of a tiny value; keep a sound nonnegative bound
        return 0, 0
    return _round(m, e, prec, up)


def _mul(a, b, prec, up):
    return _round(a[0] * b[0], a[1] + b[1], prec, up)


def pow_bound(num, den, N, prec, up):
    """Outward-rounded bound on (num/den)^N: lower if up=False, upper if up=True. num, den > 0, N >= 0."""
    res = (1, 0)
    base = _from_frac(num, den, prec, up)
    k = N
    while k:
        if k & 1:
            res = _mul(res, base, prec, up)
        k >>= 1
        if k:
            base = _mul(base, base, prec, up)
    return res


def pow_bounds(num, den, N, prec, flip=False):
    """(lower, upper). flip=True is the RED variant with the rounding directions swapped (control RC-G10-3)."""
    return pow_bound(num, den, N, prec, flip), pow_bound(num, den, N, prec, not flip)


def bound_ge(b, tn, td):
    """exact: m*2^e >= tn/td (td > 0)"""
    m, e = b
    if e >= 0:
        return (m * td) << e >= tn
    return m * td >= tn << (-e)


def bound_lt(b, tn, td):
    """exact: m*2^e < tn/td"""
    return not bound_ge(b, tn, td)


def bound_value(b):
    m, e = b
    return Fraction(m) * (Fraction(2) ** e)


# ------------------------------------------------------------------------------------------- the G10 (ii) decision
def in_window_interval(A, rp, q, N, stats=None, flip=False):
    """Decide A in [rp, R_N], R_N = rp/(1 - q^N), for rp > 0, 0 < q < 1, N >= 1. All exact.
    Returns (verdict, method): verdict True / False / None (undecided within budget)."""
    if A < rp:
        return False, "A < theta*G"
    if A == rp:
        return True, "A = theta*G"  # 1 - q^N in (0, 1), so rp*(1 - q^N) <= rp holds
    # A > rp > 0:  A <= R_N  iff  A*(1 - q^N) <= rp  iff  q^N >= t, t = 1 - rp/A in (0, 1)
    t = 1 - rp / A
    tn, td = t.numerator, t.denominator
    qn, qd = q.numerator, q.denominator
    for prec in PRECS:
        lo, hi = pow_bounds(qn, qd, N, prec, flip)
        if bound_ge(lo, tn, td):
            if stats is not None:
                stats["bounds_%d" % prec] = stats.get("bounds_%d" % prec, 0) + 1
            return True, "bounds prec %d: q^N >= lower >= t" % prec
        if bound_lt(hi, tn, td):
            if stats is not None:
                stats["bounds_%d" % prec] = stats.get("bounds_%d" % prec, 0) + 1
            return False, "bounds prec %d: q^N <= upper < t" % prec
    if N * max(qn.bit_length(), qd.bit_length()) > EXACT_BIT_BUDGET:
        if stats is not None:
            stats["undecided"] = stats.get("undecided", 0) + 1
        return None, "undecided: bounds to prec %d did not separate; exact power over budget" % PRECS[-1]
    if stats is not None:
        stats["exact"] = stats.get("exact", 0) + 1
    v = qn ** N * td >= tn * qd ** N
    return v, "exact power q^N"


def R_N(rp, q, N):
    """exact R_N (used for display of a hit and for the planted control only)"""
    return rp / (1 - q ** N)


# ------------------------------------------------------------------------------------------- model reading
def read_model(cfg):
    co = cfg.get("coeffs") or {}
    one = "1"
    F = Fraction
    m = {
        "El": F(cfg["El"]), "dt": F(cfg["dt"]), "R_input": F(cfg["R_input"]), "C": F(cfg["C"]),
        "th_inf": F(cfg["th_inf"]), "init_voltage": F(cfg["init_voltage"]),
        "coeff_th_inf": F(co.get("th_inf", one)), "coeff_G": F(co.get("G", one)), "coeff_C": F(co.get("C", one)),
        "init_AScurrents": [F(x) for x in cfg.get("init_AScurrents", [])],
        "n_raw": F(cfg["spike_cut_length"]),
    }
    m["theta"] = m["coeff_th_inf"] * m["th_inf"]
    m["G"] = m["coeff_G"] / m["R_input"]
    m["Cp"] = m["C"] * m["coeff_C"]
    m["a"] = m["dt"] * m["G"] / m["Cp"]
    m["q"] = 1 - m["a"]
    m["rp"] = m["theta"] * m["G"] * TERA  # theta*G in pA
    flags = []
    for k, v in GLIF1_METHODS.items():
        name = (cfg.get(k) or {}).get("name")
        if name != v:
            flags.append("%s is %r" % (k, name))
    hyp = m["Cp"] > 0 and m["G"] > 0 and m["dt"] > 0 and m["theta"] > 0 and 0 < m["a"] < 1
    if not hyp:
        flags.append("outside Hyp (0<C', 0<G, 0<dt, 0<theta, 0<a<1)")
    if m["El"] != 0:
        flags.append("El != 0")
    if m["init_voltage"] != 0:
        flags.append("init_voltage != 0")
    if any(x != 0 for x in m["init_AScurrents"]):
        flags.append("init_AScurrents not all zero")
    if m["n_raw"].denominator != 1:
        flags.append("spike_cut_length not an integer")
    m["hyp"] = hyp
    m["flags"] = flags
    return m


def own_bracket(sweeps):
    """The amended bracket recomputed here (null read as 0, all amplitudes), for a cross-check of decider A's L, U."""
    no, yes = [], []
    for s in sweeps:
        if s["A"] is None:
            continue
        ns = 0 if s["num_spikes"] is None else int(s["num_spikes"])
        (yes if ns > 0 else no).append(s["A"])
    if not no or not yes:
        return None, None
    L, U = max(no), min(yes)
    if L >= U:
        return None, None
    return L, U


def old_verdict(L, rp, U):
    return "inside" if L < rp <= U else ("below" if rp <= L else "above")


# ------------------------------------------------------------------------------------------- one model
def g10_model(m, L, U, sweeps, stats, flip=False):
    rp, q, dt = m["rp"], m["q"], m["dt"]
    r = {"theta_G_pA": pq(rp), "theta_G_pA_display": dec(rp), "L_pA": pq(L), "U_pA": pq(U),
         "i_eq_L": rp == L, "i_eq_U": rp == U, "old_verdict": old_verdict(L, rp, U),
         "ii_hits": [], "ii_undecided": [], "ii_no_window": [], "ii_sweeps_decided": 0}
    if not m["hyp"]:
        r["ii_status"] = "not decided: model outside Hyp (R_N not defined by G2 there)"
        return r
    for s in sweeps:
        A = s["A"]
        if A is None:
            continue
        if s["dur"] is None:
            r["ii_no_window"].append({"sweep_number": s["sweep_number"], "amplitude_pA": s["amp_text"],
                                      "reason": "duration null"})
            continue
        N = ceil_frac(Fraction(s["dur"]) / dt)
        if N < 1:
            r["ii_no_window"].append({"sweep_number": s["sweep_number"], "amplitude_pA": s["amp_text"],
                                      "reason": "N_A < 1"})
            continue
        v, how = in_window_interval(A, rp, q, N, stats, flip)
        if v is None:
            r["ii_undecided"].append({"sweep_number": s["sweep_number"], "amplitude_pA": s["amp_text"], "N": N,
                                      "why": how})
            continue
        r["ii_sweeps_decided"] += 1
        if v:
            hit = {"sweep_number": s["sweep_number"], "amplitude_pA": s["amp_text"], "N": N, "method": how,
                   "A_minus_thetaG_pA": pq(A - rp)}
            rn = R_N(rp, q, N)
            hit["R_N_pA_display"] = dec(rn, 9)
            r["ii_hits"].append(hit)
    r["ii_status"] = "decided" if not r["ii_undecided"] else "partly undecided"
    # descriptive only (no decision): the smallest A - theta*G over amplitudes above theta*G, and an upper bound on
    # the widest window interval R_N - theta*G = theta*G*q^N/(1 - q^N) over the cell's windows (prec-64 upper bound)
    above = [s["A"] - rp for s in sweeps if s["A"] is not None and s["A"] > rp]
    r["desc_min_A_minus_thetaG_pA"] = pq(min(above)) if above else None
    Ns = sorted({ceil_frac(Fraction(s["dur"]) / dt) for s in sweeps if s["dur"] is not None})
    if Ns:
        hi = bound_value(pow_bounds(q.numerator, q.denominator, Ns[0], 64)[1])
        r["desc_width_upper_pA"] = pq(rp * hi / (1 - hi)) if hi < 1 else None
    return r


def load_sweeps(sw):
    out = []
    for s in sw["sweeps"]:
        if s.get("stimulus_name") != "Long Square":
            continue
        a = s.get("stimulus_amplitude_pA")
        out.append({"sweep_number": int(s["sweep_number"]), "amp_text": a,
                    "A": None if a is None else Fraction(a), "dur": s.get("stimulus_duration_s"),
                    "num_spikes": s.get("num_spikes")})
    return out


# ------------------------------------------------------------------------------------------- calibration and controls
def bounds_sound_on_small_N(qs, Nmax, prec, flip):
    """exact check: lower <= q^N <= upper for every q in qs and N = 0..Nmax. Returns the list of violations."""
    bad = []
    for q in qs:
        for N in range(Nmax + 1):
            lo, hi = pow_bounds(q.numerator, q.denominator, N, prec, flip)
            ex = q ** N
            if not (bound_value(lo) <= ex <= bound_value(hi)):
                bad.append({"q": pq(q), "N": N, "prec": prec})
    return bad


def toy_run_no_spike_by(C, G, dt, th, I, N):
    """step-by-step transcription of the free run (V_{k+1} = V_k + (dt/C)(I - G V_k), spike iff V > theta), exact.
    Used only to calibrate the (ii) decision on toy numbers: no spike in steps 1..N iff I <= R_N (G2(a))."""
    v = Fraction(0)
    for _ in range(N):
        v = v + dt / C * (I - G * v)
        if v > th:
            return False
    return True


def calibrate(model_qs):
    out = {}
    # (1) a known answer: HAND-CALC toy C=1, G=1/2, dt=1, theta=1 (q=1/2): R_2 = 2/3 (PREREG-3 RC1 witness)
    rp, q = Fraction(1, 2), Fraction(1, 2)
    k1 = (R_N(rp, q, 2) == Fraction(2, 3), in_window_interval(Fraction(2, 3), rp, q, 2)[0] is True,
          in_window_interval(Fraction(2, 3) + Fraction(1, 10 ** 40), rp, q, 2)[0] is False,
          in_window_interval(Fraction(1, 2), rp, q, 2)[0] is True,
          in_window_interval(Fraction(1, 2) - Fraction(1, 10 ** 40), rp, q, 2)[0] is False)
    out["known_answer_toy_R2"] = {"checks": list(k1), "ok": all(k1)}
    # (2) the (ii) decision against a step-by-step run on toy parameters, small N (A >= theta*G):
    #     A in [theta*G, R_N] iff (A >= theta*G and no spike by step N)
    import random
    rnd = random.Random(20261211)
    mism, n = 0, 0
    for _ in range(3000):
        C = Fraction(rnd.randint(1, 9), rnd.randint(1, 9))
        G = Fraction(rnd.randint(1, 9), rnd.randint(1, 9))
        dt = Fraction(rnd.randint(1, 9), rnd.randint(1, 9))
        a = dt * G / C
        if not (0 < a < 1):
            continue
        th = Fraction(rnd.randint(1, 9), rnd.randint(1, 9))
        N = rnd.randint(1, 40)
        rp = th * G
        rn = R_N(rp, 1 - a, N)
        choice = rnd.randint(0, 4)
        if choice == 0:
            I = rn
        elif choice == 1:
            I = rp
        elif choice == 2:
            I = rp + (rn - rp) * Fraction(rnd.randint(0, 1000), 1000)
        elif choice == 3:
            I = rn + Fraction(1, rnd.randint(1, 10 ** 6))
        else:
            I = rp - Fraction(1, rnd.randint(1, 10 ** 6))
        mine = in_window_interval(I, rp, 1 - a, N)[0]
        truth = I >= rp and toy_run_no_spike_by(C, G, dt, th, I, N)
        n += 1
        mism += (mine != truth)
    out["toy_run_vs_decision"] = {"cases": n, "mismatches": mism, "ok": mism == 0 and n > 1000}
    # (3) the bound routine against exact powers on the real models' q, small N and every precision
    sample = model_qs[:: max(1, len(model_qs) // 25)][:25]
    bad = []
    for prec in PRECS[:3]:
        bad += bounds_sound_on_small_N(sample, 200, prec, flip=False)
    out["bounds_sound_small_N"] = {"qs": len(sample), "N": "0..200", "precs": list(PRECS[:3]), "violations": len(bad),
                                   "ok": not bad}
    return out


def calibrate_real(cases):
    """(4) on real sweeps (A > theta*G, real N): the bounds decision against the exact power, on a sample"""
    mism = 0
    for (A, rp, q, N) in cases:
        v, how = in_window_interval(A, rp, q, N)
        t = 1 - rp / A
        exact = q.numerator ** N * t.denominator >= t.numerator * q.denominator ** N
        mism += (v != exact)
    return {"cases": len(cases), "mismatches": mism, "ok": mism == 0 and len(cases) >= 20}


def red_controls(models_done, model_qs, rerun_i, rerun_ii_planted):
    rc = {}
    # RC-G10-1: a planted theta*G equal to a model's L (and, separately, U) must show in (i)
    rc["RC-G10-1"] = rerun_i()
    # RC-G10-2: a planted amplitude A = R_N exactly must show in (ii); A = R_N + 10^-30 pA must not;
    #           A = theta*G must show; A = theta*G - 10^-30 pA must not
    rc["RC-G10-2"] = rerun_ii_planted()
    # RC-G10-3: the bound routine with the rounding direction flipped is caught by the exact check on small N
    sample = model_qs[:: max(1, len(model_qs) // 25)][:25]
    bad_flip = bounds_sound_on_small_N(sample, 64, 64, flip=True)
    bad_true = bounds_sound_on_small_N(sample, 64, 64, flip=False)
    rc["RC-G10-3"] = {"what": "pow_bounds with floor/ceil swapped, exact check q^N for N = 0..64 at prec 64 on %d "
                              "real q" % len(sample),
                      "violations_flipped": len(bad_flip), "violations_true_routine": len(bad_true),
                      "first_violation": bad_flip[0] if bad_flip else None,
                      "fired": len(bad_flip) > 0 and len(bad_true) == 0}
    # RC-G10-4: a tampered input byte is caught by the sha256 pin check
    rc["RC-G10-4"] = None  # filled by main (needs a pinned file)
    return rc


# ------------------------------------------------------------------------------------------- main
def main(argv):
    here = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.abspath(os.path.join(here, "..", "..", "..", ".."))
    outp = os.path.join(here, "out.json")
    if "--repo" in argv:
        repo = argv[argv.index("--repo") + 1]
    if "--out" in argv:
        outp = argv[argv.index("--out") + 1]
    start = utc_now()
    data = os.path.join(repo, "notes", "neuron-allen-2026-12-10", "data")
    pins_path = os.path.join(repo, "corpus", "neuron-allen", "DATA-PINS.json")
    resa_path = os.path.join(repo, "corpus", "neuron-allen", "RESULTS-A.jsonl")
    prereg3_path = os.path.join(repo, "corpus", "neuron-allen", "PREREG-3.md")
    prereg_path = os.path.join(repo, "corpus", "neuron-allen", "PREREG.md")
    pins_raw = open(pins_path, "rb").read()
    pins = json.loads(pins_raw)
    resa_raw = open(resa_path, "rb").read()
    inputs = {"g10.py": sha(open(os.path.abspath(__file__), "rb").read()),
              "corpus/neuron-allen/DATA-PINS.json": sha(pins_raw),
              "corpus/neuron-allen/RESULTS-A.jsonl": sha(resa_raw),
              "corpus/neuron-allen/PREREG-3.md": sha(open(prereg3_path, "rb").read()),
              "corpus/neuron-allen/PREREG.md": sha(open(prereg_path, "rb").read())}
    resa_ok = inputs["corpus/neuron-allen/RESULTS-A.jsonl"].startswith(RESULTS_A_SHA_PREFIX)

    # decider A's amended bracket: L and U only (and which models have one: both present and L < U)
    bracketA = {}
    for line in resa_raw.decode("utf-8").splitlines():
        if not line.strip():
            continue
        row = json.loads(line, parse_float=lambda s: s, parse_int=lambda s: s)
        br = ((row.get("decider") or {}).get("bracket_readings") or {}).get("null_as_zero+all_amps") or {}
        lo, up = br.get("lower_pA"), br.get("upper_pA")
        L = None if lo is None else Fraction(lo)
        U = None if up is None else Fraction(up)
        bracketA[int(row["model_id"])] = (L, U)

    file_shas = {}
    refused = []
    models = []
    stats = {}
    model_qs = []
    for pm in sorted(pins["models"], key=lambda x: int(x["model_id"])):
        mid = int(pm["model_id"])
        cpath = os.path.join(data, "configs", "neuron_config-%d.json" % mid)
        spath = os.path.join(data, pm["decodedSweeps"]["file"])
        try:
            craw, cfg = load_text(cpath)
            sraw, sw = load_text(spath)
        except OSError as e:
            refused.append({"model_id": mid, "species": pm["species"], "kind": "data", "reason": str(e)})
            continue
        cs, ss = sha(craw), sha(sraw)
        file_shas["configs/neuron_config-%d.json" % mid] = cs
        file_shas[pm["decodedSweeps"]["file"]] = ss
        if cs != pm["config"]["sha256"] or ss != pm["decodedSweeps"]["sha256"]:
            refused.append({"model_id": mid, "species": pm["species"], "kind": "data",
                            "reason": "sha256 differs from DATA-PINS.json"})
            continue
        L, U = bracketA.get(mid, (None, None))
        if L is None or U is None or not L < U:
            continue  # no amended bracket formed: outside G10
        m = read_model(cfg)
        sweeps = load_sweeps(sw)
        oL, oU = own_bracket(sweeps)
        if m["hyp"]:
            model_qs.append(m["q"])
        r = g10_model(m, L, U, sweeps, stats)
        r.update(model_id=mid, specimen_id=int(pm["specimen_id"]), species=pm["species"], flags=m["flags"],
                 bracket_crosscheck_own_equals_A=(oL == L and oU == U))
        models.append((m, L, U, sweeps, r))

    # ------------------------------------------------------------------ counts
    def counts(species):
        rows = [r for (_, _, _, _, r) in models if r["species"] == species]
        c = {"models_with_amended_bracket": len(rows),
             "models_outside_Hyp": sum(1 for r in rows if "decided" not in r["ii_status"]),
             "models_with_flags": sum(1 for r in rows if r["flags"]),
             "i_thetaG_eq_L": sum(1 for r in rows if r["i_eq_L"]),
             "i_thetaG_eq_U": sum(1 for r in rows if r["i_eq_U"]),
             "i_models_L": [r["model_id"] for r in rows if r["i_eq_L"]],
             "i_models_U": [r["model_id"] for r in rows if r["i_eq_U"]],
             "ii_models_with_an_amplitude_in_[thetaG,R_N]": sum(1 for r in rows if r["ii_hits"]),
             "ii_sweeps_in_[thetaG,R_N]": sum(len(r["ii_hits"]) for r in rows),
             "ii_sweeps_decided": sum(r["ii_sweeps_decided"] for r in rows),
             "ii_sweeps_undecided": sum(len(r["ii_undecided"]) for r in rows),
             "ii_sweeps_no_window": sum(len(r["ii_no_window"]) for r in rows),
             "ii_models_with_undecided": sum(1 for r in rows if r["ii_undecided"]),
             "bracket_crosscheck_mismatches": [r["model_id"] for r in rows
                                               if not r["bracket_crosscheck_own_equals_A"]],
             "old_verdicts": {}}
        for v in ("inside", "below", "above"):
            sub = [r for r in rows if r["old_verdict"] == v]
            c["old_verdicts"][v] = {"models": len(sub), "i_eq_L": sum(1 for r in sub if r["i_eq_L"]),
                                    "i_eq_U": sum(1 for r in sub if r["i_eq_U"]),
                                    "ii_models": sum(1 for r in sub if r["ii_hits"])}
        gaps = [Fraction(r["desc_min_A_minus_thetaG_pA"]) for r in rows if r.get("desc_min_A_minus_thetaG_pA")]
        wids = [Fraction(r["desc_width_upper_pA"]) for r in rows if r.get("desc_width_upper_pA")]
        c["descriptive"] = {"smallest_A_minus_thetaG_pA_over_amplitudes_above": "%.6e" % float(min(gaps)) if gaps
                            else None,
                            "largest_upper_bound_on_R_N_minus_thetaG_pA": "%.6e" % float(max(wids)) if wids else None,
                            "note": "display only (float of an exact rational); decides nothing"}
        dL = [abs(Fraction(r["theta_G_pA"]) - Fraction(r["L_pA"])) for r in rows]
        dU = [abs(Fraction(r["theta_G_pA"]) - Fraction(r["U_pA"])) for r in rows]
        c["descriptive"]["smallest_abs_thetaG_minus_L_pA"] = "%.6e" % float(min(dL)) if dL else None
        c["descriptive"]["smallest_abs_thetaG_minus_U_pA"] = "%.6e" % float(min(dU)) if dU else None
        c["ii_list"] = [{"model_id": r["model_id"], "old_verdict": r["old_verdict"], "theta_G_pA": r["theta_G_pA"],
                         "hits": r["ii_hits"]} for r in rows if r["ii_hits"]]
        c["ii_undecided_list"] = [{"model_id": r["model_id"], "sweeps": r["ii_undecided"]}
                                  for r in rows if r["ii_undecided"]]
        c["flagged_models"] = [{"model_id": r["model_id"], "flags": r["flags"]} for r in rows if r["flags"]]
        return c

    result_counts = {"human": counts("human"), "mouse": counts("mouse")}

    # ------------------------------------------------------------------ calibration (D2) and red controls (I9)
    calib = calibrate(model_qs)
    real = []
    for (m, L, U, sweeps, r) in models[:: max(1, len(models) // 40)]:
        if not m["hyp"]:
            continue
        for s in sweeps:
            if s["A"] is not None and s["A"] > m["rp"] and s["dur"] is not None:
                real.append((s["A"], m["rp"], m["q"], ceil_frac(Fraction(s["dur"]) / m["dt"])))
                break
    calib["real_N_bounds_vs_exact"] = calibrate_real(real)

    hyp_models = [x for x in models if x[0]["hyp"]]
    target = hyp_models[0]

    def rerun_i():
        m, L, U, sweeps, r0 = target
        out = {"model_id": r0["model_id"]}
        for end, val in (("L", L), ("U", U)):
            m2 = dict(m)
            m2["rp"] = val  # planted theta*G
            r = g10_model(m2, L, U, sweeps, {})
            base = sum(1 for (_, _, _, _, rr) in models if rr["species"] == r0["species"] and rr["i_eq_" + end])
            others = base - (1 if r0["i_eq_" + end] else 0)
            planted_count = others + (1 if r["i_eq_" + end] else 0)
            out["planted_eq_" + end] = {"count_before": base, "count_with_plant": planted_count,
                                        "model_listed": bool(r["i_eq_" + end])}
        out["fired"] = all(out["planted_eq_" + e]["model_listed"] and
                           out["planted_eq_" + e]["count_with_plant"] == out["planted_eq_" + e]["count_before"] + 1
                           for e in ("L", "U"))
        return out

    def rerun_ii_planted():
        m, L, U, sweeps, r0 = target
        s0 = next(s for s in sweeps if s["A"] is not None and s["dur"] is not None)
        N = ceil_frac(Fraction(s0["dur"]) / m["dt"])
        rn = R_N(m["rp"], m["q"], N)
        eps = Fraction(1, 10 ** 30)
        res = {"model_id": r0["model_id"], "sweep_number": s0["sweep_number"], "N": N,
               "R_N_pA_display": dec(rn, 12), "R_N_minus_thetaG_pA_display": "%.3e" % float(rn - m["rp"])}
        plants = (("A=R_N", rn, True), ("A=R_N+1e-30", rn + eps, False), ("A=thetaG", m["rp"], True),
                  ("A=thetaG-1e-30", m["rp"] - eps, False))
        ok = True
        for name, A, want in plants:
            sw2 = [dict(s0, A=A, amp_text="planted " + name)]
            st = {}
            r = g10_model(m, L, U, sw2, st)
            got = bool(r["ii_hits"])
            res[name] = {"shows_in_ii": got, "expected": want, "methods": st or r["ii_hits"][:1]}
            ok = ok and got == want and not r["ii_undecided"]
        res["fired"] = ok
        return res

    rc = red_controls(models, model_qs, rerun_i, rerun_ii_planted)
    # RC-G10-4: one byte appended to a pinned config (in memory) must fail the pin check
    pm0 = sorted(pins["models"], key=lambda x: int(x["model_id"]))[0]
    craw0 = open(os.path.join(data, "configs", "neuron_config-%d.json" % int(pm0["model_id"])), "rb").read()
    rc["RC-G10-4"] = {"what": "config of model %d with one byte appended, checked against DATA-PINS.json" %
                              int(pm0["model_id"]),
                      "fired": sha(craw0 + b" ") != pm0["config"]["sha256"] and sha(craw0) == pm0["config"]["sha256"]}

    controls_fired = all(v["fired"] for v in rc.values())
    calib_ok = all(v["ok"] for v in calib.values())
    end = utc_now()
    out = {
        "item": "G10 of corpus/neuron-allen/PREREG-3.md (sealed 398881ce), implementation 1",
        "date_u_start": start, "date_u_end": end,
        "readings": "exact rational of the decimal string; theta = coeffs.th_inf*th_inf; G = coeffs.G/R_input; "
                    "C' = C*coeffs.C; q = 1 - dt*G/C'; amplitudes in pA; N_A = ceil(duration/dt); bracket = decider "
                    "A's null_as_zero+all_amps (L, U read only), formed iff L < U",
        "results_A_sha_matches_prereg3": resa_ok,
        "counts": result_counts,
        "decision_methods": stats,
        "calibration": calib, "calibration_ok": calib_ok,
        "red_controls": rc, "controls_fired": controls_fired,
        "refused_inputs": refused,
        "inputs_sha256": inputs,
        "allen_files_sha256": file_shas,
        "per_model": [r for (_, _, _, _, r) in models],
    }
    with open(outp, "w") as f:
        f.write(json.dumps(out, indent=1, sort_keys=False) + "\n")
    ok = controls_fired and calib_ok and resa_ok and not refused
    for sp in ("human", "mouse"):
        c = result_counts[sp]
        print("%s: bracket %d | (i) =L %d, =U %d | (ii) models %d, sweeps %d, decided %d, undecided %d, no window %d"
              % (sp, c["models_with_amended_bracket"], c["i_thetaG_eq_L"], c["i_thetaG_eq_U"],
                 c["ii_models_with_an_amplitude_in_[thetaG,R_N]"], c["ii_sweeps_in_[thetaG,R_N]"],
                 c["ii_sweeps_decided"], c["ii_sweeps_undecided"], c["ii_sweeps_no_window"]))
    print("methods", stats)
    print("calibration_ok", calib_ok, "controls_fired", controls_fired, "refused_inputs", len(refused),
          "resultsA_sha_ok", resa_ok)
    print("exit", 0 if ok else 1)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
