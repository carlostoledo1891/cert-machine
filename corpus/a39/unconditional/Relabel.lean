import Exchange
open Finset
namespace A39.Prism
set_option maxHeartbeats 20000000
set_option maxRecDepth 8192

theorem slide_bit (m : Move) (ord : m.1 ≤ m.2) (w : ℕ) (x : Mask) :
    (slide m w).testBit (asMask (exchange m) (unpack x)).val = w.testBit x.val := by
  have h := selected m x
  simp only [select,ord,decide_true,Bool.true_beq,Bool.false_eq_true,false_or,Bool.or_eq_true,
    Bool.and_eq_true,beq_iff_eq,decide_eq_true_eq] at h
  rw [slide,Nat.testBit_or,Nat.testBit_or,Nat.testBit_and,Nat.testBit_and,Nat.testBit_and,
      Nat.testBit_shiftRight,Nat.testBit_shiftLeft]
  rcases h with ((⟨a,b⟩|⟨a,b⟩)|⟨⟨a,b⟩,c⟩)
  · have t : ∀ n : Move, ∀ z : Mask, (fixed n).testBit z.val = true →
        (up n).testBit z.val = false ∧ (down n).testBit z.val = false := by decide +kernel
    obtain ⟨j,k⟩ := t m _ a
    rw [j,k,a,b]; simp
  · have t : ∀ n : Move, ∀ z : Mask, (up n).testBit z.val = true →
        (fixed n).testBit z.val = false ∧ (down n).testBit z.val = false := by decide +kernel
    obtain ⟨j,k⟩ := t m _ a
    rw [j,k,a,b]; simp
  · have t : ∀ n : Move, ∀ z : Mask, (down n).testBit z.val = true →
        (fixed n).testBit z.val = false ∧ (up n).testBit z.val = false := by decide +kernel
    obtain ⟨j,k⟩ := t m _ a
    rw [j,k,a,c,decide_eq_true b]; simp

def shiftAll : List Move → ℕ → ℕ
  | [], w => w
  | m::ms,w => shiftAll ms (slide m w)
def action : List Move → Perm
  | [] => Equiv.refl S
  | m::ms => (exchange m).trans (action ms)
def sorted (ms : List Move) := ms.all fun m => decide (m.1 ≤ m.2)

theorem shift_bit (ms : List Move) (ord : sorted ms = true) (w : ℕ) (x : Mask) :
    (shiftAll ms w).testBit (asMask (action ms) (unpack x)).val = w.testBit x.val := by
  induction ms generalizing w x with
  | nil => simp [shiftAll,action,asMask]
  | cons m ms ih =>
    simp only [sorted,List.all_cons,Bool.and_eq_true,decide_eq_true_eq] at ord
    have f := ih ord.2 (slide m w) (asMask (exchange m) (unpack x))
    rw [slide_bit _ ord.1] at f
    simpa [shiftAll,action,asMask,map_map] using f

theorem rename_ok (l u : Entry) (y : Mask) (ms : List Move) (ord : sorted ms = true)
    (eq : shiftAll ms (code (y::l)) = code u) :
    u.toFinset = (insert y l.toFinset).image (fun m => asMask (action ms) (unpack m)) := by
  have iff (x : Mask) : asMask (action ms) (unpack x) ∈ u.toFinset ↔ x ∈ insert y l.toFinset := by
    rw [← coded,← eq,shift_bit ms ord,coded,List.toFinset_cons]
  apply Subset.antisymm
  · intro x hx
    let z := asMask (action ms).symm (unpack x)
    have e : asMask (action ms) (unpack z) = x := by
      simp [asMask,z,map_map,Function.Embedding.trans]
    exact mem_image.mpr ⟨z,(iff z).mp (e ▸ hx),e⟩
  · exact image_subset_iff.mpr fun x hx => (iff x).mpr hx
end A39.Prism
