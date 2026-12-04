**Model: OpenAI Codex, GPT-6**

# Statement-fidelity reading of the Vyper compiler post

`git rev-parse HEAD` was my first command in `~/Projects/vyper-hol-scout/dossier-35a5eb12`. It printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. The served dossier identifies the same commit at `sequent-research-vyper-compiler.html:30`.

## Files read and SHA-256 hashes

I opened the two corpus files named in the brief. The remaining files below are relative to the clone. I computed the hashes with `shasum -a 256` and verified that each listed clone file had the same hash as its `git show HEAD:<path>` contents. I used Git tree and text searches to locate definitions, proof markers, and contract names. I used no network and ran no code from the clone.

<details>
<summary>SHA-256 manifest for the two corpus files and 72 clone files</summary>

Under `corpus/vyper-hol-reading/sources/`:

```text
aec28f823bef4c9cf761d5980c9d33b3c9cc12d97296ec657d833d1f8433a03a  sequent-news-vyper-compiler-proof.txt
685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6  sequent-research-vyper-compiler.html
```

Under `~/Projects/vyper-hol-scout/dossier-35a5eb12/`:

```text
89e183b36ae37211695afa2565dcacf1927e2b0900e9bfd9f1f8818e93079dd1  .github/actions/setup-holbuild-project/action.yml
f17eececeda810705539cc37f07a42b68bcb6c1a3b18b29863ac90cf55799675  .github/actions/setup-holbuild/action.yml
7ed2ddf38e708a34122a90849a22061731ab101fa52235cf9e0813f8b7c64c16  README.md
a3af2a30935cc0fb3b4db19080dd23a9aa6130ef95dfa6fe050ceefb346ccbb1  VYPER_PIN
ad8f1101fc5e3cf83fbd621a483b41e5139d51956015ed6730d3a8fe7b0fcb5b  bytecode/README.md
b0b3f4d8cd7d5b706e1197bcc6395a5ac463b66c95622c2c17623c28d722b1e1  bytecode/python-o1-asm-opt/provenance.json
c96f654670852045e50c6c86940ccaf340471109778309ea3f5779fe2202b56d  docs/compiler-definition-parity.md
ca581ad01b49389e58b02f0daeeb06ba048071a1e8ba27bad734fb3a27fd18c8  frontend/jsonToVyperScript.sml
dbe0eb8e19269f4e7aa71c1a54d0046d2b9edcd47af9b4aea13896ac57ebd818  frontend/jsonToVyperTopLevelScript.sml
76ee55d6686a2a6a07d62b4a9c9464adbfee56c4059d81456b83e7ab059ffdb9  holproject.toml
3e1c611c5c5046f3925c21d120ea70c20aedf35354e1adf45f6d86d09114142b  lowering/abiEncoderSourceWindowScript.sml
5dad2749b9a582da0a3cf64529faf1599729d08a30cce0f5bf4231c7a18cb1e2  lowering/augAssignFullToplevelRouteScript.sml
f2fbd85cfd4fefd5314717271b7b8adf8940bdd9dfd6fcae56a4e810a21593ff  lowering/bodySimExprCasesScript.sml
427f9bfc3787c92c2505aa1c39c92b6772005033fddfc6cfcdb9903434fa15d2  lowering/defs/compileEnvScript.sml
1b56ff17d8443a24ed046187e05e912adb421023e1ef0c2d30664fc65b8ab617  lowering/defs/compileUnitScript.sml
21a83536ee0a541cbc96d735184051c9713f94426389ec8d14a267b1902facbc  lowering/defs/compileVyperScript.sml
53e46f9803eb4c3a25b89c9d65bd4850c73452cac7feddf750714474b237f3d8  lowering/defs/contextScript.sml
0acf87ff08cfbecb87c2100850480a2bfa7bbb25ad0c9024aff955781ae49475  lowering/e2eComposeScript.sml
7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d  lowering/e2eCorrectnessScript.sml
b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d  lowering/e2eDefsScript.sml
e1b7c2a7a7d82b77da88a5b161590f2c5bc553e96c061cde85e33a1dff68fba5  lowering/e2eDeployCorrectnessScript.sml
8cafc1eb18a96138128d7f477a4f4ab532d5a2e696440945aea23cb9ca1a2a81  lowering/e2eDeployDefsScript.sml
5428fe106c22a353072760fcdb82522fec652ed8171bf72db66cf4479844c963  lowering/e2eDeployEntryScript.sml
a6ffd6b92b514083ffb0abd40076cdadc94bbb841731d11b2f2fc054b46aefea  lowering/e2eDeployModsDefsScript.sml
ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa  lowering/e2eDeployedScript.sml
95a9fdc1c0c11dca84e1d77f9a12485ab46c991323c532a24a179f004d7fee49  lowering/e2eERC20CompileScript.sml
39849da3a2dcac356f9626e10e18f9596adb1e8350bab13c6f150ec6a087db54  lowering/e2eERC20WitnessScript.sml
2c86884c505759290ea5aa4e9178ae905b0710cd9b78b4262d1751527553c862  lowering/e2eGasSufficientScript.sml
f79bf7e18e035897ac6bfcd4c08b8359d99a45e0d6f00061a9a0b6936685e035  lowering/e2eGasSufficientTopScript.sml
5e8257fb594b5159059537e95b06ad9f6ee28ff7f285862d098f3f9049efe863  lowering/e2eModsDefsScript.sml
e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3  lowering/e2eModsDeployedScript.sml
fcabe5a5a92f9d7baddb84de3d725a2ade584647073e241b925df26b35000f4d  lowering/e2eModsTopsDraftScript.sml
21250d162400359ab9d31ff177a82e35ec54b483a838f2d97bacc51f493617e6  lowering/e2eRequestCutDefsScript.sml
f44696ecd050efae2d3a7d9e34ac62063bc6c7a417bf4a6164f5cb9e487f3923  lowering/entryDallocaCoverageScript.sml
a4dfecd8315d8774d24bbe6520e0a56df76a7937433c9abb2cece97193aee87b  lowering/proofs/e2eCompositionScript.sml
c8b7d1e76844853513d263fbfea371969d976af6d688329e68a5ebf1c34fbe81  lowering/proofs/immutableSectionRelScript.sml
96b6b7fb25ebc02c7bb47b68576925ad9a869244a076667ec7287bd76cbc0fed  lowering/proofs/loweringStateRelDefsScript.sml
f00af72af46ab372be4d47f349a3b4b3eb137b3629e29d5c6f6000a0c4366083  lowering/proofs/supported/supportedNameRootScript.sml
30cbd912fa3ac5da2de651146e6b00d12616d9e6ce730eaaa07001a8207eb548  lowering/sourceExemptModsScript.sml
670125eb8767e97e4f855581ee771406c8907f3abc830b4c7e1a3edd9e369dca  lowering/tupleMemoryFrameScript.sml
159ead4d552499c17df9ea3d073740dfb21b3501e1d04938451b6e0bd89e6e2d  lowering/tuplePlaceTargetGasScript.sml
d1ee42e662cebb12ae32453dbdf0ff172a47eb987eea3d189bee4fa0c4398276  lowering/vyperLoweringCorrectScript.sml
4583d52f15776a56e2cf2976377b281d6e4c6bad83310e5d5d4fbd1feb671839  semantics/prop/vyperStorageFootprintScript.sml
3da91fb457e4ef524cb9ca87881974445fc32bfe0de65f36a1386c45893852ea  semantics/prop/vyperStorageLayoutSafetyScript.sml
dc9095df717dac99fb1c02db0436ba06fc3ac6f1148e8b13a0e955491df81371  semantics/prop/vyperTypeContractSoundnessScript.sml
ed03485731c1971bb3c924ccfa15142b45bc256792d073d01a873b9af03defa4  semantics/prop/vyperTypeInitialStateScript.sml
de1a67841dafcfbd240376ee71349d2082aaba2d6fe97239d9ca3d573b5cb75f  semantics/prop/vyperTypeInvariantsScript.sml
d0f8a50660925e35ec2058b5d2b8176c1ac0aef245dc7787f7ce1a24338d4779  semantics/type/vyperTypeContractScript.sml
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
28c15a3e35823145203ac61fbc7bdd61f05e2de29020e6f8027ae175d1be0baa  tools/statement-dossier/render.sml
ff357faff5348d432d7ce79d955269ae98488912871d4593b789cbf11ac2961c  tools/statement-dossier/single.md
df67ddd1e066b83a6acdc67b4ce942b9368a96fe06cfbb8edea440943b971a2e  venom/codegen/codegenCorrectnessScript.sml
50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4  venom/codegen/defs/asmOptimizerScript.sml
c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a  venom/codegen/frame/frameGasScript.sml
59b74aca811dd3fcaaa1e407c114f4178000cf7c614eb508956f818aa447128a  venom/codegen/proofs/staticAbortOptMergeJumpdestsAssembleScript.sml
176bf7ad880b608883813638c14e76232f60b247c583c8dec41189d6df49d58b  venom/codegen/proofs/staticAbortProtectedActualPrefixScript.sml
088995b2871fa967353aa39faba8791250536f176960d998bb16c145f6c05d9e  venom/compiler/lowerDloadCertificateProbeScript.sml
473a9482b8d2651568d46b9bcfadd6aa960486435fbd5812af08850098e875f5  venom/defs/venomCompilerTypesScript.sml
43cae6c2b0bef195295d056bb0226a9840b47e2e6a4f8f18c08f39a9b0bac51a  venom/defs/venomPassScheduleScript.sml
3136b887b661845319bdec2552abec9d068e48d00d5241a3b0d299ef1d0be12c  venom/defs/venomPipelineDriverScript.sml
e06c1c52dddfc55dd0af14404aa9d1cebfccea0a06ed94a98dbd9acd62c8f90a  venom/passes/concretize_mem_loc/defs/concretizeMemLocDefsScript.sml
441ec647fb97d5977ad7c1857885f2b9d6c91ba2bd7d12e602e4a781b732c4df  venom/passes/shared/proofs/frameRelocationCompareStepsScript.sml
```

