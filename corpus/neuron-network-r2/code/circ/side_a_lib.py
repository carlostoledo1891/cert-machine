"""Side A of PREREG-CIRC's decision pipeline: the pieces verify_circ.py, match_a.py, count_a.py and the checks share.

Orchestration and record formatting only (rule D4): loading verifier A (code/rv/, FROZEN, imported unchanged after a
sha256 check against code/rv/FROZEN.json), the clock, the vertex order, the target, the query and bundle writers, and
the derived exports (truncation, one-gate section) defined in TRUNCATION.md. No decision of a verdict lives here: A's
verify() decides each ball, checker B decides acceptance, and the standing, match and count rules live in their own
files.

No float anywhere: rationals are flint fmpq (A's) or Python Fraction, times are integer nanoseconds.
"""
import hashlib
import json
import os
import subprocess
import sys
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
RV = os.path.normpath(os.path.join(HERE, "..", "rv"))
CHECKB = os.path.normpath(os.path.join(HERE, "..", "checkb"))
FROZEN_RV = os.path.join(RV, "FROZEN.json")
FROZEN_SHA256 = "699a1143efde6cbe69bf813630dca3d7d2836cfaf3faaa18dd7e7b8033956c0e"  # PREREG-CIRC: 699a1143...6c0e

LADDER = ["1/8", "1/4", "3/8", "7/16", "15/32"]   # PREREG-CIRC "Which radii", ascending
HALF = "1/2"                                     # check 2
PRIMARY_CELL = "XOR-2/r=3/8"
CAP_PRIMARY_NS = 10 * 10**9                      # 10 CPU s per ball, primary cell
CAP_SECONDARY_NS = 1 * 10**9                     # 1 CPU s per ball, secondary cells


class SideARefused(Exception):
    def __init__(self, kind, why):
        Exception.__init__(self, "%s: %s" % (kind, why))
        self.kind, self.why = kind, why


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha_file(p):
    with open(p, "rb") as f:
        return sha_bytes(f.read())


def utc():
    """The clock, read by date -u (D9)."""
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True,
                          check=True).stdout.strip()


def tilde(s):
    home = os.path.expanduser("~")
    return s.replace(home, "~") if isinstance(s, str) else s


_A = {}


def import_a():
    """Verifier A's modules, each decision file checked against code/rv/FROZEN.json first."""
    if _A:
        return _A
    fb = open(FROZEN_RV, "rb").read()
    h = sha_bytes(fb)
    if h != FROZEN_SHA256:
        raise SideARefused("control", "code/rv/FROZEN.json sha256 %s is not the one PREREG-CIRC names" % h)
    fz = json.loads(fb)["verifier_A"]["decision_code"]
    for fn, want in fz.items():
        got = sha_file(os.path.join(RV, fn))
        if got != want:
            raise SideARefused("control", "A's %s is not the frozen file (sha256 %s)" % (fn, got))
    sys.path.insert(0, RV)
    import flint
    if flint.__version__ != "0.9.0":
        raise SideARefused("control", "python-flint %s is not the pinned 0.9.0" % flint.__version__)
    import forward
    import lpexact
    import netform
    import qnum
    import verify
    import wva
    _A.update({"flint": flint, "forward": forward, "lpexact": lpexact, "netform": netform, "qnum": qnum,
               "verify": verify, "wva": wva})
    return _A


def parse_cell(cell):
    """'PAR-5/r=3/8' -> ('PAR', 5, '3/8')."""
    head, r = cell.split("/r=", 1)
    arm, n = head.split("-")
    if arm not in ("XOR", "PAR", "CHAIN"):
        raise SideARefused("statement", "unknown arm in cell %r" % cell)
    return arm, int(n), canon(r)


def canon(r):
    """A rational as its canonical string (CERT-FORMAT section 1)."""
    f = Fraction(r)
    return str(f.numerator) if f.denominator == 1 else "%d/%d" % (f.numerator, f.denominator)


def cap_for(cell):
    return CAP_PRIMARY_NS if cell == PRIMARY_CELL else CAP_SECONDARY_NS


def vertices(n):
    """Every b in {0,1}^n, in lexicographic order of (b_0, ..., b_{n-1})."""
    return [tuple((v >> (n - 1 - i)) & 1 for i in range(n)) for v in range(2 ** n)]


def bits(b):
    return "".join(str(x) for x in b)


def target(b):
    """The target at a vertex: b_0 xor b_1 for XOR-2, the parity of b for PAR-L and CHAIN-L (the same rule)."""
    return sum(b) % 2


def canonical_json_bytes(obj):
    """The serialization of every export side A writes (the same as code/circ/export.py's)."""
    return (json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=True) + "\n").encode()


def make_query(net_sha, qid, b, r, label):
    return {"format": "rv-query/1", "id": qid, "network_sha256": net_sha, "x": [str(x) for x in b],
            "eps": canon(r), "clip": False, "label": int(label)}


