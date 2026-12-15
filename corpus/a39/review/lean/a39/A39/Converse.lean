import A39.Board
import Mathlib.Data.Fintype.BigOperators

/-! The two unlabeled designs have exactly the strength of the missing case.
The auxiliary coordinates add rows only for the small board, rows and
columns for the larger board. The residual degree forces the row weights. -/
open Finset
namespace A39
variable {r c k m t : ℕ}
def rook : Board r c k → Board r c k → Bool
  | .inl (a,b), .inl (d,e) => decide (a = d ∨ b = e)
  | _, _ => false

theorem rook_iff (x y : Board r c k) : rook x y = true ↔ sameLine x y := by
  rcases x with ⟨a,b⟩|x <;> rcases y with ⟨d,e⟩|y <;> simp [rook,sameLine]

def residual (x y : Board r c k) : ℕ :=
  if x ≠ y ∧ rook x y = false then 1 else 0

def ValidExtra (A : Board r c k → Fin t → Bool) : Prop :=
  (∀ x, (∑ y, residual x y) + 3 * (∑ i, if A x i then 1 else 0) = 21) ∧
  (∀ x y, x ≠ y → residual x y + (∑ i, if A x i && A y i then 1 else 0) ≤ 1)

def prismExtra : Board 2 3 16 → Fin 2 → Bool
  | .inl p, z => decide (p.1 = z)
  | .inr _, _ => false

def gridExtra : Board 3 5 7 → Fin 8 → Bool
  | .inl p, z => decide (p.1.val = z.val ∨ p.2.val + 3 = z.val)
  | .inr _, _ => false

set_option maxHeartbeats 6000000 in
theorem prism_arithmetic : ValidExtra prismExtra := by
  unfold ValidExtra
  decide +kernel
set_option maxHeartbeats 6000000 in
theorem grid_arithmetic : ValidExtra gridExtra := by
  unfold ValidExtra
  decide +kernel

theorem recover (H : Tiles r c k m) (hn : r*c+k=22) (hm : m+t=39)
    (A : Board r c k → Fin t → Bool) (ha : ValidExtra A) : Attains 22 := by
  obtain ⟨Q,hQ,he⟩ := H
  let B (x : Board r c k) (z : Fin m) := decide (x ∈ Q z)
  have eq (x y : Board r c k) (ne : x ≠ y) :
      (∑ z, if B x z && B y z then 1 else 0) = residual x y := by
    obtain ⟨unq,hits⟩ := he x y ne
    simp only [B,Bool.and_eq_true,decide_eq_true_eq,sum_boole,Nat.cast_id]
    by_cases same : rook x y = true
    · have none : ¬ ∃ a, x ∈ Q a ∧ y ∈ Q a := fun hx =>
        hits.mp hx ((rook_iff x y).mp same)
      have z : univ.filter (fun a => x ∈ Q a ∧ y ∈ Q a) = ∅ := by
        ext a
        simp [show ¬(x ∈ Q a ∧ y ∈ Q a) from fun hn => none ⟨_,hn⟩]
      simp [z,residual,same]
    · obtain ⟨u,hu,hu'⟩ := hits.mpr (fun e => same ((rook_iff x y).mpr e))
      have z : univ.filter (fun a => x ∈ Q a ∧ y ∈ Q a) = {u} := by
        ext a
        simp only [mem_filter,mem_univ,true_and,mem_singleton]
        exact ⟨fun h => unq a u h.1 h.2 hu hu',fun e => e.symm ▸ And.intro hu hu'⟩
      have hf : rook x y = false := by simpa using same
      simp [z,residual,ne,hf]
  have degree (x : Board r c k) : (∑ y, residual x y) =
      3 * (∑ z, if B x z then 1 else 0) := by
    calc
      _ = ∑ y, ∑ z, if x ≠ y ∧ x ∈ Q z ∧ y ∈ Q z then 1 else 0 := by
        apply sum_congr rfl
        intro y _
        by_cases ne : x = y
        · simp [ne,residual]
        · simpa [B,ne] using (eq x y ne).symm
      _ = _ := by
        rw [sum_comm,mul_sum]
        apply sum_congr rfl
        intro z _
        by_cases hx : x ∈ Q z
        · have er : univ.filter (fun y => x ≠ y ∧ x ∈ Q z ∧ y ∈ Q z) = (Q z).erase x := by
            ext y
            simp [hx,ne_comm]
          rw [sum_boole,Nat.cast_id,er,card_erase_of_mem hx,hQ]
          simp [B,hx]
        · simp [B,hx]
  let f := (Fintype.equivFinOfCardEq (show Fintype.card (Board r c k) = 22 from
    by simp [Board,hn])).symm
  let g := (Fintype.equivFinOfCardEq (show Fintype.card (Fin m ⊕ Fin t) = 39 from
    by simp [hm])).symm
  let Y (x : Board r c k) : Fin m ⊕ Fin t → Bool := Sum.elim (B x) (A x)
  let X : Book 22 := fun i j => Y (f i) (g j)
  refine ⟨X,(packing X).mpr ⟨?_,?_⟩⟩
  · intro i
    have ee : wt (X i) = ∑ j, if Y (f i) j then 1 else 0 :=
      g.sum_comp (fun j => if Y (f i) j then 1 else 0)
    rw [ee,Fintype.sum_sum_type]
    change (∑ z, if B (f i) z then 1 else 0) + (∑ z, if A (f i) z then 1 else 0) = 7
    have w := ha.1 (f i)
    rw [degree] at w
    omega
  · intro i j hij
    have ne := f.injective.ne hij
    have ee : meet (X i) (X j) = ∑ z, if Y (f i) z && Y (f j) z then 1 else 0 :=
      g.sum_comp (fun z => if Y (f i) z && Y (f j) z then 1 else 0)
    rw [ee,Fintype.sum_sum_type]
    change (∑ z, if B (f i) z && B (f j) z then 1 else 0) + (∑ z, if A (f i) z && A (f j) z then 1 else 0) ≤ 1
    rw [eq _ _ ne]
    exact ha.2 _ _ ne
end A39
