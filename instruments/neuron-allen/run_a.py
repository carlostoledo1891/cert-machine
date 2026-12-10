#!/usr/bin/env python3
# run_a.py -- run decider A on every GLIF1 model in the fetch manifest; write RESULTS-A.jsonl and SUMMARY-A.md.
# MIT. Written by a Claude agent, 2026-12-10, for corpus/neuron-allen/PREREG.md Steps 1-2.
# Usage: python3 -I run_a.py DATA_DIR OUT_DIR UTC_TIME
#   UTC_TIME is read with `date -u` in the same shell command (rule D9).
# The decider is run through its own CLI (python3 -I decider_a.py CONFIG [SWEEPS]), one process per model;
# CPU seconds are the child's user+system time. This script only counts; it decides nothing.
import hashlib, json, os, resource, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DECIDER = os.path.join(HERE, "decider_a.py")
LAB = {"equal": "exact count = recorded", "differ": "exact count != recorded",
       "NEEDS DATA": "NEEDS DATA (recorded null, or no exact count)"}


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def run(data_dir, out_dir, when):
    manifest = json.load(open(os.path.join(data_dir, "manifest.json")))
    res_path = os.path.join(out_dir, "RESULTS-A.jsonl")
    lines = []
    for m in manifest:
        row = {"model_id": m["model_id"], "specimen_id": m["specimen_id"], "species": m["species"],
               "config_file": m.get("config_file"), "sweeps_file": m.get("sweeps_file"),
               "config_sha256": None, "sweeps_sha256": None}
        if not m.get("config_file"):
            row["status"] = "NEEDS DATA: neuron_config.json not obtained (WellKnownFile ids %s)" % m.get("wkf_ids")
            row["decider"] = None
            row["cpu_s"] = 0.0
            lines.append(row)
            continue
        cfg = os.path.join(data_dir, m["config_file"])
        args = ["python3", "-I", DECIDER, cfg]
        row["config_sha256"] = sha(cfg)
        if m.get("sweeps_file"):
            swp = os.path.join(data_dir, m["sweeps_file"])
            args.append(swp)
            row["sweeps_sha256"] = sha(swp)
        r0 = resource.getrusage(resource.RUSAGE_CHILDREN)
        p = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        r1 = resource.getrusage(resource.RUSAGE_CHILDREN)
        row["cpu_s"] = round((r1.ru_utime - r0.ru_utime) + (r1.ru_stime - r0.ru_stime), 3)
        row["exit"] = p.returncode
        if p.returncode != 0:
            row["status"] = "decider error"
            row["stderr"] = p.stderr.decode()[-2000:]
            row["decider"] = None
        else:
            row["status"] = "ok"
            row["decider"] = json.loads(p.stdout)
        lines.append(row)
    with open(res_path, "w") as f:
        for row in lines:
            f.write(json.dumps(row, sort_keys=True) + "\n")
    summarize(lines, out_dir, when, sha(res_path), sha(DECIDER))


