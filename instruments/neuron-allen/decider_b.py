#!/usr/bin/env python3
"""Independent GLIF1 decider. Run with python3 -I decider_b.py CONFIG [SWEEPS].

Behavioral reference: Allen Institute's glif_neuron and glif_neuron_methods
at a56bd8ea, supplied with inputs/allensdk-LICENSE.txt.
"""

import argparse
import json
import sys
from dataclasses import dataclass
from decimal import Decimal, localcontext
from fractions import Fraction
from pathlib import Path


PA_PER_A = 10**12
NEEDS_DATA = "NEEDS DATA"
METHODS = {
    "voltage_dynamics_method": "linear_forward_euler",
    "threshold_dynamics_method": "inf",
    "AScurrent_dynamics_method": "none",
    "voltage_reset_method": "zero",
    "threshold_reset_method": "inf",
    "AScurrent_reset_method": "none",
}


def invalid_constant(value):
    raise ValueError(f"invalid JSON number {value}")


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"),
                      parse_float=str, parse_constant=invalid_constant)


def decimal_value(token):
    if isinstance(token, bool) or not isinstance(token, (str, int)):
        raise ValueError(f"expected a decimal number, got {token!r}")
    return Fraction(Decimal(token))


def binary_value(token):
    # Only the input conversion rounds. All subsequent claim arithmetic is exact.
    return Fraction(float(token))


def nonnegative_integer(value, name):
    if value < 0 or value.denominator != 1:
        raise ValueError(f"{name} must be a nonnegative integer")
    return int(value)


def ratio(value):
    return f"{value.numerator}/{value.denominator}"


def six_digits(value):
    # Display only. One correctly rounded division, including decade carries.
    with localcontext() as context:
        context.prec = 6
        rounded = Decimal(value.numerator) / Decimal(value.denominator)
        exponent = rounded.adjusted() if rounded else 0
        if exponent >= 6 or exponent < -4:
            return format(rounded, ".5e")
        return format(rounded, f".{5 - exponent}f")


def check_method_set(config):
    for key, name in METHODS.items():
        if config[key]["name"] != name or config[key]["params"] != {}:
            raise ValueError(f"expected {key} = {name} with empty params")
    if decimal_value(config["El"]) != 0:
        raise ValueError("nonzero El gives the SDK fixed point El + I/G, outside the sealed recurrence")
    currents = config["init_AScurrents"]
    if any(decimal_value(current) != 0 for current in currents):
        raise ValueError("the first SDK update requires zero initial after-spike currents")
    if not len(currents) == len(config["asc_tau_array"]) == len(config["asc_amp_array"]):
        raise ValueError("after-spike current array lengths differ")


@dataclass(frozen=True)
class Model:
    theta: Fraction
    G: Fraction
    C: Fraction
    dt: Fraction
    n: int

    @classmethod
    def read(cls, config, number):
        gains = config.get("coeffs", {})
        return cls(
            number(config["th_inf"]) * number(gains.get("th_inf", 1)),
            number(gains.get("G", 1)) / number(config["R_input"]),
            number(config["C"]) * number(gains.get("C", 1)),
            number(config["dt"]),
            nonnegative_integer(number(config["spike_cut_length"]), "spike_cut_length"),
        )

    @property
    def rheobase(self):
        return self.theta * self.G

    def claims(self):
        stable = 0 < self.dt * self.G / self.C < 1
        return {
            "model": {key: ratio(getattr(self, key)) for key in ("theta", "G", "C", "dt", "n")},
            "a_stable": stable,
            "rheobase_A": ratio(self.rheobase),
            "rheobase_pA": six_digits(self.rheobase * PA_PER_A),
            "refractory_s": ratio((self.n + 1) * self.dt),
            "rheobase_theorem_applies": stable and self.theta >= 0 and self.G > 0 and self.dt > 0,
        }


def compare(x, y):
    return (x > y) - (x < y)


