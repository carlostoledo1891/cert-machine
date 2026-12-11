#!/usr/bin/env python3
# read_a6.py -- method A of corpus/neuron-allen/lane6.plan.json, the sixth record of the neuron-allen lane
# (certs/neuron-allen-6.json): corpus/neuron-allen/PREREG-5.md, items E1-E5, the Lean side.
#
# It decides nothing. It reads the logs that instruments/neuron-allen/lean/check5/run5.sh wrote (Lean 4.35.0, the
# first lane's Mathlib pin, run once on the Mac on 2026-12-11, 02:01:17Z-02:02:04Z) and reports them as one JSON
# object on stdout:
#   - the Lean sources re-hashed against check5/SHA256SUMS (the two exports were deleted after the run and the
#     toolchain binaries live outside the repository: those lines are listed, not re-hashed);
#   - the exits of lake build, the export, #print axioms and axioms_check.py; the axioms #print axioms printed for
#     each declaration, parsed here apart from axioms_check.py; the writer's own verdict.txt, counted;
#   - the lines of the two external kernels on the export (nanoda, con-leche) and on the tampered export;
#   - for each item of PREREG-5 its Lean theorems, whether they were exported, their axioms, the statement as the
#     source states it (the text from "theorem" to ":="), and the numeric constants of that statement as exact
#     rationals (0 and 1 left out). E5 is read as three items, E5a, E5b, E5c, one per Lean theorem; E5b's statement
#     is the conjunction of the PREREG's clause (every restored tree on L leaves has 2L - 1 gates) and an existence
#     clause beyond it, and its constants are read from the first conjunct, the second kept apart under "beyond";
#     E3's circuit-level companion E3_circuits is read and kept under "beyond", outside the item;
#   - red controls (1)-(6) as the Lean side ran them (Neuron/TwoGate/Red/Controls.lean, Sorry.lean, tamper5.py):
#     each negation, its witness read from the source, and each fail_if_success script compared line by line with
#     its green twin and with the item's own proof;
#   - the work log: when the writer started (check5/attempts/work-started.txt), against the seal;
#   - whether nanoda, con-leche, leanexport and lean are the binaries the first lane calibrated (kcheck/SHA256SUMS);
#   - its own red controls, run live: a copy of check5 with one planted failing line, read again; each must flip the
#     field it plants into, and only that.
# Lean is not run here. Method B (read_b6.mjs, Node.js) reads the HOL4 side's logs apart; the two share no code.
# Written 2026-12-11 by Claude (the AI model). MIT.
import hashlib, json, os, re, shutil, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LEAN = os.path.join(ROOT, "instruments", "neuron-allen", "lean")
CHECK = os.path.join(LEAN, "check5")
KCHECK1 = os.path.join(ROOT, "instruments", "neuron-allen", "kcheck", "SHA256SUMS")
SEAL = "2026-12-11T01:47:47Z"   # PREREG-5's seal, commit 4b97f16c
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
ITEMS = {"E1": ["E1"], "E2": ["E2"], "E3": ["E3"], "E4a": ["E4a"], "E4b": ["E4b"],
         "E5a": ["E5a"], "E5b": ["E5b"], "E5c": ["E5c"]}
BEYOND = {"E3": "E3_circuits"}          # a theorem beyond the item, kept apart
FIRST_CONJUNCT = {"E5b"}                # the item is the statement's first conjunct; the rest is kept apart
ITEMS_SRC = "Neuron/TwoGate/Items.lean"
CONTROLS = "Neuron/TwoGate/Red/Controls.lean"
RED = ["red1_script_fails", "red1_script_green", "red1_false", "red1_le_false", "red2_script_fails", "red2_false",
       "red2_item_false", "red3_witness", "red3_false", "red3b_false", "red3_r0_no_witness", "red3_script_fails",
       "red4_script_fails", "red4_script_green", "red4_false", "red4_from_false"]
NOT_IN_REPO = ("neuron5.ndjson", "neuron5-red6.ndjson")
NUMBER = re.compile(r"(?<![\w.])([0-9]+(?:\.[0-9]+)?)(?:\s*/\s*([0-9]+))?(?![\w.])")
BLOCK_END = re.compile(r"\n(?=/--|/-!|theorem |def |end |abbrev |structure |namespace |open |noncomputable )")


