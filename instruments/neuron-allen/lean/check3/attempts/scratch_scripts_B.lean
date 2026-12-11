import Neuron.Branch.Red.Controls
set_option linter.unreachableTactic false
noncomputable section
namespace Neuron.Branch.Red
open Real Neuron.Gate Neuron.Branch
-- RB1
example : RB1Variant := by
    intro w c b g θ d hd
    rcases le_or_gt 0 g with hg | hg
    · obtain ⟨x, hx⟩ := (B1a w c _ (fire_ordConnected (b := b) (θ := θ) hd hg).convex).1
      refine ⟨x, fun heq => hx ?_⟩
      exact H_eq_ind_iff.mp heq
    · obtain ⟨x, hx⟩ := (B1a w c _ (nofire_ordConnected (b := b) (θ := θ) hd hg).convex).2
      refine ⟨x, fun heq => hx ?_⟩
      rw [Set.mem_compl_iff, Set.mem_ofPred_eq]
      exact not_congr (H_eq_ind_iff.mp heq)

-- RB2
example : RB2Variant := by
    intro w c J
    have hO : J.OrdConnected := hJ.ordConnected
    by_contra hcon
    replace hcon : ∀ x : Fin 3 → Bool, _ := fun x => by_contra fun hx => hcon ⟨x, hx⟩
    have v := fun a0 a1 a2 => hcon ![a0, a1, a2]
    simp only [sum3] at v
    have o1 := (v true false false).mpr (by decide)
    have o2 := (v false true false).mpr (by decide)
    have o3 := (v false false true).mpr (by decide)
    have o4 := (v true true true).mpr (by decide)
    have e13 := mt (v true false true).mp (by decide)
    have e23 := mt (v false true true).mp (by decide)
    exact sep hO o3 o4 o1 o2 e13 e23 (by ring) (by ring)

-- RB3
example : RB3Variant := by
    intro f x₁ x₂
    cases x₁ <;> cases x₂ <;>
    · cases h00 : f false false <;> cases h01 : f false true <;> cases h10 : f true false <;>
        cases h11 : f true true <;>
        · apply H_nom_eval
          norm_num [B2tableRB3, B2table, ind]

-- RB4
example : RB4Variant := by
    intro B _hB n hn x
    apply parity_core B n hn
    intro j
    push_cast; ring

-- RB5
example : RB5Variant := by
    intro n hn x
    apply parity_core 2 n (by omega)
    intro j
    fin_cases j <;> simp

-- RB6
example : RB6Variant := by
    intro b d hd zl zh _hz z h1 h2
    unfold Denc
    split_ifs with hzh hzl
    · rw [D_of_le (le_trans h2 hzh)]; simp
    · exact ⟨D_anti hd (lt_of_lt_of_le hzl h1) h2, D_anti hd hzl h1⟩
    · exact ⟨D_nonneg b d z, D_le_one hd⟩

-- RB7
example : RB7Variant := by
    intro n w c lo hi x hlo hhi
    unfold zlo zhi
    constructor
    · have : ∑ i, (if 0 ≤ w i then w i * lo i else w i * hi i) ≤ ∑ i, w i * x i := by
        apply Finset.sum_le_sum
        intro i _
        split_ifs with hw
        · exact mul_le_mul_of_nonneg_left (hlo i) hw
        · exact mul_le_mul_of_nonpos_left (hhi i) (le_of_lt (not_le.mp hw))
      linarith
    · have : ∑ i, w i * x i ≤ ∑ i, (if 0 ≤ w i then w i * hi i else w i * lo i) := by
        apply Finset.sum_le_sum
        intro i _
        split_ifs with hw
        · exact mul_le_mul_of_nonneg_left (hhi i) hw
        · exact mul_le_mul_of_nonpos_left (hlo i) (le_of_lt (not_le.mp hw))
      linarith

-- RB8
example : RB8Variant := by
    intro n B w c b d g θ hd lo hi hbox
    have hc := fun x hlo hhi => B5c w c b d g hd lo hi hbox x hlo hhi
    refine ⟨fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_, fun L U hL hU => ⟨fun x hlo hhi => ?_,
      fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_⟩⟩
    · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
    · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith
    · have := hc x hlo hhi; exact ⟨by linarith, by linarith⟩
    · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
    · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith

end Neuron.Branch.Red