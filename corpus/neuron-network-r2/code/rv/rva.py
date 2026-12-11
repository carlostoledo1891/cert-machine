"""RV-A: verifier A for piecewise-linear units RELU and HAT (DEV-PROTOCOL-R2 4.3; CERT-FORMAT.md section 8).

Depth-first, complete branch and bound over the pieces of frontier units. At each node, interval propagation (with the
node's splits), then one exact LP per objective over the node's relaxation (phase 1 once per node, then the objectives in turn from the
previous optimal basis; version 2, 2026-12-11, after the timing smoke) (triangle for ReLU, the protocol's
constraints for HAT). Covered leaves carry one dual certificate per objective, infeasible leaves a Farkas certificate,
both over the full row list of CERT-FORMAT.md 8.4. Exact rationals only (flint fmpq); no float.

Solving: the t and h variables of the decided units are eliminated by substitution (each has its defining equality),
and the piece rows of units fixed by the interval rule (implied by the other rows, CERT-FORMAT.md 8.4 note) are left
out; the LP solved has the box variables y, the h of each undecided unit, and the remaining inequality rows. The
multipliers of the eliminated equalities are then recovered exactly so that the certificate holds for the full list.
"""

from flint import fmpq, fmpq_mat

import lpexact
from forward import forward, correct
from qnum import ZERO, ONE
from units import PIECES, meets, contains, phi
from wva import Refused

HALF = fmpq(1, 2)


def _piece_interval(act, p):
    _aff, lower, upper = PIECES[act][p]
    return (None if lower is None else lower[0]), (None if upper is None else upper[0])


def rv_bounds(net, Qy, fixed, ay):
    """Interval propagation at a node (CERT-FORMAT.md 8.2). fixed: dict unit -> piece.
    Returns (L, U, status, hl, hu): status[k] is 'LIN', ('F', p) or 'U'."""
    m = net.m
    L = [None] * m
    U = [None] * m
    status = [None] * m
    hl = [ZERO] * m
    hu = [ZERO] * m
    hmid = [ZERO] * m
    hrad = [ZERO] * m
    for li, lev in enumerate(net.levels):
        hm = fmpq_mat(m, 1, hmid)
        hr = fmpq_mat(m, 1, hrad)
        vmid = (lev.V * hm + lev.c).entries()
        vrad = (lev.absV * hr).entries()
        amid, arad = ay[li]
        for pos, k in enumerate(lev.idx):
            act = net.units[k].act
            lo_k = amid[pos] - arad[pos] + vmid[pos] - vrad[pos]
            up_k = amid[pos] + arad[pos] + vmid[pos] + vrad[pos]
            L[k], U[k] = lo_k, up_k
            if act == "LINEAR":
                st = "LIN"
                a, b = lo_k, up_k
            else:
                if k in fixed:
                    st = ("F", fixed[k])
                elif act == "RELU":
                    st = ("F", 1) if lo_k >= 0 else (("F", 0) if up_k <= 0 else "U")
                else:
                    st = "U"
                    for p, (_aff, lw, upb) in enumerate(PIECES[act]):
                        if contains(lo_k, up_k, lw, upb):
                            st = ("F", p)
                            break
                if st == "U":
                    if act == "RELU":
                        a, b = ZERO, up_k
                    else:
                        c = lo_k if lo_k > HALF else HALF
                        c = c if c < up_k else up_k
                        pl, pu = phi(lo_k), phi(up_k)
                        a, b = (pl if pl < pu else pu), phi(c)
                else:
                    p = st[1]
                    plo, pup = _piece_interval(act, p)
                    l2 = lo_k if (plo is None or lo_k > plo) else plo
                    u2 = up_k if (pup is None or up_k < pup) else pup
                    if l2 > u2:
                        raise Refused("control", "a fixed piece does not meet the unit's range")
                    (slope, icpt), _lw, _up = PIECES[act][p]
                    e1, e2 = slope * l2 + icpt, slope * u2 + icpt
                    a, b = (e1, e2) if e1 <= e2 else (e2, e1)
            status[k] = st
            hl[k], hu[k] = a, b
            hmid[k] = (a + b) * HALF
            hrad[k] = (b - a) * HALF
    return L, U, status, hl, hu


