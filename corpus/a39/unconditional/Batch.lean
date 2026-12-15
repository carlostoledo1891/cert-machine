import Bonds
import Atlas
open Finset
namespace A39.Prism
def prepare (l : Entry) := (expand l,bonds l)
abbrev Instance := Entry × List Links
def table (r : List Entry) := r.map prepare

theorem tables {a : List Entry} {b : List (List Entry)} {p q : List Instance}
    (head : table a = p) (tail : table b.flatten = q) :
    table (a::b).flatten = p ++ q := by
  rw [List.flatten_cons,table,List.map_append]
  exact congrArg₂ List.append head tail
theorem fresh {a : List Entry} {b : List (List Entry)}
    (head : a.all (fun l => decide l.Nodup) = true)
    (tail : ∀ l ∈ b.flatten, l.Nodup) : ∀ l ∈ (a::b).flatten, l.Nodup := by
  intro l hl
  exact (List.mem_append.mp hl).elim (fun m => of_decide_eq_true (List.all_eq_true.mp head l m)) (tail l)

def sizeSum (a : List Instance) := (a.map (fun t => t.2.length)).sum
theorem plus {a b : List Instance} {m n : ℕ}
    (h : sizeSum a = m) (k : sizeSum b = n) : sizeSum (a++b) = m+n := by
  simp [sizeSum,List.sum_append,← h,← k]
end A39.Prism
