#!/usr/bin/env python3
# read_a4.py -- method A of corpus/neuron-allen/lane4.plan.json (certs/neuron-allen-4.json): PREREG-4, the raw-data
# bridge (corpus/neuron-allen/bridge/PREREG-4.md), as decider A decided it.
#
# It decides nothing new. It reads what decider A wrote in its run of record (attempt 3), copied unchanged from the
# run's folder into corpus/neuron-allen/bridge/decider-a/out_a, and reports, as one JSON object on stdout:
#   - decider A's inputs as it hashed them (out_a/inputs.json), held to the pins this repository keeps: the PREREG-4
#     texts decider A read (rebuilt from the PREREG as it stands: above Amendment 2, and above the Amendments section
#     with the sealed "None."), NWB-PINS.json for the NWB files, configs, sweep tables and AllenSDK sources,
#     BRIEF-B.md for the sweep schema, the corpus files by their own bytes; and its code (decider_a.py) by its sha256;
#   - every item of PREREG-4 per sweep and reading (B0, B1(a)-(c), B2(a)-(b), B3(a)-(c), B4, B5) in one normal form,
#     the decider's word for it and, where the values allow, the item recomputed from the values the decider reported
#     (equalities of counts and spike lists, the B1(b) bound in exact fractions, the B5 counts): an item holds only
#     when the word is CERTIFIED and the recomputation agrees, and fails only when the word is REFUTED and it agrees;
#   - B6 per sweep (measurements, no verdict), the reading of record per file;
#   - PREREG-4's five red controls as decider A ran them, rechecked from their observed values; control 2 twice: as
#     the decider read the sealed text (its reading A18) and under Amendment 2 (the spike at the last step of W',
#     W' = [i0 + 1, L + 2 samples], the count in W' one more than in W), applied to the values decider A recorded;
#   - arm S beside, OBSERVED, NOT DECIDED (rule I10 as changed in 0228a55f): AllenSDK's outputs from the pod
#     (corpus/neuron-allen/bridge/arm-s/attempt-2/out) against decider A's own digests and spike lists. No item and no
#     control reads it; a planted change to it is shown to move no item (readerRed.armSDigest);
#   - its own red controls, run live: a copy of decider A's files with one planted failing value, read again.
# Method B (read_b4.mjs, Node.js) reads decider B's outputs; the two share no code.
# Written 2026-12-11 by Claude (the AI model). MIT.
import ast, hashlib, json, os, re, shutil, struct, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
BRIDGE = os.path.join(ROOT, "corpus", "neuron-allen", "bridge")
DEC = os.path.join(BRIDGE, "decider-a")
ARMS = os.path.join(BRIDGE, "arm-s", "attempt-2", "out")
PREREG = os.path.join(BRIDGE, "PREREG-4.md")

HUMAN, MOUSE = 488386504, 479492800
SWEEPS = [("h43", HUMAN, 43, "null"), ("h35", HUMAN, 35, "onset"), ("h42", HUMAN, 42, "clear"),
          ("m40", MOUSE, 40, "null"), ("m31", MOUSE, 31, "onset"), ("m38", MOUSE, 38, "clear")]
SPECIES = {HUMAN: "human", MOUSE: "mouse"}
ONE = "one reading (R-conv = R-SI)"
# the readings PREREG-4 names per file, as decider A spells them, and the item-id suffix of each
READINGS = {HUMAN: [("Rconv", "R-conv", "R-conv"), ("RSI", "R-SI", "R-SI")], MOUSE: [("Rone", "R-conv=R-SI", ONE)]}
B5_OF_ROLE = {"clear": "B5(a)", "null": "B5(b)", "onset": "B5(c)"}


def sha_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha(p):
    with open(p, "rb") as f:
        return sha_bytes(f.read())


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def frac(s):
    return Fraction(s)


def fs(x):
    """a fraction as the string p/q, as both deciders print it"""
    x = Fraction(x)
    return "%d/%d" % (x.numerator, x.denominator)


def exact(v):
    return v["exact"] if isinstance(v, dict) else v


