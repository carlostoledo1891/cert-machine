# TRUNCATION: the derived exports side A's match classifier queries (exact definitions, for checker B)

**Written** 2026-12-11T04:54:49Z (date -u read in the command that wrote this file, D9) by the Claude agent (model opus) that
writes side A (match_a.py, side_a_lib.py). After CALIB-MATCH.md; before any trained circuit was queried. B may
re-derive every derived export below byte for byte from its parent export and compare the sha256 that the match
certificates name; nothing below needs A's code.

PREREG-CIRC step 3 asks "gate k equals that value on the whole ball" as a query of the shared verifier "with gate k as
the output". A query (CERT-FORMAT section 4) is about the output of an export, so side A writes a new export per gate.

## 0. Common rules

- The parent is the trained circuit's `export.json` (bytes P, sha256 `H = sha256(P)` in lowercase hex). It is a
  `gate-network/1` export whose every unit is `G` and whose output is `{"kind": "circuit"}`. Units are 0-based; the
  protocol's gate `k` is unit `k − 1`.
- A derived export is the UTF-8 (pure ASCII) bytes of
  `json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=True) + "\n"` (Python 3), that is: keys of every
  object in ascending code-point order, no whitespace anywhere, one final line feed. Integers as decimal integers;
  every rational as its canonical string (CERT-FORMAT section 1).
- The parent's own `meta` is dropped; the derived export carries its own `meta` string, below.
- A unit object is `{"a": A, "act": "G", "c": C, "v": V}` with `A`, `C`, `V` exactly as in the parent (same index
  integers, same rational strings, same order), unless a section below says otherwise.

## 1. The truncation to unit k (every arm; `0 ≤ k ≤ m − 1`)

```
{"format": "gate-network/1",
 "meta": "PREREG-CIRC side A truncation: units 0..<k> of export sha256 <H>, output unit <k>",
 "n": <the parent's n>,
 "output": {"kind": "circuit"},
 "units": [<the parent's units 0, 1, ..., k, in order>]}
```

`<k>` is written in decimal (both places), `<H>` is the 64 lowercase hex digits. Units 0..k only read raw inputs and
units of smaller index, so the list is a valid export whose output is unit k: its value at every y is the parent's
`h_k(y)`. For k = m − 1 the units are the parent's whole list (the export differs from the parent only in `meta`).

The **match query** for gate k at vertex b and radius r is the rv-query/1 object
`{"format": "rv-query/1", "id": "<fit_id>|trunc-k=<k>|r=<r>|b=<bits>", "network_sha256": <sha256 of the truncation>,
"x": [b_0, ..., b_{n−1}] as "0"/"1", "eps": <r>, "clip": false, "label": f_k(b)}`, where `<bits>` is `b_0 b_1 …` as
a string of 0 and 1, and `f_k(b) ∈ {0, 1}` is unit k's exact value at the vertex b (the parent's exact forward at y = b).
CERTIFIED means: unit k equals `f_k(b)` at every point of the closed unclipped ball of radius r around b.

## 2. The one-gate section of XOR-2 (n = 2, m = 2 only; v ∈ {0, 1})

Let the parent's unit 1 be `{"a": A1, "act": "G", "c": C1, "v": V1}`, and `w` the rational of the pair `[0, w]` in V1
(`w = 0` if V1 lists no unit 0; V1 can list nothing else). Then

```
{"format": "gate-network/1",
 "meta": "PREREG-CIRC side A one-gate section: unit 1 of export sha256 <H> with unit 0 held at <v>, output unit 0",
 "n": 2,
 "output": {"kind": "circuit"},
 "units": [{"a": A1, "act": "G", "c": <canonical string of C1 + w·v>, "v": []}]}
```

Its value at y is unit 1's value with `h_0` replaced by the constant v. The **one-gate query** at vertex b is
`{"format": "rv-query/1", "id": "<fit_id>|onegate-v=<v>|r=<r>|b=<bits>", "network_sha256": <its sha256>, "x": b,
"eps": <r>, "clip": false, "label": b_0 xor b_1}`. The class ONE-GATE (asked only at r < 1/4, after MATCH failed) holds
iff, for v = 0 or for v = 1 (tried in that order), all four one-gate queries are CERTIFIED. Then on every ball the
trained circuit's output and the section's output both equal XOR, so gate 1 can be held at the constant v without
changing any output on the balls.

## 3. How side A reads the candidate (step 2), so that B can recompute the class

- `f_k` is the tuple of unit k's values at the vertices in lexicographic order of `(b_0, …, b_{n−1})`.
- `f` is GF(2)-affine iff `f(b) = c ⊕ ⊕_{j∈S} b_j` at every vertex, with `c = f(0…0)` and
  `S = {j : f(e_j) ≠ c}`.
- XOR-2: candidate iff `f_0` is affine with `|S| = 1`: `i = S`'s element, sign − iff `c = 1`. Queries: the truncation
  to unit 0 at the four vertices, in order, stopping at the first REFUTED. MATCH iff all four are CERTIFIED.
- PAR-L, CHAIN-L: candidate iff every `f_k` is affine with `|S_k| = k + 1` and `S_{k−1} ⊂ S_k` (`S_{−1} = ∅`);
  `π(k)` = the element of `S_k \ S_{k−1}`, sign − iff `c_k = 1`. Queries: k = 0, 1, …, m − 1, and for each k the 2^n
  vertices in order, stopping at the first REFUTED. MATCH iff every query is CERTIFIED.
- The classes, first that holds: MATCH; ONE-GATE (XOR-2 at r < 1/4 only); OTHER ("robust, other structure", with
  every `f_k`); UNDECIDED (resources) when a capped query (REFUSED, resources) leaves the class open. Each class
  stands only if B accepts every certificate it rests on (NO-CLAIM for a capped one); else REFUSED (control).
- The class is decided only for a circuit whose standing at the radius is CERTIFIED; side A's radius is the cell's.
