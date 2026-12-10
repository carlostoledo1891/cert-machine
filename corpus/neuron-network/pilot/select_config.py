"""Apply DEV-PROTOCOL.md section 4's selection rule and section 5's projection to a finished pilot attempt.
Usage: select_config.py <attempt>   (writes out/<attempt>/selection.json)

Rule (sealed): for each model ONE configuration: the most validation rows correct, summed over the three development
seeds and the partitioned tasks; ties to the fewer mean steps used, then to the earlier configuration in the list.
Validation rows are counted by the exact evaluators (A and B must agree on every row; a fit where they do not is
REFUSED (control) and counts 0). Confirmation step budget = min(10000, max(2000, 2 * the largest steps the chosen
configuration used in the pilot)). T = sum over models of median fit seconds at the chosen configuration, times
(confirmation budget / 2000), times that model's confirmation fits (6 tasks x 3 widths x 10 seeds = 180).
"""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PARTITIONED = ("parity8", "mux6", "mixed8")
PILOT_BUDGET = 2000
CONF_FITS_PER_MODEL = 6 * 3 * 10
CEILING_H = 12.0


def main():
    att = sys.argv[1]
    d = os.path.join(HERE, "out", att)
    fits = [json.loads(l) for l in open(os.path.join(d, "fits.jsonl"))]
    summary = {"fits": len(fits), "probes": sum(f.get("probe", False) for f in fits), "status": {},
               "exceptions": [f["job"] for f in fits if f.get("status", "").startswith("exception")],
               "A_B_disagree_fits": [], "float_vs_exact_class_fits": 0, "float_vs_exact_class_rows": 0,
               "float_vs_exact_hidden_fits": 0, "logit_zero_rows": 0, "nonfinite_weight_fits": 0,
               "fit_seconds_total": round(sum(f.get("fit_seconds", 0) for f in fits), 2),
               "exact_seconds_total": round(sum(f.get("exact_seconds", 0) for f in fits), 2)}
    for f in fits:
        summary["status"][f.get("status")] = summary["status"].get(f.get("status"), 0) + 1
        e = f.get("exact", {})
        if e.get("A_B_disagree_rows"):
            summary["A_B_disagree_fits"].append(f["job"])
        if e.get("float_vs_exact_class_rows"):
            summary["float_vs_exact_class_fits"] += 1
            summary["float_vs_exact_class_rows"] += len(e["float_vs_exact_class_rows"])
        if e.get("float_vs_exact_hidden_rows"):
            summary["float_vs_exact_hidden_fits"] += 1
        summary["logit_zero_rows"] += len(e.get("logit_exactly_zero_rows", []))
        summary["nonfinite_weight_fits"] += f.get("finite_weights") is False
    sel = {}
    T = 0.0
    for model in ("H-BAND", "H-STEP", "RELU"):
        mf = [f for f in fits if f["model"] == model and not f.get("probe")]
        idxs = sorted(set(f["config_index"] for f in mf))
        table = []
        for i in idxs:
            cf = [f for f in mf if f["config_index"] == i and f["task"] in PARTITIONED]
            val = 0
            for f in cf:
                e = f.get("exact", {})
                if e.get("A_B_disagree_rows") or "A_validation_correct" not in e:
                    continue  # REFUSED (control) or no exact result: counts 0
                if e["A_validation_correct"] != e["B_validation_correct"]:
                    continue
                val += e["A_validation_correct"]
            mean_steps = statistics.mean(f.get("steps", PILOT_BUDGET) for f in cf)
            table.append({"config_index": i, "config": cf[0]["config"], "validation_correct_sum": val,
                          "of": sum(f.get("n_validation", 0) for f in cf), "fits": len(cf),
                          "mean_steps": round(mean_steps, 2)})
        best = sorted(table, key=lambda r: (-r["validation_correct_sum"], r["mean_steps"], r["config_index"]))[0]
        allf = [f for f in fits if f["model"] == model and f["config_index"] == best["config_index"]]
        max_steps = max(f.get("steps", 0) for f in allf)
        budget = min(10000, max(2000, 2 * max_steps))
        med = statistics.median(f["fit_seconds"] for f in allf if "fit_seconds" in f)
        proj = med * budget / PILOT_BUDGET * CONF_FITS_PER_MODEL
        T += proj
        sel[model] = {"chosen": best, "candidates": table, "fits_at_chosen": len(allf),
                      "largest_steps_at_chosen": max_steps, "confirmation_step_budget": budget,
                      "median_fit_seconds_at_chosen": round(med, 4),
                      "projected_seconds_180_fits": round(proj, 1),
                      "primary_20_fit_share_seconds": round(med * budget / PILOT_BUDGET * 10, 1)
                      if model in ("H-BAND", "H-STEP") else None}
    prim = sum(sel[m]["primary_20_fit_share_seconds"] for m in ("H-BAND", "H-STEP"))
    proj = {"T_S3a_models_seconds": round(T, 1), "T_S3a_models_hours": round(T / 3600, 3),
            "covers": "H-BAND, H-STEP, RELU only (540 of the 1,080 confirmation fits); S-BAND, GELU and ADA have no "
                      "pilot timing because block S3b was not run",
            "primary_20_fits_seconds": round(prim, 1), "ceiling_hours": CEILING_H}
    probes = {f["model"]: round(f.get("fit_seconds", 0), 3) for f in fits if f.get("probe")}
    proj["parity12_probe_seconds"] = probes
    out = {"attempt": att, "summary": summary, "selection": sel, "projection": proj}
    with open(os.path.join(d, "selection.json"), "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")
    print(json.dumps(summary, indent=1))
    for m, s in sel.items():
        print(m, "->", s["chosen"]["config"], "| budget", s["confirmation_step_budget"], "| median s",
              s["median_fit_seconds_at_chosen"], "| proj s", s["projected_seconds_180_fits"])
    print(json.dumps(proj, indent=1))


if __name__ == "__main__":
    main()
