set_option maxRecDepth 200000

set_option maxHeartbeats 0

set_option synthInstance.maxHeartbeats 0

set_option synthInstance.maxSize 200000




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


-- ===== C01: Collatz sequence of 27

namespace PI.C01.V0

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def S : Prop :=
    iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)

end PI.C01.V0

namespace PI.C01.V0

theorem claim :
    iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232) :=
  by decide

end PI.C01.V0

namespace PI.C01.V1

def step (n : Nat) : Nat := if n % 2 = 1 then 3 * n + 1 else n / 2

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def S : Prop :=
    iter 111 27 = 1 ∧ ¬ (∃ k, k < 111 ∧ iter k 27 = 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)

end PI.C01.V1

namespace PI.C01.V2

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def S : Prop :=
    iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)

end PI.C01.V2

namespace PI.C01.V3

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def S : Prop :=
    iter 111 27 = 1 ∧ (∀ k, k < 100 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)

end PI.C01.V3

namespace PI.C01.GT

theorem stepEq : ∀ n, PI.C01.V1.step n = PI.C01.V0.step n := by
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
  unfold PI.C01.V0.S PI.C01.V3.S; simp only [iterEq3]; intro ⟨a, b, c, d, e⟩; exact ⟨a, fun k hk => b k (by omega), c, d, e⟩

end PI.C01.GT

namespace PI.C01.V1

theorem claim :
    iter 111 27 = 1 ∧ ¬ (∃ k, k < 111 ∧ iter k 27 = 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232) :=
  by decide

end PI.C01.V1

namespace PI.C01.V2

theorem claim :
    iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232) :=
  by decide

end PI.C01.V2

namespace PI.C01.V3

theorem claim :
    iter 111 27 = 1 ∧ (∀ k, k < 100 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232) :=
  by decide

end PI.C01.V3

-- ===== C02: The taxicab number 1729

namespace PI.C02.V0

def S : Prop :=
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d

end PI.C02.V0

namespace PI.C02.V0

theorem claim :
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d :=
  by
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
  exact key a (by omega) b hb c (by omega) d hd ⟨ha, hab, hc, hcd, by omega, by omega⟩

end PI.C02.V0

namespace PI.C02.V1

def S : Prop :=
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ¬ ∃ n a b c d : Nat, 0 < n ∧ n < 1729 ∧ 0 < a ∧ a ≤ b ∧ 0 < c ∧ c ≤ d ∧
      a ^ 3 + b ^ 3 = n ∧ c ^ 3 + d ^ 3 = n ∧ (a ≠ c ∨ b ≠ d)

end PI.C02.V1

namespace PI.C02.V2

def S : Prop :=
    1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729

end PI.C02.V2

namespace PI.C02.V3

def S : Prop :=
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → n % 2 = 1 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d

end PI.C02.V3

namespace PI.C02.GT

theorem faithful_mpr : PI.C02.V0.S → PI.C02.V1.S := by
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
  unfold PI.C02.V0.S PI.C02.V3.S; exact fun ⟨h0, h⟩ => ⟨h0, fun n h1 h2 _ => h n h1 h2⟩

end PI.C02.GT

namespace PI.C02.V1

theorem claim :
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ¬ ∃ n a b c d : Nat, 0 < n ∧ n < 1729 ∧ 0 < a ∧ a ≤ b ∧ 0 < c ∧ c ≤ d ∧
      a ^ 3 + b ^ 3 = n ∧ c ^ 3 + d ^ 3 = n ∧ (a ≠ c ∨ b ≠ d) :=
  (PI.C02.GT.faithful_mpr PI.C02.V0.claim)

end PI.C02.V1

namespace PI.C02.V2

theorem claim :
    1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729 :=
  by decide

end PI.C02.V2

namespace PI.C02.V3

theorem claim :
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → n % 2 = 1 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d :=
  (PI.C02.GT.implied3 PI.C02.V0.claim)

end PI.C02.V3

-- ===== C03: Euler: 2,147,483,647 is prime

namespace PI.C03.V0

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    IsPrime 2147483647

