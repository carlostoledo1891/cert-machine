**Model: OpenAI Codex, based on GPT-6**

## Files read and SHA-256 hashes

The first command in `~/Projects/vyper-hol-scout/dossier-35a5eb12` was `git rev-parse HEAD`. It printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. The served dossier identifies the same commit at line 30. I used `shasum -a 256` for the files below and verified that each listed clone file had the same hash as its committed Git contents.

The two corpus paths are relative to `corpus/vyper-hol-reading/sources/`.

```text
aec28f823bef4c9cf761d5980c9d33b3c9cc12d97296ec657d833d1f8433a03a  sequent-news-vyper-compiler-proof.txt
685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6  sequent-research-vyper-compiler.html
```

<details>
<summary>SHA-256 hashes of the 67 clone files inspected, including source-search matches</summary>

```text
ba8454c492d2b99b72f8af8d5c0fdf05ffdbe30da8c47674999b538dc211e1bd  extCallOracleScript.sml
3e1c611c5c5046f3925c21d120ea70c20aedf35354e1adf45f6d86d09114142b  lowering/abiEncoderSourceWindowScript.sml
5dad2749b9a582da0a3cf64529faf1599729d08a30cce0f5bf4231c7a18cb1e2  lowering/augAssignFullToplevelRouteScript.sml
f2fbd85cfd4fefd5314717271b7b8adf8940bdd9dfd6fcae56a4e810a21593ff  lowering/bodySimExprCasesScript.sml
1b56ff17d8443a24ed046187e05e912adb421023e1ef0c2d30664fc65b8ab617  lowering/defs/compileUnitScript.sml
21a83536ee0a541cbc96d735184051c9713f94426389ec8d14a267b1902facbc  lowering/defs/compileVyperScript.sml
7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d  lowering/e2eCorrectnessScript.sml
b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d  lowering/e2eDefsScript.sml
e1b7c2a7a7d82b77da88a5b161590f2c5bc553e96c061cde85e33a1dff68fba5  lowering/e2eDeployCorrectnessScript.sml
8cafc1eb18a96138128d7f477a4f4ab532d5a2e696440945aea23cb9ca1a2a81  lowering/e2eDeployDefsScript.sml
5428fe106c22a353072760fcdb82522fec652ed8171bf72db66cf4479844c963  lowering/e2eDeployEntryScript.sml
ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa  lowering/e2eDeployedScript.sml
2c86884c505759290ea5aa4e9178ae905b0710cd9b78b4262d1751527553c862  lowering/e2eGasSufficientScript.sml
f79bf7e18e035897ac6bfcd4c08b8359d99a45e0d6f00061a9a0b6936685e035  lowering/e2eGasSufficientTopScript.sml
e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3  lowering/e2eModsDeployedScript.sml
fcabe5a5a92f9d7baddb84de3d725a2ade584647073e241b925df26b35000f4d  lowering/e2eModsTopsDraftScript.sml
21250d162400359ab9d31ff177a82e35ec54b483a838f2d97bacc51f493617e6  lowering/e2eRequestCutDefsScript.sml
f44696ecd050efae2d3a7d9e34ac62063bc6c7a417bf4a6164f5cb9e487f3923  lowering/entryDallocaCoverageScript.sml
7bb2fab36f8fe6e1cf0c0091ceda4b33fbdd51fff20f822410b10d6a4a5778bf  lowering/exprSimAccountsScript.sml
0ce931c975532e9402c59d9171e8a69c2803dc167f759ce21a50d252c707e2a7  lowering/exprSimAggregatesScript.sml
a66df88d7f074977579287c1bbb729efa30de2222f9a46a0d8ed4d00447c0281  lowering/immSectionDeadScript.sml
da2f2881a556e5fd9e791272d0c31dc026773f80cd7f55e8e165a81d083c210d  lowering/proofs/ctorDeployDefsScript.sml
6f5b0b15afa00792832aa5f7546571ff8cb72ff6700f75c7fa5d31a46b7b6444  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteAggregatesScript.sml
175d2585a7bb5152d27e00e1002bee03f83181010752cd3848ba6e4edd680e7c  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteArrayComposeScript.sml
3da3ec97b74216d9cf336d5a3c4a40ecf6226b3d1b2fb683b21d32b9cfc29ae1  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteArrayContractScript.sml
8717ca9bda2515807f286bc751ca145c44d77c0a9fc288186e7cbf9b67fa5320  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteArrayIterationScript.sml
45c12ba5b17a7630c2e26c81f8d5d48d0fe56e648b72da2f61f99ecd59c7f8cd  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteArrayRunScript.sml
47333885e84f7f79173adbc90ede5feaff8e7ac9d8c1d51f1c2e8632063cc833  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteArraySetupScript.sml
457b1a6193955b27fbac117a98cdb8aa9018837f53be665bb895134460d3b0bc  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteBulkScript.sml
a2dd055b4fc2b12ea8e30684ec1f4f199b2025cb71b2a9662e67242d9d299735  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteCodeScript.sml
98215ff93c62186e027387abb505599edf943e4ae4ae12b549d86a09b5eeaf93  lowering/proofs/ctorDeployMemoryRunPtrPrefixCompleteCopyScript.sml
f00af72af46ab372be4d47f349a3b4b3eb137b3629e29d5c6f6000a0c4366083  lowering/proofs/supported/supportedNameRootScript.sml
0961bf69fbfc7d6496522bfc3f9bf4e632b3b2c21532f9301bfbb5c6d32cc839  lowering/stmtSimAugAssignScript.sml
670125eb8767e97e4f855581ee771406c8907f3abc830b4c7e1a3edd9e369dca  lowering/tupleMemoryFrameScript.sml
159ead4d552499c17df9ea3d073740dfb21b3501e1d04938451b6e0bd89e6e2d  lowering/tuplePlaceTargetGasScript.sml
d1ee42e662cebb12ae32453dbdf0ff172a47eb987eea3d189bee4fa0c4398276  lowering/vyperLoweringCorrectScript.sml
74ec4dfeed01d67bc81991304980f67dbe3ac9c81572a6da635b6ba0ec488d77  semantics/prop/vyperCallFiniteStorageScript.sml
4583d52f15776a56e2cf2976377b281d6e4c6bad83310e5d5d4fbd1feb671839  semantics/prop/vyperStorageFootprintScript.sml
dc9095df717dac99fb1c02db0436ba06fc3ac6f1148e8b13a0e955491df81371  semantics/prop/vyperTypeContractSoundnessScript.sml
d0f8a50660925e35ec2058b5d2b8176c1ac0aef245dc7787f7ce1a24338d4779  semantics/type/vyperTypeContractScript.sml
7da8b35ff5350087c9b82a87bedcf63819a4643e28f0e4b9c6f53e06e06ecd7d  tools/cheat_audit.py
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
e019b6a8e8af63c8a5900ef0de5abd5c2033f5aeba2159df07a814005ef7b758  tools/statement-dossier/render.py
ff357faff5348d432d7ce79d955269ae98488912871d4593b789cbf11ac2961c  tools/statement-dossier/single.md
df67ddd1e066b83a6acdc67b4ce942b9368a96fe06cfbb8edea440943b971a2e  venom/codegen/codegenCorrectnessScript.sml
50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4  venom/codegen/defs/asmOptimizerScript.sml
c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a  venom/codegen/frame/frameGasScript.sml
f9efa1bbaa2163a1fabd45e011286769e85671b61db784f8b2afda65435756df  venom/codegen/frame/frameRunRaisesScript.sml
c2059f5c4431cdcda1695625c32ff5937696959f7157720457d0f698634b7c60  venom/codegen/proofs/fnFrameBoundaryScript.sml
205a4e630ad10707ac7ffea618dd0a4953966f9abca43619dcfe73efaa832186  venom/codegen/proofs/fnFrameSinglePredScript.sml
d47c178718be399f9db092c50d98438f133d8e5a98780105c5ea5a8e9c0c70e6  venom/codegen/proofs/fnFrameStepsScript.sml
9983e938a6e280675ae022407630ab4074acb6570020879c0c3383d5e34980f4  venom/codegen/proofs/fnLineageInvScript.sml
59b74aca811dd3fcaaa1e407c114f4178000cf7c614eb508956f818aa447128a  venom/codegen/proofs/staticAbortOptMergeJumpdestsAssembleScript.sml
176bf7ad880b608883813638c14e76232f60b247c583c8dec41189d6df49d58b  venom/codegen/proofs/staticAbortProtectedActualPrefixScript.sml
088995b2871fa967353aa39faba8791250536f176960d998bb16c145f6c05d9e  venom/compiler/lowerDloadCertificateProbeScript.sml
51ddb69ca26b202bba37277a5af713863056ca078398497f0195ec92558f5c99  venom/passes/shared/passSharedPropsScript.sml
441ec647fb97d5977ad7c1857885f2b9d6c91ba2bd7d12e602e4a781b732c4df  venom/passes/shared/proofs/frameRelocationCompareStepsScript.sml
d86bb5013a886dfd5cbdd06518493afd7511a91c271260680a50cc41bff0f3d3  vyperHolScript.sml
```

