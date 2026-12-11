"""Arm S of PREREG-4 (corpus/neuron-allen/bridge/PREREG-4.md, section "Arm S", and its Amendment 1): the pinned
job, OBSERVED ONLY. Attempt 2.

Runs on the pod, inside the venv job.sh builds. Subcommands, one per PREREG step:
  hashsdk   step 2: hash the four installed AllenSDK files, stop unless they equal the pins (NWB-PINS.json)
  fetch     step 3: fetch the two NWB files and the two neuron_config.json files from their Allen URLs,
            stop unless every sha256 equals its pin (NWB-PINS.json, DATA-PINS.json)
  run       step 4: for each of the six sweeps, exactly the SDK path; save the outputs; for each large array
            (stimulus, voltage) the sha256 over the Amendment 1 byte layout (stimulus little-endian float32,
            voltage little-endian float64, C order), converting first only if the array is not already in it
  manifest  step 5: sha256 of every output file; the small outputs bundled (small.tar.gz) for the exec channel

Computes no verdict, compares nothing with any other arm, detects no spike, summarises no voltage.
"""
import hashlib
import importlib.util
import json
import os
import sys
import traceback
import urllib.request

W = "/root/arms"
OUT = os.path.join(W, "out")
DATA = os.path.join(W, "data")

SDK_PINS = {
    "core/nwb_data_set.py": "5b1eb5ecb3d99c7778c097a2677ef02c80fc2146ef62209770d628db4b1ee31c",
    "model/glif/glif_neuron.py": "12361de0560ca350a8b6f4e32a18bff8c7372ff7c8e008f361a93859574fdcd8",
    "model/glif/glif_neuron_methods.py": "f6df3a9c900c8a60fcb663a86aea1f5270c0ca5caecabbb3c27fdc97972e5106",
    "model/glif/simulate_neuron.py": "7749eb812fca1c1428acc23e1c670cbf3e6ad2061f5a72efa7bce81ad7172bd6",
}

FILES = {
    "nwb-618225494.nwb": ("https://api.brain-map.org/api/v2/well_known_file_download/618225494",
                          "f68947f5ca1899ec69075c7ce3c6ee7629366d2d7947386d5bcf734cc098fef5"),
    "config-501139400.json": ("https://api.brain-map.org/api/v2/well_known_file_download/501139400",
                              "f0cb43bb308c01542f01f4ee8f631a3e6b28db9381bf38b04bea75641c6da108"),
    "nwb-496573484.nwb": ("https://api.brain-map.org/api/v2/well_known_file_download/496573484",
                          "6e5ce4d42e821e460eecaa4b4f7b544bbe4c40b529ad262a7cc56edd52db6f4c"),
    "config-497541571.json": ("https://api.brain-map.org/api/v2/well_known_file_download/497541571",
                              "736b2062ebe1b5737b386f17040f1c58fb058bb86513a09c11499818d51ef4d1"),
}

# (species, specimen, model, nwb file, config file, sweeps in PREREG order null, onset, clear)
RUNS = [
    ("human", 488386504, 500862514, "nwb-618225494.nwb", "config-501139400.json", [43, 35, 42]),
    ("mouse", 479492800, 480068523, "nwb-496573484.nwb", "config-497541571.json", [40, 31, 38]),
]


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def hashsdk():
    spec = importlib.util.find_spec("allensdk")
    root = list(spec.submodule_search_locations)[0]
    rows, bad = [], 0
    for rel, pin in SDK_PINS.items():
        p = os.path.join(root, rel)
        got = sha256_file(p) if os.path.exists(p) else None
        ok = got == pin
        bad += 0 if ok else 1
        rows.append({"file": "allensdk/" + rel, "path": p, "sha256": got, "pin": pin, "equal": ok})
    with open(os.path.join(OUT, "sdk-hashes.json"), "w") as f:
        json.dump({"root": root, "files": rows}, f, indent=1)
    print(json.dumps(rows, indent=1))
    return 1 if bad else 0


def fetch():
    os.makedirs(DATA, exist_ok=True)
    rows, bad = [], 0
    for name, (url, pin) in FILES.items():
        p = os.path.join(DATA, name)
        err = None
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "python-urllib"})
            with urllib.request.urlopen(req, timeout=600) as r, open(p, "wb") as f:
                while True:
                    b = r.read(1 << 20)
                    if not b:
                        break
                    f.write(b)
            got = sha256_file(p)
            size = os.path.getsize(p)
        except Exception as e:
            got, size, err = None, None, repr(e)
        ok = got == pin
        bad += 0 if ok else 1
        rows.append({"file": name, "url": url, "bytes": size, "sha256": got, "pin": pin, "equal": ok, "error": err})
    with open(os.path.join(OUT, "fetch-hashes.json"), "w") as f:
        json.dump(rows, f, indent=1)
    print(json.dumps(rows, indent=1))
    return 1 if bad else 0