</details>

## Summary

| Clause | Word |
|---|---|
| F1 · Exact behavior for any accepted single module | **STRONGER-IN-POST** |
| F2 · Zero unproven assumptions | **STRONGER-IN-POST** |
| F3 · Verification of the production Vyper compiler | **STRONGER-IN-POST** |
| F4 · Arbitrary runtime calls | **STRONGER-IN-POST** |
| F5 · Source properties hold at deployed bytecode | **STRONGER-IN-POST** |
| F6 · Curve StableSwap-NG bounded no-theft | **STRONGER-IN-POST** |
| F7 · Lowering, Venom −O1 passes, allocator, and assembly optimizer | **MATCH** |
| F8 · Elimination of the illustrated storage-slot allocation risk | **STRONGER-IN-POST** |
| F9 · Automatic transfer of source guarantees | **STRONGER-IN-POST** |
| F10 · Gas sufficiency for deployment and calls | **STRONGER-IN-POST** |
| F11 · Extension to modules with imports and exports | **MATCH** |
| F12 · Dossier coverage of the four statements | **MATCH** |
| F13 · All proof sources in `verifereum/vyper-hol` | **STRONGER-IN-POST** |
| F14 · Verifereum release 1.2.0 | **STRONGER-IN-POST** |

## F1 · Exact behavior for any accepted single module — STRONGER-IN-POST

