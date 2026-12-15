import Covered0
import Covered1
import Covered2
import Covered3
import Covered4
import Covered5
import Covered6
import AllRoutes
namespace Data21
set_option maxRecDepth 65536
set_option maxHeartbeats 200000000

theorem certified : Certified shelf :=
  extend (P := Ready) closed0 (extend (P := Ready) closed1 (extend (P := Ready) closed2 (extend (P := Ready) closed3 (extend (P := Ready) closed4 (extend (P := Ready) closed5 (extend (P := Ready) closed6 (show ∀ a ∈ ([] : Store), Ready a by simp)))))))

end Data21

/-- A(39, 12, 7) = 21. -/
theorem A39.optimum_21 : A39.Optimal 21 :=
  Data21.exhausted Data21.certified Data21.allMapped

#check A39.optimum_21
#print axioms A39.optimum_21
