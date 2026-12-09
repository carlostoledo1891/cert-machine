A2c — deeper cube-and-conquer on the 9-regular symmetric classes 5^8 and 2^20 at 40 (a Claude agent; lane 41)

Lane 41 RESUMED 2026-12-09 on the operator's word ("I want the 41 lane back"). This is A2b's own named next experiment.

[line 5 withheld from the public copy: a home path beyond the repository]
ROOT/lane41/a2/WORKLOG.md (A2 and A2b, every number) and ROOT/lane41/a2/FROZEN-A2-2026-11-25.md. The folder was restored
on 9 Dec from the 5 Dec cold-storage archive (sha256-checked); if a file you need is missing, say which and stop that
step rather than regenerating it silently.
Work only in ROOT/lane41/a2/c/. date -u before any time. WORKLOG.md every half hour, CHECKPOINT.md every hour.
ONE heavy process at a time, under `nice -n 10`: the Mac (8 cores, 16 GB) is shared with four other long runs.
No network, git, pods or other agents. Nothing written outside a2/c/. Tools: cadical 3.0.1 and kissat in /opt/homebrew/bin,
libcadical.a + cadical.hpp in /opt/homebrew; nauty (geng/labelg/shortg); checkers ROOT/tools-bin/lrat-check and
ROOT/tools-bin/cake_lpr/cake_lpr (cake_lpr exits 0 even when it rejects: only its "s VERIFIED UNSAT" line counts).

THE TARGET: a (3,10;40)-graph (40 vertices, triangle-free, alpha <= 9), here restricted to 9-REGULAR graphs invariant
under a fixed-point-free permutation of type 5^8 or 2^20, any codegree. One witness makes R(3,10) = 41; an UNSAT
excludes the class for both sides of the lane.

WHAT A2b FOUND (do not repeat): the C++ IPASIR-UP engine (a2/src/symprop.cpp) checks K-sets fast enough; the time goes
into CaDiCaL's own search; root-pattern cubes (17 for K1, 10 for 2^20, 147 for 5^8) at 30–300 s each stayed undecided,
and K1 (find the (3,9;35)-graph under 2^17 1^1, n = 35, 8-regular, sb 2) was never found in 10 min.

TASK.
(1) ENGINE CHOICE, written in WORKLOG.md before you build: a DEEPER split (e.g. cubes on the root's word pattern AND a
    second vertex's pattern, or lookahead cubing you write, or the root + its neighbourhood's orbit structure), with an
    estimate of the cube count for K1, 2^20 and 5^8. Coverage is never trusted to the cube generator: base AND (not cube_i
    for every i) must be UNSAT with an LRAT both checkers accept.
(2) CALIBRATION, blind: run K1's cubes in a FIXED order chosen before the run (ascending sha256 of each cube's text);
    do NOT use b/whichcube.py or any knowledge of where the known graph lies to order or prune. K1 PASSES when a model
    is found within 30 min of wall time, verified triangle-free, 8-regular, alpha 8 by two alpha programs (a2/src/alphaB.py
    and alphaA or a fresh one) and isomorphic to the (3,9;35)-graph. Also reproduce K2 (116 models, 5 classes) and K3 (SAT,
    the (3,9;35)-graph). Any model is checked before it is reported.
(3) ONLY IF K1, K2, K3 all pass: 2^20 first (fewer cubes), then 5^8, 9-regular, from the saved CNFs
    (a2/sym/main/n40_2x20_D9_sb2.cnf, n40_5x8_D9_sb.cnf, sha256 in the lane41 archive list). Per cube: SAT / UNSAT (LRAT
    through both checkers, plus checksym.py on the CNF) / undecided with time. Any model: verified by two alpha programs and
    a triangle check, written as WITNESS-<n>.g6 BEFORE anything else, and reported at once in WORKLOG.md.
(4) Measure, always: cubes decided / total per type, CPU per decided cube, and the projected CPU to finish each type
    (so the control room can price a rented machine; you do not rent one).
Gate A2c (written before you start): PASS when K1–K3 pass AND at least one of 2^20, 5^8 is decided at 40 (every cube
UNSAT with LRAT and the coverage proof, or a verified witness); FAIL otherwise, with the engine, the calibration result
and the projection. STOP RULE written now: if K1 is not found within 30 min, no 40-vertex run is started and the
symmetric-SAT route is parked with its numbers.
Budget: 4 core-hours, 5 h wall. Same rules as A2/A2b.
Final message: (1) `A2c: PASS — <type> <UNSAT|WITNESS>` or `A2c: FAIL — <reason>`; (2) what is NOT established, first;
(3) the engine and the calibration (K1 time, cube index found, K2, K3); (4) per type: cubes decided / total, proof sizes,
times, the projection; (5) the one next experiment. COMPUTED / REASONED on every claim. Verdict line last.
