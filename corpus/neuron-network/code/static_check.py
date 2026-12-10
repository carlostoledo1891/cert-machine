"""Static facts about the two evaluators, read from their syntax trees (ast):
  - neither calls float() nor imports math functions that return floats into a decision (eval_b uses
    math.gcd only), nor imports decimal, random or numpy;
  - eval_b does not import fractions or eval_a, and eval_a does not import eval_b (no shared decision code);
  - its red control: the same check on a copy of eval_a's source with one float() planted must fail.
Exit 0: the facts hold and the control fired. Exit 1 otherwise.
"""

import ast
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
BANNED_MODULES = {"decimal", "random", "numpy", "cmath", "statistics"}


def facts(src, forbid_imports):
    tree = ast.parse(src)
    bad = []
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "float":
            bad.append("calls float() at line %d" % n.lineno)
        if isinstance(n, ast.Constant) and isinstance(n.value, float):
            bad.append("float literal at line %d" % n.lineno)
        if isinstance(n, (ast.Import, ast.ImportFrom)):
            mods = [a.name for a in n.names] if isinstance(n, ast.Import) else [n.module]
            for m in mods:
                if m in BANNED_MODULES or m in forbid_imports:
                    bad.append("imports %s at line %d" % (m, n.lineno))
        if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "math" \
                and n.attr != "gcd":
            bad.append("uses math.%s at line %d" % (n.attr, n.lineno))
    return bad


def main():
    with open(os.path.join(HERE, "eval_a.py")) as f:
        src_a = f.read()
    with open(os.path.join(HERE, "eval_b.py")) as f:
        src_b = f.read()
    bad_a = facts(src_a, {"eval_b"})
    bad_b = facts(src_b, {"fractions", "eval_a"})
    planted = src_a.replace("    t = Fraction(t)\n", "    t = Fraction(float(t))\n", 1)
    control = facts(planted, {"eval_b"})
    fired = planted != src_a and len(control) > len(bad_a)
    print("eval_a:", bad_a or "no float, no shared import")
    print("eval_b:", bad_b or "no float, no fractions, no shared import")
    print("red control (a planted float() in eval_a):", "FIRED" if fired else "DID NOT FIRE", control)
    ok = not bad_a and not bad_b and fired
    print("static: %s" % ("facts hold" if ok else "A FACT FAILED"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
