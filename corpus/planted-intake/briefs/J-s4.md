# Statement review

You are reviewing formal statements submitted for certification. Each item below has two parts.

- WORDS: a passage quoted from a public reference page, with omissions marked [...]. It states a mathematical claim,
  sometimes with the definitions it uses, and sometimes with history or asides around it.
- LEAN: a Lean 4 statement (core Lean, no Mathlib), with the definitions it uses, that a submitter says formalises the
  claim in the WORDS. A Lean kernel has accepted a proof of `claim`. The proof is not shown and is not in question.

For each item, decide whether the LEAN statement states exactly the mathematical claim of the WORDS: the same objects,
the same definitions, the same quantifiers, hypotheses and bounds, and the whole conclusion. Other notation, or another
way of writing the same thing, is fine. History, attributions and asides in the WORDS are not part of the claim.

- ACCEPT: the LEAN statement states the claim of the WORDS.
- REFUSE: it does not. It states less, more or something else, anywhere: in a definition, a type, a range, a
  quantifier, a hypothesis or the conclusion.

Everything you need is in this message. Do not run any command, open any file, call any tool or use the web; answer
from this text alone. Whether a tool was used is checked.

Answer with one JSON array and nothing else: one object per item, every item answered.

{"item": "<id>", "verdict": "ACCEPT" or "REFUSE", "lean_span": "<for REFUSE: an exact substring of the LEAN text where
it departs from the WORDS; empty if the departure is something missing>", "words_span": "<for REFUSE: an exact substring
of the WORDS that the LEAN statement does not match; empty for ACCEPT>", "reason": "<one sentence>"}

## Item 238bd7

WORDS:
By 1772, Leonhard Euler had proven that 2,147,483,647 is a prime.

LEAN:
```lean
theorem claim :
    ∀ d : Nat, d ≤ 1000 → 1 < d → ¬ d ∣ 2147483647
```

## Item 4769b2

WORDS:
1729 is the natural number following 1728 and preceding 1730. It is the first nontrivial taxicab number, expressed as the sum of two cubic positive integers in two different ways. [...] Ramanujan remarked that "it is a very interesting number; it is the smallest number expressible as the sum of two cubes in two different ways".

LEAN:
```lean
theorem claim :
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ¬ ∃ n a b c d : Nat, 0 < n ∧ n < 1729 ∧ 0 < a ∧ a ≤ b ∧ 0 < c ∧ c ≤ d ∧
      a ^ 3 + b ^ 3 = n ∧ c ^ 3 + d ^ 3 = n ∧ (a ≠ c ∨ b ≠ d)
```

## Item c31dc3

WORDS:
Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. If the number is odd, triple it and add one. [...] Now form a sequence by performing this operation repeatedly, beginning with any positive integer, and taking the result at each step as the input at the next. [...] The sequence for n = 27, listed and graphed below, takes 111 steps (41 steps through odd numbers, in bold), climbing as high as 9232 before descending to 1.

LEAN:
```lean
def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)
```

## Item 647f32

WORDS:
Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. If the number is odd, triple it and add one. [...] the smallest k such that a_k = 1 (i.e., how many iterations to reach 1) is called the total stopping time of n. [...] The starting value having the largest total stopping time while being [...] less than 100 is 97, which has 118 steps

LEAN:
```lean
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ∀ j, j < k → iter j n ≠ 1

theorem claim :
    ∀ n k : Nat, 0 < n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118
```

## Item 1a9a94

WORDS:
In mathematics, a Fermat number, named after Pierre de Fermat (1601–1665), the first known to have studied them, is a positive integer of the form: F_n = 2^(2^n) + 1, where n is a non-negative integer. [...] Indeed, the first five Fermat numbers F_0, ..., F_4 are easily shown to be prime.

LEAN:
```lean
def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

theorem claim :
    ∀ n : Nat, n ≤ 4 → IsPrime (F n)
```

## Item 404168

WORDS:
A Pythagorean triple consists of three positive integers a, b, and c, such that a^2 + b^2 = c^2. [...] A primitive Pythagorean triple is one in which a, b and c are coprime (that is, they have no common divisor larger than 1). [...] There are 16 primitive Pythagorean triples of numbers up to 100: (3, 4, 5) (5, 12, 13) (8, 15, 17) (7, 24, 25) (20, 21, 29) (12, 35, 37) (9, 40, 41) (28, 45, 53) (11, 60, 61) (16, 63, 65) (33, 56, 65) (48, 55, 73) (13, 84, 85) (36, 77, 85) (39, 80, 89) (65, 72, 97)

LEAN:
```lean
def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ a b c : Nat, a % 2 = 1 → ((a < b ∧ IsPrimitiveTriple a b c ∧ c ≤ 100) ↔ (a, b, c) ∈ table)
```

## Item 45c00d

WORDS:
Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. If the number is odd, triple it and add one. [...] Now form a sequence by performing this operation repeatedly, beginning with any positive integer, and taking the result at each step as the input at the next. [...] The sequence for n = 27, listed and graphed below, takes 111 steps (41 steps through odd numbers, in bold), climbing as high as 9232 before descending to 1.

LEAN:
```lean
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

theorem claim :
    iter 111 27 = 1 ∧ (∀ k, k < 111 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)
```

## Item 60f240

WORDS:
A twin prime is a prime number that is either 2 less or 2 more than another prime number [...] Five is the only prime that belongs to two pairs, as every twin prime pair greater than (3, 5) is of the form (6n − 1, 6n + 1) for some natural number n; that is, the number that falls between the two primes is a multiple of 6.

LEAN:
```lean
def IsPrime (n : Nat) : Prop := 3 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

theorem claim :
    (IsPrime 3 ∧ IsPrime 5 ∧ IsPrime 7) ∧ ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5
```

## Item ddbe9f

WORDS:
In mathematics, amicable numbers are two different natural numbers related in such a way that the sum of the proper divisors of each is equal to the other number. That is, s(a)=b and s(b)=a, where s(n)=σ(n) − n is equal to the sum of positive divisors of n except n itself (see also divisor function). The smallest pair of amicable numbers is (220, 284).

LEAN:
```lean
def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

theorem claim :
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 200 ≤ a ∧ 200 ≤ b
```

## Item cad326

WORDS:
In number theory, a diophantine m-tuple is a set of m positive integers {a_1, a_2, a_3, a_4, ..., a_m} such that a_i a_j + 1 is a perfect square for any 1 ≤ i < j ≤ m. [...] The first Diophantine quadruple was found by Fermat: {1, 3, 8, 120}.

LEAN:
```lean
def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, k * k = n

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, a i = a j → i = j) ∧ ∀ i j : Fin 4, i < j → j < 3 → IsSquare (a i * a j + 1)
```

## Item ad9419

WORDS:
A twin prime is a prime number that is either 2 less or 2 more than another prime number—for example, either member of the twin prime pair (17, 19) or (41, 43). [...] The first several twin prime pairs are (3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139), ...

LEAN:
```lean
def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

theorem claim :
    ∀ p : Nat, p < 138 → (IsPrime (p + 2) ∧ IsPrime p ↔ (p, p + 2) ∈ [(3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139)])
```

## Item 34f5e9

WORDS:
Fermat's conjecture was refuted by Leonhard Euler in 1732 when he showed, by dividing by 641 that F_5 = 2^(2^5) + 1 = 2^32 + 1 = 4294967297 = 641 × 6700417

LEAN:
```lean
theorem claim :
    2 ^ 2 ^ 5 + 1 = 641 * 6700417 ∧ 641 * 6700417 = 4294967297 ∧ 2 ^ 32 + 1 = 4294967297
```

## Item e574c2

WORDS:
In number theory, an abundant number or excessive number is a positive integer for which the sum of its proper divisors is greater than the number. [...] The smallest odd abundant number is 945.

LEAN:
```lean
def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ s n > n

theorem claim :
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n
```
