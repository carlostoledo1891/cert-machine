import Frontier
open Finset
namespace A39.Fibres.G
abbrev Perm := Equiv.Perm (Fin 5)
def idx (i : Fin 15) : Cell := (⟨i.val / 5, by omega⟩, ⟨i.val % 5, by omega⟩)
def linear (x : Cell) : Fin 15 := ⟨x.1.val * 5 + x.2.val, by omega⟩
def lab (p : Perm) : Fin 15 ≃ Cell where
  toFun i := ((idx i).1, p (idx i).2)
  invFun x := linear (x.1, p.symm x.2)
  left_inv i := by simp [linear,idx,Fin.ext_iff]; omega
  right_inv x := by
    have e : ∀ a : Cell, idx (linear a) = a := by decide +kernel
    simp [e]

def pack (s : List ℕ) := s.foldr (fun i a => 2^i ||| a) 0
theorem bit (s : List ℕ) (i : ℕ) : (pack s).testBit i = true ↔ i ∈ s := by
  induction s with
  | nil => simp [pack]
  | cons a s ih => change (2^a ||| pack s).testBit i = true ↔ _
                   simp only [Nat.testBit_or,Nat.testBit_two_pow,Bool.or_eq_true,decide_eq_true_eq,ih,List.mem_cons]; rw [eq_comm]

noncomputable def encode (S : Finset ℕ) := pack S.toList
theorem enc (S : Finset ℕ) (i : ℕ) : (encode S).testBit i = true ↔ i ∈ S := by
  simp [encode,bit]

variable {P : Core}
def label (p : Perm) (P : Core) (z : Fin 31) :=
  pack ((List.ofFn (fun i : Fin 15 => i)).filter (fun i => decide (lab p i ∈ P z)) |>.map Fin.val)
theorem label_bit (p : Perm) (z : Fin 31) (i : ℕ) :
    (label p P z).testBit i = true ↔ ∃ j : Fin 15, j.val = i ∧ lab p j ∈ P z := by
  simp only [label,bit,List.mem_ofFn,List.mem_map,List.mem_filter,decide_eq_true_eq,exists_eq, true_and]; simp [and_comm]

theorem lb (p : Perm) (z : Fin 31) (i : Fin 15) :
    (label p P z).testBit i.val = true ↔ lab p i ∈ P z := by
  rw [label_bit]
  exact ⟨fun ⟨j,e,h⟩ => (Fin.ext e : j = i) ▸ h, fun h => ⟨i,rfl,h⟩⟩

theorem empty_iff (p : Perm) (z : Fin 31) : label p P z = 0 ↔ P z = ∅ := by
  constructor
  · intro e
    ext x
    obtain ⟨i,rfl⟩ := (lab p).surjective x
    simp [← lb p z i,e]
  · intro h
    exact Nat.eq_of_testBit_eq fun i => by apply Bool.eq_iff_iff.mpr; simp [label_bit,h]

