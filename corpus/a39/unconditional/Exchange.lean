import Stages
open Finset
namespace A39.Prism
open Fibres.G (pack bit)
def code (l : Entry) := pack (l.map Fin.val)
@[simp] theorem coded (l : Entry) (x : Mask) :
    (code l).testBit x.val = true ↔ x ∈ l.toFinset := by
  simp [code,bit,← Fin.ext_iff]

abbrev Move := S × S
def stripe (i : S) : ℕ := (2^128-1) / (2^(2^i.val)+1) * 2^(2^i.val)
def delta (m : Move) := 2^m.2.val - 2^m.1.val
def down (m : Move) := stripe m.2 &&& (stripe m.1 ^^^ (2^128-1))
def up (m : Move) := stripe m.1 &&& (stripe m.2 ^^^ (2^128-1))
def fixed (m : Move) := (2^128-1) ^^^ (stripe m.1 ^^^ stripe m.2)
def slide (m : Move) (w : ℕ) :=
  (w &&& fixed m) ||| ((w >>> delta m) &&& up m) ||| ((w <<< delta m) &&& down m)
def exchange (m : Move) := Equiv.swap m.1 m.2

def select (m : Move) (x : Mask) :=
  let k := (asMask (exchange m) (unpack x)).val
  decide (m.1 ≤ m.2) == false ||
    ((fixed m).testBit k && k == x.val ||
     (up m).testBit k && delta m + k == x.val ||
     (down m).testBit k && decide (k ≥ delta m) && k - delta m == x.val)
set_option maxHeartbeats 20000000
set_option maxRecDepth 8192
theorem selected : ∀ m x, select m x = true := by decide +kernel
end A39.Prism
