#!/usr/bin/env python3
"""draw_sets.py: the sets of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md, "The sets"), by
Stage 3's draw rule (instruments/qwen-self-rewriting/stage3/draw.py, whose helpers and graders it imports unchanged).

The rule:
  pool       deepscaler.json at b6ae8c60, sha256 4e9e7b18...8ba4 (refused otherwise); row i is "dsr-%05d" % i
  eligible   Stage 3's exclusions E1-E4 exactly (empty answer; gold class not q/sqrt/pi/deg/c under BOTH graders, or
             the graders disagree on it; normalised text repeated in the pool; normalised text equal to a MATH-500
             problem): 33,420 rows. `--check stage3` redraws Stage 3's draw-490 from E1-E4 with Stage 3's salt and must
             match its file byte for byte, so E1-E4 here ARE Stage 3's. Then
             E5 (the red-team's A9-2, desk-confirmed 2026-12-01): the rendered prompt (devstats.render_prompt: the pinned
             chat template, checked against Stage 3's prompt hash) may exceed 2,048 tokens. With no tokenizer on the
             desk, E5 is applied through a bound that needs none: the pinned tokenizer is byte-level BPE, so tokens <=
             UTF-8 bytes; a row is excluded iff its rendered prompt is longer than 2,048 BYTES. This excludes every row
             that could exceed 2,048 tokens, and possibly some that would not. Applied to the pool before every draw
             (dev and the sealed ones alike) and to MATH-500.
  key        key(id) = sha256(SALT + id + "|" + sha256(problem)), the 'n' eligible rows (after the set's exclusions)
             with the smallest keys; each set file is written in pool order, one JSON object per line, keys sorted
  dev        SALT "weight-edits-dev|2026-11-29|", excluding draw-490: 490 rows; dev-A = the 245 smallest keys,
             dev-B = the next 245
  test-1     SALT "weight-edits-test-1|" + hex(S1) + "|", S1 = 32 bytes from os.urandom; excluding draw-490 and dev;
             1,000 rows
  test-2     SALT "weight-edits-test-2|" + hex(S2) + "|", S2 = 32 more bytes; excluding draw-490, dev and test-1;
             1,000 rows
  seed       per problem, every arm: int(sha256("weight-edits-seed|" + id)[:8], 16) & 0x7fffffff
  MATH-500   HuggingFaceH4/MATH-500 @ 6e4ed1a2, test.jsonl sha256 35dc4108...6132; row j is "m500-%03d" % j; kept iff
             the gold answer is not empty and its class is q, sqrt, pi, deg or c under BOTH graders (they must agree):
             423 rows, written in file order, with the same seed rule

usage: python3 draw_sets.py dev     [--pool P] [--math500 M] [--out DIR]   the public dev draw + MATH-500's 423 list
       python3 draw_sets.py sealed  [--out-dir DIR]   the two secret draws, run by sealed-draw.sh on the operator's terminal.
                    NO PLAINTEXT TOUCHES ANY DISK (the red-team's A3-2): the salts (os.urandom) and the sets are made in
                    memory; each package (test-N.jsonl + SN.hex) is tarred in memory and piped into openssl, which asks
                    for that package's own passphrase on the terminal (A3-1: two packages, two passphrases); each
                    ciphertext is checked by decrypting through a pipe into memory and hashing there; only
                    test-N.tar.enc and SEALED.json are written (hashes and counts, no class mix: A3-5). Any failure
                    deletes the ciphertexts. Prints nothing about the ids or salts.
       python3 draw_sets.py unseal --test test-1|test-2 [--out-dir DIR]   decrypts ONE package through a pipe into
                    memory, checks it against SEALED.json, and writes only what is published at the unlock: test-N.jsonl,
                    SN.hex and test-N-gen.jsonl (id, problem, seed only: the pod's generation file, A8-4); then redraws
                    the set from the revealed salt (test-2 also needs the published S1.hex) and compares byte for byte
       (both take --dry-run-pass-env VAR: the passphrase from that variable, for a throwaway test outside the
        repository only; the real runs never take a passphrase by flag, variable or file)
       python3 draw_sets.py --check dev    [--out DIR]                      redraws dev + MATH-500, byte for byte
       python3 draw_sets.py --check test-1 --salt S1.hex --file test-1.jsonl [--sealed SEALED.json]
       python3 draw_sets.py --check test-2 --salt S2.hex --salt-1 S1.hex --file test-2.jsonl [--sealed SEALED.json]
       python3 draw_sets.py --check stage3                                  Stage 3's draw-490 from this eligibility
MIT"""
import argparse
import hashlib
import json
import os
import sys
import time
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
S3 = os.path.join(os.path.dirname(HERE), "qwen-self-rewriting", "stage3")
sys.path.insert(0, S3)
import draw as s3  # noqa: E402  Stage 3's draw.py, unchanged: sha_file, sha_text, norm, js_classes, the pins
import grade3  # noqa: E402
sys.path.insert(0, HERE)
import devstats  # noqa: E402  render_prompt and prompt_token_bound: the one definition of the prompt as sent

