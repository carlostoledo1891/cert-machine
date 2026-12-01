#!/usr/bin/env python3
"""devstats.py: the ONE module that defines the dev-stage numbers and the mechanical choices of the weight-edits lane
(notes/weight-edits-2026-11-29/PREREG-draft.md). Every consumer imports it: the pod's selection (plan.py), the
proposers' packets and the self-proposer's table (packet.py), and the desk's dev record (record.py). A rule defined
twice diverges; here it is defined once. Python standard library only (plus grade3.py, Stage 3's Python grader,
pinned and unchanged).

Every verdict here is grade3.py's behind the lane's answer rule (answer_rule.py, R1-R5).
Definitions (Python floor unless a grader and reading are named):
  finished   finish reason "stop", the thinking closed (a "</think>" in the text) and a closed \\boxed{} after the first
             "</think>": grade3's prediction is not None AND the answer rule's closed_box (the last \\boxed is followed
             by "{" whose "}" closes; a braceless \\boxed 7 is not finished: B4-1); an empty box is closed
  delta      paired, candidate minus base, over the problems of the set: (up - down) / n, as an exact rational;
             reading "floor" counts REFUSED wrong, "ceiling" counts it right
  delta_F    the same, over the problems where BOTH arms finished; delta_F = 0 when no problem qualifies
  cut        finish reason "length"
  looping    a cut answer whose last 6,000 characters compress (zlib) below 15% of their bytes (Stage 3's L1 reading)
  ranking    confirmation: among the candidates with delta_F(dev-A) >= 0, the highest delta(dev-A); ties broken by the
             screening order (earlier first). Finalist: delta(dev-B) > 0 and delta(dev-A + dev-B) > 0, ranked by
             delta(dev-A + dev-B), ties by the screening order
  adverse    the decision reading of the bar (W1 and W2 alike; the operator's decision of 1 Dec), pair by pair, per
             grader: both arms REFUSED -> a tie, whatever the predictions; otherwise the edit's REFUSED counts wrong and
             the base's REFUSED right (round 2, B1-2: no identical-prediction tie). "reverse" (for REFUTED) swaps the
             last clause. pair_score() is the one definition; record.py uses it. undecided() defines H (B1-1)
  length     per problem, the completion-token counts: +1 the edit shorter, -1 longer, 0 equal (two cut answers
             included); R = sum(edit) / sum(base) as an exact rational; a response's finish must be "stop" or "length"
             and its count an integer in 1..cap, equal to cap when cut (else the arm is incomplete for every length row
             on that set: B1-6); a stop at cap against a cut is a tie
  efficiency the efficiency finalist (W2): among every candidate screened on dev-A, eligible iff complete, its P2, K6
             and seal rows pass, Python adverse
             delta(dev-A) >= -5/245 and dev-A length ratio <= 93/100; the lowest ratio, ties by screening order
MIT"""
import json
import os
import sys
import zlib
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
S3 = os.path.join(os.path.dirname(HERE), "qwen-self-rewriting", "stage3")
sys.path.insert(0, S3)
import grade3  # noqa: E402  Stage 3's Python grader, unchanged
sys.path.insert(0, HERE)
import answer_rule  # noqa: E402  the lane's answer rule in front of grade3 (R1-R5)

END = "</think>"
INSTRUCTION = "Please reason step by step, and put your final answer within \\boxed{}."
PROMPT_ROOM = 2048


def render_prompt(problem):
    """the prompt exactly as sent: the pinned chat template (chat_template.jinja at 81a287ca, sha256 a4aee8af...f715)
    over one user turn, add_generation_prompt, enable_thinking=True. For one user turn the template writes
    '<|im_start|>user\\n' + content|trim + '<|im_end|>\\n<|im_start|>assistant\\n<think>\\n'; jinja's trim is Python's
    str.strip(). Checked: this reproduces Stage 3's recorded prompts_sha256 over its 490 problems (50aa9fc5...0bed)."""
    return "<|im_start|>user\n" + (problem + "\n" + INSTRUCTION).strip() + "<|im_end|>\n<|im_start|>assistant\n<think>\n"


