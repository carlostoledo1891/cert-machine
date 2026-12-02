# Dose-response of the token total along dt_shift, a through-origin fit in log space, and where the tokens are spent.
import os, json, math
s = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "slim.json")))
ids = sorted(s["base"]); arms = list(s)
tot = {a: sum(s[a][i]["tokens"] for i in ids) for a in arms}
dose = {"a2 dt1/4": 0.25, "R0 dt1/2": 0.5, "c1 dt3/4": 0.75}
xy = [(d, math.log(tot[a] / tot["base"])) for a, d in dose.items()]
slope = sum(x * y for x, y in xy) / sum(x * x for x, y in xy)
print("log total-token ratio by dt dose:", [(x, round(y, 4)) for x, y in xy], "through-origin slope per unit: %.4f" % slope)
for u in (1.0, 1.5, 2.0):
    print("  extrapolated total-token ratio at %.1f units: %.3f   (an extrapolation beyond the screened doses, not a measurement)" % (u, math.exp(slope * u)))
print("alog 1/2 observed: %.3f ; the dt line at 0.5 gives %.3f" % (tot["c2 alog1/2"] / tot["base"], math.exp(slope * 0.5)))
ok = lambda a, i: s[a][i]["verdict_py"] == "CORRECT"
never = [i for i in ids if not any(ok(a, i) for a in arms)]
always = [i for i in ids if all(ok(a, i) for a in arms)]
for name, S in (("never solved by any of the 7 arms", never), ("solved by all 7", always)):
    print("%s: n=%d" % (name, len(S)), {a.split()[0]: "%dk (%.0f%%)" % (sum(s[a][i]["tokens"] for i in S) // 1000, 100 * sum(s[a][i]["tokens"] for i in S) / tot[a]) for a in arms})
    print("   ratio to base:", {a.split()[0]: round(sum(s[a][i]["tokens"] for i in S) / sum(s["base"][i]["tokens"] for i in S), 3) for a in arms if a != "base"})
print("base REFUSED answers:", sum(s["base"][i]["verdict_py"] == "REFUSED" for i in ids), "of which solved by >=4 of the 6 edits:",
      sum(s["base"][i]["verdict_py"] == "REFUSED" and sum(ok(a, i) for a in arms if a != "base") >= 4 for i in ids))
print("looping flags:", {a.split()[0]: sum(s[a][i]["looping"] for i in ids) for a in arms})