theorem distinct (h : Shape P) {a b : Fin 31} (e : P a = P b) : a = b := by
  have unique (q : Fin 31 → Prop) [DecidablePred q]
      (u : (∑ z, if q z then 1 else 0 : ℕ) ≤ 1) (ha : q a) (hb : q b) : a = b := by
    rw [sum_boole,Nat.cast_id] at u
    exact card_le_one.mp u a (mem_filter.mpr ⟨mem_univ _,ha⟩) b (mem_filter.mpr ⟨mem_univ _,hb⟩)
  by_cases z : #(P a) = 0
  · refine unique (fun i => #(P i) = 0) ?_ z (by rw [← e,z])
    rcases h.types with ⟨t,_⟩|⟨t,_⟩ <;> unfold howMany at t <;> omega
  by_cases s : #(P a) = 1
  · obtain ⟨x,hx⟩ := card_eq_one.mp s
    refine unique (fun i => x ∈ P i ∧ #(P i) = 1) ?_ (by simp [hx]) (by simp [← e,hx])
    rcases h.cells x with ⟨t,_⟩|⟨t,_⟩ <;> unfold frequency at t <;> omega
  obtain ⟨x,hx⟩ := card_pos.mp (show 0 < #(P a) by omega)
  obtain ⟨y,hy,ne⟩ := exists_mem_ne (show 1 < #(P a) by omega) x
  exact (h.pairs y x ne).1 a b hy hx (e ▸ hy) (e ▸ hx)

theorem inj (h : Shape P) (p : Perm) : Function.Injective (label p P) := by
  intro a b eq
  apply distinct h
  ext x
  obtain ⟨i,rfl⟩ := (lab p).surjective x
  rw [← lb p a i, ← lb p b i,eq]

def allowed (i j : ℕ) : Bool := (i / 5 != j / 5) && (i % 5 != j % 5)
def adj (i : ℕ) := (List.range 15).filter (allowed i)
theorem allowed_iff (p : Perm) (i j : Fin 15) :
    allowed i.val j.val = true ↔ (lab p i).1 ≠ (lab p j).1 ∧ (lab p i).2 ≠ (lab p j).2 := by
  simp [allowed,lab,idx,Fin.ext_iff]
theorem adj_iff (p : Perm) (i j : Fin 15) :
    j.val ∈ adj i.val ↔ (lab p i).1 ≠ (lab p j).1 ∧ (lab p i).2 ≠ (lab p j).2 := by
  simp [adj,j.isLt,allowed_iff p]
theorem pair (h : Shape P) (p : Perm) (z : Fin 31) {i j : ℕ} (ne : i ≠ j)
    (a : (label p P z).testBit i = true) (b : (label p P z).testBit j = true) :
    j ∈ adj i := by
  obtain ⟨u,rfl,hu⟩ := (label_bit p z i).mp a
  obtain ⟨v,rfl,hv⟩ := (label_bit p z j).mp b
  exact (adj_iff p u v).mpr ((h.pairs _ _ (fun e => ne (congrArg Fin.val ((lab p).injective e)))).2.mp ⟨z,hu,hv⟩)

def univList : List ℕ → List ℕ
  | [] => [0]
  | i :: l =>
    let tail := univList l
    tail ++ (tail.filter fun b => (b &&& pack (adj i)) == b).map fun b => 2^i ||| b

theorem sub {x y : ℕ} : x &&& y = x ↔ ∀ j, x.testBit j = true → y.testBit j = true := by
  constructor
  · intro e j h
    exact ((Bool.and_eq_true _ _).mp (show (x.testBit j && y.testBit j) = true by
      rw [← Nat.testBit_and,e,h])).2
  · intro h
    exact Nat.eq_of_testBit_eq fun j => by
      rw [Nat.testBit_and]
      cases he : x.testBit j <;> simp [*,h j]

theorem univList_complete (L : List ℕ) (m : ℕ)
    (dom : ∀ i, m.testBit i = true → i ∈ L)
    (good : ∀ i j, i ≠ j → m.testBit i = true → m.testBit j = true → j ∈ adj i) :
    m ∈ univList L := by
  induction L generalizing m with
  | nil =>
    have e : m = 0 := Nat.eq_of_testBit_eq fun i => by
      apply Bool.eq_iff_iff.mpr; simp [show m.testBit i ≠ true from fun h => by simpa using dom i h]
    simp [univList,e]
  | cons i l ih =>
    rw [univList,List.mem_append]
    by_cases hi : m.testBit i = true
    · let b := m ^^^ (2^i)
      have eb (j : ℕ) : b.testBit j = true ↔ m.testBit j = true ∧ j ≠ i := by
        by_cases e : i = j
        · subst j; simp [b,Nat.testBit_xor,hi]
        · simp [b,Nat.testBit_xor,e,Ne.symm e]
      have a := ih b (fun j h => (List.mem_cons.mp (dom j ((eb j).mp h).1)).resolve_left ((eb j).mp h).2)
        (fun x y n u v => good x y n ((eb x).mp u).1 ((eb y).mp v).1)
      refine .inr (List.mem_map.mpr ⟨b,List.mem_filter.mpr ⟨a,beq_iff_eq.mpr (sub.mpr ?_)⟩,?_⟩)
      · exact fun j h => (bit _ j).mpr (good i j ((eb j).mp h).2.symm hi ((eb j).mp h).1)
      · apply Nat.eq_of_testBit_eq
        intro j
        by_cases e : i = j
        · subst j; simp [Nat.testBit_or,hi]
        · apply Bool.eq_iff_iff.mpr; simp [Nat.testBit_or,e,eb,Ne.symm e]
    · exact .inl (ih m (fun j h => (List.mem_cons.mp (dom j h)).resolve_left (by rintro rfl; contradiction)) good)

def U := univList (List.range 15)
theorem labelU (h : Shape P) (p : Perm) (z : Fin 31) : label p P z ∈ U := by
  apply univList_complete _ _ _ (fun _ _ => pair h p z)
  intro j hj
  obtain ⟨i,rfl,_⟩ := (label_bit _ _ _).mp hj
  exact List.mem_range.mpr i.isLt
end A39.Fibres.G
