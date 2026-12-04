#!/usr/bin/env python3
"""bookkeeping.py — rows B1, B2 and B4 of corpus/vyper-hol-reading/PREREG.md, counted from a clone read as text.

  python3 -I instruments/vyper-reading/bookkeeping.py CLONE           print the rows as JSON
  python3 -I instruments/vyper-reading/bookkeeping.py --selftest      the counting rules on a planted tree

Nothing of the clone is executed: files are opened and their lines counted. The rules are the pre-registration's:
B1  the *Script.sml files, their lines (newline count, as `wc -l`), and their lines matching ^Theorem  and ^Definition
B2  the *.hex files, by top-level directory
B4  each `Theorem <name>` of the five names the post prints, with file and line
The commit is read from the clone's .git with `git rev-parse HEAD` (git only, no hook, no script of the clone).  MIT"""
import json, os, re, subprocess, sys, tempfile

NAMES = ["e2e_deploy_correctness_deployed", "vyper_call_correct_deployed", "e2e_deploy_gas_sufficient",
         "vyper_call_gas_sufficient_deployed", "transaction_sequence_correct"]
POST = {"lines_millions": "2.92", "theories": 10102, "theorems": 88078, "definitions": 9083, "fixtures": 465}


def walk(root):
    for d, dirs, files in os.walk(root):
        dirs[:] = sorted(x for x in dirs if x != ".git")
        for f in sorted(files):
            yield os.path.join(d, f)


def rows(root):
    scripts = lines = thms = defs = 0
    hexes = {}
    found = {n: [] for n in NAMES}
    for p in walk(root):
        rel = os.path.relpath(p, root)
        if rel.endswith(".hex"):
            top = rel.split(os.sep)[0] if os.sep in rel else "."
            hexes[top] = hexes.get(top, 0) + 1
        if not rel.endswith("Script.sml"):
            continue
        scripts += 1
        with open(p, "rb") as fh:
            data = fh.read()
        lines += data.count(b"\n")
        for i, ln in enumerate(data.split(b"\n"), 1):
            if ln.startswith(b"Theorem "):
                thms += 1
                m = re.match(rb"Theorem ([A-Za-z0-9_']+)", ln)
                if m and m.group(1).decode() in found:
                    found[m.group(1).decode()].append("%s:%d" % (rel, i))
            elif ln.startswith(b"Definition "):
                defs += 1
    return {
        "B1": {"script_files": scripts, "script_lines": lines, "theorem_lines": thms, "definition_lines": defs,
               "post": {k: POST[k] for k in ("lines_millions", "theories", "theorems", "definitions")}},
        "B2": {"hex_files": sum(hexes.values()), "by_directory": dict(sorted(hexes.items())),
               "post": POST["fixtures"]},
        "B4": {n: found[n] for n in NAMES},
    }


def selftest():
    with tempfile.TemporaryDirectory() as t:
        os.makedirs(os.path.join(t, "a", "b")); os.makedirs(os.path.join(t, ".git"))
        open(os.path.join(t, "a", "xScript.sml"), "w").write(
            "Theorem transaction_sequence_correct:\n  T\nProof\nQED\n  Theorem indented\nDefinition d_def:\nEnd\n")
        open(os.path.join(t, "a", "b", "yScript.sml"), "w").write("Theorem other[simp]:\n(* Theorem in a comment *)\n")
        open(os.path.join(t, "a", "notascript.sml"), "w").write("Theorem ignored:\n")
        open(os.path.join(t, ".git", "zScript.sml"), "w").write("Theorem ignored:\n")
        open(os.path.join(t, "a", "f.hex"), "w").write("00"); open(os.path.join(t, "g.hex"), "w").write("00")
        r = rows(t)
        want = {"script_files": 2, "script_lines": 9, "theorem_lines": 2, "definition_lines": 1}
        got = {k: r["B1"][k] for k in want}
        assert got == want, got
        assert r["B2"]["hex_files"] == 2 and r["B2"]["by_directory"] == {".": 1, "a": 1}, r["B2"]
        assert r["B4"]["transaction_sequence_correct"] == [os.path.join("a", "xScript.sml") + ":1"], r["B4"]
        assert r["B4"]["vyper_call_correct_deployed"] == []
        # red control: a planted miscount must be seen as different
        bad = dict(got, theorem_lines=3)
        assert bad != want
    print("selftest ok: counts on the planted tree are exact; files outside *Script.sml and under .git are not counted")


if __name__ == "__main__":
    if sys.argv[1:] == ["--selftest"]:
        selftest(); sys.exit(0)
    root = os.path.abspath(os.path.expanduser(sys.argv[1]))
    head = subprocess.run(["git", "-C", root, "rev-parse", "HEAD"], capture_output=True, text=True).stdout.strip()
    out = {"clone_commit": head}
    out.update(rows(root))
    print(json.dumps(out, indent=1))
