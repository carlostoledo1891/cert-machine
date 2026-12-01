#!/usr/bin/env python3
"""gen_tblock.py: UNTRUSTED translation-covariant candidates (tblocks) for the Phase B battery, small lattices only.

Runs in the git-ignored venv. For each model the open solver (cvxpy + SCS) works directly in momentum space: one
Hermitian PSD block D_k per momentum and sign signature, C(d) = (1/|T|) Σ_k conj(χ_k(d)) D_k, equalities only on the
alive orbit sums of the full symmetry group (translations x point group x signed letter permutations). The candidate
carries C(d) as decimal strings, the generators, and min eig(D_k) as untrusted lambda hints. Truth files as in
gen_candidates.py (ED vector rounded to integers; N = 16 by sparse Lanczos).

usage: instruments/qmb/.venv/bin/python instruments/qmb/gen_tblock.py [names...]
No 6x6 model is built here.  MIT"""
import cmath
import json
import os
import sys
import time

import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla
import cvxpy as cp

import gen_candidates as G

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "fixtures")


def tr_perm_1d(n):
    return [[(i + 1) % n for i in range(n)]], [n]


def tr_perm_2d(L):
    s = lambda i, j: (i % L) * L + (j % L)
    tx = [s(i + 1, j) for i in range(L) for j in range(L)]
    ty = [s(i, j + 1) for i in range(L) for j in range(L)]
    return [tx, ty], [L, L]


def perm_power(p, k):
    n = len(p)
    q = list(range(n))
    for _ in range(k):
        q = [p[q[s]] for s in range(n)]
    return q


def apply_perm(perm, w):
    return {perm[s]: a for s, a in w.items()}


def offsets_of(orders):
    L1 = orders[0]
    L2 = orders[1] if len(orders) > 1 else 1
    return [(d1, d2) for d1 in range(L1) for d2 in range(L2)], L1, L2


SOLVER = "SCS"


def solve_model(name, n, H, basis, trs, orders, gens, eps=1e-9, max_iters=60000):
    offs, L1, L2 = offsets_of(orders)
    T = len(offs)
    perms = {}
    for (d1, d2) in offs:
        p = perm_power(trs[0], d1)
        if len(trs) > 1:
            p2 = perm_power(trs[1], d2)
            p = [p2[p[s]] for s in range(n)]
        perms[(d1, d2)] = p
    seen = set()
    types = {}
    for w in basis:
        k = G.wkey(w)
        if k in seen:
            continue
        orb = {G.wkey(apply_perm(perms[d], w)) for d in offs}
        seen |= orb
        types.setdefault(G.signature(w), []).append(dict(min(orb)))
    sigs = sorted(types)
    widx = {(): 0}
    trip = {}
    for sg in sigs:
        ty = types[sg]
        t = len(ty)
        rows = []
        for d in offs:
            sh = [apply_perm(perms[d], mm) for mm in ty]
            for a in range(t):
                for b in range(t):
                    ph, w = G.wmul(ty[a], sh[b])
                    k = G.wkey(w)
                    if k not in widx:
                        widx[k] = len(widx)
                    rows.append((widx[k], a, b, d, ph))
        trip[sg] = rows
    for k in H:
        if k not in widx:
            widx[k] = len(widx)
    seenorb, alive = G.orbits(list(widx.keys()), gens, n)
    live = sorted({seenorb[k][0] for k in widx if alive[seenorb[k][0]]})
    oi = {o: i for i, o in enumerate(live)}
    m = len(live)
    # P: word -> orbit row with sign
    pr, pc_, pv = [], [], []
    for k, j in widx.items():
        o, s = seenorb[k]
        if alive[o]:
            pr.append(oi[o]); pc_.append(j); pv.append(s)
    P = sp.csr_matrix((pv, (pr, pc_)), shape=(m, len(widx)))
    h = np.zeros(len(widx))
    for k, c in H.items():
        h[widx[k]] = c
    eI = np.zeros(len(widx)); eI[0] = 1.0
    chi = {(k, d): cmath.exp(2j * cmath.pi * (k[0] * d[0] / L1 + k[1] * d[1] / L2)) for k in offs for d in offs}
    expr = 0
    Ds = {}
    cons = []
    for sg in sigs:
        t = len(types[sg])
        for kk in offs:
            D = cp.Variable((t, t), hermitian=True)
            Ds[(sg, kk)] = D
            r_, c_, v_ = [], [], []
            for (wi, a, b, d, ph) in trip[sg]:
                r_.append(wi); c_.append(a + b * t); v_.append(ph * np.conj(chi[(kk, d)]))
            A = sp.csr_matrix((np.array(v_, dtype=complex), (r_, c_)), shape=(len(widx), t * t))
            expr = expr + cp.real((P @ A) @ cp.vec(D, order="F"))
            cons.append(D >> 0)
    E = cp.Variable()
    cons.append(expr == P @ h - E * (P @ eI))
    prob = cp.Problem(cp.Maximize(E), cons)
    t0 = time.time()
    if SOLVER == "CLARABEL":
        prob.solve(solver="CLARABEL")
    else:
        prob.solve(solver="SCS", eps_abs=eps, eps_rel=eps, max_iters=max_iters)
    dt = time.time() - t0
    # C(d) = (1/|T|) Σ_k conj(χ_k(d)) D_k
    tbl = []
    for sg in sigs:
        t = len(types[sg])
        Dv = {kk: np.array(Ds[(sg, kk)].value) for kk in offs}
        C = {}
        for d in offs:
            M = sum(np.conj(chi[(kk, d)]) * Dv[kk] for kk in offs) / T
            C["%d,%d" % d] = {"re": [[repr(float(v.real)) for v in row] for row in M],
                              "im": [[repr(float(v.imag)) for v in row] for row in M]}
        hints = {"%d,%d" % kk: repr(float(np.linalg.eigvalsh(Dv[kk])[0])) for kk in offs}
        tr = [{"sites": trs[0], "order": orders[0]}] + ([{"sites": trs[1], "order": orders[1]}] if len(trs) > 1 else [])
        tbl.append({"types": [G.wtext(w) for w in types[sg]], "translations": tr, "C": C, "lambda_hints": hints})
    info = {"m_orbits": m, "words": len(widx), "types": [len(types[sg]) for sg in sigs], "momenta": T,
            "status": prob.status, "solve_s": round(dt, 2), "E_scs": float(E.value)}
    return tbl, float(E.value), info


