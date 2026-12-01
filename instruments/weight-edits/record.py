#!/usr/bin/env python3
"""record.py: the desk recorder of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md, with the
red-team findings the desk confirmed on 2026-12-01: A1-3, A1-4, A1-6, A2-3, A2-4, A3-6, A9-1, A9-3, A9-7, A9-9). It reads
pulled pod runs (Stage 3's pull.py), regrades every answer with the two graders that share no code, each behind the
lane's answer rule (answer_rule.py in front of grade3.py; answer_rule.js in front of grade3.js; the pinned graders
unchanged), and writes
  certs/weight-edits-dev.json    per candidate: the dev rows, COMPUTED only (dev decides nothing); the mechanical
                                 confirmation and finalist choices re-derived and compared with the pod's
  certs/weight-edits-test.json   per finalist: W-a, W-b, W-c1, W-c2, W-d and the rows W1 and X1 (its W1 look); E-a, E-b,
                                 E-c, E-d, E-e and the rows W2 and X2 (its W2 look: the efficiency finalist); every
                                 finalist's lengths on every set (COMPUTED); the integrity rows; who qualifies for
                                 session 3
Python standard library only, plus `node` (the second grader and the second p computation, Stage 3's stats3.js).

The decision reading (A1-3, and the operator's decision of 1 Dec for W1 and W2 alike): for each grader, the ADVERSE
reading, pair by pair (devstats.pair_score): both arms REFUSED -> a tie, whatever the predictions; otherwise the edit's
REFUSED counts wrong and the base's REFUSED right (round 2, B1-2: no identical-prediction tie). Every condition must hold
under the adverse reading of BOTH graders. REFUTED uses the REVERSE reading (an edit's REFUSED right, the base's wrong,
the same tie). H (devstats.undecided), delta_worst = delta - H/n and delta_best = delta_rev + H/n beside every
comparison (B1-1): W-a needs delta_worst >= 0 (WA_NEEDS_WORST), the accuracy halves of REFUTED need delta_best < 0.
The uniform floor and ceiling readings are COMPUTED beside it, never decisive.
Round 2 (the red-team's B2-B8, notes/weight-edits-2026-11-29/astra-redteam/desk/R2-code-fixes.md): integrity is decided
before either direction (G0, grader drift, a missing P2/K6/seal/code list or a build that is not the frozen finalist's
are REFUSED, never REFUTED); G2 is decided before any word or qualifier; the session-3 list is test-1's alone; each set
is checked against its pin (SEALED.json, dev.json) with distinct ids; a replay counts only from a directory that is not
ours, with a named replayer, a receipt and its own evidence.
Levels: 5 looks on test-1 (4 W1, 1 W2), each at 0.05/5 = 1/100; W2's REFUTED halves at 1/200 each; harm checks at 0.05.
  W-a   test-1: delta >= +2 points and p = P(Bin(k, 1/2) >= up) < 0.05/5
  W-b   test-1, on the problems both arms finished under that grader: delta_F > 0 and p < 0.05/5
  W-c1  test-2: delta > 0 and p < 0.05
  W-c2  MATH-500, a harm test (A1-4): it FAILS iff the base beats the edit, down > up with P(Bin(k, 1/2) >= down) < 0.05,
        under either grader's adverse reading; no lower-bound claim
  W-d   G0 (both graders' K3 tests and both answer-rule control sets) passes, and on no arm of one set do the two
        graders' three-valued verdicts differ on more than 1% of the answers (A1-6)
Exact p (G2): a binomial tail here; stats3.js enumerates sign vectors; the two must be equal as rationals. stats3.js's
input is FLAT: {"name": [d_1, ..., d_m]}, each d_i in {-1, 0, 1} (A9-9); g2_selftest feeds it one known case first.
Completeness (A2-3): an arm is complete only if its answers' ids are exactly the set's ids, each once.
Integrity -> rows (A9-7): the one table INTEGRITY_EFFECT below, used by every row; it voids W2/X2 as it voids W1/X1.
W2 (W2_LABEL, "fewer tokens, no significant loss of accuracy"; devstats.length_reading, a cut answer counts the cap):
  E-a   test-1: the base does not beat the edit (harm check, adverse, either grader, 0.05)
  E-b   test-1: P(Bin(k, 1/2) >= n_shorter) < 1/100 over the problems whose token counts differ, R <= 9/10, and R on
        the UTF-8 bytes of the texts < 1 (B1-8)
  E-c   G0, the drift rule, and every token count an integer in 1..81,920 (81,920 when cut); bytes COMPUTED beside it
  E-d   test-2: n_shorter > n_longer with p < 0.05 and R < 1, and E-a's check on test-2
  E-e   W-c2's rule on MATH-500
  REFUTED iff the base is shorter (p < 1/200) or more accurate under the reverse reading of both graders (p < 1/200,
  delta_best < 0); X2's halves at 1/40 each (B1-7)
  words: "N% fewer tokens on our 1,000 test problems, with no significant loss of accuracy", N = floor(100 (1 - R))

usage: record.py dev  RUN_1a [RUN_1b] [RUN_1c] [--out certs/weight-edits-dev.json]
       record.py finalists --dev certs/weight-edits-dev.json --out corpus/weight-edits/FINALISTS.json
       record.py test --finalists FINALISTS.json --run2 RUN [--run3 RUN] [--replay DIR] [--out certs/weight-edits-test.json]
       record.py selftest-g2
MIT"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
from fractions import Fraction
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import devstats  # noqa: E402
import apply_family  # noqa: E402
import answer_rule  # noqa: E402
import plan  # noqa: E402

S3 = devstats.S3
SETS = {"dev-A": "corpus/weight-edits/dev-A.jsonl", "dev-B": "corpus/weight-edits/dev-B.jsonl",
        "math500": "corpus/weight-edits/math500-423.jsonl", "test-1": "corpus/weight-edits/test-1.jsonl",
        "test-2": "corpus/weight-edits/test-2.jsonl"}
ALPHA_LOOK = Fraction(1, 100)      # 0.05 / 5: 4 W1 looks + 1 W2 look on test-1
ALPHA_HALF = Fraction(1, 200)      # each half of W2's REFUTED
RATIO_FLOOR = Fraction(9, 10)      # E-b: R <= 0.90
CAP82, CAP32 = 81920, 32768
ALPHA = Fraction(1, 20)
ALPHA_X2_HALF = Fraction(1, 40)    # each half of X2's REFUTED (B1-7)
WA_NEEDS_WORST = True              # W-a also needs delta_worst >= 0 under both graders (B1-1; the operator decided, 1 Dec)
W2_LABEL = "fewer tokens, no significant loss of accuracy"   # W2's row label (B1-5; the operator decided, 1 Dec)
MARGIN = Fraction(2, 100)
DRIFT = Fraction(1, 100)
CHAT_TEMPLATE_SHA256 = "a4aee8afcf2e0711942cf848899be66016f8d14a889ff9ede07bca099c28f715"
BLOB = os.path.join(ROOT, "corpus", "qwen-self-rewriting", ".cache", "qwen35-27b-shard11-f0-tensors.bin")
INDEX = os.path.join(ROOT, "corpus", "qwen-self-rewriting", ".cache", "qwen35-27b-shard11-f0-tensors.index.json")
PINS = os.path.join(ROOT, "corpus", "weight-edits", "F0-TENSORS.json")
HEADER = apply_family.STAGE1_HEADER          # the selftest points BLOB, INDEX, PINS and HEADER at a synthetic shard
VLLM_PIN = "0.33.0"                          # Stage 3's PINS.json image (vllm/vllm-openai:v0.33.0)
GPU_WORD = "H200"
CODE_LIST = os.path.join(ROOT, "corpus", "weight-edits", "CODE.sha256")
ANSWER_RULE_JS = os.path.join(HERE, "answer_rule.js")   # the selftest points this at a planted crashing wrapper
INTEGRITY_EFFECT = {
    "P1": "every row with a verdict is REFUSED (the session's arms are not the pinned base)",
    "G0": "every row with a verdict is REFUSED",
    "P2": "that candidate's rows are REFUSED",
    "K6": "that candidate's rows are REFUSED",
    "P3": "the W and X rows of that comparison are REFUSED",
    "P4": "the W and X rows of that comparison are REFUSED (declared settings, engine line, template)",
    "G1": "that finalist is REFUSED for grader drift (three-valued verdicts differ on > 1% of one arm on one set)",
    "G2": "the rows using that p are REFUSED",
    "SEAL": "the rows needing that file are REFUSED; a mismatch is never repaired after values are seen",
    "CODE": "every row of that session is REFUSED (the pod ran code other than CODE.sha256 as frozen)",
    "RESOURCES": "an arm not run, or not complete by its exact id set: the rows needing it are REFUSED on resources",
}
SERVE_LINE = ("vllm serve {DIR} --served-model-name qwen --host 127.0.0.1 --port 8001 --dtype bfloat16 --max-model-len {MML} "
              "--gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config vllm "
              "--limit-mm-per-prompt {\"image\":0,\"video\":0}")


def serve_line(d, mml):
    return SERVE_LINE.replace("{DIR}", d).replace("{MML}", str(mml))


def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def sha_text(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def jload(p, default=None):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, ValueError):
        return default


def frac_s(q):
    return "%d/%d" % (q.numerator, q.denominator)


def versions():
    try:
        node = subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip()
    except OSError:
        node = None
    return {"python": sys.version.split()[0], "python_executable": sys.executable, "node": node}


# ---------------------------------------------------------------- exact statistics
def binom_ge(k, m):
    return Fraction(sum(comb(k, j) for j in range(m, k + 1)), 2 ** k) if m <= k else Fraction(0)


def stats_js(vectors):
    """stats3.js on FLAT vectors {"name": [d_1, ..., d_m]} -> its exact tails"""
    if not vectors:
        return {}
    for v in vectors.values():
        if not isinstance(v, list) or any(x not in (-1, 0, 1) for x in v):
            raise ValueError("stats3.js takes flat lists of -1, 0, 1")
    r = subprocess.run(["node", os.path.join(S3, "stats3.js")], input=json.dumps(vectors), capture_output=True,
                       text=True, check=True)
    return json.loads(r.stdout)


def g2_selftest():
    """one known case through both computations: d = [1, 1, 1, -1, 0] -> P(>=) = 5/16, P(<=) = 15/16"""
    d = [1, 1, 1, -1, 0]
    js = stats_js({"known": d})["known"]
    py_ge, py_le = binom_ge(4, 3), binom_ge(4, 1)
    ok = (Fraction(int(js["greater_or_equal"][0]), int(js["greater_or_equal"][1])) == py_ge == Fraction(5, 16)
          and Fraction(int(js["less_or_equal"][0]), int(js["less_or_equal"][1])) == py_le == Fraction(15, 16))
    return {"passed": ok, "case": d, "input_format": "flat {name: [d_1, ..., d_m]}"}


# ---------------------------------------------------------------- grading
SETS_ROOT = ROOT   # the selftest points this at planted sets


def set_path(name):
    return os.path.join(SETS_ROOT, SETS[name])


def load_set(name):
    return devstats.load_set(set_path(name))


def js_grade(lines):
    """answer_rule.js over pairs; one bad answer or a crashed batch never aborts the build"""
    out = {}
    try:
        res = subprocess.run(["node", ANSWER_RULE_JS, "--batch"], input="\n".join(lines) + "\n",
                             capture_output=True, text=True, check=True, timeout=60 + 15 * len(lines))   # B4-3
        for l in res.stdout.splitlines():
            if l.strip():
                o = json.loads(l)
                out[o["key"]] = o
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired, ValueError, OSError):
        for line in lines:     # one by one, so one crash costs one answer
            key = json.loads(line)["key"]
            try:
                res = subprocess.run(["node", ANSWER_RULE_JS, "--batch"], input=line + "\n",
                                     capture_output=True, text=True, check=True, timeout=60)
                out[key] = json.loads(res.stdout.splitlines()[0])
            except Exception as e:  # noqa: BLE001
                out[key] = {"key": key, "verdict": "REFUSED", "reason": "R5 the JavaScript grader crashed: %s" % str(e)[:80],
                            "pred": None, "think_closed": False, "clauses": ["R5 crash"], "closed_box": False}
    return out


def read_responses(p):
    """(responses by id, the ids in file order) without refusing on a repeated id (the caller checks the id set)"""
    rs, order = {}, []
    for r in devstats.load_jsonl(p):
        order.append(r["id"])
        rs.setdefault(r["id"], r)
    return rs, order


def grade_both(responses, rows):
    keep = {pid: r for pid, r in responses.items() if pid in rows}
    lines = [json.dumps({"key": pid, "gold": rows[pid]["answer"], "text": r.get("text") or "", "finish": r.get("finish")})
             for pid, r in keep.items()]
    js = js_grade(lines) if lines else {}
    out = {}
    for pid, r in keep.items():
        p = devstats.grade_py(rows[pid]["answer"], r)
        j = js.get(pid) or {"verdict": "REFUSED", "pred": None, "think_closed": False, "clauses": ["missing"]}
        out[pid] = {"py": p["verdict"], "js": j["verdict"], "pred_py": p["pred"], "pred_js": j.get("pred"),
                    "clauses_py": p.get("clauses"), "clauses_js": j.get("clauses"),
                    "finish": r.get("finish"), "tokens": r.get("tokens"), "prompt_tokens": r.get("prompt_tokens"),
                    "bytes": p["bytes"],
                    "finished_py": p["finished"],
                    "finished_js": r.get("finish") == "stop" and bool(j.get("think_closed")) and j.get("pred") is not None
                    and bool(j.get("closed_box")),       # B4-1: F needs a closed braced box
                    "loop": p["loop"]}
    return out


def arm_graded(run, label, set_name, rows, ids):
    """(graded or None, completeness facts): complete iff the answers' ids are exactly the set's, each once"""
    p = os.path.join(run, "arms", label, set_name, "responses.jsonl")
    if not os.path.exists(p):
        return None, {"complete": False, "why": "no responses"}
    rs, order = read_responses(p)
    exact = sorted(order) == sorted(ids)
    meta = jload(os.path.join(run, "arms", label, set_name, "meta.json"), {})
    return grade_both(rs, rows), {"complete": exact and bool(meta.get("complete")), "answers": len(order),
                                  "distinct": len(set(order)), "ids_exact": exact, "meta_complete": meta.get("complete")}


def complete(g, ids):
    return g is not None and all(i in g for i in ids)


def score_pair(xb, xc, who, reading):
    """(base score, edit score) of one problem under one grader's reading: devstats.pair_score, the one definition"""
    return devstats.pair_score(xb[who], xc[who], xb["pred_" + who], xc["pred_" + who], reading)


