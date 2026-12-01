#!/usr/bin/env python3
"""step0_model.py: PHASE B step 0 of the qmb lane. Builds OUR model of the 6x6 J1–J2 relaxation (Section IV.4 basis of
arXiv:2310.05844, every different monomial once) and MEASURES it: basis size by sign signature, the block sizes of the
two blockings (one-direction momenta as in the paper; full 2D momenta), the number m of dual equality constraints
under four symmetry readings, the constraint-map sizes, and the memory a solver would need. NO SDP IS BUILT OR SOLVED
(PREREG §6, step 0). Standard library only; nothing here is trusted by the checker.

usage: python3 instruments/qmb/step0_model.py [--L 6] [--out corpus/qmb-ground-energy/step0-measure.json]
MIT"""
import json
import sys
import time
from collections import Counter

L = 6
for i, a in enumerate(sys.argv):
    if a == "--L":
        L = int(sys.argv[i + 1])
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else None
N = L * L
LET = "XYZ"


def site(i, j):
    return (i % L) * L + (j % L)


def coords(s):
    return divmod(s, L)


def norm(word):
    """a word as a sorted tuple of (site, letter)"""
    return tuple(sorted(word))


def basis():
    out = set()
    out.add(())
    for i in range(L):
        for j in range(L):
            s0 = site(i, j)
            for a in LET:
                out.add(((s0, a),))
            # pairs, r1, r2 in -3..3, not both 0
            for r1 in range(-3, 4):
                for r2 in range(-3, 4):
                    if r1 == 0 and r2 == 0:
                        continue
                    t = site(i + r1, j + r2)
                    if t == s0:
                        continue
                    for a in LET:
                        for b in LET:
                            out.add(norm([(s0, a), (t, b)]))
            shapes3 = [[(0, 0), (0, 1), (1, 1)], [(0, 0), (0, 1), (-1, 1)], [(0, 0), (1, 0), (1, 1)],
                       [(0, 0), (-1, 0), (-1, 1)], [(0, 0), (1, 0), (2, 0)], [(0, 0), (0, 1), (0, 2)]]
            for sh in shapes3:
                ss = [site(i + a, j + b) for a, b in sh]
                if len(set(ss)) < 3:
                    continue
                for a in LET:
                    for b in LET:
                        for c in LET:
                            out.add(norm(list(zip(ss, (a, b, c)))))
            ss = [site(i, j), site(i + 1, j), site(i, j + 1), site(i + 1, j + 1)]
            if len(set(ss)) == 4:
                for a in LET:
                    for b in LET:
                        for c in LET:
                            for d in LET:
                                out.add(norm(list(zip(ss, (a, b, c, d)))))
    return sorted(out)


def signature(w):
    n = Counter(a for _, a in w)
    return ((n["X"] + n["Y"]) % 2, (n["Y"] + n["Z"]) % 2)


PROD = {("X", "Y"): "Z", ("Y", "Z"): "X", ("Z", "X"): "Y", ("Y", "X"): "Z", ("Z", "Y"): "X", ("X", "Z"): "Y"}


def wmul(u, v):
    d = dict(u)
    for s, b in v:
        a = d.get(s)
        if a is None:
            d[s] = b
        elif a == b:
            del d[s]
        else:
            d[s] = PROD[(a, b)]
    return tuple(sorted(d.items()))


def translate(w, di, dj):
    return tuple(sorted((site(coords(s)[0] + di, coords(s)[1] + dj), a) for s, a in w))


def tcanon(w, only_i=False):
    """canonical form under the translations (2D, or the first coordinate only)"""
    if not w:
        return w
    best = None
    if only_i:
        anchors = {coords(s)[0] for s, _ in w}
        for i0 in anchors:
            c = translate(w, -i0, 0)
            if best is None or c < best:
                best = c
    else:
        for s, _ in w:
            i0, j0 = coords(s)
            c = translate(w, -i0, -j0)
            if best is None or c < best:
                best = c
    return best


def stabiliser(w, only_i=False):
    """translations (di, dj) that fix w"""
    out = []
    for di in range(L):
        for dj in range(1 if only_i else L):
            if translate(w, di, dj) == w:
                out.append((di, dj))
    return out


PERMS3 = [dict(zip(LET, p)) for p in ("XYZ", "XZY", "YXZ", "YZX", "ZXY", "ZYX")]
D4 = [lambda i, j: (i, j), lambda i, j: (-j, i), lambda i, j: (-i, -j), lambda i, j: (j, -i),
      lambda i, j: (j, i), lambda i, j: (-i, j), lambda i, j: (i, -j), lambda i, j: (-j, -i)]
MIRROR = [D4[0], D4[4]]


def gcanon(w, points):
    best = None
    for P in points:
        for lm in PERMS3:
            img = []
            for s, a in w:
                i, j = coords(s)
                ni, nj = P(i, j)
                img.append((site(ni, nj), lm[a]))
            c = tcanon(tuple(sorted(img)))
            if best is None or c < best:
                best = c
    return best


def alive(w):
    n = Counter(a for _, a in w)
    return n["X"] % 2 == 0 and n["Y"] % 2 == 0 and n["Z"] % 2 == 0


