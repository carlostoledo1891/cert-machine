#!/usr/bin/env python3
"""Decider A of the Petersen-graph lane (pilot 2 of cert-machine 2.0).

Written in the main session after the seal of corpus/petersen-ramsey/preregistration.json (registered
2026-12-08T21:03:46Z), from that file and the paper; decider B is written apart, by another author, and this file is
not shown to it. Python standard library only. It reads no file: every graph is built from the statement of the
pre-registration, and one JSON object is printed on stdout in the format it fixes (outputFormat).

The embedding search places P along a structural order: the outer 5-cycle 0-1-2-3-4 as a directed walk, then the
inner pentagram as the 5-cycle 5-7-9-6-8 hung on its spokes. A vertex of P is placed on every vertex of G that is
adjacent to the images of all its earlier neighbours in that order and is not used yet; every injective
edge-preserving map is reached exactly once, so the count is exact. Nothing is divided out and no vertex is fixed.
At the last position the number of candidates is added at once (each candidate completes one map).

The isomorphism S -> Sbar is a backtracking search over maps of 1..21 that keeps, at every step, adjacency in S equal
to adjacency in Sbar on every pair placed so far, and only maps a vertex to one with the same degree and the same
number of triangles through it (both are kept by any isomorphism, so nothing is lost). It stops at the first complete
map, which is then checked on all 210 pairs; when the search ends without one, the graphs are not isomorphic.
"""
import hashlib
import json
import platform
import sys
import time

T0 = time.perf_counter()

# ── P, labelled as the pre-registration fixes it ────────────────────────────────────────────────────────────────
P_VERTICES = list(range(10))
P_EDGES = ([(i, (i + 1) % 5) for i in range(5)]
           + [(i, i + 5) for i in range(5)]
           + [(5 + i, 5 + (i + 2) % 5) for i in range(5)])
ORDER = [0, 1, 2, 3, 4, 5, 7, 9, 6, 8]      # the outer cycle, then the pentagram walked as 5-7-9-6-8


def norm(u, v):
    return (u, v) if u < v else (v, u)


def graph(vertices, edges):
    """A graph: its vertices (a list) and its edges (a set of pairs (u, v) with u < v, no loops)."""
    E = set()
    for (u, v) in edges:
        if u == v:
            raise ValueError('a loop')
        E.add(norm(u, v))
    return {'V': list(vertices), 'E': E}


def sachs21():
    """S: vertices 1..21; i ~ j for distinct i, j <= 20 when i + j = 0 or 1 (mod 4); 21 ~ every even i <= 20."""
    E = [(i, j) for i in range(1, 21) for j in range(i + 1, 21) if (i + j) % 4 in (0, 1)]
    E += [(i, 21) for i in range(1, 21) if i % 2 == 0]
    return graph(range(1, 22), E)


def complement(G):
    V = G['V']
    return graph(V, [(V[a], V[b]) for a in range(len(V)) for b in range(a + 1, len(V))
                     if norm(V[a], V[b]) not in G['E']])


# ── embeddings of P ──────────────────────────────────────────────────────────────────────────────────────────────
def back_neighbours():
    """For each position of ORDER, the positions of its P-neighbours placed before it; every edge exactly once."""
    pos = {v: k for k, v in enumerate(ORDER)}
    back = [[] for _ in ORDER]
    for (a, b) in P_EDGES:
        later, earlier = (a, b) if pos[a] > pos[b] else (b, a)
        back[pos[later]].append(pos[earlier])
    assert sorted(ORDER) == P_VERTICES and sum(len(x) for x in back) == 15
    assert all(back[k] for k in range(1, 10)), 'every vertex after the first has an earlier neighbour'
    return back


BACK = back_neighbours()


def bits(m):
    while m:
        low = m & -m
        yield low.bit_length() - 1
        m ^= low


def embeddings(G):
    """(the exact number of embeddings of P into G, the first one found as [f(0), ..., f(9)] or None)."""
    V = G['V']
    n = len(V)
    idx = {v: k for k, v in enumerate(V)}
    adj = [0] * n
    for (u, v) in G['E']:
        adj[idx[u]] |= 1 << idx[v]
        adj[idx[v]] |= 1 << idx[u]
    full = (1 << n) - 1
    img = [0] * 10            # img[k]: the index in V of the image of ORDER[k]
    first = [None]
    total = [0]

    def place(k, used):
        cand = full & ~used
        for j in BACK[k]:
            cand &= adj[img[j]]
        if k == 9:
            if cand:
                if first[0] is None:
                    img[9] = (cand & -cand).bit_length() - 1
                    f = [None] * 10
                    for kk in range(10):
                        f[ORDER[kk]] = V[img[kk]]
                    first[0] = f
                total[0] += bin(cand).count('1')
            return
        for w in bits(cand):
            img[k] = w
            place(k + 1, used | (1 << w))

    for w in range(n):          # position 0 has no earlier neighbour: every vertex of G
        img[0] = w
        place(1, 1 << w)
    return total[0], first[0]


