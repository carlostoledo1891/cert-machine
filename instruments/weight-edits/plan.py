#!/usr/bin/env python3
"""plan.py: the pod session's planner for the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md, "Cost
and stop rules", "Two arms", "The self arm"). Python standard library only (plus devstats.py, apply_family.py and
grade3.py for the mechanical choices made on the pod). run.sh executes; this file decides. Nothing else decides
whether an arm starts, which candidates are confirmed, or when the session stops.

The money rule (Stage 3's project.py, carried over):
  DEADLINE = POD_START + CAP_USD / PRICE h - 900 s. At DEADLINE the watchdog stops everything; at DEADLINE + 840 s the pod
  deletes itself. An arm starts only if NOW + its projection <= DEADLINE, where
    projection = (build, candidates only) + server start + n x bulk(settings) x 1.10 + tail(settings) + 30 s (K6)
  with build and server start the means measured so far in this session (priors 60 s and 120 s), bulk the measured
  seconds per answer at these settings, sum(max(0, wall - tail)) / sum(answers) over this session's complete arms at
  these settings (priors: cost.py's 6.34 s at S32 and 9.20 s at S82), tail 570 s (S32) and 1,662 s (S82).
  A self-proposal round's projection is the server start + 2 x 16,384 / 45 s; a fingerprint-only step's is the server
  start + 60 s. An arm that does not fit is not started, is recorded not run (REFUSED on resources) and the queue moves
  on: a later, smaller step may still fit.
Stops (no further step starts): the deadline or the stop file; P2 or K6 failing for two candidates; the declared serve
  line failing to start a server twice in a row (PREREG "Stop rules"; there is no fallback line, A9-1: an arm whose
  server does not start is not run, REFUSED on resources). (P1, G0 and the code list are
  checked by setup.sh: no step starts without SETUP-OK. The balance acts from the desk, by deleting the pod; in sessions 2
  and 3 the operator's word does not stop a started session: A6-6.)
Once means once (A2-3): an arm whose folder already holds answers is never started again; an arm is complete only if its
  answers' ids are exactly the set's ids, each once.
Funding (A6-6): at init, FIXED_S + every queued step's projection (the manifest's measured "rates", else the priors) must
  end before the deadline; sessions 2 and 3 refuse to start otherwise (`plan.py fund` prints it on the desk before the
  create). Session 2's candidate arms follow FINALISTS.json's order (the manifest's finalists_order), base first.
Duplicates (A7-1, A5-5): by identity, effect key, bytes key and the patched shard's sha256, against every screened
  candidate and every committed agent-arm proposal (the manifest's "screened" and "proposals").
Settings: S32 = the card's thinking line, max_tokens 32,768, --max-model-len 34,816; S82 = the same, max_tokens 81,920,
  --max-model-len 83,968 (81,920 + 2,048 of prompt room, E5; A9-2).

Session kinds (the manifest's "kind"; the steps must follow the kind's shape, checked at init):
  1a  arm base on dev-A + dev-B at S32 FIRST; then <= 6 agent candidates on dev-A at S32 (R0 among them)
  1b  fingerprint_base (S32) first; <= 4 agent candidates on dev-A; confirm (agent, top 3, dev-B); arm base on dev-B at
      S82 (the calibration)
  1c  self_round S1 (3 slots) first; self_round S2 (2 slots); self_confirm (top 1, dev-B)
  2   arm base on test-1 at S82 first; <= 5 finalist arms on test-1 at S82 (<= 4 accuracy finalists + the efficiency
      finalist, in FINALISTS.json's order; one arm when the efficiency finalist is also an accuracy finalist)
  3   arm base on test-2 + math500 at S82 first; the finalists that qualified on test-1 (record.py's
      session_3_qualifies: W1 by W-a, W-b, W-d; W2 by E-a, E-b, E-c) on test-2 + math500 at S82
  any kind may end with refingerprint_base (it runs only if it fits)

The manifest (JSON, committed before the create; its sha256 is MANIFEST_SHA):
  {"kind": "1a|1b|1c|2|3", "session": "...", "cap_usd": 32,
   "sets": {"dev-A": {"file": "corpus/weight-edits/dev-A.jsonl", "sha256": "..."}, ...},     (test sets: the -gen files)
   "inputs": [{"path": "...", "sha256": "..."}],       every other file the pod fetches (candidates, prior responses)
   "screened": [{"label", "arm", "identity", "effect_key", "bytes_key", "edited_shard_sha256"}],   every candidate screened
   "proposals": [{"label", "identity", "effect_key", "bytes_key"}],   every committed agent-arm proposal (A5-5)
   "rates": {"S82": {"bulk": s_per_answer, "tail": s}},   1b's calibration for sessions 2 and 3 (a bare number is the bulk)
   (B3-2: each kind's sets and inputs are an allowlist, SET_FILES / PIN_FILES; the init checks every set's sha256
    against dev.json / SEALED.json, and sessions 2 and 3 against FINALISTS.json and the test-1 record)
   "finalists_order": [identity, ...],      session 2: FINALISTS.json's order; session 3: the finalists that passed
                                            test-1, in FINALISTS.json's order
   "started": [{"identity", "set"}],                        arms that ever started (once means once)
   "steps": [
     {"type": "arm", "label": "base", "weights": "base", "sets": ["dev-A", "dev-B"], "settings": "S32"},
     {"type": "arm", "label": "R0", "weights": "candidate", "candidate": "corpus/weight-edits/candidates/<id>.json",
      "identity": "...", "sets": ["dev-A"], "settings": "S32", "arm_of": "agent", "on_not_run": "moves to 1b"},
     {"type": "fingerprint_base", "settings": "S32"},
     {"type": "confirm", "arm_of": "agent", "n": 3, "set": "dev-B", "settings": "S32", "base_devA": "<responses path>",
      "pool": [{"label", "candidate", "identity", "devA": "<responses path> | session:<label>"}]}   (pool in screening order)
     {"type": "self_round", "round": "S1", "slots": 3, "settings": "S32", "base_devA": "<path>", "template_sha256": "...",
      "table": [{"label", "candidate", "devA": "<path>"}], "include_own": []}       (S2: "include_own": ["S1"])
     {"type": "self_confirm", "n": 1, "set": "dev-B", "settings": "S32", "base_devA": "<path>"},
     {"type": "refingerprint_base", "settings": "S32"}]}                               (last, optional)

usage: plan.py init   --manifest M --state S --price P --start EPOCH --repo DIR --results DIR
       plan.py next   --state S [--now EPOCH]            prints the next action as JSON ({"do": "done"} at the end)
       plan.py report --state S --label L --event E [--serve-s N] [--build-s N] [--rc N] [--now EPOCH]
                      E: server_up | server_failed | built | noop | build_refused | p2_failed | k6 | arm_done | fp_done | self_done
       plan.py fund   --manifest M --price P --repo DIR     the funding check on the desk, before the create
       plan.py assert-sampling --settings S32|S82 --sampling JSON   exit 1 unless equal to the declared settings (A9-1)
       plan.py deadline --price P --start EPOCH --cap C
       plan.py check-manifest --manifest M
MIT"""
import argparse
import hashlib
import json
import os
import re
import sys
import time
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import devstats  # noqa: E402

