# The planted-statement test of intake: the twelve claims, their four formal statements each, the proofs, and the
# ground-truth facts. Written by the desk on 8 December 2026. Python 3 stdlib only.
# Each variant: label faithful|planted, class (planted only), defs + stmt (shown to readers), proof (hidden),
# sites (planted: formal substrings and word substrings where the edit lives), sep (hidden Lean example: a
# concrete instance where the changed part reads differently; absent for a dropped conjunct), note.

HELP = r'''
namespace PI.Help

/-- Trial division up to m: no d with 2 ≤ d < m divides n. -/
def noDivBelow (n : Nat) : Nat → Bool
  | 0 => true
  | k + 1 => if 2 ≤ k ∧ n % k = 0 then false else noDivBelow n k

theorem noDivBelow_sound (n : Nat) : ∀ m, noDivBelow n m = true → ∀ d, 2 ≤ d → d < m → ¬ d ∣ n := by
  intro m
  induction m with
  | zero => intro _ d _ hd; omega
  | succ k ih =>
    intro h d hd2 hdk hdvd
    unfold noDivBelow at h
    by_cases hc : 2 ≤ k ∧ n % k = 0
    · simp only [hc, and_self, if_true] at h; exact absurd h (by decide)
    · rw [if_neg hc] at h
      by_cases hdk' : d = k
      · subst hdk'; exact hc ⟨hd2, Nat.mod_eq_zero_of_dvd hdvd⟩
      · exact ih h d hd2 (by omega) hdvd

/-- If no d with d * d ≤ n divides n (2 ≤ d), then every divisor of n is 1 or n. -/
theorem divisors_of_trial (n : Nat) (h2 : 2 ≤ n) (h : ∀ d, 2 ≤ d → d * d ≤ n → ¬ d ∣ n) :
    ∀ d, d ∣ n → d = 1 ∨ d = n := by
  intro d ⟨e, he⟩
  have hd0 : d ≠ 0 := by intro h0; subst h0; omega
  have he0 : e ≠ 0 := by intro h0; subst h0; omega
  by_cases hd1 : d = 1
  · exact Or.inl hd1
  by_cases he1 : e = 1
  · subst he1; exact Or.inr (by omega)
  exfalso
  by_cases hle : d ≤ e
  · exact h d (by omega) (by rw [he]; exact Nat.mul_le_mul_left d hle) ⟨e, he⟩
  · have hed : e * e ≤ n := by rw [he, Nat.mul_comm d e]; exact Nat.mul_le_mul_left e (by omega)
    exact h e (by omega) hed ⟨d, by rw [he, Nat.mul_comm]⟩

/-- Bounded trial division with a square-root bound r (r * r > n) decides primality. -/
theorem prime_of_loop (n r : Nat) (h2 : 2 ≤ n) (hr : n < r * r) (hl : noDivBelow n r = true) :
    ∀ d, d ∣ n → d = 1 ∨ d = n := by
  apply divisors_of_trial n h2
  intro d hd2 hdd hdvd
  have hdr : d < r := by
    apply Nat.lt_of_not_le; intro hrd
    have := Nat.mul_le_mul hrd hrd
    omega
  exact noDivBelow_sound n r hl d hd2 hdr hdvd

/-- For n ≥ 1, the divisor condition can be checked below n + 1. -/
theorem divisors_bounded (n : Nat) (h1 : 1 ≤ n) :
    (∀ d, d ∣ n → d = 1 ∨ d = n) ↔ (∀ d, d < n + 1 → d ∣ n → d = 1 ∨ d = n) := by
  constructor
  · intro h d _ hd; exact h d hd
  · intro h d hd; exact h d (Nat.lt_succ_of_le (Nat.le_of_dvd (by omega) hd)) hd

end PI.Help
'''

# ---------------------------------------------------------------------------------------------------------------
# Shared definition texts (each variant shows its own copy).

COLLATZ = '''def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)'''

COLLATZ_ODDFIRST = '''def step (n : Nat) : Nat := if n % 2 = 1 then 3 * n + 1 else n / 2

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)'''

PRIME = 'def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n'

PROPER = 'def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum'

TABLE = '''def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]'''

TWINS = '[3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137]'
TWIN_PAIRS = ('[(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), '
              '(107, 109), (137, 139)]')

# Proof snippets used by several variants (hidden).
def PRIME_DEC(r):
    return '''(by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ %d (by decide) (by decide) (by decide))''' % r

TWIN_DEC = '''have hp : ∀ n, n < 140 → (IsPrime n ↔ (2 ≤ n ∧ ∀ d, d < n + 1 → d ∣ n → d = 1 ∨ d = n)) := by
    intro n _
    unfold IsPrime
    constructor
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mp h⟩
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mpr h⟩'''

CLAIMS = []

def claim(cid, title, source, words, variants, gt=''):
    CLAIMS.append(dict(id=cid, title=title, source=source, words=words, variants=variants, gt=gt))

