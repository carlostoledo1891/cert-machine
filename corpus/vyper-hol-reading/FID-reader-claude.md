# Reader document — the post against the statements (vyper-hol at 35a5eb12)

**Reader.** Claude (Anthropic). The session identifies the model as "Fable 5.2", model ID `claude-fable-5-2`; I have no other way to confirm the version.

**Pin check.** In `~/Projects/vyper-hol-scout/dossier-35a5eb12`, `git rev-parse HEAD` printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. `git status --short` printed nothing. The clone is shallow (`git rev-parse --is-shallow-repository` = `true`, 1 commit), so no history could be read.

**How the reading was done, and its limits.**
- Text only. Nothing from the clone was built, run or executed. No network.
- Tools: `cat`, `sed`, `awk`, `grep`, `wc`, `shasum`, and `git rev-parse / status / log / grep / ls-files` inside the clone. The served dossier HTML was reduced to text with a `python3 -I` one-off of my own.
- The Verifereum and HOL sources are not in the clone. Every statement below about `run_call`, `step`, `wf_state`, `msdomain` and the like is about how vyper-hol uses them, not about their definitions.
- A reading cannot establish that any script replays in HOL4, nor the tags of any stored theorem.
- Disclosures: I ran `ls` on `corpus/vyper-hol-reading/sources/` and `shasum` over the four files there. I opened only the post `.txt` and the dossier `.html`; the post `.html` and `SHA256SUMS` were hashed, not opened. One over-long command output was persisted by the harness into its own tool-results folder; I did not write or reopen it.
- Line numbers are those of the files at the pin. Quotes from the served dossier are given by the line of their source, `tools/statement-dossier/overview.md`. I compared the served page's Summary, "What is being related", hypothesis groups, "do not cover" and "Checking it yourself" sections against that file and found the same sentences.

## Files read and their sha256

Brief and sources (`corpus/vyper-hol-reading/`):

| file | sha256 |
|---|---|
| `READER-BRIEF.md` | `85905a26800078856d429ba0c09599feb1498040a1cfeb99d76d59f4d357c0ff` |
| `sources/sequent-news-vyper-compiler-proof.txt` (read) | `aec28f823bef4c9cf761d5980c9d33b3c9cc12d97296ec657d833d1f8433a03a` |
| `sources/sequent-research-vyper-compiler.html` (read, as extracted text) | `685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6` |
| `sources/sequent-news-vyper-compiler-proof.html` (hashed only) | `01bfe2da7983c32c02f7a5b7b61d9590488bd0ba914d9d078f4469206ee10169` |
| `sources/SHA256SUMS` (hashed only) | `b852c730910e2e3bfcfb0cd7a6e7a75d3b54784f82bb13e92a5e8db6800d9774` |

Clone files read in whole or in the cited parts:

| file | sha256 |
|---|---|
| `lowering/e2eDeployedScript.sml` | `ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa` |
| `lowering/e2eModsDeployedScript.sml` | `e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3` |
| `lowering/e2eCorrectnessScript.sml` | `7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d` |
| `lowering/e2eDefsScript.sml` | `b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d` |
| `lowering/e2eDeployDefsScript.sml` | `8cafc1eb18a96138128d7f477a4f4ab532d5a2e696440945aea23cb9ca1a2a81` |
| `lowering/e2eDeployEntryScript.sml` | `5428fe106c22a353072760fcdb82522fec652ed8171bf72db66cf4479844c963` |
| `lowering/e2eModsDefsScript.sml` | `5e8257fb594b5159059537e95b06ad9f6ee28ff7f285862d098f3f9049efe863` |
| `lowering/e2eDeployModsDefsScript.sml` | `a6ffd6b92b514083ffb0abd40076cdadc94bbb841731d11b2f2fc054b46aefea` |
| `lowering/e2eModsTopsDraftScript.sml` | `fcabe5a5a92f9d7baddb84de3d725a2ade584647073e241b925df26b35000f4d` |
| `lowering/e2eGasSufficientTopScript.sml` | `f79bf7e18e035897ac6bfcd4c08b8359d99a45e0d6f00061a9a0b6936685e035` |
| `lowering/e2eGasSufficientScript.sml` | `2c86884c505759290ea5aa4e9178ae905b0710cd9b78b4262d1751527553c862` |
| `lowering/e2eComposeScript.sml` | `0acf87ff08cfbecb87c2100850480a2bfa7bbb25ad0c9024aff955781ae49475` |
| `lowering/e2eRequestCutDefsScript.sml` | `21250d162400359ab9d31ff177a82e35ec54b483a838f2d97bacc51f493617e6` |
| `lowering/e2eTransactionWorldScript.sml` | `f1748f4640610aa308f0a269f60d85f058508d78cff3f157b21480c2cdb9c4ed` |
| `lowering/e2eLifecycleScript.sml` | `03093ac604477cd712bcf7da9f46dfb6b6d8780ea1cbedde4c4311a4d2b42940` |
| `lowering/e2eERC20WitnessScript.sml` | `39849da3a2dcac356f9626e10e18f9596adb1e8350bab13c6f150ec6a087db54` |
| `lowering/defs/compileVyperScript.sml` | `21a83536ee0a541cbc96d735184051c9713f94426389ec8d14a267b1902facbc` |
| `lowering/defs/compileUnitScript.sml` | `1b56ff17d8443a24ed046187e05e912adb421023e1ef0c2d30664fc65b8ab617` |
| `lowering/defs/contextScript.sml` | `53e46f9803eb4c3a25b89c9d65bd4850c73452cac7feddf750714474b237f3d8` |
| `lowering/proofs/loweringStateRelDefsScript.sml` | `96b6b7fb25ebc02c7bb47b68576925ad9a869244a076667ec7287bd76cbc0fed` |
| `lowering/proofs/immutableSectionRelScript.sml` | `c8b7d1e76844853513d263fbfea371969d976af6d688329e68a5ebf1c34fbe81` |
| `lowering/whitelist/whitelistCheckerGateScript.sml` | `7300ca827c442d11079c0660957d4b6624390dbf40ee11451a1a9e165470a41c` |
| `lowering/vyperLoweringCorrectScript.sml` | `d1ee42e662cebb12ae32453dbdf0ff172a47eb987eea3d189bee4fa0c4398276` |
| `venom/codegen/defs/asmOptimizerScript.sml` | `50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4` |
| `venom/codegen/codegenCorrectnessScript.sml` | `df67ddd1e066b83a6acdc67b4ce942b9368a96fe06cfbb8edea440943b971a2e` |
| `venom/codegen/frame/frameOutcomeScript.sml` | `67a9c8c47ccacfe77a5eda0e4d1b8902c8e6a3e2ce842968228e610f0e7cc9d4` |
| `venom/codegen/frame/frameGasScript.sml` | `c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a` |
| `venom/codegen/frame/callTraceScript.sml` | `6f454f19eb4614f741d71ce2ac2cf6fa19be8ef7f85073d9d77dc76c14cc8e5c` |
| `venom/defs/venomPassScheduleScript.sml` | `43cae6c2b0bef195295d056bb0226a9840b47e2e6a4f8f18c08f39a9b0bac51a` |
| `venom/defs/venomCompilerTypesScript.sml` | `473a9482b8d2651568d46b9bcfadd6aa960486435fbd5812af08850098e875f5` |
| `venom/defs/venomPipelineDriverScript.sml` | `3136b887b661845319bdec2552abec9d068e48d00d5241a3b0d299ef1d0be12c` |
| `semantics/prop/vyperStorageFootprintScript.sml` | `4583d52f15776a56e2cf2976377b281d6e4c6bad83310e5d5d4fbd1feb671839` |
| `semantics/type/vyperTypeContractScript.sml` | `d0f8a50660925e35ec2058b5d2b8176c1ac0aef245dc7787f7ce1a24338d4779` |
| `semantics/prop/vyperTypeInitialStateScript.sml` | `ed03485731c1971bb3c924ccfa15142b45bc256792d073d01a873b9af03defa4` |
| `semantics/prop/vyperTypeContractSoundnessScript.sml` | `dc9095df717dac99fb1c02db0436ba06fc3ac6f1148e8b13a0e955491df81371` |
| `semantics/vyperInterpreterScript.sml` | `ec46eac3dd8f84c0e6434d63036e497233a3df8de746fe8f101796c915d45861` |
| `vyperHolScript.sml` | `d86bb5013a886dfd5cbdd06518493afd7511a91c271260680a50cc41bff0f3d3` |
| `holproject.toml` | `76ee55d6686a2a6a07d62b4a9c9464adbfee56c4059d81456b83e7ab059ffdb9` |
| `VYPER_PIN` | `a3af2a30935cc0fb3b4db19080dd23a9aa6130ef95dfa6fe050ceefb346ccbb1` |
| `README.md` | `7ed2ddf38e708a34122a90849a22061731ab101fa52235cf9e0813f8b7c64c16` |
| `bytecode/README.md` | `ad8f1101fc5e3cf83fbd621a483b41e5139d51956015ed6730d3a8fe7b0fcb5b` |
| `bytecode/pending-5127-port.md` | `60039952d9a8b9bc574ed5c9213740a6e17f8f61b6c72ec0e26c8928f79e0db8` |
| `docs/compiler-correctness-specification.md` | `e8cc23cbe4287f8b8e011d58d39397ca94d67fa345a711541267a8ebad291a50` |
| `docs/compiler-proof-status.md` | `5bf91b75f9136b704e57521dcd8c89457ddcee8fbe3ff2cab0c3fa9ea727704d` |
| `docs/compiler-proof-dependencies.md` | `e78db027224d68ad812fda1596d865a3f9fce1f39477917b8010fd5debe83701` |
| `docs/compiler-proof-roadmap.md` | `1183ad1faa7abbefe2158b69d59a9303a17b26bda11b296854fea3cbc6f353e0` |
| `docs/bytecode-fixture-coverage.md` | `f51ca3e0ba5bedd38af3487269b28f276964e37c0d05919ec68141f4ee3cca15` |
| `docs/compiler-definition-parity.md` | `c96f654670852045e50c6c86940ccaf340471109778309ea3f5779fe2202b56d` |
| `docs/release.md` | `809438fe129360c68c5468f2cdf3fc7175781dfeed599c4536ab5baa16bb3f05` |
| `.github/holbuild-check-targets.txt` | `74a6f91e8fe336ab556f89603606fb70f05fa1248224685a54e07ce37ea79c98` |
| `.github/actions/setup-holbuild-project/action.yml` | `89e183b36ae37211695afa2565dcacf1927e2b0900e9bfd9f1f8818e93079dd1` |
| `.github/actions/setup-holbuild/action.yml` | `f17eececeda810705539cc37f07a42b68bcb6c1a3b18b29863ac90cf55799675` |
| `.github/actions/setup-polyml/action.yml` | `d3ac971addedcc515e025d17ea0b2b70d83c45681a9d104996546a4d18e67398` |
| `tools/statement-dossier/README.md` | `454d73a4c8503e3614a26cc46bcb8531118720ade141a53834eab9989bb51e5f` |
| `tools/statement-dossier/overview.md` | `cad0312421fb179db3813d9bc36f997cd0a05350d362ebc7fe3237e0bd5529dc` |
| `tools/statement-dossier/deploy-mods.md` | `da4b3b81f3cfafb22ad011c14c10e4b75ce8c762246929b80b05372bc091464d` |
| `tools/statement-dossier/call-mods.md` | `5ae3d55178c976dd1c920b3e26b7d7cb751a272f30f40ada027700bc6c6cf589` |
| `tools/statement-dossier/deploy-gas-mods.md` | `f417c863bb3631d4de685843d36a5e6d10df81218c8001aac8055c8e482e1622` |
| `tools/statement-dossier/call-gas-mods.md` | `3345e6f351aa67fd26ea06f0bd2e264ca4a11b70ff7cd8ae9da3ee5328bb0fe5` |
| `tools/statement-dossier/single.md` | `ff357faff5348d432d7ce79d955269ae98488912871d4593b789cbf11ac2961c` |
| `tools/statement-dossier/deploy.md` | `765ab4d8e9d74c98f8f1ee24760f29b19c39c2409674460daecc71b82c1e8439` |
| `tools/statement-dossier/public-expand.txt` | `19afc44441ce86d58313410dc1d2e8eda582d2ee0a7b46a9f7780267161b0105` |
| `tools/statement-dossier/render.sml` | `28c15a3e35823145203ac61fbc7bdd61f05e2de29020e6f8027ae175d1be0baa` |

Whole-tree greps (`grep -r`, `git grep`) ran over all 10,640 tracked `.sml` files and the tracked `.md`, `.toml`, `.yml`, `.txt`, `.py` files.

