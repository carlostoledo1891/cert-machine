import Rows
open Finset A39.Prism
namespace Columns
abbrev Duo := ℕ × ℕ
def choices (n : ℕ) := (List.range (3*n)).flatMap fun a =>
  ((List.range (3*n)).filter fun b => 0 < a && decide (a < b)).map (a,·)
def width : ℕ → ℕ
 | 0 => 1
 | n+1 => (choices (n+1)).length * width n

def insertColumn {α : Type} (w : ℕ) (f : α → ℕ) : List α → ℕ
 | [] => 0
 | d::ds => ((f d) &&& (2^w-1)) ||| (insertColumn w f ds <<< w)

theorem selected {α : Type} {w k : ℕ} (hk : k < w) {d : α} {ds : List α} (mem : d ∈ ds) :
    ∃ i, i < ds.length*w ∧ ∀ f, (insertColumn w f ds).testBit i = (f d).testBit k := by
  induction ds with
  | nil => contradiction
  | cons a ds ih =>
    rcases List.mem_cons.mp mem with rfl|h
    · refine ⟨k,by rw [List.length_cons,add_mul,one_mul];omega,fun f => ?_⟩
      rw [insertColumn,Nat.testBit_or,Nat.testBit_and,Nat.testBit_two_pow_sub_one,
          Nat.testBit_shiftLeft,decide_eq_true hk,decide_eq_false (not_le.mpr hk)]
      simp
    obtain ⟨i,lt,eq⟩ := ih h
    refine ⟨w+i,by rw [List.length_cons,add_mul,one_mul]; omega,fun f => ?_⟩
    rw [insertColumn,Nat.testBit_or,Nat.testBit_and,Nat.testBit_two_pow_sub_one,
        Nat.testBit_shiftLeft,decide_eq_true (show w+i ≥ w by omega),
        decide_eq_false (show ¬ w+i < w by omega),Nat.add_sub_cancel_left,eq]
    simp

def takes (d : Duo) (i : ℕ) : Bool := i == 0 || i == d.1 || i == d.2
theorem takes_yes {d : Duo} {i : ℕ} : takes d i = true ↔ i = 0 ∨ i = d.1 ∨ i = d.2 := by
  simp [takes,or_assoc]
def shrink (d : Duo) (i : ℕ) := i-1-(if d.1 < i then 1 else 0)-(if d.2 < i then 1 else 0)
def part (w : ℕ) (m : ℕ → ℕ → ℕ) (i j : ℕ) (d : Duo) :=
  if takes d i then (if takes d j then 2^w-1 else 0)
  else if takes d j then 0 else m (shrink d i) (shrink d j)
def column : ℕ → ℕ → ℕ → ℕ
  | 0,_,_ => 0
  | n+1,i,j => insertColumn (width n) (part (width n) (column n) i j) (choices (n+1))

def Numbering (T : T4) (I : Finset (Fin 4)) (n : ℕ) (u : V → ℕ) : Prop :=
  (∀ i ∈ I, ∀ x ∈ T i, u x < 3*n) ∧
  (∀ i ∈ I, ∀ j ∈ I, ∀ x ∈ T i, ∀ y ∈ T j, u x = u y → x = y) ∧
  ∀ v, v < 3*n → ∃ i ∈ I, ∃ x ∈ T i, u x = v

variable {B : E → Finset V} {J : Finset E} {T : T4} {I : Finset (Fin 4)}
  {u : V → ℕ} {n : ℕ} {d : Duo} {a : Fin 4}
theorem shrink_ok (num : Numbering T I (n+1) u)
    (lo : 0 < d.1) (ord : d.1 < d.2) (hi : d.2 < 3*(n+1))
    (det : ∀ i ∈ I, ∀ x ∈ T i, takes d (u x) = true ↔ i = a) :
    Numbering T (I.erase a) n (fun x => shrink d (u x)) := by
  have miss (i : Fin 4) (mi : i ∈ I.erase a) (x : V) (mx : x ∈ T i) :
      u x ≠ 0 ∧ u x ≠ d.1 ∧ u x ≠ d.2 := by
    have no := mt (det i (mem_erase.mp mi).2 _ mx).mp (mem_erase.mp mi).1
    simpa [takes,and_assoc] using no
  refine ⟨?_,?_,?_⟩
  · intro i mi x mx
    obtain ⟨_,_,ne⟩ := miss i mi x mx
    have := num.1 i (mem_erase.mp mi).2 x mx
    have := miss i mi x mx
    dsimp only [shrink]
    split_ifs <;> omega
  · intro i mi j mj x mx y my eq
    obtain ⟨x0,x1,x2⟩ := miss i mi x mx
    obtain ⟨y0,y1,y2⟩ := miss j mj y my
    refine num.2.1 i (mem_erase.mp mi).2 j (mem_erase.mp mj).2 x mx y my ?_
    dsimp only [shrink] at eq
    split_ifs at eq <;> omega
  · intro v hv
    let t := if v+1 < d.1 then v+1 else if v+2 < d.2 then v+2 else v+3
    have ht : t < 3*(n+1) ∧ takes d t ≠ true ∧ shrink d t = v := by
      simp only [t,shrink,ne_eq,takes_yes,not_or]
      split_ifs <;> refine ⟨?_,⟨by simp,?_,?_⟩,?_⟩ <;> omega
    obtain ⟨i,mi,x,mx,ex⟩ := num.2.2 t ht.1
    have ne : i ≠ a := by
      intro e; exact ht.2.1 (ex ▸ (det _ mi _ mx).mpr e)
    exact ⟨i,mem_erase.mpr ⟨ne,mi⟩,x,mx,by dsimp only; rw [ex,ht.2.2]⟩

