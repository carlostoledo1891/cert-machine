#!/usr/bin/env python3
"""apply_family.py: builds the patched shard 11 of any candidate that family.py ADMITS, from the base bytes, with one
exact rounding (family.edit_bytes), and records the touched tensors' sha256 so the desk can compare (row P2 of
notes/weight-edits-2026-11-29/PREREG-draft.md). Stage 3's apply_edit.py, generalised from the one paper edit to F0.
Python standard library only.

Two keys beside family.py's identity (amendment proposed 2026-12-01 after the red-team's A7-1; family.py unchanged):
  effect key  sha256 of the canonical JSON of the sorted list [tensor name, dtype, op kind, style, exact value "p/q"]
              after expansion. `dt_shift ALL +1/2`, `H1 +1/2 + H2 +1/2` and `Q1..Q4 +1/2` have three identities and
              one effect key. Decided from the spec alone.
  bytes key   sha256 of the canonical JSON of the sorted list [tensor name, sha256 of its edited bytes] over the tensors
              whose edited bytes DIFFER from the base. Bound to the pinned base: two specs with one bytes key give the
              same patched shard 11 (its sha256 is recorded too). An empty list is a no-op and is refused.

Build (any failure refuses; nothing is written over the base directory):
  1. family.resolve(candidate): identity, canonical terms, the touched tensors (name, dtype, op kind, style, value);
  2. shard 11's header is read from the base shard itself (8-byte little-endian length, then JSON); with --header, its
     bytes must equal that file (Stage 1's committed copy); the byte ranges come from family.ranges on it;
  3. per tensor: the base bytes; with --pins (corpus/weight-edits/F0-TENSORS.json), their sha256 must equal the pin;
     the edited bytes = family.edit_bytes (exact rationals, rounded once, ties to even; a refusal refuses the build);
  4. the bytes key; an empty one (no byte changes) refuses the candidate as a no-op (exit 3, not a P2 failure);
  5. OUT gets a hard link (or symlink) to every base file but shard 11, which is a fresh copy patched inside the
     ranges; both shard-11 files are then streamed whole: every byte outside the ranges equal, every byte inside the
     edited one; the patched shard's sha256 is recorded.

usage: apply_family.py build  --cand C.json --base DIR --out DIR --record R.json [--header H] [--pins F0-TENSORS.json]
       apply_family.py expect --cand C.json [--blob B --index I | --shard S]   the desk's (or the pod's) expected
                              hashes and keys, from the fetched base tensors or a shard; prints JSON
       apply_family.py check-base --shard S --pins F0-TENSORS.json [--header H]   the 305 base tensors against their pins
       apply_family.py keys   --cand C.json                                     identity and effect key (no bytes)
       apply_family.py fetch-base --blob B --index I --pins-out P [--header H]   HTTP range reads of the 305 F0 tensors
                              of shard 11 at the pinned commit (1.48 MB); then `pin`
       apply_family.py pin --blob B --index I --pins-out P   F0-TENSORS.json from the fetched tensors (no network); R0's 48
                              checked against Stage 1's spec
  (edited_sha256_all_tensors here concatenates the touched tensors in sorted-name order, family.resolve's order; Stage
   1's spec concatenates in layer order, so `pin` recomputes that one in the spec's order)
MIT"""
import argparse
import hashlib
import json
import os
import shutil
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import family  # noqa: E402

SHARD = family.SHARD
STAGE1 = os.path.join(ROOT, "corpus", "qwen-self-rewriting", "runs", "stage1", "py")
STAGE1_HEADER = os.path.join(STAGE1, "headers", SHARD + ".header.json")
HF = "https://huggingface.co/%s/resolve/%s/%s" % (family.MODEL["repo"], family.MODEL["commit"], SHARD)


class Refused(Exception):
    pass


def sha(b):
    return hashlib.sha256(b).hexdigest()


def sha_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 22), b""):
            h.update(b)
    return h.hexdigest()


def canon_json(x):
    return json.dumps(x, sort_keys=True, separators=(",", ":"))


def resolve(cand):
    try:
        return family.resolve(cand)
    except family.Refused as e:
        raise Refused("family.py refuses the candidate: %s" % e)


def effect_list(touched):
    return sorted([n, dt, kind, style, family.fstr(v)] for n, dt, kind, style, v in touched)


def effect_key(touched):
    return sha(canon_json(effect_list(touched)).encode())


def keys(cand):
    ident, body, touched = resolve(cand)
    return {"identity": ident, "effect_key": effect_key(touched), "canonical": json.loads(body), "tensors": len(touched)}


def read_header(shard_path):
    with open(shard_path, "rb") as f:
        n = int.from_bytes(f.read(8), "little")
        hb = f.read(n)
    if len(hb) != n:
        raise Refused("a short header")
    return hb, 8 + n


