# A4 Mac runs, 2026-12-01 — run log (written as the runs happened; nothing hidden)

Times are `date -u` on the Mac. Every decider ran under one `caffeinate -i nice -n 19`, one at a time, beside the Grad
lane's run. Each run first writes `<family>.classes.json` (A4 §2), then its record `<family>.json`. Records quote the
sha256 of AMENDMENTS.md (A4 sealed there, 3cfb79ed; SEAL-A4 at 4acabeb0) and of the four inventory files.

## Small-k and the explicit sequence (`bud2/sk_seq.js` → SK-SEQ.json)

- 15:33:59 — did not start: lib.js hashed `A4-draft.md`, which the seal folded into AMENDMENTS.md. Fixed to hash
  AMENDMENTS.md and quote SEAL-A4.sha256. Nothing was evaluated.
- 15:34:11 — run 1. SK-57 came out REFUTED: cert-machine's scaling error (0.066 written as 660·10³³ at scale 10³⁶,
  i.e. 0.66). Fixed; no other item touched.
- 15:34:24 — run 2 (the record). Family controls refused (SK-34 with c → 1.834430475776; SEQ-12 with 1.0877 → 1.0977).
  181 CERTIFIED, 1 REFUTED, 6 REFUSED (reading), 1 R. **SK REFUSED, SEQ REFUSED.**
  - **SK-75 REFUTED (provenance), traced by hand at 15:34:** `clean_low_range_assembly.md:95` and
    `clean_final_exact_range_union_audit.md:172` print `c33d8682…7157704` for `certify_clean_low_range_assembly.py`;
    the file in the release hashes to `27e8d592d9d4be7b369f01453f480d2e712a56ae88a2ffe95fffb724e47ec0cb`, which is
    what the release's own SHA256SUMS (line 35) lists. The notes freeze a hash of a different version of that checker
    than the one shipped. A provenance fact, not a mathematical one; it needs an amendment to be recorded as REFUTED.
  - U items REFUSED (reading): SK-53, SK-61, SK-62, SK-76, SK-77, SEQ-20 (each with a COMPUTED side value where one
    exists: P_g(k1, 2-1.14-1.14^{-k1}) = 0.98233…; a_D(k0) = 1.18581…, a_D(k1) = 1.15933…, inside [1.14, 1.19]).
  - Every D and S item of SK other than SK-75, and every D item of SEQ, CERTIFIED; SEQ-3 (D's 36th decimal) is
    decided by our sealed D3 enclosure, which his printed bracket could not do.

## High-k (`bud2/hk.js` → HK.json)

- 15:37:19 — run 1 (HK-run1-stopped.json): stopped by the family control, which was MIS-CHOSEN by me: "HK-20 at
  k = 2.1 with D → 1.95" is a true statement (the left side is 2.0969 there). Not an instrument fault; nothing else ran.
  The control was replaced by the A4 §4.3 form (a printed digit changed): HK-1's prefix …085429 → …085439.
- 15:37:36 — run 2 (HK-run2.json): HK-29 REFUSED (resolution): the root box for a_k at k = 2.484 was padded too
  little (the root is near its turning point there). Fixed: root boxes are the hull of the float proposals at both ends
  of the k-box, padded by their spread.
- 15:37:59 — run 3 (the record). Family control refused. 52 CERTIFIED, 36 N, 2 READ, 2 REFUSED (reading), 1 R.
  **HK REFUSED** only because of the two U items HK-5 ("the relevant branch" unquantified) and HK-25 (the
  turning-point claim, SOIC). Every D and S item CERTIFIED, among them the four 384-bit point values, both k± brackets,
  the (4.6) and (6.4) covers over [21/10, 29/5] (worst margins 0.0356, 0.00388 at [4.2, 4.25] — his "1.8383" —
  and 2.5·10⁻⁵), the [2.1, 2.48] alternative, the bridge, and F' < 0 / F' > 0.
  - Class N by my reading (stated in the class table for the operator to overrule): HK-70…92, the adversarial audit
    of surrogates (A:3-9 says none of its configurations is a counterexample to J_k ≥ D; its reproducer is absent).

## High tail, transition without the ledger, range union (`bud2/ht_tl.js` → HT-TL-RU.json)

- Before the run (15:41–15:45), the platform module was validated against his printed values, as a check of
  cert-machine's own derivation W0'(x) = −w(x)/√((d0−x)(2−x)) (so ζ_c R(c) = (d0−c)(2−c)/|w(c)|): in fixed point,
  Ξ(r_lo) ∈ [−5.60918357, −5.60918332]·10⁻³⁵ and Ξ(r_hi) ∈ [6.16287395, 6.16287420]·10⁻³⁵ against his
  −5.6091834437…·10⁻³⁵ and 6.1628740719…·10⁻³⁵; M0(3.45469) = 1.8354745014437997796203… (his 1.8354745014437997796…).
  One fixed-point fault found and fixed on the way: the Clausen coefficients |B_2k|/(2k(2k+1)!) fall below the
  10⁻⁴⁸ quantum for large k and were being rounded to [0, 10⁻⁴⁸]; they are now applied as exact rationals.
- 15:45:40–15:58:07 — run 1 (HT-TL-RU-run1.json, 731 s). Two faults of mine: HT-6's exact control was not false
  (planted 5.52402716487163 is below 5.5240274816872787), so it was REFUSED (control accepted); TL-6's slack check
  scaled 4.39180995e-5 as 4.39e-3 (10^11 for 10^9) and came out REFUTED. Both fixed; nothing else changed.
- 15:58:29–16:16:30 — run 2 (the record, 1082 s, 186 MB). Family controls refused. 79 CERTIFIED, 2 REFUTED,
  5 REFUSED (reading), 9 R, TL-23 PENDING. **HT REFUSED, TL (without the ledger) REFUSED, RU REFUSED, PL CERTIFIED.**
  - **HT-17 REFUTED (a printed digit), traced by hand 16:17:** AB:196-197 prints k_* = 4.698711274850896…; our
    k(r_*) over the BUD-C C6 bracket is 4.69871127485089440254638…, and his own printed A_* = 0.82452172925252037928…
    gives A/(1-A) = 4.698711274850894 too. "…896" is a double-precision print (our float prototype printed the same).
    Not used by the chain (HK-55 marks the same number a diagnostic); recorded only because A4 decides printed digits.
  - **TL-3, the paper's form REFUTED:** (6.6) prints "34547/10000 − r_Ξ,upper > 5.879516570117629818392972622·10⁻⁸";
    the difference is exactly that number (the notes' "=" form is CERTIFIED). Only the strictness is wrong; the chain
    needs > 0, which holds.
  - Every other D and S item CERTIFIED, among them: Ξ(r_lo) < −5.60·10⁻³⁵ and Ξ(r_hi) > 6.16·10⁻³⁵ (fixed point),
    Ξ' > 0 on [3.45469, 4.35573] (7,400 boxes), h'w − hw' > 0 on the (r, θ) product (44,640 boxes), the root boxes,
    T > A, k(r_Ξ) bracket, k(4.35573), M0 at 3.45469 and 4.35573 to 19 decimals, TL-1/TL-2 (k(2.751)), M0' < 0 on
    the transition (1,798 boxes), all seven preflight rows TL-12a–g (TL-12a's margin over his truncated lower
    endpoint is 3·10⁻¹¹), the monotonicity claims TL-10, TL-6, TL-7, the 512 logs' exact adjacency (TL-25/26), the
    two ledger digests (TL-27 with bare filenames; TL-28 with raw 32-byte digests and no trailing separator), the nine
    FA pins (TL-29), the closed-form identities TL-30…40, PL-3/4/7/8.
  - U items REFUSED (reading): TL-11, TL-14, TL-15, RU-1, RU-12.