# ---------------------------------------------------------------------------------------------- the inputs
def prereg_versions(prereg_bytes):
    """the two PREREG-4 texts decider A pinned, rebuilt from the file as it stands"""
    i2 = prereg_bytes.find(b"\n**Amendment 2 (")
    ia = prereg_bytes.find(b"## Amendments\n")
    am1 = sha_bytes(prereg_bytes[:i2]) if i2 >= 0 else None
    sealed = sha_bytes(prereg_bytes[:ia] + b"## Amendments\n\nNone.\n") if ia >= 0 else None
    return {"amendment1": am1, "sealed": sealed}


def read_inputs(dec, bridge, prereg_path):
    inputs = load(os.path.join(dec, "out_a", "inputs.json"))
    pins = load(os.path.join(bridge, "NWB-PINS.json"))
    vouch = open(os.path.join(bridge, "NWB-PINS.json"), encoding="utf-8").read() + \
        open(os.path.join(bridge, "BRIEF-B.md"), encoding="utf-8").read()
    pv = prereg_versions(open(prereg_path, "rb").read())
    by_name = {}
    for s in pins["selected"]:
        by_name["nwb-%d.nwb" % s["nwb"]["well_known_file_id"]] = s["nwb"]["sha256"]
        by_name["neuron_config-%d.json" % s["model_id"]] = s["config"]["sha256"]
        by_name[s["sweepsFile"]["file"]] = s["sweepsFile"]["sha256"]
    for f in pins["allensdk"]["files"]:
        by_name[f["path"].split("/")[-1]] = f["sha256"]
    rows, bad = [], []
    for e in inputs.get("checked", []):
        f, h, name = e["file"], e["sha256"], e["file"].split("/")[-1]
        if f == "corpus/neuron-allen/bridge/PREREG-4.md":
            ok, how = h == pv["amendment1"], "PREREG-4 above Amendment 2"
        elif name == "PREREG-4.md":
            ok, how = h == pv["sealed"], "PREREG-4 above its Amendments section, with the sealed 'None.'"
        elif f.startswith("corpus/"):
            ok, how = os.path.isfile(os.path.join(bridge, "..", "..", "..", f)) and \
                sha(os.path.join(bridge, "..", "..", "..", f)) == h, "the repository file's own bytes"
        elif name in by_name:
            ok, how = by_name[name] == h, "NWB-PINS.json"
        else:
            ok, how = h in vouch, "named in NWB-PINS.json or BRIEF-B.md"
        rows.append({"file": f, "how": how, "ok": ok})
        if not ok:
            bad.append(f)
    code = sha(os.path.join(dec, "decider_a.py"))
    code_ok = inputs.get("decider", {}).get("sha256") == code and \
        sha(os.path.join(dec, "attempts", "attempt-3", "decider_a.py")) == code
    nwb_seen = sorted(n for n in by_name if n.endswith(".nwb") and any(r["file"].endswith(n) for r in rows))
    return {"match": inputs.get("inputCheck") == "PASSED" and not bad and code_ok and len(rows) >= 1 and len(nwb_seen) == 2,
            "checked": len(rows), "mismatched": bad, "deciderCodeMatches": code_ok,
            "inputCheck": inputs.get("inputCheck"), "run": [inputs.get("start"), inputs.get("end")],
            "reader": {"python": inputs.get("python"), "h5py": inputs.get("h5py"), "hdf5": inputs.get("hdf5")}}


# ---------------------------------------------------------------------------------------------- the items
def index(results):
    idx, dup = {}, set()
    for r in results:
        k = (r["item"], r["specimen"], r["sweep"], r["reading"], r["arm"])
        if k in idx:
            dup.add(k)
        idx[k] = r
    for k in dup:
        idx[k] = None  # a row written twice is not read
    return idx


def row(idx, item, sp, sw, reading=None, arm=None, any_reading=False):
    if any_reading:
        hits = [v for k, v in idx.items() if k[0] == item and k[1] == sp and k[2] == sw and k[4] == arm]
        return hits[0] if len(hits) == 1 else None
    return idx.get((item, sp, sw, reading, arm))


def decimals(s):
    return len(s.split(".")[1]) if "." in s else 0


