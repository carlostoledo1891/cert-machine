"""The Boolean tasks of the pilot (DEV-PROTOCOL.md section 4; PROGRAM.md 7.2), as generators.

Row i of an n-bit task is the input x with x_k = (i >> (k-1)) & 1 for k = 1..n (x1 is the lowest bit), read as 0/1.
"""


def bits(i, n):
    return [(i >> k) & 1 for k in range(n)]


def parity(x):
    return sum(x) % 2


def majority(x):
    return 1 if 2 * sum(x) > len(x) else 0


def mux6(x):
    # selectors x1 (high) and x2 (low) pick one of the data bits x3..x6
    a = 2 * x[0] + x[1]
    return x[2 + a]


def mixed8(x):
    x1, x2, x3, x4, x5, x6, x7, x8 = x
    return ((x1 ^ x2) & (x3 | x4)) ^ ((x5 & x6) | (x7 & x8))


TASKS = {
    # name: (n, function, regime)   F = fit on every row, P = 50/25/25 partition, T = timing probe (fit on every row)
    "xor": (2, parity, "F"),
    "parity4": (4, parity, "F"),
    "majority5": (5, majority, "F"),
    "parity8": (8, parity, "P"),
    "mux6": (6, mux6, "P"),
    "mixed8": (8, mixed8, "P"),
    "parity12": (12, parity, "T"),
}
PILOT_TASKS = ["xor", "parity4", "majority5", "parity8", "mux6", "mixed8"]


def table(name):
    n, f, _ = TASKS[name]
    X = [bits(i, n) for i in range(2 ** n)]
    y = [f(x) for x in X]
    return X, y