def main():
    t0 = time.time()
    rec = {"L": L, "N": N, "model": "J1-J2 square torus, Section IV.4 basis, every different monomial once"}
    B = basis()
    sig = {}
    for w in B:
        sig.setdefault(signature(w), []).append(w)
    rec["basis_total"] = len(B)
    rec["basis_by_signature"] = {"%d%d" % k: len(v) for k, v in sorted(sig.items())}
    rec["paper_formula_total"] = 1 + 462 * N
    rec["paper_formula_blocks"] = "1 x %d, %d x %d, %d x %d" % (129 * L + 1, L - 1, 129 * L, 3 * L, 111 * L)
    by_degree = Counter(len(w) for w in B)
    rec["basis_by_degree"] = {str(k): v for k, v in sorted(by_degree.items())}
    # blockings
    for name, only_i in (("one_direction", True), ("full_2d", False)):
        blocks = {}
        types_total = {}
        moms = [(ki, kj) for ki in range(L) for kj in range(1 if only_i else L)]
        for key, words in sorted(sig.items()):
            reps = {}
            for w in words:
                reps.setdefault(tcanon(w, only_i), []).append(w)
            types_total["%d%d" % key] = len(reps)
            sizes = Counter()
            for rep in reps:
                st = stabiliser(rep, only_i)
                for (ki, kj) in moms:
                    # the type contributes to momentum k iff the character is trivial on its stabiliser
                    if all(((ki * di + kj * dj) % L) == 0 for di, dj in st):
                        sizes[(ki, kj)] += 1
            blocks["%d%d" % key] = {"%d,%d" % k: sizes[k] for k in moms}
        allsizes = [v for b in blocks.values() for v in b.values()]
        rec[name] = {"types_by_signature": types_total, "blocks": blocks, "n_blocks": len(allsizes),
                     "block_size_max": max(allsizes), "block_size_min": min(allsizes),
                     "sum_n2_complex": sum(v * v for v in allsizes),
                     "real_embedded_psd_scalars": sum((2 * v) * (2 * v + 1) // 2 for v in allsizes)}
    rec["build_s"] = round(time.time() - t0, 1)
    print(json.dumps({k: rec[k] for k in ("basis_total", "basis_by_signature", "build_s")}), flush=True)
    # products: one 2D-translation representative a0 per type times every b of the same signature
    t1 = time.time()
    tset = {}
    nprod = 0
    for key, words in sorted(sig.items()):
        reps = sorted({tcanon(w) for w in words})
        for a0 in reps:
            for b in words:
                w = wmul(a0, b)
                c = tcanon(w)
                tset[c] = tset.get(c, 0) + 1
                nprod += 1
    rec["products_evaluated"] = nprod
    rec["products_s"] = round(time.time() - t1, 1)
    # (i) no symmetry: every distinct word is a constraint; (ii) translations only
    m_words = 0
    m_T = 0
    m_T_alive = 0
    for c in tset:
        orb = N // len(stabiliser(c)) if c else 1
        m_words += orb
        m_T += 1
        if alive(c):
            m_T_alive += 1
    rec["m_no_symmetry_words"] = m_words
    rec["m_translations"] = m_T
    rec["m_translations_signs"] = m_T_alive
    print(json.dumps({"m_no_symmetry_words": m_words, "m_translations": m_T, "m_translations_signs": m_T_alive,
                      "products_s": rec["products_s"]}), flush=True)
    t2 = time.time()
    alive_reps = [c for c in tset if alive(c)]
    paper = set()
    full = set()
    for c in alive_reps:
        paper.add(gcanon(c, MIRROR))
        full.add(gcanon(c, D4))
    rec["m_paper_group"] = len(paper)        # translations x mirror x signed letter permutations (3,456)
    rec["m_full_group"] = len(full)          # translations x D4 x signed letter permutations (13,824)
    rec["orbit_s"] = round(time.time() - t2, 1)
    # the constraint map: each Gram parameter C_ab(d) (real space) feeds one word; in a momentum-block
    # parameterisation each block entry feeds |T| translation offsets
    for name, T in (("one_direction", L), ("full_2d", N)):
        s2 = rec[name]["sum_n2_complex"]
        rec[name]["nnz_complex_momentum_form"] = s2 * T
        rec[name]["nnz_real_embedded_estimate"] = 4 * s2 * T
    # memory: interior point dense Schur complement 8 m^2 bytes; SCS indirect: A (12 B per real nnz) + vectors
    mem = {}
    for k in ("m_translations_signs", "m_paper_group", "m_full_group"):
        m = rec[k]
        mem[k] = {"m": m, "schur_dense_GB": round(8 * m * m / 1e9, 2)}
    rec["interior_point_schur_GB"] = mem
    for name in ("one_direction", "full_2d"):
        rec[name]["scs_A_GB_estimate"] = round(12 * rec[name]["nnz_real_embedded_estimate"] / 1e9, 2)
    rec["total_s"] = round(time.time() - t0, 1)
    js = json.dumps(rec, indent=1, sort_keys=True)
    print(js)
    if OUT:
        with open(OUT, "w") as f:
            f.write(js + "\n")


if __name__ == "__main__":
    main()
