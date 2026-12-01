# Inventory of finite claims: small-k (incl. low-range assembly) and the explicit sequence

Source folder (untrusted, read-only, read with cat/sed/grep):
`/Users/carlostoledo/Projects/erdos1038-scout/budala-release/x/erdos_1038_public_verification_v1.0.0/`

File abbreviations (line numbers are `cat -n` line numbers):

| tag | file |
|---|---|
| G | `clean_small_k_global.md` (676 lines) |
| X | `clean_small_k_extended.md` (561 lines) |
| L | `clean_low_range_assembly.md` (129 lines) |
| S | `explicit_sequence.md` (615 lines) |
| P | `/Users/carlostoledo/Projects/erdos1038-scout/txt/budala-preprint.txt` (paper text; §2 lines 159-271, §6.1 lines 563-591, §8 lines 1044-1191) |
| HK | `clean_highk_domain_split.md` (read only for the definition of the high-k `F` cited by L) |
| T-G | `certify_clean_small_k.PASS.txt` (retained transcript, not a note; cited only to locate a reported value) |
| T-X | `certify_clean_small_k_extended.PASS.txt` (same) |

No `.py` file was opened. Transcript lines are quoted only where the note itself gives no worst value or the
note's statement is incomplete; they are the claimant's outputs, not evidence.

Notation warning (collisions between files — keep them apart when coding):
`\rho(k)` (G, a number) vs `\rho` (S, a probability measure) vs `\rho` (HK, used as `\rho(k)` again);
`P(k)` (G) vs `P(k,\mu)` (X) vs `P_{\rm g}(k,\mu)` (X) vs `\mathcal P(k,\alpha)` (X);
`F(k)` (X, eq. 7.5) vs `F(k)=m_k(2^{-k})` (HK 5.2, cited in L) vs `F_\rho` (S, a CDF);
`\alpha,\beta` (X: roots `\alpha(k,\mu)`, `\beta(k,\mu)`) vs `\alpha,\beta` (S: one-cut endpoints `\alpha_*,\beta_*`);
`t`/`t(k)` (G) vs `\theta` (X); `k` (G/X: real exponent) vs `k`/`k_n` (S: integer quantile count);
`a` (G table: cell left end) vs `a` (S: `2T^2-1`); `A` (G 5.7: `-k\log g(k)`) vs `A` (S: endpoint mass).

---

## Part I — Definitions needed to evaluate the SK items

### I.1 Common
- **DEF-D** (G:45-54, eq. 1.5; also L:61-65; P:209): `1.834430475762661711090753635124786142 < D < 1.834430475762661711090753635124786145`. `D` is defined exactly in P §2 (P:159-209): `q_c=3-2\sqrt2`; for `0<q<q_c`, `H(q)=2q/(1+q)^2`, `T(q)=(1-q)/(1+q)`, `A(q)=\log H(q)/\log q` (P:167-168, eq. 2.1); `q_s` the unique solution of `A(q_s)=T(q_s)` in `(0,q_c)` (P:171,180); for `0<q<q_s`, `u_\pm(q)` the nontrivial solutions of `A(q)\log\frac{u-q}{|1-qu|}=\log u` with `1<u_+(q)<q^{-1}<u_-(q)` (P:182-191); `\Lambda(q)=H(q)(u_-+u_-^{-1}-u_+-u_+^{-1})` (P:196); `D:=\Lambda(q_*)`, `q_*` the unique global minimiser in `(0,q_s)` (P:198-202). Below, "D_upper" = `1.834430475762661711090753635124786145`, "D_lower" = `1.834430475762661711090753635124786142`.

### I.2 Global note G
- **DEF-g, DEF-ε, DEF-P** (G:57-66, eq. 1.6), for `k>1`: `g(k)=(k+1)k^{-k/(k+1)}`, `\varepsilon(k)=2-g(k)`, `P(k)=2\varepsilon(k)g(k)^k`. (G:222 restates `\varepsilon(k)=2-(k+1)k^{-k/(k+1)}`, valid incl. `k=1`.)
- **DEF-t** (G:68-73, eq. 1.7): whenever `P(k)<1`, `t(k)\in(0,1)` is the unique solution of `t(k)e^{-t(k)}=\frac{P(k)}e`.
- **DEF-s** (G:75-82, eq. 1.8): `s(k)=\frac{2\varepsilon(k)}{e\,t(k)}`; `s(1)=1/2`.
- **DEF-ρ** (G:82-88, eq. 1.9): `\rho(k)\in(0,1)` the unique solution of `\rho(k)^k(2+\rho(k))=1`.
- **DEF-B** (G:93-96, eq. 1.10): `B(k):=1+\rho(k)+2s(k)`.
- **DEF-κMD** (G:99-124, eqs. 1.11-1.13): `\kappa_{\rm MD}` the unique number in `(53569684149/25000000000, 428557473193/200000000000)` with `B(\kappa_{\rm MD})=D`.
- **DEF-τ** (G:363, eq. 5.1): `\tau(k)=\frac{k\varepsilon(k)}{2-\varepsilon(k)}`.
- **DEF-h** (G:408, eq. 5.5): `h(k)=(k+1)\log(k+1)-k\log(2k)-\log4`.
- **DEF-derivs** (needed for SK-37): `g'(k)=-\frac{g(k)\log k}{(k+1)^2}`, `\varepsilon'(k)=\frac{g(k)\log k}{(k+1)^2}` (G:232-234, eq. 3.6); `\frac{P'(k)}{P(k)}=\frac{\varepsilon'(k)}{\varepsilon(k)}+\log g(k)-\frac{k\log k}{(k+1)^2}` (G:468-470, eq. 5.12); `\rho'=\frac{-\log\rho}{k/\rho+1/(2+\rho)}`, `\frac{t'}t=\frac{P'/P}{1-t}`, `s'=s\left(\frac{\varepsilon'}{\varepsilon}-\frac{t'}t\right)` (G:603-611, eq. 6.3); `B'=\rho'+2s'` (from DEF-B).
- **Cell rule** (G:547-552, eq. 6.1, analytic): on a rational cell `[a,b]`, `B(k)\ge1+\rho(a)+2s(b)`.