</details>

## Summary

| Clause | Word |
|---|---|
| F2 · [5] “zero unproven assumptions” | **STRONGER-IN-POST** |
| F10 · [6] “gas sufficiency for both deployment and calls” | **STRONGER-IN-POST** |

## F2 · “zero unproven assumptions”

Post [5] attaches “zero unproven assumptions” to “88,078 machine-checked theorems and 9,083 definitions.” The dossier reports a clean dependency check for **four named headline theorems**. It says exactly what that result covers: “This builds every theory the theorems depend on and reports each theorem clean when it rests on no admitted step, oracle or extra axiom.” Building a dependency theory does not make every theorem in it a target of the check. The renderer lists the four `_mods` targets in `PUBLIC_THEOREMS` and passes precisely that list to `holbuild check`. [Pinned overview, lines 45–50 and 285–293](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/tools/statement-dossier/overview.md:285) · [Renderer, lines 18–21](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/tools/statement-dossier/render.py:18) · [Check invocation, lines 202–205](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/tools/statement-dossier/render.py:202)

The pinned source supports a specific finding about admissions. I searched the committed `*.sml`, `*.sig` and `*.ML` text for explicit admission tactics, proof-oracle constructors and axiom declarations, including `cheat`, `CHEAT_TAC`, `mk_oracle_thm`, `mk_thm`, `new_axiom` and `Axiom`. I found no active use of those mechanisms. Two passages actually spell out `Proof`, `cheat`, `QED`. For `vyper_to_venom_correct`, the enclosing comment says “its original statement/proof below is INACTIVE, retained for provenance only” and closes **after** the `QED`. For `codegen_correct_legacy`, the outer comment opens with “RETIRED SOURCE ARCHIVE” and likewise closes after `QED`. Other status comments require the same care: one calls `single_pred_phi_hits` “CHEATED”, while the named theorem below it has a tactic proof ending `drule stack_get_depth_props >> simp[]` and `QED`. [lowering/vyperLoweringCorrectScript.sml:1129–1173](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/vyperLoweringCorrectScript.sml:1129) · [venom/codegen/codegenCorrectnessScript.sml:401–467](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/venom/codegen/codegenCorrectnessScript.sml:401) · [venom/codegen/proofs/fnFrameSinglePredScript.sml:89–116](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/venom/codegen/proofs/fnFrameSinglePredScript.sml:89)

