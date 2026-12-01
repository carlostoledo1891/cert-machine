# Inventory of finite claims: Budala high-k notes (Erdős #1038)

Pre-registration transcription. Read-only. Nothing was run; no `.py` file was opened.

Folder `F` = `/Users/carlostoledo/Projects/erdos1038-scout/budala-release/x/erdos_1038_public_verification_v1.0.0/`

- `S` = `F/clean_highk_domain_split.md` (1001 lines)
- `A` = `F/clean_highk_adversarial_audit.md` (247 lines)
- `P` = `F/certify_clean_highk_split.PASS.txt` (17 lines), the transcript that S cites at S:65-67 (S names `certify_clean_highk_split.py`; its PASS.txt is the matching text transcript)
- `I` = `F/interval_cert.PASS.txt`. S does not cite it, but P:7 names `interval_cert.py` as the "Logical D dependency". It is read only to find a value for D.
- `B` = `/Users/carlostoledo/Projects/erdos1038-scout/txt/budala-preprint.txt`. Read only for the definitions of D and M_k, which S and A use without defining.
- A:11 cites the reproducer `check_highk_surrogates.py`. **That file is not in F**: `ls` finds no match, and only A mentions it.

Line numbers are `cat -n` numbering. Statements are verbatim, with LaTeX kept as printed.

---

## 0. Definitions (needed to evaluate the items)

