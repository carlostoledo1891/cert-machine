"""Run verifier A on K1 to K9 and compare every verdict with CALIB.md's machine-readable block.

Writes, in the attempt folder given: K<i>.cases.jsonl and K<i>.certs.jsonl (bundles, CERT-FORMAT.md section 10),
expect.jsonl, calib.log (one line per query and a summary per item) and summary.json.
A's own self-check (selfcheck.py, not checker B) is run on every certificate, outside the timed call.
Exit 0 iff every query comes out as CALIB.md states and every certificate passes the self-check; 1 otherwise.
"""

import hashlib
import itertools
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)

from netform import parse_export          # noqa: E402
from verify import verify, to_json        # noqa: E402
import selfcheck                           # noqa: E402
import nets                                # noqa: E402


def read_expect():
    with open(os.path.join(os.path.dirname(HERE), "CALIB.md")) as f:
        txt = f.read()
    m = re.search(r"```json\n(.*?)\n```", txt, re.S)
    return json.loads(m.group(1)), hashlib.sha256(txt.encode()).hexdigest()


def queries(spec):
    """Yield (item, id, net name, query fields, expected verdict, expected witness or None)."""
    for gi, g in enumerate(spec["groups"]):
        radii = spec[g["radii"]] if isinstance(g["radii"], str) else g["radii"]
        text = nets.NETS[g["net"]]()
        n = json.loads(text)["n"]
        for r in radii:
            if "x" in g:
                pts = [(g["x"], g["label"], g["expect"], g.get("witness"))]
            elif "per_vertex" in g:
                pts = []
                for key, e in g["per_vertex"].items():
                    b = [int(s) for s in key.split(",")]
                    pts.append(([str(v) for v in b], sum(b) % 2, e["expect"], e.get("witness")))
            else:
                pts = []
                for b in itertools.product((0, 1), repeat=n):
                    pts.append(([str(v) for v in b], sum(b) % 2, g["expect"], g.get("witness")))
            for x, label, exp, wit in pts:
                qid = "%s/%s/r=%s/x=%s" % (g["item"], g["net"], r, ",".join(x))
                yield g["item"], qid, text, {"x": x, "eps": r, "clip": False, "label": label}, exp, wit


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    spec, calib_sha = read_expect()
    files = {}
    log = open(os.path.join(out, "calib.log"), "w")
    log.write("CALIB.md sha256 %s\n" % calib_sha)
    per_item = {}
    misses = []
    selfrej = []
    expect_f = open(os.path.join(out, "expect.jsonl"), "w")
    netcache = {}
    for item, qid, text, qf, exp, wit in queries(spec):
        if text not in netcache:
            netcache[text] = parse_export(text.encode("utf-8"))
        net = netcache[text]
        q = {"format": "rv-query/1", "id": qid, "network_sha256": net.sha256}
        q.update(qf)
        cert = verify(net, q)
        cj = to_json(cert)
        if item not in files:
            files[item] = (open(os.path.join(out, item + ".cases.jsonl"), "w"),
                           open(os.path.join(out, item + ".certs.jsonl"), "w"))
        files[item][0].write(json.dumps({"id": qid, "export_text": text, "query": q}, sort_keys=True) + "\n")
        files[item][1].write(json.dumps({"id": qid, "cert": cj}, sort_keys=True) + "\n")
        expect_f.write(json.dumps({"id": qid, "expect": exp, "witness": wit}) + "\n")
        ok = cj["verdict"] == exp and (wit is None or cj["witness"] == wit)
        sc, why = selfcheck.check(text.encode("utf-8"), q, cj)
        if sc != "ACCEPT":
            selfrej.append((qid, sc, why))
        st = cj["stats"]
        log.write("%s %s expect=%s got=%s witness=%s nodes=%d lps=%d pivots=%d cpu_ns=%d selfcheck=%s\n" % (
            "OK  " if ok else "MISS", qid, exp, cj["verdict"], cj["witness"], st["nodes"], st["lps"], st["pivots"],
            st["cpu_ns"], sc))
        if not ok:
            misses.append((qid, exp, cj["verdict"], cj["witness"], wit, cj.get("refusal")))
        a = per_item.setdefault(item, {"queries": 0, "CERTIFIED": 0, "REFUTED": 0, "REFUSED": 0, "miss": 0,
                                       "cpu_ns_total": 0, "cpu_ns_max": 0, "nodes_max": 0, "selfcheck_accept": 0})
        a["queries"] += 1
        a[cj["verdict"]] += 1
        a["miss"] += 0 if ok else 1
        a["cpu_ns_total"] += st["cpu_ns"]
        a["cpu_ns_max"] = max(a["cpu_ns_max"], st["cpu_ns"])
        a["nodes_max"] = max(a["nodes_max"], st["nodes"])
        a["selfcheck_accept"] += 1 if sc == "ACCEPT" else 0
    for fa, fb in files.values():
        fa.close()
        fb.close()
    expect_f.close()
    count_ok = all(per_item.get(k, {}).get("queries") == v for k, v in spec["counts"].items())
    for item in sorted(per_item):
        a = per_item[item]
        log.write("ITEM %s queries=%d CERTIFIED=%d REFUTED=%d REFUSED=%d miss=%d cpu_ms_total=%d cpu_ms_max=%d "
                  "nodes_max=%d selfcheck_accept=%d\n" % (item, a["queries"], a["CERTIFIED"], a["REFUTED"],
                                                          a["REFUSED"], a["miss"], a["cpu_ns_total"] // 10**6,
                                                          a["cpu_ns_max"] // 10**6, a["nodes_max"],
                                                          a["selfcheck_accept"]))
    for m in misses:
        log.write("MISS DETAIL %r\n" % (m,))
    for s in selfrej:
        log.write("SELFCHECK NOT ACCEPT %r\n" % (s,))
    ok = not misses and not selfrej and count_ok
    log.write("counts as CALIB.md states: %s\n" % count_ok)
    log.write("RESULT %s\n" % ("PASS" if ok else "FAIL"))
    log.close()
    with open(os.path.join(out, "summary.json"), "w") as f:
        json.dump({"calib_md_sha256": calib_sha, "items": per_item, "misses": len(misses),
                   "selfcheck_not_accept": len(selfrej), "counts_ok": count_ok, "pass": ok}, f, indent=1, sort_keys=True)
    print("K1-K9:", "PASS" if ok else "FAIL", "misses", len(misses), "selfcheck-not-accept", len(selfrej))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
