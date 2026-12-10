#!/usr/bin/env python3
# nwb_urls.py -- outcome-blind preflight for PREREG-4.draft.md: find the NWB download link of each specimen with the
# query AllenSDK's CellTypesApi.save_ephys_data builds (allensdk/api/queries/cell_types_api.py at a56bd8ea, sha256
# 473cd0b0...), keep every raw API response, and ask the file server for the size with a HEAD request.
# It never downloads an NWB body and never opens one. MIT.
#
# Usage: python3 -I nwb_urls.py DATA_DIR OUT_JSON SPECIMEN_ID [SPECIMEN_ID ...]
#   DATA_DIR gets raw/specimen-nwb-<id>.json and FETCH-LOG.txt (Allen data: git-ignored folder).
import datetime, hashlib, json, os, sys, time, urllib.request, urllib.error

API = "https://api.brain-map.org"
UA = "generic-research-client/1.0 (python-urllib)"


def utc():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def log(d, line):
    with open(os.path.join(d, "FETCH-LOG.txt"), "a") as f:
        f.write(line + "\n")


def q(s):
    return s.replace("[", "%5B").replace("]", "%5D").replace(" ", "%20")


def main():
    d, out_json, ids = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
    os.makedirs(os.path.join(d, "raw"), exist_ok=True)
    out = []
    for sp in ids:
        time.sleep(0.5)
        url = API + q("/api/v2/data/query.json?criteria=model::Specimen,rma::criteria,[id$eq%d],"
                      "ephys_result(well_known_files(well_known_file_type[name$eqNWBDownload])),"
                      "rma::include,ephys_result(well_known_files(well_known_file_type)),"
                      "rma::options[num_rows$eqall]" % sp)
        t = utc()
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60) as r:
                status, body = r.status, r.read()
        except urllib.error.HTTPError as e:
            status, body = e.code, e.read()
        fname = "raw/specimen-nwb-%d.json" % sp
        open(os.path.join(d, fname), "wb").write(body)
        h = hashlib.sha256(body).hexdigest()
        log(d, "%s  http=%s  sha256=%s  bytes=%d  file=%s  url=%s" % (t, status, h, len(body), fname, url))
        rec = {"specimen_id": sp, "query": {"url": url, "fetched": t, "http": status, "file": fname,
                                            "sha256": h, "bytes": len(body)}, "nwb": []}
        msg = json.loads(body)["msg"] if status == 200 else []
        for s in msg:
            er = s.get("ephys_result") or {}
            rec["ephys_result_id"] = er.get("id")
            rec["ephys_result_failed"] = er.get("failed")
            rec["donor_id"] = s.get("donor_id")
            for w in er.get("well_known_files", []):
                typ = (w.get("well_known_file_type") or {}).get("name")
                e = {"well_known_file_id": w.get("id"), "type": typ, "download_link": w.get("download_link"),
                     "path_on_server": w.get("path"), "file_size_api": w.get("file_size"),
                     "updated_at": w.get("updated_at")}
                if typ == "NWBDownload" and w.get("download_link"):
                    time.sleep(0.5)
                    durl = API + w["download_link"]
                    t2 = utc()
                    try:
                        req = urllib.request.Request(durl, method="HEAD", headers={"User-Agent": UA})
                        with urllib.request.urlopen(req, timeout=60) as r:
                            e["head"] = {"http": r.status, "fetched": t2,
                                         "content_length": r.headers.get("Content-Length"),
                                         "content_type": r.headers.get("Content-Type"),
                                         "content_disposition": r.headers.get("Content-Disposition"),
                                         "last_modified": r.headers.get("Last-Modified"),
                                         "etag": r.headers.get("ETag"), "final_url": r.geturl()}
                    except urllib.error.HTTPError as ex:
                        e["head"] = {"http": ex.code, "fetched": t2}
                    log(d, "%s  HEAD http=%s  content_length=%s  url=%s" % (t2, e["head"]["http"],
                                                                           e["head"].get("content_length"), durl))
                    e["url"] = durl
                rec["nwb"].append(e)
        out.append(rec)
    json.dump(out, open(out_json, "w"), indent=1)
    print(json.dumps([{k: r[k] for k in ("specimen_id", "nwb")} for r in out], indent=1))


if __name__ == "__main__":
    main()
