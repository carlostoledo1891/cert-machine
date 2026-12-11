"""Diagnosis of the r* failure: replays verify_circ.rstar's loop on one export, logging each wrong leaf."""
import sys, time
CIRC = sys.argv[1]; EXP = sys.argv[2]
sys.path.insert(0, CIRC)
import side_a_lib as L, verify_circ as V
A = L.import_a()
wva, qs = A["wva"], A["qnum"].qs
fmpq = A["flint"].fmpq
net = A["netform"].parse_export(open(EXP, "rb").read())
best = fmpq(1, 2); found = False
budget = A["verify"].Budget(None, 10**11, time.process_time_ns())
for b in L.vertices(2):
    T = L.target(b)
    rho_box = best
    Qy = V._box(A, net, b, best, T)
    ay = [((lev.A * Qy.mid).entries(), (lev.absA * Qy.rad).entries()) for lev in net.levels]
    stack = [({}, [])]
    while stack:
        fixed, rows = stack.pop()
        if rows and wva.feasibility(net, Qy, rows, budget.tick)[0] == "infeasible":
            continue
        state, _l, _u, vl, vu = wva.wv_states(net, Qy, fixed, ay)
        o = net.out_units[0]
        if vl[o] == vu[o]:
            if vl[o] == T:
                continue
            print("vertex", b, "wrong leaf", fixed, "box radius used for feasibility", qs(rho_box), "best now", qs(best))
            try:
                s0, y, _ = V._min_dist(A, 2, rows, b, best, budget.tick)
                print("   s0 =", qs(s0))
            except L.SideARefused as e:
                print("   FAILS with rho = best:", e)
                s1, y1, _ = V._min_dist(A, 2, rows, b, rho_box, budget.tick)
                print("   with rho = the box radius of the feasibility test:", qs(s1), "(> best %s)" % qs(best))
                continue
            if not found or s0 < best:
                best, found = s0, True
            continue
        dec = wva._decided(net, state)
        k = next(j for j in range(net.m) if not dec[j])
        ch = []
        for ci in state[k]:
            f2 = dict(fixed); f2[k] = ci
            ch.append((f2, rows + wva.split_rows(net, k, ci, state)))
        stack.extend(reversed(ch))
print("r* by this replay:", qs(best))
