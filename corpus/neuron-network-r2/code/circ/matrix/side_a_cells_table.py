"""Side A's per-cell table over every cell's latest side-A attempt (no verdict for the 13 secondary cells: counts,
intervals and classes only). Usage: side_a_cells_table.py LATEST_LIST OUT.json"""
import glob, hashlib, json, os, subprocess, sys
from fractions import Fraction
LATEST, OUT = sys.argv[1:3]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # code/circ
rows = []
for line in open(LATEST):
    att = os.path.join(HERE, line.strip())
    cp = os.path.join(att, "count-a.json")
    c = json.load(open(cp))
    rs, statuses = [], {}
    for s in sorted(glob.glob(os.path.join(att, "fits", "*", "summary.json"))):
        r = json.load(open(s)).get("rstar") or {}
        statuses[r.get("status")] = statuses.get(r.get("status"), 0) + 1
        if r.get("status") == "computed":
            rs.append(Fraction(r["rstar"]))
    rs.sort()
    med = None
    if rs:
        k = len(rs)
        med = rs[k // 2] if k % 2 else (rs[k // 2 - 1] + rs[k // 2]) / 2
    def dec4(x):
        s = x * 10000
        q = s.numerator // s.denominator
        return "%d.%04d" % (q // 10000, q % 10000)
    rows.append({"cell": c["cell"], "radius": c["radius"], "fits": c["fits"], "R": c["R"],
                 "R_interval": c["R_interval"]["interval"], "M": c["M"], "classes": c["match_classes_among_CERTIFIED"],
                 "by_status": c["by_status"],
                 "check2": "holds" if not c["check2_failed"] and not c["check2_not_shown"] else
                           {"failed": c["check2_failed"], "not_shown": c["check2_not_shown"]},
                 "rstar_status": statuses, "rstar_median": None if med is None else str(med),
                 "rstar_median_4dp_down": None if med is None else dec4(med),
                 "verdict": "see count-with-controls-2" if c["cell"] == "XOR-2/r=3/8" else None,
                 "count_file": os.path.relpath(cp, HERE),
                 "count_sha256": hashlib.sha256(open(cp, "rb").read()).hexdigest()})
out = {"format": "circ-side-a-cells/1", "note": "r* is verifier A only, one implementation, no verdict; the 13 "
       "secondary cells carry no verdict", "rows": rows,
       "written": subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()}
if os.path.exists(OUT):
    sys.exit("refused: %s exists" % OUT)
open(OUT, "w").write(json.dumps(out, indent=1) + "\n")
for r in rows:
    print("%-14s R=%3d %-18s M=%3d classes=%s check2=%s r*med=%s %s" % (r["cell"], r["R"], r["R_interval"], r["M"],
          json.dumps(r["classes"]), r["check2"] if isinstance(r["check2"], str) else "NO", r["rstar_median_4dp_down"],
          json.dumps(r["rstar_status"])))
print(OUT, hashlib.sha256(open(OUT, "rb").read()).hexdigest())
