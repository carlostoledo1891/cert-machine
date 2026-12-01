#!/usr/bin/env python3
"""verify_family_torch.py: the second reader of a candidate's patched checkpoint (row P2 of
notes/weight-edits-2026-11-29/PREREG-draft.md), through the library the engine loads with (safetensors + torch). It
shares NO code with family.py or apply_family.py: it reads the candidate's terms itself, expands them to tensor names
from its own tables, decodes every entry through torch, and checks the declared operation with exact rationals by a
different criterion (y is the representable value nearest to the exact result, ties to the even pattern, decided
against y's two neighbours; family.py instead constructs the rounding). Stage 3's verify_edit_torch.py, generalised.

Checks (exit 0 iff all pass):
  R1  the two shard-11 files hold the same tensor names, dtypes and shapes, and byte-identical headers
  R2  every tensor that differs in any entry is a declared tensor (a declared tensor left bit-identical by its own
      rounding is allowed, counted and listed as declared_bit_identical: the effective changed set is published)
  R3  every entry of every declared tensor: the base entry is zero or normal; t = the declared operation on it as an
      exact rational in integers (shift: x + v; Gemma-style scale: s(1 + x) - 1; plain scale: s x; x = a / 2^k from the
      float torch decodes, v = p / q; no floating-point arithmetic); the edited entry y is zero iff
      t = 0 (and then +0), otherwise normal, and |t - y| <= |t - y'| for both neighbours y' of y, with a tie only to an
      even bit pattern; an infinite neighbour counts as +-2^128 with an even pattern, so a saturated overflow fails
      (B7-2)
  R4  streamed whole, the patched shard differs from the base only inside the byte ranges (from the shard's own header)
      of the declared tensors
  R5  every other file of the two directories is the same file or has the same sha256 (huggingface's .cache folder of
      the base skipped, Stage 3's amendment S3-A1)
It writes the declared names and the sha256 of each declared tensor's edited bytes, so the desk can compare them with
apply_family.py's record and its own expectation.

backends: torch (the default and the only one P2 accepts: safetensors.safe_open, framework "pt") | pure (struct; for
the offline selftest on a machine without torch; the record says which ran).
usage: python3 verify_family_torch.py BASE_DIR EDITED_DIR CANDIDATE.json OUT.json [--backend torch|pure]
MIT"""
import hashlib
import json
import os
import struct
import sys
from fractions import Fraction

SHARD = "model.safetensors-00011-of-00011.safetensors"
P = "model.language_model."
# the family's declaration, written out again here from the pre-registration's text (not imported)
LIN = [l for l in range(64) if l % 4 != 3]
FULL = [l for l in range(64) if l % 4 == 3]
ALLL = list(range(64))
TABLE = {  # target -> (name pattern, layers, dtype, how the gain is read)
    "dt_bias": ("layers.%d.linear_attn.dt_bias", LIN, "BF16", None),
    "A_log": ("layers.%d.linear_attn.A_log", LIN, "F32", None),
    "input_layernorm": ("layers.%d.input_layernorm.weight", ALLL, "BF16", "one_plus_w"),
    "post_attention_layernorm": ("layers.%d.post_attention_layernorm.weight", ALLL, "BF16", "one_plus_w"),
    "self_attn.q_norm": ("layers.%d.self_attn.q_norm.weight", FULL, "BF16", "one_plus_w"),
    "self_attn.k_norm": ("layers.%d.self_attn.k_norm.weight", FULL, "BF16", "one_plus_w"),
    "linear_attn.norm": ("layers.%d.linear_attn.norm.weight", LIN, "F32", "w"),
    "final_norm": ("norm.weight", None, "BF16", "one_plus_w"),
}
OPTARGET = {"dt_shift": "dt_bias", "alog_shift": "A_log"}


def group_layers(g):
    if g == "ALL":
        return range(64)
    if g in ("H1", "H2"):
        return range(0, 32) if g == "H1" else range(32, 64)
    if len(g) == 2 and g[0] == "Q" and g[1] in "1234":
        q = int(g[1]) - 1
        return range(16 * q, 16 * q + 16)
    if g.startswith("L") and g[1:].isdigit() and 0 <= int(g[1:]) < 64 and str(int(g[1:])) == g[1:]:
        return range(int(g[1:]), int(g[1:]) + 1)
    raise ValueError("unknown group %r" % g)


