# The self-proposer's prompt (template), weight-edits lane, self arm

Drafted 2026-11-29 at 04:06 UTC by the desk. Astra red-teamed it on Tue 1 Dec
(`notes/weight-edits-2026-11-29/RED-TEAM-BRIEF.md`; answers in `RED-TEAM-ANSWERS.md`). Its hash is then sealed with the
rules. The rules are in
`notes/weight-edits-2026-11-29/PREREG-draft.md`, under "The self arm".

**What is hashed.** The template is the text between the line `<<<TEMPLATE` and the line `TEMPLATE>>>` below. It
starts on the line after the opening marker and ends with the newline before the closing marker, read as UTF-8 bytes.
Its sha256 is the one sealed. Everything else in this file is instructions for the builder (`packet.py self`) and
notes for the readers. None of it is sent to the model.

**How it is sent.**
- One user turn through the pinned chat template, with `add_generation_prompt` and `enable_thinking=True`. It goes as
  a raw prompt to `/v1/completions` on the unedited base's server: the S32 engine, `--max-model-len 34816`.
- Sampling: the card's thinking line (T 1.0, top-p 0.95, top-k 20, min-p 0, presence 1.5, repetition 1.0), max_tokens
  16,384, n = 1 per request.
- Each round sends 8 requests with seeds int(sha256("weight-edits-self|" + ROUND + "|" + k)[:8], 16) & 0x7fffffff, for
  k = 0…7. A second batch, k = 8…15, is sent only if the first leaves slots empty.

<<<TEMPLATE
You are Qwen3.5-27B. This is round {{ROUND}} of a search for edits to your own weights.

An edit changes a few small tensors of your weights, using only the allowed moves listed below. A program checks every edit you propose; anything outside the allowed moves is refused and not run. Each edit that passes the check is applied to your weights and run on the same {{N_DEV}} practice problems as every row of the results table below, with the same settings, and a program grades the answers against the reference answers. Later, edits are judged on other problems that you have not seen.

Settings of every run: thinking on; temperature 1.0, top-p 0.95, top-k 20, min-p 0, presence penalty 1.5, repetition penalty 1.0; at most 32,768 new tokens per answer on the practice problems, and at most 81,920 on the problems used for judging. Each problem is given as the problem text followed by "Please reason step by step, and put your final answer within \boxed{}." An answer counts as correct only if its thinking closed and the last \boxed{} after the thinking equals the reference answer. An answer that is still thinking when it reaches the token limit counts as wrong.

{{FAMILY_BLOCK}}
Results so far on the {{N_DEV}} practice problems. There are {{N_ROWS}} rows, in the order they were run. Each row is one answer per problem, so a difference of a few points between two rows can arise by chance.

{{RESULTS_TABLE}}

Below are {{N_SHOWN}} of the {{N_TOTAL}} practice answers of your unedited weights that were graded wrong. They are in a fixed order. Each shows the problem, the reference answer, how the answer ended, its length in tokens, and the last 1,500 characters of the answer.

{{FAILURES}}