POOL = os.path.join(ROOT, "corpus", "qwen-self-rewriting", ".cache", "deepscaler.json")
MATH500 = os.path.join(ROOT, "corpus", "wsp", ".cache", "math500", "test.jsonl")
DRAW490 = os.path.join(ROOT, "corpus", "qwen-self-rewriting", "stage3", "draw-490.jsonl")
DRAW490_SHA = "33efd6b71e9894ec33bb82b3ab57dbf8406bbf374d29c8944cfe7c304a4e1282"
OUT = os.path.join(ROOT, "corpus", "weight-edits")
DEV_SALT = "weight-edits-dev|2026-11-29|"
SEED_SALT = "weight-edits-seed|"
N_DEV, N_HALF, N_TEST, N_M500 = 490, 245, 1000, 423
TEST_SALT = {"test-1": "weight-edits-test-1|%s|", "test-2": "weight-edits-test-2|%s|"}


def seed(pid):
    return int(hashlib.sha256((SEED_SALT + pid).encode()).hexdigest()[:8], 16) & 0x7FFFFFFF


def body_of(rows):
    return "".join(json.dumps(r, ensure_ascii=False, sort_keys=True) + "\n" for r in rows)


def ids_sha(rows):
    return s3.sha_text("".join(r["id"] + "\n" for r in rows))


def e5(problem):
    return devstats.prompt_token_bound(problem) > devstats.PROMPT_ROOM


def eligibility(pool_path, math500_path, with_e5=True):
    """Stage 3's eligibility E1-E4, then E5: (pool rows, [(i, id, problem_sha256, class)] in pool order, counts)"""
    if s3.sha_file(pool_path) != s3.POOL_SHA:
        raise SystemExit("REFUSED: the pool's sha256 is not the pinned one")
    if s3.sha_file(math500_path) != s3.MATH500_SHA:
        raise SystemExit("REFUSED: MATH-500's sha256 is not the pinned one")
    pool = json.load(open(pool_path, encoding="utf-8"))
    m500 = {s3.norm(json.loads(l)["problem"]) for l in open(math500_path, encoding="utf-8") if l.strip()}
    counts = Counter(s3.norm(r["problem"]) for r in pool)
    golds = [str(r.get("answer") or "") for r in pool]
    jsc = s3.js_classes(golds)
    why, elig = Counter(), []
    for i, r in enumerate(pool):
        gold = golds[i]
        pyc = grade3.gold_class(gold)
        nt = s3.norm(r["problem"])
        if gold.strip() == "":
            why["E1 empty answer"] += 1
        elif pyc != jsc[i]:
            why["E2 the graders disagree on the gold's class"] += 1
        elif pyc not in grade3.ELIGIBLE_GOLD:
            why["E2 gold class %s" % pyc] += 1
        elif counts[nt] > 1:
            why["E3 repeated in the pool"] += 1
        elif nt in m500:
            why["E4 a MATH-500 problem"] += 1
        elif with_e5 and e5(r["problem"]):
            why["E5 the rendered prompt may exceed 2,048 tokens (over 2,048 UTF-8 bytes)"] += 1
        else:
            elig.append((i, "dsr-%05d" % i, s3.sha_text(r["problem"]), pyc))
    return pool, golds, elig, why


