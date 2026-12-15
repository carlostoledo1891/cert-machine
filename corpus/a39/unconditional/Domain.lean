import Norm
open Finset
namespace A39.Fibres.G

def outer := [5,6,7,8,9,10,11,12,13,14]
def inner := [1,2,3,4]
def offset (j : ℕ) := (j-5)*53
def projectBits (d j : ℕ) := (d >>> offset j) &&& (2^53-1)
def support (i s : ℕ) :=
  pack (outer.flatMap fun j =>
    ((stars j).zipIdx.filter (fun t => (s &&& inc j) == (t.1 &&& inc i))).map
      fun t => offset j + t.2)
def Live (H d : ℕ) := ∀ j ∈ outer, ∃ k,
  (stars j)[k]? = some (H &&& inc j) ∧ (projectBits d j).testBit k = true

theorem outer_lt (i : ℕ) (hi : i ∈ outer) : i < 15 ∧ 5 ≤ i := by
  simp [outer] at hi; omega
set_option maxHeartbeats 20000000 in
set_option maxRecDepth 4096 in
theorem widths : outer.all (fun i => (stars i).length == 53) = true := by decide +kernel

theorem supported {P : Core} (h : Shape P) (p : Perm) (i : ℕ) :
    Live (full P p) (support i (full P p &&& inc i)) := by
  intro j hj
  have a : full P p &&& inc j ∈ stars j := localStar h p ⟨j,(outer_lt _ hj).1⟩
  obtain ⟨k,ek⟩ := List.mem_iff_getElem?.mp a
  have lk := (List.getElem?_eq_some_iff.mp ek).choose
  have w : (stars j).length = 53 := beq_iff_eq.mp (List.all_eq_true.mp widths j hj)
  rw [w] at lk
  refine ⟨k,ek,?_⟩
  rw [projectBits,Nat.testBit_and,Nat.testBit_shiftRight,Nat.testBit_two_pow_sub_one]
  simp only [lk,decide_true,Bool.and_true,support,bit]
  refine List.mem_flatMap.mpr ⟨j,hj,List.mem_map.mpr ⟨(full P p &&& inc j,k),?_,rfl⟩⟩
  exact List.mem_filter.mpr ⟨List.mem_zipIdx_iff_getElem?.mpr ek,
    beq_iff_eq.mpr (by dsimp; rw [Nat.and_assoc,Nat.and_assoc,Nat.and_comm (inc i)])⟩

theorem Live.inter {H d e : ℕ} (a : Live H d) (b : Live H e)
    (canonical : ∀ j ∈ outer, (stars j).Nodup) : Live H (d &&& e) := by
  intro j hj
  obtain ⟨k,x,y⟩ := a j hj
  obtain ⟨l,u,v⟩ := b j hj
  obtain ⟨hk,hk'⟩ := List.getElem?_eq_some_iff.mp x
  obtain ⟨hl,hl'⟩ := List.getElem?_eq_some_iff.mp u
  have kl : k = l := (canonical j hj).getElem_inj_iff.mp (hk'.trans hl'.symm)
  subst l
  refine ⟨k,x,?_⟩
  simp only [projectBits,Nat.testBit_and,Nat.testBit_shiftRight,Bool.and_eq_true] at y v ⊢
  exact ⟨⟨y.1,v.1⟩,y.2⟩

def viable (d : ℕ) := outer.all fun j => projectBits d j != 0
theorem Live.ok {H d : ℕ} (h : Live H d) : viable d = true := by
  apply List.all_eq_true.mpr
  intro j hj
  obtain ⟨k,_,hk⟩ := h j hj
  exact bne_iff_ne.mpr (fun e => by simp [e] at hk)

def singleton (d : ℕ) := outer.all fun j =>
  let b := projectBits d j
  b == 2^b.log2
def recover (d j : ℕ) := (stars j).getD (projectBits d j).log2 0
theorem Live.unbox {H d : ℕ} (h : Live H d) (a : singleton d = true) (j : ℕ) (hj : j ∈ outer) :
    recover d j = H &&& inc j := by
  obtain ⟨k,hk,t⟩ := h j hj
  have key : projectBits d j = 2^(projectBits d j).log2 :=
    beq_iff_eq.mp (List.all_eq_true.mp a j hj)
  rw [key,Nat.testBit_two_pow,decide_eq_true_eq] at t
  simp only [recover,t,List.getD_eq_getElem?_getD,hk,Option.getD_some]

