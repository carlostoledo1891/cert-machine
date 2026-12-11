import Neuron.Gate.Circuits
open Neuron.Gate
example (l : List Bool) : xorList l = decide (l.count true % 2 = 1) := by
  induction l with
  | nil => simp [xorList]
  | cons a l ih =>
    simp only [xorList, List.foldr_cons] at ih ⊢
    rw [ih]
    cases a
    · simp
    · simp only [Bool.true_xor, List.count_cons_self]
      rcases Nat.mod_two_eq_zero_or_one (List.count true l) with h | h
      · simp [h, Nat.add_mod]
      · simp [h, Nat.add_mod]
