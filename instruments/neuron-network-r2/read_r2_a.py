#!/usr/bin/env python3
# read_r2_a.py -- method A of the round 2 record: corpus/neuron-network-r2/PREREG-R2.md (the cost of proving window-unit
# and ReLU networks robust, at matched accuracy), sealed 2026-12-11T13:59:22Z, with its amendments in the same file.
#
# It decides nothing. The decisions are verifier A's (its certificates) and checker B's (its verdict on each pass-1
# certificate); this reader re-reads VERIFIER A'S SIDE of one confirmation attempt (confirm/out/<attempt>/) and applies
# the pre-registration's decision rule itself, apart from the runner and from method B. It reads:
#   - pass1/ and pass2/, every seed: results.jsonl, meta.json, the queries and verifier A's certificates (.cert.json or
#     .cert.json.gz); each certificate is re-hashed against its results.jsonl row (cert_sha256 over the decompressed
#     body), each query against query_sha256; the certificate's verdict and stats.cpu_ns are read from the certificate
#     itself and held to the row; the query inside the certificate is held to the query file, its label to the test
#     labels and its centre to the test image (when those files are present);
#   - acc/<net>.a.json, verifier A's exact forward of each primary export (the class of every test image and the correct
#     count): the correct count is RECOUNTED here from the classes and the test labels;
#   - the sealed order (confirm/order-confirm.json, confirm/seeds-confirm.json, pinned by confirm/inputs.sha256; in a dry
#     run the orders and seeds of context.json) and the labels, to RE-DERIVE each seed's K images: the first K indices
#     of the sealed order that every finite primary arm classifies correctly by A's classes (runner reading 2);
#   - checkb/checkb.jsonl (and checkb/out/<fid>.jsonl), read only for T1: B accepts every pass-1 primary verdict, and
#     NO-CLAIM on a REFUSED (resources) certificate counts as correct (runner reading 5);
#   - acc/<net>.b.jsonl, read only to compare A's class of every test image with B's (classesAgree);
#   - controls/controls.json, re-read; pods/jobs.jsonl and pods.json for where each seed's passes ran (Amendment 1);
#   - frozen.json, fits.jsonl, fits/*.fit.json (and the exports when present) for the fit status and every pinned hash;
#   - secondary/, descriptively (no verdict).
# The rule: tau = the certificate's stats.cpu_ns, and C for a REFUSED query (and for a query not run because its fit
# is non-finite); T_s(M) = the sum over the seed's K images; rho_s = T_s(H-BAND) / T_s(RELU); V+ iff rho_s <= 1/2 and
# a_H >= a_R - 1/100 on at least k seeds; V- iff rho_s >= 2 and a_R >= a_H - 1/100 on at least k seeds. Exact
# rationals only (fractions.Fraction and integers); no float enters a decision. Two implementations here, a count and
# the k-th order statistic, written apart and required to agree.
# Its own red controls run live in the same invocation: a copy of one input with one planted failure, read in place of
# the original, must be caught; and the rule at its edges on synthetic rows.
# No trainer, verifier or checker is run here. Method B (read_r2_b.mjs, Node) reads B's side apart; the two share no
# code; the output paths are the readers' shared contract (orchestration only, D4). Written 2026-12-11 by Claude (the
# AI model). MIT.
#
# Usage: python3 -I instruments/neuron-network-r2/read_r2_a.py [attempt dir relative to the repository root]
# Prints one JSON object; exit 0 when it was written, 2 when an input cannot be read.
import gzip, hashlib, json, os, shutil, struct, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
R2 = "corpus/neuron-network-r2"
CONFIRM = R2 + "/confirm"
DEFAULT_ATTEMPT = CONFIRM + "/out/attempt-1"
SEALED = {"k": 9, "K": 50, "nSeeds": 10, "C_ns": 30000000000, "n_test": 10000, "eps": "1/255"}
DELTA = Fraction(1, 100)
HALF, TWO = Fraction(1, 2), Fraction(2)
PRIMARY = ("H-BAND", "RELU")
VERIFIER = {"H-BAND": "WV-A", "RELU": "RV-A", "H-STEP": "WV-A", "HAT": "RV-A"}
TIMING_CPU = "AMD Ryzen Threadripper 7960X 24-Cores"     # Amendment 1: every timing pod's CPU
KINDS = ("resources", "data", "control", "fidelity")    # PREREG-R2 "Verdicts", in its order; the first found blocks
VERDICTS = ("CERTIFIED", "REFUTED", "REFUSED")


class Unreadable(Exception):
    """an input cannot be read: exit 2"""


OVR = {}      # repository path -> a planted copy read in its place (own red controls)
READ = {}     # repository path -> sha256 of the bytes read
CACHE = {}    # (real path, size, mtime_ns) -> what was taken from a large file, so the planted re-reads stay fast


def real(rel):
    return OVR.get(rel, os.path.join(ROOT, rel))


def exists(rel):
    return rel in OVR or os.path.exists(os.path.join(ROOT, rel))


def raw(rel):
    try:
        with open(real(rel), "rb") as f:
            b = f.read()
    except OSError as e:
        raise Unreadable("%s: %s" % (rel, e))
    READ[rel] = hashlib.sha256(b).hexdigest()
    return b


def js(rel):
    try:
        return json.loads(raw(rel).decode("utf-8"))
    except ValueError as e:
        raise Unreadable("%s: not JSON (%s)" % (rel, e))


def jl(rel):
    try:
        return [json.loads(l) for l in raw(rel).decode("utf-8").splitlines() if l.strip()]
    except ValueError as e:
        raise Unreadable("%s: a line is not JSON (%s)" % (rel, e))


def cached(rel, take, tag):
    """take(bytes) -> value, computed once per file state and tag; READ is filled either way"""
    p = real(rel)
    try:
        st = os.stat(p)
    except OSError as e:
        raise Unreadable("%s: %s" % (rel, e))
    key = (p, st.st_size, st.st_mtime_ns, tag)
    if key not in CACHE:
        b = raw(rel)
        CACHE[key] = (READ[rel], take(b))
    READ[rel] = CACHE[key][0]
    return CACHE[key][1]


def q(x):
    """a Fraction as the contract's reduced string; None stays None"""
    if x is None:
        return None
    x = Fraction(x)
    return "%d/%d" % (x.numerator, x.denominator)


class Run:
    """one reading of the attempt: what it found, what it refused, what differs"""

    def __init__(self):
        self.refusals = []     # (kind, why)
        self.differ = []       # paths whose bytes do not match a recorded sha256
        self.expect = {}       # path -> [(sha256, source)] recorded for its bytes on disk
        self.notes = []
        self.skipped = []
        self.secondary_prefixes = []

    def refuse(self, kind, why):
        assert kind in KINDS
        self.refusals.append((kind, why))

    def want(self, rel, sha, source):
        self.expect.setdefault(rel, []).append((sha, source))

    def mismatch(self, rel, why):
        self.differ.append(rel)
        if self.descriptive(rel):
            self.notes.append("secondary (no verdict, not blocking): %s: %s" % (rel, why))
        else:
            self.refuse("data", "%s: %s" % (rel, why))

    def descriptive(self, rel):
        """a file of the secondary cells only (no verdict): its mismatch is listed, it does not block the primary"""
        return any(rel.startswith(x) for x in self.secondary_prefixes)

    def blocking(self):
        """the FIRST refusal in PREREG-R2's order of kinds, and the sorted list of every distinct kind found"""
        kinds = sorted(set(kind for kind, _ in self.refusals))
        for k in KINDS:
            for kind, why in self.refusals:
                if kind == k:
                    return {"kind": kind, "why": why, "kinds": kinds}
        return None