def entry(subject, word, recomputed, values, witness=None):
    """holds and fails: the decider's word and the recomputation (None when the values allow none) must say the same"""
    consistent = recomputed is None or (word == "CERTIFIED" and recomputed is True) or (word == "REFUTED" and recomputed is False)
    return {"subject": subject, "word": word, "recomputed": recomputed, "consistent": consistent,
            "holds": word == "CERTIFIED" and consistent, "fails": word == "REFUTED" and consistent,
            "values": values, "witness": witness if (word == "REFUTED" and consistent) else None}


def read_items(dec):
    results = load(os.path.join(dec, "out_a", "results.json"))
    idx = index(results)
    items, b6, record_reading, arms_of = {}, {}, {}, {}
    b1b_pred = {}
    for key, sp, sw, role in SWEEPS:
        subj = lambda reading=None: {"specimen": sp, "sweep": sw, "role": role, "reading": reading}
        # B0
        r = row(idx, "B0", sp, sw)
        v = r["values"]
        W = [v["W"]["start"], v["W"]["length"]]
        es, er = v["experimentStimulus"], v["experimentResponse"]
        covers = all(e[0] <= W[0] and W[0] + W[1] <= e[0] + e[1] for e in (es, er))
        i0, L = int(frac(exact(v["i0"]))), int(frac(exact(v["L"])))
        vals = {"lengths": [v["stimulusLength"], v["responseLength"]], "rate": fs(exact(v["rate"])),
                "units": [v["stimulusUnit"], v["responseUnit"]],
                "conversions": [fs(exact(v["stimulusConversion"])), fs(exact(v["responseConversion"]))],
                "i0": i0, "L": L, "W": W, "epochs": [list(es), list(er)]}
        items["B0-" + key] = entry(subj(), r["verdict"], v["missing"] == [] and v["stimulusLength"] == v["responseLength"] and covers, vals)
        # B1(a), B1(b) per reading; B1(c) per sweep
        for suf, aname, norm in READINGS[sp]:
            ra = row(idx, "B1(a)", sp, sw, aname)
            va = ra["values"]
            items["B1a-%s-%s" % (key, suf)] = entry(subj(norm), ra["verdict"], None,
                                                   {"W": [va["W"]["start"], va["W"]["length"]], "sStar": fs(exact(va["s*_X (A)"]))})
            rb = row(idx, "B1(b)", sp, sw, aname)
            vb = rb["values"]
            s, a, d = frac(exact(vb["s*_X*10^12"])), vb["A_meta"], vb["d"]
            diff, bound = frac(exact(vb["|difference|"])), frac(exact(vb["bound"]))
            ok_form = abs(s - Fraction(a)) == diff and bound == Fraction(1, 2 * 10 ** d) and d == decimals(a)
            pred = (diff <= bound) if ok_form else None
            b1b_pred[(sp, sw, norm)] = pred
            wit = {"sample": rb["witness"]["sample"], "sStarPA": fs(s), "aMeta": a} if rb["witness"] else None
            e = entry(subj(norm), rb["verdict"], pred, {"sStarPA": fs(s), "aMeta": a, "d": d, "difference": fs(diff), "bound": fs(bound)}, wit)
            if not ok_form:
                e["consistent"] = e["holds"] = e["fails"] = False
                e["witness"] = None
            items["B1b-%s-%s" % (key, suf)] = e
        rc = row(idx, "B1(c)", sp, sw)
        units = [rc["values"]["stimulusUnit"], rc["values"]["responseUnit"]]
        items["B1c-" + key] = entry(subj(), rc["verdict"], units == ["Amps", "Volts"], {"units": units})
    # the reading of record per file: the reading under which B1(b) holds on all three sweeps (PREREG-4, the rule)
    for sp in (HUMAN, MOUSE):
        good = [norm for _, _, norm in READINGS[sp] if all(b1b_pred.get((sp, sw, norm)) is True for _, p, sw, _ in SWEEPS if p == sp)]
        rr = row(idx, "B1-reading-of-record", sp, None, any_reading=True)
        said = [n for _, aname, n in READINGS[sp] if aname in (rr["values"]["readingsCertifyingAllThree"] if rr else [])]
        record_reading[sp] = good[0] if len(good) == 1 and said == good else None
    for key, sp, sw, role in SWEEPS:
        rec = record_reading[sp]
        subj = lambda reading=rec: {"specimen": sp, "sweep": sw, "role": role, "reading": reading}
        try:
            after_b1(idx, items, b6, arms_of, key, sp, sw, role, rec, subj)
        except (KeyError, TypeError, IndexError):
            # no reading of record (PREREG-4: every item of the file after B1 is then REFUSED for statement), or a row
            # missing or malformed: the items of this sweep after B1 neither hold nor fail
            for k in ("B2a-", "B2b-", "B3a-", "B3b-", "B3c-", "B4-", "B5-"):
                items[k + key] = {"subject": subj(), "word": None, "recomputed": None, "consistent": False,
                                  "holds": False, "fails": False, "values": None, "witness": None}
            b6[key] = None
    return items, b6, {SPECIES[k]: v for k, v in record_reading.items()}, arms_of