| id | where | definition (verbatim) |
|---|---|---|
| DEF-D | B:18; B:209; I:24 | B:18 `inf μ(f) = D = 1.834430475762661711090753635124786143 …`; B:209 `1.834430475762661711090753635124786142 < D < 1.834430475762661711090753635124786145`; I:24 `length [1.834430475762661711090753635124786142, 1.834430475762661711090753635124786145]` |
| DEF-Dup | S:326, S:358 | "the certified upper endpoint for \(D\)" / "\(D_{\rm upper}\)". **No value is printed in S.** The likely value is the upper end at I:24 / B:209, `1.834430475762661711090753635124786145`, but S does not say so. |
| DEF-W | S:16-18 | `W(x)=k\log|x|+\sum_{i=1}^Nq_i\log|x-d_i|, \qquad k\ge1,\quad q_i>0,\quad\sum_iq_i=1` |
| DEF-d | S:22 | `1\le d_1<\cdots<d_N=2` |
| DEF-Mk | B:428 (not defined in S or A) | "Let 𝑀𝑘 be the width of the strict component of {𝑊 < 0} containing 0." |
| DEF-J | S:9 (also A:6) | `\mathcal J_k=M_k+2\sum_{i=1}^N R_i\ge D` |
| DEF-HR | S:30-31 | `H_i=k\log d_i+\sum_{j\ne i}q_j\log|d_i-d_j|, \qquad R_i=e^{-H_i/q_i}` |
| DEF-yVSpw | S:38-43 | `y_i=2-d_i, y=\sum_iq_i y_i, V=\sum_iq_i(y_i-y)^2, S=\sum_iq_i^2, p=\max_iq_i, w=q_N` |
| DEF-m | S:74 | `m=2-y=\sum_iq_i d_i` |
| DEF-a | S:88-91 | `x^k(m-x)=1` "has a first positive root \(a_k(y)\in[1,b]\)" (b is a separator point in \((0,d_1)\) with \(W(b)\ge0\), S:77-78) |
| DEF-r | S:98-101 | "\(r_k(y)\) is the unique root of" `r^k(m+r)=1` |
| DEF-mk | S:107 | `M_k\ge m_k(y):=a_k(y)+r_k(y)` |
| DEF-eps | S:114-115 | `\varepsilon(k):= 2-(k+1)k^{-k/(k+1)}` |
| DEF-rho | S:130 | `\rho(k)^k(2+\rho(k))=1` (with `r_k(0)=\rho(k)`, S:129) |
| DEF-c0 | S:144-146 | `c_0(k)= \frac1{k-1}+ \frac{\rho(k)}{k(2+\rho(k))+\rho(k)}` |
| DEF-YD | S:160 | `m_k(Y_D(k))=D` "whenever it exists" (S:157) |
| DEF-Fw | S:231 | "\(F(w)\) denotes the exponent in (3.3)", where (3.3) at S:200-203 is `R_N\ge \exp\!\left[ \frac{-k\log2+(1-w)\log((1-w)/y)}{w} \right]` |
| DEF-z | S:210-214 | `z=1-w`; critical equation `z e^{-z}=\frac{2^k y}{e},\qquad 0<z\le1` |
| DEF-x | S:240 | `x=2^ky=z e^{1-z}`, `x\in[0,1]` |
| DEF-B01 | S:278-279 | `B_0(k)=1+\rho(k)+2^{1-k}`, `B_1(k)=1+\rho(k)+c_0(k)2^{-k}+\frac{2^{1-k}}e` |
| DEF-ell | S:295-297 | `\ell_0(k)=3^{-1/k}`, `u_1(k)=(2+\ell_0(k))^{-1/k}`, `\ell_2(k)=(2+u_1(k))^{-1/k}` |
| DEF-Fk | S:353 | `F(k)=m_k(2^{-k})` |
| DEF-mu | S:371-372 | `\mu(k)=2-2^{-k}`, `\mu'(k)=(\log2)2^{-k}` |
| DEF-T | S:497 | `T(k,y)=\frac{D-m_k(y)}2` |
| DEF-PD | S:505-506 | `P_D(k,y):= \frac{k\log2}{\log(1/T(k,y))}` |
| DEF-H | S:554 | `H=2-a` (with `a=a_k(y)`, S:551) |
| DEF-C | S:607-612 | `C(A,y)= \frac{y/A-\log(1+y/A)}{y^2}` for `y>0`; `\frac1{2A^2}` for `y=0`; `A>0` |
| DEF-aV | S:644-647 | "\(a_k(y,V)\) be the first zero of" `k\log x+\log(m-x)-C(m-x,y)V` |
| DEF-rV | S:650-653 | "\(r_k(y,V)\) be the zero of" `k\log r+\log(m+r)-C(m+r,y)V` |
| DEF-VD | S:669-670 | "an explicit upper boundary \(V<V_D(k,y)\), defined by equality in (7.9)", where (7.9) at S:666 is `a_k(y,V)+r_k(y,V)<D` |
| DEF-E | S:741-743 | `E= -k\log(2-y)+kC(2-y,y)V -\frac{1-S}{2}\log\frac{2V}{1-S}` |
| DEF-Hcap | S:766-769 | `A=\frac{p^2}{S}, n_A=\left\lfloor\frac1A\right\rfloor, r_A=1-n_AA, H_{\rm cap}(A)=-n_AA\log A-r_A\log r_A`, "with \(0\log0=0\)" (S:773) |
| DEF-WD | S:838-845 | "\(W_D\) is the unique solution of" `\frac{-k\log2+(1-w)\log((1-w)/y)}w =\log T(k,y)` "whenever that solution lies in \(0<w\le1-y\)" |
| DEF-G | S:859 | `G=\prod_i d_i^{q_i}` |
| DEF-Delta | S:881-882 | `\Delta_i=d_{i+1}-d_i=y_i-y_{i+1}>0,\qquad Q_i=\sum_{j\le i}q_j` |
| DEF-theta | S:896-897 | `\theta_i=\frac{q_i}{q_i+q_{i+1}},\qquad h(\theta)=-\theta\log\theta-(1-\theta)\log(1-\theta)` |
| DEF-A-E | A:17-19 | `E=k\sum_iq_i\log d_i+ 2\sum_{i<j}q_iq_j\log(d_j-d_i),\qquad S=\sum_iq_i^2,\qquad w_i={q_i^2\over S}` (**not the same E as DEF-E: the sign and the terms differ**) |
| DEF-A-C | A:23 | `C=\exp\left(-{E\over S}-\sum_iw_i\log w_i\right)` |
| DEF-A-cfgA | A:31-40 | `N=100`, `q_i=1/100`, `k=4.72627722`, `p_i=(i-\tfrac12)/100`, `d_i=a+(2-a)F^{-1}_{\alpha,\beta}(p_i)`, `a=1.71072960,\qquad \alpha=1.31186053,\qquad \beta=0.49916211`, "where \(F^{-1}_{\alpha,\beta}\) is the beta-distribution quantile" |
| DEF-A-sec2 | A:92-98 | `m=\sum_iq_i\log d_i,\quad R_0=e^{-m/k},\quad T=k^2+S`, `\widetilde E=2km+ 2\sum_{i<j}q_iq_j\log(d_j-d_i)`, `\widehat w=(k^2,q_1^2,\ldots,q_N^2)/T` |
| DEF-A-AB | A:102, A:106 | `A:=\exp\{H(\widehat w)-\widetilde E/T\}`; `{\cal J}_k\ge B:=M_k-2R_0+2A` |
| DEF-A-cfgB | A:115-124 | `k=5.75584`, `N=10`, `d_N=2`, `d=(1.7013568256,1.7587318380,1.8050339880,1.8446293245, 1.8791453491,1.9093708735,1.9357284049,1.9584521496, 1.9777185596,2)`, `q=(0.0673882650,0.0702564315,0.0723250631,0.0742071964, 0.0761329054,0.0782698619,0.0808118082,0.0840465729, 0.0882671249,0.3082947709)` |
| DEF-A-sec3 | A:140-142 | `R_0=\exp\left(-{1\over k}\sum_iq_i\log d_i\right),\qquad \Phi(z)=\prod_i(1-z/d_i)^{-q_i/k}`, "let \(z=t\Phi(z)\) be the local inverse branch at zero"; `c_{2r+1}` are its series coefficients (A:146) |
| DEF-A-cfgC | A:153 | `N=1,\qquad d_1=q_1=1,\qquad k=4.69871127485` |
| DEF-A-sec4 | A:175-180 | `k_*=4.698711274850896\ldots`; `B=k_*b_0+\sum_iq_i b(d_i)` |
| DEF-A-b | A:198-200 | `b_0=0.02692202804514838,\quad b(t)=-0.1617585996610995\log(t-a) -0.2902831347275586\log(t-b)` "on the platform". **a and b (the platform endpoints) are not given in A, and neither is b(t) off the platform.** |
| DEF-A-cfgD | A:192-193 | `d=(1.91042613,2)`, `q=(0.99752738,0.00247262)` |
| DEF-gapmax | A:77, A:126, A:155, A:209 | "gap maximum" / "first-gap maximum" is not defined in A. From context it is \(\sup W\) over the open gap \((d_i,d_{i+1})\), or over \((0,d_1)\) for the first gap. |

---

## 1. Finite claims in `clean_highk_domain_split.md`

### Constants, identities and derivative signs (Sections 2-4)

**HK-1**, S:172-174. Kind: transcendental-point (constant enclosure).
`k\ge k_\infty:= -\frac{\log(1+D)}{\log(D-1)} =5.75584168281997085429\ldots`
Digits printed: `5.75584168281997085429` (21 significant). Needs DEF-D.

**HK-2**, S:177. Kind: identity.
"at \(k=k_\infty\), (2.9) has the root \(\rho=D-1\)". In other words, `(D-1)^{k_\infty}(2+(D-1))=1`. Needs DEF-rho and HK-1.

**HK-3**, S:122. Kind: identity.
`y=2-a-a^{-k}` (the inverse of \(a=a_k(y)\)). Needs DEF-a and DEF-m.

**HK-4**, S:122. Kind: identity.
`y=2+r-r^{-k}` (the inverse of \(r=r_k(y)\)). Needs DEF-r and DEF-m.

**HK-5**, S:118, S:125-126. Kind: derivative sign over a range.
"Both roots in (2.6) are increasing and convex functions of \(y\)." "Each right side is increasing and strictly concave on the relevant branch." The right sides are those of HK-3 and HK-4 as functions of a and of r. **"The relevant branch" is not quantified**, and S prints no derivatives.

