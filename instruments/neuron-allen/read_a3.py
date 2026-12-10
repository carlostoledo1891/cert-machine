#!/usr/bin/env python3
# read_a3.py -- method A of corpus/neuron-allen/lane3.plan.json, the third record of the neuron-allen lane
# (certs/neuron-allen-3.json): corpus/neuron-allen/PREREG-2.md, items N1a-N11, the Lean side.
#
# It decides nothing. It reads the logs that instruments/neuron-allen/lean/check2/run2.sh wrote (Lean 4.35.0, the
# first lane's Mathlib pin, run once on the Mac on 2026-12-10, 19:50:13Z-19:51:45Z) and reports them as one JSON
# object on stdout:
#   - the Lean sources re-hashed against check2/SHA256SUMS (the two exports were deleted after the run and the
#     toolchain binaries live outside the repository: those lines are listed, not re-hashed);
#   - the exits of lake build, the export, #print axioms and axioms_check.py; the axioms #print axioms printed for
#     each declaration, parsed here apart from axioms_check.py;
#   - the lines of the two external kernels on the export (nanoda, con-leche) and on the tampered export;
#   - for each item of PREREG-2 its Lean theorem, whether it was exported, its axioms, its statement as the source
#     states it (the text from "theorem" to ":= by"), and the numeric constants of that statement as exact
#     rationals (0 and 1 left out: they carry the readings of Amendment 1, change 2, not the PREREG's numbers);
#   - red controls (1)-(5) as the Lean side ran them (Neuron/Gate/Red/Controls.lean, Sorry.lean);
#   - whether nanoda and con-leche are the binaries the first lane calibrated (kcheck/SHA256SUMS);
#   - its own red controls, run live: a copy of check2 with one planted failing line, read again; each must flip the
#     field it plants into, and only that.
# Lean is not run here. Method B (read_b3.mjs, Node.js) reads the HOL4 side's logs apart; the two share no code.
# Written 2026-12-10 by Claude (the AI model). MIT.
import hashlib, json, os, re, shutil, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LEAN = os.path.join(ROOT, "instruments", "neuron-allen", "lean")
CHECK = os.path.join(LEAN, "check2")
KCHECK1 = os.path.join(ROOT, "instruments", "neuron-allen", "kcheck", "SHA256SUMS")
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
ITEMS = ["N1a", "N1b", "N1c", "N2a", "N2b", "N3", "N3n", "N4", "N5", "N6", "N7", "N8", "N9a", "N9b", "N9c", "N10", "N11"]
GATE = ["Neuron/Gate/Interval.lean", "Neuron/Gate/Robust.lean", "Neuron/Gate/Circuits.lean"]
CONTROLS = "Neuron/Gate/Red/Controls.lean"
RED = ["red1_script_fails", "red1_script_green", "red1_strict_false", "red2_N5_quarter_false", "red2_prereg_point",
       "red3_N7_half_false", "red4_N3_le_false"]
NOT_IN_REPO = ("gate.ndjson", "gate-tampered.ndjson")
NUMBER = re.compile(r"(?<![\w.])([0-9]+(?:\.[0-9]+)?)(?:\s*/\s*([0-9]+))?(?![\w.])")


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


def statement_of(src, name):
    m = re.search(r"^theorem " + re.escape(name) + r"\b(.*?):= by", src, re.S | re.M)
    return None if not m else " ".join(("theorem " + name + m.group(1)).split())


def lines_of(block):
    return [l.strip() for l in block.splitlines() if l.strip()]


