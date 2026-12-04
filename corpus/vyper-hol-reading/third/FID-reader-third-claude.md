# Reader document

**Reader model:** Claude, model name "Fable 5.2" (model ID `claude-fable-5-2`), as reported by my runtime; I cannot verify it further.

**Pin check:** `git rev-parse HEAD` in `~/Projects/vyper-hol-scout/dossier-35a5eb12` printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. `git status --short` printed nothing. There is no `.holbuild` directory in the clone, so no built objects were available.

**How I read:**
- Text only: `cat`, `grep`/`git grep`, `sed`, `wc`, `awk`, `shasum`.
- One `python3 -I` one-off of my own turned the served HTML into text.
- Two `awk` one-offs of my own did comment-aware text counts over the tracked `.sml` files.
- Nothing from the clone was built, run or executed. No network. No file was written outside my scratch folder.

## Files read and hashes (sha256)

Sources and brief:

| file | sha256 |
|---|---|
| `corpus/vyper-hol-reading/third/READER-BRIEF.md` | `9fe686a977d51be93e4935f0fd806a0644a2be896b2988782efea5fe11d7264b` |
| `corpus/vyper-hol-reading/sources/sequent-news-vyper-compiler-proof.txt` | `aec28f823bef4c9cf761d5980c9d33b3c9cc12d97296ec657d833d1f8433a03a` |
| `corpus/vyper-hol-reading/sources/sequent-research-vyper-compiler.html` | `685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6` |

Clone files opened and quoted (at the pin):

| file | sha256 |
|---|---|
| `lowering/e2eDeployedScript.sml` | `ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa` |
| `lowering/e2eModsDeployedScript.sml` | `e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3` |
| `lowering/e2eGasSufficientTopScript.sml` | `f79bf7e18e035897ac6bfcd4c08b8359d99a45e0d6f00061a9a0b6936685e035` |
| `lowering/e2eGasSufficientScript.sml` | `2c86884c505759290ea5aa4e9178ae905b0710cd9b78b4262d1751527553c862` |
| `lowering/e2eCorrectnessScript.sml` | `7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d` |
| `lowering/e2eDeployEntryScript.sml` | `5428fe106c22a353072760fcdb82522fec652ed8171bf72db66cf4479844c963` |
| `lowering/e2eDefsScript.sml` | `b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d` |
| `venom/codegen/frame/frameGasScript.sml` | `c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a` |
| `venom/codegen/defs/asmOptimizerScript.sml` | `50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4` |
| `tools/statement-dossier/overview.md` | `cad0312421fb179db3813d9bc36f997cd0a05350d362ebc7fe3237e0bd5529dc` |
| `tools/statement-dossier/README.md` | `454d73a4c8503e3614a26cc46bcb8531118720ade141a53834eab9989bb51e5f` |
| `tools/statement-dossier/deploy-gas.md` | `b825ceb40341e94f937d0b2471c5cabc2d5ca287376a4262cefac7a26349b888` |
| `tools/statement-dossier/render.py` (grep only) | `e019b6a8e8af63c8a5900ef0de5abd5c2033f5aeba2159df07a814005ef7b758` |
| `tools/statement-dossier/render.sml` (grep only) | `28c15a3e35823145203ac61fbc7bdd61f05e2de29020e6f8027ae175d1be0baa` |
| `.github/holbuild-check-targets.txt` | `74a6f91e8fe336ab556f89603606fb70f05fa1248224685a54e07ce37ea79c98` |
| `.github/workflows/holbuild.yml` | `8439b281d941754e9efe22bf9c6ed4577690fcc0ccf1e9296a644f991d407dae` |
| `holproject.toml` | `76ee55d6686a2a6a07d62b4a9c9464adbfee56c4059d81456b83e7ab059ffdb9` |
| `vyperHolScript.sml` | `d86bb5013a886dfd5cbdd06518493afd7511a91c271260680a50cc41bff0f3d3` |
| `lowering/vyperLoweringCorrectScript.sml` | `d1ee42e662cebb12ae32453dbdf0ff172a47eb987eea3d189bee4fa0c4398276` |
| `venom/codegen/codegenCorrectnessScript.sml` | `df67ddd1e066b83a6acdc67b4ce942b9368a96fe06cfbb8edea440943b971a2e` |
| `lowering/abiEncoderSourceProducerScript.sml` | `d961b8aa6e87b73cdab3698f1a8db59bdbf27b09b807fd6e9be0687659d46604` |
| `lowering/bodyMemBiSha256SuffixScript.sml` | `ef38ade4070b00bf50787cc619e6d58d3c06d085e6d7213c558a615e97dbf428` |
| `lowering/exprSimHashScript.sml` | `fe9ee21a5e46e8de8951dc1d2de160d81f674f61b35dbb594ce8e7f6aaa99176` |
| `lowering/e2eDeployCorrectnessScript.sml` | `e1b7c2a7a7d82b77da88a5b161590f2c5bc553e96c061cde85e33a1dff68fba5` |
| `lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteAggregatesScript.sml` | `6f5b0b15afa00792832aa5f7546571ff8cb72ff6700f75c7fa5d31a46b7b6444` |
| `docs/compiler-proof-status.md` | `5bf91b75f9136b704e57521dcd8c89457ddcee8fbe3ff2cab0c3fa9ea727704d` |
| `docs/compiler-proof-roadmap.md` | `1183ad1faa7abbefe2158b69d59a9303a17b26bda11b296854fea3cbc6f353e0` |
| `docs/compiler-correctness-specification.md` | `e8cc23cbe4287f8b8e011d58d39397ca94d67fa345a711541267a8ebad291a50` |
| `AGENTS.md` | `bf355bf791ca30193a1be02bc4ad014fe6ba4c0a5ff5f080404a540c9988a6e5` |