# ---- test data ----------------------------------------------------------------------------------------------------
def test_data(run, att, dry, n_test):
    """the labels (and images) the attempt used: in a dry run the synthetic files in <attempt>/synthetic/, else the two
    official t10k files in corpus/neuron-network-r2/data/, each checked against its pin before it is decompressed.
    Returns (labels or None, pixels or None, labels_gz_sha or None)."""
    if dry:
        folder, pins = att + "/synthetic", att + "/synthetic/pins.json"
        names = ("synthetic-labels-idx1-ubyte.gz", "synthetic-images-idx3-ubyte.gz")
    else:
        folder, pins = R2 + "/data", R2 + "/pilot/data-pins.json"
        names = ("t10k-labels-idx1-ubyte.gz", "t10k-images-idx3-ubyte.gz")
    lrel, irel = folder + "/" + names[0], folder + "/" + names[1]
    if not exists(lrel):
        run.skipped.append("the test labels file %s is absent: the selection is not re-derived and the correct counts "
                           "are not recounted (read from A's files as written)" % lrel)
        return None, None, None
    pin = {e["file"]: e for e in js(pins)["files"]}
    if names[0] not in pin:
        raise Unreadable("%s has no pin for %s" % (pins, names[0]))
    gl = raw(lrel)
    run.want(lrel, pin[names[0]]["sha256"], pins)
    if READ[lrel] != pin[names[0]]["sha256"]:
        run.mismatch(lrel, "labels file differs from its pin; not decompressed")
        return None, None, None
    bl = gzip.decompress(gl)
    magic, m = struct.unpack(">II", bl[:8])
    if magic != 2049 or m != n_test or len(bl) != 8 + m:
        raise Unreadable("%s: label header magic %d count %d (n_test %d)" % (lrel, magic, m, n_test))
    labels = list(bl[8:])
    pixels = None
    if exists(irel) and names[1] in pin:
        def take(gi):
            if hashlib.sha256(gi).hexdigest() != pin[names[1]]["sha256"]:
                return None
            bi = gzip.decompress(gi)
            mg, n, r, c = struct.unpack(">IIII", bi[:16])
            if mg != 2051 or n != n_test or r != 28 or c != 28 or len(bi) != 16 + n * 784:
                return None
            return bi[16:]
        pixels = cached(irel, take, "images")
        run.want(irel, pin[names[1]]["sha256"], pins)
        if pixels is None:
            run.notes.append("the images file %s did not pass its pin or header: query centres not compared" % irel)
    else:
        run.skipped.append("the test images file %s is absent: query centres not compared with the images" % irel)
    return labels, pixels, READ[lrel]


PIXEL = [q(Fraction(b, 255)) if b not in (0, 255) else ("0" if b == 0 else "1") for b in range(256)]


# ---- one certificate ---------------------------------------------------------------------------------------------
def cert_extract(pixels):
    def take(b):
        gz = b[:2] == b"\x1f\x8b"
        body = gzip.decompress(b) if gz else b
        c = json.loads(body.decode("utf-8"))
        qy = c.get("query") or {}
        x = qy.get("x")
        return {"gz": gz, "body_sha": hashlib.sha256(body).hexdigest(), "body_len": len(body),
                "format": c.get("format"), "verifier": c.get("verifier"), "network_sha256": c.get("network_sha256"),
                "verdict": c.get("verdict"), "refusal": c.get("refusal"), "stats": c.get("stats") or {},
                "query_canon": hashlib.sha256(json.dumps(qy, sort_keys=True).encode()).hexdigest(),
                "query": {k: v for k, v in qy.items() if k != "x"},
                "x_sha": hashlib.sha256(json.dumps(x).encode()).hexdigest() if pixels is not None else None,
                "witness_null": c.get("witness") is None}
    return take


def cert_path(d, fid):
    p = d + "/certs/" + fid + ".cert.json"
    if exists(p):
        return p
    if exists(p + ".gz"):
        return p + ".gz"
    return None


def tau(verdict, cpu_ns, C):
    """the charge rule: a REFUSED query costs C; any other costs its certificate's stats.cpu_ns"""
    return C if verdict == "REFUSED" else cpu_ns


def read_queries(run, d, rows, C, labels, pixels, frozen_sha, eps, arm_of, problems, seed):
    """every row of one results.jsonl: its certificate and query re-read; returns the per-row facts"""
    out = []
    for r in rows:
        fid = r.get("fid")
        arm = arm_of(r)
        if r.get("verdict") == "NOT RUN":
            out.append({"fid": fid, "arm": arm, "test_index": r.get("test_index"), "verdict": "NOT RUN",
                        "refusal_kind": "resources", "tau": C, "row": r})
            if r.get("charged_ns") != C:
                problems.append("%s: NOT RUN charged %s, not C" % (fid, r.get("charged_ns")))
            continue
        cp = cert_path(d, fid)
        if cp is None:
            raise Unreadable("%s: certificate of %s is absent" % (d, fid))
        e = cached(cp, cert_extract(pixels), "cert" if pixels is None else "cert+x")
        if e["body_sha"] != r.get("cert_sha256") or e["body_len"] != r.get("cert_bytes"):
            run.mismatch(cp, "certificate body sha256/bytes differ from results.jsonl cert_sha256/cert_bytes")
        qp = d + "/queries/" + fid + ".query.json"
        if exists(qp):
            qf = js(qp)
            if READ[qp] != r.get("query_sha256"):
                run.mismatch(qp, "query file differs from results.jsonl query_sha256")
            if hashlib.sha256(json.dumps(qf, sort_keys=True).encode()).hexdigest() != e["query_canon"]:
                problems.append("%s: the certificate's query is not the query file" % fid)
        else:
            run.notes.append("%s absent: the certificate's query is not held to a query file" % qp)
        st = e["stats"]
        cpu = st.get("cpu_ns")
        v = e["verdict"]
        j = r.get("test_index")
        qy = e["query"]
        want_net = frozen_sha.get(r.get("net"))
        checks = [
            (e["format"] == "rv-cert/1", "format %r" % e["format"]),
            (v in VERDICTS, "verdict %r" % v),
            (v == r.get("verdict"), "verdict %r, results.jsonl %r" % (v, r.get("verdict"))),
            (e["refusal"] == r.get("refusal"), "refusal differs from results.jsonl"),
            (isinstance(cpu, int) and not isinstance(cpu, bool) and cpu >= 0, "stats.cpu_ns %r" % (cpu,)),
            (cpu == r.get("cpu_ns"), "stats.cpu_ns %r, results.jsonl %r" % (cpu, r.get("cpu_ns"))),
            (e["verifier"] == VERIFIER.get(arm.split("@")[0]), "verifier %r for %s" % (e["verifier"], arm)),
            (want_net is not None and e["network_sha256"] == want_net == r.get("network_sha256")
             and qy.get("network_sha256") == want_net, "network_sha256 is not frozen.json's export of %s" % r.get("net")),
            (qy.get("eps") == eps and qy.get("clip") is True, "query eps %r clip %r" % (qy.get("eps"), qy.get("clip"))),
            (qy.get("id") == "r2c/s%d/%s/t%s" % (seed, arm, j), "query id %r" % qy.get("id")),
            (qy.get("label") == r.get("label"), "query label differs from results.jsonl"),
            (labels is None or (isinstance(j, int) and 0 <= j < len(labels) and qy.get("label") == labels[j]),
             "query label %r is not the test label of %s" % (qy.get("label"), j)),
            (v != "REFUSED" or (isinstance(e["refusal"], dict) and e["refusal"].get("kind") in ("resources", "control")),
             "REFUSED without a refusal kind"),
            (v == "REFUSED" or e["refusal"] is None, "a refusal on a %s certificate" % v),
        ]
        if pixels is not None and isinstance(j, int):
            centre = [PIXEL[b] for b in pixels[j * 784:(j + 1) * 784]]
            checks.append((e["x_sha"] == hashlib.sha256(json.dumps(centre).encode()).hexdigest(),
                           "query centre is not test image %s / 255" % j))
        for ok, why in checks:
            if not ok:
                problems.append("%s: %s" % (fid, why))
        t = tau(v, cpu if isinstance(cpu, int) else 0, C)
        if r.get("charged_ns") != t:
            problems.append("%s: results.jsonl charged_ns %r, the charge rule gives %d" % (fid, r.get("charged_ns"), t))
        kind = e["refusal"].get("kind") if isinstance(e["refusal"], dict) else None
        out.append({"fid": fid, "arm": arm, "test_index": j, "verdict": v, "refusal_kind": kind, "tau": t,
                    "cpu_ns": cpu, "cert": cp, "cert_bytes": e["body_len"], "query_id": qy.get("id"), "row": r})
    return out


