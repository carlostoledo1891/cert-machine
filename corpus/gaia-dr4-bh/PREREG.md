# Gaia DR4's dormant black holes, row by row: the rules, written before any row is decided

Written 2026-12-03 23:02 UTC, committed before the deciders exist. A later change is an amendment, dated and committed
before the rows it governs.

## What is audited, and who claims it

The claim-maker is the Gaia Collaboration. The claims are the 126 rows of the archive table
`gaiadr4.bh_two_body_orbit` (pinned: `pulls/bh_two_body_orbit.csv`, sha256 in `pulls/INDEX.json`), the paper that
presents them (arXiv:2612.04279v1) and ESA's story page on them (both pinned by sha256 in `PINS.json`).

We decide whether the printed numbers agree with each other, with the paper's own formulas and rules, and with the
public sentences about them. **We do not decide whether any object is a black hole**, we fit no orbit, and we read
no measurement below the tables. A row that passes every check here is a row whose printed numbers are consistent,
nothing more.

## Readings fixed in advance

- Every printed number is read as the exact decimal it prints (`elements: decimals`), as a rational; no float
  decides anything.
- A year is 365.25 days (the paper gives the period "in years" and the archive prints days; the tropical year would
  move a mass function by 4 parts in 100,000).
- The corrected parallax is `parallax − tentative_parallax_bias`, both as printed in the row. The paper defines
  "the parallax, corrected for the parallax bias (tentative_parallax_bias …)" and gives no sign; the sign was fixed
  by the scout's calibration (below), and the other two readings are computed beside it and decide nothing.
- The three words are the repository's: CERTIFIED, REFUTED (with the numbers that refute), REFUSED (a field is
  missing, or the printed bounds straddle the threshold: the row cannot be decided as printed). A REFUSED is a
  verdict.
- A printed interval [lower, upper] is the paper's 16th to 84th percentile. A check "over the printed box" uses those
  bounds as they are; it is not a 3-sigma statement and the page says so.

## The checks

**C1, the mass function** (rows whose `solution_type` is Orbital or AstroSpectroSB1). The paper's Eq. 1:
f = (a0 / ϖ_corr)³ · P⁻², with a0 = `semi_major_axis`, P = `period` in years. CERTIFIED iff
`mass_function_astro_lower` ≤ f ≤ `mass_function_astro_upper`; REFUTED otherwise; REFUSED if a field is empty.
COMPUTED beside it: f / `mass_function_astro` − 1.