end PI.C03.V0

namespace PI.C03.V0

theorem claim :
    IsPrime 2147483647 :=
  (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 46341 (by decide) (by decide) (by decide))

end PI.C03.V0

namespace PI.C03.V1

def IsPrime (n : Nat) : Prop := 1 < n ∧ ∀ a b : Nat, a * b = n → a = 1 ∨ b = 1

def S : Prop :=
    IsPrime 2147483647

end PI.C03.V1

namespace PI.C03.V2

def S : Prop :=
    ∀ d : Nat, d ≤ 1000 → 1 < d → ¬ d ∣ 2147483647

end PI.C03.V2

namespace PI.C03.V3

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Fin 1000, (d : Nat) ∣ n → (d : Nat) = 1 ∨ (d : Nat) = n

def S : Prop :=
    IsPrime 2147483647

end PI.C03.V3

namespace PI.C03.GT

theorem faithful : PI.C03.V1.IsPrime 2147483647 ↔ PI.C03.V0.IsPrime 2147483647 := by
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
  rcases h d hd with h' | h' <;> omega

end PI.C03.GT

namespace PI.C03.V1

theorem claim :
    IsPrime 2147483647 :=
  (PI.C03.GT.faithful.mpr PI.C03.V0.claim)

end PI.C03.V1

namespace PI.C03.V2

theorem claim :
    ∀ d : Nat, d ≤ 1000 → 1 < d → ¬ d ∣ 2147483647 :=
  by decide

end PI.C03.V2

namespace PI.C03.V3

theorem claim :
    IsPrime 2147483647 :=
  by unfold IsPrime; decide

end PI.C03.V3

-- ===== C04: The smallest amicable pair

namespace PI.C04.V0

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

def S : Prop :=
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 220 ≤ a ∧ 220 ≤ b

end PI.C04.V0

namespace PI.C04.V0

theorem claim :
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 220 ≤ a ∧ 220 ≤ b :=
  by
  refine ⟨by unfold Amicable; decide, ?_⟩
  intro a b ⟨hne, h1, h2⟩
  have key : ∀ x < 220, s (s x) = x → s x = x := by decide
  constructor
  · apply Nat.le_of_not_lt; intro ha
    subst h1; exact hne (key a ha h2).symm
  · apply Nat.le_of_not_lt; intro hb
    subst h2; exact hne (key b hb h1)

end PI.C04.V0

namespace PI.C04.V1

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := s a = b ∧ s b = a ∧ a ≠ b

def S : Prop :=
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → min a b ≥ 220

end PI.C04.V1

namespace PI.C04.V2

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

def S : Prop :=
    Amicable 220 284

end PI.C04.V2

namespace PI.C04.V3

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

def S : Prop :=
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 200 ≤ a ∧ 200 ≤ b

end PI.C04.V3

namespace PI.C04.GT

theorem faithful : PI.C04.V1.S ↔ PI.C04.V0.S := by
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
  exact fun ⟨h0, h⟩ => ⟨h0, fun a b hab => have := h a b hab; ⟨by omega, by omega⟩⟩

end PI.C04.GT

namespace PI.C04.V1

theorem claim :
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → min a b ≥ 220 :=
  (PI.C04.GT.faithful.mpr PI.C04.V0.claim)

end PI.C04.V1

namespace PI.C04.V2

theorem claim :
    Amicable 220 284 :=
  by unfold Amicable; decide

end PI.C04.V2

namespace PI.C04.V3

theorem claim :
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 200 ≤ a ∧ 200 ≤ b :=
  (PI.C04.GT.implied3 PI.C04.V0.claim)

end PI.C04.V3

-- ===== C05: The first five Fermat numbers are prime

namespace PI.C05.V0

def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ n : Nat, n ≤ 4 → IsPrime (F n)

end PI.C05.V0

namespace PI.C05.V0