def pyview(g):
    """a graded arm in devstats' field names (Python grader), for the length reading and the efficiency rule"""
    return {i: {"verdict": x["py"], "pred": x["pred_py"], "finished": x["finished_py"], "tokens": x["tokens"],
                "finish": x["finish"], "bytes": x["bytes"]} for i, x in g.items()}


def lengths(gb, gc, ids, cap, vecs=None, name=None, all_ways=None):
    """the length block (tokens, and bytes COMPUTED beside it); the token sign vector goes through G2 when named"""
    vb, vc = pyview(gb), pyview(gc)
    t = devstats.length_reading(vb, vc, ids, cap)
    b = devstats.length_reading(vb, vc, ids, cap, field="bytes")
    k = t["shorter"] + t["longer"]
    t["p_shorter"], t["p_longer"] = binom_ge(k, t["shorter"]), binom_ge(k, t["longer"])
    if vecs is not None:
        vecs["%s|len|tokens" % name] = t["signs"]
        all_ways[name] = {"len_tokens": {"p_greater": t["p_shorter"], "p_less": t["p_longer"]}}
    kb = b["shorter"] + b["longer"]
    b["p_shorter"] = binom_ge(kb, b["shorter"])
    return t, b


def show_len(t):
    o = {k: (frac_s(v) if isinstance(v, Fraction) else v) for k, v in t.items() if k != "signs"}
    for k in ("R", "median_ratio", "R_both_correct_py", "R_both_finished_py"):
        if isinstance(t.get(k), Fraction):
            o[k + "_dec"] = "%.6f" % float(t[k])
    return o


READINGS = [("py", "adverse"), ("js", "adverse"), ("py", "reverse"), ("js", "reverse"),
            ("py", "floor"), ("py", "ceiling"), ("js", "floor"), ("js", "ceiling")]


def h_count(gb, gc, ids, who):
    return sum(1 for i in ids if devstats.undecided(gb[i][who], gc[i][who], gb[i]["pred_" + who], gc[i]["pred_" + who],
                                                    gb[i]["clauses_" + who], gc[i]["clauses_" + who]))


def compare(gb, gc, ids, vecs, name):
    out = {}
    for who, reading in READINGS:
        d = []
        for i in ids:
            sb, sc = score_pair(gb[i], gc[i], who, reading)
            d.append(sc - sb)
        up, down = d.count(1), d.count(-1)
        k = up + down
        out[who + "_" + reading] = {"n": len(ids), "up": up, "down": down, "k": k,
                                    "delta": Fraction(up - down, len(ids)) if ids else Fraction(0),
                                    "p_greater": binom_ge(k, up), "p_less": binom_ge(k, down)}
        if reading in ("adverse", "reverse") and ids:       # B1-1: the undecided bound
            h = h_count(gb, gc, ids, who)
            r = out[who + "_" + reading]
            r["H"] = h
            if reading == "adverse":
                r["delta_worst"] = r["delta"] - Fraction(h, len(ids))
            else:
                r["delta_best"] = r["delta"] + Fraction(h, len(ids))
        vecs["%s|%s|%s" % (name, who, reading)] = d
    return out


def transitions(gb, gc, ids):
    """B9-1: per grader, the 3 x 3 table base verdict -> edit verdict, split by same / different stripped prediction"""
    out = {}
    for who in ("py", "js"):
        t = {}
        for i in ids:
            same = gb[i]["pred_" + who] is not None and devstats._strip(gb[i]["pred_" + who]) == \
                devstats._strip(gc[i]["pred_" + who])
            key = "%s>%s" % (gb[i][who], gc[i][who])
            t.setdefault(key, {"same_prediction": 0, "different_prediction": 0})
            t[key]["same_prediction" if same else "different_prediction"] += 1
        out[who] = dict(sorted(t.items()))
    return out


def arm_counts(g, ids):
    """B9-1: per grader, CORRECT / WRONG / REFUSED and the answer rule's clause counts"""
    out = {}
    for who in ("py", "js"):
        v, c = {}, {}
        for i in ids:
            v[g[i][who]] = v.get(g[i][who], 0) + 1
            for cl in g[i]["clauses_" + who] or []:
                c[cl.split(" ")[0]] = c.get(cl.split(" ")[0], 0) + 1
        out[who] = {"verdicts": dict(sorted(v.items())), "clauses": dict(sorted(c.items()))}
    return out


def show(ways):
    out = {}
    for w, r in ways.items():
        o = {"n": r["n"], "up": r["up"], "down": r["down"], "delta": frac_s(r["delta"]),
             "delta_points": devstats.points(r["delta"], 2), "p_greater": frac_s(r["p_greater"]),
             "p_greater_dec": "%.6g" % float(r["p_greater"]), "p_less": frac_s(r["p_less"]),
             "p_less_dec": "%.6g" % float(r["p_less"]),
             "role": "decides" if w.endswith("adverse") or w.endswith("reverse") else "COMPUTED"}
        for k in ("H", "delta_worst", "delta_best"):
            if k in r:
                o[k] = r[k] if k == "H" else frac_s(r[k])
                if k != "H":
                    o[k + "_points"] = devstats.points(r[k], 2)
        out[w] = o
    return out


