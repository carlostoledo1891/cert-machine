"""WV-A: verifier A for piecewise-constant units G and S (DEV-PROTOCOL-R2 4.2; CERT-FORMAT.md section 7).

Depth-first, complete branch and bound over the cases of frontier units; a node's feasibility is an exact LP
(maximize a slack delta <= 1, strict rows written a.y + delta <= b); infeasible children carry a Motzkin certificate;
covered leaves are shown by the interval rule over the free bits. Exact rationals only (flint fmpq); no float.
"""

from flint import fmpq, fmpq_mat

import lpexact
from forward import forward, correct
from qnum import ZERO, ONE
from units import CASES, meets

HALF = fmpq(1, 2)


class Refused(Exception):
    def __init__(self, kind, reason):
        Exception.__init__(self, reason)
        self.kind, self.reason = kind, reason


def _case_values(act):
    return [fmpq(v) for v, _lo, _up in CASES[act]]


def wv_states(net, Qy, fixed, ay):
    """State sets at a node (CERT-FORMAT.md 7.3). fixed: dict unit -> case.
    ay: per level (amid, arad) lists of the raw-input part over the box (computed once per query).
    Returns (state, L, U, vl, vu): state[k] a tuple of cases (G/S) or None (LINEAR);
    [L, U] the range of E_k (G/S) or of X_k (LINEAR); [vl, vu] the value interval (G/S)."""
    m = net.m
    state = [None] * m
    L = [None] * m
    U = [None] * m
    vl = [ZERO] * m
    vu = [ZERO] * m
    vmid = [ZERO] * m
    vrad = [ZERO] * m
    for li, lev in enumerate(net.levels):
        vm = fmpq_mat(m, 1, vmid)
        vr = fmpq_mat(m, 1, vrad)
        bmid = (lev.B * vm + lev.gamma).entries()
        brad = (lev.absB * vr).entries()
        amid, arad = ay[li]
        for pos, k in enumerate(lev.idx):
            act = net.units[k].act
            lo_k = amid[pos] - arad[pos] + bmid[pos] - brad[pos]
            hi_k = amid[pos] + arad[pos] + bmid[pos] + brad[pos]
            L[k], U[k] = lo_k, hi_k
            if act == "LINEAR":
                continue
            if k in fixed:
                st = (fixed[k],)
            else:
                st = tuple(ci for ci, (_v, lw, up) in enumerate(CASES[act]) if meets(lo_k, hi_k, lw, up))
            state[k] = st
            vals = _case_values(act)
            vs = [vals[ci] for ci in st]
            a, b = min(vs), max(vs)
            vl[k], vu[k] = a, b
            vmid[k] = (a + b) * HALF
            vrad[k] = (b - a) * HALF
    return state, L, U, vl, vu


def _decided(net, state):
    dec = [False] * net.m
    for k, u in enumerate(net.units):
        if u.act == "LINEAR":
            dec[k] = all(dec[g] for g in net.supp[k])
        else:
            dec[k] = len(state[k]) == 1
    return dec


def _output_forms(net, label):
    """The forms whose ranges decide the output check (CERT-FORMAT.md 7.7): list of (beta dict, gamma, need).
    need 'pos': covered iff min > 0, all-wrong iff max <= 0. 'neg': covered iff max < 0, all-wrong iff min >= 0."""

    def X(k):
        if net.units[k].act == "LINEAR":
            return dict(net.beta[k]), net.gamma[k]
        return {k: ONE}, ZERO

    if net.kind == "logit":
        b, g = X(net.out_units[0])
        return [(b, g, "pos" if label == 1 else "neg")]
    if net.kind == "logits":
        bc, gc = X(net.out_units[label])
        forms = []
        for j, k in enumerate(net.out_units):
            if j == label:
                continue
            bj, gj = X(k)
            d = dict(bc)
            for gidx, w in bj.items():
                d[gidx] = d.get(gidx, ZERO) - w
            forms.append(({a: w for a, w in d.items() if w != 0}, gc - gj, "pos"))
        return forms
    return None


def _form_range(form, vl, vu):
    beta, gamma, _need = form
    lo, hi = gamma, gamma
    for g, w in beta.items():
        p, q = w * vl[g], w * vu[g]
        if p <= q:
            lo, hi = lo + p, hi + q
        else:
            lo, hi = lo + q, hi + p
    return lo, hi


def output_check(net, label, forms, state, vl, vu):
    """'covered', 'wrong' (every completion wrong) or 'mixed'."""
    if net.kind == "circuit":
        o = net.out_units[0]
        if vl[o] == vu[o]:
            return "covered" if vl[o] == label else "wrong"
        return "mixed"
    all_cov = True
    for form in forms:
        lo, hi = _form_range(form, vl, vu)
        if form[2] == "pos":
            if hi <= 0:
                return "wrong"
            if not lo > 0:
                all_cov = False
        else:
            if lo >= 0:
                return "wrong"
            if not hi < 0:
                all_cov = False
    return "covered" if all_cov else "mixed"


