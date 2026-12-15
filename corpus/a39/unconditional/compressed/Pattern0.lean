import Tiles
open A39.Prism Columns
namespace Data21.Kind0
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000
def ss : List Sector := [
  ⟨3,24,[2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],120⟩,
  ⟨3,96,[2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15],121⟩,
  ⟨3,384,[2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15],122⟩,
  ⟨3,1536,[2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15],123⟩,
  ⟨5,24,[1, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],124⟩,
  ⟨5,96,[1, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15],125⟩,
  ⟨5,384,[1, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15],126⟩,
  ⟨5,1536,[1, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14, 15],127⟩,
  ⟨24,96,[0, 1, 2, 7, 8, 9, 10, 11, 12, 13, 14, 15],128⟩,
  ⟨24,384,[0, 1, 2, 5, 6, 9, 10, 11, 12, 13, 14, 15],129⟩,
  ⟨24,1536,[0, 1, 2, 5, 6, 7, 8, 11, 12, 13, 14, 15],130⟩,
  ⟨96,384,[0, 1, 2, 3, 4, 9, 10, 11, 12, 13, 14, 15],131⟩,
  ⟨96,1536,[0, 1, 2, 3, 4, 7, 8, 11, 12, 13, 14, 15],132⟩,
  ⟨384,1536,[0, 1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15],133⟩]
theorem right : Correct bonds ss m := by
  constructor
  · decide +kernel
  · decide +kernel
  · decide +kernel
  · decide +kernel
  · exact fun k hk =>
      (show ∀ i : Fin 135, m i.val = insertColumn 15400 (block i.val) ss by decide +kernel) ⟨k,hk⟩
  · intro k hk
    obtain ⟨i,rfl⟩ := Nat.exists_eq_add_of_le hk
    rw [Nat.add_comm]
    rfl
end Data21.Kind0