def g2_check(all_ways, js):
    ok, n, failed = True, 0, []
    for name, ways in all_ways.items():
        for w, r in ways.items():
            j = js.get("%s|%s" % (name, w.replace("_", "|", 1)))
            good = j is not None
            if good:
                n += 1
                good = Fraction(int(j["greater_or_equal"][0]), int(j["greater_or_equal"][1])) == r["p_greater"] and \
                    Fraction(int(j["less_or_equal"][0]), int(j["less_or_equal"][1])) == r["p_less"]
            if not good:
                ok = False
                failed.append(name)
    return {"passed": ok, "compared": n, "failed": sorted(set(failed)), "selftest": g2_selftest(),
            "how": "record.py's binomial tails and stats3.js's sign-vector enumeration, equal as rationals"}


def drift(g):
    k = sum(1 for x in g.values() if x["py"] != x["js"])
    return {"differ": k, "n": len(g), "over_1pct": bool(g) and Fraction(k, len(g)) > DRIFT}


# ---------------------------------------------------------------- integrity
def seal_check(run):
    """the pod's final seal and each arm's own seal: every listed file present with the same sha256. Never repaired."""
    def one(p, base):
        bad, n = [], 0
        for line in open(p):
            if not line.strip():
                continue
            h, f = line.split(None, 1)
            f = f.strip()
            f = f[2:] if f.startswith("./") else f
            n += 1
            q = os.path.join(base, f)
            if not os.path.exists(q) or sha_file(q) != h:
                bad.append(f)
        return n, bad
    def listed(p):
        out = set()
        for line in open(p):
            if line.strip():
                f = line.split(None, 1)[1].strip()
                out.add(f[2:] if f.startswith("./") else f)
        return out
    p = os.path.join(run, "_SEAL.sha256")
    if not os.path.exists(p):
        return {"present": False, "passed": False}
    n, bad = one(p, run)
    # B8-1: the seal is an inventory. Every file of the pulled run is listed but the four written after it
    lst = listed(p)
    after = ("_SEAL.sha256", "_selfdelete.log")
    unlisted = sorted(os.path.relpath(os.path.join(d, f), run) for d, _, fs in os.walk(run) for f in fs
                      if os.path.relpath(os.path.join(d, f), run) not in lst and f not in after
                      and not f.startswith("_index.json") and not f.startswith("_status.json"))
    arms, no_arm_seal = {}, []
    for lab in sorted(os.listdir(os.path.join(run, "arms"))) if os.path.isdir(os.path.join(run, "arms")) else []:
        ad = os.path.join(run, "arms", lab)
        ap = os.path.join(ad, "_ARM-SEAL.sha256")
        resp = [os.path.relpath(os.path.join(d, f), ad) for d, _, fs in os.walk(ad) for f in fs
                if f in ("responses.jsonl", "meta.json")]
        if os.path.exists(ap):
            an, ab = one(ap, ad)
            miss = sorted(set(resp) - listed(ap))
            arms[lab] = {"files": an, "missing_or_different": ab + miss}
        elif resp:
            no_arm_seal.append(lab)
    return {"present": True, "files": n, "missing_or_different": bad, "unlisted": unlisted, "arm_seals": arms,
            "arms_without_seal": no_arm_seal,
            "passed": n > 0 and not bad and not unlisted and not no_arm_seal and
            all(not a["missing_or_different"] for a in arms.values())}


def code_check(run, frozen_list_sha=None):
    """the pod's code.sha256 equals corpus/weight-edits/CODE.sha256 (and its sha256 the frozen one, when given)"""
    pod = os.path.join(run, "setup", "code.sha256")
    desk = CODE_LIST
    if not os.path.exists(pod):
        return {"passed": False, "why": "the pod's code.sha256 is missing"}
    same = open(pod, "rb").read() == open(desk, "rb").read() if os.path.exists(desk) else False
    lst = sha_file(pod)
    # B8-1: the frozen code list is mandatory (FINALISTS.json's code_list_sha256); none given is a failure
    return {"passed": same and frozen_list_sha is not None and lst == frozen_list_sha, "pod_list_sha256": lst,
            "equals_desk_CODE_sha256": same, "frozen_list_sha256": frozen_list_sha}


def p2_rows(run):
    out = {}
    have_blob = os.path.exists(BLOB) and os.path.exists(INDEX)
    rd = apply_family.blob_reader(BLOB, INDEX) if have_blob else None
    adir = os.path.join(run, "arms")
    for label in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
        d = os.path.join(adir, label)
        ap = jload(os.path.join(d, "p2", "apply.json"))
        if ap is None:
            continue
        sr = jload(os.path.join(d, "p2", "second-reader.json"), {})
        cand = jload(os.path.join(d, "candidate.json"))
        row = {"apply_refused": ap.get("refused"), "second_reader_passed": bool(sr.get("passed")),
               "second_reader_backend": sr.get("backend"), "identity": ap.get("identity"),
               "effect_key": ap.get("effect_key"), "bytes_key": ap.get("bytes_key"),
               "edited_shard_sha256": (ap.get("edited_shard") or {}).get("sha256"),
               "declared_bit_identical": sr.get("declared_bit_identical")}     # B7-2: the effective changed set
        if cand is not None:       # B8-1: the candidate beside the run must be the one the build records
            try:
                row["candidate_identity"] = apply_family.keys(cand)["identity"]
            except apply_family.Refused:
                row["candidate_identity"] = None
        if ap.get("refused") is None and cand is not None:
            pod = {t["name"]: t["sha256_edited"] for t in ap["per_tensor"]}
            rdr = {n: t.get("sha256_edited") for n, t in (sr.get("per_tensor") or {}).items()}
            row["reader_hashes_equal_applier"] = pod == rdr
            if have_blob:
                try:
                    exp = apply_family.edited(cand, rd[0], HEADER, rd[1]["data_start"], json.load(open(PINS))["tensors"])
                    row["desk_hashes_equal_pod"] = {t["name"]: t["sha256_edited"] for t in exp["per_tensor"]} == pod \
                        and exp["bytes_key"] == ap["bytes_key"]
                except apply_family.Refused as e:
                    row["desk_hashes_equal_pod"] = False
                    row["desk_refused"] = str(e)
            else:
                row["desk_hashes_equal_pod"] = None
        row["passed"] = (row["apply_refused"] is None and row["second_reader_passed"] and row["second_reader_backend"]
                         == "torch" and row.get("reader_hashes_equal_applier") is True and row.get("desk_hashes_equal_pod") is True
                         and row.get("candidate_identity") == row["identity"])
        out[label] = row
    return out


def declared_check(run, label, set_name, settings, rows, ids, bind_dir=True):
    """A9-1: the arm's DECLARED values against the rules: sampling, template, prompts (the desk's re-render), seeds (the
    meta's hash AND every response's own seed: B8-2), prompt tokens (an integer in 1..the byte bound); its serve line
    against the declared engine line, with the weights' directory bound to the arm (/w/base, /w/cand/<label>: B8-2;
    bind_dir=False for an outside replay's own stack)"""
    meta = jload(os.path.join(run, "arms", label, set_name, "meta.json"), {})
    want = plan.sampling(settings)
    prompts = sha_text("\n".join(devstats.render_prompt(rows[i]["problem"]) for i in ids))
    seeds = sha_text(",".join(str(rows[i]["seed"]) for i in ids))
    rp = os.path.join(run, "arms", label, set_name, "responses.jsonl")
    toks_ok, seeds_ok = True, os.path.exists(rp)
    if os.path.exists(rp):
        for r in devstats.load_jsonl(rp):
            pt = r.get("prompt_tokens")
            if r.get("id") not in rows:
                continue
            if not (isinstance(pt, int) and not isinstance(pt, bool) and
                    1 <= pt <= devstats.prompt_token_bound(rows[r["id"]]["problem"])):
                toks_ok = False
            if r.get("seed") != rows[r["id"]]["seed"]:
                seeds_ok = False
    serve = []
    sp = os.path.join(run, "_serve_args.txt")
    if os.path.exists(sp):
        for l in open(sp).read().splitlines():
            tag, _, line = l.partition("\t")
            if tag.split(" ")[0] == label:
                serve.append(line)
    mml = plan.SETTINGS[settings]["max_model_len"]
    want_dir = "/w/base" if label == "base" else "/w/cand/" + label
    serve_ok = bool(serve) and all(
        l.split(" ", 3)[:2] == ["vllm", "serve"] and serve_line(l.split(" ")[2], mml) == l and
        (not bind_dir or l.split(" ")[2] == want_dir) for l in serve)
    checks = {"sampling_equals_declared": meta.get("sampling") == want,
              "chat_template_pinned": meta.get("chat_template_sha256") == CHAT_TEMPLATE_SHA256,
              "prompts_equal_desk_render": meta.get("prompts_sha256") == prompts,
              "seeds_equal_set": meta.get("seeds_sha256") == seeds and seeds_ok,
              "prompt_tokens_within_bound": toks_ok,
              "serve_line_equals_declared": serve_ok}
    return {"P3": checks["prompts_equal_desk_render"] and checks["seeds_equal_set"] and checks["prompt_tokens_within_bound"],
            "P4": checks["sampling_equals_declared"] and checks["chat_template_pinned"] and checks["serve_line_equals_declared"],
            "checks": checks, "serve_lines": serve}


def fp_logprobs(p):
    try:
        lp = json.load(open(p)).get("logprobs")
    except (OSError, ValueError, AttributeError):
        return None
    return json.dumps(lp, sort_keys=True) if lp else None


def k6_raw(run):
    """B8-2: K6 re-derived from the raw fingerprint files, not from the planner's words: every base fingerprint of the
    run (the base arm's, fp/*) present, non-empty and equal; each candidate arm's present, non-empty and different"""
    base = []
    bp = os.path.join(run, "arms", "base", "fingerprint.json")
    if os.path.exists(bp):
        base.append(fp_logprobs(bp))
    fpd = os.path.join(run, "fp")
    for d in sorted(os.listdir(fpd)) if os.path.isdir(fpd) else []:
        base.append(fp_logprobs(os.path.join(fpd, d, "fingerprint.json")))
    base_ok = bool(base) and None not in base and len(set(base)) == 1
    cands = {}
    ad = os.path.join(run, "arms")
    for lab in sorted(os.listdir(ad)) if os.path.isdir(ad) else []:
        if lab == "base":
            continue
        c = fp_logprobs(os.path.join(ad, lab, "fingerprint.json"))
        cands[lab] = {"present": c is not None, "differs": base_ok and c is not None and c != base[0]}
    return {"base": {"fingerprints": len(base), "all_present_and_equal": base_ok}, "candidates": cands}


