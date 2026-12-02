'use strict';
/* tools/lib/verdict.js — the ONE exit convention of the checks (housekeeping Phase 2, 2026-12-02).

   A check answers two different questions and, before this, mixed them in one red light:
     · a FACT:    a hash, a number against its record, a link, a script error, a page that scrolls sideways.
                  When it fails something is wrong, and the build stops.                              exit 1
     · a MEASURE: a page-quality reading against a baseline or a brief — columns, clipped boxes, faint marks, ink,
                  inline styles, the dash census, the hub vocabulary, the home page's word budget.
                  When it moves the author should look; nothing is wrong yet, and nothing stops.      exit 3
   The operator's decision (2 Dec 2026): page-quality checks are reports that never block; real faults still block.

   So a check exits 0 (all holds), 1 (a fact failed, or the tool itself failed) or 3 (no fact failed, at least one
   measure moved). The callers read it in one place each: tools/run-batteries.js (ok stays true, `moved: true`),
   `make test` (prints NOTE) and tools/make-page.js (prints the report and goes on). 77 is SKIPPED (tools/lib/absent.js). */
const OK = 0, FAILED = 1, MOVED = 3;
module.exports = {
  OK, FAILED, MOVED,
  /* the status for a run with `failed` fact failures and `moved` measures off their baseline */
  status: (failed, moved) => (failed ? FAILED : moved ? MOVED : OK),
  exit: (failed, moved) => process.exit(failed ? FAILED : moved ? MOVED : OK),
};