def unit_rows(act, st, Lk, Uk):
    """The rows of one unit after its D row (CERT-FORMAT.md 8.4), as a list of (kind, ct, ch, b):
    kind 'piece' (an inequality of a fixed piece), 'H' (the h equality), 'relax' (an inequality of an undecided unit).
    Each row reads ct*t_k + ch*h_k (<= or =) b."""
    rows = []
    if st == "LIN":
        rows.append(("H", -ONE, ONE, ZERO))
        return rows
    if st != "U":
        p = st[1]
        (slope, icpt), lower, upper = PIECES[act][p]
        if lower is not None:
            rows.append(("piece", -ONE, ZERO, -lower[0]))
        if upper is not None:
            rows.append(("piece", ONE, ZERO, upper[0]))
        rows.append(("H", -slope, ONE, icpt))
        return rows
    Lv, Uv = Lk, Uk
    if act == "RELU":
        s = Uv / (Uv - Lv)
        rows.append(("relax", ZERO, -ONE, ZERO))
        rows.append(("relax", ONE, -ONE, ZERO))
        rows.append(("relax", -s, ONE, -s * Lv))
        return rows
    rows.append(("relax", ZERO, -ONE, ZERO))
    rows.append(("relax", ZERO, ONE, ONE))
    if Lv >= 0:
        rows.append(("relax", fmpq(-2), ONE, ZERO))
    else:
        s1 = 2 * Uv / (Uv - Lv)
        rows.append(("relax", -s1, ONE, -s1 * Lv))
    if Uv <= 1:
        rows.append(("relax", fmpq(2), ONE, fmpq(2)))
    else:
        s2 = 2 * (1 - Lv) / (Uv - Lv)
        rows.append(("relax", s2, ONE, s2 * Uv))
    if Lv >= 0 and Uv <= 1:
        mu = (phi(Uv) - phi(Lv)) / (Uv - Lv)
        rows.append(("relax", mu, -ONE, mu * Lv - phi(Lv)))
    return rows


def objectives(net, label):
    """List of dicts unit -> coefficient on h (CERT-FORMAT.md 8.5)."""
    if net.kind == "logit":
        k = net.out_units[0]
        return [{k: ONE if label == 1 else -ONE}]
    kc = net.out_units[label]
    return [{kc: ONE, k: -ONE} for j, k in enumerate(net.out_units) if j != label]


class NodeLP:
    """The node's rows (full list numbering), and the reduced LP actually solved."""
    pass


