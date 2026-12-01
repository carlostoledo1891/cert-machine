#!/usr/bin/env python3
"""packet.py: what the proposers see (notes/weight-edits-2026-11-29/PREREG-draft.md, "The agent arm", "The self arm";
instruments/weight-edits/self-proposer-prompt.md). Python standard library only, plus devstats.py (the one definition of
the dev numbers), family.py and apply_family.py.

  dev     a dev packet for one arm on one dev set: per problem, the base's and the candidate's verdicts (Python grader,
          and the JavaScript grader with --js; both behind the answer rule, as the certificate grades: B4-3), finish reasons, token counts, the second reading, and both response
          texts; the arm's aggregates (delta and delta_F under the Python floor, cut shares, looping, mean lengths). It
          reads responses only from corpus/weight-edits/runs/<session>/arms/<label>/dev-A|dev-B/responses.jsonl, and it
          refuses to start while a plaintext test set could exist under the repository (any file named test-1.*,
          test-2.*, test-1-*, test-2-*, S1.hex or S2.hex; the ciphertext *.enc and SEALED.json are allowed)
  self    the self-proposer's one prompt, per self-proposer-prompt.md AS AMENDED by the desk-confirmed A5-3 (excerpts:
          grade3 WRONG only, ordered by the dev draw key, the reason label among "the thinking never closed", "no closed
          \\boxed{} after the thinking", "an empty \\boxed{}"): the template between <<<TEMPLATE and
          TEMPLATE>>> (its sha256 checked when the inputs pin one), the slots filled mechanically, excerpts dropped from
          the highest k until the prompt is at most 16,000 tokens as sent (the pinned tokenizer's apply_chat_template,
          add_generation_prompt, enable_thinking=True, tokenize=True)
  admit   the output contract: the text after the reply's first "</think>"; the last ```json ... ``` block, parsed by
          family.loads_strict (a duplicated key anywhere refuses it: A7-5) as a list; its first N_SLOTS items; each
          item an object with a "terms" list, wrapped and checked by family.py; any exception on an item is that item's
          refusal (admission is total: A7-5); slots filled by sample index, then list order, skipping refusals, no-ops
          and duplicates. Duplicates are decided by identity, by EFFECT key and, when the base shard 11 (or the fetched
          base tensors) is at hand, by BYTES key (apply_family.py; A7-1), against every committed agent-arm proposal
          (R0, rounds 1 and 2, screened or not), every screened candidate of either arm, and this round's earlier
          admissions (A5-5); every equivalent spec is recorded, and the record gives the round's funnel counts:
          requests, thinking closed, a block, parses as a list, items read, admitted, duplicates, slots filled (A5-6)

The token counter is pluggable: "hf:<model dir>" (transformers' AutoTokenizer of the pinned checkpoint; the pod) or
"approx" (UTF-8 bytes / 3 + 32: NOT the pinned tokenizer; for the offline selftest only, and the prompt record says so).
The pinned tokenizer is not on this Mac (its tokenizer.json is pinned by sha256 in Stage 3's PINS.json and is fetched on
the pod with the checkpoint).

usage: packet.py dev  --set SET.jsonl --base RESP --cand RESP [--cand-spec C.json] --label L --out P.json [--js]
       packet.py self --inputs INPUTS.json --counter hf:/w/base|approx --out PROMPT.json
       packet.py admit --round S1 --slots 3 --samples SAMPLES.jsonl --seen SEEN.json --out ADMISSION.json
                       [--base-shard S | --blob B --index I] [--cand-dir DIR]
MIT"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import devstats  # noqa: E402
import family  # noqa: E402
import apply_family  # noqa: E402

TEMPLATE_FILE = os.path.join(HERE, "self-proposer-prompt.md")
LIMIT = 16000
EXCERPT_TAIL = 1500
PROBLEM_CUT = 2000
TEST_NAME = re.compile(r"^(test-[12](\.|-).*|S[12]\.hex)$", re.I)
RESP_PATH = re.compile(r"/corpus/weight-edits/runs/[^/]+/arms/[^/]+/dev-[AB]/responses\.jsonl$")


def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------- the guard
def plaintext_test_files(root):
    hits = []
    for d, dirs, fs in os.walk(root):
        dirs[:] = [x for x in dirs if x != ".git"]
        for f in fs:
            if TEST_NAME.match(f) and not f.endswith(".enc"):
                hits.append(os.path.relpath(os.path.join(d, f), root))
    return hits


# ---------------------------------------------------------------- dev packets
def js_verdicts(rows, responses):
    lines = [json.dumps({"key": pid, "gold": rows[pid]["answer"], "text": r.get("text") or "", "finish": r.get("finish")})
             for pid, r in responses.items() if pid in rows]
    if not lines:
        return {}
    # B4-3: the guarded wrapper (answer_rule.js in front of grade3.js), the column the certificate uses
    res = subprocess.run(["node", os.path.join(HERE, "answer_rule.js"), "--batch"], input="\n".join(lines) + "\n",
                         capture_output=True, text=True, check=True, timeout=60 + 15 * len(lines))
    return {o["key"]: o for o in (json.loads(l) for l in res.stdout.splitlines() if l.strip())}


def dev_packet(set_path, base_resp, cand_resp, label, cand_spec=None, with_js=False, guard_root=ROOT):
    for p in (base_resp, cand_resp):
        if not RESP_PATH.search(os.path.realpath(p)):
            raise SystemExit("REFUSED: a packet reads dev responses under corpus/weight-edits/runs only: %s" % p)
    hits = plaintext_test_files(guard_root)
    if hits:
        raise SystemExit("REFUSED: a plaintext test-like file exists: %s" % hits[:3])
    ids, rows = devstats.load_set(set_path)
    rb, rc = devstats.load_responses(base_resp), devstats.load_responses(cand_resp)
    gb, gc = devstats.grade_arm(rb, rows), devstats.grade_arm(rc, rows)
    jb = js_verdicts(rows, rb) if with_js else {}
    jc = js_verdicts(rows, rc) if with_js else {}
    present = [i for i in ids if i in gb and i in gc]
    per = []
    for i in ids:
        e = {"id": i, "problem": rows[i]["problem"], "gold": rows[i]["answer"]}
        for side, g, r, j in (("base", gb, rb, jb), ("candidate", gc, rc, jc)):
            if i not in g:
                e[side] = None
                continue
            x = g[i]
            e[side] = {"verdict_py": x["verdict"], "verdict_js": j.get(i, {}).get("verdict"), "reason": x["reason"],
                       "pred": x["pred"], "finish": x["finish"], "tokens": x["tokens"], "finished": x["finished"],
                       "looping": x["loop"], "second_py": x["second"],   # B4-3: from the guarded call
                       "text": r[i].get("text")}
        per.append(e)
    sb, sc = devstats.summary(gb, present), devstats.summary(gc, present)
    p, pf = devstats.paired(gb, gc, present), devstats.paired_finished(gb, gc, present)
    agg = {"n_problems": len(ids), "n_paired": len(present), "delta_points": devstats.points(p["delta"], 2),
           "up": p["up"], "down": p["down"], "delta_F_points": devstats.points(pf["delta_F"], 2), "both_finished": pf["m"],
           "base": {k: (str(v) if k == "mean_tokens" else v) for k, v in sb.items()},
           "candidate": {k: (str(v) if k == "mean_tokens" else v) for k, v in sc.items()},
           "reading": "Python grader, REFUSED counted wrong (floor); dev decides nothing"}
    spec = json.load(open(cand_spec)) if cand_spec else None
    return {"what": "a dev packet of the weight-edits lane (packet.py)", "label": label, "set": os.path.basename(set_path),
            "candidate": spec, "aggregates": agg, "problems": per}


# ---------------------------------------------------------------- the self prompt
def template():
    lines = open(TEMPLATE_FILE, encoding="utf-8").read().split("\n")
    i = lines.index("<<<TEMPLATE")
    j = lines.index("TEMPLATE>>>")
    return "\n".join(lines[i + 1:j]) + "\n"


def render(tpl, slots):
    def sub(m):
        if m.group(1) not in slots:
            raise KeyError("an unfilled slot %s" % m.group(1))
        return str(slots[m.group(1)])
    return re.sub(r"\{\{([A-Z_]+)\}\}", sub, tpl)


def canon_terms(spec):
    _, body, _ = family.resolve(spec)
    return json.dumps({"terms": json.loads(body)["terms"]}, sort_keys=True, separators=(",", ":"))


def results_table(table, dev_ids, rows):
    """table: [{"edit": spec path or None, "responses": path}]; row 1 is the unedited weights"""
    graded = [devstats.grade_arm(devstats.load_responses(t["responses"]), rows) for t in table]
    for g in graded:
        if not devstats.complete(g, dev_ids):
            raise SystemExit("REFUSED: a table row's arm is incomplete on dev-A")
    gb = graded[0]
    lines = ["row | edit | correct of %d | change from row 1, points | finished | correct when both finished, change, points"
             " | cut at the limit | mean tokens" % len(dev_ids)]
    for k, (t, g) in enumerate(zip(table, graded), 1):
        s = devstats.summary(g, dev_ids)
        if k == 1:
            if t["edit"] is not None:
                raise SystemExit("REFUSED: row 1 is the unedited weights")
            edit, ch, chf = "none (unedited weights)", "-", "-"
        else:
            edit = canon_terms(json.load(open(t["edit"])))
            ch = devstats.points(devstats.paired(gb, g, dev_ids)["delta"])
            chf = devstats.points(devstats.paired_finished(gb, g, dev_ids)["delta_F"])
        lines.append(" | ".join(str(x) for x in (k, edit, s["correct"], ch, s["finished"], chf, s["cut"],
                                                   devstats.mean_int(s["mean_tokens"]))))
    return "\n".join(lines), graded[0], graded


def clean(s):
    return s.replace("</think>", "[/think]").replace("<think>", "[think]").replace("```", "'''")


def excerpts(gb, base_resp, dev_ids, rows):
    """the base's dev-A answers that grade3 (behind the answer rule) grades WRONG, whatever their finish, ordered by the
    dev draw's key (the red-team's A5-3: id order would drop the pool's hardest block), k = 1, 2, ... in that order"""
    out = []
    k = 0
    for pid in sorted(dev_ids, key=lambda i: rows[i]["key"]):
        x = gb[pid]
        if x["verdict"] != "WRONG":
            continue
        k += 1
        prob = rows[pid]["problem"]
        if len(prob) > PROBLEM_CUT:
            prob = prob[:PROBLEM_CUT] + " [cut]"
        ended = "cut at the token limit" if x["finish"] == "length" else "stopped"
        graded = {"the thinking never closed": "wrong: the thinking never closed",
                  "no closed \\boxed{} after the thinking": "wrong: no closed \\boxed{} after the thinking",
                  "an empty \\boxed{}": "wrong: an empty \\boxed{}"}.get(x["reason"], "wrong")
        text = (base_resp[pid].get("text") or "")[-EXCERPT_TAIL:]
        out.append((k, pid, "\n".join([
            "--- %d. problem %s ---" % (k, pid),
            "Problem: " + clean(prob),
            "Reference answer: " + clean(rows[pid]["answer"]),
            "Ended: %s, %s tokens; graded %s" % (ended, x["tokens"], graded),
            "Last 1,500 characters of the answer:",
            clean(text)])))
    return out