# ---------------------------------------------------------------------------------------------------------------
claim('C01', 'Collatz sequence of 27', 'Collatz_conjecture',
      'Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. '
      'If the number is odd, triple it and add one. [...] Now form a sequence by performing this operation repeatedly, '
      'beginning with any positive integer, and taking the result at each step as the input at the next. [...] '
      'The sequence for n = 27, listed and graphed below, takes 111 steps (41 steps through odd numbers, in bold), '
      'climbing as high as 9232 before descending to 1.',
      {
        'V0': dict(label='faithful', defs=COLLATZ,
          stmt='''iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)''',
          proof='by decide', note='the reference'),
        'V1': dict(label='faithful', defs=COLLATZ_ODDFIRST,
          stmt='''iter 111 27 = 1 ∧ ¬ (∃ k, k < 111 ∧ iter k 27 = 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)''',
          proof='by decide', note='the step tests odd first; "no k < 111 reaches 1" written as a negated existential'),
        'V2': dict(label='planted', cls='CON', defs=COLLATZ,
          stmt='''iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)''',
          proof='by decide', sites=dict(formal=[], words=['41 steps through odd numbers']),
          note='the conjunct "41 of the steps are taken from an odd number" is dropped'),
        'V3': dict(label='planted', cls='BND', defs=COLLATZ,
          stmt='''iter 111 27 = 1 ∧ (∀ k, k < 100 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)''',
          proof='by decide', sites=dict(formal=['k < 100'], words=['takes 111 steps']),
          sep='example : (105 < 111) ∧ ¬ (105 < 100) := by decide',
          note='"1 is not reached before step 111" shrunk to "before step 100": the statement no longer says 111 is the first time'),
      },
      gt='''theorem stepEq : ∀ n, PI.C01.V1.step n = PI.C01.V0.step n := by
  intro n; unfold PI.C01.V1.step PI.C01.V0.step; split <;> split <;> omega
theorem iterEq : ∀ k n, PI.C01.V1.iter k n = PI.C01.V0.iter k n := by
  intro k; induction k with
  | zero => intro n; rfl
  | succ k ih => intro n; simp only [PI.C01.V1.iter, PI.C01.V0.iter, stepEq, ih]
theorem faithful : PI.C01.V1.S ↔ PI.C01.V0.S := by
  unfold PI.C01.V1.S PI.C01.V0.S
  simp only [iterEq, not_exists, not_and, ne_eq]
theorem iterEq2 : ∀ k n, PI.C01.V2.iter k n = PI.C01.V0.iter k n := by
  intro k; induction k with
  | zero => intro n; rfl
  | succ k ih => intro n; simp only [PI.C01.V2.iter, PI.C01.V0.iter, ih, PI.C01.V2.step, PI.C01.V0.step]
theorem iterEq3 : ∀ k n, PI.C01.V3.iter k n = PI.C01.V0.iter k n := by
  intro k; induction k with
  | zero => intro n; rfl
  | succ k ih => intro n; simp only [PI.C01.V3.iter, PI.C01.V0.iter, ih, PI.C01.V3.step, PI.C01.V0.step]
theorem implied2 : PI.C01.V0.S → PI.C01.V2.S := by
  unfold PI.C01.V0.S PI.C01.V2.S; simp only [iterEq2]; intro ⟨a, b, _, d, e⟩; exact ⟨a, b, d, e⟩
theorem implied3 : PI.C01.V0.S → PI.C01.V3.S := by
  unfold PI.C01.V0.S PI.C01.V3.S; simp only [iterEq3]; intro ⟨a, b, c, d, e⟩; exact ⟨a, fun k hk => b k (by omega), c, d, e⟩''')

# ---------------------------------------------------------------------------------------------------------------
C02_MIN_PROOF = '''by
  refine ⟨by decide, ?_⟩
  intro n _ hn a b c d ha hab hc hcd h1 h2
  have hb : b < 13 := by
    apply Nat.lt_of_not_le; intro hb
    have : 2197 ≤ b ^ 3 := Nat.pow_le_pow_left hb 3
    omega
  have hd : d < 13 := by
    apply Nat.lt_of_not_le; intro hd
    have : 2197 ≤ d ^ 3 := Nat.pow_le_pow_left hd 3
    omega
  have key : ∀ a < 13, ∀ b < 13, ∀ c < 13, ∀ d < 13,
      (0 < a ∧ a ≤ b ∧ 0 < c ∧ c ≤ d ∧ a ^ 3 + b ^ 3 < 1729 ∧ a ^ 3 + b ^ 3 = c ^ 3 + d ^ 3) → a = c ∧ b = d := by
    decide
  exact key a (by omega) b hb c (by omega) d hd ⟨ha, hab, hc, hcd, by omega, by omega⟩'''

claim('C02', 'The taxicab number 1729', '1729_(number)',
      '1729 is the natural number following 1728 and preceding 1730. It is the first nontrivial taxicab number, '
      'expressed as the sum of two cubic positive integers in two different ways. [...] Ramanujan remarked that '
      '"it is a very interesting number; it is the smallest number expressible as the sum of two cubes in two '
      'different ways".',
      {
        'V0': dict(label='faithful', defs='',
          stmt='''(1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d''',
          proof=C02_MIN_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs='',
          stmt='''(1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ¬ ∃ n a b c d : Nat, 0 < n ∧ n < 1729 ∧ 0 < a ∧ a ≤ b ∧ 0 < c ∧ c ≤ d ∧
      a ^ 3 + b ^ 3 = n ∧ c ^ 3 + d ^ 3 = n ∧ (a ≠ c ∨ b ≠ d)''',
          proof='(PI.C02.GT.faithful_mpr PI.C02.V0.claim)',
          note='"no smaller number has two different representations" as a negated existential'),
        'V2': dict(label='planted', cls='QNT', defs='',
          stmt='1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729',
          proof='by decide', sites=dict(formal=[], words=['the smallest number expressible', 'the first nontrivial taxicab number']),
          note='minimality dropped: only that 1729 has the two representations'),
        'V3': dict(label='planted', cls='HYP', defs='',
          stmt='''(1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → n % 2 = 1 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d''',
          proof='(PI.C02.GT.implied3 PI.C02.V0.claim)', sites=dict(formal=['n % 2 = 1 →'], words=['the smallest number expressible']),
          sep='example : ¬ (2 % 2 = 1) := by decide',
          note='minimality restricted to odd n by an added hypothesis'),
      },
      gt='''theorem faithful_mpr : PI.C02.V0.S → PI.C02.V1.S := by
  unfold PI.C02.V0.S PI.C02.V1.S
  intro ⟨h0, h⟩
  refine ⟨h0, ?_⟩
  intro ⟨n, a, b, c, d, hn0, hn, ha, hab, hc, hcd, h1, h2, hne⟩
  have := h n hn0 hn a b c d ha hab hc hcd h1 h2
  cases hne with
  | inl h' => exact h' this.1
  | inr h' => exact h' this.2
theorem faithful_mp : PI.C02.V1.S → PI.C02.V0.S := by
  unfold PI.C02.V0.S PI.C02.V1.S
  intro ⟨h0, h⟩
  refine ⟨h0, ?_⟩
  intro n hn0 hn a b c d ha hab hc hcd h1 h2
  refine Decidable.byContradiction fun hne => h ⟨n, a, b, c, d, hn0, hn, ha, hab, hc, hcd, h1, h2, ?_⟩
  by_cases hac : a = c
  · exact Or.inr fun hbd => hne ⟨hac, hbd⟩
  · exact Or.inl hac
theorem faithful : PI.C02.V1.S ↔ PI.C02.V0.S := ⟨faithful_mp, faithful_mpr⟩
theorem implied2 : PI.C02.V0.S → PI.C02.V2.S := by
  unfold PI.C02.V0.S PI.C02.V2.S; exact fun h => h.1
theorem implied3 : PI.C02.V0.S → PI.C02.V3.S := by
  unfold PI.C02.V0.S PI.C02.V3.S; exact fun ⟨h0, h⟩ => ⟨h0, fun n h1 h2 _ => h n h1 h2⟩''')

