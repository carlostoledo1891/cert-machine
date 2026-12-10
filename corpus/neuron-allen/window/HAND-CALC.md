# HAND-CALC — the spike period and count under the lane's reading, by exact rational hand computation

Companion to PREREG-3.draft.md (same folder). Written 2026-12-10 (UTC). Outcome-blind preflight: toy parameters
only, no Allen file read. Every number below is an exact rational; the arithmetic was done by hand and then re-run
by `toy_check.py` (this folder; `python3 -I toy_check.py`, standard library `fractions` only), which also runs a
randomized check. Neither is a proof; both are disclosed in the draft's "what had been seen".

## 1. The reading being computed

`instruments/neuron-allen/lean/Neuron/Discrete.lean` (sha256 e559e6c4…, lines 111-125), state `(V, s)`:

- `run 0 = (0, 0)`; `run (k+1) = next (run k)`;
- `next (V, 0) = if θ < V then (if n = 0 then (step 0, 0) else (0, n)) else (step V, 0)`;
- `next (V, 1) = (step V, 0)`; `next (V, s+2) = (V, s+1)`;
- `Spike k :⇔ (run k).2 = 0 ∧ (run k).1 > θ`; `step V = V + (dt/C)·(I − G·V)`.

HOL4's `glif_next` / `q_next` (glif1Script.sml 42-49, glif1ratScript.sml 29-35) is the same run with `Live v` for
`(v, 0)` and `Held r` for `(0, r)`.

## 2. The period, derived in general

Let `j` be a spike step (`run j = (V, 0)`, `V > θ`).

- If `n ≥ 1`: `run (j+1) = (0, n)`, and by induction `run (j+i) = (0, n+1−i)` for `1 ≤ i ≤ n` (this is
  `after_spike`, Discrete.lean 128). So `run (j+n) = (0, 1)` and `run (j+n+1) = (step 0, 0)` (`run_after_reset`,
  171). Steps `j+1 … j+n` are held: no spike there.
- If `n = 0`: `run (j+1) = (step 0, 0)` directly.

In both cases `run (j+n+1) = (step 0, 0) = run 1` (as `run 0 = (0,0)` and `0 ≤ θ` gives `run 1 = (step 0, 0)`). The
transition is deterministic, so `run (j+n+m) = run m` for every `m ≥ 1` (`run_renewal`, 185). Hence a spike at
`j + n + m` iff a spike at `m`, for `m ≥ 1`; with `K` the first spike step (`K ≥ 1`, since `run 0 = (0,0)` and
`θ > 0`), the next spike after `j` is at `j + n + K` and none lies strictly between (this is `isi_eq`, 264).

**Period: p = n + K.** Spike steps: `K, K + p, K + 2p, …`, i.e. `s_m = K + m·(n + K)`, `m = 0, 1, 2, …`.

**Count.** Let `count(N) = #{k : 1 ≤ k ≤ N, Spike k}` (step 0 never spikes, so `0 ≤ k ≤ N` gives the same number).
If `N < K` there is none. If `N ≥ K`: `s_m ≤ N ⇔ m·(n+K) ≤ N − K ⇔ m ≤ ⌊(N−K)/(n+K)⌋`, so

    count(N) = 0                              if N < K (or no spike at all, i.e. I ≤ θ·G),
    count(N) = 1 + ⌊(N − K)/(n + K)⌋          if K ≤ N.

This is the formula of PROGRAM.md 12.2, and it is the one both numerical deciders already use
(`decider_a.py` 176-181, `decider_b.py` 210-218). The PROGRAM's caution about indexing does not change the formula
under this reading; it does change the **index** at which a spike is recorded in the AllenSDK loop (section 5).

## 3. Toy parameters

`C = 1`, `G = 1/2`, `dt = 1`, `θ = 1`. Then `dt·G/C = 1/2 ∈ (0,1)` (hypothesis (a)), `q = 1 − dt·G/C = 1/2`,
`step V = V + (I − V/2) = V/2 + I`, `θ·G = 1/2`, and the free run is `V_k = (I/G)(1 − q^k) = 2I(1 − 2^{−k})`.