LAYOUT = {"stimulus": "<f4", "voltage": "<f8"}


def layout_hash(np, a, kind):
    """sha256 over the Amendment 1 byte layout; converts only if needed and says so."""
    want = np.dtype(LAYOUT[kind])
    c = np.ascontiguousarray(a, dtype=want)
    converted = (a.dtype != want) or not a.flags['C_CONTIGUOUS']
    row = {"layout": LAYOUT[kind] + ", C order", "source_dtype": str(a.dtype), "source_dtype_str": a.dtype.str,
           "source_c_contiguous": bool(a.flags['C_CONTIGUOUS']), "shape": list(a.shape),
           "converted": bool(converted), "layout_bytes": int(c.nbytes),
           "sha256_layout": hashlib.sha256(c.tobytes(order="C")).hexdigest()}
    if a.dtype != want:
        # whether the conversion lost anything (NaN counted equal to NaN); a property of the conversion only
        row["conversion_lossless"] = bool(np.array_equal(c.astype(a.dtype), a, equal_nan=True))
    return row


def run():
    import numpy as np
    from allensdk.model.glif.glif_neuron import GlifNeuron
    from allensdk.core.nwb_data_set import NwbDataSet

    failures = 0
    for species, specimen, model, nwb_name, cfg_name, sweeps in RUNS:
        nwb = os.path.join(DATA, nwb_name)
        cfg = os.path.join(DATA, cfg_name)
        for n in sweeps:
            tag = "%s-%d-sweep%d" % (species, specimen, n)
            meta = {"species": species, "specimen_id": specimen, "model_id": model, "nwb": nwb_name,
                    "config": cfg_name, "sweep_number": n}
            try:
                with open(cfg) as f:
                    neuron = GlifNeuron.from_dict(json.load(f))
                data = NwbDataSet(nwb).get_sweep(n)
                neuron.dt = 1.0 / data['sampling_rate']
                out = neuron.run(data['stimulus'])
                stim = data['stimulus']
                np.save(os.path.join(OUT, tag + "-stimulus.npy"), stim)
                meta["stimulus_dtype"] = str(stim.dtype)
                meta["stimulus_len"] = int(stim.shape[0])
                pv = NwbDataSet(nwb).get_pipeline_version()
                meta["pipeline_version"] = [int(x) for x in pv]
                meta["sampling_rate_repr"] = repr(data['sampling_rate'])
                meta["neuron_dt_repr"] = repr(neuron.dt)
                meta["neuron_dt_hex"] = float(neuron.dt).hex()
                meta["stimulus_layout"] = layout_hash(np, stim, "stimulus")
                for k in ("spike_time_steps", "grid_spike_times", "interpolated_spike_times", "voltage"):
                    a = np.asarray(out[k])
                    np.save(os.path.join(OUT, "%s-%s.npy" % (tag, k)), a)
                    meta[k + "_dtype"] = str(a.dtype)
                    meta[k + "_shape"] = list(a.shape)
                meta["voltage_layout"] = layout_hash(np, np.asarray(out["voltage"]), "voltage")
                meta["error"] = None
            except Exception:
                failures += 1
                meta["error"] = traceback.format_exc()
            with open(os.path.join(OUT, tag + "-meta.json"), "w") as f:
                json.dump(meta, f, indent=1)
            print(tag, "error" if meta["error"] else "saved", flush=True)
    return 1 if failures else 0


def manifest():
    rows = []
    for name in sorted(os.listdir(OUT)):
        if name == "MANIFEST.sha256":
            continue
        p = os.path.join(OUT, name)
        rows.append("%s  %s  %d" % (sha256_file(p), name, os.path.getsize(p)))
    with open(os.path.join(OUT, "MANIFEST.sha256"), "w") as f:
        f.write("\n".join(rows) + "\n")
    print("\n".join(rows))
    # Small outputs for the exec channel: everything except the stimulus and voltage arrays, which stay on the pod.
    import tarfile
    small = [n for n in sorted(os.listdir(OUT))
             if not (n.endswith("-stimulus.npy") or n.endswith("-voltage.npy")) and n != "small.tar.gz"]
    with tarfile.open(os.path.join(W, "small.tar.gz"), "w:gz") as t:
        for n in small:
            t.add(os.path.join(OUT, n), arcname=n)
    return 0


if __name__ == "__main__":
    sys.exit({"hashsdk": hashsdk, "fetch": fetch, "run": run, "manifest": manifest}[sys.argv[1]]())
