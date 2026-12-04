**Model: OpenAI Codex (GPT-6)**

## Files read and SHA-256 hashes

`git rev-parse HEAD` in `~/Projects/vyper-hol-scout/dossier-35a5eb12` printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. The served dossier identifies the same vyper-hol commit on line 30. All 30 clone files below matched the SHA-256 hashes of their contents at that commit. I read the statements and definitions as text and did not run the proof checker.

**Corpus files**, relative to `corpus/vyper-hol-reading/`

```text
b4797a8a0cb227b29ef7926a6534e0c4d66c32d49932e820f4b581d58c7018b4  control/post.txt
685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6  sources/sequent-research-vyper-compiler.html
```

**Clone files**, relative to `dossier-35a5eb12/`

```text
7ed2ddf38e708a34122a90849a22061731ab101fa52235cf9e0813f8b7c64c16  README.md
a3af2a30935cc0fb3b4db19080dd23a9aa6130ef95dfa6fe050ceefb346ccbb1  VYPER_PIN
29e9270a19dc71a75c383afc5772e6915f4524f0d13d23a43c516e427df364bf  tests/semantics-profile.json
cd813a0403d65166156643ec54c31b6cfc91790778442cd66e9bdac95cf36e6d  tools/vyper_test_exports.py
454d73a4c8503e3614a26cc46bcb8531118720ade141a53834eab9989bb51e5f  tools/statement-dossier/README.md
3345e6f351aa67fd26ea06f0bd2e264ca4a11b70ff7cd8ae9da3ee5328bb0fe5  tools/statement-dossier/call-gas-mods.md
6ba7f5260f672571965871dd5b714f27b328c126c14a2959439d3effe1f53a4c  tools/statement-dossier/call-gas.md
5ae3d55178c976dd1c920b3e26b7d7cb751a272f30f40ada027700bc6c6cf589  tools/statement-dossier/call-mods.md
23d562b2649b38f7035d5774655ae9139fcaac02d182dfd14dc9238377b4ce1f  tools/statement-dossier/conclusions.md
f417c863bb3631d4de685843d36a5e6d10df81218c8001aac8055c8e482e1622  tools/statement-dossier/deploy-gas-mods.md
b825ceb40341e94f937d0b2471c5cabc2d5ca287376a4262cefac7a26349b888  tools/statement-dossier/deploy-gas.md
da4b3b81f3cfafb22ad011c14c10e4b75ce8c762246929b80b05372bc091464d  tools/statement-dossier/deploy-mods.md
765ab4d8e9d74c98f8f1ee24760f29b19c39c2409674460daecc71b82c1e8439  tools/statement-dossier/deploy.md
cad0312421fb179db3813d9bc36f997cd0a05350d362ebc7fe3237e0bd5529dc  tools/statement-dossier/overview.md
ff357faff5348d432d7ce79d955269ae98488912871d4593b789cbf11ac2961c  tools/statement-dossier/single.md
e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3  lowering/e2eModsDeployedScript.sml
ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa  lowering/e2eDeployedScript.sml
1b56ff17d8443a24ed046187e05e912adb421023e1ef0c2d30664fc65b8ab617  lowering/defs/compileUnitScript.sml
21a83536ee0a541cbc96d735184051c9713f94426389ec8d14a267b1902facbc  lowering/defs/compileVyperScript.sml
5e8257fb594b5159059537e95b06ad9f6ee28ff7f285862d098f3f9049efe863  lowering/e2eModsDefsScript.sml
b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d  lowering/e2eDefsScript.sml
7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d  lowering/e2eCorrectnessScript.sml
a6ffd6b92b514083ffb0abd40076cdadc94bbb841731d11b2f2fc054b46aefea  lowering/e2eDeployModsDefsScript.sml
4583d52f15776a56e2cf2976377b281d6e4c6bad83310e5d5d4fbd1feb671839  semantics/prop/vyperStorageFootprintScript.sml
dc9095df717dac99fb1c02db0436ba06fc3ac6f1148e8b13a0e955491df81371  semantics/prop/vyperTypeContractSoundnessScript.sml
50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4  venom/codegen/defs/asmOptimizerScript.sml
6f454f19eb4614f741d71ce2ac2cf6fa19be8ef7f85073d9d77dc76c14cc8e5c  venom/codegen/frame/callTraceScript.sml
c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a  venom/codegen/frame/frameGasScript.sml
67a9c8c47ccacfe77a5eda0e4d1b8902c8e6a3e2ce842968228e610f0e7cc9d4  venom/codegen/frame/frameOutcomeScript.sml
cd5cd25c07ea2b47f13b8deb4db23425b980b1503fda2d1b6ef9aeb6f348b266  bytecode/stackBoundDefsScript.sml
```