**HK-6**, S:129. Kind: identity.
`a_k(0)=1,\qquad r_k(0)=\rho(k)`.

**HK-7**, S:136. Kind: identity.
`a_k'(0)=\frac1{k-1}`.

**HK-8**, S:137. Kind: identity.
`r_k'(0)= \frac{\rho(k)}{k(2+\rho(k))+\rho(k)}`.

**HK-9**, S:169-177. Kind: cover-over-range (implicit).
"The cruder estimate \(M_k\ge1+\rho(k)\) already closes the range \(k\ge k_\infty\)". The decidable content is that \(1+\rho(k)\ge D\) for all \(k\ge k_\infty\). S states it only through the value at \(k_\infty\) (HK-2); **the monotonicity of \(\rho\) in k is implicit, and no upper end of the range is given.**

**HK-10**, S:224-225. Kind: transcendental-point / cover.
"(3.4) is equivalently \(z e^{1-z}=2^k y\), hence \(z\ge2^ky/e\ge y\) for \(k\ge2.1\)." The finite parts are:
- \(2^k/e\ge1\) for \(k\ge2.1\);
- \(z e^{1-z}=x\) with \(0<z\le1\) implies \(z\ge x/e\).

**HK-11**, S:219-220. Kind: identity.
"the minimum is" `R_N\ge2^{-k}e^{-z}`. The identity is that \(\exp F(w)\) at \(w=1-z\), with z solving (3.4), equals \(2^{-k}e^{-z}\). Needs DEF-Fw and DEF-z.

**HK-12**, S:232-234. Kind: identity.
`w^2F'(w)= k\log2-\log\frac{1-w}{y}-w`. Needs DEF-Fw.

**HK-13**, S:243-247. Kind: identity plus derivative sign.
`\frac{d(e^{-z})}{dx}=-\frac1{e(1-z)}` "is decreasing" (in x on \([0,1]\)). Needs DEF-x.

**HK-14**, S:249-253. Kind: cover-over-range (1-D).
`R_N\ge2^{-k}-(1-e^{-1})y \qquad(0\le y\le2^{-k})`. The finite core is the chord inequality \(e^{-z(x)}\ge1-(1-e^{-1})x\) for \(x\in[0,1]\), where \(z(x)\in[0,1]\) solves \(z e^{1-z}=x\).

**HK-15**, S:256-257. Kind: identity.
"The case \(y=0\) ... \(N=1\) and \(R_N=2^{-k}\)." Needs DEF-HR with \(N=1\), \(q_1=1\), \(d_1=2\).

**HK-16**, S:264-270. Kind: identity (algebra).
`\mathcal J_k \ge 1+\rho(k)+2^{1-k} +\left(c_0(k)-2(1-e^{-1})\right)y`. This is (2.12) plus twice (3.7).

**HK-17**, S:278-279 with S:273-274. Kind: identity.
\(B_0(k)\) and \(B_1(k)\) (DEF-B01) are the right side of HK-16 at \(y=0\) and at \(y=2^{-k}\).

**HK-18**, S:303-304. Kind: cover-over-range.
`\ell_0\le\rho\le u_1,\qquad \ell_2\le\rho`. **The range of k is not stated.** It is used on (4.7), \([21/10,29/5]\), and in (6.4). Needs DEF-ell and DEF-rho.

**HK-19**, S:307. Kind: identity / sign.
"Dropping the positive \(\rho\)-dependent term in \(c_0\)". This means \(\frac{\rho}{k(2+\rho)+\rho}>0\), so \(c_0(k)2^{-k}\ge\frac{2^{-k}}{k-1}\).

### Interval covers and point certificates

**HK-20**, S:312 (first line of (4.6)), with S:318-322. Kind: cover-over-range.
- Statement: `1+\ell_2(k)+2^{1-k}>D` on `\frac{21}{10}\le k\le\frac{29}{5}`.
- Schedule (S:318-319): "Arb evaluates (4.6) directly on the 74 rational cells of width \(1/20\)". The arithmetic is 256-bit Arb (S:67).
- Reported margin (S:325-326, joint for both lines of (4.6)): "The worst interval lower endpoint is greater than \(1.8383\), still more than \(0.0038\) above the certified upper endpoint for \(D\)."
- Transcript P:11: `worst coarse cell [4.2, 4.25]: lower bound [1.84 +/- 2.92e-3] > D`.
- Needs DEF-ell and DEF-D.

**HK-21**, S:313-314 (second line of (4.6)). Kind: cover-over-range.
- Statement: `1+\ell_2(k)+\frac{2^{-k}}{k-1} +\frac{2^{1-k}}e>D` on \([21/10,29/5]\).
- Schedule and margin: the same as HK-20, the same 74 cells.
- The note does not say which line of (4.6) gives the worst value.

**HK-22**, S:356. Kind: cover-over-range.
- Statement: "The Arb checker proves the first alternative on \([2.1,2.48]\)". The first alternative (S:346) is `\varepsilon(k)\le2^{-k}`.
- **The cell schedule is not stated.** No margin is reported.
- Needs DEF-eps.

**HK-23**, S:356-362. Kind: cover-over-range.
- Statement: `k\log x+\log(2-2^{-k}-x)<0` with `x=23/20`, for k in the "short bridge \([2.48,2.484]\)".
- **The cell schedule is not stated.** No margin is reported.

**HK-24**, S:358, S:363. Kind: cover-over-range.
- Statement: `k\log r+\log(2-2^{-k}+r)<0` with `r=D_{\rm upper}-x`, `x=23/20`, on \([2.48,2.484]\).
- **The value of \(D_{\rm upper}\) is not printed in S** (see DEF-Dup). **The cell schedule is not stated.**

