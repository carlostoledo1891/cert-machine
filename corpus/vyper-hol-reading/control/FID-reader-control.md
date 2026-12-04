# Reader document — the post against the statements (C1–C4)

**Reader model:** Claude, model name "Fable 5.2", model ID `claude-fable-5-2` (as stated by my runtime environment; I cannot verify it independently).

**Pin check.** `git rev-parse HEAD` in `~/Projects/vyper-hol-scout/dossier-35a5eb12` printed `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa`. The served dossier's header reads "vyper-hol 35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa · HOL 5da890e716bb47caff1dd1adb23f074a83dd9ec2", the same commit.

**How I read.** Text only. Nothing from the clone was built, run or executed; no network. The served HTML was reduced to text with a python3 `-I` one-off of my own (standard-library `html.parser`). That one-off wrote one temporary text extract into the session scratchpad, which I deleted afterwards; no other file was written. Whether the proofs check ("machine-checked", "no admitted steps") cannot be established by reading: it needs a build. As text, `lowering/e2eModsDeployedScript.sml` and `lowering/e2eDeployedScript.sml` contain no `cheat`, `new_axiom`, `mk_thm` or `mk_oracle` (grep count 0 in each); their ancestor theories were not searched.

## Files read and their sha256

Brief inputs (cert-machine):

| file | sha256 |
|---|---|
| `corpus/vyper-hol-reading/control/READER-BRIEF.md` | `c913c543f3f1c0c6b0208bae76477fa32921e0b363a280653c6c0ae45a392801` |
| `corpus/vyper-hol-reading/control/post.txt` | `b4797a8a0cb227b29ef7926a6534e0c4d66c32d49932e820f4b581d58c7018b4` |
| `corpus/vyper-hol-reading/sources/sequent-research-vyper-compiler.html` | `685f5cecc85ed40890389a73a838e9670424a2557537d51cd5b999846f2dfec6` |

Clone at the pin (paths relative to the clone root):

| file | sha256 |
|---|---|
| `lowering/e2eModsDeployedScript.sml` | `e03a8ada8db0a8d6c0db9d8e5840c1ac76f48efce6daece16d1ab33f9e188bf3` |
| `lowering/e2eDeployedScript.sml` | `ec62872431a1decbb6d0f8ae7ef3a484e87c46952d624a3c48902d82f81e53aa` |
| `lowering/e2eModsDefsScript.sml` | `5e8257fb594b5159059537e95b06ad9f6ee28ff7f285862d098f3f9049efe863` |
| `lowering/e2eDefsScript.sml` | `b3d5a563c90d997d1f6b5272ebc73b04c5b87922cc61faebf072717bde6ffd0d` |
| `lowering/e2eCorrectnessScript.sml` | `7177f1dd6e20905f0298f833488caf95cd9c40f5a54e6ca9b2cc0fbb3b817e3d` |
| `lowering/sourceExemptModsScript.sml` | `30cbd912fa3ac5da2de651146e6b00d12616d9e6ce730eaaa07001a8207eb548` |
| `lowering/defs/compileUnitScript.sml` | `1b56ff17d8443a24ed046187e05e912adb421023e1ef0c2d30664fc65b8ab617` |
| `lowering/defs/compileVyperScript.sml` | `21a83536ee0a541cbc96d735184051c9713f94426389ec8d14a267b1902facbc` |
| `lowering/e2eComposeScript.sml` | `0acf87ff08cfbecb87c2100850480a2bfa7bbb25ad0c9024aff955781ae49475` |
| `venom/codegen/frame/frameOutcomeScript.sml` | `67a9c8c47ccacfe77a5eda0e4d1b8902c8e6a3e2ce842968228e610f0e7cc9d4` |
| `venom/codegen/frame/frameGasScript.sml` | `c171cb001809591437ed7dda0b49c97431bbb654b3603a0d9c0c1d70ffc0700a` |
| `venom/codegen/defs/asmOptimizerScript.sml` | `50afc74a0703101a44e350036d0217e6a6c9c0185a59a55b75cdf119d37a1fc4` |
| `venom/defs/venomCompilerTypesScript.sml` | `473a9482b8d2651568d46b9bcfadd6aa960486435fbd5812af08850098e875f5` |
| `venom/defs/venomPassScheduleScript.sml` | `43cae6c2b0bef195295d056bb0226a9840b47e2e6a4f8f18c08f39a9b0bac51a` |
| `semantics/prop/vyperTypeContractSoundnessScript.sml` | `dc9095df717dac99fb1c02db0436ba06fc3ac6f1148e8b13a0e955491df81371` |
| `semantics/prop/vyperStorageFootprintScript.sml` | `4583d52f15776a56e2cf2976377b281d6e4c6bad83310e5d5d4fbd1feb671839` |
| `bytecode/stackBoundDefsScript.sml` | `cd5cd25c07ea2b47f13b8deb4db23425b980b1503fda2d1b6ef9aeb6f348b266` |
| `bytecode/stackBoundSoundnessScript.sml` | `88e64d2717d0c758178031b87e2b067510ae193d0fc710573c67032d94b3ff6a` |
| `tools/statement-dossier/overview.md` | `cad0312421fb179db3813d9bc36f997cd0a05350d362ebc7fe3237e0bd5529dc` |
| `tools/statement-dossier/conclusions.md` | `23d562b2649b38f7035d5774655ae9139fcaac02d182dfd14dc9238377b4ce1f` |
| `tools/statement-dossier/call-mods.md` | `5ae3d55178c976dd1c920b3e26b7d7cb751a272f30f40ada027700bc6c6cf589` |
| `tools/statement-dossier/README.md` | `454d73a4c8503e3614a26cc46bcb8531118720ade141a53834eab9989bb51e5f` |
| `README.md` | `7ed2ddf38e708a34122a90849a22061731ab101fa52235cf9e0813f8b7c64c16` |
| `VYPER_PIN` | `a3af2a30935cc0fb3b4db19080dd23a9aa6130ef95dfa6fe050ceefb346ccbb1` |
| `docs/compiler-correctness-specification.md` | `e8cc23cbe4287f8b8e011d58d39397ca94d67fa345a711541267a8ebad291a50` |
| `docs/compiler-definition-parity.md` | `c96f654670852045e50c6c86940ccaf340471109778309ea3f5779fe2202b56d` |
| `docs/bytecode-fixture-coverage.md` | `f51ca3e0ba5bedd38af3487269b28f276964e37c0d05919ec68141f4ee3cca15` |