def rat(s):
    return str(Fraction("".join(s.split())))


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
    nan, lec = text(check, "nanoda-gate.out"), text(check, "leche-gate.out")
    nanoda = {"exit": exit_of(nan, "nanoda gate exit="), "line": first(nan)}
    nanoda["accepts"] = nanoda["exit"] == 0 and re.match(r"^Checked [0-9]+ declarations with no typechecker errors", nanoda["line"]) is not None
    leche = {"exit": exit_of(lec, "con-leche gate exit="), "line": first(lec)}
    leche["accepts"] = leche["exit"] == 0 and re.match(r"^con-leche: accepted [0-9]+ declarations", leche["line"]) is not None
    lean = {
        "sourcesRehashed": rehashed, "sourcesListedNotRehashed": listed, "sourcesMatch": match,
        "buildExit": exit_of(build, "lake build exit="), "exportExit": exit_of(build, "export exit="),
        "axiomsExit": exit_of(ax, "axioms exit="),
        "axiomsCheck": {"exit": exit_of(axc, "axioms_check exit="),
                        "summary": next((l for l in axc.splitlines() if l.startswith("axioms_check: ")), None)},
        "nanoda": nanoda, "leche": leche,
        "run": {"started": text(check, "started.txt").strip(), "finished": text(check, "finished.txt").strip()},
    }
    together = lean["sourcesMatch"] and lean["buildExit"] == 0 and lean["exportExit"] == 0 and lean["axiomsExit"] == 0 \
        and nanoda["accepts"] and leche["accepts"]
    srcs = {g: text(LEAN, g) for g in GATE}
    items = {}
    for it in ITEMS:
        decl = "Neuron.Gate." + it
        stmt = next((s for s in (statement_of(srcs[g], it) for g in GATE) if s), None)
        axioms = printed.get(decl)
        items[it] = {
            "theorems": [decl], "exported": decl in decls, "axioms": axioms, "statement": stmt,
            "constants": None if stmt is None else constants(stmt[len("theorem " + it):]),
            "proved": bool(together and decl in decls and axioms is not None and set(axioms) <= ALLOWED and stmt is not None),
        }
    # red controls (1)-(4): proved negations in Controls.lean, built, exported, checked by both kernels
    csrc = text(LEAN, CONTROLS)
    red = {n: {"exported": "Neuron.Gate.Red." + n in decls, "axioms": printed.get("Neuron.Gate.Red." + n)} for n in RED}
    fail = re.search(r"fail_if_success\n\s*have _h : N1aStrict := by\n(.*?)\n  trivial", csrc, re.S)
    green = re.search(r"^theorem red1_script_green\b.*?:= by\n(.*?)\n\n", csrc, re.S | re.M)
    red["red1_script_fails"]["failIfSuccess"] = fail is not None
    red["red1_script_fails"]["sameScriptAsGreenTwin"] = bool(fail and green and lines_of(fail.group(1)) == lines_of(green.group(1)))
    body = re.search(r"^theorem red2_N5_quarter_false\b(.*?)(?=^/--|^theorem |\Z)", csrc, re.S | re.M)
    w = body and re.search(r"\bh (true|false) (true|false) \(([^,()]+),\s*([^()]+?)\)", body.group(1))
    red["red2_N5_quarter_false"]["vertex"] = [1 if w.group(1) == "true" else 0, 1 if w.group(2) == "true" else 0] if w else None
    red["red2_N5_quarter_false"]["witness"] = [rat(w.group(3)), rat(w.group(4))] if w else None
    pp = re.search(r"^theorem red2_prereg_point\b.*?InBall \(1 / 4\) (true|false) (true|false) \(([^,()]+),\s*([^()]+?)\)", csrc, re.S | re.M)
    red["red2_prereg_point"]["point"] = [rat(pp.group(3)), rat(pp.group(4))] if pp else None
    # red control (5): sorry, compiled alone; the axiom check must refuse it
    s_out, s_chk = text(check, "red5-sorry.out"), text(check, "red5-check.out")
    sorry_ax = axioms_printed(s_out).get("Neuron.Gate.Red.red5_sorry")
    red["red5_sorry"] = {
        "leanExit": exit_of(s_out, "lean exit="), "axioms": sorry_ax,
        "sorryAx": sorry_ax is not None and "sorryAx" in sorry_ax,
        "checkExit": exit_of(s_chk, "axioms_check exit="),
        "checkRefused": "REFUSED Neuron.Gate.Red.red5_sorry: sorryAx" in s_chk.splitlines(),
    }
    # the external kernels' red control: one statement changed in the export, both kernels must refuse
    t_txt, t_nan, t_lec = text(check, "tamper2.txt"), text(check, "nanoda-gate-tampered.out"), text(check, "leche-gate-tampered.out")
    td = re.search(r"in the statement of (\S+)\)", t_txt)
    la = re.search(r"\[at theorem (\S+),", first(t_lec))
    tamper = {
        "tamperExit": exit_of(t_txt, "tamper exit="), "statementChanged": td.group(1) if td else None,
        "nanodaExit": exit_of(t_nan, "nanoda gate-tampered exit="), "nanodaFailedAssertion": "assertion failed" in t_nan,
        "lecheExit": exit_of(t_lec, "con-leche gate-tampered exit="), "lecheRefusedAt": la.group(1) if la else None,
    }
    # the kernels are the binaries the first lane calibrated on KTest.lean (certs/neuron-allen.json, k2)
    first_lane = {}
    for line in text(os.path.dirname(KCHECK1), "SHA256SUMS").splitlines():
        if line:
            h, f = line.split("  ", 1)
            first_lane[f] = h
    bins = [f for f in sums if f.startswith("~") and f.rsplit("/", 1)[-1] in ("nanoda_bin", "con-leche")]
    same = len(bins) == 2 and all(first_lane.get(f) == sums[f] for f in bins)
    lean["kernelsAsFirstLane"] = {"binaries": sorted(f.rsplit("/", 1)[-1] for f in bins), "same": same}
    return {"lean": lean, "items": items, "itemIds": sorted(k for k, v in items.items() if v["proved"]), "red": red, "tamper": tamper}