### I.3 Extended note X
- **DEF-μ** (X:103, eq. 3.1): `y_i=2-d_i`, `\mu=\sum_iq_iy_i`. Range used: `0\le\mu\le\varepsilon(k)` (X:123).
- **DEF-α** (X:123-131, eq. 3.4): `\alpha=\alpha(k,\mu)` the smaller solution of `\alpha^k(2-\mu-\alpha)=1`, `1\le\alpha\le k^{1/(k+1)}`; `\alpha=1` at `\mu=0` (X:165).
- **DEF-β** (X:141-145, eq. 3.6): `\beta=\beta(k,\mu)\in(0,1)` with `\beta^k(2-\mu+\beta)=1`.
- **DEF-H, DEF-C** (X:172, 205-208, eqs. 4.1, 4.5): `H=2-\alpha`, `C(k,\mu)=\frac{2\mu(H-\mu)}H=\frac{2\mu\alpha^{-k}}{2-\alpha}`.
- **DEF-Pkμ** (X:254, eq. 5.1): `P(k,\mu):=C(k,\mu)(2-\mu)^k`.
- **DEF-Pg** (X:292-294, eq. 5.5): `P_{\rm g}(k,\mu):=2\mu(1-\mu)(2-\mu)^k`.
- **DEF-cell** (X:333-343, eq. 6.3): on `k\in[k_0,k_1]`, `\mu\in[u,v]`, `\mathcal J_k\ge\alpha(k_1,u)+\beta(k_0,u)+2(2-u)^{-k_1}\exp\bigl(-P_{\rm g}(k_1,v)\bigr)` `(P\le1)`, with `k_0=2.14278736596`, `k_1=2.371245799497` (X:354-355).
- **DEF-𝒫** (X:377-391, eqs. 7.1-7.2): `\mu=2-\alpha-\alpha^{-k}`, `2-\mu=\alpha+\alpha^{-k}`, `\mathcal P(k,\alpha)=\frac{2(2-\alpha-\alpha^{-k})\alpha^{-k}(\alpha+\alpha^{-k})^k}{2-\alpha}`.
- **DEF-aD** (X:394-406, eqs. 7.3-7.4): `a_D(k)` the unique `D`-level of `\alpha\mapsto\alpha+\beta(k,\mu(\alpha))`: `a_D(k)+\beta(k,\mu(a_D(k)))=D`, equivalently `k\log(D-a_D)+\log(D+a_D^{-k})=0`. (Domain of `\alpha`: `[1,k^{1/(k+1)}]` per DEF-α; the note does not restate it here.)
- **DEF-F** (X:412, eq. 7.5): `F(k):=\mathcal P(k,a_D(k))`.
- **DEF-κSC** (X:481, eq. 7.15): `F(\kappa_{\rm SC})=1`.
- **DEF-box76** (X:416-422, eq. 7.6): `2.14278736596\le k\le2.371245799497`, `1.14\le\alpha\le1.19`.
- **DEF-dlog𝒫** (X:423-441, eq. 7.7), with `\mu=2-\alpha-\alpha^{-k}`, `Z=\alpha+\alpha^{-k}`: `\partial_\alpha\log\mathcal P=\left(-1+k\alpha^{-k-1}\right)\left(\frac1\mu-\frac{k}{Z}\right)-\frac{k}{\alpha}+\frac1{2-\alpha}`; `\partial_k\log\mathcal P=\alpha^{-k}\log\alpha\left(\frac1\mu-\frac{k}{Z}\right)+\log\frac Z\alpha`.
- **DEF-G** (X:451-464, eqs. 7.11-7.12): `G(k,a)=k\log(D-a)+\log(D+a^{-k})`; `G_a=-\frac{k}{D-a}-\frac{k a^{-k}}{a(D+a^{-k})}`; `G_k=\log(D-a)-\frac{a^{-k}\log a}{D+a^{-k}}`; `a_D'=-G_k/G_a`.
- **DEF-F'** (X:466-471, eq. 7.13): `\frac{F'}F=\partial_k\log\mathcal P+\partial_\alpha\log\mathcal P\,a_D'`.

### I.4 High-k F cited by L (from HK, outside this family; given only so SK-65 is evaluable)
- HK:74 `m=2-y`; HK:88-91 `a_k(y)` = first positive root of `x^k(m-x)=1`, in `[1,b]`; HK:98-101 `r_k(y)` = unique root of `r^k(m+r)=1`; HK:107 `m_k(y):=a_k(y)+r_k(y)`; HK:353 `F(k)=m_k(2^{-k})` (eq. 5.2).

---

## Part II — SK items (small-k global, extended, low-range assembly)

### II.1 Global note G

**SK-1** — G:49-52 (eq. 1.5)
> `1.834430475762661711090753635124786142 < D < 1.834430475762661711090753635124786145`
- kind: transcendental-point (enclosure of a constant; 36 printed decimals each side)
- note: an INPUT here; G:632-633 says it is established by `interval_cert.py` (other family). Restated L:62-64, P:209.

**SK-2** — G:102-108 (eq. 1.11), with G:122 (eq. 1.13)
> `\frac{53569684149}{25000000000} < \kappa_{\rm MD} < \frac{428557473193}{200000000000}`, such that `B(\kappa_{\rm MD})=D`.
- definitions: DEF-B, DEF-ρ, DEF-s, DEF-t, DEF-P, DEF-ε, DEF-g, DEF-D.
- kind: bracket (decided by SK-35, SK-36 plus SK-37 for uniqueness).

**SK-3** — G:115 (eq. 1.12)
> `2.14278736596<\kappa_{\rm MD}<2.142787365965` ("equivalently")
- kind: identity (exact-rational): `53569684149/25000000000 = 2.14278736596` and `428557473193/200000000000 = 2.142787365965`.

**SK-4** — G:137
> "the earlier elementary cutoff `29/20=1.45`"
- kind: identity (exact-rational).

**SK-5** — G:176 (eq. 2.4)
> `\rho(1)=\sqrt2-1.`
- definition: DEF-ρ at `k=1`: `\rho(2+\rho)=1`.
- kind: identity.

**SK-6** — G:227
> "This includes `k=1`, when `\varepsilon(1)=0`."
- definition: G:222 `\varepsilon(k)=2-(k+1)k^{-k/(k+1)}`.
- kind: identity.

**SK-7** — G:415 (eq. 5.6, first half)
> `h(1)=-\log2`
- definition: DEF-h.
- kind: identity.

**SK-8** — G:370-372 (eq. 5.2)
> `\varepsilon(2.142787365965)<\frac17`
- definition: DEF-ε.
- kind: transcendental-point. Margin: not in note. (T-G:10 prints `epsilon(2.142787365965) = [0.130825772748744464162054508264363686663918415190932886283541330054804588522073156033070866814432204097447411899865 +/- 4.89e-115] < 1/7`.)

**SK-9** — G:376
> `2.142787365965<15/7`
- kind: exact-rational.

**SK-10** — G:379-381
> `\tau(k)<\frac{(15/7)(1/7)}{2-1/7}=\frac{15}{91}<1.`
- kind: identity (exact-rational) for `\frac{(15/7)(1/7)}{2-1/7}=\frac{15}{91}` and `15/91<1`. (The inequality `\tau(k)<\dots` on the range is analytic from SK-8, SK-9 and monotonicity; see analytic list.) (T-G:11 also prints `tau(2.142787365965) = [0.1499762884067069128361519629256367997… +/- 5.83e-115] < 1`.)

**SK-11** — G:486
> "The endpoint certificate gives `P(2.142787365965)<1`."
- definition: DEF-P (with DEF-g, DEF-ε).
- kind: transcendental-point. Margin: none reported. NOTE: no line of T-G prints this value (T-G prints only `epsilon` and `tau` at this point) — see Ambiguities.

**SK-12 … SK-34** — G:555-583, the cell table. Statement (G:555-557): "The following table gives exact rational downward truncations of the 384-bit Arb lower bounds. Every entry in the last column is larger than the upper endpoint for `D` in (1.5)." Column header (G:559): `| \(a\) | \(b\) | certified \(1+\rho(a)+2s(b)>\) |`. Each row asserts `1+\rho(a)+2s(b) > c` AND `c > D_upper`; by the cell rule G:551 it covers `k\in[a,b]`. Definitions: DEF-ρ, DEF-s, DEF-t, DEF-P, DEF-ε, DEF-g. kind: table-row (each is also a cover-over-range of `[a,b]` via the cell rule). The "transcript" column gives the T-G line holding the claimant's ball for that row.

