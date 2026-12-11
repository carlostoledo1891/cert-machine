"""A's own re-check of its certificates, written from CERT-FORMAT.md with plain per-unit loops: no level matrices, no
LP engine, no import of wva, rva or forward. It is a consistency check of A (it reads the same unit tables and the
same export parser), NOT checker B: B is written apart, in Node.js, by another agent (protocol 4.4).

check(export_bytes, query_obj, cert_obj) -> ("ACCEPT" | "REJECT" | "NO-CLAIM", reason)
"""

import hashlib

from flint import fmpq

from netform import parse_export, parse_query
from qnum import Q, ZERO, ONE
from units import CASES, PIECES, meets, contains, phi, act_value

HALF = fmpq(1, 2)


class Reject(Exception):
    pass


def _fwd(net, y):
    h = []
    for u in net.units:
        t = u.c
        for i, w in u.a:
            t = t + w * y[i]
        for j, w in u.v:
            t = t + w * h[j]
        h.append(act_value(u.act, t))
    return h


def _correct(net, h, label):
    if net.kind == "circuit":
        return h[net.m - 1] == label
    if net.kind == "logit":
        z = h[net.out_units[0]]
        return z > 0 if label == 1 else z < 0
    zc = h[net.out_units[label]]
    return all(zc > h[k] for j, k in enumerate(net.out_units) if j != label)


def _boxmin(coef, lo, hi):
    s = ZERO
    for i, g in coef.items():
        s = s + (g * lo[i] if g * lo[i] <= g * hi[i] else g * hi[i])
    return s


def _mult(lst, nrows):
    out = {}
    last = -1
    for p in lst:
        r, v = p[0], Q(p[1])
        if not (isinstance(r, int) and last < r < nrows) or v == 0:
            raise Reject("multiplier list: bad row number, order or zero value")
        out[r] = v
        last = r
    return out


# ---------------------------------------------------------------- WV (CERT-FORMAT.md 7)

def _expansion(net):
    X = []   # per unit: (dict g->coef over G/S h, const) of X_k; for G/S units X_k = h_k
    E = []   # per G/S unit: (alpha dict, beta dict, gamma) of E_k
    for k, u in enumerate(net.units):
        beta, gam = {}, u.c
        for j, w in u.v:
            bj, gj = X[j]
            for g, x in bj.items():
                beta[g] = beta.get(g, ZERO) + w * x
            gam = gam + w * gj
        if u.act == "LINEAR":
            X.append((beta, gam))
            E.append(None)
        else:
            X.append(({k: ONE}, ZERO))
            E.append((dict(u.a), beta, gam))
    return X, E


def _wv_states(net, lo, hi, X, E, splits):
    m = net.m
    fixed = dict(splits)
    state, rng, vl, vu = [None] * m, [None] * m, [None] * m, [None] * m
    for k, u in enumerate(net.units):
        if u.act == "LINEAR":
            beta, gam = X[k]
            a = b = gam
        else:
            alpha, beta, gam = E[k]
            a = gam + _boxmin(alpha, lo, hi)
            b = gam - _boxmin({i: -w for i, w in alpha.items()}, lo, hi)
        for g, w in beta.items():
            p, q = w * vl[g], w * vu[g]
            a, b = a + (p if p <= q else q), b + (q if p <= q else p)
        rng[k] = (a, b)
        if u.act == "LINEAR":
            continue
        if k in fixed:
            st = (fixed[k],)
        else:
            st = tuple(c for c, (_v, lw, up) in enumerate(CASES[u.act]) if meets(a, b, lw, up))
        vals = [fmpq(CASES[u.act][c][0]) for c in st]
        state[k], vl[k], vu[k] = st, min(vals), max(vals)
    dec = []
    for k, u in enumerate(net.units):
        dec.append(all(dec[g] for g in net.supp[k]) if u.act == "LINEAR" else len(state[k]) == 1)
    return state, rng, vl, vu, dec


def _wv_split_rows(net, E, k, case, state):
    alpha, beta, gam = E[k]
    C = gam
    for g, w in beta.items():
        C = C + w * fmpq(CASES[net.units[g].act][state[g][0]][0])
    _v, lower, upper = CASES[net.units[k].act][case]
    rows = []
    if lower is not None:
        rows.append(({i: -w for i, w in alpha.items()}, C - lower[0], lower[1]))
    if upper is not None:
        rows.append((dict(alpha), upper[0] - C, upper[1]))
    return rows


