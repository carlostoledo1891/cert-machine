"""Reading an export (a gate network) and a query, exactly as CERT-FORMAT.md sections 2 to 5 define them.

Also builds, once per network, the level matrices that A's evaluators use (flint fmpq_mat): the units are grouped in
levels (a unit's level is 0 if it reads no unit, else one more than the highest level it reads), and per level the
dense raw-input weights A, unit weights V, biases c and, for the WV class, the bit expansion (BETA, GAMMA) of
CERT-FORMAT.md 7.2. No float anywhere.
"""

import hashlib
import json

from flint import fmpq, fmpq_mat

from qnum import Q, ZERO
from units import ACTS, NONLINEAR


class Unit:
    __slots__ = ("k", "act", "a", "v", "c")

    def __init__(self, k, act, a, v, c):
        self.k, self.act, self.a, self.v, self.c = k, act, a, v, c


class Level:
    __slots__ = ("idx", "A", "absA", "V", "absV", "c", "B", "absB", "gamma")


class Net:
    pass


def sha256_hex(data):
    return hashlib.sha256(data).hexdigest()


def _pairs(lst, limit, what):
    if not isinstance(lst, list):
        raise ValueError(what + " is not a list")
    out = []
    last = -1
    for p in lst:
        if not (isinstance(p, list) and len(p) == 2 and isinstance(p[0], int) and not isinstance(p[0], bool)):
            raise ValueError(what + ": an entry is not [index, rational]")
        i, w = p[0], Q(p[1])
        if not (last < i < limit):
            raise ValueError(what + ": indices must be strictly increasing and in range")
        if w == 0:
            raise ValueError(what + ": a listed weight is zero")
        out.append((i, w))
        last = i
    return out


def parse_export(data):
    """data: the export bytes E. Returns a Net (with .sha256 = sha256 of E)."""
    obj = json.loads(data.decode("utf-8"))
    if not isinstance(obj, dict):
        raise ValueError("export is not an object")
    for key in obj:
        if key not in ("format", "n", "units", "output", "meta"):
            raise ValueError("unknown export key " + repr(key))
    if obj.get("format") != "gate-network/1":
        raise ValueError("export format is not gate-network/1")
    n = obj["n"]
    if not (isinstance(n, int) and not isinstance(n, bool) and n >= 1):
        raise ValueError("n must be an integer >= 1")
    units = []
    for k, u in enumerate(obj["units"]):
        if not isinstance(u, dict) or set(u) != {"act", "a", "v", "c"}:
            raise ValueError("unit %d must have exactly act, a, v, c" % k)
        if u["act"] not in ACTS:
            raise ValueError("unit %d: unknown act" % k)
        units.append(Unit(k, u["act"], _pairs(u["a"], n, "unit %d a" % k), _pairs(u["v"], k, "unit %d v" % k), Q(u["c"])))
    m = len(units)
    if m < 1:
        raise ValueError("a network needs at least one unit")
    out = obj["output"]
    kind = out.get("kind") if isinstance(out, dict) else None
    if kind == "circuit":
        if set(out) != {"kind"} or units[m - 1].act not in ("G", "S"):
            raise ValueError("circuit output: the last unit must be G or S")
        out_units = [m - 1]
    elif kind == "logit":
        if set(out) != {"kind", "unit"} or not (isinstance(out["unit"], int) and 0 <= out["unit"] < m):
            raise ValueError("logit output needs one valid unit")
        out_units = [out["unit"]]
    elif kind == "logits":
        us = out.get("units")
        if set(out) != {"kind", "units"} or not isinstance(us, list) or len(us) < 2 or len(set(us)) != len(us) \
                or not all(isinstance(x, int) and not isinstance(x, bool) and 0 <= x < m for x in us):
            raise ValueError("logits output needs >= 2 distinct valid units")
        out_units = list(us)
    else:
        raise ValueError("unknown output kind")
    net = Net()
    net.n, net.m, net.units, net.kind, net.out_units = n, m, units, kind, out_units
    net.sha256 = sha256_hex(data)
    net.cls = _classify(net)
    net.supp = _supports(net)
    _build_levels(net)
    return net


def _classify(net):
    acts = set(u.act for u in net.units)
    if acts <= {"G", "S", "LINEAR"} and acts & {"G", "S"} and all(not u.a for u in net.units if u.act == "LINEAR"):
        return "WV"
    if acts <= {"RELU", "HAT", "LINEAR"} and acts & {"RELU", "HAT"} and net.kind != "circuit":
        return "RV"
    return None


