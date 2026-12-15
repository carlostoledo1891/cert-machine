# cert-machine: the rulebook

Version 1.6, adopted 2026-12-08. Generated from `rules/rules.json` by `node tools/check-rules.js --write`;
edit the JSON, never this file. 44 rules, budget 45.

## How the rulebook works

1. A rule lives in this file or it is not a rule. Guides, code comments, lane notes and old handoffs explain how and why; they do not bind.
2. The tier says what a rule does. INVARIANT: a breach blocks, and a refusal is recorded. RESERVED: the work waits for the operator's word. DEFAULT: how a lane runs; a lane may depart by writing the departure and its reason in its pre-registration, or in the commit message when no lane is involved. HOUSE: pages and voice; a miss is reported and never blocks.
3. A check is a battery, a tool or a procedure that a person or a session follows. An INVARIANT rule held only by a procedure is debt: RULES.md lists the debt until a battery or a tool holds the rule.
4. Every rule carries its reason. A rule whose reason no longer holds is retired, and the retired list says why.
5. The budget is 45 rules. Past it the check reports, and the report is answered by a review: merge, retire, or raise the budget with a written reason.
6. A rule not reviewed for 180 days is listed by the check, as a report, for a keep or retire decision.
7. INVARIANT and RESERVED rules change on the operator's word. DEFAULT and HOUSE changes are listed in the commit and in HANDOFF.md, for his veto.
8. One other place holds rules: the private list of names and prohibitions, kept outside this repository because the names themselves are private.
9. Mechanisms that belong to one route stay in that route's specification, listed under specs; this file points to them and does not repeat them.
10. A route's specification and a lane's pre-registration may add restrictions for their route or lane, and may never relax an INVARIANT or a RESERVED rule. Where one of them disagrees with this file, this file holds and the other text is corrected.
11. Read from outside: INVARIANT and DEFAULT are the verification contract, RESERVED is this operator's authorisation, HOUSE is presentation. Another lab would keep the first and write its own of the other two.

## INVARIANT (13)

A breach blocks: the build stops, the commit does not go out, or no CERTIFIED or REFUTED is written. A refusal is not a breach: it is recorded.

Held by a battery or a tool: 7 of 13. Held only by a procedure, which is debt until a battery or a tool
holds the rule: I3, I6, I8, I9, I10, I11.

