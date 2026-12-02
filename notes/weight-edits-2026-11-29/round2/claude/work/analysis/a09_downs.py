# Are the problems an edit loses the ones where it stopped checking early? And how large is the discordance between any two arms?
import os, json, statistics as st
s = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "slim.json")))
arms = list(s); ids = sorted(s["base"])
ok = lambda a, i: s[a][i]["verdict_py"] == "CORRECT"
print("discordant pairs (row right & column wrong):")
print(" " * 20 + " ".join("%8s" % a.split()[0] for a in arms))
for a in arms:
    print("%-20s" % a + " ".join("%8d" % sum(ok(a, i) and not ok(b, i) for i in ids) for b in arms))
print()
for a in arms:
    if a == "base": continue
    dn = [i for i in ids if ok("base", i) and not ok(a, i)]
    up = [i for i in ids if ok(a, i) and not ok("base", i)]
    print("%-20s downs: %s" % (a, [(i[-5:], s["base"][i]["tokens"], s[a][i]["tokens"], "cut" if not s[a][i]["finished"] else s[a][i]["verdict_py"][:3]) for i in dn]))
    print("%-20s ups:   %s" % ("", [(i[-5:], s["base"][i]["tokens"], s[a][i]["tokens"], "cut" if not s["base"][i]["finished"] else s["base"][i]["verdict_py"][:3]) for i in up]))
# per-problem correct count over the 7 arms: how many problems are 'coin flips'?
cnt = {}
for i in ids:
    k = sum(ok(a, i) for a in arms); cnt[k] = cnt.get(k, 0) + 1
print("\nproblems by number of arms (of 7) that solve them:", dict(sorted(cnt.items())))
# leave-one-out: each arm's correct count on the problems where the OTHER six arms disagree among themselves
mixed = [i for i in ids if 0 < sum(ok(a, i) for a in arms) < 7]
print("problems not unanimous:", len(mixed), {a.split()[0]: sum(ok(a, i) for i in mixed) for a in arms})
# pooled view: the base against the mean of the six edits, excluding problems cut by the base (the part of a gain that a larger budget would erase)
nb = [i for i in ids if s["base"][i]["finished"]]
print("base-finished problems:", len(nb), "base correct", sum(ok("base", i) for i in nb), "| edits:", {a.split()[0]: sum(ok(a, i) for i in nb) for a in arms if a != "base"})