def text(d, name):
    with open(os.path.join(d, name), encoding="utf-8") as f:
        return f.read()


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


def constants(stmt):
    """the numeric constants of a statement as exact rationals in lowest terms, sorted, without 0 and 1"""
    vals = set()
    for m in NUMBER.finditer(stmt):
        v = Fraction(m.group(1)) / (Fraction(m.group(2)) if m.group(2) else 1)
        if v not in (0, 1):
            vals.add(v)
    return [str(v) for v in sorted(vals)]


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


def proof_lines(src, name):
    """the lines of a theorem's tactic proof, after its ':= by'"""
    b = block(src, "theorem", name)
    m = b and re.search(r"\s:= by\n(.*)$", b, re.S)
    return None if not m else lines_of(m.group(1))


def failing_script(src, name):
    """the lines of the script a fail_if_success block runs on its variant"""
    b = block(src, "theorem", name)
    m = b and re.search(r"fail_if_success\n\s*have _h :.*?:= by\n(.*?)\n  trivial", b, re.S)
    return None if not m else lines_of(m.group(1))


def lines_of(chunk):
    return [l.strip() for l in chunk.splitlines() if l.strip()]


def conclusion_parts(stmt):
    """the statement's conclusion (after the first ':' outside brackets) split at its top-level conjunctions; a
    quantifier at top level takes the rest as its body, so it ends the split"""
    depth, start = 0, None
    for i, ch in enumerate(stmt):
        if ch in "([{⟨":
            depth += 1
        elif ch in ")]}⟩":
            depth -= 1
        elif ch == ":" and depth == 0 and i > 0:
            start = i + 1
            break
    if start is None:
        return None
    body, parts, depth, last = stmt[start:], [], 0, 0
    for i, ch in enumerate(body):
        if ch in "([{⟨":
            depth += 1
        elif ch in ")]}⟩":
            depth -= 1
        elif depth == 0 and ch in "∀∃":
            break
        elif depth == 0 and ch == "∧":
            parts.append(body[last:i])
            last = i + 1
    parts.append(body[last:])
    return [p.strip() for p in parts]


def rat(s):
    """a coordinate as the source writes it, e.g. '1 / 2', '-1 / 4' or '-(1 / 2)', as a fraction in lowest terms"""
    t = "".join(s.split())
    neg = t.startswith("-")
    t = t.lstrip("-")
    if t.startswith("(") and t.endswith(")"):
        t = t[1:-1]
    v = Fraction(t)
    return str(-v if neg else v)