| | Rule | Why | Check | Held by |
|---|---|---|---|---|
| **I1** three verdicts | A verdict is CERTIFIED, REFUTED or REFUSED, decided by exact arithmetic, a rigorous enclosure or a proof kernel; the words live once, in instruments/verdict.js. | A REFUTED here has to be a proof, and a word spelled in two places drifts. | `instruments/verdict.js` | machine |
| **I2** float proposes, exact decides | A float screen, a score, a model or a heuristic may order or prune a search and may never admit a result. | Everything fast is allowed to be wrong only in the direction the exact step can catch. | battery “funnel machine” | machine |
| **I3** a refusal is a result · *changed* | When deciders disagree, a required control does not fire or a checker runs out, the item is recorded as REFUSED with its kind (resources, statement, data, control, fidelity); it is never renamed an assumption after the results. | The multiplier writer of 8 Dec 2026 exits without a record when its two deciders disagree, which is exactly when a refusal is owed. | Record each refusal and its reason. Run the lane recorder tests and inspect the disputed case independently. The tests cover specific examples and cannot establish completeness. | procedure |
| **I4** every input pinned | Every input of a record is pinned by sha256 with its source; a copy from another repository enters only through a LIFT manifest and is never edited by hand. | A result nobody can re-derive from named bytes is a statement, not a record. | battery “claimbox lift (the Riemann records)” | machine |
| **I5** a record re-derives | A record has a writer whose --check re-derives it from the pinned inputs, a row in tools/batteries.js and a row in tools/certs-shelf.js. | A record outside the battery list is checked once and never again. | battery “wiring” | machine |
| **I6** pinned bytes are not edited | Before editing a tool or a record, look for the sha256 of its bytes in certs/ and corpus/; a file a record pins is superseded by a new file, never changed. | Many records pin the tool that wrote them; an edit turns a certified record into one that no longer checks. | git show HEAD:<file> \| shasum -a 256, then grep -rl <sha> certs corpus; the record's own --check goes red on a miss | procedure |
| **I7** proofs accompany results · *changed* | Write numbers directly in prose. Values explicitly tied to a record must match it. Share a proof or replay ZIP and a GitHub source link with the finished result. Website publication is optional. | Readers can inspect the evidence for the result as a whole. Drafting requires no separate registration of individual numbers. | battery “marks (pointed numbers re-read)” | machine |
| **I8** seal before the first outcome · *changed* | The pre-registration is committed before the first run whose outcome bears on the claim; fetching sources and outcome-blind preflight may come first; a later change is a numbered amendment that says what had already been seen. | The commit order is the only evidence that the rules came before the result. | commit ancestry: the pre-registration's commit precedes the record's; an amendment carries its writing time | procedure |
| **I9** red controls fire · *changed* | Every check has a red control that can fire, and the record shows that it fired; a required control that does not fire blocks CERTIFIED and the item is REFUSED for control. | A check that cannot fail proves nothing; one control here was worded so that it could not. | each record's --check replays its controls; a control that does not fire is exit 1 by the gate convention | procedure |
| **I10** a claimant's code is not run · *changed* | A claimant's program never runs to reproduce its answer; its proof, or its program run observed-only as the pre-registration names, runs only as a pinned job on a pod holding no credential, and no verdict reads an observed output. | Running their program repeats their mistake and trusts their machine code; a proof term is data for a kernel. | the pod script of a replay lane: pinned commit, no credential in the environment, the pod deleted afterwards | procedure |
| **I11** git: explicit files, no rewrite | Stage explicit files, never a directory; run a leak check that aborts in the same command as the commit; never rewrite pushed history or force-push main. | A directory add once published private notes; commit-pinned URLs and pins resolve old commits. | git diff --cached \| grep -inE '<the private list>' && exit 1; git commit ... | procedure |
| **I12** other people's bytes are read-only | sin-mfg and the foreign zones are read-only here: read sin-mfg through a scratch clone with push disabled and report an error there, never repair it; publish a zone only with tools/publish-zone.js. | Their owners pin evidence by path and hash; an edit here breaks a pin there. | battery “foreign zones (pinned bytes)” | machine |
| **I13** gates measure facts | A gate measures a fact: exit 0 it holds, 1 a fact failed and the build stops, 3 a page measure moved and is a report, 77 an outside input is absent and the check is skipped; a check that refuses a direction is removed. | One red light mixed real faults with taste and trained everyone to accept red. | `tools/lib/verdict.js` | machine |

## RESERVED (10)

The operator's word, each time. One approval does not carry to the next item.