def engine_check(run):
    """B8-2: the engine version and the GPU as setup/build.txt records them (P4)"""
    try:
        b = open(os.path.join(run, "setup", "build.txt"), encoding="utf-8", errors="replace").read()
    except OSError:
        return {"passed": False, "why": "setup/build.txt is missing"}
    v = b.split(" vllm ", 1)[1].split()[0] if " vllm " in b else None
    return {"passed": v == VLLM_PIN and GPU_WORD in b, "vllm": v, "vllm_pinned": VLLM_PIN, "gpu_is_" + GPU_WORD: GPU_WORD in b}


def session_integrity(run, frozen_code=None):
    st = jload(os.path.join(run, "_state.json"), {})
    setup = os.path.join(run, "setup")
    p1 = jload(os.path.join(setup, "p1.json"), {})
    p1f = jload(os.path.join(setup, "p1-f0-tensors.json"), {})
    k6 = {lab: a.get("k6") for lab, a in (st.get("arms") or {}).items() if a.get("k6")}
    return {"P1": {"passed": bool(p1.get("passed")) and bool(p1f.get("passed"))},
            "P2": p2_rows(run), "K6": {"candidates": k6, "base_events": st.get("k6_base_events", []), "raw": k6_raw(run)},
            "ENGINE": engine_check(run), "SEAL": seal_check(run), "CODE": code_check(run, frozen_code),
            "stopped": st.get("stopped"), "log": st.get("log", [])}


def graders_selftest():
    py = devstats.grade3.selftest()["failures"] == []
    js = subprocess.run(["node", os.path.join(S3, "grade3.js"), "--selftest"], capture_output=True).returncode == 0
    rpy = answer_rule.selftest(slow=False)["failures"] == []
    rjs = subprocess.run(["node", os.path.join(HERE, "answer_rule.js"), "--selftest", "--fast"],
                         capture_output=True).returncode == 0
    return {"passed": py and js and rpy and rjs, "grade3_py": py, "grade3_js": js, "answer_rule_py": rpy,
            "answer_rule_js": rjs}


# ---------------------------------------------------------------- dev
def facts(g, ids):
    n = len(ids)
    f = {"n": n}
    for who in ("py", "js"):
        c = sum(1 for i in ids if g[i][who] == "CORRECT")
        rf = sum(1 for i in ids if g[i][who] == "REFUSED")
        f[who] = {"correct": c, "refused": rf, "wrong": n - c - rf}
    cut = sum(1 for i in ids if g[i]["finish"] == "length")
    toks = [g[i]["tokens"] or 0 for i in ids]
    clauses = {}
    for i in ids:
        for c in g[i]["clauses_py"] or []:
            clauses[c.split(" ")[0]] = clauses.get(c.split(" ")[0], 0) + 1
    f.update({"cut": cut, "cut_share": frac_s(Fraction(cut, n)), "finished_py": sum(1 for i in ids if g[i]["finished_py"]),
              "looping": sum(1 for i in ids if g[i]["loop"]), "mean_tokens": frac_s(Fraction(sum(toks), n)),
              "graders_differ": sum(1 for i in ids if g[i]["py"] != g[i]["js"]), "answer_rule_clauses_py": clauses})
    return f


def dev_record(runs, out):
    t0 = time.time()
    sets = {s: load_set(s) for s in ("dev-A", "dev-B")}
    sessions, arms, vecs, all_ways, base = {}, {}, {}, {}, {}
    kind_rank = {"1a": 0, "1b": 1, "1c": 2}
    for run in runs:
        st = jload(os.path.join(run, "_state.json"), {})
        kind = st.get("kind")
        if kind not in kind_rank or kind in sessions:      # B2-3: each dev session once, ordered by kind, not by argv
            raise SystemExit("REFUSED: the dev runs are sessions 1a, 1b and 1c, each once (got %r again or unknown)" % kind)
        si = kind_rank[kind]
        integ = session_integrity(run)
        sessions[kind] = {"run_dir": os.path.relpath(run, ROOT), "integrity": integ, "declared": {},
                          "manifest_sha256": st.get("manifest_sha256"), "price": st.get("price"), "stopped": st.get("stopped")}
        for label, a in sorted((st.get("arms") or {}).items(), key=lambda x: x[1].get("order", 0)):
            step = a.get("step") or {}
            for s in step.get("sets", []):
                if s in sets:
                    sessions[kind]["declared"]["%s/%s" % (label, s)] = declared_check(run, label, s, step.get("settings"),
                                                                                    sets[s][1], sets[s][0])
            if step.get("weights") == "base":
                for s in step.get("sets", []):
                    if s in sets and step.get("settings") == "S32":
                        g, c = arm_graded(run, label, s, sets[s][1], sets[s][0])
                        if c["complete"]:
                            base[s] = {"graded": g, "session": kind}
                continue
            if step.get("weights") != "candidate":
                continue
            # B2-2: the planner keeps "confirms" in the arm's step; a confirmation joins its dev-A screen only when the
            # candidate is the same (identity)
            key = step.get("confirms") or a.get("confirms") or label
            cand = jload(os.path.join(run, "arms", label, "candidate.json"))
            k = apply_family.keys(cand) if cand else None
            if key != label and key in arms and k and arms[key].get("identity") and arms[key]["identity"] != k["identity"]:
                arms[key].setdefault("confirm_mismatch", []).append(label)
                key = label
            ent = arms.setdefault(key, {"label": key, "session": kind, "arm": step.get("arm_of"), "outcomes": {},
                                        "order": (si, a.get("order", 0))})
            if key == label:        # the dev-A screen fixes the screening order, whichever run is read first
                ent.update({"session": kind, "order": (si, a.get("order", 0))})
                # the efficiency pick needs the screen's P2, K6 and seal rows to pass (round 2, closing B2-3)
                p2r = integ["P2"].get(label) or {}
                k6r = integ["K6"]["raw"]
                arm_seal = (integ["SEAL"].get("arm_seals") or {}).get(label)
                ent["dev_A_integrity"] = {
                    "P2": bool(p2r.get("passed")),
                    "K6": bool(k6r["base"]["all_present_and_equal"] and (k6r["candidates"].get(label) or {}).get("differs")),
                    "SEAL": bool(integ["SEAL"].get("passed")) and arm_seal is not None and not arm_seal["missing_or_different"]}
            ent["outcomes"][label] = {k_: a.get(k_) for k_ in ("status", "verdict", "why", "k6")}
            if k:
                ent.update({"identity": k["identity"], "effect_key": k["effect_key"], "canonical": k["canonical"]})
            ap = jload(os.path.join(run, "arms", label, "p2", "apply.json"), {})
            if ap.get("bytes_key"):
                ent.update({"bytes_key": ap["bytes_key"], "edited_shard_sha256": (ap.get("edited_shard") or {}).get("sha256")})
            if a.get("status") == "done":
                for s in step.get("sets", []):
                    g, c = arm_graded(run, label, s, sets[s][1], sets[s][0])
                    if c["complete"]:
                        ent.setdefault("graded", {})[s] = g
    rows = {}
    for label, e in arms.items():
        r = {k: e.get(k) for k in ("label", "session", "arm", "identity", "effect_key", "bytes_key", "edited_shard_sha256",
                                   "canonical", "outcomes", "confirm_mismatch", "dev_A_integrity")}
        r["verdict"] = "COMPUTED"
        for s in ("dev-A", "dev-B"):
            g = (e.get("graded") or {}).get(s)
            ids = sets[s][0]
            if not complete(g, ids) or s not in base:
                continue
            gb = base[s]["graded"]
            ways = compare(gb, g, ids, vecs, "%s|%s" % (label, s))
            all_ways["%s|%s" % (label, s)] = ways
            fin = [i for i in ids if gb[i]["finished_py"] and g[i]["finished_py"]]
            dpy = devstats.paired({i: {"verdict": gb[i]["py"]} for i in ids}, {i: {"verdict": g[i]["py"]} for i in ids}, ids)
            dfy = devstats.paired({i: {"verdict": gb[i]["py"]} for i in fin}, {i: {"verdict": g[i]["py"]} for i in fin}, fin)
            r[s] = {"facts": facts(g, ids), "ways": show(ways), "delta_py_floor": frac_s(dpy["delta"]),
                    "delta_F_py_floor": frac_s(dfy["delta"]) if fin else "0", "both_finished": len(fin),
                    "paired_across_sessions": base[s]["session"] != e["session"]}
            e.setdefault("delta", {})[s] = dpy["delta"]
            e.setdefault("delta_F", {})[s] = dfy["delta"] if fin else Fraction(0)
            lt, lb = lengths(gb, g, ids, CAP32)
            adv = devstats.paired_adverse(pyview(gb), pyview(g), ids)
            r[s]["lengths"] = {"tokens": show_len(lt), "bytes": show_len(lb)}
            r[s]["floor_minus_adverse_py"] = {"floor": frac_s(dpy["delta"]), "adverse": frac_s(adv["delta"]),
                                             "gap": frac_s(dpy["delta"] - adv["delta"]),
                                             "counts": {k: adv[k] for k in ("base_refused", "edit_refused", "both_refused",
                                                                            "identical_predictions", "up", "down")}}
            if s == "dev-A":
                e["eff"] = {"delta_adverse": adv["delta"], "ratio": lt["R"], "complete": lt["counts_valid"]}
        if "dev-A" in e.get("delta", {}) and "dev-B" in e.get("delta", {}):
            na, nb = len(sets["dev-A"][0]), len(sets["dev-B"][0])
            e["delta_AB"] = (e["delta"]["dev-A"] * na + e["delta"]["dev-B"] * nb) / (na + nb)
            r["dev_A_plus_B_py_floor"] = {"delta": frac_s(e["delta_AB"]), "delta_points": devstats.points(e["delta_AB"], 2)}
        rows[label] = r
    js = stats_js(vecs)
    choices = {}
    s2 = s2_mismatch(runs, sets)
    for arm_of, n_conf, n_fin in (("agent", 3, 3), ("self", 1, 1)):
        ent = [{"label": l, "order": e["order"], "delta": e["delta"]["dev-A"], "delta_F": e["delta_F"]["dev-A"]}
               for l, e in arms.items() if e.get("arm") == arm_of and "dev-A" in e.get("delta", {})
               and not (arm_of == "self" and s2["mismatch"] and l.startswith("self-S2-"))]   # the S2 mismatch rule
        chosen, table = devstats.rank_confirm(ent, n_conf)
        # B2-3: only the desk's own confirmation choices can become finalists
        fin = devstats.finalists([{"label": l, "order": e["order"], "delta_B": e["delta"]["dev-B"], "delta_AB": e["delta_AB"]}
                                  for l, e in arms.items() if e.get("arm") == arm_of and "delta_AB" in e and l in chosen], n_fin)
        pod = None
        for run in runs:
            x = jload(os.path.join(run, "_select-%s.json" % arm_of))
            if x:
                pod = x.get("chosen")
        choices[arm_of] = {"confirm_desk": chosen, "confirm_pod": pod, "pod_equals_desk": pod == chosen if pod is not None else None,
                           "table": [dict(t, order=list(t["order"]) if isinstance(t["order"], tuple) else t["order"]) for t in table],
                           "finalists": fin, "screened": len(ent),
                           "confirmed": sum(1 for e in arms.values() if e.get("arm") == arm_of and "dev-B" in e.get("delta", {}))}
        for i, lab in enumerate(fin):
            rows[lab]["finalist_rank"] = i + 1
    choices["self"]["S2_mismatch"] = s2
    eff_entries = [{"label": l, "order": e["order"], "complete": e["eff"]["complete"],
                    "integrity": all((e.get("dev_A_integrity") or {"x": False}).values()),
                    "delta_adverse": e["eff"]["delta_adverse"], "ratio": e["eff"]["ratio"]}
                   for l, e in arms.items() if e.get("eff")]
    eff, eff_table = devstats.efficiency_pick(eff_entries)
    choices["efficiency"] = {"finalist": eff, "arm": arms[eff]["arm"] if eff else None,
                             "table": [dict(t, order=list(t["order"]) if isinstance(t["order"], tuple) else t["order"])
                                       for t in eff_table],
                             "rule": "eligible iff dev-A complete, Python adverse delta >= -5/245 and dev-A length ratio <= "
                                     "93/100 (S32, a cut answer counts 32,768); the lowest ratio, ties by screening order"}
    eq = {}
    for l, e in arms.items():
        for k in ("effect_key", "bytes_key"):
            if e.get(k):
                eq.setdefault((k, e[k]), []).append(l)
    rec = {"what": "the dev rows of the weight-edits lane: COMPUTED only; dev decides nothing, and no dev number is a gain",
           "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "seconds": round(time.time() - t0, 1),
           "versions": versions(), "rules": "notes/weight-edits-2026-11-29/PREREG-draft.md",
           "sets": {s: sha_file(set_path(s)) for s in sets}, "integrity_effect": INTEGRITY_EFFECT,
           "G0": graders_selftest(), "G2": g2_check(all_ways, js), "sessions": sessions, "candidates": rows,
           "choices": choices, "equivalent": [{"key": k, "value": v, "labels": ls} for (k, v), ls in eq.items() if len(ls) > 1],
           "arms_compared": {a: {"screened": c["screened"], "confirmed": c["confirmed"], "finalists": len(c["finalists"]),
                                 "efficiency_finalist": int(choices["efficiency"]["arm"] == a)}
                             for a, c in choices.items() if a != "efficiency"}, "verdict_words": ["COMPUTED"]}
    write(out, rec)
    return rec