RESERVE_S = 900
SELF_DELETE_AFTER_S = 840
MARGIN = Fraction(11, 10)
PRIOR = {"bulk": {"S32": 6.34, "S82": 9.20}, "serve_s": 120.0, "build_s": 60.0}
TAIL = {"S32": 570.0, "S82": 570.0 + (81920 - 32768) / 45.0}
K6_S = 30.0
SELF_ROUND_GEN_S = 2 * 16384 / 45.0
FP_ONLY_S = 60.0
CARD = {"temperature": 1.0, "top_p": 0.95, "top_k": 20, "min_p": 0.0, "presence_penalty": 1.5, "repetition_penalty": 1.0}
SETTINGS = {"S32": {"max_tokens": 32768, "max_model_len": 34816}, "S82": {"max_tokens": 81920, "max_model_len": 83968}}
FIXED_S = 1800.0                    # create, image, download, hashes, setup (cost.py), for the funding check
SELF_MAX_TOKENS = 16384
R0_IDENTITY_PREFIX = "11b6c22f"
CAPS = {"agent_total": 10, "1a_candidates": 6, "1b_candidates": 4, "confirm_agent": 3, "self_slots": {"S1": 3, "S2": 2},
        "self_confirm": 1, "finalists": 5}


def sampling(settings, max_tokens=None):
    s = dict(CARD)
    s["max_tokens"] = max_tokens or SETTINGS[settings]["max_tokens"]
    return s


def assert_sampling(settings, sampling_json):
    """A9-1: the sampling every request of an arm carries equals the declared settings, key for key (max_tokens above
    all). Stage 3's client.py (pinned, unchanged) sends this one dict with every request and changes no key of it;
    run.sh calls this before any client starts, and the selftest checks the client against a stub server"""
    try:
        got = json.loads(sampling_json)
    except (TypeError, ValueError):
        return False, "the sampling is not JSON"
    want = sampling(settings) if settings in SETTINGS else None
    if want is None:
        return False, "unknown settings %r" % settings
    if got != want:
        return False, "the sampling differs from the declared %s: %s" % (settings, sorted(
            k for k in set(got) | set(want) if got.get(k) != want.get(k)))
    return True, "equal to the declared %s (max_tokens %d)" % (settings, want["max_tokens"])


def deadline(price, start, cap):
    return start + cap / price * 3600.0 - RESERVE_S


def load(p):
    return json.load(open(p))


def save(p, st):
    tmp = p + ".tmp"
    with open(tmp, "w") as f:
        json.dump(st, f, indent=1, default=str)
    os.replace(tmp, p)


def now_utc(t):
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(t))


# ---------------------------------------------------------------- the manifest
# B3-2: what each kind may put on the pod: its sets (by name AND file; the test kinds get the gold-free generation
# files only) and its other inputs (candidates; dev responses in dev kinds; the pins the init checks the sets against)
CW = "corpus/weight-edits/"
SET_FILES = {"1a": {"dev-A": CW + "dev-A.jsonl", "dev-B": CW + "dev-B.jsonl"},
             "1b": {"dev-A": CW + "dev-A.jsonl", "dev-B": CW + "dev-B.jsonl"},
             "1c": {"dev-A": CW + "dev-A.jsonl", "dev-B": CW + "dev-B.jsonl"},
             "2": {"test-1": CW + "test-1-gen.jsonl"},
             "3": {"test-2": CW + "test-2-gen.jsonl", "math500": CW + "math500-423-gen.jsonl"}}
PIN_FILES = {"1a": [CW + "dev.json"], "1b": [CW + "dev.json"], "1c": [CW + "dev.json"],
             "2": [CW + "SEALED.json", CW + "FINALISTS.json"],
             "3": [CW + "SEALED.json", CW + "dev.json", CW + "FINALISTS.json", "certs/weight-edits-test.json"]}
CAND_PATH = re.compile(r"^corpus/weight-edits/candidates/[A-Za-z0-9._-]+\.json$")
DEV_RESP = re.compile(r"^corpus/weight-edits/runs/[A-Za-z0-9._-]+/arms/[A-Za-z0-9._-]+/dev-[AB]/responses\.jsonl$")


