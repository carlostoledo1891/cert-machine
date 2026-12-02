# Writes the four candidate files and proposals.json (ranked). Run from the repository root.
import json, os
W = "notes/weight-edits-2026-11-29/round2/claude/work"
MODEL = {"repo": "Qwen/Qwen3.5-27B", "commit": "81a287ca484a5e71148f5beb7f367bb5286d70f9"}
dt = lambda v: {"op": "dt_shift", "group": "ALL", "value": v}
al = lambda v: {"op": "alog_shift", "group": "ALL", "value": v}
fn = lambda v: {"op": "gain_scale", "target": "final_norm", "group": "ALL", "value": v}
C = [
 ([dt("1")],
  "The next dose on the one line the practice runs support: total tokens fell to 0.951, 0.921 and 0.876 of the base's at dt +1/4, +1/2 and +3/4, no arm scored below the base's 174 correct, and the saving sits in the re-checking that follows the first appearance of the answer (77% of the base's tokens in finished answers). Aims at W2 (extrapolated ratio about 0.84) with accuracy held; wrong if it solves fewer problems than the base or saves no more than dt +3/4."),
 ([dt("1"), al("1/2")],
  "The same direction past the edge of the dt grid: alog +1/2 alone cut tokens about as much as dt +1/2 (0.908 against 0.921), and both act only on the decay rate exp(A_log)*softplus(a+dt_bias) of a state whose read-out is RMS-normalised, so they stack to at most e^1.5 times the base's rate. Aims at W2 (extrapolated ratio about 0.77) and shows where accuracy starts to pay for the saving; wrong if it loses problems that dt +1 alone keeps."),
 ([dt("3/4"), fn("11/10")],
  "A second lever on the strongest dose already screened: the final-norm gain is an exact logit scale (temperature 1/s, presence penalty 1.5/s), and at dt +1/2 the gain 21/20 used about 3% fewer tokens than the gain 19/20 (a weak signal: its interval includes zero on the token total), with 8 problems gained on the base and 1 lost. Aims at W2 and hedges the case where dt +1 is too strong; wrong if its tokens are not below dt +3/4's, or if looping answers appear."),
 ([dt("1"), al("1")],
  "The far end of the decay ladder (at most e^2 times the base's rate), ranked last because nothing screened reaches half of it: it earns a slot only as the continuation of candidates 1 and 2. Aims at W2 (extrapolated ratio about 0.70); wrong, and the first of the four expected to show it, if faster forgetting costs solved problems."),
]
out = []
for k, (terms, why) in enumerate(C, 1):
    c = {"family": "F0", "model": MODEL, "id": "claude-r2-%d" % k, "proposer": "claude", "terms": terms, "rationale": why}
    json.dump(c, open(os.path.join(W, c["id"] + ".json"), "w"), indent=1); out.append(c)
json.dump(out, open(os.path.join(W, "proposals.json"), "w"), indent=1)
print("wrote", [c["id"] for c in out])