Post [5] says “any single-module Vyper contract accepted by the verified compiler pipeline executes on the EVM with the exact behavior specified by the formal semantics.” Successful compilation is one premise of each theorem. Both conclusions explicitly allow a run to finish by starvation.

**Deployment.** After `compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc)`, the statement requires `deploy_typing_ok tops am tx`, `deploy_entry_rel tops deploy_bc am tx es`, `LENGTH (call_trace es) < 2 ** 64`, `horizon_ok H`, and `deploy_within H tops am tx es`. It also restricts `fin` to `accepted_finalizers`. The typing predicate separately requires `check_contract T am.layouts tx.target [(NONE, tops)] = SOME deploy_art` and a well-typed source machine and transaction. Entry requires a single fresh creation frame running `deploy_bc ++ args_bytes`, correctly encoded constructor arguments, a matching post-transfer world, an agreed layout, and a target with empty persistent and transient storage. `deploy_within` quantifies over **every** source gas filling of the constructor using this EVM run’s call outcomes. `lowering/e2eDeployedScript.sml:394–403`, `lowering/e2eDeployDefsScript.sml:80–85`, `lowering/e2eDeployEntryScript.sml:12–32,83–89`.

**Call.** The other statement requires accepted compilation, `deployed H tops runtime_bc am tx.target`, `call_tx_well_typed tx /\ call_entry_rel am tx es`, the same strict trace bound, and `call_within H tops am tx es`. Its conclusion is `run_call es = SOME (r, es')` together with `frame_starved es r es' \/ calldata_result_rel H tops am tx es r es'`. Deployment has the analogous disjunction before constructor-result agreement. `frame_starved` means `exc = OutOfGas` or `exc = StackOverflow` with no fuel witnessing a successful static stack check on the frame’s code. Even on the constructor-agreement branch, the `deployed` handoff requires source success and a target outside the deletion queue. These alternatives and premises qualify “exact behavior.” `lowering/e2eDeployedScript.sml:383–414,870–884`.

## F2 · Zero unproven assumptions — STRONGER-IN-POST

Post [5] places “zero unproven assumptions” alongside “88,078 machine-checked theorems.” The dossier reports a check with a narrower, explicit scope. It says “All four are proved with no admitted steps” and “`holbuild check` reports each one clean.” Its checking section says *clean* means the theorem “rests on no admitted step, oracle or extra axiom.” The renderer names the four `_mods` theorems in `PUBLIC_THEOREMS` and calls `["holbuild", "check", *PUBLIC_THEOREMS]`. `tools/statement-dossier/overview.md:45–50,279–293`, `tools/statement-dossier/render.py:16–21,202–205`, `sequent-research-vyper-compiler.html:79–84,765–776`.

I searched the pinned SML sources for admission tactics, proof-oracle constructors, and added-axiom primitives, including `cheat`, `CHEAT_TAC`, `mk_oracle_thm`, `mk_thm`, and `new_axiom`. The two apparent `Proof / cheat / QED` bodies are inside outer comments. One opens with “INACTIVE, retained for provenance only, not saved” and closes after the `cheat`. The other opens with “RETIRED SOURCE ARCHIVE” and likewise closes after the `cheat`. I found no active use of the searched proof escapes. The source interpreter’s use of `MAP SND (call_trace es)` is a value supplied to an executable definition, a different use of “oracle” from admitting a HOL theorem. `lowering/vyperLoweringCorrectScript.sml:1130–1135,1169–1173`, `venom/codegen/codegenCorrectnessScript.sml:401–405,463–467`, `lowering/e2eDefsScript.sml:808–819`.

A text search cannot certify the dependencies of loaded theorem objects or independently establish the count or clean status of the entire collection. The repository itself says whether a theorem “depends on a cheat is checked with `holbuild check`.” I can establish what the dossier reports for the four headlines. I did not replay that check. The mathematical entry and storage premises in F1 are explicit antecedents of proved implications, separate from proof admissions. `lowering/e2eDeployCorrectnessScript.sml:602–608`.

