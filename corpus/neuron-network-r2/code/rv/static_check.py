"""Static facts about verifier A's decision files, read from their syntax trees (round 1's method, protocol 4.2 and
red control 16):
  - no call to float(), no float literal, no true division of two integer literals;
  - no import of math, random, numpy, decimal, fractions, statistics, cmath or torch;
  - no float clock (time.time, time.process_time, time.perf_counter, time.monotonic): only the *_ns integer clocks;
  - no import of selfcheck (A's self-check is not on the decision path).
Red control: the same check on a copy of wva.py's source with one float() planted must fail.
Exit 0: the facts hold and the control fired. Exit 1 otherwise.
"""

import ast
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DECISION_FILES = ["units.py", "qnum.py", "netform.py", "forward.py", "lpexact.py", "wva.py", "rva.py", "verify.py"]
BANNED_MODULES = {"math", "random", "numpy", "decimal", "fractions", "statistics", "cmath", "torch", "selfcheck"}
FLOAT_CLOCKS = {"time", "process_time", "perf_counter", "monotonic", "thread_time", "clock"}


def facts(src):
    tree = ast.parse(src)
    bad = []
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "float":
            bad.append("calls float() at line %d" % n.lineno)
        if isinstance(n, ast.Constant) and isinstance(n.value, float):
            bad.append("float literal at line %d" % n.lineno)
        if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Div) and isinstance(n.left, ast.Constant) \
                and isinstance(n.right, ast.Constant):
            bad.append("division of two literals at line %d" % n.lineno)
        if isinstance(n, (ast.Import, ast.ImportFrom)):
            mods = [a.name for a in n.names] if isinstance(n, ast.Import) else [n.module]
            for m in mods:
                if m.split(".")[0] in BANNED_MODULES:
                    bad.append("imports %s at line %d" % (m, n.lineno))
        if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "time" \
                and n.attr in FLOAT_CLOCKS:
            bad.append("float clock time.%s at line %d" % (n.attr, n.lineno))
    return bad


def main():
    ok = True
    for fn in DECISION_FILES:
        with open(os.path.join(HERE, fn)) as f:
            src = f.read()
        bad = facts(src)
        print("%-11s %s" % (fn, bad or "no float, no banned import, integer clock only"))
        ok = ok and not bad
    with open(os.path.join(HERE, "wva.py")) as f:
        src = f.read()
    planted = src.replace("    delta = res.x[n]\n", "    delta = float(res.x[n])\n", 1)
    control = facts(planted)
    fired = planted != src and len(control) > len(facts(src))
    print("red control (one float() planted in a copy of wva.py):", "FIRED" if fired else "DID NOT FIRE", control)
    ok = ok and fired
    print("static: %s" % ("facts hold" if ok else "A FACT FAILED"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
