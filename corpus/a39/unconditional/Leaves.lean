import Close
open Finset
namespace A39.Fibres.G

abbrev Witness := ℕ × Fin 3 × Fin 3 × Fin 5 × Fin 5 × Fin 5 × Fin 5
def action (w : Witness) : Equiv.Perm (Fin 15) :=
  let (a,b,c,d,f,g) := w.2
  permute ((Equiv.swap 0 a).trans (Equiv.swap 1 b))
    ((Equiv.swap 0 c).trans (swapCols d f g))

def fastRead (A : ℕ → List ℕ) (t : State) :=
  t.1 ||| unionBits (outer.map (fun j => (A j).getD (projectBits t.2 j).log2 0))
def confirm (A : ℕ → List ℕ) (t : State) (w : Witness) :=
  singleton t.2 && match targets[w.1]? with
  | none => false
  | some d => pack (d.map (move (action w))) == fastRead A t
def batch (A : ℕ → List ℕ) : List State → List Witness → Bool
  | [],_ => true
  | _::_,[] => false
  | t::ts,w::ws => confirm A t w && batch A ts ws

def Covered (ts : List State) := ∀ t ∈ ts, Hit t

theorem batch_ok {A : ℕ → List ℕ} (a : outer.all (fun j => stars j == A j) = true)
    {ts : List State} (ws : List Witness) (b : batch A ts ws = true) : Covered ts := by
  induction ts generalizing ws with
  | nil => simp [Covered]
  | cons t ts ih =>
    cases ws with
    | nil => contradiction
    | cons w ws =>
      obtain ⟨ok,rest⟩ := (Bool.and_eq_true _ _).mp b
      intro v hv
      rcases List.mem_cons.mp hv with rfl|m
      · obtain ⟨one,eq⟩ := (Bool.and_eq_true _ _).mp ok
        split at eq
        next => contradiction
        next d hd =>
          refine ⟨one,d,List.mem_iff_getElem?.mpr ⟨_,hd⟩,action w,?_⟩
          rw [beq_iff_eq.mp eq]
          unfold fastRead readout
          congr 2
          apply List.map_congr_left
          intro j hj
          rw [← beq_iff_eq.mp (List.all_eq_true.mp a j hj)]
          rfl
      · exact ih ws rest v m

theorem step {L : List State} {t : State} {R : List (List State)} {cs : List State}
    (e : descend L t = cs) (a : ∀ c ∈ cs, Covered (walk R c)) : Covered (walk (L::R) t) := by
  intro x hx
  obtain ⟨c,hc,xc⟩ := List.mem_flatMap.mp hx
  exact a c (e ▸ hc) _ xc
end A39.Fibres.G
