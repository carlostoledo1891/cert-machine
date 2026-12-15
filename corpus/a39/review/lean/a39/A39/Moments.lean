import A39.Converse

/-! Verify the first branch split for both exhaustive searches. -/
open Finset
namespace A39
variable {r c k m : ℕ}
def inside : Board r c k → Bool
  | .inl _ => true
  | .inr _ => false

def isCover (Q : Fin m → Finset (Board r c k)) : Prop :=
  (∀ z, #(Q z) = 4) ∧ ∀ x y, x ≠ y →
    (∀ a b, x ∈ Q a → y ∈ Q a → x ∈ Q b → y ∈ Q b → a = b) ∧
      ((∃ a, x ∈ Q a ∧ y ∈ Q a) ↔ ¬sameLine x y)

def occ (s : Finset (Board r c k)) := #(s.filter fun x => inside x)
def num (Q : Fin m → Finset (Board r c k)) (j : ℕ) :=
  ∑ z, if occ (Q z) = j then 1 else 0

variable {Q : Fin m → Finset (Board r c k)}

theorem occ_bound (h : isCover Q) (z : Fin m) : occ (Q z) ≤ r := by
  let row : Board r c k → ℕ := fun v => Sum.elim (fun p => p.1.val) (fun _ => 0) v
  unfold occ
  apply le_trans _ (card_range r).le
  apply card_le_card_of_injOn row
  · intro x hx
    obtain ⟨_,hi⟩ := mem_filter.mp hx
    rcases x with ⟨a,b⟩|x
    · exact mem_range.mpr a.isLt
    · contradiction
  · intro x hx y hy e
    obtain ⟨u,ua⟩ := mem_filter.mp hx
    obtain ⟨v,va⟩ := mem_filter.mp hy
    rcases x with ⟨a,b⟩|x <;> rcases y with ⟨d,l⟩|y
    · by_contra hne
      exact (h.2 _ _ hne).2.mp ⟨z,u,v⟩ ⟨a,b,d,l,rfl,rfl,.inl (Fin.ext e)⟩
    all_goals contradiction

def total (r c k : ℕ) (both : Bool) : ℕ :=
  ∑ x : Board r c k, ∑ y : Board r c k,
    if inside x && (!both || inside y) then residual x y else 0

def other (s : Finset (Board r c k)) (both : Bool) :=
  s.filter (fun y => (!both || inside y) = true)

theorem moment (h : isCover Q) (both : Bool) :
    (∑ z, occ (Q z) * (#(other (Q z) both) - 1)) = total r c k both := by
  let f (z : Fin m) (x y : Board r c k) :=
    if x ∈ Q z ∧ inside x ∧ y ∈ other (Q z) both ∧ x ≠ y then 1 else 0
  have localSum (z : Fin m) :
      occ (Q z) * (#(other (Q z) both) - 1) = ∑ x, ∑ y, f z x y := by
    have ed (x : Board r c k) : (∑ y, f z x y) =
        if x ∈ Q z ∧ inside x then #(other (Q z) both) - 1 else 0 := by
      by_cases u : x ∈ Q z ∧ inside x
      · have hx : x ∈ other (Q z) both := mem_filter.mpr ⟨u.1,by simp [u.2]⟩
        have hs : univ.filter (fun y => x ∈ Q z ∧ inside x ∧ y ∈ other (Q z) both ∧ x ≠ y) =
            (other (Q z) both).erase x := by
          ext y; simp [u.1,u.2,ne_comm,and_comm]
        unfold f
        rw [sum_boole,Nat.cast_id,hs,card_erase_of_mem hx,ite_eq_left u]
      · simp only [f,← and_assoc]
        simp [u]
    simp_rw [ed]
    rw [← sum_filter,sum_const_nat (m := #(other (Q z) both) - 1) (fun _ _ => rfl)]
    have ss : univ.filter (fun x => x ∈ Q z ∧ inside x) =
        (Q z).filter (fun x => inside x) := by ext; simp
    rw [ss]; rfl
  simp_rw [localSum]
  rw [sum_comm]
  apply sum_congr rfl
  intro x _
  rw [sum_comm]
  apply sum_congr rfl
  intro y _
  by_cases ne : x = y
  · simp [f,ne,residual]
  by_cases hx : inside x = true
  · by_cases hy : (!both || inside y) = true
    · simp only [f,hx,hy,show (x ≠ y) = True from eq_true ne,other,mem_filter,true_and,and_true,
        Bool.and_true,ite_true]
      obtain ⟨unq,hits⟩ := h.2 x y ne
      rw [sum_boole,Nat.cast_id]
      by_cases same : sameLine x y
      · have e : univ.filter (fun z => x ∈ Q z ∧ y ∈ Q z) = ∅ := by
          ext a
          simp [show ¬(x ∈ Q a ∧ y ∈ Q a) from fun v => hits.mp ⟨a,v⟩ same]
        simp [e,residual,(rook_iff x y).mpr same]
      · obtain ⟨a,ha,hb⟩ := hits.mpr same
        have e : univ.filter (fun z => x ∈ Q z ∧ y ∈ Q z) = {a} := by
          ext b
          simp only [mem_filter,mem_univ,true_and,mem_singleton]
          exact ⟨fun v => unq b a v.1 v.2 ha hb,fun w => w.symm ▸ And.intro ha hb⟩
        have hf : rook x y = false := Bool.eq_false_iff.mpr (fun e => same ((rook_iff x y).mp e))
        simp [e,residual,ne,hf]
    · have e : (!both || inside y) = false := by simpa using hy
      simp only [f,other,mem_filter,e,hx]
      simp
  · simp [f,hx]
end A39
