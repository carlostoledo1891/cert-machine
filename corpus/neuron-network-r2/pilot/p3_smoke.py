"""P3, smoke only (DEV-PROTOCOL-R2 section 7): each primary arm at its matched width, on the 3 development seeds and 10
VALIDATION images each, verified by A (code/rv/verify.py, frozen) under the 30 s CPU cap, then checked by B
(code/checkb/checkb.js, frozen). Engineering only: these times can change nothing on the protocol's "may not" list.

  p3_smoke.py <attempt_dir> <out_dir>        (flint venv; no torch in this process)

The networks are P2's fits at each arm's matched width (widths.json) and P1's configuration, re-hashed against
fits.jsonl. The images mirror the primary's rule on validation instead of test: per seed s, the 5,000 validation
indices in the order random.Random(s).shuffle gives them, filtered to those BOTH arms of seed s classify correctly
(the exact classes evalx.py wrote with A's forward), the first 10. Per image the arms alternate: H-BAND first on even
positions (0, 2, ...), RELU first on odd ones. One query at a time in this one process, eps = 1/255, the ball clipped to
[0,1], the label the image's label, no node cap, CPU cap C = 30 s. tau is the certificate's stats.cpu_ns (process CPU
time of the verify call); a REFUSED query is charged C (cost.py). The load average and the wall clock are recorded
with every query. B runs after all of A's queries, in file mode, one call per query.
"""

import hashlib
import json
import os
import random
import subprocess
import sys
import time
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
RV = os.path.normpath(os.path.join(HERE, "..", "code", "rv"))
CHECKB = os.path.normpath(os.path.join(HERE, "..", "code", "checkb"))
FZ = json.load(open(os.path.join(RV, "FROZEN.json")))
for fn, h in FZ["verifier_A"]["decision_code"].items():
    if hashlib.sha256(open(os.path.join(RV, fn), "rb").read()).hexdigest() != h:
        sys.exit("REFUSED (control): code/rv/%s does not match FROZEN.json" % fn)
for fn, h in FZ["checker_B"].items():
    if hashlib.sha256(open(os.path.normpath(os.path.join(RV, fn)), "rb").read()).hexdigest() != h:
        sys.exit("REFUSED (control): %s does not match FROZEN.json" % fn)
sys.path.insert(0, RV)
sys.path.insert(0, HERE)
from netform import parse_export  # noqa: E402
from verify import verify, to_json  # noqa: E402
import cost  # noqa: E402
import fmnist  # noqa: E402

ARMS = ["H-BAND", "RELU"]
N_IMG = 10
EPS = "1/255"
HOME = os.path.expanduser("~")


def utc():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()