def after_b1(idx, items, b6, arms_of, key, sp, sw, role, rec, subj):
    W = items["B0-" + key]["values"]["W"]
    i0, L = items["B0-" + key]["values"]["i0"], items["B0-" + key]["values"]["L"]
    aname = {"R-SI": "R-SI", ONE: "R-conv=R-SI"}[rec]
    r = row(idx, "B2(a)", sp, sw, aname)
    items["B2a-" + key] = entry(subj(), r["verdict"], r["values"]["W.start"] == r["values"]["i0"] == i0 and r["values"]["W.start"] == W[0],
                                {"reading": rec, "start": r["values"]["W.start"], "i0": r["values"]["i0"]})
    r = row(idx, "B2(b)", sp, sw, aname)
    items["B2b-" + key] = entry(subj(), r["verdict"], r["values"]["|W|"] == r["values"]["L+1"] == L + 1 and r["values"]["|W|"] == W[1],
                                {"reading": rec, "count": r["values"]["|W|"], "Lplus1": r["values"]["L+1"]})
    e0 = row(idx, "arm", sp, sw, None, "E0")["values"]
    e1 = row(idx, "arm", sp, sw, aname, "E1")["values"]
    e2 = row(idx, "arm", sp, sw, "R-SI (the SDK's)", "E2")["values"]
    rr_ = row(idx, "arm", sp, sw, "R-SI (the SDK's)", "R")["values"]
    arms_of[key] = {"E2": e2, "R": rr_}
    lists_ok = all(a["n_in_W"] == len(a["K_in_W"]) for a in (e1, e2, rr_)) and e0["n_in_window"] == len(e0["K"])
    out = lambda a: [a["spikes_before_W"], a["spikes_after_W"]]
    r = row(idx, "B3(a)", sp, sw, aname)
    wit = None
    if r["witness"]:
        fp = r["witness"]["firstParting (E0 configuration steps from onset vs E1 sample - W.start)"]
        wit = {"nE0": e0["n_in_window"], "nE1": e1["n_in_W"],
               "firstParting": {"E0ConfigStep": fp["first"], "E1SampleFromOnset": fp["second"]},
               "class": r["witness"]["class"].split(" ")[0]}
    items["B3a-" + key] = entry(subj(), r["verdict"], (e1["n_in_W"] == e0["n_in_window"]) if lists_ok else None,
                                {"reading": rec, "nE0": e0["n_in_window"], "nE1": e1["n_in_W"], "KE0": e0["K"], "KE1": e1["K_in_W"]}, wit)
    r = row(idx, "B3(b)", sp, sw, aname)
    items["B3b-" + key] = entry(subj(), r["verdict"], (e1["n_in_W"] == e2["n_in_W"] and e1["K_in_W"] == e2["K_in_W"]) if lists_ok else None,
                                {"reading": rec, "nE1": e1["n_in_W"], "nE2": e2["n_in_W"], "KE1": e1["K_in_W"], "KE2": e2["K_in_W"],
                                 "outsideE1": out(e1), "outsideE2": out(e2)})
    r = row(idx, "B3(c)", sp, sw)
    items["B3c-" + key] = entry(subj(), r["verdict"], (e2["n_in_W"] == rr_["n_in_W"] and e2["K_in_W"] == rr_["K_in_W"]) if lists_ok else None,
                                {"reading": rec, "nE2": e2["n_in_W"], "nR": rr_["n_in_W"], "KE2": e2["K_in_W"], "KR": rr_["K_in_W"],
                                 "outsideR": out(rr_), "voltageSha256R": rr_["voltage_sha256 (Amendment 1: little-endian float64, C order, length N, NaN bits as np.nan)"]})
    for k in ("B3a-", "B3b-", "B3c-"):
        if not lists_ok:
            items[k + key]["consistent"] = items[k + key]["holds"] = items[k + key]["fails"] = False
    r = row(idx, "B4", sp, sw)
    branch = "R-SI" if "stimulus_dataset[()]" in r["values"]["branch"] else r["values"]["branch"]
    items["B4-" + key] = entry(subj(), r["verdict"], r["values"]["storedDtype"] == "float32" and branch == "R-SI",
                               {"stimulusSha256E2": e2["stimulus_sha256 (Amendment 1: little-endian float32, C order, the stored bits)"],
                                "stimulusLength": e2["stimulus_length"], "storedDtype": r["values"]["storedDtype"], "branch": branch})
    det = row(idx, "detector", sp, sw, aname)["values"]
    cD0, allen = det["D0_count"], det["allen_num_spikes"]
    in_w = det["allen_spike_times_in_[i0*Delta,(i0+|W|)*Delta)"]
    r = row(idx, B5_OF_ROLE[role], sp, sw, aname)
    same = r["values"]["c_D0"] == cD0 and r["values"]["num_spikes"] == allen and cD0 == len(det["D0_indices"])
    vals = {"reading": rec, "cD0": cD0, "cD1": det["D1_count"], "numSpikes": allen}
    if role == "clear":
        pred, vals["allenInW"] = cD0 == allen == in_w, in_w
    elif role == "null":
        pred, vals["allenInW"] = cD0 == 0, in_w
    else:
        pred = cD0 == allen
    items["B5-" + key] = entry(subj(), r["verdict"], pred if same else None, vals,
                               {"cD0": cD0, "numSpikes": allen} if r["verdict"] == "REFUTED" else None)
    if not same:
        items["B5-" + key]["consistent"] = items["B5-" + key]["holds"] = items["B5-" + key]["fails"] = False
    r = row(idx, "B6", sp, sw, aname)["values"]
    nE1 = e1["n_in_W"]
    b6[key] = {"nE1": nE1, "cD0": cD0, "allen": allen, "signedError": nE1 - cD0, "zeroError": -cD0,
               "consistent": r["n_E1"] == nE1 and r["c_D0"] == cD0 and r["signed_error_n_E1_minus_c_D0"] == nE1 - cD0
               and r["always_zero_predictor_error"] == -cD0 and r["allen_num_spikes"] == allen}