def run_query(net, q, cap_ns):
    """One WV-A query through verifier A's own entry point; returns the certificate as JSON (CERT-FORMAT 6)."""
    A = import_a()
    cert = A["verify"].verify(net, q, node_cap=None, cpu_cap_ns=cap_ns)
    return A["verify"].to_json(cert)


class Bundle:
    """A bundle (CERT-FORMAT section 10): <name>.cases.jsonl and <name>.certs.jsonl, written line by line."""

    def __init__(self, folder, name):
        self.cases_path = os.path.join(folder, name + ".cases.jsonl")
        self.certs_path = os.path.join(folder, name + ".certs.jsonl")
        for p in (self.cases_path, self.certs_path):
            if os.path.exists(p):
                raise SideARefused("control", "%s exists (nothing is overwritten, D8)" % p)
        self.n = 0
        open(self.cases_path, "w").close()
        open(self.certs_path, "w").close()

    def add(self, export_bytes, q, cert):
        with open(self.cases_path, "a") as f:
            f.write(json.dumps({"id": q["id"], "export_text": export_bytes.decode("utf-8"), "query": q},
                               sort_keys=True) + "\n")
        with open(self.certs_path, "a") as f:
            f.write(json.dumps({"id": q["id"], "cert": cert}, sort_keys=True) + "\n")
        self.n += 1


def read_b_results(path):
    """Checker B's output (checkb.js bundle ... --out F): one JSON line per case. Returns id -> result line."""
    out = {}
    with open(path) as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            r = json.loads(line)
            if r.get("id") in out:
                raise SideARefused("control", "B's results list id %r twice" % r.get("id"))
            out[r.get("id")] = r
    return out


def run_checkb(cases, certs, out_path):
    """Checker B (code/checkb/checkb.js, frozen) on one bundle; returns its exit status (0 all ACCEPT, 1 some REJECT,
    2 NO-CLAIM or ERROR). B's own per-case lines go to out_path."""
    p = subprocess.run(["node", os.path.join(CHECKB, "checkb.js"), "bundle", cases, certs, "--out", out_path],
                       capture_output=True, text=True)
    return p.returncode, tilde(p.stdout[-2000:]), tilde(p.stderr[-2000:])


# ---------------------------------------------------------------- derived exports (TRUNCATION.md, exactly)

def load_export_obj(export_bytes):
    obj = json.loads(export_bytes.decode("utf-8"))
    if obj.get("format") != "gate-network/1" or obj.get("output") != {"kind": "circuit"}:
        raise SideARefused("data", "the export is not a gate-network/1 circuit")
    for u in obj["units"]:
        if u.get("act") != "G":
            raise SideARefused("data", "a unit of the export is not G")
    return obj


def truncation_bytes(export_bytes, k):
    """TRUNCATION.md section 1: units 0..k of the parent, output unit k."""
    obj = load_export_obj(export_bytes)
    m = len(obj["units"])
    if not 0 <= k < m:
        raise SideARefused("statement", "truncation index %d outside 0..%d" % (k, m - 1))
    t = {"format": "gate-network/1",
         "meta": "PREREG-CIRC side A truncation: units 0..%d of export sha256 %s, output unit %d"
                 % (k, sha_bytes(export_bytes), k),
         "n": obj["n"], "output": {"kind": "circuit"},
         "units": [{"a": u["a"], "act": u["act"], "c": u["c"], "v": u["v"]} for u in obj["units"][:k + 1]]}
    return canonical_json_bytes(t)


def onegate_bytes(export_bytes, v):
    """TRUNCATION.md section 2 (XOR-2 only): unit 1 with unit 0 held at v in {0, 1}, as a one-gate circuit."""
    obj = load_export_obj(export_bytes)
    if obj["n"] != 2 or len(obj["units"]) != 2:
        raise SideARefused("statement", "the one-gate section is defined for XOR-2 (n = 2, two gates) only")
    u1 = obj["units"][1]
    w = Fraction(0)
    for j, wj in u1["v"]:
        if j == 0:
            w = Fraction(wj)
    c = Fraction(u1["c"]) + w * v
    t = {"format": "gate-network/1",
         "meta": "PREREG-CIRC side A one-gate section: unit 1 of export sha256 %s with unit 0 held at %d, output unit 0"
                 % (sha_bytes(export_bytes), v),
         "n": 2, "output": {"kind": "circuit"},
         "units": [{"a": u1["a"], "act": "G", "c": canon(c), "v": []}]}
    return canonical_json_bytes(t)


def new_dir(path):
    if os.path.exists(path):
        raise SideARefused("control", "%s exists (nothing is overwritten, D8; a retry is a new attempt)" % tilde(path))
    os.makedirs(path)
    return path


def write_json(path, obj):
    if os.path.exists(path):
        raise SideARefused("control", "%s exists (nothing is overwritten, D8)" % tilde(path))
    with open(path, "w") as f:
        f.write(json.dumps(obj, indent=1, sort_keys=True) + "\n")
    return sha_file(path)