def _wv_covered(net, label, X, state, vl, vu):
    if net.kind == "circuit":
        o = net.m - 1
        return vl[o] == vu[o] == label

    def rng(beta, gam):
        a = b = gam
        for g, w in beta.items():
            p, q = w * vl[g], w * vu[g]
            a, b = a + (p if p <= q else q), b + (q if p <= q else p)
        return a, b

    if net.kind == "logit":
        a, b = rng(*X[net.out_units[0]])
        return a > 0 if label == 1 else b < 0
    bc, gc = X[net.out_units[label]]
    for j, k in enumerate(net.out_units):
        if j == label:
            continue
        bj, gj = X[k]
        d = dict(bc)
        for g, w in bj.items():
            d[g] = d.get(g, ZERO) - w
        if not rng(d, gc - gj)[0] > 0:
            return False
    return True


# ---------------------------------------------------------------- RV (CERT-FORMAT.md 8)

def _rv_bounds(net, lo, hi, splits):
    fixed = dict(splits)
    m = net.m
    L, U, status, hl, hu = [None] * m, [None] * m, [None] * m, [None] * m, [None] * m
    for k, u in enumerate(net.units):
        a = u.c + _boxmin(dict(u.a), lo, hi)
        b = u.c - _boxmin({i: -w for i, w in u.a}, lo, hi)
        for j, w in u.v:
            p, q = w * hl[j], w * hu[j]
            a, b = a + (p if p <= q else q), b + (q if p <= q else p)
        L[k], U[k] = a, b
        if u.act == "LINEAR":
            status[k], hl[k], hu[k] = "LIN", a, b
            continue
        if k in fixed:
            st = ("F", fixed[k])
        elif u.act == "RELU":
            st = ("F", 1) if a >= 0 else (("F", 0) if b <= 0 else "U")
        else:
            st = "U"
            for p, (_aff, lw, up) in enumerate(PIECES["HAT"]):
                if contains(a, b, lw, up):
                    st = ("F", p)
                    break
        status[k] = st
        if st == "U":
            if u.act == "RELU":
                hl[k], hu[k] = ZERO, b
            else:
                c = min(max(HALF, a), b)
                hl[k], hu[k] = min(phi(a), phi(b)), phi(c)
        else:
            (sl, ic), lw, up = PIECES[u.act][st[1]]
            l2 = a if lw is None else max(a, lw[0])
            u2 = b if up is None else min(b, up[0])
            if l2 > u2:
                raise Reject("a fixed piece does not meet the unit's range")
            e1, e2 = sl * l2 + ic, sl * u2 + ic
            hl[k], hu[k] = min(e1, e2), max(e1, e2)
    dec = []
    for k, u in enumerate(net.units):
        dec.append(all(dec[g] for g in net.supp[k]) if status[k] == "LIN" else status[k] != "U")
    return L, U, status, dec


def _rv_rows(net, L, U, status):
    """Full row list: (coef dict over variables, b, kind 'eq'|'le')."""
    n = net.n
    T = lambda k: n + 2 * k
    H = lambda k: n + 2 * k + 1
    rows = []
    for k, u in enumerate(net.units):
        g = {T(k): ONE}
        for i, w in u.a:
            g[i] = -w
        for j, w in u.v:
            g[H(j)] = g.get(H(j), ZERO) - w
        rows.append((g, u.c, "eq"))
        st = status[k]

        def le(ct, ch, b):
            d = {}
            if ct != 0:
                d[T(k)] = ct
            if ch != 0:
                d[H(k)] = ch
            rows.append((d, b, "le"))

        if st == "LIN":
            rows.append(({H(k): ONE, T(k): -ONE}, ZERO, "eq"))
        elif st != "U":
            (sl, ic), lw, up = PIECES[u.act][st[1]]
            if lw is not None:
                le(-ONE, ZERO, -lw[0])
            if up is not None:
                le(ONE, ZERO, up[0])
            d = {H(k): ONE}
            if sl != 0:
                d[T(k)] = -sl
            rows.append((d, ic, "eq"))
        elif u.act == "RELU":
            Lk, Uk = L[k], U[k]
            s = Uk / (Uk - Lk)
            le(ZERO, -ONE, ZERO)
            le(ONE, -ONE, ZERO)
            le(-s, ONE, -s * Lk)
        else:
            Lk, Uk = L[k], U[k]
            le(ZERO, -ONE, ZERO)
            le(ZERO, ONE, ONE)
            if Lk >= 0:
                le(fmpq(-2), ONE, ZERO)
            else:
                s1 = 2 * Uk / (Uk - Lk)
                le(-s1, ONE, -s1 * Lk)
            if Uk <= 1:
                le(fmpq(2), ONE, fmpq(2))
            else:
                s2 = 2 * (1 - Lk) / (Uk - Lk)
                le(s2, ONE, s2 * Uk)
            if Lk >= 0 and Uk <= 1:
                mu = (phi(Uk) - phi(Lk)) / (Uk - Lk)
                le(mu, -ONE, mu * Lk - phi(Lk))
    return rows


