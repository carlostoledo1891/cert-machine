import Relabel
import SlotTable
open Finset
namespace A39.Prism
open Fibres.G (pack bit)

def restrict (l : Entry) (i : S) :=
  if (l.filter (fun m => m.val.testBit i.val)).length < 4 then 2^128-1
  else stripe i ^^^ (2^128-1)
def intersect (w : ℕ) (l : List ℕ) := l.foldr Nat.land w
def allowed (k : ℕ) (l : Entry) :=
  intersect (starts k) (l.map compatible ++ (List.ofFn fun i : S => i).map (restrict l))

theorem intersection {w : ℕ} {y : Mask} {l : List ℕ}
    (base : w.testBit y.val = true) (h : ∀ x ∈ l, x.testBit y.val = true) :
    (intersect w l).testBit y.val = true := by
  induction l with
  | nil => exact base
  | cons a l ih =>
    change (a &&& intersect w l).testBit y.val = true
    rw [Nat.testBit_and,h _ List.mem_cons_self,ih (fun x hx => h x (List.mem_cons_of_mem a hx))]
    rfl

theorem stripe_ok : ∀ (i : S) (y : Mask), (stripe i).testBit y.val = y.val.testBit i.val :=
  by decide +kernel

theorem allowed_ok {k : ℕ} (hk : k < 12) {l : Entry} {y : Mask} (nd : l.Nodup)
    (h : admissible k l y) : (allowed k l).testBit y.val = true := by
  obtain ⟨a,b,c,d,e⟩ := h
  apply intersection
  · exact starts_ok ⟨k,hk⟩ y (by rwa [cost_ok]) (by rwa [cost_ok]) (by rwa [cost_ok])
  · intro z hz
    rcases List.mem_append.mp hz with hx|hi
    · obtain ⟨x,hmem,rfl⟩ := List.mem_map.mp hx
      have t := List.all_eq_true.mp (compat_all x) y (List.mem_ofFn.mpr ⟨y,rfl⟩)
      have ⟨u,v⟩ := d x hmem
      simpa [cost_ok,not_lt.mpr u,not_lt.mpr v] using t
    · obtain ⟨i,_,rfl⟩ := List.mem_map.mp hi
      rw [restrict]
      split
      · rw [Nat.testBit_two_pow_sub_one,decide_eq_true y.isLt]
      next lt =>
        have n : y.val.testBit i.val = false := by
          apply Bool.eq_false_iff.mpr
          intro hi
          have cp := e i (mem_filter.mpr ⟨mem_univ _,hi⟩)
          rw [← List.toFinset_card_of_nodup (nd.filter _),List.toFinset_filter] at lt
          apply lt
          simpa [cLoad,unpack] using cp
        rw [Nat.testBit_xor,stripe_ok,Nat.testBit_two_pow_sub_one,n,decide_eq_true y.isLt]; rfl

abbrev Chunks := ℕ → List (List Entry)
def flatten (D : Chunks) (k : ℕ) := (D k).flatten
abbrev Hint := Mask × List Move × ℕ × ℕ
def valid (D : Chunks) (k : ℕ) (l : Entry) (h : Hint) :=
  let (y,m,i,j) := h
  sorted m && match (D (k + (costs y - 1)))[i]? with
    | none => false
    | some a => match a[j]? with
      | none => false
      | some u => shiftAll m (code (y::l)) == code u
def test (D : Chunks) (k : ℕ) (l : Entry) (hs : List Hint) :=
  decide l.Nodup && (allowed k l &&& pack (hs.map fun h => h.1.val) == allowed k l) &&
    hs.all (valid D k l)
theorem tested {D : Chunks} {k : ℕ} (hk : k < 12) {l : Entry}
    {hs : List Hint} (t : test D k l hs = true) : Advance (flatten D) k l := by
  intro y hy
  simp only [test,Bool.and_eq_true,beq_iff_eq,decide_eq_true_eq] at t
  obtain ⟨⟨nd,eq⟩,all⟩ := t
  have m := allowed_ok hk nd hy
  have n := congrArg (fun z : ℕ => z.testBit y.val) eq
  simp only [Nat.testBit_and,m,Bool.true_and,bit] at n
  obtain ⟨⟨x,ms,i,j⟩,hx,e⟩ := List.mem_map.mp n
  have : x = y := Fin.ext e
  subst x
  have v := List.all_eq_true.mp all _ hx
  simp only [valid,Bool.and_eq_true,cost_ok] at v
  obtain ⟨ord,ok⟩ := v
  split at ok
  next => contradiction
  next a ea =>
    split at ok
    next => contradiction
    next u eu =>
      exact ⟨u,List.mem_flatten.mpr ⟨a,List.mem_iff_getElem?.mpr ⟨i,ea⟩,List.mem_iff_getElem?.mpr
        ⟨j,eu⟩⟩,action ms,rename_ok _ _ _ _ ord (beq_iff_eq.mp ok)⟩

def tests (D : Chunks) (k : ℕ) : List Entry → List (List Hint) → Bool
  | [],_ => true
  | _::_,[] => false
  | l::ls,hs::hss => test D k l hs && tests D k ls hss
theorem batch {D : Chunks} {k : ℕ} (hk : k < 12) {ls : List Entry}
    (ws : List (List Hint)) (t : tests D k ls ws = true) : ∀ l ∈ ls, Advance (flatten D) k l := by
  induction ls generalizing ws with
  | nil => simp
  | cons a ls ih =>
    cases ws with
    | nil => contradiction
    | cons w ws =>
      obtain ⟨b,r⟩ := (Bool.and_eq_true _ _).mp t
      intro l hl
      rcases List.mem_cons.mp hl with rfl|m
      · exact tested hk b
      · exact ih ws r l m
theorem join {D : Chunks} {k : ℕ} {ls : List Entry} {r : List (List Entry)}
    (a : ∀ l ∈ ls, Advance (flatten D) k l)
    (b : ∀ l ∈ r.flatten, Advance (flatten D) k l) :
    ∀ l ∈ (ls::r).flatten, Advance (flatten D) k l := by
  intro l hl
  exact (List.mem_append.mp hl).elim (a l) (b l)
end A39.Prism