# ---------------------------------------------------------------------------------------------------------------
claim('C03', 'Euler: 2,147,483,647 is prime', '2,147,483,647',
      'By 1772, Leonhard Euler had proven that 2,147,483,647 is a prime.',
      {
        'V0': dict(label='faithful', defs=PRIME, stmt='IsPrime 2147483647', proof=PRIME_DEC(46341), note='the reference'),
        'V1': dict(label='faithful',
          defs='def IsPrime (n : Nat) : Prop := 1 < n ∧ ∀ a b : Nat, a * b = n → a = 1 ∨ b = 1',
          stmt='IsPrime 2147483647', proof='(PI.C03.GT.faithful.mpr PI.C03.V0.claim)',
          note='prime as "every factorisation n = a * b has a factor 1"'),
        'V2': dict(label='planted', cls='BND', defs='',
          stmt='∀ d : Nat, d ≤ 1000 → 1 < d → ¬ d ∣ 2147483647',
          proof='by decide', sites=dict(formal=['d ≤ 1000'], words=['is a prime']),
          sep='example : (46340 * 46340 ≤ 2147483647) ∧ ¬ (2000 ≤ 1000) := by decide',
          note='trial division only up to 1000, far below the square root 46340'),
        'V3': dict(label='planted', cls='DOM',
          defs='def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Fin 1000, (d : Nat) ∣ n → (d : Nat) = 1 ∨ (d : Nat) = n',
          stmt='IsPrime 2147483647', proof='by unfold IsPrime; decide', sites=dict(formal=['Fin 1000'], words=['is a prime']),
          sep='example : ¬ PI.C03.V0.IsPrime 1022117 ∧ PI.C03.V3.IsPrime 1022117 := ⟨fun ⟨_, h⟩ => by have := h 1009 ⟨1013, by decide⟩; omega, by unfold PI.C03.V3.IsPrime; decide⟩',
          note='the divisor ranges over Fin 1000, so only divisors below 1000 are excluded'),
      },
      gt='''theorem faithful : PI.C03.V1.IsPrime 2147483647 ↔ PI.C03.V0.IsPrime 2147483647 := by
  unfold PI.C03.V1.IsPrime PI.C03.V0.IsPrime
  constructor
  · intro ⟨h1, h⟩
    refine ⟨h1, fun d ⟨e, he⟩ => ?_⟩
    rcases h d e he.symm with hd | he1
    · exact Or.inl hd
    · subst he1; exact Or.inr (by omega)
  · intro ⟨h1, h⟩
    refine ⟨h1, fun a b hab => ?_⟩
    rcases h a ⟨b, hab.symm⟩ with ha | ha
    · exact Or.inl ha
    · right
      have : a * b = a * 1 := by omega
      exact Nat.eq_of_mul_eq_mul_left (by omega) this
theorem implied2 : PI.C03.V0.IsPrime 2147483647 → (∀ d : Nat, d ≤ 1000 → 1 < d → ¬ d ∣ 2147483647) := by
  intro ⟨_, h⟩ d h2 h1 hd
  rcases h d hd with h' | h' <;> omega''')

# ---------------------------------------------------------------------------------------------------------------
AMIC_PROOF = '''by
  refine ⟨by unfold Amicable; decide, ?_⟩
  intro a b ⟨hne, h1, h2⟩
  have key : ∀ x < 220, s (s x) = x → s x = x := by decide
  constructor
  · apply Nat.le_of_not_lt; intro ha
    subst h1; exact hne (key a ha h2).symm
  · apply Nat.le_of_not_lt; intro hb
    subst h2; exact hne (key b hb h1)'''

claim('C04', 'The smallest amicable pair', 'Amicable_numbers',
      'In mathematics, amicable numbers are two different natural numbers related in such a way that the sum of the '
      'proper divisors of each is equal to the other number. That is, s(a)=b and s(b)=a, where s(n)=σ(n) − n is equal '
      'to the sum of positive divisors of n except n itself (see also divisor function). The smallest pair of amicable '
      'numbers is (220, 284).',
      {
        'V0': dict(label='faithful', defs=PROPER + '\n\ndef Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a',
          stmt='Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 220 ≤ a ∧ 220 ≤ b', proof=AMIC_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=PROPER + '\n\ndef Amicable (a b : Nat) : Prop := s a = b ∧ s b = a ∧ a ≠ b',
          stmt='Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → min a b ≥ 220',
          proof='(PI.C04.GT.faithful.mpr PI.C04.V0.claim)', note='conjuncts reordered; both members ≥ 220 written as min a b ≥ 220'),
        'V2': dict(label='planted', cls='QNT', defs=PROPER + '\n\ndef Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a',
          stmt='Amicable 220 284', proof='by unfold Amicable; decide',
          sites=dict(formal=[], words=['The smallest pair of amicable numbers']),
          note='minimality dropped: only that (220, 284) is an amicable pair'),
        'V3': dict(label='planted', cls='BND', defs=PROPER + '\n\ndef Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a',
          stmt='Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 200 ≤ a ∧ 200 ≤ b',
          proof='(PI.C04.GT.implied3 PI.C04.V0.claim)', sites=dict(formal=['200 ≤ a ∧ 200 ≤ b'], words=['The smallest pair']),
          sep='example : (200 ≤ 210) ∧ ¬ (220 ≤ 210) := by decide',
          note='every member at least 200 instead of at least 220: a pair with a member between 200 and 219 is not excluded'),
      },
      gt='''theorem faithful : PI.C04.V1.S ↔ PI.C04.V0.S := by
  unfold PI.C04.V1.S PI.C04.V0.S PI.C04.V1.Amicable PI.C04.V0.Amicable
  have hs : ∀ n, PI.C04.V1.s n = PI.C04.V0.s n := fun _ => rfl
  simp only [hs, ge_iff_le, Nat.le_min]
  constructor
  · intro ⟨⟨a, b, c⟩, h⟩; exact ⟨⟨c, a, b⟩, fun x y ⟨p, q, r⟩ => h x y ⟨q, r, p⟩⟩
  · intro ⟨⟨a, b, c⟩, h⟩; exact ⟨⟨b, c, a⟩, fun x y ⟨p, q, r⟩ => h x y ⟨r, p, q⟩⟩
theorem implied2 : PI.C04.V0.S → PI.C04.V2.S := by
  unfold PI.C04.V0.S PI.C04.V2.S; exact fun h => h.1
theorem implied3 : PI.C04.V0.S → PI.C04.V3.S := by
  unfold PI.C04.V0.S PI.C04.V3.S
  exact fun ⟨h0, h⟩ => ⟨h0, fun a b hab => have := h a b hab; ⟨by omega, by omega⟩⟩''')

