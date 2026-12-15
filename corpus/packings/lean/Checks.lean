import W9
import W10
import W11
open Packing

theorem sixIntervals :
    Optimal 89 11 26 ∧
    Optimal 92 11 29 ∧
    Optimal 94 11 34 ∧
    Optimal 95 11 35 ∧
    Optimal 96 11 36 ∧
    Optimal 97 11 38 :=
  ⟨A89.optimum,
   A92.optimum,
   A94.optimum,
   A95.optimum,
   A96.optimum,
   A97.optimum⟩

#print axioms sixIntervals

theorem tableFour :
    Optimal 86 11 24 ∧
    Optimal 87 11 24 ∧
    Optimal 88 11 25 ∧
    Optimal 89 11 26 ∧
    Optimal 90 11 27 ∧
    Optimal 91 11 28 ∧
    Optimal 92 11 29 ∧
    Optimal 93 11 31 ∧
    Optimal 94 11 34 ∧
    Optimal 95 11 35 ∧
    Optimal 96 11 36 ∧
    Optimal 97 11 38 ∧
    Optimal 98 11 40 ∧
    Optimal 99 11 45 :=
  ⟨A86.optimum,
   A87.optimum,
   A88.optimum,
   A89.optimum,
   A90.optimum,
   A91.optimum,
   A92.optimum,
   A93.optimum,
   A94.optimum,
   A95.optimum,
   A96.optimum,
   A97.optimum,
   A98.optimum,
   A99.optimum⟩

#print axioms tableFour

theorem allResults :
    Optimal 64 9 29 ∧
    Optimal 65 9 30 ∧
    Optimal 76 10 26 ∧
    Optimal 77 10 28 ∧
    Optimal 78 10 31 ∧
    Optimal 79 10 32 ∧
    Optimal 80 10 34 ∧
    Optimal 81 10 36 ∧
    Optimal 82 10 41 ∧
    Optimal 86 11 24 ∧
    Optimal 87 11 24 ∧
    Optimal 88 11 25 ∧
    Optimal 89 11 26 ∧
    Optimal 90 11 27 ∧
    Optimal 91 11 28 ∧
    Optimal 92 11 29 ∧
    Optimal 93 11 31 ∧
    Optimal 94 11 34 ∧
    Optimal 95 11 35 ∧
    Optimal 96 11 36 ∧
    Optimal 97 11 38 ∧
    Optimal 98 11 40 ∧
    Optimal 99 11 45 :=
  ⟨A64.optimum,
   A65.optimum,
   A76.optimum,
   A77.optimum,
   A78.optimum,
   A79.optimum,
   A80.optimum,
   A81.optimum,
   A82.optimum,
   A86.optimum,
   A87.optimum,
   A88.optimum,
   A89.optimum,
   A90.optimum,
   A91.optimum,
   A92.optimum,
   A93.optimum,
   A94.optimum,
   A95.optimum,
   A96.optimum,
   A97.optimum,
   A98.optimum,
   A99.optimum⟩

#print axioms allResults

def duplicate : Book 94 34 := fun i => A94.witness (if i = 1 then 0 else i)
def erased : Book 97 38 := fun i => if i = 0 then (fun _ => false) else A97.witness i

theorem reject_duplicate : ¬ Good 11 duplicate := by
  intro h
  have he := h.2 0 1 (by decide)
  have e : duplicate 0 = duplicate 1 := by simp [duplicate]
  rw [e] at he
  simp [dist] at he

theorem reject_erasure : ¬ Good 11 erased := by
  intro h
  have he := h.1 0
  simp [wt, erased] at he

#print axioms reject_duplicate
#print axioms reject_erasure