| | Rule | Why | Check | Held by |
|---|---|---|---|---|
| **R1** sends | Anything that leaves under the operator's name (a comment, an issue, a post, an e-mail, a form) goes out on his approval of that exact text; e-mails are drafted here and sent by him. | An approval of the work was once read as an approval of the post. | the approval names the item; a receipt per send | procedure |
| **R2** the public surface · *changed* | A new public page, a new element on the home page or /verify/, and a redesign of either need his word; records, tools and fixes go to main once the gates are green. | Pushing a record and releasing a page are different acts; only the first is delegated. | gates green before the push; his word quoted in HANDOFF.md for a release | procedure |
| **R3** other repositories | No push, pull request, comment or release on a repository he has not named in the session, claimbox included; creating a public repository too. | Each repository is a public statement under his name. | gh auth status before a post; read back the posted item's author | procedure |
| **R4** money | Paid compute runs inside a ceiling he approved, with the spend reported; with no ceiling, quote the hourly price and ask. Pods bill until deleted: list them first after any failure or restart, and delete only the pods this session created. | A forgotten pod bills for days. | the provider's pod list is empty at the end; the cost is written in the run's receipt | procedure |
| **R5** private stays private | What is private stays out of every tracked file, commit message, page and post until he says it is public; the list of private names and prohibitions is kept outside this repository. | This repository is public and the notes folder is not ignored as a whole. | the leak check of rule I11; when unsure, git grep for the name and ask | procedure |
| **R6** naming others · *changed* | A partner, a co-author, an outside replayer or an AI model is named in public only where he, and they, have agreed. | A credit is a statement about someone else; some lanes name their models and some do not. | corpus/recognition.json and corpus/external-reruns.json hold only agreed names | procedure |
| **R7** frozen stays frozen | A lane or a page he froze or paused stays as it is until he says resume. | A freeze is a decision about money or attention, not a backlog item. | HANDOFF.md names what is frozen or parked | procedure |
| **R8** venues that ban AI text | Where a venue bans AI-written text (OEIS, the Lean Zulip, Mathlib, formal-conjectures), he writes; hand him a facts sheet. | Removing the disclosure does not make an AI-written text his. | read the venue's policy again before each pack | procedure |
| **R9** claimbox is the pair | Build what the pair asks, never substitute a design; a change to the receiver, the claims ledger or the intake format is followed by make lift in claimbox, on his word. | claimbox pins files here; a silent change is drift there. | battery “Lean intake: the spec format” | machine |
| **R10** the one description | The one description stays verbatim in the site title, the README, CITATION.cff and .zenodo.json until 3 September 2027; marketing headlines are free. | Adopted on 3 September 2026 and held for a year so that the project is described once. | battery “wiring” | machine |

## DEFAULT (15)

How a lane runs. Depart with a written reason.

| | Rule | Why | Check | Held by |
|---|---|---|---|---|
| **D1** scout first | Scout before building and write the row in corpus/targets.json, also when the verdict is OPEN. | The cheapest hour of a lane is the one that finds the target already closed. | `tools/targets.js` | machine |
| **D2** calibrate | A new instrument reproduces a known answer before it decides anything new. | An instrument that has never been right about something known cannot be trusted about something unknown. | the record names its calibration and the value reproduced | procedure |
| **D3** two implementations · *changed* | A decision rests on two implementations that share no decision code, the second written from the pre-registration and the source alone; for a formal proof the pair is two kernels, for a search hit the certifier and an independent recheck. | A second run of the same code repeats the same mistake; what the second implementation must be depends on the route. | the record lists both, their inputs and what each was allowed to read | procedure |
| **D4** one rule, one module · *changed* | A rule used by two consumers lives in ONE module: orchestration and record formatting are shared, decision code is not, and a shared decoder or statement translation is named in the record and challenged by a control. | Two copies of a rule drift; one shared decoder can fool both deciders at once. | imports of the two deciders; the control planted on the shared part | procedure |
| **D5** the statement first · *new* | Pin the claimant's own words and state exactly what is decided before deciding it; a correct answer to a different statement is REFUSED for statement. | The commonest failure of a machine proof is a faithful proof of the wrong sentence. | the record quotes the source bytes and span beside the decided statement | procedure |
| **D6** conditions are implications · *new* | A result that depends on an assumption H is recorded as the implication H implies P; the unconditional P keeps its own row and its own verdict. | A missing checker or a failed control must not come back later dressed as an assumption. | a conditional record carries two rows | procedure |
| **D7** heuristics and reductions · *new* | A heuristic that only orders a complete search leaves the verdict plain; one that cuts the search makes the result conditional or best known to this search; a reduction comes with a checked proof that it is one, or it is a heuristic. | The record has to say whether a shortcut found the evidence or the conclusion depends on it. | two fields in the record: heuristics used to find the evidence, assumptions the conclusion needs | procedure |
| **D8** keep the denominators · *new* | Keep every attempt, reject, duplicate and zero-yield run; a retry is a new attempt and nothing is overwritten. | A yield means nothing once the failures are gone. | the run folder holds one receipt per attempt | procedure |
| **D9** read the clock | Read date -u in the same command that writes a time into a record. | Remembered times were wrong by hours. | the writer takes the time from the system, not from an argument typed by hand | procedure |
| **D10** the exit status is the verdict | The verdict of a build or a battery is its exit status, read from the exit line, never a grep of its log. | A grep for FAIL matched nothing on a build that had refused at line one, and a false green went into a commit. | print the exit line and the first and last lines of the log | procedure |
| **D11** gaps first | A write-up of an audit leads with what was not checked: the premises, the limits and every step that rests on one source. | The reader's first question is what the result does not cover. | by reading | procedure |
| **D12** licences | Code is MIT; every corpus carries its own licence beside it; third-party data is linked, not republished, unless its licence allows it. | A pinned dataset without a licence cannot be passed on. | a licence file beside each corpus | procedure |
| **D13** agents are checked | A claim from an agent or another model is checked against its source before anything rests on it; a brief that leaves the machine carries copies of its inputs, relative paths and no private name. | An agent's mistake comes back in the same confident voice as its finding. | the check is named where the claim is used | procedure |
| **D14** current public handoff · *changed* | Keep HANDOFF.md short. Update it when a public result, its limits or the next decision changes. Keep detailed work logs with the experiment. | A concise handoff lets readers find current evidence without treating an old queue as active work. | Compare the entries with the current public results and link any archived decisions. | procedure |
| **D15** room to explore · *new* | Keep the research question intact. Explore alternative methods freely. Apply the verification criteria when making a claim or recording a verdict. | A limitation of one method can leave other approaches open. | Compare the result with the original question and state which approaches remain untested. | procedure |