**C2, the dark companion's mass** (rows with `m2_ref` = "recomputed" and a C1 mass function). For a companion that
emits no light the astrometric mass function is M2³ / (M1 + M2)² (the documentation's relation; the paper's "Eq. 15
of Halbwachs et al. (2023)" at zero flux ratio). It increases with M2, with f and with M1, so the printed boxes of f
and M1 give an enclosure of M2: its lower end solves the equation at (`mass_function_astro_lower`, `m1_lower`),
its upper end at (`mass_function_astro_upper`, `m1_upper`). CERTIFIED iff the printed `m2` lies in that
enclosure, decided by the sign of M2³ − f·(M1 + M2)² at the two corners, exactly; REFUTED otherwise; REFUSED if a
field is empty. COMPUTED beside it: the same for `m2_lower` against (lower, lower) and `m2_upper` against
(upper, upper), and the row's enclosure to six decimals, rounded outward.

**C3, the abstract's sentence** on the 26 rows of `confidence_level` 1: "masses higher than 5 M⊙ and more than
twice the mass of the luminous star". Two rows per object. S5: M2 > 5. S2: M2 > 2·M1. Each is CERTIFIED iff it holds
at every corner of the printed box [`m2_lower`, `m2_upper`] × [`m1_lower`, `m1_upper`], REFUTED iff it fails at
every corner, REFUSED iff the box straddles the threshold. COMPUTED beside it: the reading at the central values.

**C4, the paper's rules against the archive's levels.** Each is one statement about a set of rows; CERTIFIED iff
no row breaks it, REFUTED with the rows that do.
- R1: every row with a C1 mass function has `mass_function_astro` > 2 (the paper's selection).
- R2: no row of level 1 or 2 has `spurious_signal.astro_scanangle_ampl35_over_error` > 5 together with
  P < 365.25 d (the paper flags those as unreliable).
- R3: no AstroSpectroSB1 row of level 1 or 2 has `eccentricity` > 0.98 ("The eccentricity of two sources was
  higher than 0.98, and they were classified as unreliable").
- R4: every row of level 3 prints a `refute_reason`, and no row of level 1 or 2 prints one.

**C5, the counts.**
- K1: the archive has 126 rows and 26 of level 1 (the paper: "a total of 126 entries", "26 solid").
- K2: the paper's per-method counts against the archive's levels by `solution_type`. Paper, astrometric orbits:
  "60 unreliable solutions, 5 eclipsing or refuted, 17 uncertain candidates, and 19 solid BH cases, in addition to
  Gaia BH1 and BH2". RV orbits: eight systems, of which two uncertain, one excluded, three ruled out, one eclipsing,
  one confirmed. Combined orbits: fifteen, of which two unreliable, nine uncertain, "three solid BH cases in addition
  to Gaia BH3". So the paper gives 26 solid, 28 uncertain, 72 unreliable or refuted. CERTIFIED iff the archive's
  levels 1, 2, 3 count 26, 28, 72; REFUTED with the archive's counts otherwise. The improved orbits change a row's
  `solution_type`, so the split by type is COMPUTED and only the three totals decide.
- K3: ESA's story page: "Gaia finds in total 23 new black holes and publishes another 111 black hole candidates",
  with its table "New Gaia black holes (from binary systems) 23 … candidates (from binary systems) 100 …
  (from microlensing) 11". Decided: 26 − 3 = 23 against level 1; and whether 100 equals the rows of level 2, of
  level 3, or of both. The microlensing 11 are in another table and are not decided here.

**C6, the copy.** For each row with `special_solution_flag` false: the orbit fields it shares with
`nss_two_body_orbit` (or `nss_two_body_orbit_supp`) for the same `source_id` and `solution_type` print the
same decimals. CERTIFIED / REFUTED (with the fields that differ) / REFUSED (no such row in the orbit tables).

**C7, the paper's Table 1** (26 rows: ϖ_corr, P, a0, e, M1, M2 with their errors) against the archive, each value
at the digits Table 1 prints: CERTIFIED iff the archive's value rounds to the printed one (either way at a tie).
Decided after C1 to C6, by the same two deciders; the table is read from the pinned HTML.

## Two deciders, and controls that can fire

- `instruments/gaia-bh/decide.py` (Python, `fractions`) and `instruments/gaia-bh/decide.js` (JavaScript,
  BigInt rationals) are written from this file alone and share no code. A verdict is recorded only if both give it;
  any difference is a failure of the audit, not of the row.
- Green control: Gaia BH1 by hand. a0 = 2.650966648724709 mas, ϖ = 2.059665567724631, bias = −0.05384551524471551,
  P = 185.4246044954436 d; f must fall in the printed [7.40835, 7.9132733].
- Red controls, planted in a copy of the table and never written back: every a0 multiplied by 9/10 (C1 must
  refute every row whose printed interval is narrower than the 27.1% that this removes; the count is reported, not
  assumed); every `m2` multiplied by 6/5 (C2); one level-1 row given e = 0.99 (R3); one row's period changed in
  its last digit (C6).

## What was seen before these rules were written

The scout of 3 Dec (`corpus/targets.json`, row gaia-dr4-black-holes-2026-12) had already read the table with
floats: the three levels' counts (26, 29, 71); the refute reasons; that (a0/ϖ)³/P² without the bias misses the
printed mass function by 10 to 45% and with `parallax − bias` matches it within 1% on 116 of 119 rows, with every
point value inside the printed interval; that the paper's totals read 28 and 72; that Gaia-BH13 prints `m2_lower`
4.93; that 100 = 29 + 71. So C1's sign, K2 and K3 are not blind: they are stated here as what the exact deciders
must reproduce or correct. C2, C3's verdicts row by row, R1 to R4, C6 and C7 have not been computed.

## What this cannot show

That a companion is dark; that an orbit is real (the authors say "some orbital solutions might be spurious" and
"We therefore encourage an independent reanalysis of the orbital solutions": that reanalysis needs the per-epoch
data and is not this audit); anything about the 11 microlensing candidates. A REFUTED here says that two printed
numbers, or a printed number and a public sentence, do not agree as printed. It is not an error of the science
until the authors say which one they meant.

## Amendments

### A1 (2026-12-03 23:09 UTC, written after C1 to C6 were recorded by both deciders and before any page): what the first results showed about two checks and two controls

Everything below was written with the recorded verdicts in view (commits 8b8765be and 7451dee9). The recorded
verdicts stay as they are; this amendment adds rows and corrects two controls. It does not change C1, C3, C4 or C5.

**1. C6 compared cells that one table does not print.** Seven rows of `solution_type` SB1 are REFUTED in C6 for
the same eleven columns (position, parallax, proper motion, jitter). The orbit table leaves ten of them empty for an
SB1 solution and the black-hole table fills them; for `astrometric_jitter` it is the other way round. A cell that
one of the two tables does not print is not a copy. **C6a** is C6 restricted to the columns that both tables print
for that row; it records beside the verdict the columns only the black-hole table prints (`only_in_bh`) and the
columns only the orbit table prints (`only_in_orbit`). The page shows C6a and says that C6 as first written
refuted seven rows for this reason.

**2. In the combined-orbit rows the printed mass follows the radial velocities.** C2 certifies all 18 rows of
`solution_type` Orbital and refutes 6 of the 8 rows of `solution_type` AstroSpectroSB1. The documentation gives
two mass functions for an AstroSpectroSB1 row and both stand for the same quantity when the companion is dark:
the astrometric one, f_a = (a0/ϖ_corr)³·P⁻², and the spectroscopic one with the inclination taken out,
f_s = κ·K1³·(1 − e²)^(3/2)·P / sin³ i, each equal to M2·(M2/(M1 + M2))². A float look after the verdicts (it decides
nothing) showed the printed `m2` of these eight rows on the second relation. Two rows are added:
- **C2s** (rows of `solution_type` AstroSpectroSB1 with `m2_ref` = "recomputed"): C2 with
  `mass_function_spectro_lower` and `mass_function_spectro_upper` in place of the astrometric bounds.
- **C2x** (every row of `solution_type` AstroSpectroSB1): the two printed intervals
  [`mass_function_astro_lower`, `_upper`] and [`mass_function_spectro_lower`, `_upper`]. CERTIFIED iff they
  share a point; REFUTED iff they are disjoint, with which one is higher; REFUSED iff a bound is empty. The bounds
  are the 16th and 84th percentiles: two disjoint intervals are a tension between two estimates, each inside its own
  error, and the page says so in that sentence.
- COMPUTED beside C2 and C2s: the enclosure of M2 at six decimals, rounded outward. Its lower end is the largest
  k/10⁶ at which M2³ − f_lower·(m1_lower + M2)² ≤ 0, its upper end the smallest k/10⁶ at which
  M2³ − f_upper·(m1_upper + M2)² ≥ 0, found by exact bisection on integers k.

**3. Two controls did not show what they were for.**
- The planted eccentricity: R3 is already REFUTED by a real row, so its verdict under the plant proves nothing. The
  control now records whether the planted row's id is in R3's breaking list.
- The planted m2: its count included six rows refuted before the plant. It now counts, over the rows C2 certified,
  how many the plant turns to REFUTED.

### A2 (2026-12-04 02:19 UTC, before C7 is decided): the paper's Table 1, made exact

The rules name C7 and leave its details open. They are fixed here, before either decider implements it.

**The table.** `table1.json` is Table 1 as the paper prints it, read out of the pinned HTML by
`instruments/gaia-bh/table1.py` (26 rows; each cell is the rendered text). A printed value has one of three
forms once spaces are removed and the minus sign U+2212 is read as "-": `A±B`, `A(B)` (B counts units of A's
last digit) or `A-M+P` (a value with its lower and upper error).

**The archive's side**, from the row of `bh_two_body_orbit` with the same `source_id`: the corrected parallax
`parallax − tentative_parallax_bias` with `parallax_error`; `period`, `semi_major_axis`, `eccentricity`
with their `_error` columns; `m1` and `m2` with `m − m_lower` as the lower error and `m_upper − m` as the
upper one.

**The verdicts.** A printed number with d decimals has the unit u = 10^(−d).
- A central value: CERTIFIED iff the archive's value is within u/2 of it (a tie counts); REFUTED otherwise.
- An error given as ±B or (B): CERTIFIED iff the archive's error column is within half a unit of B.
- A lower or upper error: CERTIFIED iff the archive's difference is within one unit of it. One unit, not half: a
  difference of two rounded numbers can differ by a unit from the rounded difference, and the paper does not say
  which it prints.
- REFUSED where the archive cell is empty or the table cell has none of the three forms.
- COMPUTED beside the parallax error: whether B agrees with the archive's error combined in quadrature with the
  0.007 mas the paper adds for the bias (the paper does not say which error Table 1 prints).
- The Type column ("NSS solution_type in the archive. 'O' = Orbital, 'A' = AstroSpectroSB1, 'S' = SB1"):
  CERTIFIED iff its letters are exactly the solution types the orbit tables (`nss_two_body_orbit` and its
  supplement) hold for that source; REFUTED otherwise, with both sets.
- The name: whether the archive's `gaia_black_hole_name` is "Gaia-" followed by the table's name (recorded).

**Control.** In a copy of the table, BH1's period gets one unit added to its last printed digit: its central
verdict must be REFUTED.

**Seen before this was written.** While reading the table's markup: that BH1's printed parallax 2.114 is the
archive's 2.0597 + 0.0538; and that BH1's Type is "O" although its row in `bh_two_body_orbit` is an improved
AstroSpectroSB1 orbit, which is why the Type check reads the orbit tables. No C7 verdict has been computed.