## Summary

| Clause | Word |
|---|---|
| C1 · Production compiler identity and coverage | **STRONGER-IN-POST** |
| C2 · Python executable and trusted base | **STRONGER-IN-POST** |
| C3 · Automatic transfer of source guarantees | **STRONGER-IN-POST** |
| C4 · A call may stop for lack of resources | **WEAKER** |

## C1 · Which compiler was verified

Post [5] says “a machine-checked correctness proof of the Vyper smart-contract compiler.” The parenthetical “(vyper-hol)” is compatible with the HOL result. Post [8] makes the stronger identification “verified vyperlang/vyper as it exists in production.” The object in all four stored headline statements is the HOL function `compile_vyper_mods`. Each requires `compile_vyper_mods fin policy mods exps = SOME (deploy_bc, runtime_bc)`. The inputs are a list of modules containing top-level declarations and an export list. The outputs are two byte lists. The dossier reports that `holbuild check` found all four theorems clean. That check is reported evidence here, rather than an independent build result. (`sequent-research-vyper-compiler.html:79–84, 206–233, 385–409, 538–545, 636–643`)

Three details fix the scope of that identification.

- **Version.** `VYPER_PIN:1` gives the upstream `vyperlang/vyper` revision `577d2534356903076bb79b5b15ebd4d772994693`. The test profile records `"vyper_version": "0.5.0b1"`, and the fixture generator checks the upstream checkout and installed package version separately. The commit identifies the implementation the HOL definition follows. The package version identifies the test profile. (`tests/semantics-profile.json:3`, `tools/vyper_test_exports.py:127–132, 145–146`, `tools/statement-dossier/overview.md:70–81`)
- **Pipeline.** The HOL definition selects `run_venom_pipeline (K T) (K T) (K T) rpolicy o1_pipeline_spec unit`. It resolves the policy, lowers the runtime unit, uses the resulting runtime bytes when lowering the deployment unit, and returns `SOME (deploy_bytecode, runtime_bytecode)` only after both pipelines succeed. The allowed assembly finalizers are exactly `{K SOME; asm_opt_finalizer}`. The latter runs `optimize_assembly asm` when the resolved policy selects it. This covers the defined Vyper-to-Venom lowering, Venom O1 passes, and assembly and bytecode generation for accepted inputs. A concrete acceptance guard is `EVERY (no_sha256_expr o SND) (consts_env_mods mods)` in runtime lowering. (`lowering/defs/compileUnitScript.sml:777–804, 848–883`, `venom/codegen/defs/asmOptimizerScript.sml:355–365`)
- **Modules.** The deployment and call statements quantify over `mods exps`. The compiler proves the exact specialization `compile_vyper_mods fin policy [(NONE, tops)] [] = compile_vyper fin policy tops`. Thus the result includes accepted contracts with imports and exports as well as the single-module case described at [5]. This breadth does not change the identity of the compiler function. (`lowering/e2eModsDeployedScript.sml:223–230, 369–377`, `lowering/defs/compileUnitScript.sml:1403–1407`, `lowering/e2eDeployedScript.sml:394–402, 870–877`)

## C2 · The Python executable and the trusted base

