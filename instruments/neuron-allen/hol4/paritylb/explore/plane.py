# Exploration only (rule I2): in one plane of the 4x4 corner grid (t in {0..3}^2, label XOR or XNOR of
# [t_i >= 2]), enumerate the patterns of the first gate's zones (0: g <= 0, 1: 0 < g <= 1, 2: g > 1)
# that some TwoGate realises while classifying the 16 points right. Exact (z3).
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, itertools
xnor = len(sys.argv) > 1 and sys.argv[1] == "xnor"
pts = [(t1, t2) for t2 in range(4) for t1 in range(4)]
lab = {p: ((p[0] >= 2) ^ (p[1] >= 2)) ^ xnor for p in pts}
z = subprocess.Popen(["z3", "-in", "-smt2"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def send(s): z.stdin.write(s + "\n"); z.stdin.flush()
def check(): send("(check-sat)"); return z.stdout.readline().strip() == "sat"
for n in ["a1", "a2", "c", "u1", "u2", "v", "d"]: send(f"(declare-const {n} Real)")
def mode(p, zone):
    g = f"(+ (* a1 {p[0]}) (* a2 {p[1]}) c)"
    zl = [f"(<= {g} 0)", f"(and (< 0 {g}) (<= {g} 1))", f"(> {g} 1)"][zone]
    arg = f"(+ (* u1 {p[0]}) (* u2 {p[1]}) {'v' if zone == 1 else '0'} d)"
    o = f"(and (< 0 {arg}) (<= {arg} 1))"
    return f"(and {zl} {o if lab[p] else '(not ' + o + ')'})"
res = []
def dfs(k, pat):
    if not check(): return
    if k == len(pts): res.append(pat); return
    for zone in range(3):
        send("(push 1)"); send(f"(assert {mode(pts[k], zone)})"); dfs(k + 1, pat + [zone]); send("(pop 1)")
dfs(0, [])
print(len(res), "zone patterns")
for pat in res:
    print("\n".join(" ".join(str(pat[4 * r + c]) for c in range(4)) for r in range(3, -1, -1)))
    print()
