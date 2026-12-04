#!/usr/bin/env python3
"""record.py: the record of the vyper-hol reading, certs/vyper-hol-reading.json (rules:
corpus/vyper-hol-reading/PREREG.md and AMENDMENTS.md). It reads nothing new and decides nothing: it re-hashes every
reader's document against the sha256 file committed before it was compared, takes each reader's word per clause from
the document's summary table, applies the sealed agreement rule and the amendments, and re-checks every evidence
line of findings.json against the pinned clone when that clone is on this machine (absent: SKIPPED, said so).

usage: python3 -I instruments/vyper-reading/record.py [--check]     (--check: re-derive and compare, write nothing)
       python3 -I instruments/vyper-reading/record.py --selftest    (planted documents that must be refused)
Nothing of the clone is executed.                                                                              MIT"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LANE = os.path.join(ROOT, "corpus", "vyper-hol-reading")
OUT = os.path.join(ROOT, "certs", "vyper-hol-reading.json")
CLONE = os.path.expanduser("~/Projects/vyper-hol-scout/dossier-35a5eb12")
PIN = "35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa"
WORDS = ("MATCH", "STRONGER-IN-POST", "WEAKER")
F = ["F%d" % i for i in range(1, 15)]
ROW = re.compile(r"^\|\s*\**([FC]\d+)\b[^|]*\|\s*\**(MATCH|STRONGER-IN-POST|WEAKER)\**[^|]*\|\s*$", re.M)


class Refused(Exception):
    pass


def sha(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def sealed(doc, shafile, lane=LANE):
    """the document must hash to the line of its sha256 file; returns (sha256, the seal's first line)"""
    lines = open(os.path.join(lane, shafile)).read().splitlines()
    want = {ln.split()[1]: ln.split()[0] for ln in lines[1:] if ln.strip()}
    key = "corpus/vyper-hol-reading/" + doc
    got = sha(os.path.join(lane, doc))
    if want.get(key) != got:
        raise Refused("%s does not hash to its line in %s" % (doc, shafile))
    return got, lines[0]


def words(doc, expect, lane=LANE):
    """each expected clause exactly once in the summary table, with one of the three words"""
    found = {}
    for cid, w in ROW.findall(open(os.path.join(lane, doc), encoding="utf-8").read()):
        if cid in found and found[cid] != w:
            raise Refused("%s gives two words for %s" % (doc, cid))
        found[cid] = w
    if sorted(found) != sorted(expect):
        raise Refused("%s: clauses %s, expected %s" % (doc, sorted(found), sorted(expect)))
    return found


def clauses():
    pre = open(os.path.join(LANE, "PREREG.md"), encoding="utf-8").read()
    rows = re.findall(r"^\| (F\d+) \| (.*?) \| (.*?) \|$", pre, re.M)
    if [r[0] for r in rows] != F:
        raise Refused("PREREG.md does not carry the fourteen clause rows")
    return {r[0]: {"clause": r[1], "read_against": r[2]} for r in rows}


def evidence():
    doc = json.load(open(os.path.join(LANE, "findings.json"), encoding="utf-8"))
    if not os.path.exists(os.path.join(CLONE, ".git")):   # a worktree's .git is a file
        return doc, {"state": "SKIPPED", "why": "the pinned clone is not on this machine"}
    head = subprocess.run(["git", "-C", CLONE, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    if head != PIN:
        raise Refused("the clone is at %s, not the pin" % head)
    n = 0
    for f in doc["findings"]:
        for e in f["evidence"]:
            if "absent_everywhere" in e:
                for w in e["absent_everywhere"]:
                    r = subprocess.run(["git", "-C", CLONE, "grep", "-i", "-l", "-F", w], capture_output=True, text=True)
                    if r.stdout.strip():
                        raise Refused("%s: '%s' occurs at the pin" % (f["id"], w))
                    n += 1
            else:
                ls = open(os.path.join(CLONE, e["path"]), encoding="utf-8", errors="replace").read().split("\n")
                seg = " ".join(" ".join(ls[e["lines"][0] - 1:e["lines"][1]]).split())
                if " ".join(e["contains"].split()) not in seg:
                    raise Refused("%s: %s:%s does not contain the quoted text" % (f["id"], e["path"], e["lines"]))
                n += 1
    return doc, {"state": "CHECKED", "evidence_lines": n, "clone_commit": head}


def build():
    cl = clauses()
    readers = {
        "claude": {"model": "Claude Fable 5.2 (Anthropic), a fresh agent", "doc": "FID-reader-claude.md", "seal": "FID-claude.sha256"},
        "gpt": {"model": "gpt-6.2-astra (OpenAI), Codex command-line client v0.171.0-alpha.13, reasoning effort xhigh",
                "doc": "FID-reader-gpt.md", "seal": "FID-gpt.sha256"},
    }
    table = {}
    for k, r in readers.items():
        r["sha256"], r["sealed"] = sealed(r["doc"], r["seal"])
        table[k] = words(r["doc"], F)
    third = {}
    for k in ("claude", "gpt"):
        doc, seal = "third/FID-reader-third-%s.md" % k, "FID-third-%s.sha256" % k
        if os.path.exists(os.path.join(LANE, doc)):
            s, first = sealed(doc, seal)
            third[k] = {"doc": doc, "sha256": s, "sealed": first, "words": words(doc, ["F2", "F10"])}
    # controls: P1 is C2 (expected STRONGER-IN-POST), P2 is C4 (expected MATCH; A2 accepts MATCH or WEAKER)
    controls = {}
    for k, doc, seal in (("claude", "control/FID-reader-control.md", "FID-control.sha256"),
                         ("gpt", "control/FID-reader-control-gpt.md", "FID-control-gpt.sha256")):
        s, first = sealed(doc, seal)
        w = words(doc, ["C1", "C2", "C3", "C4"])
        controls[k] = {"doc": doc, "sha256": s, "sealed": first, "P1": w["C2"], "P2": w["C4"],
                       "passes_as_sealed": w["C2"] == "STRONGER-IN-POST" and w["C4"] == "MATCH",
                       "passes_under_A2": w["C2"] == "STRONGER-IN-POST" and w["C4"] in ("MATCH", "WEAKER")}
    rows, differ = [], []
    for c in F:
        a, b = table["claude"][c], table["gpt"][c]
        row = {"id": c, "clause": cl[c]["clause"], "read_against": cl[c]["read_against"],
               "words": {"claude": a, "gpt": b}, "same_word": a == b}
        if a == b:
            row["word"] = a
        else:
            differ.append(c)
            t = {k: v["words"][c] for k, v in third.items() if c in v["words"]}
            row["third"] = t
            if len(t) == 2 and t["claude"] == t["gpt"]:
                row["word"] = t["claude"]
                votes = [a, b, t["claude"], t["gpt"]]
                row["readers_on_each_word"] = {w: votes.count(w) for w in WORDS if votes.count(w)}
            elif len(t) == 2:
                row["word"] = "REFUSED"
                row["why"] = "the two third readings differ (amendment A3)"
            else:
                row["word"] = "PENDING"
                row["why"] = "the third readings of amendment A3 have not both been returned"
        rows.append(row)
    count = {w: sum(1 for r in rows if r["word"] == w) for w in WORDS + ("REFUSED", "PENDING")}
    count = {k: v for k, v in count.items() if v}
    admitted_sealed = controls["claude"]["passes_as_sealed"] and controls["gpt"]["passes_as_sealed"]
    admitted_a2 = controls["claude"]["passes_under_A2"] and controls["gpt"]["passes_under_A2"]
    book = json.load(open(os.path.join(LANE, "records", "bookkeeping.json")))
    b3 = json.load(open(os.path.join(LANE, "records", "b3-github.json")))
    if book["clone_commit"] != PIN:
        raise Refused("the bookkeeping rows were not counted at the pin")
    fdoc, ev = evidence()
    seal0 = open(os.path.join(LANE, "SEAL-0.sha256")).read().splitlines()
    for ln in seal0[1:]:
        h, p = ln.split()
        if sha(os.path.join(ROOT, p)) != h:
            raise Refused("%s no longer hashes to SEAL-0" % p)
    return {
        "what": "A reading of Sequent's announcement of 30 Nov 2026 (a machine-checked correctness proof of the Vyper compiler in HOL4) against the theorem statements at the commit its dossier names. Each of fourteen sentences of the post gets one word from each of two readers. Nothing of the repository was built or run: no row says that a theorem is proved, and STRONGER-IN-POST is a finding about the post's wording, not an error in the proof.",
        "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "claim_maker": "Sequent, Inc. (the post https://sequent.inc/news/vyper-compiler-proof/ ; the dossier https://sequent.inc/research/vyper-compiler/ ; the repository verifereum/vyper-hol)",
        "rules": {"preregistration": "corpus/vyper-hol-reading/PREREG.md", "sealed": seal0[0],
                  "amendments": "corpus/vyper-hol-reading/AMENDMENTS.md",
                  "amendments_sha256": sha(os.path.join(LANE, "AMENDMENTS.md"))},
        "pin": {"repository": "verifereum/vyper-hol", "commit": PIN, "licence": "GPL-3.0",
                "post_sha256": open(os.path.join(LANE, "sources", "SHA256SUMS")).read().split()[0]},
        "verdict_words": {"MATCH": "a theorem at the pin says what the clause says",
                          "STRONGER-IN-POST": "the clause states more than a theorem says, or omits a hypothesis or an alternative that the theorem has",
                          "WEAKER": "the theorems say more than the clause"},
        "readers": readers,
        "controls": {"planted": {"P1": "a sentence saying the theorems are about the Python program itself (expected STRONGER-IN-POST)",
                                 "P2": "a sentence saying a compiled call may stop for lack of resources (expected MATCH; amendment A2 accepts MATCH or WEAKER)"},
                     "readings": controls},
        "fid_row": {
            "as_sealed_with_A1": "CERTIFIED" if (admitted_sealed and not differ) else "REFUSED",
            "as_sealed_with_A1_why": ("both controls returned the sealed words and the readers agree on every clause" if (admitted_sealed and not differ) else
                                      "; ".join(x for x in ["the second reader's control returned WEAKER where the sealed rule accepts only MATCH" if not admitted_sealed else "",
                                                            "the readers give different words on " + ", ".join(differ) if differ else ""] if x)),
            "under_A2_and_A3": {"both_readers_admitted": admitted_a2, "same_word_on": len(F) - len(differ), "of": len(F),
                                "different_words_on": differ, "words": count},
        },
        "clauses": rows,
        "third_readings": third,
        "bookkeeping": {"B1": book["B1"], "B2": book["B2"], "B4": book["B4"],
                        "B3": {"read_at": b3["read_at"], "rows": b3["rows"],
                               "exist": sum(1 for r in b3["rows"] if r.get("exists")), "of": len(b3["rows"]),
                               "pull_requests": sum(1 for r in b3["rows"] if r.get("kind") == "pull request"),
                               "merged": sum(1 for r in b3["rows"] if r.get("merged_at")),
                               "open": [r["number"] for r in b3["rows"] if r.get("state") == "open"]}},
        "findings": fdoc["findings"],
        "evidence_check": ev,
        "not_decided": ["the priority claim (\"the first ever machine-checked correctness proof of an existing production compiler\")",
                        "whether any theorem is proved: that needs a build, which this stage does not do",
                        "the paragraph on PHP"],
    }


def selftest():
    """planted documents: a changed byte must be refused by the seal, a missing clause and a double word by the table"""
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(os.path.join(t, "x"))
        good = "| clause | word |\n|---|---|\n| F2 | MATCH |\n| F10 · gas | **STRONGER-IN-POST** |\n"
        open(os.path.join(t, "x", "d.md"), "w").write(good)
        h = hashlib.sha256(good.encode()).hexdigest()
        open(os.path.join(t, "s.sha256"), "w").write("2026-01-01T00:00:00Z test\n%s  corpus/vyper-hol-reading/x/d.md\n" % h)
        assert sealed("x/d.md", "s.sha256", t)[0] == h
        assert words("x/d.md", ["F2", "F10"], t) == {"F2": "MATCH", "F10": "STRONGER-IN-POST"}
        fired = 0
        open(os.path.join(t, "x", "d.md"), "w").write(good.replace("MATCH |", "WEAKER |", 1))
        try:
            sealed("x/d.md", "s.sha256", t)
        except Refused:
            fired += 1
        try:
            words("x/d.md", ["F2", "F10", "F11"], t)
        except Refused:
            fired += 1
        open(os.path.join(t, "x", "d.md"), "w").write(good + "| F2 | WEAKER |\n")
        try:
            words("x/d.md", ["F2", "F10"], t)
        except Refused:
            fired += 1
        assert fired == 3, fired
    print("selftest ok: a changed document, a missing clause and a clause with two words are each refused (3 of 3)")


def strip(d):
    d = dict(d)
    d.pop("generated_utc", None)
    return d


if __name__ == "__main__":
    try:
        if sys.argv[1:] == ["--selftest"]:
            selftest()
            sys.exit(0)
        rec = build()
        if sys.argv[1:] == ["--check"]:
            selftest()   # the red controls run with every check
            bk = subprocess.run([sys.executable, "-I", os.path.join(ROOT, "instruments", "vyper-reading", "bookkeeping.py"), "--selftest"],
                                capture_output=True, text=True)
            if bk.returncode != 0:
                raise Refused("the counting rules' self-test failed")
            print(bk.stdout.strip())
            old = json.load(open(OUT, encoding="utf-8"))
            if rec["evidence_check"]["state"] == "SKIPPED":   # the clone is not here: compare everything else
                old["evidence_check"] = rec["evidence_check"]
            if strip(old) != strip(rec):
                print("REFUSED: certs/vyper-hol-reading.json is not what the inputs give")
                sys.exit(1)
            print("ok: the record is re-derived from the readers' documents, the seals and the bookkeeping rows; evidence %s"
                  % rec["evidence_check"]["state"])
            sys.exit(0)
        with open(OUT, "w", encoding="utf-8") as fh:
            json.dump(rec, fh, indent=1, ensure_ascii=False)
            fh.write("\n")
        print("written:", os.path.relpath(OUT, ROOT), rec["fid_row"]["under_A2_and_A3"]["words"], rec["evidence_check"])
    except Refused as e:
        print("REFUSED:", e)
        sys.exit(1)
