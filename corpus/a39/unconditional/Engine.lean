/- Final computation for the relaxed prism. All indexing below uses ordinary
   vertices numbered 0 to 15. The two directions of each edge are stored. -/
namespace Endgame
abbrev Vertex := Fin 16
abbrev Slots := List (Fin 128)
def allV : List Vertex := List.finRange 16
def point (x : Vertex) := 2^x.val
def arc (x y : Vertex) := 16*x.val + y.val
def clique (x y z : Vertex) :=
  (2^arc x y ||| 2^arc y x) ||| (2^arc x z ||| 2^arc z x) ||| (2^arc y z ||| 2^arc z y)
def blank (s : Slots) (bs : List Nat) (x y : Vertex) :=
  x != y && ((s.getD x.val 0).val &&& (s.getD y.val 0).val == 0) &&
    !(bs.contains (point x ||| point y))
def pack (s : List Nat) := s.foldr (fun i a => 2^i ||| a) 0
def start (s : Slots) (bs : List Nat) :=
  pack (allV.flatMap fun x => (allV.filter (blank s bs x)).map (arc x))

abbrev Tri := Nat × Nat
def tri (x y z : Vertex) := (point x ||| point y ||| point z,clique x y z)
def options (g : Nat) (x : Vertex) : List Tri :=
  (allV.filter (fun y => decide (y < x) && g.testBit (arc x y))).flatMap fun y =>
    (allV.filter (fun z => decide (z < y) && g.testBit (arc x z) && g.testBit (arc y z))).map
      (tri x y)
def menu (g : Nat) := (allV.reverse.map fun x => (point x,options g x))
abbrev Menu := List (Nat × List Tri)
def fill : Menu → Nat → Nat → List Nat
  | [],_,used => [used]
  | (x,opts)::r, todo,used =>
    if (todo &&& x) == 0 then fill r todo used
    else opts.flatMap fun t =>
      if (todo &&& t.1) == t.1 then fill r (todo ^^^ t.1) (used ||| t.2)
      else []
abbrev Pick := Nat × Nat × Nat
def rows (m : Menu) (bs : List Nat) : List Pick :=
  bs.flatMap fun a => bs.flatMap fun b =>
    if a < b ∧ a &&& b = 0 then
      (fill m (65535 ^^^ (a ||| b)) 0).map fun w => (w,a,b)
    else []

def compatible (r t : Pick) := r.2 != t.2 && (r.1 &&& t.1) == 0
def addMask : List Nat → Nat → List Nat
  | [],n => [n]
  | a::l,n => if n == 0 then a::l else (a ^^^ n)::addMask l (a &&& n)
def least : List Nat → Nat → Nat
  | [],s => s
  | a::l,s =>
    let z := s ^^^ (s &&& a)
    if z == 0 then least l s else least l z
def pivot (g : Nat) (l : List Pick) :=
  (least (l.foldl (fun a r => addMask a r.1) []).reverse g).log2
def rejects : Nat → Nat → List Pick → Bool
  | 0,_,_ => false
  | n+1,g,l =>
    let e := pivot g l
    g.testBit e && l.all fun r => !(r.1.testBit e) ||
      rejects n (g ^^^ r.1) (l.filter (compatible r))
def refute (s : Slots) (bs : List Nat) :=
  let g := start s bs
  rejects 6 g (rows (menu g) bs)
def verify (data : List (Slots × List (List Nat))) :=
  data.all (fun t => t.2.all (refute t.1))
end Endgame
