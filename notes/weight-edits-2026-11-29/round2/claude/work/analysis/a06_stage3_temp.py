# Stage 3: does the paper's sampling (T 0.6, no presence penalty; arm A) answer more accurately than the card's
# (T 1.0, presence penalty 1.5; arm C) on answers that finish? Uses the certificate's per-problem verdicts.
import json, statistics as st
c = json.load(open("certs/qwen-self-rewriting-stage3.json"))
pp = c["per_problem"]
ids = sorted(pp["A"])
def ok(a, i): return pp[a][i]["py"] == "CORRECT"
def fin(a, i, lim=16384): return pp[a][i]["finish"] == "stop" and pp[a][i]["tokens"] < lim
print("C truncated at 16384: finished", sum(fin("C", i) for i in ids), "correct", sum(ok("C", i) and fin("C", i) for i in ids),
      "| A finished", sum(fin("A", i) for i in ids), "correct", sum(ok("A", i) for i in ids),
      "| B finished", sum(fin("B", i) for i in ids), "correct", sum(ok("B", i) for i in ids))
for name, S in (("A,C both finished <16384", [i for i in ids if fin("A", i) and fin("C", i)]),
                ("A,B,C all finished <16384", [i for i in ids if fin("A", i) and fin("B", i) and fin("C", i)]),
                ("A,B both finished", [i for i in ids if fin("A", i) and fin("B", i)])):
    print(name, len(S), {a: (sum(ok(a, i) for i in S), round(st.mean(pp[a][i]["tokens"] for i in S))) for a in "ABC"})
S = [i for i in ids if fin("A", i) and fin("C", i)]
print("A right C wrong:", sum(ok("A", i) and not ok("C", i) for i in S), " C right A wrong:", sum(ok("C", i) and not ok("A", i) for i in S))
# verdict kinds
for a in "ABC":
    v = {}
    for i in ids:
        k = (pp[a][i]["py"], pp[a][i]["finish"])
        v[k] = v.get(k, 0) + 1
    print(a, v)
# C: tokens of arm C answers vs. 81,920 budget is unknown; how heavy is the tail above 16k?
t = sorted(pp["C"][i]["tokens"] for i in ids)
print("C tokens deciles:", [t[int(len(t)*k/10)] for k in range(1, 10)], "share of all tokens spent by answers >16384:",
      round(sum(x for x in t if x > 16384) / sum(t), 3), " by cut answers:", round(sum(x for x in t if x >= 32768) / sum(t), 3))
print(json.dumps(c["rows"], indent=0)[:200])
for k, v in c["rows"].items():
    print(k, v.get("verdict"), "|", v.get("why", v.get("reading_accuracy", ""))[:200])
