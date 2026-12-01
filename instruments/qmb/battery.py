#!/usr/bin/env python3
"""battery.py: the tests and red controls of the qmb checker (Phase A). Python standard library + node.

  A  unit tests: Pauli products against explicit matrices, the local-block expansion, the least-eigenvalue bounds,
     the grid rounding, the unitary/antiunitary classification.
  B  exact hand-written certificates (2-site singlet, Majumdar–Ghosh chains by 3-site local blocks): E_cert = E0
     exactly, CERTIFIED at E0, REFUSED one unit above.
  C  open-solver candidates (fixtures/, made by gen_candidates.py in the venv): both deciders agree exactly; the
     soundness guard E_cert ≤ E_upper holds (E_upper = an EXACT rational Rayleigh quotient of the rounded ED vector,
     computed here by code of its own); E_cert is within tolerance of the solver's number; claims at the solver's
     digits are CERTIFIED and claims above E_upper are REFUSED.
  D  planted errors: each must be REFUSED or lower E_cert.
  E  sabotaged checkers (monkeypatched copies of qmbcheck): each must make a guard fire. A control that cannot be
     shown to go red does not count.

usage: python3 instruments/qmb/battery.py [--quick] [--json OUT]
exit 0 iff every test passes and every red control fires.  MIT"""
import copy
import importlib
import json
import os
import random
import subprocess
import sys
import tempfile
import time
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
FIX = os.path.join(HERE, "fixtures")
JS = os.path.join(HERE, "js", "qmbcheck.js")
sys.path.insert(0, HERE)
import qmbcheck as Q  # noqa: E402

RESULTS = []
TOL = Fraction(1, 10 ** 5)
TMP = tempfile.mkdtemp(prefix="qmb-battery-")


def rec(section, name, ok, detail="", red=False):
    RESULTS.append({"section": section, "name": name, "ok": bool(ok), "red": red, "detail": detail})
    tag = ("RED FIRED " if ok else "RED SILENT") if red else ("pass      " if ok else "FAIL      ")
    print("%s %s %-58s %s" % (section, tag, name, detail), flush=True)


# ---------------------------------------------------------------- independent matrices (for the unit tests)
MAT = {"I": [[1, 0], [0, 1]], "X": [[0, 1], [1, 0]], "Y": [[0, -1j], [1j, 0]], "Z": [[1, 0], [0, -1]]}


def kron(A, B):
    return [[a * b for a in ra for b in rb] for ra in A for rb in B]


def mmul(A, B):
    n, m, k = len(A), len(B[0]), len(B)
    return [[sum(A[i][t] * B[t][j] for t in range(k)) for j in range(m)] for i in range(n)]


def word_matrix(letters):
    """letters[s] for site s; basis index bit s = site s  =>  kron from the last site down"""
    M = [[1]]
    for a in reversed(letters):
        M = kron(M, MAT[a])
    return M


def letters_of(x, z, n):
    return list(Q.word_str(x, z, n))


# ---------------------------------------------------------------- exact Rayleigh quotient (own code)

def apply_word(letters, b):
    """w|b> = amp |b'>, amp in {±1, ±i} as (re, im)"""
    re, im = 1, 0
    for s, a in enumerate(letters):
        bit = (b >> s) & 1
        if a == "X":
            b ^= 1 << s
        elif a == "Z":
            if bit:
                re, im = -re, -im
        elif a == "Y":
            b ^= 1 << s
            # Y|0> = i|1>, Y|1> = -i|0>
            re, im = (-im, re) if bit == 0 else (im, -re)
    return b, re, im


def rayleigh(truth):
    n = truth["n_sites"]
    terms = []
    for ws, c in truth["hamiltonian"]:
        let = ["I"] * n
        if ws != "I":
            for tok in ws.split():
                let[int(tok[1:])] = tok[0]
        terms.append((let, Fraction(c)))
    vr, vi = truth["vector_re"], truth["vector_im"]
    dim = 1 << n
    num = Fraction(0)
    for b in range(dim):
        if vr[b] == 0 and vi[b] == 0:
            continue
        for let, c in terms:
            b2, ar, ai = apply_word(let, b)
            # <psi| c w |psi> gets conj(psi[b2]) * c * amp * psi[b]
            pr, pi = vr[b], vi[b]
            tr, ti = ar * pr - ai * pi, ar * pi + ai * pr
            qr, qi = vr[b2], vi[b2]
            num += c * (qr * tr + qi * ti)      # real part of conj(q)·t
    den = sum(a * a + b * b for a, b in zip(vr, vi))
    return num / den


# ---------------------------------------------------------------- running the deciders

def run_py(cand, claim=None, per_site=False, grid=48, sym=True, mod=None, lam="auto"):
    m = mod or Q
    try:
        rep, _ = m.check(cand, grid=grid, use_symmetry=sym, claim=claim, per_site=per_site, lam_method=lam)
    except m.Refuse as e:
        return {"verdict": "REFUSED", "refusal": str(e)}
    return rep


def run_js(cand, pyrep=None, grid=48, sym=True):
    args = ["node", JS, cand, "--grid", str(grid)]
    if not sym:
        args.append("--no-symmetry")
    if pyrep is not None:
        p = os.path.join(TMP, "py-%d.json" % random.getrandbits(40))
        with open(p, "w") as f:
            json.dump(pyrep, f)
        args += ["--lambdas", p]
    out = subprocess.run(args, capture_output=True, text=True, timeout=3600)
    if out.returncode != 0:
        return {"error": out.stderr[-2000:]}
    return json.loads(out.stdout)


def agree(py, js):
    return ("refusal" not in py and "refusal" not in js and js.get("agrees_with_python") is True
            and py["E_star"] == js["E_star"] and py["L1_raw"] == js["L1_raw"] and py["L1_sym"] == js["L1_sym"])


def write(obj, name):
    p = os.path.join(TMP, name)
    with open(p, "w") as f:
        json.dump(obj, f)
    return p


