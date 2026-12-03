#!/usr/bin/env python3
"""fetch.py: the reads of ESA's Gaia archive (TAP, public, no login) behind corpus/gaia-dr4-bh. One CSV per query under
pulls/, and pulls/INDEX.json with each query, its fetch time, row count and sha256. Standard library only."""
import hashlib, json, os, sys, time, urllib.parse, urllib.request
TAP = "https://gea.esac.esa.int/tap-server/tap/sync"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(ROOT, "corpus", "gaia-dr4-bh", "pulls")
def q(adql, timeout=600):
    data = urllib.parse.urlencode({"REQUEST": "doQuery", "LANG": "ADQL", "FORMAT": "csv", "QUERY": adql}).encode()
    req = urllib.request.Request(TAP, data=data, headers={"User-Agent": "tap-client"})
    with urllib.request.urlopen(req, timeout=timeout) as r: return r.read()
def save(name, adql):
    t = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    try: b = q(adql)
    except Exception as e:
        body = getattr(e, "read", lambda: b"")()
        print(name, "FAILED", str(e)[:80], body[:300].decode("utf8", "replace")); return None
    open(os.path.join(OUT, name + ".csv"), "wb").write(b)
    rows = max(0, b.count(b"\n") - 1)
    ix_p = os.path.join(OUT, "INDEX.json"); ix = json.load(open(ix_p)) if os.path.exists(ix_p) else {}
    ix[name] = {"adql": adql, "fetched_utc": t, "rows": rows, "bytes": len(b), "sha256": hashlib.sha256(b).hexdigest()}
    json.dump(ix, open(ix_p, "w"), indent=1); print(name, rows, "rows", len(b), "bytes"); return b
if __name__ == "__main__":
    for name, adql in json.load(open(sys.argv[1])).items(): save(name, adql)
