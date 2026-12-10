#!/usr/bin/env python3
# replay_ab.py -- re-derive the two deciders' committed outputs from the Allen files, when they are on this machine.
#
# The Allen files are not in this repository (non-commercial terms: linked and pinned, not republished). The record
# certs/neuron-allen.json is re-derived from the committed outputs (RESULTS-A.jsonl, B-outputs.tar.gz); this check is
# the step before it: with the files present, it
#   1. re-hashes every file corpus/neuron-allen/DATA-PINS.json pins (the fetch manifest and log, the model configs,
#      the raw EphysSweep responses, the decoded sweep files);
#   2. decodes each raw EphysSweep response again, written here apart from the shared decoder fetch_allen.py, and
#      compares it with the decoded sweep file both deciders read (sweep numbers, amplitude, start and duration as
#      the response's own decimal text, num_spikes), and counts the stimulus-unit labels it finds;
#   3. runs decider A (python3 -I decider_a.py CONFIG SWEEPS) on every model and compares its output with the
#      "decider" field of RESULTS-A.jsonl, value for value;
#   4. runs decider B (python3 -I decider_b.py CONFIG SWEEPS) on every model and compares its stdout with the member
#      out/<model>.json of B-outputs.tar.gz, byte for byte;
#   5. red controls: a planted change in one decoded sweep (its amplitude text), in one of decider A's kept outputs and
#      in one of decider B's must each be found.
# Exit 0: every pin holds, every output re-derives, every plant is found. 1: a fact failed. 77: the Allen files are
# not on this machine (rule I13; tools/lib/absent.js lists the folder), so nothing is re-derived and nothing is said.
# The folder: $NEURON_ALLEN_DATA, else notes/neuron-allen-2026-12-10/data. Written 2026-12-10 by Claude (the AI
# model). MIT.
import concurrent.futures as cf, hashlib, json, os, subprocess, sys, tarfile

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HERE = os.path.join(ROOT, "instruments", "neuron-allen")
DATA = os.environ.get("NEURON_ALLEN_DATA") or os.path.join(ROOT, "notes", "neuron-allen-2026-12-10", "data")
PINS = os.path.join(ROOT, "corpus", "neuron-allen", "DATA-PINS.json")
RESULTS = os.path.join(ROOT, "corpus", "neuron-allen", "RESULTS-A.jsonl")
TAR = os.path.join(ROOT, "corpus", "neuron-allen", "B-outputs.tar.gz")
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()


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


def main():
    if not os.path.isfile(os.path.join(DATA, "manifest.json")):
        print("SKIPPED, not re-derived on this machine: the Allen files are absent (" + DATA + ")")
        sys.exit(77)
    pins = json.load(open(PINS))
    fails = []
    # 1. pins
    if sha(os.path.join(DATA, "manifest.json")) != pins["fetchManifest"]["sha256"]: fails.append("pin: manifest.json")
    if sha(os.path.join(DATA, "FETCH-LOG.txt")) != pins["fetchLog"]["sha256"]: fails.append("pin: FETCH-LOG.txt")
    for w in pins["wellKnownFileQueries"]:
        if sha(os.path.join(DATA, w["file"])) != w["sha256"]: fails.append("pin: " + w["file"])
    models = pins["models"]
    for m in models:
        if sha(os.path.join(DATA, "configs", "neuron_config-%d.json" % m["model_id"])) != m["config"]["sha256"]: fails.append("pin: config %d" % m["model_id"])
        if sha(os.path.join(DATA, "raw", "ephyssweep-%d.json" % m["specimen_id"])) != m["ephysSweeps"]["sha256"]: fails.append("pin: raw sweeps %d" % m["specimen_id"])
        if sha(os.path.join(DATA, m["decodedSweeps"]["file"])) != m["decodedSweeps"]["sha256"]: fails.append("pin: decoded sweeps %d" % m["specimen_id"])
    print("1. pins: %d models, %d failures" % (len(models), len(fails)))
    # 2. the decoder, again
    units, bad_decode = {}, []
    decoded = {}
    for m in models:
        again, u = decode_again(os.path.join(DATA, "raw", "ephyssweep-%d.json" % m["specimen_id"]))
        for k, v in u.items():
            units[k] = units.get(k, 0) + v
        decoded[m["specimen_id"]] = decoded_rows(os.path.join(DATA, m["decodedSweeps"]["file"]))
        if again != decoded[m["specimen_id"]]:
            bad_decode.append(m["specimen_id"])
    fails += ["decoder: specimen %d" % s for s in bad_decode]
    print("2. decoder: %d specimens decoded again, %d differ; Long Square stimulus-unit labels %s" % (len(models), len(bad_decode), json.dumps(units, sort_keys=True)))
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
        for m in models:
            cfg = os.path.join(DATA, "configs", "neuron_config-%d.json" % m["model_id"])
            swp = os.path.join(DATA, m["decodedSweeps"]["file"])
            jobs[(m["model_id"], "A")] = ex.submit(run, [os.path.join(HERE, "decider_a.py"), cfg, swp])
            jobs[(m["model_id"], "B")] = ex.submit(run, [os.path.join(HERE, "decider_b.py"), cfg, swp])
        out = {k: f.result() for k, f in jobs.items()}
    bad_a = [mid for (mid, w), (rc, so) in out.items() if w == "A" and (rc != 0 or mid not in A or json.loads(so) != A[mid]["decider"])]
    bad_b = [mid for (mid, w), (rc, so) in out.items() if w == "B" and (rc != 0 or B.get(mid) != so)]
    fails += ["decider A: model %d" % x for x in sorted(bad_a)] + ["decider B: model %d" % x for x in sorted(bad_b)]
    print("3. decider A re-run on %d models: %d differ from RESULTS-A.jsonl" % (len(models), len(bad_a)))
    print("4. decider B re-run on %d models: %d differ from B-outputs.tar.gz" % (len(models), len(bad_b)))
    # 5. red controls: each plant must be found by the comparison it plants into
    m0 = models[0]
    rows = [list(r) for r in decoded[m0["specimen_id"]]]
    rows[0][1] = rows[0][1] + "1"
    again, _ = decode_again(os.path.join(DATA, "raw", "ephyssweep-%d.json" % m0["specimen_id"]))
    c1 = again != sorted(rows)
    a0 = json.loads(json.dumps(A[m0["model_id"]]["decider"]))
    a0["sweeps"][0]["exact_count"] += 1
    c2 = json.loads(out[(m0["model_id"], "A")][1]) != a0
    b0 = B[m0["model_id"]].replace(b'"a_stable": true', b'"a_stable": false', 1)
    c3 = b0 != B[m0["model_id"]] and out[(m0["model_id"], "B")][1] != b0
    for name, fired in (("a decoded amplitude changed", c1), ("decider A's kept count +1", c2), ("decider B's kept stability flipped", c3)):
        print("5. red control (%s): %s" % (name, "fired" if fired else "DID NOT FIRE"))
        if not fired:
            fails.append("control did not fire: " + name)
    for f in fails[:20]:
        print("   FAIL " + f)
    print("exit %d" % (1 if fails else 0))
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
