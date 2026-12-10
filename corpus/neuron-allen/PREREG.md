# Pre-registration: exact replay of the Allen Institute's fitted LIF neurons, and a human dendrite that computes XOR

Sealed by commit before any comparison between a model and a measurement is run. Written 2026-12-10 (UTC). Scout row:
`human-neuron-lean-hol4-2026-12` in corpus/targets.json. A later change is a numbered amendment at the end of this
file that says what had been seen.

## What had been seen before the seal (I8)

- During the scout one cell was computed: GLIF1 model 573430216 (specimen 571427524). Its model rheobase is
  79.55 pA, and Allen's measured long-square threshold for that cell is 50 pA. No other cell has been computed or
  compared.
- Counts only: the Allen API lists 508 human and 3,590 mouse neuronal models, of which 174 human and 1,044 mouse are
  GLIF1 ("1 Leaky Integrate and Fire (LIF)"). Query results pinned by sha256 (human 273a87b4…, mouse 101f8ded…).

## The models (statement first, D5)

A GLIF1 model is the AllenSDK `glif_neuron` with `voltage_dynamics_method = linear_forward_euler`, threshold
`inf`, voltage reset `zero`, no after-spike currents, as defined by the AllenSDK source at the commit the scout pinned
(a56bd8ea). From its `neuron_config.json`:

- θ = coeffs.th_inf · th_inf, G = coeffs.G / R_input, C = coeffs.C · C, dt, n = spike_cut_length, El, init_voltage;
- the update, from V₀ = init_voltage (relative to El): V_{k+1} = V_k + (dt/C)·(I − G·V_k); a spike at step k when
  V_k > θ (the comparison as the source writes it; if the source uses ≥, that is used and recorded); after a spike,
  V is reset to 0 and n steps are skipped.

Numbers are read as the **exact rational of the decimal string in the file**. A second reading, the binary64 value
that a float parser gives, is computed beside it; any verdict that differs between the two readings is reported.

## Claims decided per model (Step 1)

- **(a) stability:** 0 < dt·G/C < 1.
- **(b) rheobase:** under constant I from V₀ = 0, the run spikes in finitely many steps if and only if I > θ·G. The
  model rheobase is θ·G, an exact rational.
- **(c) refractory bound:** consecutive spikes are at least (n + 1)·dt apart.

(b) and (c) are proved once in Lean 4 for every rational parameter set satisfying (a) and checked per model as
instances; (a) is decided per model exactly. HOL4 proves the same general theorem as the second prover.

## Comparison with the measured cell (Step 2)

- **Rheobase.** Allen measures threshold current on long-square sweeps in steps. The measured bracket is
  (largest long-square amplitude with no spike, smallest with a spike], from the cell's sweep table. Each model gets one
  of: inside the bracket, below it, above it, or NEEDS DATA when the bracket cannot be formed.
- **Spike counts.** For each long-square sweep of the cell, the model is replayed exactly over the stimulus window
  (amplitude and duration from Allen's sweep metadata; V₀ = 0 at onset) and its spike count is set beside the cell's
  recorded count. A sweep whose window cannot be read from pinned metadata is NEEDS DATA.
- **Float against exact.** The same replay in binary64 arithmetic (our own code, not Allen's). Every sweep where the
  float spike count differs from the exact one is listed.

These are measurements of agreement, reported in full (every cell, every sweep), human and mouse apart. No threshold
of "good fit" is set and none is claimed.

## Deciders (D3) and controls (I9)

- Decider A, written by a Claude agent; decider B, written by a GPT agent from this file and the AllenSDK source text
  alone, with no access to decider A. They share no decision code. A verdict stands when both agree; a disagreement is
  REFUSED (control).
- Red controls, each must fire in both: a config with dt·G/C ≥ 1 (fails (a)); I = θ·G exactly (no spike); I one unit in
  the last decimal place above θ·G (spikes); a planted spike-count change in one sweep's recorded data (must show as a
  disagreement); a decimal string altered in its last digit (changes the exact rheobase).

## A human dendrite that computes XOR (Step 3)

From the dendritic calcium action potential rule of Gidon et al. 2020 as written in ModelDB 254217:
K(v) = min(1, exp(−(v − vth)/((vth − vrest)·D))), vth = −36 mV, vrest = −75 mV, D = 3/10. A declared two-compartment
abstraction: dendritic input v = vrest + a·(x₁ + x₂) for x ∈ {0,1}², dendritic output y = [v > vth]·K(v), somatic
output [w·y ≥ θ_s]. Decided in Lean: (i) no single threshold unit [α·x₁ + β·x₂ ≥ γ] computes XOR; (ii) one explicit
rational (a, w, θ_s) for which the abstraction computes XOR, with exp bounded exactly; (iii) the exact set of (a, θ_s)
(w = 1) for which it does. The claim about the full NEURON morphology is not decided here and is recorded as REFUSED
for statement.

## Data and limits

- Allen data is used under its terms (non-commercial): every file is pinned by sha256 with its URL and fetch time;
  files are linked, not republished. Pages show derived numbers only.
- GLIF1 is the simplest of Allen's model levels; nothing is claimed about GLIF2–5 or the biophysical models.
- Paid compute: RunPod inside a US$10 ceiling, reported. Step 1 and the GLIF1 replay are expected to run on the Mac.
- Nothing is published, sent or posted without the operator's word.

## Amendments

### Amendment 1 (2026-12-10T09:50:59Z, on the operator's word): Allen's null spike count read as zero, beside the sealed reading

**What had been seen when this was written.** Both deciders had run on all 1,218 GLIF1 models (174 human, 1,044
mouse; 30,868 long-square sweeps) and agree on every field (0 differences; a planted +1 was caught). Their counts
were seen: Allen's sweep tables never record a spike count of 0, and record null on 2,394 of 4,657 human and 12,987 of
26,211 mouse sweeps. So under the sealed reading every model's measured bracket is NEEDS DATA (no sweep without a
spike can be named), and every sweep with a null count is NEEDS DATA. The counts of the reading below were seen too:
with null read as 0, the bracket is inside / below / above / NEEDS DATA for 0 / 0 / 77 / 97 human and 12 / 25 / 521 /
486 mouse models, and the exact model count equals the recorded count on 2,430 of 4,657 human and 12,935 of 26,211
mouse sweeps.

**Why.** The AllenSDK source at the pinned commit a56bd8ea (allensdk/internal/ephys/core_feature_extract.py,
sha256 0e89c6c39232e8ba180ef0b8cd7c50ae28291901770bcd07724e97d330d84532, lines 103-107) writes a sweep's num_spikes
as None when its spike list is empty. A null there is how Allen's pipeline writes zero spikes; it can also be a sweep
the pipeline did not analyse, which the tables do not distinguish.

**The change.** Step 2 reports a second reading, null read as 0 (all long-square amplitudes, as the sealed text says),
beside the sealed reading. The sealed reading (null is NEEDS DATA) stays the primary one and is printed first; the
second reading never replaces it, is labelled as an amendment made after its numbers were seen, and decides nothing
the sealed reading leaves open. Step 1, the float-against-exact comparison and Step 3 are unchanged.
