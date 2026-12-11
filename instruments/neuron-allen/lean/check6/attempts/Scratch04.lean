import Neuron.ParityLB.Items
set_option linter.unreachableTactic false
set_option linter.unusedTactic false
open Neuron.Gate Neuron.TwoGate Neuron.ParityLB
-- D: by-block as an argument
theorem tD : True := by
  fail_if_success
    have _h := P1 (1/4) (by norm_num) (by norm_num)
  trivial
-- E: argument by-block inside exact
theorem tE : True := by
  fail_if_success
    have _h : ComputesPar (fun y => G (G (y 0 + y 1 - 1 / 2) + y 2 - 1 / 2)) (1/4) := by
      exact P1 (1/4) (by norm_num) (by norm_num)
  trivial