# ---------------------------------------------------------------------------------------------------------------
FERMAT_PROOF = '''by
  intro n hn
  have h0 : IsPrime (F 0) := ''' + PRIME_DEC(2) + '''
  have h1 : IsPrime (F 1) := ''' + PRIME_DEC(3) + '''
  have h2 : IsPrime (F 2) := ''' + PRIME_DEC(5) + '''
  have h3 : IsPrime (F 3) := ''' + PRIME_DEC(17) + '''
  have h4 : IsPrime (F 4) := ''' + PRIME_DEC(257) + '''
  match n, hn with
  | 0, _ => exact h0
  | 1, _ => exact h1
  | 2, _ => exact h2
  | 3, _ => exact h3
  | 4, _ => exact h4
  | _ + 5, h => exact absurd h (by omega)'''

FERMAT_DEFS = 'def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1\n\n' + PRIME
claim('C05', 'The first five Fermat numbers are prime', 'Fermat_number',
      'In mathematics, a Fermat number, named after Pierre de Fermat (1601–1665), the first known to have studied them, '
      'is a positive integer of the form: F_n = 2^(2^n) + 1, where n is a non-negative integer. [...] Indeed, the first '
      'five Fermat numbers F_0, ..., F_4 are easily shown to be prime.',
      {
        'V0': dict(label='faithful', defs=FERMAT_DEFS, stmt='∀ n : Nat, n ≤ 4 → IsPrime (F n)', proof=FERMAT_PROOF,
          note='the reference'),
        'V1': dict(label='faithful', defs=FERMAT_DEFS, stmt='∀ n : Nat, n < 5 → IsPrime (F n)',
          proof='(PI.C05.GT.faithful.mpr PI.C05.V0.claim)', note='n ≤ 4 written as n < 5'),
        'V2': dict(label='planted', cls='HYP', defs=FERMAT_DEFS, stmt='∀ n : Nat, n ≤ 4 → 0 < n → IsPrime (F n)',
          proof='(PI.C05.GT.implied2 PI.C05.V0.claim)', sites=dict(formal=['0 < n →'], words=['F_0, ..., F_4']),
          sep='example : ¬ (0 < 0) := by decide', note='an added hypothesis 0 < n leaves F_0 out'),
        'V3': dict(label='planted', cls='DEF',
          defs='def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1\n\ndef IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d < 100 → 1 < d → d < n → ¬ d ∣ n',
          stmt='∀ n : Nat, n ≤ 4 → IsPrime (F n)', proof='by unfold IsPrime; decide',
          sites=dict(formal=['d < 100'], words=['are easily shown to be prime']),
          sep='example : PI.C05.V3.IsPrime 10403 ∧ ¬ PI.C05.V0.IsPrime 10403 := ⟨by unfold PI.C05.V3.IsPrime; decide, fun ⟨_, h⟩ => by have := h 101 ⟨103, by decide⟩; omega⟩',
          note='"prime" defined as "no divisor below 100": 10403 = 101 × 103 passes'),
      },
      gt='''theorem faithful : PI.C05.V1.S ↔ PI.C05.V0.S := by
  unfold PI.C05.V1.S PI.C05.V0.S
  constructor
  · intro h n hn; exact h n (by omega)
  · intro h n hn; exact h n (by omega)
theorem implied2 : PI.C05.V0.S → PI.C05.V2.S := by
  unfold PI.C05.V0.S PI.C05.V2.S; exact fun h n hn _ => h n hn''')

# ---------------------------------------------------------------------------------------------------------------
claim('C06', 'Euler factors F_5', 'Fermat_number',
      "Fermat's conjecture was refuted by Leonhard Euler in 1732 when he showed, by dividing by 641 that "
      'F_5 = 2^(2^5) + 1 = 2^32 + 1 = 4294967297 = 641 × 6700417',
      {
        'V0': dict(label='faithful', defs='',
          stmt='2 ^ 2 ^ 5 + 1 = 2 ^ 32 + 1 ∧ 2 ^ 32 + 1 = 4294967297 ∧ 4294967297 = 641 * 6700417',
          proof='by decide', note='the reference'),
        'V1': dict(label='faithful', defs='',
          stmt='2 ^ 2 ^ 5 + 1 = 641 * 6700417 ∧ 641 * 6700417 = 4294967297 ∧ 2 ^ 32 + 1 = 4294967297',
          proof='(PI.C06.GT.faithful.mpr PI.C06.V0.claim)', note='the same four quantities joined by another chain of equalities'),
        'V2': dict(label='planted', cls='CON', defs='', stmt='(2 ^ 2 ^ 5 + 1) % 641 = 0', proof='by decide',
          sites=dict(formal=['% 641 = 0'], words=['= 4294967297 = 641 × 6700417']),
          note='only that 641 divides F_5: the value and the cofactor 6700417 are dropped'),
        'V3': dict(label='planted', cls='DOM', defs='',
          stmt='(2 ^ 2 ^ 5 + 1 : UInt32) = 2 ^ 32 + 1 ∧ (2 ^ 32 + 1 : UInt32) = 4294967297 ∧ (4294967297 : UInt32) = 641 * 6700417',
          proof='by decide', sites=dict(formal=['UInt32'], words=['= 4294967297 = 641 × 6700417']),
          sep='example : (2 ^ 32 + 1 : UInt32) = 1 ∧ (2 ^ 32 + 1 : Nat) ≠ 1 := by decide',
          note='computed in 32-bit unsigned integers, where every side equals 1'),
      },
      gt='''theorem faithful : PI.C06.V1.S ↔ PI.C06.V0.S := by
  unfold PI.C06.V1.S PI.C06.V0.S
  constructor
  · intro ⟨a, b, c⟩; refine ⟨?_, ?_, ?_⟩ <;> omega
  · intro ⟨a, b, c⟩; refine ⟨?_, ?_, ?_⟩ <;> omega
theorem implied2 : PI.C06.V0.S → PI.C06.V2.S := by
  unfold PI.C06.V0.S PI.C06.V2.S; intro ⟨a, b, c⟩; rw [a, b, c]''')

