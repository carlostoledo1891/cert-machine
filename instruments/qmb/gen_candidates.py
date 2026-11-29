#!/usr/bin/env python3
"""gen_candidates.py: makes the UNTRUSTED candidates and the ground truth for battery.py (Phase A, small systems).

Runs ONLY in the git-ignored venv instruments/qmb/.venv (numpy, scipy, cvxpy, SCS, Clarabel). It is the
"claimant" side: an open solver proposes Gram blocks, an optional untrusted projection cleans the residual, and the
result is written as qmb-candidate/1 JSON under instruments/qmb/fixtures/. Nothing here is trusted by the checker:
qmbcheck.py and js/qmbcheck.js re-derive everything from the file. The truth files hold an exact-diagonalisation
energy (float, context only) and the ground vector rounded to integers, from which battery.py computes an EXACT
rational Rayleigh quotient, a rigorous upper bound on E0 used by the soundness guard.

usage: instruments/qmb/.venv/bin/python instruments/qmb/gen_candidates.py [names...]
No 6x6 model is built here (Phase A rule).  MIT"""
import itertools
import json
import os
import sys
import time

import numpy as np
import scipy.sparse as sp
import cvxpy as cp

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "fixtures")

# ---------------------------------------------------------------- word algebra (generator's own, string form)
P1 = {("X", "Y"): (1j, "Z"), ("Y", "Z"): (1j, "X"), ("Z", "X"): (1j, "Y"),
      ("Y", "X"): (-1j, "Z"), ("Z", "Y"): (-1j, "X"), ("X", "Z"): (-1j, "Y")}


def wmul(u, v):
    """u, v: dict site->letter. returns (phase, dict)"""
    ph = 1
    out = dict(u)
    for s, b in v.items():
        a = out.get(s)
        if a is None:
            out[s] = b
        elif a == b:
            del out[s]
        else:
            f, c = P1[(a, b)]
            ph *= f
            out[s] = c
    return ph, out


def wkey(w):
    return tuple(sorted(w.items()))


def wtext(w):
    return " ".join("%s%d" % (a, s) for s, a in sorted(w.items())) if w else "I"


def signature(w):
    nx = sum(1 for a in w.values() if a == "X")
    ny = sum(1 for a in w.values() if a == "Y")
    nz = sum(1 for a in w.values() if a == "Z")
    return ((nx + ny) % 2, (ny + nz) % 2)


# ---------------------------------------------------------------- models

def heis_terms(bonds):
    """H = Σ_bonds J/4 Σ_a σ^a σ^a"""
    H = {}
    for (i, j, J) in bonds:
        for a in "XYZ":
            k = wkey({i: a, j: a})
            H[k] = H.get(k, 0) + J / 4.0
    return H


def chain_bonds(n, J2, periodic=True):
    b = []
    for i in range(n if periodic else n - 1):
        b.append((i, (i + 1) % n, 1.0))
    if J2:
        for i in range(n if periodic else n - 2):
            b.append((i, (i + 2) % n, J2))
    return b


def square_bonds(L, J2):
    s = lambda i, j: (i % L) * L + (j % L)
    b = []
    for i in range(L):
        for j in range(L):
            b.append((s(i, j), s(i + 1, j), 1.0))
            b.append((s(i, j), s(i, j + 1), 1.0))
            if J2:
                b.append((s(i, j), s(i + 1, j + 1), J2))
                b.append((s(i, j), s(i + 1, j - 1), J2))
    return b


def chain_basis(n, r, deg3=True, deg4=False, periodic=True):
    words = [{}]
    for i in range(n):
        for a in "XYZ":
            words.append({i: a})
    for i in range(n):
        for j in range(1, r + 1):
            if not periodic and i + j >= n:
                continue
            for a in "XYZ":
                for b in "XYZ":
                    words.append({i: a, (i + j) % n: b})
    for k, on in ((3, deg3), (4, deg4)):
        if not on:
            continue
        for i in range(n if periodic else n - k + 1):
            sites = [(i + t) % n for t in range(k)]
            if len(set(sites)) < k:
                continue
            for letters in itertools.product("XYZ", repeat=k):
                words.append(dict(zip(sites, letters)))
    return dedupe(words)