def declared(cand):
    """{tensor name: (dtype, kind, value)}; kind in shift | scale_one_plus_w | scale_w"""
    out = {}
    for t in cand["terms"]:
        op = t["op"]
        v = Fraction(str(t["value"]).strip())
        if op in OPTARGET:
            target, kind = OPTARGET[op], "shift"
        elif op == "gain_scale":
            target = t["target"]
            kind = "scale_" + TABLE[target][3]
        else:
            raise ValueError("unknown op %r" % op)
        pat, layers, dtype, _ = TABLE[target]
        if layers is None:
            names = [P + pat]
        else:
            g = set(group_layers(t["group"]))
            names = [P + pat % l for l in layers if l in g]
        for n in names:
            if n in out:
                raise ValueError("two terms touch %s" % n)
            out[n] = (dtype, kind, v)
    return out


# ---------------------------------------------------------------- backends
WIDTH = {"BF16": 16, "F32": 32}


class TorchBackend:
    name = "torch"

    def __init__(self):
        import torch
        from safetensors import safe_open
        self.torch, self.safe_open = torch, safe_open
        self.version = "torch %s" % torch.__version__

    def open(self, path):
        return self.safe_open(path, framework="pt")

    def names(self, f):
        return set(f.keys())

    def meta(self, f, name):
        try:                      # the header's dtype and shape, without loading the tensor
            sl = f.get_slice(name)
            return str(sl.get_dtype()), tuple(sl.get_shape())
        except AttributeError:
            t = f.get_tensor(name)
            return self._dt(t), tuple(t.shape)

    def _dt(self, t):
        T = self.torch
        return {T.bfloat16: "BF16", T.float32: "F32", T.float16: "F16", T.int64: "I64", T.int32: "I32",
                T.uint8: "U8", T.int8: "I8", T.bool: "BOOL", T.float64: "F64"}.get(t.dtype, str(t.dtype))

    def _ints(self, t):
        T = self.torch
        size = t.element_size()
        iv = {1: T.uint8, 2: T.int16, 4: T.int32, 8: T.int64}[size]
        return t.contiguous().view(iv)

    def equal(self, fa, fb, name):
        return bool(self.torch.equal(self._ints(fa.get_tensor(name)), self._ints(fb.get_tensor(name))))

    def entries(self, f, name):
        """(unsigned bit patterns, exact values as Python floats) of every entry"""
        t = f.get_tensor(name).flatten()
        w = t.element_size() * 8
        bits = [b & ((1 << w) - 1) for b in self._ints(t).tolist()]
        return bits, t.float().tolist()

    def values_of_bits(self, bits, dtype):
        T = self.torch
        w = WIDTH[dtype]
        signed = [b - (1 << w) if b >= 1 << (w - 1) else b for b in bits]
        it, ft = (T.int16, T.bfloat16) if dtype == "BF16" else (T.int32, T.float32)
        return T.tensor(signed, dtype=it).view(ft).float().tolist()

    def raw(self, f, name):
        t = f.get_tensor(name).contiguous()
        return self._ints(t).numpy().tobytes() if hasattr(t, "numpy") else bytes(t.untyped_storage())