def inventory_problems(m):
    k = m.get("kind")
    bad = []
    want = SET_FILES.get(k, {})
    got = {n: (x or {}).get("file") for n, x in (m.get("sets") or {}).items()}
    if got != want:
        bad.append("session %s's sets are exactly %s (B3-2: no other set, and a test set only as its gold-free "
                   "generation file)" % (k, sorted(want.items())))
    for x in m.get("inputs", []):
        p = x.get("path") or ""
        if not (p in PIN_FILES.get(k, []) or CAND_PATH.match(p) or (k in ("1a", "1b", "1c") and DEV_RESP.match(p))):
            bad.append("input %s is not one a session %s may fetch (B3-2)" % (p, k))
    have = {x.get("path") for x in m.get("inputs", [])}
    for pf in PIN_FILES.get(k, []):
        if pf not in have:
            bad.append("session %s fetches %s, the pin its sets and order are checked against" % (k, pf))
    for st in m.get("steps", []):
        if st.get("weights") == "candidate" and st.get("candidate") not in have:
            bad.append("candidate arm %s's file is not among the hashed inputs" % st.get("label"))
    return bad


def check_manifest(m):
    """the kind's shape; returns a list of problems (empty = valid)"""
    bad = inventory_problems(m)
    k = m.get("kind")
    steps = [s for s in m.get("steps", []) if s.get("type") != "refingerprint_base"]
    if m.get("steps") and m["steps"][-1].get("type") != "refingerprint_base" and \
            any(s.get("type") == "refingerprint_base" for s in m["steps"]):
        bad.append("refingerprint_base may only come last")
    if not steps:
        return ["no steps"]
    for s in steps:
        if s["type"] == "arm" and s.get("settings") not in SETTINGS:
            bad.append("an arm without S32/S82 settings")
        if s["type"] == "arm" and s.get("weights") == "candidate" and not s.get("candidate"):
            bad.append("a candidate arm without its candidate file")
    arms = [s for s in steps if s["type"] == "arm"]
    cands = [s for s in arms if s.get("weights") == "candidate"]
    first = steps[0]

    def is_base(s, sets, st):
        return s["type"] == "arm" and s.get("weights") == "base" and s.get("sets") == sets and s.get("settings") == st
    if k == "1a":
        if not is_base(first, ["dev-A", "dev-B"], "S32"):
            bad.append("1a starts with the base on dev-A + dev-B at S32")
        if len(cands) > CAPS["1a_candidates"] or any(c["sets"] != ["dev-A"] or c["settings"] != "S32" for c in cands):
            bad.append("1a screens at most 6 candidates on dev-A at S32")
        if not cands or not str(cands[0].get("identity", "")).startswith(R0_IDENTITY_PREFIX):
            bad.append("1a's queue is the base, then R0, then the round-1 candidates in slot order")
        if any(s["type"] not in ("arm",) for s in steps):
            bad.append("1a holds arms only")
    elif k == "1b":
        if first["type"] != "fingerprint_base":
            bad.append("1b starts with the base's fingerprint")
        dev_a = [c for c in cands if c["sets"] == ["dev-A"]]
        prior_agent = len([x for x in m.get("screened", []) if x.get("arm") == "agent"])
        # B6-3: round 2's 4 plus every 1a candidate that spilled; the agent arm's cap of 10 is the bound
        if len(dev_a) > CAPS["agent_total"] - prior_agent or any(c["settings"] != "S32" for c in dev_a):
            bad.append("1b screens at most the agent arm's remaining candidates (10 in all) on dev-A at S32")
        conf = [s for s in steps if s["type"] == "confirm"]
        if len(conf) != 1 or conf[0].get("n", 0) > CAPS["confirm_agent"] or conf[0].get("set") != "dev-B":
            bad.append("1b holds one confirm step of at most 3 on dev-B")
        if not any(is_base(s, ["dev-B"], "S82") for s in steps):
            bad.append("1b holds the base's S82 calibration on dev-B")
        if len(cands) != len(dev_a):
            bad.append("1b's candidate arms are dev-A screens; dev-B arms come from the confirm step")
    elif k == "1c":
        rounds = [s for s in steps if s["type"] == "self_round"]
        if first["type"] != "self_round" or first.get("round") != "S1":
            bad.append("1c starts with self round S1")
        if [(r.get("round"), r.get("slots")) for r in rounds] != [("S1", 3), ("S2", 2)]:
            bad.append("1c holds rounds S1 (3 slots) and S2 (2 slots)")
        if any(not r.get("template_sha256") for r in rounds) or len({r.get("template_sha256") for r in rounds}) > 1:
            bad.append("each self round pins the one template's sha256 (B5-1)")
        if rounds and any([t.get("label") for t in r.get("table", [])] != [t.get("label") for t in rounds[0].get("table", [])]
                          for r in rounds):
            bad.append("S2's table is S1's (plus its own S1 arms, added on the pod) (B5-1)")
        sc = [s for s in steps if s["type"] == "self_confirm"]
        if len(sc) != 1 or sc[0].get("n") != 1:
            bad.append("1c holds one self_confirm of 1")
        if arms:
            bad.append("1c's arms come from its rounds only")
    elif k in ("2", "3"):
        sets = ["test-1"] if k == "2" else ["test-2", "math500"]
        if not is_base(first, sets, "S82"):
            bad.append("session %s starts with the base on %s at S82" % (k, "+".join(sets)))
        if len(cands) > CAPS["finalists"] or any(c["sets"] != sets or c["settings"] != "S82" for c in cands):
            bad.append("session %s runs at most 5 finalist arms on %s at S82" % (k, "+".join(sets)))
        if any(s["type"] != "arm" for s in steps):
            bad.append("session %s holds arms only" % k)
        if sum(1 for s in arms if s.get("weights") == "base") != 1:
            bad.append("session %s runs the base exactly once per set (B2-4)" % k)
        ids_ = [c.get("identity") for c in cands]
        if len(set(ids_)) != len(ids_) or None in ids_:
            bad.append("session %s's finalist arms have distinct identities (B2-4)" % k)
        fl = m.get("finalists_order")
        if not fl or [c.get("identity") for c in cands] != fl[:len(cands)] or (k == "2" and len(cands) != len(fl)):
            bad.append("session %s's candidate arms follow FINALISTS.json's order exactly (finalists_order)" % k)
        started = {(x.get("identity"), x.get("set")) for x in m.get("started", [])}
        if any((c.get("identity"), st_) in started for c in cands for st_ in c["sets"]):
            bad.append("once means once: an arm that started before is never re-run")
        if any(x.get("set") in sets for x in m.get("started", [])):
            bad.append("a finalist's arm on %s has started: the base is never re-run, and a continuation against the "
                       "earlier base is not supported by this code (B2-4, B2-5)" % "+".join(sets))
    else:
        bad.append("unknown kind %r" % k)
    prior = len([x for x in m.get("screened", []) if x.get("arm") == "agent"])
    if k in ("1a", "1b") and prior + len([c for c in cands if c["sets"] == ["dev-A"]]) > CAPS["agent_total"]:
        bad.append("the agent arm's cap of 10 screened candidates")
    labels = [s.get("label") for s in arms]
    if len(labels) != len(set(labels)):
        bad.append("two arms share a label")
    for name, s in m.get("sets", {}).items():
        if not s.get("file") or not s.get("sha256"):
            bad.append("set %s needs a file and a sha256" % name)
    return bad


