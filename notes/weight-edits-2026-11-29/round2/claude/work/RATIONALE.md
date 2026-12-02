# Round 2, proposer claude: four candidates, ranked

All four are ADMITTED by `instruments/weight-edits/family.py check` (outputs beside each candidate, `<id>.check.txt`).
Every number below comes from the six dev-A packets of session 1a, the Stage 3 certificate and run folders, or the
vLLM v0.33.0 code named in the brief; the scripts that produced them are in `analysis/` (a02, a05, a06, a07, a09, a10).
One answer per problem: intervals are bootstrap intervals over the 245 problems (2,000 resamples), and anything
called "extrapolated" is a line drawn past the screened doses, not a measurement.

## What the practice results say

| arm | correct (of 245) | cut | total tokens / base [95%] | answers over 24k tokens |
|---|---|---|---|---|
| base | 174 | 18 | 1 | 32 |
| dt +1/4 (astra-r1-2) | 175 | 13 | 0.951 [0.914, 0.994] | 29 |
| dt +1/2 (R0) | 182 | 12 | 0.921 [0.877, 0.972] | 22 |
| dt +3/4 (claude-r1-1) | 178 | 10 | 0.876 [0.834, 0.921] | 20 |
| alog +1/2 (claude-r1-2) | 175 | 14 | 0.908 [0.863, 0.954] | 21 |
| dt +1/2, final_norm 19/20 (astra-r1-1) | 179 | 11 | 0.915 [0.880, 0.951] | 21 |
| dt +1/2, final_norm 21/20 (claude-r1-3) | 181 | 10 | 0.886 [0.847, 0.926] | 21 |

Four readings decide the proposals.

1. **Tokens fall with the dose, steadily.** Along dt the token total is 0.951, 0.921, 0.876 of the base's at +1/4,
   +1/2, +3/4: a through-origin line in log space has slope -0.175 per unit of shift. alog +1/2 lands on the same line
   (0.908 observed, 0.916 on the dt line at 0.5). On the 164 problems that all seven arms solve, dt +3/4 spends 0.875
   of the base's tokens, so the saving is not bought with lost problems.
2. **The saving is in the re-checking, not in the solving.** In the base's finished answers the final answer string
   first appears after 2,448 tokens on average and 8,269 more follow it (77% of the tokens; the measure is a plain
   string search, so short answers that occur by accident earlier inflate it). Under the edits the part before the
   first appearance does not shrink (2,580 to 3,078 tokens) and the part after it does (7,147 to 7,675). What follows
   the first appearance in the base's long answers is a run of "Wait, ..." paragraphs that re-read the problem and
   re-derive the same value (two such answers are outlined by a08).
3. **Accuracy on practice has little room, in either direction.** 164 problems are solved by all seven arms and 60 by
   none; only 21 are not unanimous. Most of the "gains" over the base recur across edits on the same problems: four
   where the base's own answer was REFUSED by the grader, and three where it was cut at 32,768 tokens, are each
   solved by at least four of the six edits (and two problems the base solved are lost by at least four). With one
   base answer per problem, a lead that six edits share on the same problems cannot be told apart from an unlucky
   base draw. On the 227 problems the base finished, the base has 174 correct and the edits 172 to 178. No arm is below
   the base, and none is shown to be above it by more than the noise between two edited arms (dt +1/4 against dt +1/2
   differ by 7 problems). At the judging budget of 81,920 tokens far fewer answers will be cut, so the part of a gain
   that comes from finishing in time shrinks there. I therefore aim at W2 and treat accuracy as the constraint.
4. **The tail is where the tokens are.** In Stage 3's arm C (unedited, card sampling, 32,768 tokens) answers longer
   than 16,384 tokens hold 60% of all tokens and the cut ones 21%. Every edit but dt +1/4 removes a third of the answers
   over 24k on dev-A (32 to 20-22; dt +1/4: 29). With a budget 2.5 times larger at judging, the tail weighs more, not less.

The mechanism, from the code: dt_bias and A_log enter only the per-token decay of the linear-attention state,
exp(-exp(A_log) * softplus(a + dt_bias)), and the state's read-out passes through a gated RMS norm before the output
projection (`core_attn_out = self.norm(core_attn_out, z)`, then `out_proj`, no bias). A faster decay therefore does
not change the size of what the layer writes; it changes how far back the written content reaches. A shift v of
dt_bias multiplies the rate by softplus(x+v)/softplus(x), which is e^v where x is well below zero and tends to 1
where x is large; a shift v of A_log multiplies it by e^v everywhere. That dt +1/2 and alog +1/2 save the same share
of tokens suggests the heads that matter sit where the two coincide, but the weights were not available to check it.

## The candidates

### 1. claude-r2-1: `dt_shift ALL 1`

- **What it changes.** Adds 1 to every entry of dt_bias in the 48 linear-attention layers (the top of the grid). It
  is claude-r1-4, proposed in round 1 and not screened.
- **Mechanism expected.** The same as R0, further: the recurrent state forgets faster, the model stays less long in
  the re-checking that follows its answer, and fewer answers reach the long tail.
- **Support.** Three screened doses on one line (reading 1), with the saving located after the answer (reading 2) and
  no accuracy cost at any dose so far (reading 3). In Stage 3, at the paper's sampling, the same edit at +1/2 also
  shortened the answers both arms finished (8,527 to 7,926 tokens, 291 problems) and was certified more accurate.
- **Goal.** W2. Extrapolated total-token ratio about 0.84 at 32,768 tokens; I expect accuracy at the base's level,
  not above it.