def unionBits (L : List ℕ) := L.foldr (· ||| ·) 0
theorem ub (L : List ℕ) (i : ℕ) :
    (unionBits L).testBit i = true ↔ ∃ b ∈ L, b.testBit i = true := by
  induction L with
  | nil => simp [unionBits]
  | cons b L ih =>
    change (b ||| unionBits L).testBit i = true ↔ _
    simp [Nat.testBit_or,ih]

def candidates (i : ℕ) := ((stars i).filter fun s => !(s.testBit (2^i))).map fun s => (s,support i s)
abbrev State := ℕ × ℕ
def descend (L : List State) (t : State) :=
  L.filterMap fun s =>
    let b := t.2 &&& s.2
    if viable b then some (t.1 ||| s.1,b) else none

def walk : List (List State) → State → List State
  | [],t => [t]
  | L::R,t => (descend L t).flatMap (walk R)

def start (s : ℕ) := (s ||| (if s.testBit 1 then 0 else 1),support 0 s)
def actual (H : ℕ) (a : ℕ) (L : List ℕ) := a ||| unionBits (L.map (fun i => H &&& inc i))
def readout (t : State) := t.1 ||| unionBits (outer.map (recover t.2))

theorem walk_live {H : ℕ} (L : List ℕ)
    (canon : ∀ j ∈ outer, (stars j).Nodup)
    (ok : ∀ i ∈ L, ∃ v ∈ candidates i, v.1 = H &&& inc i ∧ Live H v.2)
    (t : State) (live : Live H t.2) :
    ∃ w ∈ walk (L.map candidates) t, w.1 = actual H t.1 L ∧ Live H w.2 := by
  induction L generalizing t with
  | nil => exact ⟨t,by simp [walk],by simp [actual,unionBits],live⟩
  | cons i L ih =>
    obtain ⟨v,hv,e,lv⟩ := ok i List.mem_cons_self
    have u := live.inter lv canon
    let w := (t.1 ||| v.1, t.2 &&& v.2)
    have hw : w ∈ descend (candidates i) t := List.mem_filterMap.mpr ⟨v,hv,by simp [w,u.ok]⟩
    obtain ⟨f,hf,eq,fl⟩ := ih (fun j hj => ok j (List.mem_cons_of_mem _ hj)) w u
    refine ⟨f,List.mem_flatMap.mpr ⟨w,hw,hf⟩,?_,fl⟩
    rw [eq]
    simp [w,actual,unionBits,e,Nat.or_assoc]

theorem cover_bits {P : Core} (h : Shape P) (p : Perm)
    (zero : (full P p).testBit 0 = true ↔ (full P p &&& inc 0).testBit 1 ≠ true) :
    actual (full P p) (start (full P p &&& inc 0)).1 inner |||
      unionBits (outer.map (fun i => full P p &&& inc i)) = full P p := by
  let H := full P p
  have z : (if (H &&& inc 0).testBit 1 then 0 else 1) = (H &&& 1) := by
    apply Nat.eq_of_testBit_eq
    intro i
    have e : (1 : ℕ).testBit i = decide (0 = i) := Nat.testBit_two_pow (n := 0)
    change H.testBit 0 = true ↔ (H &&& inc 0).testBit 1 ≠ true at zero
    by_cases a : i = 0
    · subst i; split <;> simp_all [Nat.testBit_and, H]
    · rw [Nat.testBit_and H 1 i,e]; split <;> simp [e,Ne.symm a]
  have all : H &&& (inc 0 ||| 1 ||| unionBits (inner.map inc) ||| unionBits (outer.map inc)) = H := by
    have e : inc 0 ||| 1 ||| unionBits (inner.map inc) ||| unionBits (outer.map inc) = pack U := by decide +kernel
    rw [e]
    apply sub.mpr
    intro b hb
    obtain ⟨a,rfl⟩ := (present p b).mp hb
    exact (bit _ _).mpr (labelU h p a)
  have un (I : List ℕ) : unionBits (I.map fun j => H &&& inc j) = H &&& unionBits (I.map inc) := by
    induction I with
    | nil => simp [unionBits]
    | cons j L ih =>
      change H &&& inc j ||| unionBits (L.map fun i => H &&& inc i) = H &&& (inc j ||| unionBits (L.map inc))
      rw [ih,Nat.and_or_distrib_left]
  change actual H (start (H &&& inc 0)).1 inner ||| unionBits (outer.map (fun i => H &&& inc i)) = H
  simp only [actual,start,z,un,← Nat.and_or_distrib_left,all]

end A39.Fibres.G
