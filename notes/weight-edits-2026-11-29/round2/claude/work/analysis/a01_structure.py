import json, sys, glob, os
P = "corpus/weight-edits/packets/"
names = {
 "R0": "11b6c22f0523054d4aa7a4ca0b14a4acfab909e275f81339729edba01f07b075",
 "c1_dt3/4": "20c69bac49f0d3e99a90f954bd2ef95e922b7a43e291102024ec8187f88983eb",
 "a1_dt1/2_fn19/20": "6767da2bfa8b98a837d8dd4b13a6a106da42a4a4bd9aa9308225bfbf97abd71f",
 "c2_alog1/2": "c55e540798f5b9dea9425ede1565d75e0e0de241e3ee46bdf426a93f06b8c74a",
 "a2_dt1/4": "172bd9598c607b8a7eb87e1ab70d7c3ba8063afddf7aefb109328220ff15d32a",
 "c3_dt1/2_fn21/20": "7f2724d07a15c2909fa749723ac9c260ab6a0e1e1e747b60c964544b295c782d",
}
def trunc(o, d=0):
    if isinstance(o, dict):
        return {k: trunc(v, d+1) for k, v in list(o.items())[:40]}
    if isinstance(o, list):
        return [trunc(v, d+1) for v in o[:2]] + (["... %d items" % len(o)] if len(o) > 2 else [])
    if isinstance(o, str) and len(o) > 200:
        return o[:200] + "...(%d chars)" % len(o)
    return o
d = json.load(open(P + names["R0"] + ".json"))
print(list(d.keys()))
for k in d:
    if k != "problems":
        print(k, json.dumps(trunc(d[k]), indent=1)[:6000])
pr = d["problems"]
print(type(pr), len(pr))
first = pr[0] if isinstance(pr, list) else pr[next(iter(pr))]
print(json.dumps(trunc(first), indent=1)[:5000])