| id | file:line | a | b | c (printed) | T-G line |
|---|---|---:|---:|---:|---|
| SK-12 | G:561 | 1 | 1.25 | 2.2432 | 13 |
| SK-13 | G:562 | 1.25 | 1.5 | 2.1505 | 14 |
| SK-14 | G:563 | 1.5 | 1.7 | 2.0819 | 15 |
| SK-15 | G:564 | 1.7 | 1.85 | 2.0260 | 16 |
| SK-16 | G:565 | 1.85 | 1.95 | 1.9857 | 17 |
| SK-17 | G:566 | 1.95 | 2.02 | 1.9513 | 18 |
| SK-18 | G:567 | 2.02 | 2.07 | 1.9211 | 19 |
| SK-19 | G:568 | 2.07 | 2.105 | 1.8940 | 20 |
| SK-20 | G:569 | 2.105 | 2.125 | 1.8734 | 21 |
| SK-21 | G:570 | 2.125 | 2.135 | 1.8586 | 22 |
| SK-22 | G:571 | 2.135 | 2.14 | 1.8471 | 23 |
| SK-23 | G:572 | 2.14 | 2.142 | 1.8396 | 24 |
| SK-24 | G:573 | 2.142 | 2.1426 | 1.8360 | 25 |
| SK-25 | G:574 | 2.1426 | 2.14278 | 1.83448 | 26 |
| SK-26 | G:575 | 2.14278 | 2.142786 | 1.834443 | 27 |
| SK-27 | G:576 | 2.142786 | 2.142787 | 1.834434 | 28 |
| SK-28 | G:577 | 2.142787 | 2.1427873 | 1.8344311 | 29 |
| SK-29 | G:578 | 2.1427873 | 2.14278735 | 1.83443063 | 30 |
| SK-30 | G:579 | 2.14278735 | 2.14278736 | 1.834430535 | 31 |
| SK-31 | G:580 | 2.14278736 | 2.142787365 | 1.834430485 | 32 |
| SK-32 | G:581 | 2.142787365 | 2.1427873659 | 1.8344304762 | 33 |
| SK-33 | G:582 | 2.1427873659 | 2.14278736595 | 1.8344304758 | 34 |
| SK-34 | G:583 | 2.14278736595 | 2.14278736596 | 1.834430475766 | 35 |

Cell schedule: 23 cells, contiguous, covering `[1, 2.14278736596]` (the left end of SK-2). Worst (smallest) printed value: SK-34, `1.834430475766`. Note: the row at `a=1` uses `\rho(1)` (SK-5) and `s(1.25)`; `s(1)=1/2` is not needed by the table.

**SK-35** — G:587-591 (eq. 6.2, first line), with G:599
> `B(2.14278736596) > 1.8344304757673973067041074448` … "Thus the first is above `D`"
- definitions: DEF-B and dependencies; DEF-D.
- kind: transcendental-point (two checks: the stated lower bound, and `1.8344304757673973067041074448 > D_upper`). T-G:36.

**SK-36** — G:592-594 (eq. 6.2, second line), with G:599
> `B(2.142787365965) < 1.8344304757160536879452466494` … "and the second below `D`"
- kind: transcendental-point (two checks: the stated upper bound, and `1.8344304757160536879452466494 < D_lower`). T-G:37.

**SK-37** — G:614-618 (eq. 6.4)
> "Arb evaluation of (6.3) on the full rational interval in (1.11) gives `-10.3649<B'(k)<-10.2351<0.`"
- range: `k\in[53569684149/25000000000,\ 428557473193/200000000000]`.
- definitions: DEF-derivs, DEF-B, DEF-t, DEF-s, DEF-ρ, DEF-P, DEF-ε, DEF-g.
- kind: cover-over-range. Schedule: "the full rational interval" (no subdivision stated; T-G:38 prints `B'(k) = [-10.3 +/- 0.0649] < 0 on [2.14278736596, 2.142787365965]`, i.e. one ball).

**SK-38** — G:638-641 (§7 item 1)
> at `k=1`: "every residual location equals `2` … `N=1`, and `R_1=1/2`."
- definition: `R_i` (G:30-34, eq. 1.3) with `N=1`: `R_1=\exp[-k\log d_1/q_1]=d_1^{-k}` (G:352); `d_1=2`, `k=1`, `q_1=1`.
- kind: identity.

### II.2 Extended note X

**SK-39** — X:36 (eq. 1.3)
> `D=1.83443047576266171109075363512478614\ldots`
- kind: transcendental-point (digit-prefix claim: `D\in[1.83443047576266171109075363512478614,\ 1.83443047576266171109075363512478615)`; 35 decimals). Decidable from SK-1.

**SK-40** — X:55-57 (eq. 1.5), defined at X:479-482 (eq. 7.15)
> `2.371245799496<\kappa_{\rm SC}<2.371245799497.` with `F(\kappa_{\rm SC})=1`.
- definitions: DEF-F, DEF-𝒫, DEF-aD, DEF-β, DEF-D.
- kind: bracket (decided by SK-55, SK-56; uniqueness by SK-54). Restated L:44 and P:567 (eq. 6.1).

**SK-41** — X:322-326 (eq. 6.2)
> `\varepsilon(2.371245799497)<0.164.`
- definition: X:76 `\varepsilon(k)=2-(k+1)k^{-k/(k+1)}`.
- kind: transcendental-point. (T-X:11 `epsilon(2.371245799497) = [0.163285142906894552980596653898254353468142883121793195901757443590771815489017563163823977231895746101675478186489 +/- 6.16e-115] < 0.164`.)

**SK-42** — X:345-351 (eq. 6.4)
> "`P_{\rm g}` is increasing in both variables on the stated rectangle, because `\partial_\mu\log P_{\rm g}=\frac1\mu-\frac1{1-\mu}-\frac{k}{2-\mu}>0.`"
- range: "the stated rectangle" — read as `k\in[2.14278736596,2.371245799497]` (X:318, eq. 6.1) × `\mu\in(0,0.164]` (table range X:359-366). The `\mu`-range is not written next to (6.4).
- kind: cover-over-range. Schedule: none stated. (T-X:21 evaluates only "at the upper corner": `[3.60986051357226821564584911258625673788401267069242603487110018862642890431155929909988658006478741961638586270467 +/- 3.31e-114] > 0`.) The `k`-monotonicity `\partial_k\log P_{\rm g}=\log(2-\mu)>0` is not written; trivially analytic.

**SK-43 … SK-50** — X:354-369, the `P\le1` cell table. Statement (X:354-355): "Using `k_0=2.14278736596`, `k_1=2.371245799497`, the following 384-bit Arb lower bounds result"; header (X:357) `| \(u\) | \(v\) | certified lower bound in (6.3) \(>\) |`; X:368-370: "Every entry is strictly larger than the certified upper endpoint for `D`. This proves `\mathcal J_k>D` throughout the `P\le1` branch." Each row asserts `\alpha(k_1,u)+\beta(k_0,u)+2(2-u)^{-k_1}\exp(-P_{\rm g}(k_1,v)) > c` AND `c > D_upper`. Definitions: DEF-cell, DEF-α, DEF-β, DEF-Pg. kind: table-row (each a cover of `[k_0,k_1]\times[u,v]` via the monotone reduction X:329-343).

| id | file:line | u | v | c (printed) | T-X line |
|---|---|---:|---:|---:|---|
| SK-43 | X:359 | 0 | .02 | 1.9532 | 13 |
| SK-44 | X:360 | .02 | .04 | 1.9244 | 14 |
| SK-45 | X:361 | .04 | .06 | 1.9078 | 15 |
| SK-46 | X:362 | .06 | .08 | 1.9011 | 16 |
| SK-47 | X:363 | .08 | .10 | 1.9030 | 17 |
| SK-48 | X:364 | .10 | .12 | 1.9132 | 18 |
| SK-49 | X:365 | .12 | .14 | 1.9326 | 19 |
| SK-50 | X:366 | .14 | .164 | 1.9628 | 20 |