def square_basis(L, pair_offsets, lshapes=True):
    s = lambda i, j: (i % L) * L + (j % L)
    words = [{}]
    for i in range(L):
        for j in range(L):
            for a in "XYZ":
                words.append({s(i, j): a})
    for i in range(L):
        for j in range(L):
            for (di, dj) in pair_offsets:
                t = s(i + di, j + dj)
                if t == s(i, j):
                    continue
                for a in "XYZ":
                    for b in "XYZ":
                        words.append({s(i, j): a, t: b})
    if lshapes:
        for i in range(L):
            for j in range(L):
                for tri in ([(0, 0), (0, 1), (1, 1)], [(0, 0), (1, 0), (1, 1)]):
                    sites = [s(i + a, j + b) for a, b in tri]
                    if len(set(sites)) < 3:
                        continue
                    for letters in itertools.product("XYZ", repeat=3):
                        words.append(dict(zip(sites, letters)))
    return dedupe(words)


def dedupe(words):
    seen = set()
    out = []
    for w in words:
        k = wkey(w)
        if k not in seen:
            seen.add(k)
            out.append(w)
    return out


# symmetry generators in the checker's format
CYC = {"X": "+Y", "Y": "+Z", "Z": "+X"}            # det +1: unitary
SWAP = {"X": "+Y", "Y": "+X", "Z": "+Z"}           # det −1: antiunitary
FLIPX = {"X": "-X", "Y": "+Y", "Z": "+Z"}          # det −1: antiunitary


def chain_gens(n):
    return [{"sites": [(i + 1) % n for i in range(n)]},
            {"sites": [(-i) % n for i in range(n)]},
            {"letters": CYC}, {"letters": SWAP}, {"letters": FLIPX}]


def square_gens(L):
    s = lambda i, j: (i % L) * L + (j % L)
    tx = [s(i + 1, j) for i in range(L) for j in range(L)]
    ty = [s(i, j + 1) for i in range(L) for j in range(L)]
    rot = [s(j, -i) for i in range(L) for j in range(L)]
    mir = [s(j, i) for i in range(L) for j in range(L)]
    return [{"sites": tx}, {"sites": ty}, {"sites": rot}, {"sites": mir},
            {"letters": CYC}, {"letters": SWAP}, {"letters": FLIPX}]


# ---------------------------------------------------------------- group action (generator's own)

def gapply(g, w, n):
    perm = g.get("sites", list(range(n)))
    lm = g.get("letters", {"X": "+X", "Y": "+Y", "Z": "+Z"})
    sign = 1
    out = {}
    for s, a in w.items():
        t = lm[a]
        sign *= 1 if t[0] == "+" else -1
        out[perm[s]] = t[1]
    return sign, out


def orbits(words, gens, n):
    """word key -> (orbit id, sigma); alive[oid]"""
    seen = {}
    alive = []
    for k0 in words:
        if k0 in seen:
            continue
        oid = len(alive)
        alive.append(True)
        seen[k0] = (oid, 1)
        st = [k0]
        while st:
            k = st.pop()
            sk = seen[k][1]
            for g in gens:
                sg, w2 = gapply(g, dict(k), n)
                k2 = wkey(w2)
                sig = sk * sg
                if k2 not in seen:
                    seen[k2] = (oid, sig)
                    st.append(k2)
                elif seen[k2][1] != sig:
                    alive[oid] = False
    return seen, alive


# ---------------------------------------------------------------- the SOS solve