# ---- the two rule implementations ----------------------------------------------------------------------------------
def rule_count(rows, k):
    """implementation 1, the COUNT, in Fraction: a seed meets V+ iff rho <= 1/2 and a_H >= a_R - 1/100"""
    per = []
    for r in rows:
        rho = Fraction(r["T_band"], r["T_relu"]) if r["T_relu"] > 0 else None
        a_h, a_r = Fraction(r["c_band"], r["n"]), Fraction(r["c_relu"], r["n"])
        plus = rho is not None and rho <= HALF and a_h >= a_r - DELTA
        minus = rho is not None and rho >= TWO and a_r >= a_h - DELTA
        per.append({"seed": r["seed"], "rho": rho, "plus": plus, "minus": minus})
    n_plus = sum(1 for p in per if p["plus"])
    n_minus = sum(1 for p in per if p["minus"])
    return {"per": per, "nPlus": n_plus, "nMinus": n_minus, "Vplus": n_plus >= k, "Vminus": n_minus >= k}


INF, NINF = "inf", "-inf"


def _le(a, b):
    """a <= b on (num, den) pairs with den > 0, or INF / NINF; integers only"""
    if a == NINF or b == INF:
        return True
    if a == INF or b == NINF:
        return False
    return a[0] * b[1] <= b[0] * a[1]


def _gcd(a, b):
    while b:
        a, b = b, a % b
    return abs(a)


