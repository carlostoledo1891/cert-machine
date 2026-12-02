# Stage 3: what do temperature/presence penalty (A vs C) and the paper's edit (A vs B) do to length?
# No grading here: only token counts and finish reasons from responses.jsonl, and the cert's own verdict lists if present.
import json, statistics as st
R = "corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/"
arms = {}
for arm in "ABC":
    d = {}
    for line in open(R + arm + "/responses.jsonl"):
        r = json.loads(line)
        d[r["id"]] = r
    arms[arm] = d
ids = sorted(arms["A"])
def q(xs, p):
    xs = sorted(xs); return xs[min(len(xs)-1, int(p*len(xs)))]
for arm in "ABC":
    t = [arms[arm][i]["tokens"] for i in ids]
    fin = [arms[arm][i]["finish"] for i in ids]
    print(arm, "n", len(t), "mean", round(st.mean(t)), "median", st.median(t), "q75", q(t,.75), "q90", q(t,.9),
          "over 8192:", sum(x > 8192 for x in t), "at/over 16384:", sum(x >= 16384 for x in t), "at 32768:", sum(x >= 32768 for x in t),
          {f: fin.count(f) for f in set(fin)})
# thinking closed?
for arm in "ABC":
    closed = sum("</think>" in arms[arm][i]["text"] for i in ids)
    print(arm, "texts holding </think>:", closed)
# paired medians of tokens for problems finished within 16384 in all three arms
ok = [i for i in ids if all(arms[a][i]["tokens"] < 16384 and arms[a][i]["finish"] == "stop" for a in "ABC")]
print("finished <16384 in all three:", len(ok))
for arm in "ABC":
    print("  ", arm, "mean tokens on those", round(st.mean(arms[arm][i]["tokens"] for i in ok)))
okab = [i for i in ids if all(arms[a][i]["finish"] == "stop" for a in "AB")]
print("A,B both finished:", len(okab), "A", round(st.mean(arms["A"][i]["tokens"] for i in okab)), "B", round(st.mean(arms["B"][i]["tokens"] for i in okab)))
# does the cert hold per-problem verdicts?
c = json.load(open("certs/qwen-self-rewriting-stage3.json"))
print([k for k in c.keys()])
for k in c:
    if k not in ("arms", "integrity"):
        s = json.dumps(c[k])
        if len(s) > 3000: print(k, len(s), s[:1500])
