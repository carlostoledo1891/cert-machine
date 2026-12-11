"""Unit semantics of verifier A, as tables (DEV-PROTOCOL-R2 section 2; CERT-FORMAT.md 3, 7.1, 8.1).

One module, read by the forward evaluator, WV-A and RV-A, so the definition of each unit lives once (D4).
The red controls 2 and 3 plant a mutant by editing G_CASES in a copy of this file only.

A case (G, S) or piece (RELU, HAT) is (value-or-affine, lower, upper):
  lower = None (no lower end) or (b, strict): strict True means t > b, False means t >= b;
  upper = None or (b, strict): strict True means t < b, False means t <= b.
No float anywhere: every bound is an exact rational (flint fmpq).
"""

from flint import fmpq

HALF = fmpq(1, 2)

# G(t) = 1 iff 0 < t <= 1 (PREREG-2.md:16). Cases 0, 1, 2 with their values.
G_CASES = (
    (0, None, (fmpq(0), False)),            # case 0: t <= 0
    (1, (fmpq(0), True), (fmpq(1), False)),  # case 1: 0 < t <= 1
    (0, (fmpq(1), True), None),             # case 2: t > 1
)

# S(t) = 1 iff t > 0 (round 1's H-STEP).
S_CASES = (
    (0, None, (fmpq(0), False)),            # case 0: t <= 0
    (1, (fmpq(0), True), None),             # case 1: t > 0
)

# Pieces: (slope, intercept) of h = slope*t + intercept on the closed piece.
RELU_PIECES = (
    ((fmpq(0), fmpq(0)), None, (fmpq(0), False)),   # piece 0: t <= 0, h = 0
    ((fmpq(1), fmpq(0)), (fmpq(0), False), None),   # piece 1: t >= 0, h = t
)
HAT_PIECES = (
    ((fmpq(0), fmpq(0)), None, (fmpq(0), False)),            # piece 0: t <= 0, h = 0
    ((fmpq(2), fmpq(0)), (fmpq(0), False), (HALF, False)),    # piece 1: 0 <= t <= 1/2, h = 2t
    ((fmpq(-2), fmpq(2)), (HALF, False), (fmpq(1), False)),   # piece 2: 1/2 <= t <= 1, h = 2 - 2t
    ((fmpq(0), fmpq(0)), (fmpq(1), False), None),            # piece 3: t >= 1, h = 0
)

CASES = {"G": G_CASES, "S": S_CASES}
PIECES = {"RELU": RELU_PIECES, "HAT": HAT_PIECES}
NONLINEAR = ("G", "S", "RELU", "HAT")
ACTS = ("G", "S", "RELU", "HAT", "LINEAR")


def in_part(t, lower, upper):
    """t lies in the case or piece with these ends."""
    if lower is not None:
        b, strict = lower
        if strict and not t > b:
            return False
        if not strict and not t >= b:
            return False
    if upper is not None:
        b, strict = upper
        if strict and not t < b:
            return False
        if not strict and not t <= b:
            return False
    return True


def meets(L, U, lower, upper):
    """The closed interval [L, U] (L <= U) meets the case or piece with these ends."""
    if lower is not None:
        b, strict = lower
        if strict and not U > b:
            return False
        if not strict and not U >= b:
            return False
    if upper is not None:
        b, strict = upper
        if strict and not L < b:
            return False
        if not strict and not L <= b:
            return False
    return True


def contains(L, U, lower, upper):
    """The closed interval [L, U] lies inside the case or piece with these ends."""
    return in_part(L, lower, upper) and in_part(U, lower, upper)


def phi(t):
    """HAT: max(0, min(2t, 2 - 2t))."""
    a = 2 * t
    b = 2 - 2 * t
    m = a if a < b else b
    return m if m > 0 else fmpq(0)


def act_value(act, t):
    """The exact output of a unit with preactivation t."""
    if act in CASES:
        for value, lower, upper in CASES[act]:
            if in_part(t, lower, upper):
                return fmpq(value)
        raise ValueError("no case holds t (the case table does not cover the reals)")
    if act == "RELU":
        return t if t > 0 else fmpq(0)
    if act == "HAT":
        return phi(t)
    if act == "LINEAR":
        return t
    raise ValueError("unknown activation " + repr(act))
