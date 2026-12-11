#!/usr/bin/env python3
# read_a7.py -- method A of corpus/neuron-allen/lane7.plan.json, the seventh record of the neuron-allen lane
# (certs/neuron-allen-7.json): corpus/neuron-allen/PREREG-6.md (can two gates compute noisy 3-bit parity?), items
# P0(a), P0(b), P1, P2-, P3-, P4-, the Lean side, and the logs of the two exact checkers W1 and W2 and of the proposer.
#
# It decides nothing. It reads, and reports as one JSON object on stdout:
#   - the logs instruments/neuron-allen/lean/check6/run6.sh wrote (Lean 4.35.0, the first lane's Mathlib pin, run on
#     the Mac on 2026-12-11, 03:54:58Z-03:55:50Z): the Lean sources re-hashed against check6/SHA256SUMS (the two
#     exports were deleted after the run and the toolchain lives outside the repository: those lines are listed, not
#     re-hashed); the exits of lake build, the export, #print axioms and axioms_check.py; the axioms #print axioms
#     printed for each declaration, parsed here apart from axioms_check.py; the writer's verdict.txt, counted;
#   - for each item its Lean theorem, whether it was exported, its axioms, the statement as the source states it (from
#     "theorem" to ":="), the non-integer rational constants of that statement (sign dropped, lowest terms, sorted),
#     and the bounds it puts on a circuit's gate count; P0(a)'s one-gate clause; the binders P2- denies;
#   - red controls R5, R6 and R7 as the Lean side ran them (Neuron/ParityLB/Red/Controls.lean, Sorry.lean, tamper6.py):
#     the witnesses read from the source, each fail_if_success script compared line by line with the proof it copies;
#   - the work log against the seal, and the session's re-run in check6-rerun1 against the writer's run;
#   - whether nanoda, con-leche, leanexport and lean are the binaries the first lane calibrated (kcheck/SHA256SUMS);
#   - the checkers: W1's calib-log.jsonl and W2's calibration log, line by line (C1-C4, R1-R4); C5 (W1's accepted
#     candidates at r = 1/5 and W2's candidates.log); the proposer's r = 1/4 summary as a count; both folders re-hashed
#     against their own SHA256SUMS; the times of each, against the seal and against the search;
#   - its own red controls, run live: a copy of one log with one planted failing line, read again; each must flip the
#     field it plants into, and a plant aimed at one item must move no other item.
# Lean, W1, W2 and the proposer are not run here. Method B (read_b7.mjs, Node.js) reads the HOL4 side and the same
# checker logs apart; the two share no code.
# Written 2026-12-11 by Claude (the AI model). MIT.
import hashlib, json, os, re, shutil, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LEAN = os.path.join(ROOT, "instruments", "neuron-allen", "lean")
KCHECK1 = os.path.join(ROOT, "instruments", "neuron-allen", "kcheck", "SHA256SUMS")
PLB = os.path.join(ROOT, "corpus", "neuron-allen", "parity-lb")
W1 = os.path.join(PLB, "w1")
W2 = os.path.join(PLB, "w2")
PATHS = {
    "check": os.path.join(LEAN, "check6"),
    "rerun": os.path.join(LEAN, "check6-rerun1"),
    "w1calib": os.path.join(W1, "calib-log.jsonl"),
    "w2log": os.path.join(W2, "logs", "calibration-20261211T031344Z.log"),
    "w2cands": os.path.join(W2, "logs", "candidates.log"),
    "search": os.path.join(W1, "search-r1_4.summary.json"),
}
SEAL = "2026-12-11T03:07:39Z"   # PREREG-6's seal, commit 60fd74d8
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
NS = "Neuron.ParityLB."
ITEMS = ["P0a", "P0b", "P1", "P2minus", "P3minus", "P4minus"]
ITEMS_SRC = "Neuron/ParityLB/Items.lean"
CORE_SRC = "Neuron/ParityLB/Core.lean"
CONTROLS = "Neuron/ParityLB/Red/Controls.lean"
NOT_IN_REPO = ("neuron6.ndjson", "neuron6-red7.ndjson")
LINES = ["C1a", "C1b", "C2a", "C2b", "C3a", "C3b", "C4", "R1", "R2", "R3a", "R3b", "R4"]
NUMBER = re.compile(r"(?<![\w.])([0-9]+(?:\.[0-9]+)?)(?:\s*/\s*([0-9]+))?(?![\w.])")
BLOCK_END = re.compile(r"\n(?=/--|/-!|theorem |def |end |abbrev |structure |namespace |open |noncomputable |set_option )")