def main():
    att, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    os.makedirs(out)
    for sub in ("exports", "queries", "certs", "checkb"):
        os.makedirs(os.path.join(out, sub))
    widths = json.load(open(os.path.join(att, "widths.json")))
    cfg = json.load(open(os.path.join(att, "configs.json")))
    rows2 = [json.loads(l) for l in open(os.path.join(att, "p2", "fits.jsonl"))]
    seeds = json.load(open(os.path.join(HERE, "seeds-dev.json")))["seeds"]
    _, va = fmnist.split()
    pix = fmnist.train_images()
    lab = fmnist.train_labels()
    res = open(os.path.join(out, "results.jsonl"), "a")
    plan = []
    nets = {}
    start = utc()
    for s in seeds:
        sel = {}
        for m in ARMS:
            w = widths["widths"][m]["width"]
            pk = cfg["models"][m]["pick"]
            r = [x for x in rows2 if x["model"] == m and x["width"] == w and x["seed"] == s
                 and x["lr"] == pk["lr"] and x["knob"] == pk["knob"]]
            assert len(r) == 1 and r[0]["status"] == "done", (m, w, s)
            n = r[0]["name"]
            body = open(os.path.join(att, "p2", n + ".export.json"), "rb").read()
            assert hashlib.sha256(body).hexdigest() == r[0]["export_sha256"]
            ex = json.load(open(os.path.join(att, "p2", n + ".exact.json")))
            assert ex["export_sha256"] == r[0]["export_sha256"]
            sel[m] = (n, body, ex["exact_val_classes"])
        order = list(range(5000))
        random.Random(s).shuffle(order)
        both = [j for j in order if all(sel[m][2][j] == lab[va[j]] for m in ARMS)]
        imgs = both[:N_IMG]
        plan.append({"seed": s, "nets": {m: sel[m][0] for m in ARMS},
                     "validation_positions": imgs, "training_rows": [va[j] for j in imgs],
                     "both_correct_count": len(both)})
        for m in ARMS:
            nets[(m, s)] = sel[m]
    json.dump({"written": start, "plan": plan}, open(os.path.join(out, "plan.json"), "w"), indent=1)
    for p in plan:
        s = p["seed"]
        parsed = {}
        for m in ARMS:
            n, body, _ = nets[(m, s)]
            open(os.path.join(out, "exports", n + ".export.json"), "wb").write(body)
            t0 = time.process_time_ns()
            parsed[m] = parse_export(body)
            p.setdefault("export_load_cpu_ns", {})[m] = time.process_time_ns() - t0
        for pos, (j, row) in enumerate(zip(p["validation_positions"], p["training_rows"])):
            order = ARMS if pos % 2 == 0 else ARMS[::-1]
            x = [str(Fraction(b, 255)) for b in pix[row * 784:(row + 1) * 784]]
            for m in order:
                net = parsed[m]
                qid = "p3/s%d/%s/v%d" % (s, m, row)
                q = {"format": "rv-query/1", "id": qid, "network_sha256": net.sha256, "x": x, "eps": EPS,
                     "clip": True, "label": lab[row]}
                fid = "s%d-%s-v%d" % (s, m, row)
                qp = os.path.join(out, "queries", fid + ".query.json")
                with open(qp, "w") as f:
                    f.write(json.dumps(q, sort_keys=True) + "\n")
                load1 = os.getloadavg()
                w_start = utc()
                w0 = time.perf_counter_ns()
                cert = to_json(verify(net, q))
                wall_ns = time.perf_counter_ns() - w0
                body = (json.dumps(cert, sort_keys=True) + "\n").encode()
                cp = os.path.join(out, "certs", fid + ".cert.json")
                with open(cp, "wb") as f:
                    f.write(body)
                st = cert["stats"]
                row_out = {"seed": s, "arm": m, "net": nets[(m, s)][0], "network_sha256": net.sha256,
                           "position": pos, "first_at_image": order[0] == m, "validation_position": j,
                           "training_row": row, "label": lab[row], "verdict": cert["verdict"],
                           "refusal": cert["refusal"], "cpu_ns": st["cpu_ns"], "charged_ns": cost.charged_ns(cert),
                           "wall_ns": wall_ns, "nodes": st["nodes"], "lps": st["lps"], "pivots": st["pivots"],
                           "max_depth": st["max_depth"], "cpu_cap_ns": st["cpu_cap_ns"], "node_cap": st["node_cap"],
                           "cert_bytes": len(body), "cert_sha256": hashlib.sha256(body).hexdigest(),
                           "loadavg_before": [round(v, 2) for v in load1], "start_utc": w_start}
                res.write(json.dumps(row_out, sort_keys=True) + "\n")
                res.flush()
                print("%s %-6s v%-5d %-9s cpu %6d ms nodes %5d lps %5d bytes %8d" % (
                    "s%d" % s, m, row, cert["verdict"], st["cpu_ns"] // 10**6, st["nodes"], st["lps"], len(body)),
                    flush=True)
    res.close()
    a_end = utc()
    # B, after every A query, one call per query
    bres = open(os.path.join(out, "checkb.jsonl"), "a")
    for line in open(os.path.join(out, "results.jsonl")):
        r = json.loads(line)
        fid = "s%d-%s-v%d" % (r["seed"], r["arm"], r["training_row"])
        e = os.path.join(out, "exports", r["net"] + ".export.json")
        qp = os.path.join(out, "queries", fid + ".query.json")
        cp = os.path.join(out, "certs", fid + ".cert.json")
        op = os.path.join(out, "checkb", fid + ".jsonl")
        w0 = time.perf_counter_ns()
        b = subprocess.run(["node", os.path.join(CHECKB, "checkb.js"), "files", e, qp, cp, "--out", op],
                           capture_output=True, text=True)
        wall = time.perf_counter_ns() - w0
        got = json.loads(open(op).readline()) if os.path.exists(op) else None
        bres.write(json.dumps({"id": "s%d/%s/v%d" % (r["seed"], r["arm"], r["training_row"]), "a_verdict": r["verdict"],
                               "b_exit": b.returncode, "b": got, "b_wall_ns": wall,
                               "b_out": (b.stdout + b.stderr).replace(HOME, "~")[-500:]}, sort_keys=True) + "\n")
        bres.flush()
        print("B", fid, b.returncode, got and got.get("result"), "%.1fs" % (wall / 1e9), flush=True)
    bres.close()
    with open(os.path.join(HERE, "log.txt"), "a") as L:
        L.write("%s P3 smoke: A %s to %s, then B; into %s\n" % (utc(), start, a_end, os.path.relpath(out, HERE)))


if __name__ == "__main__":
    main()