# ---------------------------------------------------------------------------------------------- the controls
def read_controls(dec, items):
    ctl = load(os.path.join(dec, "out_a", "controls.json"))
    of = lambda n: [c for c in ctl if c.get("control") == n]
    clear = {sp: k for k, sp, sw, role in SWEEPS if role == "clear"}
    null = {sp: k for k, sp, sw, role in SWEEPS if role == "null"}
    fileof = {"human": HUMAN, "mouse": MOUSE}
    out = {}
    c1, ok1, counts = of(1), True, {}
    for c in c1:
        o, sp = c["observed"], fileof[c["file"]]
        nrec = items["B3b-" + clear[sp]]["values"]["nE1"]
        counts[c["file"]] = [o["n_E1_clear_wrong"], o["n_E1_clear_record"]]
        ok1 = ok1 and c["fired"] is True and all(x == "REFUTED" for x in o["B1(b)"].values()) and len(o["B1(b)"]) == 3 \
            and o["n_E1_clear_wrong"] != o["n_E1_clear_record"] and o["n_E1_clear_record"] == nrec
    out["c1"] = {"fired": ok1 and sorted(counts) == ["human", "mouse"], "clearE1WrongAndRecord": counts}
    c2, sealed, amended, trials = of(2), True, True, {}
    for c in c2:
        o, sp = c["observed"], fileof[c["file"]]
        W = items["B0-" + clear[sp]]["values"]["W"]
        L = items["B0-" + clear[sp]]["values"]["L"]
        wp = o["W'"]
        last = [k for k in o if k.startswith("fixture spike at the last step of W'")]
        spike = int(re.search(r"index (\d+)", last[0]).group(1)) if len(last) == 1 else None
        counts2 = o[last[0]] if len(last) == 1 else None
        b2 = o["B2(a) on W'"] == "REFUTED" and o["B2(b) on W'"] == "REFUTED"
        sealed = sealed and c["fired"] is True and b2
        amended = amended and b2 and wp == [W[0] + 1, L + 2] and spike == wp[0] + wp[1] - 1 and spike >= W[0] + W[1] \
            and counts2 is not None and counts2[1] == counts2[0] + 1
        trials[c["file"]] = {"W": o["W"], "Wprime": wp, "spike": spike, "countsInWAndWprime": counts2}
    out["c2"] = {"sealed": sealed and len(c2) == 2, "amended": amended and len(c2) == 2, "trials": trials,
                 "readingOfTheSealedText": "A18: the last step of the planted window W'"}
    c3 = of(3)
    if len(c3) == 1:
        o = c3[0]["observed"]["spike lists"]
        ok3 = c3[0]["fired"] is True and all(o[k] == [] for k in ("exact>", "naive>", "binary64>")) and \
            all(o[k] == [1] for k in ("exact>=", "naive>=", "binary64>=")) and c3[0]["observed"]["B3(c) exact> vs binary64>="] == "REFUTED"
    else:
        ok3 = False
    out["c3"] = {"fired": ok3}
    c4, ok4, seen = of(4), True, []
    for c in c4:
        o, sp = c["observed"], fileof[c["file"]]
        seen.append(c["file"])
        ok4 = ok4 and c["fired"] is True and o["D0 null original"] == items["B5-" + null[sp]]["values"]["cD0"] == 0 \
            and o["D0 null planted"] == 1 and o["B5(b) on copy"] == "REFUTED" and o["B5(a) with num_spikes+1"] == "REFUTED" \
            and o["num_spikes+1"] == items["B5-" + clear[sp]]["values"]["numSpikes"] + 1
    out["c4"] = {"fired": ok4 and sorted(seen) == ["human", "mouse"]}
    c5 = of(5)
    obs = c5[0]["observed"] if len(c5) == 1 else []
    out["c5"] = {"fired": len(c5) == 1 and c5[0]["fired"] is True and len(obs) >= 1 and
                 all(x["stopped"] is True and x["observed"].startswith("REFUSED (data)") for x in obs), "filesTampered": len(obs)}
    return out