## F3 · The production compiler — STRONGER-IN-POST

Post [5] calls this “a machine-checked correctness proof of the Vyper smart-contract compiler.” Post [8] identifies the object as “vyperlang/vyper as it exists in production.” The quantified compiler is the HOL function `compile_vyper (finalizer : assembly_finalizer) (policy : compiler_policy) (tops : toplevel list)`. It lowers a list of declarations, runs `o1_pipeline_spec`, and may return `NONE`. The linked version takes `mods exps`. The correctness premise identifies the bytes as this function’s `SOME (deploy_bc, runtime_bc)`. `lowering/defs/compileVyperScript.sml:2151–2174,2205–2216`, `lowering/defs/compileUnitScript.sml:848–882`, `lowering/e2eDeployedScript.sml:394–399`.

The upstream comparison has a precise identity. `VYPER_PIN:1` is `577d2534356903076bb79b5b15ebd4d772994693`. The fixture provenance gives that commit and `"vyper_version": "0.5.0b1"`, with `"experimental_codegen": true`, `"evm_version": "prague"`, and `"venom_ir_pipeline": "O1"`. The fixture instructions also say the generator applies `patches/*.patch` to the pinned revision. These comparisons give evidence on particular inputs. The theorem contains no equality to the output of the Python executable for all inputs. `bytecode/python-o1-asm-opt/provenance.json:618–635`, `bytecode/README.md:17–36`.

The input boundary excludes upstream parsing and semantic analysis and the translation of their annotated AST into HOL declarations and exports. The dossier says explicitly, “the theorems take it as given, whatever produced it.” The formal checker even records a concrete difference: dead functions in an uninitialized module can be accepted when upstream Vyper would reject them. The proved object is a partial HOL backend with its own source obligations. `tools/statement-dossier/overview.md:57–81,260–270`, `semantics/type/vyperTypeContractScript.sml:1235–1261`.

## F4 · Arbitrary runtime calls — STRONGER-IN-POST

Post [6] says “arbitrary runtime calls (`vyper_call_correct_deployed`).” The theorem allows arbitrary **contents of calldata** within its bounds, including bytes that fail to dispatch. For a successful dispatch it replaces `function_name` and `args` with the decoded `f, vals`. The initial transaction typing predicate checks `LENGTH tx.calldata < 2 ** 256`, the code length, and numerical fields including value, gas limit, and block number. It does not inspect `tx.function_name` or `tx.args`. `lowering/e2eCorrectnessScript.sml:2746–2753`, `semantics/prop/vyperTypeContractSoundnessScript.sml:31–44`.

The call frame and world have substantial entry requirements.

- **Installed deployment.** `deployed` requires `installed_code_rel` and, for every well-typed transaction to that address, `source_typing_ok ... /\ source_deployment_rel ... /\ storage_ok H am tx`. Installed code has the form `code = runtime ++ section`, with the section related to the source immutables. Source deployment records this single module, empty or absent exports, and an agreed layout. Source typing includes the runtime contract check, typed global cells, and the folded constants. `lowering/e2eDeployedScript.sml:18–25`, `lowering/proofs/immutableSectionRelScript.sml:10–32`, `lowering/e2eDefsScript.sml:72–77,114–122`.
- **Fresh matching frame.** `call_entry_rel` requires a nonempty context stack, `evm_state_ok es`, a collecting domain, `frame_fresh ctxt`, a memory return destination, matching transaction and world, and `(lookup_account tx.target es.rollback.accounts).code = ctxt.msgParams.code`. Freshness includes `ctxt.pc = 0 /\ ctxt.stack = []` and empty memory, logs, and return data. The frame matches caller, callee, value, static flag, calldata, code, and block fields. The EVM accounts are the source accounts after a valid entry transfer, with matching transient storage and deletion queue. This excludes the usual proxy case in which another address executes the contract’s code. `lowering/e2eDeployedScript.sml:28–37`, `lowering/e2eDefsScript.sml:267–283,299–332`, `sequent-research-vyper-compiler.html:759–763`.
- **Run-specific storage and trace.** In addition to accepted compilation, the theorem requires `LENGTH (call_trace es) < 2 ** 64` and `call_within H tops am tx es`. For every successful dispatch and every gas filling, observed regions and locks must belong to `H`, roots must fit, and adopted storage backends must decode on the regions. The initial regions must fit and be identical or disjoint on the same backend, with transient regions separated from lock slots. `lowering/e2eDeployedScript.sml:870–878`, `lowering/e2eCorrectnessScript.sml:2712–2734`, `semantics/prop/vyperStorageFootprintScript.sml:39–43,66–101`.

## F5 · Which source properties reach bytecode — STRONGER-IN-POST

Post [6] says “properties proved at the Vyper source level now hold all the way down to the deployed EVM bytecode.” The conclusion specifies which observations correspond. A property transfers through that correspondence only if the observations and outcomes it uses are preserved.

