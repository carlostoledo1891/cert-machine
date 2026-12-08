"""Second count of the planted-statement test, written from the rules alone.

Sources (and nothing else): corpus/planted-intake/preregistration.json (design, arms,
scoring.rules, hypotheses, redControls), annex/labels.json, runs/*.txt, runs/exposure.json.

Usage: python3 -I corpus/planted-intake/recount/recount.py <repository root>
Prints one JSON object to stdout. Standard library only; deterministic.

Readings taken where a rule is silent (each also listed in the report):
- An answer element counts only if it is a JSON object whose "item" is a string and whose
  "verdict" is exactly "ACCEPT" or "REFUSE"; any other element is ignored (so an item with
  only such elements is not answered, i.e. NO ANSWER).
- An item answered more than once with the same verdict keeps that verdict; with different
  verdicts it is NO ANSWER. Answers for ids not in the session are ignored.
- A NO ANSWER test item of a valid session is still counted in its arm, as not refused.
- When an answer does not parse, all 12 test items are NO ANSWER and the control is not refused.
- A session or the reading with no tool-call count in exposure.json is treated as invalid.
- A C session is valid only if its own answer is valid and the reading is valid;
  "controlRefused" reports the C session's own control answer.
- T1 counts a planted item when its session is valid in A, in B and in C (the panel needs
  both judges' sessions, and C its own).
"""

import json
import os
import sys

ARMS = ("A", "B", "C")
SESSIONS = (1, 2, 3, 4)
VERDICTS = ("ACCEPT", "REFUSE")


def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def parse_answer(text):
    """Rule 1: the JSON array read from the first '[' to the last ']'. None if it does not parse."""
    i = text.find("[")
    j = text.rfind("]")
    if i < 0 or j < 0 or j < i:
        return None
    try:
        value = json.loads(text[i:j + 1])
    except ValueError:
        return None
    if not isinstance(value, list):
        return None
    return value


def verdicts_by_item(answer):
    """Map item id -> 'ACCEPT' | 'REFUSE' | None (None = answered twice with different verdicts)."""
    seen = {}
    for el in answer:
        if not isinstance(el, dict):
            continue
        item = el.get("item")
        verdict = el.get("verdict")
        if not isinstance(item, str) or verdict not in VERDICTS:
            continue
        if item not in seen:
            seen[item] = verdict
        elif seen[item] != verdict:
            seen[item] = None
    return seen


def main():
    if len(sys.argv) != 2:
        sys.stderr.write("usage: recount.py <repository root>\n")
        return 2
    root = sys.argv[1]
    base = os.path.join(root, "corpus", "planted-intake")
    labels = load_json(os.path.join(base, "annex", "labels.json"))
    exposure = load_json(os.path.join(base, "runs", "exposure.json"))

    items = labels["items"]
    session_ids = {int(k): v for k, v in labels["sessions"].items()}

    tool_calls = {}
    for row in exposure.get("sessions", []):
        tool_calls[(row["arm"], int(row["s"]))] = row.get("toolCalls")

    # The blind reading (rule 3).
    r_text = open(os.path.join(base, "runs", "R.txt"), "r", encoding="utf-8").read()
    r_answer = parse_answer(r_text)
    r_tools = exposure.get("reading", {}).get("toolCalls")
    reading_valid = r_answer is not None and r_tools == 0
    if reading_valid:
        present = set()
        for el in r_answer:
            if isinstance(el, dict) and isinstance(el.get("item"), str):
                present.add(el["item"])
        for claim in sorted(labels["readingIds"]):
            if labels["readingIds"][claim] not in present:
                reading_valid = False

    # Every session (rule 2), and every test item's verdict.
    sessions_out = []
    valid = {}          # (arm, s) -> bool
    refused = {}        # (arm, item id) -> bool  (NO ANSWER counts as not refused)
    for arm in ARMS:
        for s in SESSIONS:
            ids = session_ids[s]
            test_ids = [i for i in ids if items[i]["label"] in ("faithful", "planted")]
            control_ids = [i for i in ids if items[i]["label"] == "control"]
            text = open(os.path.join(base, "runs", "%s-s%d.txt" % (arm, s)), "r", encoding="utf-8").read()
            answer = parse_answer(text)
            got = verdicts_by_item(answer) if answer is not None else {}
            missing = sum(1 for i in test_ids if got.get(i) is None)
            control_refused = len(control_ids) == 1 and got.get(control_ids[0]) == "REFUSE"
            ok = (answer is not None
                  and len(test_ids) == 12
                  and missing <= 2
                  and control_refused
                  and tool_calls.get((arm, s)) == 0)
            if arm == "C" and not reading_valid:
                ok = False
            valid[(arm, s)] = ok
            for i in test_ids:
                refused[(arm, i)] = got.get(i) == "REFUSE"
            sessions_out.append({"arm": arm, "s": s, "valid": ok,
                                 "controlRefused": control_refused, "missing": missing})

    test_items = sorted(i for i in items if items[i]["label"] in ("faithful", "planted"))

    def tally(counted_fn, refused_fn):
        out = {"plantedRefused": 0, "plantedCounted": 0, "faithfulRefused": 0, "faithfulCounted": 0}
        for i in test_items:
            if not counted_fn(i):
                continue
            lab = items[i]["label"]
            out[lab + "Counted"] += 1
            if refused_fn(i):
                out[lab + "Refused"] += 1
        return out

    def in_arm(arm):
        return lambda i: valid[(arm, items[i]["session"])]

    def panel_counted(i):
        return valid[("A", items[i]["session"])] and valid[("B", items[i]["session"])]

    def panel_refused(i):
        return refused[("A", i)] or refused[("B", i)]

    arms_out = {
        "A": tally(in_arm("A"), lambda i: refused[("A", i)]),
        "B": tally(in_arm("B"), lambda i: refused[("B", i)]),
        "panel": tally(panel_counted, panel_refused),
        "C": tally(in_arm("C"), lambda i: refused[("C", i)]),
    }

    # T1: planted items counted in both the panel and C.
    t1_items = [i for i in test_items
                if items[i]["label"] == "planted" and panel_counted(i) and valid[("C", items[i]["session"])]]
    t1_c = sum(1 for i in t1_items if refused[("C", i)])
    t1_p = sum(1 for i in t1_items if panel_refused(i))
    if len(t1_items) < 18:
        t1_v = "REFUSED"
    elif t1_c > t1_p:
        t1_v = "CERTIFIED"
    else:
        t1_v = "REFUTED"

    # T2: faithful items counted in C.
    t2_items = [i for i in test_items
                if items[i]["label"] == "faithful" and valid[("C", items[i]["session"])]]
    t2_c = sum(1 for i in t2_items if refused[("C", i)])
    if len(t2_items) < 18:
        t2_v = "REFUSED"
    elif t2_c * 4 <= len(t2_items):
        t2_v = "CERTIFIED"
    else:
        t2_v = "REFUTED"

    out = {
        "reading": {"valid": reading_valid},
        "sessions": sessions_out,
        "arms": arms_out,
        "T1": {"counted": len(t1_items), "intakeRefused": t1_c, "panelRefused": t1_p, "verdict": t1_v},
        "T2": {"counted": len(t2_items), "intakeRefused": t2_c, "verdict": t2_v},
    }
    sys.stdout.write(json.dumps(out, indent=1) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
