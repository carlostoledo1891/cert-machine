import A39
open Finset
namespace A39.Fibres
variable {r c k m : ℕ} {Q : Fin m → Finset (Board r c k)}
def degree (x : Board r c k) (inner : Bool) : ℕ :=
  ∑ y, if !inner || inside y then residual x y else 0
def mult (Q : Fin m → Finset (Board r c k)) (x : Board r c k) (i : ℕ) :=
  ∑ z, if x ∈ Q z ∧ occ (Q z) = i then 1 else 0

theorem localCount (h : isCover Q) (x : Board r c k) (inner : Bool) :
    (∑ z, if x ∈ Q z then #(other (Q z) inner) -
      (if !inner || inside x then 1 else 0) else 0) = degree x inner := by
  let f (z : Fin m) (y : Board r c k) :=
    if x ∈ Q z ∧ y ∈ other (Q z) inner ∧ x ≠ y then 1 else 0
  have row (z : Fin m) : (∑ y, f z y) = if x ∈ Q z then #(other (Q z) inner) -
      (if !inner || inside x then 1 else 0) else 0 := by
    by_cases hx : x ∈ Q z
    · have er : univ.filter (fun y => x ∈ Q z ∧ y ∈ other (Q z) inner ∧ x ≠ y) =
          (other (Q z) inner).erase x := by
        ext y
        simp [hx,ne_comm,and_comm]
      unfold f
      rw [sum_boole,Nat.cast_id,er,ite_eq_left hx]
      by_cases b : (!inner || inside x) = true
      · rw [card_erase_of_mem (show x ∈ other (Q z) inner from mem_filter.mpr ⟨hx,b⟩),
            ite_eq_left b]
      · rw [erase_eq_of_notMem (show x ∉ other (Q z) inner from
            fun e => b (mem_filter.mp e).2)]
        simp [b]
    · simp [f,hx]
  simp_rw [← row]
  rw [sum_comm]
  apply sum_congr rfl
  intro y _
  by_cases ne : x = y
  · simp [f,ne,residual]
  by_cases by' : (!inner || inside y) = true
  · simp only [f,show (x ≠ y) = True from eq_true ne,other,mem_filter,by',and_true,
        ite_true]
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
  · have e : (!inner || inside y) = false := by simpa using by'
    simp only [f,other,mem_filter,e]
    simp

theorem localEq (h : isCover Q) (x : Board r c k) (hr : r ≤ 3) :
    3*(mult Q x 0 + mult Q x 1 + mult Q x 2 + mult Q x 3) = degree x false ∧
    mult Q x 1 + 2*mult Q x 2 + 3*mult Q x 3 =
      degree x true + (if inside x then mult Q x 0 + mult Q x 1 + mult Q x 2 + mult Q x 3 else 0) := by
  have bound (z : Fin m) : occ (Q z) ≤ 3 := (occ_bound h z).trans hr
  have pos (z : Fin m) (hi : inside x = true) (hx : x ∈ Q z) : 0 < occ (Q z) :=
    Finset.card_pos.mpr ⟨x,mem_filter.mpr ⟨hx,hi⟩⟩
  constructor
  · rw [← localCount h]
    unfold mult
    simp only [← sum_add_distrib,mul_sum]
    apply sum_congr rfl
    intro z _
    have e : other (Q z) false = Q z := by simp [other]
    rw [e,h.1 z]
    have := bound z
    by_cases hx : x ∈ Q z <;> simp [hx]; split_ifs <;> omega
  · rw [← localCount h]
    unfold mult
    have eq (z : Fin m) : #(other (Q z) true) = occ (Q z) := by simp [other,occ]
    by_cases hi : inside x = true
    · simp only [hi,ite_true,mul_sum,← sum_add_distrib,eq]
      apply sum_congr rfl
      intro z _
      have := bound z
      by_cases hx : x ∈ Q z
      · have := pos z hi hx
        simp [hx]
        split_ifs <;> omega
      · simp [hx]
    · simp only [ite_eq_right hi,add_zero,mul_sum,← sum_add_distrib,eq]
      apply sum_congr rfl
      intro z _
      have := bound z
      by_cases hx : x ∈ Q z <;> simp [hx,hi]; split_ifs <;> omega

set_option maxHeartbeats 4000000 in
theorem cell {Q : Fin 31 → Finset (Board 3 5 7)} (h : isCover Q)
    (i : Fin 3 × Fin 5) :
    let x := (Sum.inl i : Board 3 5 7)
    (mult Q x 1 = 0 ∧ mult Q x 2 = 2 ∧ mult Q x 3 = 3) ∨
    (mult Q x 1 = 1 ∧ mult Q x 2 = 0 ∧ mult Q x 3 = 4) := by
  let x := (Sum.inl i : Board 3 5 7)
  have d : ∀ j : Fin 3 × Fin 5, degree (k := 7) (Sum.inl j) false = 15 ∧
      degree (k := 7) (Sum.inl j) true = 8 := by decide +kernel
  have none : mult Q x 0 = 0 := by
    apply sum_eq_zero
    intro z _
    split
    next e =>
      have hp : 0 < occ (Q z) := Finset.card_pos.mpr ⟨x,mem_filter.mpr ⟨e.1,rfl⟩⟩
      omega
    next => rfl
  have ⟨u,v⟩ := localEq h x (by decide)
  rw [show inside x = true from rfl,ite_eq_left rfl] at v
  obtain ⟨dd,de⟩ := d i
  change degree x false = _ at dd
  change degree x true = _ at de
  dsimp only
  unfold x at *
  omega

set_option maxHeartbeats 4000000 in
theorem slot {Q : Fin 37 → Finset (Board 2 3 16)} (h : isCover Q)
    (i : Fin 16) :
    let x := (Sum.inr i : Board 2 3 16)
    mult Q x 0 = 1 + mult Q x 2 ∧ mult Q x 1 + 2*mult Q x 2 = 6 := by
  let x := (Sum.inr i : Board 2 3 16)
  have d : ∀ j : Fin 16, degree (r := 2) (c := 3) (Sum.inr j) false = 21 ∧
      degree (r := 2) (c := 3) (Sum.inr j) true = 6 := by decide +kernel
  have none : mult Q x 3 = 0 := by
    apply sum_eq_zero
    intro z _
    have := occ_bound h z
    split <;> omega
  have ⟨u,v⟩ := localEq h x (by decide)
  rw [show inside x = false from rfl] at v
  simp only [Bool.false_eq_true,ite_false] at v
  obtain ⟨dd,de⟩ := d i
  dsimp only
  unfold x at *
  omega
end A39.Fibres
