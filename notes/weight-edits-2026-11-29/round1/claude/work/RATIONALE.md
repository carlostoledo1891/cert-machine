# Round 1, proposer "claude": six F0 edits, ranked

Written 2026-12-01 from the read list in TASK.md only. The numbers below were computed by
`analysis/a1.py`, `a2.py` and `a3.py` in this folder. They read `certs/qwen-self-rewriting-stage3.json` (its
`per_problem` block, Python grader) and nothing else. Each candidate's `family.py check` output is saved beside it as
`claude-r1-<k>.check.json`, and all six are ADMITTED.

## What the Stage 3 records say, and why it shapes every choice

- **The judging regime is arm C's settings with 2.5 times C's budget.** C is the base at the card's sampling with
  32,768 tokens. It cut 42 of 490 answers (8.6%), looped on none, and was right on 76.3% of the answers it finished.
  With 81,920 tokens few answers will be cut. Little W1 gain can come from "fewer answers run out", which is what the
  paper's edit bought at 16,384 (B3: 54 of A's cuts finished in B, 34 the other way).
- **The card's sampling is not better at equal budget.** C's answers that were right within 16,384 tokens number 263,
  exactly A's 263. On the 256 problems both A and C solved, C used 5.2% more tokens (sign test, not significant). C's
  gain over A (C1) is a budget effect.
- **The paper's edit shortens reasoning.** On the 234 problems both A and B solved, B used 7.9% fewer tokens (sum ratio
  0.921). B was shorter on 142 and longer on 92, one-sided sign p = 0.00066. On the 291 problems both finished, the
  accuracy was the same (237 = 237).
  - This is the strongest edit-caused effect in the records. It is a W2-type effect: fewer tokens at equal accuracy.
  - At T 0.6 it came with more looping among cut answers (41 against 25). At the card's presence penalty, C looped on
    none.
- **Where the tokens go.** In C, 21% of all tokens went to the 42 cut answers and 14% to finished wrong answers. At
  81,920 the unfinished tail's share grows. An edit that makes stuck reasoning end sooner saves the most tokens there,
  on problems the base mostly fails anyway: A solved none of C's 42 cut problems, B solved 2.

So my main bet is W2. The direction is the one the records support: faster linear-attention decay. It is given in a
dose that should clear the token bar, with cooling of the output as a second, independent lever. W1 is a secondary
hope for every candidate. Nothing in the records points to an F0 move that makes finished answers more correct at
T 1.0.

A note on the mechanism, from the code and the F0 text:
- Per head, the decay is exp(g) with g = −exp(A_log)·softplus(a + dt_bias). The Gated DeltaNet output is RMS-normed
  per head (RMSNormGated, norm_before_gate) and gated by silu(z).
- dt_shift +v multiplies the decay rate by about e^v on tokens where a + dt_bias is very negative. Where it is large,
  the change is only additive (+v on about a + dt_bias).
- alog_shift +v multiplies it by e^v on every token.

## 1. claude-r1-1: dt_shift ALL +3/4

- **What it changes:** dt_bias + 3/4 in all 48 linear-attention layers, 1.5 times the paper's dose.
- **Mechanism:** every linear-attention head forgets faster, more so on tokens with a small time step. The model's own
  account in the paper is that long reasoning "gets stuck less". The records show this as shorter solved answers and
  fewer runaway answers.
- **Support:** at +1/2, 7.9% fewer tokens on doubly solved problems (p = 0.00066) and unchanged finished accuracy
  (237 = 237); fewer cuts at 16,384 (54 against 34, B3 p = 0.021). The W2 bar asks for a token ratio of at most 0.90.
  +1/2 sits at about 0.92 on solved problems, so a dose of +3/4 is the smallest grid step that plausibly clears it if
  the effect scales. The paper's session 1 (+3.0 in 7 layers) did not hurt held-out accuracy (+0.5, not significant),
  so the model tolerates large dt shifts.
- **Goal:** W2. W1 only if the remaining cuts at 81,920 fall.
- **What would show it wrong:**
  - a token ratio above 0.90, or a token sign test that is not significant, against the base at the card's settings;
  - a significant loss of accuracy (faster forgetting at T 1.0 losing the thread of long derivations);
  - more looping or never-closed thinking than the base. That would show the presence penalty does not contain what
    T 0.6 showed (41 loops against 25).

## 2. claude-r1-2: alog_shift ALL +1/2

- **What it changes:** A_log + 1/2 in all 48 linear-attention layers, so every head's decay rate is multiplied by
  e^(1/2) ≈ 1.65 on every token.
- **Mechanism:** the same faster forgetting as R0, but with no dependence on the token's gate. Where a + dt_bias is very
  negative it is close to R0. Where it is large it is stronger than R0, somewhere between +1/2 and +1 in dt terms
  depending on dt_bias, which I cannot read.
- **Support:** it shares R0's mechanism and its records. Read against R0 and claude-r1-1, it separates "the decay rate"
  from "the shape of the time step". The paper's sessions 5 and 6 changed the log decay rate in 1 and 9 layers only
  (+0.2 each at their check), so no all-layer test exists.
- **Goal:** W2, with W1 secondary.
- **What would show it wrong:** the same tests as candidate 1.
  - A token saving no larger than R0's, or a loss of accuracy where R0 has none, would say the uniform shape is worse
    than the gated one.
  - Near-identical behaviour to R0 would say dt_bias sits mostly in the exponential regime.

