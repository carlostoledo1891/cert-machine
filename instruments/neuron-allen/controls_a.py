#!/usr/bin/env python3
# controls_a.py -- run decider A on the red controls in corpus/neuron-allen/controls/EXPECTED.json. MIT.
# Exit 0: every control fired; 1: at least one did not. Prints one JSON line per control.
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def get(o, path):
    for p in path.split("."):
        o = o[int(p)] if isinstance(o, list) else o.get(p)
        if o is None:
            return None
    return o


def main():
    d = sys.argv[1]
    exp = json.load(open(os.path.join(d, "EXPECTED.json")))
    outs, ok_all = {}, True
    for c in exp["controls"]:
        args = ["python3", "-I", os.path.join(HERE, "decider_a.py"), os.path.join(d, c["config"])]
        if c["sweeps"]:
            args.append(os.path.join(d, c["sweeps"]))
        o = json.loads(subprocess.check_output(args))
        outs[c["id"]] = o
        res = []
        for ch in c["checks"]:
            if ch["op"] == "all_eq":
                head = ch["path"].split(".*.")
                vals = [get(r, head[1]) for r in get(o, head[0])]
                got, fired = vals, all(v == ch["value"] for v in vals)
            elif ch["op"] == "ne_other":
                got = (get(o, ch["path"]), get(outs[ch["other"]], ch["other_path"]))
                fired = got[0] is not None and got[1] is not None and got[0] != got[1]
            else:
                got = get(o, ch["path"])
                fired = {"eq": lambda: got == ch.get("value"), "notnull": lambda: got is not None}[ch["op"]]()
            res.append({"check": ch, "got": got, "fired": fired})
        fired = all(r["fired"] for r in res)
        ok_all &= fired
        print(json.dumps({"id": c["id"], "fired": fired, "checks": res}))
    print(json.dumps({"all_fired": ok_all}))
    sys.exit(0 if ok_all else 1)


if __name__ == "__main__":
    main()