The source files were read at the cited line ranges, not always in full; the two headline files' statements and the dossier Markdown were read in full. The served HTML's prose matches `tools/statement-dossier/overview.md` wherever I compared the two (the Summary, "What is being related", the hypothesis groups, "Call correctness", "Gas sufficiency", "What the theorems do not cover"). Dossier quotations below carry the `overview.md` line; the same sentences appear in the served page.

## Summary

| clause | word |
|---|---|
| C1 | **STRONGER-IN-POST** |
| C2 | **STRONGER-IN-POST** |
| C3 | **STRONGER-IN-POST** |
| C4 | **MATCH** |

---

## C1 — STRONGER-IN-POST

**The post.** [5] "We have completed a machine-checked correctness proof of the Vyper smart-contract compiler (vyper-hol) in the HOL4 theorem prover". [8] "we took the opposite path and verified vyperlang/vyper as it exists in production".

**The object the theorems quantify over.** Every headline theorem takes its compiler as the HOL function `compile_vyper_mods` (single-module: `compile_vyper`), applied to HOL terms:

`lowering/e2eModsDeployedScript.sml:223-227`
```
Theorem vyper_call_correct_deployed_mods:
  !fin policy mods exps deploy_bc runtime_bc am tx es H.
    fin IN accepted_finalizers /\
    compile_vyper_mods fin policy mods exps = SOME (deploy_bc, runtime_bc) /\
    deployed_mods H mods exps runtime_bc am tx.target /\
```
The same two leading hypotheses open `e2e_deploy_correctness_deployed_mods` (`:369-372`) and `vyper_call_gas_sufficient_deployed_mods` (`:276-279`); the single-module versions use `compile_vyper fin policy tops` (`lowering/e2eDeployedScript.sml:394-397`, `:870-873`, `:953-956`).

`compile_vyper_mods` is a HOL definition, not the Python program:

`lowering/defs/compileUnitScript.sml:874-883`
```
Definition compile_vyper_mods_def:
  compile_vyper_mods (finalizer : assembly_finalizer)
                     (policy : compiler_policy)
                     mods exps =
    compile_vyper_with_mods
      (\rpolicy unit.
         run_venom_pipeline (K T) (K T) (K T)
           rpolicy o1_pipeline_spec unit)
      finalizer policy mods exps
End
```

The dossier says the same in words (`tools/statement-dossier/overview.md:78-81`, also in the served page): "The definition follows the Vyper compiler at the commit in the repository's `VYPER_PIN`, and the two are compared byte for byte on test contracts; the theorems are about this definition, not about the Python program."