def summarize(lines, out_dir, when, res_sha, dec_sha):
    L = []
    w = L.append
    w("# Decider A on the Allen GLIF1 models: counts")
    w("")
    w("Written %s (UTC, read with date -u in the command that wrote this file) by instruments/neuron-allen/run_a.py." % when)
    w("Decider: instruments/neuron-allen/decider_a.py, sha256 %s. Results: RESULTS-A.jsonl, sha256 %s." % (dec_sha, res_sha))
    w("Counts only. No comparison with any other decider; nothing here is interpreted. Readings R1-R14 are in the")
    w("decider's header. The PRIMARY bracket and spike-count comparison follow SWEEPS-SCHEMA (null num_spikes =")
    w("NEEDS DATA) and the PREREG text (all long-square amplitudes). Other readings are reported beside, never in place.")
    w("")
    gaps = [r for r in lines if r["status"] != "ok"]
    w("## What was not decided")
    w("")
    if not gaps:
        w("Every listed model has a config and a decider output.")
    for r in gaps:
        w("- model %s (specimen %s, %s): %s" % (r["model_id"], r["specimen_id"], r["species"], r["status"]))
    nosw = [r for r in lines if r["status"] == "ok" and not r["sweeps_file"]]
    for r in nosw:
        w("- model %s (specimen %s, %s): NEEDS DATA, no sweep file" % (r["model_id"], r["specimen_id"], r["species"]))
    w("")
    float_rows = []
    for sp in ("human", "mouse"):
        rs = [r for r in lines if r["species"] == sp]
        ok = [r for r in rs if r["status"] == "ok"]
        d = [r["decider"] for r in ok]
        w("## %s" % sp)
        w("")
        w("| count | value |")
        w("|---|---|")
        w("| GLIF1 models listed | %d |" % len(rs))
        w("| config obtained and decided | %d |" % len(ok))
        w("| sweep file present | %d |" % sum(1 for r in ok if r["sweeps_file"]))
        w("| statement: all six GLIF1 methods as in the PREREG | %d |" % sum(1 for x in d if x.get("statement", {}).get("glif1")))
        iss = {}
        for x in d:
            for i in x.get("statement", {}).get("issues", []):
                iss[i] = iss.get(i, 0) + 1
        for i, c in sorted(iss.items()):
            w("| issue: %s | %d |" % (i.replace("|", "/"), c))
        w("| (a) stable, exact reading | %d |" % sum(1 for x in d if x.get("a_stable") is True))
        w("| (a) not stable, exact reading | %d |" % sum(1 for x in d if x.get("a_stable") is False))
        w("| (a) stable, binary64 reading | %d |" % sum(1 for x in d if x.get("binary64_reading", {}).get("a_stable") is True))
        w("| models with any verdict differing between the exact and binary64 readings | %d |" % sum(1 for x in d if x.get("readings_differ")))
        w("")
        w("Measured bracket (PREREG Step 2), verdict counts:")
        w("")
        keys = ["null_needs_data+all_amps", "null_needs_data+amp_gt_0", "null_as_zero+all_amps", "null_as_zero+amp_gt_0"]
        w("| reading | inside | below | above | NEEDS DATA |")
        w("|---|---|---|---|---|")
        for k in keys:
            cnt = {"inside": 0, "below": 0, "above": 0, "NEEDS DATA": 0}
            for x in d:
                v = (x.get("bracket_readings") or {}).get(k, {}).get("verdict", "NEEDS DATA")
                cnt[v] += 1
            label = k + (" (PRIMARY)" if k == keys[0] else "")
            w("| %s | %d | %d | %d | %d |" % (label, cnt["inside"], cnt["below"], cnt["above"], cnt["NEEDS DATA"]))
        reasons = {}
        for x in d:
            for k in keys:
                b = (x.get("bracket_readings") or {}).get(k, {})
                if b.get("verdict") == "NEEDS DATA":
                    kk = (k, b.get("reason", "no sweeps file"))
                    reasons[kk] = reasons.get(kk, 0) + 1
        w("")
        w("NEEDS DATA reasons: " + "; ".join("%s: %s = %d" % (k, rr, c) for (k, rr), c in sorted(reasons.items())))
        w("")
        rows = [(r, s) for r in ok for s in r["decider"].get("sweeps", [])]
        cmp = {}
        cmpz = {}
        for r, s in rows:
            cmp[s.get("compare", "NEEDS DATA")] = cmp.get(s.get("compare", "NEEDS DATA"), 0) + 1
            cmpz[s.get("compare_null_as_zero", "NEEDS DATA")] = cmpz.get(s.get("compare_null_as_zero", "NEEDS DATA"), 0) + 1
        w("Spike counts over the stimulus window, per Long Square sweep:")
        w("")
        w("| count | value |")
        w("|---|---|")
        w("| Long Square sweeps listed | %d |" % len(rows))
        w("| sweeps with a window and amplitude in the metadata | %d |" % sum(1 for _, s in rows if "N_steps" in s))
        w("| sweeps with duration/dt an integer | %d |" % sum(1 for _, s in rows if s.get("duration_over_dt_integer")))
        w("| sweeps with an exact model count | %d |" % sum(1 for _, s in rows if s.get("exact_count") is not None))
        w("| recorded num_spikes null | %d |" % sum(1 for _, s in rows if s.get("recorded_num_spikes") is None))
        w("| recorded num_spikes = 0 | %d |" % sum(1 for _, s in rows if s.get("recorded_num_spikes") == 0))
        for k in ("equal", "differ", "NEEDS DATA"):
            w("| PRIMARY (null = NEEDS DATA): %s | %d |" % (LAB[k], cmp.get(k, 0)))
        for k in ("equal", "differ", "NEEDS DATA"):
            w("| reading null = 0: %s | %d |" % (LAB[k], cmpz.get(k, 0)))
        fne = [(r, s) for r, s in rows if s.get("float_ne_exact")]
        w("| binary64 replay count != exact count | %d |" % len(fne))
        w("| exact count under the binary64 reading != exact count | %d |" % sum(
            1 for _, s in rows if s.get("exact_count") is not None and s.get("exact_count_binary64_reading") != s.get("exact_count")))
        w("")
        float_rows += [(sp, r, s) for r, s in fne]
        cpu = sum(r["cpu_s"] for r in rs)
        w("CPU seconds, all %s models: %.1f." % (sp, cpu))
        w("")
    w("## Every sweep where the binary64 replay count differs from the exact count")
    w("")
    if not float_rows:
        w("None.")
    else:
        w("| species | model | specimen | sweep | amplitude pA | exact count | binary64 count | exact first spike (update) | binary64 first spike (update) |")
        w("|---|---|---|---|---|---|---|---|---|")
        for sp, r, s in float_rows:
            w("| %s | %s | %s | %s | %s | %s | %s | %s | %s |" % (sp, r["model_id"], r["specimen_id"], s["sweep_number"], s["amplitude_pA"],
                                                         s["exact_count"], s["float_count"], s.get("first_spike_update"), s.get("float_first_spike_update")))
    w("")
    w("## Every model where a verdict differs between the exact and the binary64 reading of the decimal strings")
    w("")
    diff = [r for r in lines if r["status"] == "ok" and r["decider"].get("readings_differ")]
    if not diff:
        w("None.")
    for r in diff:
        w("- %s model %s (specimen %s): %s" % (r["species"], r["model_id"], r["specimen_id"], ", ".join(r["decider"]["readings_differ"])))
    w("")
    open(os.path.join(out_dir, "SUMMARY-A.md"), "w").write("\n".join(L))


if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2], sys.argv[3])
