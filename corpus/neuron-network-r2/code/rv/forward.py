"""A's exact forward evaluator (CERT-FORMAT.md section 3), level by level over flint fmpq_mat. No float anywhere."""

from flint import fmpq_mat

from qnum import ZERO
from units import act_value


def forward(net, y):
    """y: list of n fmpq. Returns the list of the m unit outputs h_k (fmpq)."""
    ym = fmpq_mat(net.n, 1, list(y))
    h = [ZERO] * net.m
    for L in net.levels:
        hm = fmpq_mat(net.m, 1, h)
        t = L.A * ym + L.V * hm + L.c
        tv = t.entries()
        for pos, k in enumerate(L.idx):
            h[k] = act_value(net.units[k].act, tv[pos])
    return h


def correct(net, h, label):
    """The classification rule of CERT-FORMAT.md section 3 (a tie, or a logit of exactly 0, is wrong)."""
    if net.kind == "circuit":
        return h[net.out_units[0]] == label
    if net.kind == "logit":
        z = h[net.out_units[0]]
        return z > 0 if label == 1 else z < 0
    zc = h[net.out_units[label]]
    return all(zc > h[k] for j, k in enumerate(net.out_units) if j != label)


def is_correct(net, y, label):
    return correct(net, forward(net, y), label)
