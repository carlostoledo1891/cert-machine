#!/usr/bin/env python3
# replay_ab2.py -- replay_ab.py with the content of the Allen files checked apart from the provenance of their fetch.
#
# replay_ab.py (pinned by certs/neuron-allen.json, kept unchanged) re-hashes the fetch manifest and FETCH-LOG.txt of the
# acquisition of 2026-12-10 with the content files. A fresh fetch writes new times in its log, so it can never pass that
# check, whatever Allen serves. This copy splits the two:
#   1. content: every file corpus/neuron-allen/DATA-PINS.json pins by content is re-hashed (the WellKnownFile queries,
#      the model configs, the raw EphysSweep responses, the decoded sweep files); a missing file is a failure;
#   1p. provenance: the folder's FETCH-LOG.txt and manifest.json are reported as an acquisition (lines, HTTP statuses,
#      first and last time, sha256) and their digests are printed beside the 2026-12-10 ones; they are not facts here;
#   2-5. as replay_ab.py: the decoder again, decider A and decider B re-run against their committed outputs, the three
#      red controls, and a fourth: one byte planted in one config must fail its content pin.
# usage: python3 -I replay_ab2.py [DATA_DIR] [--subset N]
#   DATA_DIR: the folder fetch_allen.py wrote; else $NEURON_ALLEN_DATA, else notes/neuron-allen-2026-12-10/data.
#   --subset N: only the first N models of each species (by model id, as fetch_allen.py orders them); the
#      WellKnownFile queries are then not compared (a subset fetch batches other ids) and the result says so.
# Exit 0: every content pin holds, every output re-derives, every plant is found. 1: a fact failed. 77: the folder holds
# no manifest.json (rule I13). Written 2026-12-10 by Claude (the AI model) from replay_ab.py. MIT.
import concurrent.futures as cf, hashlib, json, os, subprocess, sys, tarfile

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HERE = os.path.join(ROOT, "instruments", "neuron-allen")
PINS = os.path.join(ROOT, "corpus", "neuron-allen", "DATA-PINS.json")
RESULTS = os.path.join(ROOT, "corpus", "neuron-allen", "RESULTS-A.jsonl")
TAR = os.path.join(ROOT, "corpus", "neuron-allen", "B-outputs.tar.gz")


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest() if os.path.isfile(p) else None


def decode_again(raw_path):
    """Long Square rows of one raw EphysSweep response, every value as the response's own text."""
    d = json.loads(open(raw_path, "rb").read().decode("utf-8"), parse_float=str, parse_int=str)
    rows, units = [], {}
    for s in d["msg"]:
        if s.get("stimulus_name") != "Long Square":
            continue
        u = s.get("stimulus_units")
        units[str(u)] = units.get(str(u), 0) + 1
        ns = s.get("num_spikes")
        rows.append([int(s["sweep_number"]), s.get("stimulus_absolute_amplitude"), s.get("stimulus_start_time"),
                     s.get("stimulus_duration"), None if ns is None else int(ns)])
    return sorted(rows), units


def decoded_rows(sweeps_path):
    d = json.loads(open(sweeps_path, "rb").read().decode("utf-8"), parse_float=str, parse_int=str)
    return sorted([[int(s["sweep_number"]), s["stimulus_amplitude_pA"], s["stimulus_start_s"], s["stimulus_duration_s"],
                    None if s["num_spikes"] is None else int(s["num_spikes"])] for s in d["sweeps"]])