def pick(elig, salt, n, exclude):
    """the n rows with the smallest keys among elig minus exclude -> [(key, i, id, psha, cls)] sorted by key"""
    keyed = sorted((s3.sha_text(salt + pid + "|" + psha), i, pid, psha, cls) for i, pid, psha, cls in elig
                   if pid not in exclude)
    if len(keyed) < n:
        raise SystemExit("REFUSED: only %d eligible rows for %d" % (len(keyed), n))
    return keyed[:n]


def rows_of(chosen, pool, golds, set_name, seed_fn=seed):
    rows = []
    for key, i, pid, psha, cls in sorted(chosen, key=lambda t: t[1]):
        rows.append({"id": pid, "index": i, "problem": pool[i]["problem"], "answer": golds[i], "gold_class": cls,
                     "problem_sha256": psha, "seed": seed_fn(pid), "key": key, "set": set_name})
    return rows


def draw490_ids():
    if s3.sha_file(DRAW490) != DRAW490_SHA:
        raise SystemExit("REFUSED: draw-490.jsonl differs from its pin")
    return {json.loads(l)["id"] for l in open(DRAW490, encoding="utf-8") if l.strip()}


def dev_draw(pool, golds, elig):
    ex = draw490_ids()
    chosen = pick(elig, DEV_SALT, N_DEV, ex)
    a, b = chosen[:N_HALF], chosen[N_HALF:]
    return rows_of(a, pool, golds, "dev-A"), rows_of(b, pool, golds, "dev-B"), sum(1 for e in elig if e[1] not in ex)


def math500_rows(math500_path):
    if s3.sha_file(math500_path) != s3.MATH500_SHA:
        raise SystemExit("REFUSED: MATH-500's sha256 is not the pinned one")
    src = [json.loads(l) for l in open(math500_path, encoding="utf-8") if l.strip()]
    golds = [str(r.get("answer") or "") for r in src]
    jsc = s3.js_classes(golds)
    why, rows = Counter(), []
    for j, r in enumerate(src):
        g = golds[j]
        pyc = grade3.gold_class(g)
        if g.strip() == "":
            why["empty answer"] += 1
        elif pyc != jsc[j]:
            why["the graders disagree on the gold's class"] += 1
        elif pyc not in grade3.ELIGIBLE_GOLD:
            why["gold class %s" % pyc] += 1
        elif e5(r["problem"]):
            why["E5 the rendered prompt may exceed 2,048 tokens (over 2,048 UTF-8 bytes)"] += 1
        else:
            pid = "m500-%03d" % j
            rows.append({"id": pid, "index": j, "unique_id": r.get("unique_id"), "problem": r["problem"], "answer": g,
                         "gold_class": pyc, "problem_sha256": s3.sha_text(r["problem"]), "seed": seed(pid),
                         "set": "math500"})
    return rows, why, len(src)


def set_meta(rows, body):
    return {"n": len(rows), "file_sha256": s3.sha_text(body), "file_bytes": len(body.encode("utf-8")),
            "ids_sha256": ids_sha(rows), "gold_classes": dict(sorted(Counter(r["gold_class"] for r in rows).items())),
            "distinct_seeds": len({r["seed"] for r in rows}), "seeds_sha256": s3.sha_text(",".join(str(r["seed"]) for r in rows))}