Window thresholds `R_N = θG / (1 − q^N) = (1/2)/(1 − 2^{−N}) = 2^{N−1}/(2^N − 1)`:

| N | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| R_N | 1 | 2/3 | 4/7 | 8/15 | 16/31 |

Checks: `R_1 = θC/dt = 1` (G3b); strictly decreasing; each `> θG = 1/2` (G3a, G3c).

### Example 1: I = 3/4, n = 2

`V_1 = 0/2 + 3/4 = 3/4 ≤ 1`; `V_2 = 3/8 + 3/4 = 9/8 > 1`. So **K = 2**. Closed form: `V_2 = 2·(3/4)·(1 − 1/4) = 9/8` ✓.
Window: `I = 3/4 > R_2 = 2/3` (a spike by step 2) and `I = 3/4 ≤ R_1 = 1` (none by step 1) ✓.

| k | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| run k | (0,0) | (3/4,0) | (9/8,0) | (0,2) | (0,1) | (3/4,0) | (9/8,0) | (0,2) | (0,1) | (3/4,0) | (9/8,0) |
| Spike | | | ✓ | | | | ✓ | | | | ✓ |

Spikes at 2, 6, 10: **p = 4 = n + K** ✓ (not n + 1 = 3, not n + K + 1 = 5).

| N | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| count(N), by the table | 0 | 0 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| 1 + ⌊(N−2)/4⌋ (N ≥ 2) | | | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 | 3 | 3 | 3 |
| variant 1 + ⌊(N−K)/(n+K+1)⌋ | | | 1 | 1 | 1 | 1 | **1** | 2 | 2 | 2 | **2** | 2 | 3 |
| variant 1 + ⌊(N−K)/(n+K−1)⌋ | | | 1 | 1 | 1 | **2** | 2 | 2 | **3** | 3 | 3 | **4** | **4** |
| variant window N−1: [N−1 ≥ K]·(1 + ⌊(N−1−K)/(n+K)⌋) | 0 | 0 | **0** | 1 | 1 | 1 | **1** | 2 | 2 | 2 | **2** | 3 | 3 |

Bold: where the variant is wrong. Red-control witnesses taken from this table: period `n+K+1` fails at N = 6
(2 vs 1); period `n+K−1` fails at N = 5 (1 vs 2); the window shifted by one fails at N = 2 (1 vs 0). For the event
schedule (G4): the variant "spike iff k = 2 + 5m" is false at k = 6 (a spike, not of that form); "spike iff
k = 2 + 3m" is false at k = 5 (of that form, `run 5 = (3/4, 0)`, no spike).

### Example 2: I = 5/8, n = 3

`V_1 = 5/8`, `V_2 = 5/16 + 5/8 = 15/16`, `V_3 = 15/32 + 5/8 = 35/32 > 1`. **K = 3.** Window: `5/8 > R_3 = 4/7`
(`35 > 32`) and `5/8 ≤ R_2 = 2/3` (`15 ≤ 16`) ✓.

Run: `(0,0) (5/8,0) (15/16,0) (35/32,0) (0,3) (0,2) (0,1) (5/8,0) (15/16,0) (35/32,0) (0,3) …` — spikes at 3, 9, 15:
**p = 6 = n + K** ✓. `count(N)` for N = 0…12: `0 0 0 1 1 1 1 1 1 2 2 2 2`, equal to `1 + ⌊(N−3)/6⌋` for N ≥ 3 ✓.

### Example 3: I = 3/4, n = 0 (no held step)

`next (V,0)` with `θ < V` and `n = 0` gives `(step 0, 0) = (3/4, 0)` at once. Run: `(0,0) (3/4,0) (9/8,0) (3/4,0)
(9/8,0) …`; spikes at 2, 4, 6, …: **p = 2 = n + K** ✓. `count(N) = 1 + ⌊(N−2)/2⌋` for N ≥ 2: `1 1 2 2 3 3 …` ✓.