def F(s):
    return Fraction(s)


# ---------------------------------------------------------------- A: unit tests

def section_A():
    # A1 single-site products, all 16
    ok = True
    for a in "IXYZ":
        for b in "IXYZ":
            xa, za = Q.parse_word(a + "0" if a != "I" else "I", 1)
            xb, zb = Q.parse_word(b + "0" if b != "I" else "I", 1)
            x, z, e = Q.mul(xa, za, xb, zb)
            got = [[(1j ** e) * v for v in row] for row in word_matrix(letters_of(x, z, 1))]
            want = mmul(MAT[a], MAT[b])
            ok &= all(abs(got[i][j] - want[i][j]) < 1e-12 for i in range(2) for j in range(2))
    rec("A", "single-site Pauli products vs 2x2 matrices (16)", ok)
    # A2 random multi-site products vs Kronecker matrices
    rnd = random.Random(20261129)
    ok = True
    for _ in range(300):
        n = rnd.randint(1, 4)
        u = [rnd.choice("IXYZ") for _ in range(n)]
        v = [rnd.choice("IXYZ") for _ in range(n)]
        su = " ".join("%s%d" % (c, s) for s, c in enumerate(u) if c != "I") or "I"
        sv = " ".join("%s%d" % (c, s) for s, c in enumerate(v) if c != "I") or "I"
        x, z, e = Q.mul(*Q.parse_word(su, n), *Q.parse_word(sv, n))
        got = [[(1j ** e) * t for t in row] for row in word_matrix(letters_of(x, z, n))]
        want = mmul(word_matrix(u), word_matrix(v))
        ok &= all(abs(got[i][j] - want[i][j]) < 1e-12 for i in range(len(want)) for j in range(len(want)))
    rec("A", "300 random products on 1-4 sites vs Kronecker matrices", ok)
    # A3 local expansion reconstructs Z
    ok = True
    for k in (1, 2, 3):
        dim = 1 << k
        Zr = [[0] * dim for _ in range(dim)]
        Zi = [[0] * dim for _ in range(dim)]
        for i in range(dim):
            Zr[i][i] = rnd.randint(-5, 5)
            for j in range(i + 1, dim):
                a, b = rnd.randint(-5, 5), rnd.randint(-5, 5)
                Zr[i][j], Zi[i][j], Zr[j][i], Zi[j][i] = a, b, a, -b
        co = Q.expand_local(Zr, Zi, k)
        R = [[0j] * dim for _ in range(dim)]
        for (x, z), (cr, ci) in co.items():
            W = word_matrix(letters_of(x, z, k))
            for i in range(dim):
                for j in range(dim):
                    R[i][j] += complex(cr, ci) * W[i][j] / dim
        ok &= all(abs(R[i][j] - complex(Zr[i][j], Zi[i][j])) < 1e-9 for i in range(dim) for j in range(dim))
        ok &= all(ci == 0 for (cr, ci) in co.values())
    rec("A", "local block expansion tr(Zw)/2^k reconstructs Z (k=1,2,3)", ok)
    # A4 eigenvalue bounds: 2x2 analytic, and exact LDL confirmation on random 12x12
    ok = True
    for _ in range(40):
        a, d = rnd.randint(-20, 20), rnd.randint(-20, 20)
        br, bi = rnd.randint(-20, 20), rnd.randint(-20, 20)
        Are, Aim, sc = [[2 * a, 2 * br], [2 * br, 2 * d]], [[0, 2 * bi], [-2 * bi, 0]], 2
        lam, how = Q.lambda_lower(Are, Aim, sc, "chol")
        # true λ_min = (a+d)/2 - sqrt(((a-d)/2)^2 + |b|^2); check lam <= true via exact test (A - lam I ⪰ 0)
        ok &= Q.ldl_psd(Are, Aim, sc, lam)
        tru = (a + d) / 2 - (((a - d) / 2) ** 2 + br * br + bi * bi) ** 0.5
        ok &= (lam <= tru + 1e-12 and lam >= tru - 1e-4 * (1 + abs(tru))) or (tru >= 0 and lam <= 0)
    rec("A", "λ bound on 40 random 2x2 Hermitian: rigorous and tight", ok)
    ok = True
    for t in range(6):
        n = 12
        Bm = [[(rnd.randint(-9, 9), rnd.randint(-9, 9)) for _ in range(n)] for _ in range(n)]
        # A = B†B − s·I  (exact, Hermitian); s chosen to make it indefinite half the time
        Are = [[0] * n for _ in range(n)]
        Aim = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                sr = si = 0
                for k in range(n):
                    (ar, ai), (cr, ci) = Bm[k][i], Bm[k][j]
                    sr += ar * cr + ai * ci
                    si += ar * ci - ai * cr
                Are[i][j], Aim[i][j] = sr, si
        s = [0, 3, 50, 0, 7, 400][t]
        for i in range(n):
            Are[i][i] -= s
        for meth in ("chol", "auto"):
            lam, how = Q.lambda_lower(Are, Aim, 1, meth)
            lam = Q.floor_to(lam, 1 << 40) if lam < 0 else Fraction(0)
            ok &= Q.ldl_psd(Are, Aim, 1, lam)
    rec("A", "λ bound on 6 random 12x12 B†B−sI: A−λI ⪰ 0 decided exactly", ok)
    # A5 grid rounding ties to even
    ok = Q.to_grid(Fraction(1, 2), 0) == 0 and Q.to_grid(Fraction(3, 2), 0) == 2 and Q.to_grid(Fraction(-1, 2), 0) == 0
    ok &= Q.to_grid(Fraction(-3, 2), 0) == -2 and Q.to_grid(Fraction(5, 8), 2) == 2 and Q.to_grid(Fraction(7, 8), 2) == 4
    rec("A", "grid rounding: nearest, ties to even", ok)
    # A6 unitary / antiunitary
    g = lambda L: Q.Gen({"letters": L}, 1, 0).antiunitary
    ok = (not g({"X": "+Y", "Y": "+Z", "Z": "+X"})) and g({"X": "+Y", "Y": "+X", "Z": "+Z"}) and g({"X": "-X", "Y": "+Y", "Z": "+Z"})
    ok &= not g({"X": "-X", "Y": "-Y", "Z": "+Z"}) and g({"X": "-X", "Y": "-Y", "Z": "-Z"})
    rec("A", "signed letter maps: det +1 unitary, det −1 antiunitary", ok)