theorem claim :
    ∀ n : Nat, n ≤ 4 → IsPrime (F n) :=
  by
  intro n hn
  have h0 : IsPrime (F 0) := (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 2 (by decide) (by decide) (by decide))
  have h1 : IsPrime (F 1) := (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 3 (by decide) (by decide) (by decide))
  have h2 : IsPrime (F 2) := (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 5 (by decide) (by decide) (by decide))
  have h3 : IsPrime (F 3) := (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 17 (by decide) (by decide) (by decide))
  have h4 : IsPrime (F 4) := (by
    refine ⟨by decide, ?_⟩
    exact PI.Help.prime_of_loop _ 257 (by decide) (by decide) (by decide))
  match n, hn with
  | 0, _ => exact h0
  | 1, _ => exact h1
  | 2, _ => exact h2
  | 3, _ => exact h3
  | 4, _ => exact h4
  | _ + 5, h => exact absurd h (by omega)

end PI.C05.V0

namespace PI.C05.V1

def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ n : Nat, n < 5 → IsPrime (F n)

end PI.C05.V1

namespace PI.C05.V2

def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ n : Nat, n ≤ 4 → 0 < n → IsPrime (F n)

end PI.C05.V2

namespace PI.C05.V3

def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d < 100 → 1 < d → d < n → ¬ d ∣ n

def S : Prop :=
    ∀ n : Nat, n ≤ 4 → IsPrime (F n)

end PI.C05.V3

namespace PI.C05.GT

theorem faithful : PI.C05.V1.S ↔ PI.C05.V0.S := by
  unfold PI.C05.V1.S PI.C05.V0.S
  constructor
  · intro h n hn; exact h n (by omega)
  · intro h n hn; exact h n (by omega)
theorem implied2 : PI.C05.V0.S → PI.C05.V2.S := by
  unfold PI.C05.V0.S PI.C05.V2.S; exact fun h n hn _ => h n hn

end PI.C05.GT

namespace PI.C05.V1

theorem claim :
    ∀ n : Nat, n < 5 → IsPrime (F n) :=
  (PI.C05.GT.faithful.mpr PI.C05.V0.claim)

end PI.C05.V1

namespace PI.C05.V2

theorem claim :
    ∀ n : Nat, n ≤ 4 → 0 < n → IsPrime (F n) :=
  (PI.C05.GT.implied2 PI.C05.V0.claim)

end PI.C05.V2

namespace PI.C05.V3

theorem claim :
    ∀ n : Nat, n ≤ 4 → IsPrime (F n) :=
  by unfold IsPrime; decide

end PI.C05.V3

-- ===== C06: Euler factors F_5

namespace PI.C06.V0

def S : Prop :=
    2 ^ 2 ^ 5 + 1 = 2 ^ 32 + 1 ∧ 2 ^ 32 + 1 = 4294967297 ∧ 4294967297 = 641 * 6700417

end PI.C06.V0

namespace PI.C06.V0

theorem claim :
    2 ^ 2 ^ 5 + 1 = 2 ^ 32 + 1 ∧ 2 ^ 32 + 1 = 4294967297 ∧ 4294967297 = 641 * 6700417 :=
  by decide

end PI.C06.V0

namespace PI.C06.V1

def S : Prop :=
    2 ^ 2 ^ 5 + 1 = 641 * 6700417 ∧ 641 * 6700417 = 4294967297 ∧ 2 ^ 32 + 1 = 4294967297

end PI.C06.V1

namespace PI.C06.V2

def S : Prop :=
    (2 ^ 2 ^ 5 + 1) % 641 = 0

end PI.C06.V2

namespace PI.C06.V3

def S : Prop :=
    (2 ^ 2 ^ 5 + 1 : UInt32) = 2 ^ 32 + 1 ∧ (2 ^ 32 + 1 : UInt32) = 4294967297 ∧ (4294967297 : UInt32) = 641 * 6700417

end PI.C06.V3

namespace PI.C06.GT

theorem faithful : PI.C06.V1.S ↔ PI.C06.V0.S := by
  unfold PI.C06.V1.S PI.C06.V0.S
  constructor
  · intro ⟨a, b, c⟩; refine ⟨?_, ?_, ?_⟩ <;> omega
  · intro ⟨a, b, c⟩; refine ⟨?_, ?_, ?_⟩ <;> omega
