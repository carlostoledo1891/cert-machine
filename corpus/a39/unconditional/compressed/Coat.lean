import Fast
open A39.Prism Endgame
namespace Data21
set_option maxRecDepth 65536
set_option maxHeartbeats 40000000

def unionBits {α : Type} (l : List α) (f : α → ℕ) := l.foldr (fun a r => f a ||| r) 0
theorem union_bit {α : Type} (l : List α) (f : α → ℕ) (k : ℕ) :
    (unionBits l f).testBit k = true ↔ ∃ a ∈ l, (f a).testBit k = true := by
  induction l with
  | nil => simp [unionBits]
  | cons a l ih =>
    change (f a ||| unionBits l f).testBit k = true ↔ _
    rw [Nat.testBit_or,Bool.or_eq_true,ih]
    simp

theorem spread : ∀ (x : V) (a : Fin 128), smear a * incident x =
    unionBits (List.range 7) (fun j => if a.val.testBit j then incident x <<< (240*j) else 0) := by
  decide +kernel
theorem stamp : ∀ x : V, incident x < 2^240 := by decide +kernel
theorem sides : ∀ (x : V) (e : Fin 120),
    ((incident x).testBit e.val = true ↔ x = (ends e.val).1) ∧
    ((incident x).testBit (120+e.val) = true ↔ x = (ends e.val).2) := by decide +kernel

theorem smear_bit (x : V) (a : Fin 128) (e j : ℕ) (he : e < 240) :
    (smear a * incident x).testBit (240*j+e) = true ↔
      a.val.testBit j = true ∧ (incident x).testBit e = true := by
  rw [spread,union_bit]
  constructor
  · rintro ⟨i,_,h⟩
    split at h
    next yes =>
      rw [Nat.testBit_shiftLeft,Bool.and_eq_true,decide_eq_true_eq] at h
      have eq : i = j := by
        have hlt : 240*j+e-240*i < 240 := by
          by_contra! l
          have hi := (stamp x).trans_le (Nat.pow_le_pow_right (by decide : 0 < 2) l)
          rw [Nat.testBit_lt_two_pow hi] at h
          exact Bool.false_ne_true h.2
        omega
      subst i
      exact ⟨yes,by simpa only [Nat.add_sub_cancel_left] using h.2⟩
    next => simp at h
  · rintro ⟨b,t⟩
    have lt : j < 7 := by
      by_contra! ge
      rw [Nat.testBit_lt_two_pow (a.isLt.trans_le (Nat.pow_le_pow_right (by decide : 0 < 2) ge))] at b
      contradiction
    exact ⟨j,List.mem_range.mpr lt,by simp [b,Nat.testBit_shiftLeft,t]⟩

variable (s : Slots) (p : V → V)
theorem ink_bit (e j : ℕ) (he : e < 240) (y : V)
    (side : ∀ x, (incident x).testBit e = true ↔ x = y) :
    (ink s p).testBit (240*j+e) = true ↔ (s.getD (p y).val 0).val.testBit j = true := by
  change (unionBits allV (fun x => smear (s.getD (p x).val 0) * incident x)).testBit _ = true ↔ _
  rw [union_bit]
  simp [smear_bit _ _ _ _ he,side,allV]

theorem eight (P : ℕ → Prop) :
    (∃ i, i < 8 ∧ P i) ↔ (((P 0 ∨ P 1) ∨ P 2 ∨ P 3) ∨ (P 4 ∨ P 5) ∨ P 6 ∨ P 7) := by
  constructor
  · rintro ⟨i,hi,hp⟩
    have cases8 : i = 0 ∨ i = 1 ∨ i = 2 ∨ i = 3 ∨ i = 4 ∨ i = 5 ∨ i = 6 ∨ i = 7 := by omega
    rcases cases8 with rfl|rfl|rfl|rfl|rfl|rfl|rfl|rfl <;> simp [hp]
  · rintro (((h|h)|h|h)|(h|h)|h|h)
    · exact ⟨0,by decide,h⟩
    · exact ⟨1,by decide,h⟩
    · exact ⟨2,by decide,h⟩
    · exact ⟨3,by decide,h⟩
    · exact ⟨4,by decide,h⟩
    · exact ⟨5,by decide,h⟩
    · exact ⟨6,by decide,h⟩
    · exact ⟨7,by decide,h⟩

theorem layer (a e : ℕ) : (overlay a).testBit e = true ↔ ∃ j, j < 8 ∧
    a.testBit (240*j+e) = true ∧ a.testBit (240*j+(120+e)) = true := by
  rw [eight]
  simp only [overlay,Nat.testBit_or,Nat.testBit_and,Nat.testBit_shiftRight,
    Bool.or_eq_true,Bool.and_eq_true,← Nat.add_assoc, Nat.mul_zero,Nat.zero_add]

theorem over (e : ℕ) (he : e < 120) :
    (overlay (ink s p)).testBit e ≠ true ↔
    (s.getD (p (ends e).1).val 0).val &&& (s.getD (p (ends e).2).val 0).val = 0 := by
  have one (x : V) := (sides x ⟨e,he⟩).1
  have two (x : V) := (sides x ⟨e,he⟩).2
  simp only [ne_eq,layer,ink_bit s p e _ (by omega) _ one,ink_bit s p (120+e) _ (by omega) _ two,sep]
  constructor
  · intro no k yes bad
    have lt : k < 8 := by
      by_contra! ge
      have sm : (s.getD (p (ends e).1).val 0).val < 2^7 := Fin.isLt _
      rw [Nat.testBit_lt_two_pow (sm.trans_le (Nat.pow_le_pow_right (by decide) (by omega : 7 ≤ k)))] at yes
      contradiction
    exact no ⟨k,lt,yes,bad⟩
  · rintro ok ⟨k,_,yes,bad⟩
    exact ok k yes bad

theorem finish_ok (a b k : ℕ) : (finish a b).testBit k = true ↔
    k < 120 ∧ (overlay a).testBit k ≠ true ∧ b.testBit k ≠ true := by
  simp only [finish,Nat.testBit_xor,Nat.testBit_two_pow_sub_one,Nat.testBit_and,Nat.testBit_or]
  by_cases h : k < 120
  · rw [decide_eq_true h]
    cases (overlay a).testBit k <;> cases b.testBit k <;> simp [h]
  · simp [h]

end Data21
