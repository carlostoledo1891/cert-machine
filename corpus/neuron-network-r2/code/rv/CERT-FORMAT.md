# CERT-FORMAT: the export, the query and the certificate of verifier A (version rv-cert/1)

**Written** 2026-12-11T03:30:46Z (date -u read in the command that wrote this line, D9), before any line of verifier A's
decision code, by the Claude agent (model opus) that writes verifier A. It implements DEV-PROTOCOL-R2.md (sealed at
commit 4eeb7f59) sections 2 and 4.

**Who reads it.** Checker B (protocol 4.4) is written from protocol sections 2 and 4, PREREG-2.md, PREREG-5.md and this
file alone. Everything B must recompute is defined here, down to the order and the scaling of every row, so that B
never needs A's code. Where this file and the protocol differ, the protocol wins and the difference is a bug of this
file, to be reported.

**What B takes from A** (protocol 4.4): the tree's shape (which unit is split, which child takes which case), the
multipliers, the witnesses, and the root bounds (which B recomputes and compares, red control 4). **What B recomputes**:
every bound, every state set, every row, every forward value.

Contents: 1 numbers · 2 hashing · 3 the export (network) · 4 the query and the box · 5 the two classes · 6 the
certificate envelope · 7 WV-A certificates (G, S) · 8 RV-A certificates (RELU, HAT) · 9 witnesses · 10 bundles ·
11 what B returns · 12 worked examples.

## 1. Numbers

Every number is an exact rational written as a JSON **string**: `"p"` or `"p/q"`, where p is a decimal integer with an
optional leading `-`, q is a decimal integer ≥ 2, and gcd(|p|, q) = 1 (lowest terms; zero is `"0"`). No spaces, no
`+`, no exponent, no decimal point. A writes only this canonical form; B rejects any other form.

Integers that are indices or counts (unit numbers, case numbers, row numbers, labels) are JSON integers.

## 2. Hashing

An export is a UTF-8 JSON text E. Its hash is the lowercase hex sha256 of the bytes of E, exactly as stored:
- in **file form**, E is the whole file, byte for byte;
- in **bundle form** (section 10), E is the UTF-8 encoding of the JSON string `export_text`.

B never re-serializes an export to hash it. A query and a certificate name the export by this hash
(`network_sha256`). B hashes the export it was given and rejects the certificate if the hash differs from the
certificate's `network_sha256` or from the query's (red control 9).

## 3. The export: a gate network (protocol 4.1)

```json
{
  "format": "gate-network/1",
  "n": 2,
  "units": [
    {"act": "G", "a": [[0, "1"]], "v": [], "c": "-1/2"},
    {"act": "G", "a": [[1, "1"]], "v": [[0, "1"]], "c": "-1/2"}
  ],
  "output": {"kind": "circuit"}
}
```