def solve(H, n, basis, gens=None, solver="SCS", eps=1e-9, max_iters=60000):
    blocks = {}
    for w in basis:
        blocks.setdefault(signature(w), []).append(w)
    blocks = [blocks[k] for k in sorted(blocks)]
    # words touched
    widx = {(): 0}
    trip = []      # per block: rows, cols(vec index), vals
    for B in blocks:
        m = len(B)
        rows, cols, vals = [], [], []
        for a in range(m):
            for b in range(m):
                ph, w = wmul(B[a], B[b])
                k = wkey(w)
                if k not in widx:
                    widx[k] = len(widx)
                rows.append(widx[k])
                cols.append(a + b * m)       # column-major vec
                vals.append(ph)
        trip.append((rows, cols, vals))
    for k in H:
        if k not in widx:
            widx[k] = len(widx)
    nw = len(widx)
    h = np.zeros(nw)
    for k, c in H.items():
        h[widx[k]] = c
    eI = np.zeros(nw)
    eI[0] = 1.0
    P = None
    if gens:
        seen, alive = orbits(list(widx.keys()), gens, n)
        live = sorted({seen[k][0] for k in widx if alive[seen[k][0]]})
        oi = {o: i for i, o in enumerate(live)}
        pr, pc_, pv = [], [], []
        for k, j in widx.items():
            o, sg = seen[k]
            if alive[o]:
                pr.append(oi[o]); pc_.append(j); pv.append(sg)
        P = sp.csr_matrix((pv, (pr, pc_)), shape=(len(live), nw))
    Gs = [cp.Variable((len(B), len(B)), hermitian=True) for B in blocks]
    E = cp.Variable()
    expr = 0
    for (rows, cols, vals), G, B in zip(trip, Gs, blocks):
        A = sp.csr_matrix((np.array(vals, dtype=complex), (rows, cols)), shape=(nw, len(B) ** 2))
        if P is not None:
            A = P @ A
        expr = expr + cp.real(A @ cp.vec(G, order="F"))
    rhs = h - E * eI if P is None else P @ h - E * (P @ eI)
    cons = [expr == rhs] + [G >> 0 for G in Gs]
    prob = cp.Problem(cp.Maximize(E), cons)
    t0 = time.time()
    kw = {"eps_abs": eps, "eps_rel": eps, "max_iters": max_iters} if solver == "SCS" else {}
    prob.solve(solver=solver, **kw)
    dt = time.time() - t0
    Gv = [np.array(G.value) for G in Gs]
    return blocks, Gv, float(E.value), prob.status, dt, nw


def project(H, blocks, Gv):
    """UNTRUSTED clean-up: move every non-identity residual onto the Gram entries that produce its word
    (the constraint map has orthogonal rows, so this is the orthogonal projection onto the affine set)."""
    S = {}
    ent = {}
    for bi, (B, G) in enumerate(zip(blocks, Gv)):
        m = len(B)
        for a in range(m):
            for b in range(m):
                ph, w = wmul(B[a], B[b])
                k = wkey(w)
                S[k] = S.get(k, 0) + ph * G[a, b]
                if k != ():
                    ent.setdefault(k, []).append((bi, a, b, ph))
    out = [G.copy() for G in Gv]
    for k, lst in ent.items():
        rk = H.get(k, 0) - S[k].real
        c = rk / len(lst)
        for bi, a, b, ph in lst:
            out[bi][a, b] += np.conj(ph) * c
    S_I = sum(np.trace(G).real for G in out)
    return out, H.get((), 0) - S_I


# ---------------------------------------------------------------- exact diagonalisation (truth, context only)

def ed(H, n):
    I2 = sp.identity(2, format="csr")
    M = {"X": sp.csr_matrix([[0, 1], [1, 0]], dtype=complex), "Y": sp.csr_matrix([[0, -1j], [1j, 0]]),
         "Z": sp.csr_matrix([[1, 0], [0, -1]], dtype=complex)}
    dim = 1 << n
    Hm = sp.csr_matrix((dim, dim), dtype=complex)
    for k, c in H.items():
        w = dict(k)
        op = sp.identity(1, format="csr", dtype=complex)
        # basis index bit s = state of site s  ->  site 0 is the least significant, so kron from site n-1 down
        for s in range(n - 1, -1, -1):
            op = sp.kron(op, M[w[s]] if s in w else I2, format="csr")
        Hm = Hm + c * op
    vals, vecs = np.linalg.eigh(Hm.toarray())
    v = vecs[:, 0]
    # make it real if possible
    ph = v[np.argmax(abs(v))]
    v = v * (abs(ph) / ph)
    return float(vals[0]), float(vals[1]), v


# ---------------------------------------------------------------- writing

def hstr(H):
    return [[wtext(dict(k)), repr(float(c))] for k, c in sorted(H.items())]


def mat_json(G):
    return [[repr(float(v.real)) for v in row] for row in G], [[repr(float(v.imag)) for v in row] for row in G]


def write_candidate(name, n, H, blocks, Gv, E, gens=None, meta=None):
    out = {"format": "qmb-candidate/1", "n_sites": n, "hamiltonian": hstr(H), "E": repr(float(E)), "blocks": []}
    for B, G in zip(blocks, Gv):
        re, im = mat_json(G)
        out["blocks"].append({"basis": [wtext(w) for w in B], "re": re, "im": im})
    if gens:
        out["symmetry"] = gens
    if meta:
        out["meta"] = meta
    with open(os.path.join(OUT, name + ".json"), "w") as f:
        json.dump(out, f)


