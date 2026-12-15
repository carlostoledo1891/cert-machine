import Lean
import Reject
open Lean Elab Term
namespace Packed
private def ls (a : Expr) (l : List Expr) : Expr :=
  l.foldr (fun x xs => mkApp3 (Lean.mkConst ``List.cons [.zero]) a x xs) (mkApp (Lean.mkConst ``List.nil [.zero]) a)
private def np := Lean.mkConst ``Nat
private def nl := mkApp (Lean.mkConst ``List [.zero]) np
private def tp := Lean.mkConst ``Tree
private def pr (a b : Expr) := mkApp2 (Lean.mkConst ``Prod [.zero,.zero]) a b
private def pair (a b x y : Expr) := mkApp4 (Lean.mkConst ``Prod.mk [.zero,.zero]) a b x y
private partial def parseTree (a : Array Nat) (i : Nat) : Expr × Nat := Id.run do
  let mut j := i+2
  let mut bs := #[]
  for _ in [:a[i+1]!] do
    let x := a[j]!
    let n := a[j+1]!
    let l := ls np ((a.extract (j+2) (j+2+n)).toList.map mkRawNatLit)
    let (t,k) := parseTree a (j+2+n)
    bs := bs.push (pair np (pr nl tp) (mkRawNatLit x) (pair nl tp l t))
    j := k
  return (mkApp2 (Lean.mkConst ``Tree.split) (mkRawNatLit a[i]!) (ls (pr np (pr nl tp)) bs.toList),j)
elab "hints% " s:str : term => do
  let a := ((s.getString.splitOn ",").map String.toNat!).toArray
  let mut ts := #[]
  let mut i := 0
  while i < a.size do
    let g := a[i]!
    let l := ls np (((List.range 120).filter fun k => !g.testBit k).map mkRawNatLit)
    let (t,k) := parseTree a (i+1)
    ts := ts.push (pair nl tp l t)
    i := k
  return ls (pr nl tp) ts.toList
end Packed
