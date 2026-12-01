# Erdős #1038 (Budala) — middle range 2.73249433298317 ≤ k ≤ 479/125: inventory of finite claims

Pre-registration inventory. Read-only transcription. No code run, no `.py` opened, nothing judged.
Release folder: `erdos1038-scout/budala-release/x/erdos_1038_public_verification_v1.0.0/`.
Line numbers are `cat -n` lines in that folder. Numbers are copied as printed.

## 0. Legend

### 0.1 File abbreviations

| tag | file |
|---|---|
| ASM | clean_middle_bridge_assembly.md |
| KB  | clean_middle_k_bridge.md |
| MLA | clean_middle_large_atom.md |
| LAB | clean_large_atom_middle_bridge.md |
| ACM | clean_abel_chebyshev_middle.md |
| P04 | clean_abel_chebyshev_p04_extension.md |
| DRA | clean_abel_chebyshev_delta_refinement_audit.md |
| CD  | clean_abel_chebyshev_coupled_dual.md |
| CDA | clean_abel_chebyshev_coupled_dual_audit.md |
| SAC | clean_middle_small_atom_certificate.md |
| SAA | clean_middle_small_atom_independent_audit.md |
| ACC | clean_middle_384_acceptance.md |
| A84 | clean_middle_384_independent_audit.md |
| L84 | clean_large_atom_384_audit.md |
| Z0T | middle_large_atom_z0_transcript.txt |
| T33 | abel_chebyshev_3p3_transcript.txt |
| T34 | abel_chebyshev_p04_3p4_transcript.txt |
| T3409 | abel_chebyshev_p04_endpoint_3p409_transcript.txt |
| T341 | abel_chebyshev_p04_endpoint_3p41_transcript.txt |
| TCD | abel_chebyshev_coupled_dual_3p64_3p83_transcript.txt |
| TCP | abel_chebyshev_coupled_dual_pass_transcript.md |
| SAP | certify_middle_small_atom_bridge.PASS.txt |
| SEAM | certify_rleft_384_seam.PASS.txt |
| HKD | clean_highk_domain_split.md (upstream; read only for definitions) |
| WFB | clean_weighted_fekete_bridge.md (upstream; read only for definitions) |
| HKS | certify_clean_highk_split.PASS.txt (upstream; cited only) |

### 0.2 Kinds

`exact-rational` · `transcendental-point` (one point, elementary functions) · `cover-over-range` (for all parameters in a box) · `table-row` · `bracket` · `identity` (symbolic/analytic identity a CAS can check) · `certificate-data` (counts, schedules, worst boxes, enclosures printed by a run) · `provenance` (hashes; not mathematics).
Flags: **DIAG** = he says the number is a diagnostic, not asserted. **SOIC** = STATEMENT ONLY IN CODE. **UPSTREAM** = a claim from the high-k module, cited here, not inventoried here. **DUP** = restates an earlier item.

### 0.3 Global definitions (used throughout; each with its line)

- Configuration: \(W(x)=k\log|x|+\sum_{i=1}^N q_i\log|x-d_i|\), \(1\le d_1<\cdots<d_N=2\), \(q_i>0\), \(\sum_iq_i=1\) — ASM:8-11.
- \(H_i=k\log d_i+\sum_{j\ne i}q_j\log|d_i-d_j|\), \(R_i=e^{-H_i/q_i}\) — ASM:17-19.
- \(M_k\) = width of the strict component of \(\{W<0\}\) containing 0; \(\mathcal J_k=M_k+2\sum_iR_i\) — ASM:22-26.
- \(D\): "\(D<1.834430475762661711090753635124786145\)" — ASM:33-34; two-sided "\(1.834430475762661711090753635124786142<D<1.834430475762661711090753635124786145\)" — L84:66-68 (certified upstream by `interval_cert.py`).
- \(p=\max_iq_i\) — ASM:56. \(S=\sum_iq_i^2\) — KB:19.
- **Deficit convention (KB, MLA, LAB, SAC, SAA, L84):** \(y_i=2-d_i\), \(y=\sum_iq_iy_i\), \(V=\sum_iq_i(y_i-y)^2\) — KB:18-19.
- **Chebyshev convention (ACM, P04, DRA, CD, CDA):** \(y_i=2d_i-3=\cos\theta_i\in[-1,1]\) — ACM:69, DRA:18, CD:16. The letter \(y\) means different things in the two families.
- \(R_0=\exp[-k^{-1}\sum_iq_i\log d_i]\) — KB:32; \(R_0=e^{-m/k}\) — ACM:226.
- \(m\): in ACM/P04/DRA/CD \(m=\sum_iq_i\log d_i\) (ACM:155, CD:139); in HKD/SAC \(m=2-y=\sum_iq_id_i\) (HKD:74, SAC:170). Overloaded.
- \(G=e^m\) — ACM:155. \(Y=2G-3\) — ACM:169. \(L=\max\{0,2Y^2-1\}\) — ACM:199. \(T=k^2+S\) — ACM:226.
- \(g(k)=(k+1)k^{-k/(k+1)}\) — ACM:176. \(h(k)=\log g(k)=\log(k+1)-\frac{k\log k}{k+1}\) — CDA:149.
- \(\rho(k)\): \(\rho(k)^k(2+\rho(k))=1\) — MLA:62, LAB:116.
- \(\ell_0=3^{-1/k}\), \(u_1=(2+\ell_0)^{-1/k}\), \(\ell_2=(2+u_1)^{-1/k}\) — KB:969-971, MLA:117-119, LAB:338-340.
- \(a_k(y)\): first positive root of \(a^k(2-y-a)=1\); \(r_k(y)>0\): root of \(r^k(2-y+r)=1\) — LAB:85, LAB:92 (MLA:49).
- \(a(k,G)\), \(b(k,G)\): \(a^k(G-a)=1\) (first positive root), \(b^k(G+b)=1\); \(M_0(k,G)=a+b\) — ACM:329-339.
- Variance-corrected main width (cited by KB:533 as \(M_{\rm var}\)): \(C(A,y)=\frac{y/A-\log(1+y/A)}{y^2}\) (\(y>0\)), \(=\frac1{2A^2}\) (\(y=0\)) — HKD:607-612; \(a_k(y,V)\) first zero of \(k\log x+\log(m-x)-C(m-x,y)V\), \(r_k(y,V)\) zero of \(k\log r+\log(m+r)-C(m+r,y)V\), \(M_k\ge a_k(y,V)+r_k(y,V)\) — HKD:644-660 (with \(m=2-y\), HKD:74). KB:638 / SAC:58 give the equivalent integral form \(C(A,y)=\int_0^1\frac{s}{A(A+ys)}ds\).
- Fekete-bridge quantities (cited by KB:259-264): \(\widetilde E_k=2km+2\sum_{i<j}q_iq_j\log|d_i-d_j|\) with \(m=\sum q_i\log d_i\); \(w_0=k^2/T\), \(w_i=q_i^2/T\); \(H(w)=-w_0\log w_0-\sum_iw_i\log w_i\); \(Q_k=\widetilde E_k-TH(w)\) — WFB:21-27.
- Upstream facts used everywhere (**UPSTREAM**, from HKD / HKS): every counterexample has \(y>2^{-k}\) (deficit convention), \(p<0.71\), and \(2.73249433298317<k<5.52401716487163\) — cited at MLA:26-27, P04:31, CDA:371, L84:22, L84:301-311; HKS:13-17.

---

## A. clean_middle_bridge_assembly.md (ASM) — 20 items

- **MID-1** · ASM:33-34 · bracket (upper enclosure, input) · \(D<1.834430475762661711090753635124786145\). Certified elsewhere (interval_cert); UPSTREAM input.
- **MID-2** · ASM:40-44 · cover-over-range (headline) · \(\boxed{\mathcal J_k>D\ \text{for}\ 2.73249433298317\le k\le\frac{479}{125}=3.832}\). Composite of MID-4 (large atom), MID-6 (Abel–Chebyshev), MID-11 (coupled wrapper), MID-15 (union). Contains exact-rational identity \(479/125=3.832\).
- **MID-3** · ASM:59-60 · exact-rational (logic) · "The two cases \(p\ge2/5\) and \(p<2/5\) exhaust every finite configuration, including the boundary \(p=2/5\)."
- **MID-4** · ASM:77-83 · cover-over-range · The scalar inequality of KB §10 (see MID-87) holds on \(2.73\le k\le3.85\) (384-bit, `certify_middle_large_atom_z0.py`). Margin: "certified lower margin over \(D\) is greater than \(0.0029329680\)" (ASM:85-86).
- **MID-5** · ASM:86-88 · cover-over-range · \(k2^{-k}>6/25\) on \(2.73\le k\le3.85\); "certified margin greater than \(0.0262942599\)".
- **MID-6** · ASM:96-97 · cover-over-range · Abel–Chebyshev (\(p<2/5\)) passes on \(2.73249433298317\le k\le3.4\) (`certify_abel_chebyshev_middle.py`). Statement evaluated = P04 (3.6) > D on P04 (3.7); see MID-162.
- **MID-7** · ASM:100-101 · certificate-data · "\(391\,741\) adaptive core boxes and \(18\,307\) rational tail boxes". (= T34:7, T34:11.)
- **MID-8** · ASM:104 · certificate-data · smallest core enclosure \(1.834430478535707485\ldots>D\).
- **MID-9** · ASM:110 · certificate-data · smallest tail enclosure \(1.845459668599940823\ldots>D\).
- **MID-10** · ASM:130-136 · certificate-data · core coupled checker passes on \(\frac{91}{25}\le k\le\frac{383}{100}\); "\(11\,608\) boxes to maximum depth \(9\)", routes \(\{\mathrm{main}:1685,\ \mathrm{base}:313,\ \mathrm{dual}:5326\}\). (Transcript TCP:46 also prints `'empty': 0`, omitted here.)
- **MID-11** · ASM:141-148 · certificate-data · wrapper passes on \(\boxed{\frac{17}{5}\le k\le\frac{479}{125}}\); "\(14\,302\) boxes to maximum depth \(9\)", routes \(\{\mathrm{empty}:272,\ \mathrm{main}:3338,\ \mathrm{base}:799,\ \mathrm{dual}:6086\}\).
- **MID-12** · ASM:158-161 · **SOIC** · two hardenings: (1) "a box whose artificial outer face exceeds \(\log2\) falls back to the separated endpoint enclosure"; (2) "every positive-root lower bracket used by the shortcut is proved to lie on the ascending side of the turning point." Turning point given only in TCP:129 as \(ke^m/(k+1)\). Missing: the brackets and the "separated endpoint enclosure" formula.
- **MID-13** · ASM:170-183 · certificate-data · small-atom checker passes on \(3.30\le k\le3.64\); "\(28\,874\) boxes to maximum adaptive depth \(6\)"; table: endpoint 1531, main 142, discriminant 12520, atom 5514. (Route counts sum to 19 707, not 28 874; see Ambiguities.)
- **MID-14** · ASM:189-191 · identity · fixed auxiliary equilibrium tangent \(C+k\,m_{\log}+\lambda m_{\rm aux}-2\lambda m_{\rm actual}\) (definitions SAC:155-178; proof SAA:60-70).
- **MID-15** · ASM:207-231 · exact-rational · union: \([2.73249433298317,3.4]\cup[17/5,479/125]=[2.73249433298317,479/125]\), meeting "at the exact rational point \(17/5=3.4\)"; large-atom branch \([2.73,3.85]\) contains it.
- **MID-16** · ASM:233-236 · identity · "\(0<S\le p<2/5\)" (from \(S\le p\)); "the large branch contains equality \(p=2/5\)".
- **MID-17** · ASM:257-266, 270-272 · provenance · six source hashes + transcript hash `78efdd10…` (all six match lines 19-21, 42, 44, 46 of SHA256SUMS; transcript line 8).
- **MID-18** · ASM:274-279 · **SOIC** (partial) · assembly checker "verifies hashes, Python compilation, the exact \(p=2/5\) endpoint assignment, and the rational interval union"; "an integrity check and not a substitute". How the \(p=2/5\) assignment is encoded is not stated.
- **MID-19** · ASM:285-296 · transcendental-point · seam \(r=\frac{2751}{1000}\); "\(k(2751/1000)<479/125\)" is **explicitly NOT asserted** here. \(k(r)\) is not defined in any middle note (quantile-adjoint module). **SOIC/out-of-scope definition.**
- **MID-20** · ASM:302-303 · identity · "exact quadratic support numerator \(y+(1-2q-2y)z+2qz^2\)" (= KB (8.15)); ASM:309-312: `certify_middle_support_chord_1d.py` run "stopped without a terminal failure"; "not used in the boxed theorem". No claim.

## B. clean_middle_k_bridge.md (KB) — 67 items

Section definitions: §2 \(k\ge1+\sqrt2\), \(a\in[2k^2/(k+1)^2,2)\) (KB:50); \(b=\sqrt{2a}\), \(c=\frac{a+2}2\), \(h=\frac{2-a}2\) (KB:53-54); \(d\omega_a=\frac{dx}{\pi\sqrt{(x-a)(2-x)}}\) on \([a,2]\) (KB:61); \(d\beta_a=\frac bx d\omega_a\) (KB:69); \(\lambda=\frac{k+1-kb/a}{h}\) (KB:76); \(d\mu_{k,a}=(k+1-\frac{kb}x+\lambda(x-c))d\omega_a\) (KB:83-85); \(P_{k,a}(x)=k\log|x|+\lambda x+U^{\mu_{k,a}}(x)\) (KB:153); \(C_{k,a}\) (KB:167-170); \(r=\frac{c-b}h\) (KB:212); \(m_{\log}\) (KB:219-224); \(F^{\rm ext}\) (KB:231-232); \(F^{\rm mean}_k(m)\) (KB:248-249); \(T=k^2+S\), \(Q_k\) (KB:258-259, WFB:21-27); \(\beta_k(S)\) (KB:272); \(c_{k,a}\) (KB:283); \(\mathcal Q(k,y,S;a)\) = right side of (4.5) (KB:302-306, 323); \(R_{0,\rm up}(k,y,V)\) = right side of (5.4) (KB:362-368); \(r_{k,y,V}(q,z)\) (KB:399-407); \(H:=2-\alpha\) (KB:416); \(r_*\) (KB:423-424); \(\phi\) (KB:452-454).

