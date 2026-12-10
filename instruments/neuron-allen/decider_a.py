#!/usr/bin/env python3
# decider_a.py -- decider A for corpus/neuron-allen/PREREG.md, Steps 1-2 (GLIF1 models of the Allen Institute).
#
# Written from the PREREG (sealed by commit 261a2326), notes/neuron-allen-2026-12-10/SWEEPS-SCHEMA.md and the
# AllenSDK source pinned by the scout at commit a56bd8ea:
#   notes/neuron-scout-2026-12-10/sources/allensdk-glif_neuron.py          (sha256 12361de0...)
#   notes/neuron-scout-2026-12-10/sources/allensdk-glif_neuron_methods.py  (sha256 f6df3a9c...)
#   notes/neuron-allen-2026-12-10/sources/allensdk-core_feature_extract.py (sha256 0e89c6c3..., num_spikes only)
# Written by a Claude agent, 2026-12-10. MIT licence. Standard library only.
# Every decision is made with integers and fractions.Fraction; floats appear only in the labelled binary64
# replay and to propose a starting point for an exact search (which is then verified exactly, rule I2).
#
# CLI:  python3 -I decider_a.py CONFIG.json [SWEEPS.json]     -> one JSON object on stdout
#       python3 -I decider_a.py --selftest                     -> closed form against the step-by-step update
#
# ---------------------------------------------------------------------------------------------------------------
# SEMANTIC READINGS (each settled from the source; "gn" = glif_neuron.py, "gm" = glif_neuron_methods.py)
#
# R1  Parameters. from_dict reads El, dt, R_input, C, th_inf, spike_cut_length, init_voltage, init_AScurrents,
#     coeffs (gn 170-189). G = 1.0 / R_input (gn 135). coeffs default to 1 for th_inf, C, G and are then
#     updated from the file (gn 139-148). spike_cut_length = int(spike_cut_length) (gn 119).
# R2  Voltage update, linear_forward_euler (gm 162-164):
#         V1 = V0 + (inj + sum(AScurrents_t0) - G*coeffs.G*(V0 - El)) * dt / (C*coeffs.C)
#     so with G' = G*coeffs.G, C' = C*coeffs.C, a = dt*G'/C':  V1 = V0 + a*(inj/G' + El - V0).
#     El is the config's "El" (gn 171), not "El_reference". El enters the update; a model with El != 0 is
#     flagged (the PREREG writes the update with El = 0).
# R3  After-spike currents, method "none": AScurrents_t1 = zeros (gm 157-159); the reset "none" returns zeros
#     and raises if the sum is non-zero (gm 388-393). Only the very first update of a run sees init_AScurrents
#     (gn 361, 298). A model whose init_AScurrents are not all zero is flagged.
# R4  Threshold, method "inf": threshold_t1 = coeffs.th_inf * th_inf at every step (gm 354-367) and at reset
#     (gm 413-415). init_threshold is never compared with a voltage (gn 389-392 compare voltage_t1 with
#     threshold_t1), so it does not enter any decision here.
# R5  The spike test is STRICT: `if voltage_t1 > threshold_t1:` (gn 392). Equality is not a spike.
# R6  When it is recorded: at loop index time_step, after the update that used stim[time_step]
#     (gn 389, 395). Counting updates from a reset as k = 1, 2, ..., the spike is at the first k with V_k > theta,
#     at time_step = (segment start) + k - 1.
# R7  Reset: voltage_reset "zero" returns 0.0 (gm 409-411), an absolute 0, not El. Then time_step advances by
#     spike_cut_length + 1 (gn 427), i.e. n steps are skipped and the next update uses stim[t + n + 1] from V = 0.
#     With n = 0 the source advances by 1 (gn 428-432), the same formula.
# R8  Bad reset: if the reset voltage (0) > threshold, i.e. theta < 0, the loop BREAKS after recording that
#     first spike (gn 325-326, 434-438). The count is then at most 1.
# R9  Window end: the loop runs while time_step < len(stim) (gn 384); spikes are only recorded at
#     time_step < len(stim). Per the PREREG the model sees a constant current I over the stimulus window,
#     from V0 = 0 at onset. Reading W (ours, the source does not build the stimulus vector): the window holds the
#     model steps k*dt, k = 0, 1, ..., with k*dt < duration, so N = ceil(duration/dt). For Allen's long squares
#     (duration 0.99998 s, dt 5e-05 s) N = 20000; whether duration/dt is an integer is reported per sweep.
# R10 Amplitudes are in pA (SWEEPS-SCHEMA); I = amplitude * 10^-12 A exactly.
# R11 Recorded num_spikes. SWEEPS-SCHEMA: null means Allen does not provide the field, and the decider says
#     NEEDS DATA for what depends on it. That is the PRIMARY reading here. A second reading is reported beside it,
#     never in its place: the pinned AllenSDK feature extractor writes None when it counted zero spikes
#     (core_feature_extract.py 104-108: `if num_spikes == 0: num_spikes = None`). Under that reading null = 0.
#     Whether the live API rows came from this code is not established here.
# R12 Measured bracket (PREREG): (largest long-square amplitude with no spike, smallest with a spike], over the
#     cell's Long Square sweeps as listed (all amplitudes, negative ones included; primary). NEEDS DATA when either
#     side is empty or when the largest no-spike amplitude is >= the smallest spiking one (no bracket exists).
#     A second reading restricted to amplitudes > 0 is reported beside it. Verdict: rheobase R in (L, U] inside,
#     R <= L below, R > U above.
# R13 Rheobase (PREREG claim b): theta*G' with theta = coeffs.th_inf*th_inf. When El != 0 the source dynamics
#     (R2) spike iff I > G'*(theta - El); that value is reported beside as rheobase_source_El.
# R14 Numbers are read as the exact rational of the decimal string in the file (json parse_float/parse_int keep
#     the text). The binary64 reading takes float(text) and then works exactly with that double's value.
#
# FAST EXACT REPLAY. With constant I and V0 = 0, V_k = Vs*(1 - r^k), r = 1 - a, Vs = I/G' + El. For 0 < a < 1
# V_k is monotone, so the first crossing K is decided by an exact comparison of powers r^k < q, q = (Vs-theta)/Vs,
# found from a float estimate and then verified exactly (r^(K-1) >= q and r^K < q). Every segment after a reset
# starts again at V = 0 with the same I, so spikes fall at K-1 + j*(n+K), j = 0, 1, ...; the count in a window of
# N steps is 0 if K > N, else 1 + floor((N-K)/(n+K)) (1 at most under R8). --selftest checks this against the
# literal step-by-step loop in exact arithmetic on short windows.
# ---------------------------------------------------------------------------------------------------------------
import hashlib, json, math, sys
from fractions import Fraction

