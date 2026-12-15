import GridBase
open Finset
namespace A39.Fibres.G

def search (D : List ℕ) (x : ℕ) : List ℕ → ℕ → ℕ → ℕ → List ℕ
  | [], _, k, p => if k == 0 then [p] else if k == 1 then [p ||| 2^(2^x)] else []
  | i::L,u,k,p =>
    if u.testBit i then search D x L u k p
    else if k == 0 then []
    else (D.filter fun b => b.testBit i && ((b &&& u) == 0)).flatMap fun b =>
      search D x L (u ||| (b ^^^ (2^x))) (k-1) (p ||| 2^b)

def atCell (x : ℕ) := U.filter fun b => b.testBit x
def stars (x : ℕ) := search (atCell x) x (adj x) 0 5 0
def inc (x : ℕ) := pack (atCell x)

theorem follow {S : Finset ℕ} {x : ℕ} (mem : ∀ b ∈ S, b ∈ atCell x)
    (uniq : ∀ b ∈ S, ∀ c ∈ S, ∀ i, i ≠ x → b.testBit i = true → c.testBit i = true → b = c)
    (L : List ℕ) (u k p : ℕ) (count : #S = k)
    (seen : ∀ b ∈ S, b &&& u = 0)
    (pending : ∀ b ∈ S, ∀ j, j ≠ x → b.testBit j = true → j ∈ L)
    (need : ∀ j ∈ L, j ≠ x ∧ (u.testBit j ≠ true → ∃ b ∈ S, b.testBit j = true)) :
    p ||| encode S ∈ search (atCell x) x L u k p := by
  induction L generalizing S u k p with
  | nil =>
    have only (b : ℕ) (hb : b ∈ S) : b = 2^x := by
      have hx := (List.mem_filter.mp (mem b hb)).2
      apply Nat.eq_of_testBit_eq
      intro i
      by_cases e : i = x
      · subst i; simp [hx]
      · have no : b.testBit i ≠ true := fun v => by simpa using pending b hb i e v
        simp [Ne.symm e,no]
    by_cases z : S = ∅
    · subst S
      have e : encode ∅ = 0 := Nat.eq_of_testBit_eq fun i => by
        apply Bool.eq_iff_iff.mpr; simp [enc]
      simp [search,← count,e]
    · obtain ⟨b,hb⟩ := nonempty_iff_ne_empty.mpr z
      have e : S = {2^x} := by
        ext a
        rw [mem_singleton]
        exact ⟨only a,fun t => (t.trans (only b hb).symm) ▸ hb⟩
      have v : encode S = 2^(2^x) := Nat.eq_of_testBit_eq fun i => by
        apply Bool.eq_iff_iff.mpr; simp only [enc,e,mem_singleton,Nat.testBit_two_pow,decide_eq_true_eq]; exact eq_comm
      rw [← count,v,e]; simp [search]
  | cons i L ih =>
    obtain ⟨ne,ex⟩ := need i List.mem_cons_self
    rw [search]
    split
    next hi =>
      refine ih mem uniq u k p count seen ?_ (fun j hj => need j (List.mem_cons_of_mem _ hj))
      intro b hb j nj bj
      refine (List.mem_cons.mp (pending b hb j nj bj)).resolve_left ?_
      rintro rfl
      have := congrArg (fun t : ℕ => t.testBit j) (seen b hb)
      simp [Nat.testBit_and,bj,hi] at this
    next hi =>
      obtain ⟨b,hb,bi⟩ := ex hi
      have pos := card_pos.mpr (show S.Nonempty from ⟨b,hb⟩)
      rw [ite_eq_right (show ¬(k == 0) = true by simp; omega)]
      have bx := (List.mem_filter.mp (mem b hb)).2
      have e : p ||| encode S = p ||| 2^b ||| encode (S.erase b) := by
        apply Nat.eq_of_testBit_eq
        intro j
        apply Bool.eq_iff_iff.mpr
        by_cases t : j = b
        · subst j; simp [Nat.testBit_or,enc,hb]
        · simp [Nat.testBit_or,enc,t,Ne.symm t]
      rw [e]
      refine List.mem_flatMap.mpr ⟨b,List.mem_filter.mpr ⟨mem b hb,by simp [bi,seen b hb]⟩,?_⟩
      refine ih (fun c hc => mem c (mem_of_mem_erase hc))
        (fun c hc d hd => uniq c (mem_of_mem_erase hc) d (mem_of_mem_erase hd))
        _ _ _ (by rw [card_erase_of_mem hb,count]) ?_ ?_ ?_
      · intro c hc
        obtain ⟨cb,cs⟩ := mem_erase.mp hc
        apply Nat.eq_of_testBit_eq
        intro j
        by_cases cj : c.testBit j = true
        · have uj : u.testBit j ≠ true := fun uj => by
            have v := congrArg (fun t : ℕ => t.testBit j) (seen c cs)
            simp [Nat.testBit_and,cj,uj] at v
          by_cases jx : j = x
          · subst j; simp [Nat.testBit_and,Nat.testBit_or,Nat.testBit_xor,uj,bx]
          · have bj : b.testBit j ≠ true := fun bj => cb (uniq c cs b hb j jx cj bj)
            simp [Nat.testBit_and,Nat.testBit_or,Nat.testBit_xor,uj,bj,Ne.symm jx]
        · simp [Nat.testBit_and,cj]
      · intro c hc j jx cj
        obtain ⟨cb,cs⟩ := mem_erase.mp hc
        refine (List.mem_cons.mp (pending c cs j jx cj)).resolve_left ?_
        rintro rfl
        exact cb (uniq c cs b hb j jx cj bi)
      · intro j hj
        obtain ⟨jx,find⟩ := need j (List.mem_cons_of_mem _ hj)
        refine ⟨jx,?_⟩
        intro free
        obtain ⟨c,cs,cj⟩ := find (fun h => free (by simp [Nat.testBit_or,h]))
        refine ⟨c,mem_erase.mpr ⟨?_,cs⟩,cj⟩
        rintro rfl
        exact free (by simp [Nat.testBit_or,Nat.testBit_xor,cj,Ne.symm jx])

variable {P : Core}
noncomputable def full (P : Core) (p : Perm) := encode (univ.image (label p P))
theorem present (p : Perm) (b : ℕ) : (full P p).testBit b = true ↔ ∃ z, label p P z = b := by
  simp [full,enc]
theorem incident (h : Shape P) (p : Perm) (i : Fin 15) (b : ℕ) :
    (full P p &&& inc i.val).testBit b = true ↔ ∃ z, lab p i ∈ P z ∧ label p P z = b := by
  simp only [Nat.testBit_and,Bool.and_eq_true,present,inc,bit,atCell,List.mem_filter]
  constructor
  · rintro ⟨⟨z,rfl⟩,_,e⟩
    exact ⟨z,(lb p z i).mp e,rfl⟩
  · rintro ⟨z,hz,rfl⟩
    exact ⟨⟨z,rfl⟩,labelU h p z,(lb p z i).mpr hz⟩

theorem localStar (h : Shape P) (p : Perm) (i : Fin 15) :
    full P p &&& inc i.val ∈ stars i.val := by
  let T := univ.filter fun z => lab p i ∈ P z
  let S := T.image (label p P)
  have hit (b : ℕ) : b ∈ S ↔ ∃ z, lab p i ∈ P z ∧ label p P z = b := by simp [S,T]
  have eq : full P p &&& inc i.val = 0 ||| encode S := by
    apply Nat.eq_of_testBit_eq
    intro j
    apply Bool.eq_iff_iff.mpr
    simp only [Nat.zero_or,enc,hit,incident h]
  rw [eq]
  apply follow
  · intro b hb
    obtain ⟨z,hz,rfl⟩ := (hit b).mp hb
    exact List.mem_filter.mpr ⟨labelU h p z,(lb p z i).mpr hz⟩
  · intro b hb c hc j ne bj cj
    obtain ⟨z,hz,rfl⟩ := (hit b).mp hb
    obtain ⟨w,hw,rfl⟩ := (hit c).mp hc
    obtain ⟨a,rfl,ha⟩ := (label_bit p z j).mp bj
    exact congrArg _ ((h.pairs _ _ (fun e => ne (congrArg Fin.val ((lab p).injective e)))).1
      z w ha hz ((lb p w a).mp cj) hw)
  · have n : #T = frequency P (lab p i) 1 + frequency P (lab p i) 2 + frequency P (lab p i) 3 := by
      have eqt : #T = ∑ z, if lab p i ∈ P z then 1 else 0 := by simp [T]
      rw [eqt]
      unfold frequency
      rw [← sum_add_distrib,← sum_add_distrib]
      apply sum_congr rfl
      intro z _
      by_cases u : lab p i ∈ P z
      · have := card_pos.mpr (show (P z).Nonempty from ⟨_,u⟩)
        have := h.small z
        simp [u]; split_ifs <;> omega
      · simp [u]
    rw [show #S = #T from card_image_of_injective _ (inj h p),n]
    rcases h.cells (lab p i) with ⟨a,b,c⟩|⟨a,b,c⟩ <;> omega
  · simp
  · intro b hb j ne bj
    obtain ⟨z,hz,rfl⟩ := (hit b).mp hb
    exact pair h p z ne.symm ((lb p z i).mpr hz) bj
  · intro j hj
    let a : Fin 15 := ⟨j,List.mem_range.mp (List.mem_filter.mp hj).1⟩
    have d := (adj_iff p i a).mp hj
    have ne : lab p i ≠ lab p a := fun e => d.1 (congrArg Prod.fst e)
    obtain ⟨z,hz,az⟩ := (h.pairs _ _ ne).2.mpr d
    exact ⟨fun e => ne (congrArg (lab p) (Fin.ext e.symm)),fun _ =>
      ⟨_,(hit _).mpr ⟨z,hz,rfl⟩,(lb p z a).mpr az⟩⟩
end A39.Fibres.G
