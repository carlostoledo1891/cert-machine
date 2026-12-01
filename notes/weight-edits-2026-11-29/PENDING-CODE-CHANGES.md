Superseded 1 Dec by PREREG-draft.md and RED-TEAM-ANSWERS.md; kept as history.

# Pending code changes from the red-team (weight-edits lane)

Written 2026-12-01 ~18:05 UTC by the desk's editor. The rules (`PREREG-draft.md`) and the design
(`instruments/weight-edits/README.md`) already state these fixes. The code below was **not edited**: another agent's
code depends on `family.py` and `self-proposer-prompt.md` right now. Whoever owns the code lands these changes, then
re-runs the checks named under each one. Finding ids refer to `RED-TEAM-ANSWERS.md`.

Each diff was made and tested on a scratch copy of the file as it stood at 17:57 UTC:

| file | sha256 of the version the diff applies to |
|---|---|
| `instruments/weight-edits/family.py` | `925a3859e3c034c8a169c025d38ddb445f5f5265ab3ef00f1f90cb6301a59a12` |
| `instruments/weight-edits/self-proposer-prompt.md` | `fd1a49807974c9ca63b407eaa022565028841347d59ecc364310ee86d973b201` |
| `instruments/weight-edits/cost.py` | `fd5c7515b52bf7ec23693945b7961e82d266a70700099f2b612667e05aea178e` |

All three must land before the rules are sealed. The `describe` output is the self prompt's `{{FAMILY_BLOCK}}`, and the
template's sha256 is sealed with the rules.

## 1. `family.py` (A5-2, A7-1, A7-2, A7-3, A7-5)

What it does:
- **A7-5, admission is total.** `op`, `group` and `target` must be strings, checked before any lookup (a list `op`
  raised `TypeError` at line 179, a dict `group` at line 191). A value must match
  `^-?\d{1,2}(/\d{1,2})?$|^-?\d?\.\d{1,3}$` before `Fraction` reads it: `"1e999999999"` no longer builds 10^999,999,999
  (it ran past 120 s and was killed). `loads_strict` refuses a duplicated JSON key anywhere (it was last-wins). The
  `check` command turns any exception into `{"verdict": "REFUSED", "why": "malformed: …"}`. Three planted refusals
  added: K11 a list op, K12 a duplicated key, K13 `1e999999999`.
- **A5-2.** `describe()` prints a per-term grammar instead of the two-term skeleton. Alphabetical order kept.
- **A7-1.** Docstring only. The spec identity is unchanged, as the desk decided: duplicates are decided by
  `apply_family.py`'s effect key and the patched shard's sha256, which that file already implements. R0's identity stays
  `11b6c22f…b075`; its effect key is `3fd956adbee80d8b011d16e27f278cbc58576830f0e3b180dad546b05914e8bf`.
- **A7-2.** Docstring: the range test is on the rounded value; zero is stored as +0. No behaviour change.
- **A7-3.** The ROLE comment cites `QK-NORM-READ.md` for the fused q/k kernel.
- The `ranges()` docstring says data-relative offsets, which is what it returns (A7-5's nit).

Behaviour changes to know: `"+1/2"` and `"0.5000"` were admitted and are now REFUSED (no leading +, at most three decimal
places). Every grid value, in `fstr` form and as Python prints its float, is still admitted (checked: 0 refused of 44
forms).

Checks after landing (all passed on the scratch copy):
- `python3 -I family.py selftest` → `passed: true`, K1–K13 all caught, R0 48 tensors, `S_ranges_equal: true`, 305
  targets in shard 11.
- `family.py check` on a list `op`, a dict `group`, a duplicated `value`, `"1e999999999"` and a numeric `value`: five
  REFUSED, each at once.
- The README's "10 planted refusals caught" becomes 13.

The callers that parse proposer text should use the same strictness:
- `packet.py` (admit) parses the reply's json block with `json.loads` (line ~288). It should call
  `family.loads_strict`, and catch any exception per item as a refusal, not only `family.Refused`.

~~~~diff
--- a/instruments/weight-edits/family.py
+++ b/instruments/weight-edits/family.py
@@ -18,8 +18,10 @@
   grids      shifts v = k/8, k in -8..8, k != 0;  scales s in {9/10, 19/20, 49/50, 51/50, 21/20, 11/10}
   shape      1 to 6 terms; no two terms may touch the same tensor; every entry of a touched tensor gets the same
              op and value (no per-head values in F0)
-  rounding   rne = the exact rational result rounded once to the stored dtype, to nearest, ties to even; a result
-             outside the normal range, or a base value that is subnormal or not finite, is REFUSED (never clamped)
+  rounding   rne = the exact rational result rounded once to the stored dtype, to nearest, ties to even; the range
+             test is on the rounded value at full precision: a value that does not round to a finite normal number (or
+             zero) is REFUSED, never clamped (IEEE overflow at the top, stricter than IEEE at the bottom); a zero
+             result is stored as +0; a base value that is subnormal or not finite is REFUSED
   excluded   the MTP head (mtp.*), the vision tower (model.visual.*), every matrix
 
 A candidate (JSON):
@@ -27,7 +29,11 @@
    "terms": [{"op": "dt_shift", "group": "ALL", "value": "1/2"},
              {"op": "gain_scale", "target": "post_attention_layernorm", "group": "Q4", "value": "21/20"}]}
 Its identity is the sha256 of the canonical JSON of {family, model, terms}, terms sorted, values as reduced fractions:
