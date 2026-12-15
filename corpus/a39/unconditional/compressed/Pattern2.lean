import Tiles
open A39.Prism Columns
namespace Data21.Kind2
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000
def ss : List Sector := [
  ⟨5,18,[3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],120⟩,
  ⟨5,34,[3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],121⟩,
  ⟨5,192,[1, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],122⟩,
  ⟨5,768,[1, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15],123⟩,
  ⟨9,18,[2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],124⟩,
  ⟨9,34,[2, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],125⟩,
  ⟨9,192,[1, 2, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],126⟩,
  ⟨9,768,[1, 2, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15],127⟩,
  ⟨18,192,[0, 2, 3, 5, 8, 9, 10, 11, 12, 13, 14, 15],128⟩,
  ⟨18,768,[0, 2, 3, 5, 6, 7, 10, 11, 12, 13, 14, 15],129⟩,
  ⟨34,192,[0, 2, 3, 4, 8, 9, 10, 11, 12, 13, 14, 15],130⟩,
  ⟨34,768,[0, 2, 3, 4, 6, 7, 10, 11, 12, 13, 14, 15],131⟩,
  ⟨192,768,[0, 1, 2, 3, 4, 5, 10, 11, 12, 13, 14, 15],132⟩]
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
end Data21.Kind2
