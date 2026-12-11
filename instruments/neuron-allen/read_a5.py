#!/usr/bin/env python3
# read_a5.py -- method A of corpus/neuron-allen/lane5.plan.json, the fifth record of the neuron-allen lane
# (certs/neuron-allen-5.json): corpus/neuron-allen/PREREG-3.md, Part A (items G1-G8, G10) and Part B (items B1-B5),
# the Lean side and the first implementation of G10.
#
# It decides nothing. It reads:
#   - the logs instruments/neuron-allen/lean/check3/run3.sh wrote (Lean 4.35.0 and the first lane's Mathlib pin, run
#     once on the Mac, 2026-12-11 00:15:30Z-00:16:55Z): the Lean sources re-hashed against check3/SHA256SUMS (the
#     three exports were deleted after the run and the toolchain binaries live outside the repository: those lines are
#     listed, not re-hashed); the exits of lake build, the export, #print axioms and axioms_check.py; the axioms
#     #print axioms printed for each declaration, parsed here apart from axioms_check.py; the lines of nanoda and
#     con-leche on the export and on the two tampered exports (RC8, RB10); the sorry controls (RC7, RB9);
#   - for each item its Lean theorems (the generic statement and, where the PREREG asks for them, the instances at Q
#     and R), whether each was exported, its axioms, its statement as the source states it (the text from "theorem" to
#     ":="), and the numeric constants of the statement and of the tables it names, as exact rationals (0 and 1 left
#     out, signs dropped);
#   - each red control's two halves as the Lean side wrote them: the item's proof script run on the variant inside
#     fail_if_success (built, so the script failed), compared line by line with the item's own proof in the source,
#     and the variant's negation (built, exported, its axioms);
#   - G10's first implementation, as copied unchanged into corpus/neuron-allen/window/g10/impl1 (out.json, g10.py):
#     its counts, lists, calibration and red controls, its pins against the files of the repository (PREREG-3 against
#     its sealed bytes, the file up to its '## Amendments' heading), and what it says it read (the inputs out.json
#     hashes and the decider header its README adopts) against G10's separation clause, as sealed ('from this file
#     alone') and under PREREG-3 Amendment 1 (this file and the inputs and readings it names, never the other
#     implementation's folder);
#   - its own red controls, run live: a copy of check3 (and of impl1) with one planted failing line, read again; each
#     must move the field it plants into, and only that.
# Lean is not run here and g10.py is not run here. Method B (read_b5.mjs, Node.js) reads the HOL4 side and G10's
# second implementation apart; the two share no code.
# Written 2026-12-11 by Claude (the AI model). MIT.
import hashlib, json, os, re, shutil, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LEAN = os.path.join(ROOT, "instruments", "neuron-allen", "lean")
CHECK = os.path.join(LEAN, "check3")
G10 = os.path.join(ROOT, "corpus", "neuron-allen", "window", "g10", "impl1")
KCHECK1 = os.path.join(ROOT, "instruments", "neuron-allen", "kcheck", "SHA256SUMS")
PREREG3 = os.path.join(ROOT, "corpus", "neuron-allen", "PREREG-3.md")
DATA_PINS = os.path.join(ROOT, "corpus", "neuron-allen", "DATA-PINS.json")
RESULTS_A = os.path.join(ROOT, "corpus", "neuron-allen", "RESULTS-A.jsonl")
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
SOURCES = ["Neuron/Window/Threshold.lean", "Neuron/Window/Schedule.lean", "Neuron/Window/Bracket.lean",
           "Neuron/Window/Instances.lean", "Neuron/Branch/Defs.lean", "Neuron/Branch/Items.lean"]
CONTROLS = {"W": "Neuron/Window/Red/Controls.lean", "B": "Neuron/Branch/Red/Controls.lean"}
NOT_IN_REPO = ("neuron3.ndjson", "neuron3-rc8.ndjson", "neuron3-rb10.ndjson")
NUMBER = re.compile(r"(?<![\w.])([0-9]+(?:\.[0-9]+)?)(?:\s*/\s*([0-9]+))?(?![\w.])")

