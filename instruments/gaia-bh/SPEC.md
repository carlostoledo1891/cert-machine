# instruments/gaia-bh: what a decider reads and writes

The rules are `corpus/gaia-dr4-bh/PREREG.md`. This file is only the contract that lets two deciders that share no
code be compared: the inputs, the output file and its shape. If this file and the rules disagree, the rules win.

## Inputs (CSV with a header row, UTF-8, RFC 4180 quoting; an empty cell is a missing value)

- `corpus/gaia-dr4-bh/pulls/bh_two_body_orbit.csv` (126 rows; the id of a row is `gaia_black_hole_candidate_id`)
- `corpus/gaia-dr4-bh/pulls/nss_two_body_orbit.csv`, `…/nss_two_body_orbit_supp.csv` (the orbit tables, for C6)
- `corpus/gaia-dr4-bh/pulls/spurious_signal.csv` (for R2; joined on `source_id`)

A number is read as the exact decimal it prints, with an optional sign and an optional exponent (`1.5E-4`), as a
rational. No float may take part in a verdict.

## Output: one JSON file, keys sorted, written by `decide.py` to `corpus/gaia-dr4-bh/out/decide-py.json` and by
`decide.js` to `corpus/gaia-dr4-bh/out/decide-js.json`

A rational is printed as `"p/q"` in lowest terms with q > 0 (`"7/1"` for an integer). A verdict is one of
`"CERTIFIED"`, `"REFUTED"`, `"REFUSED"`. Lists of ids are sorted as strings.

```
{
 "C1": { "<id>": { "verdict": V, "f": "p/q" | null } },            only rows of solution_type Orbital or AstroSpectroSB1
 "C2": { "<id>": { "verdict": V, "sign_low": -1|0|1|null, "sign_high": -1|0|1|null } },
        only rows with m2_ref = "recomputed" and solution_type Orbital or AstroSpectroSB1;
        sign_low  = sign of m2³ − f_lower·(m1_lower + m2)²,  sign_high = sign of m2³ − f_upper·(m1_upper + m2)²,
        with f_lower / f_upper = mass_function_astro_lower / _upper; CERTIFIED iff sign_low ≥ 0 and sign_high ≤ 0
 "C3": { "<id>": { "S5": V, "S2": V, "S5_central": true|false|null, "S2_central": true|false|null } },   rows of confidence_level 1
        S5 CERTIFIED iff m2_lower > 5, REFUTED iff m2_upper ≤ 5, else REFUSED;
        S2 CERTIFIED iff m2_lower > 2·m1_upper, REFUTED iff m2_upper ≤ 2·m1_lower, else REFUSED; a missing field: REFUSED
 "C4": { "R1": { "verdict": V, "breaking": [ids] }, "R2": {…}, "R3": {…}, "R4": {…} },
        R1 over rows of the two solution types with a printed mass_function_astro: breaking iff it is ≤ 2
        R2 breaking iff confidence_level is 1 or 2 and astro_scanangle_ampl35_over_error > 5 and period < 365.25
        R3 breaking iff solution_type AstroSpectroSB1, confidence_level 1 or 2, eccentricity > 0.98
        R4 breaking iff (confidence_level 3 and refute_reason empty) or (confidence_level 1 or 2 and it is not empty)
 "C5": { "K1": { "verdict": V, "rows": n, "level1": n },
         "K2": { "verdict": V, "levels": [n1, n2, n3], "by_type": { "<solution_type>": [n1, n2, n3] } },
         "K3": { "verdict_23": V, "hundred_equals": "level2" | "level3" | "level2+level3" | "none" } },
 "C6": { "<id>": { "verdict": V, "differ": [column names] } },      only rows with special_solution_flag = "false";
        the columns compared are every column the two tables share except source_id and solution_type; a cell is
        compared as an exact decimal when both cells parse as one, otherwise as the trimmed string; two empty cells agree
 "controls": {
   "green_BH1": V,
   "red_a0": { "refuted": n, "of": n },     C1 re-decided with every semi_major_axis × 9/10, over the rows where C1 was not REFUSED
   "red_m2": { "refuted": n, "of": n },     C2 re-decided with every m2 × 6/5, over the rows where C2 was not REFUSED
   "red_e":  { "id": "<id>", "R3": V },     the level-1 AstroSpectroSB1 row with the smallest id gets eccentricity 0.99
   "red_period": { "id": "<id>", "C6": V }  the smallest id with special_solution_flag false gets one unit added to
                                            the last printed digit of its period
 }
}
```

## Added by amendment A1 of the rules (the keys above stay as they are)