Read in part without hashing (short excerpts or outlines):
- `lowering/e2eModsTopsDraftScript.sml`, `lowering/e2e/requestCutSelectedReplayScript.sml`, `lowering/proofs/loweringShapePropsScript.sml`, `lowering/proofs/ctorDeployDefsScript.sml`, `lowering/e2eRequestCutDefsScript.sml`
- `venom/codegen/frame/frameOutcomeScript.sml`
- four `venom/codegen/proofs/fnFrame*`/`fnLineageInv` headers
- `README.md` (grep)

Whole-tree text searches ran over all 10,640 tracked `*.sml` files (10,557 of them `*Script.sml`) plus `*.sig` and `*.mlb`.

## Summary

| clause | word |
|---|---|
| F2 — [5] "zero unproven assumptions" | **MATCH** (as far as a text reading goes; what it cannot establish is listed in the section) |
| F10 — [6] "gas sufficiency for both deployment and calls" | **STRONGER-IN-POST** |

## F2 — [5] "zero unproven assumptions"

**Word: MATCH.**

Post, line [5]: "88,078 machine-checked theorems and 9,083 definitions with zero unproven assumptions".

I read the clause in the proof-status sense: no admitted step, no oracle, no added axiom. I did not read it as a claim that the theorems have no hypotheses.

### What the reading finds in the files at the pin

1. **No live admitted step.**
   - The word `cheat` (whole word, any case) is on four lines of all tracked `.sml`/`.sig` files.
   - Two are comment prose: `lowering/e2eDeployCorrectnessScript.sml:605` and `lowering/e2eRequestCutDefsScript.sml:94`.
   - Two are the tactic `cheat`, both inside block comments that hold retired theorems:
     - `lowering/vyperLoweringCorrectScript.sml:1171`. The comment opens at :1130 ("Its original statement/proof below is INACTIVE, retained for provenance only, not saved and not an extra admission.") and closes at :1173, the last line of the file.
     - `venom/codegen/codegenCorrectnessScript.sml:465`. The comment opens at :401 ("TASK056 RETIRED SOURCE ARCHIVE. … Original legacy admission/proof preserved verbatim.") and closes at :467, the last line of the file.
   - A comment-depth count of my own over all 10,640 files gives 4 lines with the word, 0 outside comments, and 0 files ending inside a comment.

