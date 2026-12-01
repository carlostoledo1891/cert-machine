# Erdős #1038 (Budala) — finite-claim inventory: high tail, transition/terminal ledger, range union

Pre-registration transcription. READ ONLY: no `.py` opened, nothing run from the release folder, nothing fetched.
Transcribed 2026-12-01.

- Release folder (abbrev. `R/`): `/Users/carlostoledo/Projects/erdos1038-scout/budala-release/x/erdos_1038_public_verification_v1.0.0/`
- Paper (abbrev. `P`): `/Users/carlostoledo/Projects/erdos1038-scout/txt/budala-preprint.txt` (text extraction; the PDF math is flattened, so P line numbers point at garbled-but-legible displays)
- File abbreviations (all in `R/`), line numbers are `cat -n`:
  - `AB` = `clean_quantile_adjoint_abel.md` (sha256 a19ad9fc…, the "final identity" named in FA:42)
  - `HA` = `clean_quantile_adjoint_high_interval_audit.md`
  - `HT` = `quantile_high_interval_audit_transcript.txt`
  - `PA` = `clean_quantile_adjoint_uncapped_preflight_audit.md`
  - `PT` = `quantile_adjoint_uncapped_preflight_transcript.txt` (self-labelled PROVISIONAL, superseded)
  - `RA` = `clean_quantile_adjoint_uncapped_reaudit.md`
  - `FA` = `clean_uncapped_terminal_analytic_final_audit.md`
  - `LA` = `uncapped_ce5_terminal_ledger_independent_audit.md`
  - `MF` = `uncapped_ce5eda68_manifest.md`
  - `HS` = `clean_normalized_adjoint_H_sign.md`
  - `KA` = `clean_normalized_h_kernel_audit.md`
  - `K2` = `clean_normalized_h_kernel_second_audit.md`
  - `MA` = `clean_normalized_h_terminal_mixture_audit.md`
  - `RU` = `clean_final_exact_range_union_audit.md`
  - `PF` = `uncapped_ce5eda68_transcripts/preflight.log`
  - `AL` = `uncapped_ce5eda68_transcripts/analytic_assembly.log`
  - `TC/terminal_i.log` = `uncapped_ce5eda68_transcripts/chunks/terminal_i.log`, i = 0..511
- Families: **HT-** high tail; **TL-** transition / terminal ledger incl. preflight; **RU-** range union.
  Two extra families were needed so nothing is dropped: **PL-** platform/Fourier identities shared by HT and TL
  (analytic identities a computer can spot-check or decide symbolically, not finite covers); **ND-** numerics
  stated in these files that the author explicitly marks as NOT dependencies of the certified chain
  (exploratory decimals, superseded runs, the capped Bellman route). Analytic prose steps are listed at the end (§6), READ only.
- Kind vocabulary: exact-rational / transcendental-point / cover-over-range / table-row / bracket / identity / per-cell-ledger.
- "SOIC" = **STATEMENT ONLY IN CODE**.

---

## 0. Definitions (everything needed to evaluate the items)

| id | definition (verbatim) | where |
|---|---|---|
| D-T | \(T=\tanh\frac r2\) | AB:104; HA:12; RU:25 |
| D-B0 | \(B_0=\log2+2\log\cosh\frac r2\) | AB:105 |
| D-A | \(A=\frac{B_0}{r}\); also \(A(r)=\frac{\log2+2\log\cosh(r/2)}r\) | AB:106; HA:13; RU:26; P:594-595 |
| D-k | \(k=\frac{A}{1-A}\) | AB:107; HA:14; RU:27; P:594-595 |
| D-k2 | equivalently \(k=\frac{\log(2/(1-T^2))}{\log((1+T)^2/2)}\) | AB:114-116 |
| D-d0 | \(d_0=2T^2,\ K=[d_0,2],\ d\omega(x)=\frac{\mathbf1_K(x)\,dx}{\pi\sqrt{(2-x)(x-d_0)}}\) | AB:123-127; HA:108 |
| D-w | \(w(x)=k+1-\frac{2kT}{x},\ d\rho(x)=w(x)\,d\omega(x)\) | AB:134-135; HA:109 |
| D-W0 | \(W_0(x)=k\log\lvert x\rvert+\int_K\log\lvert x-y\rvert\,d\rho(y)\); zeroes \(\alpha<0<\beta<d_0,\ W_0(\alpha)=W_0(\beta)=0\); \(M_0=\beta-\alpha\) | AB:173, 180-181, 188 |
| D-M0 (computable form used by HA) | \(x(r,z)=1+T^2-(1-T^2)\cosh z\); \(G(r,z)=z-A\log\frac{\sinh((r+z)/2)}{\lvert\sinh((r-z)/2)\rvert}\); nontrivial roots \(0<u(r)<r<v(r),\ G(r,u)=G(r,v)=0\); \(\beta=x(r,u),\ \alpha=x(r,v),\ M_0=\beta-\alpha\) | HA:130-155 |
| D-Gz | \(G_z=1-\frac{A\sinh r}{\cosh r-\cosh z}\) | HA:179 |
| D-D | \(D\) = the one-cut minimum: "\(M_0\ge D\), with equality only at \(r=r_*\)" ; value \(\mathcal D=1.834430475762661711090753635124786143020880882059\ldots\) | AB:192-198; `R/constant_system.md`:8-9 (outside this file set) |
| D-Dupper | "\(D_{\rm upper}\)" — upper end of an enclosure of D; the exact value used is not stated (see TL-8, SOIC). Candidate from HA:413-415: \(1.834430475762661711090753635124786145\) | PA:89; RA:286, 297 |
| D-zeta | \(\zeta_\alpha=\frac1{\lvert W_0'(\alpha)\rvert},\ \zeta_\beta=\frac1{W_0'(\beta)}\) | AB:210-212; HA:227-229 |
| D-Rc | \({\cal R}(c)=\sqrt{(d_0-c)(2-c)}\) (\(c<d_0\)) | AB:219 |
| D-m | \(m_\alpha=\zeta_\alpha\sqrt{(d_0-\alpha)(2-\alpha)},\ m_\beta=\zeta_\beta\sqrt{(d_0-\beta)(2-\beta)}\) | HA:237-240 |
| D-C | \(C=\frac{\zeta_\alpha{\cal R}(\alpha)}{d_0-\alpha}+\frac{\zeta_\beta{\cal R}(\beta)}{d_0-\beta}=\frac{m_\alpha}{d_0-\alpha}+\frac{m_\beta}{d_0-\beta}\) | AB:226-228; HA:241-242 |
| D-h | \(h(x)=C-\frac{\zeta_\alpha{\cal R}(\alpha)}{x-\alpha}-\frac{\zeta_\beta{\cal R}(\beta)}{x-\beta}\), \(x\in K\); \(b(x)=\frac{h(x)}{w(x)}\) | AB:235-237, 288; HA:250-253 |
| D-R0 | \(R_0:=\int_Kb\,d\rho=\int_Kh\,d\omega=C-\zeta_\alpha-\zeta_\beta\) | AB:314-315 |
| D-xθ | \(x(\theta)=1+T^2-(1-T^2)\cos\theta,\ 0\le\theta\le\pi\); \(d\omega=d\theta/\pi\) | AB:769, 774; HA:270 |
| D-c- | \(c_-=\frac{1-T^2}{2}\) | AB:781; HA:296 |
| D-kappa | \(\kappa=w(\pi)=k+1-kT\) (= \(w(2)\)) | AB:790; HA:295 |
| D-L | \({\cal L}(C)=\frac C\pi\int_0^{\pi/C}\log\left(2\sin\frac t2\right)dt,\ C\ge1\) | AB:797-799; HA:311-313 |
| D-bmax | \(b_{\max}=\max_{x\in K}b(x)\) | AB:827 |
| D-Xi | \(\Xi(r):=\log c_-+\frac{2\kappa}{\pi}\int_0^{\pi/\kappa}\log\left(2\sin\frac t2\right)dt-\log\frac{b_{\max}}2\) ; equivalently \(\Xi(r)=\log c_-+2\mathcal L(\kappa)-\log\frac{b_{\max}}2\) | AB:866-872; HA:303-304 |
| D-Cl2 | \(\operatorname{Cl}_2(a)=\Im\operatorname{Li}_2(e^{ia})=\sum_{n\ge1}\frac{\sin(na)}{n^2}\), \(0<a<\pi\) | HA:322-325 |
| D-blocks | for \(I\subset K\): \(q(I)=\rho(I),\ B(I)=\int_Ib\,d\rho=\int_Ih\,d\omega\), \(E(I)=\iint_{I\times I}b(x)\log\lvert x-y\rvert\,d\rho(x)d\rho(y)\), \(\Delta(I)=E(I)-q(I)B(I)\log\frac{q(I)B(I)}2\) | AB:706-723 |
| D-WnHn | \(W_n(s,t)=\frac1\pi\int_s^tw(\theta)\cos(n\theta)d\theta,\ H_n(s,t)=\frac1\pi\int_s^th(\theta)\cos(n\theta)d\theta\); \(q=W_0,\ B=H_0\) | AB:909-918; RA:104-106; MA:52-57 |
| D-Eseries | \(E(s,t)=qB\log c_--2\sum_{n=1}^{\infty}\frac{H_n(s,t)W_n(s,t)}n\) | AB:926-929; RA:112 |
| D-zeta2 | \(\zeta=\frac{1-T}{1+T}\) (PA:187 writes the same series with \(-k e^{-rm}\)) | AB:964; PA:187 |
| D-rc | \(a_c=1+T^2-c,\ d=1-T^2,\ \sigma_c=\sqrt{a_c^2-d^2},\ r_c=\frac{a_c-\sigma_c}{d}\), \(c=\alpha,\beta\) | AB:976-978 |
| D-coef | \(w_0=1,\ w_m=-k\zeta^m,\ h_0=R_0,\ h_m=-\zeta_\alpha r_\alpha^m-\zeta_\beta r_\beta^m\), for \(f(\theta)=f_0+2\sum_{m\ge1}f_m\cos(m\theta)\) | AB:1173, 1194-1196 |
| D-Ur | \(U_r(\theta)=\frac1\pi\int_0^\theta w_r(t)dt,\ \Theta_r=U_r^{-1}\); \({\sf C}_r(a,b)=\Delta_r([\Theta_r(a),\Theta_r(b)])\), \(0\le a<b\le1\) | AB:1088-1098 |
| D-g | \(\theta(u)=\Theta_r(u),\ X(u)=x_r(\theta(u)),\ g(u)=b_r(\theta(u))\) | AB:1239-1241 |
| D-F | \({\sf F}_r(a,b)=\frac{{\sf C}_r(a,b)}{b-a}\) | AB:1576; P:662 |
| D-G | \({\sf G}_r(a)=\frac{{\sf C}_r(a,1)}{1-a}+M_0(r)-D\) | AB:1932-1933; P:870-871; RU:143 |
| D-term | terminal chart: lower endpoint \(\theta_0=\pi s\), \(a=U(\pi s)\), \(\frac{da}{ds}=w(\pi s)\), \(G_s=w(\theta_0)F_a\) | AB:1968-1981; RA:226-231 |
| D-witness | \(e=\frac E{qB},\ P=\frac{\sf F}{B}=e-\log\frac{qB}{2},\ \lambda=\frac{qg(b)}B\); \(J=q\,\partial_bP\); \(S=\sum_{n\ge1}\frac{H_nW_n}{n},\ T_b=\sum_{n\ge1}\frac{\cos(n\theta(b))(g(b)W_n+H_n)}n\); \(A_w=\frac{2w(b)}\pi,\ A_h=\frac{2h(b)}\pi\) | AB:1685-1735 |
| D-Kq | \(K=g_+\max\left\{0,-\log\frac{2d_-}{w_+^2}+2(1+\log2)+\log\frac{g_+}{2}\right\}\) (AB) / \(K=g_+\left[-\log\frac{2d_-}{w_+^2}+2(1+\log2)+\log\frac{g_+}{2}\right]\) (PA, no max) where \(d=1-T^2\ge d_-,\ 0<w_-\le w\le w_+,\ 0\le g\le g_+\) | AB:1263-1267, 1311-1315; PA:100-104 |
| D-q0 | \(q_0=10^{-4}\) (transition) | AB:2035; PA:119; P:908 |
| D-range | \(\frac{2751}{1000}\le r\le\frac{34547}{10000}\) | AB:78; P:600-601, 900-901 |
| D-rXiU | \(r_{\Xi,\mathrm{upper}}\) = 3.45469994120483429882370181607027378 = `172734997060241714941185090803513689/50000000000000000000000000000000000` | HA:24; PF:7; every `terminal_i.log`:15 |
| D-Kpm | \(K_-:=2.73249433298317,\ K_M:=\frac{479}{125},\ R_L:=\frac{2751}{1000},\ R_R:=\frac{34547}{10000},\ K_+:=5.52401716487163\) | RU:53-62 |
| D-Fk | the compactification function \(F(k)\) whose roots \(F(k_\pm)=D\) give the cutoffs is defined in `R/clean_highk_domain_split.md` (outside this file set; see its lines 371-413) | — |

