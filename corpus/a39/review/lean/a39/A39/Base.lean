import Mathlib.Algebra.BigOperators.Group.Finset.Sigma
import Mathlib.Algebra.BigOperators.Group.Finset.Piecewise
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Data.Fintype.EquivFin
import Mathlib.Data.Fintype.Pi
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

/-! No solver types occur in the specification. A word has 39 actual bits. -/
open Finset
namespace A39
abbrev Coord := Fin 39
abbrev Word := Coord → Bool
abbrev Book (n : ℕ) := Fin n → Word

def wt (x : Word) : ℕ := ∑ c, if x c then 1 else 0
def dist (x y : Word) : ℕ := ∑ c, if x c = y c then 0 else 1
def meet (x y : Word) : ℕ := ∑ c, if x c && y c then 1 else 0

def Good {n : ℕ} (X : Book n) : Prop :=
  (∀ i, wt (X i) = 7) ∧ (∀ i j, i ≠ j → 12 ≤ dist (X i) (X j))

def Attains (n : ℕ) : Prop := ∃ X : Book n, Good X
def Optimal (n : ℕ) : Prop := Attains n ∧ ∀ m, Attains m → m ≤ n

theorem hamming (x y : Word) : dist x y + 2 * meet x y = wt x + wt y := by
  unfold dist wt meet
  rw [mul_sum, ← sum_add_distrib, ← sum_add_distrib]
  apply sum_congr rfl
  intro c _
  cases x c <;> cases y c <;> simp

theorem packing {n : ℕ} (X : Book n) : Good X ↔
    (∀ i, wt (X i) = 7) ∧ ∀ i j, i ≠ j → meet (X i) (X j) ≤ 1 := by
  unfold Good
  apply and_congr_right
  intro h
  refine forall_congr' fun i => forall_congr' fun j => imp_congr_right fun _ => ?_
  have e := hamming (X i) (X j)
  rw [h i, h j] at e
  omega

theorem injective {n : ℕ} {X : Book n} (h : Good X) : Function.Injective X := by
  intro i j e
  by_contra hij
  have k := h.2 i j hij
  simp [e,dist] at k

theorem restrict {m n : ℕ} (hle : m ≤ n) (h : Attains n) : Attains m := by
  obtain ⟨X,hX⟩ := h
  refine ⟨fun i => X (Fin.castLE hle i), fun i => hX.1 _, fun i j hij => hX.2 _ _ ?_⟩
  exact fun e => hij (Fin.ext (congrArg (@Fin.val n) e))

theorem boundary (h : Attains 21) : Optimal 21 ↔ ¬Attains 22 := by
  constructor
  · intro hp he
    have := hp.2 22 he
    omega
  · intro hn
    refine ⟨h, fun m hm => ?_⟩
    by_contra! hx
    exact hn (restrict (by omega) hm)

end A39