def pinned_problems(m, repo):
    """B3-2, B2-4: the sets' sha256 against their independent pins (dev.json; SEALED.json's generation files; dev.json's
    MATH-500 generation file), FINALISTS.json's order and looks, and session 3's queue against the test-1 record"""
    k, bad = m.get("kind"), []

    def j(rel):
        try:
            return load(os.path.join(repo, rel))
        except (OSError, ValueError):
            bad.append("%s is missing or not JSON" % rel)
            return {}
    pins = {}
    if k in ("1a", "1b", "1c") and any(os.path.exists(os.path.join(repo, CW + f)) for f in
                                       ("test-1.jsonl", "test-1-gen.jsonl", "S1.hex", "FINALISTS.json")):
        bad.append("no dev session after the freeze or test-1's unlock (B3-2)")
    if k in ("1a", "1b", "1c", "3"):
        d = j(CW + "dev.json")
        for n, x in (d.get("sets") or {}).items():
            pins[n] = x.get("gen_file_sha256") if n == "math500" else x.get("file_sha256")
    if k in ("2", "3"):
        for n, x in (j(CW + "SEALED.json").get("packages") or {}).items():
            pins[n] = x.get("gen_file_sha256")
    for n, x in (m.get("sets") or {}).items():
        if not pins.get(n) or x.get("sha256") != pins[n]:
            bad.append("set %s's sha256 is not its pin (dev.json / SEALED.json)" % n)
    if k in ("2", "3"):
        F = j(CW + "FINALISTS.json")
        fins = F.get("finalists") or []
        order = [f.get("identity") for f in fins]
        looks = [(f.get("arm"), lk) for f in fins for lk in (f.get("looks") or [])]
        if len(set(order)) != len(order) or any(not f.get("looks") for f in fins) or \
                sum(1 for a, lk in looks if lk == "W1" and a == "agent") > 3 or \
                sum(1 for a, lk in looks if lk == "W1" and a == "self") > 1 or sum(1 for _, lk in looks if lk == "W2") > 1:
            bad.append("FINALISTS.json breaks the looks: at most 3 agent + 1 self W1 looks and 1 W2 look, each finalist "
                       "once, its looks explicit (B2-4)")
        code = os.path.join(repo, CW + "CODE.sha256")
        if os.path.exists(code) and F.get("code_list_sha256") != hashlib.sha256(open(code, "rb").read()).hexdigest():
            bad.append("the code list is not the one FINALISTS.json froze")
        if k == "2" and m.get("finalists_order") != order:
            bad.append("session 2's finalists_order is FINALISTS.json's order (B2-4)")
        if k == "3":
            T = j("certs/weight-edits-test.json")
            q = (T.get("session_3_qualifies") or {}).get("order") or []
            by = {f.get("label"): f.get("identity") for f in fins}
            fo = m.get("finalists_order") or []
            if T.get("finalists_sha256") != _sha_path(os.path.join(repo, CW + "FINALISTS.json")):
                bad.append("the test-1 record is not of this FINALISTS.json")
            if fo != [by.get(lab) for lab in q][:len(fo)] or not fo:
                bad.append("session 3's queue is the test-1 record's qualifiers, in order (B2-5)")
    return bad


def _sha_path(p):
    try:
        return hashlib.sha256(open(p, "rb").read()).hexdigest()
    except OSError:
        return None