- `n` ≥ 1: the number of inputs `y_0 .. y_{n−1}` (0-based here; the protocol's `y₁` is `y_0`).
- `units`: the list of units `0 .. m−1` (m ≥ 1), in topological order. Unit k has:
  - `act` ∈ {`"G"`, `"S"`, `"RELU"`, `"HAT"`, `"LINEAR"`};
  - `a`: the raw-input weights, a list of pairs `[i, w]` with i an input index, **strictly increasing**, `0 ≤ i < n`,
    and w a **nonzero** rational; inputs not listed have weight 0;
  - `v`: the unit weights, a list of pairs `[j, w]`, j strictly increasing, `0 ≤ j < k`, w nonzero;
  - `c`: the bias, a rational.
  Other keys in a unit are an error. Unit k **reads** unit j iff j is listed in k's `v`.
- The preactivation of unit k is `t_k = Σ_{[i,w] in a} w·y_i + Σ_{[j,w] in v} w·h_j + c`, and its output is
  `h_k = act(t_k)`:
  - `G(t) = 1 if 0 < t ≤ 1, else 0`;
  - `S(t) = 1 if t > 0, else 0`;
  - `RELU(t) = max(0, t)`;
  - `HAT(t) = φ(t) = max(0, min(2t, 2 − 2t))`;
  - `LINEAR(t) = t`.
- `output`, one of:
  - `{"kind": "circuit"}`: the output is `h_{m−1}`, and unit m−1 must be G or S. The class is `h_{m−1}` (0 or 1).
    Labels are 0 or 1. Correct iff `h_{m−1} = label`.
  - `{"kind": "logit", "unit": k}`: one logit `h_k`. Labels are 0 or 1. Correct iff (label = 1 and `h_k > 0`) or
    (label = 0 and `h_k < 0`); `h_k = 0` is wrong for both labels.
  - `{"kind": "logits", "units": [k_0, .., k_{C−1}]}`: C ≥ 2 distinct units. Labels are `0 .. C−1`. Correct iff
    `h_{k_label} > h_{k_j}` for every `j ≠ label`; a tie is wrong.
- Other top-level keys are allowed only under `"meta"` (free text, ignored by both A and B).

The **exact forward** of a point y is the computation above in exact rational arithmetic, unit by unit in index order.

## 4. The query and the box

```json
{"format": "rv-query/1", "id": "K3-r1/4-v1,0", "network_sha256": "<hex>",
 "x": ["1", "0"], "eps": "1/4", "clip": false, "label": 1}
```

- `x`: n rationals, the centre. `eps` ≥ 0. `label`: an integer valid for the output kind (section 3).
- `clip` false (K1 to K9, goal 2): the box is `lo_i = x_i − eps`, `hi_i = x_i + eps`.
- `clip` true (the primary, half of K10): every `x_i` must satisfy `0 ≤ x_i ≤ 1`, and the box is
  `lo_i = max(x_i − eps, 0)`, `hi_i = min(x_i + eps, 1)`.
- The ball of the query is the box `B = Π_i [lo_i, hi_i]` (closed). The query asks: is every y in B classified as
  `label`? (protocol `ROB(N, x, ε, c)`.)

## 5. The two classes, and which verifier

Every unit is **nonlinear** (G, S, RELU, HAT) or LINEAR.

- **WV class** (verifier WV-A, section 7): every unit is G, S or LINEAR; every LINEAR unit has an **empty `a`** (it
  reads no raw input); at least one unit is G or S. Output kind circuit, logit or logits.
- **RV class** (verifier RV-A, section 8): every unit is RELU, HAT or LINEAR; at least one unit is RELU or HAT. Output
  kind logit or logits (not circuit).
- A network in neither class is not verified (A raises an error; no certificate). A network that mixes G or S with
  RELU or HAT is in neither class.

**Nonlinear support.** For a unit k, `supp(k)` is the set of nonlinear units j < k such that k reads j, or k reads a
LINEAR unit l with j ∈ supp(l). (Structural: weights are not inspected beyond being listed.)

## 6. The certificate envelope

```json
{
  "format": "rv-cert/1",
  "verifier": "WV-A",
  "network_sha256": "<hex>",
  "query": { ...the query object, field for field... },
  "verdict": "CERTIFIED",
  "refusal": null,
  "witness": null,
  "root_bounds": [["-1", "0"], ...],
  "nodes": [ ... ],
  "stats": { ... }
}
```

- `verifier`: `"WV-A"` or `"RV-A"`; B checks it names the class of the network (section 5).
- `query`: a copy of the query; B checks it equals the query it was given in every field.
- `verdict` ∈ {`CERTIFIED`, `REFUTED`, `REFUSED`} (I1's words).
  - CERTIFIED: `witness` null; `root_bounds` and `nodes` present (sections 7, 8).
  - REFUTED: `witness` is a list of n rationals (section 9); `root_bounds` and `nodes` are null.
  - REFUSED: `refusal` is `{"kind": "resources" | "control", "reason": "<text>"}`; no claim is made; B reports
    NO-CLAIM (section 11).
- `stats`: descriptive only (nodes, LPs, pivots, depth, CPU nanoseconds, caps). B ignores it.

### 6.1 The node list (CERTIFIED only)

`nodes` is a list in depth-first preorder; `nodes[0]` is the root. Node i is an object:

| key | value |
|---|---|
| `id` | i (its position) |
| `parent` | null for the root; else the parent's id, which is < i |
| `case` | null for the root; else the case number (WV) or piece number (RV) this child takes for its parent's split unit |
| `kind` | `"branch"`, `"covered"` or `"infeasible"` |
| `unit` | branch only: the split unit k |
| `children` | branch only: the children's ids, listed in increasing case order |
| `motzkin` | WV infeasible only: section 7.6 |
| `farkas` | RV infeasible only: section 8.7 |
| `duals` | RV covered only: section 8.6 |

Tree rules B checks: ids are 0..len−1 in order; every non-root node appears in exactly one `children` list, that of its
`parent`, and its `case` is the case that position stands for; a branch has ≥ 1 child; leaves (covered, infeasible)
have no `unit` and no `children`.

**Splits of a node.** The split list of node i is the list of `(unit, case)` pairs along the path from the root to i:
for each ancestor branch node (root first) the pair (its `unit`, the `case` of the child on the path). A unit appears at
most once in a split list (B checks: the split unit of a branch is undecided at that node, hence not already split).

**Sparse multipliers.** A multiplier vector is written `[[r, "value"], ...]` with row numbers r strictly increasing and
values nonzero; rows not listed have multiplier 0.

**Soundness of the tree.** If every internal node's children cover its region (coverage checks) and every leaf is
covered or proved empty, every point of the box is correct: CERTIFIED.

## 7. WV-A certificates (G, S; protocol 4.2)

### 7.1 Cases and values

| act | case 0 | case 1 | case 2 |
|---|---|---|---|
| G | `t ≤ 0`, value 0 | `0 < t ≤ 1`, value 1 | `t > 1`, value 0 |
| S | `t ≤ 0`, value 0 | `t > 0`, value 1 | — |

### 7.2 The bit expansion

For every unit k define, once for the network, an affine form over the raw inputs and the outputs of the nonlinear
(G, S) units:
- For a LINEAR unit l (whose `a` is empty): `X_l = Σ_{[j,w] in v_l} w·X_j + c_l`, where `X_j` is the variable `h_j` if j
  is G or S and the form `X_j` if j is LINEAR.
- For a G or S unit k: `X_k` is the variable `h_k`; its preactivation's form is
  `E_k = Σ_{[i,w] in a_k} w·y_i + Σ_{[j,w] in v_k} w·X_j + c_k`.

After collecting terms, `E_k = α_k·y + Σ_g β_kg h_g + γ_k` (g ranges over G/S units < k; a coefficient may be 0 by
cancellation). `X_l = Σ_g β_lg h_g + γ_l` for a LINEAR l.

### 7.3 State sets at a node (protocol 4.2 steps 2 and 3)

At a node with split list P, for every unit in index order:
- **G or S unit k split in P with case κ:** its state set is `{κ}`.
- **G or S unit k not split:** with the value intervals `[vl_g, vu_g]` already fixed for every G/S unit g < k, the range
  of `E_k` is
  `L_k = γ_k + Σ_i min(α_ki·lo_i, α_ki·hi_i) + Σ_g min(β_kg·vl_g, β_kg·vu_g)`, and `U_k` the same with max.
  Its state set is the set of cases the closed interval `[L_k, U_k]` meets:
  - G: case 0 iff `L_k ≤ 0`; case 1 iff `L_k ≤ 1` and `U_k > 0`; case 2 iff `U_k > 1`.
  - S: case 0 iff `L_k ≤ 0`; case 1 iff `U_k > 0`.
- The **value interval** of a G/S unit is `[min V, max V]` over the values V of the cases in its state set (so `[0, 0]`,
  `[1, 1]` or `[0, 1]`).
- A G/S unit is **decided** iff its state set has one case; its value is that case's value.
- A LINEAR unit l is decided iff every g in supp(l) is decided. (Its range, when needed, is
  `γ_l + Σ_g min/max(β_lg·[vl_g, vu_g])`.)

**Root bounds.** `root_bounds[k] = [L_k, U_k]` at the root (P empty) for a G/S unit, and the range of `X_l` for a LINEAR
unit l, as strings. B recomputes them and rejects on any difference (red control 4).

### 7.4 Frontier and coverage (B checks at every branch node)

- A G/S unit k is a **frontier** unit at a node iff it is not decided there and every g in supp(k) is decided there.
  (A always splits the frontier unit of smallest index, protocol 4.2 step 5; B checks only that the split unit is a
  frontier unit.)
- At a branch node splitting unit k, the children's cases, in increasing order, must be **exactly** k's state set at
  that node (computed by 7.3). The cases not in the state set are excluded by the sound interval rule; the listed cases
  cover every real value of `t_k`, so the children cover the node's region.

### 7.5 The rows of a split

Let `(k, κ)` be a split made at node p (the branch node that splits k; k is a frontier unit there). On p's region, every
g in supp(k) is decided at p, with value `val_g`, so `t_k = α_k·y + C_k` with `C_k = γ_k + Σ_g β_kg·val_g` (values at
node p; they do not change below p). The split contributes these rows over y, in this order:

| unit, case | rows (in order) |
|---|---|
| G, 0 (`t ≤ 0`) | `α_k·y ≤ −C_k` |
| G, 1 (`0 < t ≤ 1`) | `−α_k·y < C_k` (strict), then `α_k·y ≤ 1 − C_k` |
| G, 2 (`t > 1`) | `−α_k·y < C_k − 1` (strict) |
| S, 0 (`t ≤ 0`) | `α_k·y ≤ −C_k` |
| S, 1 (`t > 0`) | `−α_k·y < C_k` (strict) |

The **row list of a node** is the concatenation, over its split list in path order (root first), of each split's rows.
Rows are numbered 0, 1, ... in that order. A row is `g·y ≤ b` (non-strict) or `g·y < b` (strict), with g a vector over
y and b a rational, exactly as in the table (no rescaling).

The **region** of a node is `B ∩ {y : every row holds}`.

### 7.6 Infeasible WV leaf: the Motzkin certificate

`"motzkin": {"mult": [[r, "λ_r"], ...]}` over the node's row list. B checks:
1. every `λ_r ≥ 0` (r a valid row number);
2. let `g = Σ_r λ_r·g_r` (a vector over y), `R = Σ_r λ_r·b_r`, `M = Σ_i min(g_i·lo_i, g_i·hi_i)` (the minimum of g·y
   over the box), and `σ = Σ over strict rows r of λ_r`;
3. accept iff `M > R`, or (`M ≥ R` and `σ > 0`).

Why it proves the region empty: for y in the region, `g·y ≤ R`, strictly if σ > 0; and `g·y ≥ M` on the box.

### 7.7 Covered WV leaf

A covered node carries no data. B computes the state sets at the node (7.3) and the output check below, which must
say **covered**:
- circuit: the output unit's value interval is `[label, label]`.
- logit (unit k): the range `[L, U]` of `X_k` (for G/S k, `X_k = h_k`, range its value interval; for LINEAR k, by 7.3)
  satisfies `L > 0` if label = 1, `U < 0` if label = 0.
- logits: for every `j ≠ label`, the form `D_j = X_{k_label} − X_{k_j}` (terms collected over the h_g) has
  `min D_j = γ + Σ_g min(β_g·vl_g, β_g·vu_g) > 0`.

The check reads the box only through the state sets (no split row is used): it is the protocol's "interval over the
free bits". (A also uses "all wrong" — the same quantities with every completion wrong — to look for a witness; B never
needs it.)

### 7.8 What a WV-A CERTIFIED certificate proves

The root's region is B. Coverage at every branch, a Motzkin certificate at every infeasible leaf, and the output check
at every covered leaf prove that every y in B is classified `label`.

## 8. RV-A certificates (RELU, HAT; protocol 4.3)

### 8.1 Pieces

| act | piece 0 | piece 1 | piece 2 | piece 3 |
|---|---|---|---|---|
| RELU | `t ≤ 0`, h = 0 | `t ≥ 0`, h = t | — | — |
| HAT | `t ≤ 0`, h = 0 | `0 ≤ t ≤ 1/2`, h = 2t | `1/2 ≤ t ≤ 1`, h = 2 − 2t | `t ≥ 1`, h = 0 |

Pieces are closed; on a shared endpoint both formulas agree.

### 8.2 Interval propagation at a node

At a node with split list P, for every unit k in index order, with `[hl_j, hu_j]` already fixed for j < k:
- `L_k = c_k + Σ_{[i,w] in a_k} min(w·lo_i, w·hi_i) + Σ_{[j,w] in v_k} min(w·hl_j, w·hu_j)`; `U_k` the same with max.
- **Status** of k:
  - LINEAR: always *linear*; `[hl_k, hu_k] = [L_k, U_k]`.
  - split in P with piece p: *fixed, piece p*.
  - RELU not split: *fixed, piece 1* if `L_k ≥ 0`; else *fixed, piece 0* if `U_k ≤ 0`; else *undecided*.
  - HAT not split: *fixed* with the first piece p in the order 0, 1, 2, 3 whose closed interval contains `[L_k, U_k]`
    (piece 0: `U_k ≤ 0`; 1: `L_k ≥ 0` and `U_k ≤ 1/2`; 2: `L_k ≥ 1/2` and `U_k ≤ 1`; 3: `L_k ≥ 1`); else *undecided*.
- **Output range** `[hl_k, hu_k]`:
  - fixed, piece p, with piece interval `[pl, pu]` (±∞ allowed): `[L', U'] = [max(L_k, pl), min(U_k, pu)]` (B rejects
    if `L' > U'`); then the range of the piece's affine h over `[L', U']`: RELU p0, HAT p0, HAT p3: `[0, 0]`; RELU p1:
    `[L', U']`; HAT p1: `[2L', 2U']`; HAT p2: `[2 − 2U', 2 − 2L']`.
  - undecided RELU: `[0, U_k]`.
  - undecided HAT: `[min(φ(L_k), φ(U_k)), φ(min(max(1/2, L_k), U_k))]`.
- A unit is **decided** iff it is fixed, or it is LINEAR and every unit in supp(k) is decided.

**Root bounds.** `root_bounds[k] = [L_k, U_k]` at the root, for every unit. B recomputes and rejects any difference.

### 8.3 Frontier and coverage (B checks at every branch node)

- A RELU or HAT unit k is a **frontier** unit at a node iff it is undecided there and every unit in supp(k) is decided
  there. (A splits the frontier unit of smallest index.)
- The children's pieces, in increasing order, must be **exactly** the pieces whose closed interval meets `[L_k, U_k]`
  at that node: RELU piece 0 iff `L_k ≤ 0`, piece 1 iff `U_k ≥ 0`; HAT piece 0 iff `L_k ≤ 0`, piece 1 iff
  `L_k ≤ 1/2` and `U_k ≥ 0`, piece 2 iff `L_k ≤ 1` and `U_k ≥ 1/2`, piece 3 iff `U_k ≥ 1`.

### 8.4 The LP of a node: variables and rows

**Variables**, numbered: `y_i` is variable i (0 ≤ i < n); `t_k` is variable `n + 2k`; `h_k` is variable `n + 2k + 1`.
The y variables are bounded by the box; the t and h variables are free.

**Rows.** Every row is `g·z = b` (equality) or `g·z ≤ b` (inequality), with the coefficients exactly as written here.
For each unit k = 0, 1, ..., m−1, in this order, the rows of k are:

1. **D_k** (equality): `t_k − Σ_{[i,w] in a_k} w·y_i − Σ_{[j,w] in v_k} w·h_j = c_k`.
2. then, by the status of k at the node (8.2):

| status | rows, in order |
|---|---|
| LINEAR | `h_k − t_k = 0` (eq) |
| RELU fixed p0 | `t_k ≤ 0`; `h_k = 0` (eq) |
| RELU fixed p1 | `−t_k ≤ 0`; `h_k − t_k = 0` (eq) |
| HAT fixed p0 | `t_k ≤ 0`; `h_k = 0` (eq) |
| HAT fixed p1 | `−t_k ≤ 0`; `t_k ≤ 1/2`; `h_k − 2t_k = 0` (eq) |
| HAT fixed p2 | `−t_k ≤ −1/2`; `t_k ≤ 1`; `h_k + 2t_k = 2` (eq) |
| HAT fixed p3 | `−t_k ≤ −1`; `h_k = 0` (eq) |
| RELU undecided (`L < 0 < U`) | `−h_k ≤ 0`; `t_k − h_k ≤ 0`; `h_k − s·t_k ≤ −s·L` with `s = U/(U − L)` |
| HAT undecided | see below |

HAT undecided, with `[L, U] = [L_k, U_k]` (then `U > 0`, `L < 1` and `L < U`), rows in this order:
1. `−h_k ≤ 0`;
2. `h_k ≤ 1`;
3. if `L ≥ 0`: `h_k − 2t_k ≤ 0`; otherwise (`L < 0 < U`): `h_k − s₁·t_k ≤ −s₁·L` with `s₁ = 2U/(U − L)`;
4. if `U ≤ 1`: `h_k + 2t_k ≤ 2`; otherwise (`L < 1 < U`): `h_k + s₂·t_k ≤ s₂·U` with `s₂ = 2(1 − L)/(U − L)`;
5. only if `L ≥ 0` and `U ≤ 1` (the chord): `−h_k + μ·t_k ≤ μ·L − φ(L)` with `μ = (φ(U) − φ(L))/(U − L)`.

The rows are numbered 0, 1, ... in this order over all units. (The protocol's relaxations, 4.3 step 3, written as
rows: each is sound for every `t ∈ [L, U]`; the fixed rows are the piece and its h.)

**Note.** For a unit fixed by the interval rule (not split), its piece rows are implied by the other rows; A drops them
when it solves and gives them multiplier 0. Every certificate is still stated, and checked, against the full row list
above.

### 8.5 Objectives

- logit (unit k): one objective, `f = h_k` if label = 1, `f = −h_k` if label = 0.
- logits: one objective per `j ≠ label`, in increasing j: `f_j = h_{k_label} − h_{k_j}`.

Objective number o counts these 0, 1, .... Each objective is `f·z` with no constant term. The node is covered iff the
minimum of every objective over the node's LP is > 0 (protocol 4.3 step 3).

### 8.6 Covered RV leaf: one dual certificate per objective

`"duals": [{"objective": o, "mult": [[r, "λ_r"], ...]}, ...]`, one entry per objective, in objective order. For each,
B checks over the node's full row list (8.4):
1. `λ_r ≥ 0` for every inequality row; equality rows may have either sign;
2. `ρ = f + Σ_r λ_r·g_r` (a vector over all variables) has `ρ_v = 0` exactly for every t and h variable;
3. the bound `β = Σ_i min(ρ_{y_i}·lo_i, ρ_{y_i}·hi_i) − Σ_r λ_r·b_r` is **> 0**.

Why: for every z satisfying the rows with y in the box, `f·z = ρ·z − Σ λ_r g_r·z ≥ ρ_y·y − Σ λ_r b_r ≥ β` (weak
duality), so the objective is positive on the node's region of the real network.

### 8.7 Infeasible RV leaf: the Farkas certificate

`"farkas": {"mult": [[r, "λ_r"], ...]}` over the node's full row list. B checks:
1. `λ_r ≥ 0` for inequality rows (equality rows any sign);
2. `ρ = Σ_r λ_r·g_r` has `ρ_v = 0` for every t and h variable;
3. `Σ_i min(ρ_{y_i}·lo_i, ρ_{y_i}·hi_i) > Σ_r λ_r·b_r`.

Why: any feasible z gives `ρ_y·y = Σ λ_r g_r·z ≤ Σ λ_r b_r`, while `ρ_y·y` is at least the box minimum.

### 8.8 Why the RV rows are sound

Every point y of the node's region, with `t_k`, `h_k` its exact forward values, satisfies every row: the D rows by
definition; the fixed rows because the split or the interval rule puts `t_k` in that piece; the undecided rows because
each relaxation holds for every `t ∈ [L_k, U_k]` and the interval propagation encloses `t_k`. So a positive weak-duality
bound holds for the real network on the region, and an infeasible system means an empty region.

## 9. Witnesses (REFUTED)

`"witness": ["y_0", ..., "y_{n−1}"]`. B checks: (1) `lo_i ≤ y_i ≤ hi_i` for every i (the query's box, section 4,
including clipping); (2) B's own exact forward of y is **wrong** for the label (section 3; a tie or a logit of exactly 0
is wrong). Nothing else in a REFUTED certificate needs checking. A REFUTED found at the centre has `witness = x`.