## HOUSE (6)

Pages and voice. Reported, never blocks.

| | Rule | Why | Check | Held by |
|---|---|---|---|---|
| **H1** born from the template | Every page is born from the template (design tokens, components, template); never import built pages or CSS from elsewhere. | One visual language, and no bytes of unknown origin on the site. | battery “wiring” | machine |
| **H2** product words on the surface · *changed* | Product words on the surface, the verdict and its witness one click down; NEEDS DATA is the product word for REFUSED for missing data. | A reader needs the answer first and the proof within reach. | by reading the page | procedure |
| **H3** standing is visible | Simulations are labelled; predicted and decided never share a colour or a typeface; severity is never colour alone. | A reader must never take a forecast for a decision. | by reading the page | procedure |
| **H4** ink is read, not chosen | A mark's ink comes from the standing of its data: solid decided, dashed computed or quoted, dotted chosen; one red; no new colour, dash or figure type without the operator's approval. | The grammar is what lets a reader trust a figure without reading its caption. | `tools/check-grammar.js` | machine |
| **H5** voice | First person, dates instead of adjectives, AI help disclosed in the sentence that says who did the work; never first or most; never a replication of anyone; every credit owed is given by name. | The lab's standing rests on saying exactly what was done and by whom. | by reading the text before it is approved | procedure |
| **H6** plain pages | New pages are in English; a report leads with figures, keeps its limits and amendments on the page, and prints no commit hash. | A page is for a reader who has five minutes. | `tools/check-copy.js` | machine |

## Where a route keeps its own mechanisms

- `machine/funnel/README.md`: generation campaigns: screens, recall controls, the reject audit, HIT and RECORD claims
- `instruments/intake/SPEC.md`: formal-proof intake: the spec format, planted statements, axioms, the two-kernel replay
- `instruments/claimbox/SCHEMA.md`: the claim object the receiver accepts
- `design/WARRANT.md`: the visual grammar: ink, dash, colour, the paper register
- `instruments/recorder/CONTRACT-v3.md`: a lane's record: the lane plan, the eleven rules that give each item its verdict, the refusal kinds and --check; tools/record-lane-v3.js writes the record of every lane sealed from pilot 2 on (rulebook 1.2)

## What changed from the 1.x texts (8)