class ApproxCounter:
    name = "approx: UTF-8 bytes / 3 + 32 (NOT the pinned tokenizer; offline selftest only)"
    pinned = False

    def chat_text(self, user):
        return "<|im_start|>user\n" + user + "<|im_end|>\n<|im_start|>assistant\n<think>\n"

    def count(self, user):
        return len(user.encode("utf-8")) // 3 + 32


class HFCounter:
    pinned = True

    def __init__(self, model_dir):
        from transformers import AutoTokenizer
        self.tok = AutoTokenizer.from_pretrained(model_dir)
        import transformers
        self.name = "hf: transformers %s AutoTokenizer of %s" % (transformers.__version__, os.path.realpath(model_dir))

    def _msgs(self, user):
        return [{"role": "user", "content": user}]

    def chat_text(self, user):
        return self.tok.apply_chat_template(self._msgs(user), tokenize=False, add_generation_prompt=True,
                                            enable_thinking=True)

    def count(self, user):
        ids = self.tok.apply_chat_template(self._msgs(user), tokenize=True, add_generation_prompt=True,
                                           enable_thinking=True)
        if isinstance(ids, dict) or hasattr(ids, "keys"):
            ids = ids["input_ids"]
        return len(ids)


def counter_of(spec):
    if spec == "approx":
        return ApproxCounter()
    if spec.startswith("hf:"):
        return HFCounter(spec[3:])
    raise SystemExit("unknown counter %s" % spec)