# ---------------------------------------------------------------- B: exact hand-written certificates

def heis2_exact():
    H = [["X0 X1", "1/4"], ["Y0 Y1", "1/4"], ["Z0 Z1", "1/4"]]
    blocks = [{"basis": ["%s0" % a, "%s1" % a], "re": [["1/8", "1/8"], ["1/8", "1/8"]]} for a in "XYZ"]
    return {"format": Q.FORMAT, "n_sites": 2, "hamiltonian": H, "E": "-3/4", "blocks": blocks}


def op_matrix_frac(terms, k):
    """exact matrix of Σ c·word on k qubits; entries (re, im) Fractions"""
    dim = 1 << k
    R = [[Fraction(0)] * dim for _ in range(dim)]
    I = [[Fraction(0)] * dim for _ in range(dim)]
    for letters, c in terms:
        for b in range(dim):
            b2, ar, ai = apply_word(letters, b)
            R[b2][b] += c * ar
            I[b2][b] += c * ai
    return R, I


def mg_local(n):
    """Majumdar–Ghosh J2 = 1/2 ring: H + 3n/8 = Σ_i Z_i, Z_i = (1/8)Σ_pairs σ·σ + 3/8 on sites i, i+1, i+2"""
    H = {}
    for i in range(n):
        for (s, t, J) in ((i, (i + 1) % n, Fraction(1, 4)), (i, (i + 2) % n, Fraction(1, 8))):
            for a in "XYZ":
                key = "%s%d %s%d" % ((a, min(s, t), a, max(s, t)))
                H[key] = H.get(key, 0) + J
    terms = [(["I", "I", "I"], Fraction(3, 8))]
    for (p, q) in ((0, 1), (1, 2), (0, 2)):
        for a in "XYZ":
            let = ["I", "I", "I"]
            let[p] = let[q] = a
            terms.append((let, Fraction(1, 8)))
    R, I = op_matrix_frac(terms, 3)
    loc = [{"sites": [i, (i + 1) % n, (i + 2) % n], "re": [[Q.ratstr(v) for v in row] for row in R],
            "im": [[Q.ratstr(v) for v in row] for row in I]} for i in range(n)]
    return {"format": Q.FORMAT, "n_sites": n, "hamiltonian": [[k, Q.ratstr(v)] for k, v in sorted(H.items())],
            "E": Q.ratstr(Fraction(-3 * n, 8)), "local": loc}


def section_B():
    p = write(heis2_exact(), "heis2-exact.json")
    for grid in ("exact", 48):
        py = run_py(p, claim="-0.75", grid=grid)
        js = run_js(p, py, grid=grid)
        rec("B", "2-site singlet, exact Gram, grid=%s: E_cert = -3/4" % grid, py.get("E_cert") == "-3/4" and agree(py, js),
            "E_cert=%s verdict=%s agree=%s" % (py.get("E_cert"), py.get("verdict"), agree(py, js)))
    py = run_py(p, claim="-0.7499999999", grid="exact")
    rec("B", "2-site singlet: claim 1e-10 above E0 REFUSED", py.get("verdict") == "REFUSED", py.get("gap", ""))
    for n in (6, 8, 10):
        p = write(mg_local(n), "mg%d-local.json" % n)
        py = run_py(p, claim=Q.ratstr(Fraction(-3, 8)) if False else "-0.375", per_site=True, grid="exact")
        js = run_js(p, py, grid="exact")
        want = Q.ratstr(Fraction(-3 * n, 8))
        rec("B", "Majumdar–Ghosh ring N=%d by 3-site local blocks: E_cert = -3N/8" % n,
            py.get("E_cert") == want and py.get("verdict") == "CERTIFIED" and agree(py, js),
            "E_cert=%s verdict=%s agree=%s" % (py.get("E_cert"), py.get("verdict"), agree(py, js)))
    py = run_py(write(mg_local(8), "mg8b.json"), claim="-0.37499999", per_site=True, grid="exact")
    rec("B", "MG N=8: per-site claim above -3/8 REFUSED", py.get("verdict") == "REFUSED")


# ---------------------------------------------------------------- C: open-solver candidates

