import Columns
namespace Columns

theorem lift_columns {α : Type} {w : ℕ} {l : List α} {f g : α → ℕ}
    (eq : ∀ a ∈ l, f a = g a) : insertColumn w f l = insertColumn w g l := by
  induction l with
  | nil => rfl
  | cons a l ih =>
    rw [insertColumn,insertColumn,eq a List.mem_cons_self,ih (fun b mb => eq b (List.mem_cons_of_mem _ mb))]

def Agrees (n : ℕ) (m : ℕ → ℕ → ℕ) : Prop :=
  ∀ i j, i < 3*n → j < 3*n → m i j = column n i j

theorem previous {n : ℕ} {m t : ℕ → ℕ → ℕ} (ih : Agrees n m)
    (test : ∀ i j : Fin (3*(n+1)), t i.val j.val =
      insertColumn (width n) (part (width n) m i.val j.val) (choices (n+1))) :
    Agrees (n+1) t := by
  intro i j hi hj
  rw [test ⟨i,hi⟩ ⟨j,hj⟩,column]
  refine lift_columns ?_
  intro d md
  obtain ⟨a,_,m⟩ := List.mem_flatMap.mp md
  obtain ⟨b,mb,rfl⟩ := List.mem_map.mp m
  simp only [List.mem_filter,List.mem_range,Bool.and_eq_true,decide_eq_true_eq] at mb
  have bound (x : ℕ) (hx : x < 3*(n+1)) (no : ¬ takes (a,b) x = true) :
      shrink (a,b) x < 3*n := by
    simp only [takes_yes,not_or] at no
    unfold shrink
    split_ifs <;> omega
  unfold part
  split
  · rfl
  next nx =>
    split
    · rfl
    next ny => exact ih _ _ (bound i hi nx) (bound j hj ny)
end Columns
