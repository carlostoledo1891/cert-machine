import Neuron.Gate.Interval
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Algebra.Order.Field.GeomSum
import Mathlib.Algebra.BigOperators.Intervals
import Mathlib.Analysis.Convex.Basic

/-!
# PREREG-3 Part B: the objects (the branched dendritic unit, PROGRAM N08)

corpus/neuron-allen/PREREG-3.md (sealed in commit 398881ce), Part B, "The objects". The definitions `ind`, `D`, `H`
are PREREG-2's, imported from `Neuron/Gate/Interval.lean` (not edited): `D_{b,d}(z) = 0` if `z ≤ b`,
`exp(−(z − b)/d)` if `z > b`; `H_{b,d,g,θ}(z) = 1` iff `g·D_{b,d}(z) ≥ θ`, else 0 (values in `ℝ`).

* `par x`: true iff an odd number of the `xᵢ` are true, `decide (Odd #{i | x i = true})` (a `Bool`, so that
  "computes `f`" reads `U(x) = ind (f x)` as in the PREREG; as a proposition it is `par x = true`).
* `branched`: `h(x) = 1` iff `Σ_j g_j·D_{b_j,d_j}(Σᵢ w_{j,i}·ind(xᵢ) + c_j) ≥ θ`, else 0; branches are indexed by
  `Fin B` (the PREREG's branch `j ∈ {1, …, B}` is `Fin` index `j − 1`).
* `soma`: the same branch sum at a real input `x : Fin n → ℝ` (B5), `w_j·x = Σᵢ w_{j,i}·xᵢ`.
* `zlo`, `zhi`, `Denc`, `benc`, `SLO`, `SHI`: the enclosure of B5, transcribed from the PREREG's text.
-/

noncomputable section

namespace Neuron.Branch

open Real Neuron.Gate

/-- Parity: true iff an odd number of the inputs are true. -/
def par {n : ℕ} (x : Fin n → Bool) : Bool :=
  decide (Odd (Finset.univ.filter (fun i => x i = true)).card)

/-- The branched unit (N08, one soma): `h(x) = 1` iff `Σ_j g_j·D_{b_j,d_j}(w_j·x + c_j) ≥ θ`, else 0. -/
def branched {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (θ : ℝ) (x : Fin n → Bool) : ℝ :=
  if (∑ j, g j * D (b j) (d j) (∑ i, w j i * ind (x i) + c j)) ≥ θ then 1 else 0

/-- The soma sum at a real input `x` (B5): `Σ_j g_j·D_{b_j,d_j}(Σᵢ w_{j,i}·xᵢ + c_j)`. -/
def soma {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (x : Fin n → ℝ) : ℝ :=
  ∑ j, g j * D (b j) (d j) (∑ i, w j i * x i + c j)

/-- `zlo = c + Σᵢ (if 0 ≤ wᵢ then wᵢ·loᵢ else wᵢ·hiᵢ)`. -/
def zlo {n : ℕ} (w : Fin n → ℝ) (c : ℝ) (lo hi : Fin n → ℝ) : ℝ :=
  c + ∑ i, (if 0 ≤ w i then w i * lo i else w i * hi i)

/-- `zhi = c + Σᵢ (if 0 ≤ wᵢ then wᵢ·hiᵢ else wᵢ·loᵢ)`. -/
def zhi {n : ℕ} (w : Fin n → ℝ) (c : ℝ) (lo hi : Fin n → ℝ) : ℝ :=
  c + ∑ i, (if 0 ≤ w i then w i * hi i else w i * lo i)

/-- `Denc = (0, 0)` if `zhi ≤ b`, `(D(zhi), D(zlo))` if `b < zlo`, `(0, 1)` otherwise (in that order). -/
def Denc (b d zl zh : ℝ) : ℝ × ℝ :=
  if zh ≤ b then (0, 0) else if b < zl then (D b d zh, D b d zl) else (0, 1)

/-- The branch enclosure: `(g·Dlo, g·Dhi)` if `0 ≤ g`, `(g·Dhi, g·Dlo)` if `g < 0`. -/
def benc (g : ℝ) (e : ℝ × ℝ) : ℝ × ℝ :=
  if 0 ≤ g then (g * e.1, g * e.2) else (g * e.2, g * e.1)

/-- The enclosure of branch `j` on the box. -/
def bencj {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (lo hi : Fin n → ℝ) (j : Fin B) : ℝ × ℝ :=
  benc (g j) (Denc (b j) (d j) (zlo (w j) (c j) lo hi) (zhi (w j) (c j) lo hi))

/-- `SLO`: the sum of the branch enclosures' lower ends. -/
def SLO {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (lo hi : Fin n → ℝ) : ℝ :=
  ∑ j, (bencj w c b d g lo hi j).1

/-- `SHI`: the sum of the branch enclosures' upper ends. -/
def SHI {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (lo hi : Fin n → ℝ) : ℝ :=
  ∑ j, (bencj w c b d g lo hi j).2

/-! ## Helpers on `D` and on the nominal point -/

theorem D_anti {b d t z : ℝ} (hd : 0 < d) (hbt : b < t) (htz : t ≤ z) : D b d z ≤ D b d t := by
  rw [D_of_gt hbt, D_of_gt (lt_of_lt_of_le hbt htz)]
  apply exp_le_exp.mpr
  rw [div_le_div_iff_of_pos_right hd]
  linarith

theorem D_le_one {b d z : ℝ} (hd : 0 < d) : D b d z ≤ 1 := by
  by_cases hz : z ≤ b
  · rw [D_of_le hz]; norm_num
  · rw [D_of_gt (lt_of_not_ge hz)]
    apply exp_le_one_iff.mpr
    exact div_nonpos_of_nonpos_of_nonneg (by linarith [lt_of_not_ge hz]) hd.le

/-- At the nominal `b = 39`, `d = 117/10`: `D(z) ≥ 1/2` for `39 < z ≤ 44`. -/
theorem D_nom_ge {z : ℝ} (h1 : 39 < z) (h2 : z ≤ 44) : D 39 (117 / 10) z ≥ 1 / 2 := by
  rw [D_of_gt h1]
  have := add_one_le_exp (-(z - 39) / (117 / 10))
  have h3 : -(z - 39) / (117 / 10) ≥ -(50 / 117) := by
    rw [ge_iff_le, le_div_iff₀ (by norm_num)]; linarith
  linarith

/-- At the nominal `b = 39`, `d = 117/10`: `D(z) < 1/2` for `z ≥ 50`. -/
theorem D_nom_lt {z : ℝ} (h1 : 50 ≤ z) : D 39 (117 / 10) z < 1 / 2 := by
  rw [D_of_gt (by linarith)]
  set y := (z - 39) / (117 / 10) with hy
  have hy0 : 110 / 117 ≤ y := by rw [hy, le_div_iff₀ (by norm_num)]; linarith
  have hq := quadratic_le_exp_of_nonneg (show (0 : ℝ) ≤ y by linarith)
  have hexp : 2 < exp y := by nlinarith
  have e : -(z - 39) / (117 / 10) = -y := by rw [hy, neg_div]
  rw [e, exp_neg]
  rw [inv_lt_comm₀ (exp_pos y) (by norm_num)]
  linarith

/-- `H` at the nominal point, evaluated: fires on `(39, 44]`, not on `(−∞, 39]` nor on `[50, ∞)`. -/
theorem H_nom_eval (z : ℝ) (v : Bool)
    (hv : if v then (39 < z ∧ z ≤ 44) else (z ≤ 39 ∨ 50 ≤ z)) :
    H 39 (117 / 10) 1 (1 / 2) z = ind v := by
  cases v
  · simp only [Bool.false_eq_true, ↓reduceIte] at hv
    rw [ind_false, H_eq_zero_iff, one_mul]
    rcases hv with hz | hz
    · rw [D_of_le hz]; norm_num
    · have := D_nom_lt hz; intro h; linarith
  · simp only [↓reduceIte] at hv
    rw [ind_true, H_eq_one_iff, one_mul]
    exact D_nom_ge hv.1 hv.2

/-- `Σᵢ ind(xᵢ)` is the number of true inputs. -/
theorem sum_ind {n : ℕ} (x : Fin n → Bool) :
    ∑ i, ind (x i) = ((Finset.univ.filter (fun i => x i = true)).card : ℝ) := by
  rw [Finset.card_filter]
  push_cast
  rfl

end Neuron.Branch
