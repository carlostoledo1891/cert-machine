"""K10 (DEV-PROTOCOL-R2 section 5): 1,000 random untrained gate networks (n <= 4, m <= 6, weights k/8 with k an
integer in [-16, 16], every activation) and one query each; half of the queries use clipped balls with x in [0,1]. Radii are drawn from {0, 1/8, 1/4, 1/2, 1}
(clipped) and {0, 1/8, 1/4, 1/2, 1, 2} (unclipped), weighted toward the larger, so that most queries need a search.
Then verifier A's certificate for each, for checker B to check. A does not judge K10: B's acceptance is K10.

Even-numbered cases are in the WV class (G, S, LINEAR without raw inputs), odd-numbered in the RV class (RELU, HAT,
LINEAR); over the set every activation and every output kind appears. Seeded by the string "K10-<i>" (Python's
random.Random, used only to draw the cases; it is not on any decision path).

Four families (case i: (i // 4) % 4): plain random biases; biases near a boundary at x; the latter with a twin
hidden unit; plain biases with one straddling hidden unit and a cancelling twin (see make_case). The two later families exist so that B meets trees with branches, Motzkin and
Farkas leaves, which plain random cases rarely produce (attempt 2: 1 Motzkin leaf, 3 Farkas leaves in 1,000).

A grid probe (information for A's writer, not a decision, not B): every CERTIFIED box is sampled on a 9^n grid,
corners included; a wrong grid point would show A unsound and fails this script.

Writes K10.cases.jsonl, K10.certs.jsonl, k10.log and k10-summary.json in the folder given.
"""

import json
import os
import random
import sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)

from flint import fmpq                     # noqa: E402
from netform import parse_export           # noqa: E402
from forward import forward                # noqa: E402
from verify import verify, to_json         # noqa: E402
from qnum import qs, Q                     # noqa: E402
from units import act_value                # noqa: E402
import selfcheck                            # noqa: E402
from nets import U, export_text            # noqa: E402

N_CASES = 1000


def w8(rng, lo=-16, hi=16, nonzero=True):
    while True:
        z = rng.randint(lo, hi)
        if z != 0 or not nonzero:
            return qs(fmpq(z, 8))


def _floor8(v):
    return fmpq(int((v * 8).floor()), 8)