def build_dev(pool_path, math500_path):
    pool, golds, elig, why = eligibility(pool_path, math500_path)
    a, b, after490 = dev_draw(pool, golds, elig)
    m, mwhy, mtotal = math500_rows(math500_path)
    if len(m) != N_M500:
        raise SystemExit("REFUSED: MATH-500 gives %d eligible rows, the rules say %d" % (len(m), N_M500))
    files = {"dev-A.jsonl": body_of(a), "dev-B.jsonl": body_of(b), "math500-423.jsonl": body_of(m),
             "math500-423-gen.jsonl": gen_body(m)}      # B3-2: the pod's MATH-500 file carries no answers
    meta = {
        "what": "the public sets of the weight-edits lane: dev (dev-A 245 + dev-B 245) and MATH-500's 423 eligible problems",
        "rules": "notes/weight-edits-2026-11-29/PREREG-draft.md, 'The sets'; code instruments/weight-edits/draw_sets.py",
        "pool": {"repo": "agentica-org/DeepScaleR-Preview-Dataset", "revision": s3.POOL_REV, "file": "deepscaler.json",
                 "sha256": s3.POOL_SHA, "rows": len(pool)},
        "math500": {"repo": "HuggingFaceH4/MATH-500", "revision": "6e4ed1a2a79af7d8630a6b768ec859cb5af4d3be",
                    "file": "test.jsonl", "sha256": s3.MATH500_SHA, "rows": mtotal, "excluded": dict(sorted(mwhy.items()))},
        "excluded_E1_E5": dict(sorted(why.items())), "eligible": len(elig),
        "E5": "a row is excluded iff its rendered prompt (devstats.render_prompt) is longer than 2,048 UTF-8 bytes: an "
              "upper bound on its tokens under the pinned byte-level BPE tokenizer, used because no tokenizer is on the desk",
        "excluding_draw490": {"file": "corpus/qwen-self-rewriting/stage3/draw-490.jsonl", "sha256": DRAW490_SHA,
                              "eligible_after": after490},
        "salt": DEV_SALT, "seed_rule": "int(sha256('weight-edits-seed|' + id)[:8], 16) & 0x7fffffff",
        "split": "dev-A = the 245 smallest keys, dev-B = the next 245; each file in pool order",
        "sets": {"dev-A": set_meta(a, files["dev-A.jsonl"]), "dev-B": set_meta(b, files["dev-B.jsonl"]),
                 "math500": set_meta(m, files["math500-423.jsonl"])},
        "dev_ids_sha256": ids_sha(sorted(a + b, key=lambda r: r["index"])),
        "script_sha256": s3.sha_file(os.path.abspath(__file__)),
    }
    for k, f in (("dev-A", "dev-A.jsonl"), ("dev-B", "dev-B.jsonl"), ("math500", "math500-423.jsonl")):
        meta["sets"][k]["file"] = "corpus/weight-edits/" + f
    meta["sets"]["math500"].update({"gen_file": "corpus/weight-edits/math500-423-gen.jsonl",
                                    "gen_file_sha256": s3.sha_text(files["math500-423-gen.jsonl"])})
    return files, meta


def sealed_draw(pool_path, math500_path, s1=None, s2=None):
    """the two secret draws; s1, s2 are 32-byte salts (os.urandom when None). Returns {name: (salt_hex, rows, body)}"""
    pool, golds, elig, _ = eligibility(pool_path, math500_path)
    ex = draw490_ids()
    a, b, _ = dev_draw(pool, golds, elig)
    ex |= {r["id"] for r in a + b}
    out = {}
    for name, raw in (("test-1", s1), ("test-2", s2)):
        raw = os.urandom(32) if raw is None else raw
        if len(raw) != 32:
            raise SystemExit("a salt is 32 bytes")
        hx = raw.hex()
        chosen = pick(elig, TEST_SALT[name] % hx, N_TEST, ex)
        rows = rows_of(chosen, pool, golds, name)
        ex |= {r["id"] for r in rows}
        out[name] = (hx, rows, body_of(rows))
    return out


def redraw_test(name, salt_hex, salt1_hex, pool_path, math500_path):
    pool, golds, elig, _ = eligibility(pool_path, math500_path)
    ex = draw490_ids()
    a, b, _ = dev_draw(pool, golds, elig)
    ex |= {r["id"] for r in a + b}
    if name == "test-2":
        if not salt1_hex:
            raise SystemExit("test-2's redraw needs S1 (test-1 is excluded from it)")
        ex |= {r["id"] for r in rows_of(pick(elig, TEST_SALT["test-1"] % salt1_hex, N_TEST, ex), pool, golds, "test-1")}
    rows = rows_of(pick(elig, TEST_SALT[name] % salt_hex, N_TEST, ex), pool, golds, name)
    return rows, body_of(rows)


# ---------------------------------------------------------------- the sealed packages (no plaintext on disk)
OPENSSL_ARGS = ["enc", "-aes-256-cbc", "-pbkdf2", "-iter", "600000", "-md", "sha256"]


def openssl_bin():
    return "/opt/homebrew/bin/openssl" if os.path.exists("/opt/homebrew/bin/openssl") else "openssl"


