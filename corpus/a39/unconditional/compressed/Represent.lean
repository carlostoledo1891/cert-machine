import Tiles
import Reject
open A39.Prism Finset Columns
namespace Data21
variable {B : E → Finset V} {L : S → Finset V} {J : Finset E} {T : T4} {f : Order}
  {bs : List ℕ} {ss : List Sector} {m : Packed.Matrix}

def BondList (B : E → Finset V) (f : Order) (bs : List ℕ) :=
  ∀ i, ∃ w ∈ bs, Has B f i w
def MatchSector (B : E → Finset V) (f : Order) (J : Finset E) (s : Sector) :=
  ∃ i j, J = {i,j} ∧ Has B f i s.a ∧ Has B f j s.b

theorem locate (h : Layout L B) (d : BondList B f bs) (t : Row B J T)
    (db : Correct bs ss m) : ∃ s ∈ ss, MatchSector B f J s := by
  obtain ⟨i,j,ne,eq⟩ := card_eq_two.mp t.size
  obtain ⟨a,ha,u⟩ := d i
  obtain ⟨b,hb,v⟩ := d j
  have ab : a ≠ b := fun e => ne (has_inj h (e ▸ u) v)
  have ord : ∃ a ∈ bs, ∃ b ∈ bs, a < b ∧ ∃ i j, i ≠ j ∧ J = {i,j} ∧ Has B f i a ∧ Has B f j b := by
    rcases lt_or_gt_of_ne ab with k|k
    · exact ⟨a,ha,b,hb,k,i,j,ne,eq,u,v⟩
    · exact ⟨b,hb,a,ha,k,j,i,ne.symm,eq.trans (pair_comm _ _),v,u⟩
  obtain ⟨a,ma,b,mb,lt,i,j,ne,e,ua,ub⟩ := ord
  have empty : a &&& b = 0 := by
    rw [sep]
    intro k ak bk
    let x : V := ⟨k,has_lt ua ak⟩
    exact ne (t.disjoint i (by simp [e]) j (by simp [e]) (f x) ((has_bit ua x).mp ak) ((has_bit ub x).mp bk))
  obtain ⟨s,ms,rfl,rfl⟩ := db.hits a ma b mb lt empty
  exact ⟨s,ms,i,j,e,ua,ub⟩

theorem row_index (t : Row B J T) (db : Correct bs ss m)
    {s : Sector} (ms : s ∈ ss) (real : MatchSector B f J s) :
    ∃ k < 15400, ∀ e, e < 120 →
      ((block e s).testBit k = true ↔ common T (f (ends e).1) (f (ends e).2)) := by
  obtain ⟨i,j,eq,ua,ub⟩ := real
  obtain ⟨len,nd,active⟩ := db.valid s ms
  have mem (x : V) : x ∈ s.vs ↔ ∃ i, f x ∈ T i := by
    rw [active,t.partition,ne_eq,Nat.testBit_or,Bool.or_eq_true,has_bit ua,has_bit ub]
    simp [eq]
  let u := fun x => s.vs.idxOf (f.symm x)
  have present (i : Fin 4) (x : V) (mx : x ∈ T i) : f.symm x ∈ s.vs :=
    (mem _).mpr ⟨i,by simpa using mx⟩
  have num : Numbering T univ 4 u := by
    refine ⟨?_,?_,?_⟩
    · intro a _ x mx
      have z := List.idxOf_lt_length_iff.mpr (present a x mx)
      rw [len] at z
      exact z
    · intro a _ b _ x mx y _ hxy
      exact f.symm.injective ((List.idxOf_inj (present a x mx)).mp hxy)
    · intro v hv
      have bound : v < s.vs.length := by omega
      obtain ⟨a,ma⟩ := (mem s.vs[v]).mp (List.getElem_mem bound)
      exact ⟨a,mem_univ _,_,ma,by simp only [u,Equiv.symm_apply_apply,nd.idxOf_getElem v bound]⟩
  obtain ⟨k,hk,ok⟩ := exists_index t num
  rw [width_four] at hk
  refine ⟨k,hk,?_⟩
  intro e he
  let x := (ends e).1
  let y := (ends e).2
  have inRange (v : V) : s.vs.idxOf v < 12 ↔ ∃ i, f v ∈ T i := by
    rw [← len,List.idxOf_lt_length_iff,mem]
  rw [block,ite_eq_left he]
  dsimp only
  split
  next both =>
    obtain ⟨a,ma⟩ := (inRange x).mp both.1
    obtain ⟨b,mb⟩ := (inRange y).mp both.2
    rw [tile_ok _ _ both.1 both.2]
    have corr := ok a (mem_univ _) b (mem_univ _) _ ma _ mb
    simp only [u,Equiv.symm_apply_apply] at corr
    rw [corr]
    constructor
    · rintro rfl; exact ⟨a,ma,mb⟩
    · rintro ⟨c,mc,nc⟩
      exact (t.unique _ _ _ ma mc).trans (t.unique _ _ _ nc mb)
  next bad =>
    simp only [Nat.zero_testBit,Bool.false_eq_true,false_iff]
    rintro ⟨a,ma,mb⟩
    exact bad ⟨(inRange x).mpr ⟨a,ma⟩,(inRange y).mpr ⟨a,mb⟩⟩