def power_compare(base, k, target):
    """Sign of base**k - target, for nonnegative rational base and integer k >= 1."""
    if base == 0 or base == 1:
        return compare(base, target)
    if target <= 0:
        return 1
    if base > 1:
        return -power_compare(1 / base, k, 1 / target)
    if target >= 1:
        return -1

    # Enclose the exact power on a dyadic grid. Each multiply rounds its
    # lower endpoint down and its upper endpoint up, so a strict separation
    # proves the sign. An overlapping enclosure (including a possible tie)
    # always falls through to an exact integer cross-product.
    t, u = target.as_integer_ratio()
    scale = 1 << (96 + max(0, u.bit_length() - t.bit_length()))
    p, q = base.as_integer_ratio()
    low = p * scale // q
    high = -(-p * scale // q)
    acc_low = acc_high = scale
    remaining = k
    while remaining:
        if remaining & 1:
            acc_low = acc_low * low // scale
            acc_high = -(-acc_high * high // scale)
        remaining >>= 1
        if remaining:
            low = low * low // scale
            high = -(-high * high // scale)
    if acc_high * u < scale * t:
        return -1
    if acc_low * u > scale * t:
        return 1
    return compare(pow(p, k) * u, pow(q, k) * t)


def first_crossing(model, current, steps):
    """First one-based Euler update that spikes, or None within this window."""
    if steps == 0:
        return None
    increment = model.dt * current / model.C
    a = 1 - model.dt * model.G / model.C
    if increment > model.theta:
        return 1
    if a == 1:
        if increment <= 0:
            return None
        k = model.theta // increment + 1
        return k if k <= steps else None
    if current == 0:
        return None

    # V_next = a*V + increment. The fixed point s = I/G satisfies
    # s = a*s + increment, hence V_next-s = a*(V-s). From V_0=0,
    # induction gives V_k-s = -s*a**k, again after every zero reset.
    s = current / model.G
    if 0 <= a < 1 and max(s, 0) <= model.theta:
        return None

    # For a >= 0 the sequence is monotone. For a < 0 each parity is
    # monotone on its own, even when |a| >= 1 (the red stability control).
    stride = 2 if a < 0 else 1
    hits = []
    for first in range(1, min(stride, steps) + 1):
        coefficient = -s if a < 0 and first % 2 else s
        target = (s - model.theta) / coefficient

        def above(k):
            sign = power_compare(abs(a), k, target)
            return sign < 0 if coefficient > 0 else sign > 0

        if above(first):
            hits.append(first)
            continue
        lo, hi = 0, (steps - first) // stride
        if not hi or not above(first + hi * stride):
            continue
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if above(first + mid * stride):
                hi = mid
            else:
                lo = mid
        hits.append(first + hi * stride)
    return min(hits, default=None)


def exact_spike_count(model, current, steps):
    hit = first_crossing(model, current, steps)
    if hit is None:
        return 0
    if model.theta < 0:
        return 1  # SDK bad_reset_flag stops the run after recording this spike.
    # First grid index hit-1. Next active index hit+n, so the interval is
    # hit+n. A cut extending beyond the final index never cancels its spike.
    return 1 + (steps - hit) // (hit + model.n)


def float_spike_count(config, amplitude_pA, steps, n):
    gains = config.get("coeffs", {})
    conductance = (1.0 / float(config["R_input"])) * float(gains.get("G", 1))
    capacitance = float(config["C"]) * float(gains.get("C", 1))
    threshold = float(config["th_inf"]) * float(gains.get("th_inf", 1))
    dt = float(config["dt"])
    current = float(amplitude_pA) * 1e-12
    threshold_num, threshold_den = threshold.as_integer_ratio()
    voltage = 0.0
    count = index = 0
    while index < steps:
        # SDK ordering: leak, subtraction, multiplication by dt, division, addition.
        voltage += (current - conductance * voltage) * dt / capacitance
        num, den = voltage.as_integer_ratio()
        if num * threshold_den > threshold_num * den:
            count += 1
            if threshold_num < 0:
                break
            voltage = 0.0
            index += n
        index += 1
    return count


def measured_bracket(sweeps, model, number):
    lower = upper = None
    for row in sweeps:
        amp, spikes = row.get("stimulus_amplitude_pA"), row.get("num_spikes")
        if amp is None or spikes is None:
            continue
        pA = number(amp)
        if spikes == 0:
            lower = pA if lower is None else max(lower, pA)
        else:
            upper = pA if upper is None else min(upper, pA)
    verdict = NEEDS_DATA
    if lower is not None and upper is not None and lower < upper:
        modeled = model.rheobase * PA_PER_A
        if modeled <= lower:
            verdict = "below"
        elif modeled > upper:
            verdict = "above"
        else:
            verdict = "inside"
    return {
        "lower_exclusive_pA": ratio(lower) if lower is not None else None,
        "upper_inclusive_pA": ratio(upper) if upper is not None else None,
        "verdict": verdict,
    }


def sample_count(duration, dt):
    if duration < 0 or dt <= 0:
        raise ValueError("a sweep requires nonnegative duration and positive dt")
    # Sample left endpoints on the onset-local grid, 0 <= j*dt < duration.
    return -(-duration // dt)


def replay_sweep(row, config, model, binary):
    recorded = row.get("num_spikes")
    result = {"sweep_number": row.get("sweep_number"), "num_spikes": recorded}
    missing = [key for key in ("stimulus_amplitude_pA", "stimulus_start_s", "stimulus_duration_s")
               if row.get(key) is None]
    if missing:
        result.update(steps=None, exact_spikes=NEEDS_DATA, float_spikes=NEEDS_DATA,
                      float_differs=None, agrees_with_recorded=None, missing=missing)
        return result

    decimal_value(row["stimulus_start_s"])  # Locate onset. Its absolute time then cancels.
    amp, duration = row["stimulus_amplitude_pA"], row["stimulus_duration_s"]
    steps = sample_count(decimal_value(duration), model.dt)
    exact = exact_spike_count(model, decimal_value(amp) / PA_PER_A, steps)
    floated = float_spike_count(config, amp, steps, binary.n)
    result.update(steps=steps, exact_spikes=exact, float_spikes=floated,
                  float_differs=exact != floated,
                  agrees_with_recorded=None if recorded is None else exact == recorded)

    # The primary two replays share one stimulus array length, as in run(stim).
    # Also expose any effect of converting the *window metadata* to binary64.
    other_steps = sample_count(binary_value(duration), binary.dt)
    if other_steps != steps:
        other_count = float_spike_count(config, amp, other_steps, binary.n)
        result["binary64_window"] = {"steps": other_steps, "float_spikes": other_count,
                                     "differs_from_exact": other_count != exact}
    return result


def decide(config, sweep_file=None):
    check_method_set(config)
    model = Model.read(config, decimal_value)
    binary = Model.read(config, binary_value)
    result = model.claims()
    result["binary64"] = other = binary.claims()
    differs = any(result[key] != other[key] for key in ("a_stable", "rheobase_theorem_applies"))
    if sweep_file is not None:
        sweeps = []
        for row in sweep_file["sweeps"]:
            if row.get("stimulus_name") != "Long Square":
                continue
            recorded = row.get("num_spikes")
            if recorded is not None:
                recorded = nonnegative_integer(decimal_value(recorded), "num_spikes")
            sweeps.append(dict(row, num_spikes=recorded))
        result["specimen_id"] = sweep_file.get("specimen_id")
        result["species"] = sweep_file.get("species")
        result["bracket"] = measured_bracket(sweeps, model, decimal_value)
        other["bracket"] = measured_bracket(sweeps, binary, binary_value)
        differs |= result["bracket"]["verdict"] != other["bracket"]["verdict"]
        rows = [replay_sweep(row, config, model, binary) for row in sweeps]
        result["sweeps"] = rows
        result["float_differing_sweeps"] = [row["sweep_number"] for row in rows if row["float_differs"]]
        differs |= bool(result["float_differing_sweeps"]) or any(
            row.get("binary64_window", {}).get("differs_from_exact", False) for row in rows)
    result["verdict_differs"] = differs
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("config")
    parser.add_argument("sweeps", nargs="?")
    args = parser.parse_args()
    try:
        config = read_json(args.config)
        sweeps = read_json(args.sweeps) if args.sweeps else None
        print(json.dumps(decide(config, sweeps), allow_nan=False))
    except (ArithmeticError, KeyError, TypeError, ValueError, OSError) as exc:
        print(json.dumps({"error": str(exc)}))
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
