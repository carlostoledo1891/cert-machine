#!/usr/bin/env python3
# fetch_allen.py -- outcome-blind data fetch for corpus/neuron-allen/PREREG.md (Step 1-2 data).
# MIT. Written by a Claude agent from the PREREG, notes/neuron-allen-2026-12-10/SWEEPS-SCHEMA.md
# and the public Allen Brain Map API (api.brain-map.org, no account).
#
# This is the shared decoder named in SWEEPS-SCHEMA.md: it turns Allen EphysSweep records into
# sweeps-<specimen>.json. It decides nothing. Every raw API response is kept under data/raw/,
# every request (including failures and retries) is one line of data/FETCH-LOG.txt.
#
# Usage: python3 -I fetch_allen.py DATA_DIR MODELS_HOM.json MODELS_MUS.json [sweeps-reverse]
# The optional 4th argument fetches only the EphysSweep records, last specimen first (a second, concurrent
# stream; the two streams together stay under one request per second).
# Re-runnable: a file already on disk is not fetched again (no log line is written for it).
import hashlib, json, os, sys, time, urllib.request, urllib.error, datetime

API = "https://api.brain-map.org"
GLIF1 = "1 Leaky Integrate and Fire (LIF)"
UA = "cert-machine-fetch/1.0 (research; python-urllib)"
PAUSE = 0.4  # seconds between requests: at most ~2.5 requests per second


def utc():
    return datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ")


def log(data_dir, status, body, fname, url):
    sha = hashlib.sha256(body).hexdigest() if body is not None else "NONE"
    n = len(body) if body is not None else 0
    with open(os.path.join(data_dir, "FETCH-LOG.txt"), "a") as f:
        f.write("%s  http=%s  sha256=%s  bytes=%d  file=%s  url=%s\n" % (utc(), status, sha, n, fname, url))


def get(data_dir, url, fname):
    """GET with retry and backoff; every attempt is logged; returns bytes or None."""
    delay = 2.0
    for attempt in range(5):
        time.sleep(PAUSE)
        status, body = "", None
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                status, body = r.status, r.read()
        except urllib.error.HTTPError as e:
            status, body = e.code, e.read()
        except Exception as e:  # network error: no status
            status, body = "ERR:" + type(e).__name__, None
        log(data_dir, status, body, fname, url)
        if status == 200:
            return body
        if status in (400, 404):
            return None
        time.sleep(delay)
        delay *= 2
    return None


def q(s):
    # RMA criteria: keep $ , : ' as is; encode brackets and spaces
    return s.replace("[", "%5B").replace("]", "%5D").replace(" ", "%20")