def text(d, name):
    with open(os.path.join(d, name), encoding="utf-8") as f:
        return f.read()


def sha_file(p):
    try:
        with open(p, "rb") as fh:
            return hashlib.sha256(fh.read()).hexdigest()
    except OSError:
        return None


def exit_of(t, prefix):
    """the integer after the one line that starts with prefix; None when no line or more than one does"""
    found = [l[len(prefix):] for l in t.splitlines() if l.startswith(prefix)]
    if len(found) != 1:
        return None
    m = re.match(r"(-?[0-9]+)", found[0])
    return int(m.group(1)) if m else None


def first(t):
    lines = [l for l in t.splitlines() if l.strip()]
    return lines[0] if lines else ""


def axioms_printed(t):
    """declaration -> sorted axioms, as #print axioms printed them; a declaration printed twice is not read (None)"""
    seen = {}
    for line in t.splitlines():
        m = re.match(r"^'([^']+)' depends on axioms: \[([^\]]*)\]$", line)
        z = re.match(r"^'([^']+)' does not depend on any axioms$", line)
        if m:
            name, ax = m.group(1), sorted(a.strip() for a in m.group(2).split(",") if a.strip())
        elif z:
            name, ax = z.group(1), []
        else:
            continue
        seen[name] = None if name in seen else ax
    return seen


def fractions(stmt):
    """the non-integer rational constants of a statement, sign dropped, in lowest terms, distinct, ascending"""
    vals = set()
    for m in NUMBER.finditer(stmt):
        v = Fraction(m.group(1)) / (Fraction(m.group(2)) if m.group(2) else 1)
        if v.denominator != 1:
            vals.add(v)
    return [str(v) for v in sorted(vals)]


def gate_bounds(stmt):
    """the bounds a Lean statement puts on a circuit's gate count, C.length: a list has length 0 or more, so an upper
    bound with no lower one reads as at least 0"""
    lo = [int(x) for x in re.findall(r"(\d+) ≤ C\.length", stmt)]
    hi = [int(x) for x in re.findall(r"C\.length ≤ (\d+)", stmt)]
    if not lo and not hi:
        return {"atLeast": None, "atMost": None}
    return {"atLeast": max(lo) if lo else 0, "atMost": min(hi) if hi else None}


def block(src, kind, name):
    """the text of a top-level declaration, from its keyword to the next top-level one"""
    m = re.search(r"^" + kind + " " + re.escape(name) + r"\b", src, re.M)
    if not m:
        return None
    e = BLOCK_END.search(src, m.end())
    return src[m.start():e.start() if e else len(src)]


def statement_of(src, name):
    """the statement as the source states it: from 'theorem name' to the first ':=' that ends it, one line"""
    b = block(src, "theorem", name)
    m = b and re.match(r"theorem " + re.escape(name) + r"\b(.*?)\s:=(?:\s|$)", b, re.S)
    return None if not m else " ".join(("theorem " + name + m.group(1)).split())


def lines_of(chunk):
    return [l.strip() for l in chunk.splitlines() if l.strip() and not l.strip().startswith("--")]


def proof_lines(src, name):
    """the lines of a theorem's tactic proof, after its ':= by', comments left out"""
    b = block(src, "theorem", name)
    m = b and re.search(r"\s:= by\n(.*)$", b, re.S)
    return None if not m else lines_of(m.group(1))


def failing_script(src, name):
    """the lines of the script a fail_if_success block runs on its variant, comments left out"""
    b = block(src, "theorem", name)
    m = b and re.search(r"fail_if_success\n\s*have _h :.*?:= by\n(.*?)\n  trivial", b, re.S)
    return None if not m else lines_of(m.group(1))


def rat(s):
    """a number as the Lean source writes it ('1 / 2', '-(1 / 2)', '-1 / 4', '-2', '0') as a fraction in lowest terms"""
    t = "".join(s.split())
    neg = t.startswith("-")
    t = t[1:] if neg else t
    if t.startswith("(") and t.endswith(")"):
        t = t[1:-1]
    v = Fraction(t)
    return str(-v if neg else v)


