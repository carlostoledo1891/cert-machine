# cert-machine — independent exact certification

> Independent exact certification of machine-generated mathematics — exact arithmetic, no code shared with the claimant, refusal as a verdict.
>
> Adopted 2026-09-03 as the ONE description, held for a year (D1). It goes in the site title, the README,
> CITATION.cff and .zenodo.json, and is not paraphrased there. Marketing headlines are free.

Generate mathematical objects at scale, screen in float, **certify the survivors exactly**, and hunt closed forms for
what survives. Interval enclosures and exact rational decisions: a REFUTED here is proved.

```
make engine    generate → screen → certify; writes ledger.json
make control   rebuild index.html from the ledger (runs every battery)
make page R=x  rebuild one page, sync, run the page gates (no batteries)
make test      every battery
make drift     re-hash the lifts against their sources
```

## Layout

```
machine/       the engine loop, the campaign runner (funnel/), long runs that survive the harness (detach/)
families/      one file per object family, six functions each
instruments/   the certifiers (interval/, trigmin/, sos/, claimbox/ the receiver, …); never served
playground/    the SOURCE of /instruments on the site (the folder and the URL differ on purpose)
design/        tokens, components, template; cdp.js is the one headless-Chrome client; zones.js lists foreign zones
tools/         builders, recorders, checks; tools/lib/ holds rules shared by more than one tool
rules/         the rulebook: rules.json is the one source; RULES.md and the rules block below are generated from it
certs/ corpus/ the records and the pinned inputs behind them
site/          the built site, the only folder served
legacy/        lifted bytes kept as gate sources only, never served
```

A family is one file in `families/`, no registration: `name`, `statement`, `enumerate(i)`, `value(obj)`,
`interesting(obj, v)` (may only PRUNE, never admit), `certify(obj)` (the only authority), `key(obj)`.

## The rules

<!-- rules:begin · generated from rules/rules.json by `node tools/check-rules.js --write`; edit the JSON, never this block -->

A rule lives in `rules/rules.json` or it is not a rule: guides, comments and old notes explain, they do not bind.
`RULES.md` gives each rule its reason and its check, what changed from 1.x and what was retired.

**INVARIANT.** A breach blocks: the build stops, the commit does not go out, or no CERTIFIED or REFUTED is written. A refusal is not a breach: it is recorded.

- **I1 · three verdicts.** A verdict is CERTIFIED, REFUTED or REFUSED, decided by exact arithmetic, a rigorous enclosure or a proof kernel; the words live once, in instruments/verdict.js.
- **I2 · float proposes, exact decides.** A float screen, a score, a model or a heuristic may order or prune a search and may never admit a result.
- **I3 · a refusal is a result.** When deciders disagree, a required control does not fire or a checker runs out, the item is recorded as REFUSED with its kind (resources, statement, data, control, fidelity); it is never renamed an assumption after the results.
- **I4 · every input pinned.** Every input of a record is pinned by sha256 with its source; a copy from another repository enters only through a LIFT manifest and is never edited by hand.
- **I5 · a record re-derives.** A record has a writer whose --check re-derives it from the pinned inputs, a row in tools/batteries.js and a row in tools/certs-shelf.js.
- **I6 · pinned bytes are not edited.** Before editing a tool or a record, look for the sha256 of its bytes in certs/ and corpus/; a file a record pins is superseded by a new file, never changed.
- **I7 · numbers come from records.** Every number a page shows is read from a record when the page is built.
- **I8 · seal before the first outcome.** The pre-registration is committed before the first run whose outcome bears on the claim; fetching sources and outcome-blind preflight may come first; a later change is a numbered amendment that says what had already been seen.
- **I9 · red controls fire.** Every check has a red control that can fire, and the record shows that it fired; a required control that does not fire blocks CERTIFIED and the item is REFUSED for control.
- **I10 · a claimant's code is not run.** A claimant's program never runs to reproduce its answer; its proof, or its program run observed-only as the pre-registration names, runs only as a pinned job on a pod holding no credential, and no verdict reads an observed output.
- **I11 · git: explicit files, no rewrite.** Stage explicit files, never a directory; run a leak check that aborts in the same command as the commit; never rewrite pushed history or force-push main.
- **I12 · other people's bytes are read-only.** sin-mfg and the foreign zones are read-only here: read sin-mfg through a scratch clone with push disabled and report an error there, never repair it; publish a zone only with tools/publish-zone.js.
- **I13 · gates measure facts.** A gate measures a fact: exit 0 it holds, 1 a fact failed and the build stops, 3 a page measure moved and is a report, 77 an outside input is absent and the check is skipped; a check that refuses a direction is removed.

**RESERVED.** The operator's word, each time. One approval does not carry to the next item.

