#!/usr/bin/env python3
"""gen_6x6.py: the UNTRUSTED candidate generator for one row of Table 11 (L = 6), SCS through its own API.

The relaxation is ours (PREREG §5, AMENDMENTS A1): the deduplicated Section IV.4 basis (instruments/qmb/step0_model.py),
sign signatures, translation-covariant Gram blocks C(d) over Z_6 x Z_6, the full symmetry group (translations x D4 x
signed letter permutations) imposed on C (a symmetric certificate exists at the optimum: average any certificate over
the group), and PSD imposed only on the momentum blocks D_k of one momentum per D4-orbit (the others are unitarily
equivalent, or complex conjugate, for a symmetric C). Equalities: the group-averaged residual vanishes orbit by orbit
(the checker's path "avg": S' = |T|·Re X). Each free parameter feeds exactly one orbit equation, so after the solve an
exact-in-floats projection onto the equalities is a diagonal rescaling. The output is a qmb-candidate/1 file with four
tblocks (all 36 offsets), the generators, and untrusted λ hints (min eig of every D_k).

Nothing here is trusted: qmbcheck.py and js/qmbcheck.js decide. Runs in the venv (numpy, scipy, scs).
usage: .venv/bin/python instruments/qmb/gen_6x6.py [--L 6] --J2 0.5 --out fixtures/sq6_J05.json [--eps 1e-8] [--time 36000]
       [--max-iters N] [--solver indirect|qdldl|accelerate] [--build-only]
MIT"""
import json
import math
import os
import resource
import sys
import time

import numpy as np
import scipy.sparse as sp

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import qmbcheck as Q  # noqa: E402  (bitmask words and generators; the generator may share code with the checker)

L = int(sys.argv[sys.argv.index("--L") + 1]) if "--L" in sys.argv else 6
N = L * L
sys.argv_saved = list(sys.argv)
sys.argv = [sys.argv[0], "--L", str(L)]
import step0_model as S0  # noqa: E402
sys.argv = sys.argv_saved


def arg(name, default=None, cast=str):
    a = sys.argv
    return cast(a[a.index(name) + 1]) if name in a else default


def log(*x):
    print(time.strftime("%H:%M:%S"), "rss=%.2fGB" % (resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 2 ** 30), *x, flush=True)


def site(i, j):
    return (i % L) * L + (j % L)


def to_bits(w):
    x = z = 0
    for s, a in w:
        bx, bz = Q.LETTER_BITS[a]
        x |= bx << s
        z |= bz << s
    return x, z


def wtext(x, z):
    out = []
    for s in range(N):
        b = ((x >> s) & 1, (z >> s) & 1)
        if b != (0, 0):
            out.append("%s%d" % (Q.BITS_LETTER[b], s))
    return " ".join(out) if out else "I"


