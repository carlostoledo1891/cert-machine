#!/usr/bin/env python3
"""compare.py: the two deciders of the Gaia DR4 black-hole audit, side by side. It loads
corpus/gaia-dr4-bh/out/decide-py.json and decide-js.json, parsed, and exits 1 on the first key, verdict, sign or
rational that differs. A verdict of the audit exists only where this passes. Standard library only.
usage: python3 -I instruments/gaia-bh/compare.py
MIT"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "corpus", "gaia-dr4-bh", "out")


def walk(a, b, path, diffs):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a or k not in b:
                diffs.append("%s/%s: only in %s" % (path, k, "py" if k in a else "js"))
            else:
                walk(a[k], b[k], path + "/" + k, diffs)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            diffs.append("%s: lengths %d and %d" % (path, len(a), len(b)))
        for i, (x, y) in enumerate(zip(a, b)):
            walk(x, y, "%s[%d]" % (path, i), diffs)
    elif a != b or type(a) is not type(b):
        diffs.append("%s: py %r, js %r" % (path, a, b))


def leaves(o):
    return sum(leaves(v) for v in (o.values() if isinstance(o, dict) else o)) if isinstance(o, (dict, list)) else 1


def main():
    py = json.load(open(os.path.join(OUT, "decide-py.json"), encoding="utf-8"))
    js = json.load(open(os.path.join(OUT, "decide-js.json"), encoding="utf-8"))
    diffs = []
    walk(py, js, "", diffs)
    for d in diffs[:40]:
        print("DIFFER", d)
    print(json.dumps({"equal": not diffs, "values_compared": leaves(py), "differences": len(diffs)}))
    sys.exit(1 if diffs else 0)


if __name__ == "__main__":
    main()