def build_node_lp(net, Qy, L, U, status, fixed):
    n, m = net.n, net.m
    und = [k for k in range(m) if status[k] == "U"]
    ucol = {k: n + i for i, k in enumerate(und)}
    nu = len(und)
    nb = n + nu
    # full row numbering and the kept inequality rows
    urows = []       # per unit: list of (kind, ct, ch, b)
    offset = []      # per unit: global number of its D row
    kept = []        # (unit, global row number, ct, ch, b)
    nrow = 0
    for k, u in enumerate(net.units):
        rs = unit_rows(u.act, status[k], L[k], U[k])
        urows.append(rs)
        offset.append(nrow)
        for j, (kind, ct, ch, b) in enumerate(rs):
            gr = nrow + 1 + j
            if kind == "relax" or (kind == "piece" and k in fixed):
                kept.append((k, gr, ct, ch, b))
        nrow += 1 + len(rs)
    # expressions of t_k and h_k over the base variables, level by level
    Ty, Th, Tc = [None] * m, [None] * m, [None] * m
    Hy, Hh, Hc = [None] * m, [None] * m, [None] * m
    lev_H = []  # per level: (Hy mat, Hh mat, Hc mat)
    need = set(k for k, _g, _a, _b, _c in kept)
    for o in objectives(net, Qy.label):
        need |= set(o)
    for li, lev in enumerate(net.levels):
        r = len(lev.idx)
        ty = lev.A
        th = fmpq_mat(r, nu)
        tc = lev.c
        for lj in range(li):
            blk = _vblock(net, li, lj)
            if blk is None:
                continue
            hy, hh, hc = lev_H[lj]
            ty = ty + blk * hy
            th = th + blk * hh
            tc = tc + blk * hc
        slopes, icpts = [], []
        E = fmpq_mat(r, nu)
        for pos, k in enumerate(lev.idx):
            st = status[k]
            if st == "LIN":
                slopes.append(ONE)
                icpts.append(ZERO)
            elif st == "U":
                slopes.append(ZERO)
                icpts.append(ZERO)
                E[pos, ucol[k] - n] = ONE
            else:
                (sl, ic), _lw, _up = PIECES[net.units[k].act][st[1]]
                slopes.append(sl)
                icpts.append(ic)
        D = fmpq_mat(r, r, [slopes[i] if i == j else ZERO for i in range(r) for j in range(r)])
        hy = D * ty
        hh = D * th + E
        hc = D * tc + fmpq_mat(r, 1, icpts)
        lev_H.append((hy, hh, hc))
        if any(k in need for k in lev.idx):
            tyl, thl, tcl = ty.tolist(), th.tolist(), tc.entries()
            hyl, hhl, hcl = hy.tolist(), hh.tolist(), hc.entries()
            for pos, k in enumerate(lev.idx):
                if k in need:
                    Ty[k], Th[k], Tc[k] = tyl[pos], thl[pos], tcl[pos]
                    Hy[k], Hh[k], Hc[k] = hyl[pos], hhl[pos], hcl[pos]
    flat = []
    b = []
    for k, _gr, ct, ch, rhs in kept:
        flat.extend([ct * a + ch * c for a, c in zip(Ty[k], Hy[k])])
        flat.extend([ct * a + ch * c for a, c in zip(Th[k], Hh[k])])
        b.append(rhs - ct * Tc[k] - ch * Hc[k])
    lp = NodeLP()
    lp.G = fmpq_mat(len(kept), nb, flat)
    lp.b = b
    lp.lo = list(Qy.lo) + [None] * nu
    lp.up = list(Qy.hi) + [None] * nu
    lp.kept, lp.urows, lp.offset, lp.nrow, lp.und, lp.ucol = kept, urows, offset, nrow, und, ucol
    lp.objs = []
    for o in objectives(net, Qy.label):
        cy = [ZERO] * n
        chh = [ZERO] * nu
        c0 = ZERO
        for k, w in o.items():
            cy = [a + w * c for a, c in zip(cy, Hy[k])]
            chh = [a + w * c for a, c in zip(chh, Hh[k])]
            c0 = c0 + w * Hc[k]
        lp.objs.append((o, cy + chh, c0))
    return lp


def _vblock(net, li, lj):
    """The block of level li's unit weights on level lj's units, cached on the network."""
    cache = net.__dict__.setdefault("_vblk", {})
    key = (li, lj)
    if key not in cache:
        rows_l = net.levels[li].idx
        cols_l = net.levels[lj].idx
        colpos = {k: p for p, k in enumerate(cols_l)}
        flat = [ZERO] * (len(rows_l) * len(cols_l))
        nz = False
        for p, k in enumerate(rows_l):
            for j, w in net.units[k].v:
                if j in colpos:
                    flat[p * len(cols_l) + colpos[j]] = w
                    nz = True
        cache[key] = fmpq_mat(len(rows_l), len(cols_l), flat) if nz else None
    return cache[key]


def recover(net, lp, lam_red, obj):
    """Full-row multipliers (CERT-FORMAT.md 8.6, 8.7) from the reduced LP's multipliers.
    obj: dict unit -> coefficient on h (empty for a Farkas certificate). Returns a sparse list [(row, value)]."""
    m = net.m
    full = {}
    st_ = [ZERO] * m   # sum over the unit's kept rows of lam * ct
    sh_ = [ZERO] * m   # sum over the unit's kept rows of lam * ch
    for (k, gr, ct, ch, _b), lv in zip(lp.kept, lam_red):
        if lv != 0:
            full[gr] = lv
            st_[k] = st_[k] + lv * ct
            sh_[k] = sh_[k] + lv * ch
    acc = [ZERO] * m   # sum over units j reading k of lam_D_j * v_jk
    for k in range(m - 1, -1, -1):
        rs = lp.urows[k]
        hpos = next((j for j, r in enumerate(rs) if r[0] == "H"), None)
        s_h = obj.get(k, ZERO) + sh_[k] - acc[k]
        if hpos is not None:
            _kind, ct, ch, _b = rs[hpos]          # row: ct*t + 1*h = b, with ct = -slope
            lam_h = -s_h                          # ch is 1
            if lam_h != 0:
                full[lp.offset[k] + 1 + hpos] = lam_h
            lam_d = -(st_[k] + lam_h * ct)
        else:
            if s_h != 0:
                raise Refused("control", "dual recovery: an undecided unit's h has a nonzero reduced cost")
            lam_d = -st_[k]
        if lam_d != 0:
            full[lp.offset[k]] = lam_d
            for j, w in net.units[k].v:
                acc[j] = acc[j] + lam_d * w
    return sorted(full.items())


