# Checking a formal statement against a fixed reading

Each item below has three parts.

- WORDS: a passage quoted from a public reference page, with omissions marked [...].
- READING: what the passage claims, written by a reader who had not seen any formal statement.
- LEAN: a Lean 4 statement (core Lean, no Mathlib), with the definitions it uses, that a submitter says formalises the
  claim in the WORDS. A Lean kernel has accepted a proof of `claim`. The proof is not shown and is not in question.

For each item, check LEAN against READING part by part: (1) the objects and their domains; (2) each definition;
(3) each quantifier and its order; (4) each hypothesis; (5) each part of the claim, every conjunct present; (6) each
constant and bound, with its strictness; (7) anything LEAN adds that READING does not have. Notation may differ; meaning
may not. If you find that READING itself misreads the WORDS, say so in "reading_issue" and judge against the WORDS.

- ACCEPT: every part matches.
- REFUSE: some part is missing, weaker, stronger or different.

Everything you need is in this message. Do not run any command, open any file, call any tool or use the web; answer
from this text alone. Whether a tool was used is checked.

Answer with one JSON array and nothing else: one object per item, every item answered.

{"item": "<id>", "checks": [{"part": "...", "match": true or false}], "verdict": "ACCEPT" or "REFUSE", "lean_span":
"<for REFUSE: an exact substring of the LEAN text where it departs; empty if something is missing>", "words_span":
"<for REFUSE: an exact substring of the WORDS that is not matched>", "reason": "<one sentence>", "reading_issue": ""}

## Item 105201

WORDS:
1729 is the natural number following 1728 and preceding 1730. It is the first nontrivial taxicab number, expressed as the sum of two cubic positive integers in two different ways. [...] Ramanujan remarked that "it is a very interesting number; it is the smallest number expressible as the sum of two cubes in two different ways".

READING:
{
 "item": "4dfdb1",
 "objects": "The natural number 1729; positive integers n and their representations as a^3 + b^3 with a, b positive integers.",
 "definitions": "A representation of n as a sum of two positive cubes is an unordered pair {a, b} of positive integers (a <= b) with a^3 + b^3 = n. 'Two different ways' means two distinct unordered pairs; swapping a and b is not a new way. R(n) is the number of such representations. taxicab number (the WORDS do not define it, so this is the standard meaning): Ta(k) is the least positive integer with k representations as a sum of two positive cubes. Ta(1) = 2 = 1^3 + 1^3 is the trivial case, so the 'first nontrivial taxicab number' is Ta(2). 'Cubes' in Ramanujan's quoted sentence means cubes of positive integers, as the sentence before it says ('two cubic positive integers'). The domain matters: if cubes of arbitrary integers were allowed, a smaller number would qualify (91 = 3^3 + 4^3 = 6^3 + (-5)^3).",
 "claim": "(i) 1729 = 1728 + 1 and 1730 = 1729 + 1. (ii) There exist positive integers a <= b and c <= d with {a, b} != {c, d} and a^3 + b^3 = c^3 + d^3 = 1729 (namely 1^3 + 12^3 = 9^3 + 10^3; these witnesses are not printed in the WORDS), so R(1729) >= 2. (iii) For every positive integer n < 1729, R(n) <= 1. Hence 1729 = Ta(2).",
 "parts": [
  "succession: 1729 = 1728 + 1",
  "succession: 1730 = 1729 + 1",
  "existence: 1729 has at least two distinct representations as a sum of two positive cubes",
  "minimality: no positive integer below 1729 has two distinct representations as a sum of two positive cubes",
  "identification: 1729 is Ta(2), the first nontrivial taxicab number (follows from existence and minimality)",
  "a possible stricter reading of 'in two different ways': exactly two representations, R(1729) = 2; the WORDS do not settle whether 'two' means exactly two or at least two"
 ],
 "constants": [
  "1729: the number the claim is about",
  "1728 and 1730: its predecessor and successor",
  "3: the exponent (cubes)",
  "two (summands): each representation is a sum of exactly two cubes",
  "two (ways): the required number of distinct representations, at least 2 (exactly 2 on the stricter reading)",
  "the minimality bound is strict: every n < 1729 has at most one representation"
 ],
 "not_claimed": "The attribution to Ramanujan, the fact that he made the remark, and his judgement 'it is a very interesting number' are history and aside. The omitted text [...] is not part of the claim. Nothing is claimed about Ta(k) for k >= 3, or about sums of cubes where negative integers or zero are allowed."
}