# the PREREG's items and the Lean theorems that state them. Part A is stated over an ordered field K with the
# instances at Q and R (the PREREG: "the instances at Q and R stated as the first lane did"); G7(a) and G8(a) are
# stated in any linear order, so they have no instance. G1(b) is two theorems in Lean (<= under 0 <= I, < under 0 < I).
W = "Neuron.Window."
B = "Neuron.Branch."
def _inst(*names):
    return [W + n for n in names] + [W + n + "_rat" for n in names] + [W + n + "_real" for n in names]
THEOREMS = {
    "G1a": _inst("G1a"), "G1b": _inst("G1b_le", "G1b_lt"),
    "G2a": _inst("G2a"), "G2b": _inst("G2b"), "G2c": _inst("G2c"), "G2d": _inst("G2d"), "G2e": _inst("G2e"),
    "G3a": _inst("G3a"), "G3b": _inst("G3b"), "G3c": _inst("G3c"), "G3d": _inst("G3d"),
    "G4a": _inst("G4a"), "G4b": _inst("G4b"),
    "G5a": _inst("G5a"), "G5b": _inst("G5b"), "G5c": _inst("G5c"), "G5d": _inst("G5d"),
    "G6a": _inst("G6a"), "G6b": _inst("G6b"), "G6c": _inst("G6c"),
    "G7a": [W + "G7a"], "G7b": _inst("G7b"), "G7c": _inst("G7c"),
    "G8a": [W + "G8a"], "G8b": _inst("G8b"), "G8c": _inst("G8c"), "G8d": _inst("G8d"),
    "B1a": [B + "B1a"], "B1b": [B + "B1b"], "B2a": [B + "B2a"], "B2b": [B + "B2b"], "B3": [B + "B3"], "B4": [B + "B4"],
    "B5a": [B + "B5a"], "B5b": [B + "B5b"], "B5c": [B + "B5c"], "B5d": [B + "B5d"], "B5e": [B + "B5e"],
}
# the tables a statement names by a definition of its file: their numbers are the statement's numbers
TABLES = {"B2a": ["B2table"], "B2b": ["B2table1"], "B5e": ["ew", "ec", "eb", "ed", "eg"]}
# each red control: the Lean names of its two halves, the item whose proof the variant runs, the file
RED = {
    "RC1": ("W", "G2a"), "RC2": ("W", "G2a"), "RC3": ("W", "G4b"), "RC4": ("W", "G4b"), "RC5i": ("W", "G5a"),
    "RC5ii": ("W", "G5a"), "RC6": ("W", "G6a"), "RC10": ("W", "G7a"),
    "RB1": ("B", "B1b"), "RB2": ("B", "B1a"), "RB3": ("B", "B2a"), "RB4": ("B", "B4"), "RB5": ("B", "B3"),
    "RB6": ("B", "B5b"), "RB7": ("B", "B5a"), "RB8": ("B", "B5d"),
}


def text(d, name):
    with open(os.path.join(d, name), encoding="utf-8") as f:
        return f.read()


def sha_file(p):
    try:
        with open(p, "rb") as f:
            return hashlib.sha256(f.read()).hexdigest()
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


def constants(chunks):
    """the numeric constants of some Lean text as exact rationals in lowest terms, sorted, without 0 and 1"""
    vals = set()
    for c in chunks:
        for m in NUMBER.finditer(c):
            v = Fraction(m.group(1)) / (Fraction(m.group(2)) if m.group(2) else 1)
            if v not in (0, 1):
                vals.add(v)
    return [str(v) for v in sorted(vals)]


def statement_of(srcs, name):
    """the text from "theorem <name>" to the ":=" that ends its statement (the one that ends a line, alone or before
    "by"; a named argument such as (B := 2) is inside the statement), whitespace folded; None when absent"""
    short = name.rsplit(".", 1)[-1]
    for s in srcs.values():
        m = re.search(r"^theorem " + re.escape(short) + r"\b(.*?)\s:=(?: by)?\n", s, re.S | re.M)
        if m:
            return " ".join(("theorem " + short + m.group(1)).split())
    return None