def edited(cand, read_raw, header_path, data_start, pins=None):
    """the edited bytes of every touched tensor. read_raw(name, first_byte, nbytes) -> base bytes"""
    ident, body, touched = resolve(cand)
    try:
        rs = family.ranges(touched, header_path)
    except family.Refused as e:
        raise Refused(str(e))
    out = []
    for (name, dtype, kind, style, v), (_, s, e, shape) in zip(touched, rs):
        nb = family.FORMATS[dtype][1]
        cnt = 1
        for d in shape:
            cnt *= d
        if e - s != cnt * nb:
            raise Refused("%s: the header's range does not match its shape and dtype" % name)
        raw = read_raw(name, data_start + s, e - s)
        if len(raw) != e - s:
            raise Refused("%s: a short read" % name)
        if pins is not None:
            p = pins.get(name)
            if not p or p["sha256_base"] != sha(raw) or p["first_byte"] != data_start + s:
                raise Refused("%s: the base bytes or range differ from F0-TENSORS.json" % name)
        try:
            y = family.edit_bytes(raw, dtype, kind, style, v)
        except family.Refused as ex:
            raise Refused("%s: %s" % (name, ex))
        same = sum(1 for k in range(0, len(raw), nb) if raw[k:k + nb] == y[k:k + nb])
        out.append({"name": name, "dtype": dtype, "op": kind, "style": style, "value": family.fstr(v),
                    "first_byte": data_start + s, "last_byte": data_start + e - 1, "entries": cnt,
                    "entries_unchanged": same, "sha256_base": sha(raw), "sha256_edited": sha(y), "_bytes": y})
    changed = sorted([t["name"], t["sha256_edited"]] for t in out if t["sha256_edited"] != t["sha256_base"])
    cat = hashlib.sha256()
    for t in out:
        cat.update(t["_bytes"])
    return {"identity": ident, "canonical": json.loads(body), "effect_key": effect_key(touched),
            "bytes_key": sha(canon_json(changed).encode()), "tensors_changed": len(changed), "noop": not changed,
            "edited_sha256_all_tensors": cat.hexdigest(), "per_tensor": out}


def public(rec):
    r = dict(rec)
    r["per_tensor"] = [{k: v for k, v in t.items() if k != "_bytes"} for t in rec["per_tensor"]]
    return r


def shard_reader(path):
    def rd(name, first, n):
        with open(path, "rb") as f:
            f.seek(first)
            return f.read(n)
    return rd


def blob_reader(blob, index):
    idx = json.load(open(index))
    data = open(blob, "rb").read()

    def rd(name, first, n):
        t = idx["tensors"].get(name)
        if not t or t["first_byte"] != first or t["bytes"] != n:
            raise Refused("%s is not in the fetched base tensors at that range" % name)
        b = data[t["blob_offset"]:t["blob_offset"] + n]
        if sha(b) != t["sha256_base"]:
            raise Refused("%s: the fetched bytes do not hash to their index" % name)
        return b
    return rd, idx


def header_file_for(shard, header, tmpdir):
    """the path of a header JSON equal to the shard's own header bytes, and the data start"""
    hb, ds = read_header(shard)
    if header:
        if open(header, "rb").read() != hb:
            raise Refused("the base shard's header differs from %s" % header)
        return header, ds
    p = os.path.join(tmpdir, "shard11.header.json")
    with open(p, "wb") as f:
        f.write(hb)
    return p, ds


