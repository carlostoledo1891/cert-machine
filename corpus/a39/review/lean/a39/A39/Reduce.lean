import A39.Board
open Finset
namespace A39

variable {X : Book 22}
theorem four_iff (h : Good X) {i j : P} (ne : i ≠ j) :
    uses X (fours X) i j ↔
      ¬ (uses X (low X) i j ∨ uses X (high X) i j ∨ meet (X i) (X j) = 0) := by
  constructor
  · rintro ⟨a,ha,hi,hj⟩ (⟨b,hb,bi,bj⟩|⟨b,hb,bi,bj⟩|hz)
    · obtain rfl := linear h ne hi hj bi bj
      exact (ne_of_lt (low_iff.mp hb)) (mem_filter.mp ha).2
    · obtain rfl := linear h ne hi hj bi bj
      exact (ne_of_gt (high_iff.mp hb)) (mem_filter.mp ha).2
    · have := shared hi hj
      omega
  · intro hn
    have pos : 0 < meet (X i) (X j) := Nat.pos_of_ne_zero fun e => hn (.inr (.inr e))
    simp only [meet,sum_boole,Nat.cast_id] at pos
    obtain ⟨a,ha⟩ := card_pos.mp pos
    simp at ha
    refine ⟨a,mem_filter.mpr ⟨mem_univ _,?_⟩,ha⟩
    exact le_antisymm (le_of_not_gt fun he => hn (.inr (.inl ⟨a,high_iff.mpr he,ha⟩)))
      (le_of_not_gt fun he => hn (.inl ⟨a,low_iff.mpr he,ha⟩))

def linesOf {t : ℕ} {S : Finset Coord} (X : Book 22) (d : Fin t ≃ ↥S)
    (z : Fin t) := block X (d z).val

theorem rows_iff {t : ℕ} {S : Finset Coord} (d : Fin t ≃ ↥S) (i j : P) :
    together (linesOf X d) i j ↔ uses X S i j := by
  simp only [together,linesOf,block_iff,uses]
  constructor
  · rintro ⟨z,hz⟩; exact ⟨_,(d z).property,hz⟩
  · rintro ⟨a,ha,hb⟩
    obtain ⟨z,hz⟩ := d.surjective ⟨a,ha⟩
    exact ⟨z,by rw [hz]; exact hb⟩

theorem gridReduction (h : ThreeFives X) : Tiles 3 5 7 31 := by
  let R := number h.highs
  let C := number h.lows
  have cf := count4 X
  have f : Frame (linesOf X R) (linesOf X C) := by
    constructor
    · intro i; exact (size_block X _).trans (h.five _ (R i).property)
    · intro j; exact (size_block X _).trans (h.triple _ (C j).property)
    · intro a b i u v
      exact R.injective (Subtype.ext (grid_separate h (R a).property (R b).property i
        (block_iff.mp u) (block_iff.mp v)))
    · intro a b i u v
      have ge : 0 < #(visits X i (low X)) :=
        card_pos.mpr ⟨_,mem_filter.mpr ⟨(C a).property,block_iff.mp u⟩⟩
      rw [balanced h] at ge
      obtain ⟨z,hz⟩ := card_pos.mp ge
      obtain ⟨hz,hiz⟩ := mem_filter.mp hz
      have one := (balanced h i).trans ((grid_intersections h hz).2 i (block_iff.mpr hiz))
      exact C.injective (Subtype.ext (card_le_one.mp one.le _
        (mem_filter.mpr ⟨(C a).property,block_iff.mp u⟩) _
        (mem_filter.mpr ⟨(C b).property,block_iff.mp v⟩)))
    · intro a b
      exact card_pos.mp (by rw [linesOf,linesOf,
        (grid_intersections h (R a).property).1 _ (C b).property]; decide)
  apply toTiles h.words f (by decide) (by rw [h.lows,h.highs] at cf; omega)
  intro i j ne
  rw [four_iff h.words ne,rows_iff,rows_iff,h.full i j ne]
  simp [or_comm]

theorem unique_partner (h : TwoTriples X) (i : P) {c : Coord} (hc : c ∈ low X)
    (hi : X i c) : ∃ j, missing X i = {j} := by
  obtain ⟨e,b⟩ := match_degree h i
  have k : 0 < #(visits X i (low X)) :=
    card_pos.mpr ⟨c,mem_filter.mpr ⟨hc,hi⟩⟩
  exact card_eq_one.mp (by omega)

theorem other_row (h : TwoTriples X) {i j : P} {a b : Coord}
    (ha : a ∈ low X) (hab : low X = {a,b}) (hi : X i a)
    (hm : j ∈ missing X i) : X j b := by
  have e := (mem_filter.mp hm).2
  have mem : i ∈ missing X j := mem_filter.mpr ⟨mem_univ _, (meet_symm _ _).trans e⟩
  have k := card_pos.mpr (show (missing X j).Nonempty from ⟨_,mem⟩)
  rw [(match_degree h j).1] at k
  obtain ⟨v,hv⟩ := card_pos.mp k
  obtain ⟨hv,hj⟩ := mem_filter.mp hv
  rw [hab] at hv
  simp at hv
  rcases hv with rfl|rfl
  · have := shared hi hj; omega
  · exact hj