def def_body(srcs, name):
    for s in srcs.values():
        m = re.search(r"^def " + re.escape(name) + r"\b(.*?)(?=\n\n|\n/--|\n/-!|\ndef |\ntheorem )", s, re.S | re.M)
        if m:
            return m.group(1)
    return None


def indented_after(s, start):
    """the indented lines after position start, up to the first line at column 0, stripped, blanks dropped"""
    out = []
    for l in s[start:].split("\n"):
        if l.strip() and not l.startswith(" "):
            break
        if l.strip():
            out.append(l.strip())
    return out


def proof_of(srcs, name):
    """an item's proof as lines; a term-mode proof is read as the one tactic "exact <term>" """
    for s in srcs.values():
        m = re.search(r"^theorem " + re.escape(name) + r"\b.*?\s:=( by)?\n", s, re.S | re.M)
        if m:
            body = indented_after(s, m.end())
            return body if m.group(1) else (["exact " + " ".join(body)] if body else [])
    return None


def rat(s):
    return str(Fraction("".join(s.split())))


def sealed_prereg3():
    """the sha256 of PREREG-3 as sealed: its bytes up to the '## Amendments' heading appended after the seal (the
    whole file when it has none)"""
    try:
        with open(PREREG3, "rb") as f:
            b = f.read()
    except OSError:
        return None
    i = b.rfind(b"\n## Amendments\n")
    return hashlib.sha256(b if i < 0 else b[:i]).hexdigest()


# G10's separation clause. Sealed (PREREG-3, The deciders and Verdicts): the two implementations are written apart,
# "from this file alone". Amendment 1 (PREREG-3, ## Amendments): "from this file and the inputs and readings it names
# (decider A's amended bracket in RESULTS-A.jsonl, the lane's readings R1-R14, the lane's data pins), never opening
# the other implementation's folder". Admitted under the amendment, by file name: the three it lists in parentheses,
# PREREG.md (whose Amendment 1 is the bracket G10 names) and the format of the pinned sweep files (SWEEPS-SCHEMA.md,
# fetch_allen.py's decoder), read here as part of the lane's data pins; NAMED_LITERALLY is the narrower list, the
# three in parentheses and PREREG.md, and what falls outside it is printed.
NAMED_LITERALLY = {"RESULTS-A.jsonl", "decider_a.py", "DATA-PINS.json", "PREREG.md"}
ADMITTED = NAMED_LITERALLY | {"SWEEPS-SCHEMA.md", "fetch_allen.py"}


def separation(d, o):
    """what impl1 says it read beyond PREREG-3: the files its out.json hashes as inputs (its own program aside) and
    the decider header its README says it adopted; and whether its README says the other folder was never opened"""
    try:
        readme = text(d, "README.md")
    except OSError:
        readme = ""
    beyond = {k.rsplit("/", 1)[-1] for k in (o.get("inputs_sha256") or {}) if k not in ("g10.py", "corpus/neuron-allen/PREREG-3.md")}
    m = re.search(r"## Readings adopted \(decider A header, `([^`]+)`\)", readme)
    if m:
        beyond.add(m.group(1).rsplit("/", 1)[-1])
    opened = ("apart from implementation 2 (whose folder was never opened)" not in readme
              or any("impl2" in k for k in (o.get("inputs_sha256") or {})))
    beyond = sorted(beyond)
    return {
        "readBeyondThisFile": beyond, "otherFolderOpened": opened,
        "asSealed": {"met": not beyond and not opened},
        "asAmended": {"met": not opened and all(b in ADMITTED for b in beyond), "notAdmitted": [b for b in beyond if b not in ADMITTED],
                      "beyondTheNamedList": [b for b in beyond if b not in NAMED_LITERALLY]},
    }