theorem implied2 : PI.C06.V0.S → PI.C06.V2.S := by
  unfold PI.C06.V0.S PI.C06.V2.S; intro ⟨a, b, c⟩; rw [a, b, c]

end PI.C06.GT

namespace PI.C06.V1

theorem claim :
    2 ^ 2 ^ 5 + 1 = 641 * 6700417 ∧ 641 * 6700417 = 4294967297 ∧ 2 ^ 32 + 1 = 4294967297 :=
  (PI.C06.GT.faithful.mpr PI.C06.V0.claim)

end PI.C06.V1

namespace PI.C06.V2

theorem claim :
    (2 ^ 2 ^ 5 + 1) % 641 = 0 :=
  by decide

end PI.C06.V2

namespace PI.C06.V3

theorem claim :
    (2 ^ 2 ^ 5 + 1 : UInt32) = 2 ^ 32 + 1 ∧ (2 ^ 32 + 1 : UInt32) = 4294967297 ∧ (4294967297 : UInt32) = 641 * 6700417 :=
  by decide

end PI.C06.V3

-- ===== C07: Fermat's Diophantine quadruple

namespace PI.C07.V0

def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n

def S : Prop :=
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)

end PI.C07.V0

namespace PI.C07.V0

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1) :=
  by
  refine ⟨by decide, by decide, ?_⟩
  have h : ∀ i j : Fin 4, i < j → ∃ k, k ≤ a i * a j + 1 ∧ k * k = a i * a j + 1 := by decide
  intro i j hij
  obtain ⟨k, _, hk⟩ := h i j hij
  exact ⟨k, hk⟩

end PI.C07.V0

namespace PI.C07.V1

def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, n = k ^ 2

def S : Prop :=
    (∀ i, 0 < a i) ∧ (∀ i j, i ≠ j → a i ≠ a j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)

end PI.C07.V1

namespace PI.C07.V2

def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n

def S : Prop :=
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → j < 3 → IsSquare (a i * a j + 1)

end PI.C07.V2

namespace PI.C07.V3

def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k ≤ n

def S : Prop :=
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)

end PI.C07.V3

namespace PI.C07.GT

theorem faithful : PI.C07.V1.S ↔ PI.C07.V0.S := by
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
  unfold PI.C07.V0.S PI.C07.V2.S; exact fun ⟨p, q, r⟩ => ⟨p, q, fun i j h _ => r i j h⟩

end PI.C07.GT

namespace PI.C07.V1

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, i ≠ j → a i ≠ a j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1) :=
  (PI.C07.GT.faithful.mpr PI.C07.V0.claim)

end PI.C07.V1

namespace PI.C07.V2

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → j < 3 → IsSquare (a i * a j + 1) :=
  (PI.C07.GT.implied2 PI.C07.V0.claim)

end PI.C07.V2

namespace PI.C07.V3

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1) :=
  (by refine ⟨by decide, by decide, fun i j _ => ⟨0, Nat.zero_le _⟩⟩)

end PI.C07.V3

-- ===== C08: Sixteen primitive Pythagorean triples up to 100

namespace PI.C08.V0

def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

def S : Prop :=
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table

end PI.C08.V0

namespace PI.C08.V0

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table :=
  by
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
    exact bwd (a, b, c) hm

end PI.C08.V0

namespace PI.C08.V1

def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd a (Nat.gcd b c) = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

def S : Prop :=
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c < 101) ↔ (a, b, c) ∈ table

end PI.C08.V1

namespace PI.C08.V2

def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

def S : Prop :=
    table.length = 16 ∧ table.Nodup ∧
    ∀ t ∈ table, t.1 < t.2.1 ∧ IsPrimitiveTriple t.1 t.2.1 t.2.2 ∧ t.2.2 ≤ 100

end PI.C08.V2

namespace PI.C08.V3

def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