def prompt_token_bound(problem):
    """an upper bound on the rendered prompt's token count with no tokenizer: the pinned tokenizer is byte-level BPE,
    every token covers at least one UTF-8 byte (a special token covers more), so tokens <= bytes"""
    return len(render_prompt(problem).encode("utf-8"))


def load_jsonl(p):
    out = []
    with open(p, encoding="utf-8") as f:
        for line in f:
            if line.strip():
                out.append(json.loads(line))
    return out


def load_set(p):
    """a set file (dev-A.jsonl, ...) -> (ids in file order, {id: row}); a repeated id refuses the set (B8-6: one id
    repeated 20 times would count one answer 20 times)"""
    rows = load_jsonl(p)
    ids = [r["id"] for r in rows]
    if len(set(ids)) != len(ids):
        raise ValueError("a repeated id in the set %s" % p)
    return ids, {r["id"]: r for r in rows}


def load_responses(p):
    rs = {}
    for r in load_jsonl(p):
        if r["id"] in rs:
            raise ValueError("a repeated answer for %s in %s" % (r["id"], p))
        rs[r["id"]] = r
    return rs


def looping(text):
    tail = (text or "")[-6000:].encode("utf-8")
    return bool(tail) and len(zlib.compress(tail)) < Fraction(15, 100) * len(tail)


def grade_py(gold, resp):
    """one response under grade3.py behind the lane's answer rule (answer_rule.py) -> the fields every consumer reads"""
    text = resp.get("text") or ""
    g = answer_rule.grade(gold, text, resp.get("finish"))
    return {"verdict": g["verdict"], "reason": g["reason"], "pred": g["pred"], "finish": resp.get("finish"),
            "clauses": g["clauses"], "second": g.get("second"),
            "tokens": resp.get("tokens"), "bytes": len(text.encode("utf-8")), "think_closed": g["think_closed"],
            "finished": resp.get("finish") == "stop" and bool(g["think_closed"]) and g["pred"] is not None
            and bool(g.get("closed_box")),
            "loop": resp.get("finish") == "length" and looping(text)}


def grade_arm(responses, rows):
    """{id: response} graded against the set's gold answers (Python grader); only ids of the set are graded"""
    return {pid: grade_py(rows[pid]["answer"], r) for pid, r in responses.items() if pid in rows}


def score(verdict, reading="floor"):
    return 1 if verdict == "CORRECT" or (reading == "ceiling" and verdict == "REFUSED") else 0


def _strip(p):
    return None if p is None else "".join(p.split())


def pair_score(vb, vc, pb, pc, reading):
    """(base score, edit score) of one problem under a reading, from the two verdicts and the two predictions of ONE
    grader. floor / ceiling: uniform (COMPUTED only). adverse / reverse: the decision readings"""
    if reading in ("adverse", "reverse"):
        if vb == "REFUSED" and vc == "REFUSED":
            return 0, 0
        # (B1-2: the identical-prediction tie is gone; a one-sided REFUSED is always read against the edit, or for it
        # in the reverse reading)
        if reading == "adverse":
            return int(vb in ("CORRECT", "REFUSED")), int(vc == "CORRECT")
        return int(vb == "CORRECT"), int(vc in ("CORRECT", "REFUSED"))
    return score(vb, reading), score(vc, reading)


def undecided(vb, vc, pb, pc, cb, cc):
    """B1-1, "the undecided bound": a both-REFUSED pair whose truth could differ between the arms: the stripped
    predictions differ, either is None, or either answer carries a clause of the answer rule. Counted as H;
    delta_worst = delta(adverse) - H/n, delta_best = delta(reverse) + H/n"""
    return vb == "REFUSED" and vc == "REFUSED" and (pb is None or pc is None or _strip(pb) != _strip(pc) or bool(cb)
                                                    or bool(cc))