def check_embedding(G, f):
    """The witness checked apart from the search: ten distinct vertices of G, and each of P's 15 edges an edge."""
    if f is None or len(f) != 10 or len(set(f)) != 10 or any(x not in G['V'] for x in f):
        return False
    return all(norm(f[a], f[b]) in G['E'] for (a, b) in P_EDGES)


def count_block(G):
    m, f = embeddings(G)
    return {'embeddings': m, 'witness': f, 'witnessChecked': (check_embedding(G, f) if f is not None else None)}


# ── self-complementarity ─────────────────────────────────────────────────────────────────────────────────────────
def invariants(G):
    nb = {v: set() for v in G['V']}
    for (u, v) in G['E']:
        nb[u].add(v)
        nb[v].add(u)
    tri = {v: sum(1 for (a, b) in G['E'] if a in nb[v] and b in nb[v]) for v in G['V']}
    return nb, {v: (len(nb[v]), tri[v]) for v in G['V']}


def isomorphism(G, H):
    """(a map g with g(E(G)) = E(H) as a dict, or None; the number of nodes the search visited).
    A node is a partial map consistent on every pair placed so far; the empty map is the first node."""
    nbG, invG = invariants(G)
    nbH, invH = invariants(H)
    V = G['V']
    if sorted(invG.values()) != sorted(invH.values()):
        return None, 1
    order = sorted(V, key=lambda v: (sum(1 for w in H['V'] if invH[w] == invG[v]), v))
    g = {}
    taken = set()
    nodes = [0]

    def extend(k):
        nodes[0] += 1
        if k == len(order):
            return True
        v = order[k]
        for w in H['V']:
            if w in taken or invH[w] != invG[v]:
                continue
            if all((u in nbG[v]) == (g[u] in nbH[w]) for u in order[:k]):
                g[v] = w
                taken.add(w)
                if extend(k + 1):
                    return True
                del g[v]
                taken.discard(w)
        return False

    return (dict(g) if extend(0) else None), nodes[0]


def check_permutation(G, H, g):
    V = G['V']
    if g is None or sorted(g.keys()) != sorted(V) or sorted(g.values()) != sorted(H['V']):
        return False
    pairs = [(V[a], V[b]) for a in range(len(V)) for b in range(a + 1, len(V))]
    assert len(pairs) == len(V) * (len(V) - 1) // 2
    return all((norm(u, v) in G['E']) == (norm(g[u], g[v]) in H['E']) for (u, v) in pairs)


# ── the run ──────────────────────────────────────────────────────────────────────────────────────────────────────
def main():
    S = sachs21()
    Sbar = complement(S)
    deg = {v: 0 for v in S['V']}
    for (u, v) in S['E']:
        deg[u] += 1
        deg[v] += 1
    lines = ''.join('%d-%d\n' % e for e in sorted(S['E']))

    g, nodes = isomorphism(S, Sbar)
    checked = check_permutation(S, Sbar, g) if g is not None else None

    K10 = graph(range(1, 11), [(i, j) for i in range(1, 11) for j in range(i + 1, 11)])
    P = graph(P_VERTICES, P_EDGES)
    K10_11 = graph(range(1, 22), [(i, j) for i in range(1, 11) for j in range(11, 22)])
    planted = graph(S['V'], list(S['E']) + [(a + 1, b + 1) for (a, b) in P_EDGES])

    out = {
        'decider': 'A',
        'graph': {'n': len(S['V']), 'edges': len(S['E']),
                  'degrees': {'min': min(deg.values()), 'max': max(deg.values())},
                  'edgeListSha256': hashlib.sha256(lines.encode('ascii')).hexdigest()},
        'sachs': count_block(S),
        'complement': count_block(Sbar),
        'selfComplementary': {'isomorphic': g is not None,
                              'permutation': [g[v] for v in S['V']] if g is not None else None,
                              'permutationChecked': checked,
                              'searchNodes': nodes},
        'controls': {
            'K10': {'embeddings': embeddings(K10)[0]},
            'petersen': {'embeddings': embeddings(P)[0]},
            'K10_11': {'embeddings': embeddings(K10_11)[0]},
            'planted': count_block(planted),
        },
    }
    out['seconds'] = round(time.perf_counter() - T0, 3)
    out['python'] = platform.python_version()
    sys.stdout.write(json.dumps(out, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
