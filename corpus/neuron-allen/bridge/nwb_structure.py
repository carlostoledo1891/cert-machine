#!/usr/bin/env python3
# nwb_structure.py -- outcome-blind structure listing for PREREG-4.draft.md (NOT RUN YET: h5py is absent). MIT.
#
# For each listed sweep of one NWB file it prints, as JSON: whether each declared object path exists, the dtype and
# shape of the stimulus and response datasets, their attributes (unit, conversion, resolution, ...), the starting_time
# rate attribute, the Sweep_/Experiment_ idx_start and count scalars, and general/generated_by (the pipeline version
# AllenSDK parses). It NEVER reads a stimulus or response sample, and for analysis/spike_times it reports only
# whether the dataset exists (its shape is the number of Allen-detected spikes: an outcome, rule I8).
#
# Usage: python3 -I nwb_structure.py FILE.nwb EXPECTED_SHA256 SWEEP [SWEEP ...]
# Refuses (exit 1) when the file's sha256 differs from the expected one; nothing is opened before that check.
import hashlib, json, sys

import h5py


def attrs(obj):
    out = {}
    for k, v in obj.attrs.items():
        t = type(v).__name__
        try:
            v = v.tolist()
        except AttributeError:
            pass
        if isinstance(v, bytes):
            out[k] = {"type": t, "bytes": v.decode("utf-8", "replace")}
        elif isinstance(v, list) and any(isinstance(x, bytes) for x in v):
            out[k] = {"type": t, "bytes_list": [x.decode("utf-8", "replace") if isinstance(x, bytes) else x
                                                for x in v]}
        elif isinstance(v, (int, float, str, list)):
            out[k] = {"type": t, "value": v}
        else:
            out[k] = {"type": t, "repr": repr(v)}
    return out


def main():
    path, want, sweeps = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    if h.hexdigest() != want:
        print("SHA256 MISMATCH", h.hexdigest(), file=sys.stderr)
        sys.exit(1)
    out = {"file": path, "sha256": want, "h5py": h5py.__version__, "hdf5": h5py.version.hdf5_version, "sweeps": {}}
    with h5py.File(path, "r") as f:
        g = f.get("general")
        gb = g.get("generated_by") if g is not None else None
        if gb is None:
            out["generated_by"] = None
        else:
            # metadata strings (keys and values alternate); element type recorded because the SDK compares to str
            vals = gb[()]
            out["generated_by"] = {"dtype": str(gb.dtype), "shape": list(gb.shape),
                                   "element_type": type(vals[0]).__name__ if len(vals) else None,
                                   "values": [x.decode("utf-8", "replace") if isinstance(x, bytes) else str(x)
                                              for x in vals]}
        for n in sweeps:
            rec = {}
            for kind in ("Sweep", "Experiment"):
                ep = f.get("epochs/%s_%d" % (kind, n))
                if ep is None:
                    rec[kind] = None
                    continue
                e = {}
                for side in ("stimulus", "response"):
                    s = ep.get(side)
                    if s is None:
                        e[side] = None
                        continue
                    e[side] = {"idx_start": int(s["idx_start"][()]) if "idx_start" in s else None,
                               "count": int(s["count"][()]) if "count" in s else None}
                    ts = s.get("timeseries")
                    if ts is not None and kind == "Sweep":
                        e[side]["timeseries_name"] = ts.name
                        d = ts.get("data")
                        e[side]["data"] = None if d is None else {"dtype": str(d.dtype), "shape": list(d.shape),
                                                                  "attrs": attrs(d)}
                        st = ts.get("starting_time")
                        e[side]["starting_time_attrs"] = None if st is None else attrs(st)
                        e[side]["timeseries_attrs"] = attrs(ts)
                rec[kind] = e
            rec["analysis_spike_times_present"] = ("analysis/spike_times/Sweep_%d" % n) in f
            rec["analysis_aibs_spike_times_present"] = ("analysis/aibs_spike_times/Sweep_%d" % n) in f
            out["sweeps"][str(n)] = rec
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
