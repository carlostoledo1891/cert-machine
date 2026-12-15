import Tiles
open A39.Prism Columns
namespace Data21.Kind5
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000
def ss : List Sector := [
  ⟨9,34,[2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],120⟩,
  ⟨9,66,[2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15],121⟩,
  ⟨9,132,[1, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15],122⟩,
  ⟨9,260,[1, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15],123⟩,
  ⟨17,34,[2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],124⟩,
  ⟨17,66,[2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15],125⟩,
  ⟨17,132,[1, 3, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15],126⟩,
  ⟨17,260,[1, 3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15],127⟩,
  ⟨34,132,[0, 3, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15],128⟩,
  ⟨34,260,[0, 3, 4, 6, 7, 9, 10, 11, 12, 13, 14, 15],129⟩,
  ⟨66,132,[0, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],130⟩,
  ⟨66,260,[0, 3, 4, 5, 7, 9, 10, 11, 12, 13, 14, 15],131⟩]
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
end Data21.Kind5