def read_g10(d):
    """G10's first implementation (Python), from its out.json; its own pins held to the repository's files"""
    try:
        o = json.loads(text(d, "out.json"))
    except (OSError, ValueError):
        return {"read": False}
    ins = o.get("inputs_sha256") or {}
    sealed = sealed_prereg3()
    pins = {
        "program": ins.get("g10.py") == sha_file(os.path.join(d, "g10.py")),
        "prereg3": sealed is not None and ins.get("corpus/neuron-allen/PREREG-3.md") == sealed,
        "dataPins": ins.get("corpus/neuron-allen/DATA-PINS.json") == sha_file(DATA_PINS),
        "resultsA": ins.get("corpus/neuron-allen/RESULTS-A.jsonl") == sha_file(RESULTS_A),
    }
    counts = o.get("counts") or {}
    sp = {}
    lists = {"i": [], "ii": [], "undecided": []}
    for s in ("human", "mouse"):
        c = counts.get(s) or {}
        ov = c.get("old_verdicts") or {}
        sp[s] = {
            "i": {"brackets": c.get("models_with_amended_bracket"), "eqL": c.get("i_thetaG_eq_L"), "eqU": c.get("i_thetaG_eq_U")},
            "ii": {"modelsInGap": c.get("ii_models_with_an_amplitude_in_[thetaG,R_N]"), "sweepsInGap": c.get("ii_sweeps_in_[thetaG,R_N]"),
                   "sweepsExamined": None if None in (c.get("ii_sweeps_decided"), c.get("ii_sweeps_undecided"), c.get("ii_sweeps_no_window"))
                   else c["ii_sweeps_decided"] + c["ii_sweeps_undecided"] + c["ii_sweeps_no_window"],
                   "undecided": c.get("ii_sweeps_undecided")},
            "oldVerdicts": {k: (ov.get(k) or {}).get("models") for k in ("inside", "below", "above")},
            "outsideHyp": c.get("models_outside_Hyp"), "flagged": c.get("models_with_flags"),
        }
        lists["i"] += [[s, m] for m in (c.get("i_models_L") or []) + (c.get("i_models_U") or [])]
        lists["ii"] += [[s, m if isinstance(m, int) else m.get("model_id")] for m in (c.get("ii_list") or [])]
        lists["undecided"] += [[s, m if isinstance(m, int) else m.get("model_id")] for m in (c.get("ii_undecided_list") or [])]
    rc = o.get("red_controls") or {}
    cal = o.get("calibration") or {}
    sep = separation(d, o)
    r = {
        "read": True, "pins": pins, "pinsMatch": all(pins.values()), "prereg3Sealed": sealed, "separation": sep,
        "sealedResultsA": o.get("results_A_sha_matches_prereg3") is True, "refusedInputs": o.get("refused_inputs"),
        "controls": {k: (v or {}).get("fired") for k, v in sorted(rc.items())},
        "controlsFired": o.get("controls_fired") is True and len(rc) == 4 and all((v or {}).get("fired") is True for v in rc.values()),
        "calibration": {k: (v or {}).get("ok") for k, v in sorted(cal.items())},
        "calibrationOk": o.get("calibration_ok") is True and len(cal) == 4 and all((v or {}).get("ok") is True for v in cal.values()),
        "i": {s: sp[s]["i"] for s in sp}, "ii": {s: sp[s]["ii"] for s in sp},
        "oldVerdicts": {s: sp[s]["oldVerdicts"] for s in sp},
        "outsideHypOrFlagged": {s: [sp[s]["outsideHyp"], sp[s]["flagged"]] for s in sp},
        "lists": {k: sorted(v) for k, v in lists.items()},
        "run": {"started": o.get("date_u_start"), "finished": o.get("date_u_end")},
    }
    # the counts as the sealed clause admits them: only from an implementation written from PREREG-3 alone
    if sep["asSealed"]["met"]:
        r["fromThisFileAlone"] = {"i": r["i"], "ii": r["ii"], "oldVerdicts": r["oldVerdicts"], "lists": r["lists"]}
    return r