2. **No kernel-level introduction of unproved theorems in the text.** Zero hits in `.sml`/`.sig`/`.mlb` for each of:
   - `mk_thm`, `new_axiom`, `mk_axiom_thm`, `mk_oracle_thm`, `add_tag`, `Thm.mk`
   - `new_specification`, `gen_new_specification`, `prim_specification`, `new_constant`, `new_type`
   - `HolSmt`, `Z3_ORACLE`, `SAT_ORACLE`, `HolBdd`, `holyHammer`, `ORACLE`

   The one `Axiom` hit is `num_Axiom`, a HOL library theorem, at `venom/passes/remove_unused/proofs/removeUnusedGasProofsScript.sml:168`. The `Tag.` hits are a bound variable named `Tag`.

3. **Suspended proofs are closed in the text.**
   - The scripts use `suspend "label"` / `Resume thm[label]:` / `Finalise thm`.
   - Outside comments I count 13,297 `suspend` occurrences, 13,562 `Resume` labels and 3,238 `Finalise` lines.
   - Every theorem that has a `Resume` has a `Finalise` (0 of 3,236 lacking).
   - The leftover mismatches are suspends inside reusable ML tactic values or `*Lib.sml` files, resumed under the theorem that uses them. I inspected three by hand:
     - `lowering/e2e/requestCutSelectedReplayScript.sml:1148-1227`
     - `lowering/e2eModsTopsDraftScript.sml:1684`, resumed at :11706 and :13925
     - `lowering/proofs/loweringShapePropsScript.sml:5744-5856`
   - The rest are computed labels in the `semantics/prop` mutual inductions.
   - What an unresumed suspend does at build time is HOL behaviour and is not in the clone.

4. **Comments that say "CHEATED" sit beside live proofs.**
   - "TEMPORARILY CHEATED - RULE F interface" (30 places, e.g. `lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteAggregatesScript.sml:80`) wraps an old proof in a comment. The live theorem after it (:114-:143) has a full `Proof … QED`.
   - Headers such as `venom/codegen/proofs/fnFrameBoundaryScript.sml:6` ("TOP-LEVEL (all CHEATED)") sit above theorems whose bodies contain no `cheat`.

### What the dossier and the repository say a check reports

- Served dossier, and `tools/statement-dossier/overview.md:45-46`: "All four are proved with no admitted steps at the commit this page was built from: `holbuild check` reports each one clean."
- `overview.md:292-293`: "This builds every theory the theorems depend on and reports each theorem clean when it rests on no admitted step, oracle or extra axiom."
- Served dossier, "About this dossier": "Recorded oracle tags, axiom dependencies and kernel assumptions are shown beside each statement. Their absence alone is not an independent proof audit."
- `tools/statement-dossier/README.md:41-43`: "The page says the four theorems are proved, so the renderer first runs `holbuild check` on them and fails if one is not clean."
- The four theorems checked there are the `_mods` ones in `e2eModsDeployedTheory` (`overview.md:286-289`).
- `.github/holbuild-check-targets.txt:1-4`: "Selectors CI passes to one `holbuild check` after the build: each must stay free of cheats, oracles, axioms and hypotheses. THEORY checks every stored theorem of a theory; THEORY:THEOREM checks one."
  - The list has 226 whole-theory selectors and 822 single-theorem selectors, naming 398 distinct theories. The clone has 10,557 theory scripts.
  - It includes `e2eDeployedTheory` (:157), `e2eGasSufficientTopTheory` (:159), `e2eModsDeployedTheory` (:160), `e2eModsTopsDraftTheory` (:161), `e2eCorrectnessTheory` (:149) and `e2eDeployCorrectnessTheory` (:150).
  - It does not include `e2eComposeTheory`, where `transaction_sequence_correct` is stated (`lowering/e2eComposeScript.sml:135`).
- The CI step is `.github/workflows/holbuild.yml:104-105`: "Check listed theories and theorems for cheats and axioms".

