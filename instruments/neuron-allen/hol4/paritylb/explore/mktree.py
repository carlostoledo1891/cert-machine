# Writes ../paritylbTree.sml from the JSON tree of tree3.py: the order of the splits and the set of linear
# facts closing each branch, as data for the P2- proof engine in paritylbScript.sml. The data only steers
# the kernel proof; a wrong entry makes the build fail.
# Written 2026-12-11 by Claude (the AI model). MIT.
import json, sys
t = json.load(open(sys.argv[1]))
out = []
def tr(n):
    if "close" in n: return "Cl[" + ",".join(str(i) for i in n["close"]) + "]"
    zs = []
    for z in n["zones"]:
        if "close" in z: zs.append("Sb(Cl[" + ",".join(str(i) for i in z["close"]) + "])")
        elif "side" in z: zs.append("Sd[" + ",".join(tr(s) for s in z["side"]) + "]")
        else: zs.append("Sb(" + tr(z) + ")")
    return "Nd(" + str(n["pt"]) + ",[" + ",".join(zs) + "])"
body = tr(t)
# break long lines
lines, cur = [], ""
for ch in body:
    cur += ch
    if ch == "," and len(cur) > 100: lines.append(cur); cur = ""
lines.append(cur)
open(sys.argv[2], "w").write(
"""(* paritylbTree: the refutation tree for P2- (corpus/neuron-allen/PREREG-6.md), written by
   explore/mktree.py from the tree explore/tree3.py found with the z3 solver. Corner k is
   8 * (4 b1 + 2 b2 + b3) + (4 d1 + 2 d2 + d3) (d = 1 for +1/4, 0 for -1/4); atom 12 k + t, t in
   0 g<=0, 1 0<g, 2 g<=1, 3 1<g, 4 0<s+d, 5 s+d<=1, 6 s+d<=0, 7 1<s+d, 8 0<s+v+d, 9 s+v+d<=1,
   10 s+v+d<=0, 11 1<s+v+d. Hints only: the kernel checks every step.
   Written 2026-12-11 by Claude (the AI model). MIT. *)
structure paritylbTree =
struct
datatype ztree = Close of int list | Node of int * zbranch list
and zbranch = Sub of ztree | Side of ztree list
val Cl = Close and Nd = Node and Sb = Sub and Sd = Side
val tree =
""" + "\n".join(lines) + "\nend\n")
print("written", len(body), "chars")