def self_prompt(inputs, counter):
    tpl = template()
    tsha = sha(tpl)
    if inputs.get("template_sha256") != tsha:      # B5-1: a missing pin refuses too
        raise SystemExit("REFUSED: the template's sha256 is missing or differs from the pinned one")
    dev_ids, rows = devstats.load_set(inputs["dev_A"])
    table, gb, graded = results_table(inputs["table"], dev_ids, rows)
    base_resp = devstats.load_responses(inputs["table"][0]["responses"])
    ex = excerpts(gb, base_resp, dev_ids, rows)
    fam = family.describe()
    kept = list(ex)
    while True:
        slots = {"ROUND": inputs["round"], "N_DEV": len(dev_ids), "N_SLOTS": inputs["slots"], "FAMILY_BLOCK": fam,
                 "N_ROWS": len(inputs["table"]), "RESULTS_TABLE": table, "N_SHOWN": len(kept), "N_TOTAL": len(ex),
                 "FAILURES": "\n\n".join(e[2] for e in kept)}
        user = render(tpl, slots)
        n = counter.count(user)
        if n <= LIMIT:
            break
        if not kept:
            return {"refused": "the prompt is above %d tokens with no excerpts" % LIMIT, "tokens": n,
                    "template_sha256": tsha, "counter": counter.name}
        kept.pop()
    chat = counter.chat_text(user)
    return {"round": inputs["round"], "slots": inputs["slots"], "template_sha256": tsha, "counter": counter.name,
            "counter_is_pinned_tokenizer": counter.pinned, "tokens": n, "limit": LIMIT, "user": user,
            "user_sha256": sha(user), "prompt": chat, "prompt_sha256": sha(chat), "n_rows": len(inputs["table"]),
            "excerpts_total": len(ex), "excerpts_shown": len(kept),
            "dropped_ids": [e[1] for e in ex[len(kept):]], "family_block_sha256": sha(fam),
            # the S2 mismatch rule (PREREG "Rounds"): the verdicts this prompt was built from, per table row and answer,
            # with the responses' sha256, so the desk's regrade can be compared answer by answer (record.py)
            "graded_py": [{"responses": t["responses"], "responses_sha256": sha_bytes(t["responses"]),
                           "verdicts": {i: g[i]["verdict"] for i in dev_ids}} for t, g in zip(inputs["table"], graded)]}