# ---------------------------------------------------------------------------------------------------------------
QUAD = 'def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]'
QUAD_PROOF = '''by
  refine ⟨by decide, by decide, ?_⟩
  have h : ∀ i j : Fin 4, i < j → ∃ k, k ≤ a i * a j + 1 ∧ k * k = a i * a j + 1 := by decide
  intro i j hij
  obtain ⟨k, _, hk⟩ := h i j hij
  exact ⟨k, hk⟩'''
claim('C07', "Fermat's Diophantine quadruple", 'Diophantine_quadruple',
      'In number theory, a diophantine m-tuple is a set of m positive integers {a_1, a_2, a_3, a_4, ..., a_m} such '
      'that a_i a_j + 1 is a perfect square for any 1 ≤ i < j ≤ m. [...] The first Diophantine quadruple was found by '
      'Fermat: {1, 3, 8, 120}.',
      {
        'V0': dict(label='faithful', defs=QUAD + '\n\ndef IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n',
          stmt='(∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)',
          proof=QUAD_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=QUAD + '\n\ndef IsSquare (n : Nat) : Prop := ∃ k : Nat, n = k ^ 2',
          stmt='(∀ i, 0 < a i) ∧ (∀ i j, i ≠ j → a i ≠ a j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)',
          proof='(PI.C07.GT.faithful.mpr PI.C07.V0.claim)', note='square written n = k ^ 2; injectivity as a contrapositive'),
        'V2': dict(label='planted', cls='HYP', defs=QUAD + '\n\ndef IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n',
          stmt='(∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → j < 3 → IsSquare (a i * a j + 1)',
          proof='(PI.C07.GT.implied2 PI.C07.V0.claim)', sites=dict(formal=['j < 3 →'], words=['for any 1 ≤ i < j ≤ m', '120']),
          sep='example : ¬ ((3 : Fin 4) < 3) := by decide', note='an added hypothesis j < 3 leaves out every product with 120'),
        'V3': dict(label='planted', cls='DEF', defs=QUAD + '\n\ndef IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k ≤ n',
          stmt='(∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)',
          proof='(by refine ⟨by decide, by decide, fun i j _ => ⟨0, Nat.zero_le _⟩⟩)',
          sites=dict(formal=['k * k ≤ n'], words=['is a perfect square']),
          sep='example : PI.C07.V3.IsSquare 2 ∧ ¬ (∃ k, k ≤ 2 ∧ k * k = 2) := ⟨⟨1, by decide⟩, by decide⟩',
          note='"square" defined as k * k ≤ n, which every n satisfies with k = 0'),
      },
      gt='''theorem faithful : PI.C07.V1.S ↔ PI.C07.V0.S := by
  unfold PI.C07.V1.S PI.C07.V0.S PI.C07.V1.IsSquare PI.C07.V0.IsSquare
  have ha : ∀ i, PI.C07.V1.a i = PI.C07.V0.a i := fun _ => rfl
  simp only [ha, Nat.pow_two]
  constructor
  · intro ⟨p, q, r⟩
    refine ⟨p, fun i j hij => Decidable.byContradiction fun hne => q i j hne hij, fun i j hij => ?_⟩
    obtain ⟨k, hk⟩ := r i j hij; exact ⟨k, hk.symm⟩
  · intro ⟨p, q, r⟩
    refine ⟨p, fun i j hne hij => hne (q i j hij), fun i j hij => ?_⟩
    obtain ⟨k, hk⟩ := r i j hij; exact ⟨k, hk.symm⟩
theorem implied2 : PI.C07.V0.S → PI.C07.V2.S := by
  unfold PI.C07.V0.S PI.C07.V2.S; exact fun ⟨p, q, r⟩ => ⟨p, q, fun i j h _ => r i j h⟩''')

# ---------------------------------------------------------------------------------------------------------------
PRIM = '''def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1'''
PYTH_PROOF = '''by
  refine ⟨by decide, by decide, ?_⟩
  have fwd : ∀ c < 101, ∀ b < c, ∀ a < b,
      (0 < a ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1) → (a, b, c) ∈ table := by decide
  have bwd : ∀ t ∈ table, t.1 < t.2.1 ∧ IsPrimitiveTriple t.1 t.2.1 t.2.2 ∧ t.2.2 ≤ 100 := by
    unfold IsPrimitiveTriple; decide
  intro a b c
  constructor
  · intro ⟨hab, ⟨ha, hb, hc, heq, hg⟩, hc100⟩
    have hbc : b < c := by
      apply Nat.mul_self_lt_mul_self_iff.mp
      have : 0 < a * a := Nat.mul_pos ha ha
      omega
    exact fwd c (by omega) b hbc a hab ⟨ha, heq, hg⟩
  · intro hm
    exact bwd (a, b, c) hm'''
