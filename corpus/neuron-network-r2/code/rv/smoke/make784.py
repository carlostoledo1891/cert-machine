"""Timing smoke before the freeze (the coordinator's word, 2026-12-11): UNTRAINED random-initialised 784 -> w -> w -> 10
networks for H-BAND (G), H-STEP (S), RELU and HAT at w in {16, 64}, with round 1's initialisation
(torch.manual_seed(seed), then torch.nn.Linear's default init; corpus/neuron-network/confirm/run_confirm.py:177-178,
models.py:45-47), here with 10 logits (DEV-PROTOCOL-R2 section 2). No training step is taken. No Fashion-MNIST byte
is read: the inputs are synthetic, pixels p/255 drawn from a seeded generator.

Run with round 1's torch environment (torch 2.15.0). Writes, in the folder given: net-<ARM>-w<w>.json (exports,
gate-network/1, every float32 parameter read as its exact dyadic rational) and inputs.json.
"""

import json
import os
import random
import sys
from fractions import Fraction

import torch

SEED = 20261211
ARMS = {"H-BAND": "G", "H-STEP": "S", "RELU": "RELU", "HAT": "HAT"}
WIDTHS = (16, 64)
N_INPUTS = 5


def rat(v):
    return str(Fraction(float(v)))


def pairs(row, offset=0):
    return [[offset + j, rat(v)] for j, v in enumerate(row) if float(v) != 0.0]


def export(w, act):
    torch.manual_seed(SEED)
    l1, l2, l3 = torch.nn.Linear(784, w), torch.nn.Linear(w, w), torch.nn.Linear(w, 10)
    units = []
    for k in range(w):
        units.append({"act": act, "a": pairs(l1.weight[k].tolist()), "v": [], "c": rat(l1.bias[k])})
    for k in range(w):
        units.append({"act": act, "a": [], "v": pairs(l2.weight[k].tolist()), "c": rat(l2.bias[k])})
    for k in range(10):
        units.append({"act": "LINEAR", "a": [], "v": pairs(l3.weight[k].tolist(), w), "c": rat(l3.bias[k])})
    obj = {"format": "gate-network/1", "n": 784, "units": units,
           "output": {"kind": "logits", "units": list(range(2 * w, 2 * w + 10))},
           "meta": "timing smoke: UNTRAINED, torch.manual_seed(%d), nn.Linear default init, act %s, w %d" % (SEED, act, w)}
    return json.dumps(obj, sort_keys=True, separators=(",", ":"))


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    torch.set_num_threads(1)
    for arm, act in ARMS.items():
        for w in WIDTHS:
            with open(os.path.join(out, "net-%s-w%d.json" % (arm, w)), "w") as f:
                f.write(export(w, act))
    rng = random.Random("smoke-784-inputs")
    inputs = []
    for i in range(N_INPUTS):
        if i < 3:   # dense: every pixel uniform in {0..255}
            px = [rng.randint(0, 255) for _ in range(784)]
        else:       # sparse, like a dark background: 80% zero pixels
            px = [0 if rng.random() < 0.8 else rng.randint(1, 255) for _ in range(784)]
        inputs.append({"id": "x%d" % i, "kind": "dense" if i < 3 else "sparse",
                       "x": [str(Fraction(p, 255)) for p in px]})
    with open(os.path.join(out, "inputs.json"), "w") as f:
        json.dump({"seed": "smoke-784-inputs", "inputs": inputs}, f, sort_keys=True)
    print("wrote", len(ARMS) * len(WIDTHS), "exports and", N_INPUTS, "inputs")


if __name__ == "__main__":
    sys.exit(main())