## Summary

| clause | word |
|---|---|
| F1 | STRONGER-IN-POST |
| F2 | MATCH |
| F3 | STRONGER-IN-POST |
| F4 | STRONGER-IN-POST |
| F5 | STRONGER-IN-POST |
| F6 | STRONGER-IN-POST |
| F7 | MATCH |
| F8 | STRONGER-IN-POST |
| F9 | STRONGER-IN-POST |
| F10 | MATCH |
| F11 | MATCH |
| F12 | MATCH |
| F13 | STRONGER-IN-POST |
| F14 | STRONGER-IN-POST |

No clause was read as WEAKER. Four words rest on a judgement that the section states: F2 (as far as a reading reaches), F10 and F12 (matched at the level of a label or a structure), F14 (not established either way).

## F1 — STRONGER-IN-POST

**Post [5]:** "any single-module Vyper contract accepted by the verified compiler pipeline executes on the EVM with the exact behavior specified by the formal semantics of the Vyper language".

**Call theorem**, `lowering/e2eDeployedScript.sml:870-884`:

```
Theorem vyper_call_correct_deployed:
  !fin policy tops deploy_bc runtime_bc am tx es H.
    fin IN accepted_finalizers /\
    compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc) /\
    deployed H tops runtime_bc am tx.target /\
    call_tx_well_typed tx /\ call_entry_rel am tx es /\
    LENGTH (call_trace es) < 2 ** 64 /\
    call_within H tops am tx es
    ==>
    ?r es'.
      run_call es = SOME (r, es') /\
      (frame_starved es r es' \/
       calldata_result_rel H tops am tx es r es') /\
      (~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es ==>
       deployed H tops runtime_bc (world_after_call am r es') tx.target)
```

**Deployment theorem**, `lowering/e2eDeployedScript.sml:394-414`:
- Hypotheses: `fin IN accepted_finalizers`, `compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc)`, `deploy_typing_ok tops am tx`, `deploy_entry_rel tops deploy_bc am tx es`, `LENGTH (call_trace es) < 2 ** 64`, `horizon_ok H`, `deploy_within H tops am tx es`.
- Conclusion: `run_call es = SOME (r, es') /\ (frame_starved es r es' \/ gas_readings_rel (gas_readings es) (\gs. deploy_result_rel_at gs tops runtime_bc am tx es r es' /\ (!am' rqs. ~MEM tx.target es'.rollback.toDelete /\ load_contract … = INL (am', rqs) ==> deployed H tops runtime_bc (next_source_machine am' es') tx.target)))`.

**Where the clause says more than these statements.**

1. *"accepted by the verified compiler pipeline" is one hypothesis among several.*
   - The object is a HOL list of declarations `tops`, with `compile_vyper … = SOME …`.
   - The contract checker must also accept it. It sits inside `deployed` (`e2eDeployedScript.sml:18-25`) through `source_typing_ok`, `e2eDefsScript.sml:114-122`: "`check_contract F am.layouts tx.target [(NONE, tops)] = SOME art /\ …`". For deployment it is `deploy_typing_ok`, `e2eDeployDefsScript.sml:80-85`.
   - `compile_vyper` (`lowering/defs/compileVyperScript.sml:2151-2216`) does not call `check_contract`; it is a separate premise.
   - The remaining hypotheses are about the run, not the contract: the entry relation, the call-trace bound, and the storage horizon `H` (`horizon_ok`, `call_within`, `deploy_within`; see F9).

2. *The conclusion is a disjunction.* The first disjunct is `frame_starved`, `e2eDeployedScript.sml:383-391`: "`exc = OutOfGas \/ exc = StackOverflow /\ ~(?fuel. bytecode_stack_check fuel stack_limit (FST (HD es.contexts)).msgParams.code)`". On that branch nothing is said about agreement with the source result.

3. *"exact behavior" is a relation, not equality.*
   - Success, `call_result_rel_at`, `e2eDefsScript.sml:808-820`: "`INL v => ?out. tx_return_bytes tops tx v out /\ frame_outcome es r es' NONE out am'.logs /\ effects_agree touched tx (am', rqs) es es'`".
   - Storage, `accounts_agree`, `lowering/proofs/loweringStateRelDefsScript.sml:390-396`: other addresses equal; the target equal "`but for their storage, which agrees up to the bytes dead in a1's`" (comment 387-389, `storage_dead` 352-363).
   - Outgoing calls, `request_agree` (410-417): compared up to the gas operand, "`(∀g. r1.cr_gas = SOME g ⇒ r2.cr_gas = SOME g)`".
   - Failure, `exception_outcome_rel`, `e2eDefsScript.sml:778-788`:
     - a source `AssertException s` asks for "`(exc = Reverted /\ frame_raises es Reverted) \/ s = "UNREACHABLE"`", with the output bytes existentially quantified;
     - a source `Error e` asks only for some failed outcome, with `out = d` only "`!d. e = RevertData d ==> …`".
   - The dossier says the same, `overview.md:271-273`: "The revert data of an `assert` or a `raise` without a custom error, such as a reason string, isn't compared. Gas sufficiency says some amount of gas is enough; it gives no bound."

4. *The source run is fed from the EVM run.*
   - External-call outcomes come from the EVM run's own trace: `call_external (SOME os) gobs am tx` with `os = MAP SND (call_trace es)`.
   - `msg.gas` values are matched through `gas_readings_rel` (`e2eDefsScript.sml:761-768`), a permutation matching with unmatched readings arbitrary.

The clause omits the checker, entry, trace and storage hypotheses and the starvation alternative, and "exact" is wider than the result relation.

## F2 — MATCH (as far as a reading reaches)

**Post [5]:** "88,078 machine-checked theorems and 9,083 definitions with zero unproven assumptions".

**Established by reading the files at the pin.**
- *Admitted steps.* Over all tracked `.sml` files the word `cheat` occurs in four files. Two are prose inside comments (`lowering/e2eRequestCutDefsScript.sml:94`, `lowering/e2eDeployCorrectnessScript.sml:605`). Two are the tactic, each inside a commented-out block:
  - `venom/codegen/codegenCorrectnessScript.sml:465`, in the comment opened at line 401 ("`(* TASK056 RETIRED SOURCE ARCHIVE. … Original legacy admission/proof preserved verbatim.`"), closed at 467;
  - `lowering/vyperLoweringCorrectScript.sml:1171`, in the comment opened at line 1130 ("`… Its original statement/proof below is INACTIVE, retained for provenance only, not saved and not an extra admission.`"), closed at 1173.
  I checked the comment nesting depth at both lines (depth 1). No `CHEAT_TAC`.