On a dispatched call, the source run takes `os = MAP SND (call_trace es)` and evaluates `call_external (SOME os) gobs am tx`. A normal return requires `tx_return_bytes tops tx v out`, `frame_outcome es r es' NONE out am'.logs`, and `effects_agree touched ...`. Ordinary returns use ABI encoding and `@raw_return` uses raw bytes. A source `HaltException` requires a successful halt with empty output, matching logs, and the same effects relation. On successful deployment the code relation also checks the deposited runtime plus immutables. Constructor self-destruction instead requires empty code and the target in `toDelete`. `lowering/e2eDefsScript.sml:503–531,808–820`, `lowering/e2eDeployDefsScript.sml:197–220`.

Three distinctions matter for a property expressed over concrete bytes or traces.

- **Accounts, storage, and outgoing calls.** `effects_agree` compares accounts after deletions, transient storage, and `LIST_REL (request_agree H tx.target) rqs (call_requests es)`. Other addresses’ accounts agree exactly. At the target, persistent and transient storage agree on every byte outside the specified dead bytes of touched regions. `storage_agree` explicitly guards byte equality by `b < 32 ∧ ¬D (w2n k) b`. Requests agree in order and ordinary fields, with related snapshots. An explicit source gas operand must match. An omitted operand leaves that field free. `lowering/e2eDefsScript.sml:770–776,808–818`, `lowering/proofs/loweringStateRelDefsScript.sml:349–362,379–416`.
- **Failure.** Ordinary assertion failure requires a revert, but its reason bytes are unrestricted. `"UNREACHABLE"` permits any exceptional frame outcome. `RevertData d` requires `exc = Reverted ... /\ out = d`. Other runtime errors require frame failure without prescribing that exact cause or payload. The exception branch asks for `exception_outcome_rel` and omits the success branch’s ordered outgoing-request comparison. A failed dispatch has its own precise outcome, a revert with empty data. `lowering/e2eDefsScript.sml:778–787,813–820`, `lowering/e2eCorrectnessScript.sml:2746–2753`.
- **Gas and execution history.** `gas_readings_rel` uses `PERM (MAP THE (FILTER IS_SOME slots) ++ unused) readings`. It requires the property for all compatible fillings and tails. This permits unused observations, free source slots, and permutation. It supplies neither equality of gas consumption nor an instruction-by-instruction trace comparison. The correctness theorem also permits `frame_starved`. `lowering/e2eDefsScript.sml:759–768`, `lowering/e2eDeployedScript.sml:879–884`.

## F6 · Curve StableSwap-NG bounded no-theft — STRONGER-IN-POST

Post [6] describes “closing the gap” between “our Curve StableSwap-NG bounded no-theft proof” and “the machine code that actually runs on Ethereum.” The general theorem begins with variables `!fin policy tops deploy_bc runtime_bc am tx es H` and requires `compile_vyper fin policy tops = SOME (deploy_bc, runtime_bc)`. It does not supply this equation for the Curve contract or identify any deployed Curve byte sequence. `lowering/e2eDeployedScript.sml:394–402,870–877`.

The pin illustrates what a concrete application looks like. `erc20_compile` states `compile_vyper (K SOME) (o1_policy all_capabilities) erc20_tops = SOME (erc20_deploy_bc, erc20_runtime_bc)`. `erc20_deploy_transfer_lifecycle` goes on to name the machines, transaction, bytecode runs, return bytes, and resulting storage values for that fixture. `lowering/e2eERC20CompileScript.sml:15–20,53–59`, `lowering/e2eERC20WitnessScript.sml:711–741`.

I found no corresponding StableSwap-NG compilation equation, application of a headline theorem, or bounded no-theft bytecode theorem in the pinned tree. I searched tracked names and source, fixture, and documentation text for StableSwap and no-theft spelling variants. The reading establishes neither acceptance nor rejection of that contract. It also supplies no identification of HOL-produced bytes with a particular Ethereum deployment.

## F7 · Lowering, Venom −O1, the allocator, and assembly optimization — MATCH

Post [9] names “Vyper’s lowering, Venom -O1 optimization passes, memory allocator, and assembly optimizer.” Those stages are present on the modeled path quantified over by the headlines. `compile_vyper_with` lowers the runtime unit, passes it through `checked_unit_pipeline`, lowers the deployment unit using the resulting runtime bytes, and processes that unit too. `compile_vyper` fixes `run_venom_pipeline ... rpolicy o1_pipeline_spec unit`. The linked compiler fixes the same schedule. `lowering/defs/compileVyperScript.sml:2104–2118,2151–2174,2205–2216`, `lowering/defs/compileUnitScript.sml:848–882`.

The schedule explicitly contains `VP_ConcretizeMemLoc`, `VP_FmpLowering`, and `VP_DFT`, among other passes. The allocator reserves previously allocated ranges whose live sets intersect the current one, then calls `allocate_one reserved sz`. This is the mechanism that allows reuse across disjoint lifetimes. The accepted assembly finalizers are exactly `{K SOME; asm_opt_finalizer}`. The latter calls `optimize_assembly` under `FAP_Optimize`, with rounds that include jump simplification and stack peephole optimization. `venom/defs/venomPassScheduleScript.sml:133–157`, `venom/passes/concretize_mem_loc/defs/concretizeMemLocDefsScript.sml:702–718`, `venom/codegen/defs/asmOptimizerScript.sml:330–365`.