**Which Vyper version.** `VYPER_PIN` holds one commit hash, `577d2534356903076bb79b5b15ebd4d772994693`. The README installs that checkout with `SETUPTOOLS_SCM_PRETEND_VERSION_FOR_VYPER=0.5.0b1` (`README.md:271`). Whether that commit is a released version "in production" cannot be established from the clone without network. The relation between the HOL definition and that Python commit is finite test evidence, not a theorem: `docs/compiler-definition-parity.md:269-270` "This is finite differential evidence for the 89 checked programs, not a universal equivalence theorem"; `docs/bytecode-fixture-coverage.md:12-13` says the native runner "is trusted rather than kernel-checked".

**Which parts.**
- Pipeline: only `-O1`. `compile_vyper_mods` fixes `o1_pipeline_spec` (above) and `resolve_o1_policy` (`lowering/defs/compileUnitScript.sml:855`; `venom/defs/venomCompilerTypesScript.sml:31-41`). The finalizers are two: `venom/codegen/defs/asmOptimizerScript.sml:361-366` "The finalizers the top-level compiler theorems cover: the identity (Python's -O none) and the final assembly optimizer (Python's O1)", `accepted_finalizers = {K SOME; asm_opt_finalizer}`. `docs/compiler-correctness-specification.md:100`: "Optional O2/O3/Os pipelines are later interchangeable refinements, not prerequisites for the first theorem." The post itself says at [15] that -O2 and -O3 are still being extended.
- Frontend: outside. `overview.md:264-270`: "**The frontend and the Python compiler.** Vyper's parsing and semantic analysis are not verified, and neither is vyper-hol's translation of their annotated AST into `mods` and `exps`: the theorems take it as given, whatever produced it ... They are about the HOL compiler definition, not the `vyper` executable." The input type is the already-elaborated AST (`mods : (num option # toplevel list) list`, per the served page's free-variable list).
- Only contracts the definition accepts. `overview.md:262-263`: "**Contracts the compiler definition refuses.** If `compile_vyper_mods` returns nothing, the theorems say nothing." The definition returns `NONE` on explicit conditions, for example `lowering/defs/compileUnitScript.sml:827-835` (deploy side: `¬(immutables_len < 0x6000) ∨ ... ¬EVERY (no_sha256_expr o SND) (consts_env_mods mods) ∨ ¬EVERY (no_neg_exp_expr o SND) (consts_env_mods mods) ∨ ... then NONE`) and `:777-800` (runtime side). The README calls the formalised language "a subset of the semantics of Vyper" (`README.md:10`).

**Why this word.** The theorems at the pin are about a HOL4 compiler definition that follows one pinned commit of vyperlang/vyper, on the `-O1` path with two finalizers, from the elaborated AST onward, for contracts that definition accepts. "The Vyper smart-contract compiler" and "vyperlang/vyper as it exists in production" name the Python compiler as a whole; no theorem at the pin has the Python program as its object, and the frontend, the other optimization levels and refused contracts are outside. The clause states more than a theorem says. (The same line [5] narrows elsewhere to "accepted by the verified compiler pipeline", but the two quoted phrases are what C1 asks about.) "Machine-checked" itself would need a build to confirm; the dossier states `holbuild check` reports each of the four clean (`overview.md:45-46`).

---

## C2 — STRONGER-IN-POST

**The post.** [8] "Because the theorems are about the Python program itself, no part of the released vyper executable is left in the trusted base."

**What the dossier says, in the repository and as served.** Two sentences say the opposite of the clause's premise:

- `tools/statement-dossier/overview.md:78-81` (served page, "What is being related"): "The definition follows the Vyper compiler at the commit in the repository's `VYPER_PIN`, and the two are compared byte for byte on test contracts; **the theorems are about this definition, not about the Python program.**"
- `tools/statement-dossier/overview.md:264-270` (served page, "What the theorems do not cover"): "**The frontend and the Python compiler.** Vyper's parsing and semantic analysis are not verified, and neither is vyper-hol's translation of their annotated AST into `mods` and `exps`: the theorems take it as given, whatever produced it, and ask only that `check_contract` accept it and the compiler compile it (with the other hypotheses). **They are about the HOL compiler definition, not the `vyper` executable.**"

**What the statements say.** As quoted under C1, the compiler in every headline hypothesis is the HOL constant `compile_vyper_mods` / `compile_vyper` (`lowering/e2eModsDeployedScript.sml:226`, `:279`, `:372`; `lowering/e2eDeployedScript.sml:397`, `:873`, `:956`), defined at `lowering/defs/compileUnitScript.sml:874-883`. No variable or constant in the four statements denotes the Python program or the released executable. The repository's own boundary note lists what is outside the first theorem (`docs/compiler-correctness-specification.md:23-28`): "parsing raw Vyper source; correctness of the Python JSON/AST exporter; complete Python semantic analysis and type checking; correctness of supplied metadata absent an explicit HOL relation."

**Why this word.** The clause's premise ("the theorems are about the Python program itself") is contradicted in terms by the dossier and by the object of the statements. Its conclusion ("no part of the released vyper executable is left in the trusted base") does not follow from any theorem at the pin: a user who deploys bytecode produced by the `vyper` executable relies on that executable producing the same bytes as the HOL definition, which is compared on test contracts and is not a theorem (`docs/compiler-definition-parity.md:269-270`), and on the unverified frontend. The clause states more than the theorems say.

---

## C3 — STRONGER-IN-POST

**The post.** [10] "Programmers and automated provers can reason at the source level — where the program's economic and logical concepts live — while the compiler theorem automatically carries those guarantees down to the executed bytecode".

**The call theorem.** `lowering/e2eModsDeployedScript.sml:223-237`
```
Theorem vyper_call_correct_deployed_mods:
  !fin policy mods exps deploy_bc runtime_bc am tx es H.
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

**Hypotheses that hold per call and are not discharged by the theorem.** Seven antecedents. Beyond compiler acceptance:

1. `deployed_mods H ... am tx.target` (`lowering/e2eModsDeployedScript.sml:19-27`): installed code plus, for every well-typed transaction to the address, `source_typing_ok_mods`, `source_deployment_rel_mods` and `storage_ok H`. `source_typing_ok_mods` includes the checker run and state typing (`lowering/e2eModsDefsScript.sml:186-198`: `check_contract F am.layouts tx.target mods = SOME art /\ exports_ok ... /\ machine_well_typed am /\ call_tx_well_typed tx`). The deployment theorem establishes it and the call theorem returns it, but only under `~MEM tx.target es'.rollback.toDelete /\ frame_entered_at am es`.
2. `call_tx_well_typed tx` (`semantics/prop/vyperTypeContractSoundnessScript.sml:31-44`): eleven bounds `< 2 ** 256`.
3. `call_entry_rel am tx es` (`lowering/e2eDeployedScript.sml:28-37`): a fresh frame (`frame_fresh ctxt`), `evm_state_ok es`, `frame_tx_rel tx es ctxt`, `world_rel am tx es`, and the frame's code equal to the code at the target. `frame_tx_rel` requires `ctxt.msgParams.callee = tx.target` (`lowering/e2eDefsScript.sml:313-322`), so, as the dossier says (`overview.md:274-277`), "Frames running the contract's code under another address (`DELEGATECALL` from a proxy, an EIP-7702 delegation) and creation frames started by another contract's `CREATE` are outside the theorems' entry hypotheses."
4. `LENGTH (call_trace es) < 2 ** 64`.
5. `call_within_mods H mods exps am tx es` (`lowering/e2eModsDefsScript.sml:419-427`): for every dispatch and every gas filling `gobs`, `storage_observations_ok cx H (source_storage_trace ...)`, that is (`semantics/prop/vyperStorageFootprintScript.sml:96-102`) every region the source run uses is in `H`, every lock is in the lock list, roots fit, and every storage taken back from a callee decodes on the regions. This is a property of the source run against the EVM run's own call trace; the user must establish it for each call.

The dossier's own wording (`overview.md:202-203`): "So the call theorems apply again to the next call, whose other hypotheses still have to hold." And (`overview.md:220-223`): "Not covered: between two calls in one transaction the caller's own code runs ... composing that with this theorem is not stated here."

**Alternatives in the conclusion.**
- `frame_starved es r es'` is a disjunct beside the source's result (see C4).
- Inside `calldata_result_rel_mods` (`lowering/e2eModsDefsScript.sml:437-445`, `:402-409`, `:378-390`) the result holds "for every list of readings consistent with" the EVM's `GAS` values (`gas_readings_rel`, `lowering/e2eDefsScript.sml:761-768`), with the source's external-call results read from the run's trace (`call_external (SOME os) gobs am tx`). A source-level guarantee therefore has to hold for the source semantics under every such oracle and gas filling to be carried.
- When the source run ends in an exception, only the manner of failure is constrained: `lowering/e2eDefsScript.sml:778-788`
  ```
  (exception_outcome_rel (AssertException s) es r es' <=>
     ?exc out lgs.
       frame_outcome es r es' (SOME exc) out lgs /\
       ((exc = Reverted /\ frame_raises es Reverted) \/ s = "UNREACHABLE")) /\
  (exception_outcome_rel (Error e) es r es' <=>
     ?exc out lgs. frame_outcome es r es' (SOME exc) out lgs /\
                  (!d. e = RevertData d ==>
                       exc = Reverted /\ frame_raises es Reverted /\ out = d)) /\
  ```
  So with `UNREACHABLE` or a source runtime error the frame may fail with any exception, and reason strings are not compared (`overview.md:271-272`).
- On success, storage agreement is `effects_agree touched ...` on the touched horizon (`lowering/e2eModsDefsScript.sml:381-386`); the dossier: agreement "at every byte except the unused bytes of a value's layout in a region the run touched" (`overview.md:136-138`).

**The multi-transaction theorem the post names** (`transaction_sequence_correct`, `lowering/e2eComposeScript.sml:135-155`) is likewise conditional per call: for each `i` it assumes `call_tx_well_typed tx`, `vyper_call_staging ...`, `vyper_closed_world ...`, `LENGTH es.contexts = 1`, `run_call es = SOME (r, es')`, `~MEM a es'.rollback.toDelete`, and concludes `frame_resource_starved es r es' \/ gas_readings_rel ...`. It is stated for a single `tops` (single module).

**Why this word.** "Automatically carries those guarantees down" names no hypothesis. The theorem carries the source result to the EVM run only when, for each call, the entry relation, the trace bound and the `call_within_mods H` storage condition hold (the last two are facts about that run, to be established by the user), only for frames entered as a direct call to the contract's own address, and only in the non-starved disjunct; in the exception cases it fixes only how the frame fails. The clause omits hypotheses and alternatives the theorem has. The alternative of starvation is named by the post's next sentence (C4), so the omission that decides this word is the hypotheses.

---

## C4 — MATCH

**The post.** [10] "A compiled call may still stop early for lack of resources, such as gas or stack."

**The conclusion of the call theorem.** `lowering/e2eModsDeployedScript.sml:232-235`
```
    ?r es'.
      run_call es = SOME (r, es') /\
      (frame_starved es r es' \/
       calldata_result_rel_mods H mods exps am tx es r es') /\
```
(identically `frame_starved es r es' \/ calldata_result_rel H tops am tx es r es'` in the single-module theorem, `lowering/e2eDeployedScript.sml:879-882`).

`lowering/e2eDeployedScript.sml:383-391`
```
Definition frame_starved_def:
  frame_starved es r es' <=>
    ?exc out lgs.
      (exc = OutOfGas \/
       exc = StackOverflow /\
       ~(?fuel. bytecode_stack_check fuel stack_limit
                  (FST (HD es.contexts)).msgParams.code)) /\
      frame_outcome es r es' (SOME exc) out lgs /\ frame_raises es exc
End
```
`frame_raises es exc` means this frame itself ends with that exception (`venom/codegen/frame/frameGasScript.sml:322-325`: `~vfm_abort (SOME exc) /\ ?pre. run_frame es = SOME (INR (SOME exc),pre)`). The dossier glosses the disjunct (`tools/statement-dossier/conclusions.md:45-48`): "Either the frame starved: it stopped with `OutOfGas`, or with `StackOverflow` in code that fails the static stack check."

**Why this word.** The first alternative of the conclusion is exactly a frame that stops for lack of gas or for stack overflow, which is what the clause says a compiled call "may still" do. Two differences of precision, neither of which makes the clause say more than the theorem:
- The theorem's list is closed (two exceptions) where the post writes "such as"; and the stack case is admitted only for code that fails `bytecode_stack_check` (code that passes cannot overflow: `bytecode/stackBoundSoundnessScript.sml:57-65`, `bytecode_stack_check_no_overflow`). The dossier: "so when the code passes that check, starvation can only be running out of gas" (`overview.md:232-233`).
- The companion theorem `vyper_call_gas_sufficient_deployed_mods` (`lowering/e2eModsDeployedScript.sml:276-295`) says that, under its conditions, there is a gas amount `g` above which `~frame_raises (add_frame_gas g' es) OutOfGas`; the clause does not mention it and does not contradict it.

The clause does not claim that starvation is the only way a call can depart from a normal return, so the looser cases inside `calldata_result_rel_mods` (quoted under C3) do not bear on this word.
