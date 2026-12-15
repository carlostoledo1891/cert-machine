import Bonds
import Engine
open Finset Endgame
namespace A39.Prism

theorem mask0 (n : ℕ) : n = 0 ↔ ∀ i, n.testBit i ≠ true := by
  constructor
  · intro e; simp [e]
  · intro h; exact Nat.eq_of_testBit_eq fun i => by simpa using Bool.eq_false_iff.mpr (h i)

theorem sep (a b : ℕ) : a &&& b = 0 ↔ ∀ k, a.testBit k = true → b.testBit k ≠ true := by
  rw [mask0]; simp only [Nat.testBit_and,Bool.and_eq_true,ne_eq,not_and]

theorem arc_eq {x y z w : V} (e : arc x y = arc z w) : x = z ∧ y = w := by
  unfold arc at e
  constructor <;> apply Fin.ext <;> omega

theorem arc_sum (s : List ℕ) (k : ℕ) : (Endgame.pack s).testBit k = true ↔ k ∈ s :=
  Fibres.G.bit s k
theorem bitPoint (x z : V) : (point x).testBit z.val = true ↔ x = z := by
  simp [point,Nat.testBit_two_pow,← Fin.ext_iff]

variable {L : S → Finset V} {B : E → Finset V} {p : Perm} {f : Order}
  {s : Slots} {bs : List ℕ}
def Has (B : E → Finset V) (f : Order) (e : E) (w : ℕ) :=
  ∃ i j, isEdge B f e i j ∧ pairMask i j = w

theorem has_bit {e : E} {w : ℕ} (h : Has B f e w) (x : V) :
    w.testBit x.val = true ↔ f x ∈ B e := by
  obtain ⟨i,j,pair,rfl⟩ := h
  simp only [pairMask,← show point i = 2^i.val from rfl,← show point j = 2^j.val from rfl,
    Nat.testBit_or,Bool.or_eq_true,bitPoint,pair.2,mem_insert,mem_singleton,f.injective.eq_iff]
  simp [eq_comm]

theorem has_inj (h : Layout L B) {e d : E} {w : ℕ} (u : Has B f e w) (v : Has B f d w) :
    e = d := by
  obtain ⟨i,j,pair,rfl⟩ := u
  exact h.simple _ _ (f.injective.ne pair.1) e d (by simp [pair.2]) (by simp [pair.2])
    ((has_bit v i).mp (by simp [pairMask,Nat.testBit_or,Nat.testBit_two_pow]))
    ((has_bit v j).mp (by simp [pairMask,Nat.testBit_or,Nat.testBit_two_pow]))

theorem has_unique {e : E} {a b : ℕ} (u : Has B f e a) (v : Has B f e b) : a = b := by
  obtain ⟨x,y,g,rfl⟩ := u
  obtain ⟨i,j,t,rfl⟩ := v
  rcases eq_pair g t with ⟨rfl,rfl⟩|⟨rfl,rfl⟩
  · rfl
  · exact Nat.or_comm _ _

theorem getBond (h : Layout L B) (d : describes B f univ bs) (e : E) : ∃ w ∈ bs, Has B f e w := by
  obtain ⟨v,hv⟩ := card_pos.mp (show 0 < #(B e) by rw [h.twos]; decide)
  obtain ⟨i,rfl⟩ := f.surjective v
  obtain ⟨j,g⟩ := edge_has h f hv
  exact ⟨_,(d _).mpr ⟨e,mem_univ _,i,j,g,rfl⟩,i,j,g,rfl⟩

theorem share (d : describes B f univ bs) (h : Layout L B) {x y : V} (ne : x ≠ y) :
    pairMask x y ∈ bs ↔ common B (f x) (f y) := by
  constructor
  · intro m
    obtain ⟨i,_,u⟩ := (d _).mp m
    change Has B f i (pairMask x y) at u
    exact ⟨i,(has_bit u x).mp (by simp [pairMask,Nat.testBit_or,Nat.testBit_two_pow]),
      (has_bit u y).mp (by simp [pairMask,Nat.testBit_or,Nat.testBit_two_pow])⟩
  · rintro ⟨e,ex,ey⟩
    have eq : B e = {f x,f y} := by
      symm
      exact eq_of_subset_of_card_le (by intro v hv; simp at hv; rcases hv with rfl|rfl <;> assumption) (by simp [h.twos,f.injective.ne ne])
    exact (d _).mpr ⟨e,mem_univ _,x,y,⟨ne,eq⟩,rfl⟩

theorem initial (h : Layout L B) (ord : ∀ i, labels p L (f i) = s.getD i.val 0)
    (d : describes B f univ bs) (k : ℕ) :
    (start s bs).testBit k = true ↔ ∃ x y, arc x y = k ∧ free L B (f x) (f y) := by
  have mask (i : V) : (s.getD i.val 0).val < 2^7 := (s.getD i.val 0).isLt
  have blank_ok (x y : V) : blank s bs x y = true ↔ free L B (f x) (f y) := by
    by_cases ne : x = y
    · subst x; simp [blank,free]
    have eq : (s.getD x.val 0).val &&& (s.getD y.val 0).val = 0 ↔ ¬ common L (f x) (f y) := by
      have read (z : V) (i : S) :
          (s.getD z.val 0).val.testBit i.val = true ↔ f z ∈ L (p.symm i) := by
        have u : i ∈ unpack (s.getD z.val 0) ↔ f z ∈ L (p.symm i) := by rw [← ord]; simp [labels,asMask,mem_map_equiv]
        simpa [unpack] using u
      rw [sep]
      constructor
      · rintro a ⟨j,hx,hy⟩
        exact a (p j).val ((read _ (p j)).mpr (by simpa using hx)) ((read _ (p j)).mpr (by simpa using hy))
      · intro bad i m n
        have lt : i < 7 := by
          by_contra! lo
          rw [Nat.testBit_lt_two_pow ((mask x).trans_le (Nat.pow_le_pow_right (by decide) lo))] at m
          contradiction
        exact bad ⟨_,(read _ ⟨i,lt⟩).mp m,(read _ ⟨i,lt⟩).mp n⟩
    have sh : (point x ||| point y) ∈ bs ↔ common B (f x) (f y) := share d h ne
    unfold blank; simp only [Bool.and_eq_true,beq_iff_eq,eq]; simp [free,ne,f.injective.ne ne,sh]
  simp only [start,arc_sum,List.mem_flatMap,List.mem_map,List.mem_filter,allV,List.mem_finRange,
    true_and,blank_ok,and_comm]
end A39.Prism