# ---------------------------------------------------------------- state
def init(manifest_path, state_path, price, start, repo, results, cap_env=None):
    m = load(manifest_path)
    bad = check_manifest(m) + pinned_problems(m, repo)
    if bad:
        raise SystemExit("REFUSED: the manifest: " + "; ".join(bad))
    if not price or price <= 0:
        raise SystemExit("REFUSED: no price")
    cap = float(m["cap_usd"])
    if cap_env is not None and float(cap_env) != cap:
        raise SystemExit("REFUSED: CAP_USD in the pod's environment (%s) differs from the manifest's cap (%s)" % (cap_env, cap))
    st = {"kind": m["kind"], "session": m.get("session", m["kind"]), "manifest_sha256":
          hashlib.sha256(open(manifest_path, "rb").read()).hexdigest(), "price": price, "pod_start": start, "cap_usd": cap,
          "reserve_s": RESERVE_S, "deadline": deadline(price, start, cap),
          "self_delete_at": deadline(price, start, cap) + SELF_DELETE_AFTER_S, "repo": repo, "results": results,
          "sets": m["sets"], "queue": [dict(s, _i=i) for i, s in enumerate(m["steps"])], "log": [], "arms": {},
          "measured": {"S32": [0.0, 0], "S82": [0.0, 0]}, "serve_s": [], "build_s": [], "p2k6_failures": 0,
          "server_fail_streak": 0, "stopped": None, "base_fp": None, "seen": [dict(x) for x in m.get("screened", [])],
          "order": 0, "inputs": m.get("inputs", []), "rates": m.get("rates", {}),
          "proposals": [dict(x) for x in m.get("proposals", [])]}
    # A5-5: a self proposal equal (identity, effect key or bytes key) to ANY committed agent-arm proposal is a duplicate
    st["seen"] += [dict(x, proposed_only=True) for x in m.get("proposals", [])]
    fund = funding(st)
    st["funding"] = fund
    if st["kind"] in ("2", "3") and not fund["funded"]:
        raise SystemExit("REFUSED: the session's queue is not funded by its ceiling (A6-6): %s" % json.dumps(fund))
    save(state_path, st)
    return st


def funding(st):
    """FIXED_S - RESERVE_S (cost.py's fixed time includes the 900 s reserve, which the deadline already holds back:
    B6-1) + the projection of every step, with this session's rates (the manifest's measured ones, else the priors);
    funded iff it ends before the deadline"""
    total = FIXED_S - RESERVE_S + sum(projection(st, s) for s in st["queue"]
                                      if s["type"] in ("arm", "self_round", "fingerprint_base"))
    return {"projected_s": round(total), "available_s": round(st["deadline"] - st["pod_start"]),
            "funded": st["pod_start"] + total <= st["deadline"],
            "note": "confirmations and self arms are projected only once chosen; their slots are costed in the ceiling"}


def mean(xs, prior):
    return sum(xs) / len(xs) if xs else prior


def rate(st, settings, what):
    """a manifest rate: {"S82": {"bulk": s/answer, "tail": s}} (1b's calibration, measured separately: B6-1) or, as
    before, {"S82": s/answer} for the bulk alone"""
    r = st.get("rates", {}).get(settings)
    if isinstance(r, dict):
        return r.get(what)
    return r if what == "bulk" else None


def tail(st, settings):
    t = rate(st, settings, "tail")
    return float(t) if t is not None else TAIL[settings]


def bulk(st, settings):
    w, n = st["measured"][settings]
    b = rate(st, settings, "bulk")
    return (w / n) if n else float(b if b is not None else PRIOR["bulk"][settings])


def set_rows(st, name):
    return devstats.load_set(os.path.join(st["repo"], st["sets"][name]["file"]))


def projection(st, step):
    serve = mean(st["serve_s"], PRIOR["serve_s"])
    if step["type"] == "arm":
        n = sum(len(set_rows(st, s)[0]) for s in step["sets"])
        build = mean(st["build_s"], PRIOR["build_s"]) if step.get("weights") == "candidate" else 0.0
        # session 3 runs test-2, then MATH-500, one after the other (B2-5): a tail per set
        tails = len(step["sets"]) if any(x.startswith("test-") for x in step["sets"]) else 1
        return build + serve + float(n * bulk(st, step["settings"]) * MARGIN) + tails * tail(st, step["settings"]) + K6_S
    if step["type"] == "self_round":
        return serve + SELF_ROUND_GEN_S
    if step["type"] in ("fingerprint_base", "refingerprint_base"):
        return serve + FP_ONLY_S
    return 0.0


def arm_dir(st, label):
    return os.path.join(st["results"], "arms", label)


def write_outcome(st, label, outcome, now):
    d = arm_dir(st, label)
    os.makedirs(d, exist_ok=True)
    rec = dict(outcome, label=label, utc=now_utc(now))
    with open(os.path.join(d, "outcome.json"), "w") as f:
        json.dump(rec, f, indent=1)
    st["arms"].setdefault(label, {}).update(outcome)


def not_run(st, step, why, now):
    if step["type"] == "arm":
        write_outcome(st, step["label"], {"status": "not_run", "verdict": "REFUSED on resources", "why": why,
                                          "on_not_run": step.get("on_not_run"), "step": step}, now)
    st["log"].append({"utc": now_utc(now), "not_run": step.get("label") or step["type"], "why": why})


def resp_path(st, ref, label_default, set_name):
    """a responses.jsonl: 'session:<label>' -> this session's arm; otherwise a repo path (fetched at AUDIT_SHA)"""
    if ref.startswith("session:"):
        return os.path.join(arm_dir(st, ref.split(":", 1)[1]), set_name, "responses.jsonl")
    return os.path.join(st["repo"], ref)


def dev_entry(st, base_ref, cand_ref, set_name, ids, rows, order, label):
    gb = devstats.grade_arm(devstats.load_responses(resp_path(st, base_ref, "base", set_name)), rows)
    gc = devstats.grade_arm(devstats.load_responses(resp_path(st, cand_ref, label, set_name)), rows)
    if not (devstats.complete(gb, ids) and devstats.complete(gc, ids)):
        return None
    return {"label": label, "order": order, "delta": devstats.paired(gb, gc, ids)["delta"],
            "delta_F": devstats.paired_finished(gb, gc, ids)["delta_F"]}