Cell schedule: 8 `\mu`-cells covering `[0,0.164]`, a single `k`-cell `[k_0,k_1]`. Worst printed value SK-46, `1.9011`. Row SK-43 has `u=0`: `\alpha(k_1,0)=1` (X:165).

**SK-51** — X:428-433 (eq. 7.7, first line) + X:443-444
> `\partial_\alpha\log\mathcal P=\left(-1+k\alpha^{-k-1}\right)\left(\frac1\mu-\frac{k}{Z}\right)-\frac{k}{\alpha}+\frac1{2-\alpha}` … "Both quantities are strictly positive on (7.6); this is certified directly on a finite rational covering by the accompanying checker."
- range: DEF-box76. Definitions: DEF-dlog𝒫.
- kind: cover-over-range. Schedule: NOT stated in the note ("a finite rational covering"); T-X:22 says `P_alpha>0 and P_k>0 on 256 Arb boxes` (shape not stated). The inequality itself is fully stated, so we can choose our own covering.

**SK-52** — X:434-438 (eq. 7.7, second line) + X:443-444
> `\partial_k\log\mathcal P=\alpha^{-k}\log\alpha\left(\frac1\mu-\frac{k}{Z}\right)+\log\frac Z\alpha` … strictly positive on (7.6).
- same range, definitions, kind and schedule remark as SK-51.

**SK-53** — X:446-448
> "If `\alpha\le1.14`, the simpler estimate `\mathcal P\le P_{\rm g}<0.983<1` applies."
- definitions: DEF-𝒫, DEF-Pg, DEF-μ (`\mu=2-\alpha-\alpha^{-k}`). `\mathcal P\le P_{\rm g}` is analytic (X:280-286, eq. 5.4 with `H\le1`).
- kind: cover-over-range. **STATEMENT ONLY IN CODE (partly)**: the domain over which `P_{\rm g}<0.983` is asserted is not written — neither the `k`-range (presumably (6.1) / (7.6): `[2.14278736596, 2.371245799497]`) nor the `\mu`-range implied by `\alpha\le1.14` (presumably `\mu\le 2-1.14-1.14^{-k}`, using that `\mu(\alpha)` increases in `\alpha`, which is SK-61, and that `P_{\rm g}` increases in `\mu,k`, which is SK-42, giving the single point `P_{\rm g}(k_1,\,2-1.14-1.14^{-k_1})`). T-X:23 prints `alpha <= 1.14 implies P <= Pg <= [0.98233488638462772880109564687960970469415054067948157744124661771540177932131531808631363607558602561361613902339 +/- 5.80e-114] < 1`, without saying at which point. The number `0.983` and `0.983<1` are as printed.

**SK-54** — X:465-476 (eqs. 7.13-7.14)
> "Substitution into `\frac{F'}F=\partial_k\log\mathcal P+\partial_\alpha\log\mathcal P\,a_D'` and 384-bit interval evaluation on a `32\times32` rational covering of (7.6) proves `F'(k)>0.`"
- range: DEF-box76 (`k\in[2.14278736596,2.371245799497]`, `\alpha\in[1.14,1.19]`). Definitions: DEF-F', DEF-dlog𝒫, DEF-G, DEF-D.
- kind: cover-over-range. Schedule: `32\times32` rational covering (uniformity of the grid not stated; T-X:27 `F'(k)>0 on 1024 Arb boxes`). Implicit: the box evaluation replaces `a_D(k)` by the free variable `\alpha` in `a_D'=-G_k/G_a`, which requires SK-62 (unstated). See Ambiguities.

**SK-55** — X:484-487 (eq. 7.16, first line)
> `F(2.371245799496)<1`
- definitions: DEF-F, DEF-𝒫, DEF-aD, DEF-D (a_D depends on the exact `D`; must be propagated from SK-1).
- kind: transcendental-point. Margin: none in note. (T-X:25 `F(2.371245799496) = [0.9999999999993457078642099533782569 +/- 6.40e-35] < 1`.)

**SK-56** — X:488 (eq. 7.16, second line)
> `F(2.371245799497)>1`
- as SK-55. (T-X:26 `F(2.371245799497) = [1.0000000000002584736929006187453100 +/- 7.81e-35] > 1`.)

**SK-57** — X:527-528 (§8 item 6)
> "The `P\le1` cell bounds exceed `D` by at least `0.066`."
- kind: exact-rational given the table: `\min c - D_upper \ge 0.066`, i.e. `1.9011 - 1.834430475762661711090753635124786145 \ge 0.066` (SK-46 is the minimum printed entry).

**SK-58** — X:513-516 (§8 item 2)
> "all certified cells evaluate `\alpha` at lower cell endpoints strictly below this boundary" (the boundary is `\mu=\varepsilon(k)`, the double root of (3.4)).
- finite content: for each table `u\in\{0,.02,.04,.06,.08,.10,.12,.14\}`, `u<\varepsilon(k_1)` with `k_1=2.371245799497` (since `\alpha(k_1,u)` is evaluated). Largest: `0.14<\varepsilon(2.371245799497)`.
- kind: transcendental-point. Implied, not printed as an inequality.

**SK-59** — X:457-459 (eq. 7.12, first line)
> `G_a=-\frac{k}{D-a}-\frac{k a^{-k}}{a(D+a^{-k})}<0`
- range: not stated (read as `a\in[1.14,1.19]`, `k` in (7.6)). Definitions: DEF-G.
- kind: cover-over-range (sign evident when `a<D`, `a>0`; see analytic list).

**SK-60** — X:460-461 (eq. 7.12, second line)
> `G_k=\log(D-a)-\frac{a^{-k}\log a}{D+a^{-k}}<0`
- range: not stated (as SK-59). Holds termwise when `D-a<1` and `a>1`, i.e. on `a\in(D-1,D)\cap(1,\infty)`.
- kind: cover-over-range.

**SK-61** — no line in X; T-X:24 only
> T-X:24: `min k*alpha^(-k-1) = [1.240369393291869047745047810210557320210024996440029217514829686417124231023897093987064749386552681948419787906961 +/- 8.72e-115] > 1`
- This is the positivity of the factor `\left(-1+k\alpha^{-k-1}\right)` in (7.7) (X:431) on (7.6), equivalently `d\mu/d\alpha>0` for `\mu=2-\alpha-\alpha^{-k}`. **STATEMENT ONLY IN CODE**: not stated in the note at all; the range (presumably (7.6)) and where the min is taken are not given.
- kind: cover-over-range.

**SK-62** — no line in X (implied by X:416-422, X:472-476, X:494-505)
> Implied: `1.14\le a_D(k)\le1.19` for `k` in the range on which `F'(k)>0` is used, so that the (7.6) box covering in SK-54 contains `(k,a_D(k))`.
- kind: bracket. **NOT STATED** anywhere in the note or transcript; listed because SK-54 is only a statement about `F'` if it holds. (X:446-448 handles `\alpha\le1.14` separately; X:497-505 uses `\alpha<a_D(k)`.)

### II.3 Low-range assembly L (and paper §6.1)