- **MID-21** · KB:76 · cover-over-range · \(\lambda=\frac{k+1-kb/a}{h}\ge0\) for \(k\ge1+\sqrt2\), \(a\in[2k^2/(k+1)^2,2)\) (also KB:833-835).
- **MID-22** · KB:91-94 · identity · \(k+1-\frac{kb}{x}+\lambda(x-c)=(x-a)\left(\lambda+\frac{kb}{ax}\right)\).
- **MID-23** · KB:97 · identity · \(\mu_{k,a}\) "is a positive probability" (total mass 1 against \(\omega_a\)).
- **MID-24** · KB:99-102 · identity · \(m_1(k,a)=(k+1)c-kb+\frac{\lambda h^2}{2}\) (arithmetic mean of \(\mu_{k,a}\)).
- **MID-25** · KB:105-107 · cover-over-range (monotonicity + endpoint values) · "\(a\mapsto m_1(k,a)\) increases from \(2-1/(k+1)\) to \(2\)".
- **MID-26** · KB:113-130 · identity · with \(u=2-\sqrt{2a}\): \(a=\frac{(2-u)^2}{2}\), \(b=2-u\), \(h=\frac{u(4-u)}4\), \(c=\frac{(2-u)^2+4}{4}\), \(\lambda=\frac{4\{2-(k+1)u\}}{u(4-u)(2-u)}\), \(r=\frac{u}{4-u}\).
- **MID-27** · KB:135-141 · identity · matched deficit \(y=2-m_1=\frac{u\{(k+1)u^2-6u+8\}}{8(2-u)}\).
- **MID-28** · KB:160-170 · identity · \(P_{k,a}(x)=C_{k,a}\) on \(a\le x\le2\), \(C_{k,a}=(k+1)\log\frac h2+k\log\frac{c+b}{h}+\lambda c\).
- **MID-29** · KB:177-183 · identity · \(U^{\omega_a}=\log(h/2)\), \(U^{\beta_a}=\log x-\log((c+b)/h)\), \(U^{t\omega_a(t)}=c(1+\log(h/2))-x\) on \([a,2]\).
- **MID-30** · KB:189-198 · identity + sign · for \(1\le x<a\): \(P'_{k,a}(x)=\left(k+1-\frac{kb}{x}+\lambda(x-c)\right)\left[-\frac1{\sqrt{(a-x)(2-x)}}\right]>0\); hence \(P_{k,a}\le C_{k,a}\) on \([1,2]\).
- **MID-31** · KB:218-225 · identity · \(m_{\log}(k,a)=\log\frac{c+b}{2}-2k\log(1-r^2)+\lambda(c-b)\).
- **MID-32** · KB:231-232, 248-249 · identity · \(F^{\rm ext}_{k,a}=C_{k,a}+k\,m_{\log}+\lambda m_1\); matched \(F^{\rm mean}_k(m)=C_{k,a}+k\,m_{\log}-\lambda m\).
- **MID-33** · KB:278-290 · cover-over-range · \(\frac{d\mu_{k,a}}{dx}\le\frac{c_{k,a}}{\sqrt{2-x}}\), \(c_{k,a}=\frac{\sqrt{2-a}}{\pi}(\lambda+\frac kb)\), using monotonicity of \(\sqrt{x-a}\), \(\sqrt{x-a}/x\) on \([a,2]\) ("uses \(2a\ge2\)").
- **MID-34** · KB:291-295 · cover-over-range (one scale-free parameter \(s/r\)) · \(\int_0^\infty{\bf1}_{|u-s|<r}\log\frac r{|u-s|}\,\frac{du}{\sqrt u}\le4\sqrt r\).
- **MID-35** · KB:329-334 · cover-over-range (1-D) · \(\log(2-t)\ge(1-t)\log2+(\log2-\frac12)t(1-t)\), \(0\le t\le1\).
- **MID-36** · KB:340-347 · identity + monotonicity · bracket \(\log2-\frac12-\sum_{n\ge2}\frac{t^{n-2}}{n2^n}\ge0\), "decreases to zero at \(t=1\)" (i.e. \(\sum_{n\ge2}\frac1{n2^n}=\log2-\frac12\)).
- **MID-37** · KB:381 · identity · \(\sum_{j\ne i}q_j(z-y_j)^2=V+(z-y)^2\) (atom \(i\) at deficit \(z\)).
- **MID-38** · KB:432-441 · identity · stationarity \((1-q)(z-y)(2-z)=k\{V+(z-y)^2\}\) ⟺ with \(u=z-y\): \((k+1-q)u^2-(1-q)(2-y)u+kV=0\).
- **MID-39** · KB:512-526 · identity · for \(\ell(q)>0\), (7.5) ⟺ \(k\log(2-z)+\frac{1-q}{2}\log\frac{V+(z-y)^2}{1-q}+q\log\{q\ell(q)\}\le0\) for every \(z\in[0,H]\).
- **MID-40** · KB:557-559 · cover-over-range · \(A_H(z):=z+y_o-\frac{2zy_o}{H}\le A_1(z):=z+y_o-2zy_o\) for \(H\le1\).
- **MID-41** · KB:563-577 · cover-over-range · \(t=qz/y\), \(0\le t\le T(q,y)=\min\{1,q/y\}\); \(\frac{A_H(z)}{y/(1-q)}\le1+\frac{1-2q}{q}t\) (endpoint values \(y/(1-q)\), \(y/q\)).
- **MID-42** · KB:583 · identity · \(\frac{2-z}2=1-\frac y{2q}t\).
- **MID-43** · KB:590-607 · identity · \(a=\frac y{2q}\), \(b=\frac{1-2q}{q}\), \(\Psi_{k,y,q}(t)=k\log(1-at)+(1-q)\log(1+bt)\) concave on \([0,T]\); stationary \(t_*=\frac{(1-q)b-ka}{ab(k+1-q)}\).
- **MID-44** · KB:613-625 · identity (definition of the bound) · \(r_{\rm ch}(q;k,y)=2^{-k/q}\left(\frac y{1-q}\right)^{-(1-q)/q}\exp[-\frac1q\max_{0\le t\le T}\Psi]\).
- **MID-45** · KB:642-646 · cover-over-range · \(A+y\le1\Rightarrow C(A,y)\ge\int_0^1s\,ds=\frac12\).
- **MID-46** · KB:652-661 · cover-over-range (signs) · \(f_x=\frac kx-\frac1A+VC_A(A,y)\le k\); \(x\ge1\), \(C_A<0\).
- **MID-47** · KB:664-666 · cover-over-range · \(\alpha'(V)\ge\frac1{2k}\) on the ascending root branch.
- **MID-48** · KB:672-678 · identity + inequality · \(\frac d{dV}\{2R_{0,\rm up}(V)\}=\frac{2(\log2-\frac12)}kR_{0,\rm up}(V)<\frac1{2k}\) (uses \(R_{0,\rm up}<1\)).
- **MID-49** · KB:680-681 · transcendental-point · \(2(\log2-\tfrac12)<1/2\).
- **MID-50** · KB:708-712 · identity · \(H=1\) support numerator \(D(q,y,z)=y+(1-2q-2y)z+2qz^2\).
- **MID-51** · KB:718-728 · definition · \(\Phi(q;k,y)=\frac1q\exp[-\frac1q\max_{0\le z\le\min\{1,y/q\}}\{k\log(2-z)+(1-q)\log\frac{D(q,y,z)}{1-q}\}]\).
- **MID-52** · KB:732-744 · identity · "derivative numerator of the exponent in (8.16) is a concave quadratic \(P(z)\)"; \(P(1/2)=\frac{1-q}{2}\{3(1-2y)-k\}\), \(P'(1/2)=6q(1-q)-(k+1-q)(1-2y)\). **\(P(z)\) itself is not printed** (normalization implicit; a normalization consistent with both printed values is \(P(z)=(1-q)(2-z)\partial_zD-kD\) — our reading, not his text).
- **MID-53** · KB:747-754 · cover-over-range · on \(k\ge3.3\), \(0.07\le y\le0.16\), \(0<q\le2/5\): both \(P(1/2)<0\) and \(P'(1/2)<0\). (Unbounded above in \(k\).)
- **MID-54** · KB:755-760 · identity · max of exponent among \(z=0\), \(z=\min\{1/2,y/q\}\), and the larger root of \(P\) when between them.
- **MID-55** · KB:764-770 · cover-over-range (signs) · \(\partial D/\partial y=1-2z\ge0\) on \(0\le z\le1/2\); exponent nondecreasing in \(k\); "a whole \((k,y)\)-box is covered by checking its exact upper-right corner".
- **MID-56…62** · KB:783-791 · table-row · **DIAG** ("diagnostics rather than certified claims", KB:781) — support-chord discovery margin:
  - MID-56 · KB:785 · \(k=3.30\): \(0.02844\)
  - MID-57 · KB:786 · \(k=3.40\): \(0.02083\)
  - MID-58 · KB:787 · \(k=3.50\): \(0.01435\)
  - MID-59 · KB:788 · \(k=3.60\): \(0.00884\)
  - MID-60 · KB:789 · \(k=3.62\): \(0.00785\)
  - MID-61 · KB:790 · \(k=3.70\): \(0.00419\)
  - MID-62 · KB:791 · \(k=3.80\): \(0.00028\)
- **MID-63…69** · KB:793-805 · table-row · **DIAG** — "With \(p_0=0.4\), direct high-precision optimization of (8.1) … margins over \(D\)":
  - MID-63 · KB:799 · \(k=3.20\): \(0.03819\)
  - MID-64 · KB:800 · \(k=3.40\): \(0.01932\)
  - MID-65 · KB:801 · \(k=3.50\): \(0.01244\)
  - MID-66 · KB:802 · \(k=3.60\): \(0.00687\)
  - MID-67 · KB:803 · \(k=3.65\): \(0.00451\)
  - MID-68 · KB:804 · \(k=3.70\): \(0.00240\)
  - MID-69 · KB:805 · \(k=3.75\): \(0.00053\)
- **MID-70** · KB:807-821 · transcendental-point · **DIAG** · at \(k=3.60\) apparent worst point \(y=0.08246927\ldots\), \(S=0.30167161\ldots\), \(V=0.04960681\ldots\), \(M_{\rm var}=1.81011909\ldots\); both radius branches of (8.1) \(=0.01558991\ldots\). (Equation tag "(8.2)" at KB:816 duplicates tag (8.2) at KB:560.)
- **MID-71** · KB:853-856 · cover-over-range · \(|s-z|\le s+z-\frac{2sz}{H}\) for \(0\le s,z\le H\).
- **MID-72** · KB:874-878 · identity · with \(r=1-p\), \(y_o=\frac{y-pz}r\), \(A(z)=z+y_o-\frac{2zy_o}H\): \(rA(z)=y+\left(1-2p-\frac{2y}{H}\right)z+\frac{2p}{H}z^2\) (convex).
- **MID-73** · KB:884-886 · identity · \(A(0)=\frac y{1-p}\), \(A(y/p)=\frac yp\).
- **MID-74** · KB:889-891 · cover-over-range · \(p\ge1/2\Rightarrow A(z)\le A(0)\) on \([0,y/p]\).
- **MID-75** · KB:893-899 · cover-over-range · \(2/5\le p\le1/2\), \(t=pz/y\in[0,1]\): \(\frac{A(z)}{A(0)}\le1+\frac{1-2p}{p}t\).
- **MID-76** · KB:905-912 · identity · \(\psi(t)=k\log(1-\frac y{2p}t)+(1-p)\log(1+\frac{1-2p}{p}t)\), concave, \(\psi(0)=0\).
- **MID-77** · KB:915-918 · identity · \(\psi'(0)\le0\iff ky\ge2(1-p)(1-2p)\).
- **MID-78** · KB:921-922 · exact-rational (cover in \(p\)) · for \(2/5\le p\le1/2\), \(2(1-p)(1-2p)\le6/25\).
- **MID-79** · KB:924-926, 1017-1018 · cover-over-range · \(k2^{-k}>\frac6{25}\) for \(2.73\le k\le3.85\); "certified margin in (10.9) is greater than \(0.0262942599\)". (= MID-5)
- **MID-80** · KB:933-935 · identity (evaluation) · \(R_{\rm big}\ge2^{-k/p}\left(\frac{y}{1-p}\right)^{-(1-p)/p}\) (value at \(z=0\)).
- **MID-81** · KB:938-944 · identity · \(\frac{d}{dp}\log(\text{RHS})=\frac{k\log2+\log(y/(1-p))-p}{p^2}\).
- **MID-82** · KB:947-949 · cover-over-range · with \(y>2^{-k}\): numerator \(>-\log(1-p)-p>0\) (\(0<p<1\)).
- **MID-83** · KB:951-954 · identity · at \(p=2/5\): \(R_{\rm big}\ge2^{-5k/2}\left(\frac{3}{5y}\right)^{3/2}\).
- **MID-84** · KB:968-973 · cover-over-range · \(\ell_2(k)\le\rho(k)\).
- **MID-85** · KB:978-985 · identity · \(\mathcal J_k\ge1+\ell_2(k)+\frac y{k-1}+C(k)y^{-3/2}\), \(C(k)=2^{1-5k/2}(\frac35)^{3/2}\).
- **MID-86** · KB:988-1000 · identity · minimizer \(y_*=[\frac32C(k)(k-1)]^{2/5}\), minimum of last two terms \(=\frac{5y_*}{3(k-1)}\).
- **MID-87** · KB:1003-1021 · cover-over-range · 384-bit Arb "on rational \(k\)-cells of width \(1/100\)": \(\boxed{\mathcal J_k>D\ \text{if}\ 2.73\le k\le3.85,\ \max_iq_i\ge\frac25}\); i.e. the finite statement \(1+\ell_2(k)+\frac{5y_*}{3(k-1)}>D\) on \([2.73,3.85]\) (explicit form at CDA:352-356, L84:210-228). Margin "greater than \(0.0029329680\)" (KB:1017-1018). (= MID-4)

(Item count B: MID-21 … MID-87 inclusive = 67 entries.)

## C. clean_middle_large_atom.md (MLA) — 23 items (module NOT used by the assembly; ASM uses the z0 version)

Section definitions: \(a_k(y),r_k(y)\) (MLA:49); \(t=ka^{-k-1}>1\) (MLA:72); \(A=z+y_o-\frac{2zy_o}H\), \(H=2-a\) (MLA:144, 157); \(s=\min\{p,r\}\) (MLA:166); \(A_0=k\log2\) (MLA:185); \(B(k,y)\) (MLA:219-228); \(\varepsilon(k)=2-(k+1)k^{-k/(k+1)}\) (MLA:234-235).

- **MID-88** · MLA:31-37 · cover-over-range · \(\boxed{2.73249433298317\le k\le3.62,\ p\ge\frac25\Rightarrow\mathcal J_k>D}\) (`certify_middle_large_atom.py`, 384-bit).
- **MID-89** · MLA:60-62 · identity · \(a_k(0)=1\), \(r_k(0)=\rho(k)\).
- **MID-90** · MLA:67-68 · identity · \(y=2-a-a^{-k}\), \(y=2+r-r^{-k}\).
- **MID-91** · MLA:71 · cover-over-range · \(r_k(y)\) convex in \(y\).
- **MID-92** · MLA:75-77 · identity · \(a_k''(y)=\frac{k(k+1)a^{-k-2}}{(ka^{-k-1}-1)^3}\).
- **MID-93** · MLA:82-84 · identity + inequality · \(a\frac{d}{da}\log a_k''=-(k+2)+\frac{3(k+1)t}{t-1}>2k+1>0\).
- **MID-94** · MLA:87 · identity · \(a_k''(0)=k(k+1)/(k-1)^3\).
- **MID-95** · MLA:90-93 · identity · \(a_k'(0)=\frac1{k-1}\), \(r_k'(0)=\frac{\rho}{2k+(k+1)\rho}\).
- **MID-96** · MLA:123-130 · cover-over-range · \(\ell_2(k)\le\rho(k)\); \(x\mapsto\frac x{2k+(k+1)x}\) increasing.
- **MID-97** · MLA:166-169 · cover-over-range · \(A\le z+y_o\le\frac ys\), \(s=\min\{p,r\}\).
- **MID-98** · MLA:184-189 · identity + inequality · on \(p\le1/2\): log-derivative of RHS of (3.5) \(=\frac{A_0-p+1+\log(y/p)}{p^2}\ge\frac{1-p-\log p}{p^2}>0\) (using \(y\ge2^{-k}=e^{-A_0}\)).
- **MID-99** · MLA:193-197 · identity + inequality · on \(p\ge1/2\): \(\frac{A_0-p+\log(y/(1-p))}{p^2}\ge\frac{-p-\log(1-p)}{p^2}>0\); "formulas agree at \(p=1/2\)".
- **MID-100** · MLA:201-205 · identity · \(p\ge2/5\Rightarrow\sum_iR_i\ge2^{-5k/2}\left(\frac{2}{5y}\right)^{3/2}\) (note \(2/(5y)\), not \(3/(5y)\)).
- **MID-101** · MLA:212-228 · definition of the decided quantity · \(B(k,y)=1+\ell_2+[\frac1{k-1}+\frac{\ell_2}{2k+(k+1)\ell_2}]y+\frac{k(k+1)}{2(k-1)^3}y^2+2\,2^{-5k/2}(\frac2{5y})^{3/2}\); claim \(B(k,y)>D\) (4.1).
- **MID-102** · MLA:233-235 · identity (analytic cap) · \(y\le\varepsilon(k)=2-(k+1)k^{-k/(k+1)}\).
- **MID-103** · MLA:238 · cover-over-range · "\(2^{-k}\) decreases and \(\varepsilon(k)\) increases".
- **MID-104** · MLA:241-245 · exact-rational (containment) · domain ⊂ rectangle \(2.73249433298317\le k\le3.62\), \(\frac{81}{1000}\le y\le\frac{157}{500}\).
- **MID-105** · MLA:250-252 · transcendental-point · \(2^{-3.62}>\frac{81}{1000}\).
- **MID-106** · MLA:250-252 · transcendental-point · \(\varepsilon(3.62)<\frac{157}{500}\).
- **MID-107** · MLA:255-258 · identity + sign · \(\partial_y^2B=\) positive constant \(+\) positive multiple of \(y^{-7/2}\) (strict convexity in \(y\)).
- **MID-108** · MLA:260-262 · certificate-data · "888 exact rational cells: one initial cell ending at \(2.733\), followed by cells of width \(1/1000\)" (on \([2.73249433298317,3.62]\)).
- **MID-109** · MLA:264-271 · **SOIC** · per cell: Arb proves \(\partial_yB<0\) at left bracket, \(>0\) at right bracket uniformly on the \(k\)-cell; evaluates \(B\) on the \((k,y)\) box; compares to \(D\) upper. Brackets are mpmath proposals, not printed.
- **MID-110** · MLA:273-281 · certificate-data · worst cell \(3.619\le k\le3.62\), stationary point "near \(y=0.0933\)"; "natural interval evaluation on that whole cell gives a strict lower bound above \(D\)". **No margin printed; no transcript in the release.**

## D. clean_large_atom_middle_bridge.md (LAB) — 19 items (independent cross-check; not needed by assembly)

Section definitions: \(m=2-y\) (LAB:74); \(a_k(y)\), \(r_k(y)\) (LAB:85, 92); \(H=2-a_k(y)\) (LAB:139); \(r=1-p\), \(y_o\) (LAB:150); \(A=z+y_o-\frac{2zy_o}H\) (LAB:174); \(\mathcal R(k,y,p,z)=\exp[\frac{-k\log(2-z)-r\log A}{p}]\) (LAB:183-186); \(t=pz/y\) (LAB:199); \(a(k)=\frac1{k-1}\), \(c(k)=2^{1-5k/2}(\frac35)^{3/2}\) (LAB:317-318); \(B(k)\) (LAB:358-366).

- **MID-111** · LAB:50-58 · cover-over-range · Theorem 1.1: \(\frac{273}{100}\le k\le4\), \(y>2^{-k}\), \(p\ge\frac25\Rightarrow\mathcal J_k>D\).
- **MID-112** · LAB:61 · bracket (truncated print) · \(D=1.83443047576266\ldots\).
- **MID-113** · LAB:111-120 · cover-over-range + identity · both roots increasing and convex in \(y\); \(a_k'(0)=1/(k-1)\), \(r_k'(0)>0\).
- **MID-114** · LAB:133-139 · cover-over-range · \(b^k(2-y-b)\ge1\Rightarrow b\ge a_k(y)\) (for \(b\) in \((0,d_1)\)), so \(0\le y_i\le H\).
- **MID-115** · LAB:161-163 · cover-over-range · \(|s-z|\le z+s-\frac{2zs}{H}\) on \([0,H]^2\). (DUP of MID-71)
- **MID-116** · LAB:203-211 · identity · \(\frac{A}{y/r}=1+\frac{1-2p}{p}t-\frac{2y}{pH}t(1-t)\).
- **MID-117** · LAB:213-214 · cover-over-range · \(p\ge1/2\Rightarrow\) (3.6) \(\le1\Rightarrow\mathcal R(z)\ge\mathcal R(0)\).
- **MID-118** · LAB:216-222 · cover-over-range · \(2/5\le p\le1/2\): \(\log\frac{A}{y/r}\le\frac{(1-2p)z}{y}\).
- **MID-119** · LAB:228 · cover-over-range · \(\log\frac2{2-z}=-\log(1-z/2)\ge\frac z2\).
- **MID-120** · LAB:235-244 · identity + inequality · \(p\log\frac{\mathcal R(z)}{\mathcal R(0)}=k\log\frac2{2-z}-r\log\frac{A}{y/r}\ge z(\frac k2-\frac{r(1-2p)}y)\).
- **MID-121** · LAB:247-251 · exact-rational (cover in \(p\)) · \(2r(1-2p)\le\frac6{25}\) on \(2/5\le p\le1/2\).
- **MID-122** · LAB:254-259, 392 · cover-over-range · \(k2^{-k}>\frac6{25}\) for \(\frac{273}{100}\le k\le4\); margin "\(k2^{-k}-\frac6{25}>0.0093728249\)" (LAB:392); L84:281 gives \(0.00937282498474814929\).
- **MID-123** · LAB:265-271 · identity · \(\mathcal R(k,y,p,0)=2^{-k/p}\left(\frac{1-p}{y}\right)^{(1-p)/p}\).
- **MID-124** · LAB:274-290 · identity + inequality · \(p^2F'(p)=k\log2-\log\frac{1-p}{y}-p>-\log(1-p)-p>0\) (using \(y>2^{-k}\)).
- **MID-125** · LAB:293-300 · identity · \(R_i\ge2^{-5k/2}\left(\frac3{5y}\right)^{3/2}\).
- **MID-126** · LAB:322-332 · identity/inequality · for \(a,c,y>0\): \(ay+cy^{-3/2}\ge\frac53a^{3/5}\left(\frac{3c}2\right)^{2/5}\), equality at \(y=(3c/(2a))^{2/5}\).
- **MID-127** · LAB:345-350 · cover-over-range · \(x\mapsto(2+x)^{-1/k}\) decreasing with fixed point \(\rho(k)\); \(\ell_0\le\rho\le u_1\), \(\ell_2\le\rho\).
- **MID-128** · LAB:353-367, 372-377 · cover-over-range · \(B(k):=1+\ell_2(k)+\frac53\left(\frac1{k-1}\right)^{3/5}\left[\frac32\,2^{1-5k/2}\left(\frac35\right)^{3/2}\right]^{2/5}>D\), checked with **256-bit** Arb "on the 127 rational cells of width \(1/100\) covering \([\frac{273}{100},4]\)".
- **MID-129** · LAB:379-399 · certificate-data · uses \(D<1.834430475762661711090753635124786145\); "\(B(k)-D>0.0013478109\)" (L84:280: \(0.00134781091700797969\)); "Both worst cells are contained in \([3.99,4]\)". **No transcript in the release.**

## E. clean_abel_chebyshev_middle.md (ACM) — 27 items

Section definitions: \(y_i=2d_i-3=\cos\theta_i\) (ACM:69); \(S\), \(M_n=\sum_iq_iT_n(y_i)\) (ACM:74-76); \(m,G\) (ACM:155); \(Y\) (ACM:169); \(g(k)\) (ACM:176); \(L\) (ACM:199); \(I_{\rm off}=2\sum_{i<j}q_iq_j\log|d_i-d_j|\) (ACM:136-138); \(R_0,T\) (ACM:226); \(\widetilde E=2km+I_{\rm off}\) (ACM:231); \(w_i\) weights \(k^2/T,q_i^2/T\) (ACM:245); \(\Lambda(k,m,S,r)\) (ACM:279-286); \(\Phi(z)\) (ACM:297); \(a(k,G),b(k,G)\) (ACM:329); \(M_0\) (ACM:339); \(\mathcal B(k,m,S,r)=M_0(k,e^m)-2e^{-m/k}+2e^{\Lambda}\) (ACM:352-356); \(S(r,m)\) (ACM:382-384); \(H_{2/5}(S)\) (ACM:431-432).

- **MID-130** · ACM:47-53 · cover-over-range · certificate "checks the resulting scalar inequality on \(2.73249433298317\le k\le\frac{17}{5}\)". (Decided statement: P04 (3.6) on P04 (3.7) — MID-162.)
- **MID-131** · ACM:80-93 · cover-over-range · \(|e^{iu}-e^{iv}|\le r^{-1/2}|1-re^{i(u-v)}|\) for \(0<r<1\); squared form \(r(2-2\cos(u-v))\le(1-r)^2+r(2-2\cos(u-v))\).
- **MID-132** · ACM:97-102 · identity · \(|d_i-d_j|=\frac14|e^{i\theta_i}-e^{i\theta_j}||e^{i\theta_i}-e^{-i\theta_j}|\).
- **MID-133** · ACM:108-111 · identity · \(\log|1-re^{it}|=-\sum_{n\ge1}\frac{r^n}n\cos(nt)\).
- **MID-134** · ACM:116-120 · cover-over-range · \(\log|d_i-d_j|\le-\log(4r)-2\sum_{n\ge1}\frac{r^n}nT_n(y_i)T_n(y_j)\).
- **MID-135** · ACM:125-128 · identity · \(2\sum_{i<j}q_iq_jT_n(y_i)T_n(y_j)=M_n^2-\sum_iq_i^2T_n(y_i)^2\).
- **MID-136** · ACM:173-177 · identity (separator ⟺ root existence) · \(G\ge g(k)=(k+1)k^{-k/(k+1)}\) ("exactly the condition that the first equation has such a root", ACM:334-335).
- **MID-137** · ACM:180 · cover-over-range (1-D) · "On the range (1.4), \(g(k)>3/2\)" i.e. \(g(k)>3/2\) for \(2.73249433298317\le k\le17/5\).
- **MID-138** · ACM:189-194 · identity + inequality · \(M_2=2\sum_iq_iy_i^2-1\ge2M_1^2-1\).
- **MID-139** · ACM:235-239 · identity · \(-k^2\log R_0-\sum_iq_i^2\log R_i=\widetilde E\).
- **MID-140** · ACM:259-263 · cover-over-range · \(q_i\le\sqrt S\Rightarrow-2\sum_iq_i^2\log q_i\ge-S\log S\).
- **MID-141** · ACM:301-307 · identity · \(\log\Phi(z)=\frac1k\sum_{\ell\ge1}\frac{z^\ell}{\ell}\sum_iq_id_i^{-\ell}\).
- **MID-142** · ACM:360-364 · definition (validity domain) · (5.7) valid for \(\log g(k)\le m\le\log2\), \(0<S\le1\), \(0<r<1\).
- **MID-143** · ACM:369-386 · identity · \(\partial_r\)(energy bound)\(=0\iff-\frac{1-S}r+\frac{2S}{1-r}-2Y^2-2rL^2=0\iff S=S(r,m)=\frac{1-r}{1+r}(1+2rY^2+2r^2L^2)\).
- **MID-144** · ACM:389-390 · cover-over-range · for fixed \(m\), \(S(r,m)\) strictly decreasing from 1 to 0 on \(r\in(0,1)\).
- **MID-145** · ACM:390-402 · cover-over-range (polynomial) · with \(A=Y^2\), \(B=L^2\), \(0\le A,B\le1\): \(2\{A-1-2rA+2rB-r^2A-2r^2B-2r^3B\}<0\) (numerator of \(\partial_rS\) over \((1+r)^2\)); case split on sign of \(1-r-r^2\).
- **MID-146** · ACM:404-406 · cover-over-range · energy bound \(\to+\infty\) at \(r\to0,1\) for \(0<S<1\); unique minimizer.
- **MID-147** · ACM:410-421 · definition (raw target; superseded) · \(\mathcal B(k,m,S(r,m),r)>D\) on \(2.73249433298317\le k\le\frac{17}{5}\), \(\log g(k)\le m\le\log2\), \(0\le r\le1\).
- **MID-148** · ACM:428-436 · identity + monotonicity · \(H_{2/5}(S)=\max\{-S\log S,-2S\log\frac25\}\); "two terms meet at \(S=4/25\)"; increasing on \((0,2/5)\).
- **MID-149** · ACM:442-446 · transcendental-point · \(S\left(\frac9{20},\log g\left(\frac{17}{5}\right)\right)>0.4390077>\frac25\). (More digits: MID-166.)
- **MID-150** · ACM:448 · **SOIC** · "The limiting tail \(r\ge199/200\) is handled separately." (formula not given; see MID-169)
- **MID-151** · ACM:454-464 · transcendental-point · **DIAG** · worst point \(k=3.4\), \(m\approx0.63095429\), \(r\approx0.85291567\), \(S(r,m)\approx0.16\).
- **MID-152** · ACM:467-474 · transcendental-point · **DIAG** · \(\mathcal B_{2/5,\delta}\approx1.83520132\), \(\mathcal B_{2/5,\delta}-D\approx7.71\cdot10^{-4}\). (\(\mathcal B_{2/5,\delta}\) = RHS of P04 (3.6); not separately defined.)
- **MID-153** · ACM:477-479 · **SOIC** · "verified sublevel test points for the two roots in (5.5)" — test points not printed.
- **MID-154** · ACM:482-503 · certificate-data · (7.3) \(\mathcal J_k>D\) on \([2.73249433298317,\frac{17}5]\); \(391\,741\) core boxes, \(18\,307\) tail boxes; (7.4) \(1.834430478535707485\ldots>D\); (7.5) \(1.845459668599940823\ldots>D\). (DUP of MID-6…9)
- **MID-155** · ACM:508-509 · pointer · earlier uncapped certificate through exact \(k=3.3\) in `certify_abel_chebyshev_middle_3p3.py` (see MID-199, and T33 items MID-324…326).
- **MID-156** · ACM:513-527 · identity · \(q_i=Q_i/Q\), \(k=K/Q\), \(P(x)=x^K\prod_i(x-d_i)^{Q_i}\): \(W=Q^{-1}\log|P|\), \(R_i=|d_i^K\prod_{j\ne i}(d_i-d_j)^{Q_j}|^{-1/Q_i}\).

## F. clean_abel_chebyshev_p04_extension.md (P04) — 18 items

Section definitions: \(\mathcal J_k,p,S\) (P04:18-19); \(H_{2/5}\) (P04:81-82); \(m,G,Y,L,T\) (P04:111-117); \(S(r,m)\) (P04:123-125); \(\delta=3/1000\) (P04:136); \(P_\delta\) = DRA (4.7) (P04:140); \(\Lambda_{2/5}=\frac1T[T\log T-2k^2\log k+H_{2/5}(S)-2km+(1-S)\log(4r)+2S\log(1-r)+P_\delta]\) (P04:145-153); \(a,b\) (P04:158-163).

- **MID-157** · P04:36-40 · cover-over-range (cited) · large-atom theorem "for \(2.73\le k\le4\) and \(y>2^{-k}\)": \(p\ge\frac25\Rightarrow\mathcal J_k>D\). (= MID-111; LAB states \(273/100\).)
- **MID-158** · P04:46 · identity · \(p<\frac25\), \(S\le p<\frac25\).
- **MID-159** · P04:69-74 · cover-over-range · \(p<2/5\Rightarrow-2\sum_iq_i^2\log q_i\ge-2S\log\frac25\).
- **MID-160** · P04:87-91 · identity · \(-S\log S=-2S\log\frac25\) at \(S=(\frac25)^2=\frac4{25}\).
- **MID-161** · P04:94-99 · cover-over-range · on \(0<S\le4/25\) first expression active and increasing; on \(4/25\le S<2/5\) second active and increasing; \(H_{2/5}\) increasing on \((0,2/5)\).
- **MID-162** · P04:167-182 · cover-over-range (THE decided Abel–Chebyshev statement) · \(a+b-2e^{-m/k}+2e^{\Lambda_{2/5}}>D\) for \(2.73249433298317\le k\le\frac{17}{5}\), \(\log g(k)\le m\le\log2\), \(0<S<\frac25\) (parametrized by \(r\) via \(S(r,m)\)).
- **MID-163** · P04:186-196 · certificate-data (procedure) · per rational \((k,m,r)\)-box: outward \(S_0\le S(r,m)\le S_1\); discard if \(S_0\ge2/5\); else \(S_1\leftarrow\min\{S_1,2/5\}\).
- **MID-164** · P04:198-199 · cover-over-range (signs) · \(S(r,m)\) decreases in \(r\), increases in \(m\); \(\log g(k)\) decreases in \(k\).
- **MID-165** · P04:129 · cover-over-range · \(S(\cdot,m)\) bijection \(r\in(0,1)\to S\in(1,0)\). (DUP MID-144)
- **MID-166** · P04:200-208 · transcendental-point · \(S\left(\frac9{20},\log g\left(\frac{17}{5}\right)\right)>0.4390077376538258546>\frac25\). Full ball T34:2: \([0.439007737653825854624793945987299542303159874510268069789656763569534883524353056509862831619513523324108463849872\ \pm4.63\text{e-}115]\).
- **MID-167** · P04:211-222 · certificate-data · consequence \(r>\frac9{20}\); adaptive core covers \(\frac9{20}\le r\le\frac{199}{200}\).
- **MID-168** · P04:225-231 · cover-over-range · \(\epsilon=1-r\le1/200\Rightarrow S(r,m)\le\frac{5\epsilon}{2-\epsilon}\).
- **MID-169** · P04:233-234 · **SOIC** · "the elementary \(\epsilon(-\log\epsilon)\) estimate yields a uniform tail lower bound" — the tail lower-bound formula and the \(18\,307\) \((k,m)\) boxes are not given.
- **MID-170** · P04:242-255 · **SOIC** (implementation choices, stated qualitatively) · (1) infeasibility tested against Arb \(\log g(k_1)\); (2) top edge above \(\log2\) uses \(a(k,G)\ge1\); (3) \(S\)-cells intersected with \(S<2/5\); (4) entropy lower bound \(H_{2/5}(S_0)\); (5) quotient denominators by sign of outward lower numerator; (6) support cap \(1-Y_0^2\), boxwise max of \(S^{3/2}(1-\sqrt S)\), min of two branches. Box schedule not printed.
- **MID-171** · P04:262-284 · certificate-data · (6.1) \(\mathcal J_k>D\) (\(2.73249433298317\le k\le\frac{17}{5}\)); \(391\,741\) terminal core boxes; (6.2) \(1.834430478535707485\ldots>1.834430475762661711090753635124786145>D\).
- **MID-172** · P04:287-292 · certificate-data · tail: \(18\,307\) rational \((k,m)\)-boxes; (6.3) \(1.845459668599940823\ldots>D\).
- **MID-173** · P04:301-306 · transcendental-point · **DIAG** · capped relaxation "tends to pin at \(S=\frac4{25}\)".
- **MID-174** · P04:313-315 · transcendental-point · **DIAG** · raw capped surrogate crosses below \(D\) near \(k\approx3.3894\); fixed-\(\delta\) refinement ceiling "roughly \(k\approx3.41\)".

## G. clean_abel_chebyshev_delta_refinement_audit.md (DRA) — 27 items

Section definitions: \(y_i=2d_i-3\), \(S\), \(C_n=\sum_iq_iT_n(y_i)\) (DRA:18-20); \(D_n=\sum_iq_i^2T_n(y_i)^2\) (DRA:43); \(m\), \(Y=2e^m-3\) (DRA:57-58); \(x=C_1\), \(V=\sum_iq_i(y_i-x)^2\) (DRA:65-66); \(A=\sum_iq_id_i=\frac{3+x}2\) (DRA:73); \(Q(i)=q_i\), \(Z(i)=y_i-x\) (DRA:123); \(P\) (DRA:184-186); \(\delta=\frac3{1000}\), \(X=\min\{1,Y+\delta\}\) (DRA:206-208); \(P_{\rm hi}\) (DRA:219-220); \(\overline V\) (DRA:230-235); \(\overline D_1\) (DRA:242-248); \(L\) (DRA:254); \(P_{\rm lo}\) (DRA:261-262); \(P_\delta=\min\{P_{\rm lo},P_{\rm hi}\}\) (DRA:270); box quantities \(Y_j,X_j\) (DRA:313-314), \(\overline V_{\rm box}\) (DRA:336-340), \(F(S)\) (DRA:347), \(G_{\rm box},P_{\rm lo,box},P_{\rm hi,box}\) (DRA:364-375), \(L_0,L_{X,0}\) (DRA:381-382).

- **MID-175** · DRA:30-37 · cover-over-range · \(I_{\rm off}\le-(1-S)\log(4r)-2\sum_{n\ge1}\frac{r^n}nC_n^2+2\sum_{n\ge1}\frac{r^n}nD_n\).
- **MID-176** · DRA:78-80 · identity · \(V=4\sum_iq_i(d_i-A)^2\).
- **MID-177** · DRA:83-86 · cover-over-range · on \(1\le t\le2\): \(-1\le(\log t)''=-t^{-2}\le-\frac14\).
- **MID-178** · DRA:91-95 · cover-over-range · \(\log A-\frac12\operatorname{Var}(d)\le m\le\log A-\frac18\operatorname{Var}(d)\).
- **MID-179** · DRA:100-107 · cover-over-range · \(8(\log\frac{3+x}2-m)\le V\le32(\log\frac{3+x}2-m)\).
- **MID-180** · DRA:111-115 · cover-over-range · \(V\le1-x^2\).
- **MID-181** · DRA:131-136 · cover-over-range · \(\operatorname{Var}(Q)=\sum_iq_i^3-S^2\le pS-S^2=S(p-S)\).
- **MID-182** · DRA:139-149 · identity + inequality · \(D_1=Sx^2+2x\,\mathbb E(QZ)+\mathbb E(QZ^2)\le Sx^2+2x\sqrt{S(p-S)V}+pV\).
- **MID-183** · DRA:152-166 · cover-over-range · \(x>0\) in the middle range; \(D_1\le\min\{S,\ Sx^2+2x\sqrt{S(\sqrt S-S)V}+\sqrt S\,V\}\) (RHS of (3.2) increasing in \(p\), \(p\le\sqrt S\)).
- **MID-184** · DRA:168-173 · identity · \(C_2=2(x^2+V)-1\).
- **MID-185** · DRA:176-188 · identity · \(I_{\rm off}\le-(1-S)\log(4r)-2S\log(1-r)-P\), \(P=2rx^2+r^2(2(x^2+V)-1)^2+2r(S-D_1)\).
- **MID-186** · DRA:191-197 · cover-over-range · \(C_2^2\ge(\max\{0,2x^2-1\})^2\).
- **MID-187** · DRA:216-221 · cover-over-range · branch \(x\ge X\): \(P\ge P_{\rm hi}=2rX^2+r^2(\max\{0,2X^2-1\})^2\).
- **MID-188** · DRA:226-248 · cover-over-range (monotonicity) · RHS of upper (2.5) increasing in \(x\); every term of (3.3) increasing in \(x\) and \(V\); hence \(V\le\overline V\), \(D_1\le\overline D_1\).
- **MID-189** · DRA:258-273 · identity · \(P\ge P_{\rm lo}\) on \(Y\le x\le X\); \(P\ge P_\delta=\min\{P_{\rm lo},P_{\rm hi}\}\).
- **MID-190** · DRA:289-297 · cover-over-range · old penalty \(2rY^2+r^2L^2\) recovered as a limit; (4.8) "can never weaken" it.
- **MID-191** · DRA:318-332 · identity + monotonicity · \(Y,X\) nondecreasing in \(m\); \(1-Y^2\) and \(\log\frac{3+X}2-m\) nonincreasing in \(m\); before \(X=1\) the latter equals \(\log(1+\frac\delta{2e^m})\), after it \(\log2-m\); continuous at the join.
- **MID-192** · DRA:347-358 · exact-rational · \(F(S)=S(\sqrt S-S)=S^{3/2}(1-\sqrt S)\) has its unique interior maximum at \(S=\frac9{16}\).
- **MID-193** · DRA:360-397 · definition + cover · \(G_{\rm box}=S_0(1-X_1^2)-2X_1\sqrt{F_{\max}\overline V_{\rm box}}-\sqrt{S_1}\overline V_{\rm box}\); \(P_{\rm lo,box}=2r_0Y_0^2+r_0^2L_0^2+2r_0\max\{0,G_{\rm box}\}\); \(P_{\rm hi,box}=2r_0X_0^2+r_0^2L_{X,0}^2\); \(P\ge\min\{P_{\rm lo,box},P_{\rm hi,box}\}\); support cap must use \(1-Y_0^2\), not \(1-X_1^2\).
- **MID-194** · DRA:399-412 · cover-over-range · (5.7) bijection \(r\in[0,1]\to S\in[1,0]\) for fixed \(m\). (DUP MID-144)
- **MID-195** · DRA:419-428 · identity + **SOIC** · \(\partial_S[(S-1)\log(4r)]=\log(4r)\) changes sign at \(r=1/4\); "insert \(1/4\) as an exact rational grid edge and branch on the sign of \(\log(4r_0)\)" — which option the executable uses is not stated.
- **MID-196** · DRA:430-440 · implementation rule · infeasibility test must be \(m_1<h(k_1)\) (direct Arb), not \(m_1<h_{\rm up}(k_1)\).
- **MID-197** · DRA:442-451 · cover-over-range · "first positive one-atom root decreases in \(k\) only while that root is at least \(1\)"; \(a(k,G)\ge1\) for \(G\le2\).
- **MID-198** · DRA:452-453 · implementation rule · top strip: use \(a\ge1\) or cap at rigorously enclosed \(\log2\).
- **MID-199** · DRA:460-472 · cover-over-range · (7.1) \(\mathcal J_k>D\) for \(2.73249433298317\le k\le3.3\), via `certify_abel_chebyshev_middle_3p3.py`, "using this refinement and only the unconditional \(S<0.71\) compactification". Data in T33 (MID-324…326).
- **MID-200** · DRA:474-487 · cover-over-range · (7.2) \(\mathcal J_k>D\) for \(2.73249433298317\le k\le\frac{17}{5}\) with \(\delta=3/1000\) and \(p<2/5\). (DUP MID-162)
- **MID-201** · DRA:489-492 · **DIAG** · "uncoupled \(p<2/5\) entropy refinement cannot approach \(k=3.64\)".

## H. clean_abel_chebyshev_coupled_dual.md (CD) — 18 items

Section definitions: \(y_i=2d_i-3=\cos\theta_i\), \(S\), \(C_n\) (CD:16-18); \(w_n(r)=\frac{2r^n}n\) (CD:32); \(g_r(y)=\frac12\log(1+\frac{4r(1-y^2)}{(1-r)^2})\) (CD:38-42); \(P_r=\sum_{n\ge1}w_n(r)\{C_n^2+S-\sum_iq_i^2T_n(y_i)^2\}\) (CD:48-50); \(\mu=\sum q_i\delta_{y_i}\), \(\nu=\sum q_i^2\delta_{y_i}\) (CD:71-73); \(p=\max q_i\) (CD:93); \(\ell(y)=\log\frac{3+y}2\), \(m=\int\ell d\mu\) (CD:138-139); \(H_{r,\zeta}(y)=2\sum_{n=1}^Jw_n(r)\zeta_nT_n(y)\) (CD:147-148); \(R_0=e^{-m/k}\), \(T=k^2+S\) (CD:205); \(\Lambda\) (CD:235-238); \(F(k,m)=M_0(k,e^m)-2e^{-m/k}\) (CD:262); roots \(k\log a+\log(e^m-a)=0\), \(k\log b+\log(e^m+b)=0\) (CD:270-271); \(p_{\rm box}=\min\{\frac25,\sqrt{S_{\rm upper}}\}\) (CD:328-329).

- **MID-202** · CD:54-66 · identity · \(\sum_{n\ge1}w_n(r)\{1-T_n(y)^2\}=2\sum_{n\ge1}\frac{r^n}n\sin^2(n\theta)=\frac12\log(1+\frac{4r\sin^2\theta}{(1-r)^2})=g_r(y)\).
- **MID-203** · CD:79-86 · identity · \(P_r=\sum_{n\ge1}w_n(r)(\int T_nd\mu)^2+\int g_r\,d\nu\).
- **MID-204** · CD:91-94 · identity + inequality · \(\nu([-1,1])=S\), \(\nu\le p\mu\).
- **MID-205** · CD:104-131 · identity · \(I_{\rm off}\le-(1-S)\log(4r)-2S\log(1-r)-P_r\), with expansion using \(2S\sum r^n/n=-2S\log(1-r)\).
- **MID-206** · CD:152-174 · cover-over-range (lemma; finite part is per-box data) · if \(H_{r,\zeta}(y)\ge a+b\ell(y)\) and \(H_{r,\zeta}(y)+p\,g_r(y)\ge a+b\ell(y)+\lambda p\) on \([-1,1]\), then \(P_r\ge a+bm+\lambda S-\sum_{n=1}^Jw_n(r)\zeta_n^2\).
- **MID-207** · CD:180-183 · identity · \(w_nC_n^2\ge2w_n\zeta_nC_n-w_n\zeta_n^2\).
- **MID-208** · CD:222-226 · cover-over-range · \(q_i\le p\Rightarrow-2\sum_iq_i^2\log q_i\ge-2S\log p\).
- **MID-209** · CD:231-250 · definition + bound · \(\Lambda=\frac1T[T\log T-2k^2\log k-2S\log p-2km+(1-S)\log(4r)+2S\log(1-r)+P_{\rm dual}]\); \(\mathcal J_k\ge M_0(k,e^m)-2e^{-m/k}+2e^\Lambda\). (Decided per box with \(p=p_{\rm box}\) and \(P_{\rm dual}\) = RHS of (3.5).)
- **MID-210** · CD:275-293 · identity · \(a_m=-\frac{e^m/(e^m-a)}{k/a-1/(e^m-a)}\), \(b_m=-\frac{e^m/(e^m+b)}{k/b+1/(e^m+b)}\), \(a_k=-\frac{\log a}{k/a-1/(e^m-a)}\), \(b_k=-\frac{\log b}{k/b+1/(e^m+b)}\).
- **MID-211** · CD:295-303 · identity · \(F_m=a_m+b_m+\frac2ke^{-m/k}\), \(F_k=a_k+b_k-\frac{2m}{k^2}e^{-m/k}\).
- **MID-212** · CD:305-316 · **SOIC** · per box using the corner shortcut: \(F_m<0\), \(F_k<0\) proved from brackets; otherwise fallback "older separated endpoint enclosure" (formula not given).
- **MID-213** · CD:317-321 · certificate-data · rational outer cover top face "infinitesimally above \(\log2\)"; boxes touching it use the fallback.
- **MID-214** · CD:327-339 · **SOIC** · per box: \(p_{\rm box}\); optimizer proposes rational \((\zeta_1,\ldots,\zeta_J,b,\lambda)\); Arb verifies (3.3)-(3.4) on \(0\le\theta\le\pi\) and computes a common lower \(a\). None of \(r,\zeta,b,\lambda,a\), the \(\theta\)-cells, or \(J\) is printed in CD (\(J=20\) at CDA:71).
- **MID-215** · CD:349-359 · cover-over-range + certificate-data · (7.1) \(\mathcal J_k>D\), \(\frac{91}{25}\le k\le\frac{383}{100}\), \(\max_iq_i<\frac25\); "\(11608\) rational boxes at maximum adaptive depth \(9\)".
- **MID-216** · CD:359-372 · cover-over-range + certificate-data · (7.2) \(\mathcal J_k>D\), \(\frac{17}{5}\le k\le\frac{479}{125}\), \(\max_iq_i<\frac25\); "\(14302\) boxes at maximum depth \(9\)".
- **MID-217** · CD:374-381 · cover-over-range · (7.3) `certify_middle_large_atom_z0.py`: \(\mathcal J_k>D\), \(\frac{273}{100}\le k\le\frac{77}{20}\), \(\max_iq_i\ge\frac25\).
- **MID-218** · CD:383-393 · exact-rational · (7.4) union: \([\frac{17}5,\frac{479}{125}]\subset[\frac{273}{100},\frac{77}{20}]\); exhaustive incl. \(p=2/5\).
- **MID-219** · CD:341-345 · sign convention (implementation) · \(g_r\) added in (2.5); \(P_r\) subtracted in (2.7), added in numerator of (4.3).

## I. clean_abel_chebyshev_coupled_dual_audit.md (CDA) — 25 items

Section definitions: as CD; \(H(\cos\theta)=4\sum_{n=1}^{20}\frac{r^n}n\zeta_n\cos(n\theta)\) (CDA:70-72); \(g(\theta)=\frac12\log(1+A\sin^2\theta)\), \(A=\frac{4r}{(1-r)^2}\) (CDA:181-182); \(N\) (CDA:207-212; constant \(C\) and coefficient \(\beta\) undefined in the notes); \(h(k)\) (CDA:149).

- **MID-220** · CDA:11-16 · provenance · four hashes (`b9725fc8…` md, `b7e9e074…`, `4f191d47…`, `fb5f04f1…`); all match SHA256SUMS lines 61, 19, 20, 44.
- **MID-221** · CDA:32-40 · cover-over-range · at coalesced atoms \(\frac{d\nu}{d\mu}=\frac{\sum_{i:y_i=y}q_i^2}{\sum_{i:y_i=y}q_i}\le p\).
- **MID-222** · CDA:43-52 · identity · \(2\sum_{n\ge1}\frac{r^n}n(1-T_n(y)^2)=g_r(y)\). (DUP MID-202)
- **MID-223** · CDA:67-76 · identity + certificate-data · checker uses \(J=20\): \(H(\cos\theta)=4\sum_{n=1}^{20}\frac{r^n}n\zeta_n\cos(n\theta)=2\sum_{n=1}^{20}w_n\zeta_nT_n(\cos\theta)\); cost \(\sum_n2r^n\zeta_n^2/n\).
- **MID-224** · CDA:82-89 · cover-over-range · \(P_r\ge a+bm+\lambda S-\sum_{n=1}^{20}\frac{2r^n}n\zeta_n^2\); omitted modes \(w_nC_n^2\), \(n>20\), nonnegative.
- **MID-225** · CDA:124-134 · cover-over-range · \(p\le\sqrt{S_{\rm upper}}\) (from \(p^2\le S\)); `p_box_upper` returns \(2/5\) or an outward rational upper bound for the root.
- **MID-226** · CDA:138-144 · certificate-data · initial cover \(3.64\le k\le3.83\), \(h_{\rm lower}(3.83)\le m\le M_{\rm TOP}\), \(0\le S\le2/5\).
- **MID-227** · CDA:146-151 · identity + sign · \(h(k)=\log(k+1)-\frac{k\log k}{k+1}\), \(h'(k)=-\frac{\log k}{(k+1)^2}<0\).
- **MID-228** · CDA:153-155 · transcendental-point + **SOIC** · `h_lower` rational \(<h(3.83)\); \(M_{\rm TOP}>\log2\). Rational values not printed (TCP:120: \(M_{\rm TOP}\) "approximately \(9.25\cdot10^{-37}\)" above \(\log2\)).
- **MID-229** · CDA:158-163 · certificate-data · `effective_box` removes a box only after proving it lies below the feasibility boundary; bisection into two closed children; reaching max depth raises.
- **MID-230** · CDA:167-176 · identity · \(\frac{d}{d\theta}(H-\beta\ell)=-4\sum_{n=1}^{20}r^n\zeta_n\sin(n\theta)+\beta\frac{\sin\theta}{3+\cos\theta}\).
- **MID-231** · CDA:180-191 · identity · \(\max_\theta|g'(\theta)|=\frac{A}{2\sqrt{1+A}}\).
- **MID-232** · CDA:192-196 · **SOIC** · midpoint value + derivative enclosure − Lipschitz loss per dyadic \(\theta\)-cell; containment check at depths \(0,1,4,12,18\). Cell depths used per box not printed.
- **MID-233** · CDA:196-198 · **SOIC** · "Twenty direct finite-atomic numerical checks … using the rational tangent and the same explicit \(10^{-3}\) slack" — configurations and the slack's definition are not in the notes.
- **MID-234** · CDA:205-213 · definition (incomplete) · \(N=(k^2+S)\log(k^2+S)-2k^2\log k+\log(4r)+C+(\beta-2k)m+S\{-2\log p-\log(4r)+2\log(1-r)+\lambda\}\). \(C\) not defined (presumably \(a-\sum_nw_n\zeta_n^2\)); \(\beta\) presumably CD's \(b\).
- **MID-235** · CDA:215-218 · identity · \(\partial_kN=2k\log(1+S/k^2)-2m\).
- **MID-236** · CDA:221-229 · **SOIC** (per box) · \(2k_1\log(1+S_1/k_0^2)-2m_0<0\) ⇒ \(k=k_1\) adverse; \(m\)-endpoint by sign of \(\beta-2k_1\).
- **MID-237** · CDA:231-239 · identity + convexity · \(\partial_S\)(remaining \(S\)-function at \(k_1\)) \(=\log(k_1^2+S)+1-2\log p-\log(4r)+2\log(1-r)+\lambda\); convex; min at \(S_0\), \(S_1\), or enclosed stationary point.
- **MID-238** · CDA:241-249 · identity (sign rule) · \(N\ge n\Rightarrow\frac NT\ge n/(k_0^2+S_0)\) if \(n<0\), \(n/(k_1^2+S_1)\) if \(n\ge0\).
- **MID-239** · CDA:262-282 · identity + **SOIC** · same implicit derivatives (DUP MID-210); "rational sign brackets for all four corner roots", lower bracket for \(a\) below turning point (\(ke^m/(k+1)\), TCP:129), \(\partial_m(M_0-2e^{-m/k})<0\), \(\partial_k(\cdot)<0\). Brackets not printed.
- **MID-240** · CDA:284-295 · implementation rule · guard `aq(box.m1) > TWO.log()` → separated enclosure; `main` verifies \(M_{\rm TOP}>\log2\) (quoted in the note; we did not open the source).
- **MID-241** · CDA:304-308 · certificate-data · "J_k > D for 91/25 <= k <= 383/100 on max(q_i)<2/5 / checked 11608 boxes; maximum depth 9; routes={'empty': 0, 'main': 1685, 'base': 313, 'dual': 5326}".
- **MID-242** · CDA:316-318 · cover-over-range · \(\mathcal J_k>D\) (\(3.64\le k\le3.83\), \(p<2/5\)).
- **MID-243** · CDA:326-343 · certificate-data · \(K_{\rm LEFT}=17/5\), \(K_{\rm RIGHT}=479/125\); "checked 14302 boxes; maximum depth 9; routes={'empty': 272, 'main': 3338, 'base': 799, 'dual': 6086}".
- **MID-244** · CDA:348-365 · cover-over-range + certificate-data · \(1+\ell_2(k)+\min_{y>0}\{\frac y{k-1}+2^{1-5k/2}(\frac35)^{3/2}y^{-3/2}\}\) (> D); "all 112 rational \(k\)-cells on \([2.73,3.85]\), with lower margins \(0.00293296803947\ldots\) over \(D\) and \(0.0262942599955\ldots\) in the derivative condition".

## J. clean_middle_small_atom_certificate.md (SAC) — 22 items

Section definitions: \(y_i=2-d_i\), \(y,V,S\) (SAC:30-31); \(F_+(x,V)=k\log x+\log A-C(A,y)V\), \(A=2-y-x\), \(C(A,y)=\int_0^1\frac{s}{A(A+ys)}ds\) (SAC:52-58); \(c=\log2-\frac12\), \(R_{0,\rm up}(V)\) (SAC:77-83); roots \(\alpha^k(2-y-\alpha)=1\), \(\beta^k(2-y+\beta)=1\) (SAC:104-105); \(y(k,u)\) (SAC:120-121); \(a,b,h,c_0,\lambda,r\) in \(u\) (SAC:143-150); \(m_{\log}\), \(C_{\rm plat}\) (SAC:155-162); \(u_0\) = exact rational midpoint of the \(u\)-cell, \(y_{\rm aux}=y(k,u_0)\), \(m_{\rm aux}=2-y_{\rm aux}\), \(m=2-y\) (SAC:168-171); \(E_{\rm sup}\) (SAC:174-178); \(c_{\rm A}\), \(T\) (SAC:188-191); \(Q_{\rm up}\) (SAC:195-199); \(A_{\rm disc}=\exp(-Q_{\rm up}/T)\) (SAC:203); \(R_{0,\rm up}\) at \(V=0\) (SAC:207-212); \(L_{\rm disc}=A_{\rm disc}-R_{0,\rm up}\) (SAC:216); \(F(z;k,y,q)=k\log(2-z)+(1-q)\log\frac{y+(1-2q)z}{1-q}\) (SAC:246-250); \(c=1-2q\), \(r_q=1-q\), \(N=2r_qc-ky\) (SAC:255-256; this \(c\) differs from SAC:77's \(c\)); \(\phi(q)=\frac1q\exp[-\frac1q\max_{0\le z\le1}F]\), \(\phi(0)=0\) (SAC:281-284); \(\ell(q)=Aq+B\) (SAC:287); \(M_0\) in §7 = \(\alpha+\beta\) at \(V=0\) (SAC:101-107, 325).

- **MID-245** · SAC:33-41 · cover-over-range · \(\frac{33}{10}\le k\le\frac{91}{25}\), \(\max_iq_i<\frac25\Rightarrow\mathcal J_k>D\).
- **MID-246** · SAC:60-75 · cover-over-range · \(F_{+,x}\le\frac kx\le k\); \(C(A,y)\ge\frac12\); \(\frac{dx}{dV}=\frac{C}{F_{+,x}}\ge\frac1{2k}\); \(M_{\rm var}'(V)\ge\frac1{2k}\). (DUP KB)
- **MID-247** · SAC:85-90 · identity + inequality · \(2R_{0,\rm up}'(V)=\frac{2c}kR_{0,\rm up}(V)<\frac1{2k}\). (DUP MID-48)
- **MID-248** · SAC:109-114 · **SOIC** · per box: \(\alpha_{\rm test}\ge1\), \(F(\alpha_{\rm test})<0\), \(F'(\alpha_{\rm test})>0\); negative-side test below the unique root. Test points not printed.
- **MID-249** · SAC:123-125 · certificate-data · outer rectangle \(\frac4{25}\le u\le\frac{63}{200}\).
- **MID-250** · SAC:127-129 · cover-over-range (1-D) · "in rational \(k\)-cells": \(y(k,4/25)<2^{-k}\) for \(\frac{33}{10}\le k\le\frac{91}{25}\). Cell schedule not printed.
- **MID-251** · SAC:130-131 · cover-over-range (1-D) · "the mean-root main width at \(u=63/200\) is already larger than \(D\)", i.e. \(\alpha+\beta>D\) at \(y=y(k,63/200)\), \(V=0\), for \(k\in[\frac{33}{10},\frac{91}{25}]\).
- **MID-252** · SAC:132 · cover-over-range (2-D) · \(dy/du>0\) on \([\frac{33}{10},\frac{91}{25}]\times[\frac4{25},\frac{63}{200}]\).
- **MID-253** · SAC:135-138 · exact-rational · \((k+1)u\le\frac{116}{25}\cdot\frac{63}{200}<2\).
- **MID-254** · SAC:180-181 · identity · \(E_{\rm sup}=\) matched energy at \(y_{\rm aux}\) \(+\,2\lambda(y-y_{\rm aux})\).
- **MID-255** · SAC:229-235 · identity · \((1-q)A_1(z)=y+(1-2q-2y)z+2qz^2\).
- **MID-256** · SAC:236-243 · identity + inequality · \((y+(1-2q)z)-\{y+(1-2q-2y)z+2qz^2\}=2z(y-qz)\ge0\) (given \(qz\le y\)).
- **MID-257** · SAC:253 · cover-over-range · \(F\) strictly concave in \(z\) for fixed \(q\).
- **MID-258** · SAC:258-264 · identity · \(N\le0\Rightarrow\max_{[0,1]}F=F(0)\); stationary point \(z_*=\frac{2r_qc-ky}{c(k+r_q)}\); unconstrained stationary value is an upper bound in all cases.
- **MID-259** · SAC:265-271 · identity · \(F(z_*)=k\log\frac{k(y+2c)}{c(k+r_q)}+r_q\log\frac{y+2c}{k+r_q}\).
- **MID-260** · SAC:273-277 · cover-over-range (signs) · \(F\) nondecreasing in \(k\) and \(y\) on \(0\le z\le1\); \(y(k,u)\) increasing in \(k\) and \(u\); adverse corner \((k_{\rm right},y_{\rm right})\).
- **MID-261** · SAC:286-291 · **SOIC** · per \((k,u)\)-box, Arb verifies \(\ell(q)\le\phi(q)\) for \(0\le q\le2/5\) "on a rational \(q\)-partition". Lines \((A,B)\), the partition, and the \((k,u)\) boxes are not printed.
- **MID-262** · SAC:292-294 · cover-over-range (per box) · where \(\ell>0\): \(\max_zF(z;k,y,q)+q\log\{q\ell(q)\}<0\).
- **MID-263** · SAC:296-303 · cover-over-range · on \([q_l,q_r]\): \(q\ell(q)\) increasing and \(<1\), so \(q\log\{q\ell(q)\}\le q_l\log\{q_r\ell(q_r)\}\).
- **MID-264** · SAC:305-317 · identity · size-biased \(\mathbb EQ=S\); \(\sum_iR_i\ge\sum_iq_i\ell(q_i)=AS+B\); \(S\le\max q_i<2/5\).
- **MID-265** · SAC:319-331 · definition (closure routes) · each box closed by one of \(y\le2^{-k}\); \(M_0>D\); \(M_0+2L_{\rm disc}>D\); \(M_0+2(AS+B)>D\). Decimals parsed as exact rationals.
- **MID-266** · SAC:333-351 · certificate-data · "certified k in [33/10, 91/25] with p < 2/5 / outer u rectangle [4/25, 63/200] / checked 28874 boxes; maximum adaptive depth 6 / proof routes: {'endpoint': 1531, 'main': 142, 'disc': 12520, 'atom': 5514} / verified affine-line boxes: 3461 cached KU boxes"; hash `5a9de98f…`; obsolete `485046…` retracted.

## K. clean_middle_small_atom_independent_audit.md (SAA) — 13 items

Section definitions: \(\mathcal E_k(\nu)=I(\nu)+2k\int\log x\,d\nu\), \(m(\nu)=\int x\,d\nu\) (SAA:45-46); \(m_{\rm aux}=2-\eta\), \(m=2-y\) (SAA:73); \(f(x,V)\), \(C(A,y)\) (SAA:107-114); \(D(q,y,z)\) (SAA:231); \(F(z)\) (SAA:243-246); \(\phi(q)\) (SAA:272).

- **MID-267** · SAA:16-23 · certificate-data · same PASS output as MID-266. (DUP)
- **MID-268** · SAA:30-38 · bracket · \(D<1.834430475762661711090753635124786145\). (DUP MID-1)
- **MID-269** · SAA:57-62 · identity · \(\max_\nu\{\mathcal E_k(\nu)+2\lambda m(\nu)\}=C+km_{\log}+\lambda m_{\rm aux}\).
- **MID-270** · SAA:64-78 · identity + inequality · \(\mathcal E_k(\nu)\le C+km_{\log}+\lambda m_{\rm aux}-2\lambda m\) = matched energy at auxiliary mean \(+2\lambda(y-\eta)\).
- **MID-271** · SAA:80-93 · implementation (quoted code, lines 382–390 of the source; not opened by us) · energy formula; "Positivity of \(\lambda\) is checked on every box."
- **MID-272** · SAA:116-121 · cover-over-range · \(0<f_x\le k\); \(C\ge1/2\); \(x'(V)\ge\frac1{2k}\). (DUP)
- **MID-273** · SAA:156-168 · cover-over-range · \(dy/du>0\) on \(\frac{33}{10}\le k\le\frac{91}{25}\), \(\frac4{25}\le u\le\frac{63}{200}\); \(y(k,4/25)<2^{-k}\) cellwise; total width at \(u=63/200\) \(>D\); \((k+1)u<2\). (DUP MID-250…253)
- **MID-274** · SAA:170-177 · cover-over-range · \(S\le p\); closed interval \([0,2/5]\) checked.
- **MID-275** · SAA:222-238 · cover-over-range · on \([0,1]^2\): \(|z-t|\le z+t-2zt\); \(D(q,y,z)=y+(1-2q-2y)z+2qz^2\le y+(1-2q)z\) when \(qz\le y\).
- **MID-276** · SAA:248-261 · identity · max is \(F(0)\) when \(2(1-q)(1-2q)-ky\le0\); else stationary value \(k\log\frac{k\{y+2(1-2q)\}}{(1-2q)(k+1-q)}+(1-q)\log\frac{y+2(1-2q)}{k+1-q}\). (DUP MID-259 with \(c,r_q\) substituted)
- **MID-277** · SAA:275-285 · certificate-data · proposed lines have \(A>0\), \(B<0\); for \(q\le-B/A\): \(\ell(q)\le0<\phi(q)\).
- **MID-278** · SAA:302-324 · cover-over-range · z0 checker passes on \(2.73\le k\le3.85\), worst margin \(>0.00293296803947\); conclusion \(\boxed{\mathcal J_k>D\ (3.30\le k\le3.64)}\).
- **MID-279** · SAA:326-338 · exact-rational · alternative union: cap-free Abel–Chebyshev to \(k=3.30\); bridge \(3.30\le k\le3.64\); coupled \(3.40\le k\le479/125=3.832\); "overlaps are closed and nonempty"; union \(2.73249433298317\le k\le3.832\).

## L. clean_middle_384_acceptance.md (ACC) — 15 items (extension to 96/25; beyond the paper's 3.832)

Section definitions: \(k(r)\) and \(A'(r)\) are **not defined** in any middle note (quantile-adjoint module; SEAM:22 names `certify_quantile_adjoint_high_interval_audit.py` as platform dependency).

- **MID-280** · ACC:5-9, 24-27 · cover-over-range · \(\boxed{\mathcal J_k>D\ (2.73249433298317\le k\le96/25)}\); \(96/25=3.84\).
- **MID-281** · ACC:14-19 · cover-over-range · \(p<2/5\) on \([17/5,96/25]\) (coupled); \(p\ge2/5\) on \([273/100,77/20]\) (large atom).
- **MID-282** · ACC:34-52 · certificate-data · wrapper \(K_{\rm LEFT}=\frac{17}{5}\), \(K_{\rm RIGHT}=\frac{96}{25}\); "checked 16880 boxes; maximum depth 11; routes={'empty': 288, 'main': 3372, 'base': 778, 'dual': 7346}". **The cited transcript `explore_abel_chebyshev_coupled_dual_3p84.PASS.txt` and wrapper `.py` are NOT in the release.**
- **MID-283** · ACC:54-59 · exact-rational · \(11784\text{ accepted leaves}-5096\text{ split nodes}=6688\text{ initial boxes}\).
- **MID-284** · ACC:62-66 · exact-rational · \(6688=22\ k\text{-cells}\times19\ m\text{-cells}\times16\ S\text{-cells}\). Cell endpoints **SOIC**.
- **MID-285** · ACC:76-81 · provenance · four hashes (two refer to files absent from the release).
- **MID-286** · ACC:89-98 · certificate-data · "all 112 exact \(k\)-cells"; on \([3.84,3.85]\): \(\mathcal J_k-D>0.0029329680\), \(k2^{-k}-\frac6{25}>0.0262942599\).
- **MID-287** · ACC:118-123 · exact-rational · \(r_{\rm left}=\frac{13809}{5000}=2.7618\).
- **MID-288** · ACC:125-130 · transcendental-point (definition of \(k(r)\) missing) · \(k(2.7618)=3.8399798452462294104339955787949879\ldots<\frac{96}{25}\). Full ball SEAM:4: \([3.83997984524622941043399557879498794686913707490006914541590678395933055959315598972771975933148943646477876027520\ \pm8.53\text{e-}114]\).
- **MID-289** · ACC:133-138 · transcendental-point · \(\frac{96}{25}-k(2.7618)>2.0154753770\cdot10^{-5}\). SEAM:5: \([2.015475377058956600442120501205313086292509993085458409321604066944040684401027228024066851056353522123972480\text{e-}5\ \pm8.60\text{e-}114]\).
- **MID-290** · ACC:140 · cover-over-range · \(k'(r)>0\) (SEAM:13: "k' endpoints on [2.751, root upper] = 0.6818657182157039642333984375… 0.804387732408940792083740234375…").
- **MID-291** · ACC:140-150 · bracket · \(2.76182707421457281677466938899452187<r_{3.84}<2.76182707421457281677466938899452188\) (unique \(k(r)=96/25\)). SEAM:9-11 "root bracket k signs = [6.97208995887718471006889746218054594497126666598503577677814300287921095537729e-36 ± 9.05e-114] / [4.7225808139129878992499768485331992576437562531332861455232968498257420214145e-37 ± 7.18e-114]" (both positive; the quantity is not named).
- **MID-292** · ACC:152-153 · transcendental-point · "captures more than \(99.7499\%\) of the maximal possible left-seam shift". SEAM:17-19: maximal useful shift \(>0.01082707421457281677466938899452187\); remaining distance \(<0.00002707421457281677466938899452188\); fraction \(>0.997499396971309576422215697902272954021911104653732469953687\). (Shift measured from \(2.751\), per SEAM:16 "candidate shift = 27/2500".)
- **MID-293** · ACC:153-160 · exact-rational · \(r\)-span \(0.7037\to0.6929\); \(\frac{27/2500}{7037/10000}=0.0153474491971010\ldots\). SEAM:14-16, 20: \(7037/10000\), \(6929/10000\), \(27/2500=0.0108\), \(0.0153474491971010373738809151627113826914878499360522950120790\).
- **MID-294** · SEAM:12 (cited via ACC:165-166) · **SOIC** · "A' endpoints on [2.751, root upper] = 0.03008848251192830502986907958984375 0.03329053064226172864437103271484375" — \(A'\) undefined in the notes.

## M. clean_middle_384_independent_audit.md (A84) — 8 items

- **MID-295** · A84:11-15 · cover-over-range · \(\mathcal J_k>D\), \(\frac{17}{5}\le k\le\frac{96}{25}\), \(p<\frac25\).
- **MID-296** · A84:24-30 · provenance · five hashes (two absent from the release).
- **MID-297** · A84:47-51 · certificate-data · Arb 384 bits; mpmath 120 digits; Clarabel `0.11.1`.
- **MID-298** · A84:73-85 · exact-rational · \(22\times19\times16=6688\); covers \(h(k)\le m\le\log2\), \(0<S\le p<\frac25\).
- **MID-299** · A84:87-90 · transcendental-point + **SOIC** · \(h'(k)<0\); `h_lower(96/25)` below \(h(96/25)\); `M_TOP` exceeds \(\log2\) "by more than \(9.24\cdot10^{-37}\)". Rational values not printed.
- **MID-300** · A84:110-116 · exact-rational · \(288+3372+778+7346=11784\); \(16880-11784=5096\); \(11784-5096=6688\).
- **MID-301** · A84:118-122 · certificate-data · 33 progress records each infer 6688 roots; max depth \(11<18\) (depth-18 cap).
- **MID-302** · A84:124-126 · exact-rational · \(96/25=480/125\); prior endpoint \(479/125\).

## N. clean_large_atom_384_audit.md (L84) — 12 items

Section definitions: as KB §10; \(B(k)=1+\ell_2(k)+\frac{5y_*}{3(k-1)}\) with \(y_*=[\frac32C(k)(k-1)]^{2/5}\), \(C(k)=2^{1-5k/2}(\frac35)^{3/2}\) (L84:210-228); \(D_{\rm upper}=1.834430475762661711090753635124786145\) (L84:67-72).

- **MID-303** · L84:5-15 · cover-over-range · large-atom branch rigorous at \(k=\frac{96}{25}\) and on \(\frac{273}{100}\le k\le\frac{77}{20}=3.85\).
- **MID-304** · L84:20-23 · UPSTREAM · \(y>2^{-k}\), \(p<\frac{71}{100}\).
- **MID-305** · L84:63-69 · bracket (UPSTREAM input) · \(1.834430475762661711090753635124786142<D<1.834430475762661711090753635124786145\).
- **MID-306** · L84:101-106 · cover-over-range · \(H=2-a_k(y)>0\); all deficits in \([0,H]\).
- **MID-307** · L84:125-136 · identity · \(rA(z)=y+(1-2p-\frac{2y}H)z+\frac{2p}Hz^2\); \(A(0)=\frac y{1-p}\), \(A(y/p)=\frac yp\). (DUP MID-72/73)
- **MID-308** · L84:158-169 · cover-over-range · \(ky\ge2(1-p)(1-2p)\); RHS \(\le6/25\) on \(2/5\le p\le1/2\); \(k2^{-k}>6/25\). (DUP)
- **MID-309** · L84:180-193 · identity + inequality · \(p^2\cdot\)log-derivative \(=k\log2+\log\frac y{1-p}-p>-\log(1-p)-p>0\); \(R_{\rm big}\ge2^{-5k/2}(\frac3{5y})^{3/2}\). (DUP)
- **MID-310** · L84:232-243 · certificate-data · `ctx.prec = 384`; 112 exact rational balls of width \(1/100\) on \([273/100,77/20]\); includes \([96/25,77/20]=[3.84,3.85]\); "no floating-point proposal".
- **MID-311** · L84:245-257 · certificate-data · worst margin lower endpoint \(0.0029329680394709675930935538247988159375\ldots\) on \([96/25,77/20]\); worst \(k2^{-k}-6/25\) lower endpoint \(0.026294259995556785725057125091552734375\ldots\) on \([96/25,77/20]\). (Full balls: MID-317.)
- **MID-312** · L84:259-268 · transcendental-point · at exact \(k=96/25\): \(B(96/25)-D_{\rm upper}>0.00371028627585507023075299352805\); \((96/25)2^{-96/25}-6/25>0.02814891313733279198663775244859\).
- **MID-313** · L84:276-282 · certificate-data · `certify_large_atom_middle_bridge.py` passed 127 exact cells on \([2.73,4]\): \(B-D_{\rm upper}>0.00134781091700797969\), \(k2^{-k}-6/25>0.00937282498474814929\). (No transcript in release.)
- **MID-314** · L84:294-311, 337-346 · UPSTREAM · high-\(k\) checker on \(2.1\le k\le5.8\): \(y>2^{-k}\), \(p<0.71\); strip \(2.73249433298317<k<5.52401716487163\); dilation \(R_i(s)=s^{1-(k+1)/q_i}R_i\), decreasing since \(k+1>q_i\).

## T. Transcripts (each printed number is an item) — 25 items

- **MID-315** · TCP:3-8 · certificate-data · run date 2026-07-26; Python 3.13.5; CVXPY 1.9.2; python-flint 0.9.0; FLINT 3.6.0; Arb 384 bits.
- **MID-316** · Z0T:1-2 (= TCP:104-105) · certificate-data · "MIDDLE LARGE-ATOM z=0 CERTIFICATE PASSED / certified 112 rational k-cells on [273/100,77/20]".
- **MID-317** · Z0T:3-4 (= TCP:106-107) · certificate-data · worst margin lower endpoint \([0.002932968039470967593093553824798815937500000000000000000000000000000000000000000000000000000000000000000000000000002\ \pm1.63\text{e-}120]\) on [96/25,77/20]; worst \(k2^{-k}-6/25\) lower endpoint \([0.02629425999555678572505712509155273437499999999999999999999999999999999999999999999999999999999999999999999999999999\ \pm1.63\text{e-}117]\) on [96/25,77/20].
- **MID-318** · T34:1-2 · transcendental-point · "r<=0.45 would force S >= [0.439007737653825854624793945987299542303159874510268069789656763569534883524353056509862831619513523324108463849872 +/- 4.63e-115] > 2/5".
- **MID-319** · T34:6-7 · certificate-data · core PASSED, 391741 adaptive rational boxes.
- **MID-320** · T34:8 · certificate-data · smallest terminal core lower bound \([1.834430478535707485068370419838384006439916474440630004724383305148775079618993991124701013368097021382872639547792\ \pm7.17\text{e-}115]\).
- **MID-321** · T34:9 · certificate-data · worst terminal box: \(k\in[\frac{1359}{400},\frac{2719}{800}]\), \(m\in[\frac{249}{400},\frac{997}{1600}]\), \(r\in[\frac{1073}{1280},\frac{537}{640}]\), depth 13. (Directly re-decidable: one box.)
- **MID-322** · T34:10-12 · certificate-data · tail PASSED, 18307 rational (k,m) boxes, smallest \([1.845459668599940823031913358084033746620756372754441024944266493223528782939182398988019384271774852418828045733150\ \pm6.91\text{e-}115]\).
- **MID-323** · T34:13-14 · cover-over-range · "J_k > D for 2.73249433298317 <= k <= 3.4".
- **MID-324** · T33:1-2 · transcendental-point · "r<=0.2 would force S >= [0.718313235436122559032004396253079986612677292902642852725594781415728527107895479717574263891605344624667937428629 +/- 8.97e-115] > 71/100". Evaluation point (presumably \(S(1/5,\log g(3.3))\)) not stated.
- **MID-325** · T33:9-12 · certificate-data · 612132 adaptive boxes; smallest \([1.834430481540760938758472247687904474135692022200189693662781240326054574288162106940835384275973489565859289942606\ \pm6.73\text{e-}115]\); terminal box \(k\in[\frac{1033}{320},\frac{517}{160}]\), \(m\in[\frac{161}{250},\frac{129}{200}]\), \(r\in[\frac{563}{800},\frac{1129}{1600}]\), depth 8.
- **MID-326** · T33:13-17 · certificate-data · tail 15120 boxes, smallest \([1.834624567439879396328340980855922078540087255305231660339182738117174964868503249193895474408083134195258400849103\ \pm5.87\text{e-}115]\); "J_k > D for 2.73249433298317 <= k <= 3.3".
- **MID-327** · T3409:1-2 · transcendental-point · (uncited by any note) "r<=0.45 would force S >= [0.438454505059429546788255193281343140678399650544966169315840669136196934538145443223656162590703505408666455075401 +/- 5.46e-115] > 2/5".
- **MID-328** · T3409:12-15 · certificate-data · 958219 boxes; smallest \([1.834430475966759521537690381582292075662568327001968134402758995089115825434824048866824074347017426029959628747149\ \pm6.88\text{e-}115]\); box \(k\in[\frac{54499}{16000},\frac{43601}{12800}]\), \(m\in[\frac{1013}{1600},\frac{20263}{32000}]\), \(r\in[\frac{171}{200},\frac{5473}{6400}]\), depth 16.
- **MID-329** · T3409:16-20 · certificate-data · tail 316 boxes, smallest \([1.844752684409501809952426799909393417415521898445011856131337205958890001516693571815049699467795721697449545416194\ \pm3.27\text{e-}115]\); "J_k > D for 3.4 <= k <= 3.409".
- **MID-330** · T341:1-2 · transcendental-point · (uncited) "r<=0.45 would force S >= [0.438393278750127962431229606543577481091293952787606303650779154956197931477215040994597105380844385962759795727158 +/- 8.14e-115] > 2/5".
- **MID-331** · T341:14-17 · certificate-data · 1139972 boxes; smallest \([1.834430475781828907049200318309556781350383093697204050102364716847955918335842514214352053752549917929263433974739\ \pm3.30\text{e-}115]\); box \(k\in[\frac{109097}{32000},\frac{54549}{16000}]\), \(m\in[\frac{40729}{64000},\frac{4073}{6400}]\), \(r\in[\frac{21999}{25600},\frac{55}{64}]\), depth 19.
- **MID-332** · T341:18-22 · certificate-data · tail 158 boxes, smallest \([1.845347785627867259310288130338802258096491850009448883907279566938585986195047925111281562470297929792898607636439\ \pm7.99\text{e-}115]\); "J_k > D for 3.409 <= k <= 3.41".
- **MID-333** · TCD:1-23 (= TCP:21-43) · certificate-data · 23 progress lines for the 91/25–383/100 run (checked=500…11500; pending 2938→108; depth 9). Last progress line routes {'empty': 0, 'main': 1577, 'base': 313, 'dual': 5326}.
- **MID-334** · TCD:24-26 (= TCP:44-46) · certificate-data · final: 11608 boxes, depth 9, routes {'empty': 0, 'main': 1685, 'base': 313, 'dual': 5326}.
- **MID-335** · TCP:60-87 · certificate-data · 28 progress lines for the 17/5–479/125 run (first line depth=8; pending 6586→302).
- **MID-336** · TCP:88-90 · certificate-data · final: "J_k > D for 17/5 <= k <= 479/125 on max(q_i)<2/5 / checked 14302 boxes; maximum depth 9; routes={'empty': 272, 'main': 3338, 'base': 799, 'dual': 6086}".
- **MID-337** · TCP:120-129 · transcendental-point + identity · `M_TOP` "approximately \(9.25\cdot10^{-37}\)" above \(\log2\); positive-root lower bracket below the turning point \(ke^m/(k+1)\) (= argmax of \(x^k(e^m-x)\)).
- **MID-338** · SAP:11-20 · certificate-data · same output as MID-266; SHA `5a9de98f…`.
- **MID-339** · SEAM:1-23 · certificate-data · see MID-287…294; plus precision 384; checker sha `008ca1e1…`; platform dependency `certify_quantile_adjoint_high_interval_audit.py` sha `c693c42f…`.

## Item counts per sub-note

| sub-note | ids | count |
|---|---|---|
| ASM | MID-1…20 | 20 |
| KB | MID-21…87 | 67 |
| MLA | MID-88…110 | 23 |
| LAB | MID-111…129 | 19 |
| ACM | MID-130…156 | 27 |
| P04 | MID-157…174 | 18 |
| DRA | MID-175…201 | 27 |
| CD | MID-202…219 | 18 |
| CDA | MID-220…244 | 25 |
| SAC | MID-245…266 | 22 |
| SAA | MID-267…279 | 13 |
| ACC (+SEAM:12) | MID-280…294 | 15 |
| A84 | MID-295…302 | 8 |
| L84 | MID-303…314 | 12 |
| Transcripts | MID-315…339 | 25 |
| **total** | MID-1…339 | **339** |

(Of these, DIAG = 20 items: MID-56…62, 63…69, 70, 151, 152, 173, 174, 201; DUP-flagged ≈ 30.)

## STATEMENT ONLY IN CODE (SOIC) — what is missing

1. **MID-12 / MID-212 / MID-239** — the "separated endpoint enclosure" fallback for \(M_0-2e^{-m/k}\) on a box (formula never written); per-box root brackets; per-box proofs \(F_m<0\), \(F_k<0\).
2. **MID-18** — how the assembly checker encodes "the exact \(p=2/5\) endpoint assignment".
3. **MID-19 / MID-288…294** — \(k(r)\) and \(A'(r)\) are not defined in any middle note (quantile-adjoint module); the seam numbers cannot be evaluated from these notes.
4. **MID-109 / MID-110** — MLA stationary-\(y\) brackets per cell; worst-cell margin not printed; no transcript.
5. **MID-150 / MID-169** — Abel–Chebyshev \(r\to1\) tail: the "\(\epsilon(-\log\epsilon)\)" lower-bound formula and the 18 307 / 15 120 / 316 / 158 \((k,m)\) tail boxes.
6. **MID-153 / MID-170** — Abel–Chebyshev core: the initial \((k,m,r)\) grid, the bisection rule, the "verified sublevel test points" for \(a,b\). (The per-box inequality is evaluable from P04 (3.4)/(3.6) + DRA (5.3)–(5.6); only the schedule is missing. The worst terminal boxes are printed: MID-321, 325, 328, 331.)
7. **MID-195** — whether the executable inserts \(r=1/4\) as a grid edge or branches on \(\log(4r_0)\).
8. **MID-214 / MID-223 / MID-232** — the coupled-dual certificate data: per-box \(r\), \(\zeta_1,\ldots,\zeta_{20}\), \(b\) (β), \(\lambda\), \(a\); the \(\theta\)-cell partition and Lipschitz scheme. Without them (3.3)–(3.4) can only be re-decided by building our own dual.
9. **Route definitions 'main', 'base', 'empty'** (MID-10/11, 215/216, 241/243, 282, 334/336) — 'base' is "the older cheap `scalar_lower` route" (CDA:252), never written; 'main' presumably \(F(k,m)\) alone \(>D\); 'empty' = `effective_box` infeasibility. None is given as a formula.
10. **MID-228 / MID-299** — rational values of `h_lower(3.83)`, `h_lower(96/25)`, `M_TOP`.
11. **MID-233** — the twenty finite-atomic checks and the "\(10^{-3}\) slack".
12. **MID-234** — constant \(C\) (and \(\beta\)) in the exponent numerator \(N\).
13. **MID-236** — per-box test \(2k_1\log(1+S_1/k_0^2)-2m_0<0\) (formula stated, boxes not).
14. **MID-248 / MID-250 / MID-251 / MID-261** — small-atom: \((k,u)\) grid, \(k\)-cells for the endpoint/main-width cuts, root test points, the rational \(q\)-partition, the affine lines \((A,B)\) for the 3461 cached KU boxes.
15. **MID-284** — endpoints of the 22×19×16 initial grid of the 96/25 run (and its transcript is absent).
16. **MID-324** — the evaluation point behind "r<=0.2 would force S >= 0.7183…" in the 3.3 run, and which entropy term the 3.3 run uses (DRA:461 says only "the unconditional \(S<0.71\) compactification").

## Ambiguities and discrepancies (transcribed, not judged)

1. **Route counts do not sum to box counts.** Small-atom: \(1531+142+12520+5514=19707\) vs "checked 28874". Coupled core: \(0+1685+313+5326=7324\) vs 11608. Wrapper: \(272+3338+799+6086=10495\) vs 14302. Only A84:110-116 states the accounting (checked = leaves + split nodes; roots = leaves − splits), and only for the 96/25 run. Under that rule the 479/125 wrapper would have \(10495-3807=6688\) roots and the core \(7324-4284=3040\) (our arithmetic). For the small-atom run (adaptive in \(k,u\), possibly not binary) no rule is given.
2. ASM:135 drops `'empty': 0` from the core route list; ASM:181 says "discriminant" where transcripts say `'disc'`.
3. Equation tag "(8.2)" is used twice in KB (KB:560 and KB:816).
4. KB (8.17): \(P(z)\) is never displayed; only \(P(1/2)\), \(P'(1/2)\).
5. Two different large-atom constants: MLA (3.8) has \((\frac{2}{5y})^{3/2}\) (via \(\min\{p,1-p\}\)) and range \([2.7324…,3.62]\); KB/LAB/L84 have \((\frac{3}{5y})^{3/2}\) and ranges \([2.73,3.85]\) / \([2.73,4]\). The assembly uses only the z0 (KB §10) version.
6. The large-atom range is cited differently: ASM / CD (7.3) / L84 use \([273/100,77/20]\) (z0); P04:36 and ACM:59 cite LAB's \([2.73,4]\); LAB runs at 256 bits, the others at 384.
7. Two different "middle unions": ASM §3 (capped AC to 17/5, then coupled to 479/125; small-atom redundant) vs SAA:326-338 (cap-free AC to 3.30, small-atom 3.30–3.64, coupled 3.40–3.832). ACC/A84 extend to \(96/25=3.84\), beyond the paper's stated 3.832.
8. ACM (7.1) puts the diagnostic worst point on the face \(k=3.4\); the certified worst terminal box (T34:9) is \(k\in[3.3975,3.39875]\).
9. DRA:461 speaks of "the unconditional \(S<0.71\) compactification"; upstream gives \(p<0.71\) (\(S\le p\) gives \(S<0.71\)); T33:2 compares to \(71/100\).
10. Files cited but absent from the release: `explore_abel_chebyshev_coupled_dual_3p84.py` and `.PASS.txt` (ACC:78-79, A84:28-29). No transcripts exist for `certify_middle_large_atom.py` (888 cells) or `certify_large_atom_middle_bridge.py` (127 cells); their margins are quoted only in notes.
11. T3409 and T341 (Abel–Chebyshev on \([3.4,3.409]\) and \([3.409,3.41]\)) are in the release but no note cites them; the executables (presumably `certify_abel_chebyshev_p04_endpoint_strip.py`, `…_3p41_strip.py`) are inferred from file names only.
12. SEAM:9-11 "root bracket k signs" prints two positive numbers (~\(6.97\text{e-}36\), ~\(4.72\text{e-}37\)) without saying what quantity they are.
13. In the CD/CDA exponent numerator \(N\) (CDA:209) the constant \(C\) is undefined and \(\beta\) is used for CD's \(b\).
14. Overloaded symbols: \(y\) (deficit vs Chebyshev variable), \(m\) (log-mean vs arithmetic mean), \(c\) (SAC:77 \(\log2-\frac12\) vs SAC:255 \(1-2q\)), \(a,b\) (equilibrium endpoints vs one-atom roots vs affine-line coefficients), \(D\) (constant vs \(D(q,y,z)\) vs \(D_n\)), \(A\) (several), \(r\) (Abel parameter vs \(1-p\) vs \(u/(4-u)\)).
15. KB (8.18) region is unbounded in \(k\) ("\(k\ge3.3\)"); it feeds only the unused 1d support-chord checker.
16. CDA:141 writes the initial cover in decimals (\(3.64\le k\le3.83\)); the exact endpoints are \(91/25\), \(383/100\).
17. LAB:61 prints \(D=1.83443047576266\ldots\) (truncated), while the decisive comparisons use the 36-digit rational upper bound.

## Analytic steps (prose, not finite) — READ, not decided

- ASM:64-75 — large-atom lower bound valid "whenever \(p\ge2/5\) and … \(y>2^{-k}\)"; endpoint branch handles the rest.
- ASM:117-126 — coupled dual: \(\nu\le p\mu\), endpoint inequalities at \(d\nu/d\mu=0,p\), full-discriminant entropy ⇒ scalar bound uniform in \(N\).
- KB:153-207 — balayage/arcsine identities give the platform; conditional negative definiteness ⇒ \(\mu_{k,a}\) uniquely maximizes (3.6).
- KB:236-250 — prescribed-mean upper bound (3.10)–(3.11).
- KB:257-323 — circle smoothing of residual atoms (radius \(q_i^2/T\)); mean-value identity; cross-circle energy majorizes point energy; entropy reserve \(\beta_k(S)\); Abel-kernel estimate ⇒ (4.5); full-discriminant AM–GM ⇒ (4.6).
- KB:349-374 — averaging (5.1) ⇒ (5.3) ⇒ (5.4).
- KB:385-409 — weighted AM–GM over the other atoms ⇒ (6.2) ⇒ (6.3).
- KB:412-416 — separator \(b\ge\alpha\) ⇒ deficits in \([0,2-\alpha]\).
- KB:447-510 — size-biased law, Jensen with the convex minorant, any affine minorant suffices; \(B<0\) makes \(q\downarrow0\) automatic.
- KB:531-550 — combination (8.1) of (4.6), (5.4), (7.4).
- KB:628-699 — \(\phi=r_{\rm ch}/q\) usable in (7.4); both branches nondecreasing in \(V\) ⇒ worst case \(V=0\).
- KB:824-838 — audit boundaries 1–6.
- KB:857-870 — conditional AM–GM ⇒ (10.3).
- KB:957-962 — mean-dependent main-width tangent (10.13) from HKD.
- MLA:52-56 — two-sided mean argument \(M_k\ge a_k(y)+r_k(y)\).
- MLA:96-110 — Taylor with monotone second derivative + convexity ⇒ (2.8).
- MLA:144-163 — separator ⇒ residual deficits in \([0,H]\); conditional Jensen ⇒ (3.2)–(3.3).
- MLA:283-296 — audit points 1–6.
- LAB:74-102 — Jensen ⇒ (2.1); separator + negative-side Jensen ⇒ (2.4).
- LAB:166-193 — averaging (3.2), Jensen ⇒ (3.3)–(3.4); degenerate distances.
- LAB:401-404 — exactness for arbitrary positive real weights.
- ACM:105-148 — applying (2.3) to both factors + (2.5) ⇒ (2.6) ⇒ central lemma (2.8); interchange justification.
- ACM:159-171 — Jensen ⇒ \(M_1\ge Y\).
- ACM:203-218 — \(M_2^2\ge L^2\); retain \(n=1,2\) ⇒ (3.9).
- ACM:242-273 — weighted AM–GM ⇒ (4.4) ⇒ (4.6).
- ACM:310-344 — coefficientwise comparison (5.4); Lagrange inversion preserves order ⇒ \(M\ge M_0\); tangential separator by continuity.
- ACM:437-441 — \(S(r,m)\) remains a valid coverage coordinate for the strengthened bound.
- ACM:530-534 — rational-weight and real-weight versions.
- P04:23-50 — dependency chain (full-span dilation, atomization, high-\(k\) compactification, large-atom theorem).
- P04:130-134 — fixed-\(\delta\) refinement valid at every \(r\).
- P04:309-311 — structural explanation of the \(S=4/25\) pinning.
- DRA:89-96 — Taylor with tangent at \(A\), averaging ⇒ (2.4).
- DRA:139-149 — Cauchy–Schwarz on \(\mathbb E((Q-S)Z)\), \(Q\le p\) ⇒ (3.2).
- DRA:212-273 — two exhaustive branches \(x\ge X\), \(Y\le x\le X\) ⇒ \(P_\delta\).
- DRA:399-412 — stationary parametrization as coverage coordinate.
- CD:186-201 — affine-in-\(t\) argument at each \(y\), integrate ⇒ (3.5); uniform in \(N\).
- CD:205-221 — full-discriminant identity (4.1).
- CD:333-334 — \(\nu\le p_{\rm box}\mu\) and (4.2) valid with \(p_{\rm box}\).
- CDA:18-20, 200-201 — optimizer is proposal only.
- CDA:367-379 — large-atom statement is a counterexample-branch theorem using upstream \(p<0.71\).
- SAC:47-107 — \(V=0\) reduction (combined monotonicity).
- SAC:166-185 — fixed supporting equilibrium (Euler inequality as supporting tangent).
- SAC:193-217 — circle-smoothing correction ⇒ \(Q_{\rm up}\), \(A_{\rm disc}\), \(L_{\rm disc}\).
- SAC:221-251 — support chord at \(H=1\), relaxed exponent, enlarged \(z\)-set.
- SAA:42-71 — Euler inequality ⇒ boxed tangent bound.
- SAA:136-147 — combined (not separate) monotonicity in \(V\).
- SAA:194-212 — circle-regularization/Fekete estimate; quadratic chord for \(\log(2-y_i)\).
- SAA:300-320 — exhaustive union with endpoint branch and large-atom branch.
- ACC:100-107 — upstream high-\(k\) and reductions independent of the 3.832→3.84 extension.
- A84:53-62, 63-69 — float tools only propose; `assert`-mode caveat (no `python -O`).
- L84:85-228 — the large-atom analytic reduction (restated).
- L84:316-354 — boundary audit (\(y\)-split, weight split, no \(p=1\) singularity, no small-weight cutoff, support chord legitimacy, full-span dilation, compression/reflection/normalization).