def sha_bytes(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


# ---------------------------------------------------------------- admission
FENCE = re.compile(r"^```json[ \t]*\n(.*?)\n```[ \t]*$", re.S | re.M)   # B5-2: fences on their own lines


def parse_sample(text, n_slots):
    """-> (items, note, stage): the first n_slots items of the last ```json block after the first </think>, parsed by
    family.loads_strict (a duplicated key anywhere refuses the block: the red-team's A7-5). stage is the funnel step
    the sample reached: no_close | no_block | no_parse | not_list | read"""
    i = (text or "").find("</think>")
    if i < 0:
        return [], "no </think>: the sample was cut while thinking", "no_close"
    blocks = FENCE.findall(text[i + len("</think>"):])
    if not blocks:
        return [], "no ```json block after the thinking", "no_block"
    try:
        lst = family.loads_strict(blocks[-1])
    except Exception as e:  # noqa: BLE001  any parse failure (bad JSON, a duplicated key, a too-deep nest) refuses
        return [], "the last block does not parse: %s: %s" % (type(e).__name__, str(e)[:120]), "no_parse"
    if not isinstance(lst, list):
        return [], "the last block is not a JSON list", "not_list"
    return lst[:n_slots], "read %d of %d items" % (min(len(lst), n_slots), len(lst)), "read"


def admit(samples, rnd, n_slots, seen, bytes_of=None, cand_dir=None):
    """samples: [{"k", "text", ...}] in k order. seen: [{"identity", "effect_key", "bytes_key", ...}] of every committed
    agent-arm proposal (screened or not), every screened candidate of either arm (A5-5). bytes_of(cand) ->
    apply_family.edited record or None. Any exception on an item is that item's refusal (A7-5). The record carries the
    round's funnel counts (A5-6)."""
    taken = {"identity": {}, "effect_key": {}, "bytes_key": {}}
    for x in seen:
        for key in taken:
            if x.get(key):
                taken[key][x[key]] = "%s: %s" % ("proposed" if x.get("proposed_only") else "screened",
                                                 x.get("label") or str(x.get("identity", ""))[:12])
    slots, per, equivalents = [], [], []
    # requests = logical samples; http_attempts = every POST sent, failed ones included (B5-2)
    funnel = {"requests": len(samples), "http_attempts": sum(len(s.get("failed_attempts") or []) + (0 if s.get("error") else 1)
                                                             for s in samples), "thinking_closed": 0, "has_block": 0, "parses_as_list": 0, "items_read": 0,
              "admitted": 0, "duplicates": 0, "refused": 0, "slots_filled": 0}
    for s in sorted(samples, key=lambda s: s["k"]):
        items, note, stage = parse_sample(s.get("text"), n_slots)
        funnel["thinking_closed"] += stage != "no_close"
        funnel["has_block"] += stage not in ("no_close", "no_block")
        funnel["parses_as_list"] += stage == "read"
        funnel["items_read"] += len(items)
        rec = {"k": s["k"], "seed": s.get("seed"), "note": note, "stage": stage, "items": []}
        for i, it in enumerate(items):
            r = {"i": i}
            try:
                if not isinstance(it, dict) or not isinstance(it.get("terms"), list):
                    raise family.Refused("not an object with a terms list")
                r["other_keys"] = sorted(str(k) for k in it if k != "terms")
                cand = {"family": family.FAMILY, "model": family.MODEL, "id": "self-%s-%d-%d" % (rnd, s["k"], i),
                        "proposer": "Qwen3.5-27B (self)", "terms": it["terms"]}
                try:
                    ident, body, touched = family.resolve(cand)
                except family.Refused as e:
                    raise family.Refused("family.py: %s" % e)
                keys = {"identity": ident, "effect_key": apply_family.effect_key(touched)}
                if bytes_of is not None:
                    try:
                        b = bytes_of(cand)
                    except apply_family.Refused as e:
                        r.update(keys)
                        raise family.Refused("the bytes: %s" % e)
                    keys["bytes_key"] = b["bytes_key"]
                    if b["noop"]:
                        r.update(keys)
                        raise family.Refused("a no-op: no byte of the base changes")
            except Exception as e:  # noqa: BLE001  admission is total: an item is ADMITTED or REFUSED, nothing raises
                why = str(e) if isinstance(e, family.Refused) else "malformed: %s: %s" % (type(e).__name__, str(e)[:120])
                r.update({"verdict": "REFUSED", "why": why})
                funnel["refused"] += 1
                rec["items"].append(r)
                continue
            r.update(keys)
            funnel["admitted"] += 1
            dup = next(((k, taken[k][keys[k]]) for k in ("identity", "effect_key", "bytes_key")
                        if keys.get(k) and keys[k] in taken[k]), None)
            if dup:
                r.update({"verdict": "ADMITTED, a duplicate", "duplicate_of": dup[1], "by": dup[0]})
                equivalents.append({"k": s["k"], "i": i, "identity": ident, "equals": dup[1], "by": dup[0]})
                funnel["duplicates"] += 1
            elif len(slots) >= n_slots:
                r.update({"verdict": "ADMITTED, no slot left"})
            else:
                fn = None
                if cand_dir:
                    os.makedirs(cand_dir, exist_ok=True)
                    fn = os.path.join(cand_dir, ident + ".json")
                    with open(fn, "w") as f:
                        json.dump(cand, f, indent=1, sort_keys=True)
                slots.append(dict(keys, k=s["k"], i=i, file=fn, canonical=json.loads(body)))
                r.update({"verdict": "ADMITTED", "slot": len(slots)})
                for k in taken:
                    if keys.get(k):
                        taken[k][keys[k]] = "this round: sample %d item %d" % (s["k"], i)
            rec["items"].append(r)
        per.append(rec)
    funnel["slots_filled"] = len(slots)
    return {"round": rnd, "slots_total": n_slots, "slots_filled": len(slots), "slots": slots,
            "slots_empty": n_slots - len(slots), "funnel": funnel, "samples": per, "equivalent_specs": equivalents,
            "dedup_keys": ["identity", "effect_key"] + (["bytes_key"] if bytes_of is not None else [])}


def bytes_fn(base_shard=None, blob=None, index=None, header=None):
    if base_shard:
        import tempfile
        td = tempfile.mkdtemp()
        hp, ds = apply_family.header_file_for(base_shard, header, td)
        rd = apply_family.shard_reader(base_shard)
        return lambda c: apply_family.edited(c, rd, hp, ds)
    if blob:
        rd, idx = apply_family.blob_reader(blob, index)
        return lambda c: apply_family.edited(c, rd, header or apply_family.STAGE1_HEADER, idx["data_start"])
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["dev", "self", "admit"])
    ap.add_argument("--set")
    ap.add_argument("--base")
    ap.add_argument("--cand")
    ap.add_argument("--cand-spec")
    ap.add_argument("--label")
    ap.add_argument("--out", required=True)
    ap.add_argument("--js", action="store_true")
    ap.add_argument("--inputs")
    ap.add_argument("--counter", default="approx")
    ap.add_argument("--round")
    ap.add_argument("--slots", type=int)
    ap.add_argument("--samples")
    ap.add_argument("--seen")
    ap.add_argument("--base-shard")
    ap.add_argument("--blob")
    ap.add_argument("--index")
    ap.add_argument("--header")
    ap.add_argument("--cand-dir")
    a = ap.parse_args()
    if a.cmd == "dev":
        rec = dev_packet(a.set, a.base, a.cand, a.label, a.cand_spec, a.js)
    elif a.cmd == "self":
        rec = self_prompt(json.load(open(a.inputs)), counter_of(a.counter))
    else:
        samples = devstats.load_jsonl(a.samples)
        rec = admit(samples, a.round, a.slots, json.load(open(a.seen)) if a.seen else [],
                    bytes_fn(a.base_shard, a.blob, a.index, a.header), a.cand_dir)
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(rec, f, indent=1, ensure_ascii=False)
    print(json.dumps({k: rec[k] for k in rec if k in ("tokens", "excerpts_shown", "excerpts_total", "slots_filled",
                                                      "refused", "label")}))


if __name__ == "__main__":
    main()