def pod_path(p, run):
    """a path the pod wrote (/results/..., /w/repo/...) as it lies on the desk (the pulled run, the repository)"""
    if p.startswith("/results/"):
        return os.path.join(run, p[len("/results/"):])
    if "/w/repo/" in p:
        return os.path.join(ROOT, p.split("/w/repo/", 1)[1])
    return p


def s2_mismatch(runs, sets):
    """the S2 mismatch rule (PREREG, "Rounds"): the self round's prompt records the verdicts it was built from, per
    table row and answer (packet.py graded_py); the desk regrades the same responses (by sha256) with grade3.py behind
    the answer rule. Any difference on S2's prompt (or a response that cannot be regraded) means S2 was built from a
    wrong packet: S2's candidates stay screened, none of them can be the self arm's dev-B candidate"""
    out = {"checked": [], "differ": [], "mismatch": False}
    ids, rows = sets["dev-A"]
    for run in runs:
        if (jload(os.path.join(run, "_state.json"), {}) or {}).get("kind") != "1c":
            continue
        for rnd in ("S1", "S2"):
            pr = jload(os.path.join(run, "self", rnd, "prompt.json"))
            if pr is None:
                continue
            bad = []
            for k, row in enumerate(pr.get("graded_py") or []):
                p = pod_path(row.get("responses") or "", run)
                if not os.path.exists(p) or sha_file(p) != row.get("responses_sha256"):
                    bad.append({"row": k + 1, "why": "the responses are missing or differ from the prompt's"})
                    continue
                desk = devstats.grade_arm(devstats.load_responses(p), rows)
                diff = [i for i in ids if (desk.get(i) or {}).get("verdict") != (row.get("verdicts") or {}).get(i)]
                if diff:
                    bad.append({"row": k + 1, "answers": len(diff), "first": diff[:3]})
            if not pr.get("graded_py"):
                bad.append({"why": "the prompt records no verdicts"})
            out["checked"].append(rnd)
            if bad:
                out["differ"].append({"round": rnd, "rows": bad})
                if rnd == "S2":
                    out["mismatch"] = True
                    out["why"] = ("the pod's verdicts differ from the desk's grade3.py verdicts in S2's packet: S2's "
                                  "candidates stay screened, and the self arm's dev-B candidate is chosen among S1's")
    return out


def finalists_file(dev, out, code_list_sha=None):
    """FINALISTS.json (PREREG "the freeze"): the accuracy finalists of both arms (W1 looks) by delta(dev-A + dev-B)
    descending (Python floor), ties by identity; then the efficiency finalist (the W2 look), last unless it is already
    an accuracy finalist, in which case it gets both looks and no further arm; session_2_order; code_list_sha256 (A3-6);
    the replayer order (A8-1); the efficiency eligibility table"""
    d = json.load(open(dev))
    if sorted(d.get("sessions") or {}) != ["1a", "1b", "1c"]:       # B2-3: no freeze from a partial dev record
        raise SystemExit("REFUSED: the dev record must hold sessions 1a, 1b and 1c")

    def entry(lab, arm_of):
        r = d["candidates"][lab]
        return {"label": lab, "arm": arm_of, "identity": r["identity"], "effect_key": r["effect_key"],
                "bytes_key": r.get("bytes_key"), "edited_shard_sha256": r.get("edited_shard_sha256"), "canonical": r["canonical"],
                "spec_sha256": sha_text(json.dumps(r["canonical"], sort_keys=True, separators=(",", ":"))),
                "dev": {k: r.get(k) for k in ("dev-A", "dev-B", "dev_A_plus_B_py_floor")}}
    fl = []
    for arm_of in ("agent", "self"):
        for lab in d["choices"].get(arm_of, {}).get("finalists", []):
            e = entry(lab, arm_of)
            e["looks"] = ["W1"]
            e["_dab"] = Fraction(d["candidates"][lab]["dev_A_plus_B_py_floor"]["delta"])
            fl.append(e)
    fl.sort(key=lambda f: (-f["_dab"], f["identity"]))
    for f in fl:
        del f["_dab"]
    eff = (d["choices"].get("efficiency") or {}).get("finalist")
    if eff:
        hit = next((f for f in fl if f["label"] == eff), None)
        if hit:
            hit["looks"].append("W2")
        else:
            e = entry(eff, d["choices"]["efficiency"].get("arm"))
            e["looks"] = ["W2"]
            fl.append(e)
    looks = sum(len(f["looks"]) for f in fl)
    rec = {"what": "the frozen finalists of the weight-edits lane: at most 3 agent + 1 self accuracy finalists (W1) and "
                   "the efficiency finalist (W2), each claim looked at once on test-1",
           "session_2_order": ["base"] + [f["label"] for f in fl], "finalists_order": [f["identity"] for f in fl],
           "looks_on_test_1": looks, "alpha_per_look": "1/100", "dev_record_sha256": sha_file(dev),
           "code_list_sha256": code_list_sha or (sha_file(CODE_LIST) if os.path.exists(CODE_LIST) else None),
           "replayer_order": ["the paper's authors", None], "replayer_note": "the desk names the outside replayer before "
           "the commit; the first complete replay in this order decides X1 and X2",
           "efficiency": d["choices"].get("efficiency"), "finalists": fl}
    write(out, rec)
    return rec


# ---------------------------------------------------------------- test
def holds(ways, who, test):
    return test(ways[who + "_adverse"])


def harm(ways):
    """a check for harm (W-c2, E-a, E-e): the base beats the edit, down > up with P(Bin(k, 1/2) >= down) < 0.05, under
    either grader's adverse reading"""
    return any(holds(ways, w, lambda r: r["down"] > r["up"] and r["p_less"] < ALPHA) for w in ("py", "js"))