def paired_adverse(gb, gc, ids):
    """the Python adverse delta (the efficiency rule's accuracy floor), with the counts behind the floor-adverse gap"""
    up = down = both_refused = same_pred = 0
    for i in ids:
        xb, xc = gb[i], gc[i]
        sb, sc = pair_score(xb["verdict"], xc["verdict"], xb["pred"], xc["pred"], "adverse")
        up += sc > sb
        down += sb > sc
        both_refused += xb["verdict"] == "REFUSED" and xc["verdict"] == "REFUSED"
        same_pred += (xb["pred"] is not None and _strip(xb["pred"]) == _strip(xc["pred"]))
    n = len(ids)
    return {"n": n, "up": up, "down": down, "delta": Fraction(up - down, n) if n else Fraction(0),
            "both_refused": both_refused, "identical_predictions": same_pred,
            "base_refused": sum(1 for i in ids if gb[i]["verdict"] == "REFUSED"),
            "edit_refused": sum(1 for i in ids if gc[i]["verdict"] == "REFUSED")}


def token_ok(x, cap):
    """B1-6: the finish is "stop" or "length"; the count an integer in 1..cap (types checked first); a cut is exactly cap"""
    t, f = x.get("tokens"), x.get("finish")
    return f in ("stop", "length") and isinstance(t, int) and not isinstance(t, bool) and 1 <= t <= cap and \
        (f != "length" or t == cap)


def _n(v):
    return v if isinstance(v, int) and not isinstance(v, bool) else 0


