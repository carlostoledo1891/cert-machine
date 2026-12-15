import Fill
open Finset Endgame
namespace A39.Prism
variable {L : S → Finset V} {B : E → Finset V} {f : Order}
    {T : T4} {J : Finset E} {g : ℕ} {bs : Links}

theorem has_lt {e : E} {w : ℕ} (h : Has B f e w) {i : ℕ} (hi : w.testBit i = true) :
    i < 16 := by
  obtain ⟨x,y,_,rfl⟩ := h
  simp only [pairMask,Nat.testBit_or,Nat.testBit_two_pow,Bool.or_eq_true,decide_eq_true_eq] at hi
  omega

structure Genuine (B : E → Finset V) (f : Order) (J : Finset E) (T : T4) (r : Pick) : Prop where
  junction : ∃ i j, J = {i,j} ∧ Has B f i r.2.1 ∧ Has B f j r.2.2
  bits : ∀ k, r.1.testBit k = true ↔ ∃ x y, arc x y = k ∧ x ≠ y ∧ common T (f x) (f y)

theorem present (h : Layout L B) (d : describes B f univ bs) (t : Row B J T)
    (fit : fits f T g) : ∃ r ∈ rows (menu g) bs, Genuine B f J T r := by
  obtain ⟨i,j,ne,e⟩ := card_eq_two.mp t.size
  obtain ⟨a,ha,u⟩ := getBond h d i
  obtain ⟨b,hb,v⟩ := getBond h d j
  have ab : a ≠ b := fun eq => ne (has_inj h (eq ▸ u) v)
  have ord : ∃ a ∈ bs, ∃ b ∈ bs, a < b ∧ ∃ i j, i ≠ j ∧ J = {i,j} ∧ Has B f i a ∧ Has B f j b := by
    rcases lt_or_gt_of_ne ab with k|k
    · exact ⟨a,ha,b,hb,k,i,j,ne,e,u,v⟩
    · exact ⟨b,hb,a,ha,k,j,i,ne.symm,e.trans (pair_comm _ _),v,u⟩
  obtain ⟨a,ma,b,mb,lt,i,j,ne,e,ua,ub⟩ := ord
  have empty : a &&& b = 0 := by
    rw [sep]
    intro k ak bk
    let x : V := ⟨k,has_lt ua ak⟩
    exact ne (t.disjoint i (by simp [e]) j (by simp [e]) (f x) ((has_bit ua x).mp ak) ((has_bit ub x).mp bk))
  have init (x : V) :
      (65535 ^^^ (a ||| b)).testBit x.val = true ↔ active f T univ x := by
    have ones : (65535 : ℕ).testBit x.val = true := by
      rw [show 65535 = 2^16-1 from rfl,Nat.testBit_two_pow_sub_one,decide_eq_true x.isLt]
    have pa : active f T univ x ↔ ¬ ∃ k ∈ J, f x ∈ B k := by simpa [active] using t.partition (f x)
    have either : (∃ k ∈ J, f x ∈ B k) ↔ (a ||| b).testBit x.val = true := by
      rw [Nat.testBit_or,Bool.or_eq_true,has_bit ua,has_bit ub]
      simp [e]
    rw [pa,either,Nat.testBit_xor,ones]
    cases (a ||| b).testBit x.val <;> decide
  have ds : allV.reverse.Pairwise (· > ·) := List.pairwise_reverse.mpr (List.pairwise_lt_finRange _)
  obtain ⟨w,mw,wk⟩ := fill_ok t fit _ ds _ 0 _ init
    (fun x _ => List.mem_reverse.mpr (List.mem_finRange _))
  refine ⟨(w,a,b),List.mem_flatMap.mpr ⟨a,ma,List.mem_flatMap.mpr
    ⟨b,mb,by rw [ite_eq_left ⟨lt,empty⟩]; exact List.mem_map.mpr ⟨w,mw,rfl⟩⟩⟩,⟨i,j,e,ua,ub⟩,?_⟩
  intro k
  change w.testBit k = true ↔ _
  rw [wk,Nat.zero_testBit]
  constructor
  · rintro (bad|⟨i,_,x,y,eq,ne,mx,my⟩)
    · contradiction
    · exact ⟨x,y,eq,ne,i,mx,my⟩
  · rintro ⟨x,y,eq,ne,i,mx,my⟩
    exact .inr ⟨i,mem_univ _,x,y,eq,ne,mx,my⟩
end A39.Prism
