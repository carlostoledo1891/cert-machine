# Foundations review: the sources behind the 2.0 method

A first pass over the literature and the frontier-lab releases that bear on the method of this repository, made on
8 December 2026. It is the source base for a research programme on independent certification of machine-generated
mathematics. `GAP-MAP.md` is the reading of it: one row per contribution the method claims.

## What was not checked

- **No person has read these papers for this review.** The three passes were made by AI agents (Claude, Anthropic)
  in a session I directed. They read abstracts, publisher and DOI records, repository READMEs and lab posts, and a
  few paper bodies. Each report lists, under NOT VERIFIED, what it could not confirm.
- **The leads were written from memory.** A second AI model drafted the list of references without network access.
  Every lead was treated as unverified until found at a primary source: 73 were confirmed as given, 15 were
  corrected, 1 was not found. The agents added 367 sources of their own.
- **A second check covered a small sample.** After the passes, the same session re-fetched 14 arXiv records and
  compared title, authors, date and the cited figure: 2606.20158, 2607.02808, 2601.22401, 2605.13171, 2611.15035,
  2611.07395, 2605.22763, 2609.25050, 2602.16805, 2610.35962, 2610.06623, 2610.08144, 2610.35269, 2509.18057. It also
  read the publication dates of Lean 4.32.1, 4.32.2, 4.34.0 and 4.35.0 from the lean4 repository, and the archived
  state and README of leanprover/comparator. All held. For 2605.13171 only the title, authors and date were
  compared; its figure of 291 fixes rests on the first pass. The other 442 records were checked once.
- **Many lessons carry no quotation.** They rest on a title, an abstract or general knowledge of the work, and the
  reports say which.
- **The three parts were written separately and are not merged.** 16 ids appear in two parts, and a few works carry
  two different ids. Count a work once when the parts are joined.

## What is here

| Path | What |
|---|---|
| `GAP-MAP.md` | ten rows: closest earlier work, the prediction, the comparison, the result that would count against the method |
| `work/generation-and-labs/` | machine generation of mathematics; synthesis and theory exploration; a register of lab releases (171 records) |
| `work/independence-and-method/` | independence and diversity; statement fidelity and challenge protocols; research design and controls (128 records) |
| `work/checkers-and-reductions/` | proof-producing computation and small checkers; reductions, encodings and large computer proofs; heuristics and experimental mathematics (157 records) |

Each part holds a `REPORT.md` and a `sources.json`. A record has an id, authors, title, year, venue, URL, kind,
status (VERIFIED, CORRECTED, NEW or NOT_FOUND), the correction if any, the time it was checked, a one-sentence lesson
and a quotation of 25 words or fewer where one was taken.

No paper, page or PDF is copied here. Every source is linked.

## Licence

See `LICENSE-DATA.md`.