### What a reading cannot establish

- **The build and the check.** Whether every script goes through, and what `holbuild check` actually prints, need a build. I did not build.
- **Tags on stored theorems.** Oracle tags, axiom dependencies and hypotheses are properties of built objects, not of the text. Two comments at the pin bear on this and I cannot resolve either by reading:
  - `lowering/bodyMemBiSha256SuffixScript.sml:322-323`: "Execution of the read prefix reuses the task-permitted overlay fact exprSimHash.hash_data_prefix_run; this dependency carries its oracle tag." The proof of `hash_data_prefix_run` at `lowering/exprSimHashScript.sml:1273-1310` contains no `cheat` in its text.
  - `lowering/abiEncoderSourceProducerScript.sml:254`: "Loaded .dat files retain oracle tags but erase upstream axiom dependencies."
- **Dependencies.** Verifereum (pinned in `holproject.toml` at rev `daba75f7c571c8be6e9605e681d495a65bb94b34`) and HOL (`5da890e7…` per the dossier header) are not in the clone. I did not read them, nor `holbuild` itself.
  - That covers the `cv_eval`/`cv_trans` machinery used in 103 files, the behaviour of `suspend`, and what `--skip-proof-steps` means in the CI build line (`.github/workflows/holbuild.yml:82`).
  - The dossier's phrase is "no … extra axiom". What counts as non-extra is defined outside the clone.
- **Scope of any check.** The post's clause covers all 88,078 theorems. The dossier states a check result for four theorems. The CI list covers the 398 named theories. For the whole corpus, the only support I can give is the text search above.
- **The counts.** At the pin I count 2,995,003 lines in tracked `.sml` files, 10,557 `*Script.sml` files, 91,404 lines starting `Theorem`/`Triviality`, and 9,200 lines starting `Definition`. The post's figures (2.92 million; 10,102; 88,078; 9,083) are not part of this clause and I did not reconcile them.

### Wording notes that do not change the word

- **Status text at the pin that says cheats remain.** I found no live `cheat` it could refer to.
  - `vyperHolScript.sml:6-7`, the root rollup: "STATUS: This is not a claim that end-to-end compiler correctness is closed. Some imported correctness theories still contain cheats/open obligations."
  - `docs/compiler-proof-status.md:5-6` points to a dated audit with "S1–S7 admitted".
  - `docs/compiler-proof-roadmap.md:34-35` says "all seven stages are proved now".
  - `docs/compiler-proof-roadmap.md:54-55` says "Semantic correctness of the function inliner remains unproved. The pass is outside O1." That is an absent theorem, not an assumption.
- **The dossier uses "Assumptions" for hypotheses.** Its headings read "Assumptions and implication antecedents (7)" for the two correctness theorems and "(5)" for the two gas theorems. These are antecedents of the statements, not admitted proof steps.

### Why MATCH

Read against the admitted steps, oracles and added axioms that can be found in the files at the pin, the count is zero. The dossier says the check reports the four headline theorems clean. That is what the clause says. The word rests on a text search and on the dossier's report. It does not rest on a build, on the stored theorems' tags, or on the dependencies.

## F10 — [6] "gas sufficiency for both deployment and calls"

**Word: STRONGER-IN-POST.**

Post, line [6]: "gas sufficiency for both deployment and calls (e2e_deploy_gas_sufficient and vyper_call_gas_sufficient_deployed)".

Both named theorems exist at the pin. The post states no condition and no alternative for either. The word is for the hypotheses and the alternative the clause leaves out.

### The deployment theorem

`lowering/e2eGasSufficientTopScript.sml:633-651`:

```
Theorem e2e_deploy_gas_sufficient:
  !fin policy tops deploy_bc runtime_bc am tx es H.
    fin IN accepted_finalizers /\
    compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc) /\
    deploy_typing_ok tops am tx /\
    deploy_entry_rel tops deploy_bc am tx es /\
    horizon_ok H
    ==>
    ?g. !g'.
      g <= g' ==>
      ?r es'.
        run_call (add_frame_gas g' es) = SOME (r, es') /\
        (deploy_within H tops am tx (add_frame_gas g' es) /\
         (!obs. ~deploy_gas_source_exempt tops
            (load_contract (SOME (MAP SND (call_trace (add_frame_gas g' es))))
               obs am tx [(NONE, tops)] [])) /\
         LENGTH (call_trace (add_frame_gas g' es)) < 2 ** 64 /\
         r = INR (SOME OutOfGas) ==>
         max_code_size < LENGTH runtime_bc + imm_len tops)
```

- **It does not conclude that the deployment does not run out of gas.** It concludes that, for each larger budget, three conditions together with an `OutOfGas` result imply the runtime code plus immutables exceeds the code-size limit. Running out of gas stays possible in that case.
  - `lowering/e2eGasSufficientScript.sml:19`: "A code deposit larger than max_code_size causes OutOfGas at any gas."
  - `lowering/e2eGasSufficientTopScript.sml:577-578`: "The code deposit can still fail for runtime code above the size limit."
  - `overview.md:31-32`: "a deployment may still run out when its runtime code exceeds the EVM's code-size limit."
- **The three conditions are about the larger-gas run itself**, inside the `!g'`:
  - `deploy_within H …` — every gas filling of the constructor stays inside the fixed storage regions. `lowering/e2eDeployEntryScript.sml:83-89`: "`!gs. storage_observations_ok cx H (SND (load_contract_trace (SOME (MAP SND (call_trace es))) gs am tx [(NONE, tops)] []))`".
  - No exempt source result, for every `obs`. `lowering/e2eGasSufficientScript.sml:172-177`: "`deploy_gas_source_exempt tops src <=> deploy_source_exempt tops src \/ src = INR (Error (RuntimeError "create initcode too large"))`". The first disjunct is a "transfer_value recipient overflow" error (`lowering/proofs/ctorDeployDefsScript.sml:222-228`, `lowering/e2eDefsScript.sml:533-536`).
  - The run's call trace has fewer than 2⁶⁴ entries.
- **Entry hypotheses:** accepted finalizer, the compiler returned bytecode, `deploy_typing_ok`, `deploy_entry_rel` (a fresh creation frame with empty target storage, `lowering/e2eDeployEntryScript.sml:20-33`), and `horizon_ok H` (`lowering/e2eCorrectnessScript.sml:2712-2715`).

### The call theorem

`lowering/e2eDeployedScript.sml:953-972`:

```
Theorem vyper_call_gas_sufficient_deployed:
  !fin policy tops deploy_bc runtime_bc am tx es H.
    fin IN accepted_finalizers /\
    compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc) /\
    deployed H tops runtime_bc am tx.target /\
    call_tx_well_typed tx /\ call_entry_rel am tx es
    ==>
    ?g. !g'.
      g <= g' ==>
      ?r es'.
        run_call (add_frame_gas g' es) = SOME (r, es') /\
        (call_within H tops am tx (add_frame_gas g' es) /\
         (!f vals.
            calldata_dispatch tops tx.calldata = SOME (f, vals) ==>
              (!obs. ~e2eGasSufficient$gas_source_exempt tops
                 (tx with <| function_name := f; args := vals |>)
                 (call_external (SOME (MAP SND (call_trace (add_frame_gas g' es))))
                    obs am (tx with <| function_name := f; args := vals |>))) /\
              LENGTH (call_trace (add_frame_gas g' es)) < 2 ** 64) ==>
         ~frame_raises (add_frame_gas g' es) OutOfGas)
```

- **The conclusion `~frame_raises … OutOfGas` holds only under conditions on the larger-gas run:**
  - `call_within H …`. `lowering/e2eCorrectnessScript.sml:2726-2734`: for dispatched calldata and every gas filling `gobs`, "`storage_observations_ok cx H (source_storage_trace am (tx with <| function_name := f; args := vals |>) (MAP SND (call_trace es)) gobs)`".
  - When the calldata selects a function: no exempt source result for every `obs`, and a call trace under 2⁶⁴.
