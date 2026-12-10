#!/usr/bin/env python3
# select_sweeps.py -- the mechanical selection rule of PREREG-4.draft.md (raw-data bridge), metadata only. MIT.
#
# Reads ONLY: corpus/neuron-allen/DATA-PINS.json (model order, file digests), the decoded sweeps-<specimen>.json
# files (sweep_number, stimulus amplitude, start, duration, recorded num_spikes) and, from the raw EphysSweep
# responses, the single field stimulus_units of Long Square sweeps. It never reads a voltage-derived field
# (peak_deflection, *_vm_mv, *_noise_rms_mv, vm_delta_mv, leak_pa, bridge_balance_mohm), never reads
# RESULTS-A.jsonl or any decider output, and never opens an NWB file.
#
# Every input's sha256 is checked against DATA-PINS.json before it is used; a mismatch stops the run (exit 1).
#
# Usage: python3 -I select_sweeps.py REPO_ROOT DATA_DIR [--variant nonseparating|separating] [--first K]
# Prints JSON: for each species, the first K qualifying specimens in DATA-PINS order with their three sweeps.
import hashlib, json, os, sys
from fractions import Fraction


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def dec(s):
    return None if s is None else Fraction(s)


def select(sweeps, units, variant):
    """Return (sel, reason). sel = dict of the three sweeps, or None with the first failed condition."""
    ls = [s for s in sweeps if s["stimulus_name"] == "Long Square"]
    if not ls:
        return None, "no Long Square sweep"
    if any(s["stimulus_amplitude_pA"] is None or s["stimulus_start_s"] is None or s["stimulus_duration_s"] is None
           for s in ls):
        return None, "a Long Square sweep lacks amplitude, start or duration"
    # W: the (start, duration) window shared by the most Long Square sweeps; ties: earliest start, then shortest.
    groups = {}
    for s in ls:
        groups.setdefault((dec(s["stimulus_start_s"]), dec(s["stimulus_duration_s"])), []).append(s)
    W = sorted(groups, key=lambda k: (-len(groups[k]), k[0], k[1]))[0]
    g = groups[W]
    P = [s for s in g if s["num_spikes"] is not None and s["num_spikes"] >= 1]
    N = [s for s in g if s["num_spikes"] is None and dec(s["stimulus_amplitude_pA"]) > 0]
    if not P:
        return None, "no sweep with a recorded spike in W"
    if not N:
        return None, "no null sweep with amplitude > 0 in W"
    onset = min(P, key=lambda s: (dec(s["stimulus_amplitude_pA"]), s["sweep_number"]))
    clear = min(P, key=lambda s: (-s["num_spikes"], dec(s["stimulus_amplitude_pA"]), s["sweep_number"]))
    if clear["num_spikes"] <= onset["num_spikes"]:
        return None, "no sweep in W with more recorded spikes than the onset sweep"
    null = min(N, key=lambda s: (-dec(s["stimulus_amplitude_pA"]), s["sweep_number"]))
    nonsep = dec(null["stimulus_amplitude_pA"]) >= dec(onset["stimulus_amplitude_pA"])
    if variant == "nonseparating" and not nonsep:
        return None, "separating in W (variant asks nonseparating)"
    if variant == "separating" and nonsep:
        return None, "nonseparating in W (variant asks separating)"
    u = {units.get(x["sweep_number"]) for x in (null, onset, clear)}
    if u != {"Amps"}:
        return None, "selected sweeps not all labelled Amps: %s" % sorted(map(str, u))
    pick = lambda s: {"sweep_number": s["sweep_number"], "stimulus_amplitude_pA": s["stimulus_amplitude_pA"],
                      "stimulus_start_s": s["stimulus_start_s"], "stimulus_duration_s": s["stimulus_duration_s"],
                      "recorded_num_spikes": s["num_spikes"], "stimulus_units_label": units.get(s["sweep_number"])}
    return {"window": {"start_s": str(W[0]), "duration_s": str(W[1]), "sweeps_in_window": len(g),
                       "long_square_sweeps": len(ls)},
            "nonseparating_in_window": nonsep,
            "null": pick(null), "onset": pick(onset), "clear": pick(clear)}, "ok"


def main():
    root, data = sys.argv[1], sys.argv[2]
    variant = "nonseparating"
    first = 1
    a = sys.argv[3:]
    if "--variant" in a:
        variant = a[a.index("--variant") + 1]
    if "--first" in a:
        first = int(a[a.index("--first") + 1])
    pins = json.load(open(os.path.join(root, "corpus/neuron-allen/DATA-PINS.json")))
    out = {"variant": variant, "dataPinsSha256": sha(os.path.join(root, "corpus/neuron-allen/DATA-PINS.json")),
           "selected": {"human": [], "mouse": []}, "skipped": {"human": {}, "mouse": {}}}
    for m in pins["models"]:
        sp, species = m["specimen_id"], m["species"]
        if len(out["selected"][species]) >= first:
            continue
        sf = os.path.join(data, m["decodedSweeps"]["file"])
        rf = os.path.join(data, "raw/ephyssweep-%d.json" % sp)
        if sha(sf) != m["decodedSweeps"]["sha256"] or sha(rf) != m["ephysSweeps"]["sha256"]:
            print("PIN MISMATCH", sp, file=sys.stderr)
            sys.exit(1)
        sweeps = json.load(open(sf))["sweeps"]
        raw = json.loads(open(rf, "rb").read().decode("utf-8"), parse_float=str, parse_int=str)
        units = {int(s["sweep_number"]): s.get("stimulus_units") for s in raw["msg"]
                 if s.get("stimulus_name") == "Long Square"}
        sel, why = select(sweeps, units, variant)
        if sel is None:
            out["skipped"][species][why] = out["skipped"][species].get(why, 0) + 1
            continue
        sel.update({"specimen_id": sp, "model_id": m["model_id"], "species": species,
                    "dataPinsIndex": pins["models"].index(m),
                    "sweepsFile": {"file": m["decodedSweeps"]["file"], "sha256": m["decodedSweeps"]["sha256"]},
                    "ephysSweeps": m["ephysSweeps"], "config": m["config"]})
        out["selected"][species].append(sel)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