def read(check, g10dir):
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
        ok = sha_file(os.path.normpath(os.path.join(CHECK, f))) == h
        match = match and ok
        rehashed.append(f)
    build, ax, axc = text(check, "build.out"), text(check, "axioms.out"), text(check, "axioms_check.out")
    decls = [l.strip() for l in text(check, "decls.txt").splitlines() if l.strip()]
    printed = axioms_printed(ax)
    nan, lec = text(check, "nanoda-neuron3.out"), text(check, "leche-neuron3.out")
    nanoda = {"exit": exit_of(nan, "nanoda neuron3 exit="), "line": first(nan)}
    nanoda["accepts"] = nanoda["exit"] == 0 and re.match(r"^Checked [0-9]+ declarations with no typechecker errors", nanoda["line"]) is not None
    leche = {"exit": exit_of(lec, "con-leche neuron3 exit="), "line": first(lec)}
    leche["accepts"] = leche["exit"] == 0 and re.match(r"^con-leche: accepted [0-9]+ declarations", leche["line"]) is not None
    verdict = text(check, "verdict.txt")
    lean = {
        "sourcesRehashed": rehashed, "sourcesListedNotRehashed": listed, "sourcesMatch": match,
        "buildExit": exit_of(build, "lake build exit="), "exportExit": exit_of(build, "export exit="),
        "axiomsExit": exit_of(ax, "axioms exit="),
        "axiomsCheck": {"exit": exit_of(axc, "axioms_check exit="),
                        "summary": next((l for l in axc.splitlines() if l.startswith("axioms_check: ")), None)},
        "nanoda": nanoda, "leche": leche,
        "run": {"started": text(check, "started.txt").strip(), "finished": text(check, "finished.txt").strip(),
                "exit": exit_of(verdict, "run3 exit="),
                "facts": len([l for l in verdict.splitlines() if l.startswith("HOLDS ")]),
                "failed": len([l for l in verdict.splitlines() if l.startswith("FAILS ")])},
    }
    together = lean["sourcesMatch"] and lean["buildExit"] == 0 and lean["exportExit"] == 0 and lean["axiomsExit"] == 0 \
        and nanoda["accepts"] and leche["accepts"]
    srcs = {g: text(LEAN, g) for g in SOURCES}
    items = {}
    for it, names in THEOREMS.items():
        stmts = [statement_of(srcs, n) for n in names]
        axioms = {n: printed.get(n) for n in names}
        tables = [def_body(srcs, t) for t in TABLES.get(it, [])]
        ok_stmts = all(s is not None for s in stmts) and all(t is not None for t in tables)
        items[it] = {
            "theorems": names, "exported": all(n in decls for n in names), "axioms": axioms,
            "statement": " | ".join(s for s in stmts if s) if ok_stmts else None,
            "constants": constants([s[len("theorem " + n.rsplit(".", 1)[-1]):] for s, n in zip(stmts, names)] + tables) if ok_stmts else None,
            "proved": bool(together and all(n in decls for n in names) and all(a is not None and set(a) <= ALLOWED for a in axioms.values()) and ok_stmts),
        }
    # red controls: the script half (fail_if_success on the variant, so the file builds only if the script fails) and
    # the negation half (the variant refuted at the stated witness), both built, exported and read by both kernels
    red = {}
    csrc = {k: text(LEAN, v) for k, v in CONTROLS.items()}
    for rc, (part, item) in RED.items():
        ns = ("Neuron.Window.Red." if part == "W" else "Neuron.Branch.Red.")
        m = re.search(r"^theorem " + rc + r"_script_fails : True := by\n  fail_if_success\n    have _h : ([^\n]*?) := by\n(.*?)\n  trivial$",
                      csrc[part], re.S | re.M)
        script = [l.strip() for l in m.group(2).splitlines() if l.strip()] if m else None
        own = proof_of(srcs, item)
        red[rc] = {
            "script": {"exported": ns + rc + "_script_fails" in decls, "axioms": printed.get(ns + rc + "_script_fails"),
                       "failIfSuccess": m is not None, "variant": m.group(1) if m else None,
                       "item": item, "introFirst": bool(script) and script[0].startswith("intro "),
                       # the lines of the script after its intro that are not lines of the item's own proof
                       "variantOnly": None if script is None or own is None else [l for l in script[1:] if l not in own]},
            "negation": {"exported": ns + rc + "_false" in decls, "axioms": printed.get(ns + rc + "_false")},
        }
    # RC7 and RB9: sorry, compiled alone; the axiom check must refuse it
    for rc, stem, decl in (("RC7", "rc7", "Neuron.Window.Red.RC7_sorry"), ("RB9", "rb9", "Neuron.Branch.Red.RB9_sorry")):
        s_out, s_chk = text(check, stem + "-sorry.out"), text(check, stem + "-check.out")
        sa = axioms_printed(s_out).get(decl)
        red[rc] = {"leanExit": exit_of(s_out, "lean exit="), "axioms": sa, "sorryAx": sa is not None and "sorryAx" in sa,
                   "checkExit": exit_of(s_chk, "axioms_check exit="), "checkRefused": ("REFUSED " + decl + ": sorryAx") in s_chk.splitlines()}
    # RC8 and RB10: one statement changed in a copy of the export, both external kernels must refuse it
    t_txt = text(check, "tamper3.txt")
    tamper = {}
    for rc, mode, stem in (("RC8", "a", "neuron3-rc8"), ("RB10", "b", "neuron3-rb10")):
        line = next((l for l in t_txt.splitlines() if l.startswith("mode " + mode + ":")), "")
        td = re.search(r"\(in the statement of (\S+)\)", line)
        t_nan, t_lec = text(check, "nanoda-" + stem + ".out"), text(check, "leche-" + stem + ".out")
        la = re.search(r"\[at theorem (\S+),", first(t_lec))
        tamper[rc] = {"tamperExit": exit_of(t_txt, "tamper " + mode + " exit="), "statementChanged": td.group(1) if td else None,
                      "nanodaExit": exit_of(t_nan, "nanoda " + stem + " exit="), "nanodaFailedAssertion": "assertion failed" in t_nan,
                      "lecheExit": exit_of(t_lec, "con-leche " + stem + " exit="), "lecheRefusedAt": la.group(1) if la else None}
    # the kernels are the binaries the first lane calibrated on KTest.lean (certs/neuron-allen.json, k2)
    first_lane = {}
    for line in text(os.path.dirname(KCHECK1), "SHA256SUMS").splitlines():
        if line:
            h, f = line.split("  ", 1)
            first_lane[f] = h
    bins = [f for f in sums if f.startswith("~") and f.rsplit("/", 1)[-1] in ("nanoda_bin", "con-leche")]
    lean["kernelsAsFirstLane"] = {"binaries": sorted(f.rsplit("/", 1)[-1] for f in bins),
                                  "same": len(bins) == 2 and all(first_lane.get(f) == sums[f] for f in bins)}
    return {"lean": lean, "items": items, "itemIds": sorted(k for k, v in items.items() if v["proved"]), "red": red,
            "tamper": tamper, "g10": read_g10(g10dir)}


