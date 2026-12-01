#!/usr/bin/env python3
"""self_propose.py: one round of the self arm on the pod (notes/weight-edits-2026-11-29/PREREG-draft.md, "The self arm";
instruments/weight-edits/self-proposer-prompt.md). The unedited base is already served (the S32 engine); this script
  1. builds the round's one prompt (packet.self_prompt, the pinned tokenizer) and writes prompt.json BEFORE any request;
  2. sends batch 0: 8 requests to /v1/completions, n = 1, seeds int(sha256("weight-edits-self|" + ROUND + "|" + k)[:8],
     16) & 0x7fffffff for k = 0..7, the card's thinking line, max_tokens 16,384; every reply to samples.jsonl;
  3. admits (packet.admit: identity, effect key and bytes key against every screened candidate, the base shard 11 read
     on the pod); if slots stay empty, batch 1 (k = 8..15), and no more; admits again over all samples in k order;
  4. writes admission.json and candidates/<identity>.json for the slots.
A stop file or the deadline ends the round before a further batch starts. Nothing goes through the desk.
usage: self_propose.py --inputs INPUTS.json --server URL --model-dir DIR --out DIR --base-shard S
                       [--header H] [--deadline EPOCH] [--stop-file F] [--counter hf:DIR]
MIT"""
import argparse
import concurrent.futures as cf
import hashlib
import json
import os
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import packet  # noqa: E402
import plan  # noqa: E402


def seed(rnd, k):
    return int(hashlib.sha256(("weight-edits-self|%s|%d" % (rnd, k)).encode()).hexdigest()[:8], 16) & 0x7FFFFFFF


def post(server, body, timeout):
    req = urllib.request.Request(server + "/v1/completions", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


def batch(server, prompt, rnd, ks, out_path):
    samp = plan.sampling("S32", plan.SELF_MAX_TOKENS)

    def one(k):
        body = dict(samp, model="qwen", prompt=prompt, n=1, seed=seed(rnd, k))
        failed = []          # B5-2: every failed POST is kept (the same seed is re-sent)
        for attempt in range(3):
            try:
                t0 = time.time()
                r = post(server, body, 3 * 3600)
                c, u = r["choices"][0], r.get("usage") or {}
                return {"k": k, "seed": seed(rnd, k), "finish": c.get("finish_reason"), "tokens": u.get("completion_tokens"),
                        "prompt_tokens": u.get("prompt_tokens"), "text": c.get("text"), "attempt": attempt,
                        "failed_attempts": failed, "seconds": round(time.time() - t0, 1)}
            except Exception as e:  # noqa: BLE001
                failed.append({"attempt": attempt, "error": str(e)[:300]})
                time.sleep(5)
        return {"k": k, "seed": seed(rnd, k), "error": failed[-1]["error"], "failed_attempts": failed, "text": None}
    res = []
    with cf.ThreadPoolExecutor(max_workers=len(ks)) as ex, open(out_path, "a", encoding="utf-8") as f:
        for fut in cf.as_completed([ex.submit(one, k) for k in ks]):   # each reply is written as it arrives (B5-2)
            r = fut.result()
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
            f.flush()
            res.append(r)
    return sorted(res, key=lambda r: r["k"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--inputs", required=True)
    ap.add_argument("--server", default="http://127.0.0.1:8001")
    ap.add_argument("--model-dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--base-shard", required=True)
    ap.add_argument("--header")
    ap.add_argument("--deadline", type=float, default=0)
    ap.add_argument("--stop-file", default="/w/STOP")
    ap.add_argument("--counter")
    a = ap.parse_args()
    inp = json.load(open(a.inputs))
    os.makedirs(a.out, exist_ok=True)
    pr = packet.self_prompt(inp, packet.counter_of(a.counter or "hf:" + a.model_dir))
    with open(os.path.join(a.out, "prompt.json"), "w", encoding="utf-8") as f:
        json.dump(pr, f, indent=1, ensure_ascii=False)
    rnd, n_slots = inp["round"], inp["slots"]
    if pr.get("refused"):
        adm = {"round": rnd, "refused": pr["refused"], "slots": [], "slots_filled": 0, "slots_empty": n_slots}
        json.dump(adm, open(os.path.join(a.out, "admission.json"), "w"), indent=1)
        print("SELF-ROUND REFUSED", pr["refused"])
        return
    sp = os.path.join(a.out, "samples.jsonl")
    bytes_of = packet.bytes_fn(base_shard=a.base_shard, header=a.header)
    samples = batch(a.server, pr["prompt"], rnd, list(range(8)), sp)
    adm = packet.admit(samples, rnd, n_slots, inp.get("seen", []), bytes_of)
    batches = 1
    if adm["slots_filled"] < n_slots:
        stopped = os.path.exists(a.stop_file) or (a.deadline and time.time() >= a.deadline)
        if not stopped:
            samples += batch(a.server, pr["prompt"], rnd, list(range(8, 16)), sp)
            batches = 2
        else:
            adm["second_batch_not_run"] = "the stop file or the deadline"
    adm = dict(packet.admit(samples, rnd, n_slots, inp.get("seen", []), bytes_of, os.path.join(a.out, "candidates")),
               batches=batches, prompt_sha256=pr["prompt_sha256"], **({"second_batch_not_run": adm["second_batch_not_run"]}
                                                                      if "second_batch_not_run" in adm else {}))
    with open(os.path.join(a.out, "admission.json"), "w", encoding="utf-8") as f:
        json.dump(adm, f, indent=1, ensure_ascii=False)
    print("SELF-ROUND", rnd, "batches", batches, "slots", adm["slots_filled"], "of", n_slots)


if __name__ == "__main__":
    main()
