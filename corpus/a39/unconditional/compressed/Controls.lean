import BatchX1Y0
import Routes0
open Packed A39.Prism
namespace Data21
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000

/-- Remove a child of the actual 144-way pivot on the first matching. -/
def damage : List Packed.Hint → List Packed.Hint
  | (xs,.split e (_::cs))::ts => (xs,.split e cs)::ts
  | ts => ts

theorem missing_child : scan Kind1.m part1_0 (damage t1_0) = false := by decide +kernel

/-- Replacing the first nonempty input's point order by a constant must fail. -/
def collapse : List (List Route) → List (List Route)
  | r::((h,i,j,_)::qs)::rs => r::((h,i,j,0)::qs)::rs
  | rs => rs

theorem wrong_order : runMap shelf (pairs0.take 2) (collapse route0_0) = false := by decide +kernel

#print axioms missing_child
#print axioms wrong_order
end Data21