def ed_sparse(H, n):
    I2 = sp.identity(2, format="csr", dtype=complex)
    M = {"X": sp.csr_matrix(np.array([[0, 1], [1, 0]], dtype=complex)), "Y": sp.csr_matrix(np.array([[0, -1j], [1j, 0]])),
         "Z": sp.csr_matrix(np.array([[1, 0], [0, -1]], dtype=complex))}
    dim = 1 << n
    Hm = sp.csr_matrix((dim, dim), dtype=complex)
    for k, c in H.items():
        w = dict(k)
        op = sp.identity(1, format="csr", dtype=complex)
        for s in range(n - 1, -1, -1):
            op = sp.kron(op, M[w[s]] if s in w else I2, format="csr")
        Hm = Hm + c * op
    vals, vecs = spla.eigsh(Hm.real.astype(float), k=1, which="SA", tol=1e-14)
    return float(vals[0]), vecs[:, 0]


def square_basis4(L):
    return G.square_basis(L, [(1, 0), (0, 1), (1, 1), (1, -1)], lshapes=True)


MODELS = {
    "tb_chain6_J05": (6, lambda: G.chain_bonds(6, 0.5), lambda: G.chain_basis(6, 2), "1d"),
    "tb_chain6_J0": (6, lambda: G.chain_bonds(6, 0.0), lambda: G.chain_basis(6, 2), "1d"),
    "tb_sq3_J05": (9, lambda: G.square_bonds(3, 0.5), lambda: G.square_basis(3, [(1, 0), (0, 1), (1, 1), (1, -1)], lshapes=False), "2d"),
    "tb_sq4_J05": (16, lambda: G.square_bonds(4, 0.5), lambda: square_basis4(4), "2d"),
    "tb_sq4_J0": (16, lambda: G.square_bonds(4, 0.0), lambda: square_basis4(4), "2d"),
}


def main(names):
    os.makedirs(OUT, exist_ok=True)
    lp = os.path.join(OUT, "gen-tblock-log.json")
    log = json.load(open(lp)) if os.path.exists(lp) else {}
    for name in names or list(MODELS):
        n, bf, basisf, kind = MODELS[name]
        H = G.heis_terms(bf())
        basis = basisf()
        if kind == "1d":
            trs, orders = tr_perm_1d(n)
            gens = G.chain_gens(n)
        else:
            L = int(round(n ** 0.5))
            trs, orders = tr_perm_2d(L)
            gens = G.square_gens(L)
        truth_path = os.path.join(OUT, name + ".truth.json")
        if n <= 10:
            E0, _, v = G.ed(H, n)
        else:
            E0, v = ed_sparse(H, n)
            v = v.astype(complex)
        scale = 1 << 24
        with open(truth_path, "w") as f:
            json.dump({"n_sites": n, "hamiltonian": G.hstr(H), "E0_ed_float": E0, "vector_scale": scale,
                       "vector_re": [int(round(x.real * scale)) for x in v], "vector_im": [int(round(x.imag * scale)) for x in v]}, f)
        global SOLVER
        SOLVER = "CLARABEL" if name.startswith("tb_sq") else "SCS"   # interior point where the blocks are small
        tbl, E, info = solve_model(name, n, H, basis, trs, orders, gens)
        info["solver"] = SOLVER
        cand = {"format": "qmb-candidate/1", "n_sites": n, "hamiltonian": G.hstr(H), "E": repr(E), "blocks": [],
                "tblocks": tbl, "symmetry": gens, "meta": {"solver": SOLVER + " momentum blocks", "status": info["status"]}}
        with open(os.path.join(OUT, name + ".json"), "w") as f:
            json.dump(cand, f)
        info.update({"n": n, "E0_ed": E0, "basis": len(basis)})
        log[name] = info
        print(name, json.dumps(info), flush=True)
        with open(lp, "w") as f:
            json.dump(log, f, indent=1, sort_keys=True)


if __name__ == "__main__":
    main(sys.argv[1:])