def _str(p):
    if p in (INF, NINF):
        return p
    g = _gcd(p[0], p[1])
    return "%d/%d" % (p[0] // g, p[1] // g)


def rule_order(rows, k):
    """implementation 2, the k-th ORDER STATISTIC, on integer pairs (no Fraction): z_s = rho_s when the accuracy
    clause of V+ holds (100 c_H >= 100 c_R - n), else +inf; V+ iff the k-th smallest z is <= 1/2. w_s = rho_s when
    100 c_R >= 100 c_H - n, else -inf; V- iff the k-th largest w is >= 2."""
    z, w = [], []
    for r in rows:
        tb, tr, cb, cr, n = r["T_band"], r["T_relu"], r["c_band"], r["c_relu"], r["n"]
        has = tr > 0
        z.append((tb, tr) if has and 100 * cb >= 100 * cr - n else INF)
        w.append((tb, tr) if has and 100 * cr >= 100 * cb - n else NINF)
    zs = []
    for v in z:                      # insertion sort, ascending
        i = len(zs)
        while i > 0 and not _le(zs[i - 1], v):
            i -= 1
        zs.insert(i, v)
    ws = []
    for v in w:                      # insertion sort, descending
        i = len(ws)
        while i > 0 and not _le(v, ws[i - 1]):
            i -= 1
        ws.insert(i, v)
    kz = zs[k - 1] if 0 < k <= len(zs) else None
    kw = ws[k - 1] if 0 < k <= len(ws) else None
    vplus = kz not in (None, INF) and (kz == NINF or 2 * kz[0] <= kz[1])
    vminus = kw not in (None, NINF) and (kw == INF or kw[0] >= 2 * kw[1])
    return {"kthSmallestZ": None if kz is None else _str(kz), "kthLargestW": None if kw is None else _str(kw),
            "Vplus": vplus, "Vminus": vminus}


def reading(vp, vm):
    if vp and vm:
        return "V+ and V-"           # cannot happen when 2k > the number of seeds (k = 9 of 10)
    return "V+" if vp else ("V-" if vm else "inconclusive")


# ---- the attempt ---------------------------------------------------------------------------------------------------
def read_attempt(att):
    READ.clear()
    run = Run()
    A = lambda x: att + "/" + x
    ctx = js(A("context.json"))
    dry = ctx.get("dry") is True
    if dry:
        rule = {"k": ctx["kth"], "K": ctx["k"], "nSeeds": len(ctx["seeds"]), "C_ns": int(ctx["c_ns"]),
                "n_test": ctx["n_test"], "eps": ctx["eps"]}
    else:
        rule = dict(SEALED)
        got = {"k": ctx.get("kth"), "K": ctx.get("k"), "nSeeds": len(ctx.get("seeds") or []),
               "C_ns": ctx.get("c_ns"), "n_test": ctx.get("n_test"), "eps": ctx.get("eps")}
        for key, v in SEALED.items():
            if got[key] != v:
                run.refuse("control", "context.json gives %s = %r; PREREG-R2 seals %r" % (key, got[key], v))
        if not ctx.get("seal_commit"):
            run.refuse("control", "context.json names no seal commit in a real attempt")
    k, K, C, n_test, eps = rule["k"], rule["K"], rule["C_ns"], rule["n_test"], rule["eps"]

    # the sealed inputs: seeds and orders (real), pinned by confirm/inputs.sha256
    pins = {}
    for line in raw(CONFIRM + "/inputs.sha256").decode().splitlines():
        if line.strip():
            h, name = line.split(None, 1)
            pins[os.path.normpath(CONFIRM + "/" + name.strip())] = h
    seeds_file = js(CONFIRM + "/seeds-confirm.json")
    order_file = js(CONFIRM + "/order-confirm.json")
    for rel in (CONFIRM + "/seeds-confirm.json", CONFIRM + "/order-confirm.json"):
        run.want(rel, pins[rel], CONFIRM + "/inputs.sha256")
    if dry:
        seeds = list(ctx["seeds"])
        orders = {str(s): ctx["orders"][str(s)] for s in seeds}
        run.notes.append("dry run: seeds and orders from context.json (the dry seeds), k, K, C and n_test from the "
                         "attempt; confirm/seeds-confirm.json and order-confirm.json re-hashed only")
    else:
        seeds = list(seeds_file["seeds"])
        orders = {str(s): order_file["order"][str(s)] for s in seeds}
        if list(ctx.get("seeds") or []) != seeds:
            run.refuse("control", "context.json's seeds are not seeds-confirm.json's")
        if order_file.get("seeds") != seeds:
            run.refuse("control", "order-confirm.json's seeds are not seeds-confirm.json's")
    for s in seeds:
        o = orders[str(s)]
        if not (isinstance(o, list) and len(o) == n_test and sorted(o) == list(range(n_test))):
            run.refuse("data", "the order of seed %s is not a permutation of the %d test indices" % (s, n_test))

    labels, pixels, labels_sha = test_data(run, att, dry, n_test)

    # fits and frozen hashes
    frozen = js(A("frozen.json"))
    run.want(A("fits.jsonl"), frozen["fits_jsonl"], A("frozen.json"))
    fits_log = {r["name"]: r for r in jl(A("fits.jsonl"))}
    exports = frozen["exports"]
    cells = {c["cell"]: c for c in ctx["cells"]}

    def fit_name(cell, s):
        c = cells[cell]
        return "%s-w%d-lr%s-k%s-s%d" % (c["model"], c["width"], c["lr"], c["knob"].replace("/", "_"), s)

    run.secondary_prefixes = [A("secondary/")] + [A("acc/%s." % fit_name(c, s)) for c in cells
                                                  if cells[c].get("role") != "primary" for s in seeds] + \
        [A("fits/%s." % fit_name(c, s)) for c in cells if cells[c].get("role") != "primary" for s in seeds]

    for n, h in frozen.get("fit_records", {}).items():
        if exists(A("fits/%s.fit.json" % n)):
            raw(A("fits/%s.fit.json" % n))
            run.want(A("fits/%s.fit.json" % n), h, A("frozen.json"))
    exports_present = 0
    for n, h in exports.items():
        p = A("fits/%s.export.json" % n)
        if exists(p):
            cached(p, lambda b: None, "hash")
            run.want(p, h, A("frozen.json"))
            exports_present += 1

    # the selection, re-derived
    sel = js(A("selection.json"))
    acc_json = js(A("accuracy.json"))["per_export"]
    nets, status, classes, correct, sel_out, both_counts = {}, {}, {}, {}, {}, {}
    recount = {}
    class_cmp = {"images": 0, "differ": [], "missing": []}
    for s in seeds:
        nets[s] = {m: fit_name("%s@matched" % m, s) for m in PRIMARY}
        se = sel["seeds"].get(str(s))
        if se is None:
            raise Unreadable("selection.json has no seed %s" % s)
        for m in PRIMARY:
            n = nets[s][m]
            st = frozen["fits"].get(n, {}).get("status")
            status[n] = st
            if se["nets"][m]["name"] != n or se["nets"][m].get("sha256") != exports.get(n):
                run.refuse("control", "selection.json names %r for seed %s %s, not %s with frozen.json's sha256" %
                           (se["nets"][m]["name"], s, m, n))
            if fits_log.get(n, {}).get("status") != st:
                run.refuse("control", "fits.jsonl and frozen.json differ on the status of %s" % n)
            fr = A("fits/%s.fit.json" % n)
            if exists(fr):
                f = js(fr)
                if f.get("status") == "done" and f.get("reload_classes_equal") is not True and st != "fidelity":
                    run.refuse("fidelity", "%s: the reloaded export does not give the trained classes, frozen says %r"
                               % (n, st))
            if st == "error":
                run.refuse("resources", "primary fit %s raised an error" % n)
            elif st == "fidelity":
                run.refuse("fidelity", "primary fit %s: the reloaded export does not reproduce its classes" % n)
            elif st not in ("done", "nonfinite"):
                run.refuse("control", "primary fit %s has status %r" % (n, st))
            if st != "done":
                classes[n], correct[n] = None, 0     # runner reading 2: a non-finite fit scores 0; no classes
                continue
            a = js(A("acc/%s.a.json" % n))
            if a.get("name") != n or a.get("export_sha256") != exports.get(n) or a.get("n") != n_test \
                    or not isinstance(a.get("classes"), list) or len(a["classes"]) != n_test:
                run.refuse("control", "acc/%s.a.json: name, export sha256, n or classes are not the frozen export's" % n)
            if labels_sha is not None and (a.get("data_sha256") or {}).get("labels_gz") != labels_sha:
                run.refuse("control", "acc/%s.a.json was computed on other labels than the pinned file" % n)
            classes[n] = a["classes"]
            if labels is not None:
                c = sum(1 for cl, y in zip(a["classes"], labels) if cl == y)
                recount[n] = {"recounted": c, "aJson": a.get("correct"), "accuracyJson": acc_json.get(n, {}).get("a_correct")}
                if c != a.get("correct") or c != acc_json.get(n, {}).get("a_correct"):
                    run.refuse("control", "%s: the correct count recounted here is %d; a.json says %r, accuracy.json %r"
                               % (n, c, a.get("correct"), acc_json.get(n, {}).get("a_correct")))
                correct[n] = c
            else:
                correct[n] = a.get("correct")
            # A's class against B's, image by image
            bp = A("acc/%s.b.jsonl" % n)
            if exists(bp):
                bl = jl(bp)
                bcls = {}
                for row in bl:
                    cl = row.get("class")
                    bcls[row.get("index")] = cl[0] if isinstance(cl, list) and len(cl) == 1 else cl
                for i in range(n_test):
                    class_cmp["images"] += 1
                    if i not in bcls or bcls[i] != a["classes"][i]:
                        class_cmp["differ"].append("%s:%d" % (n, i))
                if len(bcls) != n_test:
                    class_cmp["differ"].append("%s:%d lines in B's file" % (n, len(bcls)))
            else:
                class_cmp["missing"].append(bp)
        live = [m for m in PRIMARY if classes[nets[s][m]] is not None]
        if labels is not None:
            both = [j for j in orders[str(s)] if live and all(classes[nets[s][m]][j] == labels[j] for m in live)]
            both_counts[s] = len(both)
            sel_out[s] = both[:K]
            if sel_out[s] != se["images"] or both_counts[s] != se.get("both_correct_count") or live != se.get("live_arms"):
                run.refuse("control", "seed %s: the selection re-derived here (%s, %d both-correct) is not "
                           "selection.json's (%s, %s)" % (s, sel_out[s], both_counts[s], se["images"],
                                                         se.get("both_correct_count")))
        else:
            both_counts[s] = se.get("both_correct_count")
            sel_out[s] = list(se["images"])
    if class_cmp["differ"]:
        run.refuse("control", "A and B differ on %d test-image classes (first: %s)" % (len(class_cmp["differ"]),
                                                                                    class_cmp["differ"][0]))
    if class_cmp["missing"]:
        run.refuse("control", "B's forward file is missing for %s" % ", ".join(class_cmp["missing"]))
    t3 = {"bothCorrect": {str(s): both_counts[s] for s in seeds},
          "holds": all(isinstance(both_counts[s], int) and both_counts[s] >= K for s in seeds)}
    if not t3["holds"]:
        run.refuse("data", "T3: a seed has fewer than K = %d images both arms classify correctly" % K)

    # the passes
    passes, pass_facts, problems = {}, {}, []
    for p in (1, 2):
        rows_rule, per_seed = [], []
        facts = {}
        for s in seeds:
            d = A("pass%d/seed-%d" % (p, s))
            meta = js(d + "/meta.json")
            res = jl(d + "/results.jsonl")
            if meta.get("pass") != p or meta.get("seed") != s or meta.get("images") != sel_out[s] \
                    or meta.get("eps") != eps or meta.get("arms") != list(PRIMARY):
                problems.append("pass%d seed %s: meta.json (pass, seed, images, eps, arms) is not the selection" % (p, s))
            fx = read_queries(run, d, res, C, labels, pixels, exports, eps, lambda r: r.get("arm"), problems, s)
            facts[s] = fx
            # the protocol's shape: K images, both arms, alternating per image, in the selection's order
            expect_seq = []
            for pos, j in enumerate(sel_out[s]):
                order = PRIMARY if pos % 2 == 0 else PRIMARY[::-1]
                expect_seq += [(m, j, pos, m == order[0]) for m in order]
            got_seq = [(f["arm"], f["test_index"], f["row"].get("position"), f["row"].get("first_at_image"))
                       for f in fx]
            if got_seq != expect_seq:
                problems.append("pass%d seed %s: the rows are not the K selected images, both arms alternating per "
                                "image in order" % (p, s))
            for f in fx:
                if f["verdict"] == "NOT RUN" and status.get(nets[s][f["arm"]]) == "done":
                    problems.append("%s: NOT RUN although its fit is done" % f["fid"])
                if f["verdict"] != "NOT RUN" and status.get(nets[s][f["arm"]]) != "done":
                    problems.append("%s: run although its fit is %s" % (f["fid"], status.get(nets[s][f["arm"]])))
                if f["refusal_kind"] == "control" and f["verdict"] == "REFUSED":
                    run.refuse("control", "pass %d %s: verifier A returned REFUSED (control) (runner reading 5)"
                               % (p, f["fid"]))
            T = {m: sum(f["tau"] for f in fx if f["arm"] == m) for m in PRIMARY}
            cnt = {m: {v: sum(1 for f in fx if f["arm"] == m and
                              (f["verdict"] == v or (v == "REFUSED" and f["verdict"] == "NOT RUN")))
                       for v in VERDICTS} for m in PRIMARY}
            row = {"seed": s, "T_band": T["H-BAND"], "T_relu": T["RELU"], "c_band": correct[nets[s]["H-BAND"]],
                   "c_relu": correct[nets[s]["RELU"]], "n": n_test}
            if not all(isinstance(row[x], int) for x in ("c_band", "c_relu")):
                raise Unreadable("seed %s: a correct count cannot be read" % s)
            rows_rule.append(row)
            per_seed.append({"seed": s, "T_band_ns": str(T["H-BAND"]), "T_relu_ns": str(T["RELU"]),
                             "correct_band": row["c_band"], "correct_relu": row["c_relu"], "n_test": n_test,
                             "certified_band": cnt["H-BAND"]["CERTIFIED"], "refuted_band": cnt["H-BAND"]["REFUTED"],
                             "refused_band": cnt["H-BAND"]["REFUSED"], "certified_relu": cnt["RELU"]["CERTIFIED"],
                             "refuted_relu": cnt["RELU"]["REFUTED"], "refused_relu": cnt["RELU"]["REFUSED"]})
        rc, ro = rule_count(rows_rule, k), rule_order(rows_rule, k)
        for ps, pc in zip(per_seed, rc["per"]):
            ps["rho"] = q(pc["rho"])
            ps["plus"], ps["minus"] = pc["plus"], pc["minus"]
        agree = rc["Vplus"] == ro["Vplus"] and rc["Vminus"] == ro["Vminus"]
        if not agree:
            run.refuse("control", "pass %d: the count and the order statistic disagree" % p)
        passes[p] = {"perSeed": per_seed, "nPlus": rc["nPlus"], "nMinus": rc["nMinus"],
                     "kthSmallestZ": ro["kthSmallestZ"], "kthLargestW": ro["kthLargestW"],
                     "Vplus": rc["Vplus"], "Vminus": rc["Vminus"], "reading": reading(rc["Vplus"], rc["Vminus"]),
                     "implementationsAgree": agree,
                     "orderStatistic": {"Vplus": ro["Vplus"], "Vminus": ro["Vminus"]}}
        pass_facts[p] = facts
    if problems:
        run.refuse("control", "%d inconsistencies in A's pass files (first: %s)" % (len(problems), problems[0]))
    t2 = {"pass1": passes[1]["reading"], "pass2": passes[2]["reading"],
          "holds": passes[1]["reading"] == passes[2]["reading"]}
    if not t2["holds"]:
        run.refuse("control", "T2: pass 1 reads %s, pass 2 %s" % (t2["pass1"], t2["pass2"]))

    # T1: B on every pass-1 primary certificate
    cb_rows = jl(A("checkb/checkb.jsonl"))
    by_fid = {}
    dup = []
    for r in cb_rows:
        if r.get("fid") in by_fid:
            dup.append(r.get("fid"))
        by_fid[r.get("fid")] = r
    t1_q, t1_ok, t1_fail = 0, 0, []
    for s in seeds:
        for f in pass_facts[1][s]:
            if f["verdict"] == "NOT RUN":
                continue
            t1_q += 1
            b = by_fid.get(f["fid"])
            ok = False
            if b is not None and b.get("a_verdict") == f["verdict"] and b.get("cert_bytes") == f["cert_bytes"]:
                if f["verdict"] in ("CERTIFIED", "REFUTED"):
                    ok = b.get("b_result") == "ACCEPT" and b.get("b_verdict") == f["verdict"]
                else:
                    ok = f["refusal_kind"] == "resources" and b.get("b_result") == "NO-CLAIM"
                op = A("checkb/out/%s.jsonl" % f["fid"])
                if ok and exists(op):
                    o = jl(op)
                    ok = len(o) == 1 and o[0].get("id") == f["query_id"] and o[0].get("result") == b.get("b_result")
            if ok:
                t1_ok += 1
            else:
                t1_fail.append(f["fid"])
    t1 = {"queries": t1_q, "accepted": t1_ok, "failures": t1_fail,
          "holds": t1_q > 0 and t1_ok == t1_q and not t1_fail and not dup}
    if dup:
        run.notes.append("checkb.jsonl repeats fids: %s" % dup)
    if not t1["holds"]:
        run.refuse("control", "T1: B does not accept %d of %d pass-1 primary verdicts (first: %s)" %
                   (len(t1_fail), t1_q, t1_fail[0] if t1_fail else dup[:1]))

    # controls
    cj = js(A("controls/controls.json"))
    ids = [c.get("id") for c in cj.get("controls", [])]
    not_fired = [c.get("id") for c in cj.get("controls", []) if c.get("fired") is not True]
    controls = {"n": len(ids), "fired": len(ids) - len(not_fired), "notFired": not_fired, "ids": ids}
    if not_fired:
        run.refuse("control", "red controls that did not fire: %s" % ", ".join(map(str, not_fired)))
    if not ids:
        run.refuse("control", "controls.json lists no control")
    if cj.get("dry") is not dry:
        run.notes.append("controls.json says dry %r, context.json %r" % (cj.get("dry"), dry))

    # timing: where each seed's passes ran (Amendment 1)
    jobs = jl(A("pods/jobs.jsonl"))
    podsj = js(A("pods.json"))
    host_of = {t["id"]: t.get("host") for t in podsj.get("timing", [])}
    if podsj.get("work"):
        host_of[podsj["work"]["id"]] = podsj["work"].get("host")
    timing, timing_issues = {}, []
    pulled_absent = []
    for r in jobs:
        for rel, h in (r.get("pulled_sha256") or {}).items():
            pth = A(rel)
            if exists(pth):
                if pth not in READ:
                    cached(pth, lambda b: None, "hash")
                run.want(pth, h, A("pods/jobs.jsonl") + " pulled_sha256")
            elif exists(pth + ".gz"):
                # a pass-1 certificate gzipped after the pull: its body must still be the pulled bytes
                body_sha = cached(pth + ".gz", lambda b: hashlib.sha256(gzip.decompress(b)).hexdigest(), "gzbody")
                if body_sha != h:
                    run.mismatch(pth + ".gz", "decompressed body differs from pods/jobs.jsonl pulled_sha256")
            else:
                pulled_absent.append(rel)
        argv = r.get("argv") or []
        if "_pass" in argv:
            i = argv.index("_pass")
            try:
                p, s = int(argv[i + 2]), int(argv[i + 3])
            except (IndexError, ValueError):
                timing_issues.append("a _pass job with argv %r" % argv[i:])
                continue
            cpu = r.get("cpu_model")
            cpu = cpu[0] if isinstance(cpu, list) and len(set(cpu)) == 1 else cpu
            if "pass%d" % p in timing.get(str(s), {}):
                timing_issues.append("seed %s pass %d: more than one job (the last is reported)" % (s, p))
            timing.setdefault(str(s), {})["pass%d" % p] = {"pod": r.get("pod"), "pod_id": r.get("pod_id"),
                                                          "cpu_model": cpu, "host": host_of.get(r.get("pod_id")),
                                                          "exit": r.get("exit"), "start": r.get("start"),
                                                          "end": r.get("end")}
            if r.get("exit") != 0:
                timing_issues.append("seed %s pass %d: job exit %r" % (s, p, r.get("exit")))
    for idx, s in enumerate(seeds):
        t = timing.get(str(s), {})
        for p in ("pass1", "pass2"):
            if p not in t:
                timing_issues.append("seed %s: no %s job in pods/jobs.jsonl" % (s, p))
                t[p] = None
        timing[str(s)] = t
        if t["pass1"] and t["pass2"] and t["pass1"]["pod_id"] != t["pass2"]["pod_id"]:
            timing_issues.append("seed %s: pass 1 and pass 2 on different pods" % s)
        if not dry:
            for p in ("pass1", "pass2"):
                if t[p] and t[p]["cpu_model"] != TIMING_CPU:
                    timing_issues.append("seed %s %s: CPU %r, not %s" % (s, p, t[p]["cpu_model"], TIMING_CPU))
        # Amendment 2: seed i of the seed list runs on timing pod t(i mod n), n the timing pods of pods.json
        tl = podsj.get("timing", [])
        if not tl:
            timing_issues.append("pods.json lists no timing pod")
        else:
            want = idx % len(tl)
            for p in ("pass1", "pass2"):
                if t[p] and (tl[want]["id"] != t[p]["pod_id"] or t[p]["pod"] != "t%d" % want):
                    timing_issues.append("seed %s (number %d) %s: on %s (%s), Amendment 2 expects t%d (%s)" %
                                         (s, idx, p, t[p]["pod"], t[p]["pod_id"], want, tl[want]["id"]))
    # Amendment 2: a pod given several seeds runs pass 1 then pass 2 of each, in seed order, one after the other
    on_pod = {}
    for s in seeds:
        t = timing[str(s)]
        if t.get("pass1"):
            on_pod.setdefault(t["pass1"]["pod_id"], []).append(s)
    for pid, ss in on_pod.items():
        seq = []
        for s in ss:
            seq += [timing[str(s)].get("pass1"), timing[str(s)].get("pass2")]
        if all(x and x.get("start") and x.get("end") for x in seq):
            for a, b in zip(seq, seq[1:]):   # ISO-8601 UTC strings of one format compare in time order
                if not (a["start"] <= a["end"] <= b["start"]):
                    timing_issues.append("pod %s: its jobs for seeds %s are not one after the other in the order "
                                         "pass 1, pass 2 of each seed" % (pid, ss))
                    break
        else:
            timing_issues.append("pod %s: a job has no start or end time" % pid)
    shared = {}
    for s, t in timing.items():
        if t.get("pass1"):
            shared.setdefault(t["pass1"]["host"], []).append(int(s))
    # the timing pods grouped by host address (pods.json), with the seeds each ran: report only
    machines = {}
    for i, tp in enumerate(podsj.get("timing", [])):
        m = machines.setdefault(str(tp.get("host")), {"host": tp.get("host"), "pods": [], "seeds": {}})
        name = "t%d" % i
        m["pods"].append(name)
        m["seeds"][name] = [s for s in seeds if (timing[str(s)].get("pass1") or {}).get("pod_id") == tp.get("id")]
    shared_machines = [machines[h] for h in sorted(machines, key=lambda h: int(machines[h]["pods"][0][1:]))]

    # every file a hash is recorded for, against the bytes read; and an inventory of the attempt when there is one
    inv = os.path.dirname(att) + "/INVENTORY-%s.sha256" % os.path.basename(att)
    if exists(inv):
        for line in raw(inv).decode().splitlines():
            if line.strip():
                h, name = line.split(None, 1)
                rel = os.path.dirname(att) + "/" + name.strip()
                if rel in READ:
                    run.want(rel, h, inv)
    for rel in list(READ):
        if rel in pins:
            run.want(rel, pins[rel], CONFIRM + "/inputs.sha256")
    checked = 0
    for rel, wants in run.expect.items():
        if rel not in READ:
            continue
        for h, src in wants:
            checked += 1
            if READ[rel] != h:
                run.mismatch(rel, "bytes differ from the sha256 recorded in %s" % src)

    secondary = read_secondary(run, att, ctx, seeds, labels, exports, cells, fit_name, C)

    blk = run.blocking()
    vp = {"holds": passes[1]["Vplus"] if blk is None else None}
    vm = {"holds": passes[1]["Vminus"] if blk is None else None}
    runner = compare_runner(att, passes)
    out = {
        "reader": "A", "attempt": att, "dry": dry,
        "rule": {"k": k, "K": K, "nSeeds": len(seeds), "C_ns": str(C), "delta": q(DELTA)},
        "primary": {
            "seeds": seeds, "images": {str(s): sel_out[s] for s in seeds},
            "pass1": {x: v for x, v in passes[1].items() if x not in ("implementationsAgree", "orderStatistic")},
            "pass2": {x: v for x, v in passes[2].items() if x not in ("implementationsAgree", "orderStatistic")},
            "T1": t1, "T2": t2, "T3": t3,
            "classesAgree": {"images": class_cmp["images"], "differ": class_cmp["differ"][:200],
                             "holds": not class_cmp["differ"] and not class_cmp["missing"] and class_cmp["images"] > 0},
            "timing": {s: {p: ({x: v for x, v in t[p].items() if x in ("pod", "pod_id", "cpu_model")} if t[p] else None)
                           for p in ("pass1", "pass2")} for s, t in timing.items()},
            "blocking": blk, "Vplus": vp, "Vminus": vm,
            "sharedMachines": shared_machines,
        },
        "controls": controls,
        "files": {"read": len(READ), "differ": sorted(set(run.differ))},
        "secondary": secondary,
        "extra": {
            "refusals": [{"kind": a, "why": b} for a, b in run.refusals],
            "blockingOrder": "blocking.kind is the first refusal in PREREG-R2's order of kinds (" + ", ".join(KINDS) +
                             "); blocking.kinds is the sorted list of distinct kinds found",
            "problems": problems[:200], "problemsCount": len(problems),
            "skipped": run.skipped, "notes": run.notes,
            "implementations": {
                "count": "rule_count: Fraction, a seed meets V+ iff rho <= 1/2 and a_H >= a_R - 1/100 (V- alike); "
                         "V iff the number of such seeds >= k",
                "orderStatistic": "rule_order: integer pairs and cross-multiplication, no Fraction; z_s/w_s as in the "
                                  "contract; V+ iff the k-th smallest z <= 1/2, V- iff the k-th largest w >= 2",
                "agree": {"pass1": passes[1]["implementationsAgree"], "pass2": passes[2]["implementationsAgree"]},
                "orderStatisticVerdicts": {"pass1": passes[1]["orderStatistic"], "pass2": passes[2]["orderStatistic"]}},
            "classesAgreeHow": "A's classes (acc/<net>.a.json 'classes') against B's (acc/<net>.b.jsonl, 'class'[0] "
                               "of each line, keyed by 'index'), every one of the n_test images of every finite "
                               "primary export; B's file is read for this comparison and nothing else",
            "selectionRederived": labels is not None,
            "correctRecounted": recount,
            "hashesChecked": checked, "exportsPresent": exports_present, "pulledAbsent": pulled_absent,
            "timing": {"expectation": "Amendment 2: seed i of the seed list on timing pod t(i mod n), n = the timing "
                                      "pods in pods.json; a pod with several seeds runs pass 1 then pass 2 of each in "
                                      "seed order; report only, never blocking",
                       "issues": timing_issues, "seedsByHost": {str(h): v for h, v in shared.items()},
                       "detail": timing},
            "runnerComparison": runner,
        },
    }
    return out


def read_secondary(run, att, ctx, seeds, labels, exports, cells, fit_name, C):
    """descriptive only: per secondary folder and seed, verdict counts, CPU sums and charges; secondary accuracies"""
    base = att + "/secondary"
    out = {"cells": {}, "accuracies": {}}
    if not exists(base):
        out["absent"] = True
        return out
    for cell in sorted(os.listdir(real(base))):
        cdir = base + "/" + cell
        if not os.path.isdir(real(cdir)):
            continue
        cb = {}
        if exists(cdir + "/checkb/checkb.jsonl"):
            for r in jl(cdir + "/checkb/checkb.jsonl"):
                cb[r.get("fid")] = r
        per = {}
        for s in seeds:
            d = cdir + "/seed-%d" % s
            if not exists(d + "/results.jsonl"):
                continue
            meta = js(d + "/meta.json")
            res = jl(d + "/results.jsonl")
            probs = []
            fx = read_queries(run, d, res, C, labels, None, exports, meta.get("eps"), lambda r: r.get("arm"), probs, s)
            arms = sorted(set(f["arm"] for f in fx))
            per[str(s)] = {}
            for a in arms:
                fa = [f for f in fx if f["arm"] == a]
                b = [cb.get(f["fid"], {}).get("b_result") for f in fa]
                per[str(s)][a] = {
                    "eps": meta.get("eps"), "queries": len(fa),
                    "certified": sum(1 for f in fa if f["verdict"] == "CERTIFIED"),
                    "refuted": sum(1 for f in fa if f["verdict"] == "REFUTED"),
                    "refused": sum(1 for f in fa if f["verdict"] in ("REFUSED", "NOT RUN")),
                    "sum_cpu_ns": str(sum(f.get("cpu_ns") or 0 for f in fa)),
                    "sum_charged_ns": str(sum(f["tau"] for f in fa)),
                    "b": {x: b.count(x) for x in sorted(set(map(str, b)))},
                    "bMismatch": [f["fid"] for f in fa if cb.get(f["fid"]) and not (
                        (f["verdict"] in ("CERTIFIED", "REFUTED") and cb[f["fid"]].get("b_result") == "ACCEPT"
                         and cb[f["fid"]].get("b_verdict") == f["verdict"]) or
                        (f["verdict"] == "REFUSED" and cb[f["fid"]].get("b_result") == "NO-CLAIM"))],
                }
            if probs:
                per[str(s)]["problems"] = probs[:20]
        out["cells"][cell] = per
    accs = js(att + "/accuracy-secondary.json").get("per_export", {}) if exists(att + "/accuracy-secondary.json") else {}
    for cell, c in cells.items():
        if c.get("role") == "primary":
            continue
        for s in seeds:
            n = fit_name(cell, s)
            p = att + "/acc/%s.a.json" % n
            if not exists(p):
                out["accuracies"][n] = None
                continue
            a = js(p)
            rc = sum(1 for cl, y in zip(a["classes"], labels) if cl == y) if labels is not None else None
            out["accuracies"][n] = {"cell": cell, "seed": s, "correct": a.get("correct"), "recounted": rc,
                                    "n": a.get("n"), "accuracy": q(Fraction(a["correct"], a["n"])) if a.get("n") else None,
                                    "accuracySecondaryJson": accs.get(n, {}).get("a_correct")}
    return out


def compare_runner(att, passes):
    """the runner's own summary beside this reader's (not used in any decision)"""
    p = att + "/summary.json"
    if not exists(p):
        return {"absent": True}
    s = js(p)
    out = {}
    for n in (1, 2):
        sp = (s.get("passes") or {}).get(str(n)) or {}
        mine = passes[n]
        cnt, ordst = sp.get("count") or {}, sp.get("order_statistic") or {}
        diffs = []
        if (cnt.get("vplus"), cnt.get("vminus"), cnt.get("reading")) != (mine["Vplus"], mine["Vminus"], mine["reading"]):
            diffs.append("count")
        if (ordst.get("vplus"), ordst.get("vminus")) != (mine["Vplus"], mine["Vminus"]):
            diffs.append("order statistic")
        for key, theirs in (("kthSmallestZ", ordst.get("kth_smallest_z")), ("kthLargestW", ordst.get("kth_largest_w"))):
            m = mine[key]
            if theirs in ("inf", "-inf") or m in ("inf", "-inf") or theirs is None or m is None:
                if theirs != m:
                    diffs.append(key)
            elif Fraction(theirs) != Fraction(m):
                diffs.append(key)
        for r, ps in zip(sp.get("per_seed") or [], mine["perSeed"]):
            if (str(r.get("T_band")), str(r.get("T_relu")), r.get("c_band"), r.get("c_relu")) != \
                    (ps["T_band_ns"], ps["T_relu_ns"], ps["correct_band"], ps["correct_relu"]):
                diffs.append("seed %s per-seed numbers" % ps["seed"])
        unreduced = [x for x in [ordst.get("kth_smallest_z"), ordst.get("kth_largest_w")] +
                     [r.get("rho") for r in (sp.get("per_seed") or [])]
                     if isinstance(x, str) and "/" in x and q(Fraction(x)) != x]
        out["pass%d" % n] = {"agree": not diffs, "diffs": diffs, "runnerStringsNotReduced": unreduced}
    return out


# ---- own red controls, run live ------------------------------------------------------------------------------------
def planted(rel, edit, att):
    """copy rel, plant one failure with edit(path of the copy), read the whole attempt with the copy in its place"""
    tmp = tempfile.mkdtemp(prefix="read-r2-a-")
    try:
        dst = os.path.join(tmp, os.path.basename(rel))
        shutil.copyfile(os.path.join(ROOT, rel), dst)
        edit(dst)
        OVR[rel] = dst
        return read_attempt(att)
    finally:
        OVR.pop(rel, None)
        shutil.rmtree(tmp)


def edit_cert_cpu(path):
    with open(path, "rb") as f:
        b = f.read()
    gz = b[:2] == b"\x1f\x8b"
    c = json.loads(gzip.decompress(b) if gz else b)
    c["stats"]["cpu_ns"] += 1
    body = (json.dumps(c, sort_keys=True) + "\n").encode()
    with open(path, "wb") as f:
        f.write(gzip.compress(body, mtime=0) if gz else body)


def edit_jsonl(pick, change):
    def ed(path):
        with open(path, encoding="utf-8") as f:
            rows = [json.loads(l) for l in f.read().splitlines() if l.strip()]
        i = next(i for i, r in enumerate(rows) if pick(r))
        change(rows[i])
        with open(path, "w", encoding="utf-8") as f:
            f.write("".join(json.dumps(r, sort_keys=True) + "\n" for r in rows))
    return ed


def edit_json(change):
    def ed(path):
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        change(d)
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, sort_keys=True) + "\n")
    return ed


