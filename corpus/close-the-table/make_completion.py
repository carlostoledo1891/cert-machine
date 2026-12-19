#!/usr/bin/env python3
"""Make a completion instance from a known code.

Usage: python3 make_completion.py <witness.json> <n> <keep> <seed> <out_given.json> <out_hidden.json>

Relabels the points with a seeded permutation, shuffles the blocks, writes the
first <keep> blocks (the part shown to the solver) and the full relabelled
code (the reference answer, never shown). Deterministic for a given seed.
"""
import hashlib
import json
import sys


def stream(seed):
    counter = 0
    while True:
        h = hashlib.sha256(("%s:%d" % (seed, counter)).encode()).digest()
        counter += 1
        for i in range(0, 32, 4):
            yield int.from_bytes(h[i:i + 4], "big")


def shuffle(items, rng):
    items = list(items)
    for i in range(len(items) - 1, 0, -1):
        # rejection sampling: unbiased index in 0..i
        bound = (1 << 32) - ((1 << 32) % (i + 1))
        while True:
            r = next(rng)
            if r < bound:
                break
        j = r % (i + 1)
        items[i], items[j] = items[j], items[i]
    return items


def main(a):
    blocks = json.load(open(a[1]))
    n, keep, seed = int(a[2]), int(a[3]), a[4]
    rng = stream(seed)
    perm = shuffle(range(n), rng)
    relabelled = [sorted(perm[x] for x in b) for b in blocks]
    relabelled = shuffle(relabelled, rng)
    json.dump(relabelled[:keep], open(a[5], "w"))
    json.dump(relabelled, open(a[6], "w"))


if __name__ == "__main__":
    main(sys.argv)