## 10. Bundles (the calibration files)

A bundle is two JSON Lines files (one JSON object per line, UTF-8, `\n` endings):
- `<name>.cases.jsonl`: `{"id": "<id>", "export_text": "<the export E as a JSON string>", "query": {...}}`;
- `<name>.certs.jsonl`: `{"id": "<id>", "cert": {...}}`, the same ids in the same order.

B hashes the UTF-8 bytes of `export_text` (section 2), parses it as the export, and checks the case with its
certificate. A primary query later uses file form: the export file, a query file and a certificate file.

## 11. What B returns

For each case: **ACCEPT** (every check of sections 2 to 9 passed for a CERTIFIED or REFUTED certificate), **REJECT**
with a reason (the first check that failed), or **NO-CLAIM** for a REFUSED certificate (nothing to check; the protocol
counts the refusal against A, not against B). Red controls 4, 6, 7, 8 and 9 come as bundles of tampered certificates
(calib/out/red-for-B/, with a MANIFEST.json naming the expected outcome, REJECT, and the tampering); their untampered
originals are in the K bundles and must be ACCEPTed.

## 12. Worked examples (by hand, from the definitions above)

**(a) A Motzkin leaf (WV).** n = 1, units `u0 = S(y_0)`, `u1 = S(y_0)`, `u2 = G(u0 − u1 + 1/2)` (each `a = [[0,"1"]]`
for u0 and u1, `c = "0"`; u2: `a = []`, `v = [[0,"1"],[1,"-1"]]`, `c = "1/2"`), circuit, x = (0), eps 1/4, unclipped,
label 1. Box `[−1/4, 1/4]`. Take the path root → (u0, case 0) → (u1, case 1). The row list: u0 case 0 gives
`1·y ≤ 0` (row 0; `C_0 = 0`); u1 case 1 gives `−1·y < 0` (row 1, strict). Multipliers `[[0,"1"],[1,"1"]]`: g = 0,
R = 0, M = 0, σ = 1 > 0 with M ≥ R: the region is empty. Accept.