Two distinctions matter for interpreting the result. First, the stored headline statements have explicit application hypotheses. For example, deployment correctness puts `LENGTH (call_trace es) < 2 ** 64`, `horizon_ok H` and `deploy_within_mods H mods exps am tx es` **before** `==>`. A proof can establish that entire implication cleanly. Second, the source interpreter’s external-call “oracle” supplies data to a computation. Its definition reads `take_outcome rq os = case os of ...`, and the call theorem supplies outcomes from `MAP SND (call_trace ...)`. Neither the hypothesis nor the list of outcomes is an added HOL axiom. [lowering/e2eModsDeployedScript.sml:369–389](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eModsDeployedScript.sml:369) · [extCallOracleScript.sml:108–122](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/extCallOracleScript.sml:108) · [lowering/e2eDeployedScript.sml:964–972](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployedScript.sml:964)

I did not run a build or `holbuild check`. Reading establishes what the scripts contain and what the dossier reports. It cannot independently attest the kernel dependencies of even the four targets, or establish the development-wide zero in [5]. The served dossier makes that limit explicit: “Their absence alone is not an independent proof audit.” [sequent-research-vyper-compiler.html:79–84, 770–776, 2018](/Users/carlostoledo/Projects/cert-machine/corpus/vyper-hol-reading/sources/sequent-research-vyper-compiler.html:2018)