# ---------------------------------------------------------------------------------------------- arm S, observed
def npy_ints(p):
    b = open(p, "rb").read()
    if b[:6] != b"\x93NUMPY":
        return None
    hl = struct.unpack("<H", b[8:10])[0] if b[6] == 1 else struct.unpack("<I", b[8:12])[0]
    off = 10 if b[6] == 1 else 12
    head = ast.literal_eval(b[off:off + hl].decode("latin1"))
    if head.get("fortran_order") or len(head.get("shape", ())) != 1:
        return None
    n = head["shape"][0]
    if n == 0:
        return []  # an empty array is empty whatever its dtype (numpy writes an empty list as float64)
    if head.get("descr") != "<i8":
        return None
    return list(struct.unpack("<%dq" % n, b[off + hl:off + hl + 8 * n]))


def read_arm_s(arms, items, arms_of):
    small = os.path.join(arms, "small")
    manifest = {}
    for l in open(os.path.join(small, "MANIFEST.sha256"), encoding="utf-8").read().splitlines():
        parts = l.split()
        if len(parts) == 3:
            manifest[parts[1]] = (parts[0], int(parts[2]))
    present = sorted(f for f in os.listdir(small) if f != "MANIFEST.sha256")
    equal = [f for f in present if f in manifest and manifest[f] == (sha(os.path.join(small, f)), os.path.getsize(os.path.join(small, f)))]
    large = {}
    cur = None
    for l in open(os.path.join(arms, "large-arrays.txt"), encoding="utf-8").read().splitlines():
        m = re.match(r"^(human|mouse)-(\d+)-sweep(\d+) ", l)
        if m:
            cur = (int(m.group(2)), int(m.group(3)))
            large[cur] = {}
            continue
        m = re.match(r"^\s+(stimulus|voltage) npy sha256 ([0-9a-f]{64}) .*layout bytes (\d+) sha256 ([0-9a-f]{64})$", l)
        if m and cur:
            large[cur][m.group(1)] = {"npy": m.group(2), "layout": m.group(4)}
    per = {}
    for key, sp, sw, role in SWEEPS:
        stem = "%s-%d-sweep%d" % (SPECIES[sp], sp, sw)
        meta = load(os.path.join(small, stem + "-meta.json"))
        lg = large.get((sp, sw), {})
        steps = npy_ints(os.path.join(small, stem + "-spike_time_steps.npy"))
        e2, r = arms_of[key]["E2"], arms_of[key]["R"]
        full_r = r["spikes_before_W"] + r["K_in_W"] + r["spikes_after_W"]
        W = items["B0-" + key]["values"]["W"]
        dt_r = Fraction(r["dt_binary64"]["exact"])
        per[key] = {
            "stimulusLayoutSha256": lg.get("stimulus", {}).get("layout"),
            "stimulusEqualsE2": lg.get("stimulus", {}).get("layout") == e2["stimulus_sha256 (Amendment 1: little-endian float32, C order, the stored bits)"],
            "voltageEqualsR": lg.get("voltage", {}).get("layout") == r["voltage_sha256 (Amendment 1: little-endian float64, C order, length N, NaN bits as np.nan)"],
            "spikeStepsEqualR": steps == full_r,
            "countInW": None if steps is None else sum(1 for t in steps if W[0] <= t < W[0] + W[1]),
            "dtEqualsR": Fraction(float.fromhex(meta["neuron_dt_hex"])) == dt_r,
            "pipelineVersion": meta["pipeline_version"], "error": meta["error"],
            "agreesWithMeta": lg.get("stimulus", {}).get("layout") == meta["stimulus_layout"]["sha256_layout"]
            and lg.get("voltage", {}).get("layout") == meta["voltage_layout"]["sha256_layout"]
            and lg.get("stimulus", {}).get("npy") == manifest.get(stem + "-stimulus.npy", ("",))[0]
            and lg.get("voltage", {}).get("npy") == manifest.get(stem + "-voltage.npy", ("",))[0],
        }
    sdk = load(os.path.join(small, "sdk-hashes.json")).get("files", [])
    fetched = load(os.path.join(small, "fetch-hashes.json"))
    pod = {"sdkPinsEqual": len(sdk) == 4 and all(x.get("equal") is True and x.get("sha256") == x.get("pin") for x in sdk),
           "fetchPinsEqual": len(fetched) == 4 and all(x.get("equal") is True and x.get("sha256") == x.get("pin") for x in fetched),
           "smallFiles": len(present), "smallFilesEqualToManifest": len(equal)}
    return {"note": "observed, not decided: no item and no control reads this block (PREREG-4, Arm S; rule I10)",
            "pod": pod, "sweeps": per}