structure RealRow (B : E → Finset V) (f : Order) (J : Finset E) (T : T4)
    (ss : List Sector) (m : Packed.Matrix) (r : ℕ) : Prop where
  bound : r < 231000
  hits : ∀ k, k < 120 →
    ((m k).testBit r = true ↔ common T (f (ends k).1) (f (ends k).2))
  tag : ∀ k, 120 ≤ k → (m k).testBit r = true → ∃ s ∈ ss, s.tag = k ∧ MatchSector B f J s

theorem embed (h : Layout L B) (d : BondList B f bs) (t : Row B J T)
    (db : Correct bs ss m) : ∃ r, RealRow B f J T ss m r := by
  obtain ⟨s,ms,real⟩ := locate h d t db
  obtain ⟨k,hk,ok⟩ := row_index t db ms real
  obtain ⟨r,hr,eq⟩ := selected hk ms
  have bit (e : ℕ) (he : e < 135) : (m e).testBit r = (block e s).testBit k := by
    rw [db.columns _ he,eq]
  refine ⟨r,⟨by have := db.size; omega,?_,?_⟩⟩
  · intro e he
    rw [bit e (by omega),ok _ he]
  · intro e he yes
    by_cases le : e < 135
    · rw [bit e le,block,ite_eq_right (not_lt.mpr he)] at yes
      split at yes
      next tag => exact ⟨s,ms,tag.symm,real⟩
      next => simp at yes
    · rw [db.zero _ (by omega)] at yes
      simp at yes

def Fits (L : S → Finset V) (B : E → Finset V) (f : Order) (g : ℕ) : Prop :=
  ∀ k, g.testBit k = true ↔ k < 120 ∧ free L B (f (ends k).1) (f (ends k).2)

theorem impossible {J : C → Finset E} {T : C → T4} {g : ℕ}
    (h : Layout L B) (sol : Completion L B J T) (d : BondList B f bs) (db : Correct bs ss m)
    (fit : Fits L B f g) (no : Packed.Refuted m g) : False := by
  choose R real using fun c => embed h d (sol.rows c) db
  have apart (c v : C) (k : ℕ) (x : (m k).testBit (R c) = true)
      (y : (m k).testBit (R v) = true) : c = v := by
    by_cases lt : k < 120
    · exact sol.once _ _ (f.injective.ne (ends_ne k lt)) _ _ (((real c).hits k lt).mp x)
        (((real v).hits k lt).mp y)
    obtain ⟨s,ms,hs,i,j,u,ia,jb⟩ := (real c).tag k (by omega) x
    obtain ⟨t,mt,ht,p,q,w,pa,qb⟩ := (real v).tag k (by omega) y
    obtain ⟨a,b⟩ := db.tag s ms t mt (hs.trans ht.symm)
    rw [a] at ia
    rw [b] at jb
    exact sol.distinct (by rw [u,w,has_inj h ia pa,has_inj h jb qb])
  have found (e : ℕ) : ∃ c, g.testBit e = true → (m e).testBit (R c) = true := by
    by_cases yes : g.testBit e = true
    · obtain ⟨lt,fr⟩ := (fit e).mp yes
      obtain ⟨_,c,hc⟩ := (sol.exactCover _ _).mp fr
      exact ⟨c,fun _ => ((real c).hits e lt).mpr hc⟩
    exact ⟨(0,0),fun e => False.elim (yes e)⟩
  choose color ch using found
  refine no (fun e => R (color e)) ⟨ch,fun e v _ _ k x y => congrArg R (apart _ _ k x y)⟩
    (fun e _ => (real (color e)).bound) ?_
  intro e _ k lt yes
  exact (fit k).mpr ⟨lt,(sol.exactCover _ _).mpr
    ⟨f.injective.ne (ends_ne k lt),color e,((real _).hits k lt).mp yes⟩⟩
end Data21