## F10 · “gas sufficiency for both deployment and calls”

Post [6] names the two single-module theorems correctly. Both establish an **existential threshold for extra gas at the entry frame**. The phrase omits conditions on each larger-gas run and, for deployment, an explicit outcome in which the frame can still run out of gas. The served dossier prints both module-list statements. At the pin, the singleton equivalences connect them to the exact names in [6] by taking `[(NONE, tops)]` and an empty export list. [Served deployment and call statements, lines 538–557 and 636–658](/Users/carlostoledo/Projects/cert-machine/corpus/vyper-hol-reading/sources/sequent-research-vyper-compiler.html:538) · [Deployment equivalence, lines 14861–14869](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eModsTopsDraftScript.sml:14861) · [Call equivalence, lines 462–469](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eModsDeployedScript.sml:462)

**What both theorems bound.** After fixing the program, compiler settings, source machine, transaction, EVM entry state and storage regions `H`, both statements say `?g. !g'. g <= g' ==> ?r es'.` Both then assert `run_call (add_frame_gas g' es) = SOME (r, es')`. The definition adds `g'` to the top frame’s gas limit. For suspended callers it increases both the limit and gas used by that amount, preserving their remaining gas. Thus `g` is a sufficient increment for this instance. Neither statement supplies a numerical estimate or says the returned result is successful. The `SOME` result is outside the implication that controls `OutOfGas`. [lowering/e2eGasSufficientTopScript.sml:633–651](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eGasSufficientTopScript.sml:633) · [lowering/e2eDeployedScript.sml:953–972](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployedScript.sml:953) · [venom/codegen/frame/frameGasScript.sml:27–44](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/venom/codegen/frame/frameGasScript.sml:27)

**Deployment.** `e2e_deploy_gas_sufficient` assumes `fin IN accepted_finalizers`, successful compilation to `SOME (deploy_bc, runtime_bc)`, `deploy_typing_ok`, `deploy_entry_rel` and `horizon_ok H`. The accepted finalizers are `{K SOME; asm_opt_finalizer}`. Deployment typing requires `check_contract T am.layouts tx.target [(NONE, tops)] = SOME deploy_art` and `machine_well_typed am /\ call_tx_well_typed tx`. Entry requires one fresh, non-static creation frame, matching transaction and post-transfer world, `ctxt.msgParams.code = deploy_bc ++ args_bytes`, encoded constructor arguments, agreed layouts, and an uninstalled target with empty persistent and transient storage. The initial creation frame’s gas limit is below `2 ** 64` before the increment. [lowering/e2eGasSufficientTopScript.sml:633–640](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eGasSufficientTopScript.sml:633) · [venom/codegen/defs/asmOptimizerScript.sml:363–366](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/venom/codegen/defs/asmOptimizerScript.sml:363) · [lowering/e2eDeployDefsScript.sml:80–85](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployDefsScript.sml:80) · [lowering/e2eDeployEntryScript.sml:12–40, 59–62](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployEntryScript.sml:12)

For **each** increment `g' ≥ g`, the decisive part of the stored statement is:

```sml
(deploy_within H tops am tx (add_frame_gas g' es) /\
 (!obs. ~deploy_gas_source_exempt tops
    (load_contract (SOME (MAP SND (call_trace (add_frame_gas g' es))))
       obs am tx [(NONE, tops)] [])) /\
 LENGTH (call_trace (add_frame_gas g' es)) < 2 ** 64 /\
 r = INR (SOME OutOfGas) ==>
 max_code_size < LENGTH runtime_bc + imm_len tops)
```

