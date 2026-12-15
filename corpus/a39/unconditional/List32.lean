import Input32
import Batch
open Finset
namespace A39.Prism
set_option maxRecDepth 8192
set_option maxHeartbeats 50000000
theorem nd32 : block12_32.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len32 : sizeSum pairs32 = 34 := by decide +kernel
theorem bond32 : table block12_32 = pairs32 := by decide +kernel
theorem nd33 : block12_33.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len33 : sizeSum pairs33 = 99 := by decide +kernel
theorem bond33 : table block12_33 = pairs33 := by decide +kernel
theorem nd34 : block12_34.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len34 : sizeSum pairs34 = 3 := by decide +kernel
theorem bond34 : table block12_34 = pairs34 := by decide +kernel
theorem nd35 : block12_35.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len35 : sizeSum pairs35 = 49 := by decide +kernel
theorem bond35 : table block12_35 = pairs35 := by decide +kernel
theorem nd36 : block12_36.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len36 : sizeSum pairs36 = 254 := by decide +kernel
theorem bond36 : table block12_36 = pairs36 := by decide +kernel
theorem nd37 : block12_37.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len37 : sizeSum pairs37 = 82 := by decide +kernel
theorem bond37 : table block12_37 = pairs37 := by decide +kernel
theorem nd38 : block12_38.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len38 : sizeSum pairs38 = 1 := by decide +kernel
theorem bond38 : table block12_38 = pairs38 := by decide +kernel
theorem nd39 : block12_39.all (fun l => decide l.Nodup) = true := by decide +kernel
theorem len39 : sizeSum pairs39 = 9 := by decide +kernel
theorem bond39 : table block12_39 = pairs39 := by decide +kernel
end A39.Prism