- *Axioms and oracles.* No `new_axiom`, `mk_thm`, `mk_oracle_thm`, `Axiom` or tag-construction call in any tracked `.sml` file. The only hits for `Tag` are bound variables in three `venom/codegen/proofs/staticAbortOpt*` scripts.
- *`suspend`.* 13,021 `suspend "…"` occurrences, 13,562 `Resume` lines, 3,238 `Finalise` lines. I did not pair them one by one.
- *The four headline statements* carry no premise beyond their listed antecedents.

**What the dossier says a check reports.**
- `overview.md:45-46`: "All four are proved with no admitted steps at the commit this page was built from: `holbuild check` reports each one clean."
- `overview.md:292-293`: "This builds every theory the theorems depend on and reports each theorem clean when it rests on no admitted step, oracle or extra axiom."
- Served page footer: "Recorded oracle tags, axiom dependencies and kernel assumptions are shown beside each statement. Their absence alone is not an independent proof audit." No tag is shown beside any of the four statements on the served page.
- That sentence is about four theorems, not 88,078.
- The repository's enforced list is `.github/holbuild-check-targets.txt`: 1,051 selectors, 228 of them whole theories, headed "each must stay free of cheats, oracles, axioms and hypotheses".
  - It lists `e2eDeployedTheory`, `e2eGasSufficientTopTheory`, `e2eModsDeployedTheory`, `e2eModsTopsDraftTheory`, `e2eCorrectnessTheory`, `e2eDeployCorrectnessTheory`.
  - It does not list `e2eComposeTheory`, which holds `transaction_sequence_correct`.

**Text at the pin that says otherwise.**
- `vyperHolScript.sml:6-8`, the build root: "`STATUS: This is not a claim that end-to-end compiler correctness is closed. Some imported correctness theories still contain cheats/open obligations.`"
- `lowering/e2eCorrectnessScript.sml:11`: "`This composes planned stages; it does NOT prove the outstanding stage proofs.`"
- `docs/compiler-proof-status.md:5-7`: "accepted TASK056 statement/composition audit; S1–S7 admitted".
- Against these, `docs/compiler-proof-dependencies.md:160-161`: "All seven are proved now, and `vyper_call_correct` reaches no admitted lemma."

The scripts contain no active admitted step, so I read these comments as not describing the scripts at the pin.

**What a reading cannot establish.**
- That the scripts are accepted by the kernel, and the tags, hypotheses or axioms of any stored theorem.
- That Verifereum at `daba75f7…` and the HOL revision are themselves free of admitted steps (not in the clone).
- That every `suspend` is resumed and finalised.
- The counts 88,078 and 9,083.

The word is MATCH because no admitted step, oracle maker or added axiom is present in any tracked script. The scope "every theorem" rests on that token-level search, not on a check result stated anywhere at the pin.

## F3 — STRONGER-IN-POST

**Post [5]:** "a machine-checked correctness proof of the Vyper smart-contract compiler". **Post [8]:** "verified vyperlang/vyper as it exists in production".

**The object the theorems quantify over** is a HOL function.
- `lowering/defs/compileVyperScript.sml:2207-2216`: "`compile_vyper (finalizer : assembly_finalizer) (policy : compiler_policy) (tops : toplevel list) = compile_vyper_with (\rpolicy unit. run_venom_pipeline (K T) (K T) (K T) rpolicy o1_pipeline_spec unit) finalizer policy tops`". `compile_vyper_mods` is in `lowering/defs/compileUnitScript.sml:874-883`.
- `overview.md:78-81`: "The definition follows the Vyper compiler at the commit in the repository's `VYPER_PIN`, and the two are compared byte for byte on test contracts; the theorems are about this definition, not about the Python program."
- `overview.md:264-270`: "Vyper's parsing and semantic analysis are not verified, and neither is vyper-hol's translation of their annotated AST into `mods` and `exps` … They are about the HOL compiler definition, not the `vyper` executable."

**Which Vyper.**
- `VYPER_PIN` holds `577d2534356903076bb79b5b15ebd4d772994693`.
- `venom/codegen/defs/asmOptimizerScript.sml:4`: "`Upstream: vyperlang/vyper@577d2534 (v0.5.0b1)`". `README.md:271`: "`SETUPTOOLS_SCM_PRETEND_VERSION_FOR_VYPER=0.5.0b1`". `bytecode/pending-5127-port.md:3`: "Vyper `v0.5.0b1` (`VYPER_PIN`)".
- The Python side of the byte comparison is the pin plus a patch series. `bytecode/README.md:32-33`: "Before installing, the generator applies `patches/*.patch` to the pinned revision". `bytecode/patches/` holds 29 files.
- The comparison profile, `bytecode/README.md:25-28`: "`evm_version="prague"`, experimental codegen, `OptimizationLevel.NONE` (which uses the same `PASSES_O1` Venom passes at this revision), no final assembly optimization".

**Which parts.**
- Inside the definition: lowering to Venom, the O1 pass list (F7), code generation, assembly, and optionally the assembly optimizer.
- Outside it: parsing, semantic analysis, module resolution, storage-layout allocation (F8), the `--codegen legacy` path and the `--optimize gas|codesize` profiles named in `README.md` (bytecode-fuzz section), and O2/O3.
- Dispatch is fixed, `venom/defs/venomCompilerTypesScript.sml:31-41`: "`rpol_frontend_dispatch := Linear`".
- The link from the HOL definition to the Python program is by fixtures, not by a theorem. `docs/bytecode-fixture-coverage.md` says of the native runner: "it is trusted rather than kernel-checked".

A reading cannot establish whether commit `577d2534` is a released version or in production use; the files label it `v0.5.0b1` and "experimental codegen". The clause names the Python compiler as the verified object. The theorems name a HOL definition that follows a patched pin of it, from the annotated AST onward.

## F4 — STRONGER-IN-POST

**Post [6]:** "arbitrary runtime calls (vyper_call_correct_deployed)".