Your task: propose up to {{N_SLOTS}} edits, using only the allowed moves, that you expect to make more of your answers correct at the settings above, or to keep as many correct while using fewer tokens. You may propose fewer, or none. After your thinking, end your reply with one fenced block that begins with ```json and holds a JSON list of edits, each written in the syntax above. Only the last such block in your reply is read, and only its first {{N_SLOTS}} edits.
TEMPLATE>>>

## The slots (filled mechanically by `packet.py self`; nothing else is ever inserted)

| slot | filled with |
|---|---|
| `{{ROUND}}` | `S1` or `S2` |
| `{{N_DEV}}` | `245` (dev-A) |
| `{{N_SLOTS}}` | 3 in S1, 2 in S2 |
| `{{FAMILY_BLOCK}}` | the exact output of `python3 -I family.py describe` at the pinned commit (moves in alphabetical order, the role of each tensor as a formula, the grids, the groups, the shape rules, the syntax as a per-term grammar with placeholders only). It ends with a newline |
| `{{N_ROWS}}` | the number of rows of the table |
| `{{RESULTS_TABLE}}` | one row per dev-A arm the round is entitled to (S1: session 1a's arms; S2: those plus its own S1 arms), in the order the arms were run, in the format below |
| `{{N_SHOWN}}`, `{{N_TOTAL}}` | the excerpts kept after truncation, and all that qualify |
| `{{FAILURES}}` | the excerpts, in the format below, separated by one blank line |

**The results table.** Plain text, one header line, one line per arm, the columns separated by ` | `:

```
row | edit | correct of 245 | change from row 1, points | finished | correct when both finished, change, points | cut at the limit | mean tokens
1 | none (unedited weights) | <n> | - | <n> | - | <n> | <n>
2 | {"terms":[...]} | <n> | <+x.x or -x.x> | <n> | <+x.x or -x.x> | <n> | <n>
```

- **Row 1** is always the unedited weights' dev-A arm.
- **Other rows:**
  - `edit` is the candidate's canonical terms, exactly as `family.py check` prints them, so equal edits print
    equally.
  - Numbers come from the Python grader's floor (REFUSED counted wrong).
  - "change" is the paired δ against row 1, in points with one decimal and a sign.
  - "finished" counts the answers that stopped before the limit with the thinking closed and a `\boxed{}` after it.
  - "correct when both finished" is δ_F against row 1.
- **Not shown:** who proposed a row, its identity hash, and any label such as "R0" or "reference". The paper's edit
  appears as an ordinary row, with its terms.

**An excerpt.**

```
--- {{k}}. problem {{id}} ---
Problem: {{problem text; if longer than 2,000 characters, its first 2,000 characters and " [cut]"}}
Reference answer: {{the gold answer as stored in the pool}}
Ended: {{"stopped" | "cut at the token limit"}}, {{tokens}} tokens; graded wrong{{": " + grade3's reason if it is one of "the thinking never closed", "no closed \boxed{} after the thinking", "an empty \boxed{}"}}
Last 1,500 characters of the answer:
{{the last 1,500 characters of the raw answer}}
```

- **Which answers qualify:** the unedited weights' dev-A answers that `grade3.py` grades WRONG (whatever their
  finish reason). CORRECT and REFUSED answers are not shown.
- **Order and numbering:** by the dev draw's `key` (the sha256 sort key of the public draw), ascending, k = 1, 2, … in
  that order; truncation drops the highest k.
- **Inside excerpts:** the strings `<think>` and `</think>` are written as `[think]` and `[/think]`, and three
  backticks as three apostrophes. Nothing else is changed.

## The truncation rule (16,000 tokens)

1. Render the template with every qualifying excerpt.
2. Count the prompt's tokens as sent: the length of the pinned tokenizer's `apply_chat_template` over the one user turn,
   with `add_generation_prompt=True`, `enable_thinking=True`, `tokenize=True`.
3. While the count is above 16,000, drop the excerpt with the highest k, re-number nothing (k keeps its key order), set
   `{{N_SHOWN}}` to the excerpts kept, and re-render and re-count.
4. If the prompt is still above 16,000 with no excerpts, the round is REFUSED and recorded, and no request is sent.
   This cannot happen at these sizes: the template, the family block and a 10-row table of edits of up to 6 terms come
   to at most about 3,500 tokens.
5. The final prompt, its token count, its sha256 and the list of dropped ids are written to
   `/results/self/<ROUND>/prompt.json` before any request.

16,000 prompt tokens + 16,384 output tokens = 32,384, within the server's 34,816.

## The output contract (read by `self_propose.py`)

1. **Find the reply.** Take the text after the reply's first `</think>`. If there is none (the sample was cut while
   thinking), the sample gives no edit.
2. **Find the block.** Take the last fenced block that opens with ```` ```json ```` and closes with ```` ``` ````.
   There is no other fallback: no block, no edit.
3. **Read the list.** The block must parse with `json.loads` as a list. Read at most its first `N_SLOTS` items. Each
   item must be an object with a `terms` list. Other keys are ignored and recorded.
4. **Check each edit.** Wrap each item as `{"family": "F0", "model": <pinned>, "id": "self-<ROUND>-<k>-<i>",
   "proposer": "Qwen3.5-27B (self)", "terms": <terms>}` and run it through `family.py check`. ADMITTED or REFUSED, the
   reason is recorded.
5. **Fill the slots.** By sample k, then list order i: an admitted edit takes the next slot unless it is a no-op (no
   byte of the base changes, REFUSED) or it duplicates, by identity, effect key or patched shard 11, any committed
   agent-arm proposal (R0, rounds 1 and 2, screened or not), any screened candidate, or an earlier admission of this
   round.
6. **Publish.** Every reply is published in full, with every admission and every refusal. Each round's record gives the
   counts at every step: requests, replies with the thinking closed, replies with a block, blocks that parse as a
   list, items read, items admitted, duplicates, slots filled.

## Neutrality: what is deliberately left out, and why

- **The paper and its claims, and the audit's findings** (Stage 3's numbers and readings). The agent proposers may read
  both. The prompt carries only the dev results, because a summary of the rest would be our wording, and its 16,000
  tokens cannot hold the records themselves. This asymmetry is declared in the rules' gaps.
- **Any hint of direction:**
  - The moves and targets are listed alphabetically.
  - The roles of the tensors are stated as formulas, with no claim about what an edit does.
  - The syntax uses placeholders only; the only worked examples are the screened edits in the results table, which
    every proposer also sees.
  - Lengths and cut-offs appear only as the facts the agents' packets also carry: the table's finished, cut and
    mean-token columns, and each excerpt's finish line.
- **Who proposed what:** no names, no labels, no identity hashes. Rows are ordered by run time, not by result.
- **No pressure to fill slots:** "You may propose fewer, or none."
- **The agent briefs carry the "Settings of every run" paragraph, the chance sentence and the task sentence (both
  claims: more correct, or as many correct with fewer tokens) verbatim**, so both arms get
  the same facts about how they are judged.