def planted(base, edit, pick):
    """copy check2, plant one failing line with edit(dir), read the copy; return what pick takes from it and, when the
    plant targets one item, the other items whose standing moved from the unplanted reading (base): a planted failure
    must be read as itself and only itself, whatever the state of the real logs"""
    tmp = tempfile.mkdtemp(prefix="read-a3-")
    try:
        d = os.path.join(tmp, "check2")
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
        "sorryInN5": planted(base,
            lambda d: plant(d, "axioms.out", "'Neuron.Gate.N5' ", lambda l: "'Neuron.Gate.N5' depends on axioms: [propext, sorryAx, Classical.choice, Quot.sound]"),
            lambda o: {"plantedIn": "axioms.out", "target": "N5", "N5proved": o["items"]["N5"]["proved"]}),
        "nanodaRefuses": planted(base,
            lambda d: plant(d, "nanoda-gate.out", "nanoda gate exit=", lambda l: "nanoda gate exit=1"),
            lambda o: {"plantedIn": "nanoda-gate.out", "target": None, "provedCount": len(o["itemIds"])}),
        "lecheAcceptsTampered": planted(base,
            lambda d: plant(d, "leche-gate-tampered.out", "con-leche gate-tampered exit=", lambda l: "con-leche gate-tampered exit=0"),
            lambda o: {"plantedIn": "leche-gate-tampered.out", "target": None, "lecheExit": o["tamper"]["lecheExit"]}),
        "hashChanged": planted(base,
            lambda d: plant(d, "SHA256SUMS", "", lambda l: flip(l) if l and l.endswith("../Neuron/Gate/Robust.lean") else l),
            lambda o: {"plantedIn": "SHA256SUMS", "target": None, "sourcesMatch": o["lean"]["sourcesMatch"], "provedCount": len(o["itemIds"])}),
        "exitLineTwice": planted(base,
            lambda d: plant(d, "build.out", "lake build exit=", lambda l: (l or "lake build exit=0") + "\n" + (l or "lake build exit=0")),
            lambda o: {"plantedIn": "build.out", "target": None, "buildExit": o["lean"]["buildExit"], "provedCount": len(o["itemIds"])}),
    }


def main():
    out = read(CHECK)
    out["reader"] = "A: the Lean side of PREREG-2 (instruments/neuron-allen/lean/check2), read by read_a3.py"
    out["readerRed"] = reader_red(read(CHECK))
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