**In what sense the clause holds.**
- `tx` is universally quantified with no premise on `tx.function_name` or `tx.args`.
- Any calldata is covered. `calldata_result_rel`, `e2eCorrectnessScript.sml:2746-2753`: "`NONE => frame_raises es Reverted /\ ?lgs. frame_outcome es r es' (SOME Reverted) [] lgs`".
- Static and non-static frames are covered: "`ctxt.msgParams.static = tx.is_static`" (`e2eDefsScript.sml:316`).
- Nested and root frames are covered: "`es.contexts = (ctxt, rb) :: rest`".

**The entry hypotheses that restrict "arbitrary".** `call_entry_rel`, `e2eDeployedScript.sml:28-37`:

```
  call_entry_rel am tx es <=>
    ?ctxt rb rest.
      es.contexts = (ctxt, rb) :: rest /\
      evm_state_ok es /\ (?d. es.msdomain = Collect d) /\
      frame_fresh ctxt /\ (?mr. ctxt.msgParams.outputTo = Memory mr) /\
      frame_tx_rel tx es ctxt /\ world_rel am tx es /\
      (lookup_account tx.target es.rollback.accounts).code =
        ctxt.msgParams.code
```

- *The frame runs the code installed at its own callee address.* That is the last conjunct together with "`ctxt.msgParams.callee = tx.target`" in `frame_tx_rel` (`e2eDefsScript.sml:313-322`).
  - `overview.md:274-277`: "Frames running the contract's code under another address (`DELEGATECALL` from a proxy, an EIP-7702 delegation) and creation frames started by another contract's `CREATE` are outside the theorems' entry hypotheses."
  - `docs/compiler-correctness-specification.md:38-49` says the same and calls it "the usual proxy and delegation case".
- *`(?d. es.msdomain = Collect d)`.* `domain_mode` has a second constructor `Enforce` (served page, Types); states in that mode are not covered.
- *`world_rel`*, `e2eDefsScript.sml:325-332`: "`value_transfer_ok tx am.accounts /\ … /\ am.logs = []`".
- *`tx_env_ok`*, via `tx_block_fields_rel`, `loweringStateRelDefsScript.sml:634-639`: "`tx.block_number <> 0 /\ tx.block_number < 2 ** 255 /\ MIN 256 tx.block_number <= LENGTH tx.block_hashes /\ LENGTH tx.block_hashes <= 256`".
- *Outside the entry relation:* `deployed H … am tx.target`, `LENGTH (call_trace es) < 2 ** 64`, and `call_within H tops am tx es`.

Arbitrary in calldata, in the function selected and in static or nested position; not arbitrary in how the frame was entered or in the state it starts from.

## F5 — STRONGER-IN-POST

**Post [6]:** "properties proved at the Vyper source level now hold all the way down to the deployed EVM bytecode".

**What the conclusions relate** (definitions quoted in F1). On the non-starved branch, for the function the calldata selects:
- the return bytes are the ABI encoding of the source value (`tx_return_bytes`);
- the logs are the source's (`frame_outcome … am'.logs`);
- accounts, transient storage and outgoing call requests agree through `effects_agree` (`e2eDefsScript.sml:770-776`);
- deployed code is "`code = runtime ++ section`" with the immutables section (`installed_code_rel`, `lowering/proofs/immutableSectionRelScript.sml:29-33`);
- `deployed H` is re-established for the next call under "`~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es`".

**What they do not compare, or leave open.**
- The starved branch (`frame_starved`): no agreement with the source result.
- Storage bytes dead in the source layout (`storage_dead`); the gas operand of an outgoing call when the source gives none (`request_agree`).
- On failure, only that the frame fails. Revert bytes are fixed only for `RevertData d`; with `"UNREACHABLE"` or another `Error` any failed outcome is accepted (`exception_outcome_rel`).
- Gas used. `overview.md:273`: "it gives no bound".
- The source run is not independent of the bytecode run. It reads external-call outcomes from `call_trace es` and gas readings through `gas_readings_rel`, and the hypothesis `call_within H tops am tx es` is itself stated over `call_trace es`.
- Composition inside one transaction. `overview.md:220-223`: "between two calls in one transaction the caller's own code runs. That code cannot change this contract's code or storage except by calling it (verifereum proves this in rely form), but composing that with this theorem is not stated here."
- Multi-transaction composition, `transaction_sequence_correct` (`lowering/e2eComposeScript.sml:135-155`):
  - it is stated over `tops` (single module) and root frames ("`LENGTH es.contexts = 1`");
  - it takes `vyper_closed_world` (`lowering/e2eRequestCutDefsScript.sml:327-353`) for every call, which includes "`~account_empty (lookup_account tx.target es.originalAccounts)`", "`!gobs. ~source_exempt tops (…)`" and a clause on every re-entering frame;
  - its conclusion keeps the disjunct `frame_resource_starved`.

None of the statements read (the four single-module headlines, their `_mods` forms, `transaction_sequence_correct`) quantifies over source-level properties. Each gives a result relation under hypotheses, from which a given property would have to be carried case by case. The clause states the transfer without the hypotheses, the starvation alternative or the uncompared parts.

## F6 — STRONGER-IN-POST

**Post [6]:** "closing the gap between source-level verification, such as our Curve StableSwap-NG bounded no-theft proof, and the machine code that actually runs on Ethereum".

- A case-insensitive search of the clone for `stableswap`, `stable_swap`, `no-theft`, `no_theft`, `theft` finds no file, over `.sml`, `.md`, `.toml`, `.py`, `.txt`, `.vy`, `.json` and file names.
- `curve` occurs only for elliptic-curve builtins: `syntax/vyperASTScript.sml:154`, `semantics/vyperContextScript.sml:405`, `tests/vyperECPrecompileTestScript.sml:8`, `docs/findings/F10-invalid-ec-points.md:10`, `docs/compiler-correctness-specification.md:300`.
- The served dossier has no occurrence of `stableswap`, `curve` or `theft`.
- The concrete instances at the pin are of other contracts, for example `lowering/e2eERC20WitnessScript.sml:1`: "`Concrete balances HashMap lifecycle: mint 100, transfer 7, retain 93.`"

At the pin no theorem applies the compiler theorems to that contract, and none shows that `compile_vyper` or `check_contract` accepts it. Whether such a result exists elsewhere is outside this reading.

## F7 — MATCH

**Post [9]:** "Formalizing and proving Vyper's lowering, Venom -O1 optimization passes, memory allocator, and assembly optimizer".

Each named part is inside the definition the headline theorems are about.
- *Lowering.* `compile_vyper_with`, `lowering/defs/compileVyperScript.sml:2151-2174`: `lower_vyper_runtime_unit`, then `checked_unit_pipeline`, then `lower_vyper_deploy_unit`, then `checked_unit_pipeline` again.
- *O1 passes.* `venom/defs/venomPassScheduleScript.sml:133-144`: "`o1_fn_passes = [CFP_Simple VP_MakeSSA; CFP_Simple VP_LowerDload; CFP_Simple VP_ConcretizeMemLoc; CFP_Simple VP_FmpLowering; CFP_Simple VP_MakeSSA; CFP_Simple VP_SimplifyCFG; CFP_Simple VP_SingleUseExpansion; CFP_Simple VP_DFT; CFP_Simple VP_CFGNormalization]`". The pre-walk stages are `VP_SimplifyCFG` and `VP_DretDesugar` (146-158).
- *Memory allocator.* `VP_ConcretizeMemLoc` with `VP_FmpLowering`; the proofs are under `venom/passes/concretize_mem_loc/proofs/` (for example `staticLayoutAllocatorProofsScript.sml`).
- *Assembly optimizer.* `venom/codegen/defs/asmOptimizerScript.sml:361-365`: "`The finalizers the top-level compiler theorems cover: the identity (Python's -O none) and the final assembly optimizer (Python's O1).` … `accepted_finalizers : assembly_finalizer set = {K SOME; asm_opt_finalizer}`".

**Options the theorems range over.**
- `fin` is one of those two finalizers.
- `policy` is a `compiler_policy` whose one field is a target. It resolves only "`if target_capabilities_wf policy.cpol_target /\ policy.cpol_target CapMcopy`" (`venomCompilerTypesScript.sml:31-41`); otherwise `compile_vyper` is `NONE` and the theorems are silent.
- Dispatch is `Linear` and final assembly is `FAP_Optimize`, both fixed.

Limits: "Vyper's" is the HOL transcription (F3). That each pass's proof replays needs a build. Other pass directories exist under `venom/passes/` (`sccp`, `mem2var`, `function_inliner`, …) and are not in `o1_fn_passes`.

## F8 — STRONGER-IN-POST

**Post [12]**, under "Eliminating miscompilation risk": "a storage-slot allocation bug in Vyper versions 0.2.15, 0.2.16, and 0.3.0 assigned separate slots to functions sharing a @nonreentrant lock".

**Storage slots are an input to the compiler definition.**
- `lowering/defs/compileVyperScript.sml:15-16`: "`The storage/transient layout (variable name → slot) comes from the Python compiler's annotated AST, NOT recomputed here.`"
- Lines 633-634: "`Extract storage/transient layout from the annotated AST. Slots are set on VariableDecl/HashMapDecl during JSON translation.`"
- The source semantics reads the layout from `am.layouts`, and the two are tied by a hypothesis, `layouts_agree`, `e2eDefsScript.sml:29-45`: "`MEM (VariableDecl vis Storage id ty slot_opt) tops ==> ALOOKUP sl (NONE, id) = slot_opt`".
- `lowering/whitelist/whitelistCheckerGateScript.sml` (header): "the checker reads them from the layouts and ignores the AST annotation".
- In the ERC20 witness the layout is written by hand: "`layouts := [(2w, ([((NONE, "balances"), 0)], []))]`" (`e2eERC20WitnessScript.sml`, `erc20_initial_machine_def`).