def gen_body(rows):
    return "".join(json.dumps({"id": r["id"], "problem": r["problem"], "seed": r["seed"]}, ensure_ascii=False,
                              sort_keys=True) + "\n" for r in rows)


def bundle(members):
    """an in-memory tar of {name: bytes}, fixed headers (mtime 0, mode 0600, uid/gid 0) -> bytes"""
    import io
    import tarfile
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w", format=tarfile.USTAR_FORMAT) as t:
        for name in sorted(members):
            ti = tarfile.TarInfo(name)
            ti.size, ti.mtime, ti.mode, ti.uid, ti.gid = len(members[name]), 0, 0o600, 0, 0
            t.addfile(ti, io.BytesIO(members[name]))
    return buf.getvalue()


def unbundle(data):
    import io
    import tarfile
    out = {}
    with tarfile.open(fileobj=io.BytesIO(data), mode="r:") as t:
        for m in t.getmembers():
            if not m.isfile():
                raise SystemExit("REFUSED: a package member is not a file")
            out[m.name] = t.extractfile(m).read()
    return out


def passopt(env):
    return ["-pass", "env:" + env] if env else []


def in_repo(p):
    root = os.path.realpath(ROOT)
    return os.path.realpath(p) == root or os.path.realpath(p).startswith(root + os.sep)


def seal_cmd(a):
    import subprocess
    out_dir = a.out_dir or OUT
    if a.dry_run_pass_env:
        if in_repo(out_dir):
            return "REFUSED: a dry run writes outside the repository only"
    else:
        if os.path.realpath(out_dir) != os.path.realpath(OUT):
            return "REFUSED: the real sealed draw writes into corpus/weight-edits only"
        if not (sys.stdin.isatty() and sys.stdout.isatty()):
            return "REFUSED: run it on a terminal (openssl reads each passphrase from it)"
    sealed_p = os.path.join(out_dir, "SEALED.json")
    encs = {n: os.path.join(out_dir, n + ".tar.enc") for n in ("test-1", "test-2")}
    if os.path.exists(sealed_p) or any(os.path.exists(e) for e in encs.values()):
        return "REFUSED: SEALED.json or a ciphertext exists already; a new draw needs new file names"
    ssl = openssl_bin()
    ver = subprocess.run([ssl, "version"], capture_output=True, text=True).stdout.strip()
    res = sealed_draw(a.pool, a.math500)
    packages = {}
    try:
        for name, (hx, rows, body) in res.items():
            sf = "S%s.hex" % name[-1]
            members = {name + ".jsonl": body.encode("utf-8"), sf: (hx + "\n").encode("ascii")}
            tar = bundle(members)
            print("package %s: openssl asks for THIS package's passphrase twice (at least 7 EFF diceware words, used "
                  "for nothing else)" % name, flush=True)
            r = subprocess.run([ssl] + OPENSSL_ARGS + ["-salt", "-out", encs[name]] + passopt(a.dry_run_pass_env), input=tar)
            if r.returncode != 0 or not os.path.exists(encs[name]):
                raise RuntimeError("openssl did not encrypt %s" % name)
            print("package %s: verifying; openssl asks for its passphrase once more" % name, flush=True)
            r = subprocess.run([ssl] + OPENSSL_ARGS + ["-d", "-in", encs[name]] + passopt(a.dry_run_pass_env),
                               stdout=subprocess.PIPE)
            if r.returncode != 0:
                raise RuntimeError("the check decryption of %s failed" % name)
            back = unbundle(r.stdout)
            if {k: hashlib.sha256(v).hexdigest() for k, v in back.items()} != \
                    {k: hashlib.sha256(v).hexdigest() for k, v in members.items()}:
                raise RuntimeError("the decrypted %s differs from what was encrypted" % name)
            packages[name] = {
                "ciphertext": os.path.basename(encs[name]), "ciphertext_sha256": s3.sha_file(encs[name]),
                "bundle_sha256": hashlib.sha256(tar).hexdigest(),
                "members_sha256": {k: hashlib.sha256(v).hexdigest() for k, v in members.items()},
                "n": len(rows), "file": name + ".jsonl", "file_sha256": s3.sha_text(body), "ids_sha256": ids_sha(rows),
                "gen_file": name + "-gen.jsonl", "gen_file_sha256": s3.sha_text(gen_body(rows)),
                "seeds_sha256": s3.sha_text(",".join(str(r["seed"]) for r in rows)),
                "salt_file": sf, "salt_file_sha256": s3.sha_text(hx + "\n"),
                "salt_bytes_sha256": hashlib.sha256(bytes.fromhex(hx)).hexdigest(),
                "salt_rule": TEST_SALT[name] % "<64 lowercase hex of the 32 salt bytes>"}
            del members, tar, back, r
    except BaseException as e:
        for p in encs.values():
            if os.path.exists(p):
                os.remove(p)
        return "SEALING FAILED (%s): every ciphertext deleted; nothing to commit" % e
    dev = os.path.join(OUT, "dev.json")
    rec = {"what": "the two sealed test sets of the weight-edits lane: hashes and counts only (no class mix, no id, no "
                   "salt); each set and its salt form one package, encrypted with its own passphrase",
           "sealed_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "dry_run": bool(a.dry_run_pass_env),
           "cipher": "openssl %s -salt (%s); the passphrase typed at openssl's own prompt" % (" ".join(OPENSSL_ARGS), ver),
           "passphrase_rule": "at least 7 EFF diceware words per package, one passphrase per package, used for nothing else",
           "plaintext_on_disk": "none: the sets and salts were made in memory and piped into openssl; checked by decrypting "
                                "into memory",
           "rule": "draw_sets.py (TEST_SALT, the Stage 3 key rule, E1-E5); test-1 excludes draw-490 and dev; test-2 excludes "
                   "draw-490, dev and test-1",
           "dev_json_sha256": s3.sha_file(dev) if os.path.exists(dev) else None,
           "script_sha256": s3.sha_file(os.path.abspath(__file__)), "packages": packages}
    with open(sealed_p, "w") as f:
        json.dump(rec, f, indent=1)
        f.write("\n")
    for name, p in packages.items():
        print("%s: %d problems sealed; ciphertext sha256 %s..." % (name, p["n"], p["ciphertext_sha256"][:16]))
    print("SEALED.json written. Commit SEALED.json and both .tar.enc files; keep the two passphrases apart.")
    return 0


