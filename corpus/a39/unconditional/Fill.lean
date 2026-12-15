import Triples
open Finset Endgame
namespace A39.Prism
variable {f : Order} {T : T4} {B : E → Finset V} {J : Finset E} {g : ℕ}

theorem contains_all {u v : ℕ} (m : ∀ i, v.testBit i = true → u.testBit i = true) :
    u &&& v = v := by
  apply Nat.eq_of_testBit_eq
  intro i
  rw [Nat.testBit_and]
  cases e : v.testBit i with
  | false => exact Bool.and_false _
  | true => rw [m i e]; rfl

theorem exclusive {todo : ℕ} {I : Finset (Fin 4)} {i : Fin 4} (h : Row B J T)
    (m : i ∈ I) (a : ∀ v : V, todo.testBit v.val = true ↔ active f T I v)
    {t : ℕ} (b : ∀ v : V, t.testBit v.val = true ↔ f v ∈ T i) (v : V) :
    (todo ^^^ t).testBit v.val = true ↔ active f T (I.erase i) v := by
  rw [Nat.testBit_xor]
  by_cases hit : f v ∈ T i
  · rw [(b v).mpr hit,(a v).mpr ⟨i,m,hit⟩]
    constructor
    · intro bad; contradiction
    · rintro ⟨j,hj,k⟩
      exact False.elim ((mem_erase.mp hj).1 (h.unique _ _ _ k hit))
  have z := Bool.eq_false_iff.mpr (fun e => hit ((b v).mp e))
  rw [z,Bool.xor_false,a]
  constructor
  · rintro ⟨j,hj,k⟩
    exact ⟨j,mem_erase.mpr ⟨fun e => hit (e ▸ k),hj⟩,k⟩
  · rintro ⟨j,hj,k⟩; exact ⟨j,(mem_erase.mp hj).2,k⟩

theorem fill_ok (h : Row B J T) (fit : fits f T g) (r : List V) (desc : r.Pairwise (· > ·))
    (todo used : ℕ) (I : Finset (Fin 4))
    (a : ∀ v : V, todo.testBit v.val = true ↔ active f T I v)
    (pending : ∀ v, active f T I v → v ∈ r) :
    ∃ w ∈ fill (r.map fun x => (point x,options g x)) todo used,
        ∀ k, w.testBit k = true ↔ used.testBit k = true ∨ relation f T I k := by
  induction r generalizing todo used I with
  | nil =>
    refine ⟨used,by simp [fill],fun k => ?_⟩
    constructor
    · exact Or.inl
    · rintro (eq|⟨i,hi,x,y,_,_,m,_⟩)
      · exact eq
      · exact False.elim (List.not_mem_nil (pending x ⟨i,hi,m⟩))
  | cons x r ih =>
    obtain ⟨hi,desc'⟩ := List.pairwise_cons.mp desc
    rw [List.map_cons,fill]
    by_cases hx : active f T I x
    · have ne : todo &&& point x ≠ 0 := by
        intro eq
        exact (sep _ _).mp eq x.val ((a x).mpr hx) ((bitPoint x x).mpr rfl)
      rw [ite_eq_right (fun t => ne (beq_iff_eq.mp t))]
      obtain ⟨i,m,xi⟩ := hx
      obtain ⟨d,hd,vertices,edges⟩ := allowed_triple h fit x r hi i xi
        (fun v hv => pending v ⟨i,m,hv⟩)
      have sub : todo &&& d.1 = d.1 := by
        apply contains_all
        intro k hit
        have lt : k < 16 := by
          obtain ⟨y,_,mm⟩ := List.mem_flatMap.mp hd
          obtain ⟨z,_,rfl⟩ := List.mem_map.mp mm
          simp only [tri,point,Nat.testBit_or,Nat.testBit_two_pow,Bool.or_eq_true,decide_eq_true_eq] at hit
          omega
        exact (a ⟨k,lt⟩).mpr ⟨i,m,(vertices _).mp hit⟩
      have rem (v : V) (hv : active f T (I.erase i) v) : v ∈ r := by
        obtain ⟨j,hj,t⟩ := hv
        apply (List.mem_cons.mp (pending v ⟨j,(mem_erase.mp hj).2,t⟩)).resolve_left
        rintro rfl
        exact (mem_erase.mp hj).1 (h.unique _ _ _ t xi)
      obtain ⟨w,mw,eq⟩ := ih desc' _ (used ||| d.2) _ (exclusive h m a vertices) rem
      refine ⟨w,List.mem_flatMap.mpr ⟨d,hd,by simpa only [sub,beq_self_eq_true,ite_true] using mw⟩,?_⟩
      intro k
      rw [eq,Nat.testBit_or,Bool.or_eq_true,edges]
      constructor
      · rintro ((old|h1)|⟨j,hj,g⟩)
        · exact .inl old
        · exact .inr ⟨i,m,h1⟩
        · exact .inr ⟨j,(mem_erase.mp hj).2,g⟩
      · rintro (old|⟨j,hj,t⟩)
        · exact .inl (.inl old)
        by_cases eq : j = i
        · exact .inl (.inr (eq ▸ t))
        · exact .inr ⟨j,mem_erase.mpr ⟨eq,hj⟩,t⟩
    · have eq : todo &&& point x = 0 := by
        rw [sep]
        intro k m t
        rw [point,Nat.testBit_two_pow,decide_eq_true_eq] at t
        subst k
        exact hx ((a x).mp m)
      rw [ite_eq_left (beq_iff_eq.mpr eq)]
      exact ih desc' _ _ _ a fun v hv =>
        (List.mem_cons.mp (pending v hv)).resolve_left fun e => hx (e ▸ hv)
end A39.Prism