class PureBackend:
    """struct-based reader for the offline selftest only (P2 requires the torch backend)"""
    name = "pure"
    version = "struct (offline selftest)"

    class F:
        def __init__(self, path):
            with open(path, "rb") as fh:
                n = int.from_bytes(fh.read(8), "little")
                self.h = json.loads(fh.read(n))
            self.h.pop("__metadata__", None)
            self.path, self.ds = path, 8 + n

        def get(self, name):
            s, e = self.h[name]["data_offsets"]
            with open(self.path, "rb") as fh:
                fh.seek(self.ds + s)
                return fh.read(e - s)

    def open(self, path):
        return self.F(path)

    def names(self, f):
        return set(f.h)

    def meta(self, f, name):
        return f.h[name]["dtype"], tuple(f.h[name]["shape"])

    def equal(self, fa, fb, name):
        return fa.get(name) == fb.get(name)

    def entries(self, f, name):
        dt = f.h[name]["dtype"]
        b = f.get(name)
        if dt == "BF16":
            bits = list(struct.unpack("<%dH" % (len(b) // 2), b))
        else:
            bits = list(struct.unpack("<%dI" % (len(b) // 4), b))
        return bits, self.values_of_bits(bits, dt)

    def values_of_bits(self, bits, dtype):
        if dtype == "BF16":
            return [struct.unpack("<f", struct.pack("<I", (b & 0xFFFF) << 16))[0] for b in bits]
        return [struct.unpack("<f", struct.pack("<I", b & 0xFFFFFFFF))[0] for b in bits]

    def raw(self, f, name):
        return f.get(name)


# ---------------------------------------------------------------- the checks
def normal_or_zero(b, dtype):
    if dtype == "BF16":
        e, m = (b >> 7) & 0xFF, b & 0x7F
    else:
        e, m = (b >> 23) & 0xFF, b & 0x7FFFFF
    return (e == 0 and m == 0) or 0 < e < 0xFF


def exact_target_int(xf, kind, v):
    """t = the declared operation on the entry x (a Python float, exact) as an integer pair (T, D), D > 0: integers
    only (x = a / den with den a power of two, v = p / q), so no rounding can enter"""
    a, den = xf.as_integer_ratio()
    p, q = v.numerator, v.denominator
    if kind == "shift":
        return a * q + p * den, q * den
    if kind == "scale_one_plus_w":
        return p * (den + a) - q * den, q * den
    return p * a, q * den


def check_tensor(be, fb, fe, name, dtype, kind, v):
    xb, xv = be.entries(fb, name)
    yb, yv = be.entries(fe, name)
    if len(xb) != len(yb):
        return {"bad": len(xb) + len(yb), "why": "entry counts differ"}
    w = WIDTH[dtype]
    sign = 1 << (w - 1)
    bad, why = 0, []
    up, dn = [], []
    for b in yb:   # the neighbours of y in the format's order (bit pattern +-1 within the same sign)
        up.append((b + 1) & ((1 << w) - 1))
        dn.append((b - 1) & ((1 << w) - 1) if b & (sign - 1) else b)
    upv = be.values_of_bits(up, dtype)
    dnv = be.values_of_bits(dn, dtype)
    inf = (float("inf"), float("-inf"))
    top = 2 ** 128          # B7-2: past the largest finite number, the format's next value (both formats' emax is 127)
    for i in range(len(xb)):
        if not normal_or_zero(xb[i], dtype):
            bad += 1
            why.append("base entry %d is subnormal or not finite" % i)
            continue
        T, D = exact_target_int(xv[i], kind, v)
        y = yb[i]
        if T == 0 or y & (sign - 1) == 0:
            if not (T == 0 and y == 0):
                bad += 1
                why.append("entry %d: zero mismatch" % i)
            continue
        if not normal_or_zero(y, dtype):
            bad += 1
            why.append("entry %d: the edited value is not normal" % i)
            continue
        yn, yd = yv[i].as_integer_ratio()
        dy = abs(T * yd - yn * D)                     # |t - y| = dy / (D yd)
        ok = True
        for nv, nb in ((upv[i], up[i]), (dnv[i], dn[i])):
            if nb == y or nv != nv:
                continue
            if nv in inf:        # B7-2: the overflow boundary is tested, not skipped; an infinity's pattern is even
                nn, nd = (top if nv > 0 else -top), 1
                dz = abs(T * nd - nn * D)
                if dz * yd < dy * nd or (dz * yd == dy * nd and (y & 1)):
                    ok = False
                continue
            nn, nd = nv.as_integer_ratio()
            dz = abs(T * nd - nn * D)                 # |t - y'| = dz / (D nd)
            lhs, rhs = dz * yd, dy * nd               # compare |t - y'| with |t - y|
            if lhs < rhs or (lhs == rhs and (y & 1)):
                ok = False
        if not ok:
            bad += 1
            if len(why) < 5:
                why.append("entry %d: not the nearest value to the declared result (ties to even)" % i)
    return {"bad": bad, "why": why[:5], "entries": len(xb),
            "entries_unchanged": sum(1 for i in range(len(xb)) if xb[i] == yb[i])}


def header(path):
    with open(path, "rb") as f:
        n = int.from_bytes(f.read(8), "little")
        hb = f.read(n)
    return hb, 8 + n


def outside_ranges(base_p, ed_p, ranges):
    """count the bytes that differ outside the given [start, end) ranges, streaming both files"""
    rs = sorted(ranges)
    outside, pos = 0, 0
    with open(base_p, "rb") as fa, open(ed_p, "rb") as fb:
        while True:
            a, b = fa.read(1 << 22), fb.read(1 << 22)
            if not a and not b:
                break
            if len(a) != len(b):
                return -1
            end = pos + len(a)
            if a != b:
                masked = bytearray(a)
                for s, e in rs:
                    if e <= pos or s >= end:
                        continue
                    lo, hi = max(s, pos), min(e, end)
                    masked[lo - pos:hi - pos] = b[lo - pos:hi - pos]
                if bytes(masked) != b:
                    outside += sum(1 for k in range(len(a)) if masked[k] != b[k])
            pos = end
    return outside


def fsha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 22), b""):
            h.update(b)
    return h.hexdigest()


def verify(base, edited, cand, be):
    decl = declared(cand)
    pb, pe = os.path.join(base, SHARD), os.path.join(edited, SHARD)
    fb, fe = be.open(pb), be.open(pe)
    nb, ne = be.names(fb), be.names(fe)
    hb, ds = header(pb)
    he, _ = header(pe)
    meta_bad = sorted(n for n in nb ^ ne)
    differ, undeclared_missing = [], [n for n in decl if n not in nb]
    for n in sorted(nb & ne):
        if be.meta(fb, n) != be.meta(fe, n):
            meta_bad.append(n)
            continue
        if not be.equal(fb, fe, n):
            differ.append(n)
    per, bad_ops = {}, []
    for n, (dtype, kind, v) in sorted(decl.items()):
        if n not in nb or n not in ne:
            continue
        if be.meta(fb, n)[0] != dtype:
            bad_ops.append(n)
            per[n] = {"why": "dtype %s, the declaration says %s" % (be.meta(fb, n)[0], dtype)}
            continue
        r = check_tensor(be, fb, fe, n, dtype, kind, v)
        r["sha256_edited"] = hashlib.sha256(be.raw(fe, n)).hexdigest()
        per[n] = r
        if r["bad"]:
            bad_ops.append(n)
    h = json.loads(hb)
    rngs = [(ds + h[n]["data_offsets"][0], ds + h[n]["data_offsets"][1]) for n in decl if n in h]
    outside = outside_ranges(pb, pe, rngs)
    files = {}
    for f in sorted(set(os.listdir(base)) | set(os.listdir(edited))):
        if f == SHARD or f.endswith(".part"):
            continue
        if f == ".cache" and os.path.isdir(os.path.join(base, f)):
            files[f] = "skipped: huggingface download metadata (a folder in the base checkout)"
            continue
        a, b = os.path.join(base, f), os.path.join(edited, f)
        if os.path.isfile(a) and os.path.isfile(b):
            files[f] = "the same file (link)" if os.path.samefile(a, b) else fsha(a) == fsha(b)
        else:
            files[f] = False
    undeclared = sorted(set(differ) - set(decl))
    checks = {"R1_names_dtypes_shapes_headers": not meta_bad and hb == he and not undeclared_missing,
              "R2_only_declared_differ": not undeclared,
              "R3_every_entry_is_the_declared_operation": not bad_ops,
              "R4_bytes_differ_only_inside_declared_ranges": outside == 0,
              "R5_other_files_identical": all(x is not False for x in files.values())}
    return {"backend": be.name, "backend_version": be.version, "declared": sorted(decl), "declared_count": len(decl),
            "tensors_in_shard": len(nb), "tensors_that_differ": len(differ), "undeclared_that_differ": undeclared,
            "declared_bit_identical": sorted(set(decl) - set(differ)), "mismatched_meta": meta_bad,
            "declared_missing": undeclared_missing, "declared_failing": bad_ops,
            "bytes_differing_outside_ranges": outside, "edited_shard_sha256": fsha(pe),
            "per_tensor": per, "other_files": files, "checks": checks, "passed": all(checks.values())}


def main():
    a = sys.argv[1:]
    backend = "torch"
    if "--backend" in a:
        i = a.index("--backend")
        backend = a[i + 1]
        del a[i:i + 2]
    if len(a) != 4:
        sys.exit(__doc__)
    base, edited, cand_p, out = a
    be = TorchBackend() if backend == "torch" else PureBackend() if backend == "pure" else sys.exit("unknown backend")
    def no_dup(pairs):     # B7-1: a duplicated key refuses the candidate's text, as admission does (own code)
        keys = [k for k, _ in pairs]
        if len(set(keys)) != len(keys):
            raise ValueError("a duplicated key in the candidate's JSON")
        return dict(pairs)
    try:
        rec = verify(base, edited, json.load(open(cand_p, encoding="utf-8"), object_pairs_hook=no_dup), be)
    except (ValueError, KeyError) as e:
        rec = {"backend": be.name, "passed": False, "error": "%s: %s" % (type(e).__name__, e)}
    rec["candidate_sha256"] = hashlib.sha256(open(cand_p, "rb").read()).hexdigest()
    with open(out, "w") as f:
        json.dump(rec, f, indent=1)
    print("EDIT-SECOND-READER", "PASS" if rec["passed"] else "FAIL", rec["backend"])
    sys.exit(0 if rec["passed"] else 1)


if __name__ == "__main__":
    main()
