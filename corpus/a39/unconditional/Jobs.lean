import Inputs
import List0
import List8
import List16
import List24
import List32
import List40
import Slots
open Finset
namespace A39.Prism
set_option maxRecDepth 8192
set_option maxHeartbeats 50000000
theorem splitTable : table (flatten atlas 12) = jobs := tables bond0 (tables bond1 (tables bond2 (tables bond3 (tables bond4 (tables bond5 (tables bond6 (tables bond7 (tables bond8 (tables bond9 (tables bond10 (tables bond11 (tables bond12 (tables bond13 (tables bond14 (tables bond15 (tables bond16 (tables bond17 (tables bond18 (tables bond19 (tables bond20 (tables bond21 (tables bond22 (tables bond23 (tables bond24 (tables bond25 (tables bond26 (tables bond27 (tables bond28 (tables bond29 (tables bond30 (tables bond31 (tables bond32 (tables bond33 (tables bond34 (tables bond35 (tables bond36 (tables bond37 (tables bond38 (tables bond39 (tables bond40 (tables bond41 (tables bond42 (tables bond43 (tables bond44 (tables bond45 (tables bond46 (tables bond47 (show table ([] : List (List Entry)).flatten = [] from rfl))))))))))))))))))))))))))))))))))))))))))))))))
theorem distinct_entries : ∀ l ∈ flatten atlas 12, l.Nodup := fresh nd0 (fresh nd1 (fresh nd2 (fresh nd3 (fresh nd4 (fresh nd5 (fresh nd6 (fresh nd7 (fresh nd8 (fresh nd9 (fresh nd10 (fresh nd11 (fresh nd12 (fresh nd13 (fresh nd14 (fresh nd15 (fresh nd16 (fresh nd17 (fresh nd18 (fresh nd19 (fresh nd20 (fresh nd21 (fresh nd22 (fresh nd23 (fresh nd24 (fresh nd25 (fresh nd26 (fresh nd27 (fresh nd28 (fresh nd29 (fresh nd30 (fresh nd31 (fresh nd32 (fresh nd33 (fresh nd34 (fresh nd35 (fresh nd36 (fresh nd37 (fresh nd38 (fresh nd39 (fresh nd40 (fresh nd41 (fresh nd42 (fresh nd43 (fresh nd44 (fresh nd45 (fresh nd46 (fresh nd47 (show ∀ l ∈ ([] : List (List Entry)).flatten, l.Nodup by simp))))))))))))))))))))))))))))))))))))))))))))))))
theorem pair_count : sizeSum jobs = 17298 := plus len0 (plus len1 (plus len2 (plus len3 (plus len4 (plus len5 (plus len6 (plus len7 (plus len8 (plus len9 (plus len10 (plus len11 (plus len12 (plus len13 (plus len14 (plus len15 (plus len16 (plus len17 (plus len18 (plus len19 (plus len20 (plus len21 (plus len22 (plus len23 (plus len24 (plus len25 (plus len26 (plus len27 (plus len28 (plus len29 (plus len30 (plus len31 (plus len32 (plus len33 (plus len34 (plus len35 (plus len36 (plus len37 (plus len38 (plus len39 (plus len40 (plus len41 (plus len42 (plus len43 (plus len44 (plus len45 (plus len46 (plus len47 (show sizeSum [] = 0 from rfl))))))))))))))))))))))))))))))))))))))))))))))))
def Remaining (s : Entry) (ls : Links) := ∃ L B J T p f, Layout L B ∧ Completion L B J T ∧
    (∀ i, labels p L (f i) = s.getD i.val 0) ∧ describes B f univ ls
theorem last_step (h : ∀ t ∈ jobs, ∀ ls ∈ t.2, ¬ Remaining t.1 ls) : Optimal 21 := by
  apply restricted
  rintro l m L B J T hb ⟨p,n⟩ c
  obtain ⟨f,hf,ls,hls,d⟩ := pair_coverage hb n (distinct_entries l m)
  have mem : prepare l ∈ jobs := by
    rw [← splitTable]
    exact List.mem_map.mpr ⟨l,m,rfl⟩
  exact h (prepare l) mem ls hls ⟨L,B,J,T,p,f,hb,c,hf,d⟩
#print axioms pair_count
#print axioms last_step
end A39.Prism