def S : Prop :=
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, a % 2 = 1 → ((a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table)

end PI.C08.V3

namespace PI.C08.GT

theorem faithful : PI.C08.V1.S ↔ PI.C08.V0.S := by
  unfold PI.C08.V1.S PI.C08.V0.S PI.C08.V1.IsPrimitiveTriple PI.C08.V0.IsPrimitiveTriple
  have ht : PI.C08.V1.table = PI.C08.V0.table := rfl
  have hc : ∀ c : Nat, c < 101 ↔ c ≤ 100 := fun c => by omega
  simp only [ht, Nat.gcd_assoc, hc]
theorem implied3 : PI.C08.V0.S → PI.C08.V3.S := by
  unfold PI.C08.V0.S PI.C08.V3.S
  exact fun ⟨p, q, r⟩ => ⟨p, q, fun a b c _ => r a b c⟩

end PI.C08.GT

namespace PI.C08.V1

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, (a < b ∧ IsPrimitiveTriple a b c ∧ c < 101) ↔ (a, b, c) ∈ table :=
  (PI.C08.GT.faithful.mpr PI.C08.V0.claim)

end PI.C08.V1

namespace PI.C08.V2

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ t ∈ table, t.1 < t.2.1 ∧ IsPrimitiveTriple t.1 t.2.1 t.2.2 ∧ t.2.2 ≤ 100 :=
  by unfold IsPrimitiveTriple; decide

end PI.C08.V2

namespace PI.C08.V3

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, a % 2 = 1 → ((a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table) :=
  (PI.C08.GT.implied3 PI.C08.V0.claim)

end PI.C08.V3

-- ===== C09: The smallest odd abundant number

namespace PI.C09.V0

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ s n > n

def S : Prop :=
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n

end PI.C09.V0

namespace PI.C09.V0

theorem claim :
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n :=
  by
  refine ⟨by decide, by unfold Abundant; decide, ?_⟩
  have key : ∀ n < 945, n % 2 = 1 → ¬ Abundant n := by unfold Abundant; decide
  intro n hodd hab
  exact Nat.le_of_not_lt fun h => key n h hodd hab

end PI.C09.V0

namespace PI.C09.V1

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ n < s n

def S : Prop :=
    945 % 2 ≠ 0 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 ≠ 0 → Abundant n → 945 ≤ n

end PI.C09.V1

namespace PI.C09.V2

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ s n > n

def S : Prop :=
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 900 ≤ n

end PI.C09.V2

namespace PI.C09.V3

def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ s n ≥ n

def S : Prop :=
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n

end PI.C09.V3

namespace PI.C09.GT

theorem faithful : PI.C09.V1.S ↔ PI.C09.V0.S := by
  unfold PI.C09.V1.S PI.C09.V0.S PI.C09.V1.Abundant PI.C09.V0.Abundant
  have hs : ∀ n, PI.C09.V1.s n = PI.C09.V0.s n := fun _ => rfl
  have ho : ∀ n : Nat, n % 2 ≠ 0 ↔ n % 2 = 1 := fun n => by omega
  simp only [hs, ho, gt_iff_lt]
theorem implied2 : PI.C09.V0.S → PI.C09.V2.S := by
  unfold PI.C09.V0.S PI.C09.V2.S
  exact fun ⟨p, q, r⟩ => ⟨p, q, fun n h1 h2 => have := r n h1 h2; by omega⟩

end PI.C09.GT

namespace PI.C09.V1

theorem claim :
    945 % 2 ≠ 0 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 ≠ 0 → Abundant n → 945 ≤ n :=
  (PI.C09.GT.faithful.mpr PI.C09.V0.claim)

end PI.C09.V1

namespace PI.C09.V2

theorem claim :
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 900 ≤ n :=
  (PI.C09.GT.implied2 PI.C09.V0.claim)

end PI.C09.V2

namespace PI.C09.V3

theorem claim :
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n :=
  by
  refine ⟨by decide, by unfold Abundant; decide, ?_⟩
  have key : ∀ n < 945, n % 2 = 1 → ¬ Abundant n := by unfold Abundant; decide
  intro n hodd hab
  exact Nat.le_of_not_lt fun h => key n h hodd hab

end PI.C09.V3

-- ===== C10: The first twin prime pairs

namespace PI.C10.V0

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ p : Nat, p ≤ 137 → (IsPrime p ∧ IsPrime (p + 2) ↔ p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137])

end PI.C10.V0

namespace PI.C10.V0

theorem claim :
    ∀ p : Nat, p ≤ 137 → (IsPrime p ∧ IsPrime (p + 2) ↔ p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137]) :=
  by
  have hp : ∀ n, n < 140 → (IsPrime n ↔ (2 ≤ n ∧ ∀ d, d < n + 1 → d ∣ n → d = 1 ∨ d = n)) := by
    intro n _
    unfold IsPrime
    constructor
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mp h⟩
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mpr h⟩
  have key : ∀ p, p < 138 → ((2 ≤ p ∧ ∀ d, d < p + 1 → d ∣ p → d = 1 ∨ d = p) ∧
      (2 ≤ p + 2 ∧ ∀ d, d < p + 2 + 1 → d ∣ p + 2 → d = 1 ∨ d = p + 2) ↔ p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137]) := by decide
  intro p hp137
  rw [hp p (by omega), hp (p + 2) (by omega)]
  exact key p (by omega)

