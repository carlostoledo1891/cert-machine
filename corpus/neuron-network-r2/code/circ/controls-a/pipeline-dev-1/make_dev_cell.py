"""Builds a pseudo cell folder (run_matrix.py's layout) from HAND-BUILT circuits only, to exercise pipeline_cell.sh.
Usage: make_dev_cell.py CIRC_DIR OUT_CELL_DIR"""
import hashlib, json, os, sys
sys.path.insert(0, sys.argv[1])
import controls_a as C
out = sys.argv[2]
os.makedirs(os.path.join(out, "runs"))
sha = lambda b: hashlib.sha256(b).hexdigest()
fz_map = {}
for seed, name in ((1, "item1-E1"), (2, "item2-E1prime"), (3, "item3-AND-pair"), (4, "item7-xor-copy")):
    n, units = C.ITEMS[name]
    rd = os.path.join(out, "runs", "XOR-2_s%d" % seed)
    os.makedirs(rd)
    eb = C.export_bytes(n, units, name)
    open(os.path.join(rd, "export.json"), "wb").write(eb)
    fit = {"format": "hand-built", "fit_id": "HAND-%s" % name, "seed": seed, "status": "hand-built",
           "steps": None, "train_accuracy": None}
    fb = (json.dumps(fit, indent=1) + "\n").encode()
    open(os.path.join(rd, "fit.json"), "wb").write(fb)
    fz = (json.dumps({"format": "circ-frozen/1", "fit_id": fit["fit_id"], "fit_json_sha256": sha(fb),
                      "export_sha256": sha(eb)}, indent=1) + "\n").encode()
    open(os.path.join(rd, "frozen.json"), "wb").write(fz)
    open(os.path.join(rd, "fidelity.json"), "w").write(json.dumps({"verdict": "PASS"}) + "\n")
    fz_map[str(seed)] = sha(fz)
# seed 5: a run whose export byte was changed after freezing (must be REFUSED (data))
rd = os.path.join(out, "runs", "XOR-2_s5")
os.makedirs(rd)
n, units = C.ITEMS["item1-E1"]
eb = C.export_bytes(n, units, "changed")
fit = {"format": "hand-built", "fit_id": "HAND-changed", "seed": 5, "status": "hand-built"}
fb = (json.dumps(fit, indent=1) + "\n").encode()
open(os.path.join(rd, "fit.json"), "wb").write(fb)
fz = (json.dumps({"format": "circ-frozen/1", "fit_id": "HAND-changed", "fit_json_sha256": sha(fb),
                  "export_sha256": sha(eb)}, indent=1) + "\n").encode()
open(os.path.join(rd, "frozen.json"), "wb").write(fz)
open(os.path.join(rd, "export.json"), "wb").write(eb.replace(b'"-1/2"', b'"-1/4"', 1))
open(os.path.join(rd, "fidelity.json"), "w").write(json.dumps({"verdict": "PASS"}) + "\n")
fz_map["5"] = sha(fz)
json.dump({"format": "circ-cell-frozen/1", "cell": "XOR-2/r=3/8", "frozen_json_sha256": fz_map},
          open(os.path.join(out, "frozen-cell.json"), "w"), indent=1)
json.dump({"format": "hand-built pseudo cell", "cell": "XOR-2/r=3/8"}, open(os.path.join(out, "manifest.json"), "w"))
print("built", out)