---

## 1. HT — high tail (§6.1 item 4)

| id | file:line | statement (verbatim, numbers literal) | kind | margin / worst value reported |
|---|---|---|---|---|
| HT-1 | HA:22-24; P:582-584; HT:9-11; PF:7; AB:93-94 | \(3.45469994120483429882370181607027361<r_\Xi<3.45469994120483429882370181607027378\), "a unique zero \(r_\Xi\) of the circle scalar \(\Xi\) in the audited interval" (HA:17-18) | bracket | width 1.7·10⁻³⁶ (endpoint rationals as printed) |
| HT-2 | HA:381-384; HT:12-15; PF:8 | \(\Xi(3.45469994120483429882370181607027361)<-5.60\cdot10^{-35}\), \(\Xi(3.45469994120483429882370181607027378)> 6.16\cdot10^{-35}\) | transcendental-point (×2) | HT:13 `[-5.6091834437830412702108776396974570653000249837305681331754720170005e-35 +/- 9.64e-104]`; HT:15 `[6.16287407196809128745011735457283619047195136936813350906350049043708e-35 +/- 6.36e-104]` (384 bit). Preflight re-run PF:8 (320 bit): `[-5.60918344378304127021087763969745706530002498373056813318e-35 +/- 5.37e-92]`, `[6.16287407196809128745011735457283619047195136936813350906e-35 +/- 4.35e-92]` |
| HT-3 | HA:363-374; HT:19-22 | \(\Xi'(r)>0\) on \([3.45469,4.35573]\) ("The executable covers [3.45469,4.35573] by 65 536 exact rational r-cells") | cover-over-range | HA:372 "\(\Xi'(r)>0.3224956913618370890\)"; HT:22 `0.322495691361837089061737060546875`; HT:20 `minimum cell enclosure = [0.4 +/- 0.0832]`. **SOIC**: the 65 536 cell endpoints (uniform or not) and the AD formula for \(\Xi'\) are not printed; HA:350-351 says "first-order interval automatic differentiation", using (2.11) and (4.6). |
| HT-4 | HA:43-46; P:586-587; HT:35-36 | \(\Xi(r)\ge0\quad(r_\Xi\le r\le4.35573)\) | cover-over-range (derived from HT-2 + HT-3, HA:389) | — |
| HT-5 | HA:33-35; P:586; HT:16-18 | \(4.47555534527121681987709617661282644<k_\Xi:=k(r_\Xi)<4.47555534527121681987709617661282663\); paper: "\(k_\Xi=4.4755553452712168198\ldots\)" | bracket | HT:17 `[4.4755553452712168198770961766128264452570057281842924384209792828042115325845855801617466828096625758074852106862 +/- 2.11e-113]`; HT:18 `[4.4755553452712168198770961766128266243229356791781881375275965770216355483189753149642525798534829982777960988367 +/- 9.34e-114]` (these are k at the two HT-1 endpoints) |
| HT-6 | HA:52-54; P:589, 1001; RU:118; HT:32-34 | \(k(4.35573)>5.5240274816872787>5.52401716487163\) | transcendental-point + exact-rational | HT:33 `[5.5240274816872787459364285123878524080574351239043506690246397018521949657920391623907580106993483396866501582342 +/- 2.06e-113]` |
| HT-7 | HA:116-123; HT:25 | \(w(d_0)=k+1-\frac{k}{T}>0\) "on every parameter cell" | cover-over-range | smallest enclosure \([0.708\pm2.74\cdot10^{-4}]\). **SOIC**: cell schedule (presumably the 65 536 r-cells). |
| HT-8 | HA:158-174, 183-190; HT:26-28 | root boxes for \(u,v\): \(G(r,u_-)>0,\ G(r,u_+)<0,\ G(r,v_-)<0,\ G(r,v_+)>0\) "uniformly on the complete r-cell", and \(G_z(r,[u_-,u_+])<0,\ G_z(r,[v_-,v_+])>0\) | cover-over-range (root bracket per cell) | \(-G_z(r,u)\in[0.484\pm5.10\cdot10^{-4}]\), \(G_z(r,v)\in[2.92\pm4.97\cdot10^{-3}]\). **SOIC**: the boxes \([u_\pm],[v_\pm]\) and how they are proposed are not printed. |
| HT-9 | HA:262-288; HT:23-24 | \(h'(x)w(x)-h(x)w'(x)>0\) on a product cover of all parameter cells × all θ-cells (\(x=1+T^2-(1-T^2)\cos\theta\)), hence \(b_{\max}=b(2)\) | cover-over-range | HA:277 / HT:24 smallest numerator enclosure \([0.22\pm6.59\cdot10^{-3}]\). Cells: 65 536 r × 32 θ (HA:360-361). **SOIC**: θ-cell endpoints. |
| HT-10 | HA:198-216 | \(z'(r)=\frac{\frac{A'}A z-\frac{A\sinh z}{\cosh r-\cosh z}}{1-\frac{A\sinh r}{\cosh r-\cosh z}},\ A'=\frac{T-A}{r}\); "Since \(T>A\), this also proves \(k'(r)=\frac{A'}{(1-A)^2}>0\)" | identity + derivative-sign (needs \(T>A\) on \([3.45469,4.35573]\)) | — (no margin printed for \(T-A\)) |
| HT-11 | HA:330-333, 345-348 | \(\mathcal L(C)=-\frac C\pi\operatorname{Cl}_2(\pi/C)\); \(\operatorname{Cl}_2'(a)=-\log\left(2\sin\frac a2\right)\) | identity | — |
| HT-12 | HA:413-418; HT (none; rerun of `interval_cert.py`) | \(D\in[1.834430475762661711090753635124786142,\,1.834430475762661711090753635124786145]\); "\(M_0(r)\ge D\) globally, with equality only at the isolated one-cut minimizer"; passed "the admissible endpoint isolation; the two exterior-root branch enclosures; 1 140 decreasing-branch boxes; 40 convexity boxes around the minimizer; 2 321 increasing-branch boxes; the analytic \(r\ge6\) tail" (384 bits, dps 130, HA:397-401) | bracket + cover-over-range (external) | **SOIC** (in `interval_cert.py`): box endpoints, the "analytic r≥6 tail" statement, the decreasing/increasing branch split point. Note RUNTIME.txt:14 says interval_cert.py runs at 256 bits; HA reran at 384. |
| HT-13 | HA:424-428; HT:29-31 | \(M_0(3.45469)=1.8354745014437997796\ldots>D\), \(M_0(4.35573)=1.8416885999328365283\ldots>D\) | transcendental-point (×2) | HT:30 `[1.83547450144379977962038531856505080084540103171742150375598878462756135205861990391770038260685464332863 +/- 5.37e-105]`; HT:31 `[1.84168859993283652833375790754529992874458557907797348377537377456785643110419715091680419949257499548672 +/- 5.25e-105]` |
| HT-14 | HA:64, 95; HT:47-50 | every counterexample has \(k<5.52401716487163\); "\(5.52401716487162<k_+<5.52401716487163\)" (compactification, rerun at 384 bits). Transcript also: `first crossing: 2.73249433298317 < k_minus < 2.73249433298318` | bracket (external module, F(k) defined in clean_highk_domain_split.md:371-413) | — |
| HT-15 | HT:42-45 | `worst coarse cell [4.2, 4.25]: lower bound [1.84 +/- 2.92e-3] > D`; `q_max >= 0.71 is impossible for a counterexample` | per-cell / cover (external) | **SOIC** / outside file set (`certify_clean_highk_split.py`): the quantity bounded on cell [4.2,4.25] is not named in these files. |
| HT-16 | HA:72-75 | \([k_\Xi,\,5.52401716487163]\cup[5.52401716487163,\,\infty)=[k_\Xi,\infty)\) | exact-rational (set identity) | — |
| HT-17 | AB:196-197 | \(r=r_*=3.6606599224103889\ldots,\ k=k_*=4.698711274850896\ldots\) (equality point of \(M_0\ge D\)) | transcendental-point (constant enclosure) | — |
| HT-18 | AB:885; AB:893-897 | \(\Xi(r_*)=0.1323104\ldots>0\); "\(\Xi(r_*)>0.12\) throughout the independently isolated \(r_*\)-box" (320-bit, `certify_quantile_adjoint_candidate.py`), "redundant" (HA:453-455) | transcendental-point / cover over r_*-box | **SOIC**: the r_*-box endpoints. Marked redundant for the chain. |
| HT-19 | AB:73; AB:897-899 | circle scalar margin "about 0.1323" at the minimizing parameter; "certifies that b is increasing on K, so \(b_{\max}=b(2)\)" (at r_* box) | transcendental-point | redundant (see HT-18) |

---

## 2. TL — transition range \(2751/1000\le r\le34547/10000\): seams, preflight, terminal ledger

### 2.1 Seams and exact constants

| id | file:line | statement | kind | margin / worst value |
|---|---|---|---|---|
| TL-1 | P:607; AB:90, 2029, 2136; PA:34-37; RA:312-314; RU:84-85; PF:11 | \(k(2751/1000)=3.831977515913131316763844804343952\ldots<\frac{479}{125}\) | transcendental-point | PF:11 `k_left interval = [3.831977515913131316763844804343952241877246617929549710948632899484633234463302707727578141949 +/- 3.32e-94]`; endpoints `[3.8319775159131313167638448043439522418772466179295497109486328994846332344633027077275781419487 +/- 3.29e-95]`, `[3.8319775159131313167638448043439522418772466179295497109486328994846332344633027077275781419489 +/- 3.06e-95]` |
| TL-2 | PA:43-45; RA:317-318; RU:89 | \(3.832-k(2.751)>2.2484086868683236155\cdot10^{-5}\) (RU: "\(>2.2484086868683\cdot10^{-5}\)"; RA: "about \(2.2484086868683\times10^{-5}\)") | transcendental-point | as stated |
| TL-3 | P:609-610; AB:2143-2144; PA:66-69; RA:329-330; RU:110-111; FA:123-124; PF:9; PT:21-24 | \(\frac{34547}{10000}-r_{\Xi,\rm upper}>5.879516570117629818392972622\cdot10^{-8}\) (P uses "\(>\)"); AB/PA/RA/RU/PF state "\(=5.879516570117629818392972622\cdot10^{-8}\)" ("exact positive rational number whose decimal expansion is", PA:62-64) | exact-rational | — |
| TL-4 | P:612; HA:215 (form); PA:143; PF:20 | \(k'(r)>0\) on the range; P:623-624 "\(A'(r)=\frac{T(r)-A(r)}r>0\)" | cover-over-range | PA:143 table: \(k'(r)\) certified lower endpoint \(0.7356284194\ldots\); PF:20 `k_derivative interval = [0.74 +/- 4.38e-3]; endpoints = [[0.73562841947020102833261213847048069412185856438301333088469722673410473751925381411900623819444 +/- 3.54e-96], [0.73944221319649556261350832529909397537185856438301333088469722673410473751925381411900623819444 +/- 3.54e-96]]` |
| TL-5 | PA:80-84; RA:247; FA:125; MF:74-75; PF:10; P:904 | "The independent one-cut derivative checker covers the complete r-interval in 704 outward-rounded boxes and proves that \(M_0\) is decreasing" (RA:247 "\(M_0'(r)<0\)") | cover-over-range | `monotonicity_boxes = 704`. **SOIC**: the 704 box endpoints and the formula for \(M_0'\) (presumably via HT-10's \(z'(r)\), not stated). Provisional PT:7 said 707. |
| TL-6 | PA:89-91; RA:355; PF:12; FA:127; AB:2035; P:908 | \(M_0(3.4547)-D_{\rm upper}>0.0010439180995380140886\); "\(M_0-D>0.001\)"; "uniform reserve \(m_-=0.001\) is valid, with certified slack greater than \(4.39180995\cdot10^{-5}\)" (PA:94-95) | transcendental-point | PF:12 `right_margin interval = [0.0010439181 +/- 7.02e-11]; endpoints = [[0.0010439180995380140886038152608197505695053344058534126165160692270717054752852611138288469425356 +/- 3.52e-98], [0.0010439181701225080674462927070980312644743328380128364446410692270717054752852611138288469425356 +/- 3.52e-98]]`. **SOIC**: exact \(D_{\rm upper}\) used; how \(M_0(3.4547)\) is enclosed (width 7e-11 suggests a root-box enclosure); "worst endpoint" relies on TL-5. |
| TL-7 | PA:97-116; PF:13; RA:356; AB:2035; P:908 | \(K=g_+\left[-\log\frac{2d_-}{w_+^2}+2(1+\log2)+\log\frac{g_+}{2}\right]\) with \(d_-=0.10,\ w_+=1.50,\ g_+=1\): \(K=5.11351530921037444797\ldots<5.2\) | transcendental-point (exact constants in) | PF:13 `K_derived interval = [5.1135153092103744479740176856130624807450823355537613712613565492557739521751809827715020607242 +/- 3.21e-95]`. Transcriber's note (not his): with these constants the bracket equals \(2+\log(45/2)\); AB (9.40) wraps it in \(\max\{0,\cdot\}\), PA does not. |
| TL-8 | PA:119-125; RA:286-287; P:910 | "With \(q_0=10^{-4}\), \(5.2q_0=0.00052<0.001\), with exact slack 0.00048"; P: "\(Kq_0<0.00052<0.001\)" | exact-rational | slack 0.00048 |
| TL-9 | PA:147-150 | \(m_\alpha,m_\beta>0,\ \alpha,\beta<d_0\) ("The code also verifies") | cover-over-range | **SOIC**: no margins, no cell schedule printed (presumably the 4096 cells). |
| TL-10 | RA:244-248 | "The preflight verifies, on 4096 exact r-cells, that \(T,k,d_0\) increase and that \(\alpha,\beta,m_\alpha,m_\beta,C\) decrease" | cover-over-range (monotonicity) | **SOIC**: how monotonicity is decided (derivative signs vs endpoint comparisons), no margins printed. |
| TL-11 | P:904-905 | "4096 platform cells controlling \(w,h,g\), their derivatives, and the support" | cover-over-range | **SOIC**: "their derivatives" not specified beyond TL-12 rows and \(w_x,h_x\) formulas. |

### 2.2 Preflight platform table (4096 exact rational r-cells; PA:131-143; values are certified LOWER endpoints of margins)

PA:131: "The preflight checks 4096 exact rational r-cells." **SOIC**: the 4096-cell endpoints (uniform? the 512-cell partition refined ×8? not stated). PF prints, for each row, an `interval` and two `endpoints`; the meaning of the pair is not stated (they read as the lower/upper ends of the worst cell's enclosure; the PA table value equals the first `endpoints` entry). The PF labels are mapped to the PA rows by equal digits.

| id | PA row (PA:137-143) | PF label (line) | certified lower endpoint (PA) | PF full printout |
|---|---|---|---|---|
| TL-12a | \(d_0-1\) | `support_left` (PF:14) | \(0.5485874079\ldots\) | `[0.5486 +/- 5.57e-5]; endpoints = [[0.54858740797032565874932727618421891074739395610605951529045845315605895997972271612265833981164 +/- 3.41e-96], [0.54865564593978375465330130262579300742708145610605951529045845315605895997972271612265833981164 +/- 3.41e-96]]` |
| TL-12b | \((1-T^2)-0.10\) | `diameter` (PF:15) | \(0.0187634724\ldots\) | `[0.0188 +/- 3.66e-5]; endpoints = [[0.018763472483644327180589655387641301666412319055556640811258170738290534987157391141359083972799 +/- 4.99e-97], [0.018782627855219479638397799778224339996490444055556640811258170738290534987157391141359083972799 +/- 4.99e-97]]` |
| TL-12c | \(w(d_0)-0.40\) | `w_left` (PF:16) | \(0.0770147124\ldots\) | `[0.077 +/- 3.82e-4]; endpoints = [[0.077014712489189121135807672548096404934398419552064905992133579631552255110331801971425069383901 +/- 3.65e-97], [0.077381390636391158643475810098450408840648419552064905992133579631552255110331801971425069383901 +/- 3.65e-97]]` |
| TL-12d | \(1.50-w(2)\) | `w_right` (PF:17) | \(0.0398045450\ldots\) | `[0.040 +/- 1.96e-4]; endpoints = [[0.039804545016407005569643767841052669756014337577545240951646063382895586478212829017294245541874 +/- 2.43e-97], [0.040117045740655826485461982257556576006014337577545240951646063382895586478212829017294245541874 +/- 2.43e-97]]` |
| TL-12e | \(0.38-h(2)\) | `h_right` (PF:18) | \(0.0173013372\ldots\) | `[0.017 +/- 4.74e-4]; endpoints = [[0.017301337211879788759460018092776838218194061147034643206947666932305360810804611110550364618329 +/- 2.67e-97], [0.017473289823133589328562186175967756186944061147034643206947666932305360810804611110550364618329 +/- 2.67e-97]]` |
| TL-12f | \(w(d_0)-h(2)\) | `g_right` (PF:19) | \(0.1143160497\ldots\) | `[0.115 +/- 6.84e-4]; endpoints = [[0.11431604970061416254438122652191572362134248069909954919908124656385761592113641308197543400223 +/- 1.08e-97], [0.11485468045997949532292446039337568455884248069909954919908124656385761592113641308197543400223 +/- 1.08e-97]]` |
| TL-12g | \(k'(r)\) | `k_derivative` (PF:20) | \(0.7356284194\ldots\) | see TL-4 |

| id | file:line | statement | kind | note |
|---|---|---|---|---|
| TL-13 | PA:155-165; RA:252-255 | from \(w_x=\frac{2kT}{x^2}>0,\ h_x=\frac{m_\alpha}{(x-\alpha)^2}+\frac{m_\beta}{(x-\beta)^2}>0\) and TL-12: "\(0.40\le w\le1.50,\ 0\le h\le0.38,\ g=\frac hw\le1\)" on the entire platform | identity + derived cover | — |
| TL-14 | RA:277-280 | "\(q\le W_{\max}\frac{\theta_1-\theta_0}{\pi}\)" | inequality | **SOIC**: value of \(W_{\max}\) (presumably 1.50). |

### 2.3 Formulas the terminal checker implements (identities / tail bounds — decidable symbolically, not by cover)

| id | file:line | statement | kind |
|---|---|---|---|
| TL-15 | AB:999-1001, 1180-1191; RA:77-92, 90-92 | \(\frac1\pi\int_0^\theta f(t)\cos(nt)dt=\frac1\pi\left[f_0L_n(\theta)+\sum_{m\ge1}f_m\{L_{m-n}(\theta)+L_{m+n}(\theta)\}\right]\), \(L_0(\theta)=\theta,\ L_j(\theta)=\sin(j\theta)/j\); "two stored remainders are the corresponding pointwise geometric absolute tails" | identity (**SOIC**: the exact geometric-tail remainder formula; logs say `coefficient terms = 14`) |
| TL-16 | AB:2001-2003; P:915-919; RA:95-97 | \(\int_{\theta_0}^{\pi}\cos(n\theta)\,d\theta=-\frac{\sin(n\theta_0)}n\) | identity |
| TL-17 | AB:939-953; RA:121-139; PA:193-201 | \(\lvert W_n\rvert\le q,\ \lvert H_n\rvert\le B\); \(\lvert W_n\rvert\le\frac{2w(\theta_1)}{\pi n},\ \lvert H_n\rvert\le\frac{2h(\theta_1)}{\pi n}\); implemented energy tail \(\left\lvert2\sum_{n>N}\frac{H_nW_n}{n}\right\rvert\le2qB\log\frac LN+\frac{A_wA_h}{L^2}\) (any integer \(L\ge N\)); AB (9.5) cruder \(\le\frac{4h(t)w(t)}{\pi^2N^2}\) | identity/inequality (**SOIC**: the L chosen per box, RA:142-143) |
| TL-18 | RA:148-157; AB:1739-1748 | derivative tail \(\lvert2(T-T_N)\rvert\le\frac{2(g_eA_w+A_h)}N\) (from \(\sum_{n>N}n^{-2}\le1/N\)); AB (9.64f) \(\lvert T_b-T_{b,N}\rvert\le\frac{g(b)A_w+A_h}{N}\) | inequality |
| TL-19 | AB:1972-1981; RA:216-219 | \(\partial_a{\sf C}=(B+qg(a))\left(\log\frac{qB}{2}+1-\log c_-\right)+2\sum_{n\ge1}\frac{\cos(n\theta_0)(g(a)W_n+H_n)}n\); \(\partial_a{\sf F}=\frac{q\,\partial_a{\sf C}+{\sf C}}{q^2}\); \(\partial_s{\sf G}=w(\theta_0)\,\partial_a{\sf F}\) | identity |
| TL-20 | AB:1989-1997, 2005-2007; RA:234-240; P:921 | \({\sf G}_r(s)\in{\sf G}_r(\bar s)+[-\delta L,\delta L]\), \(\delta=(s_1-s_0)/2,\ L\ge\sup_{[s_0,s_1]}\lvert\partial_s{\sf G}_r\rvert\); 96 modes at the midpoint, 32 modes for the slope bound | identity (mean-value enclosure) |
| TL-21 | AB:1304-1316, 2009-2015; PA:126-127 | \({\sf C}_r(a,b)\ge-Kq^2\) (9.39), hence \({\sf F}_r(a,b)\ge-Kq\) (9.68) | inequality (analytic, from (9.36)-(9.38)) |
| TL-22 | AB:1281-1298 | \(\lvert X(s)-X(t)\rvert=2d\sin\frac{\theta(s)+\theta(t)}2\sin\frac{\lvert\theta(s)-\theta(t)\rvert}2\); \(\sin y\ge(2/\pi)\min(y,\pi-y)\); \(\lvert X(s)-X(t)\rvert\ge\frac{2d_-}{w_+^2}\lvert s-t\rvert\min\{s+t,2-s-t\}\ge\frac{2d_-}{w_+^2}\lvert s-t\rvert^2\); \(\frac1q\int_a^b\log\lvert s-t\rvert dt\ge\log q-1-\log2\) | identity/inequality |

### 2.4 The terminal certificate (the 512-cell per-cell ledger)

**TL-23** (P:898-901; AB:1940-1942, 2106-2110; FA:10-11; MF:36-49; RU:93-97) — claim: \({\sf G}_r(a)\ge0\quad(0\le a<1)\) for every \(\frac{2751}{1000}\le r\le\frac{34547}{10000}\). Kind: **per-cell-ledger** (cover-over-range in \((r,s)\)).

What a cell asserts (RA:296-297; PA:222-229): on every accepted terminal box, Arb proves
\({\sf F}(a,1)+M_0-D_{\rm upper}>0\) (i.e. \({\sf G}>0\) with \(D\) replaced by \(D_{\rm upper}\) and \(M_0\) by its endpoint hull, RA:244-248),
using \(\theta_0=\pi s\) (terminal lower angle), \(a=U(\pi s)\); boxes with \(Kq_{\rm upper}\le M_0-D_{\rm upper}\) (i.e. \(1-a\le q_0=10^{-4}\)) are "discharged by the quadratic chart" (counted as `direct quadratic boxes`). Variables: \(r\) (sub-box of the seed cell) and \(s\in[0,1]\) (lower endpoint).

Partition: 512 seed cells, uniform in r, exact width \(7037/5120000\) (FA:143), cell \(i\) = \(\left[\frac{2751}{1000}+i\cdot\frac{7037}{5120000},\ \frac{2751}{1000}+(i+1)\cdot\frac{7037}{5120000}\right]\), \(i=0,\dots,511\), first endpoint 2751/1000, last 34547/10000 (FA:141-143; LA:28-30). Examples as printed: cell 0 = `2751/1000 to 14092157/5120000`; cell 1 = `14092157/5120000 to 7049597/2560000`; cell 255 = `3175911/1024000 to 62057/20000`; cell 256 = `62057/20000 to 15893629/5120000`; cell 511 = `17681027/5120000 to 34547/10000` (also RA:377).

Log format (every `terminal_i.log` has 20 lines; read terminal_0, terminal_255, terminal_511; footer lines 13-20 identical in all 512 files):
```
1-4  verified dependency sha256 = <4 frozen hashes>          (ce5eda68… checker, c693c42f… high audit, 9c17b673… interval_cert, 9f415dcd… preflight)
5    source sha256 = ce5eda68ea459e651115b9c313709d02dd6455d4cc883dcf27d35fcf2df28e65
6    chunk = i of 512 exact r interval = <p/q> to <p'/q'> seed cells = 1 seed indices = i to i+1
7    terminal G cover passed
8      accepted boxes = <n>
9      direct quadratic boxes = <m>
10     minimum evaluated interval = [+/- <x>]
11   QUANTILE-ADJOINT UNCAPPED CHUNK PASSED
12   certified chunk r interval = <same as line 6>
13   assembly requirement = same-hash GLOBAL PREFLIGHT PASS plus all chunk indices 0..511
14   global range constants = 2751/1000 to 34547/10000
15   Xi takeover upper = 172734997060241714941185090803513689/50000000000000000000000000000000000
16   coarse Fourier terms = 32
17   conditional Fourier terms = 192
18   terminal Fourier terms = 96
19   coefficient terms = 14
20   diagonal mass chart q <= 0.0001
```
Ledger totals (tabulated from lines 6-12 of all 512 logs with grep/sed/awk, text only):
- line 6 interval = line 12 interval in all 512 files;
- accepted boxes: total **1 148 422**; min 570 (cell 156), max 15 692 (cells 510 and 511); cell 0 = 1027;
  per 64-cell octile: 42 024 / 37 273 / 44 474 / 58 263 / 79 837 / 123 766 / 224 638 / 538 147 (the right end, near \(r_\Xi\), dominates);
- direct quadratic boxes: total **80 955**; values 16 (10 cells), 32 (87), 51 (1), 64 (69), 94 (1), 96 (68), 97 (1), 128 (96), 162/167/175 (1 each), 192 (54), 256 (73), 401 (1), 512 (48);
- "minimum evaluated interval": every one of the 512 prints a zero-centred ball `[+/- x]`, x from 2.65e-3 (cell 0) to 0.0847 (cells 255-256).
- Reported margin: none. No cell prints a lower bound for G. (Separately AB:1961-1962 reports a floating "sampled margin 9.4·10⁻⁴ at r=2.75", explicitly not an interval fact; r=2.75 lies outside the certified range.)

**SOIC for TL-23** (what is missing to re-decide it from the text alone):
1. the s-box schedule (initial split, bisection rule, the accepted s-boxes) and the r-sub-box adaptivity inside a seed cell (RA:248 "every adaptive r-box"); only box COUNTS are printed;
2. what "minimum evaluated interval" is (it straddles 0, so it is not the minimum accepted lower bound of G);
3. the exact acceptance inequality (strict \(>0\) per RA:297) and the exact \(D_{\rm upper}\) and the \(M_0\) lower hull used;
4. how \(q\) and \(1-a\) are bounded for the quadratic-chart test (RA:277-280, \(W_{\max}\));
5. the exact geometric coefficient-tail formula with `coefficient terms = 14`, and the integer \(L\) in the energy tail;
6. how the platform fields \(\alpha,\beta,\zeta_\alpha,\zeta_\beta,R_0\) are enclosed on a sub-box (RA:244-248: endpoint hulls relying on TL-10 monotonicity);
7. what "coarse Fourier terms = 32" denotes (the 32-mode slope bound per AB:2005, presumably).

| id | file:line | statement | kind | note |
|---|---|---|---|---|
| TL-24 | RA:372-381 | terminal pilot, chunk 511: `exact r interval = 17681027/5120000 to 34547/10000`, `accepted boxes = 15692`, `direct quadratic boxes = 512`, 64.46 s | per-cell-ledger row | identical to terminal_511.log lines 6-9 |
| TL-25 | AL:1-9; AB:2122-2129; P:930-933; FA:192-193, 211-214 | `terminal chunk count = 512`, `covered exact seed indices = 0 to 512`; AB:2123 "exact seed coverage \(0,\ldots,511\)" | exact-rational (coverage bookkeeping) | "0 to 512" = union of half-open seed spans [i,i+1]; same fact, two notations |
| TL-26 | FA:141-144; LA:28-30; P:939-940 | adjacency: "adjacent rational endpoints agree exactly; the first endpoint is 2751/1000, the last is 34547/10000; every cell has exact width 7037/5120000" | exact-rational (512 identities) | decidable from line 6/12 of each log |
| TL-27 | FA:152-158 | "The 512 terminal transcripts contain 672592 raw bytes"; SHA-256 of numeric-order concatenation `filename || NUL || raw-content || NUL` = `12c9b509fd8806d0cca23e56c279e7c5935af8091110e78e7c2d8ee44a6b3589` | provenance (computable) | "filename" form (bare vs relative path) not stated |
| TL-28 | LA:51-61; P:941; RU:160; MF:88 | named-ledger digest `e441081937fe575794047bcd9fd632f16efeb3c5214c08ebb47f2eabc7384981` = hash over (preflight.log, terminal_0..511 by parsed index), each entry "path relative to the work directory, a NUL separator, and the raw SHA-256 digest of its contents" | provenance (computable) | **SOIC**: whether the digest bytes are raw (32-byte) or hex, and whether a separator follows each entry, is in `audit_uncapped_ce5_terminal_ledger.py` |
| TL-29 | P:936-937, 943-949, 959-963; FA:30-42, 114, 220; MF:18-26, 71, 102 | sha256 pins: PF `37aa1866…aca94`, AL `f4d39b0b…1bfc07`, LA `e15e5a23…6f786f`, MF `bb35c353…91649f`, FA `bc88cec5…0c8fdc`, HS `7eff97a3…37eaf`… (full list in FA:30-38) | provenance (computable) | — |

### 2.5 Analytic-H lemma: finite/closed-form sub-claims (decidable symbolically or by quadrature)

| id | file:line | statement | kind |
|---|---|---|---|
| TL-30 | HS:270-276; AB:1854-1858; P:764-769; RA:495; K2:125; MA:277-279; KA:324-329 | \(j(y)=\log(1-y^2)-\int_0^1\log\lvert x^2-y^2\rvert dx=2+y\log\frac{1-y}{1+y}\) | identity |
| TL-31 | HS:279-283; AB:1860-1861; P:771; KA:333-337 | \(j\) decreasing on \((0,1)\); \(\int_0^1j(y)\,dy=1\) | identity + sign |
| TL-32 | HS:292-293; AB:1866-1867; P:778; RA:502 | \(I(x)=\int_0^1\log\lvert x^2-y^2\rvert dy=(1-x)\log(1-x)+(1+x)\log(1+x)-2\) | identity |
| TL-33 | HS:300; MA:301 | \(I'(x)=\log\frac{1+x}{1-x}>0\) | identity + sign |
| TL-34 | HS:308, 313; AB:1871-1872; P:784 | \(\int_0^1\log(1-y^2)\,dy=2\log2-2\), \(\int_0^1I(x)\,dx=2\log2-3\) ("Their difference is 1", HS:317) | identity |
| TL-35 | KA:356-371; K2:129-133 | \(k(x):=\int_0^1\log\frac{1-y^2}{\lvert x^2-y^2\rvert}dy=2\log2-(1-x)\log(1-x)-(1+x)\log(1+x)\); strictly decreasing; \(\int_0^1k(x)\,dx=1\) | identity + sign |
| TL-36 | HS:166-178; AB:1797-1799; P:715-718; KA:247-250; MA:211-220 | \(f_s(t)=t\cot(st),\ f_s(0)=\frac1s\); for \(0<s<\pi,\ 0\le t\le1\): \(f_s'(t)=\cot(st)-st\csc^2(st)<0\), \(f_s''(t)=2s\csc^2(st)(st\cot(st)-1)<0\) | identity + sign over range (2-D: \(st\in(0,\pi)\)) |
| TL-37 | AB:1051-1056; P:784 (equiv.) | \(\int_0^1\int_0^1\log\lvert U^2-V^2\rvert\,dU\,dV=\int_0^1\int_0^1[\log\lvert U-V\rvert+\log(U+V)]\,dU\,dV=2\log2-3\) | identity |
| TL-38 | AB:1039-1044 | \(\lim_{\delta\downarrow0}\frac{\Delta(I_\delta)}{q(I_\delta)B(I_\delta)}=\log\frac{8\pi^2c_-}{\kappa h(\pi)}-3\), \(I_\delta=[\pi-\delta,\pi]\) | identity (limit) |
| TL-39 | MA:111-113 | \(2\sum_{n\ge1}\frac{\cos(nx)\cos(ny)}n=-\log2-\log\lvert\cos x-\cos y\rvert\) | identity |
| TL-40 | MA:73-78, 93-96 | checker witness \(H=-1-\lambda+2\sum_{n\ge1}\frac{\lambda u_n(v_n-c_n)+v_n(u_n-c_n)}n\) equals \(H=-1-\lambda+\frac2B\left(\frac{(1+\lambda)S}{q}-T\right)\) with \(u_n=W_n/q,\ v_n=H_n/B,\ c_n=\cos(nb)\) | identity (algebraic) |
| TL-41 | AB:1700-1705, 1725-1729; KA:111-115; HS:437-439; RA:203 | \(\partial_b{\sf F}=\frac BqJ+g(b)P\); \(J=-1-\lambda+\frac2B\left(\frac{1+\lambda}{q}S-T_b\right)\); \(J=(D_\nu-1)+\lambda(D_\mu-1)\) | identity (algebraic) |
| TL-42 | KA:552-609 | stress limits: interior diagonal \(D_\mu,D_\nu\to\frac12,\ \lambda\to1,\ J_b\to-1\); lower endpoint (\(\nu\)-density \(3t^2dt\)) \(\lambda\to3,\ D_\mu\to\frac23,\ D_\nu\to0,\ J_b\to-2\); terminal endpoint \(D_\mu=D_\nu=\mathbb E\log\frac{Q^2}{\lvert P^2-Q^2\rvert}=1-2\log2\), \(J_b\to-4\log2\) | identity (limits) |
| TL-43 | KA:620-654; MA:31-33 | counterexample to the generic-kernel variant: on \([0,1]\), \(K_{\rm diff}=\log\lvert x-y\rvert,\ d\mu=dx,\ d\nu=\frac{e^x}{e-1}dx,\ \lambda=\frac e{e-1}\): \(A_0=-1.4932136567099428612671411871810973\ldots,\ P_0=-1,\ R_0=-1.2602020107893771142044977733058815\ldots\), \(R_0+\lambda P_0-(1+\lambda)A_0=1.0132641623455396168237568948190652\ldots>1\) | transcendental-point (×4) |
| TL-44 | KA:9-10, 183-186; K2:139; HS:47, 93; MA:312 | \({\cal D}(\beta;p,q)<1\) (KA, K2) / \(\le1\) (HS, MA, P:692) for \(0<p,q\le\beta\le\pi\); hence \(J_b<0\) / \(H\le0\) | analytic lemma — READ (could be spot-checked by quadrature but is a continuum statement; no finite cover is claimed). MA:436-439 reports corroboration only: "one million random \((s,P_0,Q_0)\) triples found no positive value… quasi-Monte-Carlo scans of (3.1) found no value above 1". |

---

## 3. RU — range union (RU file + P Theorem 6.5)

| id | file:line | statement | kind | margin |
|---|---|---|---|---|
| RU-1 | RU:30-35; P:623-627 | "On the admissible one-cut branch used here, \(A(r)<T(r)<1\)"; \(A'(r)=\frac{T(r)-A(r)}r>0,\ k'(r)=\frac{A'(r)}{(1-A(r))^2}>0\) | cover-over-range (sign of \(T-A\) on \([2751/1000,\infty)\)) + identity | **SOIC/unstated**: the r-range of "the admissible branch" is not given numerically in RU; finite parts are TL-4 (transition) and HT-10 (high). |
| RU-2 | RU:40-44; P:627 | \(A(r)=1-\frac{\log2}{r}+o(r^{-1})\), so \(k(r)\to\infty\); \(k\) maps \([r_1,\infty)\) bijectively onto \([k(r_1),\infty)\) | identity (asymptotic) | — |
| RU-3 | RU:53-62 | \(K_-=2.73249433298317,\ K_M=\frac{479}{125},\ R_L=\frac{2751}{1000},\ R_R=\frac{34547}{10000},\ K_+=5.52401716487163\) | definition (exact rationals) | — |
| RU-4 | RU:67-73; P:567, 571, 986 | piece 1: low assembly covers \(1\le k\le K_-\); P (6.1): \(J_k>D\ (1\le k\le\kappa_{SC})\), \(2.371245799496<\kappa_{SC}<2.371245799497\); "Because \(\kappa_{SC}>2.1\)" the compactification excludes \([\kappa_{SC},2.73249433298317]\); "small-k pieces overlap the \(k\ge2.1\) compactification" | bracket (external) + exact-rational (\(2.371245799496>2.1\)) | outside this file set |
| RU-5 | RU:75-80; P:576-578 | piece 2: \(K_-\le k\le K_M=3.832\); split \(p=\max_iq_i<2/5\) vs \(p\ge2/5\) | external | — |
| RU-6 | RU:82-91 | piece 3: \(k(R_L)=3.831977515913131316763844804343952\ldots<K_M\), \(K_M-k(R_L)>2.2484086868683\cdot10^{-5}\); "every \(k>K_M\) has a unique chart parameter \(r>R_L\)" | = TL-1, TL-2 | — |
| RU-7 | RU:93-97 | piece 4: transition covers \(R_L\le r\le R_R\) | = TL-23 | — |
| RU-8 | RU:99-114 | piece 5: HT-1 bracket; \(R_R-r_{\Xi,\mathrm{upper}}=5.879516570117629818392972622\cdot10^{-8}>0\); high-Ξ covers \(r_\Xi\le r\le4.35573\) | = HT-1, TL-3, HT-4 | — |
| RU-9 | RU:116-122 | piece 6: \(k(4.35573)>5.5240274816872787>K_+\); every counterexample has \(k<K_+\) | = HT-6, HT-14 | — |
| RU-10 | RU:124-128; P:991-1003 | case split for \(k>K_M\): \(r\le R_R\) transition; \(R_R<r\le4.35573\) ⇒ \(r>r_\Xi\), high-Ξ; \(r>4.35573\) compact cutoff | exact-rational order facts: \(r_{\Xi,\rm upper}<R_R<4.35573\); P:995 "\(r_\Xi<3.45469994120483429882370181607027378<3.4547\)" | — |
| RU-11 | P:992 | "this \(k\) corresponds to a unique \(r>2.751\). If \(r\le3.4547\)…" | exact-rational | — |
| RU-12 | P:1005-1007 | "The seven intervals just used form an exact gap-free cover of \(1\le k<\infty\)" | exact-rational (union) | **ambiguous**: P does not list the seven; RU lists six pieces (RU-4…RU-9). Candidate seven from P:986-1003: \([1,\kappa_{SC}]\), \([\kappa_{SC},K_-]\), \([K_-,3.832]\), \([k(2.751),k(3.4547)]\), \([k_\Xi,k(4.35573)]\), \([K_+,\infty)\) by compactification, plus the high split — transcriber's guess only. |
| RU-13 | RU:12-14, 204-209 | extension through \(96/25=3.84\) with seam \(r=2.7618\): "valid but redundant", not in the chain | external, not a dependency | — |
| RU-14 | HA:68-77 | \([k_\Xi,\,5.52401716487163]\cup[5.52401716487163,\infty)=[k_\Xi,\infty)\) | = HT-16 | — |

---

## 4. PL — platform identities shared by HT and TL (analytic; spot-checkable)

| id | file:line | statement | kind |
|---|---|---|---|
| PL-1 | AB:139-147 | "The mass of \(\rho\) is one"; \(k\log x+\int_K\log\lvert x-y\rvert d\rho(y)=0\ (x\in K)\) | identity |
| PL-2 | AB:150-154 | density nonnegative exactly when \(T\ge\frac{k}{k+1}\) | identity (sign equivalence) |
| PL-3 | AB:159-166 | root \(r_0\tanh(r_0/2)=\log2+2\log\cosh(r_0/2)\): "\(r_0=2.0904565\ldots\), at which \(k=3.5443034\ldots\)" | bracket (constant) — not used by the transition/high chain directly |
| PL-4 | AB:244-249; HA:257-258 | \(h(d_0)=0\), \(h'(x)=\frac{\zeta_\alpha{\cal R}(\alpha)}{(x-\alpha)^2}+\frac{\zeta_\beta{\cal R}(\beta)}{(x-\beta)^2}>0\) | identity |
| PL-5 | AB:257-261, 274, 319-320 | \(\operatorname{pv}\int_K\frac{{\cal R}(c)}{(y-c)(x-y)}d\omega(y)=\frac1{x-c}\); \(\int(y-c)^{-1}d\omega(y)=1/{\cal R}(c)\); \(\int_K{\cal R}(c)(x-c)^{-1}d\omega(x)=1\) | identity |
| PL-6 | AB:296-305 | \(\operatorname{pv}\int_K\frac{b(y)}{x-y}d\rho(y)=\psi'(x),\ \psi'(x)=\frac{\zeta_\alpha}{\alpha-x}+\frac{\zeta_\beta}{\beta-x}\) | identity |
| PL-7 | AB:776-783 | \(\lvert x(\theta)-x(\phi)\rvert=c_-\lvert e^{i\theta}-e^{i\phi}\rvert\lvert e^{i\theta}-e^{-i\phi}\rvert\) | identity |
| PL-8 | AB:787-791 | \(0\le w(\theta)\le\kappa,\ \kappa=w(\pi)=k+1-kT\) | inequality |
| PL-9 | AB:842-856 | \(g(s)=\log\frac{\sin(s/2)}{s/2}\); \({\cal L}(\kappa/q)-\log q=-1-\log(\kappa/\pi)+\frac1s\int_0^sg(t)dt\), \(s=\pi q/\kappa\); \(g\) strictly decreasing on \((0,\pi)\) | identity + sign |
| PL-10 | AB:968-990 | \(w(\theta)=1-2k\sum_{m\ge1}\zeta^m\cos(m\theta)\); \(\frac1{x(\theta)-c}=\frac1{\sigma_c}\left(1+2\sum_{m\ge1}r_c^m\cos(m\theta)\right)\) | identity |
| PL-11 | AB:1032-1033 | \(x(\pi-u)=2-c_-u^2+O(u^4)\) | identity |

---

## 5. ND — numbers stated but marked NOT dependencies (exploratory, superseded, or the capped Bellman route)

AB:2150-2153: "the route actually used has no outstanding verification of (9.23), (9.29), or (9.30). Those Bellman and linear-potential constructions … are not dependencies of the certified range union."

| id | file:line | statement | kind | status |
|---|---|---|---|---|
| ND-1 | AB:1068-1073 | zero of the right side of (9.14) at \(r=2.8772238573\ldots,\ k=3.9299602\ldots\) ("Exploratory root isolation") | bracket | exploratory |
| ND-2 | AB:1160-1166 | lower contact \(P_r(1)={\sf C}_r(0.6,1)\) at \(r=2.4364000086\ldots,\ k=3.63696552\ldots\) ("reconnaissance", AB:1169) | bracket | exploratory |
| ND-3 | AB:1214-1225 | paid-surplus onset \(M_0(r)-D-\varepsilon(r)=0\) at \(r=2.7469236931\ldots,\ k=3.8289767050\ldots\) | bracket | exploratory |
| ND-4 | AB:1355-1367 | for \(2.4363\le r\le2.75\): \(d_-=0.22,\ d_+=0.30,\ w_-=0.29,\ w_+=1.60,\ g_+=0.62,\ H_1=4.4,\ G_2=280\); "They give \(K<2.47\)" | cover-over-range + transcendental-point | capped route, not a dependency |
| ND-5 | AB:1327-1329 | \(g(u)\le G_2u^2,\ G_2=\frac{H_1d_+\pi^2}{2w_-^3}\) | identity | capped route |
| ND-6 | AB:1369-1377 | \(q_0=\frac1{1000},\ b_0=0.006\); for \(b\le b_0\) the right side of (9.42) is \(>0.14\); for \(b_0\le b\le0.995,\ q\le q_0\): \(a\ge0.005,\ m_0=0.010\), right side of (9.43) \(>0.019\) | transcendental-point | capped route |
| ND-7 | AB:1380-1383 | \(L_r(u)<0,\ L_r'(u)<-0.05\ (0.99\le u\le1)\) | cover-over-range | capped route, "remains to certify" |
| ND-8 | AB:1413-1418 | derivative tail \(\frac{8}{\pi N}(g_+w_++h_+)\) | inequality | capped route |
| ND-9 | AB:1423-1428 | \(P_r(b)-P_r(a)\le-0.05q<-2.47q^2\le{\sf C}_r(a,b)\) for \(b\ge0.995,\ q\le q_0\) | inequality | capped route |
| ND-10 | AB:1448-1453 | \(L_r(u)\ge0\ (0.4\le u\le0.601)\) | cover-over-range | capped route, "compact check" (not reported run) |
| ND-11 | AB:1481-1489 | on \(0\le\delta\le1/1000\): \(\lvert\partial_a{\sf C}_r\rvert\le1\), \(L_r(b)\le0.002\Rightarrow\partial_a{\sf C}_r\ge0.005\) | cover-over-range | capped route |
| ND-12 | AB:1956-1963 | "over \(2.75\le r\le2.84\), the largest sampled value of \(\partial_b{\sf F}\) under the antecedent \({\sf F}<0\) is below \(-0.53\)"; at \(r=2.75\) sampled margin \(9.4\cdot10^{-4}\); "By \(r\approx2.88\), all sampled block costs are nonnegative" | float observations | "not used as interval facts" (AB:1963-1964) |
| ND-13 | PT:1-28 | PROVISIONAL preflight on obsolete hash `d22c0635…`: `monotonicity_boxes = 707`; `k_left = [3.829767991002624469155184510938335167688746605489401350715295764943242869117718499162587703290 +/- 9.58e-95]`; `right_margin = [0.0010439181 +/- 7.02e-11]`; `K_derived = [5.1135153092103744479740176856130624807450823355537613712613565492557739521751809827715020607242 +/- 3.21e-95]`; `support_left = [0.5474 +/- 6.32e-5]`; `diameter = [0.0188 +/- 3.66e-5]`; `w_left = [0.08 +/- 6.85e-3]`; `w_right = [0.04 +/- 3.42e-3]`; `h_right = [+/- 0.0253]`; `g_right = [0.1 +/- 0.0238]`; `k_derivative = [0.74 +/- 6.33e-3]`; seam as TL-3 | transcript | superseded (RA:403-406); its k_left differs from TL-1 (different left endpoint) |
| ND-14 | AB:2042-2045 | Bellman switch \(\min\{0,L_r\}\) tangency remark | READ | capped route |
| ND-15 | FA:173-177; MF:61-63 | "Two partial conditional_*.log files remain from the abandoned fallback" | — | not present in the release `chunks/` folder (512 files, all `terminal_*`) |

---

## 6. Analytic steps (prose, not finite claims) — READ, not decided

- AB:139-148 — elementary arcsine/balayage gives the zero-platform identity (1.5) (stated, proof not written out).
- AB:192-203 — \(M_0\ge D\) imported from `constant_system.md`.
- AB:252-253 — \(h\ge0\) on K and minimality of C.
- AB:255-283 — Hilbert-transform derivation of (2.8) from (2.6)-(2.7).
- AB:401-416 — barrier persists along the interpolation (concavity of \(t\mapsto W_t(y_t)\)); height-zero by perturbation.
- AB:418-458 — implicit differentiation (4.3)-(4.4), \(M_t''\ge0\), convexity of \(M_t\).
- AB:460-486 — \(M_0'={\cal A}\) and global support \(M\ge M_0+{\cal A}\) (4.9).
- AB:488-560 — material energy \({\cal F}\) concave; \({\cal F}({\rm id})=0\); first variation (5.3)-(5.5).
- AB:562-624 — finite-jump Abel inequality (5.9) and the three-term ledger (5.10).
- AB:626-677 — tangent inequality (6.1)-(6.4), hence (0.4).
- AB:679-699 — constant-platform variant (6.6).
- AB:728-762 — (7.4)-(7.7) partition sufficiency.
- AB:804-860 — circle bathtub (8.5)-(8.8) and reduction to \(q=1\); scalar circle corollary (8.11)-(8.12).
- AB:922-958 — Fourier energy formula (9.3), IBP bounds (9.4), tail (9.5).
- AB:1060-1066 — interior/lower-endpoint small blocks have normalized margin \(\to+\infty\).
- AB:1081-1122 — Bellman-dual lemma (9.19)-(9.20) (not a dependency).
- AB:1498-1568 — derivative terminalization lemma (9.54)-(9.57) (not a dependency).
- AB:1580-1634 — normalized terminalization lemma (9.59)-(9.60) and restricted form (9.60a)-(9.60c) — the logical frame of the terminal cover.
- AB:1636-1710 — derivative formulas (9.61)-(9.64c) and the witness argument.
- AB:1755-1927 — terminal-uniform cosine-kernel lemma (9.64h)-(9.64t), incl. mixture (9.64q) and bilinearity (9.64r).
- AB:1929-1954 — (9.66) ⇒ (9.67) ⇒ (7.5).
- AB:2009-2023 — diagonal handling; no 0/0.
- AB:2049-2065 — equality/strictness ledger.
- HA:192-193 — root z=0 not substituted for the inner root (consequence of HT-8).
- HA:212-220 — monotonicity translates r-intervals to k-intervals.
- HA:336-340 — Cl₂ identity on the unit semicircle by radial convergence (Abel).
- HA:389 — (4.8)+(4.10) ⇒ unique crossing and (1.3).
- HA:80-89 — (1.7) on the first interval via the circle theorem.
- PA:173-182; RA:264-275 — the \((s,t)\) chart covers every ordered endpoint pair.
- PA:220-232; RA:290-299 — logical soundness of the cover routing.
- RA:142-143 — float midpoint only chooses L.
- RA:206-211 — straddling-antecedent argument.
- HS:101-151 — endpoint monotonicity (2.3)-(2.4).
- HS:182-241 — scale monotonicity (2.7)-(2.9), both orderings.
- HS:243-262 — \(s\downarrow0\) limit (2.10), orientation.
- HS:319-363 — mixture of terminal uniforms (3.2)-(3.4).
- HS:365-471 — application to the normalized adjoint (4.1)-(4.8).
- HS:473-499 — singularities, endpoint limits, \(\liminf_{b\downarrow a}F_r\ge0\).
- KA:54-127 — exact normalized derivative algebra (1.1).
- KA:189-302 — monotonicity in β and under scaling (three-case transfer argument U≤z, z≤U≤2z, U>2z).
- KA:379-401 — integrability, β↑π, p,q↓0.
- KA:403-509 — Stieltjes mixture (3.1)-(3.4), (3.5)-(3.7).
- KA:511-546 — translation to (4.2).
- K2:29-174 — second audit of the same chain.
- MA:44-139 — checker identity (2.1)-(2.4).
- MA:141-321 — terminal-uniform lemma (3.1)-(3.9).
- MA:323-384 — mixture lift (4.1)-(4.3) and Tonelli.
- MA:386-418 — paid-level implication (5.1)-(5.2).
- P:614-628 — no hidden gap in \(k\to r\) change of coordinates.
- P:630-665 — block interface (6.7)-(6.10).
- P:667-789 — terminal-uniform cosine lemma (6.11)-(6.16).
- P:791-883 — normalized adjoint sign (6.17)-(6.28).
- P:984-1004 — Theorem 6.5 proof (assembly logic).
- FA:44-98; RA:415-548 — audit restatements of the H-sign proof.

---

## 7. Counts

| family | items |
|---|---|
| HT | 19 (HT-1 … HT-19) |
| TL | 44 rows (TL-1 … TL-44; TL-12 has 7 sub-rows a–g, so 50 checkable lines), of which TL-23 is the 512-cell ledger |
| RU | 14 (RU-1 … RU-14) |
| PL | 11 |
| ND | 15 |
| analytic steps (§6) | 54 lines |

## 8. Re-deciding the 512-cell ledger — size estimate (transcriber's estimate, from printed counts only)

- Printed work: 1 148 422 accepted terminal boxes + 80 955 quadratic-chart boxes, over 512 seed cells.
- Per accepted box (AB:2005; RA:238-240): one 96-mode midpoint evaluation of \({\sf G}\) + one 32-mode slope enclosure of \(\partial_s{\sf G}\). Each mode needs \(W_n,H_n\) from the 14-term coefficient convolution (≈ 2·(2·14+1) ≈ 58 sine-terms per n per function pair), so ≈ 96·58 + 32·58 ≈ 7.4·10³ interval multiply-adds, plus ≈ 110 sin/cos evaluations, a few logs, and the tails: order 10⁴ elementary interval operations per box.
- Total ≈ 2.3·10⁶ G-level evaluations (midpoint + slope) ≈ 10¹⁰ elementary interval operations, plus per-r-sub-box platform enclosures (roots u, v of G(r,z), ζ_α, ζ_β, R₀ — a few thousand sub-boxes at most).
- Wall-clock anchor: RA:372 reports cell 511 (15 692 boxes) in 64.46 s at 320 bits ⇒ ~4 ms/box ⇒ ~1.3 core-hours for all 1.15 M boxes if our implementation is comparable; the count is an under-estimate if rejected/subdivided boxes are not included in "accepted boxes" (not stated).
- An independent re-decision need not reuse his s-schedule; the counts only bound the difficulty: the hard region is the right end (cells 448–511 hold 538 147 boxes), where the margin \(M_0-D\) is thinnest (≈ 0.00104 at r = 3.4547).