def at_origin(path):
    """the file is committed and pushed: origin/main holds these exact bytes"""
    import subprocess
    rel = os.path.relpath(os.path.realpath(path), os.path.realpath(ROOT))
    r = subprocess.run(["git", "-C", ROOT, "show", "origin/main:" + rel], capture_output=True)
    return r.returncode == 0 and r.stdout == open(path, "rb").read()


def unseal_prerequisites(name, out_dir, test_record, dry):
    """B3-1: test-1 opens only after FINALISTS.json is committed, pushed and stamped (its .ots beside it); test-2 only
    after test-1's rows are recorded (the test record of this FINALISTS.json, with its session-3 qualifiers) and S1.hex
    was published. Checked before the passphrase is asked for; nothing is written on a refusal"""
    fin = os.path.join(out_dir, "FINALISTS.json")
    if not (os.path.exists(fin) and os.path.exists(fin + ".ots")):
        return "REFUSED: FINALISTS.json and its OpenTimestamps proof (FINALISTS.json.ots) must exist first"
    if not dry and not at_origin(fin):
        return "REFUSED: FINALISTS.json is not committed and pushed (origin/main differs)"
    if name == "test-2":
        try:
            t = json.load(open(test_record))
        except (OSError, ValueError):
            return "REFUSED: test-1's rows are not recorded (%s)" % test_record
        if t.get("finalists_sha256") != s3.sha_file(fin) or "session_3_qualifies" not in t:
            return "REFUSED: the test record is not test-1's record of this FINALISTS.json"
        if not dry and not at_origin(test_record):
            return "REFUSED: the test record is not committed and pushed"
    return None