**The lock's slot is a constant in the compiler definition, and a requirement on the input layout.**
- `lowering/defs/contextScript.sml:417-422`: "`Vyper data_positions.py allocate_global_nonreentrancy_slot reserves the first transient slot for $.nonreentrant_key, shared by all functions.`" then "`global_nonreentrant_slot = 0n`".
- `compileVyperScript.sml:1861`: "`let nkey_map = (K global_nonreentrant_slot : string -> num) in`".
- `layouts_agree`, `e2eDefsScript.sml:39-44`: "`(* The pinned frontend reserves this slot when a guard is present. … *)` … `ALOOKUP tl (NONE, "$.nonreentrant_key") = SOME global_nonreentrant_slot`".
- The checker, `semantics/type/vyperTypeContractScript.sml:1181`: "`(nr ==> lookup_nonreentrant_slot layouts addr = SOME 0)`".

**Non-overlap is assumed per run, not concluded.** `horizon_ok`, `e2eCorrectnessScript.sml:2712-2715`: "`regions_consistent (FST H) /\ storage_locks_separated (FST H) (SND H)`". These say that regions on one backend are identical or disjoint, and that transient regions miss the lock slots (`semantics/prop/vyperStorageFootprintScript.sml:39-43, 66-75`).

Sentence [12] is a statement of history and asserts nothing about the theorems. The word applies to its placement as an instance of the risk the proof removes. The allocation of storage slots, the step the 2023 bug was in, is done by the unverified Python frontend and enters as `am.layouts` and AST annotations. The lock is one fixed transient slot at this pin, and the layout is required to carry it.

## F9 — STRONGER-IN-POST

**Post [10]:** "the compiler theorem automatically carries those guarantees down to the executed bytecode".

**What a user must establish for each call** (`vyper_call_correct_deployed`, quoted in F1):
1. `fin IN accepted_finalizers` and `compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc)`.
2. `deployed H tops runtime_bc am tx.target` (`e2eDeployedScript.sml:18-25`):
   - installed code, and for every well-typed transaction to the address `source_typing_ok` (checker acceptance, typed constant cells, `machine_well_typed am`), `source_deployment_rel` (sources, exports, `layouts_agree`) and `storage_ok H am tx`;
   - it comes from the deployment theorem's conclusion (on success, target not queued for deletion) or from the previous call's conclusion, and the latter only under "`~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es`".
3. `call_tx_well_typed tx`: eleven numeric bounds (`semantics/prop/vyperTypeContractSoundnessScript.sml:31-44`).
4. `call_entry_rel am tx es`: every conjunct listed in F4.
5. `LENGTH (call_trace es) < 2 ** 64`.
6. `call_within H tops am tx es` (`e2eCorrectnessScript.sml:2726-2734`):
   - for every dispatch and every gas filling `gobs`, `storage_observations_ok cx H (source_storage_trace am … (MAP SND (call_trace es)) gobs)`;
   - this means every region and lock the source run uses is in `H`, roots fit, and every storage backend adopted from a callee decodes on `H` (`vyperStorageFootprintScript.sml:96-102`);
   - it is stated over the EVM run's own call trace.
   - `overview.md:122-135` gives the reason for `H`: "Rather than assume keccak never collides, the theorems take a finite list of storage regions and nonreentrancy lock slots."