def _supports(net):
    """supp(k): the nonlinear units j < k that k reads, directly or through LINEAR units (CERT-FORMAT.md 5)."""
    supp = []
    for u in net.units:
        s = set()
        for j, _w in u.v:
            if net.units[j].act in NONLINEAR:
                s.add(j)
            else:
                s |= supp[j]
        supp.append(frozenset(s))
    return supp


def _dense(rows, ncols):
    """rows: list of lists of (col, fmpq). Returns (M, |M|) as fmpq_mat."""
    r = len(rows)
    flat = [ZERO] * (r * ncols)
    flat_abs = [ZERO] * (r * ncols)
    for i, row in enumerate(rows):
        for j, w in row:
            flat[i * ncols + j] = w
            flat_abs[i * ncols + j] = abs(w)
    return fmpq_mat(r, ncols, flat), fmpq_mat(r, ncols, flat_abs)


def _build_levels(net):
    level_of = []
    for u in net.units:
        level_of.append(0 if not u.v else 1 + max(level_of[j] for j, _w in u.v))
    net.level_of = level_of
    nlev = max(level_of) + 1
    groups = [[] for _ in range(nlev)]
    for k, l in enumerate(level_of):
        groups[l].append(k)
    # bit expansion for the WV class (CERT-FORMAT.md 7.2): beta[k] = dict g -> coefficient, gamma[k]
    beta, gamma = [], []
    for u in (net.units if net.cls == "WV" else []):
        bk, gk = {}, u.c
        for j, w in u.v:
            if net.units[j].act in ("G", "S"):
                bk[j] = bk.get(j, ZERO) + w
            else:
                for g, bw in beta[j].items():
                    bk[g] = bk.get(g, ZERO) + w * bw
                gk = gk + w * gamma[j]
        beta.append({g: x for g, x in bk.items() if x != 0})
        gamma.append(gk)
    net.beta, net.gamma = beta, gamma
    net.levels = []
    for idx in groups:
        L = Level()
        L.idx = idx
        L.A, L.absA = _dense([net.units[k].a for k in idx], net.n)
        L.V, L.absV = _dense([net.units[k].v for k in idx], net.m)
        L.c = fmpq_mat(len(idx), 1, [net.units[k].c for k in idx])
        if net.cls == "WV":
            L.B, L.absB = _dense([sorted(beta[k].items()) for k in idx], net.m)
            L.gamma = fmpq_mat(len(idx), 1, [gamma[k] for k in idx])
        else:
            L.B = L.absB = L.gamma = None
        net.levels.append(L)


def load_export_file(path):
    with open(path, "rb") as f:
        return parse_export(f.read())


class Query:
    pass


def parse_query(q, net):
    """The query and its box (CERT-FORMAT.md section 4)."""
    if not isinstance(q, dict):
        raise ValueError("query is not an object")
    for key in q:
        if key not in ("format", "id", "network_sha256", "x", "eps", "clip", "label"):
            raise ValueError("unknown query key " + repr(key))
    if q.get("format") != "rv-query/1":
        raise ValueError("query format is not rv-query/1")
    if q.get("network_sha256") != net.sha256:
        raise ValueError("the query names another network (sha256 differs)")
    x = [Q(s) for s in q["x"]]
    if len(x) != net.n:
        raise ValueError("x has the wrong length")
    eps = Q(q["eps"])
    if eps < 0:
        raise ValueError("eps < 0")
    clip = q["clip"]
    if clip not in (True, False):
        raise ValueError("clip must be true or false")
    label = q["label"]
    nclass = len(net.out_units) if net.kind == "logits" else 2
    if not (isinstance(label, int) and not isinstance(label, bool) and 0 <= label < nclass):
        raise ValueError("label out of range")
    if clip:
        if not all(0 <= xi <= 1 for xi in x):
            raise ValueError("clip: x must lie in [0,1]")
        lo = [xi - eps if xi - eps > 0 else ZERO for xi in x]
        hi = [xi + eps if xi + eps < 1 else fmpq(1) for xi in x]
    else:
        lo = [xi - eps for xi in x]
        hi = [xi + eps for xi in x]
    Qy = Query()
    Qy.obj, Qy.id, Qy.x, Qy.eps, Qy.clip, Qy.label, Qy.lo, Qy.hi = q, q.get("id"), x, eps, clip, label, lo, hi
    half = fmpq(1, 2)
    Qy.mid = fmpq_mat(net.n, 1, [(a + b) * half for a, b in zip(lo, hi)])
    Qy.rad = fmpq_mat(net.n, 1, [(b - a) * half for a, b in zip(lo, hi)])
    return Qy