def read(check):
    sums = {}
    for line in text(check, "SHA256SUMS").splitlines():
        if line:
            h, f = line.split("  ", 1)
            sums[f] = h
    rehashed, listed = [], []
    match = len(sums) > 0
    for f, h in sorted(sums.items()):
        if f.startswith("~") or f in NOT_IN_REPO:
            listed.append(f)
            continue
        p = os.path.normpath(os.path.join(CHECK, f))
        try:
            with open(p, "rb") as fh:
                ok = hashlib.sha256(fh.read()).hexdigest() == h
        except OSError:
            ok = False
        match = match and ok
        rehashed.append(f)
    build, ax, axc = text(check, "build.out"), text(check, "axioms.out"), text(check, "axioms_check.out")
    decls = [l.strip() for l in text(check, "decls.txt").splitlines() if l.strip()]
    printed = axioms_printed(ax)
    nan, lec = text(check, "nanoda-neuron5.out"), text(check, "leche-neuron5.out")
    nanoda = {"exit": exit_of(nan, "nanoda neuron5 exit="), "line": first(nan)}
    nanoda["accepts"] = nanoda["exit"] == 0 and re.match(r"^Checked [0-9]+ declarations with no typechecker errors", nanoda["line"]) is not None
    leche = {"exit": exit_of(lec, "con-leche neuron5 exit="), "line": first(lec)}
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
                           "exit": exit_of("\n".join(verdict), "run5 exit=")},
    }
    together = lean["sourcesMatch"] and lean["buildExit"] == 0 and lean["exportExit"] == 0 and lean["axiomsExit"] == 0 \
        and nanoda["accepts"] and leche["accepts"]
    src = text(LEAN, ITEMS_SRC)

    def theorem(n):
        decl = "Neuron.TwoGate." + n
        stmt = statement_of(src, n)
        axioms = printed.get(decl)
        ok = bool(together and decl in decls and axioms is not None and set(axioms) <= ALLOWED and stmt is not None)
        return decl, stmt, axioms, ok

    items = {}
    for it, names in ITEMS.items():
        got = [theorem(n) for n in names]
        stmts = [g[1] for g in got]
        stmt = None if None in stmts else " | ".join(stmts)
        row = {"theorems": [g[0] for g in got], "exported": all(g[0] in decls for g in got),
               "axioms": got[0][2] if len(got) == 1 else [g[2] for g in got], "statement": stmt,
               "proved": all(g[3] for g in got)}
        if stmt is None:
            row["constants"] = None
        elif it in FIRST_CONJUNCT:
            parts = conclusion_parts(stmts[0])
            row["conjuncts"] = None if parts is None else len(parts)
            row["constants"] = None if not parts else constants(parts[0])
            row["beyond"] = {"clause": None if not parts or len(parts) < 2 else " ∧ ".join(parts[1:]),
                             "constants": None if not parts or len(parts) < 2 else constants(" ".join(parts[1:]))}
        else:
            row["constants"] = constants(" ".join(s[len("theorem " + n):] for s, n in zip(stmts, names)))
        if it in BEYOND:
            d, s, a, ok = theorem(BEYOND[it])
            row["beyond"] = {"theorems": [d], "statement": s, "axioms": a, "proved": ok,
                             "constants": None if s is None else constants(s[len("theorem " + BEYOND[it]):])}
        items[it] = row
    # red controls (1)-(4): Controls.lean, built, exported, checked by both kernels
    csrc = text(LEAN, CONTROLS)
    red = {n: {"exported": "Neuron.TwoGate.Red." + n in decls, "axioms": printed.get("Neuron.TwoGate.Red." + n)} for n in RED}
    e1, e2, e4a = proof_lines(src, "E1"), proof_lines(src, "E2"), proof_lines(src, "E4a")
    g1, g4 = proof_lines(csrc, "red1_script_green"), proof_lines(csrc, "red4_script_green")
    for n, twin in (("red1_script_fails", g1), ("red2_script_fails", g1), ("red4_script_fails", g4)):
        f = failing_script(csrc, n)
        red[n]["failIfSuccess"] = f is not None
        red[n]["sameScriptAsGreenTwin"] = bool(f and twin and f == twin)
    # the green twins run the item's own proof after their intro
    red["red1_script_green"]["itemProofAfterIntro"] = bool(g1 and e1 and g1[0].startswith("intro ") and g1[1:] == e1)
    red["red4_script_green"]["itemProofAfterIntro"] = bool(g4 and e2 and g4[0].startswith("intro ") and g4[1:] == e2)
    # control 3's script (an extra check): E4a's proof after its intro, with chain0 read as chain
    f3 = failing_script(csrc, "red3_script_fails")
    red["red3_script_fails"]["failIfSuccess"] = f3 is not None
    red["red3_script_fails"]["sameAsE4aUpToChain0"] = bool(
        f3 and e4a and f3[0].startswith("intro ") and e4a[0].startswith("intro ")
        and [l.replace("chain0", "chain") for l in f3[1:]] == e4a[1:])
    # control 3's variant: E4's chain with the bias - 1/2 taken out of h_k for k >= 2, nothing else changed
    c, c0 = block(src, "def", "chain"), block(csrc, "def", "chain0")
    strip = lambda b: [l for l in lines_of(b) if not l.startswith("/--")]
    red["chain0"] = {"isChainWithoutBias": bool(c and c0 and
        [l.replace("chain0", "chain") for l in strip(c0)] == [l.replace(" - 1 / 2)", ")") for l in strip(c)]
        and sum(l.count(" - 1 / 2)") for l in strip(c)) == 1)}
    # the witnesses, read from the source
    def where(n, pat):
        b = block(csrc, "theorem", n)
        return b and re.search(pat, b, re.S)
    w1 = where("red1_false", r"h (true|false) (true|false) \(([^,()]+),\s*([^()]+?)\)")
    r1 = where("red1_false", r"¬ E1At \(([^()]+)\)")
    red["red1_false"]["witness"] = {"vertex": [int(w1.group(1) == "true"), int(w1.group(2) == "true")], "point": [rat(w1.group(3)), rat(w1.group(4))],
                                    "radius": rat(r1.group(1)) if r1 else None} if w1 else None
    w2 = where("red2_false", r"h (true|false) (true|false) \(([^,()]+),\s*([^()]+?)\)")
    r2 = where("red2_false", r"¬ E1NoRestoreAt \(([^()]+)\)")
    red["red2_false"]["witness"] = {"vertex": [int(w2.group(1) == "true"), int(w2.group(2) == "true")], "point": [rat(w2.group(3)), rat(w2.group(4))],
                                    "radius": rat(r2.group(1)) if r2 else None} if w2 else None
    w3 = where("red3_witness", r"InBallL \(([^()]+)\) !\[(true|false), (true|false)\] !\[([^,\]]+), ([^\]]+)\] ∧ chain0 \(!\[[^\]]+\] : Fin 2 → ℝ\) 2 = (\d+)")
    red["red3_witness"]["witness"] = {"radius": rat(w3.group(1)), "b": [int(w3.group(2) == "true"), int(w3.group(3) == "true")],
                                      "y": [rat(w3.group(4)), rat(w3.group(5))], "h2": int(w3.group(6))} if w3 else None
    w4 = where("red4_false", r"refine ⟨([^,⟩]+), ([^,⟩]+), ([^,⟩]+), fun")
    r4 = where("red4_false", r"¬ E2At \(([^()]+)\)")
    red["red4_false"]["witness"] = {"w1w2c": [rat(w4.group(1)), rat(w4.group(2)), rat(w4.group(3))],
                                    "radius": rat(r4.group(1)) if r4 else None} if w4 else None
    # red control (5): sorry, compiled alone; the axiom check must refuse it
    s_out, s_chk = text(check, "red5-sorry.out"), text(check, "red5-check.out")
    sorry_ax = axioms_printed(s_out).get("Neuron.TwoGate.Red.red5_sorry")
    red["red5_sorry"] = {
        "leanExit": exit_of(s_out, "lean exit="), "axioms": sorry_ax,
        "sorryAx": sorry_ax is not None and "sorryAx" in sorry_ax,
        "checkExit": exit_of(s_chk, "axioms_check exit="),
        "checkRefused": "REFUSED Neuron.TwoGate.Red.red5_sorry: sorryAx" in s_chk.splitlines(),
    }
    # red control (6): E1's statement changed in the export, both kernels must refuse
    t_txt, t_nan, t_lec = text(check, "tamper5.txt"), text(check, "nanoda-neuron5-red6.out"), text(check, "leche-neuron5-red6.out")
    td = re.search(r"in the statement of (\S+)\)", t_txt)
    tr = re.search(r"^statements that reach the changed node: (.*)$", t_txt, re.M)
    la = re.search(r"\[at theorem (\S+),", first(t_lec))
    tamper = {
        "tamperExit": exit_of(t_txt, "tamper exit="), "statementChanged": td.group(1) if td else None,
        "reachedBy": sorted(x.strip() for x in tr.group(1).split(",")) if tr else None,
        "nanodaExit": exit_of(t_nan, "nanoda neuron5-red6 exit="), "nanodaFailedAssertion": "assertion failed" in t_nan,
        "lecheExit": exit_of(t_lec, "con-leche neuron5-red6 exit="), "lecheRefusedAt": la.group(1) if la else None,
    }
    # the kernels and the toolchain are the binaries the first lane calibrated (certs/neuron-allen.json, k2)
    first_lane = {}
    for line in text(os.path.dirname(KCHECK1), "SHA256SUMS").splitlines():
        if line:
            h, f = line.split("  ", 1)
            first_lane[f] = h
    bins = [f for f in sums if f.startswith("~")]
    lean["kernelsAsFirstLane"] = {"binaries": sorted(f.rsplit("/", 1)[-1] for f in bins),
                                  "same": len(bins) == 4 and all(first_lane.get(f) == sums[f] for f in bins)}
    # the writer's work log, against the seal
    started = text(os.path.join(check, "attempts"), "work-started.txt").strip()
    work = {"started": started, "afterSeal": bool(re.match(r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$", started)) and started > SEAL}
    return {"lean": lean, "items": items, "itemIds": sorted(k for k, v in items.items() if v["proved"]), "red": red,
            "tamper": tamper, "work": work}


def planted(base, edit, pick):
    """copy check5, plant one failing line with edit(dir), read the copy; return what pick takes from it and, when the
    plant targets one item, the other items whose standing moved from the unplanted reading (base): a planted failure
    must be read as itself and only itself, whatever the state of the real logs"""
    tmp = tempfile.mkdtemp(prefix="read-a6-")
    try:
        d = os.path.join(tmp, "check5")
        shutil.copytree(CHECK, d)
        edit(d)
        o = read(d)
        got = pick(o)
        target = got.pop("target", None)
        if target is not None:
            got["othersMoved"] = sorted(k for k in ITEMS if k != target and o["items"][k]["proved"] != base["items"][k]["proved"])
        return got
    finally:
        shutil.rmtree(tmp)


def plant(d, name, prefix, new):
    """every line of the file that starts with prefix is replaced by new(line); with no such line, new(None) is added"""
    p = os.path.join(d, name)
    lines = text(d, name).split("\n")
    hit = [i for i, l in enumerate(lines) if l.startswith(prefix)]
    if hit:
        for i in hit:
            lines[i] = new(lines[i])
    else:
        lines.insert(len(lines) - 1 if lines and lines[-1] == "" else len(lines), new(None))
    with open(p, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))


def reader_red(base):
    flip = lambda l: ("0" if l[0] != "0" else "1") + l[1:]
    return {
        "sorryInE1": planted(base,
            lambda d: plant(d, "axioms.out", "'Neuron.TwoGate.E1' ", lambda l: "'Neuron.TwoGate.E1' depends on axioms: [propext, sorryAx, Classical.choice, Quot.sound]"),
            lambda o: {"plantedIn": "axioms.out", "target": "E1", "E1proved": o["items"]["E1"]["proved"]}),
        "nanodaRefuses": planted(base,
            lambda d: plant(d, "nanoda-neuron5.out", "nanoda neuron5 exit=", lambda l: "nanoda neuron5 exit=1"),
            lambda o: {"plantedIn": "nanoda-neuron5.out", "target": None, "provedCount": len(o["itemIds"])}),
        "lecheAcceptsTampered": planted(base,
            lambda d: plant(d, "leche-neuron5-red6.out", "con-leche neuron5-red6 exit=", lambda l: "con-leche neuron5-red6 exit=0"),
            lambda o: {"plantedIn": "leche-neuron5-red6.out", "target": None, "lecheExit": o["tamper"]["lecheExit"]}),
        "tamperReachesE3": planted(base,
            lambda d: plant(d, "tamper5.txt", "statements that reach the changed node:", lambda l: "statements that reach the changed node: Neuron.TwoGate.E1, Neuron.TwoGate.E3"),
            lambda o: {"plantedIn": "tamper5.txt", "target": None, "reachedBy": o["tamper"]["reachedBy"]}),
        "hashChanged": planted(base,
            lambda d: plant(d, "SHA256SUMS", "", lambda l: flip(l) if l and l.endswith("../Neuron/TwoGate/Items.lean") else l),
            lambda o: {"plantedIn": "SHA256SUMS", "target": None, "sourcesMatch": o["lean"]["sourcesMatch"], "provedCount": len(o["itemIds"])}),
        "exitLineTwice": planted(base,
            lambda d: plant(d, "build.out", "lake build exit=", lambda l: (l or "lake build exit=0") + "\n" + (l or "lake build exit=0")),
            lambda o: {"plantedIn": "build.out", "target": None, "buildExit": o["lean"]["buildExit"], "provedCount": len(o["itemIds"])}),
    }


def main():
    out = read(CHECK)
    out["reader"] = "A: the Lean side of PREREG-5 (instruments/neuron-allen/lean/check5), read by read_a6.py"
    out["readerRed"] = reader_red(read(CHECK))
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
