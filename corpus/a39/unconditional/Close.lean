import Domain
open Finset
namespace A39.Fibres.G
set_option maxRecDepth 8192
set_option maxHeartbeats 20000000
def targets := catalog.map Prod.fst

theorem small : targets.all (fun D => D.all (fun b => decide (b < 2^15))) = true := by decide +kernel
theorem from_target {P : Core} (h : Shape P) (p : Perm) {D : Masks}
    (hd : D ∈ targets) (e : Equiv.Perm (Fin 15))
    (matchAll : pack (D.map (move e)) = full P p) : Names P D := by
  have eq (b : ℕ) : b ∈ D.map (move e) ↔ ∃ z, label p P z = b := by
    rw [← bit,matchAll,present]
  have mem (z : Fin 31) : ∃ b ∈ D, move e b = label p P z :=
    List.mem_map.mp ((eq _).mpr ⟨z,rfl⟩)
  choose M mD he using mem
  have rev (b : ℕ) (hb : b ∈ D) : move e.symm (move e b) = b := by
    have lt : b < 2^15 := of_decide_eq_true (List.all_eq_true.mp (List.all_eq_true.mp small _ hd) _ hb)
    apply Nat.eq_of_testBit_eq
    intro i
    apply Bool.eq_iff_iff.mpr
    rw [moved]
    constructor
    · rintro ⟨j,rfl,t⟩
      obtain ⟨k,v,bk⟩ := (moved e _ _).mp t
      have jk : e k = j := Fin.ext v
      subst j
      simpa using bk
    · intro hi
      have il : i < 15 := by
        by_contra! ne
        have hpos := Nat.testBit_lt_two_pow (lt.trans_le (Nat.pow_le_pow_right (by decide) ne))
        rw [hpos] at hi; contradiction
      let a : Fin 15 := ⟨i,il⟩
      exact ⟨e a,congrArg Fin.val (e.symm_apply_apply a),(moved e _ _).mpr ⟨a,rfl,hi⟩⟩
  refine ⟨e.trans (lab p),M,?_,?_,?_⟩
  · intro z w f
    apply inj h p
    rw [← he z,← he w,f]
  · intro b
    constructor
    · intro hb
      obtain ⟨z,hz⟩ := (eq _).mp (List.mem_map.mpr ⟨b,hb,rfl⟩)
      exact ⟨z,by rw [← rev _ (mD z),he,hz,rev _ hb]⟩
    · rintro ⟨z,rfl⟩
      exact mD z
  · intro z i
    rw [← rev _ (mD z),he,moved]
    constructor
    · rintro ⟨j,rfl,hj⟩
      exact ⟨e.symm j,rfl,by simpa using (lb p z j).mp hj⟩
    · rintro ⟨j,rfl,hj⟩
      exact ⟨e j,congrArg Fin.val (e.symm_apply_apply j),(lb p z _).mpr hj⟩

def Hit (t : State) : Prop :=
  singleton t.2 = true ∧ ∃ D ∈ targets, ∃ e : Equiv.Perm (Fin 15), pack (D.map (move e)) = readout t

theorem proof_of_walk (nd : ∀ j ∈ outer, (stars j).Nodup)
    (done : ∀ s ∈ roots, ∀ t ∈ walk (inner.map candidates) (start s), Hit t) :
    Coverage := by
  intro P h
  obtain ⟨p,base,z,neg⟩ := normal h
  have avail : ∀ i ∈ inner, ∃ v ∈ candidates i,
      v.1 = full P p &&& inc i ∧ Live (full P p) v.2 := by
    intro i hi
    have b : 0 < i ∧ i < 5 := by simp [inner] at hi; omega
    let a : Fin 15 := ⟨i,by omega⟩
    refine ⟨_,List.mem_map.mpr ⟨_,List.mem_filter.mpr ⟨localStar h p a,?_⟩,rfl⟩,rfl,supported h p i⟩
    exact congrArg Bool.not (Bool.eq_false_iff.mpr (neg a b.1 b.2))
  obtain ⟨w,hw,f,live⟩ := walk_live inner nd avail (start (full P p &&& inc 0)) (supported h p 0)
  obtain ⟨one,D,hd,e,he⟩ := done _ base w hw
  refine ⟨D,hd,from_target h p hd e ?_⟩
  rw [he,readout,f, List.map_congr_left (fun j hj => live.unbox one j hj)]
  exact cover_bits h p z
end A39.Fibres.G