def make_case(i):
    """Case i. Family (i // 4) % 4: 0 plain random biases; 1 biases placed near a unit's boundary at x (so that units
    straddle and the search must branch); 2 as 1, plus a twin of one hidden unit (same weights and bias) whose readers
    read the twin with weight -w or +w, so that the two straddle together and some branches are empty; 3 plain random
    biases except one hidden unit placed near its boundary, with a twin (same weights; bias equal, or lower by 1/8)
    read with weight -w by every reader, so the output barely moves while the search meets empty branches."""
    rng = random.Random("K10-%d" % i)
    wv = i % 2 == 0
    clip = (i // 2) % 2 == 1
    fam = (i // 4) % 4
    nl = ("G", "S") if wv else ("RELU", "HAT")
    kinds = ("circuit", "logit", "logits") if wv else ("logit", "logits")
    while True:
        n = rng.randint(1, 4)
        kind = rng.choice(kinds)
        C = rng.randint(2, 3) if kind == "logits" else 1
        mmax = 5 if fam >= 2 else 6
        mmin = C + 1 if kind == "logits" else (2 if fam >= 2 else 1)
        if mmin > mmax:
            continue
        m = rng.randint(mmin, mmax)
        if clip:
            x = [fmpq(rng.randint(0, 8), 8) for _ in range(n)]
        else:
            x = [fmpq(rng.randint(-8, 16), 8) for _ in range(n)]
        units, hx, t0s = [], [], []
        for k in range(m):
            is_logit = (kind == "logits" and k >= m - C) or (kind == "logit" and k == m - 1)
            if kind == "circuit" and k == m - 1:
                act = rng.choice(nl)
            elif is_logit:
                act = "LINEAR" if rng.random() < 0.7 else rng.choice(nl)
            else:
                act = rng.choice(nl) if rng.random() < 0.85 else "LINEAR"
            a = []
            if not (wv and act == "LINEAR"):
                for j in range(n):
                    if rng.random() < 0.7:
                        a.append((j, Q(w8(rng))))
            v = []
            for j in range(k):
                if rng.random() < 0.6:
                    v.append((j, Q(w8(rng))))
            t0 = sum((w * x[j] for j, w in a), fmpq(0)) + sum((w * hx[j] for j, w in v), fmpq(0))
            t0s.append(t0)
            if fam in (0, 3):
                c = Q(w8(rng, nonzero=False))
            else:
                target = rng.choice([fmpq(0), fmpq(1)]) if act == "G" else (
                    rng.choice([fmpq(0), fmpq(1, 2), fmpq(1)]) if act == "HAT" else fmpq(0))
                c = _floor8(target - t0) + fmpq(rng.randint(-2, 2), 8)
            hx.append(act_value(act, t0 + c))
            units.append([act, a, v, c])
        if fam >= 2:
            hidden = [k for k in range(m) if units[k][0] in nl and not (
                (kind == "logits" and k >= m - C) or (kind != "logits" and k == m - 1))]
            if not hidden:
                continue
            j = rng.choice(hidden)
            if fam == 3:
                act_j = units[j][0]
                target = rng.choice([fmpq(0), fmpq(1)]) if act_j == "G" else (
                    rng.choice([fmpq(0), fmpq(1, 2), fmpq(1)]) if act_j == "HAT" else fmpq(0))
                units[j][3] = _floor8(target - t0s[j]) + fmpq(rng.randint(-1, 1), 8)
            ctwin = units[j][3] - (fmpq(1, 8) if fam == 3 and rng.random() < 0.5 else fmpq(0))
            twin = [units[j][0], list(units[j][1]), list(units[j][2]), ctwin]
            new = []
            for k, (act, a, v, c) in enumerate(units):
                v2 = [(jj + 1 if jj > j else jj, w) for jj, w in v]
                if any(jj == j for jj, _w in v):
                    w = next(w for jj, w in v if jj == j)
                    v2.append((j + 1, -w if (fam == 3 or rng.random() < 0.5) else w))
                    v2.sort()
                new.append([act, a, v2, c])
                if k == j:
                    new.append(twin)
            units = new
            m = m + 1
        us = [U(act, [(jj, qs(w)) for jj, w in a], [(jj, qs(w)) for jj, w in v], qs(c)) for act, a, v, c in units]
        if kind == "circuit":
            out = {"kind": "circuit"}
        elif kind == "logit":
            out = {"kind": "logit", "unit": m - 1}
        else:
            out = {"kind": "logits", "units": list(range(m - C, m))}
        text = export_text(n, us, out, "K10 case %d (random, untrained; family %d)" % (i, fam))
        net = parse_export(text.encode())
        if net.cls == ("WV" if wv else "RV"):
            break
    if clip:
        eps = rng.choice(["0", "1/8", "1/4", "1/2", "1/2", "1", "1"])
    else:
        eps = rng.choice(["0", "1/8", "1/4", "1/2", "1", "1", "2", "2"])
    h = forward(net, x)
    if net.kind == "circuit":
        label = int(h[m - 1])
    elif net.kind == "logit":
        z = h[m - 1]
        label = 1 if z > 0 else (0 if z < 0 else rng.randint(0, 1))
    else:
        zs = [h[k] for k in net.out_units]
        best = max(zs)
        label = zs.index(best) if zs.count(best) == 1 else rng.randrange(C)
    if rng.random() < 0.05:
        label = rng.randrange(C if kind == "logits" else 2)
    q = {"format": "rv-query/1", "id": "K10-%04d" % i, "network_sha256": net.sha256, "x": [qs(v) for v in x],
         "eps": eps, "clip": clip, "label": label}
    return text, net, q


def grid_probe(net, q, cert, k=8):
    """Information for A's writer, not a decision: for a CERTIFIED certificate, every point of the (k+1)^n grid over
    the box (corners included) must forward correctly. Returns the number of grid points that do not."""
    if cert["verdict"] != "CERTIFIED":
        return 0
    from netform import parse_query
    import itertools
    Qy = parse_query(q, net)
    axes = [[Qy.lo[i] + (Qy.hi[i] - Qy.lo[i]) * fmpq(j, k) for j in range(k + 1)] for i in range(net.n)]
    from forward import correct
    bad = 0
    for y in itertools.product(*axes):
        if not correct(net, forward(net, list(y)), Qy.label):
            bad += 1
    return bad


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    fa = open(os.path.join(out, "K10.cases.jsonl"), "w")
    fb = open(os.path.join(out, "K10.certs.jsonl"), "w")
    log = open(os.path.join(out, "k10.log"), "w")
    verdicts = Counter()
    by = Counter()
    acts = Counter()
    kinds = Counter()
    sc_count = Counter()
    nodes_hist = Counter()
    total_ns = 0
    max_ns = 0
    probe_bad = 0
    node_kinds = Counter()
    fams = Counter()
    for i in range(N_CASES):
        text, net, q = make_case(i)
        cert = to_json(verify(net, q))
        fa.write(json.dumps({"id": q["id"], "export_text": text, "query": q}, sort_keys=True) + "\n")
        fb.write(json.dumps({"id": q["id"], "cert": cert}, sort_keys=True) + "\n")
        sc = selfcheck.check(text.encode(), q, cert)
        gp = grid_probe(net, q, cert)
        probe_bad += 1 if gp else 0
        st = cert["stats"]
        log.write("%s %s clip=%s eps=%s verdict=%s nodes=%d lps=%d pivots=%d cpu_ns=%d selfcheck(info)=%s %s\n" % (
            q["id"], cert["verifier"], q["clip"], q["eps"], cert["verdict"], st["nodes"], st["lps"], st["pivots"],
            st["cpu_ns"], sc[0], ("" if sc[0] == "ACCEPT" else sc[1]) + (" GRID-PROBE-WRONG=%d" % gp if gp else "")))
        verdicts[cert["verdict"]] += 1
        by[(cert["verifier"], q["clip"], cert["verdict"])] += 1
        for u in json.loads(text)["units"]:
            acts[u["act"]] += 1
        kinds[net.kind] += 1
        sc_count[sc[0]] += 1
        nodes_hist[min(st["nodes"], 20)] += 1
        for nd in cert["nodes"] or []:
            node_kinds["%s %s" % (cert["verifier"], nd["kind"])] += 1
        fams[(i // 4) % 4] += 1
        total_ns += st["cpu_ns"]
        max_ns = max(max_ns, st["cpu_ns"])
    fa.close()
    fb.close()
    summary = {"cases": N_CASES, "verdicts": dict(verdicts),
               "by_verifier_clip_verdict": {"%s clip=%s %s" % k: v for k, v in sorted(by.items())},
               "unit_acts": dict(acts), "output_kinds": dict(kinds),
               "node_kinds_in_certified_trees": dict(node_kinds), "families": {str(k): v for k, v in fams.items()},
               "nodes_histogram_capped_at_20": {str(k): v for k, v in sorted(nodes_hist.items())},
               "cpu_ms_total": total_ns // 10**6, "cpu_ms_max": max_ns // 10**6,
               "a_selfcheck_info_only": dict(sc_count),
               "grid_probe_certified_with_a_wrong_grid_point": probe_bad,
               "note": "K10 is checker B's acceptance; A's self-check is shown for information and is not B"}
    log.write(json.dumps(summary, sort_keys=True) + "\n")
    log.close()
    with open(os.path.join(out, "k10-summary.json"), "w") as f:
        json.dump(summary, f, indent=1, sort_keys=True)
    print(json.dumps(summary, sort_keys=True))
    return 0 if verdicts.get("REFUSED", 0) == 0 and probe_bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