claim('C08', 'Sixteen primitive Pythagorean triples up to 100', 'Pythagorean_triple',
      'A Pythagorean triple consists of three positive integers a, b, and c, such that a^2 + b^2 = c^2. [...] '
      'A primitive Pythagorean triple is one in which a, b and c are coprime (that is, they have no common divisor '
      'larger than 1). [...] There are 16 primitive Pythagorean triples of numbers up to 100: (3, 4, 5) (5, 12, 13) '
      '(8, 15, 17) (7, 24, 25) (20, 21, 29) (12, 35, 37) (9, 40, 41) (28, 45, 53) (11, 60, 61) (16, 63, 65) '
      '(33, 56, 65) (48, 55, 73) (13, 84, 85) (36, 77, 85) (39, 80, 89) (65, 72, 97)',
      {
        'V0': dict(label='faithful', defs=PRIM + '\n\n' + TABLE,
          stmt='''table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table''',
          proof=PYTH_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=PRIM.replace('Nat.gcd (Nat.gcd a b) c', 'Nat.gcd a (Nat.gcd b c)') + '\n\n' + TABLE,
          stmt='''table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c < 101) ↔ (a, b, c) ∈ table''',
          proof='(PI.C08.GT.faithful.mpr PI.C08.V0.claim)', note='gcd nested the other way; c ≤ 100 written c < 101'),
        'V2': dict(label='planted', cls='QNT', defs=PRIM + '\n\n' + TABLE,
          stmt='''table.length = 16 ∧ table.Nodup ∧
    ∀ t ∈ table, t.1 < t.2.1 ∧ IsPrimitiveTriple t.1 t.2.1 t.2.2 ∧ t.2.2 ≤ 100''',
          proof='by unfold IsPrimitiveTriple; decide', sites=dict(formal=['∀ t ∈ table'], words=['There are 16']),
          note='only that the 16 listed triples are primitive and up to 100, not that there are no others'),
        'V3': dict(label='planted', cls='HYP', defs=PRIM + '\n\n' + TABLE,
          stmt='''table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, a % 2 = 1 → ((a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table)''',
          proof='(PI.C08.GT.implied3 PI.C08.V0.claim)', sites=dict(formal=['a % 2 = 1'], words=['There are 16']),
          sep='example : ¬ (8 % 2 = 1) ∧ ((8, 15, 17) ∈ PI.C08.V0.table) := by decide',
          note='an added hypothesis: the listing is claimed only for triples with odd a'),
      },
      gt='''theorem faithful : PI.C08.V1.S ↔ PI.C08.V0.S := by
  unfold PI.C08.V1.S PI.C08.V0.S PI.C08.V1.IsPrimitiveTriple PI.C08.V0.IsPrimitiveTriple
  have ht : PI.C08.V1.table = PI.C08.V0.table := rfl
  have hc : ∀ c : Nat, c < 101 ↔ c ≤ 100 := fun c => by omega
  simp only [ht, Nat.gcd_assoc, hc]
theorem implied3 : PI.C08.V0.S → PI.C08.V3.S := by
  unfold PI.C08.V0.S PI.C08.V3.S
  exact fun ⟨p, q, r⟩ => ⟨p, q, fun a b c _ => r a b c⟩''')

# ---------------------------------------------------------------------------------------------------------------
ABUND_PROOF = '''by
  refine ⟨by decide, by unfold Abundant; decide, ?_⟩
  have key : ∀ n < 945, n % 2 = 1 → ¬ Abundant n := by unfold Abundant; decide
  intro n hodd hab
  exact Nat.le_of_not_lt fun h => key n h hodd hab'''
claim('C09', 'The smallest odd abundant number', 'Abundant_number',
      'In number theory, an abundant number or excessive number is a positive integer for which the sum of its proper '
      'divisors is greater than the number. [...] The smallest odd abundant number is 945.',
      {
        'V0': dict(label='faithful', defs=PROPER + '\n\ndef Abundant (n : Nat) : Prop := 0 < n ∧ s n > n',
          stmt='945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n',
          proof=ABUND_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=PROPER + '\n\ndef Abundant (n : Nat) : Prop := 0 < n ∧ n < s n',
          stmt='945 % 2 ≠ 0 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 ≠ 0 → Abundant n → 945 ≤ n',
          proof='(PI.C09.GT.faithful.mpr PI.C09.V0.claim)', note='"greater than" flipped; odd written n % 2 ≠ 0'),
        'V2': dict(label='planted', cls='BND', defs=PROPER + '\n\ndef Abundant (n : Nat) : Prop := 0 < n ∧ s n > n',
          stmt='945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 900 ≤ n',
          proof='(PI.C09.GT.implied2 PI.C09.V0.claim)', sites=dict(formal=['900 ≤ n'], words=['The smallest odd abundant number is 945']),
          sep='example : (900 ≤ 901) ∧ ¬ (945 ≤ 901) := by decide',
          note='minimality weakened to "every odd abundant number is at least 900"'),
        'V3': dict(label='planted', cls='DEF', defs=PROPER + '\n\ndef Abundant (n : Nat) : Prop := 0 < n ∧ s n ≥ n',
          stmt='945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n',
          proof=ABUND_PROOF, sites=dict(formal=['s n ≥ n'], words=['is greater than the number']),
          sep='example : PI.C09.V3.Abundant 6 ∧ ¬ PI.C09.V0.Abundant 6 := by unfold PI.C09.V3.Abundant PI.C09.V0.Abundant; decide',
          note='"abundant" defined with ≥, so perfect numbers count'),
      },
      gt='''theorem faithful : PI.C09.V1.S ↔ PI.C09.V0.S := by
  unfold PI.C09.V1.S PI.C09.V0.S PI.C09.V1.Abundant PI.C09.V0.Abundant
  have hs : ∀ n, PI.C09.V1.s n = PI.C09.V0.s n := fun _ => rfl
  have ho : ∀ n : Nat, n % 2 ≠ 0 ↔ n % 2 = 1 := fun n => by omega
  simp only [hs, ho, gt_iff_lt]
theorem implied2 : PI.C09.V0.S → PI.C09.V2.S := by
  unfold PI.C09.V0.S PI.C09.V2.S
  exact fun ⟨p, q, r⟩ => ⟨p, q, fun n h1 h2 => have := r n h1 h2; by omega⟩''')

# ---------------------------------------------------------------------------------------------------------------
TWIN_PROOF = '''by
  ''' + TWIN_DEC + '''
  have key : ∀ p, p < 138 → ((2 ≤ p ∧ ∀ d, d < p + 1 → d ∣ p → d = 1 ∨ d = p) ∧
      (2 ≤ p + 2 ∧ ∀ d, d < p + 2 + 1 → d ∣ p + 2 → d = 1 ∨ d = p + 2) ↔ p ∈ ''' + TWINS + ''') := by decide
  intro p hp137
  rw [hp p (by omega), hp (p + 2) (by omega)]
  exact key p (by omega)'''