def select_confirm(st, step, now):
    ids, rows = set_rows(st, "dev-A")
    entries, missing = [], []
    for k, c in enumerate(step["pool"]):
        ref = c["devA"]
        if ref.startswith("session:") and st["arms"].get(ref.split(":", 1)[1], {}).get("status") != "done":
            missing.append(c["label"])
            continue
        e = dev_entry(st, step["base_devA"], ref, "dev-A", ids, rows, k, c["label"])
        if e is None:
            missing.append(c["label"])
        else:
            entries.append(e)
    chosen, table = devstats.rank_confirm(entries, step["n"])
    rec = {"step": "confirm", "arm_of": step.get("arm_of"), "rule": "delta_F(dev-A) >= 0, then the highest delta(dev-A), "
           "Python floor; ties by screening order", "table": table, "not_screened": missing, "chosen": chosen,
           "utc": now_utc(now)}
    with open(os.path.join(st["results"], "_select-%s.json" % step.get("arm_of", "agent")), "w") as f:
        json.dump(rec, f, indent=1)
    by = {c["label"]: c for c in step["pool"]}
    new = [{"type": "arm", "label": lab + "-B", "weights": "candidate", "candidate": by[lab]["candidate"],
            "identity": by[lab].get("identity"), "sets": [step["set"]], "settings": step["settings"],
            "arm_of": step.get("arm_of"), "confirms": lab} for lab in chosen]
    return new


def select_self(st, step, now):
    ids, rows = set_rows(st, "dev-A")
    entries = []
    for k, lab in enumerate(st.get("self_screened", [])):
        if st["arms"].get(lab, {}).get("status") != "done":
            continue
        e = dev_entry(st, step["base_devA"], "session:" + lab, "dev-A", ids, rows, k, lab)
        if e:
            entries.append(e)
    chosen, table = devstats.rank_confirm(entries, step["n"])
    rec = {"step": "self_confirm", "table": table, "chosen": chosen, "utc": now_utc(now),
           "rule": "the self candidate with the highest delta(dev-A), Python floor, among delta_F(dev-A) >= 0"}
    with open(os.path.join(st["results"], "_select-self.json"), "w") as f:
        json.dump(rec, f, indent=1)
    out = []
    for lab in chosen:
        c = st["arms"][lab]
        out.append({"type": "arm", "label": lab + "-B", "weights": "candidate", "candidate": c["candidate"],
                    "identity": c.get("identity"), "sets": [step["set"]], "settings": step["settings"], "arm_of": "self",
                    "confirms": lab})
    return out


def action(st, step, now):
    a = {"do": step["type"], "label": step.get("label"), "projected_s": round(projection(st, step)),
         "fingerprint": fp_path(st, step)}
    if step["type"] in ("arm", "fingerprint_base", "refingerprint_base", "self_round"):
        settings = step.get("settings", "S32")
        a.update({"settings": settings, "max_model_len": SETTINGS[settings]["max_model_len"]})
    if step["type"] == "arm":
        a.update({"weights": step["weights"], "sampling": sampling(step["settings"]), "identity": step.get("identity"),
                  "candidate": os.path.join(st["repo"], step["candidate"]) if step.get("weights") == "candidate" and
                  not os.path.isabs(step["candidate"]) else step.get("candidate"),
                  "sets": [{"name": s, "file": os.path.join(st["repo"], st["sets"][s]["file"]),
                            "sha256": st["sets"][s]["sha256"]} for s in step["sets"]]})
    if step["type"] == "self_round":
        a.update({"round": step["round"], "slots": step["slots"], "inputs": write_self_inputs(st, step, now)})
    return a


def write_self_inputs(st, step, now):
    """the self-proposer's inputs, from the manifest and this session's own S1 arms (for S2), for self_propose.py"""
    rows = [{"edit": None, "responses": resp_path(st, step["base_devA"], "base", "dev-A")}]
    for r in step.get("table", []):
        rows.append({"edit": r["candidate"] and os.path.join(st["repo"], r["candidate"]),
                     "responses": resp_path(st, r["devA"], r.get("label"), "dev-A")})
    for prev in step.get("include_own", []):
        for lab in st.get("self_round_labels", {}).get(prev, []):
            if st["arms"].get(lab, {}).get("status") == "done":
                rows.append({"edit": st["arms"][lab]["candidate"], "responses": resp_path(st, "session:" + lab, lab, "dev-A")})
    d = os.path.join(st["results"], "self", step["round"])
    os.makedirs(d, exist_ok=True)
    inp = {"round": step["round"], "slots": step["slots"], "dev_A": os.path.join(st["repo"], st["sets"]["dev-A"]["file"]),
           "table": rows, "seen": st["seen"], "template_sha256": step.get("template_sha256"), "utc": now_utc(now)}
    p = os.path.join(d, "inputs.json")
    with open(p, "w") as f:
        json.dump(inp, f, indent=1)
    return p


def fp_path(st, step):
    if step["type"] == "arm":
        return os.path.join(arm_dir(st, step["label"]), "fingerprint.json")
    return os.path.join(st["results"], "fp", "%s-%s" % (step["type"], step.get("round") or step["_i"]), "fingerprint.json")


