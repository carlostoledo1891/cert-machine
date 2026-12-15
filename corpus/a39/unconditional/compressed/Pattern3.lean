import Tiles
open A39.Prism Columns
namespace Data21.Kind3
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000
def ss : List Sector := [
  ⟨3,48,[2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],120⟩,
  ⟨3,192,[2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],121⟩,
  ⟨3,768,[2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15],122⟩,
  ⟨5,10,[4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],123⟩,
  ⟨5,48,[1, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],124⟩,
  ⟨5,192,[1, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],125⟩,
  ⟨5,768,[1, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15],126⟩,
  ⟨10,48,[0, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],127⟩,
  ⟨10,192,[0, 2, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15],128⟩,
  ⟨10,768,[0, 2, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15],129⟩,
  ⟨48,192,[0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15],130⟩,
  ⟨48,768,[0, 1, 2, 3, 6, 7, 10, 11, 12, 13, 14, 15],131⟩,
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
end Data21.Kind3