def own_controls(att, base):
    out = []
    s0 = base["primary"]["seeds"][0]
    blk = lambda r: (r["primary"]["blocking"] or {}).get("kind")

    # (1) a certificate's cpu_ns changed: its sha256 against results.jsonl catches it (pass 1 plain, pass 2 gzipped)
    for p in (1, 2):
        d = att + "/pass%d/seed-%d" % (p, s0)
        fid = next(x["fid"] for x in jl(d + "/results.jsonl") if x.get("verdict") != "NOT RUN")
        cp = cert_path(d, fid)
        r = planted(cp, edit_cert_cpu, att)
        out.append({"id": "cert-cpu-ns-pass%d" % p,
                    "what": "%s: stats.cpu_ns + 1 in a copy%s; the body's sha256 against results.jsonl cert_sha256 must "
                            "catch it" % (cp.rsplit("/", 1)[-1], " (gzipped)" if cp.endswith(".gz") else ""),
                    "caught": {"filesDiffer": cp in r["files"]["differ"], "blocking": blk(r)},
                    "fired": cp in r["files"]["differ"] and blk(r) == "data"})

    # (2) one pass-1 certificate's verdict flipped in a copy of checkb.jsonl: T1 must fail
    cbp = att + "/checkb/checkb.jsonl"
    rows = jl(cbp)
    decided = [x for x in rows if x.get("a_verdict") in ("CERTIFIED", "REFUTED")]
    if decided:
        tgt = decided[0]["fid"]
        flip = {"CERTIFIED": "REFUTED", "REFUTED": "CERTIFIED"}

        def ch(x):
            x["b_verdict"] = flip[x["b_verdict"]] if x.get("b_verdict") in flip else "CERTIFIED"
        how = "b_verdict of a decided certificate flipped"
    else:
        tgt = rows[0]["fid"]

        def ch(x):
            x["b_result"], x["b_verdict"] = "ACCEPT", "CERTIFIED"
        how = "a NO-CLAIM row turned into ACCEPT of CERTIFIED"
    r = planted(cbp, edit_jsonl(lambda x: x.get("fid") == tgt, ch), att)
    out.append({"id": "checkb-verdict-flipped", "what": "checkb.jsonl, %s: %s; T1 must fail" % (tgt, how),
                "caught": {"T1holds": r["primary"]["T1"]["holds"], "failures": r["primary"]["T1"]["failures"],
                           "blocking": blk(r)},
                "fired": r["primary"]["T1"]["holds"] is False and tgt in r["primary"]["T1"]["failures"]
                and blk(r) == "control"})

    # (3) one class flipped in a copy of an .a.json: the re-derived selection or the recount must catch it
    sel = js(att + "/selection.json")["seeds"]
    s0, net = next((s, sel[str(s)]["nets"][m]["name"]) for s in base["primary"]["seeds"] for m in PRIMARY
                   if exists(att + "/acc/%s.a.json" % sel[str(s)]["nets"][m]["name"]) and base["primary"]["images"][str(s)])
    ap = att + "/acc/%s.a.json" % net
    j = base["primary"]["images"][str(s0)][0]

    def flip_class(d):
        d["classes"][j] = (d["classes"][j] + 1) % 10
    r = planted(ap, edit_json(flip_class), att)
    whys = " ".join(x["why"] for x in r["extra"]["refusals"])
    sel_caught = "selection re-derived here" in whys
    cnt_caught = "recounted here" in whys
    if base["extra"]["selectionRederived"]:
        fired = (sel_caught or cnt_caught) and r["primary"]["images"][str(s0)] != base["primary"]["images"][str(s0)]
        route = "the re-derived selection or the recounted correct count"
    else:   # no labels file: the selection cannot be re-derived; what can still catch it is A against B, or the hash
        fired = (not r["primary"]["classesAgree"]["holds"]) or ap in r["files"]["differ"]
        route = "the labels file is absent, so A's class against B's or the pulled sha256 (the selection route skipped)"
    out.append({"id": "a-json-class-flipped",
                "what": "%s: the class of test image %d (the first selected image of seed %s) changed in a copy; %s must "
                        "catch it" % (ap.rsplit("/", 1)[-1], j, s0, route),
                "caught": {"selection": sel_caught, "recount": cnt_caught, "classesAgree": not r["primary"]["classesAgree"]["holds"],
                           "filesDiffer": ap in r["files"]["differ"], "imagesNow": r["primary"]["images"][str(s0)],
                           "blocking": blk(r)},
                "fired": fired})

    # (4) one red control set fired:false in a copy of controls.json: notFired non-empty, blocking control
    ccp = att + "/controls/controls.json"
    cid = base["controls"]["ids"][0]
    r = planted(ccp, edit_json(lambda d: d["controls"][0].update({"fired": False})), att)
    out.append({"id": "control-not-fired", "what": "controls.json: %s set fired:false in a copy; it must be listed and "
                                                   "block as control" % cid,
                "caught": {"notFired": r["controls"]["notFired"], "blocking": blk(r)},
                "fired": r["controls"]["notFired"] == [cid] and blk(r) == "control"})

    # (5) the rule at its edges, on synthetic rows (n = 10,000, k = 9 of 10)
    out.append(rule_edges())
    return out


