import Dual
open Finset
namespace A39.Prism
abbrev Perm := Equiv.Perm S
abbrev Mask := Fin 128
abbrev Entry := List Mask
abbrev Stages := ℕ → List Entry
open Fibres.G (pack bit)

def unpack (x : Mask) : Finset S := univ.filter fun i => x.val.testBit i.val

def make (s : Finset S) : Mask :=
  ⟨pack (((List.ofFn (fun i : S => i)).filter fun i => decide (i ∈ s)).map Fin.val) % 128, Nat.mod_lt _ (by decide)⟩
@[simp] theorem unpack_make (s : Finset S) : unpack (make s) = s := by
  ext i
  have eq : 128 = 2^(7 : ℕ) := by decide
  rw [unpack,mem_filter]
  simp only [mem_univ,true_and,make,eq,Nat.testBit_mod_two_pow]
  simp only [i.isLt,decide_true,Bool.true_and,bit,List.mem_map,List.mem_filter,List.mem_ofFn,decide_eq_true_eq,← Fin.ext_iff]; simp
set_option maxHeartbeats 2000000 in
@[simp] theorem make_unpack : ∀ x : Mask, make (unpack x) = x := by decide +kernel

def asMask (p : Perm) (s : Finset S) := make (s.map p.toEmbedding)

theorem asMask_inj (p : Perm) : Function.Injective (asMask p) := by
  intro a b h
  have e := congrArg unpack h
  simp [asMask] at e
  exact e

theorem size_mask (p : Perm) (s : Finset S) : #(unpack (asMask p s)) = #s := by simp [asMask]
theorem inter_mask (p : Perm) (s t : Finset S) :
    #(unpack (asMask p s) ∩ unpack (asMask p t)) = #(s ∩ t) := by
  simp [asMask,← map_inter]

def Names (F : Family) (p : Perm) (l : Entry) := l.toFinset = F.image (asMask p)

def cLoad (l : Entry) (i : S) := #(l.toFinset.filter fun m => i ∈ unpack m)
def admissible (k : ℕ) (l : Entry) (y : Mask) : Prop :=
  2 ≤ #(unpack y) ∧ #(unpack y) ≤ 4 ∧ k + (#(unpack y) - 1) ≤ 12 ∧
  (∀ x ∈ l, #(unpack y) ≤ #(unpack x) ∧ #(unpack x ∩ unpack y) ≤ 1) ∧
  ∀ i ∈ unpack y, cLoad l i < 4

def Advance (D : Stages) (k : ℕ) (l : Entry) := ∀ y, admissible k l y →
    ∃ u ∈ D (k + (#(unpack y) - 1)), ∃ q : Perm,
      u.toFinset = (insert y l.toFinset).image (fun x => asMask q (unpack x))

theorem load_invariant {F : Family} {p : Perm} {l : Entry} (n : Names F p l) (i : S) :
    cLoad l i = loadAt F (p.symm i) := by
  rw [cLoad,n,filter_image,card_image_of_injOn (asMask_inj p).injOn]
  simp [asMask,mem_map_equiv,loadAt]

theorem stepNames {F : Family} {p : Perm} {l : Entry} (n : Names F p l) (x : Finset S)
    {q : Perm} {u : Entry}
    (h : u.toFinset = (insert (asMask p x) l.toFinset).image (fun m => asMask q (unpack m))) :
    Names (insert x F) (p.trans q) u := by
  rw [Names,h,n,← image_insert,image_image]
  apply image_congr
  intro a _
  simp [asMask,map_map]

theorem covers {D : Stages} (zero : [] ∈ D 0)
    (step : ∀ k, k < 12 → ∀ l ∈ D k, Advance D k l)
    (F : Family) (ok : Legal F) (bd : excess F ≤ 12) :
    ∃ l ∈ D (excess F), ∃ p, Names F p l := by
  induction F using Finset.strongInductionOn with
  | _ F ih =>
    rcases eq_empty_or_nonempty F with rfl|pos
    · exact ⟨[],by simpa [excess] using zero,Equiv.refl _,by simp [Names]⟩
    obtain ⟨x,hx,hmin⟩ := exists_min_image F Finset.card pos
    let G := F.erase x
    have sub : G ⊆ F := erase_subset _ _
    have load (i : S) (hi : i ∈ x) : loadAt G i + 1 = loadAt F i := by
      have neq : x ∉ G := notMem_erase _ _
      have eq : insert x G = F := insert_erase hx
      unfold loadAt
      conv => rhs; rw [← eq,filter_insert,ite_eq_left hi,card_insert_of_notMem (by simp [neq])]
    have okG : Legal G := by
      refine ⟨fun a ha => ok.small a (sub ha),fun a ha b hb => ok.linear a (sub ha) b (sub hb),
        fun i => le_trans (card_le_card (filter_subset_filter _ sub)) (ok.capacity i)⟩
    have add : excess G + (#x - 1) = excess F := sum_erase_add F (fun a => #a - 1) hx
    obtain ⟨lo,up⟩ := ok.small x hx
    obtain ⟨l,hl,p,n⟩ := ih G (erase_ssubset hx) okG (by omega)
    have ad : admissible (excess G) l (asMask p x) := by
      simp only [admissible,size_mask]
      refine ⟨lo,up,by omega,?_,?_⟩
      · intro a ha
        have := List.mem_toFinset.mpr ha
        rw [n] at this
        obtain ⟨z,hz,rfl⟩ := mem_image.mp this
        rw [size_mask,inter_mask]
        exact ⟨hmin _ (sub hz),ok.linear _ (sub hz) _ hx (mem_erase.mp hz).1⟩
      · intro i hi
        simp only [asMask,unpack_make,mem_map_equiv] at hi
        rw [load_invariant n]
        have := load _ hi
        have := ok.capacity (p.symm i)
        omega
    obtain ⟨u,hu,q,eq⟩ := step _ (by omega) _ hl _ ad
    rw [size_mask,add] at hu
    refine ⟨u,hu,p.trans q,?_⟩
    simpa only [G,insert_erase hx] using stepNames n x eq
end A39.Prism