-"id" and "proposer" are labels and never part of it, so two proposers who propose the same edit propose one candidate.
+"id" and "proposer" are labels and never part of it. Two different specs can make the same weights (dt_shift ALL 1/2 and
+H1 1/2 + H2 1/2), so duplicates are decided by effect, not by this identity: apply_family.py's effect key (the sorted
+expanded tensor list) and the sha256 of the patched shard 11 (the red-team's A7-1, desk-decided 2026-12-01).
+Values are written as fractions or decimals of at most 2 digits over 2 digits, or 3 decimals; anything else is REFUSED
+before it is read as a number (the red-team's A7-5: "1e999999999" would otherwise build 10^999999999).
 
 usage: python3 family.py check CANDIDATE.json [--header SHARD11.header.json]   prints the identity and the tensors
        python3 family.py selftest [--stage1 DIR]    rounding against independent paths, refusals, and the paper's
@@ -40,6 +46,7 @@
 import json
 import os
 import random
+import re
 import struct
 import sys
 from fractions import Fraction
@@ -77,13 +84,33 @@
     pass
 
 
+def _no_dup_keys(pairs):
+    d = {}
+    for k, v in pairs:
+        if k in d:
+            raise Refused("a duplicated key: %r" % (k,))
+        d[k] = v
+    return d
+
+
+def loads_strict(text):
+    """json.loads that refuses a duplicated key anywhere (the red-team's A7-5); use it for every candidate text"""
+    return json.loads(text, object_pairs_hook=_no_dup_keys)
+
+
 def is_full(l):
     return l % 4 == 3
 
 
+VALUE_RE = re.compile(r"^-?\d{1,2}(/\d{1,2})?$|^-?\d?\.\d{1,3}$")
+
+
 def frac(s):
     if not isinstance(s, str):
         raise Refused("a value must be a string (a fraction or a decimal), got %r" % (s,))
+    if not VALUE_RE.match(s.strip()):
+        raise Refused("malformed value %r: a fraction p/q (at most 2 digits each) or a decimal (at most 3 places)"
+                      % (s[:40],))
     try:
         return Fraction(s.strip())
     except (ValueError, ZeroDivisionError):
@@ -175,6 +202,9 @@
     for t in terms:
         if not isinstance(t, dict) or set(t) - {"op", "group", "target", "value"}:
             raise Refused("a term has the fields op, group, value and (gain_scale only) target: %r" % (t,))
+        for f in ("op", "group", "target"):
+            if f in t and not isinstance(t[f], str):
+                raise Refused("malformed: %s must be a string, got %s" % (f, type(t[f]).__name__))
         op = t.get("op")
         if op not in OPS:
             raise Refused("op must be one of %s" % sorted(OPS))
@@ -215,9 +245,9 @@
 
 
 def ranges(touched, header_path):
-    """byte ranges of the touched tensors in shard 11, from its header (Stage 1 kept it); the data start is read from
-    the 8-byte header length rule: first_byte = 8 + header_len + data_offsets[0], with header_len given by Stage 1's
-    own ranges (checked in the selftest)"""
+    """the touched tensors' data_offsets in shard 11 (relative to the start of the data section, NOT file offsets),
+    from its header (Stage 1 kept it); a file offset is 8 + header_len + data_offsets[0], with header_len given by
+    Stage 1's own ranges (checked in the selftest)"""
     h = json.load(open(header_path))
     out = []
     for n, dtype, *_ in touched:
@@ -293,6 +323,14 @@
         caught["K10_subnormal_base"] = False
     except Refused:
         caught["K10_subnormal_base"] = True
+    for k, text in (("K11_list_op", '{"op": ["dt_shift"], "group": "ALL", "value": "1/2"}'),
+                    ("K12_duplicate_key", '{"op": "dt_shift", "group": "ALL", "value": "1/2", "value": "1/4"}'),
+                    ("K13_huge_exponent", '{"op": "dt_shift", "group": "ALL", "value": "1e999999999"}')):
+        try:
+            resolve(dict(base, terms=[loads_strict(text)]))
+            caught[k] = False
+        except Refused:
+            caught[k] = True
     rep["K_refusals_caught"] = caught
     # I: identity ignores labels and term order; equal values written differently are one candidate
     a = dict(base, id="x", proposer="p", terms=[{"op": "dt_shift", "group": "ALL", "value": "1/2"},
@@ -336,7 +374,8 @@
     return rep
 
 
-# what each target is in the computation (vLLM 0.33.0: qwen_gdn_linear_attn.py, layernorm.py), stated as formulas only
+# what each target is in the computation (vLLM 0.33.0: qwen_gdn_linear_attn.py, layernorm.py; q_norm / k_norm also in
+# the fused QK-norm-RoPE kernel, which reads w + 1.0: notes/weight-edits-2026-11-29/QK-NORM-READ.md), formulas only
 ROLE = {
     "dt_bias": "per head: the time step is softplus(a + dt_bias), a computed from the token",
     "A_log": "per head: the state decay is exp(-exp(A_log) * softplus(a + dt_bias)) per token",
@@ -376,10 +415,12 @@
             "gets the same value. The result is rounded once to the stored precision; a value outside its range is "
             "refused." % MAX_TERMS,
             "",
-            "Syntax of one edit (values as fractions or decimals, exactly from the lists above):",
-            '  {"terms": [{"op": "<alog_shift | dt_shift>", "group": "<group>", "value": "<v>"},',
-            '             {"op": "gain_scale", "target": "<target>", "group": "<group>", "value": "<s>"}]}',
-            "An edit may hold any mix of terms, of any of the three ops, up to %d." % MAX_TERMS]
+            "Syntax. An edit is {\"terms\": [<term>, ...]} with 1 to %d terms. Each term is one of:" % MAX_TERMS,
+            '  {"op": "alog_shift", "group": "<group>", "value": "<v>"}',
+            '  {"op": "dt_shift", "group": "<group>", "value": "<v>"}',
+            '  {"op": "gain_scale", "target": "<target>", "group": "<group>", "value": "<s>"}',
+            "Terms may be of any ops, in any order and mix. Values are written as fractions or decimals, exactly from "
+            "the lists above."]
     return "\n".join(out) + "\n"
 
 
@@ -398,7 +439,7 @@
         sys.exit(0 if rep["passed"] else 1)
     if len(a) >= 2 and a[0] == "check":
         try:
-            ident, body, touched = resolve(json.load(open(a[1])))
+            ident, body, touched = resolve(loads_strict(open(a[1], encoding="utf-8").read()))
             out = {"verdict": "ADMITTED", "identity": ident, "canonical": json.loads(body), "tensors": len(touched),
                    "entries_by_tensor": None}
             if "--header" in a:
@@ -406,6 +447,8 @@
                 out["entries_by_tensor"] = {n: sh for n, _, _, sh in rs}
         except Refused as e:
             out = {"verdict": "REFUSED", "why": str(e)}
+        except Exception as e:   # admission is total: nothing but ADMITTED or REFUSED leaves this command
+            out = {"verdict": "REFUSED", "why": "malformed: %s: %s" % (type(e).__name__, str(e)[:200])}
         print(json.dumps(out, indent=1))
         sys.exit(0 if out["verdict"] == "ADMITTED" else 2)
     sys.exit(__doc__)
~~~~

## 2. `self-proposer-prompt.md` (A5-2, A5-3, A5-4, A5-5, A5-6, A9-8)

What it does:
- **A9-8.** "Mon 1 Dec" becomes "Tue 1 Dec" (and the red-team is in the past tense, with a pointer to the answers).
- **A5-3.** Inside the template, the failures sentence says "graded wrong" (the qualifying rule is grade3 WRONG only;
  "or did not finish" goes). The qualifying rule, the key order, the excerpt's grade line with grade3's three named
  reasons ("an empty \boxed{}" added), and "k keeps its key order" in the truncation rule. The neutrality line "Nothing
  is said about lengths, cut-offs or loops" is replaced: it was false (V3 cites it as README l.127; the line is this
  file's l.127).
- **A5-2 / A5-4.** The `{{FAMILY_BLOCK}}` slot says "per-term grammar"; the neutrality list says the only worked
  examples are the table's screened edits.
- **A5-5 / A7-1.** The slot-filling step checks no-ops and duplicates by identity, effect key and patched shard 11,
  against every committed agent-arm proposal (screened or not), every screened candidate and the round's earlier
  admissions.
- **A5-6.** The publish step records the funnel counts.
- A5-1 needs no change here (one gaps sentence in the rules).

The template text changes (one sentence), so its sha256 changes. Computed as `packet.py`'s `template()` reads it (the
lines between `<<<TEMPLATE` and `TEMPLATE>>>`, joined, plus a final newline):
- before: `625d41f50257eb2bf650bb7d93e535ec0ef1b87107335c5ea367e08cb35abddc` (2,138 characters)
- after: `447daca293d5d0b3e93e5b8919a9ee137ff73f5f076957f54bf825b2aaeb7070` (2,120 characters)

The "after" hash is the one to seal, unless something else in the template changes before the seal.

~~~~diff
--- a/instruments/weight-edits/self-proposer-prompt.md
+++ b/instruments/weight-edits/self-proposer-prompt.md
@@ -1,7 +1,8 @@
 # The self-proposer's prompt (template), weight-edits lane, self arm
 
-Drafted 2026-11-29 at 04:06 UTC by the desk. Astra red-teams it on Mon 1 Dec
-(`notes/weight-edits-2026-11-29/RED-TEAM-BRIEF.md`). Its hash is then sealed with the rules. The rules are in
+Drafted 2026-11-29 at 04:06 UTC by the desk. Astra red-teamed it on Tue 1 Dec
+(`notes/weight-edits-2026-11-29/RED-TEAM-BRIEF.md`; answers in `RED-TEAM-ANSWERS.md`). Its hash is then sealed with the
+rules. The rules are in
 `notes/weight-edits-2026-11-29/PREREG-draft.md`, under "The self arm".
 
 **What is hashed.** The template is the text between the line `<<<TEMPLATE` and the line `TEMPLATE>>>` below. It
@@ -29,7 +30,7 @@
 
 {{RESULTS_TABLE}}
 
-Below are {{N_SHOWN}} of the {{N_TOTAL}} practice answers of your unedited weights that were graded wrong or did not finish. They are in a fixed order. Each shows the problem, the reference answer, how the answer ended, its length in tokens, and the last 1,500 characters of the answer.
+Below are {{N_SHOWN}} of the {{N_TOTAL}} practice answers of your unedited weights that were graded wrong. They are in a fixed order. Each shows the problem, the reference answer, how the answer ended, its length in tokens, and the last 1,500 characters of the answer.
 
 {{FAILURES}}
 
@@ -43,7 +44,7 @@
 | `{{ROUND}}` | `S1` or `S2` |
 | `{{N_DEV}}` | `245` (dev-A) |
 | `{{N_SLOTS}}` | 3 in S1, 2 in S2 |
-| `{{FAMILY_BLOCK}}` | the exact output of `python3 -I family.py describe` at the pinned commit (moves in alphabetical order, the role of each tensor as a formula, the grids, the groups, the shape rules, the syntax with placeholders only). It ends with a newline |
+| `{{FAMILY_BLOCK}}` | the exact output of `python3 -I family.py describe` at the pinned commit (moves in alphabetical order, the role of each tensor as a formula, the grids, the groups, the shape rules, the syntax as a per-term grammar with placeholders only). It ends with a newline |
 | `{{N_ROWS}}` | the number of rows of the table |
 | `{{RESULTS_TABLE}}` | one row per dev-A arm the round is entitled to (S1: session 1a's arms; S2: those plus its own S1 arms), in the order the arms were run, in the format below |
 | `{{N_SHOWN}}`, `{{N_TOTAL}}` | the excerpts kept after truncation, and all that qualify |
@@ -74,14 +75,15 @@
 --- {{k}}. problem {{id}} ---
 Problem: {{problem text; if longer than 2,000 characters, its first 2,000 characters and " [cut]"}}
 Reference answer: {{the gold answer as stored in the pool}}
-Ended: {{"stopped" | "cut at the token limit"}}, {{tokens}} tokens; graded {{"wrong" | "wrong: the thinking never closed" | "wrong: no \boxed{} after the thinking"}}
+Ended: {{"stopped" | "cut at the token limit"}}, {{tokens}} tokens; graded wrong{{": " + grade3's reason if it is one of "the thinking never closed", "no closed \boxed{} after the thinking", "an empty \boxed{}"}}
 Last 1,500 characters of the answer:
 {{the last 1,500 characters of the raw answer}}
 ```
 
-- **Which answers qualify:** the unedited weights' dev-A answers that `grade3.py` grades WRONG, or whose finish reason
-  is `length`. A REFUSED answer is not known to be wrong and is not shown.
-- **Order and numbering:** in ascending problem id, k = 1, 2, … in that order.
+- **Which answers qualify:** the unedited weights' dev-A answers that `grade3.py` grades WRONG (whatever their
+  finish reason). CORRECT and REFUSED answers are not shown.
+- **Order and numbering:** by the dev draw's `key` (the sha256 sort key of the public draw), ascending, k = 1, 2, … in
+  that order; truncation drops the highest k.
 - **Inside excerpts:** the strings `<think>` and `</think>` are written as `[think]` and `[/think]`, and three
   backticks as three apostrophes. Nothing else is changed.
 
@@ -90,7 +92,7 @@
 1. Render the template with every qualifying excerpt.
 2. Count the prompt's tokens as sent: the length of the pinned tokenizer's `apply_chat_template` over the one user turn,
    with `add_generation_prompt=True`, `enable_thinking=True`, `tokenize=True`.
-3. While the count is above 16,000, drop the excerpt with the highest k, re-number nothing (k keeps its id order), set
+3. While the count is above 16,000, drop the excerpt with the highest k, re-number nothing (k keeps its key order), set
    `{{N_SHOWN}}` to the excerpts kept, and re-render and re-count.
 4. If the prompt is still above 16,000 with no excerpts, the round is REFUSED and recorded, and no request is sent.
    This cannot happen at these sizes: the template, the family block and a 10-row table of edits of up to 6 terms come
@@ -111,9 +113,13 @@
 4. **Check each edit.** Wrap each item as `{"family": "F0", "model": <pinned>, "id": "self-<ROUND>-<k>-<i>",
    "proposer": "Qwen3.5-27B (self)", "terms": <terms>}` and run it through `family.py check`. ADMITTED or REFUSED, the
    reason is recorded.
-5. **Fill the slots.** By sample k, then list order i: an admitted edit takes the next slot unless its identity
-   duplicates an already screened candidate of either arm, or an earlier admission of this round.
-6. **Publish.** Every reply is published in full, with every admission and every refusal.
+5. **Fill the slots.** By sample k, then list order i: an admitted edit takes the next slot unless it is a no-op (no
+   byte of the base changes, REFUSED) or it duplicates, by identity, effect key or patched shard 11, any committed
+   agent-arm proposal (R0, rounds 1 and 2, screened or not), any screened candidate, or an earlier admission of this
+   round.
+6. **Publish.** Every reply is published in full, with every admission and every refusal. Each round's record gives the
+   counts at every step: requests, replies with the thinking closed, replies with a block, blocks that parse as a
+   list, items read, items admitted, duplicates, slots filled.
 
 ## Neutrality: what is deliberately left out, and why
 
@@ -123,8 +129,10 @@
 - **Any hint of direction:**
   - The moves and targets are listed alphabetically.
   - The roles of the tensors are stated as formulas, with no claim about what an edit does.
-  - The syntax uses placeholders, never a worked example.
-  - Nothing is said about lengths, cut-offs or loops beyond the grading rule, which every proposer must know.
+  - The syntax uses placeholders only; the only worked examples are the screened edits in the results table, which
+    every proposer also sees.
+  - Lengths and cut-offs appear only as the facts the agents' packets also carry: the table's finished, cut and
+    mean-token columns, and each excerpt's finish line.
 - **Who proposed what:** no names, no labels, no identity hashes. Rows are ordered by run time, not by result.
 - **No pressure to fill slots:** "You may propose fewer, or none."
 - **The agent briefs carry the "Settings of every run" paragraph and the chance sentence verbatim**, so both arms get
~~~~

## 3. `cost.py` (A6-1, A6-2, A6-3, A9-6)

Not one of the two files named as blocked, but the rules quote its output, so it is listed here rather than edited
under another agent. What it does:
- **A6-1.** The docstring says the 1.10 has no derivation and how 1b's calibration gives the S82 bulk and tail,
  measured separately.
- **A6-3.** `--bulk82 S --tail82 S` re-costs every S82 row (session 2 included) from 1b's measured values; the first
  line of the output says "measured in 1b" instead of "assumed".
- **A6-2.** "bounded by a lone sequence's speed" becomes "estimated at 45 tokens/s per sequence (Stage 3 measured 50–59
  with 7–11 in flight)".
- **A9-6.** The power header says "W-a alone, normal approximation (the whole bar passes less often)".

Checked on the scratch copy: without the new flags every printed number is unchanged (the output differs only in the
power header line). With `--bulk82 10.5 --tail82 2000` the first line reads "10.500 at 81,920 (measured in 1b); tail
570 s / 2000 s". A6-7 (16,953 s) is a README number; `cost.py` prints only hours for 1c, which do not change.

~~~~diff
--- a/instruments/weight-edits/cost.py
+++ b/instruments/weight-edits/cost.py
@@ -11,11 +11,16 @@
 ASSUMED (not measured; the pre-registration says so):
   S82, the card's 81,920 tokens: tokens per answer x 1.32 (C's 42 cut answers, 8.6%, all run to 81,920) and x 1.10
   for the longer contexts in the cache; the tail grows by (81,920 - 32,768) / 45 s (one sequence alone at 45
-  tokens/s, conservative: in C's last 30 s one sequence made 1,930 tokens, ~64 tokens/s)
+  tokens/s; in C's last 30 s one sequence made 1,930 tokens, ~64 tokens/s). The 1.10 has no derivation: C's bulk was
+  already bound by the KV cache at 32,768, so S82 may run slower (the red-team's A6-1).
+  At S82 the per-answer rate and the tail are taken from 1b's calibration (--bulk82, --tail82): tail = the time from
+  the last moment with more than 50 sequences in flight to the arm's end; bulk = (wall - tail) / 245. Session 2 is
+  always re-costed this way before its create (A6-3).
   discordance D (share of problems where two arms differ) = 0.20 at temperature 1.0 (Stage 3: A vs B 0.153 at 0.6)
   the self-proposer (the served base, prompted as proposer): one batch of 8 answers of at most 16,384 tokens each,
-  bounded by a lone sequence's 45 tokens/s (16,384 / 45 = 364 s), at most 2 batches per round
-usage: python3 cost.py [--price 5.29]
+  estimated at 45 tokens/s per sequence (Stage 3 measured 50-59 tokens/s per sequence with 7-11 in flight;
+  16,384 / 45 = 364 s), at most 2 batches per round (A6-2)
+usage: python3 cost.py [--price 5.29] [--bulk82 S --tail82 S]   (the last two: 1b's measured S82 calibration)
 MIT"""
 import math
 import sys
@@ -24,11 +29,12 @@
 C_WALL, C_TAIL, N0 = 3675.6, 570.0, 490
 BULK32 = (C_WALL - C_TAIL) / N0                      # s per answer in the bulk, 32,768 tokens
 TAIL32 = C_TAIL
-BULK82 = BULK32 * 1.32 * 1.10
-TAIL82 = C_TAIL + (81920 - 32768) / 45.0
+BULK82 = float(sys.argv[sys.argv.index("--bulk82") + 1]) if "--bulk82" in sys.argv else BULK32 * 1.32 * 1.10
+TAIL82 = float(sys.argv[sys.argv.index("--tail82") + 1]) if "--tail82" in sys.argv else C_TAIL + (81920 - 32768) / 45.0
+MEASURED82 = "--bulk82" in sys.argv and "--tail82" in sys.argv
 RESTART = 120.0                                      # a fresh server per candidate (the reload path)
 FIXED = 1800.0                                       # create, image, download, hashes, setup, base server, reserve
-SELF_BATCH = 16384 / 45.0                            # one batch of 8 proposals, bounded by one sequence's speed
+SELF_BATCH = 16384 / 45.0                            # one batch of 8 proposals, estimated at 45 tokens/s per sequence
 SELF_ROUND = 2 * SELF_BATCH + RESTART                # at most 2 batches, on a freshly started base server
 ALPHA = 0.05 / 4                                     # at most 4 finalist looks on test-1 (3 agent + 1 self)
 D = 0.20
@@ -55,8 +61,8 @@
 
 
 def main():
-    print("price US$%.2f/h; bulk %.3f s/answer at 32,768 (measured), %.3f at 81,920 (assumed); tail %.0f s / %.0f s"
-          % (PRICE, BULK32, BULK82, TAIL32, TAIL82))
+    print("price US$%.2f/h; bulk %.3f s/answer at 32,768 (measured), %.3f at 81,920 (%s); tail %.0f s / %.0f s"
+          % (PRICE, BULK32, BULK82, "measured in 1b" if MEASURED82 else "assumed", TAIL32, TAIL82))
     rows = [
         ("dev screen, one candidate, dev-A 245, S32", arm(245, BULK32, TAIL32)),
         ("dev base, dev-A + dev-B 490, S32", arm(490, BULK32, TAIL32)),
@@ -91,7 +97,8 @@
     print("\ndeadline rule: DEADLINE = POD_START + CAP / PRICE h - 900 s; at US$%.2f/h a US$32 cap gives %.2f h of pod"
           % (PRICE, 32 / PRICE))
     # power of the one-sided exact sign test, normal planning approximation, one answer per problem
-    print("\npower, one-sided, alpha 0.05/4 (z %.3f) and 0.05 (z %.3f); SE = sqrt(D/n), D = %.2f" % (zq(ALPHA), zq(0.05), D))
+    print("\npower of W-a alone, normal approximation (the whole bar passes less often; A9-6), one-sided, alpha 0.05/4"
+          " (z %.3f) and 0.05 (z %.3f); SE = sqrt(D/n), D = %.2f" % (zq(ALPHA), zq(0.05), D))
     print("| n | SE (points) | true +2 | +3 | +4 | +5 | at alpha 0.05: +3 |\n|---|---|---|---|---|---|---|")
     for n in (245, 490, 1000, 1470, 2000):
         se = math.sqrt(D / n) * 100
~~~~

## 4. Requirements on the rest of the lane's code

These files are being written by another agent today; most already carry the fix. The status column is what the
desk's editor read at 17:57 UTC by header and grep, not a review. Each line is a requirement the rules now state.

| finding | file | requirement | seen at 17:57 UTC |
|---|---|---|---|
| A3-1 | `draw_sets.py`, `sealed-draw.sh`, `unseal.sh` | two packages, two passphrases; an unlock decrypts one package only | in the headers |
| A3-2 | same | no plaintext test set or salt on disk: tar in memory, pipe to openssl, check through a pipe; delete ciphertexts on failure | in the headers |
| A3-5 | same | SEALED.json: hashes and counts only; class mix published at the unlock | in the headers (`class_mix_published_now` at unseal) |
| A8-4 | `unseal.sh` | the pod's generation file carries id, problem and seed only | in the header (`test-N-gen.jsonl`) |
| A9-2 | `draw_sets.py` | E5 before every draw, on the pool and MATH-500 | **differs from the rule**: the code excludes a prompt over 2,048 UTF-8 **bytes** (an upper bound on tokens, since no tokenizer is on the desk); the rule says over 2,048 **tokens** by the pinned tokenizer. See "Open for the desk" |
| A9-1 | `record.py` | P3: each response's prompt token count equals the desk's count of the same prompt | **differs from the rule**: the code checks `prompt_tokens_within_bound`. Same cause as E5 |
| A6-4 | `run.sh` | deadline and self-delete armed first, from the environment alone; no `sleep infinity`; a failure deletes the pod at once | in the code (lines 15, 43–44) |
| A3-6 | `run.sh`, `setup.sh` | every fetched file checked against CODE.sha256, whose hash is CODE_LIST_SHA (from FINALISTS.json in sessions 2 and 3); the code's address not overridable | in the code (`CODE_URL` derived from AUDIT_SHA; lines 93–98) |
| A9-1 | `run.sh` | the declared serve line only, no fallback; S82 `--max-model-len 83968`; max_tokens never changed per request | no fallback and 83968 in the code; max_tokens not checked |
| A9-3 | `run.sh` | writers waited on by PID, killed at DEADLINE; final lines before the final seal; nothing sealed written after it | in the header (line 25) and the seal step (lines 234–244) |
| A1-3, A1-4, A1-6, A1-7 | `record.py` | the adverse reading per grader (reverse for REFUTED), floor and ceiling COMPUTED; W-c2 as the harm test at 0.05; drift on three-valued verdicts per arm per set | in the header and code (W-c2 `harm`, `drift`) |
| A9-1, A9-7 | `record.py` | declared sampling and engine line as constants; P4 gates W and X rows; one dict of what each failure voids | in the code (line ~363 "DECLARED values"; the effects dict at lines ~66–72) |
| A9-9 | `record.py` | flat input to `stats3.js`, G2 self-test on one known case first | in the code (`g2_selftest`) |
| A4-5 | `record.py` | Python and node versions recorded; one named interpreter | in the code (`versions()`) |
| A8-2 | `record.py` | X1 only on a delivered record that passes P1–P4, K6 and one response per id | named in the code (line ~711); not reviewed |
| A9-3 | `record.py` | a seal mismatch is never repaired; the rows needing the file are REFUSED | in the code (line 72, 285) |
| A4-1, A4-2, A4-4, A4-5 | `answer_rule.py`, `answer_rule.js` | R1–R5 in front of each pinned grader; planted controls part of G0 | both files exist with R1–R5 in their headers |
| A5-3 | `packet.py` | excerpts: grade3 WRONG only, dev draw key order, the three reason labels | in the code (lines 174–189) |
| A5-5 | `plan.py`, `packet.py` | a self proposal equal to any committed agent-arm proposal, screened or not, is a duplicate | in `plan.py` (lines 27, 205–206); `packet.py`'s header still says "every screened candidate" only |
| A5-6 | `self_propose.py`, `packet.py` | the round record gives the funnel counts (requests, thinking closed, a block, parses as a list, items read, admitted, duplicates, slots filled) | not seen |
| A7-5 | `packet.py` | parse the reply's block with `family.loads_strict` (after §1 lands); any exception on an item is a refusal | not yet (`json.loads`, line ~288; catches `family.Refused` only) |
| A7-1 | `apply_family.py`, `plan.py` | effect key and patched shard sha256 decide duplicates; a shard equal to the base's is a no-op, REFUSED before any server | in the code |
| A7-2 | `verify_family_torch.py` | the second reader applies F0's +0 rule for a zero result | in the header (R3: "zero iff t = 0 (and then +0)") |
| A6-5 | the desk's pull loop | the balance read at every pull; delete the pod below US$2 above the remaining projection | not code in this folder |
| A8-3 | the desk | RunPod's pod and billing list for the lane's window, published with the records | at the end of the lane |
| A6-8 | the desk | `corpus/weight-edits/spend.json`: every pod's billed charge, create to confirmed delete | not created yet |

## Open for the desk

- **No tokenizer on the desk.** The rules (A9-2's E5 and A9-1's P3 token count) say "by the pinned tokenizer". The code
  uses a byte bound instead, because the Mac holds no Qwen tokenizer. The byte bound is stricter for E5 (it excludes
  every prompt that could exceed 2,048 tokens, and possibly some that would not) and weaker for P3 (a bound, not an
  equality). Either the desk fetches the pinned `tokenizer.json` (its sha256 is in Stage 3's PINS.json) and the code
  counts tokens, or the rules are amended to the byte bound for E5 and to the bound for P3, before the dev draw. The
  rules now say tokens, as the desk decided.
- **Norm readings before round 1.** The rules admit `linear_attn.norm`, input_layernorm, post_attention_layernorm and
  the final norm only after a file-and-line reading is recorded. The self arm admits on the pod by `family.py check`,
  which does not know whether a reading exists. The readings should be committed before round 1, or the manifest
  should list the admissible targets.
