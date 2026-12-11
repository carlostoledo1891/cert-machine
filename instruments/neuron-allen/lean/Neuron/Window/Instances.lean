import Neuron.Window.Schedule
import Neuron.Window.Bracket
import Mathlib.Algebra.Order.Archimedean.Real.Basic

/-!
# PREREG-3 Part A: the instances at `ℚ` and `ℝ` of every item stated over an ordered field

As the first lane stated its theorems (Discrete.lean `*_rat`, `*_real`): each item `Gx` of
`Neuron/Window/{Threshold,Schedule,Bracket}.lean` restated with the field fixed to `ℚ` and to `ℝ` (both Archimedean,
so G3(d) and G7(c) apply). G7(a) and G8(a) are stated over any linear order and need no instance.
-/

namespace Neuron.Window

open Neuron.GLIF1


/-! ## Over `ℚ` -/

theorem G1a_rat (p : Params ℚ) (hC : p.C ≠ 0) (hG : p.G ≠ 0) (I : ℚ) (k : ℕ) (hb : ∀ i < k, ¬ Spike p I i) :
    run p I k = (I / p.G * (1 - decay p ^ k), 0) :=
  G1a p hC hG I k hb

theorem G1b_le_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (hI : 0 ≤ I) (k : ℕ) : free p I k ≤ free p I (k + 1) :=
  G1b_le h I hI k

theorem G1b_lt_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (hI : 0 < I) (k : ℕ) : free p I k < free p I (k + 1) :=
  G1b_lt h I hI k

theorem G2a_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) (hN : 1 ≤ N) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ I > p.θ * p.G / (1 - decay p ^ N) :=
  G2a h I N hN

theorem G2b_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ p.θ * p.G < I * (1 - decay p ^ N) :=
  G2b h I N

theorem G2c_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) : ¬ ∃ k, k ≤ 0 ∧ Spike p I k :=
  G2c h I

theorem G2d_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (hI : I ≤ p.θ * p.G) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p I k :=
  G2d h I hI N

theorem G2e_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) (hN : 1 ≤ N) (hI : I = p.θ * p.G / (1 - decay p ^ N)) :
    (¬ ∃ k, k ≤ N ∧ Spike p I k) ∧ Spike p I (N + 1) :=
  G2e h I N hN hI

theorem G3a_rat (p : Params ℚ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : p.θ * p.G < R p N :=
  G3a h N hN

theorem G3b_rat (p : Params ℚ) (h : Hyp p) : R p 1 = p.θ * p.C / p.dt :=
  G3b h

theorem G3c_rat (p : Params ℚ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : R p (N + 1) < R p N :=
  G3c h N hN

theorem G3d_rat (p : Params ℚ) (h : Hyp p) (ε : ℚ) (hε : 0 < ε) :
    ∃ N₀ : ℕ, 1 ≤ N₀ ∧ ∀ N, N₀ ≤ N → R p N < p.θ * p.G + ε :=
  G3d h ε hε

theorem G4a_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) : 1 ≤ K₀ :=
  G4a h I K₀ hK

theorem G4b_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (k : ℕ) :
    Spike p I k ↔ ∃ m : ℕ, k = K₀ + m * (p.n + K₀) :=
  G4b h I K₀ hK k

theorem G5a_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N : ℕ) :
    count p I N = if N < K₀ then 0 else 1 + (N - K₀) / (p.n + K₀) :=
  G5a h I K₀ hK N

theorem G5b_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (hI : I ≤ p.θ * p.G) (N : ℕ) : count p I N = 0 :=
  G5b h I hI N

theorem G5c_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) (hN : 1 ≤ N) : 1 ≤ count p I N ↔ I > R p N :=
  G5c h I N hN

open Classical in
theorem G5d_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) :
    ((Finset.Iic N).filter (Spike p I)).card = count p I N :=
  G5d h I N

open Classical in
theorem G6a_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) :
    sdk p I N = ((List.range' 1 N).filter (fun k => decide (Spike p I k))).map (· - 1) :=
  G6a h I N

theorem G6b_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (N : ℕ) : (sdk p I N).length = count p I N :=
  G6b h I N

theorem G6c_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N m : ℕ)
    (hm : K₀ + m * (p.n + K₀) ≤ N) : (sdk p I N)[m]? = some (K₀ - 1 + m * (p.n + K₀)) :=
  G6c h I K₀ hK N m hm

theorem G7b_rat (p : Params ℚ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) (L U : ℚ) :
    ((¬ ∃ k, k ≤ N ∧ Spike p L k) ∧ (∃ k, k ≤ N ∧ Spike p U k)) ↔ (L ≤ R p N ∧ R p N < U) :=
  G7b h N hN L U

theorem G7c_rat (p : Params ℚ) (h : Hyp p) (L U : ℚ) :
    ((¬ ∃ k, Spike p L k) ∧ (∃ k, Spike p U k)) ↔ (L ≤ p.θ * p.G ∧ p.θ * p.G < U) :=
  G7c h L U

theorem G8b_rat (p : Params ℚ) (h : Hyp p) (U : ℚ) (hU : p.θ * p.G = U) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p U k :=
  G8b h U hU N

theorem G8c_rat (p : Params ℚ) (h : Hyp p) (L : ℚ) (hL : p.θ * p.G = L) : ¬ ∃ k, Spike p L k :=
  G8c h L hL

theorem G8d_rat : ¬ OldReading ℚ :=
  G8d


/-! ## Over `ℝ` -/

theorem G1a_real (p : Params ℝ) (hC : p.C ≠ 0) (hG : p.G ≠ 0) (I : ℝ) (k : ℕ) (hb : ∀ i < k, ¬ Spike p I i) :
    run p I k = (I / p.G * (1 - decay p ^ k), 0) :=
  G1a p hC hG I k hb

theorem G1b_le_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (hI : 0 ≤ I) (k : ℕ) : free p I k ≤ free p I (k + 1) :=
  G1b_le h I hI k

theorem G1b_lt_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (hI : 0 < I) (k : ℕ) : free p I k < free p I (k + 1) :=
  G1b_lt h I hI k

theorem G2a_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) (hN : 1 ≤ N) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ I > p.θ * p.G / (1 - decay p ^ N) :=
  G2a h I N hN