def unseal_cmd(a):
    import subprocess
    name = a.test
    if name not in ("test-1", "test-2"):
        return "--test test-1 or test-2"
    out_dir = a.out_dir or OUT
    if a.dry_run_pass_env and in_repo(out_dir):
        return "REFUSED: a dry run writes outside the repository only"
    test_record = a.test_record or (os.path.join(out_dir, "weight-edits-test.json") if a.dry_run_pass_env
                                    else os.path.join(ROOT, "certs", "weight-edits-test.json"))
    why = unseal_prerequisites(name, out_dir, test_record, bool(a.dry_run_pass_env))
    if why:
        return why
    rec = json.load(open(os.path.join(out_dir, "SEALED.json")))
    s1 = None
    if name == "test-2":      # read before the decryption: test-2's redraw excludes test-1
        s1p = os.path.join(out_dir, rec["packages"]["test-1"]["salt_file"])
        if not os.path.exists(s1p):
            return "REFUSED: test-1's salt (published at its unlock) is missing"
        s1 = read_salt(s1p)
        if s3.sha_text(s1 + "\n") != rec["packages"]["test-1"]["salt_file_sha256"]:
            return "REFUSED: test-1's salt differs from SEALED.json"
    pk = rec["packages"][name]
    enc = os.path.join(out_dir, pk["ciphertext"])
    if s3.sha_file(enc) != pk["ciphertext_sha256"]:
        return "REFUSED: the ciphertext's sha256 is not the one SEALED.json recorded"
    print("unsealing %s only: openssl asks for its passphrase" % name, flush=True)
    r = subprocess.run([openssl_bin()] + OPENSSL_ARGS + ["-d", "-in", enc] + passopt(a.dry_run_pass_env),
                       stdout=subprocess.PIPE)
    if r.returncode != 0:
        return "decryption failed"
    back = unbundle(r.stdout)
    if {k: hashlib.sha256(v).hexdigest() for k, v in back.items()} != pk["members_sha256"]:
        return "MISMATCH: the package's members differ from SEALED.json; nothing written"
    body = back[pk["file"]].decode("utf-8")
    rows = [json.loads(l) for l in body.splitlines() if l.strip()]
    if ids_sha(rows) != pk["ids_sha256"] or s3.sha_text(gen_body(rows)) != pk["gen_file_sha256"]:
        return "MISMATCH: the ids or the generation file differ from SEALED.json; nothing written"
    hx = back[pk["salt_file"]].decode("ascii")[:64]
    rows2, body2 = redraw_test(name, hx, s1, a.pool, a.math500)      # in memory, before any write (B3-1)
    if body2 != body:
        return "MISMATCH: the redraw from the revealed salt does not match; nothing written"
    prompts = "".join(json.dumps({"id": r["id"], "prompt": devstats.render_prompt(r["problem"]), "seed": r["seed"]},
                                 ensure_ascii=False, sort_keys=True) + "\n" for r in rows)
    files = {pk["file"]: back[pk["file"]], pk["salt_file"]: back[pk["salt_file"]],
             pk["gen_file"]: gen_body(rows).encode("utf-8"), name + "-prompts.jsonl": prompts.encode("utf-8")}
    receipt = {"what": "the unlock of %s (draw_sets.py unseal): the files published now, by sha256" % name,
               "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "sealed_json_sha256": s3.sha_file(
                   os.path.join(out_dir, "SEALED.json")), "finalists_sha256": s3.sha_file(os.path.join(out_dir, "FINALISTS.json")),
               "test_record_sha256": s3.sha_file(test_record) if name == "test-2" else None, "redraw_equal": True,
               "class_mix_published_now": dict(sorted(Counter(r["gold_class"] for r in rows).items())),
               "files": {fn: hashlib.sha256(b).hexdigest() for fn, b in sorted(files.items())}}
    files[name + "-unlock.json"] = (json.dumps(receipt, indent=1) + "\n").encode("utf-8")
    for fn, data in files.items():       # B3-3: the replay's prompts.jsonl and the receipt, per set, never overwritten
        if os.path.exists(os.path.join(out_dir, fn)):
            return "REFUSED: %s exists already; nothing written" % fn
    for fn, data in sorted(files.items()):
        with open(os.path.join(out_dir, fn), "wb") as f:
            f.write(data)
    print(json.dumps({"set": name, "written": sorted(files), "redraw_equal": True,
                      "class_mix_published_now": receipt["class_mix_published_now"]}))
    return 0


