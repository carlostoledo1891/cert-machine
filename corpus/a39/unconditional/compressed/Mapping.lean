import Fast
open A39.Prism
namespace Data21
def Mapped (d : Store) (l : List Input21) : Prop :=
  ∀ a ∈ l, ∃ rs, forSlot d a.1 a.2 rs = true

theorem mapped {d : Store} {l : List Input21} (rs : List (List Route))
    (ok : runMap d l rs = true) : Mapped d l := by
  induction l generalizing rs with
  | nil => simp [Mapped]
  | cons a l ih =>
    cases rs with
    | nil => contradiction
    | cons r rs =>
      rw [runMap,Bool.and_eq_true] at ok
      intro b mb
      rcases List.mem_cons.mp mb with rfl | h
      · exact ⟨r,ok.1⟩
      · exact ih rs ok.2 b h
theorem combine {d : Store} {l r : List Input21} (a : Mapped d l) (b : Mapped d r) :
    Mapped d (l ++ r) := fun x hx => (List.mem_append.mp hx).elim (a x) (b x)
theorem cut {d : Store} {l : List Input21} (n : ℕ) (a : Mapped d (l.take n))
    (b : Mapped d (l.drop n)) : Mapped d l := by
  simpa only [List.take_append_drop] using combine a b
end Data21
