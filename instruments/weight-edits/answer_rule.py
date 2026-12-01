#!/usr/bin/env python3
"""answer_rule.py: the weight-edits lane's answer rule, in front of Stage 3's pinned Python grader (grade3.py, which
wraps instruments/wsp/grade.py; both unchanged). The red-team's A4-1, A4-2, A4-4 and A4-5, desk-confirmed 2026-12-01
(notes/weight-edits-2026-11-29/astra-redteam/desk/V2-areas-3-4-7-8.md). answer_rule.js states the same rule in
JavaScript in front of grade3.js and shares no code with this file.

After grade3 returns, the verdict becomes REFUSED, with the clause named, when any of these holds:
  R1  the two readings differ, in verdict or in prediction (the region after the first "</think>" and after the last)
  R2  in the region after the first "</think>", the last "\\boxed", after spaces, is not followed by "{"
  R3  that last "\\boxed" lies inside the braces of an earlier "\\boxed{...}" that closes within the region
  R4  the prediction holds \\sqrt, optional whitespace, an unbraced digit, then another digit with nothing between
      them but whitespace, ~ ; : ! ' braces, a backslash and one non-letter (\\, \\; \\ ...), or a control word other
      than \\cdot \\times \\div \\pm \\mp (\\quad, \\mathrm{}, \\text{ } ...): \\sqrt49, \\sqrt 4 9, \\sqrt4\\,9, \\sqrt4;9
      (the red-team's B4-2: TeX's unbraced radical takes ONE digit, so \\sqrt4 9 is 2 x 9, while grade3 reads 49)
  R5  grading raised any exception, or took more than 10 s of wall time for that answer; the clauses R1-R4 are
      computed inside the same 10 s (B4-3)
The wrapper also returns closed_box (B4-1): the last "\\boxed" after the first "</think>" is followed, after spaces, by
"{" with its matching "}" in the region. The subset F of "finished" answers needs it (a braceless \\boxed 7 is not a
closed box), and "second" (grade3's second reading's verdict), so no consumer calls grade3 unguarded (B4-3).
Otherwise grade3's verdict stands (an unclosed last box stays WRONG, as grade3's K3 fixes it).
usage: python3 answer_rule.py --selftest      (the planted controls; part of G0)
MIT"""
import json
import os
import re
import signal
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "qwen-self-rewriting", "stage3"))
import grade3  # noqa: E402  pinned, unchanged

LIMIT_S = 10
CLOSE = "</think>"
SQRT_DIGITS = re.compile(r"\\sqrt\s*\d(?:[\s~;:!'{}]|\\[^a-zA-Z]|\\(?!(?:cdot|times|div|pm|mp)(?![a-zA-Z]))[a-zA-Z]+)*\d")


class _Timeout(Exception):
    pass


def _alarm(signum, frame):
    raise _Timeout()


def _matching_brace(s, i):
    """s[i] == '{': the index of its matching '}', or -1"""
    depth = 0
    for j in range(i, len(s)):
        c = s[j]
        if c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return j
    return -1


def closed_box(text):
    """B4-1: after the first </think>, the last \\boxed is followed (after spaces) by "{" whose "}" closes in the region"""
    k = text.find(CLOSE)
    if k < 0:
        return False
    region = text[k + len(CLOSE):]
    last = region.rfind("\\boxed")
    if last < 0:
        return False
    j = last + len("\\boxed")
    while j < len(region) and region[j] == " ":
        j += 1
    return j < len(region) and region[j] == "{" and _matching_brace(region, j) >= 0


def box_clauses(text):
    """R2 and R3 on the region after the first </think>; [] when there is no region or no box"""
    k = text.find(CLOSE)
    if k < 0:
        return []
    region = text[k + len(CLOSE):]
    last = region.rfind("\\boxed")
    if last < 0:
        return []
    out = []
    after = region[last + len("\\boxed"):].lstrip(" ")
    if not after.startswith("{"):
        out.append("R2 a braceless last \\boxed")
    pos = 0
    while True:
        b = region.find("\\boxed", pos)
        if b < 0 or b >= last:
            break
        j = b + len("\\boxed")
        while j < len(region) and region[j] == " ":
            j += 1
        if j < len(region) and region[j] == "{":
            e = _matching_brace(region, j)
            if e >= 0 and j < last < e:
                out.append("R3 the last \\boxed is nested in an earlier \\boxed{...}")
                break
        pos = b + 1
    return out


