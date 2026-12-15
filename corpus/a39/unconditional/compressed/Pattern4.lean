import Tiles
open A39.Prism Columns
namespace Data21.Kind4
set_option maxRecDepth 65536
set_option maxHeartbeats 50000000
def ss : List Sector := [
  ⟨3,36,[3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],120⟩,
  ⟨3,68,[3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15],121⟩,
  ⟨3,384,[2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15],122⟩,
  ⟨9,18,[2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],123⟩,
  ⟨9,36,[1, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],124⟩,
  ⟨9,68,[1, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15],125⟩,
  ⟨9,384,[1, 2, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15],126⟩,
  ⟨18,36,[0, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],127⟩,
  ⟨18,68,[0, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15],128⟩,
  ⟨18,384,[0, 2, 3, 5, 6, 9, 10, 11, 12, 13, 14, 15],129⟩,
  ⟨36,384,[0, 1, 3, 4, 6, 9, 10, 11, 12, 13, 14, 15],130⟩,
  ⟨68,384,[0, 1, 3, 4, 5, 9, 10, 11, 12, 13, 14, 15],131⟩]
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
end Data21.Kind4