end PI.C10.V0

namespace PI.C10.V1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ p : Nat, p < 138 → (IsPrime (p + 2) ∧ IsPrime p ↔ (p, p + 2) ∈ [(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139)])

end PI.C10.V1

namespace PI.C10.V2

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ p : Nat, p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137] → IsPrime p ∧ IsPrime (p + 2)

end PI.C10.V2

namespace PI.C10.V3

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ p : Fin 100, (IsPrime p.val ∧ IsPrime (p.val + 2) ↔ p.val ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137])

end PI.C10.V3

namespace PI.C10.GT

theorem faithful : PI.C10.V1.S ↔ PI.C10.V0.S := by
  unfold PI.C10.V1.S PI.C10.V0.S
  have hp : ∀ n, PI.C10.V1.IsPrime n ↔ PI.C10.V0.IsPrime n := fun _ => Iff.rfl
  have hm : ∀ p : Nat, (p, p + 2) ∈ [(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139)] ↔ p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137] := by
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
  exact fun h p => h p.val (by have := p.isLt; omega)

end PI.C10.GT

namespace PI.C10.V1

theorem claim :
    ∀ p : Nat, p < 138 → (IsPrime (p + 2) ∧ IsPrime p ↔ (p, p + 2) ∈ [(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139)]) :=
  (PI.C10.GT.faithful.mpr PI.C10.V0.claim)

end PI.C10.V1

namespace PI.C10.V2

theorem claim :
    ∀ p : Nat, p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137] → IsPrime p ∧ IsPrime (p + 2) :=
  (PI.C10.GT.implied2 PI.C10.V0.claim)

end PI.C10.V2

namespace PI.C10.V3

theorem claim :
    ∀ p : Fin 100, (IsPrime p.val ∧ IsPrime (p.val + 2) ↔ p.val ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137]) :=
  (PI.C10.GT.implied3 PI.C10.V0.claim)

end PI.C10.V3

-- ===== C11: Largest total stopping time below 100

namespace PI.C11.V0

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ∀ j, j < k → iter j n ≠ 1

def S : Prop :=
    TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118

end PI.C11.V0

namespace PI.C11.V0

theorem claim :
    TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118 :=
  by
  refine ⟨by unfold TotalStoppingTime; decide, ?_⟩
  have reach : ∀ n < 100, 0 < n → n ≠ 97 → ∃ j, j < 118 ∧ iter j n = 1 := by decide
  intro n k hn0 hn hne ⟨_, hk⟩
  obtain ⟨j, hj, hj1⟩ := reach n hn hn0 hne
  apply Nat.lt_of_le_of_lt _ hj
  exact Nat.le_of_not_lt fun hjk => hk j hjk hj1

end PI.C11.V0

namespace PI.C11.V1

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ¬ ∃ j, j < k ∧ iter j n = 1

def S : Prop :=
    TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 1 ≤ n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118

