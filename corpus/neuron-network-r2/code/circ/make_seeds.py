"""The seeds of PREREG-CIRC: three development seeds and 100 confirmation seeds per cell (14 cells).

Rule (stated before any draw):
  rng = random.Random(MASTER) with MASTER = 20261211 (Python's Mersenne Twister, seeded by an int);
  the cells are taken in the order of CELLS below; for each cell, draw s = rng.randrange(1, 2**31) repeatedly and keep
  s unless it is a development seed or was already kept (for this or an earlier cell), until the cell has 100 seeds.
  So all 1,400 confirmation seeds are distinct, and none is a development seed.
The development seeds are 101, 202, 303 (round 1's convention); they are named as such and used only by the smoke.

Usage:
  make_seeds.py --written <date -u stamp>   write seeds-circ.json and print its sha256
  make_seeds.py --check                     re-derive the seed lists and compare with seeds-circ.json (exit 0 / 1)
Standard library only.
"""
import hashlib
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "seeds-circ.json")
MASTER = 20261211
PER_CELL = 100
DEV_SEEDS = [101, 202, 303]
LS = [3, 4, 5, 6, 8]
CELLS = (["XOR-2/r=3/8", "XOR-2/r=1/8", "XOR-2/r=1/4", "XOR-2/r=7/16"]
         + ["PAR-%d/r=3/8" % L for L in LS] + ["CHAIN-%d/r=3/8" % L for L in LS])
RULE = ("random.Random(20261211).randrange(1, 2**31), drawn in sequence; cells in the listed order, 100 each; a draw "
        "that is a development seed or was already kept (any cell) is skipped")


def derive():
    rng = random.Random(MASTER)
    kept, cells = set(), {}
    for c in CELLS:
        lst = []
        while len(lst) < PER_CELL:
            s = rng.randrange(1, 2 ** 31)
            if s in DEV_SEEDS or s in kept:
                continue
            kept.add(s)
            lst.append(s)
        cells[c] = lst
    return cells


def main():
    if sys.argv[1:] == ["--check"]:
        have = json.load(open(OUT))
        ok = (have["master_seed"] == MASTER and have["development_seeds"] == DEV_SEEDS
              and have["cell_order"] == CELLS and have["confirmation_seeds"] == derive())
        print("seeds-circ.json re-derives" if ok else "seeds-circ.json does NOT re-derive")
        sys.exit(0 if ok else 1)
    if len(sys.argv) != 3 or sys.argv[1] != "--written":
        sys.exit(__doc__)
    cells = derive()
    allc = [s for c in CELLS for s in cells[c]]
    assert len(allc) == len(set(allc)) == PER_CELL * len(CELLS) and not set(allc) & set(DEV_SEEDS)
    obj = {
        "what": "PREREG-CIRC seeds: development seeds (smoke only, before the seal) and the confirmation seeds of each cell",
        "written": sys.argv[2],
        "writtenNote": "date -u read in the command that wrote this file (D9)",
        "master_seed": MASTER,
        "rule": RULE,
        "development_seeds": DEV_SEEDS,
        "development_note": "development seeds: the smoke test only (XOR-2, r_train = 0); never a confirmation seed",
        "cell_order": CELLS,
        "primary_cell": "XOR-2/r=3/8",
        "confirmation_seeds": cells,
    }
    with open(OUT, "w") as f:
        f.write(json.dumps(obj, indent=1) + "\n")
    print(hashlib.sha256(open(OUT, "rb").read()).hexdigest(), "seeds-circ.json")


if __name__ == "__main__":
    main()
