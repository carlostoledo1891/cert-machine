import Coat
import Represent
import Jobs
import Mapping
open A39.Prism Endgame Finset
namespace Data21

variable {B : E → Finset V} {L : S → Finset V} {f : Order}
  {s : Slots} {p : Perm} {bs : Links} {b : Basis}

def masksOf (b : Basis) := b.map (imageMask id)

theorem relabeled (h : Layout L B) (r : Order) {q : V × V} {i : E}
    (has : Has B f i (imageMask r q)) : Has B (r.trans f) i (imageMask id q) := by
  have eq : B i = {f (r q.1),f (r q.2)} := by
    ext x
    obtain ⟨y,rfl⟩ := f.surjective x
    rw [← has_bit has]
    change (point (r q.1) ||| point (r q.2)).testBit y.val = true ↔ _
    simp only [Nat.testBit_or,Bool.or_eq_true,bitPoint,mem_insert,mem_singleton,f.injective.eq_iff]
    simp [eq_comm]
  have ne : q.1 ≠ q.2 := by
    intro a
    have card := h.twos i
    rw [eq,a] at card
    simp at card
  exact ⟨q.1,q.2,⟨ne,eq⟩,rfl⟩

theorem transport (h : Layout L B) (d : describes B f univ bs) (r : Order)
    (left : ∀ a ∈ bs, a ∈ b.map (imageMask r)) (right : ∀ q ∈ b, imageMask r q ∈ bs) :
    describes B (r.trans f) univ (masksOf b) := by
  intro w
  constructor
  · intro mw
    obtain ⟨q,mq,rfl⟩ := List.mem_map.mp mw
    obtain ⟨i,mi,hi⟩ := (d _).mp (right q mq)
    exact ⟨i,mi,relabeled h r hi⟩
  · rintro ⟨i,_,hi⟩
    obtain ⟨a,ma,ha⟩ := getBond h d i
    obtain ⟨q,mq,rfl⟩ := List.mem_map.mp (left a ma)
    exact List.mem_map.mpr ⟨q,mq,has_unique (relabeled h r ha) hi⟩

theorem slot_equal (ord : ∀ i, labels p L (f i) = s.getD i.val 0) (x y : V) :
    (s.getD x.val 0).val &&& (s.getD y.val 0).val = 0 ↔ ¬ common L (f x) (f y) := by
  have mask (i : V) : (s.getD i.val 0).val < 2^7 := (s.getD i.val 0).isLt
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

theorem fit_graph (h : Layout L B) (ord : ∀ i, labels p L (f i) = s.getD i.val 0)
    (r : Order) (d : describes B (r.trans f) univ (masksOf b)) :
    Fits L B (r.trans f) (finish (ink s r) (bonded b)) := by
  intro e
  rw [finish_ok]
  refine and_congr_right fun lt => ?_
  have ne := ends_ne e lt
  have bond : (bonded b).testBit e = true ↔ common B (f (r (ends e).1)) (f (r (ends e).2)) := by
    rw [bonded,arc_sum,List.mem_filter,List.mem_range,List.contains_iff_mem]
    exact (and_iff_right lt).trans (share d h ne)
  rw [over s r _ lt,slot_equal ord,ne_eq,bond]
  exact (and_iff_right ((r.trans f).injective.ne ne)).symm

theorem is_order {u : V → V} (check : pack (allV.map fun x => (u x).val) = 65535) :
    ∃ r : Order, (⇑r : V → V) = u := by
  have onto : Function.Surjective u := by
    intro y
    have yes : (pack (allV.map fun x => (u x).val)).testBit y.val = true := by
      rw [check,show (65535:ℕ) = 2^16-1 from rfl,Nat.testBit_two_pow_sub_one,decide_eq_true y.isLt]
    obtain ⟨x,_,a⟩ := List.mem_map.mp ((arc_sum _ _).mp yes)
    exact ⟨x,Fin.ext a⟩
  exact ⟨Equiv.ofBijective u ⟨Finite.injective_iff_surjective.mpr onto,onto⟩,rfl⟩

def Ready (a : Section21) := ∃ ss m, Correct (masksOf a.1) ss m ∧ ∀ l ∈ a.2, Packed.Book m l
def Certified (d : Store) := ∀ a ∈ d, Ready a

theorem routed {d : Store} (safe : Certified d) {z : Route}
    (ok : findGraph d s bs z = true) : ¬ Remaining s bs := by
  unfold findGraph at ok
  split at ok
  · contradiction
  next a ha =>
    split at ok
    · contradiction
    next l hl =>
      split at ok
      · contradiction
      next g hg =>
        obtain ⟨ss,m,db,book⟩ := safe a (List.mem_iff_getElem?.mpr ⟨_,ha⟩)
        have no := book l (List.mem_iff_getElem?.mpr ⟨_,hl⟩) g (List.mem_iff_getElem?.mpr ⟨_,hg⟩)
        rintro ⟨L,B,J,T,p,f,h,sol,ord,desc⟩
        simp only [okRoute,Bool.and_eq_true,beq_iff_eq,List.all_eq_true,List.contains_iff_mem] at ok
        obtain ⟨⟨⟨perm,left⟩,right⟩,eq⟩ := ok
        obtain ⟨r,er⟩ := is_order perm
        rw [← er] at left right eq
        have real := transport h desc r left right
        rw [eq] at no
        exact impossible h sol (getBond h real) db (fit_graph h ord r real) no

theorem exhausted {d : Store} (safe : Certified d) (all : Mapped d jobs) : A39.Optimal 21 := by
  apply last_step
  intro t mt
  obtain ⟨rs,ok⟩ := all t mt
  suffices main : ∀ (l : List Links) (r : List Route), forSlot d t.1 l r = true →
      ∀ u ∈ l, ¬ Remaining t.1 u from main _ _ ok
  intro l
  induction l with
  | nil => simp
  | cons a l ih =>
    rintro (_|⟨q,r⟩) h
    · contradiction
    rw [forSlot,Bool.and_eq_true] at h
    intro u hu
    rcases List.mem_cons.mp hu with rfl|m
    · exact routed safe h.1
    · exact ih r h.2 u m

theorem extend {α : Type} {a : α} {l : List α} {P : α → Prop} (x : P a)
    (xs : ∀ v ∈ l, P v) : ∀ v ∈ a::l, P v := by
  intro v mv
  rcases List.mem_cons.mp mv with rfl|m
  · exact x
  · exact xs _ m

#print axioms exhausted
end Data21