def _combine(rows, mult, f):
    rho = dict(f)
    rb = ZERO
    for r, lam in mult.items():
        g, b, kind = rows[r]
        if kind == "le" and lam < 0:
            raise Reject("a negative multiplier on an inequality row")
        for v, x in g.items():
            rho[v] = rho.get(v, ZERO) + lam * x
        rb = rb + lam * b
    return rho, rb


# ---------------------------------------------------------------- the check

def check(export_bytes, query_obj, cert):
    try:
        return _check(export_bytes, query_obj, cert)
    except Reject as e:
        return "REJECT", str(e)
    except (ValueError, KeyError, TypeError, IndexError) as e:
        return "REJECT", "malformed: %s" % e


def _check(export_bytes, query_obj, cert):
    net = parse_export(export_bytes)
    if cert.get("format") != "rv-cert/1":
        raise Reject("format")
    if cert.get("network_sha256") != hashlib.sha256(export_bytes).hexdigest():
        raise Reject("network hash differs from the certificate's")
    if query_obj.get("network_sha256") != net.sha256:
        raise Reject("network hash differs from the query's")
    if cert.get("query") != query_obj:
        raise Reject("the certificate's query differs from the query")
    want = {"WV": "WV-A", "RV": "RV-A"}.get(net.cls)
    if cert.get("verifier") != want:
        raise Reject("verifier does not match the network's class")
    Qy = parse_query(query_obj, net)
    lo, hi, label = Qy.lo, Qy.hi, Qy.label
    v = cert.get("verdict")
    if v == "REFUSED":
        return "NO-CLAIM", cert.get("refusal", {}).get("kind", "")
    if v == "REFUTED":
        y = [Q(s) for s in cert["witness"]]
        if len(y) != net.n or not all(lo[i] <= y[i] <= hi[i] for i in range(net.n)):
            raise Reject("witness outside the box")
        if _correct(net, _fwd(net, y), label):
            raise Reject("witness classified correctly")
        return "ACCEPT", "witness"
    if v != "CERTIFIED":
        raise Reject("unknown verdict")
    nodes = cert["nodes"]
    rb = cert["root_bounds"]
    if not nodes or nodes[0].get("parent") is not None or nodes[0].get("case") is not None:
        raise Reject("bad root")
    seen_child = {}
    for i, nd in enumerate(nodes):
        if nd.get("id") != i:
            raise Reject("ids out of order")
        kind = nd.get("kind")
        if kind == "branch":
            if "children" not in nd or not nd["children"]:
                raise Reject("branch without children")
            for c in nd["children"]:
                if not (isinstance(c, int) and i < c < len(nodes)) or c in seen_child:
                    raise Reject("bad child id")
                seen_child[c] = i
        elif kind in ("covered", "infeasible"):
            if "unit" in nd or "children" in nd:
                raise Reject("leaf with unit or children")
        else:
            raise Reject("unknown node kind")
    for i in range(1, len(nodes)):
        if seen_child.get(i) != nodes[i].get("parent"):
            raise Reject("node %d is not its parent's child" % i)

    def splits_of(i):
        path = []
        while nodes[i]["parent"] is not None:
            p = nodes[i]["parent"]
            path.append((nodes[p]["unit"], nodes[i]["case"], p))
            i = p
        return list(reversed(path))

    if net.cls == "WV":
        X, E = _expansion(net)
        st0, rng0, _a, _b, _c = _wv_states(net, lo, hi, X, E, [])
        if [[Q(a), Q(b)] for a, b in rb] != [[a, b] for a, b in rng0]:
            raise Reject("root bounds differ")
        cache = {}

        def node_state(i):
            if i not in cache:
                cache[i] = _wv_states(net, lo, hi, X, E, [(k, c) for k, c, _p in splits_of(i)])
            return cache[i]

        for i, nd in enumerate(nodes):
            state, _rng, vl, vu, dec = node_state(i)
            if nd["kind"] == "branch":
                k = nd["unit"]
                if net.units[k].act not in ("G", "S") or dec[k] or not all(dec[g] for g in net.supp[k]):
                    raise Reject("node %d: split unit is not a frontier unit" % i)
                if [nodes[c]["case"] for c in nd["children"]] != list(state[k]):
                    raise Reject("node %d: children do not match the state set" % i)
            elif nd["kind"] == "covered":
                if not _wv_covered(net, label, X, state, vl, vu):
                    raise Reject("node %d: not covered by the interval rule" % i)
            else:
                rows = []
                for k, c, p in splits_of(i):
                    rows.extend(_wv_split_rows(net, E, k, c, node_state(p)[0]))
                mult = _mult(nd["motzkin"]["mult"], len(rows))
                g, R, sig = {}, ZERO, ZERO
                for r, lam in mult.items():
                    if lam < 0:
                        raise Reject("node %d: negative Motzkin multiplier" % i)
                    gr, br, strict = rows[r]
                    for j, x in gr.items():
                        g[j] = g.get(j, ZERO) + lam * x
                    R = R + lam * br
                    if strict:
                        sig = sig + lam
                M = _boxmin(g, lo, hi)
                if not (M > R or (M >= R and sig > 0)):
                    raise Reject("node %d: Motzkin certificate does not prove emptiness" % i)
        return "ACCEPT", "tree of %d nodes" % len(nodes)

    # RV
    L0, U0, _s, _d = _rv_bounds(net, lo, hi, [])
    if [[Q(a), Q(b)] for a, b in rb] != [[a, b] for a, b in zip(L0, U0)]:
        raise Reject("root bounds differ")
    n = net.n
    if net.kind == "logit":
        k = net.out_units[0]
        objs = [{n + 2 * k + 1: ONE if label == 1 else -ONE}]
    else:
        kc = net.out_units[label]
        objs = [{n + 2 * kc + 1: ONE, n + 2 * k + 1: -ONE} for j, k in enumerate(net.out_units) if j != label]
    for i, nd in enumerate(nodes):
        L, U, status, dec = _rv_bounds(net, lo, hi, [(k, c) for k, c, _p in splits_of(i)])
        if nd["kind"] == "branch":
            k = nd["unit"]
            if net.units[k].act not in ("RELU", "HAT") or status[k] != "U" \
                    or not all(dec[g] for g in net.supp[k]):
                raise Reject("node %d: split unit is not a frontier unit" % i)
            met = [p for p, (_aff, lw, up) in enumerate(PIECES[net.units[k].act]) if meets(L[k], U[k], lw, up)]
            if [nodes[c]["case"] for c in nd["children"]] != met:
                raise Reject("node %d: children do not match the pieces met" % i)
            continue
        rows = _rv_rows(net, L, U, status)
        nvar = n + 2 * net.m
        free = range(n, nvar)
        if nd["kind"] == "infeasible":
            mult = _mult(nd["farkas"]["mult"], len(rows))
            rho, R = _combine(rows, mult, {})
            if any(rho.get(v, ZERO) != 0 for v in free):
                raise Reject("node %d: Farkas combination not zero on t, h" % i)
            if not _boxmin({j: rho.get(j, ZERO) for j in range(n)}, lo, hi) > R:
                raise Reject("node %d: Farkas certificate does not prove emptiness" % i)
            continue
        duals = nd["duals"]
        if [d["objective"] for d in duals] != list(range(len(objs))):
            raise Reject("node %d: one dual per objective, in order" % i)
        for d, f in zip(duals, objs):
            mult = _mult(d["mult"], len(rows))
            rho, R = _combine(rows, mult, f)
            if any(rho.get(v, ZERO) != 0 for v in free):
                raise Reject("node %d: dual not feasible on t, h" % i)
            beta = _boxmin({j: rho.get(j, ZERO) for j in range(n)}, lo, hi) - R
            if not beta > 0:
                raise Reject("node %d: weak-duality bound not > 0" % i)
    return "ACCEPT", "tree of %d nodes" % len(nodes)