def main():
    J2 = arg("--J2", "0.5")
    out = arg("--out")
    eps = arg("--eps", 1e-8, float)
    tlim = arg("--time", 36000.0, float)
    max_iters = arg("--max-iters", 10 ** 7, int)
    which = arg("--solver", "indirect")
    t0 = time.time()
    # ---------------------------------------------------------------- Hamiltonian
    J2f = float(J2)
    H = {}
    hterms = []
    for i in range(L):
        for j in range(L):
            for (di, dj, J) in ((1, 0, "0.25"), (0, 1, "0.25"), (1, 1, None), (1, -1, None)):
                c = J if J is not None else repr(J2f / 4)
                s1, s2 = site(i, j), site(i + di, j + dj)
                for a in "XYZ":
                    w = to_bits([(min(s1, s2), a), (max(s1, s2), a)])
                    H[w] = H.get(w, 0.0) + float(c)
    for w, c in sorted(H.items()):
        hterms.append([wtext(*w), repr(c)])
    # ---------------------------------------------------------------- generators, translations
    tx = [site(i + 1, j) for i in range(L) for j in range(L)]
    ty = [site(i, j + 1) for i in range(L) for j in range(L)]
    rot = [site(j, -i) for i in range(L) for j in range(L)]
    mir = [site(j, i) for i in range(L) for j in range(L)]
    CYC = {"X": "+Y", "Y": "+Z", "Z": "+X"}
    SWAP = {"X": "+Y", "Y": "+X", "Z": "+Z"}
    FLIPX = {"X": "-X", "Y": "+Y", "Z": "+Z"}
    gens_spec = [{"sites": tx}, {"sites": ty}, {"sites": rot}, {"sites": mir},
                 {"letters": CYC}, {"letters": SWAP}, {"letters": FLIPX}]
    gens = [Q.Gen(g, N, k) for k, g in enumerate(gens_spec)]
    pgens = gens[2:]                     # the point and letter generators; translations act trivially on C(d)
    offs = [(d1, d2) for d1 in range(L) for d2 in range(L)]
    oidx = {d: k for k, d in enumerate(offs)}
    perm = {}
    for (d1, d2) in offs:
        perm[(d1, d2)] = [site(i + d1, j + d2) for i in range(L) for j in range(L)]
    T = Q.TGroup(perm.values(), N)
    d_of_to0 = {}                        # site s -> the offset d with T^d(s) = 0
    for s in range(N):
        i, j = divmod(s, L)
        d_of_to0[s] = ((-i) % L, (-j) % L)

    def tcanon_with_offset(x, z):
        """(canonical word, offset u) with T^u(canonical) = word"""
        best, bu = None, None
        m = x | z
        while m:
            low = m & -m
            s = low.bit_length() - 1
            m ^= low
            d = d_of_to0[s]
            c = Q.perm_apply_word(perm[d], x, z)
            if best is None or c < best:
                best, bu = c, ((-d[0]) % L, (-d[1]) % L)
        if best is None:
            return (0, 0), (0, 0)
        return best, bu

    # point part of a generator acting on offsets: g T^u g^-1 = T^{P u}
    def pmap(g, d):
        s = g.perm[site(d[0], d[1])]
        return divmod(s, L)
    # ---------------------------------------------------------------- basis, types
    B = S0.basis()
    types = {}
    for w in B:
        xz = to_bits(w)
        c, _ = tcanon_with_offset(*xz)
        sg = S0.signature(w)
        types.setdefault(sg, set()).add(c)
    sigs = sorted(types)
    types = {sg: sorted(types[sg]) for sg in sigs}
    tindex = {sg: {m: a for a, m in enumerate(types[sg])} for sg in sigs}
    tsz = {sg: len(types[sg]) for sg in sigs}
    log("basis", len(B), "types", tsz)
    # each generator on each type: g(m_a) = sign · T^{w_a} m_{πa}
    gact = []
    for g in pgens:
        act = {}
        for sg in sigs:
            for a, m in enumerate(types[sg]):
                nx, nz, sgn = g.apply(*m)
                c, u = tcanon_with_offset(nx, nz)
                sg2 = sig_of(c)
                act[(sg, a)] = (sg2, tindex[sg2][c], u, sgn)
        gact.append((g, act))
    # ---------------------------------------------------------------- parameter classes of triples (sig, a, b, d)
    # symmetric C:  C_{πa πb}(P d + w_b − w_a) = s_a s_b κ_g(C_ab(d));  Hermitian: C_ba(−d) = conj C_ab(d)
    cls = {}                              # triple -> (class id, f, conj)
    allowed = []                          # per class: set of allowed parts {"re","im"}
    nclass = 0
    for sg in sigs:
        t = tsz[sg]
        for a in range(t):
            for b in range(t):
                for d in offs:
                    t0_ = (sg, a, b, d)
                    if t0_ in cls:
                        continue
                    cid = nclass
                    nclass += 1
                    ok_re, ok_im = True, True
                    cls[t0_] = (cid, 1, False)
                    st = [t0_]
                    while st:
                        tr = st.pop()
                        _, f, kc = cls[tr]
                        s_, aa, bb, dd = tr
                        imgs = []
                        for g, act in gact:
                            (s2, a2, wa, sa) = act[(s_, aa)]
                            (_, b2, wb, sb) = act[(s_, bb)]
                            pd = pmap(g, dd)
                            d2 = ((pd[0] + wb[0] - wa[0]) % L, (pd[1] + wb[1] - wa[1]) % L)
                            imgs.append(((s2, a2, b2, d2), sa * sb, g.antiunitary))
                        imgs.append(((s_, bb, aa, ((-dd[0]) % L, (-dd[1]) % L)), 1, True))
                        for t2, fg, kg in imgs:
                            nf, nk = f * fg, kc ^ kg
                            got = cls.get(t2)
                            if got is None:
                                cls[t2] = (cid, nf, nk)
                                st.append(t2)
                            else:
                                _, f2, k2 = got
                                # f2·κ2(z) = nf·κn(z)
                                if k2 == nk:
                                    if f2 != nf:
                                        ok_re = ok_im = False
                                else:
                                    # z = (f2·nf)·conj(z): +1 -> real, −1 -> imaginary
                                    if f2 * nf == 1:
                                        ok_im = False
                                    else:
                                        ok_re = False
                    allowed.append((ok_re, ok_im))
    log("triples", len(cls), "classes", nclass)
    # real variables: index 0 is E
    vre = np.full(nclass, -1, dtype=np.int64)
    vim = np.full(nclass, -1, dtype=np.int64)
    nv = 1
    for c, (r_, i_) in enumerate(allowed):
        if r_:
            vre[c] = nv
            nv += 1
        if i_:
            vim[c] = nv
            nv += 1
    log("real variables", nv - 1)
    # ---------------------------------------------------------------- word orbits (the equality rows)
    # triple -> word m_a T^d m_b with phase i^e; orbit of the word under the whole group (two-stage search)
    tri_word = {}
    for (sg, a, b, d) in cls:
        ma = types[sg][a]
        mb = Q.perm_apply_word(perm[d], *types[sg][b])
        x, z, e = Q.mul(ma[0], ma[1], mb[0], mb[1])
        tri_word[(sg, a, b, d)] = (T.canon(x, z), e)
    words = {c for c, _ in tri_word.values()}
    for w in H:
        words.add(T.canon(*w))
    seen = {}
    alive = []
    for c0 in words:
        if c0 in seen:
            continue
        oid = len(alive)
        alive.append(True)
        seen[c0] = (oid, 1)
        st = [c0]
        while st:
            c = st.pop()
            sc = seen[c][1]
            for g in gens:
                nx, nz, sgn = g.apply(*c)
                c2 = T.canon(nx, nz)
                got = seen.get(c2)
                if got is None:
                    seen[c2] = (oid, sc * sgn)
                    st.append(c2)
                elif got[1] != sc * sgn:
                    alive[oid] = False
    live = [o for o in range(len(alive)) if alive[o]]
    row_of = {o: k for k, o in enumerate(live)}
    m_eq = len(live)
    log("word orbits", len(alive), "alive (equality rows)", m_eq)
    # equality rows: Σ_t σ_w |T| Re(i^e C_t) (+ E on the identity orbit) = Σ σ_w h_w
    Tsz = len(offs)
    er, ec, ev = [], [], []
    for tr, (c, e) in tri_word.items():
        oid, sw = seen[c]
        if not alive[oid]:
            continue
        cid, f, kc = cls[tr]
        eps_ = -1 if kc else 1
        row = row_of[oid]
        # Re(i^e f (x_re + i eps x_im))
        if e == 0:
            cre, cim = f, 0
        elif e == 1:
            cre, cim = 0, -f * eps_
        elif e == 2:
            cre, cim = -f, 0
        else:
            cre, cim = 0, f * eps_
        if cre and vre[cid] >= 0:
            er.append(row); ec.append(vre[cid]); ev.append(sw * Tsz * cre)
        if cim and vim[cid] >= 0:
            er.append(row); ec.append(vim[cid]); ev.append(sw * Tsz * cim)
    beq = np.zeros(m_eq)
    for w, hv in H.items():
        oid, sw = seen[T.canon(*w)]
        if alive[oid]:
            beq[row_of[oid]] += sw * hv
    oidI = seen[(0, 0)][0]
    er.append(row_of[oidI]); ec.append(0); ev.append(1.0)
    Aeq = sp.coo_matrix((ev, (er, ec)), shape=(m_eq, nv)).tocsr()
    Aeq.sum_duplicates()
    del er, ec, ev
    log("equality nnz", Aeq.nnz)
    # ---------------------------------------------------------------- momentum representatives
    mom = [(k1, k2) for k1 in range(L) for k2 in range(L)]
    rep_of = {}
    reps = []
    for k in mom:
        if k in rep_of:
            continue
        orb = {k}
        st = [k]
        while st:
            q = st.pop()
            for g in pgens[:2]:
                q2 = pmap(g, q)
                if q2 not in orb:
                    orb.add(q2)
                    st.append(q2)
            q2 = ((-q[0]) % L, (-q[1]) % L)
            if q2 not in orb:
                orb.add(q2)
                st.append(q2)
        for q in orb:
            rep_of[q] = k
        reps.append(k)
    log("momentum representatives", len(reps), reps)
    # ---------------------------------------------------------------- PSD rows: svec of [[Re D, −Im D], [Im D, Re D]]
    # per signature and offset: class/var/factor arrays over (a, b)
    pr_rows, pr_cols, pr_vals = [], [], []
    cone_s = []
    row0 = m_eq
    sq2 = math.sqrt(2.0)
    for sg in sigs:
        t = tsz[sg]
        VR = np.empty((Tsz, t, t), dtype=np.int64)
        VI = np.empty((Tsz, t, t), dtype=np.int64)
        FF = np.empty((Tsz, t, t))
        EP = np.empty((Tsz, t, t))
        for a in range(t):
            for b in range(t):
                for k, d in enumerate(offs):
                    cid, f, kc = cls[(sg, a, b, d)]
                    VR[k, a, b] = vre[cid]
                    VI[k, a, b] = vim[cid]
                    FF[k, a, b] = f
                    EP[k, a, b] = -1.0 if kc else 1.0
        n2 = 2 * t
        # svec index of (p, q), p >= q, column-major lower triangle
        def sidx(p, q):
            return q * n2 - q * (q - 1) // 2 + (p - q)
        A_, B_ = np.meshgrid(np.arange(t), np.arange(t), indexing="ij")
        lower = A_ >= B_
        for k in reps:
            chi = np.array([complex(math.cos(2 * math.pi * (k[0] * d[0] + k[1] * d[1]) / L),
                                    math.sin(2 * math.pi * (k[0] * d[0] + k[1] * d[1]) / L)) for d in offs])
            for kd in range(Tsz):
                c = chi[kd]
                f = FF[kd]
                ep = EP[kd]
                # Re D_ab: x_re·Re(c f) + x_im·(−f ep Im c);  Im D_ab: x_re·(f Im c) + x_im·(f ep Re c)
                for (vars_, coef_re, coef_im) in ((VR[kd], f * c.real, f * c.imag), (VI[kd], -f * ep * c.imag, f * ep * c.real)):
                    ok = vars_ >= 0
                    # Re D at (a, b) lower: top-left (a, b) and bottom-right (t+a, t+b)
                    sel = ok & lower & (np.abs(coef_re) > 1e-15)
                    aa, bb = A_[sel], B_[sel]
                    sc = np.where(aa == bb, 1.0, sq2)
                    for (pp, qq) in ((aa, bb), (aa + t, bb + t)):
                        pr_rows.append(row0 + qq * n2 - qq * (qq - 1) // 2 + (pp - qq))
                        pr_cols.append(vars_[sel])
                        pr_vals.append(-coef_re[sel] * sc)
                    # Im D at (a, b), all a, b: bottom-left (t+a, b), off-diagonal
                    sel = ok & (np.abs(coef_im) > 1e-15)
                    aa, bb = A_[sel], B_[sel]
                    pp, qq = aa + t, bb
                    pr_rows.append(row0 + qq * n2 - qq * (qq - 1) // 2 + (pp - qq))
                    pr_cols.append(vars_[sel])
                    pr_vals.append(-coef_im[sel] * sq2)
            cone_s.append(n2)
            row0 += n2 * (n2 + 1) // 2
        log("psd rows built for signature", sg, "rows so far", row0 - m_eq)
    rows = np.concatenate(pr_rows)
    cols = np.concatenate(pr_cols)
    vals = np.concatenate(pr_vals)
    del pr_rows, pr_cols, pr_vals
    Apsd = sp.coo_matrix((vals, (rows - m_eq, cols)), shape=(row0 - m_eq, nv)).tocsr()
    del rows, cols, vals
    Apsd.sum_duplicates()
    # equality rows scaled to unit norm (the same constraints; SCS converges far better)
    rn = np.sqrt(np.asarray(Aeq.multiply(Aeq).sum(axis=1)).ravel())
    rn[rn == 0] = 1.0
    Dr = sp.diags(1.0 / rn)
    A = sp.vstack([Dr @ Aeq, Apsd]).tocsc()
    b = np.concatenate([beq / rn, np.zeros(row0 - m_eq)])
    zero_rows = int(np.sum((np.asarray(np.abs(Aeq).sum(axis=1)).ravel() == 0) & (np.abs(beq) > 0)))
    log("equality rows with no variable but a non-zero right-hand side:", zero_rows)
    c = np.zeros(nv)
    c[0] = -1.0
    log("A", A.shape, "nnz", A.nnz, "psd cones", len(cone_s), "max", max(cone_s), "build %.0fs" % (time.time() - t0))
    meta = {"J2": J2, "basis": len(B), "types": [tsz[s] for s in sigs], "classes": nclass, "variables": nv - 1,
            "eq_rows": m_eq, "word_orbits": len(alive), "momentum_reps": len(reps), "psd_cones": len(cone_s),
            "A_shape": list(A.shape), "A_nnz": int(A.nnz), "build_s": round(time.time() - t0, 1)}
    if "--selftest2" in sys.argv:
        # a random symmetric C must give an operator S = Σ_u T^u X invariant under every generator
        rng = np.random.default_rng(2)
        xr = rng.standard_normal(nv)
        Sop = {}
        for sg in sigs:
            t = tsz[sg]
            for a in range(t):
                ma = types[sg][a]
                for bb in range(t):
                    for d in offs:
                        cid, f, kc = cls[(sg, a, bb, d)]
                        z = complex(xr[vre[cid]] if vre[cid] >= 0 else 0.0, xr[vim[cid]] if vim[cid] >= 0 else 0.0)
                        cval = f * (z.conjugate() if kc else z)
                        mb = Q.perm_apply_word(perm[d], *types[sg][bb])
                        x_, z_, e = Q.mul(ma[0], ma[1], mb[0], mb[1])
                        v = cval * (1j ** e)
                        for u in offs:
                            w = Q.perm_apply_word(perm[u], x_, z_)
                            Sop[w] = Sop.get(w, 0) + v
        imag = max(abs(v.imag) for v in Sop.values())
        worst = 0.0
        for gi, g in enumerate(gens):
            for w, v in Sop.items():
                nx, nz, sgn = g.apply(*w)
                img = sgn * (v.conjugate() if g.antiunitary else v)
                worst = max(worst, abs(Sop.get((nx, nz), 0) - img))
            log("selftest2 generator", gi, "max |S(g w) - g(S)(g w)| so far %.3e" % worst)
        log("selftest2: max imag %.2e, invariance defect %.3e" % (imag, worst))
        return
    if "--selftest" in sys.argv:
        # the PSD rows must equal svec([[Re D, -Im D], [Im D, Re D]]) of D_k = Σ_d χ_k(d) C(d) for a random C
        rng = np.random.default_rng(1)
        xr = rng.standard_normal(nv)
        slack = -(Apsd @ xr)
        pos = 0
        worst = 0.0
        for sg in sigs:
            t = tsz[sg]
            Cd = np.zeros((Tsz, t, t), dtype=complex)
            for a in range(t):
                for bb in range(t):
                    for k, d in enumerate(offs):
                        cid, f, kc = cls[(sg, a, bb, d)]
                        z = complex(xr[vre[cid]] if vre[cid] >= 0 else 0.0, xr[vim[cid]] if vim[cid] >= 0 else 0.0)
                        Cd[k, a, bb] = f * (z.conjugate() if kc else z)
            herm = max(abs(Cd[k, a, bb] - np.conj(Cd[oidx[((-d[0]) % L, (-d[1]) % L)], bb, a]))
                       for k, d in enumerate(offs) for a in range(0, t, 7) for bb in range(0, t, 5))
            for kk in reps:
                chi = np.array([np.exp(2j * np.pi * (kk[0] * d[0] + kk[1] * d[1]) / L) for d in offs])
                D = np.tensordot(chi, Cd, axes=(0, 0))
                M = np.block([[D.real, -D.imag], [D.imag, D.real]])
                n2 = 2 * t
                sv = []
                for q in range(n2):
                    for p_ in range(q, n2):
                        sv.append(M[p_, q] * (1.0 if p_ == q else math.sqrt(2.0)))
                sv = np.array(sv)
                worst = max(worst, float(np.abs(sv - slack[pos:pos + len(sv)]).max()))
                pos += len(sv)
            norms = {}
            for kk in mom:
                chi = np.array([np.exp(2j * np.pi * (kk[0] * d[0] + kk[1] * d[1]) / L) for d in offs])
                norms[kk] = float(np.abs(np.tensordot(chi, Cd, axes=(0, 0))).max())
            zero_d = [d for k, d in enumerate(offs) if np.abs(Cd[k]).max() < 1e-12]
            log("selftest signature", sg, "max |C(d) - C(-d)^H| sampled %.2e" % herm, "max|D_k|:",
                {"%d,%d" % k: round(v, 3) for k, v in norms.items()}, "offsets with C(d)=0:", zero_d)
        log("selftest: max |svec mismatch| = %.3e over %d rows" % (worst, pos))
        return
    if "--build-only" in sys.argv:
        print(json.dumps(meta))
        return
    xpath = out.replace(".json", ".x.npy")
    if "--from-x" in sys.argv:
        x = np.load(xpath)
        meta.update(json.load(open(out.replace(".json", ".scs.json"))))
        A = Apsd = solver = None
    else:
        x = None
    import scs
    ls = {"indirect": scs.LinearSolver.CPU_INDIRECT, "qdldl": scs.LinearSolver.QDLDL,
          "accelerate": scs.LinearSolver.ACCELERATE}[which]
    t1 = time.time()
    if x is not None:
        return postprocess(x, meta, Aeq, beq, m_eq, sigs, tsz, types, cls, vre, vim, offs, mom, Tsz, tx, ty, hterms, gens_spec, out, wtext_=wtext)
    extra = {}
    if "--no-accel" in sys.argv:
        extra["acceleration_lookback"] = 0
    if "--scale" in sys.argv:
        extra["scale"] = arg("--scale", 0.1, float)
        extra["adaptive_scale"] = False
    if "--elim-E" in sys.argv:
        # E eliminated: drop the identity row and the E column; maximise E = b_I − a_I·x, i.e. minimise a_I·x
        col0 = np.asarray(Aeq[:, 0].todense()).ravel()
        rI = int(np.argmax(np.abs(col0)))
        aI = np.asarray(Aeq[rI, :].todense()).ravel() / col0[rI]
        keep_rows = np.array([i for i in range(A.shape[0]) if i != rI])
        A2 = A[keep_rows, :][:, 1:].tocsc()
        b2 = b[keep_rows]
        c2 = aI[1:].copy()
        solver = scs.SCS({"A": A2, "b": b2, "c": c2}, {"z": m_eq - 1, "s": cone_s}, linear_solver=ls, eps_abs=eps,
                         eps_rel=eps, max_iters=max_iters, time_limit_secs=tlim, verbose=True, **extra)
        sol = solver.solve()
        x = np.concatenate([[beq[rI] / col0[rI] - aI[1:] @ sol["x"]], sol["x"]])
    else:
        solver = scs.SCS({"A": A, "b": b, "c": c}, {"z": m_eq, "s": cone_s}, linear_solver=ls, eps_abs=eps, eps_rel=eps,
                         max_iters=max_iters, time_limit_secs=tlim, verbose=True, **extra)
        sol = solver.solve()
        x = sol["x"]
    info = sol["info"]
    meta.update({"scs_status": info["status"], "scs_iter": int(info["iter"]), "solve_s": round(time.time() - t1, 1),
                 "E_scs": float(x[0]), "pobj": float(info["pobj"]), "res_pri": float(info["res_pri"]),
                 "res_dual": float(info["res_dual"]), "gap": float(info["gap"]), "linear_solver": which, "eps": eps})
    log("SCS", info["status"], "iters", info["iter"], "E", x[0], "E/N", x[0] / N)
    np.save(xpath, x)
    with open(out.replace(".json", ".scs.json"), "w") as fh:
        json.dump({k: meta[k] for k in meta if k.startswith("scs") or k in ("solve_s", "E_scs", "pobj", "res_pri", "res_dual", "gap", "linear_solver", "eps")}, fh)
    del A, Apsd, solver
    return postprocess(x, meta, Aeq, beq, m_eq, sigs, tsz, types, cls, vre, vim, offs, mom, Tsz, tx, ty, hterms, gens_spec, out, wtext_=wtext)


def postprocess(x, meta, Aeq, beq, m_eq, sigs, tsz, types, cls, vre, vim, offs, mom, Tsz, tx, ty, hterms, gens_spec, out, wtext_):
    wtext = wtext_
    # ---------------------------------------------------------------- untrusted projection onto the equalities
    r = beq - Aeq @ x
    rowsq = np.asarray(Aeq.multiply(Aeq).sum(axis=1)).ravel()
    Aeq_noE = Aeq.tolil()
    Aeq_noE[:, 0] = 0
    Aeq_noE = Aeq_noE.tocsr()
    rowsq_noE = np.asarray(Aeq_noE.multiply(Aeq_noE).sum(axis=1)).ravel()
    keep = rowsq_noE > 0
    corr = np.zeros(m_eq)
    corr[keep] = r[keep] / rowsq_noE[keep]
    x = x + Aeq_noE.T @ corr
    log("projection: max |row residual| before %.3e after %.3e" % (np.abs(r).max(), np.abs(beq - Aeq @ x).max()))
    meta["proj_max_resid_before"] = float(np.abs(r).max())
    nrep = arg("--repair", 0, int)
    if nrep:
        x = repair(x, nrep, Aeq, beq, sigs, tsz, cls, vre, vim, offs, mom, Tsz, meta)
    # ---------------------------------------------------------------- C(d) for every triple, D_k hints, candidate
    def zval(cid):
        zr = x[vre[cid]] if vre[cid] >= 0 else 0.0
        zi = x[vim[cid]] if vim[cid] >= 0 else 0.0
        return complex(zr, zi)
    tbl = []
    hints_min = 0.0
    for sg in sigs:
        t = tsz[sg]
        Cd = np.zeros((Tsz, t, t), dtype=complex)
        for a in range(t):
            for bb in range(t):
                for k, d in enumerate(offs):
                    cid, f, kc = cls[(sg, a, bb, d)]
                    z = zval(cid)
                    Cd[k, a, bb] = f * (z.conjugate() if kc else z)
        C = {}
        for k, d in enumerate(offs):
            C["%d,%d" % d] = {"re": [[repr(float(v.real)) for v in row] for row in Cd[k]],
                              "im": [[repr(float(v.imag)) for v in row] for row in Cd[k]]}
        hints = {}
        for kk in mom:
            chi = np.array([np.exp(2j * np.pi * (kk[0] * d[0] + kk[1] * d[1]) / L) for d in offs])
            D = np.tensordot(chi, Cd, axes=(0, 0))
            D = (D + D.conj().T) / 2
            lm = float(np.linalg.eigvalsh(D)[0])
            hints["%d,%d" % kk] = repr(lm)
            hints_min = min(hints_min, lm)
        tbl.append({"types": [wtext(*m) for m in types[sg]],
                    "translations": [{"sites": tx, "order": L}, {"sites": ty, "order": L}],
                    "C": C, "lambda_hints": hints})
        del Cd
    meta["hint_min_eig"] = hints_min
    cand = {"format": "qmb-candidate/1", "n_sites": N, "hamiltonian": hterms, "E": repr(float(x[0])), "blocks": [],
            "tblocks": tbl, "symmetry": gens_spec}
    with open(out, "w") as fh:
        json.dump(cand, fh)
    with open(out.replace(".json", ".log.json"), "w") as fh:
        json.dump(meta, fh, indent=1, sort_keys=True)
    log("written", out, json.dumps(meta))


def repair(x, iters, Aeq, beq, sigs, tsz, cls, vre, vim, offs, mom, Tsz, meta):
    """UNTRUSTED alternating projections: PSD clip of every momentum block (all momenta, where the Fourier map is
    unitary), back to the symmetric class coordinates (class averages), then the exact diagonal projection onto the
    equalities with E free. Ends on the affine step, so the equalities hold to rounding; the checker charges what is
    left of the negative eigenvalues."""
    eta = arg("--repair-eta", 1e-9, float)
    F = np.array([[np.exp(2j * np.pi * (k[0] * d[0] + k[1] * d[1]) / L) for d in offs] for k in mom])
    # the identity row is absorbed by E alone (the trace a clip adds lowers the bound); the other rows by x
    col0 = np.asarray(Aeq[:, 0].todense()).ravel()
    rI = int(np.argmax(np.abs(col0)))
    Anx = Aeq.tolil()
    Anx[:, 0] = 0
    Anx[rI, :] = 0
    Anx = Anx.tocsr()
    rowsq = np.asarray(Anx.multiply(Anx).sum(axis=1)).ravel()
    rowsq[rowsq == 0] = 1.0
    idx = {}
    for sg in sigs:
        t = tsz[sg]
        VR = np.empty((Tsz, t, t), dtype=np.int64)
        VI = np.empty((Tsz, t, t), dtype=np.int64)
        FF = np.empty((Tsz, t, t))
        EP = np.empty((Tsz, t, t))
        for a in range(t):
            for b in range(t):
                for k, d in enumerate(offs):
                    cid, f, kc = cls[(sg, a, b, d)]
                    VR[k, a, b] = vre[cid]
                    VI[k, a, b] = vim[cid]
                    FF[k, a, b] = f
                    EP[k, a, b] = -1.0 if kc else 1.0
        idx[sg] = (VR, VI, FF, EP)
    nv = len(x)
    cnt = np.zeros(nv)
    for sg in sigs:
        VR, VI, FF, EP = idx[sg]
        for V in (VR, VI):
            ok = V >= 0
            cnt += np.bincount(V[ok], minlength=nv)
    cnt[cnt == 0] = 1.0
    hist = []
    for it in range(iters):
        acc = np.zeros(nv)
        worst = 0.0
        for sg in sigs:
            VR, VI, FF, EP = idx[sg]
            t = VR.shape[1]
            xr = np.where(VR >= 0, x[np.maximum(VR, 0)], 0.0)
            xi = np.where(VI >= 0, x[np.maximum(VI, 0)], 0.0)
            C = FF * (xr + 1j * EP * xi)
            D = (F @ C.reshape(Tsz, t * t)).reshape(Tsz, t, t)
            for k in range(Tsz):
                M = (D[k] + D[k].conj().T) / 2
                w, U = np.linalg.eigh(M)
                worst = min(worst, float(w[0]))
                if w[0] < eta:
                    D[k] = (U * np.maximum(w, eta)) @ U.conj().T
                else:
                    D[k] = M
            C2 = (F.conj().T @ D.reshape(Tsz, t * t)).reshape(Tsz, t, t) / Tsz
            # class coordinates: x_re = f·Re C, x_im = ep·f·Im C, averaged over the class
            okr = VR >= 0
            oki = VI >= 0
            acc += np.bincount(VR[okr], weights=(FF * C2.real)[okr], minlength=nv)
            acc += np.bincount(VI[oki], weights=(EP * FF * C2.imag)[oki], minlength=nv)
        E = x[0]
        x = acc / cnt
        x[0] = E
        r = beq - Aeq @ x
        rI_val = r[rI] / col0[rI]
        r[rI] = 0.0
        x = x + Anx.T @ (r / rowsq)
        x[0] += rI_val
        hist.append((it, worst, float(x[0])))
        if it % 10 == 0 or it == iters - 1:
            log("repair %d: min eig before clip %.3e, E %.9f" % (it, worst, x[0]))
    meta["repair_iters"] = iters
    meta["repair_last_min_eig"] = hist[-1][1]
    meta["E_after_repair"] = float(x[0])
    return x


def sig_of(c):
    x, z = c
    nx = Q.pc(x & ~z)
    ny = Q.pc(x & z)
    nz = Q.pc(z & ~x)
    return ((nx + ny) % 2, (ny + nz) % 2)


if __name__ == "__main__":
    main()
