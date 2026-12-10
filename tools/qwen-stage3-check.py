#!/usr/bin/env python3
"""qwen-stage3-check.py: re-derive certs/qwen-self-rewriting-stage3.json from its pinned inputs and refuse any
difference (rule I5). Written 2026-12-10 because the record's writer, tools/qwen-stage3-record.py, has no --check of its
own and its bytes are left as they ran.

It runs the writer on the pulled run folder into a temporary file and compares every field of the two records. Three
fields may differ and are checked on their own terms:
  generated_utc, seconds   the clock of the run that wrote them;
  rules                    the record pins the pre-registration as sealed (sha256 bc716d5a...). The file has grown since
                           by appending amendment S3-A3 and the run notes (committed with the record on 2026-11-28).
                           The check accepts it only if the pinned bytes are an exact prefix of the file as it is now,
                           and prints how many bytes were appended.
A red control plants one changed verdict in a copy of the record and must be refused.

usage: python3 -I tools/qwen-stage3-check.py --check                                                              MIT"""
import copy
import hashlib
import json
import os
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REC = os.path.join(ROOT, "certs", "qwen-self-rewriting-stage3.json")
RUN = os.path.join(ROOT, "corpus", "qwen-self-rewriting", "runs", "stage3", "6muofpeqzx8fax")
CLOCK = {"generated_utc", "seconds"}


def differences(a, b):
    return sorted(k for k in set(a) | set(b) if k not in CLOCK and k != "rules" and a.get(k) != b.get(k))


def rules_ok(rec):
    r = rec["rules"]
    path = os.path.join(ROOT, r["file"])
    data = open(path, "rb").read()
    # the pinned bytes must be a prefix of the file: find the shortest prefix with the pinned hash at a line end
    ends = [i + 1 for i, ch in enumerate(data) if ch == 0x0A]
    for e in ends:
        if hashlib.sha256(data[:e]).hexdigest() == r["sha256"]:
            return True, len(data) - e
    return False, None


def main():
    if "--check" not in sys.argv[1:]:
        print(__doc__)
        return 2
    have = json.load(open(REC))
    with tempfile.TemporaryDirectory() as td:
        out = os.path.join(td, "s3.json")
        p = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "qwen-stage3-record.py"), RUN,
                            "--pod", "6muofpeqzx8fax", "--out", out], cwd=ROOT, capture_output=True, text=True)
        if p.returncode != 0:
            print("REFUSED: the writer did not run: " + (p.stderr or p.stdout)[-400:])
            return 1
        got = json.load(open(out))
    bad = differences(have, got)
    if bad:
        print("REFUSED: the record does not re-derive; fields that differ: " + ", ".join(bad))
        return 1
    ok, appended = rules_ok(have)
    if not ok:
        print("REFUSED: the pre-registration's pinned bytes are not a prefix of the file")
        return 1
    # red control: a planted verdict must be refused by the same comparison
    planted = copy.deepcopy(have)
    planted["rows"]["B1"]["verdict"] = "REFUSED"
    if not differences(planted, got):
        print("REFUSED: red control did not fire (a planted B1 verdict was not seen)")
        return 1
    v = {k: r["verdict"] for k, r in have["rows"].items()}
    print("qwen stage 3 re-derived: every field equal but the clock; the pre-registration as sealed is a prefix of the "
          "file (%d bytes appended since: amendment S3-A3 and the run notes); red control fired; %s" % (appended, v))
    return 0


if __name__ == "__main__":
    sys.exit(main())