**(b) A dual certificate (RV).** K6 at eps 1/4: n = 1, `u0 = RELU(y − 1/2)` (`a = [[0,"1"]]`, `c = "-1/2"`),
`u1 = RELU(1/2 − y)` (`a = [[0,"-1"]]`, `c = "1/2"`), `u2 = LINEAR(u0 − u1)` (`v = [[0,"1"],[1,"-1"]]`), logit unit 2,
x = 1, label 1. Box `[3/4, 5/4]`. Root bounds: `[1/4, 3/4]`, `[−3/4, −1/4]`, `[1/4, 3/4]`. u0 is fixed p1, u1 fixed
p0, u2 linear. Variables: y = 0, t0 = 1, h0 = 2, t1 = 3, h1 = 4, t2 = 5, h2 = 6. Rows:
- 0: `t0 − y = −1/2` (D0); 1: `−t0 ≤ 0`; 2: `h0 − t0 = 0` (eq);
- 3: `t1 + y = 1/2` (D1); 4: `t1 ≤ 0`; 5: `h1 = 0` (eq);
- 6: `t2 − h0 + h1 = 0` (D2); 7: `h2 − t2 = 0` (eq).

Objective `f = h2`. One valid multiplier vector: `λ_7 = −1, λ_6 = −1, λ_2 = −1, λ_5 = 1, λ_0 = −1`, others 0. Then
`ρ_{h2} = 1 − 1 = 0`; `ρ_{t2} = (−1)(−1) + (−1)(1) = 0`; `ρ_{h0} = (−1)(−1) + (−1)(1) = 0`;
`ρ_{h1} = (−1)(1) + (1)(1) = 0`; `ρ_{t0} = (−1)(−1) + (−1)(1) = 0`; `ρ_{t1} = 0`; `ρ_y = (−1)(−1) = 1`. Bound:
`β = min(1·3/4, 1·5/4) − [(−1)(−1/2)] = 3/4 − 1/2 = 1/4 > 0`. Accept. (A's own multipliers may differ; any vector
that passes the three checks is a valid certificate.)

## Notes added after writing (nothing above was edited)

- 2026-12-11T03:48:21Z (date -u read in the command that wrote this line): section 11 names `calib/out/red-for-B/`; the bundles are
  written per attempt, in `calib/out/attempt-<N>/red-for-B/`. The attempt for B is attempt 4 (README.md).
