import json
def trunc(o, d=0):
    if isinstance(o, dict):
        return {k: trunc(v, d+1) for k, v in list(o.items())[:60]}
    if isinstance(o, list):
        return [trunc(v, d+1) for v in o[:2]] + (["... %d items" % len(o)] if len(o) > 2 else [])
    if isinstance(o, str) and len(o) > 300:
        return o[:300] + "...(%d chars)" % len(o)
    return o
c = json.load(open("certs/qwen-self-rewriting-stage3.json"))
print(json.dumps(trunc(c), indent=1)[:14000])
R = "corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/"
for arm in "ABC":
    print("=== arm", arm)
    print(open(R + arm + "/meta.json").read()[:1500])
    for f in ("metrics.jsonl", "mv.jsonl", "responses.jsonl"):
        with open(R + arm + "/" + f) as fh:
            line = fh.readline()
        print(f, json.dumps(trunc(json.loads(line)))[:1200])