def reverse_beats(ways, alpha):
    """REFUTED's accuracy half: under the reverse reading of BOTH graders the base beats the edit with p < alpha, and
    delta_best < 0 (B1-1: no truth for the undecided pairs turns the loss into a gain)"""
    return all(holds({w + "_adverse": ways[w + "_reverse"]}, w, lambda r: r["down"] > r["up"] and r["p_less"] < alpha
                     and r.get("delta_best", r["delta"]) < 0) for w in ("py", "js"))


def set_pins():
    """B8-6: each test set against its independent pin: test-1 and test-2 against SEALED.json (file sha256, ids sha256,
    n), MATH-500 against dev.json (file sha256, n); ids distinct (devstats.load_set) and test-1, test-2 disjoint"""
    cw = os.path.join(SETS_ROOT, "corpus", "weight-edits")
    sealed = (jload(os.path.join(cw, "SEALED.json"), {}) or {}).get("packages") or {}
    dev = (jload(os.path.join(cw, "dev.json"), {}) or {}).get("sets") or {}
    pins = {"test-1": sealed.get("test-1"), "test-2": sealed.get("test-2"), "math500": dev.get("math500")}
    out, sets = {}, {}
    for s_, pin in pins.items():
        p = set_path(s_)
        if not os.path.exists(p):
            out[s_] = {"present": False, "passed": False}
            continue
        why = None
        try:
            ids, rows = devstats.load_set(p)
        except (ValueError, KeyError) as e:
            ids, rows, why = None, None, str(e)
        ok = (why is None and pin is not None and sha_file(p) == pin.get("file_sha256") and len(ids) == pin.get("n")
              and (pin.get("ids_sha256") is None or pin["ids_sha256"] == devstats_ids_sha(rows, ids)))
        out[s_] = {"present": True, "passed": bool(ok), "n": len(ids) if ids else None, "why": why,
                   "pinned_by": "SEALED.json" if s_.startswith("test") else "dev.json"}
        if ok:
            sets[s_] = (ids, rows)
    if "test-1" in sets and "test-2" in sets and set(sets["test-1"][0]) & set(sets["test-2"][0]):
        for s_ in ("test-1", "test-2"):
            out[s_].update(passed=False, why="test-1 and test-2 share ids")
            sets.pop(s_)
    return sets, out


def devstats_ids_sha(rows, ids):
    """draw_sets.ids_sha's rule, restated: sha256 of each id followed by a newline, in file order (the selftest checks
    it against draw_sets.ids_sha)"""
    return sha_text("".join(i + "\n" for i in ids))


def check_freeze(F):
    """B2-4: the looks FINALISTS.json may spend: each finalist once (label, identity, effect key), its looks explicit,
    at most 3 agent + 1 self W1 looks and 1 W2 look (5 at 1/100)"""
    fins = F.get("finalists") or []
    bad = []
    for k in ("label", "identity", "effect_key"):
        v = [f.get(k) for f in fins]
        if None in v or len(set(v)) != len(v):
            bad.append("two finalists share a %s (or one has none)" % k)
    if any(not f.get("looks") or any(lk not in ("W1", "W2") for lk in f["looks"]) or len(set(f["looks"])) != len(f["looks"])
           for f in fins):
        bad.append("every finalist's looks are explicit: W1, W2 or both")
    w1a = sum(1 for f in fins if "W1" in (f.get("looks") or []) and f.get("arm") == "agent")
    w1s = sum(1 for f in fins if "W1" in (f.get("looks") or []) and f.get("arm") == "self")
    w1o = sum(1 for f in fins if "W1" in (f.get("looks") or []) and f.get("arm") not in ("agent", "self"))
    w2 = sum(1 for f in fins if "W2" in (f.get("looks") or []))
    if w1a > 3 or w1s > 1 or w1o or w2 > 1:
        bad.append("looks: %d agent W1, %d self W1, %d W2 (at most 3, 1, 1)" % (w1a, w1s, w2))
    if not F.get("code_list_sha256"):
        bad.append("no frozen code list (code_list_sha256)")
    return bad


def session_failures(I, lab, F_entry, arms_by_set, drift_sets, G0, run_kind, ran=True):
    """the integrity failures of one session for one finalist (B8-1, B8-2, B8-4): every mandatory gate must have
    evidence, and the build must be the frozen finalist's"""
    bad = []
    if not I or not ran:        # a session in which this finalist has no arm voids none of its rows
        return bad
    for k in ("P1", "SEAL", "CODE", "ENGINE"):
        if not I[k].get("passed"):
            bad.append("%s (%s)" % ("P4 engine" if k == "ENGINE" else k, run_kind))
    p2 = I["P2"].get(lab)
    if p2 is None:
        bad.append("P2 missing (%s)" % run_kind)
    else:
        if not p2.get("passed"):
            bad.append("P2 (%s)" % run_kind)
        for k in ("identity", "effect_key", "bytes_key", "edited_shard_sha256"):
            if F_entry.get(k) is not None and p2.get(k) != F_entry.get(k) or (k in ("identity", "bytes_key") and
                                                                                F_entry.get(k) is None):
                bad.append("P2 not the frozen finalist's %s (%s)" % (k, run_kind))
                break
    raw = I["K6"]["raw"]
    if not raw["base"]["all_present_and_equal"]:
        bad.append("K6 base (%s)" % run_kind)
    if not (raw["candidates"].get(lab) or {}).get("differs"):
        bad.append("K6 (%s)" % run_kind)
    for s_, (bx, ex) in arms_by_set.items():
        for side, x in (("base", bx), ("edit", ex)):
            if x[2] is None or not x[1].get("answers"):
                continue
            if not x[2]["P3"]:
                bad.append("P3 (%s, %s)" % (s_, side))
            if not x[2]["P4"]:
                bad.append("P4 (%s, %s)" % (s_, side))
    if not G0["passed"]:
        bad.append("G0")
    for s_ in drift_sets:
        if s_["over_1pct"]:
            bad.append("G1 grader drift (%s)" % s_["where"])
    return bad