- **What would show it wrong.** Fewer correct answers than the base on dev-A beyond what two edited arms differ by
  (about 7), or a token total no lower than dt +3/4's 0.876: either means the line bends before the grid ends. A rise
  in finished-and-wrong answers on problems that all seven screened arms solved would be the specific sign that the
  re-checking it removes was doing work.

### 2. claude-r2-2: `dt_shift ALL 1; alog_shift ALL 1/2`

- **What it changes.** Candidate 1 plus 1/2 on every entry of A_log in the same 48 layers: the decay rate is
  multiplied by e^0.5 on top of dt +1, at most e^1.5 = 4.5 times the base's rate in a head.
- **Mechanism expected.** The same direction past the edge of the dt grid. It contains candidate 1's term unchanged,
  so the pair isolates what the alog step adds, as claude-r1-2 isolated it from the base.
- **Support.** alog +1/2 alone saved as much as dt +1/2 (0.908 against 0.921) with 175 correct; the two parameters
  multiply in one formula; the read-out is normalised, so a larger decay cannot shrink or blow up the layer's output.
  Nothing screened combines the two, and nothing screened is this strong.
- **Goal.** W2, with a larger margin if it holds: extrapolated ratio about 0.77.
- **What would show it wrong.** Problems lost that candidate 1 keeps. This is the candidate meant to find where
  accuracy starts to pay for the saving; if it finds that point, the result is a boundary, and candidate 1 or
  dt +3/4 is the edit to carry on.

### 3. claude-r2-3: `dt_shift ALL 3/4; gain_scale final_norm ALL 11/10`

- **What it changes.** dt +3/4 (the strongest dose screened) and the gain of the last RMS norm times 11/10. The head
  after that norm is linear with no bias passed, so every logit is multiplied by 11/10: in the sampler's terms the
  unedited model at temperature 0.909 with a presence penalty of 1.36 in place of 1.0 and 1.5.
- **Mechanism expected.** A different lever on the same waste: a sharper distribution starts fewer low-probability
  digressions. It is also the hedge: if dt +1 costs accuracy, this reaches a similar saving from the dose known to be
  safe on practice.
- **Support.** Weak, and stated as such. At dt +1/2 the gain 21/20 used fewer tokens than the gain 19/20: ratio 0.968
  [0.929, 1.007] on the total and 0.961 [0.924, 0.997] as a per-problem geometric mean; against R0 itself, 0.961
  [0.923, 1.001]. The gain 19/20 moved nothing (0.993 against R0). The 21/20 arm lost 1 problem to the base and gained
  8, the fewest losses of the six. In Stage 3, on the 292 problems finished under 16,384 tokens at both samplings,
  temperature 0.6 without a presence penalty had 238 correct against 234 at the card's sampling (4 problems one way,
  0 the other), and no shorter answers (7,636 against 7,442 tokens): a lower temperature did not hurt accuracy there,
  and by itself did not save tokens when the presence penalty was removed with it.
- **Goal.** W2, extrapolated ratio 0.81 to 0.85 depending on whether the gain's effect is real; neutral on W1.
- **What would show it wrong.** A token total not below dt +3/4's 0.876 (then the final-norm gain is not a lever), or
  looping answers: Stage 3's arm at temperature 0.6 and no presence penalty had 25 loops in 490 answers against 0 at
  the card's sampling, and this edit moves part of the way in that direction (temperature 1.0 to 0.91 against 0.6,
  penalty 1.5 to 1.36 against 0). A loop at the judging budget costs
  81,920 tokens, so even a few would undo the saving.

### 4. claude-r2-4: `dt_shift ALL 1; alog_shift ALL 1`

- **What it changes.** Both decay parameters at the top of their grids: at most e^2 = 7.4 times the base's rate.
- **Mechanism expected.** The far end of the ladder 1, 1.5, 2.
- **Support.** Only the line of reading 1, extended to more than twice the largest screened dose. Ranked last for
  that reason: it deserves a slot only if slots are free, and its result is most useful read after candidates 1
  and 2.
- **Goal.** W2, extrapolated ratio about 0.70.
- **What would show it wrong.** Lost problems, most likely among long multi-step ones where the state has to carry
  intermediate results; of the four, this is the one I expect to fail first if the direction has a limit inside
  the family.

## What I chose not to propose

No candidate aims at W1 alone: the practice rows give no edit an accuracy lead that survives the base's unlucky draws
and the cut answers that the judging budget will mostly remove, so fine steps around R0 (dt +3/8, +5/8) would chase
noise. No re-proposal of the unscreened round-1 edits other than dt +1: final_norm 11/10 alone (claude-r1-5) and
19/20 alone (astra-r1-5) leave the one supported lever unused, and the two screened final_norm arms show at most a
3 to 4% effect; alog +1/2 with dt -1/2 (astra-r1-4) sets the two decay terms against each other when both, alone, move
tokens the same way. No q_norm, k_norm, input_layernorm, post_attention_layernorm or linear_attn.norm gains: nothing
in the packets, Stage 3 or the code tells me which direction would help, and none of the six screened edits touches
them, so a slot there would be a first guess with no dose beside it. No half, quarter or single-layer groups: the
paper's own narrower decay edits (time-step bias +3.0 in 7 layers: +0.5 points, not significant; log decay rate
+0.5 in layer 62 and -0.5 in 9 layers: both withdrawn at +0.2 on the session's check, where the all-layer +0.5
scored +2.5) did less than the all-layer +0.5, and without weights
or a per-layer measurement a split would be a guess; it becomes worth a slot only if a strong all-layer dose costs
accuracy and the cost has to be located. No negative shifts: every screened positive dose saved tokens and none
suggests the base forgets too fast.
