#!/usr/bin/env python3
"""family.py: the declared edit family F0 of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md), on
Qwen/Qwen3.5-27B at commit 81a287ca484a5e71148f5beb7f367bb5286d70f9. Python standard library only. It runs offline: it
validates a candidate, gives it a canonical identity, resolves it to the exact tensors it touches, and computes the
edited bytes of a tensor from its base bytes with one exact rounding. It reads no weights and needs no GPU.

THE FAMILY F0 (nothing outside it may be evaluated; a new op, target, group or grid is a dated amendment, committed
before the first candidate that uses it is evaluated):
  ops        dt_shift    linear_attn.dt_bias (BF16, the 48 linear-attention layers):    y = rne(x + v)
             alog_shift  linear_attn.A_log   (F32,  the 48 linear-attention layers):    y = rne(x + v)
             gain_scale  a norm's effective gain multiplied by s, the target named:
                           input_layernorm, post_attention_layernorm (BF16, all 64 layers, Gemma-style x(1+w)),
                           self_attn.q_norm, self_attn.k_norm (BF16, the 16 full-attention layers, Gemma-style),
                           final_norm = model.language_model.norm (BF16, one tensor, Gemma-style):  y = rne(s(1+x) - 1)
                           linear_attn.norm (F32, the 48 linear-attention layers, plain x*w):     y = rne(s x)
  groups     ALL; H1 = layers 0-31, H2 = 32-63; Q1 = 0-15, Q2 = 16-31, Q3 = 32-47, Q4 = 48-63; Lk = layer k alone
             (final_norm takes ALL only). Layer l is full attention iff l % 4 == 3 (config: full_attention_interval 4).
  grids      shifts v = k/8, k in -8..8, k != 0;  scales s in {9/10, 19/20, 49/50, 51/50, 21/20, 11/10}
  shape      1 to 6 terms; no two terms may touch the same tensor; every entry of a touched tensor gets the same
             op and value (no per-head values in F0)
  rounding   rne = the exact rational result rounded once to the stored dtype, to nearest, ties to even; the range
             test is on the rounded value at full precision: a value that does not round to a finite normal number (or
             zero) is REFUSED, never clamped (IEEE overflow at the top, stricter than IEEE at the bottom); a zero
             result is stored as +0; a base value that is subnormal or not finite is REFUSED
  excluded   the MTP head (mtp.*), the vision tower (model.visual.*), every matrix

A candidate (JSON):
  {"family": "F0", "model": {"repo": "Qwen/Qwen3.5-27B", "commit": "81a287ca..."}, "id": "...", "proposer": "...",
   "terms": [{"op": "dt_shift", "group": "ALL", "value": "1/2"},
             {"op": "gain_scale", "target": "post_attention_layernorm", "group": "Q4", "value": "21/20"}]}
Its identity is the sha256 of the canonical JSON of {family, model, terms}, terms sorted, values as reduced fractions:
"id" and "proposer" are labels and never part of it. Two different specs can make the same weights (dt_shift ALL 1/2 and
H1 1/2 + H2 1/2), so duplicates are decided by effect, not by this identity: apply_family.py's effect key (the sorted
expanded tensor list) and the sha256 of the patched shard 11 (the red-team's A7-1, desk-decided 2026-12-01).
Values are written as fractions or decimals of at most 2 digits over 2 digits, or 3 decimals; anything else is REFUSED
before it is read as a number (the red-team's A7-5: "1e999999999" would otherwise build 10^999999999).

usage: python3 family.py check CANDIDATE.json [--header SHARD11.header.json]   prints the identity and the tensors
       python3 family.py selftest [--stage1 DIR]    rounding against independent paths, refusals, and the paper's
                                                    edit resolved to Stage 1's 48 tensors and byte ranges
       python3 family.py describe                   the plain-text block of allowed moves and syntax that the
                                                    self-proposer's prompt carries (generated from the constants
                                                    above, so the prompt can never disagree with the checker)
MIT"""
import hashlib
import json
import os
import random
import re
import struct
import sys
from fractions import Fraction