def section_C(quick=False):
    log = json.load(open(os.path.join(FIX, "gen-log.json")))
    names = sorted(log)
    if quick:
        names = names[:2]
    out = {}
    for name in names:
        g = log[name]
        truth = json.load(open(os.path.join(FIX, name + ".truth.json")))
        t0 = time.time()
        Eup = rayleigh(truth)
        t_ray = time.time() - t0
        rec("C", "%s: exact Rayleigh upper bound" % name, Eup >= Fraction(g["E0_ed"]) - Fraction(1, 10 ** 9),
            "E_upper=%s (ED %.12f, %.1fs)" % (Q.dec_floor(Eup, 12), g["E0_ed"], t_ray))
        variants = [("raw", g["E_scs"]), ("proj", g["E_proj"]), ("sym", g["E_scs_sym"])]
        if "E_scs_asym" in g:
            variants.append(("asym", g["E_scs_asym"]))
        for var, Es in variants:
            cand = os.path.join(FIX, "%s.%s.json" % (name, var))
            # the battery's "printed digits": the solver's number less TOL, rounded toward −∞ at 6 decimals.
            # TOL measures the SOLVER (SCS's PSD violations times n_k), not the checker; run 1 used 1e-6 and
            # 8 of 22 candidates lost more (up to 8.3e-6), see fixtures/battery-run1-stdout.txt
            claim = Q.dec_floor(Fraction(Es) - TOL, 6)
            status = g.get({"raw": "status", "proj": "status", "sym": "status_sym", "asym": "status_asym"}[var])
            t0 = time.time()
            py = run_py(cand, claim=claim)
            tp = time.time() - t0
            t0 = time.time()
            js = run_js(cand, py)
            tj = time.time() - t0
            ok_agree = agree(py, js)
            Ec = F(py["E_cert"]) if "E_cert" in py else None
            sound = Ec is not None and Ec <= Eup
            close = Ec is not None and Ec >= Fraction(Es) - TOL
            # closeness to the solver is required only when the solver says it converged; agreement and
            # soundness are required always
            need_close = status == "optimal"
            rec("C", "%s.%s: deciders agree, E_cert ≤ E_upper%s" % (name, var, ", E_cert ≥ E_solver−1e-5" if need_close else " (solver %s)" % status),
                ok_agree and sound and ((close and py.get("verdict") == "CERTIFIED") or not need_close),
                "E_cert=%s E_solver=%.12f L1raw=%.2e L1sym=%.2e verdict@%s=%s py %.1fs js %.1fs" % (
                    py.get("E_cert_dec"), Es, float(F(py["L1_raw"])), float(F(py["L1_sym"])), claim,
                    py.get("verdict"), tp, tj))
            out[name + "." + var] = {"E_cert": py.get("E_cert"), "E_cert_dec": py.get("E_cert_dec"), "E_solver": Es,
                                     "E_upper": Q.ratstr(Eup), "loss_vs_solver": float(Fraction(Es) - Ec) if Ec is not None else None, "agree": ok_agree, "solver_status": status, "claim": claim, "verdict": py.get("verdict"), "py_s": round(tp, 2), "js_s": round(tj, 2),
                                     "blocks": py.get("blocks"), "lambdas": [l["how"] for l in py.get("lambdas", [])]}
            if var == "asym":
                # without the group average the same file is a much weaker certificate
                py2 = run_py(cand, claim=claim, sym=False)
                js2 = run_js(cand, py2, sym=False)
                rec("C", "%s.asym without symmetry: E_cert drops by ≥ 0.05 (needs the average)" % name,
                    agree(py2, js2) and F(py2["E_cert"]) <= Ec - Fraction(5, 100) and py2.get("verdict") == "REFUSED",
                    "E_cert(no sym)=%s" % py2.get("E_cert_dec"))
        # claim above the truth
        cand = os.path.join(FIX, "%s.proj.json" % name)
        c = Q.dec_floor(Eup + Fraction(1, 1000), 8)
        py = run_py(cand, claim=c)
        rec("C", "%s: claim E_upper+0.001 REFUSED" % name, py.get("verdict") == "REFUSED", "claim %s" % c, red=True)
    return out


# ---------------------------------------------------------------- D: planted errors

def mutate(src, fn, name):
    c = json.load(open(src))
    fn(c)
    return write(c, name)


def section_D():
    base = os.path.join(FIX, "chain6_J05.proj.json")
    ref = run_py(base, claim="-2.250001")
    Eref = F(ref["E_cert"])
    claim = "-2.250001"
    rec("D", "reference chain6_J05.proj CERTIFIED at %s" % claim, ref["verdict"] == "CERTIFIED", ref["E_cert_dec"])

    def show(tag, p, expect_lower=True, sym=True, need=Fraction(0)):
        py = run_py(p, claim=claim, sym=sym)
        js = run_js(p, py if "E_cert" in py else None, sym=sym)
        if "refusal" in py:
            ok = py["verdict"] == "REFUSED" and ("refusal" in js)
            rec("D", tag, ok, "refused: " + py["refusal"][:70], red=True)
            return py
        lower = F(py["E_cert"]) < Eref - need
        ok = py["verdict"] == "REFUSED" and lower and agree(py, js)
        rec("D", tag, ok, "E_cert=%s (ref %s) agree=%s" % (py["E_cert_dec"], ref["E_cert_dec"], agree(py, js)), red=True)
        return py

    def perturb(c):
        G = c["blocks"][1]
        a, b = 3, 11
        G["re"][a][b] = repr(float(G["re"][a][b]) + 1e-3)
        G["re"][b][a] = repr(float(G["re"][b][a]) + 1e-3)
    show("perturbed Gram entry (+1e-3 Hermitian pair) REFUSED, E_cert lower", mutate(base, perturb, "d-perturb.json"))

    def drop(c):
        G = c["blocks"][0]
        k = next(i for i, w in enumerate(G["basis"]) if len(w.split()) == 2)
        G["basis"].pop(k)
        G["re"].pop(k)
        G["im"].pop(k)
        for row in G["re"]:
            row.pop(k)
        for row in G["im"]:
            row.pop(k)
    show("dropped monomial REFUSED, E_cert lower", mutate(base, drop, "d-drop.json"))

    def flip(c):
        for t in c["hamiltonian"]:
            if t[0] == "X0 X2":
                t[1] = repr(-float(t[1]))
                return
        raise RuntimeError("no X0 X2 term")
    py = show("wrong sign on one Hamiltonian term (X0 X2) REFUSED", mutate(base, flip, "d-flip.json"))
    py2 = show("same, with the symmetry generators declared: refused (H not invariant)",
               mutate(os.path.join(FIX, "chain6_J05.sym.json"), flip, "d-flip-sym.json"))

    def nonpsd(c):
        G = c["blocks"][0]
        k = G["basis"].index("I")
        G["re"][k][k] = repr(float(G["re"][k][k]) - 1.0)
    py = show("non-PSD Gram (identity entry −1: E* up by 1) E_cert lower", mutate(base, nonpsd, "d-nonpsd.json"))

    def badgen(c):
        c["symmetry"] = [{"sites": [2, 1, 0, 3, 4, 5]}]
    show("a generator under which H is not invariant: refused", mutate(base, badgen, "d-badgen.json"))

    def bigE(c):
        c["E"] = "5"
    py = run_py(mutate(base, bigE, "d-bigE.json"), claim=claim)
    rec("D", "stated E raised to +5: E_cert unchanged (E is never read)", py["E_cert"] == ref["E_cert"])

    p = os.path.join(TMP, "d-float.json")
    c = json.load(open(base))
    with open(p, "w") as f:
        s = json.dumps(c)
        f.write(s.replace('"re": [["%s"' % c["blocks"][0]["re"][0][0], '"re": [[%s' % c["blocks"][0]["re"][0][0], 1))
    show("a JSON float in a Gram entry: refused by both", p)

    def nf(c):
        c["blocks"][0]["basis"][1] = "X0 X0"
    show("a basis word not in normal form: refused by both", mutate(base, nf, "d-nf.json"))

    py = run_py(base, claim=claim, grid=8)
    rec("D", "coarse grid 2^-8: rounding error is charged, REFUSED", py.get("verdict") == "REFUSED" and F(py["E_cert"]) < Eref,
        "E_cert=%s" % py.get("E_cert_dec"), red=True)
    # the printed-digit rule: an 8-decimal claim exactly at the singular optimum
    py = run_py(base, claim="-0.37500000", per_site=True)
    rec("D", "per-site claim exactly at E0 = -0.375: REFUSED, reaches round-to-nearest",
        py["verdict"] == "REFUSED" and py["reaches_round_to_nearest"], "E_cert/N=%s" % py.get("E_cert_per_site_dec"))