def two_gate(a, c, u, v, d):
    return {"a": [rat(x) for x in a.split(",")], "c": rat(c), "u": [rat(x) for x in u.split(",")], "v": rat(v), "d": rat(d)}


def lean_args(s, n):
    """the first n arguments of an application as Lean writes them: ![...], a parenthesised term, or one token"""
    out, i = [], 0
    while len(out) < n and i < len(s):
        while i < len(s) and s[i] == " ":
            i += 1
        if s.startswith("![", i):
            j = s.index("]", i)
            out.append(s[i + 2:j]); i = j + 1
        elif s[i] == "(":
            depth, j = 0, i
            while True:
                depth += {"(": 1, ")": -1}.get(s[j], 0)
                if depth == 0:
                    break
                j += 1
            out.append(s[i + 1:j]); i = j + 1
        else:
            j = i
            while j < len(s) and s[j] not in " )":
                j += 1
            out.append(s[i:j]); i = j
    return out if len(out) == n else None


def sums_of(t):
    out = {}
    for line in t.splitlines():
        if line:
            h, f = line.split("  ", 1)
            out[f] = h
    return out


def rehash_folder(d):
    """every file a folder's own SHA256SUMS lists, re-hashed: { files, match }"""
    sums = sums_of(text(d, "SHA256SUMS"))
    ok = len(sums) > 0 and all(sha_file(os.path.join(d, f)) == h for f, h in sums.items())
    return {"files": len(sums), "match": ok}