The policy variable does not extend this result to arbitrary optimization schedules. `resolve_o1_policy` requires `target_capabilities_wf policy.cpol_target /\ policy.cpol_target CapMcopy`, selects `Linear` dispatch and `FAP_Optimize`, and returns `NONE` otherwise. The headline still requires successful compilation and an accepted finalizer. This verdict concerns the stages named in F7, not the separate fixture count or upstream bug history in [9]. `venom/defs/venomCompilerTypesScript.sml:31–47`, `lowering/e2eDeployedScript.sml:394–398,870–874`.

## F8 · Storage-slot allocation and the nonreentrancy lock — STRONGER-IN-POST

Under “Eliminating miscompilation risk,” post [12] illustrates a bug that “assigned separate slots to functions sharing a @nonreentrant lock.” The distinction at the pin is between **computing the upstream layout** and **generating code using a layout and a fixed lock convention**.

For ordinary storage and transient variables, the compiler file says the layout “comes from the Python compiler’s annotated AST, NOT recomputed here.” The frontend attaches `lookup_slot layout alias name` to declarations. The compiler’s `extract_layout` consumes `SOME slot` and inserts `(name, n2w slot)`. The linked version similarly consumes module-qualified annotations. `lowering/defs/compileVyperScript.sml:15–17,631–659`, `frontend/jsonToVyperScript.sml:1369–1381,1529–1554`, `lowering/defs/compileUnitScript.sml:134–150`.

For the lock itself the HOL backend makes a concrete choice. `global_nonreentrant_slot = 0n`, runtime and deployment lowering both set `nkey_map = (K global_nonreentrant_slot : string -> num)`, and `use_trans = T`. The generated state-changing lock sequence is `[TLOAD; EQ; ISZERO; ASSERT; TSTORE]`. On the source side, `layouts_agree` requires `ALOOKUP tl (NONE, "$.nonreentrant_key") = SOME global_nonreentrant_slot` when a guarded function is present. Deployment assumes that agreement. Later calls obtain it from `deployed` through `source_deployment_rel`. The linked definition likewise requires the shared slot for guarded main or live imported functions. Thus the proof covers use of the modern shared transient slot under layout agreement. It does not prove that the historical Python slot-allocation algorithm produced the right layout. `lowering/defs/contextScript.sml:420–421`, `lowering/defs/compileVyperScript.sml:1857–1867,2015–2024,2242–2267`, `lowering/e2eDefsScript.sml:29–50,72–77`, `lowering/e2eDeployEntryScript.sml:20–32`, `lowering/e2eModsDefsScript.sml:126–139`.

## F9 · Automatic transfer of guarantees — STRONGER-IN-POST

Post [10] says the compiler theorem “automatically carries those guarantees down to the executed bytecode.” The deployment theorem supplies a reusable fact: if the source constructor succeeds on the related gas filling and the target survives, it concludes `deployed H tops runtime_bc (next_source_machine am' es') tx.target`. The call theorem can preserve that fact. Each application still requires `call_tx_well_typed tx /\ call_entry_rel am tx es`, `LENGTH (call_trace es) < 2 ** 64`, and `call_within H tops am tx es`, alongside the accepted compilation and `deployed` facts. In particular, `call_within` refers to this call’s outcome trace and **all** source gas fillings for its decoded dispatch. `lowering/e2eDeployedScript.sml:394–414,870–884`, `lowering/e2eCorrectnessScript.sml:2726–2734`.

There are two distinct obligations after entry. A property transferred through `calldata_result_rel` must account for the other allowed branch, `frame_starved`. To use the deployment invariant for a following call, the theorem requires `~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es`. For a nested frame the latter checks the saved accounts and transient storage against `am`. At a root frame it is vacuous. `world_after_call` also distinguishes a nested return, a successful root return, and a failed root return. `lowering/e2eDeployedScript.sml:702–720,879–884`.

The named composition result retains per-step premises. `transaction_sequence_correct` requires `vyper_call_staging`, `vyper_closed_world`, `LENGTH es.contexts = 1`, a specified `run_call`, target survival, and the successor-world equation for each applicable step. Its per-call conclusion again allows `frame_resource_starved ... \/ gas_readings_rel ...`. Neither composition nor a previous successful call discharges those premises for an arbitrary future execution. `lowering/e2eComposeScript.sml:135–155`.

## F10 · Gas sufficiency — STRONGER-IN-POST

Post [6] correctly identifies two theorems by the subject “gas sufficiency for both deployment and calls.” As an execution guarantee, the phrase omits the conditions on each higher-gas run and the explicit deployment exception.

