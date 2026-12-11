import Neuron.Window.Instances
open Neuron.GLIF1 Neuron.Window

def toy (n : ℕ) : Params ℚ := ⟨1, 1/2, 1, 1, n⟩

theorem r1 : run (toy 2) (3/4) 1 = (3/4, 0) := by norm_num [run, next, step, toy]
theorem r2 : run (toy 2) (3/4) 2 = (9/8, 0) := by
  rw [run, r1]; norm_num [next, step, toy]
theorem r3 : run (toy 2) (3/4) 3 = (0, 2) := by
  rw [run, r2]; norm_num [next, step, toy]
theorem r6 : run (toy 2) (3/4) 6 = (9/8, 0) := by norm_num [run, next, step, toy]
theorem s1 : sdkLoop (toy 2) (3/4) 6 5 (3/4) [1] = [1, 5] := by
  rw [sdkLoop]; norm_num [step, toy]; rw [sdkLoop]; simp