# ---------------------------------------------------------------- E: sabotaged checkers

def sabotaged(kind):
    m = importlib.reload(importlib.import_module("qmbcheck"))
    if kind == "phase":
        orig = m.mul
        m.mul = lambda x1, z1, x2, z2: (lambda r: (r[0], r[1], (-r[2]) & 3))(orig(x1, z1, x2, z2))
    elif kind == "nolambda":
        m.lambda_lower = lambda *a, **k: (Fraction(0), "sabotaged")
    elif kind == "inflate-lambda":
        orig = m.lambda_lower
        m.lambda_lower = lambda *a, **k: (lambda r: (r[0] + Fraction(1, 10 ** 4), r[1]))(orig(*a, **k))
        m.floor_to = lambda f, den: f
    elif kind == "noresid":
        m.residual_l1 = lambda r, gens: (Fraction(0), 0, 0, 0)
    elif kind == "noinvariance":
        m.verify_invariance = lambda H, gens: None
    return m


def section_E():
    zero2 = write({"format": Q.FORMAT, "n_sites": 2, "hamiltonian": [["X0 X1", "1/4"], ["Y0 Y1", "1/4"], ["Z0 Z1", "1/4"]],
                   "E": "0", "blocks": []}, "e-zero2.json")
    field = {"n_sites": 2, "hamiltonian": [["X0 X1", "1/4"], ["Y0 Y1", "1/4"], ["Z0 Z1", "1/4"], ["Z0", "3/10"]]}
    # exact Rayleigh bound for the field model from a rational vector near its ground state
    lam = -0.25 - 0.34 ** 0.5          # ground level of the |01>,|10> sector [[-0.55, 0.5], [0.5, 0.05]]
    vec = [0, 1 << 20, int((lam + 0.55) / 0.5 * (1 << 20)), 0]
    Eup_field = rayleigh(dict(field, vector_re=vec, vector_im=[0] * 4))
    fz = write({"format": Q.FORMAT, "n_sites": 2, "hamiltonian": field["hamiltonian"], "E": "0", "blocks": [],
                "symmetry": [{"letters": {"X": "-X", "Y": "-Y", "Z": "-Z"}}]}, "e-field.json")
    nonpsd = os.path.join(TMP, "d-nonpsd.json")
    base = os.path.join(FIX, "chain6_J05.proj.json")
    Eup6 = rayleigh(json.load(open(os.path.join(FIX, "chain6_J05.truth.json"))))
    cases = [
        ("phase", base, Eup6, "Pauli phase flipped (XY = −iZ)"),
        ("nolambda", nonpsd, Eup6, "λ term dropped"),
        ("inflate-lambda", base, Eup6, "every λ raised by 1e-4"),
        ("noresid", zero2, Fraction(-3, 4), "residual term dropped"),
        ("noinvariance", fz, Eup_field, "H-invariance check skipped (time reversal vs a field)"),
    ]
    for kind, cand, Eup, what in cases:
        # control first: the honest checker on the same input fires no guard
        m = importlib.reload(importlib.import_module("qmbcheck"))
        py0 = run_py(cand, mod=m)
        js0 = run_js(cand, py0 if "E_cert" in py0 else None)
        honest_quiet = ("refusal" in py0 and "refusal" in js0) or (F(py0["E_cert"]) <= Eup and agree(py0, js0))
        m = sabotaged(kind)
        py = run_py(cand, mod=m)
        js = run_js(cand, py if "E_cert" in py else None)
        unsound = "E_cert" in py and F(py["E_cert"]) > Eup
        disagree = not agree(py, js)
        rec("E", "sabotage: %s" % what, honest_quiet and (unsound or disagree),
            "honest quiet=%s; sabotaged: E_cert>E_upper=%s, deciders disagree=%s" % (honest_quiet, unsound, disagree), red=True)
    importlib.reload(importlib.import_module("qmbcheck"))


# ---------------------------------------------------------------- F: translation-covariant blocks (Phase B extension)

TB_MODELS = ["tb_chain6_J05", "tb_chain6_J0", "tb_sq3_J05", "tb_sq4_J05", "tb_sq4_J0"]


