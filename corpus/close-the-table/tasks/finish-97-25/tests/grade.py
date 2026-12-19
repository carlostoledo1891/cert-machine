#!/usr/bin/env python3
"""Exact grader for Close the Table.

Usage:  python3 grade.py <n> <w> <target> <answer.json> [<given.json>]

The answer must be a JSON list of blocks. Each block is a list of exactly w
distinct integers in 0..n-1. The blocks must be different sets, and any two
of them may share at most one integer. The answer passes when it holds at least <target> blocks and every
rule holds for every block and every pair. One broken rule fails the whole
answer; nothing is repaired or ignored.

For a completion task the optional <given.json> lists blocks that the answer
must contain (as sets; order is free).

There is no answer key, no tolerance and no model in the loop: the verdict is
a function of the answer file alone. Standard library only.

Prints one JSON object and exits 0 on pass, 1 on fail, 2 on a usage error.
"""
import json
import os
import stat
import sys

MAX_BYTES = 2000000


def fail(reason, size=0):
    return {"pass": False, "reward": 0.0, "size": size, "reason": reason}


def small_int(text):
    # No valid entry has more than a few digits; refusing long ones keeps
    # parsing linear in the file size.
    if len(text) > 6:
        raise ValueError("integer too long")
    return int(text)


def grade(n, w, target, path, given=None):
    try:
        # Open without following a link and without blocking on a pipe, then
        # judge the object that was actually opened.
        fd = os.open(path, os.O_RDONLY | os.O_NONBLOCK | getattr(os, "O_NOFOLLOW", 0))
        with os.fdopen(fd, "rb") as fh:
            info = os.fstat(fh.fileno())
            if not stat.S_ISREG(info.st_mode):
                return fail("answer is not a regular file")
            if info.st_size > MAX_BYTES:
                return fail("answer file larger than %d bytes" % MAX_BYTES)
            raw = fh.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            return fail("answer file larger than %d bytes" % MAX_BYTES)
        data = json.loads(raw.decode("utf-8"), parse_int=small_int)
    except (OSError, ValueError, RecursionError, MemoryError) as exc:
        return fail("answer is not readable JSON (%s)" % type(exc).__name__)
    if type(data) is not list:
        return fail("top level must be a list of blocks")
    # Each block uses C(w,2) of the C(n,2) point pairs and no pair twice, so a
    # longer list cannot be valid. This also bounds the pair loop below.
    limit = n if w == 1 else (n * (n - 1)) // (w * (w - 1))
    if len(data) > limit:
        return fail("%d blocks given, no valid family exceeds %d" % (len(data), limit))
    masks = []
    for i, block in enumerate(data):
        if type(block) is not list:
            return fail("block %d is not a list" % i)
        if len(block) != w:
            return fail("block %d has %d entries, need %d" % (i, len(block), w))
        mask = 0
        for x in block:
            if type(x) is not int:          # rejects true/false, 3.0, "3", null
                return fail("block %d holds a non-integer" % i)
            if x < 0 or x >= n:
                return fail("block %d holds %d, outside 0..%d" % (i, x, n - 1))
            bit = 1 << x
            if mask & bit:
                return fail("block %d repeats %d" % (i, x))
            mask |= bit
        masks.append(mask)
    if len(set(masks)) != len(masks):
        return fail("the same block appears twice")
    # Two blocks share two or more points exactly when some pair of points
    # lies in both. Record the block that owns each pair; a second owner fails.
    owner = {}
    for i, block in enumerate(data):
        pts = sorted(block)
        for a in range(w):
            for b in range(a + 1, w):
                key = pts[a] * n + pts[b]
                if key in owner:
                    z = masks[i] & masks[owner[key]]
                    return fail("blocks %d and %d share %d points"
                                % (owner[key], i, bin(z).count("1")))
                owner[key] = i
    if given is not None:
        have = set(masks)
        for i, block in enumerate(given):
            mask = 0
            for x in block:
                mask |= 1 << x
            if mask not in have:
                return fail("given block %d is missing from the answer" % i)
    size = len(masks)
    if size < target:
        return fail("valid family of %d blocks, need %d" % (size, target), size)
    return {"pass": True, "reward": 1.0, "size": size,
            "reason": "%d blocks, %d pairs checked" % (size, size * (size - 1) // 2)}


def main(argv):
    try:
        n, w, target = int(argv[1]), int(argv[2]), int(argv[3])
        path = argv[4]
        if not (1 <= w <= n <= 4096 and target >= 1):
            raise ValueError
    except (IndexError, ValueError):
        sys.stderr.write(__doc__)
        return 2
    given = None
    if len(argv) > 5:
        with open(argv[5]) as fh:
            given = json.load(fh)
    out = grade(n, w, target, path, given)
    sys.stdout.write(json.dumps(out, sort_keys=True) + "\n")
    return 0 if out["pass"] else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
