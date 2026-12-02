# The tail: what happens to the base's long answers under each edit, and where in the thinking the final answer first appears.
import sys, os, json, re, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
packs = load_all()
base = {p["id"]: p["base"] for p in packs[0][1]["problems"]}
gold = {p["id"]: p["gold"] for p in packs[0][1]["problems"]}
arms = {"base": base}
for n, d in packs:
    arms[n] = {p["id"]: p["candidate"] for p in d["problems"]}
ids = sorted(base)
def v(a, i):
    r = arms[a][i]
    return ("cut" if not r["finished"] else {"CORRECT": "OK", "WRONG": "bad", "REFUSED": "ref"}[r["verdict_py"]])
cut = [i for i in ids if not base[i]["finished"]]
print("fate of the base's %d cut answers:" % len(cut))
for a in arms:
    if a == "base": continue
    f = {}
    for i in cut: f[v(a, i)] = f.get(v(a, i), 0) + 1
    print("  %-20s %s" % (a, f))
print("problems cut in >=4 of the 7 arms:", sum(sum(not arms[a][i]["finished"] for a in arms) >= 4 for i in ids),
      " cut in all 7:", sum(all(not arms[a][i]["finished"] for a in arms) for i in ids),
      " cut in at least one:", sum(any(not arms[a][i]["finished"] for a in arms) for i in ids))
print("new cuts (base finished, candidate cut):")
for a in arms:
    if a == "base": continue
    nc = [i for i in ids if base[i]["finished"] and not arms[a][i]["finished"]]
    print("  %-20s %d  base verdicts there: %s" % (a, len(nc), [v("base", i) for i in nc]))
# by base length band: token ratio and correct counts
bands = [(0, 4000), (4000, 8000), (8000, 16000), (16000, 32768), (32768, 10**9)]
print("\nby band of the MEDIAN token count over the 7 arms (a band that no single arm defines):")
med = {i: st.median(arms[a][i]["tokens"] for a in arms) for i in ids}
for lo, hi in bands:
    S = [i for i in ids if lo <= med[i] < hi]
    if not S: continue
    print("  band %5d-%5d n=%3d" % (lo, min(hi, 99999), len(S)), " ".join("%s:%d/%dk" % (a.split()[0] if a != "base" else "base",
          sum(arms[a][i]["verdict_py"] == "CORRECT" for i in S), sum(arms[a][i]["tokens"] for i in S) // 1000) for a in arms))
# where does the final answer first appear in the thinking? (finished answers with a pred of >=2 chars)
print("\nshare of the text that lies AFTER the first appearance of the final pred (finished answers, pred len>=2):")
def after_share(r):
    p = r.get("pred")
    if not p or len(p) < 2: return None
    t = r["text"]
    k = t.find(p)
    if k < 0: return None
    return 1 - k / len(t)
for a in arms:
    xs = [(after_share(arms[a][i]), arms[a][i]["tokens"]) for i in ids if arms[a][i]["finished"]]
    xs = [(s, t) for s, t in xs if s is not None]
    tok_after = sum(s * t for s, t in xs); tok = sum(t for s, t in xs)
    print("  %-20s n=%3d median share %.2f  token-weighted share %.2f  tokens before first hit (mean) %5.0f  after %5.0f" % (
        a, len(xs), st.median(s for s, t in xs), tok_after / tok, (tok - tok_after) / len(xs), tok_after / len(xs)))
# markers of re-checking per 1000 tokens
pat = re.compile(r"\b(Wait|Let me re-?read|double[- ]check|Let me re-?check|Actually|re-?evaluate|re-?verify|Let's verify|Let me verify)\b")
print("\nre-checking markers per 1000 tokens (all answers), and in total:")
for a in arms:
    m = sum(len(pat.findall(arms[a][i]["text"])) for i in ids); t = sum(arms[a][i]["tokens"] for i in ids)
    print("  %-20s %.2f  total %d" % (a, 1000 * m / t, m))
# does the thinking close? length of the part after </think>
for a in arms:
    post = []
    for i in ids:
        t = arms[a][i]["text"]
        if "</think>" in t: post.append(len(t.split("</think>")[-1]) / max(1, len(t)))
    print("  %-20s texts with </think>: %d, median share of chars after it %.3f" % (a, len(post), st.median(post) if post else -1))