def rayleigh_fast(truth):
    """the same exact Rayleigh quotient by the symplectic action w|b> = i^{|x∧z|}(−1)^{|z∧b|}|b⊕x>"""
    n = truth["n_sites"]
    terms = []
    for ws, c in truth["hamiltonian"]:
        x = z = 0
        if ws != "I":
            for tok in ws.split():
                k = int(tok[1:])
                if tok[0] in "XY":
                    x |= 1 << k
                if tok[0] in "YZ":
                    z |= 1 << k
        terms.append((x, z, bin(x & z).count("1") & 3, Fraction(c)))
    vr, vi = truth["vector_re"], truth["vector_im"]
    num = Fraction(0)
    for x, z, e, c in terms:
        acc = 0
        for b in range(1 << n):
            pr, pi = vr[b], vi[b]
            if not pr and not pi:
                continue
            sg = -1 if bin(z & b).count("1") & 1 else 1
            tr, ti = sg * pr, sg * pi
            for _ in range(e):
                tr, ti = -ti, tr
            b2 = b ^ x
            acc += vr[b2] * tr + vi[b2] * ti
        num += c * acc
    den = sum(a * a + b * b for a, b in zip(vr, vi))
    return num / den


def explicit_from_tblocks(cand):
    """the same certificate written as ordinary blocks over (T^u m_a), G[(a,u),(b,u')] = C_ab(u'−u), strings copied"""
    n = cand["n_sites"]
    out = {k: v for k, v in cand.items() if k != "tblocks"}
    out["blocks"] = list(cand.get("blocks", []))
    for tb in cand["tblocks"]:
        trs = tb["translations"]
        L1 = trs[0]["order"]
        L2 = trs[1]["order"] if len(trs) > 1 else 1
        p1 = trs[0]["sites"]
        p2 = trs[1]["sites"] if len(trs) > 1 else list(range(n))

        def power(p, k):
            q = list(range(n))
            for _ in range(k):
                q = [p[q[s]] for s in range(n)]
            return q
        offs = [(d1, d2) for d1 in range(L1) for d2 in range(L2)]
        perms = {}
        for d1, d2 in offs:
            a, b = power(p1, d1), power(p2, d2)
            perms[(d1, d2)] = [b[a[s]] for s in range(n)]

        def mv(word, perm):
            if word == "I":
                return "I"
            toks = [(perm[int(t[1:])], t[0]) for t in word.split()]
            return " ".join("%s%d" % (c, s) for s, c in sorted(toks))
        types = tb["types"]
        t = len(types)
        basis = [mv(m, perms[u]) for m in types for u in offs]
        idx = [(a, u) for a in range(t) for u in offs]
        re = [["0"] * len(idx) for _ in idx]
        im = [["0"] * len(idx) for _ in idx]
        for i, (a, u) in enumerate(idx):
            for j, (b, v) in enumerate(idx):
                d = "%d,%d" % ((v[0] - u[0]) % L1, (v[1] - u[1]) % L2)
                C = tb["C"].get(d)
                if C is not None:
                    re[i][j] = C["re"][a][b]
                    im[i][j] = C["im"][a][b]
        out["blocks"].append({"basis": basis, "re": re, "im": im})
    return out