def main():
    data_dir, hom, mus = sys.argv[1:4]
    sweeps_reverse = sys.argv[4:5] == ["sweeps-reverse"]
    raw = os.path.join(data_dir, "raw")
    os.makedirs(raw, exist_ok=True)
    models = []
    for species, path in (("human", hom), ("mouse", mus)):
        for m in json.load(open(path))["msg"]:
            if m["neuronal_model_template"]["name"] == GLIF1:
                models.append({"model_id": m["id"], "specimen_id": m["specimen_id"], "species": species})
    models.sort(key=lambda m: (m["species"], m["model_id"]))

    # 1. WellKnownFile lookups, batched 50 models per query
    wkf = {}
    ids = [m["model_id"] for m in models]
    for b in range(0, len(ids), 50):
        chunk = ids[b:b + 50]
        fname = "raw/wkf-batch-%03d.json" % (b // 50)
        p = os.path.join(data_dir, fname)
        if not os.path.exists(p):
            url = API + q("/api/v2/data/query.json?criteria=model::WellKnownFile,rma::criteria,[attachable_type$eq'NeuronalModel'][attachable_id$in"
                          + ",".join(str(i) for i in chunk) + "],rma::include,well_known_file_type,rma::options[num_rows$eqall]")
            body = get(data_dir, url, fname)
            if body is None:
                continue
            open(p, "wb").write(body)
        for w in json.load(open(p))["msg"]:
            if w.get("well_known_file_type", {}).get("name") == "NeuronalModelParameters":
                wkf.setdefault(w["attachable_id"], []).append(w)

    # 2. neuron_config.json per model
    manifest = []
    for m in ([] if sweeps_reverse else models):
        ws = wkf.get(m["model_id"], [])
        m["wkf_ids"] = [w["id"] for w in ws]
        cfg = "configs/neuron_config-%d.json" % m["model_id"]
        m["config_file"] = None
        if len(ws) == 1:
            os.makedirs(os.path.join(data_dir, "configs"), exist_ok=True)
            p = os.path.join(data_dir, cfg)
            if not os.path.exists(p):
                body = get(data_dir, API + ws[0]["download_link"], cfg)
                if body is not None:
                    open(p, "wb").write(body)
            if os.path.exists(p):
                m["config_file"] = cfg
                m["config_url"] = API + ws[0]["download_link"]
        manifest.append(m)

    # 3. EphysSweep per specimen -> sweeps-<specimen>.json in the SWEEPS-SCHEMA format
    if sweeps_reverse:
        manifest = list(reversed(models))
    for m in manifest:
        sp = m["specimen_id"]
        rawf = "raw/ephyssweep-%d.json" % sp
        p = os.path.join(data_dir, rawf)
        if not os.path.exists(p):
            url = API + q("/api/v2/data/query.json?criteria=model::EphysSweep,rma::criteria,[specimen_id$eq%d],rma::options[num_rows$eqall]" % sp)
            body = get(data_dir, url, rawf)
            if body is not None:
                open(p + ".part", "wb").write(body)
                os.replace(p + ".part", p)
        m["sweeps_file"] = None
        if not os.path.exists(p):
            continue
        d = json.loads(open(p, "rb").read().decode("utf-8"), parse_float=str, parse_int=str)
        m["ephys_sweeps_total"] = int(d["total_rows"])
        names = {}
        out = []
        for s in d["msg"]:
            names[s.get("stimulus_name")] = names.get(s.get("stimulus_name"), 0) + 1
            if s.get("stimulus_name") != "Long Square":
                continue
            ns = s.get("num_spikes")
            out.append({"sweep_number": int(s["sweep_number"]),
                        "stimulus_name": "Long Square",
                        "stimulus_amplitude_pA": s.get("stimulus_absolute_amplitude"),
                        "stimulus_start_s": s.get("stimulus_start_time"),
                        "stimulus_duration_s": s.get("stimulus_duration"),
                        "num_spikes": None if ns is None else int(ns)})
            if s.get("stimulus_units") not in ("pA", None):
                m.setdefault("unit_flags", []).append([int(s["sweep_number"]), s.get("stimulus_units")])
        out.sort(key=lambda s: s["sweep_number"])
        m["stimulus_names"] = names
        sw = {"specimen_id": sp, "species": m["species"], "sweeps": out}
        sf = "sweeps-%d.json" % sp
        open(os.path.join(data_dir, sf), "w").write(json.dumps(sw, indent=1) + "\n")
        m["sweeps_file"] = sf

    if sweeps_reverse:
        print("sweeps-reverse stream done")
        return
    for m in manifest:
        for k in ("config_file", "sweeps_file"):
            if m.get(k):
                m[k + "_sha256"] = hashlib.sha256(open(os.path.join(data_dir, m[k]), "rb").read()).hexdigest()
    open(os.path.join(data_dir, "manifest.json"), "w").write(json.dumps(manifest, indent=1) + "\n")
    print("models", len(manifest), "configs", sum(1 for m in manifest if m["config_file"]),
          "sweeps", sum(1 for m in manifest if m["sweeps_file"]))


if __name__ == "__main__":
    main()