**SK-63** — L:17-23, L:29-31
> Table rows: `\(1\le k\le2.14278736596\)` (L:21), `\(2.14278736596\le k\le2.371245799496\)` (L:22), `\(2.1\le k\le2.73249433298317\)` (L:23); "their exact closed union is `\boxed{1\le k\le2.73249433298317.}`"
- kind: exact-rational (interval union of three closed rational intervals).

**SK-64** — L:25-26
> "The first two intervals meet exactly. The third begins strictly before their meeting point and overlaps both of them."
- kind: exact-rational: `2.14278736596 = 2.14278736596`; `2.1<2.14278736596`; `2.1<2.14278736596` and `2.73249433298317>2.14278736596` (overlap with interval 1); `2.1<2.371245799496<2.73249433298317` (overlap with interval 2).

**SK-65** — L:33-36
> "the high-`k` checker directly certifies `F(2.73249433298317)>D`, and its counterexample projection is the strict inequality `k>2.73249433298317`."
- definition: the high-k `F` of I.4 (HK:353, HK:74-107), NOT DEF-F of X. Same statement appears at HK:399 (eq. 5.6).
- kind: transcendental-point. Belongs to the high-k family; listed because L states it.

**SK-66** — restatements to check verbatim against their sources (string identity, not new decisions)
- L:42 `2.14278736596<\kappa_{\rm MD}<2.142787365965` = SK-3/SK-2.
- L:44 `2.371245799496<\kappa_{\rm SC}<2.371245799497` = SK-40.
- L:62-64 `1.834430475762661711090753635124786142 <D< 1.834430475762661711090753635124786145` = SK-1.
- P:567 (eq. 6.1) `𝐽𝑘 > 𝐷 (1 ≤ 𝑘 ≤ 𝜅SC), 2.371245799496 < 𝜅SC < 2.371245799497.` = SK-40 (+ the X theorem).
- kind: identity (textual).

**SK-67 … SK-75** — L:74-96, frozen SHA-256 hashes (integrity, non-mathematical). kind: identity (sha256 of the named file in the folder). Decidable by hashing; no file needs to be read.

| id | file:line | sha256 | file |
|---|---|---|---|
| SK-67 | L:77 | `9c17b673d6e3092197890b56e4b34687ba96cf665daa0ae60f67944aa7c36949` | `interval_cert.py` |
| SK-68 | L:78 | `032c373851b14628f62dc99855a610255ed73eaecd18f710c3f1dffbd83ecd19` | `certify_clean_small_k.py` |
| SK-69 | L:79 | `e497e9eb3e68d63e99f28d1295513c133ccce1f4af799d7b322abb658cd5a5e4` | `certify_clean_small_k_extended.py` |
| SK-70 | L:80 | `5b625a0cb07f55bb9b0246634c510eff3861b00aa3811cc0e45a085945065b03` | `certify_clean_highk_split.py` |
| SK-71 | L:86 | `0d9f0f1b7438937a40cdac193b68109f15347ce883900a0b29dd80fe6bbd83ff` | `interval_cert.PASS.txt` |
| SK-72 | L:87 | `8e5bdca4392f0646c01e657cad5ddb0713babadfa7e6a0190c4a969da13da247` | `certify_clean_small_k.PASS.txt` |
| SK-73 | L:88 | `62ccc68658e3f3229bb2af058c33f9f416268955aebe1613aaec5a536e63fcc5` | `certify_clean_small_k_extended.PASS.txt` |
| SK-74 | L:89 | `e0ec4b045caea6b413996a6681107e634b453c48844b152dbef92fec13bdff7f` | `certify_clean_highk_split.PASS.txt` |
| SK-75 | L:95 | `c33d8682938bb56ac761661fb60a4b6c0d93fbc07846b51e9508cd5a7e157704` | `certify_clean_low_range_assembly.py` |

(T-G:6-7 and T-X:6-7 repeat SK-67, SK-68, SK-69 as "Source SHA-256" / "Logical D dependency SHA-256".)

**SK-76** — L:98
> "The manifest additionally freezes the hashes of the four analytic notes."
- **STATEMENT ONLY IN CODE**: the four note hashes are not printed in L (and which four notes is not named; presumably G, X, HK and one more). Not evaluable from the notes.

**SK-77** — L:122-126
> "`clean_highk_domain_split.md` says that its finite claims are checked with 256-bit Arb arithmetic, while the current frozen checker sets `ctx.prec = 384`."
- **STATEMENT ONLY IN CODE**: a claim about the content of `certify_clean_highk_split.py` (not opened, per instructions). The first half (what HK says) is checkable by reading HK. kind: identity (textual).

---

## Part III — Definitions needed to evaluate the SEQ items