Both statements have the form `?g. !g'. g <= g' ==> ?r es'. run_call (add_frame_gas g' es) = SOME (r, es') /\ ...`. The threshold may depend on the fixed inputs. `g'` is **additional gas** for the current frame. `add_frame_gas` increases its limit and adjusts callers’ gas limits and gas used together. The result gives no numeric estimate, equality of gas costs, guarantee of success, or general exclusion of stack overflow. `venom/codegen/frame/frameGasScript.sml:27–43`, `lowering/e2eGasSufficientTopScript.sml:633–651`, `lowering/e2eDeployedScript.sml:953–972`.

- **Deployment.** Initial premises are accepted finalization and compilation, `deploy_typing_ok`, `deploy_entry_rel`, and `horizon_ok H`. On the enlarged run, require `deploy_within H ...`, no `deploy_gas_source_exempt` constructor result for **any** gas filling using that run’s call outcomes, and trace length below \(2^{64}\). The conclusion is precisely `r = INR (SOME OutOfGas) ==> max_code_size < LENGTH runtime_bc + imm_len tops` under those conditions. Thus fitting the code-size limit excludes that out-of-gas result. The exemptions include recipient-balance overflow and `"create initcode too large"`. `lowering/e2eGasSufficientTopScript.sml:633–651`, `lowering/e2eGasSufficientScript.sml:172–186`, `lowering/e2eDeployModsDefsScript.sml:174–195`, `lowering/sourceExemptModsScript.sml:5–15`.
- **Call.** Initial premises are accepted finalization and compilation, `deployed`, a well-typed transaction, and matching call entry. The higher-gas run must satisfy `call_within`. **Inside the implication for successful dispatch**, every source gas filling must avoid `gas_source_exempt`, and the enlarged run’s trace length must be below \(2^{64}\). The conclusion is `~frame_raises (add_frame_gas g' es) OutOfGas`. If dispatch returns `NONE`, both the dispatch-conditional obligations and `call_within` are vacuous. For a selected function, the exemptions include recipient overflow, oversized creation initcode, and, in a static call, `UNREACHABLE` or a runtime error other than `"msg.gas: no gas reading"`. `lowering/e2eDeployedScript.sml:953–972`, `lowering/e2eCorrectnessScript.sml:2726–2734`, `lowering/e2eGasSufficientScript.sml:158–170`, `lowering/e2eDefsScript.sml:533–541`.

## F11 · Extension to imports and exports — MATCH

Post [15] says the “-O1 headline theorems” were extended “from single-module contracts to multi-module contracts with imports and exports.” All four linked statements quantify `!fin policy mods exps deploy_bc runtime_bc am tx es H` and require `compile_vyper_mods fin policy mods exps = SOME (deploy_bc, runtime_bc)`. The two correctness statements and call-gas statement are written in `e2eModsDeployed`. Its deployment-gas theorem explicitly re-exports `e2eModsTopsDraftTheory.e2e_deploy_gas_sufficient_mods`; the underlying statement has the same linked inputs. `lowering/e2eModsDeployedScript.sml:223–237,276–295,318–321,369–389`, `lowering/e2eModsTopsDraftScript.sml:12256–12274`.

`mods` is a finite list of source identifiers and declarations, with the main module at `NONE`. `exps` maps exported function names to imported module identifiers. The compiler resolves these entries with `ALOOKUP mods (SOME n)`. Deployment typing requires `check_contract T ... mods = SOME deploy_art` and `exports_ok ... mods exps`. The latter checks the exported names, distinct selectors, module allocation and linked state ownership. There is no fixed module-count bound in the statements. These are conditions on an accepted linked unit. `lowering/defs/compileUnitScript.sml:4–21,450–470`, `lowering/e2eDeployModsDefsScript.sml:48–54`, `semantics/type/vyperTypeContractScript.sml:1263–1282`.

The specialization is itself proved. `compile_vyper_mods fin policy [(NONE, tops)] [] = compile_vyper fin policy tops`. The headline equivalences substitute that singleton and empty exports into the linked propositions and equate them to the single-module propositions, including the separately located deployment-gas equivalence. `lowering/defs/compileUnitScript.sml:1403–1408`, `lowering/e2eModsDeployedScript.sml:428–469`, `lowering/e2eModsTopsDraftScript.sml:14861–14869`.

## F12 · Dossier coverage of the four statements — MATCH

Post [17] says the dossier presents four theorems for contracts “built from any number of modules” and explains “every hypothesis and conclusion.” I compared the served HTML with each stored statement, including the source of the deployment-gas alias. All **24 occurrences of top-level premises** have a corresponding gloss. The conditions nested inside the gas conclusions are also displayed and explained.

| Stored linked theorem | Top-level premises matched | Served HTML lines for statement, premise notes, and conclusion notes |
|---|---|---|
| Deployment correctness, `lowering/e2eModsDeployedScript.sml:369–389` | 7 · finalizer, compilation, deployment typing, deployment entry, trace length, `horizon_ok`, `deploy_within_mods` | `206–227`, `241–292`, `294–325` |
| Call correctness, `lowering/e2eModsDeployedScript.sml:223–237` | 7 · finalizer, compilation, `deployed_mods`, transaction typing, call entry, trace length, `call_within_mods` | `385–400`, `414–470`, `472–503` |
| Deployment gas, `lowering/e2eModsDeployedScript.sml:318–321` and `lowering/e2eModsTopsDraftScript.sml:12256–12274` | 5 · finalizer, compilation, deployment typing, deployment entry, `horizon_ok` | `538–557`, `571–606`, `608–633` |
| Call gas, `lowering/e2eModsDeployedScript.sml:276–295` | 5 · finalizer, compilation, `deployed_mods`, transaction typing, call entry | `636–658`, `672–711`, `713–739` |

