#!/usr/bin/env python3
"""Check every task without Docker.

For each task folder: run the reference solution and require reward 1; then
require reward 0 for no answer, an empty list, the reference with one block
removed, the reference with one block altered so that two blocks share two
points, and (completion tasks) a valid code that lacks the given blocks.

Usage: python3 selfcheck.py
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def run(task, app, logs):
    env = dict(os.environ, CTT_APP=str(app), CTT_LOGS=str(logs))
    subprocess.run(["bash", str(task / "tests" / "test.sh")], env=env,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return (logs / "reward.txt").read_text().strip()


def main():
    bad = 0
    tasks = sorted((ROOT / "tasks").iterdir())
    for task in tasks:
        spec = json.loads((task / "tests" / "task.json").read_text())
        with tempfile.TemporaryDirectory() as tmp:
            app, logs = Path(tmp) / "app", Path(tmp) / "logs"
            app.mkdir()
            got = {"no answer": run(task, app, logs)}
            env = dict(os.environ, CTT_APP=str(app))
            subprocess.run(["bash", str(task / "solution" / "solve.sh")], env=env, check=True)
            got["reference"] = run(task, app, logs)
            ref = json.loads((app / "answer.json").read_text())
            (app / "answer.json").write_text("[]")
            got["empty list"] = run(task, app, logs)
            (app / "answer.json").write_text(json.dumps(ref[:-1]))
            got["one block short"] = run(task, app, logs)
            alt = [list(b) for b in ref]
            a, b = alt[-1], alt[-2]
            spare = [x for x in b if x not in a]
            own = [x for x in a if x not in b]
            a[a.index(own[0])], a[a.index(own[1])] = spare[0], spare[1]
            (app / "answer.json").write_text(json.dumps(alt))
            got["two blocks share two points"] = run(task, app, logs)
            if spec["given"]:
                n = spec["n"]
                shifted = [[(x + 1) % n for x in blk] for blk in ref]
                (app / "answer.json").write_text(json.dumps(shifted))
                got["valid code without the given blocks"] = run(task, app, logs)
            want = {k: ("1" if k == "reference" else "0") for k in got}
            ok = got == want
            bad += not ok
            print("%-16s %s  %s" % (task.name, "ok  " if ok else "FAIL",
                                    " ".join("%s=%s" % kv for kv in got.items())))
    print("%d tasks checked, %d failed" % (len(tasks), bad))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
