import Neuron.ParityLB.Points
set_option linter.unreachableTactic false
set_option linter.unusedTactic false
open Neuron.Gate Neuron.TwoGate Neuron.ParityLB
-- A: nested by with ball_tac at the wrong radius
theorem tA : True := by
  fail_if_success
    have _h : InBallL (1/5) ![true, false, false] ![3/4, -1/4, -1/4] := by ball_tac
  trivial
-- B: same, with `done` appended
theorem tB : True := by
  fail_if_success
    have _h : InBallL (1/5) ![true, false, false] ![3/4, -1/4, -1/4] := by ball_tac; done
  trivial
-- C: norm_num on a false numeric goal, nested
theorem tC : True := by
  fail_if_success
    have _h : (1:ℝ)/4 < 1/4 := by norm_num
  trivial
