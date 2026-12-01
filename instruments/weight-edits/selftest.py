#!/usr/bin/env python3
"""selftest.py: every offline check of the weight-edits lane's code, on planted data, in a temporary folder that is
deleted at the end. Python standard library only (plus `node`; plus torch + safetensors for `p2 --backend torch` on the
pod). Nothing here reads a test set: the sealed path is checked with in-memory salts only, and no file it writes is a
set.

  rule    answer_rule.py / answer_rule.js: their planted controls (G0's additions); --slow adds the 10 s timeout case
  draw    draw_sets.py: Stage 3's draw-490 redrawn from E1-E4 byte for byte; the public dev draw redrawn byte for byte;
          the sealed draws in memory (fixed throwaway salts): deterministic, disjoint from draw-490, dev and each other,
          the in-memory bundle round trip, and the redraw used by --check
  p2      apply_family.py and verify_family_torch.py on a synthetic shard 11 (the real names, dtypes and shapes from
          Stage 1's header; planted values): five planted candidates built and verified, the desk's expectation equal to
          the applier's record, the effect and bytes keys of equivalent specs equal, a no-op refused, and planted
          tampers refused (a byte outside the ranges, a byte inside, an undeclared tensor, the wrong value, a
          double-rounded float32 path, a base byte against the pins)
  real    the applier and the reader on the REAL base bytes of the 305 F0 tensors (range-read; skipped if absent):
          R0 against Stage 1's spec tensor by tensor, and one move of every kind on ALL
  plan    plan.py's planner on fake clocks: deadlines, projections, the kinds' shapes, R0 first, FINALISTS order,
          funding, once-means-once, the stops (server, two P2/K6), the confirmation choice, a self round's expansion
  packet  packet.py: a dev packet (and its guard), the self prompt with a stand-in counter (truncation from the highest
          k, excerpts by draw key), and admission (refusals, duplicates by effect key, slots by sample then list order)
  self    self_propose.py against a stub completions server (seeds, sampling, the prompt before any request, the
          second batch, duplicates, bytes keys from a shard), then plan.py's expansion of the round into arms
  record  record.py on planted test arms: a passing finalist, the red-team's A1-3 REFUSED game (must not pass), a
          REFUTED one, a drifting one, W-c2's harm test, the declared-settings check (P4), G2 against stats3.js
usage: python3 selftest.py [all|rule|draw|p2|real|plan|packet|record|self] [--backend pure|torch] [--slow]
       python3 selftest.py code-list      writes corpus/weight-edits/CODE.sha256 (the files the pod fetches and checks)
MIT"""
import hashlib
import json
import os
import random
import shutil
import struct
import subprocess
import sys
import tempfile
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import family  # noqa: E402
import apply_family  # noqa: E402
import devstats  # noqa: E402

PY = sys.executable
STAGE1_HEADER = apply_family.STAGE1_HEADER


def run(args, **kw):
    return subprocess.run(args, capture_output=True, text=True, **kw)


# ---------------------------------------------------------------- rule
def t_rule(slow):
    r1 = run([PY, "-I", "-B", os.path.join(HERE, "answer_rule.py"), "--selftest"] + ([] if slow else ["--fast"]))
    r2 = run(["node", os.path.join(HERE, "answer_rule.js"), "--selftest"] + ([] if slow else ["--fast"]))
    out = {"answer_rule_py": r1.returncode == 0, "answer_rule_js": r2.returncode == 0}
    out["passed"] = all(out.values())
    return out


# ---------------------------------------------------------------- draw
def t_draw():
    import draw_sets as D
    out = {}
    out["stage3_redrawn"] = run([PY, "-I", "-B", os.path.join(HERE, "draw_sets.py"), "--check", "stage3"]).returncode == 0
    out["dev_redrawn"] = run([PY, "-I", "-B", os.path.join(HERE, "draw_sets.py"), "--check", "dev"]).returncode == 0
    s1, s2 = bytes(range(32)), bytes(range(32, 64))          # throwaway salts, in memory only
    a = D.sealed_draw(D.POOL, D.MATH500, s1, s2)
    b = D.sealed_draw(D.POOL, D.MATH500, s1, s2)
    out["sealed_deterministic"] = all(a[k][2] == b[k][2] for k in a)
    ids = {k: {r["id"] for r in a[k][1]} for k in a}
    dev = {json.loads(l)["id"] for f in ("dev-A", "dev-B") for l in open(os.path.join(D.OUT, f + ".jsonl"))}
    s3 = {json.loads(l)["id"] for l in open(D.DRAW490)}
    out["sealed_disjoint"] = (not ids["test-1"] & ids["test-2"] and not (ids["test-1"] | ids["test-2"]) & (dev | s3)
                              and len(ids["test-1"]) == len(ids["test-2"]) == 1000)
    r1, b1 = D.redraw_test("test-1", s1.hex(), None, D.POOL, D.MATH500)
    r2, b2 = D.redraw_test("test-2", s2.hex(), s1.hex(), D.POOL, D.MATH500)
    out["redraw_equals_draw"] = b1 == a["test-1"][2] and b2 == a["test-2"][2]
    mem = {"test-1.jsonl": a["test-1"][2].encode(), "S1.hex": (s1.hex() + "\n").encode()}
    out["bundle_round_trip"] = D.unbundle(D.bundle(mem)) == mem and D.bundle(mem) == D.bundle(dict(mem))
    out["gen_file_has_no_answers"] = all(set(json.loads(l)) == {"id", "problem", "seed"}
                                         for l in D.gen_body(a["test-1"][1]).splitlines())
    out["e5_bound_exceeds_on_long"] = D.e5("x" * 3000) and not D.e5("What is 1+1?")
    del a, b, r1, r2, b1, b2, mem
    out.update(unseal_dry_run(D))
    out["passed"] = all(out.values())
    return out


def unseal_dry_run(D):
    """B3-1, B3-3 on a dry run (random throwaway salts and passphrase, a folder outside the repository, deleted): no
    plaintext is written before every prerequisite and the redraw pass; each unlock writes its prompts and a receipt"""
    import argparse
    out = {}
    td = tempfile.mkdtemp(prefix="we-unseal-")
    os.environ["WE_DRYRUN_PASS"] = "throwaway " + os.urandom(8).hex()
    ns = lambda **kw: argparse.Namespace(**dict(dict(pool=D.POOL, math500=D.MATH500, out_dir=td,         # noqa: E731
                                                     dry_run_pass_env="WE_DRYRUN_PASS", test=None, test_record=None), **kw))
    try:
        import contextlib
        import io
        with contextlib.redirect_stdout(io.StringIO()):
            sealed = D.seal_cmd(ns()) == 0
            files0 = sorted(os.listdir(td))
            early = D.unseal_cmd(ns(test="test-1"))                    # no FINALISTS.json yet
            f = os.path.join(td, "FINALISTS.json")
            json.dump({"finalists": []}, open(f, "w"))
            open(f + ".ots", "w").write("planted\n")
            files1 = sorted(os.listdir(td))
            t2_first = D.unseal_cmd(ns(test="test-2"))                 # test-1's rows not recorded
            ok1 = D.unseal_cmd(ns(test="test-1"))
            files2 = sorted(os.listdir(td))
            json.dump({"finalists_sha256": hashlib.sha256(open(f, "rb").read()).hexdigest(), "session_3_qualifies": {}},
                      open(os.path.join(td, "weight-edits-test.json"), "w"))
            os.rename(os.path.join(td, "S1.hex"), os.path.join(td, "S1.hex.away"))
            files3 = sorted(os.listdir(td))
            no_s1 = D.unseal_cmd(ns(test="test-2"))                    # S1 missing: refused before any write
            files4 = sorted(os.listdir(td))
            os.rename(os.path.join(td, "S1.hex.away"), os.path.join(td, "S1.hex"))
            ok2 = D.unseal_cmd(ns(test="test-2"))
        out["B3_1_no_plaintext_before_prerequisites"] = sealed and isinstance(early, str) and set(files1) == set(files0) | {
            "FINALISTS.json", "FINALISTS.json.ots"} and isinstance(t2_first, str) and isinstance(no_s1, str) and files4 == files3
        rec = json.load(open(os.path.join(td, "test-1-unlock.json"))) if os.path.exists(os.path.join(td, "test-1-unlock.json")) else {}
        pr = [json.loads(l) for l in open(os.path.join(td, "test-1-prompts.jsonl"))] if ok1 == 0 else []
        out["B3_3_prompts_and_receipt_per_set"] = ok1 == 0 and ok2 == 0 and {"test-1-prompts.jsonl", "test-1-unlock.json",
                                                                             "test-2-prompts.jsonl", "test-2-unlock.json"} <= set(os.listdir(td)) \
            and len(pr) == 1000 and set(pr[0]) == {"id", "prompt", "seed"} and \
            rec.get("files", {}).get("test-1-prompts.jsonl") == hashlib.sha256(open(os.path.join(td, "test-1-prompts.jsonl"), "rb").read()).hexdigest() \
            and set(files2) - set(files1) == {"test-1.jsonl", "S1.hex", "test-1-gen.jsonl", "test-1-prompts.jsonl", "test-1-unlock.json"}
    finally:
        os.environ.pop("WE_DRYRUN_PASS", None)
        shutil.rmtree(td, ignore_errors=True)
    return out


# ---------------------------------------------------------------- p2: synthetic shard 11
def bf16_bits(f):
    u = struct.unpack("<I", struct.pack("<f", f))[0]
    return ((u + 0x7FFF + ((u >> 16) & 1)) >> 16) & 0xFFFF


def make_shard(path, rnd, plant=None):
    """a safetensors file holding every F0 tensor (Stage 1's names, dtypes, shapes) and two filler matrices; values
    planted: BF16 gains near 0 (Gemma style), some -1 (fixed points), dt_bias ~ N(0,1), A_log ~ U(0,3), norms ~ 1"""
    h = json.load(open(STAGE1_HEADER))
    f0 = {n for n, *_ in apply_family.all_f0_touched()}
    names = sorted(n for n in h if n != "__metadata__" and n in f0)
    tensors = [("model.language_model.layers.3.mlp.down_proj.weight", "BF16", [8, 16]),
               ("model.language_model.layers.7.self_attn.o_proj.weight", "BF16", [4, 8])]
    tensors += [(n, h[n]["dtype"], h[n]["shape"]) for n in names]
    tensors.sort()
    data, meta = bytearray(), {}
    for n, dt, shape in tensors:
        cnt = 1
        for d in shape:
            cnt *= d
        vals = []
        for i in range(cnt):
            if "A_log" in n:
                v = rnd.uniform(0.1, 3)
            elif "dt_bias" in n:
                v = rnd.gauss(0, 1) or 0.5
            elif "linear_attn.norm" in n:
                v = rnd.uniform(0.5, 1.5)
            else:
                v = rnd.gauss(0, 0.2) if i % 97 else -1.0
            vals.append(v)
        if plant and n in plant:
            vals[:len(plant[n])] = plant[n]
        if dt == "BF16":
            b = struct.pack("<%dH" % cnt, *(bf16_bits(v) for v in vals))
        else:
            b = struct.pack("<%df" % cnt, *vals)
        meta[n] = {"dtype": dt, "shape": shape, "data_offsets": [len(data), len(data) + len(b)]}
        data += b
    hb = json.dumps(meta, separators=(",", ":")).encode()
    hb += b" " * ((8 - len(hb) % 8) % 8)
    with open(path, "wb") as f:
        f.write(len(hb).to_bytes(8, "little") + hb + bytes(data))
    return meta, 8 + len(hb)


def cand(terms):
    return {"family": "F0", "model": family.MODEL, "id": "planted", "proposer": "selftest", "terms": terms}


def double_rounding_values(s, n=6):
    """BF16 x where rounding s(1+x)-1 through a float32 path first differs from the exact rounding (both normal):
    an exhaustive scan of the bit patterns in order (for 21/20 there are 648 such patterns, all of magnitude ~2^19
    and above, so no real norm gain is near them; the reader must still refuse them)"""
    out = []
    for b in range(0x0080, 0x7F80):
        for bits in (b, b | 0x8000):
            x = struct.unpack("<f", struct.pack("<I", bits << 16))[0]
            try:
                exact = family.rne(s * (1 + Fraction(x)) - 1, "BF16")
            except family.Refused:
                continue
            f32 = struct.unpack("<f", struct.pack("<f", float(s) * (1 + x) - 1))[0]
            if f32 != 0 and bf16_bits(f32) != exact:
                out.append(x)
                if len(out) == n:
                    return out
    return out


