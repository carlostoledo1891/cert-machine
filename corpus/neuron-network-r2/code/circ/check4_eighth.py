"""PREREG-CIRC check 4 at r = 1/8 (the lane lead's reading of 2026-12-11, after side A's attempt 2 on the primary cell
showed no circuit CERTIFIED at 3/8; check4_moved_weight.py, which needs one, stays as it was and is not used).

PREREG-CIRC: "A copy of one trained primary circuit, with gate 1's bias moved so that some ball fails, must be REFUTED
with a witness that B accepts." It does not require the circuit to be CERTIFIED at 3/8. The reading:
  - the circuit: the first fit, in seeds-circ.json's order for XOR-2/r=3/8, whose side-A standing at 1/8 is CERTIFIED
    (that is the unmoved original CERTIFIED at 1/8, shown by B's acceptances in its standing.json);
  - the move: gate 1's (unit 0's) bias c becomes c + d, for d the FIRST of MOVES (fixed in this file before any fit
    was looked at; smallest magnitude first, + before -) for which verifier A REFUTES some ball at r = 1/8;
  - the moved copy is queried on all four balls at 1/8 (cap 10 CPU s per ball, the primary's); frozen checker B
    checks the bundle of every move tried. FIRED iff the chosen move has a REFUTED ball whose witness B accepts, and
    B rejected nothing.

  check4_eighth.py --cell-dir CELL_DIR --side-a ATTEMPT_DIR --out OUT
  check4_eighth.py --run-dir RUN --standing STANDING.json --out OUT     (a named run; development use)
Exit 0 iff FIRED.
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

R = "1/8"
MOVES = ["1/8", "-1/8", "1/4", "-1/4", "1/2", "-1/2", "1", "-1"]


def pick(cell_dir, side_a):
    seeds = json.load(open(os.path.join(HERE, "seeds-circ.json")))["confirmation_seeds"][L.PRIMARY_CELL]
    for s in seeds:
        st = os.path.join(side_a, "fits", "XOR-2_s%d" % s, "verify", "standing.json")
        if os.path.exists(st) and json.load(open(st))["standings"].get(R, {}).get("standing") == "CERTIFIED":
            return os.path.join(cell_dir, "runs", "XOR-2_s%d" % s), st, s
    raise L.SideARefused("control", "no primary circuit is CERTIFIED at 1/8")


def moved(eb, d):
    obj = L.load_export_obj(eb)
    u0 = obj["units"][0]
    c2 = Fraction(u0["c"]) + Fraction(d)
    units = [{"a": u0["a"], "act": "G", "c": L.canon(c2), "v": u0["v"]}] + [
        {"a": u["a"], "act": u["act"], "c": u["c"], "v": u["v"]} for u in obj["units"][1:]]
    new = {"format": "gate-network/1",
           "meta": "PREREG-CIRC check 4 (r = 1/8 reading): copy of export sha256 %s with unit 0's bias moved by %s, "
                   "from %s to %s" % (L.sha_bytes(eb), d, u0["c"], L.canon(c2)),
           "n": obj["n"], "output": {"kind": "circuit"}, "units": units}
    return L.canonical_json_bytes(new), u0["c"], L.canon(c2)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--cell-dir")
    ap.add_argument("--side-a")
    ap.add_argument("--run-dir")
    ap.add_argument("--standing")
    ap.add_argument("--out", required=True)
    a = ap.parse_args(argv)
    try:
        A = L.import_a()
        if a.run_dir:
            rd, st, seed = a.run_dir, a.standing, None
        else:
            rd, st, seed = pick(a.cell_dir, a.side_a)
        stj = json.load(open(st))
        if stj["standings"].get(R, {}).get("standing") != "CERTIFIED":
            raise L.SideARefused("control", "the original is not CERTIFIED at 1/8")
        eb = open(os.path.join(rd, "export.json"), "rb").read()
        out = L.new_dir(a.out)
        tried = []
        chosen = None
        for i, d in enumerate(MOVES):
            mb, c0, c2 = moved(eb, d)
            mdir = L.new_dir(os.path.join(out, "move-%d" % i))
            with open(os.path.join(mdir, "moved-export.json"), "wb") as f:
                f.write(mb)
            net = A["netform"].parse_export(mb)
            bundle = L.Bundle(mdir, "check4")
            balls = []
            for b in L.vertices(2):
                q = L.make_query(net.sha256, "check4-eighth|move=%s|r=%s|b=%s" % (d, R, L.bits(b)), b, R,
                                 L.target(b))
                cert = L.run_query(net, q, L.CAP_PRIMARY_NS)
                bundle.add(mb, q, cert)
                balls.append({"id": q["id"], "verdict": cert["verdict"], "witness": cert["witness"],
                              "refusal": cert["refusal"]})
            bpath = os.path.join(mdir, "b-check4.jsonl")
            bexit, bout, _ = L.run_checkb(bundle.cases_path, bundle.certs_path, bpath)
            bres = L.read_b_results(bpath)
            rec = {"move": d, "bias_from": c0, "bias_to": c2, "moved_export_sha256": L.sha_bytes(mb),
                   "balls": balls, "b_exit": bexit, "b_results": [bres.get(x["id"]) for x in balls]}
            tried.append(rec)
            if any(x["verdict"] == "REFUTED" for x in balls):
                chosen = rec
                break
        fired = False
        if chosen is not None:
            acc = [x["id"] for x, r in zip(chosen["balls"], chosen["b_results"])
                   if x["verdict"] == "REFUTED" and (r or {}).get("result") == "ACCEPT"]
            rej = [x["id"] for x, r in zip(chosen["balls"], chosen["b_results"])
                   if (r or {}).get("result") not in ("ACCEPT", "NO-CLAIM")]
            chosen["refuted_and_accepted"], chosen["b_rejected"] = acc, rej
            fired = bool(acc) and not rej
        rec = {"format": "circ-check4-eighth/1", "reading": __doc__.split("\n\n")[1], "moves_list": MOVES,
               "radius": R, "seed": seed, "parent_run": L.tilde(os.path.abspath(rd)),
               "parent_standing": L.tilde(os.path.abspath(st)), "parent_standing_sha256": L.sha_file(st),
               "parent_standing_at_1/8": stj["standings"][R], "parent_export_sha256": L.sha_bytes(eb),
               "tried": tried, "chosen_move": None if chosen is None else chosen["move"], "fired": fired,
               "written": L.utc()}
        h = L.write_json(os.path.join(out, "check4.json"), rec)
        print("check 4 (r = 1/8): %s; seed %s; move %s; check4.json %s" % (
            "FIRED" if fired else "DID NOT FIRE", seed, rec["chosen_move"], h))
        return 0 if fired else 1
    except L.SideARefused as e:
        print("REFUSED (%s): %s" % (e.kind, e.why))
        return 1


if __name__ == "__main__":
    sys.exit(main())