`overview.md:112-115` on the type check: "This is a check the theorem's user runs on their contract, by evaluation in HOL."

**Alternatives in the conclusion.**
- `frame_starved es r es'`, or `calldata_result_rel …`.
- Inside the latter: the empty revert when calldata selects nothing; otherwise, under `gas_readings_rel`, the success, halt and failure cases of F1.
- The preservation conjunct is conditional.

"automatically" leaves out six groups of per-call hypotheses and the starvation alternative.

## F10 — MATCH

**Post [6]:** "gas sufficiency for both deployment and calls (e2e_deploy_gas_sufficient and vyper_call_gas_sufficient_deployed)".

Both theorems exist under those names and are sufficiency statements.

**Calls**, `lowering/e2eDeployedScript.sml:953-972`.
- Hypotheses: finalizer, `compile_vyper … = SOME …`, `deployed H …`, `call_tx_well_typed tx`, `call_entry_rel am tx es`.
- Conclusion:

```
    ?g. !g'.
      g <= g' ==>
      ?r es'.
        run_call (add_frame_gas g' es) = SOME (r, es') /\
        (call_within H tops am tx (add_frame_gas g' es) /\
         (!f vals.
            calldata_dispatch tops tx.calldata = SOME (f, vals) ==>
              (!obs. ~e2eGasSufficient$gas_source_exempt tops … ) /\
              LENGTH (call_trace (add_frame_gas g' es)) < 2 ** 64) ==>
         ~frame_raises (add_frame_gas g' es) OutOfGas)
```

**Deployment**, `lowering/e2eGasSufficientTopScript.sml:633-651`.
- Hypotheses: finalizer, compile, `deploy_typing_ok`, `deploy_entry_rel`, `horizon_ok H`.
- Conclusion: `?g. !g'. g <= g' ==> ?r es'. run_call (add_frame_gas g' es) = SOME (r, es') /\ (deploy_within H tops am tx (add_frame_gas g' es) /\ (!obs. ~deploy_gas_source_exempt tops (…)) /\ LENGTH (call_trace (add_frame_gas g' es)) < 2 ** 64 /\ r = INR (SOME OutOfGas) ==> max_code_size < LENGTH runtime_bc + imm_len tops)`.

**What they bound, and under which conditions.**
- They bound nothing numerically: `g` is existential (`overview.md:273`: "it gives no bound").
- The conditions are on the larger-gas run: `call_within` / `deploy_within` on that run's trace, the trace bound, and no exempt source error.
- The exempt errors, `gas_source_exempt`, `lowering/e2eGasSufficientScript.sml:161-170`: "`source_exempt tops src \/ FST src = INR (Error (RuntimeError "create initcode too large")) \/ (tx.is_static /\ ((?m. m <> "msg.gas: no gas reading" /\ FST src = INR (Error (RuntimeError m))) \/ FST src = INR (AssertException "UNREACHABLE")))`".
- For deployment the conclusion is an alternative: if the run still ends in `OutOfGas`, the runtime code plus immutables exceeds `max_code_size`.
- Only `OutOfGas` is addressed; the stack-overflow form of starvation is not.

The word is MATCH because the clause names a subject and two theorems and does not itself assert a statement. Read as "enough gas always suffices", it would omit the conditions and the deployment alternative above.

## F11 — MATCH

**Post [15]:** "Having extended our -O1 headline theorems from single-module contracts to multi-module contracts with imports and exports".

In `lowering/e2eModsDeployedScript.sml`:
- `vyper_call_correct_deployed_mods` (223-237), over `mods exps` with `compile_vyper_mods fin policy mods exps = SOME (deploy_bc, runtime_bc)`, `deployed_mods`, `call_within_mods`, `calldata_result_rel_mods`.
- `vyper_call_gas_sufficient_deployed_mods` (276-295).
- `e2e_deploy_gas_sufficient_mods` (320-321): "`Theorem e2e_deploy_gas_sufficient_mods = e2eModsTopsDraftTheory.e2e_deploy_gas_sufficient_mods;`". Its statement is at `lowering/e2eModsTopsDraftScript.sml:12256-12274`.
- `e2e_deploy_correctness_deployed_mods` (369-389).

Each has the shape of its single-module counterpart, and the single-module forms are recovered:
- `deployed_mods_singleton` (29-35): "`deployed_mods H [(NONE, tops)] [] = deployed H tops`".
- `e2e_deploy_correctness_deployed_mods_singleton`, `vyper_call_correct_deployed_mods_singleton`, `vyper_call_gas_sufficient_deployed_mods_singleton` (444-469).
- `e2e_deploy_gas_sufficient_mods_singleton` (`e2eModsTopsDraftScript.sml:14861-14869`).
- `compile_vyper_mods_singleton` (`compileUnitScript.sml:1403-1408`).

Imports and exports enter through `exps`, `exports_ok` (`vyperTypeContractScript.sml:1266-1282`) and `calldata_dispatch_mods` over "`abi_deployed_signatures mods exps`" (`e2eModsDefsScript.sml:270-290`).

**Noted.**
- The proofs go through a theory named `e2eModsTopsDraft`, whose header reads "`Linked compiler correctness and gas sufficiency.`".
- `e2eModsDeployedScript.sml:124-220` is a commented-out block beginning "`DRAFT: removed with the old storage handoff`".
- The module-list hypotheses add conditions on the supplied layout: the immutable regions fit, are disjoint and cover the section (`layouts_agree_mods`, `e2eModsDefsScript.sml:112-140`).
- `transaction_sequence_correct` is stated over `tops` only. The clause is about the four headline theorems.

## F12 — MATCH

**Post [17]:** the dossier "presenting the four headline theorems, which cover contracts built from any number of modules, and explaining every hypothesis and conclusion".

**The four.**
- The served page presents `e2e_deploy_correctness_deployed_mods`, `vyper_call_correct_deployed_mods`, `e2e_deploy_gas_sufficient_mods` and `vyper_call_gas_sufficient_deployed_mods`.
- I compared each "Assumptions and implication antecedents" list and each "Conclusion" on the served page with the stored statements at the pin. They agree, with 7, 7, 5 and 5 antecedents.
- The single-module statements named in post [6] and `transaction_sequence_correct` are not presented on the public page. `tools/statement-dossier/render.sml`: "`The public page shows only the module-list theorems`".