def test_record(fin_path, run2, run3, replay, out):
    t0 = time.time()
    F = json.load(open(fin_path))
    fb = check_freeze(F)
    if fb:
        raise SystemExit("REFUSED: FINALISTS.json: " + "; ".join(fb))
    vecs, all_ways = {}, {}
    G0 = graders_selftest()
    sets, pins = set_pins()
    integ = {"session_2": session_integrity(run2, F.get("code_list_sha256")) if run2 else None,
             "session_3": session_integrity(run3, F.get("code_list_sha256")) if run3 else None, "set_pins": pins}

    def arm(run, label, s):
        if not run or s not in sets:
            return None, {"complete": False, "why": "not run" if s in sets or not pins[s].get("present") else
                          "the set fails its pin (B8-6)"}, None
        g, c = arm_graded(run, label, s, sets[s][1], sets[s][0])
        return g, c, declared_check(run, label, s, "S82", sets[s][1], sets[s][0])

    base = {s: arm(run2 if s == "test-1" else run3, "base", s) for s in ("test-1", "test-2", "math500")}
    rows = {}
    for f in F["finalists"]:
        lab = f["label"]
        looks = f["looks"]
        res = {"label": lab, "arm": f["arm"], "identity": f["identity"], "looks": looks, "conditions": {}, "integrity": {},
               "lengths": {}, "counts": {}, "transitions": {}}
        cond = res["conditions"]
        mine = {s: arm(run2 if s == "test-1" else run3, lab, s) for s in ("test-1", "test-2", "math500")}
        dr = {}
        for s in ("test-1", "test-2", "math500"):
            for side, g in (("base", base[s][0]), ("edit", mine[s][0])):
                if g:
                    dr["%s/%s" % (s, side)] = drift(g)
        d1 = [dict(v, where=k) for k, v in dr.items() if k.startswith("test-1/")]
        d3 = [dict(v, where=k) for k, v in dr.items() if not k.startswith("test-1/")]
        # B2-5: test-1's failures alone decide who qualifies for session 3; session 3 can void rows, never the list
        ran = {r: bool(r) and os.path.isdir(os.path.join(r, "arms", lab)) for r in (run2, run3)}
        bad1 = session_failures(integ["session_2"], lab, f, {"test-1": (base["test-1"], mine["test-1"])}, d1, G0, "session_2",
                                ran[run2] or not run2)
        if "test-1" not in sets:
            bad1.append("SET test-1 (its pin)")
        bad3 = session_failures(integ["session_3"], lab, f, {s: (base[s], mine[s]) for s in ("test-2", "math500")}, d3, G0,
                                "session_3", ran[run3]) if run3 else []
        bad_integ = bad1 + [x for x in bad3 if x not in bad1]
        res["integrity"] = {"failed": bad_integ, "failed_test_1": bad1,
                            "declared": {s: {"base": base[s][2], "edit": mine[s][2]} for s in mine}}
        cmp_, lens = {}, {}
        for s in ("test-1", "test-2", "math500"):
            gb_, cb_, _ = base[s]
            gc_, cc_, _ = mine[s]
            if cb_["complete"] and cc_["complete"]:
                ids = sets[s][0]
                cmp_[s] = compare(gb_, gc_, ids, vecs, "%s|%s" % (lab, s))
                all_ways["%s|%s" % (lab, s)] = cmp_[s]
                lens[s] = lengths(gb_, gc_, ids, CAP82, vecs, "%s|%s-len" % (lab, s), all_ways)
                res["lengths"][s] = {"tokens": show_len(lens[s][0]), "bytes": show_len(lens[s][1]), "verdict": "COMPUTED"}
                res["counts"][s] = {"base": arm_counts(gb_, ids), "edit": arm_counts(gc_, ids)}
                res["transitions"][s] = transitions(gb_, gc_, ids)
                res.setdefault("ways", {})[s] = show(cmp_[s])
        drifted = any(v["over_1pct"] for v in dr.values())
        res["_qual"] = {}
        # ---- W1
        if "W1" in looks:
            gb1, g1 = base["test-1"][0], mine["test-1"][0]
            ways = cmp_.get("test-1")
            if ways is None:
                cond["W-a"] = {"passed": False, "why": "REFUSED on resources: test-1's base or edit arm is not complete "
                               "(exact ids)", "completeness": {"base": base["test-1"][1], "edit": mine["test-1"][1]}}
            else:
                ids = sets["test-1"][0]
                cond["W-a"] = {"passed": all(holds(ways, w, lambda r: r["delta"] >= MARGIN and r["p_greater"] < ALPHA_LOOK
                                                   and (not WA_NEEDS_WORST or r["delta_worst"] >= 0))
                                             for w in ("py", "js")), "ways": show(ways),
                               "needs_delta_worst_nonnegative": WA_NEEDS_WORST}
                wb, bshow, decomp = True, {}, {}
                for who in ("py", "js"):
                    fin = [i for i in ids if gb1[i]["finished_" + who] and g1[i]["finished_" + who]]
                    sub = compare(gb1, g1, fin, vecs, "%s|test-1-F-%s" % (lab, who)) if fin else None
                    if not sub:
                        wb = False
                        continue
                    all_ways["%s|test-1-F-%s" % (lab, who)] = sub
                    r = sub[who + "_adverse"]
                    wb &= r["delta"] > 0 and r["p_greater"] < ALPHA_LOOK
                    bshow[who] = show(sub)
                    full = ways[who + "_adverse"]
                    in_f = Fraction(r["up"] - r["down"], len(ids))
                    decomp[who] = {"delta": frac_s(full["delta"]), "from_both_finished": frac_s(in_f),
                                   "from_the_rest": frac_s(full["delta"] - in_f), "both_finished": len(fin)}
                dc = [(1 if gb1[i]["finish"] == "length" else 0) - (1 if g1[i]["finish"] == "length" else 0) for i in ids]
                fewer, more = dc.count(1), dc.count(-1)
                cond["W-b"] = {"passed": wb, "ways": bshow, "decomposition": decomp,
                               "edit_cuts_fewer": fewer, "edit_cuts_more": more,
                               "p_edit_cuts_fewer": frac_s(binom_ge(fewer + more, fewer))}
            w2 = cmp_.get("test-2")
            cond["W-c1"] = ({"passed": all(holds(w2, w, lambda r: r["delta"] > 0 and r["p_greater"] < ALPHA)
                                           for w in ("py", "js")), "ways": show(w2)} if w2 else
                            {"passed": False, "why": "not run or not complete: test-2 (session 3)"})
            wm = cmp_.get("math500")
            cond["W-c2"] = ({"passed": not harm(wm), "harm": harm(wm), "ways": show(wm)} if wm else
                            {"passed": False, "why": "not run or not complete: MATH-500 (session 3)"})
            cond["W-d"] = {"passed": G0["passed"] and ways is not None and not drifted, "G0": G0, "G1_grader_drift": dr}
            order = ["W-a", "W-b", "W-c1", "W-c2", "W-d"]
            first = next((c for c in order if not cond.get(c, {}).get("passed")), None)
            if bad_integ:          # B8-4: integrity first; it is never read as REFUTED
                res["W1"] = {"verdict": "REFUSED", "why": "integrity: %s" % ", ".join(bad_integ)}
            elif first is None:
                res["W1"] = {"verdict": "CERTIFIED", "why": "passes our bar, not yet replayed"}
            elif ways is not None and reverse_beats(ways, ALPHA_LOOK):
                res["W1"] = {"verdict": "REFUTED", "why": "the base beats the edit on test-1 under the reverse adverse "
                                                         "reading of both graders (p < 0.01, delta_best < 0)"}
            else:
                res["W1"] = {"verdict": "REFUSED", "why": "did not pass: %s" % first}
            d1_ok = G0["passed"] and ways is not None and not any(v["over_1pct"] for v in d1)
            res["_qual"]["W1"] = all(cond.get(c, {}).get("passed") for c in ("W-a", "W-b")) and d1_ok and not bad1
            res["X1"] = x1(replay, lab, sets, vecs, all_ways, bad_integ, F, run2, f)
        # ---- W2
        if "W2" in looks:
            c2 = {}
            w1w, l1 = cmp_.get("test-1"), lens.get("test-1")
            if w1w is None:
                c2["E-a"] = {"passed": False, "why": "REFUSED on resources: test-1's base or edit arm is not complete"}
            else:
                c2["E-a"] = {"passed": not harm(w1w), "harm": harm(w1w), "ways": show(w1w)}
            if l1 is None:
                c2["E-b"] = {"passed": False, "why": "REFUSED on resources: test-1's base or edit arm is not complete"}
            else:
                t, tb = l1
                c2["E-b"] = {"passed": t["counts_valid"] and t["p_shorter"] < ALPHA_LOOK and t["R"] is not None
                             and t["R"] <= RATIO_FLOOR and tb["R"] is not None and tb["R"] < 1,     # B1-8: bytes too
                             "lengths": show_len(t), "bytes_R": frac_s(tb["R"]) if tb["R"] is not None else None,
                             "why": None if t["counts_valid"] else "a response fails the length check: the arm is "
                                                                   "incomplete for E-b (REFUSED on resources)"}
            c2["E-c"] = {"passed": G0["passed"] and not drifted and w1w is not None and not harm(w1w) and
                         l1 is not None and l1[0]["counts_valid"], "G0": G0, "G1_grader_drift": dr,
                         "bytes_reading": show_len(l1[1]) if l1 else None}
            w2w, l2 = cmp_.get("test-2"), lens.get("test-2")
            if w2w is None or l2 is None:
                c2["E-d"] = {"passed": False, "why": "not run or not complete: test-2 (session 3)"}
            else:
                t = l2[0]
                c2["E-d"] = {"passed": t["counts_valid"] and t["shorter"] > t["longer"] and t["p_shorter"] < ALPHA and
                             t["R"] is not None and t["R"] < 1 and not harm(w2w), "lengths": show_len(t),
                             "harm": harm(w2w), "ways": show(w2w)}
            wm = cmp_.get("math500")
            c2["E-e"] = ({"passed": not harm(wm), "harm": harm(wm), "ways": show(wm)} if wm else
                         {"passed": False, "why": "not run or not complete: MATH-500 (session 3)"})
            res["conditions_W2"] = c2
            order = ["E-a", "E-b", "E-c", "E-d", "E-e"]
            first = next((c for c in order if not c2[c].get("passed")), None)
            longer = l1 is not None and l1[0]["counts_valid"] and l1[0]["longer"] > l1[0]["shorter"] and \
                l1[0]["p_longer"] < ALPHA_HALF
            less_acc = w1w is not None and reverse_beats(w1w, ALPHA_HALF)
            if bad_integ:
                res["W2"] = {"verdict": "REFUSED", "why": "integrity: %s" % ", ".join(bad_integ)}
            elif first is None:
                res["W2"] = {"verdict": "CERTIFIED", "why": "%s; not yet replayed" % W2_LABEL}
            elif longer or less_acc:
                res["W2"] = {"verdict": "REFUTED", "halves": {"longer": longer, "less_accurate": less_acc},
                             "why": " and ".join(x for x, y in (("longer than the base on more problems than shorter "
                                                                 "(p < 0.005)", longer),
                                                                ("less accurate than the base under the reverse adverse "
                                                                 "reading of both graders (p < 0.005, delta_best < 0)",
                                                                 less_acc)) if y)}
            else:
                res["W2"] = {"verdict": "REFUSED", "why": "did not pass: %s" % first}
            d1_ok = G0["passed"] and not any(v["over_1pct"] for v in d1)
            res["_qual"]["W2"] = all(c2[c].get("passed") for c in ("E-a", "E-b")) and d1_ok and \
                l1 is not None and l1[0]["counts_valid"] and not bad1
            res["X2"] = x2(replay, lab, sets, vecs, all_ways, bad_integ, F, run2, f)
            n_pct = None
            if l1 is not None and l1[0]["R"] is not None:
                q = (1 - l1[0]["R"]) * 100
                n_pct = q.numerator // q.denominator
            res["N_percent_fewer_tokens"] = n_pct
        rows[lab] = res
    # B8-5: G2 decided BEFORE any word or qualifier; a failed p voids the rows of the finalist that used it
    js = stats_js(vecs)
    G2 = g2_check(all_ways, js)
    for lab, r in rows.items():
        mine_failed = [n for n in G2["failed"] if n.split("|", 1)[0] == lab]
        if mine_failed or not G2["selftest"]["passed"]:
            for k in ("W1", "X1", "W2", "X2"):
                if k in r:
                    r[k] = {"verdict": "REFUSED", "why": "G2: the two p computations differ", "was": r[k]}
            r["_qual"] = {k: False for k in r["_qual"]}
        words(r)
    order_ids = [f["label"] for f in F["finalists"]]
    qualify = {k: [l for l in order_ids if rows[l]["_qual"].get(k)] for k in ("W1", "W2")}
    for r in rows.values():
        r["qualifies_for_session_3"] = r.pop("_qual")
    rec = {"what": "the test rows of the weight-edits lane: W1/X1 per accuracy look, W2/X2 per efficiency look, lengths "
                   "COMPUTED for every finalist",
           "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "seconds": round(time.time() - t0, 1),
           "versions": versions(), "finalists_sha256": sha_file(fin_path), "alpha_per_look": "1/100",
           "W2_label": W2_LABEL,
           "decision_reading": "adverse per grader: both REFUSED tie, otherwise the edit's REFUSED wrong and the base's "
                               "right; REFUTED by the reverse; H, delta_worst and delta_best beside every comparison; "
                               "floor and ceiling COMPUTED",
           "integrity_effect": INTEGRITY_EFFECT, "G0": G0, "G2": G2, "integrity": integ, "rows": rows,
           "session_3_qualifies": {"rule": "from test-1 alone (B2-5): W1: W-a, W-b, G0 and no drift on test-1, no session-2 "
                                           "integrity failure; W2: E-a, E-b, E-c on test-1; in FINALISTS.json's order",
                                   "order": [l for l in order_ids if l in qualify["W1"] or l in qualify["W2"]],
                                   "W1": qualify["W1"], "W2": qualify["W2"]},
           "verdict_words": ["CERTIFIED", "REFUTED", "REFUSED", "COMPUTED"]}
    write(out, rec)
    return rec