MODELS = {
    # name: (n, bonds, basis-builder, gens, ED?)
    "chain6_J0":   (6, lambda: chain_bonds(6, 0.0), lambda: chain_basis(6, 2), True),
    "chain6_J05":  (6, lambda: chain_bonds(6, 0.5), lambda: chain_basis(6, 2), True),
    "chain8_J05":  (8, lambda: chain_bonds(8, 0.5), lambda: chain_basis(8, 2), True),
    "chain8_J1":   (8, lambda: chain_bonds(8, 1.0), lambda: chain_basis(8, 2), True),
    "chain10_J05": (10, lambda: chain_bonds(10, 0.5), lambda: chain_basis(10, 2), True),
    "sq3_J05":     (9, lambda: square_bonds(3, 0.5), lambda: square_basis(3, [(1, 0), (0, 1), (1, 1), (1, -1)], lshapes=False), True),
}


ASYM = {"chain6_J0", "chain6_J05", "sq3_J05"}     # the asymmetric variant is slow for SCS; three models suffice


def main(names):
    os.makedirs(OUT, exist_ok=True)
    lp = os.path.join(OUT, "gen-log.json")
    log = json.load(open(lp)) if os.path.exists(lp) else {}
    for name in names or list(MODELS):
        n, bf, basisf, _ = MODELS[name]
        H = heis_terms(bf())
        basis = basisf()
        gens = square_gens(3) if name.startswith("sq3") else chain_gens(n)
        E0, E1, v = ed(H, n)
        scale = 1 << 24
        vi = [int(round(x.real * scale)) for x in v]
        vim = [int(round(x.imag * scale)) for x in v]
        with open(os.path.join(OUT, name + ".truth.json"), "w") as f:
            json.dump({"n_sites": n, "hamiltonian": hstr(H), "E0_ed_float": E0, "E1_ed_float": E1,
                       "vector_scale": scale, "vector_re": vi, "vector_im": vim}, f)
        rec = {"n": n, "basis": len(basis), "E0_ed": E0}
        # (a) word-by-word SOS, raw and projected
        blocks, Gv, E, st, dt, nw = solve(H, n, basis)
        rec.update({"blocks": [len(b) for b in blocks], "words": nw, "E_scs": E, "status": st, "solve_s": round(dt, 2)})
        write_candidate(name + ".raw", n, H, blocks, Gv, E, meta={"solver": "SCS", "status": st})
        Gp, Ep = project(H, blocks, Gv)
        write_candidate(name + ".proj", n, H, blocks, Gp, Ep, meta={"solver": "SCS+projection", "status": st})
        rec["E_proj"] = Ep
        # (b) symmetry-reduced SOS: equalities only on orbit sums; the checker must average
        blocks2, Gv2, E2, st2, dt2, nw2 = solve(H, n, basis, gens=gens)
        write_candidate(name + ".sym", n, H, blocks2, Gv2, E2, gens=gens, meta={"solver": "SCS orbit-reduced", "status": st2})
        rec.update({"E_scs_sym": E2, "status_sym": st2, "solve_sym_s": round(dt2, 2)})
        # (c) an asymmetric certificate: solved word by word for H' = H + c(X0X1 − Y0Y1), whose orbit sums equal H's;
        #     written against the TRUE H with the generators: only the group average makes it a certificate for H
        if name not in ASYM:
            log[name] = rec
            print(name, json.dumps(rec), flush=True)
            with open(lp, "w") as f:
                json.dump(log, f, indent=1, sort_keys=True)
            continue
        Ha = dict(H)
        for k, c in ((wkey({0: "X", 1: "X"}), 0.05), (wkey({0: "Y", 1: "Y"}), -0.05)):
            Ha[k] = Ha.get(k, 0) + c
        blocks3, Gv3, E3, st3, dt3, _ = solve(Ha, n, basis, eps=1e-8, max_iters=40000)
        write_candidate(name + ".asym", n, H, blocks3, Gv3, E3, gens=gens, meta={"solver": "SCS for H+0.05(X0X1-Y0Y1)", "status": st3})
        rec.update({"E_scs_asym": E3, "status_asym": st3})
        log[name] = rec
        print(name, json.dumps(rec), flush=True)
        with open(lp, "w") as f:
            json.dump(log, f, indent=1, sort_keys=True)


if __name__ == "__main__":
    main(sys.argv[1:])
