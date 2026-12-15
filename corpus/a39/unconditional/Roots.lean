import Arrange
open Finset
namespace A39.Fibres.G
def roots : List ℕ := [pack [1, 8705, 16641, 2177, 4161], pack [1, 2561, 16641, 8321, 4161], pack [2049, 513, 16641, 8321, 4161], pack [2049, 8705, 16641, 129, 4161], pack [2049, 4609, 16641, 8321, 65]]
def hints : List (Fin 5 × Fin 5 × Fin 5) := [(1,2,3),(1,2,4),(1,3,3),(1,3,4),(1,4,3),(1,4,4),(2,2,3),(2,2,4),(2,3,3),(2,3,4),(2,4,3),(2,4,4),(3,2,3),(3,2,4),(3,3,3),(3,3,4),(3,4,3),(3,4,4),(4,2,3),(4,2,4),(4,3,3),(4,3,4),(4,4,3),(4,4,4)]
def test (s : ℕ) (r : Fin 5 × Fin 5 × Fin 5) :=
  let q := swapCols r.1 r.2.1 r.2.2
  q 0 == 0 && roots.contains (transport s q)
set_option maxRecDepth 4000
set_option maxHeartbeats 15000000
theorem normalize : (stars 0).all (fun s => hints.any (test s)) = true := by decide +kernel
end A39.Fibres.G
