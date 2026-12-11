"""Writes hand-built item 9 (SIDE-A.md amendment 2) as a run folder. Usage: make_item9.py CIRC_DIR OUT_RUN_DIR"""
import sys
sys.path.insert(0, sys.argv[1])
sys.dont_write_bytecode = True
import controls_a as C
C.L.os.makedirs(sys.argv[2] + "_parent", exist_ok=True)
units = [C.U([[0, "-1"], [1, "1"]], [], "3/8"), C.U([], [[0, "-1"]], "1/4")]
rd = C.make_run(sys.argv[2] + "_parent", "item9-rstar-shrink", 2, units)
print(rd)
