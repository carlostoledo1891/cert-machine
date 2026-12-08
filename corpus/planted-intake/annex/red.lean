set_option maxRecDepth 200000
-- Red controls of the kernel arm. red_false must be rejected (the file does not compile); red_sorry compiles with a
-- warning and its axioms name sorryAx, which the arm's check counts as not accepted.
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1
def iter : Nat → Nat → Nat
  | 0, n => n
  | k + 1, n => iter k (step n)
theorem red_sorry : iter 110 27 = 1 := by sorry
#print axioms red_sorry
theorem red_false : iter 110 27 = 1 := by decide
