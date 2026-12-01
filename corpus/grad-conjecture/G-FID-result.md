# G-FID — statement fidelity of Showcase.lean (Gómez-Serrano–Liehr–Taylor, lukasliehr/Grad-Conjecture @ 1b2d0c1e)

Decided 2026-12-01 under PREREG.md row G-FID (sealed e036c668) by two fresh Claude readers, blind to each other, to
the PREREG's §2 commentary and to the Phase A report. Each reading was sealed by its sha256 and an OpenTimestamps proof
before the other was opened (reader 2: G-FID-reader-2.sha256; reader 1: G-FID-reader-1.sha256).

| Statement read against Showcase.lean | Reader 1 | Reader 2 | Row verdict |
|---|---|---|---|
| Constantin–Drivas–Ginsberg Conjecture 1 (arXiv 2007.09103v2) | CERTIFIED | CERTIFIED | **CERTIFIED** |
| Cardona–Duignan–Perrella Conjecture 2.5 (arXiv 2312.14368v2) | CERTIFIED | CERTIFIED | **CERTIFIED** |

No clause was found WEAKER or missing by either reader. Matched or strengthened in both readings: the domain,
smoothness, the magnetohydrostatic equations, boundary tangency, the nested level sets with an axis, non-vanishing away
from the axis, the symmetry clause (`ExactCyclicSymmetry` admits exactly N rotations, testing every Euclidean isometry
with either sign on B, so plane-reflection, axial and helical symmetry are excluded), and non-isolation (the formal
quotient identifies more than "rescaling or translation", in C^k for every k ≥ 3 and in C^∞).

**The reading both readers flagged, independently:** non-isolation is read as nearby equilibria on NEARBY domains (the
formal family moves the domain). Both readers give the reasons (the conjecture's own exceptions, rescaling and
translation, move the domain). If CDG Conjecture 1 is read as requiring nearby equilibria on one fixed domain, that
clause is not established by the formal statement. Cardona 2.5 is unaffected.

Other recorded readings: B vanishes exactly on the axis (CDG's "away from the magnetic axis" exempts it); "symmetry"
means Euclidean isometries (quasi-symmetry is not excluded and not asked); the witness keeps an N-fold discrete symmetry.

**What this row does not say:** nothing about the proofs (the statement file's `sorry`s), the build, the axioms or a
second kernel — those are G-LEAN, NEEDS DATA this round (a pod lane).