- **R1 · sends.** Anything that leaves under the operator's name (a comment, an issue, a post, an e-mail, a form) goes out on his approval of that exact text; e-mails are drafted here and sent by him.
- **R2 · the public surface.** A new public page, a new element on the home page or /verify/, and a redesign of either need his word; records, tools and fixes go to main once the gates are green.
- **R3 · other repositories.** No push, pull request, comment or release on a repository he has not named in the session, claimbox included; creating a public repository too.
- **R4 · money.** Paid compute runs inside a ceiling he approved, with the spend reported; with no ceiling, quote the hourly price and ask. Pods bill until deleted: list them first after any failure or restart, and delete only the pods this session created.
- **R5 · private stays private.** What is private stays out of every tracked file, commit message, page and post until he says it is public; the list of private names and prohibitions is kept outside this repository.
- **R6 · naming others.** A partner, a co-author, an outside replayer or an AI model is named in public only where he, and they, have agreed.
- **R7 · frozen stays frozen.** A lane or a page he froze or paused stays as it is until he says resume.
- **R8 · venues that ban AI text.** Where a venue bans AI-written text (OEIS, the Lean Zulip, Mathlib, formal-conjectures), he writes; hand him a facts sheet.
- **R9 · claimbox is the pair.** Build what the pair asks, never substitute a design; a change to the receiver, the claims ledger or the intake format is followed by make lift in claimbox, on his word.
- **R10 · the one description.** The one description stays verbatim in the site title, the README, CITATION.cff and .zenodo.json until 3 September 2027; marketing headlines are free.

**DEFAULT.** How a lane runs. Depart with a written reason.

- **D1 · scout first.** Scout before building and write the row in corpus/targets.json, also when the verdict is OPEN.
- **D2 · calibrate.** A new instrument reproduces a known answer before it decides anything new.
- **D3 · two implementations.** A decision rests on two implementations that share no decision code, the second written from the pre-registration and the source alone; for a formal proof the pair is two kernels, for a search hit the certifier and an independent recheck.
- **D4 · one rule, one module.** A rule used by two consumers lives in ONE module: orchestration and record formatting are shared, decision code is not, and a shared decoder or statement translation is named in the record and challenged by a control.
- **D5 · the statement first.** Pin the claimant's own words and state exactly what is decided before deciding it; a correct answer to a different statement is REFUSED for statement.
- **D6 · conditions are implications.** A result that depends on an assumption H is recorded as the implication H implies P; the unconditional P keeps its own row and its own verdict.
- **D7 · heuristics and reductions.** A heuristic that only orders a complete search leaves the verdict plain; one that cuts the search makes the result conditional or best known to this search; a reduction comes with a checked proof that it is one, or it is a heuristic.
- **D8 · keep the denominators.** Keep every attempt, reject, duplicate and zero-yield run; a retry is a new attempt and nothing is overwritten.
- **D9 · read the clock.** Read date -u in the same command that writes a time into a record.
- **D10 · the exit status is the verdict.** The verdict of a build or a battery is its exit status, read from the exit line, never a grep of its log.
- **D11 · gaps first.** A write-up of an audit leads with what was not checked: the premises, the limits and every step that rests on one source.
- **D12 · licences.** Code is MIT; every corpus carries its own licence beside it; third-party data is linked, not republished, unless its licence allows it.
- **D13 · agents are checked.** A claim from an agent or another model is checked against its source before anything rests on it; a brief that leaves the machine carries copies of its inputs, relative paths and no private name.
- **D14 · one page of state.** HANDOFF.md is the one page of state; a session that changes the state of a task edits its line in the same commit.

**HOUSE.** Pages and voice. Reported, never blocks.

- **H1 · born from the template.** Every page is born from the template (design tokens, components, template); never import built pages or CSS from elsewhere.
- **H2 · product words on the surface.** Product words on the surface, the verdict and its witness one click down; NEEDS DATA is the product word for REFUSED for missing data.
- **H3 · standing is visible.** Simulations are labelled; predicted and decided never share a colour or a typeface; severity is never colour alone.
- **H4 · ink is read, not chosen.** A mark's ink comes from the standing of its data: solid decided, dashed computed or quoted, dotted chosen; one red; no new colour, dash or figure type without the operator's approval.
- **H5 · voice.** First person, dates instead of adjectives, AI help disclosed in the sentence that says who did the work; never first or most; never a replication of anyone; every credit owed is given by name.
- **H6 · plain pages.** New pages are in English; a report leads with figures, keeps its limits and amendments on the page, and prints no commit hash.

<!-- rules:end -->

## The app doctrine, in short

An app is pinned real-world data × published rules as boxes × an exact instrument × a product face. Product words on
the surface, the verdict and its witness one click down. The three-valued verdict is the product, and NEEDS DATA
measures the claim-maker's opacity. Simulations are labelled; predicted and decided never share a colour or a
typeface; severity is never colour alone. Code is MIT, corpora carry their own licence, every dataset is sha256-pinned.

## Where the rest lives

- **Rules:** `rules/rules.json`, four tiers. `RULES.md` is the readable copy: each rule's reason and check, what changed
  from 1.x, what was retired. After an edit: `node tools/check-rules.js --write`. A session guide says how; it does not bind.
- **Now:** `HANDOFF.md` is one page (in hand, next, waiting, parked, owed), overwritten in place. A session that
  changes the state of a task edits its line in the same commit.
- **How-to guides** are in the session memory, one per kind of work; open the one that fits before starting:
  build and gates · certification method · pods, agents and the Mac · git and publishing · outreach and voice ·
  pages and design · claimbox, zones and lifts · the operator's style.
- **History:** `HANDOFF-ARCHIVE-2026-Q4.md`, `HANDOFF-ARCHIVE.md`; `design/WARRANT.md` for the visual grammar.