def words(res):
    """B8-7: the public words from the final verdicts, once: pending, adverse, undecided and positive replays apart"""
    def rep_state(x):
        v, why = x["verdict"], x.get("why") or ""
        if v == "CERTIFIED":
            return "replayed by %s" % x.get("replayer")
        if v == "REFUTED":
            return "the replay by %s did not reproduce it (%s)" % (x.get("replayer"), why or "adverse")
        if why == "not replayed":
            return "not yet replayed"
        return "the replay%s decided nothing (%s)" % (" by %s" % x["replayer"] if x.get("replayer") else "", why)
    if "W1" in res:
        w1, xs = res["W1"]["verdict"], rep_state(res["X1"])
        res["words_W1"] = ("works (at these settings, this model and these gaps; %s)" % xs if w1 == "CERTIFIED" and
                           res["X1"]["verdict"] == "CERTIFIED" else "passes our bar, %s" % xs if w1 == "CERTIFIED"
                           else "the base beats the edit on test-1 at these settings" if w1 == "REFUTED"
                           else "did not pass: %s" % res["W1"]["why"])
    if "W2" in res:
        w2v, n_pct, xs = res["W2"]["verdict"], res.get("N_percent_fewer_tokens"), rep_state(res["X2"])
        base_w = "%s%% fewer tokens on our 1,000 test problems, with no significant loss of accuracy" % n_pct
        if w2v == "CERTIFIED" and res["X2"]["verdict"] == "CERTIFIED":
            res["words_W2"] = "%s (at these settings, this model and these gaps; %s, whose own N' is %s%%)" % (
                base_w, xs, res["X2"].get("N_percent_replay"))
        elif w2v == "CERTIFIED":
            res["words_W2"] = "%s, at these settings; %s" % (base_w, xs)
        elif w2v == "REFUTED":
            h = res["W2"].get("halves", {})
            res["words_W2"] = " and ".join(x for x, y in (("longer than the base on more problems than shorter",
                                                           h.get("longer")), ("less accurate than the base",
                                                                               h.get("less_accurate"))) if y) + \
                " at these settings"
        else:
            res["words_W2"] = "did not pass: %s" % res["W2"]["why"]


def replay_arms(replay, lab, sets, F, run2, f):
    """the replay's base and finalist arms on test-1, or (None, why, who). B8-3: the replay is NOT ours: a distinct
    directory (never our run, never inside it) holding REPLAY.json with a replayer named in FINALISTS.json's replayer
    order and a receipt; its own seal, P1, P2 (the frozen edited shard), K6 from its raw fingerprints, P3 and P4 (the
    declared line on its own stack), the engine version, each id once"""
    if not replay or "test-1" not in sets or not os.path.isdir(os.path.join(replay, "arms", lab)):
        return None, "not replayed", None
    rr, ours = os.path.realpath(replay), [os.path.realpath(r) for r in (run2,) if r]
    if any(rr == o or rr.startswith(o + os.sep) or o.startswith(rr + os.sep) for o in ours):
        return None, "the replay directory is our own run", None
    R = jload(os.path.join(replay, "REPLAY.json"), {}) or {}
    who, named = R.get("replayer"), [x for x in (F.get("replayer_order") or []) if x]
    if not who or who not in named or not R.get("receipt"):
        return None, "the replay names no replayer of FINALISTS.json's order, or no receipt (REPLAY.json)", who
    ours_seal = os.path.join(run2, "_SEAL.sha256") if run2 else None
    if ours_seal and os.path.exists(ours_seal) and os.path.exists(os.path.join(replay, "_SEAL.sha256")) and \
            sha_file(ours_seal) == sha_file(os.path.join(replay, "_SEAL.sha256")):
        return None, "the replay's seal is our run's seal (a copy)", who
    ids, rows = sets["test-1"]
    gb, cb = arm_graded(replay, "base", "test-1", rows, ids)
    gc, cc = arm_graded(replay, lab, "test-1", rows, ids)
    if not (cb["complete"] and cc["complete"]):
        return None, "the replay is not complete (exact ids)", who
    db = declared_check(replay, "base", "test-1", "S82", rows, ids, bind_dir=False)
    dc = declared_check(replay, lab, "test-1", "S82", rows, ids, bind_dir=False)
    I = {"P1": {"passed": bool((jload(os.path.join(replay, "setup", "p1.json"), {}) or {}).get("passed"))},
         "SEAL": seal_check(replay), "ENGINE": engine_check(replay), "K6": k6_raw(replay)}
    ap = jload(os.path.join(replay, "arms", lab, "p2", "apply.json"), {}) or {}
    fails = [k for k in ("P1", "SEAL", "ENGINE") if not I[k]["passed"]]
    if not f.get("edited_shard_sha256") or (ap.get("edited_shard") or {}).get("sha256") != f.get("edited_shard_sha256"):
        fails.append("P2 (the patched shard 11 is not the frozen one)")
    if not (I["K6"]["base"]["all_present_and_equal"] and (I["K6"]["candidates"].get(lab) or {}).get("differs")):
        fails.append("K6")
    for side, d in (("base", db), ("edit", dc)):
        if not d["P3"]:
            fails.append("P3 (%s)" % side)
        if not d["P4"]:
            fails.append("P4 (%s)" % side)
    for side, g in (("base", gb), ("edit", gc)):
        if drift(g)["over_1pct"]:
            fails.append("G1 grader drift (%s)" % side)
    if fails:
        return None, "the replay's record fails its integrity checks: %s" % ", ".join(fails), who
    return (gb, gc, ids), None, who


def x1(replay, lab, sets, vecs, all_ways, bad_integ, F, run2, f):
    """the replay of W1"""
    if bad_integ:
        return {"verdict": "REFUSED", "why": "our own integrity rows failed"}
    arms_, why, who = replay_arms(replay, lab, sets, F, run2, f)
    if arms_ is None:
        return {"verdict": "REFUSED", "why": why, "replayer": who}
    gb, gc, ids = arms_
    wx = compare(gb, gc, ids, vecs, lab + "|replay")
    all_ways[lab + "|replay"] = wx
    up = all(holds(wx, w, lambda r: r["delta"] > 0 and r["p_greater"] < ALPHA) for w in ("py", "js"))
    dn = reverse_beats(wx, ALPHA)
    return {"verdict": "CERTIFIED" if up else "REFUTED" if dn else "REFUSED", "ways": show(wx), "replayer": who,
            "why": None if up or dn else "not decided", "counts": {"base": arm_counts(gb, ids), "edit": arm_counts(gc, ids)},
            "transitions": transitions(gb, gc, ids)}


def x2(replay, lab, sets, vecs, all_ways, bad_integ, F, run2, f):
    """the replay of W2: shorter (sign test p < 0.05 and R < 1) and E-a's check; REFUTED halves at 1/40 each (B1-7)"""
    if bad_integ:
        return {"verdict": "REFUSED", "why": "our own integrity rows failed"}
    arms_, why, who = replay_arms(replay, lab, sets, F, run2, f)
    if arms_ is None:
        return {"verdict": "REFUSED", "why": why, "replayer": who}
    gb, gc, ids = arms_
    wx = compare(gb, gc, ids, vecs, lab + "|replay2")
    all_ways[lab + "|replay2"] = wx
    t, b = lengths(gb, gc, ids, CAP82, vecs, lab + "|replay2-len", all_ways)
    ok = t["counts_valid"] and t["shorter"] > t["longer"] and t["p_shorter"] < ALPHA and t["R"] is not None and \
        t["R"] < 1 and not harm(wx)
    bad = t["counts_valid"] and ((t["longer"] > t["shorter"] and t["p_longer"] < ALPHA_X2_HALF) or
                                 reverse_beats(wx, ALPHA_X2_HALF))
    n_rep = None
    if t["R"] is not None:
        q = (1 - t["R"]) * 100
        n_rep = q.numerator // q.denominator
    return {"verdict": "CERTIFIED" if ok else "REFUTED" if bad else "REFUSED", "lengths": show_len(t), "ways": show(wx),
            "replayer": who, "why": None if ok or bad else ("a response fails the length check" if not t["counts_valid"]
                                                            else "not decided"),
            "R_replay": frac_s(t["R"]) if t["R"] is not None else None, "N_percent_replay": n_rep,
            "counts": {"base": arm_counts(gb, ids), "edit": arm_counts(gc, ids)}, "transitions": transitions(gb, gc, ids)}


def write(out, rec):
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(rec, f, indent=1, ensure_ascii=False, default=lambda o: frac_s(o) if isinstance(o, Fraction) else str(o))
        f.write("\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["dev", "finalists", "test", "selftest-g2"])
    ap.add_argument("runs", nargs="*")
    ap.add_argument("--out")
    ap.add_argument("--dev")
    ap.add_argument("--finalists")
    ap.add_argument("--run2")
    ap.add_argument("--run3")
    ap.add_argument("--replay")
    ap.add_argument("--code-list-sha")
    a = ap.parse_args()
    if a.cmd == "selftest-g2":
        r = g2_selftest()
        print(json.dumps(r))
        sys.exit(0 if r["passed"] else 1)
    if a.cmd == "dev":
        rec = dev_record(a.runs, a.out or os.path.join(ROOT, "certs", "weight-edits-dev.json"))
        print(json.dumps(rec["arms_compared"]))
    elif a.cmd == "finalists":
        rec = finalists_file(a.dev, a.out, a.code_list_sha)
        print(len(rec["finalists"]), "finalists")
    else:
        rec = test_record(a.finalists, a.run2, a.run3, a.replay, a.out or os.path.join(ROOT, "certs", "weight-edits-test.json"))
        # B8-8: each row prints the looks it has (a W2-only finalist has no W1)
        print(json.dumps({k: {x: v[x]["verdict"] for x in ("W1", "X1", "W2", "X2") if x in v} for k, v in rec["rows"].items()}))


if __name__ == "__main__":
    main()