# ---------------------------------------------------------------------------------------------- one reading
BROKEN = (KeyError, TypeError, IndexError, AttributeError, ValueError)


def read(dec, arms, bridge, prereg_path):
    inputs = read_inputs(dec, bridge, prereg_path)
    items, b6, record_reading, arms_of = read_items(dec)
    try:
        controls = read_controls(dec, items)
    except BROKEN:
        # a control whose values cannot be read, or read against an item that has none, has not fired
        controls = {"c1": {"fired": False}, "c2": {"sealed": False, "amended": False}, "c3": {"fired": False},
                    "c4": {"fired": False}, "c5": {"fired": False}, "unreadable": True}
    try:
        observed = read_arm_s(arms, items, arms_of)
    except BROKEN:
        observed = {"note": "observed, not decided", "unreadable": True}
    return {"inputs": inputs, "items": items, "b6": b6, "readingOfRecord": record_reading,
            "controls": controls, "observedArmS": observed}


def planted(edit, pick):
    """copy decider A's folder and arm S's outputs, plant one failing value with edit(dec, arms), read the copy
    against the repository's own pins (NWB-PINS.json, BRIEF-B.md, PREREG-4.md, the corpus files)"""
    tmp = tempfile.mkdtemp(prefix="read-a4-")
    try:
        dec, arms = os.path.join(tmp, "decider-a"), os.path.join(tmp, "arm-s")
        shutil.copytree(DEC, dec)
        shutil.copytree(ARMS, arms)
        edit(dec, arms)
        return pick(read(dec, arms, BRIDGE, PREREG))
    finally:
        shutil.rmtree(tmp)


