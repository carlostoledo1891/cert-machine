#!/usr/bin/env python3
"""battery.py: the Gaia DR4 black-hole audit, re-decided (corpus/gaia-dr4-bh/PREREG.md). It runs both deciders
again, requires each to reproduce its recorded output byte for byte, compares the two outputs value by value and
re-derives certs/gaia-dr4-bh.json. Exit 0 green, 1 red. Standard library and `node`.
usage: python3 -I instruments/gaia-bh/battery.py [--check]
MIT"""
import hashlib
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, "instruments", "gaia-bh")
OUT = os.path.join(ROOT, "corpus", "gaia-dr4-bh", "out")


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main():
    bad = []
    for name, argv in (("decide-py.json", [sys.executable, "-I", os.path.join(HERE, "decide.py")]),
                       ("decide-js.json", ["node", os.path.join(HERE, "decide.js")])):
        path = os.path.join(OUT, name)
        before = open(path, "rb").read()
        r = subprocess.run(argv, cwd=ROOT, capture_output=True, text=True)
        after = open(path, "rb").read()
        if after != before:
            open(path, "wb").write(before)          # a refusal leaves the record as it was
            bad.append("%s is not reproduced by its decider" % name)
        if r.returncode != 0:
            bad.append("%s: its decider exited %d: %s" % (name, r.returncode, (r.stderr or r.stdout)[-300:]))
    for label, argv in (("the two deciders agree", [sys.executable, "-I", os.path.join(HERE, "compare.py")]),
                        ("the record is what its sources give", [sys.executable, "-I", os.path.join(HERE, "record.py"), "--check"])):
        r = subprocess.run(argv, cwd=ROOT, capture_output=True, text=True)
        print(("ok   " if r.returncode == 0 else "FAIL ") + label + ": " + (r.stdout.strip().splitlines() or [""])[-1][:160])
        if r.returncode != 0:
            bad.append(label + ": " + (r.stderr or r.stdout).strip()[-300:])
    for b in bad:
        print("FAIL", b)
    print("gaia-dr4-bh battery: %s (2 deciders re-run, 5 controls inside them, outputs %s… and %s…)" % (
        "RED" if bad else "green", sha(os.path.join(OUT, "decide-py.json"))[:12], sha(os.path.join(OUT, "decide-js.json"))[:12]))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