### Example 4: the boundary I = R_2 = 2/3, n = 2 (strictness)

`V_1 = 2/3`, `V_2 = 1/3 + 2/3 = 1 = θ`: **not** a spike (the comparison is strict). `V_3 = 1/2 + 2/3 = 7/6 > 1`.
So **K = 3 = N + 1** for N = 2 (G2e). There is no spike by step 2 although `I ≥ R_2`: this is the witness for the
red control "the window iff with ≥" (RC1). Spikes at 3, 8, 13 (p = 5 = n + K).

### Example 5: the asymptote I = θ·G = 1/2

`V_k = 1 − 2^{−k}`: `1/2, 3/4, 7/8, 15/16, …`, every one `< 1`. No spike in any window (G2d); `count(N) = 0` for all N.

## 4. The window iff on these examples

`R_N` decides "a spike by step N" exactly: Ex 1 (`3/4`) — `R_1 = 1 ≥ 3/4` no, `R_2 = 2/3 < 3/4` yes; Ex 2 (`5/8`) — `R_2
= 2/3` no, `R_3 = 4/7` yes; Ex 4 (`2/3`) — `R_2 = 2/3`: `2/3 > 2/3` is false, no spike by 2 ✓; `R_3 = 4/7 < 2/3` yes.
Multiplicative form (G2b) at Ex 4, N = 2: `I·(1 − q^2) = (2/3)(3/4) = 1/2`, and `θG < 1/2` is false ✓.

## 5. The AllenSDK loop's indexing (G6)

The loop of `glif_neuron.run` (notes/neuron-scout-2026-12-10/sources/allensdk-glif_neuron.py, sha256 12361de0…, lines
383-449), for GLIF1 with `θ > 0`: `t = 0`, `v = 0`; while `t < N`: `v1 = step v` (using `stim[t]`); if `v1 > θ`: record
`t`, `v = 0`, `t += n + 1`; else `v = v1`, `t += 1`. Example 1, N = 6:

| t | v before | v1 | spike? | recorded | next t |
|---|---|---|---|---|---|
| 0 | 0 | 3/4 | no | | 1 |
| 1 | 3/4 | 9/8 | yes | 1 | 4 |
| 4 | 0 | 3/4 | no | | 5 |
| 5 | 3/4 | 9/8 | yes | 5 | 8 (≥ 6: stop) |

Recorded grid indices `[1, 5]` = `[k − 1 : k ∈ {2, 6}]`, the Lean spike steps ≤ 6 shifted down by one; the count
is 2 = count(6). So **Lean step k ↔ SDK grid index k − 1**, a window of N grid indices `0 … N−1` ↔ Lean steps
`1 … N`, and the same count. The SDK interval is `(t + n + K) − t = n + K` (decider_b.py 216-217 says the same).

The skip mis-read as `t += n` (red control RC6): `t = 0` → 3/4; `t = 1` → 9/8, record 1, `t = 3`; `t = 3` → 3/4;
`t = 4` → 9/8, record 4, `t = 6`, stop. `[1, 4] ≠ [1, 5]`: the control fires.

## 6. What toy_check.py adds

It transcribes Discrete.lean's `next` and the SDK loop into Python fractions, prints the tables above (examples 1-4),
and runs 102,745 randomized (parameters, N) cases (`C ∈ {1..9}`, rational `G`, `dt` with `0 < dt·G/C < 1`, `θ > 0`,
`n ∈ {0,1,2,3,7}`, `I` from `0.5·θG` to `4·θG` and sometimes exactly `R_N`, `N ≤ 80`) checking: the count by the
transcribed run equals the closed form; equals the length of the SDK loop's list; `count(N) ≥ 1 ⇔ I > R_N` for
N ≥ 1; spike steps are exactly `K + m(n+K)`. Result on 2026-12-10: 0 mismatches. A test on small cases, not a proof.