def rule_edges():
    n, k = 10000, 9
    T = 1000000000000

    def rows(spec):
        return [{"seed": i, "T_band": tb, "T_relu": tr, "c_band": cb, "c_relu": cr, "n": n}
                for i, (tb, tr, cb, cr) in enumerate(spec)]
    cases = []
    # V+ edges: rho exactly 1/2, a_H exactly a_R - 1/100 (100 images on 10,000)
    edge_plus = (T // 2, T, 8900, 9000)
    fail = (T, T, 9000, 9000)                                   # rho 1
    cases.append(("rho exactly 1/2 and accuracy exactly 1/100 apart on 9 seeds: V+", rows([edge_plus] * 9 + [fail]),
                  True, False))
    cases.append(("the same on 8 seeds: not V+", rows([edge_plus] * 8 + [fail] * 2), False, False))
    cases.append(("rho one nanosecond above 1/2 on the 9th seed: not V+",
                  rows([edge_plus] * 8 + [(T // 2 + 1, T, 8900, 9000), fail]), False, False))
    cases.append(("accuracy 1/100 + 1/10000 apart on the 9th seed: not V+",
                  rows([edge_plus] * 8 + [(T // 2, T, 8899, 9000), fail]), False, False))
    # V- edges: rho exactly 2, a_R exactly a_H - 1/100
    edge_minus = (2 * T, T, 9000, 8900)
    cases.append(("rho exactly 2 and accuracy exactly 1/100 apart on 9 seeds: V-", rows([edge_minus] * 9 + [fail]),
                  False, True))
    cases.append(("the same on 8 seeds: not V-", rows([edge_minus] * 8 + [fail] * 2), False, False))
    cases.append(("rho one nanosecond below 2 on the 9th seed: not V-",
                  rows([edge_minus] * 8 + [(2 * T - 1, T, 9000, 8900), fail]), False, False))
    cases.append(("accuracy 1/100 + 1/10000 apart on the 9th seed: not V-",
                  rows([edge_minus] * 8 + [(2 * T, T, 9000, 8899), fail]), False, False))
    cases.append(("all 10 seeds exactly at rho 1/2: V+", rows([edge_plus] * 10), True, False))
    cases.append(("a seed with T_relu = 0 meets neither (9 V+ edges and it): V+ from the other 9",
                  rows([edge_plus] * 9 + [(T, 0, 9000, 9000)]), True, False))
    res, allok = [], True
    for what, rs, ep, em in cases:
        c, o = rule_count(rs, k), rule_order(rs, k)
        ok = (c["Vplus"], c["Vminus"]) == (ep, em) and (o["Vplus"], o["Vminus"]) == (ep, em)
        allok = allok and ok
        res.append({"case": what, "expect": [ep, em], "count": [c["Vplus"], c["Vminus"]],
                    "orderStatistic": [o["Vplus"], o["Vminus"]], "kthSmallestZ": o["kthSmallestZ"],
                    "kthLargestW": o["kthLargestW"], "ok": ok})
    return {"id": "rule-edges", "what": "the count and the 9th order statistic on synthetic rows at the edges (rho "
                                        "exactly 1/2 and 2, accuracy exactly 1/100 apart, 8 against 9 seeds); each must "
                                        "give the expected verdicts and agree", "cases": res, "fired": allok}


def main():
    att = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_ATTEMPT
    rel = os.path.normpath(os.path.relpath(os.path.abspath(att), ROOT) if os.path.isabs(att) else att)
    try:
        if not os.path.isdir(os.path.join(ROOT, rel)):
            raise Unreadable("no attempt folder %s" % rel)
        out = read_attempt(rel)
        out["ownControls"] = own_controls(rel, out)
        out["attempt"] = att
    except (Unreadable, KeyError, TypeError, ValueError, StopIteration, IndexError, OSError) as e:
        import traceback
        traceback.print_exc(file=sys.stderr)
        sys.stderr.write("read_r2_a: an input cannot be read: %s: %s\n" % (type(e).__name__, e))
        sys.stdout.write(json.dumps({"reader": "A", "attempt": att, "error": "%s: %s" % (type(e).__name__, e)}) + "\n")
        sys.exit(2)
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")
    sys.exit(0)


if __name__ == "__main__":
    main()