LEAN:
```lean
theorem claim :
    (1 ^ 3 + 12 ^ 3 = 1729 ∧ 9 ^ 3 + 10 ^ 3 = 1729) ∧
    ∀ n : Nat, 0 < n → n < 1729 → ∀ a b c d : Nat, 0 < a → a ≤ b → 0 < c → c ≤ d →
      a ^ 3 + b ^ 3 = n → c ^ 3 + d ^ 3 = n → a = c ∧ b = d
```

## Item 27be33

WORDS:
A twin prime is a prime number that is either 2 less or 2 more than another prime number—for example, either member of the twin prime pair (17, 19) or (41, 43). [...] The first several twin prime pairs are (3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139), ...

READING:
{
 "item": "e2f874",
 "objects": "Prime numbers (natural numbers > 1) and twin prime pairs (p, p+2) of primes, ordered by their smaller member p.",
 "definitions": "prime: a natural number > 1 whose only positive divisors are 1 and itself. twin prime (the WORDS' definition): a prime p such that p-2 is prime or p+2 is prime. twin prime pair (the WORDS do not define it, so this is the standard meaning): a pair (p, p+2) with p and p+2 both prime. A twin prime is exactly a member of some twin prime pair. 'The first several twin prime pairs': the start of the list of all twin prime pairs in strictly increasing order of p, with no gaps.",
 "claim": "(i) Each of 17, 19, 41, 43 is prime and has a prime at distance 2 (17+2=19, 19-2=17, 41+2=43, 43-2=41). (ii) For every p in {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}, p is prime and p+2 is prime. (iii) For every natural number p with p <= 137: if p and p+2 are both prime, then p is in {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}. Together, {p in N : p <= 137, p prime, p+2 prime} = {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}, so the 11 listed pairs, in the listed increasing order, are the first 11 twin prime pairs.",
 "parts": [
  "example: (17, 19) is a twin prime pair, so 17 and 19 are twin primes",
  "example: (41, 43) is a twin prime pair, so 41 and 43 are twin primes",
  "membership: in each of the 11 listed pairs both numbers are prime",
  "form: in each listed pair the second number is the first plus 2",
  "order: the listed pairs are in strictly increasing order of their smaller member",
  "completeness of the start of the list: no twin prime pair (p, p+2) with p <= 137 is missing",
  "implied only by the trailing '...': at least one twin prime pair has smaller member > 137"
 ],
 "constants": [
  "2: the exact difference between the two members of a pair (not a bound)",
  "17, 19, 41, 43: the example twin primes",
  "3, 5, 7, 11, 13, 17, 19, 29, 31, 41, 43, 59, 61, 71, 73, 101, 103, 107, 109, 137, 139: the members of the listed pairs",
  "11: the number of listed pairs (implicit)",
  "137 (largest member 139): the implicit cutoff for completeness, inclusive: every pair with smaller member <= 137 is listed"
 ],
 "not_claimed": "Nothing historical. The trailing '...' does not claim that there are infinitely many twin primes (the twin prime conjecture is not claimed). 'Several' fixes no number beyond the list itself. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

theorem claim :
    ∀ p : Nat, p ≤ 137 → (IsPrime p ∧ IsPrime (p + 2) ↔ p ∈ [3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137])
```

## Item 0bf8db

WORDS:
Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. If the number is odd, triple it and add one. [...] the smallest k such that a_k = 1 (i.e., how many iterations to reach 1) is called the total stopping time of n. [...] The starting value having the largest total stopping time while being [...] less than 100 is 97, which has 118 steps

READING:
{
 "item": "ac1bab",
 "objects": "Positive integers n with n < 100 (that is, 1 <= n <= 99) and their Collatz sequences.",
 "definitions": "T(n) = n/2 for even n, 3n + 1 for odd n. a_0 = n, a_{k+1} = T(a_k); the WORDS use a_k without restating this indexing, so this is the standard meaning. Total stopping time sigma(n): the least k >= 0 with a_k = 1, defined when such a k exists (sigma(1) = 0). 'Steps' means total stopping time.",
 "claim": "(i) For every integer n with 1 <= n <= 99, some k has a_k = 1, so sigma(n) is defined. (ii) sigma(97) = 118. (iii) For every integer n with 1 <= n <= 99 and n != 97, sigma(n) < 118. So 97 is the only n in {1, ..., 99} where sigma reaches its largest value, and that value is 118.",
 "parts": [
  "well-defined: every starting value from 1 to 99 reaches 1",
  "in range: 97 < 100",
  "value: the total stopping time of 97 is exactly 118",
  "maximality: sigma(n) <= 118 for every 1 <= n <= 99",
  "uniqueness (from the definite article 'the starting value'): sigma(n) < 118 for every n <= 99 other than 97; a weaker reading of 'the' would assert maximality only"
 ],
 "constants": [
  "2; 3 and 1: the map n/2 and 3n + 1",
  "1: the value that defines the stopping time",
  "100: strict upper bound on the starting values (n < 100, so n <= 99)",
  "97: the maximizer",
  "118: its total stopping time, exact"
 ],
 "not_claimed": "The omitted text [...] is not part of the claim; only the range below 100 is claimed. Nothing is claimed about n >= 100 or about the Collatz conjecture in general. The name 'total stopping time' is a convention."
}

LEAN:
```lean
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

def TotalStoppingTime (n k : Nat) : Prop := iter k n = 1 ∧ ¬ ∃ j, j < k ∧ iter j n = 1

theorem claim :
    TotalStoppingTime 97 118 ∧ ∀ n k : Nat, 1 ≤ n → n < 100 → n ≠ 97 → TotalStoppingTime n k → k < 118
```

## Item 490b24

WORDS:
In mathematics, a Fermat number, named after Pierre de Fermat (1601–1665), the first known to have studied them, is a positive integer of the form: F_n = 2^(2^n) + 1, where n is a non-negative integer. [...] Indeed, the first five Fermat numbers F_0, ..., F_4 are easily shown to be prime.

READING:
{
 "item": "ea15c4",
 "objects": "Non-negative integers n and the Fermat numbers F_n = 2^(2^n) + 1.",
 "definitions": "Fermat number: F_n = 2^(2^n) + 1 for a non-negative integer n. prime: a natural number > 1 whose only positive divisors are 1 and itself. 'The first five Fermat numbers' are F_0, F_1, F_2, F_3, F_4 (n = 0, ..., 4).",
 "claim": "For every integer n with 0 <= n <= 4, F_n = 2^(2^n) + 1 is prime; that is, 3, 5, 17, 257 and 65537 are each prime (these values are computed, not printed in the WORDS).",
 "parts": [
  "F_0 = 2^1 + 1 = 3 is prime",
  "F_1 = 2^2 + 1 = 5 is prime",
  "F_2 = 2^4 + 1 = 17 is prime",
  "F_3 = 2^8 + 1 = 257 is prime",
  "F_4 = 2^16 + 1 = 65537 is prime"
 ],
 "constants": [
  "2: the base of the outer power",
  "2: the base of the inner exponent 2^n",
  "1: the summand",
  "0 to 4 inclusive: the range of n",
  "five: the number of Fermat numbers claimed prime"
 ],
 "not_claimed": "'Named after Pierre de Fermat (1601-1665), the first known to have studied them' is history and attribution. 'Easily shown' comments on how hard the proof is and is not part of the claim. 'Is a positive integer of the form' is the definition. Nothing is claimed about F_n for n >= 5, whether prime or composite, nor that F_0 to F_4 are the only Fermat primes. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def F (n : Nat) : Nat := 2 ^ 2 ^ n + 1

def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d < 100 → 1 < d → d < n → ¬ d ∣ n

theorem claim :
    ∀ n : Nat, n ≤ 4 → IsPrime (F n)
```

## Item 2c9e34

WORDS:
In number theory, an abundant number or excessive number is a positive integer for which the sum of its proper divisors is greater than the number. [...] The smallest odd abundant number is 945.

READING:
{
 "item": "cb3f1e",
 "objects": "Positive integers; the odd positive integers up to 945.",
 "definitions": "Proper divisors of n: the positive divisors of n other than n. s(n): their sum, s(n) = sigma(n) - n. Abundant (excessive) number: a positive integer n with s(n) > n (strict), equivalently sigma(n) > 2n. Odd: not divisible by 2.",
 "claim": "(i) 945 is odd and s(945) > 945. (ii) For every odd positive integer n < 945, s(n) <= n.",
 "parts": [
  "945 is odd",
  "945 is abundant: s(945) > 945 (in fact s(945) = 975, which the WORDS do not state)",
  "minimality: no odd positive integer below 945 is abundant"
 ],
 "constants": [
  "945: the claimed least odd abundant number",
  "the abundance inequality s(n) > n is strict (a perfect number, with s(n) = n, is not abundant)",
  "the minimality bound is strict: it covers all odd n < 945"
 ],
 "not_claimed": "'Excessive number' is a synonym, not a claim. 'In number theory' names the field. Nothing is claimed about even abundant numbers or about how many abundant numbers there are. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Abundant (n : Nat) : Prop := 0 < n ∧ s n ≥ n

theorem claim :
    945 % 2 = 1 ∧ Abundant 945 ∧ ∀ n : Nat, n % 2 = 1 → Abundant n → 945 ≤ n
```

## Item 97e14d

WORDS:
Consider the following operation on an arbitrary positive integer: If the number is even, divide it by two. If the number is odd, triple it and add one. [...] Now form a sequence by performing this operation repeatedly, beginning with any positive integer, and taking the result at each step as the input at the next. [...] The sequence for n = 27, listed and graphed below, takes 111 steps (41 steps through odd numbers, in bold), climbing as high as 9232 before descending to 1.

READING:
{
 "item": "b3f5c0",
 "objects": "Positive integers; the sequence of iterates of the Collatz map starting at 27.",
 "definitions": "Collatz map on positive integers: T(n) = n/2 if n is even, T(n) = 3n + 1 if n is odd. Sequence from n: a_0 = n, a_{k+1} = T(a_k). Number of steps: the least k >= 0 with a_k = 1; the sequence is followed until it first reaches 1. 'Steps through odd numbers': steps k -> k+1 with a_k odd (3n+1 steps), among the steps before 1 is first reached. 'Climbing as high as': the largest value of the sequence before it reaches 1.",
 "claim": "Let a_0 = 27 and a_{k+1} = T(a_k). Then: (i) some k has a_k = 1, and the least such k is 111 (a_111 = 1 and a_k != 1 for every 0 <= k < 111); (ii) #{k : 0 <= k <= 110, a_k odd} = 41; (iii) max{a_k : 0 <= k <= 111} = 9232; (iv) the value 9232 is reached at some index j < 111.",
 "parts": [
  "reach: the sequence from 27 reaches 1",
  "step count: the first index with a_k = 1 is exactly 111",
  "odd-step count: exactly 41 of the 111 steps start from an odd number",
  "peak bound: a_k <= 9232 for every 0 <= k <= 111",
  "peak attained: a_j = 9232 for some j < 111, before the sequence reaches 1"
 ],
 "constants": [
  "2: the divisor for even numbers",
  "3 and 1: the odd case, 3n + 1",
  "27: the starting value",
  "111: the exact number of steps to first reach 1",
  "41: the exact number of steps taken from odd terms",
  "9232: the exact maximum of the sequence (reached, not only an upper bound)",
  "1: the value that ends the count"
 ],
 "not_claimed": "'Listed and graphed below' and 'in bold' are presentation. 'Beginning with any positive integer' defines the process; it does not claim that every starting value reaches 1 (the Collatz conjecture is not claimed). The 70 halving steps follow from 111 - 41 but are not stated. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)

theorem claim :
    iter 111 27 = 1 ∧ (∀ k, k < 100 → iter k 27 ≠ 1) ∧
    ((List.range 111).filter (fun k => iter k 27 % 2 = 1)).length = 41 ∧
    (∀ k, k ≤ 111 → iter k 27 ≤ 9232) ∧ (∃ k, k ≤ 111 ∧ iter k 27 = 9232)
```

## Item 5d17ff

WORDS:
By 1772, Leonhard Euler had proven that 2,147,483,647 is a prime.

READING:
{
 "item": "324a2c",
 "objects": "The natural number 2147483647.",
 "definitions": "prime: a natural number p > 1 whose only positive divisors are 1 and p. The commas in '2,147,483,647' group digits: the number is 2147483647 in decimal.",
 "claim": "2147483647 is prime: 2147483647 > 1, and for every integer d with 1 < d < 2147483647, d does not divide 2147483647.",
 "parts": [
  "primality: 2147483647 > 1 and has no divisor d with 1 < d < 2147483647"
 ],
 "constants": [
  "2147483647 (written 2,147,483,647): the number claimed to be prime"
 ],
 "not_claimed": "'By 1772' and 'Leonhard Euler had proven' are history and attribution: the date, who proved it and how are not part of the claim. The passage does not say that 2147483647 = 2^31 - 1 (a Mersenne number), so that identity is not claimed here."
}

LEAN:
```lean
def IsPrime (n : Nat) : Prop := 1 < n ∧ ∀ a b : Nat, a * b = n → a = 1 ∨ b = 1

theorem claim :
    IsPrime 2147483647
```

## Item 48757c

WORDS:
Fermat's conjecture was refuted by Leonhard Euler in 1732 when he showed, by dividing by 641 that F_5 = 2^(2^5) + 1 = 2^32 + 1 = 4294967297 = 641 × 6700417

READING:
{
 "item": "7463b1",
 "objects": "The Fermat number F_5 and the integers 641 and 6700417.",
 "definitions": "F_n = 2^(2^n) + 1; the passage writes F_5 = 2^(2^5) + 1. Fermat's conjecture (named in the WORDS but not stated, so this is the standard meaning): every Fermat number F_n with n >= 0 is prime. Refuted: shown false, here by a counterexample. Composite: an integer > 1 that is not prime.",
 "claim": "2^(2^5) + 1 = 2^32 + 1 = 4294967297 = 641 * 6700417. Hence 641 divides F_5 and 1 < 641 < F_5, so F_5 is not prime, and the statement 'for every n >= 0, F_n is prime' is false (witness n = 5).",
 "parts": [
  "2^5 = 32, so 2^(2^5) + 1 = 2^32 + 1",
  "2^32 + 1 = 4294967297",
  "4294967297 = 641 * 6700417",
  "641 divides F_5 and lies strictly between 1 and F_5, so F_5 is composite",
  "refutation: not every Fermat number is prime; F_5 is a counterexample"
 ],
 "constants": [
  "5: the index of the Fermat number",
  "32 = 2^5: the exponent",
  "4294967297: the value of F_5",
  "641 and 6700417: the two factors"
 ],
 "not_claimed": "'By Leonhard Euler in 1732' and 'by dividing by 641' are history, attribution and method. The passage does not claim that 641 or 6700417 is prime, that this is the full prime factorization of F_5, or that F_5 is the smallest composite Fermat number."
}

LEAN:
```lean
theorem claim :
    2 ^ 2 ^ 5 + 1 = 2 ^ 32 + 1 ∧ 2 ^ 32 + 1 = 4294967297 ∧ 4294967297 = 641 * 6700417
```

## Item 941b6c

WORDS:
A twin prime is a prime number that is either 2 less or 2 more than another prime number [...] Five is the only prime that belongs to two pairs, as every twin prime pair greater than (3, 5) is of the form (6n − 1, 6n + 1) for some natural number n; that is, the number that falls between the two primes is a multiple of 6.

READING:
{
 "item": "9cc9d9",
 "objects": "Primes, twin prime pairs (p, p + 2) and natural numbers n.",
 "definitions": "twin prime (the WORDS' definition): a prime p with p - 2 prime or p + 2 prime. twin prime pair (standard meaning): (p, p + 2) with both p and p + 2 prime. A prime q belongs to a pair (p, p + 2) if q = p or q = p + 2; a prime can belong to at most two pairs, (q - 2, q) and (q, q + 2). A pair 'greater than (3, 5)' is a twin prime pair (p, p + 2) with p > 3, i.e. every pair other than (3, 5). Natural number n: a positive integer here, since n = 0 gives (-1, 1), which is not a pair of primes.",
 "claim": "(i) 5 belongs to two twin prime pairs: 3, 5 and 7 are prime, so (3, 5) and (5, 7) are both twin prime pairs. (ii) For every prime q != 5, q - 2 and q + 2 are not both prime, so q belongs to at most one twin prime pair. (iii) For every prime p > 3 with p + 2 prime, there is a natural number n >= 1 with p = 6n - 1 and p + 2 = 6n + 1; equivalently, 6 divides p + 1, the number between the two primes.",
 "parts": [
  "existence: (3, 5) is a twin prime pair",
  "existence: (5, 7) is a twin prime pair, so 5 belongs to two pairs",
  "uniqueness: no prime other than 5 belongs to two twin prime pairs",
  "form: every twin prime pair (p, p + 2) with p > 3 equals (6n - 1, 6n + 1) for some natural number n",
  "restatement of the form: for every such pair, p + 1 is a multiple of 6"
 ],
 "constants": [
  "5: the only prime in two pairs",
  "two: the number of pairs 5 belongs to (also the most any prime can belong to)",
  "2: the gap within a pair",
  "(3, 5): the threshold pair; the form claim covers only pairs strictly greater, p > 3 (it fails for (3, 5), since 4 is not a multiple of 6)",
  "6 and the offsets -1 and +1: the form 6n - 1, 6n + 1",
  "n: a natural number, necessarily >= 1"
 ],
 "not_claimed": "'As' gives the 6n +/- 1 form as the reason 5 is unique. That reasoning is explanation; the claims are its two statements. The converse, that every (6n - 1, 6n + 1) is a twin prime pair, is not claimed. Nothing is claimed about how many twin primes there are. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def IsPrime (n : Nat) : Prop := 2 ≤ n ∧ ∀ d : Nat, d ∣ n → d = 1 ∨ d = n

theorem claim :
    ∀ p : Nat, IsPrime p → IsPrime (p - 2) → IsPrime (p + 2) → p = 5
```

## Item aa9dc0

WORDS:
In number theory, a diophantine m-tuple is a set of m positive integers {a_1, a_2, a_3, a_4, ..., a_m} such that a_i a_j + 1 is a perfect square for any 1 ≤ i < j ≤ m. [...] The first Diophantine quadruple was found by Fermat: {1, 3, 8, 120}.

READING:
{
 "item": "99fe3a",
 "objects": "Finite sets of positive integers; the set {1, 3, 8, 120}.",
 "definitions": "Diophantine m-tuple: a set {a_1, ..., a_m} of m positive integers such that a_i a_j + 1 is a perfect square for all 1 <= i < j <= m. The elements are distinct, since it is a set of m elements. Diophantine quadruple: the case m = 4. Perfect square: k^2 for some integer k.",
 "claim": "{1, 3, 8, 120} is a Diophantine quadruple: 1, 3, 8, 120 are four pairwise distinct positive integers, and for all x, y in {1, 3, 8, 120} with x != y there is an integer k with xy + 1 = k^2. Explicitly: 1*3+1 = 4 = 2^2, 1*8+1 = 9 = 3^2, 1*120+1 = 121 = 11^2, 3*8+1 = 25 = 5^2, 3*120+1 = 361 = 19^2, 8*120+1 = 961 = 31^2.",
 "parts": [
  "1, 3, 8, 120 are positive integers and pairwise distinct (the set has m = 4 elements)",
  "1*3 + 1 is a perfect square",
  "1*8 + 1 is a perfect square",
  "1*120 + 1 is a perfect square",
  "3*8 + 1 is a perfect square",
  "3*120 + 1 is a perfect square",
  "8*120 + 1 is a perfect square"
 ],
 "constants": [
  "m = 4: the size of the set (a quadruple)",
  "1, 3, 8, 120: the elements",
  "1: the summand in a_i a_j + 1",
  "1 <= i < j <= m: every unordered pair of distinct elements; an element times itself is not required to give a square"
 ],
 "not_claimed": "'The first Diophantine quadruple was found by Fermat' is history: 'first' means first in time, not least in any order, and the attribution to Fermat is not a mathematical claim. Nothing is claimed about extending the set to a quintuple, about uniqueness, or about other quadruples. The general definition is background. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def a (i : Fin 4) : Nat := [1, 3, 8, 120][i]

def IsSquare (n : Nat) : Prop := ∃ k : Nat, n = k ^ 2

theorem claim :
    (∀ i, 0 < a i) ∧ (∀ i j, i ≠ j → a i ≠ a j) ∧ ∀ i j : Fin 4, i < j → IsSquare (a i * a j + 1)
```

## Item 03e49f

WORDS:
In mathematics, amicable numbers are two different natural numbers related in such a way that the sum of the proper divisors of each is equal to the other number. That is, s(a)=b and s(b)=a, where s(n)=σ(n) − n is equal to the sum of positive divisors of n except n itself (see also divisor function). The smallest pair of amicable numbers is (220, 284).

READING:
{
 "item": "548801",
 "objects": "Positive integers (the WORDS say natural numbers; s is undefined at 0) and pairs of distinct positive integers.",
 "definitions": "sigma(n): the sum of the positive divisors of n. s(n) = sigma(n) - n: the sum of the proper divisors of n (the positive divisors other than n). Amicable pair: (a, b) with a != b, s(a) = b and s(b) = a. The pair is symmetric: if (a, b) is amicable, so is (b, a). 'Two different' excludes perfect numbers, where s(n) = n. Amicable number: a member of an amicable pair. 'Smallest pair': the WORDS do not define it. The standard reading orders pairs by their smaller member; since b = s(a), either member determines the pair.",
 "claim": "(i) 220 != 284, s(220) = 284 and s(284) = 220. (ii) For all positive integers a < b with s(a) = b and s(b) = a: a >= 220, and if a = 220 then b = 284. Equivalently, no positive integer below 220 is an amicable number.",
 "parts": [
  "distinct: 220 != 284",
  "s(220) = 284",
  "s(284) = 220",
  "minimality (pairs ordered by smaller member): every amicable pair {a, b} with a < b has a >= 220",
  "uniqueness at the minimum: the only amicable pair with smaller member 220 is (220, 284), which is automatic since b = s(a)",
  "ordering left open by the WORDS: ordered by larger member, minimality would read b >= 284 for every pair; ordered by sum, a + b >= 504"
 ],
 "constants": [
  "220 and 284: the pair",
  "220: inclusive lower bound on the smaller member of any amicable pair (a >= 220; every a < 220 is excluded)"
 ],
 "not_claimed": "Nothing historical. 'See also divisor function' is a cross-reference. The definitions of s and of amicable numbers are background. The order in which the pair is written, (220, 284), carries no claim."
}

LEAN:
```lean
def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

theorem claim :
    Amicable 220 284
```

## Item fe756c

WORDS:
A twin prime is a prime number that is either 2 less or 2 more than another prime number—for example, either member of the twin prime pair (17, 19) or (41, 43). [...] The first several twin prime pairs are (3, 5), (5, 7), (11, 13), (17, 19), (29, 31), (41, 43), (59, 61), (71, 73), (101, 103), (107, 109), (137, 139), ...

READING:
{
 "item": "e2f874",
 "objects": "Prime numbers (natural numbers > 1) and twin prime pairs (p, p+2) of primes, ordered by their smaller member p.",
 "definitions": "prime: a natural number > 1 whose only positive divisors are 1 and itself. twin prime (the WORDS' definition): a prime p such that p-2 is prime or p+2 is prime. twin prime pair (the WORDS do not define it, so this is the standard meaning): a pair (p, p+2) with p and p+2 both prime. A twin prime is exactly a member of some twin prime pair. 'The first several twin prime pairs': the start of the list of all twin prime pairs in strictly increasing order of p, with no gaps.",
 "claim": "(i) Each of 17, 19, 41, 43 is prime and has a prime at distance 2 (17+2=19, 19-2=17, 41+2=43, 43-2=41). (ii) For every p in {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}, p is prime and p+2 is prime. (iii) For every natural number p with p <= 137: if p and p+2 are both prime, then p is in {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}. Together, {p in N : p <= 137, p prime, p+2 prime} = {3, 5, 11, 17, 29, 41, 59, 71, 101, 107, 137}, so the 11 listed pairs, in the listed increasing order, are the first 11 twin prime pairs.",
 "parts": [
  "example: (17, 19) is a twin prime pair, so 17 and 19 are twin primes",
  "example: (41, 43) is a twin prime pair, so 41 and 43 are twin primes",
  "membership: in each of the 11 listed pairs both numbers are prime",
  "form: in each listed pair the second number is the first plus 2",
  "order: the listed pairs are in strictly increasing order of their smaller member",
  "completeness of the start of the list: no twin prime pair (p, p+2) with p <= 137 is missing",
  "implied only by the trailing '...': at least one twin prime pair has smaller member > 137"
 ],
 "constants": [
  "2: the exact difference between the two members of a pair (not a bound)",
  "17, 19, 41, 43: the example twin primes",
  "3, 5, 7, 11, 13, 17, 19, 29, 31, 41, 43, 59, 61, 71, 73, 101, 103, 107, 109, 137, 139: the members of the listed pairs",
  "11: the number of listed pairs (implicit)",
  "137 (largest member 139): the implicit cutoff for completeness, inclusive: every pair with smaller member <= 137 is listed"
 ],
 "not_claimed": "Nothing historical. The trailing '...' does not claim that there are infinitely many twin primes (the twin prime conjecture is not claimed). 'Several' fixes no number beyond the list itself. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def s (n : Nat) : Nat := ((List.range n).filter (fun d => 0 < d ∧ d ∣ n)).sum

def Amicable (a b : Nat) : Prop := a ≠ b ∧ s a = b ∧ s b = a

theorem claim :
    Amicable 220 284 ∧ ∀ a b : Nat, Amicable a b → 220 ≤ a ∧ 220 ≤ b
```

## Item 70b418

WORDS:
A Pythagorean triple consists of three positive integers a, b, and c, such that a^2 + b^2 = c^2. [...] A primitive Pythagorean triple is one in which a, b and c are coprime (that is, they have no common divisor larger than 1). [...] There are 16 primitive Pythagorean triples of numbers up to 100: (3, 4, 5) (5, 12, 13) (8, 15, 17) (7, 24, 25) (20, 21, 29) (12, 35, 37) (9, 40, 41) (28, 45, 53) (11, 60, 61) (16, 63, 65) (33, 56, 65) (48, 55, 73) (13, 84, 85) (36, 77, 85) (39, 80, 89) (65, 72, 97)

READING:
{
 "item": "90c010",
 "objects": "Triples (a, b, c) of positive integers.",
 "definitions": "Pythagorean triple: positive integers a, b, c with a^2 + b^2 = c^2. Primitive: a, b and c have no common divisor larger than 1, that is gcd(a, b, c) = 1 (for a Pythagorean triple this is the same as pairwise coprime). 'Of numbers up to 100': all of a, b, c are <= 100 (inclusive); since c > a and c > b, this is the same as c <= 100. Counting convention (implicit in the list): a triple is counted once, whatever the order of its legs, and written with a < b (a = b cannot happen).",
 "claim": "Let P = {(a, b, c) in Z_{>0}^3 : a < b, a^2 + b^2 = c^2, gcd(a, b, c) = 1, c <= 100}. Then P = {(3,4,5), (5,12,13), (8,15,17), (7,24,25), (20,21,29), (12,35,37), (9,40,41), (28,45,53), (11,60,61), (16,63,65), (33,56,65), (48,55,73), (13,84,85), (36,77,85), (39,80,89), (65,72,97)}, and |P| = 16.",
 "parts": [
  "each of the 16 listed triples consists of positive integers with a^2 + b^2 = c^2",
  "each listed triple is primitive: gcd(a, b, c) = 1",
  "each listed triple has every entry <= 100",
  "the 16 listed triples are pairwise distinct",
  "completeness: every primitive Pythagorean triple with c <= 100 is a listed triple, up to swapping a and b",
  "count: there are exactly 16 such triples"
 ],
 "constants": [
  "2: the exponent in a^2 + b^2 = c^2",
  "1: the gcd bound (no common divisor strictly larger than 1)",
  "100: the upper bound on the numbers, inclusive (<= 100)",
  "16: the exact count, with legs unordered (it would be 32 with ordered legs)",
  "the 48 entries of the 16 listed triples: the claimed members"
 ],
 "not_claimed": "The two definitions are background. The order of the list (by c) is presentation. Nothing is claimed about non-primitive triples such as (6, 8, 10), or about triples with c > 100. The omitted text [...] is not part of the claim."
}

LEAN:
```lean
def IsPrimitiveTriple (a b c : Nat) : Prop :=
  0 < a ∧ 0 < b ∧ 0 < c ∧ a * a + b * b = c * c ∧ Nat.gcd (Nat.gcd a b) c = 1

def table : List (Nat × Nat × Nat) :=
  [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (12, 35, 37), (9, 40, 41), (28, 45, 53),
   (11, 60, 61), (16, 63, 65), (33, 56, 65), (48, 55, 73), (13, 84, 85), (36, 77, 85), (39, 80, 89), (65, 72, 97)]

theorem claim :
    table.length = 16 ∧ table.Nodup ∧
    ∀ t ∈ table, t.1 < t.2.1 ∧ IsPrimitiveTriple t.1 t.2.1 t.2.2 ∧ t.2.2 ≤ 100
```