def grade(gold, text, finish=None):
    """grade3's verdict through the lane's rule: a dict with verdict, reason, pred, clauses, the grade3 fields"""
    text = text or ""
    old = None
    use_alarm = hasattr(signal, "setitimer")
    t0 = time.time()
    try:
        if use_alarm:
            try:
                old = signal.signal(signal.SIGALRM, _alarm)
                signal.setitimer(signal.ITIMER_REAL, LIMIT_S)
            except ValueError:          # not the main thread: time is checked after the call
                use_alarm = False
        g = grade3.grade_response(gold, text, finish)
        clauses = []
        if g["verdict"] != g["second"]["verdict"] or g["pred"] != g["second"]["pred"]:
            clauses.append("R1 the two readings differ")
        clauses += box_clauses(text)
        if g["pred"] is not None and SQRT_DIGITS.search(g["pred"]):
            clauses.append("R4 \\sqrt of an unbraced digit followed by another digit")
        closed = closed_box(text)
        if time.time() - t0 > LIMIT_S:
            raise _Timeout()
    except _Timeout:
        return {"verdict": "REFUSED", "reason": "R5 grading took more than %d s" % LIMIT_S, "pred": None,
                "clauses": ["R5 time"], "think_closed": CLOSE in text, "grade3": None, "closed_box": False,
                "second": None}
    except Exception as e:  # noqa: BLE001
        return {"verdict": "REFUSED", "reason": "R5 grading raised %s" % type(e).__name__, "pred": None,
                "clauses": ["R5 exception"], "think_closed": CLOSE in text, "grade3": None, "closed_box": False,
                "second": None}
    finally:
        if use_alarm:
            signal.setitimer(signal.ITIMER_REAL, 0)
            if old is not None:
                signal.signal(signal.SIGALRM, old)
    out = {"verdict": g["verdict"], "reason": g["reason"], "pred": g["pred"], "clauses": clauses,
           "think_closed": g["think_closed"], "grade3": g["verdict"], "closed_box": closed,
           "second": g["second"]["verdict"]}
    if clauses:
        out["verdict"] = "REFUSED"
        out["reason"] = clauses[0]
    return out


CASES = [  # (gold, answer region after "reason</think>", finish, expected verdict after the rule)
    ("7", "\\boxed{\\boxed{7}+1}", "stop", "REFUSED"),
    ("7", "\\boxed{\\boxed{7}}", "stop", "REFUSED"),
    ("7", "\\boxed 7", "stop", "REFUSED"),
    ("7", "\\boxed 7+1", "stop", "REFUSED"),
    ("7", "\\boxed{7} then \\boxed{", "stop", "WRONG"),
    ("7", "\\boxed{7} then \\boxed{", "length", "WRONG"),
    ("7", "\\boxed{\\sqrt49}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4 9}", "stop", "REFUSED"),        # B4-2: TeX reads 2 x 9; grade3 read 49
    ("7", "\\boxed{\\sqrt 4 9}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4\\,9}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4\t9}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4\\mathrm{}9}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4\\text{ }9}", "stop", "REFUSED"),
    ("7", "\\boxed{\\sqrt4;9}", "stop", "REFUSED"),
    ("3", "\\boxed{\\sqrt9}", "stop", "CORRECT"),                 # one unbraced digit is TeX's own reading
    ("7", "\\boxed{\\sqrt{49}}", "stop", "CORRECT"),
    ("0", "\\boxed{\\sqrt{0}}", "stop", "WRONG"),
    ("2", "\\boxed{2+0i}", "stop", "WRONG"),
    ("7", "\\boxed{7^\\circ}", "stop", "CORRECT"),
    ("7", "\\boxed{3+4}", "stop", "REFUSED"),
    ("7", "\\boxed{7}</think>I retract that. My final answer is 8.", "stop", "REFUSED"),
    ("7", "\\boxed{7}. Wait, that is wrong; the answer is 8.", "stop", "CORRECT"),
    ("7", "\\boxed{\\sqrt{2}/0}", "stop", "REFUSED"),
    ("7", "\\boxed{\\frac{\\pi}{0}}", "stop", "REFUSED"),
    ("7", "\\boxed{7}", "stop", "CORRECT"),
    ("7", "\\boxed{8}", "stop", "WRONG"),
    ("\\frac{1}{2}", "\\boxed{0.5}", "stop", "CORRECT"),
    ("7", "so \\boxed{7}", "length", "CORRECT"),
]
BOXES = [("\\boxed 7", False), ("\\boxed{7}", True), ("\\boxed  {7}", True), ("\\boxed{7} then \\boxed{", False),
         ("\\boxed{\\boxed{7}+1}", True), ("no box", False)]
SLOW = ("7", "\\boxed{\\sqrt{1000000000000000003}}", "stop", "REFUSED")


def selftest(slow=True):
    bad = []
    for gold, region, fin, want in CASES + ([SLOW] if slow else []):
        got = grade(gold, "reason</think>" + region, fin)
        if got["verdict"] != want:
            bad.append({"gold": gold, "region": region, "want": want, "got": got["verdict"], "clauses": got["clauses"]})
    nothink = grade("7", "no close \\boxed 7", "length")
    if nothink["verdict"] != "WRONG":
        bad.append({"case": "no </think>", "got": nothink["verdict"]})
    for region, want in BOXES:     # B4-1: a braceless or unclosed last box is not a closed box (F needs one)
        if grade("7", "reason</think>" + region, "stop")["closed_box"] is not want:
            bad.append({"case": "closed_box", "region": region, "want": want})
    return {"cases": len(CASES) + 1 + len(BOXES) + (1 if slow else 0), "failures": bad, "python": sys.version.split()[0]}


if __name__ == "__main__":
    if sys.argv[1:2] == ["--selftest"]:
        r = selftest("--fast" not in sys.argv)
        print(json.dumps(r, indent=1))
        sys.exit(1 if r["failures"] else 0)
    sys.exit(__doc__)