def t_p2(backend):
    import verify_family_torch as V
    be = V.TorchBackend() if backend == "torch" else V.PureBackend()
    out = {"backend": be.name}
    td = tempfile.mkdtemp(prefix="we-p2-")
    try:
        S = family.SHARD
        base = os.path.join(td, "base")
        os.makedirs(base)
        dr = double_rounding_values(Fraction(21, 20))
        plant = {"model.language_model.layers.0.linear_attn.dt_bias": [1048576.0] * 48,
                 "model.language_model.layers.5.input_layernorm.weight": dr}
        make_shard(os.path.join(base, S), random.Random(20261201), plant)
        for f in ("config.json", "tokenizer.json"):
            open(os.path.join(base, f), "w").write('{"planted": true}\n')
        hp, ds = apply_family.header_file_for(os.path.join(base, S), None, td)
        rd = apply_family.shard_reader(os.path.join(base, S))
        pins = {t["name"]: {"sha256_base": t["sha256_base"], "first_byte": t["first_byte"]}
                for t in apply_family.edited(cand([{"op": "dt_shift", "group": "ALL", "value": "1/8"}]), rd, hp, ds)["per_tensor"]}
        planted = {
            "R0": [{"op": "dt_shift", "group": "ALL", "value": "1/2"}],
            "gemma": [{"op": "gain_scale", "target": "input_layernorm", "group": "L5", "value": "21/20"},
                      {"op": "gain_scale", "target": "input_layernorm", "group": "Q2", "value": "21/20"}],
            "plain_norm": [{"op": "gain_scale", "target": "linear_attn.norm", "group": "H1", "value": "9/10"}],
            "alog": [{"op": "alog_shift", "group": "L6", "value": "-3/8"}],
            "multi": [{"op": "dt_shift", "group": "Q4", "value": "1/8"},
                      {"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": "11/10"},
                      {"op": "gain_scale", "target": "self_attn.k_norm", "group": "H2", "value": "49/50"}]}
        res = {}
        for name, terms in planted.items():
            c = cand(terms)
            cp = os.path.join(td, name + ".json")
            json.dump(c, open(cp, "w"))
            ed = os.path.join(td, "ed-" + name)
            rec = apply_family.build(c, base, ed, None, pins if name == "R0" else None)
            exp = apply_family.edited(c, rd, hp, ds)
            v = V.verify(base, ed, c, be)
            res[name] = {"verify_passed": v["passed"],
                         "desk_equals_applier": [t["sha256_edited"] for t in exp["per_tensor"]] ==
                         [t["sha256_edited"] for t in rec["per_tensor"]] and exp["bytes_key"] == rec["bytes_key"],
                         "reader_equals_applier": {t["name"]: t["sha256_edited"] for t in rec["per_tensor"]} ==
                         {n: t["sha256_edited"] for n, t in v["per_tensor"].items()}}
        out["planted"] = res
        # tampers on the gemma candidate's checkpoint
        c = cand(planted["gemma"])
        ed = os.path.join(td, "ed-gemma")
        sp = os.path.join(ed, S)
        meta = json.loads(open(sp, "rb").read()[8:ds].decode())
        orig = open(sp, "rb").read()

        def tamper(pos):
            b = bytearray(orig)
            b[pos] ^= 1
            open(sp, "wb").write(bytes(b))
            r = V.verify(base, ed, c, be)
            open(sp, "wb").write(orig)
            return r
        mlp = meta["model.language_model.layers.3.mlp.down_proj.weight"]["data_offsets"][0] + ds
        inside = meta["model.language_model.layers.5.input_layernorm.weight"]["data_offsets"][0] + ds + 21
        undecl = meta["model.language_model.layers.9.post_attention_layernorm.weight"]["data_offsets"][0] + ds + 1
        hdr = 20
        t = {}
        r = tamper(mlp)
        t["T1_byte_outside_ranges"] = not r["passed"] and not r["checks"]["R4_bytes_differ_only_inside_declared_ranges"]
        r = tamper(inside)
        t["T2_byte_inside_a_declared_tensor"] = not r["passed"] and not r["checks"]["R3_every_entry_is_the_declared_operation"]
        r = tamper(undecl)
        t["T3_undeclared_tensor"] = not r["passed"] and not r["checks"]["R2_only_declared_differ"]
        try:
            r = tamper(hdr)
            t["T4_header_byte"] = not r["passed"]
        except Exception:  # noqa: BLE001  a broken header refuses by raising
            t["T4_header_byte"] = True
        # T5: the wrong value: built with 19/20, verified as the declared 21/20
        wrong = cand([{"op": "gain_scale", "target": "input_layernorm", "group": "L5", "value": "19/20"},
                      {"op": "gain_scale", "target": "input_layernorm", "group": "Q2", "value": "21/20"}])
        apply_family.build(wrong, base, os.path.join(td, "ed-wrong"), None, None)
        t["T5_wrong_value"] = not V.verify(base, os.path.join(td, "ed-wrong"), c, be)["passed"]
        # T6: a float32 double-rounding path on L5 (the planted values differ from the exact rounding)
        bad = bytearray(orig)
        s0 = meta["model.language_model.layers.5.input_layernorm.weight"]["data_offsets"][0] + ds
        base_raw = open(os.path.join(base, S), "rb").read()
        for i, x in enumerate(dr):
            f32 = struct.unpack("<f", struct.pack("<f", 1.05 * (1 + x) - 1))[0]
            bad[s0 + 2 * i:s0 + 2 * i + 2] = struct.pack("<H", bf16_bits(f32))
        open(sp, "wb").write(bytes(bad))
        r = V.verify(base, ed, c, be)
        open(sp, "wb").write(orig)
        t["T6_float32_double_rounding"] = not r["passed"] and r["per_tensor"]["model.language_model.layers.5.input_layernorm.weight"]["bad"] >= len(dr)
        t["T6_planted_values"] = len(dr)
        # T7: a base byte against the pins
        b2 = os.path.join(td, "base2")
        shutil.copytree(base, b2)
        bb = bytearray(base_raw)
        p0 = pins["model.language_model.layers.10.linear_attn.dt_bias"]["first_byte"]
        bb[p0] ^= 1
        open(os.path.join(b2, S), "wb").write(bytes(bb))
        try:
            apply_family.build(cand(planted["R0"]), b2, os.path.join(td, "ed-pins"), None, pins)
            t["T7_base_against_pins"] = False
        except apply_family.Refused:
            t["T7_base_against_pins"] = not os.path.exists(os.path.join(td, "ed-pins"))
        # no-op: +1/8 on layer 0's dt_bias, planted at 2^20 (bf16 spacing 2^13)
        try:
            apply_family.build(cand([{"op": "dt_shift", "group": "L0", "value": "1/8"}]), base, os.path.join(td, "ed-noop"), None, None)
            t["T8_noop_refused"] = False
        except apply_family.Refused as e:
            t["T8_noop_refused"] = str(e).startswith("a no-op")
        out["tampers"] = t
        # round 2: B7-1 (the candidate's text is read strictly by the applier and the reader), B7-2 (a saturated
        # overflow fails the reader), B7-3 (the minimum-normal tie: both implementations give 2^-126)
        r2 = {}
        dup = os.path.join(td, "dup.json")
        open(dup, "w").write('{"family": "BAD", "family": "F0", "model": %s, "id": "x", "proposer": "x", "terms": '
                             '[{"op": "dt_shift", "group": "ALL", "value": "1/2"}]}' % json.dumps(family.MODEL))
        k = run([PY, "-I", "-B", os.path.join(HERE, "apply_family.py"), "keys", "--cand", dup])
        vr = run([PY, "-I", "-B", os.path.join(HERE, "verify_family_torch.py"), base, os.path.join(td, "ed-R0"), dup,
                  os.path.join(td, "vr.json"), "--backend", "pure"])
        r2["B7_1_duplicated_key_refused"] = k.returncode == 2 and "duplicated key" in k.stdout and vr.returncode == 1 and \
            "duplicated key" in json.load(open(os.path.join(td, "vr.json"))).get("error", "")

        class Stub(V.PureBackend):
            def __init__(self, dt):
                self.dt = dt

            def entries(self, f, name):
                return list(f), self.values_of_bits(list(f), self.dt)
        top = V.check_tensor(Stub("BF16"), [0x7F7E], [0x7F7F], "n", "BF16", "scale_one_plus_w", Fraction(11, 10))
        try:
            family.edit_bytes(struct.pack("<H", 0x7F7E), "BF16", "scale", "gemma", Fraction(11, 10))
            app_top = False
        except family.Refused:
            app_top = True
        ok_one = family.rne(Fraction(11, 10) * 2 - 1, "BF16")
        fine = V.check_tensor(Stub("BF16"), [0x3F80], [ok_one], "n", "BF16", "scale_one_plus_w", Fraction(11, 10))
        r2["B7_2_saturated_overflow_fails_the_reader"] = top["bad"] == 1 and app_top and fine["bad"] == 0
        y = struct.unpack("<I", family.edit_bytes(struct.pack("<I", 0x008E38E3), "F32", "scale", "plain", Fraction(9, 10)))[0]
        rd_ok = V.check_tensor(Stub("F32"), [0x008E38E3], [0x00800000], "n", "F32", "scale_w", Fraction(9, 10))["bad"] == 0
        below = V.check_tensor(Stub("F32"), [0x008E38E2], [0x00800000], "n", "F32", "scale_w", Fraction(9, 10))["bad"] == 1
        try:
            family.edit_bytes(struct.pack("<I", 0x008E38E2), "F32", "scale", "plain", Fraction(9, 10))
            app_below = False
        except family.Refused:
            app_below = True
        r2["B7_3_minimum_normal_tie_agrees"] = y == 0x00800000 and rd_ok and below and app_below
        out["round2"] = r2
        # equivalent specs: one effect key and one bytes key, three identities
        specs = [[{"op": "dt_shift", "group": "ALL", "value": "1/2"}],
                 [{"op": "dt_shift", "group": "H1", "value": "1/2"}, {"op": "dt_shift", "group": "H2", "value": "0.5"}],
                 [{"op": "dt_shift", "group": "Q%d" % q, "value": "1/2"} for q in (1, 2, 3, 4)]]
        ks = [apply_family.edited(cand(sp_), rd, hp, ds) for sp_ in specs]
        out["equivalent_specs"] = {"identities_distinct": len({k["identity"] for k in ks}) == 3,
                                   "effect_keys_equal": len({k["effect_key"] for k in ks}) == 1,
                                   "bytes_keys_equal": len({k["bytes_key"] for k in ks}) == 1}
    finally:
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = (all(all(v.values()) for v in out["planted"].values()) and all(v is True or isinstance(v, int) and v > 0
                     for v in out["tampers"].values()) and all(out["equivalent_specs"].values()) and all(out["round2"].values()))
    return out


# ---------------------------------------------------------------- plan
def fake_responses(path, rows, correct_ids, tokens=1000, finish="stop"):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        for r in rows:
            ans = r["answer"] if r["id"] in correct_ids else "123456789"
            f.write(json.dumps({"id": r["id"], "seed": r["seed"], "finish": finish, "tokens": tokens, "prompt_tokens": 100,
                                "text": "think</think>so \\boxed{%s}" % ans}) + "\n")