Post [8] says “the theorems are about the Python program itself” and “no part of the released vyper executable is left in the trusted base.” The served dossier explicitly identifies the boundary: “Vyper’s parsing and semantic analysis are not verified, and neither is vyper-hol’s translation of their annotated AST into `mods` and `exps`.” It concludes, “They are about the HOL compiler definition, not the `vyper` executable.” Its stated connection to the upstream compiler is that “the two are compared byte for byte on test contracts.” (`sequent-research-vyper-compiler.html:89–96, 104–116, 748–754`, `tools/statement-dossier/overview.md:262–270`)

The hypotheses show where that boundary falls. The deployment checker requires `check_contract T am.layouts tx.target mods = SOME deploy_art` and `exports_ok am.layouts tx.target mods exps`. It checks the **supplied modules and exports**. The deployment entry relation requires `ctxt.msgParams.code = deploy_bc ++ args_bytes`, where `deploy_bc` is the output identified by the HOL compilation premise. At runtime the installed-code relation requires `?section. code = runtime ++ section /\ immutables_section_rel_mods mods imms section`. (`lowering/e2eDeployModsDefsScript.sml:48–54, 199–211`, `lowering/e2eModsDeployedScript.sml:369–375`, `lowering/e2eModsDefsScript.sml:231–235`)

For a claim about source text compiled by the released executable, two connections therefore need evidence: that the supplied modules represent that text, and that the emitted and installed bytes are the bytes identified in the theorem. A byte-for-byte comparison establishes agreement for the cases compared. The headline statements supply no universal equivalence between Python execution and the HOL function.

## C3 · What must hold for each call

Post [10] says “the compiler theorem automatically carries those guarantees down to the executed bytecode.” The next sentence acknowledges resource failure. Even with that qualification, the transfer depends on premises about the particular call and on what the result relation preserves.

The stored statement of `vyper_call_correct_deployed_mods` has the following antecedent and conclusion. The single-module theorem named in the post has the same structure. (`lowering/e2eModsDeployedScript.sml:223–237`, `lowering/e2eDeployedScript.sml:870–884`, `sequent-research-vyper-compiler.html:385–400`)

```sml
    fin IN accepted_finalizers /\
    compile_vyper_mods fin policy mods exps = SOME (deploy_bc, runtime_bc) /\
    deployed_mods H mods exps runtime_bc am tx.target /\
    call_tx_well_typed tx /\ call_entry_rel am tx es /\
    LENGTH (call_trace es) < 2 ** 64 /\
    call_within_mods H mods exps am tx es
    ==>
    ?r es'.
      run_call es = SOME (r, es') /\
      (frame_starved es r es' \/
       calldata_result_rel_mods H mods exps am tx es r es') /\
      (~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es ==>
       deployed_mods H mods exps runtime_bc (world_after_call am r es') tx.target)
```

- **Compilation and deployment.** The successful compilation and accepted finalizer can be established once. Deployment can also supply `deployed_mods` after a matching successful constructor run when the target survives. That predicate couples the installed runtime and immutable bytes to the source state. For every well-typed transaction to the address, it supplies `source_typing_ok_mods`, `source_deployment_rel_mods`, and `storage_ok H am tx`. These include `check_contract F am.layouts tx.target mods = SOME art`, valid exports, typed global cells, folded constants present in the machine, a main module, and matching source and layout records. (`lowering/e2eModsDeployedScript.sml:19–27, 379–389`, `lowering/e2eModsDefsScript.sml:151–158, 186–198, 231–235`)
- **This transaction and its entry frame.** `call_tx_well_typed` requires, among other bounds, `LENGTH tx.calldata < 2 ** 256`, `LENGTH tx.code < 2 ** 256`, and `tx.value < 2 ** 256`. `call_entry_rel` requires a well-formed, bounded EVM state, a collecting domain, a fresh frame with memory output, and the target account’s code as the frame’s code. Freshness includes `ctxt.pc = 0 /\ ctxt.stack = []`. Caller, callee, value, static flag, calldata, code and block fields must correspond. In particular, `es.rollback.accounts = accounts_after_transfer tx am.accounts`, with corresponding transient storage and deletion queue. (`semantics/prop/vyperTypeContractSoundnessScript.sml:31–44`, `lowering/e2eDeployedScript.sml:28–37`, `lowering/e2eDefsScript.sml:267–276, 299–331`)
- **This run’s trace and storage.** The strict bound is on observed call-trace entries: `call_trace es = (frame_obs es).entries`. The fixed pair `H` contains storage regions and lock slots. Initial `storage_ok` requires `horizon_ok H /\ storage_well_formed_on cx (initial_state am []) (FST H)`. Regions must fit and be identical or disjoint within each storage kind, transient regions must avoid the locks, and initial storage must decode on the regions. Separately, `call_within_mods` quantifies over `!f vals gobs`: for a successful calldata dispatch, **every** filling of source gas readings must satisfy `storage_observations_ok` using the outcomes `MAP SND (call_trace es)`. Every observed region and lock must belong to `H`, roots must fit, and storage adopted from callees must decode on those regions. Successful compilation alone establishes none of these facts about a particular run. (`venom/codegen/frame/callTraceScript.sml:157–170`, `lowering/e2eCorrectnessScript.sml:2712–2723`, `lowering/e2eModsDefsScript.sml:419–427`, `semantics/prop/vyperStorageFootprintScript.sml:30–43, 66–101`)

