"""Exact rationals as canonical strings (CERT-FORMAT.md section 1), over flint fmpq. No float anywhere."""

import re

from flint import fmpq, fmpz

_RAT = re.compile(r"^-?(0|[1-9][0-9]*)(/[1-9][0-9]*)?$")
ZERO = fmpq(0)
ONE = fmpq(1)


def Q(s):
    """Parse a canonical rational string; reject any other form."""
    if not isinstance(s, str) or not _RAT.match(s):
        raise ValueError("not a canonical rational string: %r" % (s,))
    if "/" in s:
        p, q = s.split("/")
        v = fmpq(int(p), int(q))
    else:
        v = fmpq(int(s))
    if qs(v) != s:
        raise ValueError("not in lowest terms or not canonical: %r" % (s,))
    return v


def qs(v):
    """Format an exact rational as its canonical string. Refuses anything that is not exact."""
    if isinstance(v, bool):
        raise TypeError("a bool is not a rational")
    if isinstance(v, (int, fmpz)):
        v = fmpq(v)
    if not isinstance(v, fmpq):
        raise TypeError("not an exact rational: %r" % (type(v),))
    p, q = int(v.p), int(v.q)
    return str(p) if q == 1 else "%d/%d" % (p, q)


def qmin(a, b):
    return a if a <= b else b


def qmax(a, b):
    return a if a >= b else b
