import W11
open Packing
namespace Designs

-- The first two columns of A94 are triples. Each remaining column is a 4-subset.
def block (c : Fin 92) : Fin 94 := ⟨c.val+2, by omega⟩
def prism (i j : Fin 34) : Bool :=
  decide (i.val < 6 ∧ j.val < 6 ∧ (i.val / 3 = j.val / 3 ∨ i.val % 3 = j.val % 3))

def common (i j : Fin 34) : ℕ := (A94.masks i &&& A94.masks j) >>> 2
set_option maxRecDepth 16384
set_option maxHeartbeats 15000000

theorem fours : ∀ c, size A94.witness (block c) = 4 := by decide +kernel

theorem prismLeave : ∀ i j, i ≠ j → (common i j = 0 ↔ prism i j = true) := by
  decide +kernel

theorem atMostOne (i j : Fin 34) (h : i ≠ j) : meet (A94.witness i) (A94.witness j) ≤ 1 := by
  simpa [cap,h] using capacity A94.checked i j

-- A second construction for length 97 has every word pair at distance 20.
def alternative : Fin 38 → ℕ := fun i => ((#[4760450083668361346,9520900167336722690,19041800334673445378,38083600669342827522,76167201334524905474,43672592821079250896420868,87345185642154241181220872,24783569651958125257031696,49567139303916250514063392,99134278468220912579641408,469067941025477378730655872,938135881911343169012826368,1876271763822686204881539584,3752543523177801579411547136,2708069394124754460314978304,1393287380652437513145745412,2786574618342608455042338824,776131584454364080082264080,1547578581357721472112541728,3095152587922776324814438464,84189594090069581822930468868,14874623304284438727887978504,29749246608564514593636941840,59498493212661458356922224672,118847079480728436124931858496,2475110334312346185433216,265633117481664876908800,384872869631508613177856,618777585759517648372736,1237555167156173157730304,49518850637349930206639685636,99037696699907330133310570504,44565997547515530398932140048,89131995095031060660559544352,24759425318674967233623621696,4093,4190209,4290772993] : Array Nat)[i.val]!)
theorem alternateGood : Good 11 (decode 97 alternative) := by
  apply checkedMasks alternative
  · decide +kernel
  · decide +kernel

theorem alternateIntersects : ∀ i j, i ≠ j → (alternative i &&& alternative j) ≠ 0 := by
  decide +kernel

#print axioms fours
#print axioms prismLeave
#print axioms atMostOne
#print axioms alternateGood
#print axioms alternateIntersects

theorem alternateDistance (i j : Fin 38) (h : i ≠ j) :
    dist (decode 97 alternative i) (decode 97 alternative j) = 20 := by
  let z := alternative i &&& alternative j
  have hz : z ≠ 0 := alternateIntersects i j h
  have hbound : ∀ a b, (alternative a &&& alternative b).log2 < 97 := by decide +kernel
  let c : Fin 97 := ⟨z.log2, hbound i j⟩
  have hc : (decode 97 alternative i c && decode 97 alternative j c) = true := by
    exact (Nat.testBit_and (alternative i) (alternative j) c.val).symm.trans (Nat.testBit_log2 hz)
  have atLeast : 1 ≤ meet (decode 97 alternative i) (decode 97 alternative j) := by
    unfold meet
    have hle := Finset.single_le_sum (f := fun k =>
      if decode 97 alternative i k && decode 97 alternative j k then (1 : ℕ) else 0)
      (s := Finset.univ) (fun _ _ => Nat.zero_le _) (Finset.mem_univ c)
    simpa only [hc, ite_true] using hle
  have he := hamming (decode 97 alternative i) (decode 97 alternative j)
  rw [alternateGood.1, alternateGood.1] at he
  have hd := alternateGood.2 i j h
  omega

#print axioms alternateDistance
end Designs