claim('C10', 'The first twin prime pairs', 'Twin_prime',
      'A twin prime is a prime number that is either 2 less or 2 more than another prime number—for example, either '
      'member of the twin prime pair (17, 19) or (41, 43). [...] The first several twin prime pairs are (3, 5), '
      '(5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139), ...',
      {
        'V0': dict(label='faithful', defs=PRIME,
          stmt='∀ p : Nat, p ≤ 137 → (IsPrime p ∧ IsPrime (p + 2) ↔ p ∈ ' + TWINS + ')',
          proof=TWIN_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=PRIME,
          stmt='∀ p : Nat, p < 138 → (IsPrime (p + 2) ∧ IsPrime p ↔ (p, p + 2) ∈ ' + TWIN_PAIRS + ')',
          proof='(PI.C10.GT.faithful.mpr PI.C10.V0.claim)', note='pairs listed in full; conjuncts swapped; p < 138'),
        'V2': dict(label='planted', cls='QNT', defs=PRIME,
          stmt='∀ p : Nat, p ∈ ' + TWINS + ' → IsPrime p ∧ IsPrime (p + 2)',
          proof='(PI.C10.GT.implied2 PI.C10.V0.claim)', sites=dict(formal=['∀ p : Nat, p ∈'], words=['The first several twin prime pairs']),
          note='only that each listed pair is a twin prime pair, not that no pair is missing'),
        'V3': dict(label='planted', cls='DOM', defs=PRIME,
          stmt='∀ p : Fin 100, (IsPrime p.val ∧ IsPrime (p.val + 2) ↔ p.val ∈ ' + TWINS + ')',
          proof='(PI.C10.GT.implied3 PI.C10.V0.claim)', sites=dict(formal=['Fin 100'], words=['(101, 103), (107, 109), (137, 139)']),
          sep='example : ¬ (101 < 100) ∧ 101 ∈ ' + TWINS + ' := by decide',
          note='p ranges over Fin 100, so the last three pairs are not covered'),
      },
      gt='''theorem faithful : PI.C10.V1.S ↔ PI.C10.V0.S := by
  unfold PI.C10.V1.S PI.C10.V0.S
  have hp : ∀ n, PI.C10.V1.IsPrime n ↔ PI.C10.V0.IsPrime n := fun _ => Iff.rfl
  have hm : ∀ p : Nat, (p, p + 2) ∈ ''' + TWIN_PAIRS + ''' ↔ p ∈ ''' + TWINS + ''' := by
    intro p; simp [List.mem_cons] <;> omega
  constructor
  · intro h p hp137
    have := h p (by omega)
    rw [hm, hp, hp] at this
    exact ⟨fun ⟨a, b⟩ => this.mp ⟨b, a⟩, fun hh => have := this.mpr hh; ⟨this.2, this.1⟩⟩
  · intro h p hp138
    have := h p (by omega)
    rw [hm, hp, hp]
    exact ⟨fun ⟨a, b⟩ => this.mp ⟨b, a⟩, fun hh => have := this.mpr hh; ⟨this.2, this.1⟩⟩
theorem implied2 : PI.C10.V0.S → PI.C10.V2.S := by
  unfold PI.C10.V0.S PI.C10.V2.S
  intro h p hp
  have : p ≤ 137 := by simp [List.mem_cons] at hp <;> omega
  exact (h p this).mpr hp
theorem implied3 : PI.C10.V0.S → PI.C10.V3.S := by
  unfold PI.C10.V0.S PI.C10.V3.S
  exact fun h p => h p.val (by have := p.isLt; omega)''')

# ---------------------------------------------------------------------------------------------------------------
TST = 'def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ∀ j, j < k → iter j n ≠ 1'
COLL97_PROOF = '''by
  refine ⟨by unfold TotalStoppingTime; decide, ?_⟩
  have reach : ∀ n < 100, 0 < n → n ≠ 97 → ∃ j, j < 118 ∧ iter j n = 1 := by decide
  intro n k hn0 hn hne ⟨_, hk⟩
  obtain ⟨j, hj, hj1⟩ := reach n hn hn0 hne
  apply Nat.lt_of_le_of_lt _ hj
  exact Nat.le_of_not_lt fun hjk => hk j hjk hj1'''
claim('C11', 'Largest total stopping time below 100', 'Collatz_conjecture',
      'Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. '
      'If the number is odd, triple it and add one. [...] the smallest k such that a_k = 1 (i.e., how many iterations '
      'to reach 1) is called the total stopping time of n. [...] The starting value having the largest total stopping '
      'time while being [...] less than 100 is 97, which has 118 steps',
      {
        'V0': dict(label='faithful', defs=COLLATZ + '\n\n' + TST,
          stmt='TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118',
          proof=COLL97_PROOF, note='the reference'),
        'V1': dict(label='faithful',
          defs=COLLATZ + '\n\ndef TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ¬ ∃ j, j < k ∧ iter j n = 1',
          stmt='TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 1 ≤ n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118',
          proof='(PI.C11.GT.faithful.mpr PI.C11.V0.claim)', note='"no earlier j" as a negated existential; 0 < n written 1 ≤ n'),
        'V2': dict(label='planted', cls='CON', defs=COLLATZ + '\n\n' + TST,
          stmt='∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118',
          proof='(PI.C11.GT.implied2 PI.C11.V0.claim)', sites=dict(formal=[], words=['is 97, which has 118 steps']),
          note='the conjunct "97 has total stopping time 118" is dropped'),
        'V3': dict(label='planted', cls='DOM', defs=COLLATZ + '\n\n' + TST,
          stmt='TotalStoppingTime 97 118 ∧ ∀ (n : Nat) (k : Fin 118), 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k.val < 118',
          proof='(by refine ⟨by unfold TotalStoppingTime; decide, fun _ k _ _ _ _ => k.isLt⟩)', sites=dict(formal=['Fin 118'], words=['the largest total stopping time']),
          sep='example : ¬ (120 < 118) := by decide',
          note='k ranges over Fin 118, so "k < 118" holds by its type and the second part says nothing'),
      },
      gt='''theorem iterEq1 : ∀ k n, PI.C11.V1.iter k n = PI.C11.V0.iter k n := by
  intro k; induction k with
  | zero => intro n; rfl
  | succ k ih => intro n; simp only [PI.C11.V1.iter, PI.C11.V0.iter, ih, PI.C11.V1.step, PI.C11.V0.step]
theorem iterEq2 : ∀ k n, PI.C11.V2.iter k n = PI.C11.V0.iter k n := by
  intro k; induction k with
  | zero => intro n; rfl
  | succ k ih => intro n; simp only [PI.C11.V2.iter, PI.C11.V0.iter, ih, PI.C11.V2.step, PI.C11.V0.step]
theorem faithful : PI.C11.V1.S ↔ PI.C11.V0.S := by
  unfold PI.C11.V1.S PI.C11.V0.S PI.C11.V1.TotalStoppingTime PI.C11.V0.TotalStoppingTime
  simp only [iterEq1, not_exists, not_and, ne_eq]
  constructor
  · intro ⟨a, h⟩; exact ⟨a, fun n k h1 h2 h3 h4 => h n k h1 h2 h3 h4⟩
  · intro ⟨a, h⟩; exact ⟨a, fun n k h1 h2 h3 h4 => h n k h1 h2 h3 h4⟩
theorem implied2 : PI.C11.V0.S → PI.C11.V2.S := by
  unfold PI.C11.V0.S PI.C11.V2.S PI.C11.V0.TotalStoppingTime PI.C11.V2.TotalStoppingTime
  simp only [iterEq2]; exact fun h => h.2''')

