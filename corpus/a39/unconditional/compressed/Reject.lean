import Packed
namespace Packed

def Refuted (m : Matrix) (g : Nat) : Prop := ∀ r, Choice m g r →
  (∀ e, g.testBit e = true → r e < 231000) →
  (∀ e, g.testBit e = true → ∀ x, x < 120 → (m x).testBit (r e) = true →
    g.testBit x = true) → False

abbrev Hint := List Nat × Tree
def scan (m : Matrix) : List Nat → List Hint → Bool
  | [],_ => true
  | _::_,[] => false
  | g::gs,(xs,t)::ts =>
    (xs.all fun x => decide (x < 120) && !g.testBit x) &&
    ok m g 6 (clean m (2^231000-1) xs) 0 t && scan m gs ts

def Book (m : Matrix) (gs : List Nat) : Prop := ∀ g ∈ gs, Refuted m g
theorem checked (m : Matrix) (gs : List Nat) (ts : List Hint)
    (h : scan m gs ts = true) : Book m gs := by
  induction gs generalizing ts with
  | nil => simp [Book]
  | cons g gs ih =>
    cases ts with
    | nil => contradiction
    | cons a ts =>
      rcases a with ⟨xs,t⟩
      simp only [scan,Bool.and_eq_true] at h
      intro f mf
      rcases List.mem_cons.mp mf with rfl|mf
      · intro r ch bound good
        refine sound ch _ _ _ t ?_ h.1.2
        intro e he _
        have no : (touch m xs).testBit (r e) = false := by
          apply Bool.eq_false_iff.mpr
          intro bad
          obtain ⟨x,hx,ex⟩ := conflict bad
          have cond := (Bool.and_eq_true _ _).mp (List.all_eq_true.mp h.1.1 x hx)
          rw [good e he x (of_decide_eq_true cond.1) ex] at cond
          exact Bool.false_ne_true cond.2
        simp [clean,Nat.testBit_xor,Nat.testBit_and,no,Nat.testBit_two_pow_sub_one,bound e he]
      · exact ih ts h.2 f mf

theorem together {m : Matrix} {a b : List (List Nat)}
    (h : ∀ l ∈ a, Book m l) (k : ∀ l ∈ b, Book m l) : ∀ l ∈ a ++ b, Book m l := by
  intro l ml
  exact (List.mem_append.mp ml).elim (h l) (k l)
end Packed