def read_lean(p):
    check = p["check"]
    sums = sums_of(text(check, "SHA256SUMS"))
    rehashed, listed = [], []
    match = len(sums) > 0
    for f, h in sorted(sums.items()):
        if f.startswith("~") or f in NOT_IN_REPO:
            listed.append(f)
            continue
        ok = sha_file(os.path.normpath(os.path.join(PATHS["check"], f))) == h   # the files, not a copy of the logs
        match = match and ok
        rehashed.append(f)
    build, ax, axc = text(check, "build.out"), text(check, "axioms.out"), text(check, "axioms_check.out")
    decls = [l.strip() for l in text(check, "decls.txt").splitlines() if l.strip()]
    printed = axioms_printed(ax)
    nan, lec = text(check, "nanoda-neuron6.out"), text(check, "leche-neuron6.out")
    nanoda = {"exit": exit_of(nan, "nanoda neuron6 exit="), "line": first(nan)}
    nanoda["accepts"] = nanoda["exit"] == 0 and re.match(r"^Checked [0-9]+ declarations with no typechecker errors", nanoda["line"]) is not None
    leche = {"exit": exit_of(lec, "con-leche neuron6 exit="), "line": first(lec)}
    leche["accepts"] = leche["exit"] == 0 and re.match(r"^con-leche: accepted [0-9]+ declarations", leche["line"]) is not None
    verdict = text(check, "verdict.txt").splitlines()
    lean = {
        "sourcesRehashed": rehashed, "sourcesListedNotRehashed": listed, "sourcesMatch": match,
        "buildExit": exit_of(build, "lake build exit="), "exportExit": exit_of(build, "export exit="),
        "axiomsExit": exit_of(ax, "axioms exit="),
        "axiomsCheck": {"exit": exit_of(axc, "axioms_check exit="),
                        "summary": next((l for l in axc.splitlines() if l.startswith("axioms_check: ")), None)},
        "declarations": len(decls),
        "nanoda": nanoda, "leche": leche,
        "run": {"started": text(check, "started.txt").strip(), "finished": text(check, "finished.txt").strip()},
        "writersVerdict": {"holds": sum(1 for l in verdict if l.startswith("HOLDS ")),
                           "fails": sum(1 for l in verdict if l.startswith("FAILS ")),
                           "exit": exit_of("\n".join(verdict), "run6 exit=")},
        "p5Declared": sorted(d for d in decls if "P5" in d),
    }
    together = lean["sourcesMatch"] and lean["buildExit"] == 0 and lean["exportExit"] == 0 and lean["axiomsExit"] == 0 \
        and nanoda["accepts"] and leche["accepts"]
    src = text(LEAN, ITEMS_SRC)

    def theorem(n, ns=NS, source=None):
        decl = ns + n
        stmt = statement_of(source or src, n)
        axioms = printed.get(decl)
        ok = bool(together and decl in decls and axioms is not None and set(axioms) <= ALLOWED and stmt is not None)
        return decl, stmt, axioms, ok

    items = {}
    for it in ITEMS:
        decl, stmt, axioms, ok = theorem(it)
        row = {"theorems": [decl], "exported": decl in decls, "axioms": axioms, "statement": stmt, "proved": ok,
               "fractions": None if stmt is None else fractions(stmt[len("theorem " + it):]),
               "gates": None if stmt is None else gate_bounds(stmt)}
        items[it] = row
    s0 = items["P0a"]["statement"] or ""
    items["P0a"]["oneGateVZero"] = "(C.length = 1 → v = 0)" in s0
    s2 = items["P2minus"]["statement"] or ""
    m2 = re.match(r"^theorem P2minus : ¬ ∃ (.*?), ComputesPar \(TwoGate ([a-z ]+)\) \(1 / 4\)$", s2)
    items["P2minus"]["deniesExistsOf"] = None if not m2 else \
        [n for grp in re.findall(r"\(([a-z ]+) :", m2.group(1)) for n in grp.split()]
    for it in ("P3minus", "P4minus"):
        items[it]["fewestGatesInStatement"] = None if items[it]["gates"] is None else items[it]["gates"]["atLeast"]
        d, s, a, ok = theorem("nil_not_computes")
        items[it]["emptyCircuitNeverParity"] = {"theorem": d, "statement": s, "proved": ok}
    d, s, a, ok = theorem("R2_eq")
    items["P2minus"]["beyond"] = {"theorems": [d], "statement": s, "axioms": a, "proved": ok,
                                  "fractions": None if s is None else fractions(s[len("theorem R2_eq"):])}

    # red controls R5 and R6: Controls.lean, built, exported, checked by both kernels
    csrc, core = text(LEAN, CONTROLS), text(LEAN, CORE_SRC)
    RNS = NS + "Red."
    red = {}
    for n in ("twoGate_p1", "red5_fifth_false", "twoGate_c2", "red5_zero_false", "red5_script_fails",
              "red6_script_fails", "red6_false"):
        red[n] = {"exported": RNS + n in decls, "axioms": printed.get(RNS + n)}

    def where(n, pat, kind="theorem"):
        b = block(csrc, kind, n)
        return b and re.search(pat, b, re.S)
    tup = r"refine h ⟨!\[([^\]]*)\], ([^,]+), !\[([^\]]*)\], ([^,]+), ([^,]+), fun"
    for n in ("red5_fifth_false", "red5_zero_false"):
        w, r = where(n, tup), where(n, r"theorem " + n + r" : ¬ P2minusAt (\([^()]*\)|\S+) := by")
        red[n]["witness"] = None if not (w and r) else {"twoGate": two_gate(*w.groups()), "radius": rat(r.group(1))}
    # P2minusAt is P2-'s statement with the radius as its argument
    pa = block(csrc, "def", "P2minusAt")
    pm = re.search(r"def P2minusAt \(r : ℝ\) : Prop :=\s*(.*)$", pa or "", re.S)
    body = " ".join(pm.group(1).split()) if pm else None
    red["P2minusAt"] = {"isP2minusAtR": bool(body and s2 and s2.startswith("theorem P2minus : ") and
                                             s2[len("theorem P2minus : "):].replace("(1 / 4)", "r") == body and
                                             s2.count("(1 / 4)") == 1)}
    # R5's script: P2core's proof, with every ball at radius 1/5 in place of 1/4, after P2minus's rintro
    f5, core_p, p2_p = failing_script(csrc, "red5_script_fails"), proof_lines(core, "P2core"), proof_lines(src, "P2minus")
    red["red5_script_fails"]["failIfSuccess"] = f5 is not None
    red["red5_script_fails"]["isP2proofAtFifth"] = bool(
        f5 and core_p and p2_p and f5[0] == p2_p[0] and
        [l.replace("InBallL (1 / 4)", "InBallL (1 / 5)") for l in core_p] == f5[1:] and
        sum(l.count("InBallL (1 / 4)") for l in core_p) == 18)
    # R6's script: red5_fifth_false's script after its refine (the P1 route), at 1/4 in place of 1/5
    f6, w5 = failing_script(csrc, "red6_script_fails"), proof_lines(csrc, "red5_fifth_false")
    tail5 = None
    if w5:
        k = next((i for i, l in enumerate(w5) if l.startswith("rw [twoGate_p1]")), None)
        tail5 = None if k is None else w5[k:]
    red["red6_script_fails"]["failIfSuccess"] = f6 is not None
    red["red6_script_fails"]["isFifthWitnessScriptAtQuarter"] = bool(
        f6 and tail5 and f6[0] == "intro b y hy" and [l.replace("1 / 5", "1 / 4") for l in tail5] == f6[1:])
    # R6's statement and its point
    r6 = block(csrc, "def", "R6Witness")
    m6 = r6 and re.search(r"ComputesPar \(TwoGate (.*)\) \(1 / 4\)\s*$", " ".join(r6.split()))
    g6 = lean_args(m6.group(1), 5) if m6 else None
    red["R6Witness"] = {"twoGate": two_gate(*g6) if g6 else None, "radius": "1/4" if m6 else None}
    w6 = where("red6_false", r"h !\[(true|false), (true|false), (true|false)\] !\[([^\]]*)\]")
    red["red6_false"]["witness"] = None if not w6 else {
        "ball": [int(w6.group(i) == "true") for i in (1, 2, 3)], "point": [rat(x) for x in w6.group(4).split(",")]}
    # R7, first half: a theorem closed by sorry, compiled alone; the axiom check must refuse it
    s_out, s_chk = text(check, "red7-sorry.out"), text(check, "red7-check.out")
    sorry_ax = axioms_printed(s_out).get(RNS + "red7_sorry")
    red["red7_sorry"] = {
        "leanExit": exit_of(s_out, "lean exit="), "axioms": sorry_ax,
        "sorryAx": sorry_ax is not None and "sorryAx" in sorry_ax,
        "checkExit": exit_of(s_chk, "axioms_check exit="),
        "checkRefused": ("REFUSED " + RNS + "red7_sorry: sorryAx") in s_chk.splitlines(),
    }
    # R7, second half: P2-'s statement pointed at P2+ in the export; both kernels must refuse
    t_txt, t_nan, t_lec = text(check, "tamper6.txt"), text(check, "nanoda-neuron6-red7.out"), text(check, "leche-neuron6-red7.out")
    td = re.search(r"the type of (\S+) changed from node \d+ \(Not \(Exists \.\.\.\), P2-\) to node \d+ \(Exists \.\.\., P2\+\)", t_txt)
    la = re.search(r"\[at theorem (\S+),", first(t_lec))
    tamper = {
        "tamperExit": exit_of(t_txt, "tamper exit="), "statementChanged": td.group(1) if td else None,
        "nanodaExit": exit_of(t_nan, "nanoda neuron6-red7 exit="), "nanodaFailedAssertion": "assertion failed" in t_nan,
        "lecheExit": exit_of(t_lec, "con-leche neuron6-red7 exit="), "lecheRefusedAt": la.group(1) if la else None,
    }
    # the kernels and the toolchain are the binaries the first lane calibrated (certs/neuron-allen.json, k2)
    first_lane = sums_of(text(os.path.dirname(KCHECK1), "SHA256SUMS"))
    bins = [f for f in sums if f.startswith("~")]
    lean["kernelsAsFirstLane"] = {"binaries": sorted(f.rsplit("/", 1)[-1] for f in bins),
                                  "same": len(bins) == 4 and all(first_lane.get(f) == sums[f] for f in bins)}
    # the writer's work log, against the seal; how the proof was found (kept, not evidence)
    started = text(os.path.join(LEAN, "check6", "attempts"), "work-started.txt").strip()
    explore = first(text(os.path.join(LEAN, "check6", "attempts", "explore"), "INDEX.txt"))
    work = {"started": started, "afterSeal": bool(re.match(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$", started)) and started > SEAL,
            "explorationKeptAsNotEvidence": explore.startswith("How P2core was found (rule D8: kept, not evidence")}
    # the session's re-run, against the writer's run
    rr = p["rerun"]
    rv = text(rr, "verdict.txt").splitlines()
    rerun = {"sumsIdentical": text(rr, "SHA256SUMS") == text(check, "SHA256SUMS"),
             "exportsListed": sorted(f for f in sums_of(text(rr, "SHA256SUMS")) if f in NOT_IN_REPO),
             "verdict": {"holds": sum(1 for l in rv if l.startswith("HOLDS ")), "fails": sum(1 for l in rv if l.startswith("FAILS ")),
                         "exit": exit_of("\n".join(rv), "run6 exit=")},
             "run": {"started": text(rr, "started.txt").strip(), "finished": text(rr, "finished.txt").strip()}}
    return {"lean": lean, "items": items, "itemIds": sorted(k for k, v in items.items() if v["proved"]), "red": red,
            "tamper": tamper, "work": work, "rerun": rerun}


def read_checkers(p):
    """W1's and W2's calibration logs, C5, and the proposer's r = 1/4 count"""
    w1 = {}
    w1_summary = None
    with open(p["w1calib"], encoding="utf-8") as f:
        for raw in f:
            if not raw.strip():
                continue
            o = json.loads(raw)
            if "line" not in o:
                w1_summary = o
                continue
            accept = o.get("w1_verdict") == "accept"
            row = {"verdict": o.get("w1_verdict"), "expected": o.get("expected"), "holds": o.get("holds"),
                   "certified": [o.get("systems_infeasible_with_verified_certificate"), o.get("systems")] if accept else None,
                   "pointFails": None if accept else o.get("w1_point_fails_by_calibrate_evaluator"),
                   "handPointFails": None if accept else (o.get("prereg_point") or {}).get("fails_by_calibrate_evaluator")}
            w1[o["line"]] = None if o["line"] in w1 else row
    w2, cur = {}, None
    log = text(os.path.dirname(p["w2log"]), os.path.basename(p["w2log"])).splitlines()
    for line in log:
        m = re.match(r"^--- (\S+) \S+$", line)
        if m:
            cur = m.group(1) if m.group(1) in LINES else None
            if cur:
                w2[cur] = {"verdict": None, "expected": None, "systems": None, "feasible": None, "asRequired": False,
                           "fired": False, "handPointsChecked": 0}
            continue
        if not cur:
            continue
        m = re.match(r"^[CR]\d \[.*\] expect (ACCEPT|REJECT), W2 (ACCEPT|REJECT) \((\d+) systems, (\d+) feasible\) -> (.*)$", line)
        if m:
            w2[cur].update({"expected": m.group(1).lower(), "verdict": m.group(2).lower(), "systems": int(m.group(3)),
                            "feasible": int(m.group(4)), "asRequired": m.group(5) == "AS REQUIRED"})
        elif re.match(r"^   [CR]\d FIRED$", line):
            w2[cur]["fired"] = True
        elif line.startswith("   hand point ") and line.endswith("-> checked"):
            w2[cur]["handPointsChecked"] += 1
    w2_end = next((l for l in log if l.startswith("W2 calibration ALL FIRED ")), None)
    calibration = {k: {"W1": w1.get(k), "W2": w2.get(k)} for k in LINES}
    # C5: W1's accepted candidates at r = 1/5, and what W2 said of them
    c5 = {"w1": {}, "w1AcceptedFiles": []}
    for mode in ("grid", "local", "cegis"):
        s = json.loads(text(os.path.join(W1, "c5"), "c5-" + mode + ".summary.json"))
        acc = s.get("accepted")
        c5["w1"][mode] = {"r": s.get("r"), "accept": (s.get("counts") or {}).get("accept"), "finished": s.get("finished_utc")}
        if acc:
            fn = os.path.join(W1, "c5", "c5-accepted-" + mode + ".json")
            fo = json.loads(text(os.path.dirname(fn), os.path.basename(fn)))
            same = all(fo.get(k) == acc["candidate"].get(k) for k in ("a", "c", "u", "v", "d", "r"))
            c5["w1AcceptedFiles"].append({"mode": mode, "sha256": sha_file(fn), "asLogged": same, "r": fo.get("r")})
    cl = text(os.path.dirname(p["w2cands"]), os.path.basename(p["w2cands"])).splitlines()
    w2acc, w2times, radii, names_ok, outs_ok = [], [], set(), True, True
    for line in cl:
        m = re.match(r"^(\S+) sha256 ([0-9a-f]{64}) (\S+) exit (\d+) output (\S+)", line)
        if not m:
            continue
        cf = os.path.join(W2, "candidates", m.group(2) + ".json")
        names_ok = names_ok and sha_file(cf) == m.group(2)
        try:
            radii.add(json.loads(text(os.path.dirname(cf), os.path.basename(cf))).get("r"))
        except (OSError, ValueError):
            radii.add(None)
        out = os.path.join(W2, m.group(5))
        try:
            outs_ok = outs_ok and ("W2 ACCEPT: every Lemma R system is infeasible" in text(os.path.dirname(out), os.path.basename(out))) == (m.group(3) == "ACCEPT")
        except OSError:
            outs_ok = False
        w2times.append(m.group(1))
        if m.group(3) == "ACCEPT" and m.group(4) == "0":
            w2acc.append(m.group(2))
    c5["w2"] = {"accepted": sorted(w2acc), "lines": len(w2times), "namesAreHashes": names_ok, "outputsSay": outs_ok,
                "radii": sorted(r for r in radii if r is not None) if None not in radii else None,
                "at": sorted(set(w2times))}
    w1shas = {x["sha256"] for x in c5["w1AcceptedFiles"]}
    c5["acceptedByBoth"] = sorted(s for s in w2acc if s in w1shas)
    # the proposer's search at r = 1/4: a count, never an item's evidence
    s = json.loads(text(os.path.dirname(p["search"]), os.path.basename(p["search"])))
    cnt = s.get("counts") or {}
    wall = s.get("wall_seconds")
    search = {"r": s.get("r"), "started": s.get("started_utc"), "finished": s.get("finished_utc"),
              "wallSeconds": int(wall) if isinstance(wall, float) and wall.is_integer() else wall,
              "underCap": isinstance(wall, (int, float)) and wall <= 7200,
              "candidates": cnt.get("candidates"), "sentToW1": cnt.get("sent_to_w1"), "accepted": cnt.get("accept"),
              "rejected": cnt.get("reject"), "duplicates": cnt.get("duplicate"), "w1Errors": cnt.get("w1_error"),
              "acceptedCandidate": s.get("accepted"), "standing": s.get("standing")}
    # the times, against the seal and against the search
    w1_end = (w1_summary or {}).get("finished_utc")
    w2_end_t = w2_end.split(" ")[-1] if w2_end else None
    grid_end = c5["w1"]["grid"]["finished"]
    order = {"w1CalibrationFinished": w1_end, "w2CalibrationFinished": w2_end_t, "c5GridAcceptedBy": grid_end,
             "searchStarted": search["started"], "searchFinished": search["finished"],
             "w2CheckedC5At": c5["w2"]["at"],
             "calibratedAfterSeal": bool(w1_end and w2_end_t and w1_end > SEAL and w2_end_t > SEAL),
             "w1CalibratedBeforeSearch": bool(w1_end and grid_end and search["started"] and w1_end <= search["started"] and grid_end <= search["started"]),
             "w2CalibratedBeforeAnyCheck": bool(w2_end_t and c5["w2"]["at"] and all(w2_end_t <= t for t in c5["w2"]["at"])),
             "w2SawNoCandidateFromQuarter": c5["w2"]["radii"] is not None and all(Fraction(r) < Fraction(1, 4) for r in c5["w2"]["radii"])}
    return {"calibration": calibration, "w1AllHold": (w1_summary or {}).get("all_hold"),
            "w2AllFired": w2_end is not None and log[-1:] == ["exit 0"],
            "w1Folder": rehash_folder(W1), "w2Folder": rehash_folder(W2),
            "c5": c5, "search": search, "order": order}


def read(p):
    out = read_lean(p)
    out["checkers"] = read_checkers(p)
    return out


def planted(base, key, edit, pick, target=None):
    """copy the file or folder p[key], plant one failing line with edit(copy), read again with the copy in its place;
    return what pick takes from it and, when the plant targets an item, the other items whose standing moved from the
    unplanted reading (base): a planted failure must be read as itself and only itself, whatever the real logs say"""
    tmp = tempfile.mkdtemp(prefix="read-a7-")
    try:
        src = PATHS[key]
        dst = os.path.join(tmp, os.path.basename(src))
        (shutil.copytree if os.path.isdir(src) else shutil.copyfile)(src, dst)
        edit(dst)
        p = dict(PATHS)
        p[key] = dst
        o = read(p)
        got = pick(o)
        if target is not None:
            got["othersMoved"] = sorted(k for k in ITEMS if k != target and o["items"][k]["proved"] != base["items"][k]["proved"])
        return got
    finally:
        shutil.rmtree(tmp)


def plant(path, prefix, new):
    """every line of the file that starts with prefix is replaced by new(line); with no such line, new(None) is added"""
    with open(path, encoding="utf-8") as f:
        lines = f.read().split("\n")
    hit = [i for i, l in enumerate(lines) if l.startswith(prefix)]
    if hit:
        for i in hit:
            lines[i] = new(lines[i])
    else:
        lines.insert(len(lines) - 1 if lines and lines[-1] == "" else len(lines), new(None))
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def reader_red(base):
    flip = lambda l: ("0" if l[0] != "0" else "1") + l[1:]
    j = os.path.join
    return {
        "sorryInP2minus": planted(base, "check",
            lambda d: plant(j(d, "axioms.out"), "'Neuron.ParityLB.P2minus' ", lambda l: "'Neuron.ParityLB.P2minus' depends on axioms: [propext, sorryAx, Classical.choice, Quot.sound]"),
            lambda o: {"plantedIn": "check6/axioms.out", "P2minusProved": o["items"]["P2minus"]["proved"]}, target="P2minus"),
        "nanodaRefuses": planted(base, "check",
            lambda d: plant(j(d, "nanoda-neuron6.out"), "nanoda neuron6 exit=", lambda l: "nanoda neuron6 exit=1"),
            lambda o: {"plantedIn": "check6/nanoda-neuron6.out", "provedCount": len(o["itemIds"])}),
        "lecheAcceptsTampered": planted(base, "check",
            lambda d: plant(j(d, "leche-neuron6-red7.out"), "con-leche neuron6-red7 exit=", lambda l: "con-leche neuron6-red7 exit=0"),
            lambda o: {"plantedIn": "check6/leche-neuron6-red7.out", "lecheExit": o["tamper"]["lecheExit"]}),
        "hashChanged": planted(base, "check",
            lambda d: plant(j(d, "SHA256SUMS"), "", lambda l: flip(l) if l and l.endswith("../Neuron/ParityLB/Items.lean") else l),
            lambda o: {"plantedIn": "check6/SHA256SUMS", "sourcesMatch": o["lean"]["sourcesMatch"], "provedCount": len(o["itemIds"])}),
        "exitLineTwice": planted(base, "check",
            lambda d: plant(j(d, "build.out"), "lake build exit=", lambda l: (l or "lake build exit=0") + "\n" + (l or "lake build exit=0")),
            lambda o: {"plantedIn": "check6/build.out", "buildExit": o["lean"]["buildExit"], "provedCount": len(o["itemIds"])}),
        "rerunDiffers": planted(base, "rerun",
            lambda d: plant(j(d, "SHA256SUMS"), "", lambda l: flip(l) if l and l.endswith("  neuron6.ndjson") else l),
            lambda o: {"plantedIn": "check6-rerun1/SHA256SUMS", "sumsIdentical": o["rerun"]["sumsIdentical"]}),
        "w1RejectsC4": planted(base, "w1calib",
            lambda f: plant(f, '{"line": "C4"', lambda l: l.replace('"w1_verdict": "accept"', '"w1_verdict": "reject"')),
            lambda o: {"plantedIn": "w1/calib-log.jsonl", "C4": o["checkers"]["calibration"]["C4"]["W1"]["verdict"]}),
        "searchAcceptsOne": planted(base, "search",
            lambda f: plant(f, '  "accept": 0,', lambda l: '  "accept": 1,'),
            lambda o: {"plantedIn": "w1/search-r1_4.summary.json", "accepted": o["checkers"]["search"]["accepted"]}),
    }


def main():
    out = read(PATHS)
    out["reader"] = "A: the Lean side of PREREG-6 (instruments/neuron-allen/lean/check6) and the checkers' logs, read by read_a7.py"
    out["readerRed"] = reader_red(read(PATHS))
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