For example, the call premise quantifies `!f vals gobs` before requiring `storage_observations_ok` after a successful dispatch. Its gloss says “For every successful calldata dispatch through the deployed interface and every filling of the source gas readings,” then identifies regions, locks, fitting roots, and callee-returned storage. The deployment-gas conclusion notes explicitly explain that persistent out-of-gas implies runtime bytecode plus immutables exceeds the code-size limit. `lowering/e2eModsDefsScript.sml:419–427`, `sequent-research-vyper-compiler.html:458–470,618–633`.

The verdict concerns coverage of the statements. A note such as “The finalizer is one of the accepted finalizers” is brief, and the index deliberately stops expansion at specified boundaries. The page states that the explanations simplify and the formal statements govern. Its public renderer selects exactly the four linked sections. `tools/statement-dossier/render.sml:8–15`, `tools/statement-dossier/README.md:26–45`, `sequent-research-vyper-compiler.html:79–84,2016`.

## F13 · Location of the proof sources — STRONGER-IN-POST

Post [17] says “all definitions, theorem statements, and proof scripts are public in verifereum/vyper-hol.” The project’s own headline statements and proof scripts are present at the pin. For example, the linked call proof invokes `e2eModsTopsDraftTheory.vyper_call_correct_mods`, and the deployment-gas alias names a theorem whose statement and proof body are in the same checkout. The literal location claim extends further than that evidence. One definition appearing in every headline, `run_call`, is identified in the served index as `vfmExecution$run_call` in **`verifereum/verifereum`**, file `spec/vfmExecutionScript.sml`. The index likewise points to HOL library definitions in the HOL repository. `lowering/e2eModsDeployedScript.sml:223–245,318–321`, `lowering/e2eModsTopsDraftScript.sml:12256–12284`, `sequent-research-vyper-compiler.html:1948–1952,1978`.

The “Checking it yourself” recipe names a checkout and `holbuild check` with the four fully qualified theorem names. It says the command builds their dependencies. The checkout identifies the needed components as follows.

| Component | Evidence at the pin |
|---|---|
| Project proof scripts and check targets | The public target list is explicit, and the renderer passes it to `holbuild check`. `tools/statement-dossier/render.py:15–21,202–205`, `tools/statement-dossier/overview.md:279–293`. |
| `holbuild` and Poly/ML | The setup action names `https://github.com/HOL-Theorem-Prover/holbuild.git`. The project CI action selects Poly/ML and `holbuild-ref: v0.15.42`. The manifest declares `minimum_version = "0.14.59"`. ` .github/actions/setup-holbuild/action.yml:1–11`, `.github/actions/setup-holbuild-project/action.yml:5–15`, `holproject.toml:1–2`. |
| HOL and Verifereum | The renderer obtains `package(context, "hol")` and `package(context, "verifereum")` from `holbuild context`. The manifest pins the external Verifereum Git repository. The served header records the resolved HOL revision `5da890e716bb47caff1dd1adb23f074a83dd9ec2`. `tools/statement-dossier/render.py:41–48,188–194`, `holproject.toml:38–40`, `sequent-research-vyper-compiler.html:30`. |
| Reproducing the served page | The header separately records dossier exporter patch `c0e0e4371f7a6d3c2025ce503c06ea857071804a`. The repository documents Python, Pandoc, and `--exporter` for page generation. The latter reads `src/statementdossier/statementDossierLib.sml` from a separate HOL checkout. The four-theorem check recipe contains no exporter or Alan invocation. `tools/statement-dossier/README.md:8–17,51–75`, `tools/statement-dossier/render.py:180–185`, `sequent-research-vyper-compiler.html:30,765–776`. |

The reading establishes the named dependency route and the presence of the project sources. Current remote availability and successful replay were outside the permitted reading.

## F14 · Verifereum 1.2.0 — STRONGER-IN-POST

Post [5] says “built over our Verifereum 1.2.0 specification.” The repository identifies its EVM dependency by this exact revision:

```toml
[dependencies.verifereum]
git = "https://github.com/verifereum/verifereum.git"
rev = "daba75f7c571c8be6e9605e681d495a65bb94b34"
```

That is `holproject.toml:38–40`. The headline uses `run_call es = SOME (r, es')`, and the served dossier’s source link for `vfmExecution$run_call` points to the same `daba75f7…` revision. The `version = "0.2.3"` earlier in the manifest belongs to `name = "vyper-hol"`. `lowering/e2eDeployedScript.sml:394–408`, `sequent-research-vyper-compiler.html:1978`, `holproject.toml:4–6`.

I found no mapping in the permitted material from the pinned Verifereum commit to a `1.2.0` release tag. The dependency and commit are established. The additional release identification is unconfirmed by this reading.