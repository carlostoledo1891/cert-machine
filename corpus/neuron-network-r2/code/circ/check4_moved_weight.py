"""PREREG-CIRC check 4 (side A), to run AFTER the primary cell is trained and through the side-A pipeline:
"A copy of one trained primary circuit, with gate 1's bias moved so that some ball fails, must be REFUTED with a
witness that B accepts."

  check4_moved_weight.py run --cell-dir CELL_DIR --side-a ATTEMPT_DIR --out OUT
      CELL_DIR is run_matrix.py's folder of XOR-2/r=3/8; ATTEMPT_DIR the pipeline's side-A attempt for it. The circuit
      is the first seed, in seeds-circ.json's order for the cell, whose side-A standing at 3/8 is CERTIFIED.
  check4_moved_weight.py run --run-dir RUN --standing STANDING.json --out OUT
      The same on one named run (used only for the development test on a hand-built circuit).

The move (fixed here, before any circuit is trained): gate 1 (unit 0) reads only raw inputs. Let U be the exact
maximum of its preactivation over the box [-3/8, 11/8]^2, the union of the four closed balls of radius 3/8. Its bias c
becomes c - (U + 1), so its preactivation is <= -1 on every ball and gate 1 outputs 0 there. On the balls the circuit
then computes the one gate G(a_1.y + c_1) (gate 2 with h_1 = 0), and PREREG-5 E2 (proved) says no one-gate circuit is
robust at r = 3/8: some ball must fail, whatever the trained weights. The moved copy is queried on the four balls at
3/8 with the primary cap (10 CPU s per ball); checker B (checkb.js, frozen) checks the bundle. The control FIRED iff A
REFUTED some ball and B accepted that witness, and B rejected nothing.
"""
import argparse
import json
import os
import sys
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import side_a_lib as L  # noqa: E402

R = "3/8"


def pick(cell_dir, side_a):
    seeds = json.load(open(os.path.join(HERE, "seeds-circ.json")))["confirmation_seeds"][L.PRIMARY_CELL]
    for s in seeds:
        rd = os.path.join(cell_dir, "runs", "XOR-2_s%d" % s)
        st = os.path.join(side_a, "fits", "XOR-2_s%d" % s, "verify", "standing.json")
        if os.path.exists(st) and json.load(open(st))["standings"].get(R, {}).get("standing") == "CERTIFIED":
            return rd, st
    raise L.SideARefused("control", "no primary circuit is CERTIFIED at 3/8: check 4 cannot run")


def moved_export(eb):
    obj = L.load_export_obj(eb)
    if obj["n"] != 2 or len(obj["units"]) != 2:
        raise L.SideARefused("statement", "check 4 is defined on an XOR-2 circuit")
    u0 = obj["units"][0]
    if u0["v"]:
        raise L.SideARefused("statement", "unit 0 reads a unit")
    lo, hi = Fraction(-3, 8), Fraction(11, 8)
    c = Fraction(u0["c"])
    U = c + sum(max(Fraction(w) * lo, Fraction(w) * hi) for _i, w in u0["a"])
    c2 = c - (U + 1)
    units = [{"a": u0["a"], "act": "G", "c": L.canon(c2), "v": u0["v"]}] + [
        {"a": u["a"], "act": u["act"], "c": u["c"], "v": u["v"]} for u in obj["units"][1:]]
    new = {"format": "gate-network/1",
           "meta": "PREREG-CIRC check 4: copy of export sha256 %s with unit 0's bias moved from %s to %s"
                   % (L.sha_bytes(eb), u0["c"], L.canon(c2)),
           "n": 2, "output": {"kind": "circuit"}, "units": units}
    return L.canonical_json_bytes(new), {"c": u0["c"], "U": L.canon(U), "c_moved": L.canon(c2)}


def main(argv=None):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("run")
    p.add_argument("--cell-dir")
    p.add_argument("--side-a")
    p.add_argument("--run-dir")
    p.add_argument("--standing")
    p.add_argument("--out", required=True)
    p.add_argument("--label", default="check 4 on a trained primary circuit")
    a = ap.parse_args(argv)
    try:
        A = L.import_a()
        if a.run_dir:
            rd, st = a.run_dir, a.standing
        else:
            rd, st = pick(a.cell_dir, a.side_a)
        stj = json.load(open(st))
        if stj["standings"].get(R, {}).get("standing") != "CERTIFIED":
            raise L.SideARefused("control", "the chosen circuit is not CERTIFIED at 3/8")
        eb = open(os.path.join(rd, "export.json"), "rb").read()
        out = L.new_dir(a.out)
        mb, move = moved_export(eb)
        with open(os.path.join(out, "moved-export.json"), "wb") as f:
            f.write(mb)
        net = A["netform"].parse_export(mb)
        bundle = L.Bundle(out, "check4")
        balls = []
        for b in L.vertices(2):
            q = L.make_query(net.sha256, "check4|%s|r=%s|b=%s" % (L.sha_bytes(eb)[:16], R, L.bits(b)), b, R,
                             L.target(b))
            cert = L.run_query(net, q, L.CAP_PRIMARY_NS)
            bundle.add(mb, q, cert)
            balls.append({"id": q["id"], "verdict": cert["verdict"], "witness": cert["witness"]})
        bpath = os.path.join(out, "b-check4.jsonl")
        bexit, bout, berr = L.run_checkb(bundle.cases_path, bundle.certs_path, bpath)
        bres = L.read_b_results(bpath)
        refuted_ok = [x["id"] for x in balls if x["verdict"] == "REFUTED"
                      and bres.get(x["id"], {}).get("result") == "ACCEPT"]
        rejected = [i for i, r in bres.items() if r.get("result") not in ("ACCEPT", "NO-CLAIM")]
        fired = bool(refuted_ok) and not rejected
        rec = {"format": "circ-check4/1", "label": a.label, "parent_run": L.tilde(os.path.abspath(rd)),
               "parent_export_sha256": L.sha_bytes(eb), "moved_export_sha256": L.sha_bytes(mb), "move": move,
               "balls": balls, "b_exit": bexit, "b_stdout_tail": bout, "refuted_and_accepted": refuted_ok,
               "b_rejected": rejected, "fired": fired, "written": L.utc()}
        h = L.write_json(os.path.join(out, "check4.json"), rec)
        print("check 4: %s; refuted and accepted %s; check4.json %s" % ("FIRED" if fired else "DID NOT FIRE",
                                                                        refuted_ok, h))
        return 0 if fired else 1
    except L.SideARefused as e:
        print("REFUSED (%s): %s" % (e.kind, e.why))
        return 1


if __name__ == "__main__":
    sys.exit(main())