GLIF1_METHODS = {
    "voltage_dynamics_method": "linear_forward_euler",
    "threshold_dynamics_method": "inf",
    "threshold_reset_method": "inf",
    "voltage_reset_method": "zero",
    "AScurrent_dynamics_method": "none",
    "AScurrent_reset_method": "none",
}
PICO = Fraction(1, 10 ** 12)


def pq(x):
    return None if x is None else "%d/%d" % (x.numerator, x.denominator)


def dec(x, places=6):
    """Display only: x rounded half away from zero to `places` decimals."""
    if x is None:
        return None
    s = -1 if x < 0 else 1
    m = abs(x) * 10 ** places
    q = int(m)
    if m - q >= Fraction(1, 2):
        q += 1
    t = str(q).rjust(places + 1, "0")
    return ("-" if s < 0 and q else "") + t[:-places] + "." + t[-places:]


def load_text_numbers(path):
    raw = open(path, "rb").read()
    return raw, json.loads(raw.decode("utf-8"), parse_float=lambda s: s, parse_int=lambda s: s)


def ex(s):
    """exact rational of a decimal string"""
    return Fraction(s)


def b64(s):
    """exact value of the binary64 double a float parser gives for the string"""
    return Fraction(float(s))


# ------------------------------------------------------------------------------------------------ model
def read_model(cfg, rd):
    """rd = ex or b64. Returns dict of Fractions or raises KeyError/ValueError."""
    co = cfg.get("coeffs") or {}
    one = "1"
    m = {
        "El": rd(cfg["El"]), "dt": rd(cfg["dt"]), "R_input": rd(cfg["R_input"]), "C": rd(cfg["C"]),
        "th_inf": rd(cfg["th_inf"]),
        "coeff_th_inf": rd(co.get("th_inf", one)), "coeff_G": rd(co.get("G", one)), "coeff_C": rd(co.get("C", one)),
        "init_voltage": rd(cfg["init_voltage"]),
        "init_AScurrents": [rd(x) for x in cfg.get("init_AScurrents", [])],
    }
    n = Fraction(cfg["spike_cut_length"])  # R1: int(...)
    m["n"] = int(n)  # int() truncates as the source does
    m["n_is_integer"] = (n.denominator == 1)
    m["theta"] = m["coeff_th_inf"] * m["th_inf"]
    m["G"] = m["coeff_G"] / m["R_input"]
    m["Cp"] = m["C"] * m["coeff_C"]
    m["a"] = m["dt"] * m["G"] / m["Cp"]
    return m