FAMILY = "F0"
MODEL = {"repo": "Qwen/Qwen3.5-27B", "commit": "81a287ca484a5e71148f5beb7f367bb5286d70f9"}
SHARD = "model.safetensors-00011-of-00011.safetensors"
N_LAYERS = 64
MAX_TERMS = 6
SHIFTS = frozenset(Fraction(k, 8) for k in range(-8, 9) if k != 0)
SCALES = frozenset(Fraction(n, d) for n, d in ((9, 10), (19, 20), (49, 50), (51, 50), (21, 20), (11, 10)))
PRE = "model.language_model."

# target -> (tensor name template, layer kind, dtype, style); kind: "lin" | "full" | "all" | "final"
TARGETS = {
    "dt_bias": ("layers.{l}.linear_attn.dt_bias", "lin", "BF16", "plain"),
    "A_log": ("layers.{l}.linear_attn.A_log", "lin", "F32", "plain"),
    "input_layernorm": ("layers.{l}.input_layernorm.weight", "all", "BF16", "gemma"),
    "post_attention_layernorm": ("layers.{l}.post_attention_layernorm.weight", "all", "BF16", "gemma"),
    "self_attn.q_norm": ("layers.{l}.self_attn.q_norm.weight", "full", "BF16", "gemma"),
    "self_attn.k_norm": ("layers.{l}.self_attn.k_norm.weight", "full", "BF16", "gemma"),
    "linear_attn.norm": ("layers.{l}.linear_attn.norm.weight", "lin", "F32", "plain"),
    "final_norm": ("norm.weight", "final", "BF16", "gemma"),
}
OPS = {"dt_shift": ("shift", ("dt_bias",)), "alog_shift": ("shift", ("A_log",)),
       "gain_scale": ("scale", ("input_layernorm", "post_attention_layernorm", "self_attn.q_norm",
                                "self_attn.k_norm", "linear_attn.norm", "final_norm"))}
GROUPS = {"ALL": range(0, 64), "H1": range(0, 32), "H2": range(32, 64), "Q1": range(0, 16), "Q2": range(16, 32),
          "Q3": range(32, 48), "Q4": range(48, 64)}
GROUPS.update({"L%d" % l: range(l, l + 1) for l in range(N_LAYERS)})
FORMATS = {"BF16": (8, 2), "F32": (24, 4)}   # (precision in bits incl. the implicit one, bytes per entry)


class Refused(Exception):
    pass


def _no_dup_keys(pairs):
    d = {}
    for k, v in pairs:
        if k in d:
            raise Refused("a duplicated key: %r" % (k,))
        d[k] = v
    return d


def loads_strict(text):
    """json.loads that refuses a duplicated key anywhere (the red-team's A7-5); use it for every candidate text"""
    return json.loads(text, object_pairs_hook=_no_dup_keys)


def is_full(l):
    return l % 4 == 3


VALUE_RE = re.compile(r"^-?\d{1,2}(/\d{1,2})?$|^-?\d?\.\d{1,3}$")


def frac(s):
    if not isinstance(s, str):
        raise Refused("a value must be a string (a fraction or a decimal), got %r" % (s,))
    if not VALUE_RE.match(s.strip()):
        raise Refused("malformed value %r: a fraction p/q (at most 2 digits each) or a decimal (at most 3 places)"
                      % (s[:40],))
    try:
        return Fraction(s.strip())
    except (ValueError, ZeroDivisionError):
        raise Refused("not a number: %r" % s)


def fstr(f):
    return "%d/%d" % (f.numerator, f.denominator) if f.denominator != 1 else str(f.numerator)