| Rule | Was | Now | Why |
|---|---|---|---|
| I10 | Never execute a claimant's code. | A claimant's program is never run; a claimant's proof is kernel-checked as a pinned job on a credential-free pod. | The Lean replays already do the second; the two texts contradicted each other. |
| I8 | Pre-register before anything runs. | Seal before the first outcome-bearing run; source fetching and outcome-blind preflight may come first; amendments say what had been seen. | The intake preflight runs before the commit by design. |
| D3, D4 | Two deciders that share no code, on every route; and a rule used by two consumers lives in one module. | Decision code is independent, orchestration is shared, a shared decoder is named and challenged; the second implementation depends on the route. | The two sentences contradicted each other, and a kernel pair is not a clean-room pair. |
| I9, I3 | Every check has a red control that can fire. | The same, and a required control that does not fire produces a REFUSED record instead of no record. | A 1.x writer that meets a disagreement exits without writing anything. |
| H2 | Apps add a fourth verdict, NEEDS DATA. | Three verdicts; NEEDS DATA is the product word for REFUSED for missing data. | One vocabulary in the records, product words on the page. |
| D7 | A record with a list of heuristics is conditional. | Two fields: heuristics used to find the evidence, and assumptions the conclusion needs; only the second makes a result conditional. | A witness found by a heuristic and checked exactly is plainly certified. |
| R2 | Push to main after the gates are green. | The same for records, tools and fixes; a new public page or element is a release and needs his word. | Push and release were one sentence and two acts. |
| R6 | The second model is never named on a public page. | Naming a model, a partner or a replayer is decided page by page. | One public lane already names its models on his word. |

## Retired (8)

| Was | Where it lived | Why it is not a rule |
|---|---|---|
| Page-quality checks (layout and render ratchets, style, the dash census, vocabulary, the home brief) block the build. | check tools, the 1.x guides | The operator's decision of 2 Dec 2026: they report and never block. Covered by I13. |
| A battery is listed in two places, the Makefile and the control build. | session guide: build and gates | One list since 2 Dec 2026 (tools/batteries.js). |
| Independence levels I1 to I4 as a badge on a record. | the 2.0 draft | Never adopted: clean room, model family and checker diversity are different properties. The record lists the exposure facts instead. |
| Governance copied from sin-mfg: its gates, rulings and ceremonies. | session guide: claimbox, zones, lifts | It is a learning repository: its numbers, instruments and records are taken freely, its governance is not. Covered by I12. |
| frontier-apps is a sandbox and never a lift source. | session guide: git and publishing | The project is frozen off this machine; I4 already forbids a copy without a manifest. |
| Lane rules of frozen lanes (slot counts, per-lane budgets, per-lane privacy steps). | lane notes | They bind inside their lane's own documents and freeze with the lane (R7). |
| Venue recipes: posting formats, video sizes, registry entry requirements, the order of baseline accepts. | session guides | They are how-to, kept in the guides; they do not bind. |
| The 55 dated operator decisions that live only in code comments. | 34 files under tools/, instruments/ and design/ | They stay as history beside the code they explain. One that still binds is restated here; none is a rule by being a comment. |

## Revisions of the rulebook itself

| Version | Date | What changed | Why |
|---|---|---|---|
| 1.6 | 2026-12-14 | Compared with public version 1.2, I7 separates drafting from publication, D14 shortens the handoff and D15 protects exploratory work. I3 distinguishes a recorder test from proof of complete coverage. | A result needs checkable evidence. A draft can develop without a site build. A passing test only covers the cases it exercises. |
| 1.2 | 2026-12-08 | Rule I3 is held by the battery of the lane recorder's third version and leaves the debt list. That recorder, whose contract is now listed under specs, writes the record of every lane sealed from pilot 2 on, unless the lane's pre-registration departs with its reason. The lanes recorded by their own 1.x writers are not moved. | Pilot 2 (certs/petersen-ramsey.json) was the second use the recorder waited for: a lane it was not written against, recorded with no change to it. The operator picked this by popup on 8 December 2026 and gave the go the same day. |
| 1.1 | 2026-12-08 | The INVARIANT tier text: a breach blocks and a refusal is recorded (it said that on a failure 'the record is not written'). The debt list: INVARIANT rules held only by a procedure. The precedence of this file over a route's specification and a lane's pre-registration. The budget read as a trigger for a review. The reading of the four tiers from outside. | Two outside reviews of the 2.0 pages on 8 December 2026: the tier text contradicted rule I3, which says a refusal is always recorded; six invariants were promised as blocks while only a procedure held them. Applied on the operator's word the same day. |