def run(args):
    p = subprocess.run(["python3", "-I"] + args, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return p.returncode, p.stdout


def subset_models(models, n):
    out = []
    for sp in ("human", "mouse"):
        out += sorted([m for m in models if m["species"] == sp], key=lambda m: m["model_id"])[:n]
    return out


def provenance(data, pins):
    log = os.path.join(data, "FETCH-LOG.txt")
    if os.path.isfile(log):
        lines = open(log).read().splitlines()
        status = {}
        for l in lines:
            f = l.split("  ")
            st = f[1] if len(f) > 1 else "?"
            status[st] = status.get(st, 0) + 1
        times = [l.split("  ")[0] for l in lines if l]
        print("1p. provenance (reported, not a fact here): FETCH-LOG.txt %d lines, %s, %s to %s, sha256 %s (2026-12-10: %d lines, %s)"
              % (len(lines), json.dumps(status, sort_keys=True), times[0] if times else "-", times[-1] if times else "-",
                 sha(log), pins["fetchLog"]["lines"], pins["fetchLog"]["sha256"]))
    else:
        print("1p. provenance (reported, not a fact here): no FETCH-LOG.txt")
    mh = sha(os.path.join(data, "manifest.json"))
    print("1p. provenance (reported, not a fact here): manifest.json sha256 %s (2026-12-10: %s, %s)"
          % (mh, pins["fetchManifest"]["sha256"], "the same bytes" if mh == pins["fetchManifest"]["sha256"] else "other bytes"))


def content_fails(data, pins, models, full, plant=None):
    """Every content pin; plant=(relative path, bytes) replaces one file's bytes in memory (a red control)."""
    def h(rel):
        if plant and rel == plant[0]:
            return hashlib.sha256(plant[1]).hexdigest()
        return sha(os.path.join(data, rel))
    fails = []
    if full:
        for w in pins["wellKnownFileQueries"]:
            got = h(w["file"])
            if got != w["sha256"]: fails.append(("absent: " if got is None else "pin: ") + w["file"])
    for m in models:
        for rel, want in (("configs/neuron_config-%d.json" % m["model_id"], m["config"]["sha256"]),
                          ("raw/ephyssweep-%d.json" % m["specimen_id"], m["ephysSweeps"]["sha256"]),
                          (m["decodedSweeps"]["file"], m["decodedSweeps"]["sha256"])):
            got = h(rel)
            if got != want: fails.append(("absent: " if got is None else "pin: ") + rel)
    return fails


def main():
    args = sys.argv[1:]
    n = None
    if "--subset" in args:
        i = args.index("--subset")
        n = int(args[i + 1])
        del args[i:i + 2]
    data = args[0] if args else (os.environ.get("NEURON_ALLEN_DATA") or os.path.join(ROOT, "notes", "neuron-allen-2026-12-10", "data"))
    if not os.path.isfile(os.path.join(data, "manifest.json")):
        print("SKIPPED, not re-derived on this machine: the Allen files are absent (" + data + ")")
        sys.exit(77)
    pins = json.load(open(PINS))
    models = pins["models"] if n is None else subset_models(pins["models"], n)
    full = n is None
    # 1. content
    fails = content_fails(data, pins, models, full)
    print("1. content pins: %d models%s, %d failures" % (len(models), "" if full else " (a subset: the first %d of each species; the WellKnownFile queries not compared)" % n, len(fails)))
    provenance(data, pins)
    # only the models whose three content files hold go on (a failed pin is already a failure)
    bad_ids = set()
    for f in fails:
        for m in models:
            if f.endswith("neuron_config-%d.json" % m["model_id"]) or f.endswith("ephyssweep-%d.json" % m["specimen_id"]) or f.endswith(m["decodedSweeps"]["file"]):
                bad_ids.add(m["model_id"])
    live = [m for m in models if m["model_id"] not in bad_ids]
    # 2. the decoder, again
    units, bad_decode = {}, []
    decoded = {}
    for m in live:
        again, u = decode_again(os.path.join(data, "raw", "ephyssweep-%d.json" % m["specimen_id"]))
        for k, v in u.items():
            units[k] = units.get(k, 0) + v
        decoded[m["specimen_id"]] = decoded_rows(os.path.join(data, m["decodedSweeps"]["file"]))
        if again != decoded[m["specimen_id"]]:
            bad_decode.append(m["specimen_id"])
    fails += ["decoder: specimen %d" % s for s in bad_decode]
    print("2. decoder: %d specimens decoded again, %d differ; Long Square stimulus-unit labels %s" % (len(live), len(bad_decode), json.dumps(units, sort_keys=True)))
    # 3 and 4. the deciders, again
    A = {}
    for line in open(RESULTS):
        d = json.loads(line)
        A[d["model_id"]] = d
    B = {}
    with tarfile.open(TAR, "r:gz") as t:
        for mem in t.getmembers():
            if mem.isfile() and mem.name.startswith("out/") and mem.name.endswith(".json"):
                B[int(mem.name[4:-5])] = t.extractfile(mem).read()
    jobs = {}
    with cf.ThreadPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) - 1)) as ex:
        for m in live:
            cfg = os.path.join(data, "configs", "neuron_config-%d.json" % m["model_id"])
            swp = os.path.join(data, m["decodedSweeps"]["file"])
            jobs[(m["model_id"], "A")] = ex.submit(run, [os.path.join(HERE, "decider_a.py"), cfg, swp])
            jobs[(m["model_id"], "B")] = ex.submit(run, [os.path.join(HERE, "decider_b.py"), cfg, swp])
        out = {k: f.result() for k, f in jobs.items()}
    bad_a = [mid for (mid, w), (rc, so) in out.items() if w == "A" and (rc != 0 or mid not in A or json.loads(so) != A[mid]["decider"])]
    bad_b = [mid for (mid, w), (rc, so) in out.items() if w == "B" and (rc != 0 or B.get(mid) != so)]
    fails += ["decider A: model %d" % x for x in sorted(bad_a)] + ["decider B: model %d" % x for x in sorted(bad_b)]
    print("3. decider A re-run on %d models: %d differ from RESULTS-A.jsonl" % (len(live), len(bad_a)))
    print("4. decider B re-run on %d models: %d differ from B-outputs.tar.gz" % (len(live), len(bad_b)))
    # 5. red controls: each plant must be found by the comparison it plants into
    m0 = models[0]
    controls = []
    if m0 in live:
        rows = [list(r) for r in decoded[m0["specimen_id"]]]
        rows[0][1] = rows[0][1] + "1"
        again, _ = decode_again(os.path.join(data, "raw", "ephyssweep-%d.json" % m0["specimen_id"]))
        c1 = again != sorted(rows)
        a0 = json.loads(json.dumps(A[m0["model_id"]]["decider"]))
        a0["sweeps"][0]["exact_count"] += 1
        c2 = json.loads(out[(m0["model_id"], "A")][1]) != a0
        b0 = B[m0["model_id"]].replace(b'"a_stable": true', b'"a_stable": false', 1)
        c3 = b0 != B[m0["model_id"]] and out[(m0["model_id"], "B")][1] != b0
        rel = "configs/neuron_config-%d.json" % m0["model_id"]
        planted = open(os.path.join(data, rel), "rb").read() + b" "
        c4 = ("pin: " + rel) in content_fails(data, pins, [m0], False, plant=(rel, planted))
        controls = [("a decoded amplitude changed", c1), ("decider A's kept count +1", c2), ("decider B's kept stability flipped", c3),
                    ("one byte added to a config", c4)]
    else:
        fails.append("control not run: model %d, which every control reads, failed its content pins" % m0["model_id"])
    for name, fired in controls:
        print("5. red control (%s): %s" % (name, "fired" if fired else "DID NOT FIRE"))
        if not fired:
            fails.append("control did not fire: " + name)
    for f in fails[:20]:
        print("   FAIL " + f)
    if len(fails) > 20:
        print("   ... and %d more" % (len(fails) - 20))
    print("exit %d" % (1 if fails else 0))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