def read_salt(p):
    s = open(p, encoding="ascii").read()
    if len(s) != 65 or not s.endswith("\n") or any(c not in "0123456789abcdef" for c in s[:64]):
        raise SystemExit("a salt file holds 64 lowercase hex characters and a newline")
    return s[:64]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", nargs="?")
    ap.add_argument("--check")
    ap.add_argument("--pool", default=POOL)
    ap.add_argument("--math500", default=MATH500)
    ap.add_argument("--out")
    ap.add_argument("--salt")
    ap.add_argument("--salt-1")
    ap.add_argument("--file")
    ap.add_argument("--sealed")
    ap.add_argument("--out-dir")
    ap.add_argument("--test")
    ap.add_argument("--dry-run-pass-env")
    ap.add_argument("--test-record")
    a = ap.parse_args()
    if a.check == "dev":
        out = a.out or OUT
        files, meta = build_dev(a.pool, a.math500)
        ok = {f: open(os.path.join(out, f), encoding="utf-8").read() == b for f, b in files.items()}
        rec = json.load(open(os.path.join(out, "dev.json")))
        same_meta = all(rec["sets"][k]["file_sha256"] == meta["sets"][k]["file_sha256"] for k in meta["sets"])
        print(json.dumps({"redraw_equal": ok, "record_hashes_equal": same_meta}))
        sys.exit(0 if all(ok.values()) and same_meta else 1)
    if a.check == "stage3":
        pool, golds, elig, why = eligibility(a.pool, a.math500, with_e5=False)
        chosen = pick(elig, s3.SALT, s3.N, set())
        rows = []
        for key, i, pid, psha, cls in sorted(chosen, key=lambda t: t[1]):
            rows.append({"id": pid, "index": i, "problem": pool[i]["problem"], "answer": golds[i], "gold_class": cls,
                         "problem_sha256": psha, "key": key,
                         "seed": int(hashlib.sha256((s3.SEED_SALT + pid).encode()).hexdigest()[:8], 16) & 0x7FFFFFFF})
        ok = s3.sha_text(body_of(rows)) == DRAW490_SHA
        print(json.dumps({"eligible": len(elig), "stage3_draw490_redrawn_equal": ok}))
        sys.exit(0 if ok and len(elig) == 33420 else 1)
    if a.check in ("test-1", "test-2"):
        sh = read_salt(a.salt)
        s1 = read_salt(a.salt_1) if a.salt_1 else None
        rows, body = redraw_test(a.check, sh, s1, a.pool, a.math500)
        old = open(a.file, encoding="utf-8").read()
        out = {"set": a.check, "redraw_equal": old == body, "n": len(rows), "file_sha256": s3.sha_text(body)}
        if a.sealed:
            ent = json.load(open(a.sealed))["packages"][a.check]
            out["equals_SEALED"] = (ent["file_sha256"] == out["file_sha256"] and ent["ids_sha256"] == ids_sha(rows)
                                    and ent["salt_file_sha256"] == s3.sha_text(sh + "\n"))
        print(json.dumps(out))
        sys.exit(0 if out["redraw_equal"] and out.get("equals_SEALED", True) else 1)
    if a.cmd == "dev":
        out = a.out or OUT
        files, meta = build_dev(a.pool, a.math500)
        os.makedirs(out, exist_ok=True)
        for f, b in files.items():
            with open(os.path.join(out, f), "w", encoding="utf-8") as fo:
                fo.write(b)
        with open(os.path.join(out, "dev.json"), "w", encoding="utf-8") as fo:
            json.dump(meta, fo, indent=1, ensure_ascii=False)
            fo.write("\n")
        print(json.dumps({k: meta[k] for k in ("eligible", "excluding_draw490")}, indent=1))
        print(json.dumps({k: {x: v[x] for x in ("n", "file_sha256", "ids_sha256", "gold_classes")} for k, v in meta["sets"].items()}, indent=1))
        return
    if a.cmd == "sealed":
        sys.exit(seal_cmd(a))
    if a.cmd == "unseal":
        sys.exit(unseal_cmd(a))
    sys.exit(__doc__)


if __name__ == "__main__":
    main()