theorem first (h : Row B J T) (num : Numbering T I (n+1) u) :
    ∃ a ∈ I, ∃ d : Duo, 0 < d.1 ∧ d.1 < d.2 ∧ d.2 < 3*(n+1) ∧
      ∀ i ∈ I, ∀ x ∈ T i, takes d (u x) = true ↔ i = a := by
  obtain ⟨a,ma,x,mx,z⟩ := num.2.2 0 (by omega)
  obtain ⟨y,w,ne,pair⟩ := card_eq_two.mp
    (show #((T a).erase x) = 2 by rw [card_erase_of_mem mx,h.triples])
  have full : T a = {x,y,w} := by rw [← pair,insert_erase mx]
  have hy := mem_erase.mp (show y ∈ (T a).erase x by simp [pair])
  have hw := mem_erase.mp (show w ∈ (T a).erase x by simp [pair])
  have tie (v : V) (mv : v ∈ T a) (vne : v ≠ x) : 0 < u v := by
    have e := mt (num.2.1 a ma a ma v mv x mx) vne
    omega
  have build (v r : V) (mv : v ∈ T a) (mr : r ∈ T a) (vx : v ≠ x)
      (eq : T a = {x,v,r}) (lt : u v < u r) :
      0 < (u v,u r).1 ∧ (u v,u r).1 < (u v,u r).2 ∧ (u v,u r).2 < 3*(n+1) ∧
        ∀ i ∈ I, ∀ b ∈ T i, takes (u v,u r) (u b) = true ↔ i = a := by
    refine ⟨tie v mv vx,lt,num.1 a ma r mr,?_⟩
    intro i mi b mb
    rw [takes_yes,← z]
    have inj := num.2.1 i mi a ma b mb
    constructor
    · intro e
      apply h.unique b _ _ mb
      rcases e with e|e|e
      · exact (inj _ mx e).symm ▸ mx
      · exact (inj _ mv e).symm ▸ mv
      · exact (inj _ mr e).symm ▸ mr
    · rintro rfl
      simp only [eq,mem_insert,mem_singleton] at mb
      rcases mb with rfl|rfl|rfl <;> simp
  refine ⟨a,ma,?_⟩
  rcases lt_or_gt_of_ne (mt (num.2.1 a ma a ma y hy.2 w hw.2) ne) with lt|lt
  · exact ⟨_,build y w hy.2 hw.2 hy.1 full lt⟩
  · exact ⟨_,build w y hw.2 hy.2 hw.1 (by rw [full,pair_comm y w]) lt⟩

theorem exists_index (h : Row B J T) (num : Numbering T I n u) :
    ∃ k < width n, ∀ i ∈ I, ∀ j ∈ I, ∀ x ∈ T i, ∀ y ∈ T j,
      (column n (u x) (u y)).testBit k = true ↔ i = j := by
  induction n generalizing I u with
  | zero =>
    refine ⟨0,by decide,?_⟩
    intro i mi j mj x mx
    have := num.1 i mi x mx
    omega
  | succ n ih =>
    obtain ⟨a,ma,d,lo,lt,hi,det⟩ := first h num
    obtain ⟨k,hk,found⟩ := ih (shrink_ok num lo lt hi det)
    have inList : d ∈ choices (n+1) := by
      refine List.mem_flatMap.mpr ⟨d.1,List.mem_range.mpr (by omega),?_⟩
      exact List.mem_map.mpr ⟨d.2,List.mem_filter.mpr ⟨List.mem_range.mpr hi,by simp [lo,lt]⟩,rfl⟩
    obtain ⟨r,hr,bits⟩ := selected hk inList
    refine ⟨r,by rw [width]; exact hr,?_⟩
    intro i mi j mj x mx y my
    rw [column,bits,part]
    by_cases ia : i = a
    · rw [ite_eq_left ((det i mi x mx).mpr ia),ia]
      simp only [det j mj y my]
      split
      · next e => simp [e,Nat.testBit_two_pow_sub_one,hk]
      · next e => simp [Ne.symm e]
    by_cases ja : j = a
    · simp [det i mi x mx,det j mj y my,ia,ja]
    simp only [det i mi x mx,det j mj y my,ite_eq_right ia,ite_eq_right ja]
    exact found i (mem_erase.mpr ⟨ia,mi⟩) j (mem_erase.mpr ⟨ja,mj⟩) x mx y my

theorem width_four : width 4 = 15400 := by decide +kernel
end Columns