def edit_json(p, change):
    o = load(p)
    change(o)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(o, f, indent=1, ensure_ascii=False)


def set_row(dec, item, sp, sw, change, arm=None):
    def ch(rows):
        for r in rows:
            if r["item"] == item and r["specimen"] == sp and r["sweep"] == sw and (arm is None or r["arm"] == arm):
                change(r)
    edit_json(os.path.join(dec, "out_a", "results.json"), ch)


def flip_byte(p):
    b = bytearray(open(p, "rb").read())
    b[len(b) // 2] ^= 1
    open(p, "wb").write(bytes(b))


def verdicts(o):
    return {k: [v["holds"], v["fails"]] for k, v in o["items"].items()}


def reader_red(base):
    it = lambda k: (lambda o: {"holds": o["items"][k]["holds"], "fails": o["items"][k]["fails"], "consistent": o["items"][k]["consistent"]})

    def change_amp(r):
        if r["reading"] == "R-SI":
            r["values"]["A_meta"] = r["values"]["A_meta"][:-1] + str((int(r["values"]["A_meta"][-1]) + 1) % 10)

    def ctl2_off(rows):
        for c in rows:
            if c.get("control") == 2 and c.get("file") == "human":
                c["fired"] = False

    def nwb_pin(o):
        for e in o["checked"]:
            if e["file"].endswith(".nwb"):
                e["sha256"] = "0" * 64
                break

    def large(arms):
        p = os.path.join(arms, "large-arrays.txt")
        t = open(p, encoding="utf-8").read()
        h = "8312a60fafc5850c4b16da6b8e1bfa2d2ef9c19c7aa5768acfe274d722f8f727"
        open(p, "w", encoding="utf-8").write(t.replace(h, h[:-1] + ("0" if h[-1] != "0" else "1")))

    return {
        # E2's spike count on the human clear sweep written as 62: the count no longer matches its own list
        "nE2Changed": planted(lambda dec, arms: set_row(dec, "arm", HUMAN, 42, lambda r: r["values"].__setitem__("n_in_W", 62), arm="E2"),
                              it("B3b-h42")),
        # B3(a) on the human clear sweep written CERTIFIED while its counts are 60 and 63
        "verdictFlipped": planted(lambda dec, arms: set_row(dec, "B3(a)", HUMAN, 42, lambda r: (r.__setitem__("verdict", "CERTIFIED"), r.__setitem__("witness", None))),
                                  it("B3a-h42")),
        # the metadata amplitude string of the human clear sweep changed in its last digit (R-SI)
        "aMetaChanged": planted(lambda dec, arms: set_row(dec, "B1(b)", HUMAN, 42, change_amp), it("B1b-h42-RSI")),
        # control 2 written as not fired on the human file
        "control2NotFired": planted(lambda dec, arms: edit_json(os.path.join(dec, "out_a", "controls.json"), ctl2_off),
                                    lambda o: {"sealed": o["controls"]["c2"]["sealed"]}),
        # one byte of decider_a.py changed: not the code that ran
        "deciderByte": planted(lambda dec, arms: flip_byte(os.path.join(dec, "decider_a.py")), lambda o: {"match": o["inputs"]["match"]}),
        # one NWB file's sha256 in inputs.json changed: not the pinned file
        "nwbPin": planted(lambda dec, arms: edit_json(os.path.join(dec, "out_a", "inputs.json"), nwb_pin), lambda o: {"match": o["inputs"]["match"]}),
        # arm S's voltage digest of the human clear sweep changed: the observation moves, no item does
        "armSDigest": planted(lambda dec, arms: large(arms),
                              lambda o: {"voltageEqualsR": o["observedArmS"]["sweeps"]["h42"]["voltageEqualsR"],
                                         "itemsUnchanged": verdicts(o) == verdicts(base)}),
    }


def main():
    out = read(DEC, ARMS, BRIDGE, PREREG)
    out["reader"] = "A: decider A's run of record (corpus/neuron-allen/bridge/decider-a/out_a), read by read_a4.py"
    out["readerRed"] = reader_red(out)
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