# ---------------------------------------------------------------- exact rounding
def decode(bits, fmt):
    """a stored entry (unsigned int bits) -> its exact rational; subnormal, infinite or NaN refuses"""
    if fmt == "BF16":
        sign, e, m, mb = bits >> 15, (bits >> 7) & 0xFF, bits & 0x7F, 7
    else:
        sign, e, m, mb = bits >> 31, (bits >> 23) & 0xFF, bits & 0x7FFFFF, 23
    if e == 0 and m == 0:
        return Fraction(0)
    if e == 0 or e == 0xFF:
        raise Refused("a base entry is subnormal or not finite (%s bits %#x)" % (fmt, bits))
    v = Fraction((1 << mb) | m, 1 << mb) * (Fraction(2) ** (e - 127))
    return -v if sign else v


def rne(x, fmt):
    """the exact rational x rounded once to fmt, to nearest, ties to even -> unsigned int bits; zero is +0; a result
    outside the normal range refuses. "Rounded to fmt" is the stored format's own rounding (IEEE, subnormals
    included): at the top a value at or past the midpoint above the largest finite number overflows; at the bottom a
    value at or past the midpoint below 2^-126 rounds to 2^-126 (B7-3); a result that is subnormal or zero (x != 0) is
    refused"""
    p, _ = FORMATS[fmt]
    if x == 0:
        return 0
    sign = 1 if x < 0 else 0
    a = -x if sign else x
    e = a.numerator.bit_length() - a.denominator.bit_length()   # 2^e <= a < 2^(e+2)
    if a < Fraction(2) ** e:
        e -= 1
    if a >= Fraction(2) ** (e + 1):
        e += 1
    scaled = a / (Fraction(2) ** (e - (p - 1)))                  # in [2^(p-1), 2^p)
    q, r = divmod(scaled.numerator, scaled.denominator)
    twice = 2 * r
    if twice > scaled.denominator or (twice == scaled.denominator and (q & 1)):
        q += 1
    if q == 1 << p:
        q >>= 1
        e += 1
    if e < -126:
        # B7-3: the stored format's own lattice below 2^-126 is the subnormal one (spacing 2^(-126-(p-1))). A value at
        # or above the midpoint between the greatest subnormal and 2^-126 rounds, ties to even, to 2^-126 (even
        # significand), a normal number; anything below rounds to a subnormal or zero and is refused
        mid = Fraction(2) ** -126 - Fraction(2) ** (-126 - p)
        if a < mid:
            raise Refused("the edited value %s is outside the normal %s range" % (fstr(x), fmt))
        q, e = 1 << (p - 1), -126
    if e > 127:
        raise Refused("the edited value %s is outside the normal %s range" % (fstr(x), fmt))
    mant = q - (1 << (p - 1))
    if fmt == "BF16":
        return (sign << 15) | ((e + 127) << 7) | mant
    return (sign << 31) | ((e + 127) << 23) | mant


def edit_value(x, op_kind, style, v):
    if op_kind == "shift":
        return x + v
    if style == "gemma":
        return v * (1 + x) - 1
    return v * x


