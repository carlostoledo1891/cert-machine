# Peek at what the base writes after its answer first appears: section headings of two long finished answers.
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
d = load(NAMES[0][1])
c = load(NAMES[2][1])  # dt 3/4
cand = {p["id"]: p["candidate"] for p in c["problems"]}
rows = [p for p in d["problems"] if p["base"]["finished"] and p["base"]["verdict_py"] == "CORRECT" and 14000 < p["base"]["tokens"] < 22000]
rows.sort(key=lambda p: p["id"])
for p in rows[:2]:
    t = p["base"]["text"]; pred = p["base"]["pred"]
    k = t.find(pred)
    print("=====", p["id"], "base tokens", p["base"]["tokens"], "| dt3/4 tokens", cand[p["id"]]["tokens"], cand[p["id"]]["verdict_py"], "| pred", pred, "| first hit at char share %.2f" % (k / len(t)))
    # an outline: lines that look like headings or turning points
    n = 0
    for m in re.finditer(r"^(\s*(\d+\.\s+\*\*.*|\*\*.*\*\*.*|#+ .*|.*\b(Wait|Let me re-read|double check|Let's re-|Final check|Final Answer|Draft|Structure of the|Self-Correction|Refin)\b.*))$", t, re.M):
        line = m.group(1).strip()
        print("   [%.2f] %s" % (m.start() / len(t), line[:110]))
        n += 1
        if n > 45: print("   ..."); break
# how often does the same pred string recur in the text? (re-derivations)
for n, h in NAMES[:1]:
    pass
import statistics as st
for label, arm in (("base", {p["id"]: p["base"] for p in d["problems"]}), ("dt3/4", cand)):
    cnt = [r["text"].count(r["pred"]) for r in arm.values() if r["finished"] and r.get("pred") and len(r["pred"]) >= 2]
    print(label, "times the final pred string occurs in the text: median", st.median(cnt), "mean %.1f" % st.mean(cnt))
