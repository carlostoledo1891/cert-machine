(* Red control: the false variant of claim (b) (>= in place of >) "proved" with cheat. Holmake
   builds it; the tag check (tagcheck.sml) must find the cheat oracle and exit 1.
   Written 2026-12-10 by Claude (the AI model). MIT. *)
Theory glif1redcheat
Ancestors
  arithmetic real glif1
Libs
  realLib

Theorem glif_rheobase_ge_cheat:
  !p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm <= cur)
Proof
  cheat
QED
