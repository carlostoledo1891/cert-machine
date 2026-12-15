import A39.Base
namespace A39

/-- Coordinate zero is the least significant bit. -/
def witness : Book 21 := fun i j =>
  ((#[1108378657,
    2216757313,
    4433514625,
    8661508130,
    2424455204,
    17263887624,
    2689074704,
    4848664642,
    8732576016,
    17315668036,
    4564716040,
    17221882370,
    8626126984,
    1359028368,
    1612976388,
    103079215135,
    171798692832,
    309237677056,
    206159446016,
    343629889536,
    413357047808] : Array Nat)[i.val]!).testBit j.val

set_option maxHeartbeats 6000000 in
set_option maxRecDepth 8192 in
theorem checked : Good witness := by
  unfold Good
  decide +kernel

theorem lower : Attains 21 := ⟨witness, checked⟩
end A39
