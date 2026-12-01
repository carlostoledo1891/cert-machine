# Expression grammar of the T0 transcriptions (grad-conjecture)

Every `expr` field in `formulas/*.json` is one expression in this grammar. Both deciders (D1 Python, D2 Node) parse it
with their own parsers; the grammar is the only thing they share.

- Numbers: integers and `p/q` written as division of integers. No decimals anywhere in an `expr`.
- Operators: `+ - * / ^` with the usual precedence; `^` binds tightest, right-associative, integer exponents only;
  unary minus. Parentheses group.
- Real variables: `x y z` (Cartesian), and per-family coordinates named in the file (`u v zeta`, `X Y`, `sigma`, ...).
- Parameters: named in the file's `parameters` block with their stated range.
- Constants: `I` (imaginary unit), `pi`.
- Functions: `sqrt` (on a real argument: the non-negative root; on a complex argument: the principal branch,
  Re ≥ 0, cut on the negative real axis — the papers' "square root chosen to have positive real part"), `sin cos exp
  sinh cosh tanh arcsin arctan` (real or complex arguments where the paper uses them), `Re Im conj`.
- Names: a file's `defs` are ordered; each name may use only earlier names, the variables and the parameters.
- Vectors: a def whose `expr` is a list of three strings is a Cartesian vector (x, y, z components).
- `printed`: the formula as printed (Unicode/LaTeX-ish), for the reader; `where`: PDF page (as printed in the page
  header/footer) and equation number. If `printed` and `expr` ever disagree, `printed` (read against the pinned PDF) wins
  and the file is wrong: stop rule S-3.
- Components: for a vector def `B`, `B_x B_y B_z` are its components (and only inside later defs of the same file).
- `claims[].statement` strings are prose for the record (what the paper asserts, where); the deciders' row scripts state
  each claim in the grammar themselves, in code that is sealed with the run, and cite the claim id.