def stable(m):
    return 0 < m["a"] < 1


# ------------------------------------------------------------------------------------------------ exact replay
def first_crossing(m, I):
    """Exact first k >= 1 with V_k > theta from V_0 = 0 under constant I; None if never. Requires 0 < a < 1."""
    a, G, El, th = m["a"], m["G"], m["El"], m["theta"]
    r = 1 - a
    Vs = I / G + El
    if Vs > 0:
        if th < 0:
            return 1
        if th >= Vs:
            return None  # V_k < Vs <= theta for all k (r^k > 0)
        q = (Vs - th) / Vs  # in (0, 1]
        # smallest k >= 1 with r^k < q
        if r < q:
            return 1
        # float proposal, exact verification
        lq = math.log(q.numerator) - math.log(q.denominator)
        lr = math.log(r.numerator) - math.log(r.denominator)
        k = max(1, int(lq / lr) - 2)

        def below(k):  # r^k < q, exactly
            return r.numerator ** k * q.denominator < q.numerator * r.denominator ** k

        while k > 1 and below(k - 1):
            k = max(1, k - 8)
        while not below(k):
            k += 1
        assert below(k) and (k == 1 or not below(k - 1))
        return k
    # Vs <= 0: V_k in [Vs, 0] (Vs < 0: decreasing from V_1 = Vs*(1-r)); the largest V_k for k >= 1 is V_1
    V1 = Vs * (1 - r)
    return 1 if V1 > th else None


def count_in_window(K, n, N, bad_reset):
    if K is None or K > N:
        return 0
    if bad_reset:
        return 1  # R8
    return 1 + (N - K) // (n + K)


def replay_steps_exact(m, I, N):
    """Literal transcription of GlifNeuron.run (gn 383-449) for GLIF1, in exact arithmetic. Test only."""
    a, G, El, th, n = m["a"], m["G"], m["El"], m["theta"], m["n"]
    v0 = Fraction(0)
    t, spikes = 0, []
    while t < N:
        v1 = v0 + a * (I / G + El - v0)
        if v1 > th:
            spikes.append(t)
            v0 = Fraction(0)
            t += n + 1
            if v0 > th:
                break
        else:
            v0 = v1
            t += 1
    return spikes


# ------------------------------------------------------------------------------------------------ float replay
def replay_float(cfg, amp_text, N):
    """Our own binary64 loop, expression order of gm 164 and the control flow of gn 383-449."""
    El = float(cfg["El"]); dt = float(cfg["dt"]); R = float(cfg["R_input"]); C = float(cfg["C"])
    co = cfg.get("coeffs") or {}
    cG = float(co.get("G", "1")); cC = float(co.get("C", "1")); cth = float(co.get("th_inf", "1"))
    G = 1.0 / R
    th = cth * float(cfg["th_inf"])
    n = int(float(cfg["spike_cut_length"]))
    inj = float(amp_text) * 1e-12
    v0 = 0.0
    asc = sum(float(x) for x in cfg.get("init_AScurrents", []))  # first update only (gn 361, 298)
    t, count, first = 0, 0, None
    while t < N:
        v1 = v0 + (inj + asc - G * cG * (v0 - El)) * dt / (C * cC)
        asc = 0.0
        if v1 > th:
            count += 1
            if first is None:
                first = t + 1
            v0 = 0.0
            t += n + 1
            if v0 > th:
                break
        else:
            v0 = v1
            t += 1
    return count, first


# ------------------------------------------------------------------------------------------------ bracket
def bracket(sweeps, R_pA, null_as_zero, positive_only):
    no, yes = [], []
    for s in sweeps:
        A = s["_amp"]
        if A is None:
            continue
        if positive_only and not A > 0:
            continue
        ns = s["num_spikes"]
        if ns is None:
            if not null_as_zero:
                continue
            ns = 0
        (yes if ns > 0 else no).append(A)
    out = {"lower_pA": None, "upper_pA": None}
    if not no or not yes:
        out.update(verdict="NEEDS DATA", reason="no sweep without a spike" if not no else "no sweep with a spike")
        return out
    L, U = max(no), min(yes)
    out["lower_pA"], out["upper_pA"] = pq(L), pq(U)
    if L >= U:
        out.update(verdict="NEEDS DATA", reason="largest no-spike amplitude >= smallest spiking amplitude")
        return out
    out["verdict"] = "inside" if L < R_pA <= U else ("below" if R_pA <= L else "above")
    return out


