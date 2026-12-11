# Exploration only (rule I2): turns the mode tree of tree2.py (64 corners) into the zone-then-side tree of
# tree3.py, keeping tree2's order of splits and computing a minimised core (z3) for every closed branch.
# Written 2026-12-11 by Claude (the AI model). MIT.
import json, sys
sys.argv = [sys.argv[0], sys.argv[1], "/dev/null"] + sys.argv[2:]
src = open(__file__.replace("convert.py", "tree3.py")).read()
src = src[:src.index("t = build([], frozenset())")]
exec(src)
T = json.load(open(sys.argv[3]))
def conv(n, path):
    global nclose
    k = n["leaf"] if "leaf" in n else n["split"]
    kids = n.get("kids", {})
    zs = []
    for zn in range(3):
        za = path + zone_atoms(k, zn)
        if pts[k][1]:
            key = f"z{zn}"
            if key in kids: zs.append(conv(kids[key], za))
            else:
                c = core(za); cores.add(tuple(c)); nclose += 1; zs.append({"close": c})
            continue
        if f"z{zn}lo" not in kids and f"z{zn}hi" not in kids and not sat(za):
            c = core(za); cores.add(tuple(c)); nclose += 1; zs.append({"close": c}); continue
        sides = []
        for sd, nm in ((0, "lo"), (1, "hi")):
            sa = za + side_atoms(k, zn, sd)
            key = f"z{zn}{nm}"
            if key in kids: sides.append(conv(kids[key], sa))
            else:
                c = core(sa); cores.add(tuple(c)); nclose += 1; sides.append({"close": c})
        zs.append({"side": sides})
    return {"pt": k, "zones": zs}
t = conv(T, [])
json.dump(t, open(sys.argv[4], "w"))
print("closes", nclose, "unique cores", len(cores), "max core", max(len(c) for c in cores))