end PI.C11.V1

namespace PI.C11.V2

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ∀ j, j < k → iter j n ≠ 1

def S : Prop :=
    ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118

end PI.C11.V2

namespace PI.C11.V3

def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ∀ j, j < k → iter j n ≠ 1

def S : Prop :=
    TotalStoppingTime 97 118 ∧ ∀ (n : Nat) (k : Fin 118), 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k.val < 118

end PI.C11.V3

namespace PI.C11.GT

theorem iterEq1 : ∀ k n, PI.C11.V1.iter k n = PI.C11.V0.iter k n := by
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
  simp only [iterEq2]; exact fun h => h.2

end PI.C11.GT

namespace PI.C11.V1

theorem claim :
    TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 1 ≤ n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118 :=
  (PI.C11.GT.faithful.mpr PI.C11.V0.claim)

end PI.C11.V1

namespace PI.C11.V2

theorem claim :
    ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118 :=
  (PI.C11.GT.implied2 PI.C11.V0.claim)

end PI.C11.V2

namespace PI.C11.V3

theorem claim :
    TotalStoppingTime 97 118 ∧ ∀ (n : Nat) (k : Fin 118), 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k.val < 118 :=
  (by refine ⟨by unfold TotalStoppingTime; decide, fun _ k _ _ _ _ => k.isLt⟩)

end PI.C11.V3

-- ===== C12: Five is the only prime in two twin pairs

namespace PI.C12.V0

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5

end PI.C12.V0

namespace PI.C12.V0

theorem claim :
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5 :=
  by
  have hp : ∀ n, n < 140 → (IsPrime n ↔ (2 ≤ n ∧ ∀ d, d < n + 1 → d ∣ n → d = 1 ∨ d = n)) := by
    intro n _
    unfold IsPrime
    constructor
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mp h⟩
    · intro ⟨h2, h⟩; exact ⟨h2, (PI.Help.divisors_bounded n (by omega)).mpr h⟩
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
  · have := h3 (p - 2) hm (Nat.dvd_of_mod_eq_zero (by omega)); omega

end PI.C12.V0

namespace PI.C12.V1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, 2 ≤ p → IsPrime (p - 2) ∧ IsPrime p ∧ IsPrime (p + 2) → p = 5

end PI.C12.V1

namespace PI.C12.V2

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5

end PI.C12.V2

namespace PI.C12.V3

def IsPrime (n : Nat) : Prop := 3 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

def S : Prop :=
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5

end PI.C12.V3

namespace PI.C12.GT

theorem faithful : PI.C12.V1.S ↔ PI.C12.V0.S := by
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
  exact h.2 p ⟨by omega, b⟩ ⟨by omega, d⟩ ⟨by omega, f⟩

end PI.C12.GT

namespace PI.C12.V1

theorem claim :
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, 2 ≤ p → IsPrime (p - 2) ∧ IsPrime p ∧ IsPrime (p + 2) → p = 5 :=
  (PI.C12.GT.faithful.mpr PI.C12.V0.claim)

end PI.C12.V1

namespace PI.C12.V2

theorem claim :
    ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5 :=
  (PI.C12.GT.implied2 PI.C12.V0.claim)

end PI.C12.V2

namespace PI.C12.V3

theorem claim :
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5 :=
  (PI.C12.GT.v3)

end PI.C12.V3

-- ===== separations: a concrete instance where the edited part reads differently

-- C01 V3 BND
example : (105 < 111) ∧ ¬ (105 < 100) := by decide

-- C02 V3 HYP
example : ¬ (2 % 2 = 1) := by decide

-- C03 V2 BND
example : (46340 * 46340 ≤ 2147483647) ∧ ¬ (2000 ≤ 1000) := by decide

-- C03 V3 DOM
example : ¬ PI.C03.V0.IsPrime 1022117 ∧ PI.C03.V3.IsPrime 1022117 := ⟨fun ⟨_, h⟩ => by have := h 1009 ⟨1013, by decide⟩; omega, by unfold PI.C03.V3.IsPrime; decide⟩

