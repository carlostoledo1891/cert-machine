"""The hand-built networks of the calibration (CALIB.md), as exports (CERT-FORMAT.md section 3).

Built from the formulas written in CALIB.md before the first run; the export text is canonical JSON
(sorted keys, no spaces), and its sha256 is the hash of those bytes.
"""

import json


def U(act, a, v, c):
    return {"act": act, "a": [[i, w] for i, w in a], "v": [[j, w] for j, w in v], "c": c}


def export_text(n, units, output, meta=None):
    obj = {"format": "gate-network/1", "n": n, "units": units, "output": output}
    if meta:
        obj["meta"] = meta
    return json.dumps(obj, sort_keys=True, separators=(",", ":"))


def q_gate(i):
    """q(y_i) = G(y_i - 1/2)."""
    return U("G", [(i, "1")], [], "-1/2")


def E1():
    return export_text(2, [q_gate(0), U("G", [(1, "1")], [(0, "1")], "-1/2")], {"kind": "circuit"},
                       "K1/K2: PREREG-5 E1, G(q(y1) + y2 - 1/2)")


def PLANTED():
    return export_text(2, [U("G", [(0, "1"), (1, "1")], [], "-1/2")], {"kind": "circuit"},
                       "K3: G(y1 + y2 - 1/2), no restoring gate")


def CHAIN(L, bias="-1/2"):
    units = [q_gate(0)]
    for k in range(1, L):
        units.append(U("G", [(k, "1")], [(k - 1, "1")], bias))
    return export_text(L, units, {"kind": "circuit"}, "K4: PREREG-5 E4 chain, L = %d, chain bias %s" % (L, bias))


def N7():
    return export_text(2, [q_gate(0), q_gate(1), U("G", [], [(0, "1"), (1, "1")], "-1/2")], {"kind": "circuit"},
                       "K5: PREREG-2 N7")


def TREE(leaves):
    units = [q_gate(i) for i in range(leaves)]
    level = list(range(leaves))
    while len(level) > 1:
        nxt = []
        for a, b in zip(level[0::2], level[1::2]):
            units.append(U("G", [], [(a, "1"), (b, "1")], "-1/2"))
            nxt.append(len(units) - 1)
        level = nxt
    return export_text(leaves, units, {"kind": "circuit"}, "K5: PREREG-2 N9(c) restored balanced tree, %d leaves" % leaves)


def K6():
    return export_text(1, [U("RELU", [(0, "1")], [], "-1/2"), U("RELU", [(0, "-1")], [], "1/2"),
                           U("LINEAR", [], [(0, "1"), (1, "-1")], "0")], {"kind": "logit", "unit": 2},
                       "K6: relu(y - 1/2) - relu(1/2 - y)")


def K7():
    return export_text(2, [U("RELU", [(0, "1"), (1, "-1")], [], "0"), U("RELU", [(0, "-1"), (1, "1")], [], "0"),
                           U("LINEAR", [], [(0, "1"), (1, "1")], "-1/2")], {"kind": "logit", "unit": 2},
                       "K7: relu(y1 - y2) + relu(y2 - y1) - 1/2")


def K8():
    return export_text(2, [U("RELU", [(0, "1")], [], "0"), U("RELU", [(1, "1")], [], "0"), U("LINEAR", [], [], "1/2")],
                       {"kind": "logits", "units": [0, 1, 2]}, "K8: logits relu(y1), relu(y2), 1/2")


def K9():
    return export_text(1, [U("HAT", [(0, "1")], [], "0"), U("LINEAR", [], [(0, "1")], "-1/2")],
                       {"kind": "logit", "unit": 1}, "K9: phi(y) - 1/2")


def RC2_NET():
    return export_text(2, [U("G", [(0, "1"), (1, "1")], [], "0")], {"kind": "circuit"}, "RC2/RC3: G(y1 + y2)")


def RC5_WV():
    return export_text(1, [U("S", [(0, "1")], [], "0"), U("S", [(0, "1")], [], "0"),
                           U("G", [], [(0, "1"), (1, "-1")], "1/2")], {"kind": "circuit"},
                       "RC5 (WV): S(y), S(y), G(u0 - u1 + 1/2)")


def RC5_RV():
    return export_text(1, [U("RELU", [(0, "1")], [], "0"), U("RELU", [(0, "1")], [], "0"),
                           U("LINEAR", [], [(0, "1"), (1, "-1")], "1/2")], {"kind": "logit", "unit": 2},
                       "RC5 (RV): relu(y) - relu(y) + 1/2")


NETS = {"E1": E1, "PLANTED": PLANTED, "N7": N7, "TREE4": lambda: TREE(4), "TREE8": lambda: TREE(8),
        "CHAIN2_BIAS0": lambda: CHAIN(2, "0"), "K6": K6, "K7": K7, "K8": K8, "K9": K9}
for _L in range(2, 9):
    NETS["CHAIN%d" % _L] = (lambda L: (lambda: CHAIN(L)))(_L)
