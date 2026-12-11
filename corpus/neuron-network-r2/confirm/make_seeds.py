"""The confirmation seeds of PREREG-R2 and, per seed, the verification order of the 10,000 test indices.

Rule (stated here before any draw; the master seed is PREREG-R2's [seal] blank):
  MASTER = 20261213.
  Seeds: rng = random.Random(MASTER) (Python's Mersenne Twister, seeded by an int); draw s = rng.randrange(1, 2**31)
    repeatedly and keep s unless it is in EXCLUDED (below) or was already kept, until 10 seeds are kept. The list is
    kept in draw order; that is the order of the seeds everywhere in the confirmation.
  Order: for each kept seed s, order = list(range(10000)); random.Random(s).shuffle(order). This is the same rule P3
    used on the validation positions (pilot/p3_smoke.py), applied to the test indices 0..9999.
  EXCLUDED: every seed named anywhere in network round 1 and round 2 so far, read from the files below, each checked
    against its sha256 first:
    - round 1's development seeds 101, 202, 303 and its 10 confirmation seeds (neuron-network/confirm/seeds-confirm.json);
    - the circuits experiment's development seeds 101, 202, 303 and its 1,400 confirmation seeds
      (neuron-network-r2/code/circ/seeds-circ.json);
    - round 2's development seeds 1101, 1202, 1303 (neuron-network-r2/pilot/seeds-dev.json);
    - seeds used for untrained networks or splits before this file: 7 (pilot/log.txt, an untrained timing estimate),
      20261211 (code/rv/smoke/make784.py, and the circuits' master seed), 20261212 (the validation split seed);
    - the master seeds themselves: 2026121102 (round 1), 20261211, 20261212, 20261213;
    - the dry-run seeds of run_confirm.py, 9001 and 9002 (untrained networks only).

No data file is opened: a permutation of 0..9999 is a list of integers and reads no test byte.

Usage:
  make_seeds.py --written <date -u stamp>   write seeds-confirm.json and order-confirm.json; refuses to overwrite
  make_seeds.py --check                     re-derive both files and compare them byte for byte (exit 0 / 1)
Standard library only.
"""
import hashlib
import json
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
R2 = os.path.dirname(HERE)
CORPUS = os.path.dirname(R2)
SEEDS_OUT = os.path.join(HERE, "seeds-confirm.json")
ORDER_OUT = os.path.join(HERE, "order-confirm.json")
MASTER = 20261213
N_SEEDS = 10
N_TEST = 10000
DRY_SEEDS = [9001, 9002]
SOURCES = {
    "neuron-network/confirm/seeds-confirm.json":
        "6baba901d7f504ec12b005cd71662fbc433b47021c9e047154f5a91d71841cac",
    "neuron-network-r2/code/circ/seeds-circ.json":
        "cc748ab24b2ebf121c719ab810bcfe91fec55d07726f1534d3cdfe51f7b301fa",
    "neuron-network-r2/pilot/seeds-dev.json":
        "b3e2a9df54b000d0605059f3fcbbaed72b99b608b3558c3f41cc15ea1e073f3f",
}
OTHER_EXCLUDED = {101: "round 1 development", 202: "round 1 development", 303: "round 1 development",
                  7: "untrained timing estimate before the pilot (pilot/log.txt)",
                  20261211: "smoke-784 torch seed; circuits master seed", 20261212: "validation split seed",
                  2026121102: "round 1 master seed", 20261213: "this master seed",
                  9001: "dry-run seed (untrained)", 9002: "dry-run seed (untrained)"}
RULE = ("random.Random(20261213).randrange(1, 2**31), drawn in sequence; a draw in the excluded set or already kept "
        "is skipped; the first 10 kept, in draw order")
ORDER_RULE = "per seed s: order = list(range(10000)); random.Random(s).shuffle(order)"