def split_rows(net, k, case, state):
    """Rows of the split (k, case) at the node where k is split (CERT-FORMAT.md 7.5).
    Returns a list of (g dict over y, b, strict)."""
    u = net.units[k]
    C = net.gamma[k]
    for g, w in net.beta[k].items():
        st = state[g]
        if len(st) != 1:
            raise Refused("control", "split of a unit whose support is not decided")
        C = C + w * _case_values(net.units[g].act)[st[0]]
    alpha = dict(u.a)
    _v, lower, upper = CASES[u.act][case]
    rows = []
    if lower is not None:
        bnd, strict = lower
        rows.append(({i: -w for i, w in alpha.items()}, C - bnd, strict))
    if upper is not None:
        bnd, strict = upper
        rows.append((dict(alpha), bnd - C, strict))
    return rows


def feasibility(net, Qy, rows, tick):
    """Maximize delta <= 1 over the box and the rows (strict rows as g.y + delta <= b).
    Returns ('feasible', y*) or ('infeasible', lam, pivots)."""
    n = net.n
    r = len(rows)
    flat = []
    b = []
    for g, rhs, strict in rows:
        line = [ZERO] * (n + 1)
        for i, w in g.items():
            line[i] = w
        line[n] = ONE if strict else ZERO
        flat.extend(line)
        b.append(rhs)
    G = fmpq_mat(r, n + 1, flat)
    c = [ZERO] * n + [-ONE]
    lo = list(Qy.lo) + [None]
    up = list(Qy.hi) + [ONE]
    res = lpexact.solve(c, G, b, lo, up, tick)
    has_strict = any(s for _g, _b, s in rows)
    if res.status == "infeasible":
        return "infeasible", res.lam, res.pivots
    if res.status != "optimal":
        raise Refused("control", "feasibility LP unbounded")
    delta = res.x[n]
    if delta > 0 or not has_strict:
        return "feasible", res.x[:n], res.pivots
    return "infeasible", res.lam, res.pivots


def _sparse(lam):
    return [(i, v) for i, v in enumerate(lam) if v != 0]


def verify_wv(net, Qy, budget):
    """Returns a result dict (verdict, witness, root_bounds, nodes, stats). budget: object with tick() and node()."""
    label = Qy.label
    x = Qy.x
    stats = budget.stats
    if not correct(net, forward(net, x), label):
        return {"verdict": "REFUTED", "witness": list(x)}
    ay = []
    for lev in net.levels:
        ay.append(((lev.A * Qy.mid).entries(), (lev.absA * Qy.rad).entries()))
    forms = _output_forms(net, label)
    nodes = []
    root_bounds = None
    # stack entries: (parent id, case, fixed dict, rows list, depth)
    stack = [(None, None, {}, [], 0)]
    while stack:
        parent, case, fixed, rows, depth = stack.pop()
        budget.node()
        nid = len(nodes)
        node = {"id": nid, "parent": parent, "case": case}
        nodes.append(node)
        if parent is not None:
            nodes[parent]["children"].append(nid)
        stats["max_depth"] = max(stats["max_depth"], depth)
        if parent is None:
            ystar = list(x)
        else:
            stats["lps"] += 1
            out = feasibility(net, Qy, rows, budget.tick)
            stats["pivots"] += out[2]
            if out[0] == "infeasible":
                node["kind"] = "infeasible"
                node["motzkin"] = _sparse(out[1])
                continue
            ystar = out[1]
            if not correct(net, forward(net, ystar), label):
                return {"verdict": "REFUTED", "witness": ystar}
        state, L, U, vl, vu = wv_states(net, Qy, fixed, ay)
        if parent is None:
            root_bounds = [(L[k], U[k]) for k in range(net.m)]
        oc = output_check(net, label, forms, state, vl, vu)
        if oc == "covered":
            node["kind"] = "covered"
            continue
        if oc == "wrong":
            raise Refused("control", "a node whose every completion is wrong holds a correct LP point")
        dec = _decided(net, state)
        k = next((j for j in range(net.m) if net.units[j].act != "LINEAR" and not dec[j]), None)
        if k is None:
            raise Refused("control", "output mixed with every unit decided")
        if not all(dec[g] for g in net.supp[k]):
            raise Refused("control", "smallest undecided unit is not a frontier unit")
        node["kind"] = "branch"
        node["unit"] = k
        node["children"] = []
        children = []
        for ci in state[k]:
            f2 = dict(fixed)
            f2[k] = ci
            children.append((nid, ci, f2, rows + split_rows(net, k, ci, state), depth + 1))
        for ch in reversed(children):
            stack.append(ch)
    return {"verdict": "CERTIFIED", "root_bounds": root_bounds, "nodes": nodes}
