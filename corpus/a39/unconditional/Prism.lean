import Grid
open Finset
namespace A39.Prism
open Fibres

abbrev V := Fin 16
abbrev S := Fin 7
abbrev E := Fin 6
abbrev C := Fin 2 × Fin 3
abbrev Z := Fin 37
abbrev Table := Z → Finset (Board 2 3 16)

def count {α : Type} [Fintype α] (p : α → Prop) [DecidablePred p] :=
  #(univ.filter p)

def common {α : Type} [Fintype α] (P : α → Finset V) (x y : V) : Prop :=
  ∃ a, x ∈ P a ∧ y ∈ P a

def separated {α : Type} (P : α → Finset V) : Prop :=
  ∀ x y, x ≠ y → ∀ a b, x ∈ P a → y ∈ P a → x ∈ P b → y ∈ P b → a = b

structure Layout (L : S → Finset V) (B : E → Finset V) : Prop where
  fours : ∀ i, #(L i) = 4
  twos : ∀ i, #(B i) = 2
  linear : separated L
  simple : separated B
  apart : ∀ x y, x ≠ y → common L x y → ¬ common B x y
  degrees : ∀ x, count (fun i => x ∈ L i) = 1 + count (fun i => x ∈ B i) ∧
    count (fun i => x ∈ B i) ≤ 3

def free (L : S → Finset V) (B : E → Finset V) (x y : V) : Prop :=
  x ≠ y ∧ ¬ common L x y ∧ ¬ common B x y

/-- The four triples at one junction. -/
structure Row (B : E → Finset V) (J : Finset E) (T : Fin 4 → Finset V) : Prop where
  size : #J = 2
  triples : ∀ i, #(T i) = 3
  disjoint : ∀ a ∈ J, ∀ b ∈ J, ∀ x, x ∈ B a → x ∈ B b → a = b
  partition : ∀ x, (∃ i, x ∈ T i) ↔ ¬ ∃ e ∈ J, x ∈ B e
  unique : ∀ x i j, x ∈ T i → x ∈ T j → i = j

/-- Keep only the prohibition on repeated junctions. There is no cycle predicate. -/
structure Completion (L : S → Finset V) (B : E → Finset V)
    (J : C → Finset E) (T : C → Fin 4 → Finset V) : Prop where
  rows : ∀ c, Row B (J c) (T c)
  distinct : Function.Injective J
  exactCover : ∀ x y, free L B x y ↔ x ≠ y ∧ ∃ c, common (T c) x y
  once : ∀ x y, x ≠ y → ∀ a b, common (T a) x y → common (T b) x y → a = b

theorem number {n : ℕ} (p : Z → Prop) [DecidablePred p] (h : count p = n) :
    ∃ f : Fin n → Z, Function.Injective f ∧ ∀ z, p z ↔ ∃ i, f i = z := by
  let A := univ.filter p
  let e := (Fintype.equivFinOfCardEq ((Fintype.card_coe A).trans h)).symm
  refine ⟨fun i => (e i).val, fun _ _ eq => e.injective (Subtype.ext eq), fun z => ⟨?_,?_⟩⟩
  · intro hz
    obtain ⟨i,hi⟩ := e.surjective ⟨z, mem_filter.mpr ⟨mem_univ _,hz⟩⟩
    exact ⟨i,congrArg Subtype.val hi⟩
  · rintro ⟨i,rfl⟩
    exact (mem_filter.mp (e i).property).2

theorem recount {n : ℕ} {p : Z → Prop} (q : Z → Prop) [DecidablePred q]
    [DecidablePred fun z => q z ∧ p z]
    {f : Fin n → Z} (hf : Function.Injective f) (hf' : ∀ z, p z ↔ ∃ i, f i = z) :
    count (fun i => q (f i)) = count (fun z => q z ∧ p z) := by
  apply card_bij (fun i _ => f i)
  · intro i hi
    exact mem_filter.mpr ⟨mem_univ _, (mem_filter.mp hi).2, (hf' _).mpr ⟨i,rfl⟩⟩
  · exact fun _ _ _ _ => @hf _ _
  · intro z hz
    obtain ⟨_,a,b⟩ := mem_filter.mp hz
    obtain ⟨i,rfl⟩ := (hf' _).mp b
    exact ⟨i,mem_filter.mpr ⟨mem_univ _,a⟩,rfl⟩

def points (Q : Table) (z : Z) := univ.filter fun x : V => Sum.inr x ∈ Q z
@[simp] theorem mem_points {Q : Table} {z : Z} {x : V} :
    x ∈ points Q z ↔ Sum.inr x ∈ Q z := by simp [points]

variable {Q : Table}
theorem size (h : isCover Q) (z : Z) : #(points Q z) + occ (Q z) = 4 := by
  have eq : #(points Q z) = #((Q z).filter (fun x => ¬ inside x = true)) := by
    apply card_bij (fun x _ => Sum.inr x)
    · exact fun _ hx => mem_filter.mpr ⟨mem_points.mp hx,by simp [inside]⟩
    · exact fun _ _ _ _ => Sum.inr.inj
    · intro b hb
      rcases b with a|x
      · exact False.elim ((mem_filter.mp hb).2 rfl)
      · exact ⟨x,mem_points.mpr (mem_filter.mp hb).1,rfl⟩
  rw [eq,occ,add_comm,card_filter_add_card_filter_not,h.1]

theorem many (Q : Table) (x : Board 2 3 16) (k : ℕ) :
    count (fun z => x ∈ Q z ∧ occ (Q z) = k) = mult Q x k := by
  simp [count,mult]

theorem order (Q : Table) (k : ℕ) :
    count (fun z => occ (Q z) = k) = num Q k := by simp [count,num]

set_option maxHeartbeats 1000000 in
theorem junction (h : isCover Q) (c : C) :
    mult Q (Sum.inl c) 1 = 4 ∧ mult Q (Sum.inl c) 2 = 2 := by
  have d : ∀ j : C, degree (k := 16) (Sum.inl j) false = 18 ∧
      degree (k := 16) (Sum.inl j) true = 2 := by decide +kernel
  let x : Board 2 3 16 := Sum.inl c
  have zero : mult Q x 0 = 0 := by
    apply sum_eq_zero
    intro z _
    split
    next e =>
      have hp : 0 < occ (Q z) := card_pos.mpr ⟨x,mem_filter.mpr ⟨e.1,rfl⟩⟩
      omega
    next => rfl
  have none : mult Q x 3 = 0 := by
    apply sum_eq_zero
    intro z _
    have := occ_bound h z
    split <;> omega
  obtain ⟨u,v⟩ := localEq h x (by decide)
  rw [show inside x = true from rfl,ite_eq_left rfl] at v
  obtain ⟨dd,de⟩ := d c
  unfold x at *
  omega
end A39.Prism