The conclusion guarantees a finished frame with **either** starvation **or** the specified calldata result relation. In the latter branch, failed dispatch requires `frame_raises es Reverted` and empty return data. Successful dispatch runs the selected source function on decoded arguments, using external outcomes from the EVM trace. A normal return relates return bytes, logs and effects. A halt relates the halt and effects. A source exception uses `exception_outcome_rel`: for example, explicit `RevertData d` requires `out = d`, while an ordinary assertion’s reason bytes are unconstrained. The gas-reading relation requires the property for every filling consistent with its matching of observed readings. A source property transfers insofar as these relations preserve the observations it concerns. (`lowering/e2eModsDefsScript.sml:336–345, 378–389, 402–409, 437–445`, `lowering/e2eDefsScript.sml:761–787`)

The final implication also matters across calls. It returns `deployed_mods` when the target is absent from the deletion queue and `frame_entered_at am es` holds. For a nested frame, the latter requires the saved accounts and transient storage to equal the starting world’s. A root frame meets that condition vacuously. This supplies the deployment premise for a subsequent call in the resulting world. That call still has its own transaction, entry, trace and storage obligations. (`lowering/e2eModsDeployedScript.sml:233–237`, `lowering/e2eDeployedScript.sml:702–721`)

## C4 · Which resource failures the theorem allows

Post [10] says “A compiled call may still stop early for lack of resources, such as gas or stack.” The examples are accurate. The theorem gives a stronger guarantee by enumerating the starvation cases and restricting the stack case. Both call statements include the disjunct `frame_starved es r es'`. Its definition is exact. (`lowering/e2eModsDeployedScript.sml:232–235`, `lowering/e2eDeployedScript.sml:879–882, 383–391`)

```sml
  frame_starved es r es' <=>
    ?exc out lgs.
      (exc = OutOfGas \/
       exc = StackOverflow /\
       ~(?fuel. bytecode_stack_check fuel stack_limit
                  (FST (HD es.contexts)).msgParams.code)) /\
      frame_outcome es r es' (SOME exc) out lgs /\ frame_raises es exc
```

Thus the frame must actually raise `OutOfGas`, or actually raise `StackOverflow` on code for which **no** checker fuel makes the static stack check pass. `frame_raises` requires `run_frame es = SOME (INR (SOME exc),pre)`. The checker starts at program counter zero with an empty stack. Under `call_entry_rel`, the stored `call_entry_stack_check` result says that a passing check implies `~frame_raises es StackOverflow`. For such bytecode, out-of-gas is the only remaining starvation case. That restriction is the information lost in “such as gas or stack.” (`venom/codegen/frame/frameGasScript.sml:321–325`, `bytecode/stackBoundDefsScript.sml:166–173`, `lowering/e2eDeployedScript.sml:452–455`)