theorem G2b_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ p.θ * p.G < I * (1 - decay p ^ N) :=
  G2b h I N

theorem G2c_real (p : Params ℝ) (h : Hyp p) (I : ℝ) : ¬ ∃ k, k ≤ 0 ∧ Spike p I k :=
  G2c h I

theorem G2d_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (hI : I ≤ p.θ * p.G) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p I k :=
  G2d h I hI N

theorem G2e_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) (hN : 1 ≤ N) (hI : I = p.θ * p.G / (1 - decay p ^ N)) :
    (¬ ∃ k, k ≤ N ∧ Spike p I k) ∧ Spike p I (N + 1) :=
  G2e h I N hN hI

theorem G3a_real (p : Params ℝ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : p.θ * p.G < R p N :=
  G3a h N hN

theorem G3b_real (p : Params ℝ) (h : Hyp p) : R p 1 = p.θ * p.C / p.dt :=
  G3b h

theorem G3c_real (p : Params ℝ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : R p (N + 1) < R p N :=
  G3c h N hN

theorem G3d_real (p : Params ℝ) (h : Hyp p) (ε : ℝ) (hε : 0 < ε) :
    ∃ N₀ : ℕ, 1 ≤ N₀ ∧ ∀ N, N₀ ≤ N → R p N < p.θ * p.G + ε :=
  G3d h ε hε

theorem G4a_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) : 1 ≤ K₀ :=
  G4a h I K₀ hK

theorem G4b_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (k : ℕ) :
    Spike p I k ↔ ∃ m : ℕ, k = K₀ + m * (p.n + K₀) :=
  G4b h I K₀ hK k

theorem G5a_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N : ℕ) :
    count p I N = if N < K₀ then 0 else 1 + (N - K₀) / (p.n + K₀) :=
  G5a h I K₀ hK N

theorem G5b_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (hI : I ≤ p.θ * p.G) (N : ℕ) : count p I N = 0 :=
  G5b h I hI N

theorem G5c_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) (hN : 1 ≤ N) : 1 ≤ count p I N ↔ I > R p N :=
  G5c h I N hN

open Classical in
theorem G5d_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) :
    ((Finset.Iic N).filter (Spike p I)).card = count p I N :=
  G5d h I N

open Classical in
theorem G6a_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) :
    sdk p I N = ((List.range' 1 N).filter (fun k => decide (Spike p I k))).map (· - 1) :=
  G6a h I N

theorem G6b_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (N : ℕ) : (sdk p I N).length = count p I N :=
  G6b h I N

theorem G6c_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N m : ℕ)
    (hm : K₀ + m * (p.n + K₀) ≤ N) : (sdk p I N)[m]? = some (K₀ - 1 + m * (p.n + K₀)) :=
  G6c h I K₀ hK N m hm

theorem G7b_real (p : Params ℝ) (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) (L U : ℝ) :
    ((¬ ∃ k, k ≤ N ∧ Spike p L k) ∧ (∃ k, k ≤ N ∧ Spike p U k)) ↔ (L ≤ R p N ∧ R p N < U) :=
  G7b h N hN L U

theorem G7c_real (p : Params ℝ) (h : Hyp p) (L U : ℝ) :
    ((¬ ∃ k, Spike p L k) ∧ (∃ k, Spike p U k)) ↔ (L ≤ p.θ * p.G ∧ p.θ * p.G < U) :=
  G7c h L U

theorem G8b_real (p : Params ℝ) (h : Hyp p) (U : ℝ) (hU : p.θ * p.G = U) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p U k :=
  G8b h U hU N

theorem G8c_real (p : Params ℝ) (h : Hyp p) (L : ℝ) (hL : p.θ * p.G = L) : ¬ ∃ k, Spike p L k :=
  G8c h L hL

theorem G8d_real : ¬ OldReading ℝ :=
  G8d


end Neuron.Window