def sha_of(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def dev_sets_pinned():
    """the dev sets as a manifest names them: file and the sha256 dev.json pins (B3-2)"""
    d = json.load(open(os.path.join(ROOT, "corpus", "weight-edits", "dev.json")))
    return {s: {"file": "corpus/weight-edits/%s.jsonl" % s, "sha256": d["sets"][s]["file_sha256"]} for s in ("dev-A", "dev-B")}


def inputs_for(m, pins):
    """a manifest's inputs: its pins and every candidate file its steps name (B3-2)"""
    c = sorted({st["candidate"] for st in m["steps"] if st.get("weights") == "candidate"})
    return [{"path": x, "sha256": "x"} for x in pins + c]


def fake_meta(d, n, wall, complete=True):
    json.dump({"complete": complete, "answers": n, "gen_wall_s": wall, "t_start": 0}, open(os.path.join(d, "meta.json"), "w"))


def t_plan():
    import plan as P
    out = {}
    td = tempfile.mkdtemp(prefix="we-plan-")
    try:
        sets = dev_sets_pinned()
        idsA, rowsA = devstats.load_set(os.path.join(ROOT, sets["dev-A"]["file"]))
        CP = "corpus/weight-edits/candidates/"
        r0 = {"type": "arm", "label": "R0", "weights": "candidate", "candidate": CP + "r0.json",
              "identity": "11b6c22f" + "0" * 56, "sets": ["dev-A"], "settings": "S32", "arm_of": "agent"}
        base = {"type": "arm", "label": "base", "weights": "base", "sets": ["dev-A", "dev-B"], "settings": "S32"}
        m1a = {"kind": "1a", "cap_usd": 32, "sets": sets, "steps": [base, r0] + [
            dict(r0, label="c%d" % i, identity="%064x" % i, candidate=CP + "c%d.json" % i) for i in range(1, 6)]}
        m1a["inputs"] = inputs_for(m1a, ["corpus/weight-edits/dev.json"])
        out["1a_valid"] = P.check_manifest(m1a) == []
        out["1a_R0_must_be_first"] = P.check_manifest(dict(m1a, steps=[base] + m1a["steps"][2:] + [r0])) != []
        out["1a_cap_6"] = P.check_manifest(dict(m1a, steps=m1a["steps"] + [dict(r0, label="c9", identity="9" * 64)])) != []
        # session 2 in a planted repository: test-1's generation file pinned by SEALED.json, FINALISTS.json, CODE.sha256
        fin = ["%064x" % 7, "%064x" % 8]
        repo2 = os.path.join(td, "repo2")
        os.makedirs(os.path.join(repo2, "corpus", "weight-edits"))
        gen = os.path.join(repo2, "corpus", "weight-edits", "test-1-gen.jsonl")
        shutil.copy(os.path.join(ROOT, sets["dev-A"]["file"]), gen)
        open(os.path.join(repo2, "corpus", "weight-edits", "CODE.sha256"), "w").write("x\n")
        json.dump({"packages": {"test-1": {"gen_file_sha256": sha_of(gen)}}},
                  open(os.path.join(repo2, "corpus", "weight-edits", "SEALED.json"), "w"))
        json.dump({"finalists": [{"label": "f%d" % i, "arm": "agent", "identity": fin[i], "looks": ["W1"]} for i in range(2)],
                   "code_list_sha256": sha_of(os.path.join(repo2, "corpus", "weight-edits", "CODE.sha256"))},
                  open(os.path.join(repo2, "corpus", "weight-edits", "FINALISTS.json"), "w"))
        m2 = {"kind": "2", "cap_usd": 92, "sets": {"test-1": {"file": "corpus/weight-edits/test-1-gen.jsonl", "sha256": sha_of(gen)}},
              "finalists_order": fin, "steps": [dict(base, sets=["test-1"], settings="S82")] + [
                  {"type": "arm", "label": "f%d" % i, "weights": "candidate", "candidate": CP + "f%d.json" % i, "identity": fin[i],
                   "sets": ["test-1"], "settings": "S82", "arm_of": "agent"} for i in range(2)]}
        m2["inputs"] = inputs_for(m2, ["corpus/weight-edits/SEALED.json", "corpus/weight-edits/FINALISTS.json"])
        out["2_valid"] = P.check_manifest(m2) == [] and P.pinned_problems(m2, repo2) == []
        out["2_order_from_FINALISTS"] = P.check_manifest(dict(m2, steps=[m2["steps"][0], m2["steps"][2], m2["steps"][1]])) != []
        out["2_once_means_once"] = P.check_manifest(dict(m2, started=[{"identity": fin[0], "set": "test-1"}])) != []
        mp = os.path.join(td, "m2.json")
        json.dump(dict(m2, cap_usd=5), open(mp, "w"))
        try:
            P.init(mp, os.path.join(td, "s2.json"), 5.29, 0.0, repo2, td)
            out["2_refused_unfunded"] = False
        except SystemExit as e:
            out["2_refused_unfunded"] = "not funded" in str(e)
        # B2-4: a second base, a duplicated finalist, an order other than FINALISTS.json's, a started arm on the set
        second_base = dict(m2, steps=m2["steps"] + [dict(m2["steps"][0], label="base2")])
        dup_fin = dict(m2, steps=m2["steps"][:2] + [dict(m2["steps"][1], label="f9")], finalists_order=[fin[0], fin[0]])
        out["B2_4_one_base_distinct_finalists_order"] = P.check_manifest(second_base) != [] and \
            P.check_manifest(dup_fin) != [] and P.pinned_problems(dict(m2, finalists_order=fin[::-1]), repo2) != [] and \
            P.check_manifest(dict(m2, started=[{"identity": "%064x" % 99, "set": "test-1"}])) != []
        # B3-2: a gold-bearing or foreign file never reaches a pod; set sha256s against their pins
        gold = dict(m2, sets={"test-1": {"file": "corpus/weight-edits/test-1.jsonl", "sha256": "x"}})
        m3 = {"kind": "3", "cap_usd": 60, "sets": {"test-2": {"file": "corpus/weight-edits/test-2-gen.jsonl", "sha256": "x"},
                                                   "math500": {"file": "corpus/weight-edits/math500-423.jsonl", "sha256": "x"}},
              "finalists_order": fin[:1], "steps": [dict(base, sets=["test-2", "math500"], settings="S82")]}
        foreign = dict(m1a, inputs=m1a["inputs"] + [{"path": "corpus/wsp/.cache/math500/test.jsonl", "sha256": "x"}])
        wrong_sha = dict(m1a, sets=dict(sets, **{"dev-A": dict(sets["dev-A"], sha256="0" * 64)}))
        out["B3_2_inventory_and_pins"] = P.check_manifest(gold) != [] and \
            any("gold-free" in x for x in P.check_manifest(m3)) and P.check_manifest(foreign) != [] and \
            P.pinned_problems(wrong_sha, ROOT) != [] and P.pinned_problems(m1a, ROOT) == [] and \
            any("after the freeze" in x for x in P.pinned_problems(m1a, repo2))
        out["S82_max_model_len"] = P.SETTINGS["S82"]["max_model_len"] == 83968
        out["deadline_rule"] = P.deadline(5.29, 1000.0, 32) == 1000.0 + 32 / 5.29 * 3600 - 900
        # --- a 1a session on a fake clock: the base, R0 and 5 candidates; c2 fails P2, c3 overruns, c5 does not fit
        res = os.path.join(td, "results")
        os.makedirs(res)
        mp = os.path.join(td, "m1a.json")
        json.dump(m1a, open(mp, "w"))
        sp = os.path.join(td, "s.json")
        start = 1_000_000.0
        P.init(mp, sp, 5.29, start, ROOT, res)
        st = json.load(open(sp))
        now = start + 1800
        log = []
        dl = st["deadline"]
        while True:
            a = P.next_action(sp, now)
            if a["do"] == "done":
                break
            lab = a["label"]
            log.append(lab)
            d = os.path.join(res, "arms", lab)
            if a["weights"] == "candidate":
                if lab == "c2":
                    P.report(sp, lab, "p2_failed", now)
                    continue
                os.makedirs(os.path.join(d, "p2"), exist_ok=True)
                json.dump({"identity": a.get("identity") or lab, "effect_key": "e" + lab, "bytes_key": "b" + lab,
                           "edited_shard": {"sha256": "s" + lab}}, open(os.path.join(d, "p2", "apply.json"), "w"))
                P.report(sp, lab, "built", now, build_s=60)
            P.report(sp, lab, "server_up", now, serve_s=120)
            fp = a["fingerprint"]
            os.makedirs(os.path.dirname(fp), exist_ok=True)
            json.dump({"logprobs": {"x": lab if a["weights"] == "candidate" else "base"}}, open(fp, "w"))
            P.report(sp, lab, "k6", now)
            n = 0
            for s in a["sets"]:
                ids, rows = devstats.load_set(s["file"])
                fake_responses(os.path.join(d, s["name"], "responses.jsonl"), [rows[i] for i in ids], set(ids[:150]),
                               tokens={"c3": 800, "c4": 900}.get(lab, 1000))
                fake_meta(os.path.join(d, s["name"]), len(ids), 2300.0 if lab != "base" else 3700.0)
                n += len(ids)
            now += a["projected_s"] if lab != "c3" else 6000          # c3 overruns: c5's projection no longer fits
            P.report(sp, lab, "arm_done", now, rc=0)
        st = json.load(open(sp))
        out["1a_order"] = log
        out["1a_c2_refused_P2"] = st["arms"]["c2"]["status"] == "refused_P2"
        out["1a_c5_not_run_on_resources"] = st["arms"].get("c5", {}).get("status") == "not_run"
        out["1a_measured_bulk"] = round(P.bulk(st, "S32"), 3)
        out["1a_no_arm_ends_after_deadline"] = now <= dl + 6000
        # the desk's dev record on this planted 1a run (COMPUTED rows; the agent ranking re-derived)
        import record as RC
        shutil.copy(sp, os.path.join(res, "_state.json"))       # on the pod the state lives in /results
        dv = RC.dev_record([res], os.path.join(td, "dev.json"))
        cands = dv["candidates"]
        out["dev_record_rows"] = sorted(cands) == ["R0", "c1", "c2", "c3", "c4", "c5"] and all(
            c["verdict"] == "COMPUTED" for c in cands.values()) and sorted(l for l, c in cands.items() if "dev-A" in c) == \
            ["R0", "c1", "c3", "c4"] and cands["c2"]["outcomes"]["c2"]["status"] == "refused_P2" and \
            cands["c5"]["outcomes"]["c5"]["status"] == "not_run"
        out["dev_record_ranking"] = dv["choices"]["agent"]["confirm_desk"] == ["R0", "c1", "c3"] and dv["G2"]["passed"]
        eff = dv["choices"]["efficiency"]
        # no P2 second reader, no seal in this planted run: no candidate is eligible (round 2: the efficiency pick needs
        # each dev-A arm's P2, K6 and seal rows); the eligible case is record.dev_efficiency_needs_integrity
        out["dev_record_efficiency_pick"] = eff["finalist"] is None and \
            {t["label"]: t["eligible"] for t in eff["table"]} == {"R0": False, "c1": False, "c3": False, "c4": False} and \
            cands["c3"]["dev-A"]["lengths"]["tokens"]["R"] == "4/5"
        out["_dev_debug"] = {"cands": sorted(cands), "choices": dv["choices"]["agent"]["confirm_desk"], "g2": dv["G2"],
                             "keys": {k: sorted(v) for k, v in cands.items()}}
        # once means once: a second 'next' on a finished queue does nothing; a re-queued arm with answers is refused
        st["queue"] = [dict(r0, _i=99)]
        st["stopped"] = None
        st["deadline"] = now + 10 ** 6
        json.dump(st, open(sp, "w"))
        P.next_action(sp, now)
        out["once_means_once"] = "once means once" in json.load(open(sp))["arms"]["R0"].get("why", "")
        # --- two P2 failures stop; a server failure stops at once
        json.dump(m1a, open(mp, "w"))
        sp2 = os.path.join(td, "s2b.json")
        res2 = os.path.join(td, "res2")
        os.makedirs(res2)
        P.init(mp, sp2, 5.29, start, ROOT, res2)
        a = P.next_action(sp2, start + 1800)
        P.report(sp2, "base", "server_failed", start + 1900)
        a2 = P.next_action(sp2, start + 2000)                   # one failure: that arm is not run, the next starts
        P.report(sp2, a2["label"], "server_failed", start + 2100)
        nxt = P.next_action(sp2, start + 2200)                  # two in a row: the session stops
        st2 = json.load(open(sp2))
        out["server_failure_twice_stops"] = a2["do"] == "arm" and a2["label"] == "R0" and nxt["do"] == "done" and \
            st2["stopped"] is not None and st2["arms"]["base"]["status"] == "server_failed" and \
            st2["arms"]["R0"]["status"] == "server_failed" and all(st2["arms"][k]["status"] == "not_run" for k in ("c1", "c5"))
        # --- 1b's confirmation: planted dev-A results pick the top 3 with delta_F >= 0
        sp3, res3 = os.path.join(td, "s3.json"), os.path.join(td, "res3")
        os.makedirs(res3)
        repo_runs = os.path.join(td, "repo")
        idsB, rowsB = devstats.load_set(os.path.join(ROOT, sets["dev-B"]["file"]))
        for lab, k in (("base", 150), ("a1", 160), ("a2", 140), ("a3", 170), ("a4", 165), ("a5", 155)):
            fake_responses(os.path.join(repo_runs, lab, "dev-A", "responses.jsonl"), [rowsA[i] for i in idsA], set(idsA[:k]))
        pool = [{"label": l, "candidate": "c/%s.json" % l, "identity": l, "devA": os.path.relpath(
            os.path.join(repo_runs, l, "dev-A", "responses.jsonl"), ROOT)} for l in ("a1", "a2", "a3", "a4", "a5")]
        m1b = {"kind": "1b", "cap_usd": 35, "sets": sets, "screened": [{"arm": "agent"}] * 6,
               "inputs": [{"path": "corpus/weight-edits/dev.json", "sha256": "x"}], "steps": [
            {"type": "fingerprint_base", "settings": "S32"},
            {"type": "confirm", "arm_of": "agent", "n": 3, "set": "dev-B", "settings": "S32",
             "base_devA": os.path.relpath(os.path.join(repo_runs, "base", "dev-A", "responses.jsonl"), ROOT), "pool": pool},
            dict(base, sets=["dev-B"], settings="S82")]}
        out["1b_valid"] = P.check_manifest(m1b) == []
        json.dump(m1b, open(mp, "w"))
        P.init(mp, sp3, 5.29, start, ROOT, res3)
        a = P.next_action(sp3, start + 1800)
        P.report(sp3, None, "server_up", start + 1900, serve_s=100)
        os.makedirs(os.path.dirname(a["fingerprint"]), exist_ok=True)
        json.dump({"logprobs": "base"}, open(a["fingerprint"], "w"))
        P.report(sp3, None, "k6", start + 1910)
        P.report(sp3, None, "fp_done", start + 1920)
        a = P.next_action(sp3, start + 1930)
        sel = json.load(open(os.path.join(res3, "_select-agent.json")))
        out["1b_confirm_top3"] = sel["chosen"] == ["a3", "a4", "a1"] and a["label"] == "a3-B"
        # B2-2: the planner's own 1b state, confirming 1a's screens, then the desk's dev record: a confirmation joins
        # its dev-A screen (one candidate with dev-A and dev-B), and becomes a finalist
        res1b, sp1b = os.path.join(td, "res1b"), os.path.join(td, "s1b.json")
        os.makedirs(res1b)
        rel = lambda lab: os.path.relpath(os.path.join(res, "arms", lab, "dev-A", "responses.jsonl"), ROOT)   # noqa: E731
        pool1a = [{"label": l, "candidate": CP + l + ".json", "identity": "id-" + l, "devA": rel(l)} for l in ("R0", "c1", "c3", "c4")]
        m1bx = {"kind": "1b", "cap_usd": 35, "sets": sets, "screened": [{"arm": "agent"}] * 6,
                "inputs": [{"path": "corpus/weight-edits/dev.json", "sha256": "x"}], "steps": [
                    {"type": "fingerprint_base", "settings": "S32"},
                    {"type": "confirm", "arm_of": "agent", "n": 3, "set": "dev-B", "settings": "S32", "base_devA": rel("base"),
                     "pool": pool1a},
                    dict(base, sets=["dev-B"], settings="S82")]}
        json.dump(m1bx, open(mp, "w"))
        P.init(mp, sp1b, 5.29, start, ROOT, res1b)
        t_ = start + 1800
        a = P.next_action(sp1b, t_)
        P.report(sp1b, None, "server_up", t_, serve_s=100)
        os.makedirs(os.path.dirname(a["fingerprint"]), exist_ok=True)
        json.dump({"logprobs": "base"}, open(a["fingerprint"], "w"))
        P.report(sp1b, None, "k6", t_)
        P.report(sp1b, None, "fp_done", t_)
        confirmed = []
        while True:
            a = P.next_action(sp1b, t_)
            if a["do"] == "done":
                break
            lab = a["label"]
            if lab == "base":           # the S82 calibration: not run here (the deadline), recorded not run
                st_ = json.load(open(sp1b))
                st_["deadline"] = t_
                json.dump(st_, open(sp1b, "w"))
                P.report(sp1b, lab, "server_failed", t_)
                continue
            confirmed.append(lab)
            d = os.path.join(res1b, "arms", lab)
            os.makedirs(os.path.join(d, "p2"), exist_ok=True)
            json.dump({"identity": a["identity"], "effect_key": "e" + lab, "bytes_key": "b" + lab, "edited_shard": {"sha256": "s"}},
                      open(os.path.join(d, "p2", "apply.json"), "w"))
            P.report(sp1b, lab, "built", t_, build_s=60)
            P.report(sp1b, lab, "server_up", t_, serve_s=120)
            json.dump({"logprobs": {"x": lab}}, open(a["fingerprint"], "w"))
            P.report(sp1b, lab, "k6", t_)
            fake_responses(os.path.join(d, "dev-B", "responses.jsonl"), [rowsB[i] for i in idsB], set(idsB[:170]))
            fake_meta(os.path.join(d, "dev-B"), len(idsB), 2300.0)
            t_ += 3000
            P.report(sp1b, lab, "arm_done", t_, rc=0)
        shutil.copy(sp1b, os.path.join(res1b, "_state.json"))
        dvx = RC.dev_record([res1b, res], os.path.join(td, "devx.json"))          # argv order must not matter (B2-3)
        cx = dvx["candidates"]
        out["B2_2_confirmation_joins_its_screen"] = confirmed == ["R0-B", "c1-B", "c3-B"] and \
            not any(l.endswith("-B") for l in cx) and all("dev-B" in cx[l] and "dev_A_plus_B_py_floor" in cx[l]
                                                          for l in ("R0", "c1", "c3")) and \
            dvx["choices"]["agent"]["finalists"] == ["R0", "c1", "c3"]
        # B8-2: a base whose re-fingerprint changes stops the session
        sp8 = os.path.join(td, "s8.json")
        res8 = os.path.join(td, "res8")
        os.makedirs(res8)
        P.init(mp, sp8, 5.29, start, ROOT, res8)
        st8 = json.load(open(sp8))
        st8["queue"].insert(1, {"type": "refingerprint_base", "settings": "S32", "_i": 98})
        json.dump(st8, open(sp8, "w"))
        for lp in ("base", "another"):
            a = P.next_action(sp8, start + 1800)
            P.report(sp8, None, "server_up", start + 1800, serve_s=100)
            os.makedirs(os.path.dirname(a["fingerprint"]), exist_ok=True)
            json.dump({"logprobs": lp}, open(a["fingerprint"], "w"))
            P.report(sp8, None, "k6", start + 1800)
            P.report(sp8, None, "fp_done", start + 1800)
        out["B8_2_base_fingerprint_change_stops"] = "changed" in (json.load(open(sp8))["stopped"] or "") and \
            P.next_action(sp8, start + 1900)["do"] == "done"
        # ties: the ranking and the finalist rule break ties by screening order (A2-4); an empty F gives delta_F = 0
        F_ = Fraction
        ch, _ = devstats.rank_confirm([{"label": "x", "order": 2, "delta": F_(1, 49), "delta_F": F_(0)},
                                       {"label": "y", "order": 1, "delta": F_(1, 49), "delta_F": F_(1, 10)},
                                       {"label": "z", "order": 0, "delta": F_(2, 49), "delta_F": F_(-1, 10)}], 1)
        fl = devstats.finalists([{"label": "p", "order": 5, "delta_B": F_(1, 245), "delta_AB": F_(3, 490)},
                                 {"label": "q", "order": 4, "delta_B": F_(2, 245), "delta_AB": F_(3, 490)}], 3)
        e = devstats.paired_finished({"i": {"verdict": "CORRECT", "finished": False}}, {"i": {"verdict": "WRONG", "finished": True}}, ["i"])
        out["ties_by_screening_order"] = ch == ["y"] and fl == ["q", "p"] and e["m"] == 0 and e["delta_F"] == 0
        # the A5-5 merge: the manifest's committed proposals enter the self round's duplicate list
        tsha = hashlib.sha256(__import__("packet").template().encode()).hexdigest()
        m1c = {"kind": "1c", "cap_usd": 28, "sets": sets, "inputs": [{"path": "corpus/weight-edits/dev.json", "sha256": "x"}],
               "proposals": [{"label": "agent-r2-1", "identity": "i" * 64, "effect_key": "e" * 64}],
               "screened": [{"label": "R0", "arm": "agent", "identity": "r" * 64, "effect_key": "f" * 64}],
               "steps": [{"type": "self_round", "round": "S1", "slots": 3, "settings": "S32", "base_devA": "x", "table": [],
                          "template_sha256": tsha},
                         {"type": "self_round", "round": "S2", "slots": 2, "settings": "S32", "base_devA": "x", "table": [],
                          "include_own": ["S1"], "template_sha256": tsha},
                         {"type": "self_confirm", "n": 1, "set": "dev-B", "settings": "S32", "base_devA": "x"}]}
        json.dump(m1c, open(mp, "w"))
        res4 = os.path.join(td, "res4")
        os.makedirs(res4)
        sp4 = os.path.join(td, "s4.json")
        P.init(mp, sp4, 5.29, start, ROOT, res4)
        a = P.next_action(sp4, start + 1800)
        seen = json.load(open(a["inputs"]))["seen"]
        out["A5_5_proposals_merged"] = {x.get("effect_key") for x in seen} >= {"e" * 64, "f" * 64} and \
            any(x.get("proposed_only") for x in seen)
        out["B5_1_rounds_pin_the_template"] = P.check_manifest(m1c) == [] and P.check_manifest(dict(m1c, steps=[
            dict(x, template_sha256=None) if x["type"] == "self_round" else x for x in m1c["steps"]])) != []
        # B6-3: 1b's dev-A capacity is what the agent arm has left of 10 (a 1a spill raises it)
        conf = [x for x in m1b["steps"] if x["type"] == "confirm"]
        five = [dict(r0, label="s%d" % i, identity="%064x" % (50 + i), candidate=CP + "s%d.json" % i) for i in range(5)]
        m1b5 = dict(m1b, steps=[m1b["steps"][0]] + five + conf + [m1b["steps"][-1]])
        m1b5["inputs"] = inputs_for(m1b5, ["corpus/weight-edits/dev.json"])
        out["B6_3_1b_capacity_from_the_cap"] = P.check_manifest(dict(m1b5, screened=[{"arm": "agent"}] * 5)) == [] and \
            P.check_manifest(dict(m1b5, screened=[{"arm": "agent"}] * 6)) != []
        # B6-1: a measured S82 tail is used; the 900 s reserve is counted once
        st6 = {"rates": {"S82": {"bulk": 9.0, "tail": 100.0}}, "measured": {"S82": [0.0, 0], "S32": [0.0, 0]}}
        out["B6_1_measured_tail_and_one_reserve"] = P.tail(st6, "S82") == 100.0 and P.bulk(st6, "S82") == 9.0 and \
            P.tail({"rates": {"S82": 9.2}}, "S82") == P.TAIL["S82"] and \
            P.funding({"queue": [], "deadline": 10000.0, "pod_start": 0.0})["projected_s"] == P.FIXED_S - P.RESERVE_S
        # B8-2: an empty fingerprint is none; a base whose re-fingerprint changes stops the session
        fpp = os.path.join(td, "fp-empty.json")
        json.dump({}, open(fpp, "w"))
        out["B8_2_empty_fingerprint_is_none"] = P.fingerprint_key(fpp) is None
        # A9-1: max_tokens is never changed per request: the assertion run.sh makes before any client
        out["assert_sampling"] = P.assert_sampling("S82", json.dumps(P.sampling("S82")))[0] and \
            not P.assert_sampling("S82", json.dumps(dict(P.sampling("S82"), max_tokens=32768)))[0] and \
            not P.assert_sampling("S32", json.dumps(P.sampling("S82")))[0]
    finally:
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = all(v for k, v in out.items() if k not in ("1a_order", "1a_measured_bulk", "_dev_debug"))
    if out["passed"]:
        out.pop("_dev_debug", None)
    return out


# ---------------------------------------------------------------- packet
def t_packet():
    import packet as K
    out = {}
    td = tempfile.mkdtemp(prefix="we-packet-")
    try:
        ids, rows = devstats.load_set(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"))
        runs = os.path.join(td, "corpus", "weight-edits", "runs", "1a", "arms")
        bp = os.path.join(runs, "base", "dev-A", "responses.jsonl")
        cp = os.path.join(runs, "R0", "dev-A", "responses.jsonl")
        os.makedirs(os.path.dirname(bp))
        os.makedirs(os.path.dirname(cp))
        with open(bp, "w") as f:
            for k, i in enumerate(ids):
                ans = rows[i]["answer"] if k % 3 else "123456789"
                f.write(json.dumps({"id": i, "finish": "stop" if k % 7 else "length", "tokens": 2000 + k,
                                    "text": ("long reasoning " * 200) + "</think>\\boxed{%s}" % ans}) + "\n")
        fake_responses(cp, [rows[i] for i in ids], set(ids[:200]))
        r0 = os.path.join(td, "r0.json")
        json.dump(cand([{"op": "dt_shift", "group": "ALL", "value": "1/2"}]), open(r0, "w"))
        p = K.dev_packet(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"), bp, cp, "R0", r0, False, guard_root=td)
        out["dev_packet"] = p["aggregates"]["n_paired"] == len(ids) and len(p["problems"]) == len(ids)
        try:
            K.dev_packet(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"), r0, cp, "x", None, False, guard_root=td)
            out["dev_packet_path_guard"] = False
        except SystemExit:
            out["dev_packet_path_guard"] = True
        open(os.path.join(td, "test-1.jsonl"), "w").write("{}\n")
        try:
            K.dev_packet(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"), bp, cp, "R0", r0, False, guard_root=td)
            out["dev_packet_test_file_guard"] = False
        except SystemExit:
            out["dev_packet_test_file_guard"] = True
        os.remove(os.path.join(td, "test-1.jsonl"))
        inp = {"round": "S1", "slots": 3, "dev_A": os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"),
               "table": [{"edit": None, "responses": bp}, {"edit": r0, "responses": cp}],
               "template_sha256": K.sha(K.template())}
        pr = K.self_prompt(inp, K.ApproxCounter())
        wrong = [i for i in sorted(ids, key=lambda i: rows[i]["key"]) if ids.index(i) % 3 == 0]
        out["self_prompt_under_limit"] = pr["tokens"] <= K.LIMIT and not pr["counter_is_pinned_tokenizer"]
        out["self_prompt_truncated_from_highest_k"] = (0 < pr["excerpts_shown"] < pr["excerpts_total"] == len(wrong) and
                                                       pr["dropped_ids"] == wrong[pr["excerpts_shown"]:])
        out["self_prompt_order_by_key"] = ("--- 1. problem %s ---" % wrong[0]) in pr["user"]
        out["self_prompt_no_unfilled_slot"] = "{{" not in pr["user"] and "<think>" not in pr["user"].split("Last 1,500")[1]
        out["self_prompt_rows"] = "\n2 | {\"terms\":[{\"group\":\"ALL\",\"op\":\"dt_shift\",\"value\":\"1/2\"}]} | " in pr["user"]
        pinned = 0
        for bad_pin in ("0" * 64, None):          # B5-1: a missing pin refuses as a wrong one does
            try:
                K.self_prompt(dict(inp, template_sha256=bad_pin), K.ApproxCounter())
            except SystemExit:
                pinned += 1
        out["self_prompt_template_pin"] = pinned == 2
        # B4-3: the packet's columns are the guarded ones (the certificate's): a nested box is REFUSED in both, and a
        # zero-division second reading is the wrapper's, never a raise
        nb = os.path.join(runs, "N", "dev-A", "responses.jsonl")
        os.makedirs(os.path.dirname(nb))
        with open(nb, "w") as f:
            for k, i in enumerate(ids):
                f.write(json.dumps({"id": i, "finish": "stop", "tokens": 10, "text": "t</think>\\boxed{%s}" % (
                    "\\boxed{%s}+1" % rows[i]["answer"] if k == 0 else "\\sqrt{2}/0" if k == 1 else rows[i]["answer"])}) + "\n")
        pk = K.dev_packet(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"), bp, nb, "N", None, True, guard_root=td)
        c0, c1 = pk["problems"][0]["candidate"], pk["problems"][1]["candidate"]
        out["B4_3_packet_grades_as_the_certificate"] = c0["verdict_py"] == c0["verdict_js"] == "REFUSED" and \
            c1["verdict_py"] == "REFUSED" and c1["verdict_js"] == "REFUSED"
        # admission
        good = '{"terms": [{"op": "dt_shift", "group": "H1", "value": "1/2"}, {"op": "dt_shift", "group": "H2", "value": "1/2"}]}'
        g2 = '{"terms": [{"op": "alog_shift", "group": "Q1", "value": "1/4"}]}'
        g3 = '{"terms": [{"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": "11/10"}]}'
        g4 = '{"terms": [{"op": "gain_scale", "target": "post_attention_layernorm", "group": "Q3", "value": "49/50"}], "why": "x"}'
        samples = [
            {"k": 0, "text": "cut while thinking\n```json\n[%s]\n```" % g2},
            {"k": 1, "text": "t</think>first\n```json\n[%s]\n```\nthen\n```json\n[%s, %s, \"bad\"]\n```" % (g3, good, g2)},
            {"k": 2, "text": "t</think>\n```json\n[{\"terms\": [{\"op\": \"dt_shift\", \"group\": \"ALL\", \"value\": \"0.3\"}]}, %s, %s]\n```" % (g3, g4)},
            {"k": 3, "text": "t</think>no block at all; a list in backticks mid-sentence is not a block: ```json\n[%s]\n``` here" % g2},
        ]
        seen = [{"label": "R0", "identity": "x", "effect_key": apply_family.keys(cand([{"op": "dt_shift", "group": "ALL", "value": "1/2"}]))["effect_key"]}]
        adm = K.admit(samples, "S1", 3, seen)
        verd = {(s["k"], it["i"]): it["verdict"] for s in adm["samples"] for it in s["items"]}
        out["admit_slots_by_sample_then_list"] = [(s["k"], s["i"]) for s in adm["slots"]] == [(1, 1), (2, 1), (2, 2)]
        out["admit_duplicate_by_effect_key"] = verd[(1, 0)] == "ADMITTED, a duplicate"
        out["admit_off_grid_refused"] = verd[(2, 0)] == "REFUSED"
        out["admit_reads_only_last_block_and_n_slots"] = (1, 2) in verd and (1, 3) not in verd
        out["admit_no_think_no_block"] = adm["samples"][0]["items"] == [] and adm["samples"][3]["items"] == []
        out["admit_equivalents_recorded"] = len(adm["equivalent_specs"]) == 1
        f = adm["funnel"]
        out["admit_funnel_counts"] = (f["requests"], f["thinking_closed"], f["has_block"], f["parses_as_list"],
                                      f["items_read"], f["admitted"], f["duplicates"], f["slots_filled"]) == (4, 3, 2, 2, 6, 4, 1, 3)
        # B5-2: a fence mid-sentence is not a block (sample 3); failed POSTs are counted apart from samples
        out["B5_2_fences_and_attempts"] = adm["samples"][3]["stage"] == "no_block" and f["http_attempts"] == 4 and \
            K.admit([{"k": 0, "text": "x", "failed_attempts": [{"attempt": 0}, {"attempt": 1}]},
                     {"k": 1, "text": None, "error": "e", "failed_attempts": [{}, {}, {}]}], "S1", 3, [])["funnel"]["http_attempts"] == 6
        # A7-5: a duplicated key anywhere refuses the block; an exception inside an item is that item's refusal
        dupkey = [{"k": 0, "text": 't</think>\n```json\n[{"terms": [{"op": "dt_shift", "group": "Q1", "value": "1/2", "value": "1/4"}]}]\n```'}]
        a1 = K.admit(dupkey, "S1", 3, [])
        out["admit_duplicated_key_refused"] = a1["samples"][0]["stage"] == "no_parse" and a1["slots_filled"] == 0

        def boom(c):
            raise RuntimeError("planted crash in the bytes reader")
        a2 = K.admit([{"k": 0, "text": "t</think>\n```json\n[%s, %s]\n```" % (g2, g3)}], "S1", 3, [], bytes_of=boom)
        its = a2["samples"][0]["items"]
        out["admit_any_exception_is_a_refusal"] = [x["verdict"] for x in its] == ["REFUSED", "REFUSED"] and \
            its[0]["why"].startswith("malformed: RuntimeError") and a2["funnel"]["refused"] == 2
        # A5-5: a committed agent-arm proposal that was never screened still makes a self proposal a duplicate
        prop = apply_family.keys(cand(json.loads(g4)["terms"]))
        a3 = K.admit([{"k": 0, "text": "t</think>\n```json\n[%s]\n```" % g4}], "S1", 3,
                     [{"label": "agent-r2-3", "identity": prop["identity"], "effect_key": prop["effect_key"], "proposed_only": True}])
        out["admit_duplicate_of_unscreened_proposal"] = a3["slots_filled"] == 0 and \
            a3["samples"][0]["items"][0]["duplicate_of"].startswith("proposed:")
    finally:
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = all(out.values())
    return out


# ---------------------------------------------------------------- record
def t_record():
    import record as RC
    import plan as P
    out, why = {}, None
    td = tempfile.mkdtemp(prefix="we-record-")
    saved = {k: getattr(RC, k) for k in ("SETS_ROOT", "CODE_LIST", "BLOB", "INDEX", "PINS", "HEADER", "stats_js")}
    try:
        # planted sets: 200 problems, golds 1..200; pinned as SEALED.json and dev.json pin the real ones (B8-6)
        cw = os.path.join(td, "corpus", "weight-edits")

        def mkset(name, n, prefix, rep=None):
            rows = [{"id": "%s-%04d" % (prefix, i), "problem": "What is %d + 0?" % i, "answer": str(i), "seed": i,
                     "key": "%064x" % i, "gold_class": "q"} for i in range(1, n + 1)]
            if rep is not None:
                rows = [rows[0]] * rep
            p = os.path.join(td, RC.SETS[name])
            os.makedirs(os.path.dirname(p), exist_ok=True)
            open(p, "w").write("".join(json.dumps(r) + "\n" for r in rows))
            return rows

        def pin_sets():
            sealed, dev = {"packages": {}}, {"sets": {}}
            for name in ("test-1", "test-2", "math500"):
                p = os.path.join(td, RC.SETS[name])
                ids = [json.loads(l)["id"] for l in open(p)]
                ent = {"file_sha256": RC.sha_file(p), "n": len(ids), "ids_sha256": RC.devstats_ids_sha(None, ids)}
                (dev["sets"] if name == "math500" else sealed["packages"])[name] = ent
            json.dump(sealed, open(os.path.join(cw, "SEALED.json"), "w"))
            json.dump(dev, open(os.path.join(cw, "dev.json"), "w"))
        sets = {"test-1": mkset("test-1", 200, "t1"), "test-2": mkset("test-2", 200, "t2"), "math500": mkset("math500", 120, "m")}
        pin_sets()
        import draw_sets as D
        out["ids_sha_rule_equals_draw_sets"] = RC.devstats_ids_sha(None, [r["id"] for r in sets["test-1"]]) == D.ids_sha(sets["test-1"])
        RC.SETS_ROOT = td
        RC.CODE_LIST = os.path.join(td, "CODE.sha256")
        open(RC.CODE_LIST, "w").write("%s  instruments/weight-edits/record.py\n" % RC.sha_file(os.path.join(HERE, "record.py")))
        code_sha = RC.sha_file(RC.CODE_LIST)
        # a synthetic shard 11 as the desk's fetched base tensors (P2's desk expectation: B8-1)
        bdir = os.path.join(td, "base")
        os.makedirs(bdir)
        make_shard(os.path.join(bdir, family.SHARD), random.Random(11))
        hp, ds = apply_family.header_file_for(os.path.join(bdir, family.SHARD), None, td)
        rd = apply_family.shard_reader(os.path.join(bdir, family.SHARD))
        hdr = json.load(open(hp))
        blob, idx = bytearray(), {"data_start": ds, "tensors": {}}
        for n_, t in sorted(hdr.items()):
            if n_ == "__metadata__":
                continue
            fb, nb = ds + t["data_offsets"][0], t["data_offsets"][1] - t["data_offsets"][0]
            b = rd(n_, fb, nb)
            idx["tensors"][n_] = {"first_byte": fb, "bytes": nb, "blob_offset": len(blob), "sha256_base": apply_family.sha(b)}
            blob += b
        RC.BLOB, RC.INDEX, RC.PINS, RC.HEADER = (os.path.join(td, "blob.bin"), os.path.join(td, "index.json"),
                                                os.path.join(td, "pins.json"), hp)
        open(RC.BLOB, "wb").write(bytes(blob))
        json.dump(idx, open(RC.INDEX, "w"))
        json.dump({"tensors": {k: {"sha256_base": v["sha256_base"], "first_byte": v["first_byte"]}
                               for k, v in idx["tensors"].items()}}, open(RC.PINS, "w"))
        vals = ["1/8", "1/4", "3/8", "1/2", "5/8", "3/4", "7/8", "1", "-1/8", "-1/4", "-3/8", "-1/2", "-5/8", "-3/4", "-7/8", "-1"]
        built = {}

        def edit_of(lab):
            if lab not in built:
                c = cand([{"op": "dt_shift", "group": "ALL", "value": vals[len(built)]}])
                built[lab] = (c, apply_family.edited(c, rd, hp, ds))
            return built[lab]

        def fin(lab, arm_of="agent", looks=("W1",)):
            c, e = edit_of(lab)
            return {"label": lab, "arm": arm_of, "identity": e["identity"], "effect_key": e["effect_key"],
                    "bytes_key": e["bytes_key"], "edited_shard_sha256": RC.sha_text("shard-" + lab),
                    "canonical": e["canonical"], "looks": list(looks)}

        def freeze(path, fins, **kw):
            json.dump(dict({"finalists": fins, "code_list_sha256": code_sha,
                            "replayer_order": ["the paper's authors", "a named replayer"]}, **kw), open(path, "w"))
            return path

        def arm(run, label, s, verdict_of, settings="S82", sampling=None, serve=True, tokens_of=None, text_of=None,
                seed_of=None, ptok=30, sdir=None, fp=None):
            d = os.path.join(run, "arms", label, s)
            os.makedirs(d, exist_ok=True)
            rows = sets[s]
            with open(os.path.join(d, "responses.jsonl"), "w") as f:
                for k, r in enumerate(rows):
                    v = verdict_of(k)
                    ans = ("".join(chr(0xFF10 + int(c)) for c in r["answer"]) if v == "F" else   # full-width digits
                           {"C": r["answer"], "W": "999999", "R": "3+%d" % k, "R2": "3+%d+1" % k}[v])
                    tk = tokens_of(k) if tokens_of else 500
                    cap = P.SETTINGS[settings]["max_tokens"]
                    f.write(json.dumps({"id": r["id"], "seed": seed_of(r) if seed_of else r["seed"],
                                        "finish": "length" if tk == cap else "stop", "tokens": tk, "prompt_tokens": ptok,
                                        "text": text_of(k, r) if text_of else "t</think>\\boxed{%s}" % ans}) + "\n")
            json.dump({"complete": True, "answers": len(rows), "sampling": sampling or P.sampling(settings),
                       "chat_template_sha256": RC.CHAT_TEMPLATE_SHA256,
                       "prompts_sha256": RC.sha_text("\n".join(devstats.render_prompt(r["problem"]) for r in rows)),
                       "seeds_sha256": RC.sha_text(",".join(str(r["seed"]) for r in rows))}, open(os.path.join(d, "meta.json"), "w"))
            ad = os.path.join(run, "arms", label)
            json.dump({"logprobs": fp if fp is not None else {"x": label}}, open(os.path.join(ad, "fingerprint.json"), "w"))
            if label != "base":
                c, e = edit_of(label[:-2] if label.endswith("-B") else label)     # a confirmation is its screen's edit
                json.dump(c, open(os.path.join(ad, "candidate.json"), "w"))
                os.makedirs(os.path.join(ad, "p2"), exist_ok=True)
                json.dump(dict(apply_family.public(e), edited_shard={"sha256": RC.sha_text("shard-" + label)}),
                          open(os.path.join(ad, "p2", "apply.json"), "w"))
                json.dump({"passed": True, "backend": "torch", "per_tensor": {t["name"]: {"sha256_edited": t["sha256_edited"]}
                                                                              for t in e["per_tensor"]}},
                          open(os.path.join(ad, "p2", "second-reader.json"), "w"))
            if serve:
                with open(os.path.join(run, "_serve_args.txt"), "a") as f:
                    f.write("%s %s\t%s\n" % (label, settings, RC.serve_line(
                        sdir or ("/w/base" if label == "base" else "/w/cand/" + label), P.SETTINGS[settings]["max_model_len"])))

        def session(run, replayer=None, state=None):
            os.makedirs(os.path.join(run, "setup"), exist_ok=True)
            json.dump({"passed": True}, open(os.path.join(run, "setup", "p1.json"), "w"))
            json.dump({"passed": True}, open(os.path.join(run, "setup", "p1-f0-tensors.json"), "w"))
            if not os.path.exists(os.path.join(run, "setup", "build.txt")):
                open(os.path.join(run, "setup", "build.txt"), "w").write(
                    "audit x\nNVIDIA H200, 570.1, 143771 MiB\npython 3.12.3 vllm 0.33.0 torch 2.14.0\n")
            if replayer:
                json.dump({"replayer": replayer, "receipt": "their signed message"}, open(os.path.join(run, "REPLAY.json"), "w"))
            else:
                shutil.copy(RC.CODE_LIST, os.path.join(run, "setup", "code.sha256"))
            json.dump(state or {"kind": "2"}, open(os.path.join(run, "_state.json"), "w"))
            for lab in os.listdir(os.path.join(run, "arms")):
                subprocess.run("cd '%s' && rm -f _ARM-SEAL.sha256 && find . -type f ! -name _ARM-SEAL.sha256 -print0 | sort -z | "
                               "xargs -0 shasum -a 256 > _ARM-SEAL.sha256" % os.path.join(run, "arms", lab), shell=True, check=True)
            subprocess.run("cd '%s' && find . -type f ! -name _SEAL.sha256 -print0 | sort -z | xargs -0 shasum -a 256 > _SEAL.sha256" % run,
                           shell=True, check=True)

        def rec_of(fins, r2, r3=None, rep=None, tag="x"):
            return RC.test_record(freeze(os.path.join(td, "F-%s.json" % tag), fins), r2, r3, rep, os.path.join(td, "out-%s.json" % tag))

        def clone(src, dst):
            shutil.copytree(src, dst)
            return dst

        run2, run3 = os.path.join(td, "run2"), os.path.join(td, "run3")
        base1 = lambda k: "C" if k < 100 else "W"                               # noqa: E731
        arm(run2, "base", "test-1", base1)
        arm(run2, "good", "test-1", lambda k: "C" if k < 130 else "W")
        arm(run2, "bad", "test-1", lambda k: "C" if k < 70 else "W")
        arm(run2, "drift", "test-1", lambda k: "C" if k < 130 else "W", sampling=dict(P.sampling("S82"), max_tokens=32768))
        for s in ("test-2", "math500"):
            arm(run3, "base", s, lambda k: "C" if k < 60 else "W")
            arm(run3, "good", s, lambda k: "C" if k < 90 else "W")
        session(run2)
        session(run3)
        fins = [fin("good"), fin("bad"), fin("drift")]
        rec = rec_of(fins, run2, run3, tag="main")
        rows = rec["rows"]
        out["good_W1_certified_without_replay"] = rows["good"]["W1"]["verdict"] == "CERTIFIED" and \
            rows["good"]["X1"]["verdict"] == "REFUSED" and rows["good"]["words_W1"] == "passes our bar, not yet replayed"
        out["bad_W1_refuted"] = rows["bad"]["W1"]["verdict"] == "REFUTED"
        why = {k: [v["W1"], v["integrity"]["failed"]] for k, v in rows.items()}
        out["drift_P4_refuses"] = rows["drift"]["W1"]["verdict"] == "REFUSED" and "P4" in rows["drift"]["W1"]["why"]
        out["G2_equal"] = rec["G2"]["passed"] and rec["G2"]["selftest"]["passed"]
        out["B9_1_fields"] = rows["good"]["counts"]["test-1"]["edit"]["py"]["verdicts"] == {"CORRECT": 130, "WRONG": 70} and \
            rows["good"]["transitions"]["test-1"]["py"]["WRONG>CORRECT"]["different_prediction"] == 30 and \
            rows["good"]["ways"]["test-1"]["py_adverse"]["H"] == 0
        # ---- B8-3: the replay is not ours; a named replayer, a receipt, its own evidence
        rep_dir = os.path.join(td, "replay")
        arm(rep_dir, "base", "test-1", base1, sdir="/their/base")
        arm(rep_dir, "good", "test-1", lambda k: "C" if k < 125 else "W", sdir="/their/good")
        arm(rep_dir, "bad", "test-1", lambda k: "C" if k < 100 else "W", sampling=dict(P.sampling("S82"), temperature=0.6),
            sdir="/their/bad")
        session(rep_dir, replayer="a named replayer")
        rx = rec_of(fins, run2, run3, rep_dir, tag="rep")["rows"]
        out["X1_replay_certified_words_works"] = rx["good"]["X1"]["verdict"] == "CERTIFIED" and \
            rx["good"]["words_W1"].startswith("works") and "a named replayer" in rx["good"]["words_W1"]
        out["X1_replay_wrong_settings_refused"] = rx["bad"]["X1"]["verdict"] == "REFUSED"
        ro = rec_of([fin("good")], run2, run3, run2, tag="own")["rows"]["good"]
        cp_ = clone(run2, os.path.join(td, "copy-of-run2"))
        json.dump({"replayer": "a named replayer", "receipt": "x"}, open(os.path.join(cp_, "REPLAY.json"), "w"))
        rc_ = rec_of([fin("good")], run2, run3, cp_, tag="copy")["rows"]["good"]
        anon = clone(rep_dir, os.path.join(td, "anon"))
        os.remove(os.path.join(anon, "REPLAY.json"))
        session(anon)
        ra = rec_of([fin("good")], run2, run3, anon, tag="anon")["rows"]["good"]
        out["B8_3_own_run_is_not_a_replay"] = ro["X1"]["verdict"] == "REFUSED" and "our own run" in ro["X1"]["why"] and \
            rc_["X1"]["verdict"] == "REFUSED" and ra["X1"]["verdict"] == "REFUSED" and "REPLAY.json" in ra["X1"]["why"]
        # ---- B8-7: an adverse replay is never "not yet replayed"
        adv = os.path.join(td, "replay-adverse")
        arm(adv, "base", "test-1", base1, sdir="/t/b")
        arm(adv, "good", "test-1", lambda k: "C" if k < 70 else "W", sdir="/t/g")
        session(adv, replayer="a named replayer")
        rv = rec_of([fin("good")], run2, run3, adv, tag="adv")["rows"]["good"]
        out["B8_7_adverse_replay_words"] = rv["W1"]["verdict"] == "CERTIFIED" and rv["X1"]["verdict"] == "REFUTED" and \
            "not yet replayed" not in rv["words_W1"] and "did not reproduce" in rv["words_W1"]
        # ---- B8-1: missing evidence never certifies
        r_nop2 = clone(run2, os.path.join(td, "run2-nop2"))
        shutil.rmtree(os.path.join(r_nop2, "arms", "good", "p2"))
        session(r_nop2)
        r_empty = clone(run2, os.path.join(td, "run2-emptyseal"))
        open(os.path.join(r_empty, "_SEAL.sha256"), "w").write("")
        r_unl = clone(run2, os.path.join(td, "run2-unlisted"))
        open(os.path.join(r_unl, "arms", "good", "extra.txt"), "w").write("added after the seal\n")
        a1 = rec_of([fin("good")], r_nop2, run3, tag="nop2")["rows"]["good"]
        a2 = rec_of([fin("good")], r_empty, run3, tag="empty")["rows"]["good"]
        a3 = rec_of([fin("good")], r_unl, run3, tag="unl")["rows"]["good"]
        other = dict(fin("good"), identity=fin("bad")["identity"])
        a4 = rec_of([other], run2, run3, tag="other")["rows"]["good"]
        try:
            RC.test_record(freeze(os.path.join(td, "F-nocode.json"), [fin("good")], code_list_sha256=None), run2, run3, None,
                           os.path.join(td, "o.json"))
            nocode = False
        except SystemExit:
            nocode = True
        out["B8_1_missing_evidence_refused"] = a1["W1"]["verdict"] == "REFUSED" and "P2 missing" in a1["W1"]["why"] and \
            a2["W1"]["verdict"] == "REFUSED" and "SEAL" in a2["W1"]["why"] and a3["W1"]["verdict"] == "REFUSED" and \
            a4["W1"]["verdict"] == "REFUSED" and "frozen finalist" in a4["W1"]["why"] and nocode
        # ---- B8-2: per-response seeds, prompt tokens, the served directory, the engine, a missing fingerprint
        def variant(tag, **kw):
            r = os.path.join(td, "run2-" + tag)
            arm(r, "base", "test-1", base1)
            arm(r, "good", "test-1", lambda k: "C" if k < 130 else "W", **kw)
            session(r)
            return rec_of([fin("good")], r, run3, tag=tag)["rows"]["good"]
        b1 = variant("seed", seed_of=lambda r: -99)
        b2 = variant("ptok", ptok=-1)
        b3 = variant("dir", sdir="/w/base")
        b4 = variant("fp", fp={})
        r_eng = clone(run2, os.path.join(td, "run2-engine"))
        open(os.path.join(r_eng, "setup", "build.txt"), "w").write("python 3.12 vllm 0.31.0 torch 2.1\nNVIDIA A100\n")
        session(r_eng)
        b5 = rec_of([fin("good")], r_eng, run3, tag="engine")["rows"]["good"]
        out["B8_2_seeds_tokens_dir_engine_fingerprint"] = all(x["W1"]["verdict"] == "REFUSED" for x in (b1, b2, b3, b4, b5)) \
            and "P3" in b1["W1"]["why"] and "P3" in b2["W1"]["why"] and "P4" in b3["W1"]["why"] and "K6" in b4["W1"]["why"] \
            and "P4 engine" in b5["W1"]["why"] and P.fingerprint_key(os.path.join(td, "run2-fp", "arms", "good", "fingerprint.json")) is None
        if not out["B8_2_seeds_tokens_dir_engine_fingerprint"]:
            why = {"B8_2": [x["W1"] for x in (b1, b2, b3, b4, b5)]}
        # ---- B8-4: drift and G0 come before either direction: 19 clear losses with 5% drift are REFUSED, not REFUTED
        r84 = os.path.join(td, "run84")
        arm(r84, "base", "test-1", lambda k: "C" if k < 130 else "W")
        arm(r84, "good", "test-1", lambda k: "F" if k < 10 else ("C" if k < 70 else "W"))
        session(r84)
        d84 = rec_of([fin("good")], r84, run3, tag="84")["rows"]["good"]
        rdrift = os.path.join(td, "replay-drift")
        arm(rdrift, "base", "test-1", base1, sdir="/t/b")
        arm(rdrift, "good", "test-1", lambda k: "F" if k < 10 else ("C" if k < 140 else "W"), sdir="/t/g")
        session(rdrift, replayer="a named replayer")
        x84 = rec_of([fin("good")], run2, run3, rdrift, tag="84x")["rows"]["good"]
        out["B8_4_integrity_before_REFUTED"] = d84["W1"]["verdict"] == "REFUSED" and "G1" in d84["W1"]["why"] and \
            x84["X1"]["verdict"] == "REFUSED" and "G1" in x84["X1"]["why"]
        # ---- B8-5: a failed G2 voids the row, its words and its qualification
        real_js = RC.stats_js

        def bad_js(v):
            r = real_js(v)
            for k in r:
                if k.startswith("good|test-1|py|adverse"):
                    r[k]["greater_or_equal"] = [1, 3]
            return r
        RC.stats_js = bad_js
        try:
            g5 = rec_of([fin("good")], run2, None, tag="g2")
        finally:
            RC.stats_js = real_js
        out["B8_5_G2_voids_words_and_qualifier"] = g5["rows"]["good"]["W1"]["verdict"] == "REFUSED" and \
            g5["rows"]["good"]["words_W1"].startswith("did not pass: G2") and g5["session_3_qualifies"]["order"] == []
        # ---- B2-5: the session-3 list is test-1's alone; session 3's drift cannot rewrite it
        r3d = os.path.join(td, "run3-drift")
        for s in ("test-2", "math500"):
            arm(r3d, "base", s, lambda k: "C" if k < 60 else "W")
            arm(r3d, "good", s, lambda k: "F" if k < 20 else ("C" if k < 90 else "W"))
        session(r3d)
        q1 = rec_of([fin("good")], run2, None, tag="q1")
        q2 = rec_of([fin("good")], run2, r3d, tag="q2")
        out["B2_5_qualifiers_from_test_1_only"] = q1["session_3_qualifies"]["W1"] == ["good"] == q2["session_3_qualifies"]["W1"] \
            and q2["rows"]["good"]["W1"]["verdict"] == "REFUSED"
        # ---- B8-6: a repeated id never makes a set; a set that fails its pin decides nothing
        r86 = os.path.join(td, "run86")
        sets["test-1"] = mkset("test-1", 200, "t1", rep=200)
        pin_sets()
        arm(r86, "base", "test-1", lambda k: "W")
        arm(r86, "good", "test-1", lambda k: "C")
        session(r86)
        e86 = rec_of([fin("good")], r86, None, tag="86")
        sets["test-1"] = mkset("test-1", 200, "t1")
        open(os.path.join(cw, "SEALED.json"), "w").write("{}")       # an unpinned (unsealed) set decides nothing either
        e86b = rec_of([fin("good")], run2, None, tag="86b")
        pin_sets()
        out["B8_6_repeated_or_unpinned_set_refused"] = e86["rows"]["good"]["W1"]["verdict"] == "REFUSED" and \
            not e86["integrity"]["set_pins"]["test-1"]["passed"] and e86b["rows"]["good"]["W1"]["verdict"] == "REFUSED"
        # ---- B1-1 / B1-2: 20 gains and 40 hidden (both-REFUSED, different predictions) pairs: W-a fails on delta_worst;
        #      base \\boxed{7} CORRECT vs edit \\boxed{\\boxed{7}+1}: a loss, not a tie
        r11 = os.path.join(td, "run11")
        arm(r11, "base", "test-1", lambda k: "W" if k < 20 else ("R" if k < 60 else "C"))
        arm(r11, "good", "test-1", lambda k: "C" if k < 20 else ("R2" if k < 60 else "C"))
        session(r11)
        h11 = rec_of([fin("good")], r11, None, tag="11")["rows"]["good"]
        wa = h11["conditions"]["W-a"]["ways"]["py_adverse"]
        r12 = os.path.join(td, "run12")
        arm(r12, "base", "test-1", lambda k: "C")
        arm(r12, "good", "test-1", lambda k: "C", text_of=lambda k, r: "t</think>\\boxed{%s}" % (
            r["answer"] if k >= 40 else "\\boxed{%s}+1" % r["answer"]))
        session(r12)
        h12 = rec_of([fin("good")], r12, None, tag="12")["rows"]["good"]
        out["B1_1_delta_worst_bars_W_a"] = not h11["conditions"]["W-a"]["passed"] and wa["H"] == 40 and \
            wa["delta_worst"] == "-1/10" and wa["up"] == 20
        out["B1_2_no_identical_prediction_tie"] = h12["conditions"]["W-a"]["ways"]["py_adverse"]["down"] == 40
        # completeness by exact ids: a duplicated line in place of a missing id
        p = os.path.join(run2, "arms", "good", "test-1", "responses.jsonl")
        ls = open(p).read().splitlines()
        open(p + ".x", "w").write("\n".join(ls[:-1] + [ls[0]]) + "\n")
        os.replace(p + ".x", p)
        g, c = RC.arm_graded(run2, "good", "test-1", {r["id"]: r for r in sets["test-1"]}, [r["id"] for r in sets["test-1"]])
        out["completeness_by_exact_ids"] = not c["complete"] and c["answers"] == 200
        out["integrity_table"] = set(RC.INTEGRITY_EFFECT) >= {"P1", "P2", "P3", "P4", "K6", "G0", "G1", "G2", "SEAL"}
        # FINALISTS.json: session 2's order by delta(dev-A + dev-B) descending, ties by identity, across both arms
        three = {"1a": {}, "1b": {}, "1c": {}}
        cands = {l: {"identity": i, "effect_key": "e" + l, "canonical": {"terms": []}, "dev_A_plus_B_py_floor": {"delta": d}}
                 for l, i, d in (("a1", "bb", "3/490"), ("a2", "aa", "3/490"), ("s1", "cc", "5/490"), ("a3", "dd", "1/490"))}
        dv = os.path.join(td, "dev.json")
        json.dump({"sessions": three, "choices": {"agent": {"finalists": ["a1", "a2", "a3"]}, "self": {"finalists": ["s1"]}},
                   "candidates": cands}, open(dv, "w"))
        fr = RC.finalists_file(dv, os.path.join(td, "FIN.json"))
        out["finalists_order"] = fr["session_2_order"] == ["base", "s1", "a2", "a1", "a3"] and \
            fr["code_list_sha256"] == RC.sha_file(RC.CODE_LIST)
        json.dump({"sessions": {"1a": {}}, "choices": {}, "candidates": {}}, open(dv, "w"))
        try:
            RC.finalists_file(dv, os.path.join(td, "FIN-partial.json"))
            out["B2_3_freeze_needs_all_dev_sessions"] = False
        except SystemExit:
            out["B2_3_freeze_needs_all_dev_sessions"] = True
        # W2: a neutral edit that is 20% shorter (its text too) passes W2 and not W1; a longer one is REFUTED on W2
        base_tok = lambda k: 4000 + 37 * k                                                     # noqa: E731
        short_text = lambda k, r: "t</think>\\boxed{%s}" % r["answer"] if k < 100 else "t</think>\\boxed{999999}"   # noqa: E731
        long_text = lambda k, r: ("pad " * 20) + short_text(k, r)                              # noqa: E731
        run8, run9 = os.path.join(td, "run8"), os.path.join(td, "run9")
        arm(run8, "base", "test-1", base1, tokens_of=base_tok, text_of=long_text)
        arm(run8, "lean", "test-1", base1, tokens_of=lambda k: (4 * base_tok(k)) // 5, text_of=short_text)
        arm(run8, "long", "test-1", base1, tokens_of=lambda k: (13 * base_tok(k)) // 10, text_of=long_text)
        arm(run8, "same", "test-1", base1, tokens_of=lambda k: (4 * base_tok(k)) // 5, text_of=long_text)
        for s_ in ("test-2", "math500"):
            arm(run9, "base", s_, lambda k: "C" if k < 60 else "W", tokens_of=base_tok)
            arm(run9, "lean", s_, lambda k: "C" if k < 60 else "W", tokens_of=lambda k: (4 * base_tok(k)) // 5)
        session(run8)
        session(run9)
        r8 = rec_of([fin("lean", looks=("W1", "W2"))], run8, run9, tag="8")
        lean = r8["rows"]["lean"]
        long_ = rec_of([fin("long", "self", ("W2",))], run8, run9, tag="8l")["rows"]["long"]
        same = rec_of([fin("same", "self", ("W2",))], run8, run9, tag="8s")["rows"]["same"]
        out["W2_neutral_shorter_passes_W2_not_W1"] = lean["W2"]["verdict"] == "CERTIFIED" and \
            lean["W1"]["verdict"] == "REFUSED" and lean["N_percent_fewer_tokens"] == 20 and \
            lean["words_W2"].startswith("20% fewer tokens on our 1,000 test problems, with no significant loss of accuracy") \
            and "W1" not in long_ and r8["G2"]["passed"] and lean["W2"]["why"].startswith(RC.W2_LABEL)
        out["W2_longer_refuted"] = long_["W2"]["verdict"] == "REFUTED" and long_["W2"]["halves"]["longer"] and \
            not long_["W2"]["halves"]["less_accurate"] and long_["words_W2"].startswith("longer than the base")
        out["B1_8_E_b_needs_fewer_bytes"] = same["W2"]["verdict"] != "CERTIFIED" and not same["conditions_W2"]["E-b"]["passed"]
        out["session_3_qualification"] = r8["session_3_qualifies"]["W2"] == ["lean"] and \
            r8["session_3_qualifies"]["W1"] == []
        # B8-8: the CLI on a W2-only finalist exits 0 and prints its looks
        argv = sys.argv
        sys.argv = ["record.py", "test", "--finalists", os.path.join(td, "F-8l.json"), "--run2", run8, "--run3", run9,
                    "--out", os.path.join(td, "cli.json")]
        try:
            import contextlib
            import io
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                RC.main()
            out["B8_8_cli_W2_only"] = json.loads(buf.getvalue())["long"] == {"W2": "REFUTED", "X2": "REFUSED"}
        except Exception:  # noqa: BLE001
            out["B8_8_cli_W2_only"] = False
        finally:
            sys.argv = argv
        # B2-4: the freeze's looks are enforced (two W2 looks, a missing look)
        refused = 0
        for bad_f in ([fin("lean", looks=("W2",)), fin("long", "self", ("W2",))], [dict(fin("lean"), looks=[])],
                      [fin("a", "agent"), fin("b", "agent"), fin("c", "agent"), fin("d", "agent")]):
            try:
                rec_of(bad_f, run8, None, tag="bad")
            except SystemExit:
                refused += 1
        out["B2_4_looks_enforced"] = refused == 3
        # a cut answer whose count is not the cap, and a finish that is neither stop nor length, fail the length check
        pth = os.path.join(run8, "arms", "lean", "test-1", "responses.jsonl")
        ls = [json.loads(l) for l in open(pth)]
        ls[3]["finish"] = "length"
        open(pth, "w").write("".join(json.dumps(x) + "\n" for x in ls))
        session(run8)                   # re-sealed: this is the arm as pulled
        r8b = rec_of([fin("lean", looks=("W1", "W2"))], run8, run9, tag="8b")["rows"]["lean"]
        ls[3]["finish"] = "error"
        ls[3]["tokens"] = 100
        open(pth, "w").write("".join(json.dumps(x) + "\n" for x in ls))
        session(run8)
        r8c = rec_of([fin("lean", looks=("W1", "W2"))], run8, run9, tag="8c")["rows"]["lean"]
        out["W2_token_check"] = r8b["W2"]["verdict"] == "REFUSED" and "E-b" in r8b["W2"]["why"] and \
            r8c["W2"]["verdict"] == "REFUSED" and "E-b" in r8c["W2"]["why"] and \
            devstats.token_ok({"finish": "stop", "tokens": 81920}, 81920) and \
            not devstats.token_ok({"finish": "stop", "tokens": "80"}, 81920)
        out["X2_halves_at_1_40"] = RC.ALPHA_X2_HALF == Fraction(1, 40)
        out["operator_decisions_on"] = RC.WA_NEEDS_WORST is True and RC.W2_LABEL == "fewer tokens, no significant loss of accuracy"
        # ---- dev records (round 2, closing B2-3): the efficiency pick needs each dev-A arm's P2, K6 and seal rows; the
        #      S2 mismatch rule compares the self round's recorded verdicts with the desk's regrade
        for nm in ("dev-A", "dev-B"):
            shutil.copy(os.path.join(ROOT, "corpus", "weight-edits", nm + ".jsonl"), cw)
            sets[nm] = [json.loads(l) for l in open(os.path.join(cw, nm + ".jsonl"))]

        def dev_run(name, kind, spec):
            """spec: [(label, sets, verdict_of, tokens_of, arm_of, confirms)]"""
            r = os.path.join(td, name)
            st_ = {"kind": kind, "arms": {}}
            for o, (lab, ss, vo, to, ao, cf) in enumerate(spec):
                for s_ in ss:
                    arm(r, lab, s_, vo, settings="S32", tokens_of=to)
                st_["arms"][lab] = {"status": "done", "order": o, "step": {
                    "weights": "base" if lab == "base" else "candidate", "sets": ss, "settings": "S32", "arm_of": ao,
                    "confirms": cf}}
            session(r, state=st_)
            return r
        c150 = lambda k: "C" if k < 150 else "W"                                     # noqa: E731
        dv1 = dev_run("dev1a", "1a", [("base", ["dev-A", "dev-B"], c150, lambda k: 1000, None, None),
                                      ("e1", ["dev-A"], c150, lambda k: 900, "agent", None),
                                      ("e2", ["dev-A"], c150, lambda k: 800, "agent", None)])
        sr = os.path.join(dv1, "arms", "e2", "p2", "second-reader.json")
        json.dump(dict(json.load(open(sr)), passed=False), open(sr, "w"))
        session(dv1, state=json.load(open(os.path.join(dv1, "_state.json"))))
        de = RC.dev_record([dv1], os.path.join(td, "dev-eff.json"))["choices"]["efficiency"]
        out["dev_efficiency_needs_integrity"] = de["finalist"] == "e1" and \
            [t for t in de["table"] if t["label"] == "e2"][0]["why_not"] == ["an integrity row (P2, K6, seal) of its dev-A arm fails"]
        c170 = lambda k: "C" if k < 170 else "W"                                     # noqa: E731
        dv3 = dev_run("dev1c", "1c", [("base", ["dev-A", "dev-B"], c150, None, None, None),
                                      ("self-S1-aaa", ["dev-A"], c150, None, "self", None),
                                      ("self-S2-bbb", ["dev-A"], c170, None, "self", None),
                                      ("self-S2-bbb-B", ["dev-B"], c170, None, "self", "self-S2-bbb")])
        idsA, rowsA = devstats.load_set(os.path.join(cw, "dev-A.jsonl"))
        bp_ = os.path.join(dv3, "arms", "base", "dev-A", "responses.jsonl")
        gB = devstats.grade_arm(devstats.load_responses(bp_), rowsA)
        os.makedirs(os.path.join(dv3, "self", "S2"))
        prm = {"graded_py": [{"responses": "/results/arms/base/dev-A/responses.jsonl", "responses_sha256": RC.sha_file(bp_),
                              "verdicts": {i: gB[i]["verdict"] for i in idsA}}]}
        json.dump(prm, open(os.path.join(dv3, "self", "S2", "prompt.json"), "w"))
        session(dv3, state=json.load(open(os.path.join(dv3, "_state.json"))))
        ok3 = RC.dev_record([dv3], os.path.join(td, "dev-s2a.json"))["choices"]["self"]
        prm["graded_py"][0]["verdicts"][idsA[0]] = "WRONG" if gB[idsA[0]]["verdict"] != "WRONG" else "CORRECT"
        json.dump(prm, open(os.path.join(dv3, "self", "S2", "prompt.json"), "w"))
        session(dv3, state=json.load(open(os.path.join(dv3, "_state.json"))))
        bad3 = RC.dev_record([dv3], os.path.join(td, "dev-s2b.json"))["choices"]["self"]
        out["S2_mismatch_rule"] = ok3["finalists"] == ["self-S2-bbb"] and not ok3["S2_mismatch"]["mismatch"] and \
            bad3["S2_mismatch"]["mismatch"] and bad3["confirm_desk"] == ["self-S1-aaa"] and bad3["finalists"] == []
        # the pair rule: both REFUSED tie; one-sided REFUSED adverse (reversed for REFUTED), identical predictions too
        ps = devstats.pair_score
        out["pair_both_refused_tie"] = ps("REFUSED", "REFUSED", "3+1", "3+2", "adverse") == (0, 0) and \
            ps("REFUSED", "REFUSED", "3+1", "3+2", "reverse") == (0, 0)
        out["pair_one_sided_adverse"] = ps("REFUSED", "WRONG", "3+1", "8", "adverse") == (1, 0) and \
            ps("WRONG", "REFUSED", "8", "3+1", "adverse") == (0, 0) and ps("CORRECT", "REFUSED", "7", "3+4", "adverse") == (1, 0) \
            and ps("WRONG", "REFUSED", "8", "3+1", "reverse") == (0, 1) and ps("REFUSED", "CORRECT", "3+4", "7", "adverse") == (1, 1) \
            and ps("REFUSED", "WRONG", "3 + 1", "3+1", "adverse") == (1, 0) and ps("CORRECT", "REFUSED", "7", "7", "adverse") == (1, 0)
        out["undecided_H"] = devstats.undecided("REFUSED", "REFUSED", "3+1", "3+2", None, None) and \
            not devstats.undecided("REFUSED", "REFUSED", "3 + 1", "3+1", [], []) and \
            devstats.undecided("REFUSED", "REFUSED", "7", "7", ["R2 x"], [])
        # B4-1: a braceless last box is not finished (out of F) in both graders' views
        gb4 = RC.grade_both({"i": {"id": "i", "finish": "stop", "text": "t</think>\\boxed 7"}}, {"i": {"answer": "7"}})["i"]
        out["B4_1_braceless_not_finished"] = gb4["finished_py"] is False and gb4["finished_js"] is False and \
            devstats.grade_py("7", {"finish": "stop", "text": "t</think>\\boxed{7}"})["finished"]
        # the efficiency pick: the shortest eligible; an already-chosen accuracy finalist takes the W2 look, no new arm
        Fr = Fraction
        pick, tab = devstats.efficiency_pick([dict(x, integrity=x.get("integrity", True)) for x in [
            {"label": "e1", "order": (0, 1), "complete": True, "delta_adverse": Fr(0), "ratio": Fr(92, 100)},
            {"label": "e2", "order": (0, 2), "complete": True, "delta_adverse": Fr(-6, 245), "ratio": Fr(80, 100)},
            {"label": "e3", "order": (0, 3), "complete": True, "delta_adverse": Fr(-5, 245), "ratio": Fr(88, 100)},
            {"label": "e4", "order": (1, 1), "complete": False, "delta_adverse": Fr(3, 245), "ratio": Fr(70, 100)},
            {"label": "e5", "order": (1, 2), "complete": True, "delta_adverse": Fr(1, 245), "ratio": Fr(88, 100)},
            {"label": "e6", "order": (1, 3), "complete": True, "delta_adverse": Fr(9, 245), "ratio": Fr(94, 100)},
            {"label": "e7", "order": (1, 4), "complete": True, "delta_adverse": Fr(0), "ratio": Fr(50, 100), "integrity": False}]])
        out["efficiency_pick_shortest_eligible"] = pick == "e3" and [t["eligible"] for t in tab] == \
            [True, False, True, False, True, False, False]
        cands2 = {l: {"identity": i, "effect_key": "e" + l, "canonical": {"terms": []}, "dev_A_plus_B_py_floor": {"delta": d}}
                  for l, i, d in (("a1", "bb", "3/490"), ("s1", "cc", "5/490"), ("x9", "zz", "0"))}
        dv2 = os.path.join(td, "dev2.json")
        for eff, want_order, want_looks in (("a1", ["base", "s1", "a1"], {"a1": ["W1", "W2"], "s1": ["W1"]}),
                                            ("x9", ["base", "s1", "a1", "x9"], {"a1": ["W1"], "s1": ["W1"], "x9": ["W2"]})):
            json.dump({"sessions": three, "choices": {"agent": {"finalists": ["a1"]}, "self": {"finalists": ["s1"]},
                                                      "efficiency": {"finalist": eff, "arm": "agent"}}, "candidates": cands2}, open(dv2, "w"))
            fr2 = RC.finalists_file(dv2, os.path.join(td, "FIN2.json"))
            ok = fr2["session_2_order"] == want_order and {f["label"]: f["looks"] for f in fr2["finalists"]} == want_looks \
                and fr2["alpha_per_look"] == "1/100"
            out["efficiency_" + ("already_finalist_no_new_arm" if eff == "a1" else "extra_arm_last")] = ok
        # grader drift > 1% (A1-6): full-width digits are CORRECT to grade3.py (Python's \d) and REFUSED to grade3.js; 10
        # of 200 answers (5%) in the edit's test-1 arm: an integrity failure (G1), named, never a pass
        run6, run7 = os.path.join(td, "run6"), os.path.join(td, "run7")
        arm(run6, "base", "test-1", base1)
        arm(run6, "drift2", "test-1", lambda k: "F" if k < 10 else ("C" if k < 130 else "W"))
        for s_ in ("test-2", "math500"):
            arm(run7, "base", s_, lambda k: "C" if k < 60 else "W")
            arm(run7, "drift2", s_, lambda k: "C" if k < 90 else "W")
        session(run6)
        session(run7)
        r6 = rec_of([fin("drift2")], run6, run7, tag="6")["rows"]["drift2"]
        dd = r6["conditions"]["W-d"]["G1_grader_drift"]["test-1/edit"]
        out["grader_drift_refuses"] = dd["differ"] == 10 and dd["over_1pct"] and r6["W1"]["verdict"] == "REFUSED" and \
            "G1 grader drift" in r6["W1"]["why"] and all(r6["conditions"][c]["passed"] for c in ("W-a", "W-b", "W-c1", "W-c2"))
        # a planted grader crash: the JavaScript batch dies on one answer; the build goes on, that answer is REFUSED
        wrap = os.path.join(td, "crash.js")
        open(wrap, "w").write(
            "const cp = require('child_process'); const fs = require('fs');\n"
            "const input = fs.readFileSync(0, 'utf8');\n"
            "if (input.includes('CRASH-MARKER')) process.exit(1);\n"
            "const r = cp.spawnSync('node', [%s, '--batch'], {input});\n"
            "process.stdout.write(r.stdout); process.exit(r.status);\n" % json.dumps(os.path.join(HERE, "answer_rule.js")))
        old_js = RC.ANSWER_RULE_JS
        RC.ANSWER_RULE_JS = wrap
        try:
            rows1 = {r["id"]: r for r in sets["test-1"][:5]}
            resp = {i: {"id": i, "finish": "stop", "text": "t</think>\\boxed{%s}" % r["answer"]} for i, r in rows1.items()}
            crash_id = sorted(rows1)[2]
            resp[crash_id]["text"] = "t</think>CRASH-MARKER \\boxed{1}"
            g = RC.grade_both(resp, rows1)
        finally:
            RC.ANSWER_RULE_JS = old_js
        out["grader_crash_isolated"] = len(g) == 5 and g[crash_id]["js"] == "REFUSED" and \
            all(g[i]["js"] == "CORRECT" for i in rows1 if i != crash_id)
    finally:
        for k, v in saved.items():
            setattr(RC, k, v)
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = all(out.values())
    if not out["passed"]:
        out["why"] = why
    return out


CODE_FILES = (
    ["instruments/weight-edits/" + f for f in (
        "answer_rule.js", "answer_rule.py", "apply_family.py", "cost.py", "devstats.py", "draw_sets.py", "family.py",
        "packet.py", "plan.py", "record.py", "run.sh", "sealed-draw.sh", "self-proposer-prompt.md", "self_propose.py",
        "selftest.py", "setup.sh", "unseal.sh", "verify_family_torch.py")]
    + ["instruments/qwen-self-rewriting/stage3/" + f for f in (
        "client.py", "draw.py", "grade3.js", "grade3.py", "mv_grade.py", "project.py", "pull.py", "state.py", "stats3.js")]
    + ["instruments/wsp/grade.py", "instruments/wsp/grade.js",
       "corpus/qwen-self-rewriting/stage3/PINS.json",
       "corpus/qwen-self-rewriting/runs/stage1/py/session8-edit-spec.json",
       "corpus/qwen-self-rewriting/runs/stage1/py/headers/model.safetensors-00011-of-00011.safetensors.header.json",
       "corpus/weight-edits/F0-TENSORS.json"])


def code_list(out):
    """corpus/weight-edits/CODE.sha256: every file the pod fetches and runs, "<sha256>  <repo path>", in this order"""
    lines = []
    for f in CODE_FILES:
        h = hashlib.sha256(open(os.path.join(ROOT, f), "rb").read()).hexdigest()
        lines.append("%s  %s\n" % (h, f))
    open(out, "w").write("".join(lines))
    return len(lines)


def t_real(backend):
    """the applier and the second reader on the REAL base bytes of the 305 F0 tensors (fetched by range reads; skipped
    if absent): a shard holding them at their real offsets' order, R0 and one move of each kind on ALL; R0's 48 edited
    tensors against Stage 1's specification"""
    import verify_family_torch as V
    if not (os.path.exists(apply_family_blob()[0])):
        return {"skipped": "the fetched base tensors are not on this disk"}
    be = V.TorchBackend() if backend == "torch" else V.PureBackend()
    blob, index = apply_family_blob()
    rd, idx = apply_family.blob_reader(blob, index)
    td = tempfile.mkdtemp(prefix="we-real-")
    out = {}
    try:
        base = os.path.join(td, "base")
        os.makedirs(base)
        meta, data = {}, bytearray()
        for n in sorted(idx["tensors"]):
            t = idx["tensors"][n]
            b = rd(n, t["first_byte"], t["bytes"])
            meta[n] = {"dtype": t["dtype"], "shape": t["shape"], "data_offsets": [len(data), len(data) + len(b)]}
            data += b
        hb = json.dumps(meta, separators=(",", ":")).encode()
        open(os.path.join(base, family.SHARD), "wb").write(len(hb).to_bytes(8, "little") + hb + bytes(data))
        spec = json.load(open(os.path.join(apply_family.STAGE1, "session8-edit-spec.json")))
        want = {t["name"]: t["edited"]["a"]["sha256"] for t in spec["tensors"]}
        moves = {"R0": [{"op": "dt_shift", "group": "ALL", "value": "1/2"}],
                 "alog": [{"op": "alog_shift", "group": "ALL", "value": "-1"}],
                 "in_ln": [{"op": "gain_scale", "target": "input_layernorm", "group": "ALL", "value": "9/10"}],
                 "qk": [{"op": "gain_scale", "target": "self_attn.q_norm", "group": "ALL", "value": "11/10"},
                        {"op": "gain_scale", "target": "self_attn.k_norm", "group": "ALL", "value": "49/50"}],
                 "lin_norm": [{"op": "gain_scale", "target": "linear_attn.norm", "group": "ALL", "value": "21/20"},
                              {"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": "19/20"}]}
        for name, terms in moves.items():
            c = cand(terms)
            ed = os.path.join(td, name)
            rec = apply_family.build(c, base, ed, None, None)
            v = V.verify(base, ed, c, be)
            out[name] = v["passed"] and {t["name"]: t["sha256_edited"] for t in rec["per_tensor"]} == \
                {n: t["sha256_edited"] for n, t in v["per_tensor"].items()}
            if name == "R0":
                out["R0_equals_stage1_spec"] = {t["name"]: t["sha256_edited"] for t in rec["per_tensor"]} == want
            shutil.rmtree(ed)
    finally:
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = all(out.values())
    return out


def apply_family_blob():
    c = os.path.join(ROOT, "corpus", "qwen-self-rewriting", ".cache")
    return os.path.join(c, "qwen35-27b-shard11-f0-tensors.bin"), os.path.join(c, "qwen35-27b-shard11-f0-tensors.index.json")


def t_self():
    """self_propose.py against a stub /v1/completions server (planted replies by seed), with the stand-in counter and a
    synthetic shard 11; then plan.py expands the round's admissions into screening arms"""
    import contextlib
    import http.server
    import io
    import threading
    import plan as P
    import self_propose as SP
    out = {}
    td = tempfile.mkdtemp(prefix="we-self-")
    good = '[{"terms": [{"op": "alog_shift", "group": "Q1", "value": "1/4"}]}, {"terms": [{"op": "dt_shift", "group": "ALL", "value": "1/2"}]}]'
    replies = {SP.seed("S1", 0): "t</think>```json\n%s\n```" % good, SP.seed("S1", 1): "cut while thinking",
               SP.seed("S1", 2): "t</think>```json\n[{\"terms\": [{\"op\": \"gain_scale\", \"target\": \"final_norm\", \"group\": \"ALL\", \"value\": \"11/10\"}]}]\n```"}
    seen_bodies = []

    class H(http.server.BaseHTTPRequestHandler):
        def do_POST(self):
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            seen_bodies.append(body)
            txt = replies.get(body["seed"], "t</think>no block")
            data = json.dumps({"choices": [{"text": txt, "finish_reason": "stop"}],
                               "usage": {"completion_tokens": 10, "prompt_tokens": 5}}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, *a):
            pass
    srv = http.server.HTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        base = os.path.join(td, "base")
        os.makedirs(base)
        make_shard(os.path.join(base, family.SHARD), random.Random(3))
        ids, rows = devstats.load_set(os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"))
        bp = os.path.join(td, "base-devA.jsonl")
        fake_responses(bp, [rows[i] for i in ids], set(ids[:150]))
        r0 = os.path.join(td, "r0.json")
        json.dump(cand([{"op": "dt_shift", "group": "ALL", "value": "1/2"}]), open(r0, "w"))
        r0k = apply_family.keys(json.load(open(r0)))
        import packet as K
        tsha = K.sha(K.template())
        inp = {"round": "S1", "slots": 3, "dev_A": os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"),
               "table": [{"edit": None, "responses": bp}, {"edit": r0, "responses": bp}], "template_sha256": tsha,
               "seen": [{"label": "R0", "identity": r0k["identity"], "effect_key": r0k["effect_key"]}]}
        ip = os.path.join(td, "inputs.json")
        json.dump(inp, open(ip, "w"))
        od = os.path.join(td, "S1")
        r = run([PY, "-I", "-B", os.path.join(HERE, "self_propose.py"), "--inputs", ip, "--server",
                 "http://127.0.0.1:%d" % srv.server_address[1], "--model-dir", base, "--out", od,
                 "--base-shard", os.path.join(base, family.SHARD), "--counter", "approx", "--stop-file", os.path.join(td, "STOP")])
        adm = json.load(open(os.path.join(od, "admission.json")))
        pr = json.load(open(os.path.join(od, "prompt.json")))
        samples = devstats.load_jsonl(os.path.join(od, "samples.jsonl"))
        out["ran"] = r.returncode == 0
        out["prompt_written_before_requests"] = pr["prompt_sha256"] == hashlib.sha256(seen_bodies[0]["prompt"].encode()).hexdigest()
        out["sampling_card_16384"] = all(b["max_tokens"] == 16384 and b["temperature"] == 1.0 and b["presence_penalty"] == 1.5
                                         and b["n"] == 1 for b in seen_bodies)
        out["second_batch_when_slots_left"] = adm["batches"] == 2 and len(samples) == 16 and \
            sorted(s["k"] for s in samples) == list(range(16))
        out["slots_2_of_3_R0_duplicate"] = adm["slots_filled"] == 2 and any(e["by"] in ("effect_key", "identity")
                                                                            for e in adm["equivalent_specs"])
        out["bytes_keys_from_the_shard"] = all(sl.get("bytes_key") for sl in adm["slots"])
        # plan: the round's admissions become screening arms, in slot order
        res = os.path.join(td, "results")
        os.makedirs(os.path.join(res, "self", "S1"))
        shutil.copy(os.path.join(od, "admission.json"), os.path.join(res, "self", "S1", "admission.json"))
        m = {"kind": "1c", "cap_usd": 28, "sets": dev_sets_pinned(), "inputs": [{"path": "corpus/weight-edits/dev.json", "sha256": "x"}],
             "steps": [{"type": "self_round", "round": "S1", "slots": 3, "settings": "S32", "base_devA": bp, "table": [],
                        "template_sha256": tsha},
                       {"type": "self_round", "round": "S2", "slots": 2, "settings": "S32", "base_devA": bp, "table": [],
                        "include_own": ["S1"], "template_sha256": tsha},
                       {"type": "self_confirm", "n": 1, "set": "dev-B", "settings": "S32", "base_devA": bp}]}
        mp, sp = os.path.join(td, "m.json"), os.path.join(td, "s.json")
        json.dump(m, open(mp, "w"))
        out["1c_valid"] = P.check_manifest(m) == []
        P.init(mp, sp, 5.29, 1e6, ROOT, res)
        a = P.next_action(sp, 1e6 + 1800)
        P.report(sp, None, "server_up", 1e6 + 1900, serve_s=100)
        P.report(sp, None, "self_done", 1e6 + 2900)
        st = json.load(open(sp))
        q = [x.get("label") or x["type"] for x in st["queue"]]
        # B2-1: the first admitted slot, built with its own keys, is screened, not "a duplicate of itself"
        a1 = P.next_action(sp, 1e6 + 3000)
        sl = adm["slots"][0]
        os.makedirs(os.path.join(res, "arms", a1["label"], "p2"), exist_ok=True)
        json.dump({"identity": sl["identity"], "effect_key": sl["effect_key"], "bytes_key": sl.get("bytes_key"),
                   "edited_shard": {"sha256": "s"}}, open(os.path.join(res, "arms", a1["label"], "p2", "apply.json"), "w"))
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            P.report(sp, a1["label"], "built", 1e6 + 3060, build_s=60)
        out["B2_1_self_slot_not_its_own_duplicate"] = a1["do"] == "arm" and json.loads(buf.getvalue()).get("duplicate") is None \
            and json.load(open(sp))["arms"][a1["label"]].get("status") == "started"
        # A9-1 on the client path: Stage 3's client.py (pinned, unchanged) against the stub server, with a stand-in
        # transformers module that renders the pinned template (devstats.render_prompt); every request must carry the
        # declared S82 sampling, max_tokens 81,920 included, and the problem's own seed
        stub = os.path.join(td, "stubs", "transformers")
        os.makedirs(stub)
        open(os.path.join(stub, "__init__.py"), "w").write(
            "import sys\nsys.path.insert(0, %r)\nimport devstats\n"
            "class _T:\n    def apply_chat_template(self, msgs, tokenize=False, add_generation_prompt=True, enable_thinking=True):\n"
            "        c = msgs[0]['content']\n        i = c.rfind('\\n')\n        return devstats.render_prompt(c[:i])\n"
            "class AutoTokenizer:\n    @staticmethod\n    def from_pretrained(d):\n        return _T()\n" % HERE)
        del seen_bodies[:]
        S82 = P.sampling("S82")
        cout = os.path.join(td, "client-out")
        env = dict(os.environ, PYTHONPATH=os.path.join(td, "stubs"))
        rc = subprocess.run([PY, "-B", os.path.join(devstats.S3, "client.py"), "--server", "http://127.0.0.1:%d" % srv.server_address[1],
                             "--model-dir", base, "--draw", os.path.join(ROOT, "corpus", "weight-edits", "dev-A.jsonl"),
                             "--arm", "stub", "--sampling", json.dumps(S82), "--out", cout, "--limit", "12",
                             "--stop-file", os.path.join(td, "STOP")], env=env, capture_output=True, text=True).returncode
        meta = json.load(open(os.path.join(cout, "meta.json")))
        want_seeds = {rows[i]["seed"] for i in ids[:12]}
        out["client_never_changes_max_tokens"] = rc == 0 and len(seen_bodies) == 12 and all(
            {k: b[k] for k in S82} == S82 and b["n"] == 1 for b in seen_bodies) and {b["seed"] for b in seen_bodies} == want_seeds \
            and P.assert_sampling("S82", json.dumps(meta["sampling"]))[0] and meta["prompts_equal_to_the_hand_built_form"] >= 11
        out["1c_round_expands_to_arms_in_slot_order"] = a["do"] == "self_round" and \
            q[:2] == ["self-S1-%s" % sl["identity"][:12] for sl in adm["slots"]] and q[2] == "self_round"
    finally:
        srv.shutdown()
        shutil.rmtree(td, ignore_errors=True)
    out["passed"] = all(out.values())
    return out


def main():
    a = sys.argv[1:]
    if a[:1] == ["code-list"]:
        print(code_list(os.path.join(ROOT, "corpus", "weight-edits", "CODE.sha256")), "files")
        return
    which = a[0] if a and not a[0].startswith("--") else "all"
    backend = a[a.index("--backend") + 1] if "--backend" in a else "pure"
    rep = {}
    if which in ("all", "rule"):
        rep["rule"] = t_rule("--slow" in a)
    if which in ("all", "draw"):
        rep["draw"] = t_draw()
    if which in ("all", "p2"):
        rep["p2"] = t_p2(backend)
    if which in ("all", "real"):
        rep["real"] = t_real(backend)
    import contextlib
    import io
    if which in ("all", "plan"):
        with contextlib.redirect_stdout(io.StringIO()):     # plan.report prints its events
            rep["plan"] = t_plan()
    if which in ("all", "packet"):
        rep["packet"] = t_packet()
    if which in ("all", "record"):
        rep["record"] = t_record()
    if which in ("all", "self"):
        with contextlib.redirect_stdout(io.StringIO()):
            rep["self"] = t_self()
    if which in ("all",):
        r = run([PY, "-I", "-B", os.path.join(HERE, "family.py"), "selftest"])
        rep["family"] = {"passed": r.returncode == 0}
    ok = all((v.get("passed") if "passed" in v else all(x is True for x in v.values() if isinstance(x, bool)))
             for v in rep.values())
    rep["passed"] = ok
    print(json.dumps(rep, indent=1))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