def sha_file(p):
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def excluded():
    ex = dict(OTHER_EXCLUDED)
    for rel, want in SOURCES.items():
        p = os.path.join(CORPUS, rel)
        got = sha_file(p)
        if got != want:
            sys.exit("REFUSED (data): %s sha256 %s, pinned %s" % (rel, got, want))
        obj = json.load(open(p))
        if rel.endswith("seeds-circ.json"):
            for s in obj["development_seeds"]:
                ex.setdefault(s, "circuits development")
            for cell, lst in obj["confirmation_seeds"].items():
                for s in lst:
                    ex.setdefault(s, "circuits confirmation " + cell)
        elif rel.endswith("seeds-dev.json"):
            for s in obj["seeds"]:
                ex.setdefault(s, "round 2 development")
        else:
            for s in obj["seeds"]:
                ex.setdefault(s, "round 1 confirmation")
    return ex


def derive():
    ex = excluded()
    rng = random.Random(MASTER)
    kept, skipped, draws = [], [], 0
    while len(kept) < N_SEEDS:
        s = rng.randrange(1, 2 ** 31)
        draws += 1
        if s in ex or s in kept:
            skipped.append([s, ex.get(s, "repeat")])
            continue
        kept.append(s)
    orders = {}
    for s in kept:
        o = list(range(N_TEST))
        random.Random(s).shuffle(o)
        orders[str(s)] = o
    return kept, orders, ex, skipped, draws


def texts(written):
    kept, orders, ex, skipped, draws = derive()
    assert len(set(kept)) == N_SEEDS and not set(kept) & set(ex)
    for s in kept:
        assert sorted(orders[str(s)]) == list(range(N_TEST))
    seeds_obj = {
        "what": "PREREG-R2's 10 confirmation seeds (DEV-PROTOCOL-R2 section 3), one list for every model, so runs pair "
                "by seed; none a development seed",
        "written": written,
        "writtenNote": "date -u read in the command that wrote this file (D9)",
        "master_seed": MASTER,
        "rule": RULE,
        "draws": draws,
        "skipped": skipped,
        "excluded_count": len(ex),
        "excluded_sources": SOURCES,
        "excluded_other": {str(k): v for k, v in sorted(OTHER_EXCLUDED.items())},
        "seeds": kept,
        "use": "each seed s: torch.manual_seed(s) before the network is built and torch.Generator().manual_seed(s) for "
               "the minibatch order (pilot/train.py); random.Random(s) for the verification order (order-confirm.json)",
        "writer": "confirm/make_seeds.py",
    }
    order_lines = ['{',
                   ' "what": "per confirmation seed, a permutation of the 10,000 Fashion-MNIST test indices (rows of '
                   't10k-images-idx3-ubyte, 0-based): the verification order of DEV-PROTOCOL-R2 section 3; indices '
                   'only, no test byte read",',
                   ' "written": %s,' % json.dumps(written),
                   ' "master_seed": %d,' % MASTER,
                   ' "rule": %s,' % json.dumps(ORDER_RULE),
                   ' "seeds": %s,' % json.dumps(kept),
                   ' "order": {']
    for i, s in enumerate(kept):
        order_lines.append('  "%d": %s%s' % (s, json.dumps(orders[str(s)], separators=(",", ":")),
                                             "," if i < len(kept) - 1 else ""))
    order_lines += [' }', '}']
    return json.dumps(seeds_obj, indent=1) + "\n", "\n".join(order_lines) + "\n"


def main():
    if sys.argv[1:] == ["--check"]:
        have_s = json.load(open(SEEDS_OUT))
        st, ot = texts(have_s["written"])
        ok = open(SEEDS_OUT).read() == st and open(ORDER_OUT).read() == ot
        print("seeds-confirm.json and order-confirm.json re-derive" if ok else "a file does NOT re-derive")
        sys.exit(0 if ok else 1)
    if len(sys.argv) != 3 or sys.argv[1] != "--written":
        sys.exit(__doc__)
    if os.path.exists(SEEDS_OUT) or os.path.exists(ORDER_OUT):
        sys.exit("refused: a seed file exists (D8: nothing is overwritten)")
    st, ot = texts(sys.argv[2])
    with open(SEEDS_OUT, "w") as f:
        f.write(st)
    with open(ORDER_OUT, "w") as f:
        f.write(ot)
    print(sha_file(SEEDS_OUT), "seeds-confirm.json")
    print(sha_file(ORDER_OUT), "order-confirm.json")
    print("seeds", json.loads(st)["seeds"])


if __name__ == "__main__":
    main()