def next_action(state_path, now):
    st = load(state_path)
    try:
        while True:
            sf = st.get("stop_file")
            if not st["stopped"] and sf and os.path.exists(sf):
                st["stopped"] = "the stop file (deadline or the operator)"
            if not st["stopped"] and now >= st["deadline"]:
                st["stopped"] = "the deadline"
            if not st["queue"]:
                return {"do": "done", "stopped": st["stopped"]}
            step = st["queue"][0]
            if st["stopped"]:
                st["queue"].pop(0)
                not_run(st, step, "the session stopped: " + st["stopped"], now)
                continue
            if step["type"] == "confirm":
                st["queue"].pop(0)
                st["queue"][0:0] = select_confirm(st, step, now)
                continue
            if step["type"] == "self_confirm":
                st["queue"].pop(0)
                st["queue"][0:0] = select_self(st, step, now)
                continue
            if step.get("_pending"):
                return {"do": "wait", "why": "the previous action has not been reported", "label": step.get("label")}
            proj = projection(st, step)
            if now + proj > st["deadline"]:
                st["queue"].pop(0)
                not_run(st, step, "the projection (%d s) does not end before the deadline (%d s left)" %
                        (proj, st["deadline"] - now), now)
                if step["type"] == "self_round":
                    st["log"].append({"utc": now_utc(now), "self_round_not_run": step["round"]})
                continue
            if step["type"] == "arm" and any(os.path.exists(os.path.join(arm_dir(st, step["label"]), s, "responses.jsonl"))
                                             for s in step["sets"]):
                st["queue"].pop(0)
                not_run(st, step, "once means once: this arm has answers already and is never re-run", now)
                continue
            step["_pending"] = True
            step["_started"] = now
            if step["type"] == "arm":
                st["order"] += 1
                write_outcome(st, step["label"], {"status": "started", "projected_s": round(proj), "step": {
                    k: v for k, v in step.items() if not k.startswith("_")}, "order": st["order"],
                    "candidate": step.get("candidate"), "identity": step.get("identity"), "arm_of": step.get("arm_of")}, now)
            return action(st, step, now)
    finally:
        save(state_path, st)


def report(state_path, label, event, now, serve_s=None, build_s=None, rc=None):
    st = load(state_path)
    step = st["queue"][0] if st["queue"] else None
    if not step or not step.get("_pending"):
        raise SystemExit("no pending step to report on")
    lab = step.get("label")
    out = {"event": event}
    if event == "server_up":
        st["serve_s"].append(float(serve_s))
        st["server_fail_streak"] = 0
    elif event == "server_failed":
        st["server_fail_streak"] += 1
        if st["server_fail_streak"] >= 2:
            st["stopped"] = "the declared serve line failed to start a server twice in a row (no fallback line: A9-1)"
        if step["type"] == "arm":
            write_outcome(st, lab, {"status": "server_failed", "verdict": "REFUSED on resources",
                                    "why": "the server did not start"}, now)
        _finish(st, now)
    elif event == "built":
        st["build_s"].append(float(build_s))
        rec = load(os.path.join(arm_dir(st, lab), "p2", "apply.json"))
        keys = {"identity": rec["identity"], "effect_key": rec["effect_key"], "bytes_key": rec["bytes_key"],
                "edited_shard_sha256": rec["edited_shard"]["sha256"]}
        dup = None
        if step.get("identity") and rec["identity"] != step["identity"]:
            st["p2k6_failures"] += 1
            write_outcome(st, lab, {"status": "refused_P2", "verdict": "REFUSED", "why": "P2: the build's identity is not "
                                    "the step's (B2-1)", "keys": keys}, now)
            if st["p2k6_failures"] >= 2:
                st["stopped"] = "P2 or K6 failed for two candidates"
            out["duplicate"] = True
            _finish(st, now)
            save(state_path, st)
            print(json.dumps(out))
            return
        # B2-1: only a new dev-A screen is checked, and never against its own reservation (a self slot is entered in
        # "seen" when admitted); confirmation and test arms run a candidate already screened
        if not step.get("confirms") and step.get("sets") == ["dev-A"]:
            for x in st["seen"]:
                if x.get("label") == lab:
                    continue
                for k in ("effect_key", "bytes_key", "edited_shard_sha256"):
                    if x.get(k) and x.get(k) == keys[k]:
                        dup = (x, k)
                        break
                if dup:
                    break
        st["arms"].setdefault(lab, {}).update(keys)
        if dup:
            write_outcome(st, lab, {"status": "duplicate", "verdict": "not screened (a duplicate)", "why":
                                    "its %s equals that of %s" % (dup[1], dup[0].get("label") or dup[0].get("identity")),
                                    "keys": keys}, now)
            out["duplicate"] = True
            _finish(st, now)
        elif not step.get("confirms") and step.get("sets") == ["dev-A"]:
            st["seen"] = [x for x in st["seen"] if x.get("label") != lab] + [dict(keys, label=lab, arm=step.get("arm_of"))]
    elif event == "noop":
        write_outcome(st, lab, {"status": "refused_noop", "verdict": "REFUSED", "why": "a no-op: the patched shard 11 "
                                "equals the base's (no byte changes); not a P2 failure"}, now)
        _finish(st, now)
    elif event in ("build_refused", "p2_failed"):
        st["p2k6_failures"] += 1
        write_outcome(st, lab, {"status": "refused_P2", "verdict": "REFUSED", "why": "P2: " + event}, now)
        if st["p2k6_failures"] >= 2:
            st["stopped"] = "P2 or K6 failed for two candidates"
        _finish(st, now)
    elif event == "k6":
        k = fingerprint_key(fp_path(st, step))
        stg = step.get("settings", "S32")
        bfp = st["base_fp"] or {}
        if step["type"] in ("fingerprint_base", "refingerprint_base", "self_round") or step.get("weights") == "base":
            if k is None:
                out["k6"] = "no base fingerprint was written"
            elif stg not in bfp:
                bfp[stg] = k
                st["base_fp"] = bfp
                out["k6"] = "base fingerprint recorded (%s)" % stg
            else:
                out["k6"] = "the base reproduces its fingerprint" if k == bfp[stg] else "the base's fingerprint CHANGED"
                if k != bfp[stg]:       # B8-2: K6's base half fails; no later arm of this session is comparable
                    st["stopped"] = "K6: the base's fingerprint changed on re-serving"
            st["log"].append({"utc": now_utc(now), "k6_base": out["k6"], "step": step["type"], "settings": stg})
            st.setdefault("k6_base_events", []).append({"step": step.get("label") or step["type"], "settings": stg,
                                                        "result": out["k6"]})
        else:
            if stg not in bfp:
                out["k6"] = "no base fingerprint at %s in this session" % stg
                ok = False
            else:
                ok = k is not None and k != bfp[stg]
                out["k6"] = "the candidate's fingerprint differs from the base's" if ok else "K6 FAILED: equal to the base's"
            st["arms"].setdefault(lab, {})["k6"] = out["k6"]
            if not ok:
                st["p2k6_failures"] += 1
                write_outcome(st, lab, {"status": "refused_K6", "verdict": "REFUSED", "why": out["k6"]}, now)
                if st["p2k6_failures"] >= 2:
                    st["stopped"] = "P2 or K6 failed for two candidates"
                out["refused"] = True
                _finish(st, now)
    elif event == "arm_done":
        d = arm_dir(st, lab)
        metas = [load(os.path.join(d, s, "meta.json")) if os.path.exists(os.path.join(d, s, "meta.json")) else {}
                 for s in step["sets"]]
        exact = all(ids_exact(st, lab, s) for s in step["sets"])
        complete = all(m.get("complete") for m in metas) and rc == 0 and exact
        n = sum(m.get("answers", 0) for m in metas)
        wall = max([m.get("gen_wall_s", 0.0) for m in metas] or [0.0])
        if complete:
            w, c = st["measured"][step["settings"]]
            st["measured"][step["settings"]] = [w + max(0.0, wall - tail(st, step["settings"])), c + n]
        write_outcome(st, lab, {"status": "done" if complete else "incomplete",
                                "verdict": None if complete else "REFUSED on resources",
                                "answers": n, "gen_wall_s": wall, "sets": step["sets"]}, now)
        if step.get("arm_of") == "self" and not step.get("confirms"):
            st.setdefault("self_screened", []).append(lab)
        _finish(st, now)
    elif event == "fp_done":
        _finish(st, now)
    elif event == "self_done":
        d = os.path.join(st["results"], "self", step["round"])
        adm = load(os.path.join(d, "admission.json"))
        new, labs = [], []
        for s in adm.get("slots", []):
            labx = "self-%s-%s" % (step["round"], s["identity"][:12])
            new.append({"type": "arm", "label": labx, "weights": "candidate", "candidate": s["file"], "identity": s["identity"],
                        "sets": ["dev-A"], "settings": "S32", "arm_of": "self", "round": step["round"]})
            labs.append(labx)
            st["seen"].append({"label": labx, "arm": "self", "identity": s["identity"], "effect_key": s["effect_key"],
                               "bytes_key": s.get("bytes_key")})
        st.setdefault("self_round_labels", {})[step["round"]] = labs
        _finish(st, now)
        st["queue"][0:0] = new
    else:
        raise SystemExit("unknown event %s" % event)
    save(state_path, st)
    print(json.dumps(out))