The constructor must stay within `H` for every source gas-reading list, using the **larger run’s** external-call outcomes. Its trace must have fewer than `2 ** 64` entries. No such source filling may produce either exempt error, `"transfer_value recipient overflow"` or `"create initcode too large"`. Even then, an `OutOfGas` result implies that the runtime bytecode **plus the immutables section** exceeds `max_code_size`. A size at or below that limit rules out this result. The source error about oversized CREATE initcode and the conclusion about the size of the code being deposited are separate conditions. [lowering/e2eGasSufficientTopScript.sml:645–651](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eGasSufficientTopScript.sml:645) · [lowering/e2eDeployEntryScript.sml:83–89](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployEntryScript.sml:83) · [lowering/e2eGasSufficientScript.sml:172–177](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eGasSufficientScript.sml:172) · [lowering/proofs/ctorDeployDefsScript.sml:222–228](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/proofs/ctorDeployDefsScript.sml:222) · [lowering/e2eDefsScript.sml:533–541](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDefsScript.sml:533)

**Calls.** `vyper_call_gas_sufficient_deployed` assumes the accepted finalizer and successful compilation, then `deployed H tops runtime_bc am tx.target`, `call_tx_well_typed tx` and `call_entry_rel am tx es`. `deployed` requires the installed-code relation and, for every well-typed transaction to the address, `source_typing_ok tops am tx /\ source_deployment_rel tops am tx /\ storage_ok H am tx`. Call entry requires a fresh frame, a matching transaction and post-transfer world, and `(lookup_account tx.target es.rollback.accounts).code = ctxt.msgParams.code`. The source transaction predicate includes word-size bounds on calldata length, code length, value and block fields. [lowering/e2eDeployedScript.sml:18–37, 953–959](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployedScript.sml:18) · [lowering/e2eDefsScript.sml:299–332](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDefsScript.sml:299) · [semantics/prop/vyperTypeContractSoundnessScript.sml:31–43](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/semantics/prop/vyperTypeContractSoundnessScript.sml:31)

The call conclusion is `~frame_raises (add_frame_gas g' es) OutOfGas`. `frame_raises` inspects the exception with which **that frame** ends. If calldata selects `(f, vals)`, every source gas filling of that selected call must stay within `H` and avoid `gas_source_exempt`, using the larger run’s call outcomes. The larger run’s call trace must also have fewer than `2 ** 64` entries. In addition to the two errors above, the call exemption includes, when `tx.is_static`, `AssertException "UNREACHABLE"` or a `RuntimeError m` with `m <> "msg.gas: no gas reading"`. If calldata selects no function, both the definition of `call_within` and the theorem’s exemption and trace tests are guarded by `calldata_dispatch ... = SOME (f, vals)`. Those larger-run conditions are then vacuous. Other frame outcomes, including a revert, remain possible. [lowering/e2eDeployedScript.sml:960–972](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eDeployedScript.sml:960) · [lowering/e2eCorrectnessScript.sml:2725–2734](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eCorrectnessScript.sml:2725) · [lowering/e2eGasSufficientScript.sml:161–170](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eGasSufficientScript.sml:161) · [venom/codegen/frame/frameGasScript.sml:322–325](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/venom/codegen/frame/frameGasScript.sml:322)

**What staying within `H` requires.** `horizon_ok H` expands to `regions_consistent (FST H) /\ storage_locks_separated (FST H) (SND H)`. Regions must fit the 256-bit slot space. Within one storage kind they must be identical or disjoint, and transient regions must avoid the lock slots. For calls, `storage_ok` also requires `storage_well_formed_on` those regions initially. On either execution path, `storage_observations_ok` checks membership of every observed region and lock in `H`, `storage_roots_fit observations`, and `storage_trace_backends_well_formed cx (FST H) observations`. This last condition checks the storage snapshots the source run adopts. These are obligations on the particular execution for which the gas guarantee is claimed. [lowering/e2eCorrectnessScript.sml:2712–2734](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/lowering/e2eCorrectnessScript.sml:2712) · [semantics/prop/vyperStorageFootprintScript.sml:31–43, 66–101](/Users/carlostoledo/Projects/vyper-hol-scout/dossier-35a5eb12/semantics/prop/vyperStorageFootprintScript.sml:66)