**Any number of modules.** `mods : (num option # toplevel list) list` is universally quantified. The hypotheses ask for a main module ("`ALOOKUP mods NONE <> NONE`", `e2eModsDefsScript.sml:151-158`) and acceptance by `check_contract` and `compile_vyper_mods`.

**Every hypothesis and conclusion.**
- Each of the 24 antecedents has its own note on the served page, and each part of each conclusion has one.
- Source of the notes: `tools/statement-dossier/deploy-mods.md`, `call-mods.md`, `deploy-gas-mods.md`, `call-gas-mods.md`.
- `tools/statement-dossier/README.md`: "The renderer checks that every hypothesis has a matching gloss".

That is the level at which the word is MATCH. Below it:

- The page says of itself (`overview.md:48-50`): "The explanations simplify: where they and the statements differ, the statements are what is proved."
- Some conjuncts inside the hypotheses' definitions are printed in the "Definitions" index but put into words nowhere on the page (I searched the extracted text):
  - `(∃d. es.msdomain = Collect d)` in both entry relations;
  - `tx_env_ok` (block number non-zero and below 2²⁵⁵, block-hash window);
  - `am.logs = []` and `value_transfer_ok` in `world_rel`;
  - `ALOOKUP am.sources tx.target = NONE` in `deploy_target_fresh_rel`;
  - the immutable-region and `"$.nonreentrant_key"` conjuncts of `layouts_agree_mods`.
- The note for `call_entry_rel` is one sentence: "The EVM starts in a fresh frame for this transaction, with the entry value transfer reflected in the state."
- Constants the page lists under "Not expanded", linked to their sources and not shown: `compile_vyper_mods`, `check_contract`, `exports_ok`, `immutable_region_mods`, `linked_live_functions`, `constants_fold_module`, `slots_in_range`, `bytecode_stack_check`, `wf_state`, `calldata_bounded`, `returndata_bounded`, `balance_bounded`, `run_call`, `load_contract`, `call_external`.

Read as "every conjunct of every hypothesis is explained in words", the clause would say more than the page does.

## F13 — STRONGER-IN-POST

**Post [17]:** "all definitions, theorem statements, and proof scripts are public in verifereum/vyper-hol".

**What "Checking it yourself" needs** (`overview.md:279-293`): "From a checkout of vyper-hol at the commit in the page's header, with holbuild: `holbuild check e2eModsDeployedTheory:…` … This builds every theory the theorems depend on".

| piece | named in the repository at the pin? |
|---|---|
| vyper-hol scripts | Present as text: 10,557 `*Script.sml` files tracked, including the four headline statements, their definitions and their proof scripts. |
| holbuild | Named, with two homes: `README.md:133` links `github.com/charles-cooper/holbuild`; `overview.md:283` and `.github/actions/setup-holbuild/action.yml:7` name `github.com/HOL-Theorem-Prover/holbuild`. |
| holbuild version | Named four ways: `holproject.toml` "`minimum_version = "0.14.59"`"; `README.md:135` "CI pins `holbuild-ref: v0.14.77`"; `.github/actions/setup-holbuild-project/action.yml:11` "`holbuild-ref: v0.15.42`"; `docs/release.md` "CI's holbuild v0.14.21". |
| HOL revision | Not named. The served page header gives "HOL 5da890e716bb47caff1dd1adb23f074a83dd9ec2"; `git grep 5da890e` finds nothing. `holproject.toml` has no HOL revision; the toolchain comes from `holbuild buildhol`. |
| Verifereum | Named, `holproject.toml:38-40`: "`git = "https://github.com/verifereum/verifereum.git"`, `rev = "daba75f7c571c8be6e9605e681d495a65bb94b34"`". It is another repository. |
| Poly/ML | Named in CI only, `.github/actions/setup-polyml/action.yml`: "`default: 'https://github.com/sequent-dev-bot/polyml.git'`", tag "`v5.9.2-seq16`". |
| dossier exporter patch | Not named. The page header gives `c0e0e4371f7a6d3c2025ce503c06ea857071804a`; `git grep` finds nothing. It is needed to re-render the page, not to run the check. |

**Where the definitions live.**
- The served page's own links go to three repositories: 56 to `HOL-Theorem-Prover/HOL` at `5da890e…`, 49 to `verifereum/vyper-hol` at the pin, 22 to `verifereum/verifereum` at `daba75f…`.
- The EVM-side constants the statements use are among those "Not expanded" and linked to Verifereum: `run_call`, `step`, `run_frame`, `handle_exception`, `wf_state`, `lookup_account`, `process_deletions`.

**Not established by reading:** that any of these repositories or revisions is publicly reachable; that the scripts replay. No `.md`, `.toml` or `.yml` file at the pin mentions "Alan" (post [5]: "proved using an internal version of Alan"); I did not search the scripts for it.

The clause is wider than the repository in one respect. The theorem statements and proof scripts of vyper-hol are in it. The definitions of the EVM semantics and of the HOL libraries are in other repositories, of which Verifereum is named with a revision and the HOL revision is not named at the pin.

## F14 — STRONGER-IN-POST (not established either way)

**Post [5]:** "built over our Verifereum 1.2.0 specification of the Ethereum Virtual Machine".

- The repository pins Verifereum by commit only, `holproject.toml:38-40`: "`[dependencies.verifereum]` / `git = "https://github.com/verifereum/verifereum.git"` / `rev = "daba75f7c571c8be6e9605e681d495a65bb94b34"`".
- The served page links Verifereum at the same commit (22 links).
- No tracked file gives a version number for Verifereum. `git grep "1\.2\.0"` (outside `tests/generated`, `tests/fixtures`, `bytecode`) finds only `tests/semantics-test-constraints.txt:7` "`cytoolz==1.2.0`" and `:44` "`toolz==1.2.0`", which are Python packages. No "verifereum <number>" pattern occurs anywhere.
- The served page does not contain "1.2.0".
- The clone is shallow, so the commit that set the pin could not be read.

Whether `daba75f7…` is the commit released as Verifereum 1.2.0 cannot be established by reading; it needs the Verifereum repository's tags. The word records only that the post names a version the pin does not state. It is not a finding that the version is wrong.