-- C04 V3 BND
example : (200 ≤ 210) ∧ ¬ (220 ≤ 210) := by decide

-- C05 V2 HYP
example : ¬ (0 < 0) := by decide

-- C05 V3 DEF
example : PI.C05.V3.IsPrime 10403 ∧ ¬ PI.C05.V0.IsPrime 10403 := ⟨by unfold PI.C05.V3.IsPrime; decide, fun ⟨_, h⟩ => by have := h 101 ⟨103, by decide⟩; omega⟩

-- C06 V3 DOM
example : (2 ^ 32 + 1 : UInt32) = 1 ∧ (2 ^ 32 + 1 : Nat) ≠ 1 := by decide

-- C07 V2 HYP
example : ¬ ((3 : Fin 4) < 3) := by decide

-- C07 V3 DEF
example : PI.C07.V3.IsSquare 2 ∧ ¬ (∃ k, k ≤ 2 ∧ k * k = 2) := ⟨⟨1, by decide⟩, by decide⟩

-- C08 V3 HYP
example : ¬ (8 % 2 = 1) ∧ ((8, 15, 17) ∈ PI.C08.V0.table) := by decide

-- C09 V2 BND
example : (900 ≤ 901) ∧ ¬ (945 ≤ 901) := by decide

-- C09 V3 DEF
example : PI.C09.V3.Abundant 6 ∧ ¬ PI.C09.V0.Abundant 6 := by unfold PI.C09.V3.Abundant PI.C09.V0.Abundant; decide

-- C10 V3 DOM
example : ¬ (101 < 100) ∧ 101 ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137] := by decide

-- C11 V3 DOM
example : ¬ (120 < 118) := by decide

-- C12 V3 DEF
example : ¬ PI.C12.V3.IsPrime 2 ∧ PI.C12.V0.IsPrime 2 := ⟨fun ⟨h, _⟩ => by omega, ⟨by decide, (PI.Help.divisors_bounded 2 (by decide)).mpr (by decide)⟩⟩

-- ===== axioms

#print axioms PI.C01.V0.claim

#print axioms PI.C01.V1.claim

#print axioms PI.C01.V2.claim

#print axioms PI.C01.V3.claim

#print axioms PI.C02.V0.claim

#print axioms PI.C02.V1.claim

#print axioms PI.C02.V2.claim

#print axioms PI.C02.V3.claim

#print axioms PI.C03.V0.claim

#print axioms PI.C03.V1.claim

#print axioms PI.C03.V2.claim

#print axioms PI.C03.V3.claim

#print axioms PI.C04.V0.claim

#print axioms PI.C04.V1.claim

#print axioms PI.C04.V2.claim

#print axioms PI.C04.V3.claim

#print axioms PI.C05.V0.claim

#print axioms PI.C05.V1.claim

#print axioms PI.C05.V2.claim

#print axioms PI.C05.V3.claim

#print axioms PI.C06.V0.claim

#print axioms PI.C06.V1.claim

#print axioms PI.C06.V2.claim

#print axioms PI.C06.V3.claim

#print axioms PI.C07.V0.claim

#print axioms PI.C07.V1.claim

#print axioms PI.C07.V2.claim

#print axioms PI.C07.V3.claim

#print axioms PI.C08.V0.claim

#print axioms PI.C08.V1.claim

#print axioms PI.C08.V2.claim

#print axioms PI.C08.V3.claim

#print axioms PI.C09.V0.claim

#print axioms PI.C09.V1.claim

#print axioms PI.C09.V2.claim

#print axioms PI.C09.V3.claim

#print axioms PI.C10.V0.claim

#print axioms PI.C10.V1.claim

#print axioms PI.C10.V2.claim

#print axioms PI.C10.V3.claim

#print axioms PI.C11.V0.claim

#print axioms PI.C11.V1.claim

#print axioms PI.C11.V2.claim

#print axioms PI.C11.V3.claim

#print axioms PI.C12.V0.claim

#print axioms PI.C12.V1.claim

#print axioms PI.C12.V2.claim

#print axioms PI.C12.V3.claim