def bareiss_pd(Are, Aim, scale, lam):
    """battery's own exact test that A/scale − lam·I ≻ 0 (fraction-free elimination; all leading minors > 0).
    lam is first rounded UP to the grid 2^-80, which only makes the test harder."""
    D = 1 << 80
    lam_up = Fraction(-((-lam.numerator * D) // lam.denominator), D)
    L = scale * D // Q._gcd(scale, D)
    n = len(Are)
    Mr = [[Are[i][j] * (L // scale) - (lam_up * L if i == j else 0) for j in range(n)] for i in range(n)]
    Mi = [[Aim[i][j] * (L // scale) for j in range(n)] for i in range(n)]
    Mr = [[int(v) for v in row] for row in Mr]
    prev = 1
    for k in range(n):
        p = Mr[k][k]
        if Mi[k][k] != 0 or p <= 0:
            return False
        for i in range(k + 1, n):
            ar, ai = Mr[i][k], Mi[i][k]
            rowr, rowi = Mr[i], Mi[i]
            kr, ki = Mr[k], Mi[k]
            for j in range(k + 1, n):
                br, bi = kr[j], ki[j]
                xr = p * rowr[j] - (ar * br - ai * bi)
                xi = p * rowi[j] - (ar * bi + ai * br)
                rowr[j] = xr // prev
                rowi[j] = xi // prev
        prev = p
    return True


def section_F():
    # F1 the characters and the √3 enclosure
    import cmath
    ok = True
    for t, ((cp_, cq), (sp_, sq)) in enumerate(Q.TRIG):
        z = cmath.exp(2j * cmath.pi * t / 12)
        ok &= abs((cp_ + cq * 3 ** 0.5) / 2 - z.real) < 1e-12 and abs((sp_ + sq * 3 ** 0.5) / 2 - z.imag) < 1e-12
    R3 = Q._isqrt(3 << (2 * Q.R3_BITS))
    ok &= R3 * R3 <= 3 << (2 * Q.R3_BITS) < (R3 + 1) * (R3 + 1)
    rec("F", "characters exp(2πi t/12) as (p+q√3)/2; √3 enclosure R3/2^100", ok)
    tr = json.load(open(os.path.join(FIX, "chain6_J05.truth.json")))
    rec("F", "fast Rayleigh (symplectic) = slow Rayleigh (site by site), 6 sites", rayleigh_fast(tr) == rayleigh(tr))
    log = json.load(open(os.path.join(FIX, "gen-tblock-log.json")))
    out = {}
    for name in TB_MODELS:
        if name not in log:
            rec("F", "%s: candidate present" % name, False)
            continue
        g = log[name]
        cand = os.path.join(FIX, name + ".json")
        truth = json.load(open(os.path.join(FIX, name + ".truth.json")))
        t0 = time.time()
        Eup = rayleigh_fast(truth)
        t_ray = time.time() - t0
        rec("F", "%s: exact Rayleigh upper bound" % name, Eup >= Fraction(g["E0_ed"]) - Fraction(1, 10 ** 9),
            "E_upper=%s (ED %.12f, %.1fs)" % (Q.dec_floor(Eup, 12), g["E0_ed"], t_ray))
        Es = g["E_scs"]
        claim = Q.dec_floor(Fraction(Es) - TOL, 6)
        t0 = time.time()
        py = run_py(cand, claim=claim)
        tp = time.time() - t0
        t0 = time.time()
        js = run_js(cand, py)
        tj = time.time() - t0
        Ec = F(py["E_cert"]) if "E_cert" in py else None
        need_close = g["status"] == "optimal"
        okc = agree(py, js) and Ec is not None and Ec <= Eup and (not need_close or (Ec >= Fraction(Es) - TOL and py["verdict"] == "CERTIFIED"))
        rec("F", "%s (tblocks, path avg): deciders agree, E_cert ≤ E_upper%s" % (name, ", ≥ E_solver−1e-5" if need_close else ""),
            okc, "E_cert=%s E_solver=%.12f L1sym=%.2e momenta=%d types=%s py %.1fs js %.1fs" % (
                py.get("E_cert_dec"), Es, float(F(py.get("L1_sym", "0"))), g["momenta"], g["types"], tp, tj))
        out[name] = {"E_cert": py.get("E_cert"), "E_cert_dec": py.get("E_cert_dec"), "E_solver": Es, "E_upper": Q.ratstr(Eup),
                     "agree": agree(py, js), "py_s": round(tp, 2), "js_s": round(tj, 2), "m_orbits": g["m_orbits"],
                     "types": g["types"], "status": g["status"], "verdict": py.get("verdict"), "claim": claim,
                     "lambda_hows": sorted({l["how"].split("(")[0] + ("(hinted)" if "hinted" in l["how"] else "") for l in py.get("lambdas", [])})}
        # the two orbit searches (Python: two-stage vs one-stage; JS: translations first vs exhaustive) agree
        Q.TWO_STAGE = False
        py1 = run_py(cand, lam="none")
        Q.TWO_STAGE = True
        py2 = run_py(cand, lam="none")
        js2 = run_js(cand, None)
        out1 = subprocess.run(["node", JS, cand, "--grid", "48", "--one-stage"], capture_output=True, text=True, timeout=3600)
        js1 = json.loads(out1.stdout)
        keys = ("L1_sym", "orbits", "dead_orbits")
        rec("F", "%s: orbit search, two-stage = one-stage (Python) = translations-first = exhaustive (JS)" % name,
            py2.get("orbit_search", "").startswith("two-stage") and js2.get("orbit_search") == "translations first"
            and all(py1[k] == py2[k] == js1[k] == js2[k] for k in keys),
            "orbits %s, dead %s" % (py2.get("orbits"), py2.get("dead_orbits")))
        # the same certificate as ordinary blocks
        ex = write(explicit_from_tblocks(json.load(open(cand))), name + ".explicit.json")
        pyx = run_py(ex, lam="none")
        rec("F", "%s: explicit-block rewrite has the same E* and Σ|r̄| (group average)" % name,
            pyx.get("E_star") == py.get("E_star") and pyx.get("L1_sym") == py.get("L1_sym"),
            "L1sym explicit=%.3e tblock=%.3e" % (float(F(pyx.get("L1_sym", "0"))), float(F(py.get("L1_sym", "0")))))
        pyf = run_py(cand, sym=False, lam="none")
        pyxf = run_py(ex, sym=False, lam="none")
        jsf = run_js(cand, None, sym=False)
        rec("F", "%s: no symmetry, path full = explicit blocks word for word (same residual digest)" % name,
            pyf.get("residual_digest") == pyxf.get("residual_digest") == jsf.get("residual_digest") and pyf["tblocks"][0]["path"] == "full",
            "L1raw=%.3e" % float(F(pyf.get("L1_raw", "0"))))
        lam_tb = min([F(l["lambda"]) for l in py["lambdas"] if l["kind"] == "tblock"] + [Fraction(0)])
        if name in ("tb_chain6_J05", "tb_chain6_J0", "tb_sq3_J05"):
            # the Fourier λ checked against the explicit real-space Gram by exact LDLᵀ, block by block
            c2, nn = Q.read_candidate(ex)
            okl = True
            red = False
            for bi, blk in enumerate(c2["blocks"]):
                R, I = Q.read_matrix(blk, len(blk["basis"]), "x")
                Are, Aim, sc = Q.hermitise(R, I, 48)
                tl = min(F(l["lambda"]) for l in py["lambdas"] if l["kind"] == "tblock" and l["index"] == bi)
                okl &= bareiss_pd(Are, Aim, sc, tl)
                red |= not bareiss_pd(Are, Aim, sc, tl + Fraction(1, 10 ** 6))
            rec("F", "%s: the same exact test refuses λ + 1e-6 (it can go red)" % name, red, red=True)
            rec("F", "%s: every tblock λ = min_k λ_k is < λ_min of the explicit Gram (exact Bareiss)" % name, okl,
                "min λ=%.3e" % float(lam_tb))
        # hints stripped: still sound, and the bound barely moves
        c = json.load(open(cand))
        for tb in c["tblocks"]:
            tb.pop("lambda_hints", None)
        noh = write(c, name + ".nohint.json")
        t0 = time.time()
        pyn = run_py(noh, claim=claim)
        tn = time.time() - t0
        rec("F", "%s: hints removed: E_cert within 1e-9 of the hinted one" % name,
            "E_cert" in pyn and abs(F(pyn["E_cert"]) - Ec) < Fraction(1, 10 ** 9),
            "hinted %.1fs, unhinted %.1fs" % (tp, tn))
        out[name]["unhinted_py_s"] = round(tn, 2)
    # planted errors on the 1D L = 6 model (√3 in the characters)
    base = os.path.join(FIX, "tb_chain6_J05.json")
    ref = run_py(base, claim="-2.250011")
    Eref = F(ref["E_cert"])

    def planted(tag, fn, expect="lower", sym=True):
        c = json.load(open(base))
        fn(c)
        p = write(c, "f-%d.json" % random.getrandbits(32))
        py = run_py(p, claim="-2.250011", sym=sym)
        js = run_js(p, py if "E_cert" in py else None, sym=sym)
        if expect == "refused":
            ok = "refusal" in py and "refusal" in js
            rec("F", tag, ok, py.get("refusal", "")[:70], red=True)
        else:
            ok = "E_cert" in py and F(py["E_cert"]) < Eref and py["verdict"] == "REFUSED" and agree(py, js)
            rec("F", tag, ok, "E_cert=%s (ref %s)" % (py.get("E_cert_dec"), ref.get("E_cert_dec")), red=True)

    def pert(c):
        C = c["tblocks"][1]["C"]["1,0"]
        C["re"][0][3] = repr(float(C["re"][0][3]) + 1e-3)
    planted("tblock: one C(d) entry +1e-3 (no partner): REFUSED, E_cert lower", pert)

    def order(c):
        c["tblocks"][0]["translations"][0]["order"] = 3
    planted("tblock: translation with the wrong order: refused by both", order, "refused")

    def noncomm(c):
        n = c["n_sites"]
        c["tblocks"][0]["translations"].append({"sites": [(-i) % n for i in range(n)], "order": 2})
    planted("tblock: non-commuting translations: refused by both", noncomm, "refused")

    def order5(c):
        c["tblocks"][0]["translations"][0]["order"] = 5
    planted("tblock: order 5 (characters outside Q(i,√3)): refused by both", order5, "refused")
    # sabotage: the √3 part dropped from D_k, and λ_k raised, must be caught by the JS confirmation
    for kind, what in (("drop-sqrt3", "√3 part of D_k dropped"), ("raise", "every tblock λ_k raised by 1e-6"),
                       ("avg-always", "path avg used without the group average"),
                       ("no-dead", "two-stage search never marks an orbit dead")):
        m = importlib.reload(importlib.import_module("qmbcheck"))
        py0 = run_py(base, mod=m)
        js0 = run_js(base, py0)
        quiet = agree(py0, js0)
        if kind == "drop-sqrt3":
            orig = m.TBlock.momentum_blocks

            def mb(self, _o=orig):
                for k, Pr, Pi, Qr, Qi in _o(self):
                    t = len(Qr)
                    yield k, Pr, Pi, [[0] * t for _ in range(t)], [[0] * t for _ in range(t)]
            m.TBlock.momentum_blocks = mb
        elif kind == "no-dead":
            orig2 = m.orbit_l1_two_stage

            def nodead(r, gens, T, _o=orig2, _m=m):
                # recompute with every orbit alive: the loop sign test switched off
                R = {}
                for (x, z), v in r.items():
                    c = T.canon(x, z)
                    R[c] = R.get(c, Fraction(0)) + v
                seen, sums = {}, []
                for c0 in R:
                    if c0 in seen:
                        continue
                    oid = len(sums)
                    sums.append(Fraction(0))
                    seen[c0] = (oid, 1)
                    q = [c0]
                    while q:
                        c = q.pop()
                        for g in gens:
                            nx, nz, sg = g.apply(*c)
                            c2 = T.canon(nx, nz)
                            if c2 not in seen:
                                seen[c2] = (oid, seen[c][1] * sg)
                                q.append(c2)
                for c, v in R.items():
                    oid, sg = seen[c]
                    sums[oid] += sg * v
                return sum((abs(t) for t in sums), Fraction(0)), len(sums), 0, 0
            m.orbit_l1_two_stage = nodead
        elif kind == "raise":
            orig = m.TBlock.lambdas
            m.TBlock.lambdas = lambda self, meth, _o=orig: [(k, l + Fraction(1, 10 ** 6), h) for k, l, h in _o(self, meth)]
        else:
            src = open(m.__file__).read().replace("if gens and all(p in declared for p in nontriv):", "if True:")
            ns = {"__name__": "qmb_sab", "__file__": m.__file__}
            exec(compile(src, m.__file__, "exec"), ns)

            class Mod:
                pass
            mm = Mod()
            for k2, v2 in ns.items():
                setattr(mm, k2, v2)
            m = mm
        py = run_py(base, mod=m, sym=(kind != "avg-always"))
        js = run_js(base, py if "E_cert" in py else None, sym=(kind != "avg-always"))
        rec("F", "sabotage: %s" % what, quiet and not agree(py, js),
            "honest quiet=%s; sabotaged deciders disagree=%s" % (quiet, not agree(py, js)), red=True)
    importlib.reload(importlib.import_module("qmbcheck"))
    return out


def main():
    quick = "--quick" in sys.argv
    t0 = time.time()
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else "ABCDEF"
    cres = {}
    if "A" in only:
        section_A()
    if "B" in only:
        section_B()
    if "C" in only:
        cres = section_C(quick)
    if "D" in only:
        section_D()
    if "E" in only:
        section_E()
    if "F" in only:
        cres["tblocks"] = section_F()
    tests = [r for r in RESULTS if not r["red"]]
    reds = [r for r in RESULTS if r["red"]]
    summary = {"tests_passed": sum(r["ok"] for r in tests), "tests": len(tests),
               "reds_fired": sum(r["ok"] for r in reds), "reds": len(reds), "seconds": round(time.time() - t0, 1)}
    print("\nSUMMARY tests %d/%d pass, red controls %d/%d fired, %.1f s" % (
        summary["tests_passed"], summary["tests"], summary["reds_fired"], summary["reds"], summary["seconds"]))
    if "--json" in sys.argv:
        with open(sys.argv[sys.argv.index("--json") + 1], "w") as f:
            json.dump({"summary": summary, "results": RESULTS, "candidates": cres}, f, indent=1)
    ok = summary["tests_passed"] == summary["tests"] and summary["reds_fired"] == summary["reds"]
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