# ------------------------------------------------------------------------------------------------ main
def decide(cfg_path, sw_path=None):
    raw, cfg = load_text_numbers(cfg_path)
    out = {"decider": "A", "config_sha256": hashlib.sha256(raw).hexdigest()}
    issues = []
    for k, v in GLIF1_METHODS.items():
        name = (cfg.get(k) or {}).get("name")
        if name != v:
            issues.append("%s is %r, not %r" % (k, name, v))
    try:
        m = read_model(cfg, ex)
        mb = read_model(cfg, b64)
    except (KeyError, ValueError, TypeError, ZeroDivisionError) as e:
        out["config_status"] = "NEEDS DATA: %s %s" % (type(e).__name__, e)
        return out
    out["config_status"] = "ok"
    if m["El"] != 0:
        issues.append("El != 0 (the PREREG writes the update with El = 0)")
    if any(x != 0 for x in m["init_AScurrents"]):
        issues.append("init_AScurrents not all zero")
    if m["init_voltage"] != 0:
        issues.append("init_voltage != 0 (replay uses V0 = 0 at onset per PREREG)")
    if not m["n_is_integer"]:
        issues.append("spike_cut_length not an integer")
    if m["theta"] < 0:
        issues.append("theta < 0: bad reset, the source stops after the first spike")
    out["statement"] = {"glif1": not any("method" in i for i in issues), "issues": issues}
    out["model"] = {k: pq(m[k]) for k in ("El", "dt", "R_input", "C", "th_inf", "coeff_th_inf", "coeff_G", "coeff_C",
                                          "init_voltage", "theta", "G", "Cp", "a")}
    out["model"]["spike_cut_length"] = m["n"]
    out["a_stable"] = stable(m)
    out["a_display"] = dec(m["a"], 12)
    rheo = m["theta"] * m["G"]
    out["rheobase"] = {"exact_A": pq(rheo), "pA": pq(rheo / PICO), "pA_display": dec(rheo / PICO, 6)}
    if m["El"] != 0:
        rs = m["G"] * (m["theta"] - m["El"])
        out["rheobase"]["source_El_pA"] = pq(rs / PICO)
    out["refractory_s"] = {"exact": pq((m["n"] + 1) * m["dt"]), "display": dec((m["n"] + 1) * m["dt"], 9)}
    rheo_b = mb["theta"] * mb["G"]
    out["binary64_reading"] = {"a_stable": stable(mb), "rheobase_pA": pq(rheo_b / PICO),
                               "rheobase_pA_display": dec(rheo_b / PICO, 6),
                               "refractory_s": pq((mb["n"] + 1) * mb["dt"])}
    differ = []
    if stable(mb) != stable(m):
        differ.append("a_stable")

    if sw_path is None:
        out["sweeps_status"] = "NEEDS DATA: no sweeps file"
        out["bracket"] = {"verdict": "NEEDS DATA", "reason": "no sweeps file"}
        out["readings_differ"] = differ
        return out
    sraw, sw = load_text_numbers(sw_path)
    out["sweeps_sha256"] = hashlib.sha256(sraw).hexdigest()
    out["sweeps_status"] = "ok"
    sweeps = []
    for s in sw["sweeps"]:
        if s.get("stimulus_name") != "Long Square":
            continue
        ns = s.get("num_spikes")
        sweeps.append({"sweep_number": int(s["sweep_number"]),
                       "amp": s.get("stimulus_amplitude_pA"), "start": s.get("stimulus_start_s"),
                       "dur": s.get("stimulus_duration_s"),
                       "num_spikes": None if ns is None else int(ns),
                       "_amp": None if s.get("stimulus_amplitude_pA") is None else ex(s["stimulus_amplitude_pA"]),
                       "_amp_b": None if s.get("stimulus_amplitude_pA") is None else b64(s["stimulus_amplitude_pA"])})
    R_pA, R_pA_b = rheo / PICO, rheo_b / PICO
    out["bracket"] = bracket(sweeps, R_pA, null_as_zero=False, positive_only=False)
    readings = {}
    for nz in (False, True):
        for po in (False, True):
            key = ("null_as_zero" if nz else "null_needs_data") + ("+amp_gt_0" if po else "+all_amps")
            readings[key] = bracket(sweeps, R_pA, nz, po)
            readings[key]["verdict_binary64_reading"] = bracket(
                [dict(x, _amp=x["_amp_b"]) for x in sweeps], R_pA_b, nz, po)["verdict"]
            if readings[key]["verdict_binary64_reading"] != readings[key]["verdict"]:
                differ.append("bracket[%s]" % key)
    out["bracket_readings"] = readings
    out["binary64_reading"]["bracket_verdict"] = readings["null_needs_data+all_amps"]["verdict_binary64_reading"]

    rows = []
    bad = m["theta"] < 0
    for s in sweeps:
        row = {"sweep_number": s["sweep_number"], "amplitude_pA": s["amp"], "start_s": s["start"],
               "duration_s": s["dur"], "recorded_num_spikes": s["num_spikes"]}
        if s["amp"] is None or s["dur"] is None or s["start"] is None:
            row["status"] = "NEEDS DATA: window or amplitude not in metadata"
            rows.append(row)
            continue
        dur = ex(s["dur"])
        Nf = dur / m["dt"]
        N = -((-Nf.numerator) // Nf.denominator)  # ceil, reading W (R9)
        if N < 0:
            N = 0
        row["N_steps"] = N
        row["duration_over_dt_integer"] = Nf.denominator == 1
        I = s["_amp"] * PICO
        if stable(m):
            K = first_crossing(m, I)
            row["first_spike_update"] = K
            row["exact_count"] = count_in_window(K, m["n"], N, bad)
        else:
            row["first_spike_update"] = None
            row["exact_count"] = None
            row["status"] = "not decided: model fails (a); exact replay not attempted"
        if stable(mb):
            Ib = s["_amp_b"] * PICO
            durb = b64(s["dur"]) / mb["dt"]
            Nb = max(0, -((-durb.numerator) // durb.denominator))
            row["exact_count_binary64_reading"] = count_in_window(first_crossing(mb, Ib), mb["n"], Nb, mb["theta"] < 0)
        else:
            row["exact_count_binary64_reading"] = None
        fc, ff = replay_float(cfg, s["amp"], N)
        row["float_count"] = fc
        row["float_first_spike_update"] = ff
        row["float_ne_exact"] = (row["exact_count"] is not None and fc != row["exact_count"])
        ec, rec = row["exact_count"], s["num_spikes"]
        if ec is None:
            row["compare"] = "NEEDS DATA"
        elif rec is None:
            row["compare"] = "NEEDS DATA"  # R11 primary
        else:
            row["compare"] = "equal" if ec == rec else "differ"
        row["compare_null_as_zero"] = ("NEEDS DATA" if ec is None else
                                       ("equal" if ec == (rec or 0) else "differ"))
        if row["exact_count_binary64_reading"] != row["exact_count"]:
            differ.append("sweep %d count" % s["sweep_number"])
        rows.append(row)
    out["sweeps"] = rows
    out["readings_differ"] = differ
    return out


def selftest():
    import random
    rnd = random.Random(20261210)
    checked = 0
    for trial in range(400):
        m = {"El": Fraction(rnd.choice([0, 0, 0, -1, 1]), 100), "dt": Fraction(5, 100000),
             "theta": Fraction(rnd.randint(-5, 40), 1000),
             "n": rnd.choice([0, 1, 3, 55]), "a": Fraction(rnd.randint(1, 999), 1000),
             "G": Fraction(1, rnd.randint(10 ** 7, 10 ** 9))}
        for _ in range(6):
            I = Fraction(rnd.randint(-200, 400), 10 ** 12) + Fraction(rnd.randint(0, 99), 10 ** 15)
            if rnd.random() < 0.2:
                I = m["G"] * (m["theta"] - m["El"])  # exactly at the source rheobase
            N = rnd.randint(1, 300)
            ref = replay_steps_exact(m, I, N)
            K = first_crossing(m, I)
            got = count_in_window(K, m["n"], N, m["theta"] < 0)
            assert got == len(ref), (m, I, N, got, ref)
            if ref:
                assert ref[0] == K - 1
            checked += 1
    print(json.dumps({"selftest": "pass", "cases": checked}))


if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        selftest()
    else:
        print(json.dumps(decide(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None), sort_keys=True))
