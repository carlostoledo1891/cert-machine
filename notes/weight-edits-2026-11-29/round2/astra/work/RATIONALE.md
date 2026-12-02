# Astra's round 2 ranking

The first two slots make different bets. Rank 1 seeks more correct boxes and shorter solutions near the best accuracy observed on dev-A. Rank 2 pursues the clearest trend across the practice rows, the decline in token use as the time-step shift grows.

| Session 1a edit | Correct / 245 | Cut | Mean tokens | Mean tokens on the 164 all arms solved |
| --- | ---: | ---: | ---: | ---: |
| Unedited | 174 | 18 | 12,094 | 9,011 |
| Time-step +1/4 | 175 | 13 | 11,504 | 8,512 |
| Time-step +1/2 (R0) | 182 | 12 | 11,141 | 8,238 |
| Time-step +3/4 | 178 | 10 | 10,589 | 7,884 |
| Log decay rate +1/2 | 175 | 14 | 10,986 | 8,378 |
| Time-step +1/2, final gain ×19/20 | 179 | 11 | 11,068 | 8,247 |
| Time-step +1/2, final gain ×21/20 | 181 | 10 | 10,712 | 8,028 |

The table counts grader refusals as wrong. The last column uses the same problem IDs in every row. On that subset, the mean text length before `</think>` also fell, from 20,288 characters in the base to 18,396 at +3/4. Each arm supplied one draw per problem. In the earlier Stage 3 audit, R0 raised accuracy by 17/490 at the paper's settings and reduced cuts from 165 to 145. That comparison had a 16,384-token cap. With 81,920 tokens at judging, the base has more room to finish, which makes savings on successful answers especially relevant. [Stage 3 certificate, rows B1 and B3](../../../../../certs/qwen-self-rewriting-stage3.json)

## 1. astra-r2-1 — time-step +5/8, final gain ×21/20

**W1 and W2.** Raise `dt_bias` in all 48 linear-attention layers and the effective gain of the last RMS norm by 5%. Faster decay may help the model leave a line of reasoning once it has an answer. Increasing the final gain widens the raw logit gaps at the output head, which may help it commit when a concise answer is already favored. At +1/2 with this gain, the edit gained five correct boxes and lost one among the 226 pairs where both arms finished. All five gains came from base refusals. On `dsr-11325`, for example, the base boxed an equation for the common ratio and the edit boxed the requested value alone. I chose +5/8 to seek some of the token savings at +3/4, where finished pairs broke even at five gains and five losses. More finished wrong boxes at the larger budget would count against W1. A significant accuracy loss would also defeat the W2 bet.

## 2. astra-r2-2 — time-step +1

**W2.** This is the unscreened round 1 proposal `claude-r1-4`. It raises the time step in every linear-attention layer, so each head carries less of its previous state forward at a fixed input. The three screened shift sizes saved 4.9%, 7.9% and 12.4% of mean tokens in ascending order. Even on the common 164 correct answers, +3/4 saved 1,127 tokens per answer. I would take one more quarter-step for a larger saving. The risk is visible on `dsr-04270`, where +3/4 boxed 20 possible counts and the base correctly boxed 21. A significant loss of exact answers, or a mean length close to the base at judging, would defeat this proposal.

## 3. astra-r2-3 — time-step +7/8, log decay rate −1/8

**W1 and W2.** Shift both gate parameters in all 48 linear-attention layers. For fixed input `x = a + dt_bias`, F0 gives a decay rate proportional to `softplus(x)`. The edit multiplies that rate by `exp(−1/8) × softplus(x + 7/8) / softplus(x)` before storage rounding. At very negative inputs the multiplier approaches `exp(3/4)`, matching the +3/4 time-step edit. At zero it is 1.56 versus 1.64 for +3/4. I want the stronger forgetting where a head would otherwise carry state for many steps, with less erasure elsewhere so useful intermediate results survive. The +3/4 row supports the savings side, while its five lost correct boxes on jointly finished problems motivate easing the shift. The packets contain no gate activations, so this attribution is a hypothesis. At very positive inputs the multiplier falls below one, which could let obsolete state survive an intended reset. Longer answers without more correct boxes, or shorter answers with a significant accuracy loss, would count against it.

## 4. astra-r2-4 — time-step +1/2, final gain ×11/10

**W2.** Keep R0's recurrent shift and test a stronger readout. The final norm uses effective weight `1 + w` before the language-model head. Increasing it by 10% favors tokens with larger raw logits and reduces the relative influence of the fixed presence penalty. That may shorten deliberation when the next step is clear, but can also reinforce a repeated mistake. At a fixed +1/2 shift, the 5% gain saved 429 mean tokens against R0. The median paired saving was only 11 tokens, and the two edits solved 181 and 182 problems respectively. I rank the extrapolation fourth because a few long answers can move that mean. If repeated reasoning keeps the mean high or early commitment costs significant accuracy, the larger gain fails its purpose. [Norm implementation](../../../round1/inputs/vllm-v0.33.0/layernorm.py) and [output head](../../../round1/inputs/vllm-v0.33.0/qwen3_5.py)

## Edits left out

I passed over the softer final gain after ×19/20 yielded 179 correct and used almost as many tokens as R0. A uniform positive `alog_shift` accelerated every gate's decay rate by the same factor and gave six gains against five losses overall. That favored using it as a correction to the shape of the time-step edit. I also left out query/key gains and layer-specific shifts. The six packets give a basis for choosing a time-step magnitude, but little evidence for choosing a particular attention depth or a direction for changing full-attention scores.
