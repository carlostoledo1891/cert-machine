import Mathlib.Algebra.BigOperators.Group.Finset.Sigma
import Mathlib.Algebra.BigOperators.Group.Finset.Piecewise
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Data.Fintype.EquivFin
import Mathlib.Data.Fintype.Pi
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring


/-! A short certificate for constant-weight codes of minimum distance 2k-2.
The incidence and load equalities generalize the A39 counting argument. -/
open Finset
namespace Packing
abbrev Word (v : ℕ) := Fin v → Bool
abbrev Book (v n : ℕ) := Fin n → Word v
variable {v n k : ℕ} {X : Book v n}

def wt (x : Word v) : ℕ := ∑ c, if x c then 1 else 0
def dist (x y : Word v) : ℕ := ∑ c, if x c = y c then 0 else 1
def meet (x y : Word v) : ℕ := ∑ c, if x c && y c then 1 else 0
def Good (k : ℕ) (X : Book v n) : Prop :=
  (∀ i, wt (X i) = k) ∧ (∀ i j, i ≠ j → 2*k-2 ≤ dist (X i) (X j))
def Attains (v k n : ℕ) : Prop := ∃ X : Book v n, Good k X
def Optimal (v k b : ℕ) : Prop := Attains v k b ∧ ∀ m, Attains v k m → m ≤ b

theorem restrict {m : ℕ} (hle : m ≤ n) (h : Attains v k n) : Attains v k m := by
  obtain ⟨Y,hY⟩ := h
  refine ⟨fun i => Y (Fin.castLE hle i), fun i => hY.1 _, fun i j hij => hY.2 _ _ ?_⟩
  exact fun e => hij (Fin.ext (congrArg (@Fin.val n) e))

theorem hamming (x y : Word v) : dist x y + 2 * meet x y = wt x + wt y := by
  unfold dist wt meet
  rw [mul_sum, ← sum_add_distrib, ← sum_add_distrib]
  apply sum_congr rfl
  intro c _
  cases x c <;> cases y c <;> simp

def size (X : Book v n) (c : Fin v) : ℕ := ∑ i, if X i c then 1 else 0
def load (X : Book v n) (i : Fin n) := ∑ c, if X i c then size X c else 0
def cap (k : ℕ) (i j : Fin n) := 1 + if i = j then k-1 else 0

theorem incidence (h : Good k X) : ∑ c, size X c = n * k := by
  unfold size
  rw [sum_comm]
  change ∑ i, wt (X i) = _
  simp [h.1]

theorem capacity (h : Good k X) (i j : Fin n) : meet (X i) (X j) ≤ cap k i j := by
  by_cases he : i = j
  · subst j
    have : meet (X i) (X i) = k := by simpa [meet, wt] using h.1 i
    simp [cap]
    omega
  · have eq := hamming (X i) (X j)
    rw [h.1 i, h.1 j] at eq
    have := h.2 i j he
    simp [cap, he]
    omega

theorem load_eq (X : Book v n) (i : Fin n) : load X i = ∑ j, meet (X i) (X j) := by
  unfold load meet
  rw [sum_comm (s := (univ : Finset (Fin n)))]
  apply sum_congr rfl
  intro c _
  cases X i c <;> simp [size]

theorem load_le (h : Good k X) (i : Fin n) : load X i ≤ n + (k-1) := by
  have hs : ∑ j, cap k i j = n + (k-1) := by simp [cap,sum_add_distrib]
  rw [load_eq, ← hs]
  exact sum_le_sum fun j _ => capacity h i j

theorem square_eq (X : Book v n) : ∑ c, size X c ^ 2 = ∑ i, load X i := by
  unfold load
  rw [sum_comm (s := (univ : Finset (Fin n)))]
  apply sum_congr rfl
  intro c _
  rw [← sum_filter,sum_const_nat (m := size X c) (fun _ _ => rfl)]
  have hs : #(univ.filter fun i => X i c) = size X c := by simp [size,sum_boole]
  rw [hs,sq]

theorem square_le (h : Good k X) : ∑ c, size X c ^ 2 ≤ n * (n + (k-1)) := by
  rw [square_eq]
  simpa using (sum_le_sum (s := univ) (fun i _ => load_le h i))

theorem tangent (a q : ℕ) : (2*q+1)*a ≤ a^2 + q*(q+1) := by
  by_cases ha : a ≤ q
  · nlinarith [Nat.mul_le_mul ha (show a ≤ q+1 by omega)]
  · have hq : q+1 ≤ a := by omega
    nlinarith

theorem quadratic (h : Good k X) (q : ℕ) :
    (2*q+1)*(n*k) ≤ n*(n+(k-1)) + v*(q*(q+1)) := by
  have hb := sum_le_sum (s := (univ : Finset (Fin v))) (fun c _ => tangent (size X c) q)
  rw [← mul_sum, incidence h, sum_add_distrib] at hb
  simp at hb
  exact le_trans hb (Nat.add_le_add_right (square_le h) _)

theorem upper (v k b q : ℕ)
    (cert : (b+1)*(b+1+(k-1)) + v*(q*(q+1)) < (2*q+1)*((b+1)*k)) :
    ∀ m, Attains v k m → m ≤ b := by
  intro m hm
  by_contra! h
  obtain ⟨Y, hY⟩ := restrict (show b+1 ≤ m by omega) hm
  exact (not_le_of_gt cert) (quadratic hY q)

end Packing

namespace Packing
open Finset
variable {v k b : ℕ}

def decode (v : ℕ) (a : Fin b → ℕ) : Book v b :=
  fun i j => (a i).testBit j.val

theorem sharedAtMostOne {z : ℕ} (h : (z &&& (z-1)) = 0) (v : ℕ) :
    (∑ c : Fin v, if z.testBit c.val then 1 else 0) ≤ 1 := by
  by_cases hz : z = 0
  · simp [hz]
  obtain ⟨m, hm⟩ := (Nat.and_sub_one_eq_zero_iff_isPowerOfTwo hz).mp h
  subst z
  simp only [Nat.testBit_two_pow, decide_eq_true_eq, sum_boole]
  apply Finset.card_le_one.mpr
  intro i hi j hj
  exact Fin.ext ((Finset.mem_filter.mp hi).2.symm.trans (Finset.mem_filter.mp hj).2)

theorem checkedMasks (a : Fin b → ℕ)
    (weight : ∀ i, wt (decode v a i) = k)
    (pairs : ∀ i j, i ≠ j → ((a i &&& a j) &&& ((a i &&& a j) - 1)) = 0) :
    Good k (decode v a) := by
  refine ⟨weight, ?_⟩
  intro i j h
  have hmeet : meet (decode v a i) (decode v a j) ≤ 1 := by
    simpa only [Nat.testBit_and, meet, decode] using! sharedAtMostOne (pairs i j h) v
  have he := hamming (decode v a i) (decode v a j)
  rw [weight, weight] at he
  omega
end Packing