def build(cand, base, out, header=None, pins=None):
    t0 = time.time()
    base_shard = os.path.join(base, SHARD)
    os.makedirs(out, exist_ok=False)
    try:
        hp, ds = header_file_for(base_shard, header, out)
        rec = edited(cand, shard_reader(base_shard), hp, ds, pins)
        if not header:
            os.remove(hp)
        if rec["noop"]:
            raise Refused("a no-op: the edited bytes equal the base bytes in every touched tensor")
        links = {}
        for f in sorted(os.listdir(base)):
            src, dst = os.path.join(base, f), os.path.join(out, f)
            if f == SHARD or not os.path.isfile(src):
                continue
            try:
                os.link(src, dst)
                links[f] = "hard link"
            except OSError:
                os.symlink(os.path.abspath(src), dst)
                links[f] = "symlink"
        tmp = os.path.join(out, SHARD + ".part")
        shutil.copyfile(base_shard, tmp)
        with open(tmp, "r+b") as f:
            for t in rec["per_tensor"]:
                f.seek(t["first_byte"])
                f.write(t["_bytes"])
            f.flush()
            os.fsync(f.fileno())
        rngs = sorted((t["first_byte"], t["first_byte"] + len(t["_bytes"]), t["_bytes"]) for t in rec["per_tensor"])
        outside, inside, pos, h = 0, 0, 0, hashlib.sha256()
        with open(base_shard, "rb") as fb, open(tmp, "rb") as fe:
            while True:
                b, e = fb.read(1 << 22), fe.read(1 << 22)
                if not b and not e:
                    break
                if len(b) != len(e):
                    raise Refused("the two shard-11 files differ in length")
                h.update(e)
                end = pos + len(b)
                want = bytearray(b)
                for s0, e0, y in rngs:
                    if e0 <= pos or s0 >= end:
                        continue
                    lo, hi = max(s0, pos), min(e0, end)
                    want[lo - pos:hi - pos] = y[lo - s0:hi - s0]
                if bytes(want) != e:
                    # localise: outside the ranges, or inside with the wrong bytes
                    for k in range(len(b)):
                        if want[k] != e[k]:
                            a = pos + k
                            if any(s0 <= a < e0 for s0, e0, _ in rngs):
                                inside += 1
                            else:
                                outside += 1
                pos = end
        if outside or inside:
            raise Refused("the patched shard differs outside the ranges (%d bytes) or inside (%d bytes)" % (outside, inside))
        os.rename(tmp, os.path.join(out, SHARD))
        r = public(rec)
        r.update({"what": "a candidate's patched shard 11, built by apply_family.py", "edited_shard": {
            "file": SHARD, "bytes": pos, "sha256": h.hexdigest()}, "base_shard_sha256": sha_file(base_shard),
            "outside_ranges_equal": True, "links": links, "header_pinned": bool(header), "pins_checked": pins is not None,
            "seconds": round(time.time() - t0, 1), "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
        return r
    except Exception:
        shutil.rmtree(out, ignore_errors=True)
        raise


# ---------------------------------------------------------------- the 305 base tensors, by HTTP range reads
def all_f0_touched():
    allc = []
    for op, (kind, tg) in family.OPS.items():
        for target in tg:
            t = {"op": op, "group": "ALL", "value": "1/2" if kind == "shift" else "21/20"}
            if op == "gain_scale":
                t["target"] = target
            allc += family.resolve({"family": family.FAMILY, "model": family.MODEL, "terms": [t]})[2]
    return sorted(allc)


def fetch_base(blob, index, pins_out, header):
    import urllib.request
    hdr = {"User-Agent": "cert-machine-weight-edits/1.0"}

    def get(url, first, last):
        req = urllib.request.Request(url, headers=dict(hdr, Range="bytes=%d-%d" % (first, last)))
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read(), r.geturl()
    total = 0
    b8, url = get(HF, 0, 7)
    total += 8
    n = int.from_bytes(b8, "little")
    hb, _ = get(url, 8, 8 + n - 1)
    total += len(hb)
    if open(header, "rb").read() != hb:
        raise Refused("shard 11's header at the pinned commit differs from Stage 1's copy")
    ds = 8 + n
    touched = all_f0_touched()
    rs = family.ranges(touched, header)
    data, idx = bytearray(), {}
    for (name, dtype, *_), (_, s, e, shape) in zip(touched, rs):
        b, _ = get(url, ds + s, ds + e - 1)
        if len(b) != e - s:
            raise Refused("%s: a short range read" % name)
        total += len(b)
        idx[name] = {"dtype": dtype, "shape": shape, "first_byte": ds + s, "bytes": e - s, "blob_offset": len(data),
                     "sha256_base": sha(b)}
        data += b
    with open(blob, "wb") as f:
        f.write(data)
    meta = {"model": family.MODEL, "shard": SHARD, "header_sha256": sha(hb), "data_start": ds,
            "blob_sha256": sha(bytes(data)), "bytes_fetched": total,
            "fetched_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "tensors": idx}
    json.dump(meta, open(index, "w"), indent=1)
    return pin(blob, index, pins_out, header)


def pin(blob, index, pins_out, header):
    """F0-TENSORS.json from the fetched tensors (no network); R0's 48 checked against Stage 1's spec, tensor by
    tensor and concatenated in the spec's own (layer) order"""
    rd, idx = blob_reader(blob, index)
    hb = open(header, "rb").read()
    if sha(hb) != idx["header_sha256"]:
        raise Refused("the header file differs from the fetched header")
    spec = json.load(open(os.path.join(STAGE1, "session8-edit-spec.json")))
    r0 = edited({"family": "F0", "model": family.MODEL, "terms": [{"op": "dt_shift", "group": "ALL", "value": "1/2"}]},
                rd, header, idx["data_start"])
    by = {t["name"]: t for t in r0["per_tensor"]}
    want = {t["name"]: (t["sha256_base"], t["edited"]["a"]["sha256"]) for t in spec["tensors"]}
    got = {n: (t["sha256_base"], t["sha256_edited"]) for n, t in by.items()}
    cat = hashlib.sha256()
    for t in spec["tensors"]:
        cat.update(by[t["name"]]["_bytes"]) if t["name"] in by else None
    r0_ok = got == want and cat.hexdigest() == spec["edited_sha256_all_tensors"]["a"]
    pins = {"what": "the base bytes of the 305 tensors family F0 can touch, in shard 11 of Qwen/Qwen3.5-27B at the pinned "
                    "commit, read by HTTP range requests (apply_family.py fetch-base); no weights, only ranges and sha256",
            "model": family.MODEL, "shard": SHARD, "shard_sha256_pinned": "d947ce7483c4109b55039f1359f4494d22390cf123568100abd89816802f097d",
            "header_sha256": idx["header_sha256"], "header_equals_stage1_copy": True, "data_start": idx["data_start"],
            "bytes_fetched": idx["bytes_fetched"], "fetched_utc": idx.get("fetched_utc"), "blob_sha256": idx["blob_sha256"],
            "r0_equals_stage1_spec": r0_ok,
            "tensors": {k: {x: v[x] for x in ("dtype", "shape", "first_byte", "bytes", "sha256_base")} for k, v in idx["tensors"].items()}}
    json.dump(pins, open(pins_out, "w"), indent=1)
    return {"tensors": len(idx["tensors"]), "bytes_fetched": idx["bytes_fetched"], "r0_equals_stage1_spec": r0_ok}


def check_base(shard, pins_path, header):
    """the pod's base shard 11 against F0-TENSORS.json: its header equals Stage 1's copy, and every one of the 305
    tensors' bytes hash to the pin"""
    pins = json.load(open(pins_path))
    hb, ds = read_header(shard)
    bad = []
    if sha(hb) != pins["header_sha256"] or open(header, "rb").read() != hb or ds != pins["data_start"]:
        bad.append("the header")
    rd = shard_reader(shard)
    for n, t in sorted(pins["tensors"].items()):
        if sha(rd(n, t["first_byte"], t["bytes"])) != t["sha256_base"]:
            bad.append(n)
    return {"tensors": len(pins["tensors"]), "differ": bad, "passed": not bad}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["build", "expect", "keys", "fetch-base", "pin", "check-base"])
    ap.add_argument("--cand")
    ap.add_argument("--base")
    ap.add_argument("--out")
    ap.add_argument("--record")
    ap.add_argument("--header")
    ap.add_argument("--pins")
    ap.add_argument("--blob")
    ap.add_argument("--index")
    ap.add_argument("--shard")
    ap.add_argument("--pins-out")
    a = ap.parse_args()
    try:
        if a.cmd == "fetch-base":
            print(json.dumps(fetch_base(a.blob, a.index, a.pins_out, a.header or STAGE1_HEADER)))
            return
        if a.cmd == "pin":
            print(json.dumps(pin(a.blob, a.index, a.pins_out, a.header or STAGE1_HEADER)))
            return
        if a.cmd == "check-base":
            r = check_base(a.shard, a.pins, a.header or STAGE1_HEADER)
            print(json.dumps(r))
            sys.exit(0 if r["passed"] else 1)
        try:     # B7-1: the candidate TEXT is read as family.py check reads it (a duplicated key refuses)
            cand = family.loads_strict(open(a.cand, encoding="utf-8").read())
        except (family.Refused, ValueError) as e:
            raise Refused("family.py refuses the candidate's text: %s" % e)
        if a.cmd == "keys":
            print(json.dumps(keys(cand), indent=1))
            return
        pins = json.load(open(a.pins))["tensors"] if a.pins else None
        if a.cmd == "expect":
            if a.blob:
                rd, idx = blob_reader(a.blob, a.index)
                rec = edited(cand, rd, a.header or STAGE1_HEADER, idx["data_start"], pins)
            else:
                import tempfile
                with tempfile.TemporaryDirectory() as td:
                    hp, ds = header_file_for(a.shard, a.header, td)
                    rec = edited(cand, shard_reader(a.shard), hp, ds, pins)
            print(json.dumps(public(rec), indent=1))
            return
        if not (a.base and a.out and a.record):
            sys.exit("build needs --base, --out and --record")
        rec = build(cand, a.base, a.out, a.header, pins)
        with open(a.record, "w") as f:
            json.dump(rec, f, indent=1)
        print("EDIT-OK", rec["identity"], rec["bytes_key"], rec["edited_shard"]["sha256"])
    except Refused as e:
        noop = str(e).startswith("a no-op")
        if a.record and a.cmd == "build":
            with open(a.record, "w") as f:
                json.dump({"refused": str(e), "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, f, indent=1)
        print("REFUSED:", e)
        sys.exit(3 if noop else 2)


if __name__ == "__main__":
    main()