def verify_rv(net, Qy, budget):
    label = Qy.label
    x = Qy.x
    stats = budget.stats
    if not correct(net, forward(net, x), label):
        return {"verdict": "REFUTED", "witness": list(x)}
    ay = []
    for lev in net.levels:
        ay.append(((lev.A * Qy.mid).entries(), (lev.absA * Qy.rad).entries()))
    nodes = []
    root_bounds = None
    stack = [(None, None, {}, 0)]
    while stack:
        parent, case, fixed, depth = stack.pop()
        budget.node()
        nid = len(nodes)
        node = {"id": nid, "parent": parent, "case": case}
        nodes.append(node)
        if parent is not None:
            nodes[parent]["children"].append(nid)
        stats["max_depth"] = max(stats["max_depth"], depth)
        L, U, status, _hl, _hu = rv_bounds(net, Qy, fixed, ay)
        if parent is None:
            root_bounds = [(L[k], U[k]) for k in range(net.m)]
        lp = build_node_lp(net, Qy, L, U, status, fixed)
        duals = []
        verdict = "covered"
        engine = None
        if lp.b:
            engine = lpexact.ExactLP(lp.G, lp.b, lp.lo, lp.up, budget.tick, start_cost=lp.objs[0][1])
            inf = engine.phase1()
            stats["pivots"] += engine.pivots
            if inf is not None:
                stats["lps"] += 1
                node["kind"] = "infeasible"
                node["farkas"] = recover(net, lp, inf.lam, {})
                continue
        for oi, (obj, cvec, c0) in enumerate(lp.objs):
            stats["lps"] += 1
            if engine is None:
                res = lpexact.solve(cvec, lp.G, lp.b, lp.lo, lp.up, budget.tick)
            else:
                res = engine.minimize(cvec)
            stats["pivots"] += res.pivots
            if res.status != "optimal":
                raise Refused("control", "a node LP is unbounded")
            if res.value + c0 > 0:
                duals.append({"objective": oi, "mult": recover(net, lp, res.lam, obj)})
                continue
            ystar = res.x[:net.n]
            if not correct(net, forward(net, ystar), label):
                return {"verdict": "REFUTED", "witness": ystar}
            verdict = "branch"
            break
        if verdict == "infeasible":
            node["kind"] = "infeasible"
            continue
        if verdict == "covered":
            node["kind"] = "covered"
            node["duals"] = duals
            continue
        dec = [False] * net.m
        for k, u in enumerate(net.units):
            dec[k] = all(dec[g] for g in net.supp[k]) if status[k] == "LIN" else status[k] != "U"
        k = next((j for j in range(net.m) if status[j] == "U"), None)
        if k is None:
            raise Refused("control", "every unit decided, minimum <= 0, and the LP point forwards correctly")
        if not all(dec[g] for g in net.supp[k]):
            raise Refused("control", "smallest undecided unit is not a frontier unit")
        node["kind"] = "branch"
        node["unit"] = k
        node["children"] = []
        act = net.units[k].act
        children = []
        for p, (_aff, lw, upb) in enumerate(PIECES[act]):
            if meets(L[k], U[k], lw, upb):
                f2 = dict(fixed)
                f2[k] = p
                children.append((nid, p, f2, depth + 1))
        for ch in reversed(children):
            stack.append(ch)
    return {"verdict": "CERTIFIED", "root_bounds": root_bounds, "nodes": nodes}