- **The exemptions** (`lowering/e2eGasSufficientScript.sml:161-170`):

  ```
  gas_source_exempt tops tx src <=>
    source_exempt tops src \/
    FST src = INR (Error (RuntimeError "create initcode too large")) \/
    (tx.is_static /\
     ((?m. m <> "msg.gas: no gas reading" /\
           FST src = INR (Error (RuntimeError m))) \/
      FST src = INR (AssertException "UNREACHABLE")))
  ```

  So a source run that stops with a recipient-balance overflow, with an oversized CREATE initcode, or (in a static call) with `UNREACHABLE` or most runtime errors is outside the guarantee. The comment at :158-160 says of the initcode case: "the EVM answers that CREATE with OutOfGas at every gas limit (EIP-3860), so no gas is enough."
- **Entry hypotheses:** accepted finalizer, the compiler returned bytecode, `deployed H …` (`lowering/e2eDeployedScript.sml:18-25`), `call_tx_well_typed tx`, `call_entry_rel am tx es` (:28-37).

### What both theorems bound

- **No amount is given.** Both say `?g. !g'. g <= g' ==> …`: some amount exists.
  - `overview.md:273`: "Gas sufficiency says some amount of gas is enough; it gives no bound."
  - `docs/compiler-correctness-specification.md:390-391`: "These bounds use the EVM model's unbounded natural-number gas budget."
- **The gas is added to the frame's limit.** `add_frame_gas` (`venom/codegen/frame/frameGasScript.sml:31`) adds `g` to the top frame's `gasLimit`.
- **Only out-of-gas of this frame is excluded.**
  - `frame_raises es exc <=> ~vfm_abort (SOME exc) /\ ?pre. run_frame es = SOME (INR (SOME exc),pre)` (`venom/codegen/frame/frameGasScript.sml:322-325`).
  - `lowering/e2eGasSufficientScript.sml:6`: "sufficient extra gas prevents OutOfGas at the entry frame's depth".
  - `lowering/e2eGasSufficientScript.sml:13-14`: "Only gas starvation is ruled out: a StackOverflow outcome … does not depend on gas."
- **Constants I could not follow.** `vfm_abort`, `run_frame`, `max_code_size` and the EVM step semantics are Verifereum's and are not in the clone.

### The multi-module versions and the dossier

The dossier shows the `_mods` forms:
- `vyper_call_gas_sufficient_deployed_mods` (`lowering/e2eModsDeployedScript.sml:276-295`) has the same shape as the single-module call theorem.
- `e2e_deploy_gas_sufficient_mods` (:320) is re-exported from `e2eModsTopsDraftTheory`.
- `vyper_call_gas_sufficient_deployed_mods_singleton` (:462-469) is the equality with the single-module call theorem.

The dossier's summary of them carries the conditions. `overview.md:25-33`: "starvation (below) by running out of gas is avoidable: with enough gas, the compiled code doesn't run out of gas, provided the larger-gas run meets the storage and call-trace conditions and the source doesn't stop with one of a few listed errors; a deployment may still run out when its runtime code exceeds the EVM's code-size limit."

### Why STRONGER-IN-POST

The post's words are "gas sufficiency for both deployment and calls". The theorems named there have:
- for deployment, an alternative in the conclusion: out-of-gas remains when the code to deposit exceeds the size limit;
- for both, three conditions that each larger-gas run must meet: the storage regions `H` for every gas filling, no exempt source error, a call trace under 2⁶⁴;
- for both, entry hypotheses, an existential amount with no bound, and a guarantee limited to this frame's `OutOfGas`.

The clause states none of these, so by the brief's definition it omits hypotheses and an alternative that the theorems have.

Against that: the clause is a label. The theorem names it gives are correct, and "Gas sufficiency for deployment and for calls" is the repository's own heading for these theorems (`overview.md:25`). The word is about the unqualified phrase, not about the proofs.

A reading cannot establish that the two theorems are proved as stated; that needs a build. Their statements at the pin are as quoted.