## 3. claude-r1-3: dt_shift ALL +1/2 + gain_scale final_norm ALL 21/20

- **What it changes:** the paper's 48 dt_bias tensors, plus the final norm's effective gain × 21/20 (49 tensors).
- **Mechanism:**
  - The final RMS norm feeds the output head directly, with no bias and no softcap in the code I read. Scaling its gain
    by s scales every logit by s, up to one bf16 rounding of the gain.
  - My understanding is that vLLM applies the presence penalty to the raw logits before dividing by the temperature.
    The sampler is not in my read list, so this is an assumption. Under it, the edit equals temperature 1/s ≈ 0.95 with
    a presence penalty of 1.5/s ≈ 1.43 at the original scale.
  - Mild cooling should shorten answers a little and steady the accuracy at T 1.0. That accuracy is the place where
    faster decay might cost something.
- **Support:**
  - R0's 7.9% saving at T 0.6 is just short of the 10% bar.
  - The cooler, unpenalised T 0.6 arm (A) used 5.2% fewer tokens than C on doubly solved problems (not significant).
    It was a little more accurate on problems both finished (263 against 258 of 325), also not significant.
  - A 5% cooling is a small step in that direction. It is meant to add a couple of points of saving on top of R0.
- **Goal:** W2 first, then W1.
- **What would show it wrong:** a token ratio no better than R0's in the same run, or more looping than R0. More
  looping would mean cooling undoes the presence penalty's protection.

## 4. claude-r1-4: dt_shift ALL +1

- **What it changes:** dt_bias + 1 in all 48 linear-attention layers, twice the paper's dose.
- **Mechanism:** as in candidate 1, at the top of the grid.
- **Support:** the dose response behind candidate 1. If finished accuracy holds at +1 as it did at +1/2, this is the
  dose that clears 0.90 with margin. It ranks below +3/4 because the risk of a loss of accuracy grows with the dose,
  and nothing in the records measures a dose above +1/2 in all layers.
- **Goal:** W2.
- **What would show it wrong:** a significant loss of accuracy, or a rise in looping or never-closed thinking. Either
  would mean the useful dose lies at or below +3/4.

## 5. claude-r1-5: gain_scale final_norm ALL 11/10

- **What it changes:** the final norm's effective gain × 11/10, one tensor.
- **Mechanism:** pure cooling. Every logit is × 1.1, so the effective temperature is about 0.91 and the relative
  presence penalty about 1.36, on the same sampler assumption as candidate 3. It changes nothing inside the network.
- **Support:** the A-against-C comparison above. Cooling from the card's settings toward T 0.6 went with somewhat
  shorter and slightly more often right finished answers, though neither difference was significant.
- **Goal:** W1 and W2, both small.
- **Why it is ranked here:** it is the lowest-risk edit with a known mechanism. It also serves as a control, because it
  is a settings change written into the weights. If it passes, the lane should say exactly that.
- **What would show it wrong:** no measurable token saving, or more repetition at the lower relative presence penalty.

## 6. claude-r1-6: gain_scale self_attn.q_norm ALL 21/20 + self_attn.k_norm ALL 21/20

- **What it changes:** the q and k RMS-norm gains of the 16 full-attention layers, each × 21/20 (32 tensors). Every
  query-key logit is × 441/400 ≈ 1.10.
- **Mechanism:**
  - q and k are RMS-normed per head (Gemma-style, read by the fused QK-norm-RoPE kernel as w + 1) and then scaled by
    head_dim^−1/2. Their gains are the only temperature exact attention has.
  - Sharper attention in the 16 layers that hold exact long-range memory may hold the thread better across traces of
    10k–80k tokens, with fewer re-derivations and fewer contradictions of earlier steps.
- **Support:** none in the records. It is the one bet on a different mechanism, chosen because the full-attention
  layers carry all exact recall in very long answers.
- **Goal:** W1 first, W2 second.
- **What would show it wrong:** no accuracy gain, or a loss on long answers. Over-sharp attention can lock onto
  recent or salient tokens.

## What I chose not to propose, and why

- **The paper's edit R0 (dt_shift ALL +1/2),** as instructed, and any spelling of it (H1 + H2 at +1/2).
- **Negative dt or A_log shifts (slower decay).** No record supports them. Session 6's −0.5 in 9 layers checked at
  +0.2, and slower forgetting points against the shorter-answer effect that is the one measured edit-caused gain.
- **Single-layer or quarter-group dt and A_log edits.** The only all-layer edit (session 8) worked. The paper's
  partial ones (session 1: 7 layers; sessions 5 and 6: 1 and 9 layers) did not.
- **input_layernorm and post_attention_layernorm.**
  - Scaling the MLP's input gain changes the SwiGLU output roughly as s², and every later layer reads the residual
    stream. The effect has no sign I can predict from the records.
  - In the linear-attention layers the value scale cancels in the gated RMS norm, so an input gain acts only through
    the gates a, b and z. That is a decay or write-strength change by an indirect route, and dt and A_log do it
    directly.
- **linear_attn.norm.** Its gain scales the linear-attention block's whole contribution. I found no record or code fact
  that says which direction helps.
- **A higher effective temperature (final_norm 9/10 or 19/20).** The A-against-C comparison points to longer answers,
  against both goals.
- **Mixes of more than two terms.** Each extra term adds an untested effect, and a sign test on one answer per problem
  cannot attribute a result to a part.
