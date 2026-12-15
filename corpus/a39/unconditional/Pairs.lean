import Label
open Finset
namespace A39.Prism
abbrev Links := List ℕ
abbrev Order := Equiv.Perm V
def tickets (l : Entry) := (List.finRange 16).flatMap fun i =>
    List.replicate (costs (lab l i) - 1) i
def pairMask (i j : V) := 2^i.val ||| 2^j.val
def disj (l : Entry) (x y : V) :=
  (lab l x).val &&& (lab l y).val == 0
def candid (l : Entry) (a : V) (b : ℕ) (x y : V) :=
  x != y && (x != a || decide (b ≤ y.val)) && disj l x y

def gen (l : Entry) : ℕ → V → ℕ → List V → List Links
  | 0,_,_,_ => [[]]
  | _+1,_,_,[] => []
  | n+1,a,b,x::r => (r.dedup.filter (candid l a b x)).flatMap (fun y =>
    (gen l n x (y.val+1) (r.erase y)).map (pairMask x y :: ·))
def bonds (l : Entry) := gen l 6 0 0 (tickets l)

def isEdge (B : E → Finset V) (f : Order) (e : E) (x y : V) :=
  x ≠ y ∧ B e = {f x,f y}
def need (B : E → Finset V) (f : Order) (r : Finset E) (x : V) :=
  #(r.filter fun e => f x ∈ B e)
def describes (B : E → Finset V) (f : Order) (r : Finset E) (ls : Links) :=
  ∀ w, w ∈ ls ↔ ∃ e ∈ r, ∃ x y, isEdge B f e x y ∧ pairMask x y = w

variable {L : S → Finset V} {B : E → Finset V} {p : Perm} {l : Entry} {f : Order}

theorem initial_need (h : Layout L B) (ord : ∀ i, labels p L (f i) = lab l i) (x : V) :
    (tickets l).count x = need B f univ x := by
  have aux (r : List V) : (r.flatMap (fun j => List.replicate (costs (lab l j) - 1) j)).count x
      = r.count x * (costs (lab l x) - 1) := by
    induction r with
    | nil => simp
    | cons a r ih =>
      by_cases e : a = x
      · subst a
        rw [List.flatMap_cons,List.count_append,ih,List.count_replicate,List.count_cons_self,add_mul]
        simp [add_comm]
      · rw [List.flatMap_cons,List.count_append,ih,List.count_replicate,List.count_cons_of_ne e]
        simp [e]
  have d : #(membership L (f x)) = 1 + need B f univ x := (h.degrees (f x)).1
  rw [tickets,aux,List.count_eq_one_of_mem (List.nodup_finRange _) (List.mem_finRange _),one_mul,
      cost_ok,← ord,labels,size_mask,d]
  omega

theorem edge_has (h : Layout L B) (f : Order) {x : V} {e : E}
    (hx : f x ∈ B e) : ∃ y, isEdge B f e x y := by
  obtain ⟨a,b,ne,k⟩ := card_eq_two.mp (h.twos e)
  obtain ⟨u,rfl⟩ := f.surjective a
  obtain ⟨v,rfl⟩ := f.surjective b
  simp only [k,mem_insert,mem_singleton,f.injective.eq_iff] at hx
  rcases hx with rfl|rfl
  · exact ⟨v,fun q => ne (congrArg f q),k⟩
  · exact ⟨u,fun q => ne (congrArg f q.symm),k.trans (pair_comm _ _)⟩

theorem eq_pair {e : E} {x y u v : V} (a : isEdge B f e x y) (b : isEdge B f e u v) :
    (x = u ∧ y = v) ∨ (x = v ∧ y = u) := by
  have m : f x ∈ B e := by simp [a.2]
  have n : f y ∈ B e := by simp [a.2]
  simp only [b.2,mem_insert,mem_singleton,f.injective.eq_iff] at m n
  have := a.1
  rcases m with m|m <;> rcases n with n|n <;> simp_all

theorem disjoint_iff (ord : ∀ i, labels p L (f i) = lab l i) (x y : V) :
    disj l x y = true ↔ ¬ common L (f x) (f y) := by
  have read (z : V) (i : S) :
      (lab l z).val.testBit i.val = true ↔ f z ∈ L (p.symm i) := by
    have a : i ∈ unpack (lab l z) ↔ f z ∈ L (p.symm i) := by simp [← ord,labels,asMask,mem_map_equiv]
    simpa [unpack] using a
  rw [disj,beq_iff_eq]
  constructor
  · rintro eq ⟨j,hx,hy⟩
    have m := congrArg (fun a : ℕ => a.testBit (p j).val) eq
    have a := (read x (p j)).mpr (by simpa using hx)
    have b := (read y (p j)).mpr (by simpa using hy)
    simp [Nat.testBit_and,a,b] at m
  · intro bad
    apply Nat.eq_of_testBit_eq
    intro i
    rw [Nat.testBit_and,Nat.zero_testBit]
    by_cases lt : i < 7
    · apply Bool.eq_false_iff.mpr
      intro yes
      obtain ⟨a,b⟩ := (Bool.and_eq_true _ _).mp yes
      exact bad ⟨_,(read x ⟨i,lt⟩).mp a,(read y ⟨i,lt⟩).mp b⟩
    · have t : (lab l x).val < 2^i := lt_of_lt_of_le (lab l x).isLt
        (show 2^7 ≤ 2^i from Nat.pow_le_pow_right (by decide) (by omega))
      rw [Nat.testBit_lt_two_pow t,Bool.false_and]

theorem updated {r : Finset E} {e : E} {x y : V} {t : List V}
    (m : e ∈ r) (pair : isEdge B f e x y)
    (base : ∀ z, (x::t).count z = need B f r z) (z : V) :
    (t.erase y).count z = need B f (r.erase e) z := by
  have eq := base z
  rw [List.count_cons,need] at eq
  rw [need,filter_erase,List.count_erase]
  have ne := pair.1
  by_cases xz : x = z
  · subst z
    rw [card_erase_of_mem (mem_filter.mpr ⟨m,show f x ∈ B e by simp [pair.2]⟩)]
    simp [Ne.symm ne] at eq ⊢
    omega
  by_cases yz : y = z
  · subst z
    rw [card_erase_of_mem (mem_filter.mpr ⟨m,show f y ∈ B e by simp [pair.2]⟩)]
    simp [ne] at eq ⊢
    omega
  rw [erase_eq_of_notMem (by simp [pair.2,f.injective.eq_iff,Ne.symm xz,Ne.symm yz])]
  simpa [xz,yz] using eq
end A39.Prism
