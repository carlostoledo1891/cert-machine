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
certs/ corpus/ the records and the pinned inputs behind them
site/          the built site, the only folder served
legacy/        lifted bytes kept as gate sources only, never served
```

A family is one file in `families/`, no registration: `name`, `statement`, `enumerate(i)`, `value(obj)`,
`interesting(obj, v)` (may only PRUNE, never admit), `certify(obj)` (the only authority), `key(obj)`.

## The rules

1. **sin-mfg is read-only, permanently.** It lives only in the operator's private GitHub repository; read it through a
   scratch clone with push disabled; never write to it; report an error there, never repair it. It is a LEARNING
   repository: take numbers, instruments and records freely, never its gates, rulings or ceremonies.
2. **Lifts.** Copies come in only through a `LIFT*.json` manifest, with each source path and sha256 in its
   `PROVENANCE*.json`; patches are declared in the manifest; a lifted file is never edited by hand.
3. **Foreign zones** (`design/zones.js`: `site/machinidae/`, `site/claimbox/`) are byte copies owned by another
   repository. Never edit, write or prune them here; publish only with `tools/publish-zone.js`.
4. **claimbox is the pair.** `instruments/claimbox` is the receiver; claimbox pins files here, so a change to the
   receiver, the claims ledger or the Lean-intake spec format is followed by `make lift` in claimbox. Nothing here
   reads or writes claimbox except through the two declared lifts. Build what is asked, never substitute a design.
5. **Every page is born from the template** (`design/` tokens, components, template). Never import built pages or CSS
   from elsewhere.
6. **Records.** A hash pins bytes: before editing a tool or a record, grep `certs/` for the sha256 of its bytes, since
   many records pin the tool that wrote them. Pre-register before a run. Read `date -u` before a time goes into a
   record. Every number a page shows comes from a record. A rule used by two consumers lives in ONE module.
7. **Gates measure facts.** Proof checks (a hash, a number against its record, a certificate, a link) are hard stops.
   Page-quality measures are reports. A check that refuses a direction instead of measuring a fact is removed. A
   check whose outside input is not on this machine is SKIPPED, not failed (`tools/lib/absent.js`).
8. **Git.** Stage explicit files; never `git add` a directory (`notes/` is not ignored as a whole and holds private
   notes). No history rewrite: commit-pinned URLs and pins depend on old commits. Push to `main` after the gates are
   green; a home or `/verify/` redesign, a foreign zone and any other repository need the operator's word each time.
9. **Sends are the operator's.** Anything that leaves the machine under his name (a comment, an issue, a post, an
   e-mail, a form) needs his approval per item. E-mails are drafted here and sent by him.
10. **Pods bill until deleted.** Inside a ceiling he approved, create and delete without asking and report the spend;
    with no ceiling, quote the hourly price and ask. List the pods first after any agent failure or restart.
11. **Scout before building**, and write the row in `corpus/targets.json` (`node tools/targets.js [word]`), also when
    the verdict is OPEN. Calibrate against a known answer; give every check a red control that can fire.
12. **Never execute a claimant's code.**

## The app doctrine, in short

An app is pinned real-world data × published rules as boxes × an exact instrument × a product face. Product words on
the surface, the verdict and its witness one click down. The three-valued verdict is the product, and NEEDS DATA
measures the claim-maker's opacity. Simulations are labelled; predicted and decided never share a colour or a
typeface; severity is never colour alone. Code is MIT, corpora carry their own licence, every dataset is sha256-pinned.

## Where the rest lives

- **Now:** `HANDOFF.md` is one page (in hand, next, waiting, parked, owed), overwritten in place. A session that
  changes the state of a task edits its line in the same commit.
- **How-to guides** are in the session memory, one per kind of work; open the one that fits before starting:
  build and gates · certification method · pods, agents and the Mac · git and publishing · outreach and voice ·
  pages and design · claimbox, zones and lifts · the operator's style.
- **History:** `HANDOFF-ARCHIVE-2026-Q4.md`, `HANDOFF-ARCHIVE.md`; `design/WARRANT.md` for the visual grammar.