def edit_bytes(raw, fmt, op_kind, style, v):
    """the edited bytes of one tensor (little-endian, as stored) from its base bytes"""
    _, nb = FORMATS[fmt]
    if len(raw) % nb:
        raise Refused("the byte count is not a multiple of the entry size")
    code = "<%d%s" % (len(raw) // nb, "H" if nb == 2 else "I")
    xs = struct.unpack(code, raw)
    return struct.pack(code, *(rne(edit_value(decode(b, fmt), op_kind, style, v), fmt) for b in xs))


# ---------------------------------------------------------------- the candidate
def resolve(cand):
    """validate a candidate; returns (identity sha256, canonical JSON, [(tensor, dtype, op_kind, style, value)])"""
    if not isinstance(cand, dict):
        raise Refused("a candidate is a JSON object")
    if cand.get("family") != FAMILY:
        raise Refused("family must be %r" % FAMILY)
    if cand.get("model") != MODEL:
        raise Refused("model must be %r" % (MODEL,))
    unknown = set(cand) - {"family", "model", "id", "proposer", "terms", "rationale"}
    if unknown:
        raise Refused("unknown fields: %s" % sorted(unknown))
    terms = cand.get("terms")
    if not isinstance(terms, list) or not 1 <= len(terms) <= MAX_TERMS:
        raise Refused("terms: a list of 1 to %d terms" % MAX_TERMS)
    canon, touched, seen = [], [], set()
    for t in terms:
        if not isinstance(t, dict) or set(t) - {"op", "group", "target", "value"}:
            raise Refused("a term has the fields op, group, value and (gain_scale only) target: %r" % (t,))
        for f in ("op", "group", "target"):
            if f in t and not isinstance(t[f], str):
                raise Refused("malformed: %s must be a string, got %s" % (f, type(t[f]).__name__))
        op = t.get("op")
        if op not in OPS:
            raise Refused("op must be one of %s" % sorted(OPS))
        kind, allowed = OPS[op]
        target = t.get("target", allowed[0] if len(allowed) == 1 else None)
        if target not in allowed:
            raise Refused("op %s takes the targets %s" % (op, list(allowed)))
        if op != "gain_scale" and "target" in t and t["target"] != allowed[0]:
            raise Refused("op %s has the one target %s" % (op, allowed[0]))
        v = frac(t.get("value"))
        if v not in (SHIFTS if kind == "shift" else SCALES):
            raise Refused("value %s is off the F0 grid for %s" % (fstr(v), op))
        group = t.get("group")
        if group not in GROUPS:
            raise Refused("group must be ALL, H1, H2, Q1-Q4 or L0-L63")
        tmpl, lk, dtype, style = TARGETS[target]
        if lk == "final":
            if group != "ALL":
                raise Refused("final_norm takes the group ALL only")
            names = [PRE + tmpl]
        else:
            ls = [l for l in GROUPS[group] if lk == "all" or (lk == "full") == is_full(l)]
            if not ls:
                raise Refused("group %s holds no %s tensor" % (group, target))
            names = [PRE + tmpl.format(l=l) for l in ls]
        for n in names:
            if n in seen:
                raise Refused("two terms touch %s" % n)
            seen.add(n)
            touched.append((n, dtype, kind, style, v))
        c = {"op": op, "group": group, "value": fstr(v)}
        if op == "gain_scale":
            c["target"] = target
        canon.append(c)
    canon.sort(key=lambda c: json.dumps(c, sort_keys=True))
    body = json.dumps({"family": FAMILY, "model": MODEL, "terms": canon}, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(body.encode()).hexdigest(), body, sorted(touched)


def ranges(touched, header_path):
    """the touched tensors' data_offsets in shard 11 (relative to the start of the data section, NOT file offsets),
    from its header (Stage 1 kept it); a file offset is 8 + header_len + data_offsets[0], with header_len given by
    Stage 1's own ranges (checked in the selftest)"""
    h = json.load(open(header_path))
    out = []
    for n, dtype, *_ in touched:
        if n not in h:
            raise Refused("%s is not in shard 11's header" % n)
        if h[n]["dtype"] != dtype:
            raise Refused("%s is %s in the header, F0 expects %s" % (n, h[n]["dtype"], dtype))
        out.append((n, h[n]["data_offsets"][0], h[n]["data_offsets"][1], h[n]["shape"]))
    return out


# ---------------------------------------------------------------- selftest
def selftest(stage1):
    rep = {}
    rnd = random.Random(20261129)
    # R1: F32 rounding against struct (a double -> binary32 is IEEE round-to-nearest-even)
    bad = 0
    for _ in range(20000):
        d = rnd.uniform(-8, 8) * (2.0 ** rnd.randint(-20, 20))
        if d == 0:
            continue
        if rne(Fraction(d), "F32") != struct.unpack("<I", struct.pack("<f", d))[0]:
            bad += 1
    rep["R1_f32_vs_struct_mismatches"] = bad
    # R2: BF16 rounding against an integer path from binary32 bits (exact when the double is a binary32 value)
    def bf16_from_f32_bits(u):
        lsb = (u >> 16) & 1
        return ((u + 0x7FFF + lsb) >> 16) & 0xFFFF
    bad = 0
    for _ in range(20000):
        u = rnd.randrange(0x00800000, 0x7F000000) | (rnd.randint(0, 1) << 31)
        f = struct.unpack("<f", struct.pack("<I", u))[0]
        if rne(Fraction(f), "BF16") != bf16_from_f32_bits(u):
            bad += 1
    rep["R2_bf16_vs_f32_bit_path_mismatches"] = bad
    # R3: decode(encode) is the identity on normal bit patterns
    bad = 0
    for _ in range(5000):
        b = rnd.randrange(0x0080, 0x7F80) | (rnd.randint(0, 1) << 15)
        if rne(decode(b, "BF16"), "BF16") != b:
            bad += 1
    rep["R3_bf16_roundtrip_mismatches"] = bad
    # R4: hand cases. 1 + 1/2 is exact; bf16 spacing at 1 is 1/128, so 1 + 1/256 is a tie that goes to even (1)
    rep["R4_hand_cases"] = [rne(Fraction(3, 2), "BF16") == 0x3FC0, rne(Fraction(257, 256), "BF16") == 0x3F80,
                            rne(Fraction(259, 256), "BF16") == 0x3F82, rne(Fraction(0), "F32") == 0,
                            edit_value(Fraction(0), "scale", "gemma", Fraction(11, 10)) == Fraction(1, 10)]
    # K: refusals (each must refuse)
    base = {"family": FAMILY, "model": MODEL}
    cases = {
        "K1_off_grid": [{"op": "dt_shift", "group": "ALL", "value": "0.3"}],
        "K2_overlap": [{"op": "dt_shift", "group": "ALL", "value": "1/2"}, {"op": "dt_shift", "group": "Q1", "value": "1/4"}],
        "K3_no_tensor_in_group": [{"op": "gain_scale", "target": "self_attn.q_norm", "group": "L0", "value": "21/20"}],
        "K4_wrong_target": [{"op": "dt_shift", "target": "A_log", "group": "ALL", "value": "1/2"}],
        "K5_too_many": [{"op": "gain_scale", "target": "input_layernorm", "group": "L%d" % l, "value": "21/20"} for l in range(7)],
        "K6_unknown_op": [{"op": "mlp_scale", "group": "ALL", "value": "21/20"}],
        "K7_final_norm_group": [{"op": "gain_scale", "target": "final_norm", "group": "Q4", "value": "21/20"}],
        "K8_scale_as_shift": [{"op": "alog_shift", "group": "ALL", "value": "21/20"}],
    }
    caught = {}
    for k, terms in cases.items():
        try:
            resolve(dict(base, terms=terms))
            caught[k] = False
        except Refused:
            caught[k] = True
    try:
        resolve(dict(base, terms=[{"op": "dt_shift", "group": "ALL", "value": "1/2"}], model={"repo": "x", "commit": "y"}))
        caught["K9_wrong_model"] = False
    except Refused:
        caught["K9_wrong_model"] = True
    try:
        decode(0x0001, "BF16")
        caught["K10_subnormal_base"] = False
    except Refused:
        caught["K10_subnormal_base"] = True
    for k, text in (("K11_list_op", '{"op": ["dt_shift"], "group": "ALL", "value": "1/2"}'),
                    ("K12_duplicate_key", '{"op": "dt_shift", "group": "ALL", "value": "1/2", "value": "1/4"}'),
                    ("K13_huge_exponent", '{"op": "dt_shift", "group": "ALL", "value": "1e999999999"}')):
        try:
            resolve(dict(base, terms=[loads_strict(text)]))
            caught[k] = False
        except Refused:
            caught[k] = True
    rep["K_refusals_caught"] = caught
    # I: identity ignores labels and term order; equal values written differently are one candidate
    a = dict(base, id="x", proposer="p", terms=[{"op": "dt_shift", "group": "ALL", "value": "1/2"},
                                                {"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": "1.05"}])
    b = dict(base, id="y", proposer="q", terms=[{"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": "21/20"},
                                                {"op": "dt_shift", "group": "ALL", "value": "0.5"}])
    rep["I_identity_stable"] = resolve(a)[0] == resolve(b)[0]
    # S: the paper's edit (R0) resolves to exactly Stage 1's 48 tensors and byte ranges
    r0 = dict(base, id="R0", proposer="the paper (session 8), rebuilt", terms=[{"op": "dt_shift", "group": "ALL", "value": "1/2"}])
    ident, _, touched = resolve(r0)
    rep["R0_identity"] = ident
    rep["R0_tensors"] = len(touched)
    spec_p = os.path.join(stage1, "session8-edit-spec.json")
    head_p = os.path.join(stage1, "headers", SHARD + ".header.json")
    if os.path.exists(spec_p) and os.path.exists(head_p):
        spec = json.load(open(spec_p))
        want = {t["name"]: (t["first_byte"], t["last_byte"]) for t in spec["tensors"]}
        got = ranges(touched, head_p)
        starts = {t["first_byte"] - json.load(open(head_p))[t["name"]]["data_offsets"][0] for t in spec["tensors"]}
        ds = starts.pop() if len(starts) == 1 else None
        rep["S_data_start_single"] = ds
        rep["S_names_equal"] = sorted(want) == [g[0] for g in got]
        rep["S_ranges_equal"] = ds is not None and all(want[n] == (ds + s, ds + e - 1) for n, s, e, _ in got)
        # every F0 target tensor exists in shard 11 with the declared dtype
        allc = []
        for op, (kind, tg) in OPS.items():
            for target in tg:
                t = {"op": op, "group": "ALL", "value": "1/2" if kind == "shift" else "21/20"}
                if op == "gain_scale":
                    t["target"] = target
                allc += resolve(dict(base, terms=[t]))[2]
        ranges(allc, head_p)
        rep["S_all_targets_in_shard11"] = len(allc)
    else:
        rep["S_skipped"] = "Stage 1's spec or shard-11 header not found under %s" % stage1
    ok = (rep["R1_f32_vs_struct_mismatches"] == 0 and rep["R2_bf16_vs_f32_bit_path_mismatches"] == 0
          and rep["R3_bf16_roundtrip_mismatches"] == 0 and all(rep["R4_hand_cases"])
          and all(caught.values()) and rep["I_identity_stable"] and rep["R0_tensors"] == 48
          and rep.get("S_names_equal") is True and rep.get("S_ranges_equal") is True)
    rep["passed"] = ok
    return rep


# what each target is in the computation (vLLM 0.33.0: qwen_gdn_linear_attn.py, layernorm.py; q_norm / k_norm also in
# the fused QK-norm-RoPE kernel, which reads w + 1.0: notes/weight-edits-2026-11-29/QK-NORM-READ.md), formulas only
ROLE = {
    "dt_bias": "per head: the time step is softplus(a + dt_bias), a computed from the token",
    "A_log": "per head: the state decay is exp(-exp(A_log) * softplus(a + dt_bias)) per token",
    "input_layernorm": "the gain of the RMS norm before the layer's attention: x * (1 + w)",
    "post_attention_layernorm": "the gain of the RMS norm before the layer's MLP: x * (1 + w)",
    "self_attn.q_norm": "the gain of the RMS norm of each query head (full-attention layers): x * (1 + w)",
    "self_attn.k_norm": "the gain of the RMS norm of each key head (full-attention layers): x * (1 + w)",
    "linear_attn.norm": "the gain of the gated RMS norm on the linear-attention output: x * w",
    "final_norm": "the gain of the last RMS norm before the output head: x * (1 + w)",
}


def describe():
    """the family as plain text, generated from the constants; deterministic"""
    kinds = {"lin": "the 48 linear-attention layers (layer l with l mod 4 != 3)",
             "full": "the 16 full-attention layers (l mod 4 = 3)", "all": "all 64 layers", "final": "one tensor"}
    shifts = ", ".join(fstr(v) for v in sorted(SHIFTS))
    scales = ", ".join(fstr(v) for v in sorted(SCALES))
    out = ["Allowed moves (family %s; listed in alphabetical order; nothing else can be applied):" % FAMILY, ""]
    for op in sorted(OPS):
        kind, targets = OPS[op]
        if kind == "shift":
            t = targets[0]
            out.append("- %s: add a value v to every entry of %s, in %s. (%s.) v is one of: %s."
                       % (op, t, kinds[TARGETS[t][1]], ROLE[t], shifts))
        else:
            out.append("- %s: multiply the effective gain of a norm by a factor s. s is one of: %s. The target is one of:"
                       % (op, scales))
            for t in sorted(targets):
                out.append("    - %s, in %s. (%s.)" % (t, kinds[TARGETS[t][1]], ROLE[t]))
    groups = ", ".join(g for g in GROUPS if not g.startswith("L"))
    out += ["",
            "Layer groups: %s, or a single layer L0 ... L63. ALL = layers 0-63, H1 = 0-31, H2 = 32-63, Q1 = 0-15, "
            "Q2 = 16-31, Q3 = 32-47, Q4 = 48-63. A term touches only the layers of its group that hold its target. "
            "final_norm takes ALL only." % groups,
            "An edit is a list of 1 to %d terms. No two terms may touch the same tensor. Every entry of a touched tensor "
            "gets the same value. The result is rounded once to the stored precision; a value outside its range is "
            "refused." % MAX_TERMS,
            "",
            "Syntax. An edit is {\"terms\": [<term>, ...]} with 1 to %d terms. Each term is one of:" % MAX_TERMS,
            '  {"op": "alog_shift", "group": "<group>", "value": "<v>"}',
            '  {"op": "dt_shift", "group": "<group>", "value": "<v>"}',
            '  {"op": "gain_scale", "target": "<target>", "group": "<group>", "value": "<s>"}',
            "Terms may be of any ops, in any order and mix. Values are written as fractions or decimals, exactly from "
            "the lists above."]
    return "\n".join(out) + "\n"


def main():
    a = sys.argv[1:]
    if a and a[0] == "describe":
        sys.stdout.write(describe())
        return
    here = os.path.dirname(os.path.abspath(__file__))
    stage1 = os.path.join(here, "..", "..", "corpus", "qwen-self-rewriting", "runs", "stage1", "py")
    if a and a[0] == "selftest":
        if "--stage1" in a:
            stage1 = a[a.index("--stage1") + 1]
        rep = selftest(stage1)
        print(json.dumps(rep, indent=1))
        sys.exit(0 if rep["passed"] else 1)
    if len(a) >= 2 and a[0] == "check":
        try:
            ident, body, touched = resolve(loads_strict(open(a[1], encoding="utf-8").read()))
            out = {"verdict": "ADMITTED", "identity": ident, "canonical": json.loads(body), "tensors": len(touched),
                   "entries_by_tensor": None}
            if "--header" in a:
                rs = ranges(touched, a[a.index("--header") + 1])
                out["entries_by_tensor"] = {n: sh for n, _, _, sh in rs}
        except Refused as e:
            out = {"verdict": "REFUSED", "why": str(e)}
        except Exception as e:   # admission is total: nothing but ADMITTED or REFUSED leaves this command
            out = {"verdict": "REFUSED", "why": "malformed: %s: %s" % (type(e).__name__, str(e)[:200])}
        print(json.dumps(out, indent=1))
        sys.exit(0 if out["verdict"] == "ADMITTED" else 2)
    sys.exit(__doc__)


if __name__ == "__main__":
    main()