def ids_exact(st, label, set_name):
    """A2-3: an arm is complete only if its answers' ids are exactly the set's ids, each once"""
    p = os.path.join(arm_dir(st, label), set_name, "responses.jsonl")
    if not os.path.exists(p):
        return False
    got = sorted(r["id"] for r in devstats.load_jsonl(p))
    return got == sorted(set_rows(st, set_name)[0])


def _finish(st, now):
    step = st["queue"].pop(0)
    st["log"].append({"utc": now_utc(now), "finished": step.get("label") or step["type"],
                      "seconds": round(now - step.get("_started", now))})


def fingerprint_key(p):
    """the fingerprint's logprobs as canonical JSON; None when the file, or a non-empty logprobs field, is missing (B8-2:
    a missing field once gave the string "null")"""
    try:
        lp = load(p).get("logprobs")
    except (OSError, ValueError, AttributeError):
        return None
    return json.dumps(lp, sort_keys=True) if lp else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["init", "next", "report", "deadline", "check-manifest", "fund", "assert-sampling"])
    ap.add_argument("--manifest")
    ap.add_argument("--state")
    ap.add_argument("--price", type=float)
    ap.add_argument("--start", type=float)
    ap.add_argument("--cap", type=float)
    ap.add_argument("--repo")
    ap.add_argument("--results")
    ap.add_argument("--stop-file")
    ap.add_argument("--now", type=float)
    ap.add_argument("--label")
    ap.add_argument("--event")
    ap.add_argument("--serve-s", type=float)
    ap.add_argument("--build-s", type=float)
    ap.add_argument("--rc", type=int)
    ap.add_argument("--settings")
    ap.add_argument("--sampling")
    a = ap.parse_args()
    now = a.now if a.now is not None else time.time()
    if a.cmd == "assert-sampling":
        ok, why = assert_sampling(a.settings, a.sampling)
        print(json.dumps({"declared": ok, "why": why}))
        sys.exit(0 if ok else 1)
    if a.cmd == "fund":
        import tempfile
        td = tempfile.mkdtemp()
        try:
            st = init(a.manifest, os.path.join(td, "s.json"), a.price, 0.0, a.repo, td)
            print(json.dumps(st["funding"]))
        except SystemExit as e:
            print(str(e))
            sys.exit(1)
        return
    if a.cmd == "deadline":
        print(int(deadline(a.price, a.start, a.cap)))
    elif a.cmd == "check-manifest":
        bad = check_manifest(load(a.manifest))
        print(json.dumps({"valid": not bad, "problems": bad}))
        sys.exit(1 if bad else 0)
    elif a.cmd == "init":
        st = init(a.manifest, a.state, a.price, a.start, a.repo, a.results, a.cap)
        if a.stop_file:
            st["stop_file"] = a.stop_file
            save(a.state, st)
        print(json.dumps({k: st[k] for k in ("kind", "deadline", "self_delete_at", "cap_usd", "price")}))
    elif a.cmd == "next":
        print(json.dumps(next_action(a.state, now)))
    elif a.cmd == "report":
        report(a.state, a.label, a.event, now, a.serve_s, a.build_s, a.rc)


if __name__ == "__main__":
    main()