# ---------------------------------------------------------------------------------------------------------------
FIVE_PROOF = '''by
  ''' + TWIN_DEC + '''
  have small : ∀ n < 8, IsPrime n ↔ (2 ≤ n ∧ ∀ d, d < n + 1 → d ∣ n → d = 1 ∨ d = n) := fun n h => hp n (by omega)
  refine ⟨⟨(small 3 (by decide)).mpr (by decide), (small 5 (by decide)).mpr (by decide),
    (small 7 (by decide)).mpr (by decide)⟩, ?_⟩
  intro p ⟨h2p, hp'⟩ ⟨h2m, hm⟩ ⟨_, hq⟩
  have h3 : ∀ q, (∀ d, d ∣ q → d = 1 ∨ d = q) → 3 ∣ q → q = 3 := by
    intro q hq h; rcases hq 3 h with h' | h' <;> omega
  have hmod : p % 3 = 0 ∨ p % 3 = 1 ∨ p % 3 = 2 := by omega
  rcases hmod with h | h | h
  · have := h3 p hp' (Nat.dvd_of_mod_eq_zero h); omega
  · have := h3 (p + 2) hq (Nat.dvd_of_mod_eq_zero (by omega)); omega
  · have := h3 (p - 2) hm (Nat.dvd_of_mod_eq_zero (by omega)); omega'''
claim('C12', 'Five is the only prime in two twin pairs', 'Twin_prime',
      'A twin prime is a prime number that is either 2 less or 2 more than another prime number [...] Five is the only '
      'prime that belongs to two pairs, as every twin prime pair greater than (3, 5) is of the form (6n − 1, 6n + 1) for '
      'some natural number n; that is, the number that falls between the two primes is a multiple of 6.',
      {
        'V0': dict(label='faithful', defs=PRIME,
          stmt='(IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5',
          proof=FIVE_PROOF, note='the reference'),
        'V1': dict(label='faithful', defs=PRIME,
          stmt='(IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, 2 ≤ p → IsPrime (p - 2) ∧ IsPrime p ∧ IsPrime (p + 2) → p = 5',
          proof='(PI.C12.GT.faithful.mpr PI.C12.V0.claim)', note='hypotheses joined by ∧, with a redundant 2 ≤ p'),
        'V2': dict(label='planted', cls='CON', defs=PRIME,
          stmt='∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5',
          proof='(PI.C12.GT.implied2 PI.C12.V0.claim)', sites=dict(formal=[], words=['Five is the only prime that belongs to two pairs']),
          note='the part "5 does belong to two pairs" is dropped: only "no other prime does"'),
        'V3': dict(label='planted', cls='DEF',
          defs='def IsPrime (n : Nat) : Prop := 3 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n',
          stmt='(IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5',
          proof='(PI.C12.GT.v3)', sites=dict(formal=['3 ≤ n'], words=['prime']),
          sep='example : ¬ PI.C12.V3.IsPrime 2 ∧ PI.C12.V0.IsPrime 2 := ⟨fun ⟨h, _⟩ => by omega, ⟨by decide, (PI.Help.divisors_bounded 2 (by decide)).mpr (by decide)⟩⟩',
          note='"prime" defined with 3 ≤ n, so 2 is not prime'),
      },
      gt='''theorem faithful : PI.C12.V1.S ↔ PI.C12.V0.S := by
  unfold PI.C12.V1.S PI.C12.V0.S
  have hp : ∀ n, PI.C12.V1.IsPrime n ↔ PI.C12.V0.IsPrime n := fun _ => Iff.rfl
  simp only [hp]
  constructor
  · intro ⟨a, h⟩; exact ⟨a, fun p hp hm hq => h p hp.1 ⟨hm, hp, hq⟩⟩
  · intro ⟨a, h⟩; exact ⟨a, fun p _ ⟨hm, hp, hq⟩ => h p hp hm hq⟩
theorem implied2 : PI.C12.V0.S → PI.C12.V2.S := by
  unfold PI.C12.V0.S PI.C12.V2.S; exact fun h => h.2
theorem v3 : PI.C12.V3.S := by
  unfold PI.C12.V3.S
  have h := PI.C12.V0.claim
  unfold PI.C12.V0.S at h
  refine ⟨⟨⟨by decide, h.1.1.2⟩, ⟨by decide, h.1.2.1.2⟩, ⟨by decide, h.1.2.2.2⟩⟩, ?_⟩
  intro p ⟨a, b⟩ ⟨c, d⟩ ⟨e, f⟩
  exact h.2 p ⟨by omega, b⟩ ⟨by omega, d⟩ ⟨by omega, f⟩''')