- **DEF-r\*** (S:15-16; P:220-226, eqs. 2.8-2.9): `r_*=-\log q_*` with `q_*` as in DEF-D; `T=\tanh(r_*/2)`; S says `r_*` is "the unique admissible solution of the scalar system in `constant_system.md`" (that file not read here).
- **DEF-a,T,A,p** (S:10-11, eq. 1.1): `a=2T^2-1`, `0<T<1`, `A=\nu_*(\{-1\})`, `p=1-A`. The paper defines the same constant as `A_*=\mathrm A(r_*)`, `\mathrm A(r)=\frac{\log 2+2\log\cosh(r/2)}{r}` (P:219-226); P:1048 `p_*=1-A_*`.
- Paper digits (P:264-268, eq. 2.14; for cross-reference only, not inventoried as SEQ items): `r_* = 3.6606599224103889297925119199297050125…`, `T_* = 0.9498583458234703184834980254403197903…`, `A_* = 0.8245217292525203792852391829880183342…`, `a_* = 0.8044617542609986668416401078686675488…`.
- **DEF-ω, ν\*, ρ** (S:108-135, eqs. 2.1-2.3): `d\omega(x)=\frac{\mathbf 1_{(a,1)}(x)\,dx}{\pi\sqrt{(1-x)(x-a)}}`; `d\nu_*=A\,d\delta_{-1}+\left(1-\frac{2AT}{x+1}\right)d\omega`; `d\rho=\frac{1-\frac{2AT}{x+1}}{p\pi\sqrt{(1-x)(x-a)}}\mathbf 1_{(a,1)}dx`. `K=[a,1]`.
- **DEF-u** (S:152-153, eq. 2.5): `u(x)=V_{\nu_*}(x)=\int_{-1}^1\log|x-t|\,d\nu_*(t)`.
- **DEF-αβ\*** (S:166-168, eq. 2.7): `\{u<0\}=(\alpha,\beta)`. Paper form (P:251-260): `X_q(u)=1-H(q)(u+2+u^{-1})`, `\alpha_*=X_{q_*}(u_-(q_*))`, `\beta_*=X_{q_*}(u_+(q_*))`. (The paper's orientation is the one with atom at `-1`, as in S:5-6.)
- **DEF-u'** (S:185-189, eq. 2.9): for `x<a`, `x\ne-1`: `u'(x)=-\frac{1}{\sqrt{(a-x)(1-x)}}\left(1-\frac{2AT}{x+1}\right)`.
- **DEF-x(θ)** (S:209-212, eq. 3.1): `x(\theta)=T^2-(1-T^2)\cos\theta`, `0\le\theta\le\pi`.
- **DEF-Fρ** (S:234-241, eq. 3.4): `F_\rho(x(\theta))=\frac{\theta-2A\arctan(\tan(\theta/2)/T)}{\pi p}`.
- **DEF-m,k,δ** (S:29-35, eq. 1.3; P:1083-1086, eq. 8.5): for integer `n\ge44`, `m_n=\lceil nA+\sqrt n\rceil`, `k_n=n-m_n`, `\delta_n=\frac{m_n}{n}-A`.
- **DEF-θ,r,f** (S:38-65, eqs. 1.4-1.6; P:1088-1101, eqs. 8.6-8.8): `\theta_{j,n}\in(0,\pi)` unique with `\theta_{j,n}-2A\arctan\!\left(\frac{\tan(\theta_{j,n}/2)}{T}\right)=\pi p\,\frac{j-\tfrac12}{k_n}`, `1\le j\le k_n`; `r_{j,n}=T^2-(1-T^2)\cos\theta_{j,n}`; `f_n(X)=(X+1)^{m_n}\prod_{j=1}^{k_n}(X-r_{j,n})`.
- **DEF-E** (S:75-77; P:13): `E_n=\{x\in\mathbb R:|f_n(x)|<1\}`; paper `\mu(f)=|E_f|`.
- **DEF-c_st** (S:478, eq. 7.3): `c_{\rm st}=\frac{\log(1+a)}{4p}`.

## Part IV — SEQ items (explicit sequence; S and P §8)

**SEQ-1** — S:20 (eq. 1.2, first line)
> `0.80446175426098<a<0.80446175426102`
- definitions: DEF-a,T,A,p; DEF-r\*.
- kind: transcendental-point (enclosure). S:26-27: "useful only for the elementary integer check below. The definitions, not these decimals, specify the sequence."

**SEQ-2** — S:21 (eq. 1.2, second line)
> `0.82452172925251<A<0.82452172925253`
- as SEQ-1.

**SEQ-3** — S:81 (eq. 1.7); same digits at P:18
> `D=1.834430475762661711090753635124786143\ldots`
- kind: transcendental-point (digit-prefix claim: `D\in[1.834430475762661711090753635124786143,\ 1.834430475762661711090753635124786144)`, 36 decimals). NOT decidable from SK-1's enclosure `(…142, …145)`; needs a tighter enclosure. See Ambiguities.

**SEQ-4** — S:138 ("The candidate satisfies `A<T`."), used at S:141-143 (eq. 2.4), S:248-250 (eq. 3.5), P:1071-1072 (eq. 8.4)
> `A<T`, hence `1-\frac{2AT}{x+1}\ge1-\frac AT>0` on `[a,1]`.
- kind: transcendental-point (`A_*<T_*`; with SEQ-1, `T=\sqrt{(1+a)/2}`).

**SEQ-5** — S:176 (eq. 2.8, first line)
> `-1.80810736811495<\alpha<-1.80810736811490`
- definitions: DEF-αβ\*.
- kind: transcendental-point (enclosure).

**SEQ-6** — S:177 (eq. 2.8, second line)
> `0.02632310764771<\beta<0.02632310764776`
- as SEQ-5.

**SEQ-7** — S:167-168 (eq. 2.7)
> `\beta-\alpha=D`
- kind: identity at a point (from the scalar system; P:260 eq. 2.13 `\beta_*-\alpha_*=D`). Finite consistency check available: the SEQ-5/SEQ-6 enclosures must give `\beta-\alpha\in(0.02632310764771+1.80810736811490,\ 0.02632310764776+1.80810736811495)` containing the SK-1 enclosure of `D`.

**SEQ-8** — S:182-192
> "Both are simple. Indeed, for `x<a`, `x\ne-1`, [DEF-u'] and substitution of (2.8) makes the two factors nonzero."
- finite content: at every `x` in the SEQ-5 enclosure and every `x` in the SEQ-6 enclosure, `(a-x)(1-x)>0` (finite, nonzero first factor) and `1-\frac{2AT}{x+1}\ne0`.
- kind: cover-over-range (two short intervals). Margin: none reported.

**SEQ-9** — S:215
> "`x(0)=a`, `x(\pi)=1`"
- definition: DEF-x(θ), DEF-a,T,A,p.
- kind: identity.

**SEQ-10** — S:244-245
> "At the endpoints, the numerator in (3.4) has values `0` and `\pi(1-A)=\pi p`."
- definition: DEF-Fρ numerator at `\theta=0` and `\theta\to\pi` (`\arctan(+\infty)=\pi/2`).
- kind: identity.

**SEQ-11** — S:289-290 (eq. 4.3, first line)
> `43p-\sqrt{43}<0.9882<1`
- definitions: `p=1-A`, SEQ-2.
- kind: transcendental-point (algebraic in `A`; decidable from SEQ-2). Plus exact-rational `0.9882<1`.

**SEQ-12** — S:291 (eq. 4.3, second line)
> `44p-\sqrt{44}>1.0877>1`
- as SEQ-11. Plus exact-rational `1.0877>1`.

**SEQ-13** — S:298-300 (eq. 4.4, first inequality)
> `p-\frac1{2\sqrt n}>0.1754-\frac1{2\sqrt{44}}` (for `n\ge44`), whose finite core is `p>0.1754`.
- kind: transcendental-point (`p>0.1754`, from SEQ-2). The `n`-dependence is analytic (`1/(2\sqrt n)\le1/(2\sqrt{44})`).

**SEQ-14** — S:299 (eq. 4.4, second inequality)
> `0.1754-\frac1{2\sqrt{44}}>0`
- kind: exact-rational (algebraic; equivalent to `4\cdot44\cdot0.1754^2>1`).

**SEQ-15** — S:305
> "its value at `1` is negative" (value of `x\mapsto px-\sqrt x` at `x=1`: `p-1<0`)
- kind: transcendental-point (from `A>0`, SEQ-2).

**SEQ-16** — S:306-307
> "`k_n\le0` for `1\le n\le42`"
- 42 finite checks: for each integer `n\in[1,42]`, `\lceil nA+\sqrt n\rceil\ge n` (DEF-m,k,δ applied outside its stated domain `n\ge44`).
- kind: table-row ×42 (one item; decidable from SEQ-2 per `n` provided `nA+\sqrt n` is not within the enclosure width of an integer). The note derives it analytically from SEQ-11, SEQ-15 and convexity.

**SEQ-17** — S:307-308
> "at `n=43` the formula gives `m_{43}=43`, `k_{43}=0`."
- kind: exact-rational given `A`'s enclosure: `42<43A+\sqrt{43}\le43`.

**SEQ-18** — S:306 with S:291 (base case of "`k_n\ge1` for every `n\ge44`")
> `k_{44}\ge1`, i.e. `\lceil 44A+\sqrt{44}\rceil\le43`, equivalently `44p-\sqrt{44}\ge1` (S:282, eq. 4.2).
- kind: transcendental-point (base case; the all-`n\ge44` claim is analytic). Overlaps SEQ-12.

**SEQ-19** — S:353-356
> `\sup_{s\in[-1,1]}\int_{-2}^{2}|\log|x-s||\,dx\le\int_{-3}^{3}|\log|y||\,dy=6\log3-2`
- kind: identity for `\int_{-3}^{3}|\log|y||\,dy=6\log3-2` (closed-form integral); the `\sup\le` part is analytic (substitution, `[-2-s,2-s]\subset[-3,3]`).

**SEQ-20** — S:350-359 (implied)
> "For `1/2\le h\le2`, use [SEQ-19] for each of the two logarithms. This also gives (5.3)."
- implied finite claim: `2(6\log3-2)\le 8h\log\frac{4e}{h}` for all `h\in[1/2,2]` (with S:361 monotonicity, equivalent to `2(6\log3-2)\le 4\log(8e)`).
- kind: cover-over-range (or transcendental-point at `h=1/2`). Not printed as an inequality.

**SEQ-21** — S:402 (eq. 6.3) and S:478 (eq. 7.3); P:1158 (eq. 8.14)
> `\frac{\delta_n}{p}\log(1+a)>0`; `c_{\rm st}=\frac{\log(1+a)}{4p}>0`
- finite core: `a>0` (so `\log(1+a)>0`) and `p>0`.
- kind: transcendental-point (from SEQ-1, SEQ-2).

Paper §8 (P:1044-1191) contains no finite numeric claim beyond these: (8.4) = SEQ-4; (8.5)-(8.8) = DEF-m,k,δ / DEF-θ,r,f; "For every integer `n\ge44`" (P:1083) relies on SEQ-11, SEQ-12; the rest is analytic (below).

---

## Part V — Analytic statements (READ, not decided), one line each

### G (clean_small_k_global.md)
- G:38-42 (1.4) `|\{W<0\}|\ge\mathcal J_k` — cited "local tangent-radius lemma" (external).
- G:144-153 (2.1) `W(x)<0` on `(0,1)` by Jensen and `d_i\le2`.
- G:155-159 (2.2) `W(-r)<0` for `0<r<\rho(k)`.
- G:162-167 (2.3) `M_k\ge1+\rho(k)`.
- G:170-173 existence/uniqueness of `\rho(k)`; `\rho` strictly increasing in `k`.
- G:189-209 (3.2)-(3.3) separator `b` with `W(b)\ge0` forces `b\ge1`.
- G:211-225 (3.4)-(3.5) `\bar y\le2-b-b^{-k}`, maximum at `b=k^{1/(k+1)}`, `0\le\bar y\le\varepsilon(k)`.
- G:231-238 (3.6) formulas for `g'`, `\varepsilon'`; `\varepsilon` strictly increasing for `k>1`.
- G:249-274 (4.2)-(4.3) pair-energy concavity bound.
- G:278-283 (4.4) `\sum q_i\log d_i\le\log(2-\bar y)`.
- G:285-291 (4.5) exact identity `\sum_iq_i^2\log R_i=-k\sum_iq_i\log d_i-2\sum_{i<j}q_iq_j\log|d_i-d_j|` (symbolic consequence of (1.3)).
- G:294-301 (4.6).
- G:303-316 (4.7)-(4.8) derivative `\frac{k}{2-y}-\frac{t}{y}`, positive second derivative, minimiser `y_0=2t/(k+t)`.
- G:318-333 (4.9)-(4.10) definition of `y_*`, `\Psi_k(t)`.
- G:335-347 (4.11) weighted AM-GM.
- G:349-356 (4.12) `t=0` case `R_1=d_1^{-k}\ge2^{-k}`; limit of (4.11).
- G:367-382 `0<\tau(k)<1` on the range, from SK-8, SK-9 and monotonicity of `\varepsilon` (monotonicity of `\tau` used implicitly).
- G:386-393 (5.3) closed form of `\Phi_0`.
- G:395-410 (5.4)-(5.5) derivative and its `t`-monotonicity, value `h(k)` at `t=1`.
- G:416-422 (5.6) `h'(k)=\log\frac{k+1}{2k}\le0` (`k\ge1`), hence `\partial_t\Phi_0<0`.
- G:426-446 (5.7)-(5.9) second branch `\Phi_1`, sign function `G_k(t)`.
- G:448-449 the two branch formulas and first derivatives agree at `\tau(k)`; `G_k(\tau(k))<0`.
- G:451-463 (5.10)-(5.11) `G_k'(t)=1/t-1>0`, `G_k(1)=-\log P(k)`.
- G:465-484 (5.12)-(5.13) `P` strictly increasing for `k>1`.
- G:486-489 unique zero `t(k)\in(\tau(k),1)`, unique global minimiser.
- G:491-512 (5.14)-(5.16) `\sum_iR_i\ge s(k)`.
- G:515-517 limits as `k\downarrow1`: `P\downarrow0`, `t\downarrow0`, `s\to1/2`.
- G:519-540 (5.17)-(5.19) `s` strictly decreasing.
- G:542 envelope (1.10) from (2.3) and (5.16).
- G:546-552 (6.1) cell reduction from monotonicity.
- G:603-611 (6.3) implicit-differentiation formulas.
- G:621-625 existence/uniqueness of `\kappa_{\rm MD}` and (1.14) from SK-12…SK-37.
- G:136, G:647-654 strictness for finite configurations (`N\ge2`: `\sum R_i>\sum (q_i^2/Q)R_i`).
- G:638-676 §7 boundary audit items 1-8 (k=1, one atom, many atoms, d∈{1,2}, tangency, t↑1, strict sublevels, scope).

### X (clean_small_k_extended.md)
- X:67-96 §2 audit of G ("No defect was found").
- X:107-121 (3.2)-(3.3) `b^k(2-\mu-b)\ge1`.
- X:133-139 (3.5) `b\ge\alpha`, `W<0` on `(0,\alpha)`.
- X:148-153 (3.7) `W(-r)<0` on `(0,\beta)`.
- X:155-160 (3.8) `M_k\ge\alpha(k,\mu)+\beta(k,\mu)`.
- X:163-165 monotonicity: `\alpha` increases in `\mu`, decreases in `k`; `\beta` increases in both.
- X:169-172 (4.1) cap `0\le y_i<2-b\le2-\alpha=H`.
- X:176-181 (4.2) `|u-v|\le u+v-\frac{2uv}{H}` for `0\le u,v\le H` (polynomial; exactly decidable if wanted).
- X:184-194 (4.3) sharp Gini bound.
- X:195-199 (4.4) identity `H-\mu=2-\alpha-\mu=\alpha^{-k}` (algebra from (3.4)).
- X:204-208 (4.5) second form of `C`.
- X:213-233 (4.6)-(4.8).
- X:235-247 (4.9) and its `t=0` limit `(2-\mu)^{-k}`.
- X:258-273 (5.2)-(5.3) critical point `\theta e^{1-\theta}=P`, value `C/(e\theta)`.
- X:275-278 extension to `P=0,1`; `P>1` infimum zero.
- X:280-307 (5.4)-(5.6) `\theta\le P`, `H\le1`, `C\le2\mu(1-\mu)`, the `P_{\rm g}` bound.
- X:329-343 (6.3) monotone cell reduction.
- X:374-392 (7.1)-(7.2) `\alpha`-parametrisation (algebra).
- X:394-395 `\alpha+\beta(k,\mu(\alpha))` strictly increasing in `\alpha` (stated, follows from X:163-165).
- X:402-406 (7.4) elimination `\beta=D-a_D` (algebra).
- X:423-441 (7.7) derivative formulas themselves (algebra; their positivity is SK-51, SK-52).
- X:451-464 (7.11)-(7.12) formulas for `G_a`, `G_k`; `a_D'=-G_k/G_a<0`.
- X:466-471 (7.13) chain rule.
- X:492 (1.5) and uniqueness from (7.14), (7.16).
- X:494-506 (7.17) final case split.
- X:510-555 §8 boundary/strictness/failure/equality audit items 1-8.

### L (clean_low_range_assembly.md)
- L:5-13, L:38-47, L:115-129 packaging statements (no lemma added; only rational subintervals used; evidence audit).
- L:55-59 logical dependency: X's rectangle starts at `k=2.14278736596`; below it, G.

### S (explicit_sequence.md) and P §8
- S:69-73 items 1-3: `f_n` monic, degree `n`, roots in `[-1,1]` (also S:311-314; P:1105).
- S:74-83 (1.7) `|E_n|\to D`.
- S:84-89 (1.8) `||E_n|-D|=O(\log n/\sqrt n)` (P:1107-1110 Theorem 8.1, eq. 8.9).
- S:90-99 (1.9) `|E_n\cap K|\le\frac{8(1-a)p}{\log(1+a)}\frac{\log(4en/(1-a))}{\sqrt n}` for all `n\ge44` (per-`n` instances could be spot-checked, not a finite claim as stated).
- S:115-122 (2.2) one-cut root probability `\nu_*` (from constant_system.md).
- S:124-147 (2.3)-(2.4) normalisation, positivity of the density.
- S:157-162 (2.6) `u=0` on `K`.
- S:166-169 (2.7) `\{u<0\}=(\alpha,\beta)`.
- S:182-183 no other zeros off `K` except `\alpha,\beta`.
- S:185-189 (2.9) formula for `u'`.
- S:194-199 (2.10) `V_\rho=-\frac Ap\log(x+1)` on `K`.
- S:215-218 (3.2) `d\omega(x(\theta))=d\theta/\pi`.
- S:222-229 (3.3) `\int_0^\theta\frac{2T\,d\phi}{x(\phi)+1}=2\arctan(\tan(\theta/2)/T)` (closed-form integral; symbolically checkable).
- S:232-241 (3.4) CDF of `\rho` (P:1063-1066, eq. 8.3).
- S:253-260 existence/uniqueness in (1.4); (3.6) `r_{j,n}=F_\rho^{-1}((j-\frac12)/k_n)`.
- S:263-266 bisection procedure (method statement).
- S:272-276 (4.1) `\frac1{\sqrt n}\le\delta_n<\frac1{\sqrt n}+\frac1n` (P:1114-1115, eq. 8.10).
- S:279-283 (4.2) positivity of continuous root count iff `n(1-A)-\sqrt n\ge1`.
- S:296-300 `np-\sqrt n` strictly increasing for `n\ge44`.
- S:303-306 shape of `x\mapsto px-\sqrt x` (minimum at `1/(4p^2)`), max on `[1,43]` at an endpoint.
- S:306-309 `k_n\ge1` for all `n\ge44`; 44 is the least degree.
- S:311-314 roots strictly in `(a,1)`; monic of degree `n`.
- S:326-335 (5.2) `W_1(\rho_k,\rho)\le\frac{1-a}k` (P:1120-1121, eq. 8.11).
- S:337-359 (5.3) kernel estimate `\int_{-2}^2|\log|x-s|-\log|x-t||dx\le8h\log\frac{4e}h` (P:1124-1130, eq. 8.12); the `0<h<1/2` case is argued in words only (S:347-350).
- S:361-363 `h\mapsto h\log(4e/h)` increasing and concave on `[0,2]`.
- S:365-370 (5.4) `L^1` bound (P:1132-1136, eq. 8.13).
- S:375-381 (6.1) empirical root probability `\nu_n`.
- S:384-405 (6.2)-(6.3) `\widehat\nu_n` and the plateau lift (P:1153-1158, eq. 8.14).
- S:410-427 (6.4)-(6.5) (P:1161-1165, eq. 8.15).
- S:429-442 (6.6) Markov bound and (1.9) (P:1167-1170, eq. 8.16).
- S:444-450 microscopic wells.
- S:457-467 (7.1)-(7.2).
- S:473-533 one-cut level stability lemma (7.3)-(7.4): `\delta_0`, `C_{\rm st}` asserted "effectively computable" but never given numerically.
- S:535-549 (7.5).
- S:552-572 (7.6) rate, "for all sufficiently large `n`" (unspecified threshold and `C_{\rm st}`).
- S:574-576 no hidden order of limits.
- S:580-590 (8.1) `V_{\nu_n}=\frac1n\log|f_n|`; strict vs non-strict levels have equal measure.
- S:592-601 (8.2) reflected sequence.
- S:603-615 dependency summary.
- P:1173-1181 exterior-crossing displacement and second Markov estimate; P:1185-1191 `\inf\mu=D` assuming Theorem 7.1.

---

## Part VI — Ambiguities and gaps (literal, no correctness judgement)

1. **SEQ-3 / P:18**: `D` is printed as `1.834430475762661711090753635124786143…` (36 decimals). The only printed enclosure (SK-1, P:209) is `(…786142, …786145)`, which does not decide the 36th decimal. Deciding SEQ-3 needs a tighter enclosure of `D` than any printed. (SK-39's 35-decimal prefix is decidable from SK-1.)
2. **X numbering**: equations jump from (7.7) (X:440) to (7.11) (X:453); no (7.8)-(7.10) exist in the file.
3. **SK-51/SK-52**: covering schedule not in the note ("a finite rational covering"); T-X:22 says 256 Arb boxes, shape unstated.
4. **SK-53**: domain of `P_{\rm g}<0.983` unstated (STATEMENT ONLY IN CODE, partly); my reading (point `P_{\rm g}(k_1,2-1.14-1.14^{-k_1})`) is an interpretation.
5. **SK-54 / SK-62**: the `32\times32` covering is of the `(k,\alpha)` box (7.6), but `F'` is a function of `k` alone; the note never states `a_D(k)\in[1.14,1.19]`, nor how `a_D'` is bounded on a box (presumably with `\alpha` in place of `a_D(k)`).
6. **D inside definitions**: `a_D`, `F`, `G` (X) and the cell comparisons all use the exact `D`; the note does not say how the enclosure is propagated (both endpoints, or interval).
7. **SK-42**: "the stated rectangle" — the `\mu`-range for (6.4) is not written; transcript evaluates only at "the upper corner". Note also `1/\mu` is unbounded at `\mu=0` (positive, so harmless for the sign).
8. **SK-59/SK-60**: ranges for `G_a<0`, `G_k<0` not stated.
9. **SK-61**: `min k\alpha^{-k-1}>1` appears only in the transcript (STATEMENT ONLY IN CODE).
10. **SK-11**: `P(2.142787365965)<1` is asserted ("The endpoint certificate gives …") but no line of T-G prints it (only `epsilon` and `tau`).
11. **SK-37**: "on the full rational interval" — apparently one ball, no subdivision stated.
12. **Seams**: X proves through `2.371245799497` for the `P\le1` table (X:318, X:355) while L uses `2.371245799496` (L:22); G's table stops at `2.14278736596` and the interval `[2.14278736596, \kappa_{\rm MD}]` is covered by monotonicity (G:623-625) rather than by a cell.
13. **SK-58**: "strictly below this boundary" is not printed as an inequality; implied `0.14<\varepsilon(2.371245799497)`.
14. **SEQ-16**: the `n\le43` checks apply (1.3) outside its declared domain `n\ge44`; the definition is still well-formed.
15. **SEQ-20**: the `1/2\le h\le2` case of (5.3) leaves the final comparison implicit.
16. **S rate constants**: (1.8), (7.4), (7.6) use `C_{\rm st}`, `\delta_0` and "sufficiently large `n`", never instantiated — not finite-decidable as stated.
17. **A's definition**: S defines `A=\nu_*(\{-1\})` with `r_*` from `constant_system.md` (not read); the paper defines `A_*=\mathrm A(r_*)`. I used the paper's definition (P:219-226).
18. **SK-76/SK-77**: the four analytic-note hashes are not printed; the `ctx.prec = 384` claim is about code content.
