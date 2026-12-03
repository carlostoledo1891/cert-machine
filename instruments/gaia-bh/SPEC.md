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

C7 (the paper's Table 1) is added to this contract by a later amendment.
