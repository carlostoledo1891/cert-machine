import A39.Base
open Finset
namespace A39

variable {n : ℕ} {X : Book n}
def size (X : Book n) (c : Coord) : ℕ := ∑ i, if X i c then 1 else 0
def cap (i j : Fin n) := 1 + if i = j then 6 else 0
def load (X : Book n) (i : Fin n) := ∑ c, if X i c then size X c else 0
def low (X : Book n) := univ.filter fun c => size X c < 4
def high (X : Book n) := univ.filter fun c => 4 < size X c
def block (X : Book n) (c : Coord) := univ.filter fun i => X i c
def deficiency (X : Book n) := ∑ c, (4 - size X c)
def excess (X : Book n) := ∑ c, (size X c - 4)
def gap (b : ℕ) := (4 - b) + (b - 4)

@[simp] theorem size_block (X : Book n) (c : Coord) : #(block X c) = size X c := by
  simp [size, block, sum_boole]

theorem incidence (h : Good X) : ∑ c, size X c = n * 7 := by
  unfold size
  rw [sum_comm]
  change ∑ i, wt (X i) = _
  simp [h.1]

theorem meet_symm (x y : Word) : meet x y = meet y x := by
  simp only [meet, Bool.and_comm]

theorem capacity (h : Good X) (i j : Fin n) : meet (X i) (X j) ≤ cap i j := by
  by_cases he : i = j
  · subst j
    have : meet (X i) (X i) = 7 := by simpa [meet, wt] using h.1 i
    simp [this,cap]
  · simpa [cap,he] using ((packing X).mp h).2 i j he

theorem cap_sum (i : Fin n) : ∑ j, cap i j = n + 6 := by
  simp [cap,sum_add_distrib]

theorem load_eq (X : Book n) (i : Fin n) : load X i = ∑ j, meet (X i) (X j) := by
  unfold load meet
  rw [sum_comm (s := (univ : Finset (Fin n)))]
  apply sum_congr rfl
  intro c _
  cases X i c <;> simp [size]

theorem load_le (h : Good X) (i : Fin n) : load X i ≤ n + 6 := by
  rw [load_eq, ← cap_sum i]
  exact sum_le_sum fun j _ => capacity h i j

theorem full_iff (h : Good X) (i : Fin n) :
    load X i = n + 6 ↔ ∀ j, meet (X i) (X j) = cap i j := by
  rw [load_eq, ← cap_sum i, sum_eq_sum_iff_of_le (fun j _ => capacity h i j)]
  simp

theorem square_eq (X : Book n) : ∑ c, size X c ^ 2 = ∑ i, load X i := by
  unfold load
  rw [sum_comm (s := (univ : Finset (Fin n)))]
  apply sum_congr rfl
  intro c _
  rw [← sum_filter,sum_const_nat (m := size X c) (fun _ _ => rfl)]
  change _ = #(block X c) * _
  rw [size_block,sq]

theorem square_le (h : Good X) : ∑ c, size X c ^ 2 ≤ n * (n + 6) := by
  rw [square_eq]
  simpa using (sum_le_sum (s := univ) (fun i _ => load_le h i))

theorem bound' (h : Good X) :
    8 * (n * 7) + ∑ c, gap (size X c) ^ 2 = (∑ i, load X i) + 624 := by
  rw [← incidence h, ← square_eq, mul_sum, ← sum_add_distrib]
  have ht : ∑ _ : Coord, (16 : ℕ) = 624 := by simp
  rw [← ht, ← sum_add_distrib]
  apply sum_congr rfl
  intro c _
  generalize size X c = a
  unfold gap
  rcases le_total 4 a with ha | ha
  · rw [Nat.sub_eq_zero_of_le ha, zero_add]
    have hb := Nat.sub_add_cancel ha
    nlinarith
  · rw [Nat.sub_eq_zero_of_le ha, add_zero]
    have hb := Nat.sub_add_cancel ha
    nlinarith

theorem deviation (X : Book n) :
    deficiency X + excess X ≤ ∑ c, gap (size X c) ^ 2 := by
  unfold deficiency excess
  rw [← sum_add_distrib]
  apply sum_le_sum
  intro c _
  change gap (size X c) ≤ _
  exact Nat.le_self_pow (by decide) _

theorem deficiency_eq (h : Good X) :
    deficiency X + n * 7 = 156 + excess X := by
  have ht : ∑ _ : Coord, (4 : ℕ) = 156 := by simp
  unfold deficiency excess
  rw [← incidence h, ← ht, ← sum_add_distrib, ← sum_add_distrib]
  exact sum_congr rfl fun c _ => by omega

theorem classicalBound (m : ℕ) (hm : Attains m) : m ≤ 22 := by
  by_contra! hx
  obtain ⟨Y,hY⟩ := restrict (show 23 ≤ m by omega) hm
  have e := bound' hY
  rw [← square_eq] at e
  have := square_le hY
  have := deficiency_eq hY
  have := deviation Y
  omega

end A39
