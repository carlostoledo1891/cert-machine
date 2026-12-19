#!/usr/bin/env python3
"""Complete a finish task from the task statement alone. No hidden code is read.

Usage: python3 complete.py <n> <w> <target> <given.json> <answer.json> [max_steps] [cpu_seconds] [max_candidates] [first_step_cap] [seed]

The step limit (default 300 million) is the one to quote: steps do not depend on the machine.
first_step_cap (default 200000) is the length of the first attempt; 0 means one attempt and no restarts.

Step 1, counting. Let r(e) be the number of sets of the final family that hold element e.
Then sum r(e) = target * w. Two sets share at most one element, so
    sum over e of C(r(e), 2) = C(target, 2) - (number of disjoint pairs of sets).
The left side is smallest when the r(e) are as equal as possible. That gives the largest
possible number of disjoint pairs ("slack") and a short range [lo, hi] for every r(e).
For the codes used here the slack is 0, 1 or 2: almost every pair of sets must meet.

Step 2, candidates. List every w-set that meets each given set at most once, misses at most
`slack` of them, and uses no element that is already in `hi` given sets.

Step 3, search (pick.cpp). Choose target - len(given) candidates that pairwise share at most
one element, within the slack and the degree range. Depth-first; it branches on the element
that still needs a set and has the fewest candidates left. An attempt that passes a step cap
is abandoned, the candidate order is reshuffled (fixed seed) and the cap grows by half.

Prints one JSON line. Exit status 0 if a family was written, 10 if a limit was reached,
20 if one attempt ran to its end without finding a completion.
"""
import itertools, json, os, subprocess, sys, time

FIRST_CAP = 200000   # steps allowed to the first attempt
SEED = 1             # seed of the reshuffles

def C2(r):
    return r * (r - 1) // 2

def balanced(total, m):
    q, r = divmod(total, m)
    return (m - r) * C2(q) + r * C2(q + 1)

def bounds(n, w, target, given):
    total = target * w
    slack = C2(target) - balanced(total, n)
    if slack < 0:
        raise SystemExit("no family of this size exists")
    allowed = [r for r in range(target + 1)
               if r <= total and C2(r) + balanced(total - r, n - 1) <= C2(target)]
    used = sum(1 for a, b in itertools.combinations(given, 2) if not set(a) & set(b))
    return slack - used, min(allowed), max(allowed)

def candidates(n, w, given, budget, hi, limit):
    k = len(given)
    deg = [0] * n
    inc = [0] * n
    for i, g in enumerate(given):
        for e in g:
            deg[e] += 1
            inc[e] |= 1 << i
    full = (1 << k) - 1
    free = [e for e in range(n) if deg[e] == 0]
    out = []
    def rec(mask, chosen, misses, start_free):
        if len(out) >= limit:
            return
        if len(chosen) == w:
            if bin(full & ~mask).count("1") <= budget - misses:
                out.append(sorted(chosen))
            return
        open_sets = full & ~mask
        if open_sets:
            i = (open_sets & -open_sets).bit_length() - 1
            for e in given[i]:
                if deg[e] < hi and not inc[e] & mask:
                    rec(mask | inc[e], chosen + [e], misses, start_free)
            if misses < budget:              # leave given set i unmet
                rec(mask | (1 << i), chosen, misses + 1, start_free)
        else:
            for e in free:
                if e >= start_free:
                    rec(mask, chosen + [e], misses, e + 1)
    rec(0, [], 0, 0)
    return out

def main(a):
    n, w, target = int(a[1]), int(a[2]), int(a[3])
    given = json.load(open(a[4]))
    answer = a[5]
    max_steps = int(a[6]) if len(a) > 6 else 300000000
    cpu = float(a[7]) if len(a) > 7 else 7200.0
    limit = int(a[8]) if len(a) > 8 else 1000000
    first_cap = int(a[9]) if len(a) > 9 else FIRST_CAP
    seed = int(a[10]) if len(a) > 10 else SEED
    here = os.path.dirname(os.path.abspath(__file__))
    budget, lo, hi = bounds(n, w, target, given)
    if budget < 0:
        raise SystemExit("the given sets already have too many disjoint pairs")
    report = {"n": n, "w": w, "target": target, "given": len(given),
              "disjoint_pairs_left": budget, "degree_range": [lo, hi]}
    t0 = time.process_time()
    cands = candidates(n, w, given, budget, hi, limit)
    report["candidates"] = len(cands)
    if len(cands) >= limit:
        report.update(found=False, reason="candidate limit reached")
        print(json.dumps(report)); return 10
    work = answer + ".work"
    with open(work + ".given", "w") as f:
        f.write("\n".join(" ".join(map(str, g)) for g in given) + "\n")
    with open(work + ".cands", "w") as f:
        f.write("\n".join(" ".join(map(str, c)) for c in cands) + "\n")
    exe = os.path.join(here, "pick")
    src = os.path.join(here, "pick.cpp")
    if not os.path.exists(exe) or os.path.getmtime(exe) < os.path.getmtime(src):
        subprocess.check_call([os.environ.get("CXX", "c++"), "-O2", "-std=c++17", "-o", exe, src])
    p = subprocess.run([exe, str(n), str(w), str(target), work + ".given", work + ".cands",
                        str(lo), str(hi), str(budget), str(cpu), str(first_cap), str(seed), str(max_steps)],
                       capture_output=True, text=True)
    for ext in (".given", ".cands"):
        os.remove(work + ext)
    lines = p.stderr.strip().splitlines()
    if not lines:
        report.update(found=False, outcome="search stopped from outside")
        print(json.dumps(report)); return 10
    stats = json.loads(lines[-1])
    report.update(stats)
    report["candidate_cpu_seconds"] = round(time.process_time() - t0, 1)
    if p.returncode == 0:
        with open(answer, "w") as f:
            f.write(p.stdout)
    print(json.dumps(report))
    return p.returncode

if __name__ == "__main__":
    sys.exit(main(sys.argv))