**HK-25**, S:367-368. Kind: cover-over-range. **STATEMENT ONLY IN CODE.**
- Statement: "The first test point is also certified to lie before the turning point of the positive scalar model for every separator-admissible \(y\)."
- Missing:
  - the formula for the turning point;
  - the meaning of "separator-admissible \(y\)" (the likely reading is \(0\le y\le\varepsilon(k)\) from (2.7));
  - the k-range (the likely reading is \([2.48,2.484]\));
  - the cell schedule.
- My reading, not printed in S: \(23/20<k(2-y)/(k+1)\) for all such y and k.

**HK-26**, S:372. Kind: identity.
`\mu'(k)=(\log2)2^{-k}`.

**HK-27**, S:376-378. Kind: identity (implicit differentiation).
`a'(k)= -\frac{\log a+\mu'/(\mu-a)} {k/a-1/(\mu-a)}`, where a is the root \(a_k(2^{-k})\) of \(k\log a+\log(\mu-a)=0\).

**HK-28**, S:379-381. Kind: identity (implicit differentiation).
`r'(k)= -\frac{\log r+\mu'/(\mu+r)} {k/r+1/(\mu+r)}`.

**HK-29**, S:385-390. Kind: cover-over-range (derivative sign).
- Statement: `F'(k)<0 \quad(2.484\le k\le2.733)`, where \(F'=a'+r'\) at \(y=2^{-k}\).
- Schedule: "On every rational cell of width \(1/1000\), Arb first encloses \(a,r\) by residual sign changes and then evaluates (5.4)". That is 249 cells.
- No margin is reported.

**HK-30**, S:385-391. Kind: cover-over-range (derivative sign).
- Statement: `F'(k)>0 \quad(5.5\le k\le5.8)`.
- Schedule: the same cells of width 1/1000, so 300 cells.
- No margin is reported.

**HK-31**, S:398-399. Kind: transcendental-point.
`F(2.73249433298317)>D`. Precision: "direct 384-bit root enclosures" (S:395). No margin is reported.

**HK-32**, S:400. Kind: transcendental-point.
`F(2.73249433298318)<D`.

**HK-33**, S:401. Kind: transcendental-point.
`F(5.52401716487162)<D`.

**HK-34**, S:402. Kind: transcendental-point.
`F(5.52401716487163)>D`.

**HK-35**, S:411. Kind: bracket.
`2.73249433298317<k_-<2.73249433298318`, the unique root of \(F(k)=D\) on the outer branch. Transcript P:15: `first crossing: 2.73249433298317 < k_minus < 2.73249433298318`. It follows from HK-29, HK-31 and HK-32.

**HK-36**, S:412. Kind: bracket.
`5.52401716487162<k_+<5.52401716487163`. Transcript P:16. It follows from HK-30, HK-33 and HK-34.

**HK-37**, S:421-423 (also S:52, S:955). Kind: assembled cutoff.
- Statement: `2.73249433298317<k<5.52401716487163`.
- Transcript P:17: `every counterexample satisfies 273249433298317/100000000000000 < k < 552401716487163/100000000000000`.
- Constituents: HK-1/HK-9 for \(k\ge k_\infty\); HK-20 and HK-21 for \(y>2^{-k}\) on \([2.1,5.8]\); HK-22 on \([2.1,2.48]\); HK-23 and HK-24 on \([2.48,2.484]\); HK-29 to HK-36.
- **No lower end below 2.1 is treated in S** (see Ambiguities).

### Table rows (S:428-438)

S:440-441 says the table is "for routing subdivisions; all theorem statements use the implicit definition (2.13)". Each row is evaluable from DEF-YD and DEF-D. All are table-row items.

| id | line | \(k\) | \(2^{-k}\) | \(Y_D(k)\) |
|---|---|---|---|---|
| HK-38 | S:430 | `2.8` | `0.1435872944` | `0.1518031315` |
| HK-39 | S:431 | `3.0` | `0.1250000000` | `0.1537564391` |
| HK-40 | S:432 | `3.5` | `0.0883883476` | `0.1476674969` |
| HK-41 | S:433 | `4.0` | `0.0625000000` | `0.1293494317` |
| HK-42 | S:434 | `4.5` | `0.0441941738` | `0.1015833729` |
| HK-43 | S:435 | `4.6987113` | `0.0385076449` | `0.0883278833` |
| HK-44 | S:436 | `5.0` | `0.0312500000` | `0.0660764667` |
| HK-45 | S:437 | `5.4` | `0.0236830714` | `0.0328396624` |
| HK-46 | S:438 | `5.5` | `0.0220970869` | `0.0239119856` |

For k = 3, 4 and 5 the \(2^{-k}\) column is exact-rational. Every other entry is a transcendental point printed to 10 decimals. The rounding convention is not stated.

### Weight concentration (Section 6)

**HK-47**, S:466-480. Kind: cover-over-range.
- Statement: "The Arb checker uses (4.4)--(4.5) and verifies on cells of width \(1/100\) that"
  `1+\ell_2(k)+ 2^{-k}\left[ \frac1{k-1}+ \frac{\ell_2(k)} {2k+(k+1)\ell_2(k)} \right] +2\,2^{-k/(71/100)} >D`
  "throughout (4.7)". (4.7) is \([21/10,29/5]\), so 370 cells.
- Transcript P:13: `q_max >= 0.71 is impossible for a counterexample; worst fine cell [4.51, 4.52] gives [1.836 +/- 7.34e-4] > D`.
- No margin in S; the margin comes from P only.

**HK-48**, S:474 against S:146. Kind: identity plus monotonicity (implicit).
The bracket in HK-47 is the term \(\frac{\rho}{k(2+\rho)+\rho}\) of \(c_0\), rewritten as \(\frac{\rho}{2k+(k+1)\rho}\) and evaluated at \(\ell_2\). For \(\ell_2\le\rho\) to give a lower bound, \(t\mapsto t/(2k+(k+1)t)\) must be increasing. **S does not state this step.**

**HK-49**, S:517-519. Kind: identity.
`\frac1{1-q}\sum_{j\ne i}q_j(z-y_j)^2 =\frac{V+(z-y)^2}{1-q}`, with \(z=y_i=2-d_i\) and \(q=q_i\).

**HK-50**, S:559-562. Kind: cover-over-range (semi-algebraic, parameter \(H>0\)).
`|t-z|\le z+t-\frac{2zt}{H}` "For \(z,t\in[0,H]\)".

### Variance correction (Section 7)

**HK-51**, S:611. Kind: identity (limit).
`C(A,0)=\frac1{2A^2}` as the \(y\to0\) value of the \(y>0\) branch of DEF-C. S presents it as a definition; continuity at \(y=0\) is implicit.

**HK-52**, S:615-619. Kind: identity.
"For \(-1<z<\infty\)," `\frac{z-\log(1+z)}{z^2} =\int_0^1\frac{s}{1+zs}\,ds`. The case \(z=0\) is not addressed.

**HK-53**, S:620. Kind: derivative sign over a range.
The expression (7.2) "is strictly decreasing in \(z\)" on \(-1<z<\infty\).

**HK-54**, S:622-627. Kind: cover-over-range (unbounded parameters).
"If \(X=y-y_i\le y\)," `\log(A+X)\le \log A+\frac XA-C(A,y)X^2`, for \(A>0\). The implicit domain \(A+X>0\) is not stated.

**HK-55**, S:676-680. Kind: transcendental-point (constants), diagnostic.
`k_*=4.698711274850896\ldots`, `y_*=0.0859556911908370\ldots`, `V_*=0.00462499294609055\ldots`
- These are "the one-cut candidate coordinates". **They are not defined in S or A**; only the truncated decimals are given.
- S:697 says: "These decimals are diagnostics, not certificate inputs."

**HK-56**, S:685-687. Kind: transcendental-point (diagnostic).
`a_{k_*}(y_*,V_*)+r_{k_*}(y_*,V_*) =1.83436260565543\ldots`. Needs DEF-aV, DEF-rV, DEF-C and HK-55.

**HK-57**, S:690. Kind: transcendental-point (diagnostic).
"only \(6.79\cdot10^{-5}\) below \(D\)", i.e. \(D-1.83436260565543\ldots\approx6.79\cdot10^{-5}\).

**HK-58**, S:690-694. Kind: transcendental-point (diagnostic).
`V_D(k_*,y_*)=0.00499439229735\ldots`. Needs DEF-VD.

### Energy and entropy (Section 8)

**HK-59**, S:701-704. Kind: identity.
`V=\sum_{i<j}q_iq_j(y_i-y_j)^2`, given \(\sum q_i=1\).

**HK-60**, S:707. Kind: identity.
`t=1-S=2\sum_{i<j}q_iq_j`.

**HK-61**, S:723-729. Kind: identity.
"The exact radius-energy identity is" `\sum_iq_i^2\log R_i = -k\sum_iq_i\log d_i -2\sum_{i<j}q_iq_j\log|d_i-d_j|`.

**HK-62**, S:779-781. Kind: cover-over-range (1-D, \(A\in(0,1]\)).
`H(\alpha)\ge H_{\rm cap}(A)\ge-\log A =\log\frac{S}{p^2}`. The decidable part is \(H_{\rm cap}(A)\ge-\log A\) for \(A\in(0,1]\) (DEF-Hcap). The first inequality is analytic (see the READ list).

### Endpoint weight (Section 9)

**HK-63**, S:820-823. Kind: identity.
(3.6) "can be written" `w^2F'(w)= \log\frac{2^ky}{(1-w)e^w}`.

**HK-64**, S:826. Kind: cover-over-range (1-D).
`(1-w)e^w\le1` for \(w\in[0,1)\); the range is implicit.

**HK-65**, S:850-853. Kind: identity (algebraic equivalence).
`V\ge\frac{w y^2}{1-w}` is equivalent to `w\le\frac{V}{V+y^2}` (for \(0<w<1\), \(V+y^2>0\)).

### Adjacent separators (Section 10)

**HK-66**, S:889-907. Kind: identity (one-variable maximization), implicit.
From `1\le2^k u^{q_i}(\Delta_i-u)^{q_{i+1}}`, "Maximizing over \(u\in(0,\Delta_i)\)" gives `\Delta_i\ge \exp\!\left[ -\frac{k\log2}{q_i+q_{i+1}}+h(\theta_i) \right]`. The identity behind it, \(\max_u u^{q_i}(\Delta-u)^{q_{i+1}}=\Delta^{s}e^{-s\,h(\theta)}\) with \(s=q_i+q_{i+1}\), **is not printed**.

**HK-67**, S:911-914. Kind: identity.
"Full span gives the exact increment identities" `y=\sum_{i=1}^{N-1}Q_i\Delta_i`.

**HK-68**, S:919-927. Kind: identity.
`V= \sum_{r,s=1}^{N-1} Q_{\min(r,s)} \bigl(1-Q_{\max(r,s)}\bigr) \Delta_r\Delta_s`, and "All coefficients in (10.5) are nonnegative."

### Cross-reference (not certified in S)

**HK-69**, S:965-972. Kind: cover-over-range, imported.
`p<\frac25 \qquad (2.73249433298317\le k\le3.62)`, attributed to `clean_middle_large_atom.md`. **The statement and certificate are in another note, not in this inventory's files.**

---

## 2. Finite claims in `clean_highk_adversarial_audit.md`

All values in this note come from "direct double-precision evaluation" (A:44) unless stated otherwise. **The reproducer `check_highk_surrogates.py` (A:11) is absent from the folder.**

### Configuration A (DEF-A-cfgA), N = 100, beta quantiles

**HK-70**, A:45. Kind: transcendental-point. `M_k=1.8330831173389317` (needs DEF-Mk).

**HK-71**, A:46. Kind: transcendental-point. `E=0.1307674906317799` (DEF-A-E).

**HK-72**, A:47. Kind: transcendental-point. `\log C=-8.471578877190058` (DEF-A-C).

**HK-73**, A:48. Kind: transcendental-point. `M_k+2C=1.8335017855977800`.

**HK-74**, A:48-49. Kind: transcendental-point (inequality). `M_k+2C ... <D-9.28\cdot10^{-4}`.

**HK-75**, A:52-54. Kind: transcendental-point. "The main endpoints are approximately" `-0.8086993501486973,\qquad 1.0243837671902343`.

**HK-76**, A:56-57. Kind: transcendental-point. `d_1=1.7200649033941495`, "so the right endpoint is unambiguously in the first gap".

**HK-77**, A:59-61. Kind: transcendental-point. `{\cal J}_k\approx5.4029903\cdot10^6`.

**HK-78**, A:76-77. Kind: transcendental-point / sign. "This particular configuration is **not component-separated**: some of its internal gap maxima are negative." **Which gaps is not stated**; a computer could check all 99 gaps.

**HK-79**, A:111. Kind: transcendental-point. `B=1.8333778371856682<D-1.05\cdot10^{-3}` (DEF-A-sec2, DEF-A-AB) on configuration A.

### Equal-weight identity

**HK-80**, A:67-70. Kind: identity. "For equal weights," `S={1\over N},\qquad w_i={1\over N},\qquad C=N e^{-NE}` (DEF-A-C, DEF-A-E).

### Configuration B (DEF-A-cfgB), k = 5.75584, N = 10

**HK-81**, A:126-127. Kind: transcendental-point. "Every adjacent gap maximum is positive; the smallest is \(0.8376970\ldots\)." **It is not stated which gap attains it, or whether the first gap \((0,d_1)\) is counted.**

**HK-82**, A:128-129. Kind: transcendental-point. `B=1.8337843145916684<D-6.46\cdot10^{-4}`.

### Configuration C (DEF-A-cfgC), N = 1, d₁ = q₁ = 1

**HK-83**, A:155. Kind: transcendental-point. "The first-gap maximum is \(-2.6468647748\ldots\)".

**HK-84**, A:157-158. Kind: transcendental-point. "Its actual width is" `M_k=2.1706713597262826`.

**HK-85**, A:160. Kind: identity. `R_0=1`.

**HK-86**, A:161-162. Kind: identity (Lagrange-inversion coefficient). `c_3={1\over2k}+{3\over2k^2}` (DEF-A-sec3).

**HK-87**, A:164-166. Kind: transcendental-point. `2R_0+2c_3R_0^3=2.3487068780695550>M_k`.

### Section 4, adjoint split (DEF-A-sec4, DEF-A-b, DEF-A-cfgD)

**HK-88**, A:204-205. Kind: transcendental-point. **STATEMENT ONLY IN CODE.** `B=0.0004005919900911`. Missing: the platform endpoints a and b in \(b(t)\), and \(b(t)\) off the platform.

**HK-89**, A:206. Kind: transcendental-point. **STATEMENT ONLY IN CODE.** `M-D-B=-1.17723\cdot10^{-7}`. Missing: the same as HK-88. M is presumably \(M_{k_*}\) for configuration D, with \(k_*\) given only as `4.698711274850896\ldots`.

**HK-90**, A:209. Kind: transcendental-point. "The smallest gap maximum is \(0.8264\ldots\)" (configuration D at \(k_*\)).

**HK-91**, A:212-214. Kind: bound. **STATEMENT ONLY IN CODE.** "The preceding positive-\(B\) examples require roughly \(\lambda\lesssim0.99965\)." Missing: the definition of the required λ, and the examples are plural while only configuration D is printed.

**HK-92**, A:215-220. Kind: transcendental-point / bound. **STATEMENT ONLY IN CODE.** `d=(s,2),\qquad q\approx(0.41709,0.58291)` "has \(B\approx-7.636\cdot10^{-4}\) and requires approximately \(\lambda\gtrsim0.99994\)". Missing: s, the exact q, a and b, and k (presumably \(k_*\)).

---

## 3. Transcript cross-reference (`certify_clean_highk_split.PASS.txt`)

| P line | text | items |
|---|---|---|
| P:3-7 | `python3 certify_clean_highk_split.py`, exit 0, Python 3.13.5, python-flint 0.9.0, FLINT 3.6.0, mpmath 1.3.0, source SHA-256 `5b625a0c…5b03`, D dependency `interval_cert.py` SHA-256 `9c17b673…6949` | n/a |
| P:10-11 | `CLEAN HIGH-k ENDPOINT-REGION CERTIFICATE PASSED` / `worst coarse cell [4.2, 4.25]: lower bound [1.84 +/- 2.92e-3] > D` | HK-20, HK-21 |
| P:12-13 | `CLEAN HIGH-k CONCENTRATION CERTIFICATE PASSED` / `q_max >= 0.71 is impossible ...; worst fine cell [4.51, 4.52] gives [1.836 +/- 7.34e-4] > D` | HK-47 |
| P:14-17 | `CLEAN HIGH-k COMPACT-k CERTIFICATE PASSED` plus the two crossings and the rational k-interval | HK-35, HK-36, HK-37 |

The transcript prints no line for:
- HK-22 (the \([2.1,2.48]\) first alternative);
- HK-23, HK-24, HK-25 (the bridge);
- HK-29, HK-30 (the F' sign covers);
- HK-31 to HK-34 (the four point values) as separate lines. They are subsumed under "COMPACT-k".

---

## 4. STATEMENT ONLY IN CODE (or partly so)

| item | what is missing |
|---|---|
| HK-25 (S:367) | The turning-point inequality, the y-range ("separator-admissible"), the k-range and the cells. None is stated. |
| HK-22 (S:356) | Partly: the statement is precise, but the cell schedule is not given. |
| HK-23, HK-24 (S:358-363) | Partly: the numeric value of \(D_{\rm upper}\) and the cell schedule on \([2.48,2.484]\) are not given. |
| HK-18 (S:304) | Partly: the k-range on which \(\ell_0\le\rho\le u_1\), \(\ell_2\le\rho\) is checked or claimed is not given. |
| HK-20/HK-21 margin (S:325) | Partly: "worst interval lower endpoint > 1.8383" does not say which line of (4.6) or which cell. P:11 names the cell [4.2, 4.25] but prints only the ball `[1.84 +/- 2.92e-3]`. |
| HK-55 to HK-58 (S:676-694) | The definitions of \(k_*,y_*,V_*\) (the "one-cut candidate") are not in these files; only truncated decimals are given. They are labelled diagnostics. |
| HK-89, HK-88 (A:205-206) | The platform endpoints a and b in \(b(t)\), and \(b(t)\) off the platform. |
| HK-91 (A:213-214) | The λ definition, and the full set of "preceding positive-B examples". |
| HK-92 (A:216-220) | s, the exact q, a and b, and k. |
| A:81-84 | Constrained continuation "found \(M_k+2C-D=0.0029582\ldots\) at \(N=30\)". The configuration is not printed. |
| A:223-231 | The differential evolution "through \(N=7\)" and the continuation "\(N=6\) through \(N=20\)": margins `0.0166766\ldots` to `0.0069672\ldots`, smallest gap max `0.1312\ldots`. No configurations are printed. These are search claims. |
| All of A | The reproducer `check_highk_surrogates.py` named at A:11 is **not in the folder**. |

## 5. Explicitly unclaimed numerics (recorded, not to be decided as claims)

- S:597-599: "Numerical cell discovery indicates that this pair may already exclude \(p\ge0.4\), but that sharper cutoff is not claimed here until an interval cover is attached."
- S:697: "These decimals are diagnostics, not certificate inputs." This covers HK-55 to HK-58.
- S:440-441: the table is "for routing subdivisions". This covers HK-38 to HK-46.
- A:85-86: "No separated counterexample to the residual-only surrogate has been found."
- A:232: "This is numerical evidence only".

---

## 6. Analytic steps (READ, not decided)

`clean_highk_domain_split.md`:
- S:25-26: \(d_N=2\) is "supplied by the clean full-span dilation reduction" (external).
- S:26-27: component atomization supplies a separator of height \(\ge0\) between neighbouring atoms (external).
- S:77-83: the separator \(b\in(0,d_1)\) with \(W(b)\ge0\); Jensen gives (2.2) \(W(x)\le k\log x+\log(m-x)\).
- S:85-92: the first root \(a_k(y)\in[1,b]\), and \((0,a_k(y))\) lies in the main negative component.
- S:94-104: (2.4) by Jensen, and \((-r_k(y),0)\) lies in the main component.
- S:106-107: (2.6) \(M_k\ge m_k(y)\).
- S:110-116: the separator implies (2.7) \(0\le y\le\varepsilon(k)\).
- S:118-126: the roots are increasing and convex via the inverse formulas (finite parts in HK-3 to HK-5).
- S:149-154: convexity gives the tangent bound (2.12).
- S:157-166: \(Y_D\) and (2.14) from the strict monotonicity of \(m_k\); also the uniqueness claim at S:57.
- S:169-177: the closure of \(k\ge k_\infty\) (finite part in HK-1, HK-2, HK-9).
- S:181-193: the endpoint height (3.1) and the weighted AM-GM (3.2).
- S:196-207: (3.3), "first place where full span is essential".
- S:209-228: exact minimization over w, feasibility \(z\ge y\), and the boundary case \(y=2^{-k}\).
- S:230-238: (3.6) gives a unique critical point, which is the global minimum.
- S:240-247: concavity of \(e^{-z}\) in x gives the chord (3.7).
- S:263-287: combining (2.12) and (3.7), the affine-in-y endpoint minimum (4.3).
- S:290-305: the alternating iterates bracket \(\rho\) ("No numerical root solve ... is needed").
- S:307-316: the reduction of (4.3) to (4.6) (drop the ρ-term, use \(\ell_2\le\rho\)).
- S:327-334: conclusion (4.8) \(y>2^{-k}\).
- S:338-348: the strip (5.1) and its two emptiness alternatives.
- S:367-369: "both points belong to its guaranteed negative intervals" (from the bridge to \(F(k)>D\)).
- S:371-383: the derivation of the implicit derivatives (5.4).
- S:406-418: uniqueness of \(k_\pm\) on the monotone branches, and exclusion of the boundary values, giving (5.8).
- S:445-456: (6.1) \(H_i\le k\log2\), \(R_i\ge2^{-k/q_i}\); (6.2).
- S:459-464: (6.3) from convexity at \(y>2^{-k}\).
- S:480-483: (6.5) \(p<71/100\) from (6.4).
- S:486-492: (6.6) \(p^2\le S\le p\), hence \(S<0.71\).
- S:494-511: (6.7) and (6.8), \(p<P_D(k,y)\); "\(p\to0\) uniformly".
- S:513-531: (6.10) by Jensen.
- S:534-543: (6.11), the location of the maximal atom.
- S:545-548: the cellwise minimization remark.
- S:550-562: \(d_1\ge a\), deficits in \([0,H]\), the chord (6.13).
- S:565-583: (6.14) by conditional Jensen.
- S:585-596: (6.15), the between-group variance bound \(V\ge p(z-y)^2/r\).
- S:603-629: (7.3) from (7.2).
- S:630-642: averaging gives (7.4) and (7.5).
- S:644-667: (7.6) to (7.9); the separator guarantees the first zero exists before \(d_1\).
- S:669-671: \(V_D\) as an upper boundary.
- S:707-714: (8.2), Jensen on squared pair distances.
- S:716-721: (8.3) from (7.4) at \(x=0\).
- S:732-744: (8.5) and (8.6).
- S:746-760: (8.7) by weighted AM-GM; (8.8) min-entropy.
- S:762-782: the capped-simplex entropy minimizer (vertex argument), giving (8.10).
- S:784-804: (8.11) and (8.12).
- S:806-811: (8.13), the feasibility bounds on V.
- S:813-814: the pruning system remark.
- S:818-846: monotonicity in w for \(y>2^{-k}\); \(W_D\) and its uniqueness.
- S:847-854: (9.5) by conditional Jensen.
- S:856-874: (9.6) from the chord bound for \(\log d\), Jensen and (8.3).
- S:885-909: (10.2) (the other distances \(\le1\), \(b\le2\)) and (10.3).
- S:911-927: the derivation of (10.4) and (10.5) (finite identities in HK-67 and HK-68).
- S:927-946: (10.6) from the gap floors and the nonnegative coefficients.
- S:950-964: (11.1), assembly of the residual configuration space.
- S:965-973: (11.2), imported.
- S:975-985: the diffuse-closure discussion; S:982-985 says "not itself the global lower-bound proof".
- S:989-1001: the six boundary-audit points.

`clean_highk_adversarial_audit.md`:
- A:3-9: scope (surrogates only, not counterexamples to \(\mathcal J_k\ge D\)).
- A:25-29: weighted AM-GM proves \(\sum R_i\ge C\); the target (1.1) is false.
- A:63-65, A:71-74: the mechanism (loss of heterogeneity; equal-weight exponential smallness).
- A:76-80: the scope of the disproof (not component-separated).
- A:99-107: the valid AM-GM \(R_0+\sum R_i\ge A\), and \(\mathcal J_k\ge B\).
- A:132-133: "The exact discriminant identity remains useful."
- A:142-149: the inverse branch; \(t=R_0\) before the first critical value; Lagrange inversion; \(M_k=2\sum_{r\ge0}c_{2r+1}R_0^{2r+1}\); truncations as lower bounds; Abel convergence at tangency.
- A:151, A:167-169: without first-gap contact the series is invalid (\(R_0\) outside the convergence disk).
- A:181-186: the proposed split (4.1).
- A:212-221: "A uniform rescaling \(B\mapsto\lambda B\) cannot repair this defect."
- A:235-247: consequences for a clean proof.

---

## 7. Ambiguities noticed (not judgments of correctness)

1. **\(D_{\rm upper}\) has no value in S** (S:326, S:358). The value at I:24 / B:209 is the obvious candidate. S does not say whether the checker uses it as an exact rational or as an Arb ball endpoint.
2. **The 1.8383 margin against the transcript.** S:325 says the worst lower endpoint over (4.6) is "> 1.8383". P:11 prints the worst coarse cell as the ball `[1.84 +/- 2.92e-3]`, whose printed lower end is about 1.83708. The printed ball does not by itself show 1.8383; it does show > D_upper.
3. **k below 2.1.** S's covers start at \(k=21/10\) (S:322, S:356), and S:225 needs \(k\ge2.1\). Yet (1.2) allows \(k\ge1\), and (1.6) and (5.8) state the lower cut 2.73249433298317 without a lower domain qualifier. The preprint (B:567-574) covers \([1,\kappa_{SC}]\) with \(\kappa_{SC}>2.3712\) by a separate module.
4. **"The relevant branch" in HK-5 and the k-range in HK-18 are unquantified.**
5. **No cell schedules for HK-22, HK-23, HK-24 and HK-25**; only HK-20, HK-21, HK-29, HK-30 and HK-47 give widths. The cell counts are my arithmetic from the stated widths and ranges: 74 (stated), 249, 300, 370.
6. **Range bookkeeping, as printed.** The covered pieces are \([2.1,2.48]\), \([2.48,2.484]\), \([2.484,2.733]\), \([5.5,5.8]\) and \(k\ge k_\infty\approx5.7558<5.8\). The open middle \((2.733,5.5)\) is the surviving strip and is not claimed. The brackets for \(k_\pm\) lie inside the F' cover ranges.
7. **Reused symbols across and within notes:**
   - F: F(w) in (3.6) and F(k) in (5.2).
   - a: \(a_k\) root; \(a=1.71072960\) in configuration A; the platform endpoint a in A §4.
   - b: separator point; the platform endpoint b; the function b(t).
   - r: \(r_k\) root; \(r=D_{\rm upper}-x\) at S:358; \(r=1-p\) at S:565; summation index in (10.5).
   - T: \(T(k,y)\) in S; \(T=k^2+S\) in A §2.
   - m: \(m=2-y\) in S; \(m=\sum q\log d\) in A §2.
   - E: S (8.6) and A §1 define different quantities with different signs.
   - w: \(w=q_N\) in S; \(w_i=q_i^2/S\) in A.
   - B: \(B_0,B_1\) in S; B in A §2; another B in A §4.
   - H: heights \(H_i\); \(H=2-a\) at S:554; entropy \(H(\alpha)\).
   - A: \(A=p^2/S\) at S:766; the first argument of \(C(A,y)\); A §2's \(A\).
8. **Configuration B's printed q sum to 1.0000000002** (my hand sum of the 10 printed values), not exactly 1. Exact evaluation needs a normalization convention, which A does not state. Configuration D's q sum to 1.00000000.
9. **Configuration A uses beta-distribution quantiles.** The parametrization of \(F^{-1}_{\alpha,\beta}\) is not stated; the standard Beta(α, β) is presumed. The \(d_i\) are not rationals, so an exact replay must fix them, for example by enclosing the quantiles or by rounding to stated rationals.
10. **"Gap maximum" (A:77, A:126, A:155, A:209) is undefined in A**, as is whether "every adjacent gap" includes \((0,d_1)\).
11. **Table row HK-43** uses \(k=4.6987113\), a truncation of \(k_*\). \(k_*\), \(y_*\) and \(V_*\) are given only to 15-16 digits with "…", so HK-56 to HK-58 depend on how they are completed.
12. **HK-9 relies on \(\rho(k)\) increasing in k**, which S never states. HK-47 relies on \(t/(2k+(k+1)t)\) increasing (HK-48), which is also never stated.