```
 "C2":  each row gains  "enclosure": ["<lower>", "<upper>"]   decimal strings with exactly six decimals, or null when
        the verdict is REFUSED. lower = k/10^6 for the largest integer k ≥ 0 with (k/10^6)³ − f_lower·(m1_lower + k/10^6)² ≤ 0;
        upper = k/10^6 for the smallest integer k ≥ 0 with (k/10^6)³ − f_upper·(m1_upper + k/10^6)² ≥ 0
 "C2s": { "<id>": { "verdict": V, "sign_low": …, "sign_high": …, "enclosure": [..] | null } }
        rows of solution_type AstroSpectroSB1 with m2_ref = "recomputed"; exactly C2 with mass_function_spectro_lower
        and mass_function_spectro_upper in place of the astrometric bounds
 "C2x": { "<id>": { "verdict": V, "higher": "astro" | "spectro" | null } }
        every row of solution_type AstroSpectroSB1. With A = [mass_function_astro_lower, mass_function_astro_upper] and
        S = [mass_function_spectro_lower, mass_function_spectro_upper]: REFUSED (higher null) if a bound is empty;
        REFUTED with higher "astro" if A's lower > S's upper; REFUTED with higher "spectro" if S's lower > A's upper;
        otherwise CERTIFIED (higher null)
 "C6a": { "<id>": { "verdict": V, "differ": [cols], "only_in_bh": [cols], "only_in_orbit": [cols] } }
        the rows and columns of C6; a column is compared only if both cells are non-empty after trimming (same
        comparison as C6); only_in_bh / only_in_orbit list the columns where exactly one cell is non-empty; a column
        empty in both is in none of the lists; CERTIFIED iff differ is empty, REFUTED otherwise; REFUSED (all lists
        empty) if the orbit tables have no row for the source and solution type; lists sorted as strings
 "controls": gains
   "red_e":  { "id": …, "R3": V, "planted_id_breaks": true | false }
   "red_m2": { "refuted": n, "of": n, "certified_before": n, "flipped": n }   certified_before = rows C2 certified;
             flipped = of those, the rows that C2 refutes once m2 is multiplied by 6/5
```

## Added by amendment A2 of the rules: C7

Further input: `corpus/gaia-dr4-bh/table1.json` (`rows[]`, each with `name`, `source_id`, `type` and `cells`, a map
from column name to the cell's text). Normalise a cell by deleting every whitespace character and the characters
U+200B, U+2061 and U+2062, and replacing U+2212 by "-". With N = `[0-9]+(\.[0-9]+)?`, a cell then has the form
`A±B` (± is U+00B1), `A(B)` or `A-M+P`; anything else is unparsable. The decimals d of a printed number are the
digits after its point (0 without a point); u(d) = 10^(−d). For `A(B)` the error is B·u(d_A) and has d_A decimals.

```
 "C7": { "<name>": {                                   one entry per table row, keyed by its name ("BH1" … "BH26")
     "id": "<gaia_black_hole_candidate_id of the archive row with the same source_id>" | null,
     "name_matches": true | false | null,              archive gaia_black_hole_name == "Gaia-" + name; null without a row
     "parallax_corr": { "central": V, "error": V, "error_with_7uas": true | false | null },
     "period":        { "central": V, "error": V },
     "a0":            { "central": V, "error": V },
     "eccentricity":  { "central": V, "error": V },
     "m1":            { "central": V, "minus": V, "plus": V },
     "m2":            { "central": V, "minus": V, "plus": V },
     "type":          { "verdict": V, "table": "<letters>", "archive": "<letters>" } } }
```

- archive values: parallax_corr = parallax − tentative_parallax_bias, error column parallax_error; period,
  a0 = semi_major_axis, eccentricity with period_error, semi_major_axis_error, eccentricity_error; m1, m2 with
  minus = m − m_lower and plus = m_upper − m.
- central: CERTIFIED iff |archive − A| ≤ u(d_A)/2, else REFUTED. error (forms `A±B` and `A(B)`): CERTIFIED iff
  |archive error − B| ≤ u(d_B)/2, else REFUTED. minus / plus (form `A-M+P`): CERTIFIED iff |archive difference − M|
  ≤ u(d_M) (and the same for P with u(d_P)), else REFUTED.
- a key whose table cell has another form than the one its key needs (for example `A-M+P` where an error is wanted),
  or is unparsable, or whose archive cell is empty, or with no archive row: REFUSED.
- error_with_7uas: with h = u(d_B)/2, lo = max(0, B − h), hi = B + h and e = parallax_error: true iff
  lo² ≤ e² + (7/1000)² ≤ hi²; null when "error" is REFUSED.
- type: letters are O for Orbital, A for AstroSpectroSB1, S for SB1, X for any other solution type. "table" is the
  row's `type` split at commas, "archive" the set of letters of the rows of nss_two_body_orbit.csv and
  nss_two_body_orbit_supp.csv with that source_id; both printed as the distinct letters sorted and joined by ",".
  CERTIFIED iff the two strings are equal, else REFUTED.
- controls gains  "red_table1": { "name": "BH1", "period_central": V }   BH1's period cell with one unit added to
  the last digit of A (before the ±, the bracket or the "-"), on an in-memory copy; V is its "central" verdict.
