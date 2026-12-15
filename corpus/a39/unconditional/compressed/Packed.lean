/- Search a full incidence matrix by machine-word parallel operations.
   A row is identified by an arbitrary bit position. Each column holds
   the positions of all rows using that edge, including optional columns
   for junctions. The hints may name only a subset of a row's columns. -/
namespace Packed
abbrev Matrix := Nat → Nat
inductive Tree where
  | split (edge : Nat) (children : List (Nat × List Nat × Tree))

def positions : List (Nat × List Nat × Tree) → Nat
  | [] => 0
  | (i,_)::l => (2^i) ||| positions l

def touch (m : Matrix) : List Nat → Nat
  | [] => 0
  | x::l => m x ||| touch m l

def clean (m : Matrix) (live : Nat) (l : List Nat) :=
  live ^^^ (live &&& touch m l)

def ok (m : Matrix) (required : Nat) : Nat → Nat → Nat → Tree → Bool
  | 0,_,_,_ => false
  | n+1,live,used,.split e cs =>
    let need := live &&& m e
    required.testBit e && (used &&& m e == 0) && (need &&& positions cs == need) &&
      cs.all fun b =>
        (b.2.1.all fun x => (m x).testBit b.1) &&
          ok m required n (clean m live b.2.1) (used ||| 2^b.1) b.2.2

theorem member {l : List (Nat × List Nat × Tree)} {i : Nat}
    (h : (positions l).testBit i = true) : ∃ a b, (i,a,b) ∈ l := by
  induction l with
  | nil => simp [positions] at h
  | cons r rs ih =>
    rcases r with ⟨j,a,b⟩
    simp only [positions,Nat.testBit_or,Nat.testBit_two_pow,Bool.or_eq_true,decide_eq_true_eq] at h
    rcases h with rfl|h
    · exact ⟨a,b,List.mem_cons_self⟩
    · obtain ⟨s,t,ht⟩ := ih h
      exact ⟨s,t,List.mem_cons_of_mem _ ht⟩

theorem conflict {m : Matrix} {l : List Nat} {i : Nat} (h : (touch m l).testBit i = true) :
    ∃ x ∈ l, (m x).testBit i = true := by
  induction l with
  | nil => simp [touch] at h
  | cons x xs ih =>
    simp only [touch,Nat.testBit_or,Bool.or_eq_true] at h
    rcases h with me|h
    · exact ⟨x,List.mem_cons_self,me⟩
    · obtain ⟨y,a,b⟩ := ih h
      exact ⟨y,List.mem_cons_of_mem _ a,b⟩

structure Choice (m : Matrix) (required : Nat) (r : Nat → Nat) : Prop where
  hit : ∀ e, required.testBit e = true → (m e).testBit (r e) = true
  unique : ∀ e f, required.testBit e = true → required.testBit f = true →
    ∀ k, (m k).testBit (r e) = true → (m k).testBit (r f) = true → r e = r f

theorem sound {m : Matrix} {q : Nat} {r : Nat → Nat} (ch : Choice m q r)
    (n live used : Nat) (t : Tree)
    (retained : ∀ e, q.testBit e = true → used.testBit (r e) = false → live.testBit (r e) = true)
    (proof : ok m q n live used t = true) : False := by
  induction n generalizing live used t with
  | zero => contradiction
  | succ n ih =>
    cases t with
    | split e cs =>
      simp only [ok,Bool.and_eq_true,beq_iff_eq] at proof
      obtain ⟨⟨⟨he,free⟩,includeAll⟩,step⟩ := proof
      have hit := ch.hit e he
      have notSeen : used.testBit (r e) = false := by
        have h := congrArg (fun w : Nat => w.testBit (r e)) free
        simpa [Nat.testBit_and,hit] using h
      have take := retained e he notSeen
      have b := congrArg (fun w : Nat => w.testBit (r e)) includeAll
      simp only [Nat.testBit_and,hit,take,Bool.true_and] at b
      obtain ⟨p,u,has⟩ := member b
      obtain ⟨a,c⟩ := (Bool.and_eq_true _ _).mp (List.all_eq_true.mp step (r e,p,u) has)
      refine ih _ _ _ ?_ c
      intro f hf notChecked
      rw [Nat.testBit_or,Nat.testBit_two_pow,Bool.or_eq_false_iff] at notChecked
      have disj : (touch m p).testBit (r f) = false := by
        apply Bool.eq_false_iff.mpr
        intro overlaps
        obtain ⟨k,hk,yes⟩ := conflict overlaps
        have eq := ch.unique e f he hf k (List.all_eq_true.mp a k hk) yes
        have no := notChecked.2
        rw [decide_eq_true eq] at no
        contradiction
      rw [clean,Nat.testBit_xor,Nat.testBit_and,disj,retained f hf notChecked.1]
      rfl
end Packed