def planted(base, edit, pick, target=None):
    """copy check3 and impl1, plant one failing line with edit(check, g10), read the copy; return what pick takes from
    it and, when the plant targets one item, the other items whose standing moved from the unplanted reading (base)"""
    tmp = tempfile.mkdtemp(prefix="read-a5-")
    try:
        d, g = os.path.join(tmp, "check3"), os.path.join(tmp, "impl1")
        shutil.copytree(CHECK, d)
        shutil.copytree(G10, g)
        edit(d, g)
        o = read(d, g)
        got = pick(o)
        if target is not None:
            got["othersMoved"] = sorted(k for k in THEOREMS if k != target and o["items"][k]["proved"] != base["items"][k]["proved"])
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


def plant_text(d, name, old, new):
    p = os.path.join(d, name)
    t = text(d, name)
    with open(p, "w", encoding="utf-8") as f:
        f.write(t.replace(old, new))


def plant_json(d, name, path, value):
    p = os.path.join(d, name)
    o = json.loads(text(d, name))
    cur = o
    for k in path[:-1]:
        cur = cur[k]
    cur[path[-1]] = value
    with open(p, "w", encoding="utf-8") as f:
        json.dump(o, f)


def reader_red(base):
    flip = lambda l: ("0" if l[0] != "0" else "1") + l[1:]
    sorry = lambda n: lambda d, g: plant(d, "axioms.out", "'" + n + "' ", lambda l: "'" + n + "' depends on axioms: [propext, sorryAx, Classical.choice, Quot.sound]")
    return {
        "sorryInG5aRat": planted(base, sorry("Neuron.Window.G5a_rat"),
            lambda o: {"plantedIn": "axioms.out", "G5aProved": o["items"]["G5a"]["proved"]}, "G5a"),
        "sorryInB4": planted(base, sorry("Neuron.Branch.B4"),
            lambda o: {"plantedIn": "axioms.out", "B4Proved": o["items"]["B4"]["proved"]}, "B4"),
        "nanodaRefuses": planted(base,
            lambda d, g: plant(d, "nanoda-neuron3.out", "nanoda neuron3 exit=", lambda l: "nanoda neuron3 exit=1"),
            lambda o: {"plantedIn": "nanoda-neuron3.out", "provedCount": len(o["itemIds"])}),
        "lecheAcceptsRb10": planted(base,
            lambda d, g: plant(d, "leche-neuron3-rb10.out", "con-leche neuron3-rb10 exit=", lambda l: "con-leche neuron3-rb10 exit=0"),
            lambda o: {"plantedIn": "leche-neuron3-rb10.out", "lecheExit": o["tamper"]["RB10"]["lecheExit"]}),
        "hashChanged": planted(base,
            lambda d, g: plant(d, "SHA256SUMS", "", lambda l: flip(l) if l and l.endswith("../Neuron/Branch/Items.lean") else l),
            lambda o: {"plantedIn": "SHA256SUMS", "sourcesMatch": o["lean"]["sourcesMatch"], "provedCount": len(o["itemIds"])}),
        "exitLineTwice": planted(base,
            lambda d, g: plant(d, "build.out", "lake build exit=", lambda l: (l or "lake build exit=0") + "\n" + (l or "lake build exit=0")),
            lambda o: {"plantedIn": "build.out", "buildExit": o["lean"]["buildExit"], "provedCount": len(o["itemIds"])}),
        "g10ControlDown": planted(base,
            lambda d, g: plant_json(g, "out.json", ["red_controls", "RC-G10-3", "fired"], False),
            lambda o: {"plantedIn": "impl1/out.json", "controlsFired": o["g10"]["controlsFired"], "provedCount": len(o["itemIds"])}),
        "g10CountRaised": planted(base,
            lambda d, g: plant_json(g, "out.json", ["counts", "mouse", "ii_sweeps_in_[thetaG,R_N]"], 1),
            lambda o: {"plantedIn": "impl1/out.json", "mouseSweepsInGap": o["g10"]["ii"]["mouse"]["sweepsInGap"]}),
        "g10ReadOtherFolder": planted(base,
            lambda d, g: plant_json(g, "out.json", ["inputs_sha256", "corpus/neuron-allen/window/g10/impl2/out.json"], "0" * 64),
            lambda o: {"plantedIn": "impl1/out.json", "amendedMet": o["g10"]["separation"]["asAmended"]["met"],
                       "otherFolderOpened": o["g10"]["separation"]["otherFolderOpened"]}),
        "g10FolderOpened": planted(base,
            lambda d, g: plant_text(g, "README.md", "(whose folder was never opened)", "(whose folder was opened)"),
            lambda o: {"plantedIn": "impl1/README.md", "otherFolderOpened": o["g10"]["separation"]["otherFolderOpened"],
                       "amendedMet": o["g10"]["separation"]["asAmended"]["met"]}),
    }


def main():
    out = read(CHECK, G10)
    out["reader"] = "A: the Lean side of PREREG-3 (instruments/neuron-allen/lean/check3) and G10's first implementation (corpus/neuron-allen/window/g10/impl1), read by read_a5.py"
    out["readerRed"] = reader_red(read(CHECK, G10))
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
