# Reads the output of `#print axioms` (a file) and a list of expected declarations (a file, one per line).
# Exit 0: every expected declaration is printed and depends only on propext, Classical.choice, Quot.sound
# (or on none). Exit 1: a declaration is missing or depends on any other axiom (sorryAx included).
import re, sys
ALLOWED = {"propext", "Classical.choice", "Quot.sound"}
out = open(sys.argv[1]).read()
want = [l.strip() for l in open(sys.argv[2]) if l.strip()]
seen, bad = {}, []
for m in re.finditer(r"'([^']+)' depends on axioms: \[([^\]]*)\]", out):
    seen[m.group(1)] = [a.strip() for a in m.group(2).split(',') if a.strip()]
for m in re.finditer(r"'([^']+)' does not depend on any axioms", out):
    seen[m.group(1)] = []
for d in want:
    if d not in seen:
        bad.append(f"{d}: not printed"); continue
    extra = [a for a in seen[d] if a not in ALLOWED]
    if extra: bad.append(f"{d}: {', '.join(extra)}")
for d in want:
    if d in seen: print(f"{d}: [{', '.join(seen[d])}]")
for b in bad: print("REFUSED", b)
print(f"axioms_check: {len(want)} expected, {len(want) - len(bad)} pass, {len(bad)} refused")
sys.exit(1 if bad else 0)