theorem prismReduction (h : TwoTriples X) : Tiles 2 3 16 37 := by
  obtain ⟨a,b,ne,hab⟩ := card_eq_two.mp h.count
  have ha : a ∈ low X := by simp [hab]
  have hb : b ∈ low X := by simp [hab]
  let u := number ((size_block X a).trans (h.triple a ha))
  let x (j : Fin 3) := (u j).val
  have hx (j) : X (x j) a := block_iff.mp (u j).property
  choose y hy using fun j => unique_partner h (x j) ha (hx j)
  have mem (j) : y j ∈ missing X (x j) := by simp [hy]
  have hyb (j) : X (y j) b := other_row h ha hab (hx j) (mem j)
  have diff (j l) : x j ≠ y l := fun e =>
    h.separate a ha b hb ne (x j) (hx j) (e.symm ▸ hyb l)
  have inj : Function.Injective x := fun _ _ e => u.injective (Subtype.ext e)
  have rev (j) : x j ∈ missing X (y j) :=
    mem_filter.mpr ⟨mem_univ _,(meet_symm _ _).trans (mem_filter.mp (mem j)).2⟩
  have inY : Function.Injective y := by
    intro j l e
    apply inj
    apply card_le_one.mp (match_degree h (y j)).2 _ (rev j)
    rw [e]; exact rev l
  let R (z : Fin 2) := if z = 0 then block X a else block X b
  let C (w : Fin 3) : Finset P := {x w,y w}
  have frame : Frame R C := by
    constructor
    · intro z; unfold R; split <;> simp [h.triple a ha,h.triple b hb]
    · intro w; simp [C,diff]
    · intro j l i hi hj
      unfold R at hi hj
      split at hi <;> split at hj
      · omega
      · exact False.elim (h.separate a ha b hb ne i (block_iff.mp hi) (block_iff.mp hj))
      · exact False.elim (h.separate a ha b hb ne i (block_iff.mp hj) (block_iff.mp hi))
      · omega
    · intro j l i hi hj
      simp only [C,mem_insert,mem_singleton] at hi hj
      rcases hi with rfl|rfl <;> rcases hj with he|he
      · exact inj he
      · exact False.elim (diff _ _ he)
      · exact False.elim (diff _ _ he.symm)
      · exact inY he
    · intro z j
      unfold R
      split
      · exact ⟨x j,mem_inter.mpr ⟨block_iff.mpr (hx j), by simp [C]⟩⟩
      · exact ⟨y j,mem_inter.mpr ⟨block_iff.mpr (hyb j), by simp [C]⟩⟩
  have re (i j) : together R i j ↔ uses X (low X) i j := by
    rw [uses,hab]
    simp only [together,R]
    constructor
    · rintro ⟨z,k⟩
      split at k
      · exact ⟨a,by simp,block_iff.mp k.1,block_iff.mp k.2⟩
      · exact ⟨b,by simp,block_iff.mp k.1,block_iff.mp k.2⟩
    · rintro ⟨d,hd,di,dj⟩
      simp at hd
      rcases hd with rfl|rfl
      · exact ⟨0,by simp [di,dj]⟩
      · exact ⟨1,by simp [di,dj]⟩
  have side (i j) (hi : X i a) (hz : meet (X i) (X j) = 0) : together C i j := by
    obtain ⟨z,e⟩ := u.surjective ⟨i,block_iff.mpr hi⟩
    have ex : x z = i := congrArg Subtype.val e
    have em : j ∈ missing X (x z) := by simp [ex,missing,hz]
    rw [hy,mem_singleton] at em
    exact ⟨z,by simp [C,ex],by simp [C,em]⟩
  have ce (i j) (hne : i ≠ j) : together C i j ↔ meet (X i) (X j) = 0 := by
    constructor
    · rintro ⟨l,hi,hj⟩
      simp only [C,mem_insert,mem_singleton] at hi hj
      rcases hi with rfl|rfl <;> rcases hj with rfl|rfl
      · exact (hne rfl).elim
      · exact (mem_filter.mp (mem l)).2
      · exact (mem_filter.mp (rev l)).2
      · exact (hne rfl).elim
    · intro hz
      have hm : j ∈ missing X i := by simp [missing,hz]
      have gt := card_pos.mpr (show (missing X i).Nonempty from ⟨j,hm⟩)
      rw [(match_degree h i).1] at gt
      obtain ⟨d,hd⟩ := card_pos.mp gt
      obtain ⟨hd,hi⟩ := mem_filter.mp hd
      rw [hab] at hd
      simp at hd
      rcases hd with rfl|rfl
      · exact side i j hi hz
      · have hj := other_row h hb (hab.trans (pair_comm _ _)) hi hm
        obtain ⟨z,k,l⟩ := side j i hj ((meet_symm _ _).trans hz)
        exact ⟨z,l,k⟩
  have z : high X = ∅ := by ext i; simp [not_lt.mpr (h.maxSize i)]
  have cf := count4 X
  rw [h.count,z,card_empty] at cf
  apply toTiles h.words frame (by decide) (by omega)
  intro i j hij
  rw [four_iff h.words hij,re,ce i j hij,z]
  simp [uses]
end A39
