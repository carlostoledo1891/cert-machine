import BatchX6Y0
import BatchX6Y1
import BatchX6Y2
import Transport
import FastShelf
import Pattern6
namespace Data21
set_option maxRecDepth 65536
set_option maxHeartbeats 200000000

theorem closed6 : Ready (base6,lists6) :=
  ⟨Kind6.ss,Kind6.m,Kind6.right,
    extend (P := Packed.Book Kind6.m) b6_0 (extend (P := Packed.Book Kind6.m) b6_1 (extend (P := Packed.Book Kind6.m) b6_2 (extend (P := Packed.Book Kind6.m) b6_3 (
    extend (P := Packed.Book Kind6.m) b6_4 (extend (P := Packed.Book Kind6.m) b6_5 (extend (P := Packed.Book Kind6.m) b6_6 (extend (P := Packed.Book Kind6.m) b6_7 (
    extend (P := Packed.Book Kind6.m) b6_8 (extend (P := Packed.Book Kind6.m) b6_9 (
    show ∀ v ∈ ([] : List (List ℕ)), Packed.Book Kind6.m v by simp))))))))))⟩
end Data21