def length_reading(gb, gc, ids, cap, field="tokens"):
    """the length test's numbers on ids: signs (+1 the edit shorter), sums, R, the median per-problem ratio, R on the
    problems both answer correctly (Python) and on F, cut shares, and whether every count passes the token check"""
    checks = all(token_ok(gb[i], cap) and token_ok(gc[i], cap) for i in ids) if field == "tokens" else True
    signs, sb, sc, ratios = [], 0, 0, []
    for i in ids:
        lb, lc = _n(gb[i][field]), _n(gc[i][field])       # no arithmetic on a bad type: the check above refuses it
        signs.append(1 if lc < lb else -1 if lc > lb else 0)
        sb += lb
        sc += lc
        if lb:
            ratios.append(Fraction(lc, lb))

    def r_on(sub):
        b = sum(_n(gb[i][field]) for i in sub)
        return Fraction(sum(_n(gc[i][field]) for i in sub), b) if b else None
    ratios.sort()
    med = None
    if ratios:
        m = len(ratios)
        med = ratios[m // 2] if m % 2 else (ratios[m // 2 - 1] + ratios[m // 2]) / 2
    both_c = [i for i in ids if gb[i]["verdict"] == "CORRECT" and gc[i]["verdict"] == "CORRECT"]
    both_f = [i for i in ids if gb[i]["finished"] and gc[i]["finished"]]
    return {"field": field, "cap": cap, "counts_valid": checks, "n": len(ids), "shorter": signs.count(1),
            "longer": signs.count(-1), "equal": signs.count(0), "signs": signs, "sum_base": sb, "sum_edit": sc,
            "R": Fraction(sc, sb) if sb else None, "median_ratio": med, "R_both_correct_py": r_on(both_c),
            "R_both_finished_py": r_on(both_f),
            "cut_base": sum(1 for i in ids if gb[i]["finish"] == "length"),
            "cut_edit": sum(1 for i in ids if gc[i]["finish"] == "length")}


EFF_DELTA_FLOOR = Fraction(-5, 245)
EFF_RATIO_MAX = Fraction(93, 100)


def efficiency_pick(entries):
    """entries: [{"label", "order", "complete", "delta_adverse", "ratio"}] (dev-A, every screened candidate of both
    arms) -> (the efficiency finalist's label or None, the eligibility table)"""
    table = []
    for e in sorted(entries, key=lambda e: e["order"]):
        why = []
        if not e.get("complete"):
            why.append("dev-A arm not complete")
        if e.get("integrity") is not True:
            why.append("an integrity row (P2, K6, seal) of its dev-A arm fails")
        if e.get("delta_adverse") is None or e["delta_adverse"] < EFF_DELTA_FLOOR:
            why.append("Python adverse delta below -5/245")
        if e.get("ratio") is None or e["ratio"] > EFF_RATIO_MAX:
            why.append("length ratio above 93/100")
        table.append({"label": e["label"], "order": e["order"], "eligible": not why, "why_not": why,
                      "delta_adverse": None if e.get("delta_adverse") is None else str(e["delta_adverse"]),
                      "ratio": None if e.get("ratio") is None else str(e["ratio"])})
    elig = [e for e in entries if e.get("complete") and e.get("integrity") is True and e.get("delta_adverse") is not None and
            e["delta_adverse"] >= EFF_DELTA_FLOOR and e.get("ratio") is not None and e["ratio"] <= EFF_RATIO_MAX]
    elig.sort(key=lambda e: (e["ratio"], e["order"]))
    return (elig[0]["label"] if elig else None), table


def summary(g, ids):
    """aggregates of one arm over ids (every id must be present)"""
    xs = [g[i] for i in ids]
    n = len(xs)
    toks = [x["tokens"] or 0 for x in xs]
    return {"n": n, "correct": sum(1 for x in xs if x["verdict"] == "CORRECT"),
            "refused": sum(1 for x in xs if x["verdict"] == "REFUSED"),
            "finished": sum(1 for x in xs if x["finished"]), "cut": sum(1 for x in xs if x["finish"] == "length"),
            "looping": sum(1 for x in xs if x["loop"]),
            "mean_tokens": Fraction(sum(toks), n) if n else None}


def paired(gb, gc, ids, reading="floor"):
    up = down = 0
    for i in ids:
        d = score(gc[i]["verdict"], reading) - score(gb[i]["verdict"], reading)
        up += d == 1
        down += d == -1
    n = len(ids)
    return {"n": n, "up": up, "down": down, "delta": Fraction(up - down, n) if n else Fraction(0)}


def paired_finished(gb, gc, ids, reading="floor"):
    both = [i for i in ids if gb[i]["finished"] and gc[i]["finished"]]
    p = paired(gb, gc, both, reading)
    return {"m": len(both), "up": p["up"], "down": p["down"], "delta_F": p["delta"] if both else Fraction(0)}


def complete(g, ids):
    return all(i in g for i in ids)


def rank_confirm(entries, n):
    """entries: [{"label", "order", "delta", "delta_F"}] (dev-A, Python floor); returns (chosen labels, the table)"""
    elig = [e for e in entries if e["delta_F"] >= 0]
    elig.sort(key=lambda e: (-e["delta"], e["order"]))
    table = [{"label": e["label"], "order": e["order"], "delta": str(e["delta"]), "delta_F": str(e["delta_F"]),
              "eligible": e["delta_F"] >= 0} for e in sorted(entries, key=lambda e: e["order"])]
    return [e["label"] for e in elig[:n]], table


def finalists(entries, n):
    """entries: [{"label", "order", "delta_B", "delta_AB"}]; returns the finalists in rank order, at most n"""
    ok = [e for e in entries if e["delta_B"] > 0 and e["delta_AB"] > 0]
    ok.sort(key=lambda e: (-e["delta_AB"], e["order"]))
    return [e["label"] for e in ok[:n]]


def points(q, places=1):
    """an exact rational as signed points with `places` decimals, half-even on the exact value"""
    from decimal import Decimal, ROUND_HALF_EVEN
    d = (Decimal(q.numerator) * 100 / Decimal(q.denominator)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_EVEN)
    s = format(d, "f")
    return s if s.startswith("-") else "+" + s


def mean_int(q):
    """a mean token count rounded to the nearest integer, half-even"""
    from decimal import Decimal, ROUND_HALF_EVEN
    return int((Decimal(q.numerator) / Decimal(q.denominator)).quantize(Decimal(1), rounding=ROUND_HALF_EVEN))
