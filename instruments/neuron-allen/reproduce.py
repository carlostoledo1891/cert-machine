#!/usr/bin/env python3
# reproduce.py -- fetch the Allen files again into an empty folder and re-derive both deciders' outputs from them.
#
#   1. fetches the two NeuronalModel lists (human, mouse) from the URLs corpus/neuron-allen/DATA-PINS.json pins
#      (modelLists) and checks their sha256; if either differs, Allen's bytes have moved since 2026-12-10 and nothing
#      else is fetched (exit 3);
#   2. runs fetch_allen.py DATA_DIR on them (unchanged; pinned by certs/neuron-allen.json): about 2,462 requests,
#      one stream, its own pause between requests;
#   3. runs replay_ab2.py DATA_DIR: every config, raw EphysSweep response and decoded sweep file against its content pin
#      in DATA-PINS.json, the decoder again, decider A and decider B re-run against their committed outputs, red
#      controls; the new FETCH-LOG.txt and manifest.json are reported as a new acquisition, not compared with the
#      2026-12-10 ones byte for byte (a fresh fetch writes new times; replay_ab.py, which compares them, is kept as it
#      was for the folder of that day).
# A red control of its own: a model list with one byte added must fail the step-1 check.
# The Allen files are for non-commercial use (corpus/neuron-allen/LICENSE-DATA.md) and are never committed: DATA_DIR
# must lie outside this repository, or inside it only where git ignores it.
#
# usage: python3 -I instruments/neuron-allen/reproduce.py DATA_DIR [--subset N] [--resume]
#   --resume: a new attempt on a DATA_DIR an earlier attempt left incomplete (a request that failed in the network, a file
#             missing). The earlier attempt is left as written; the new one is DATA_DIR/attempt<k>/, with its own
#             FETCH-LOG.txt, sweep files and manifest.json, and raw/ and configs/ linked to the shared ones, so only the
#             missing files are requested; the model lists are re-hashed on disk; the check runs on attempt<k>/.
#   --subset N: only the first N GLIF1 models of each species (a trial run; the WellKnownFile queries are then batched
#               differently and not compared).
# Exit 0: the lists hold, every content pin holds, every output re-derives, every control fires. 1: a fact failed (a
# fetch failed, a pin, a decider, a control). 3: a model list's sha256 differs from its pin (Allen's bytes moved).
# 77: api.brain-map.org cannot be reached (an outside input is absent, rule I13). 2: usage.
# Written 2026-12-10 by Claude (the AI model). MIT.
import hashlib, json, os, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
HERE = os.path.join(ROOT, "instruments", "neuron-allen")
PINS = os.path.join(ROOT, "corpus", "neuron-allen", "DATA-PINS.json")
UA = "cert-machine-fetch/1.0 (research; python-urllib)"   # the same agent string as fetch_allen.py
GLIF1 = "1 Leaky Integrate and Fire (LIF)"
H = lambda b: hashlib.sha256(b).hexdigest()


def say(s):
    print(s, flush=True)


def fetch(url):
    """GET with fetch_allen.py's retry and backoff; returns (bytes or None, last status)."""
    delay, status = 2.0, ""
    for _ in range(5):
        time.sleep(0.4)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120) as r:
                status, body = r.status, r.read()
        except urllib.error.HTTPError as e:
            status, body = e.code, None
        except Exception as e:
            status, body = "ERR:" + type(e).__name__, None
        if status == 200:
            return body, status
        if status in (400, 404):
            return None, status
        time.sleep(delay)
        delay *= 2
    return None, status


def log_summary(path):
    lines = [l for l in open(path).read().splitlines() if l]
    st = {}
    for l in lines:
        k = l.split("  ")[1] if "  " in l else "?"
        st[k] = st.get(k, 0) + 1
    bad = [l.split("  ")[4].replace("file=", "") for l in lines if "  " in l and l.split("  ")[1] != "http=200"]
    return "%d lines, %s, %s to %s%s" % (len(lines), json.dumps(st, sort_keys=True), lines[0][:20] if lines else "-",
                                         lines[-1][:20] if lines else "-", ("; not 200: " + ", ".join(bad)) if bad else "")


def resume(data, n, pins):
    """A new attempt on a folder an earlier attempt left incomplete. Nothing of the earlier attempt is changed: the new
    attempt is the folder attempt<k>/ beside it, whose raw/ and configs/ are links to the shared ones, so fetch_allen.py
    fetches only the files still missing and writes its own FETCH-LOG.txt, sweep files and manifest.json there."""
    t0 = time.time()
    if not os.path.isfile(os.path.join(data, "FETCH-LOG.txt")):
        say("REFUSED: %s holds no FETCH-LOG.txt of an earlier attempt" % data)
        sys.exit(2)
    suffix = "" if n is None else ".subset"
    paths = {}
    for ml in pins["modelLists"]:
        p = os.path.join(data, "models-%s.json" % ml["species"])
        if not os.path.isfile(p):
            say("REFUSED: %s holds no model list for %s" % (data, ml["species"]))
            sys.exit(2)
        got = H(open(p, "rb").read())
        say("1. %s model list on disk (attempt 1): sha256 %s, pin: %s" % (ml["species"], got, "holds" if got == ml["sha256"] else "DIFFERS"))
        if got != ml["sha256"]:
            sys.exit(1)
        paths[ml["species"]] = os.path.join(data, "models-%s%s.json" % (ml["species"], suffix))
    k = 2
    while os.path.exists(os.path.join(data, "attempt%d" % k)):
        k += 1
    att = os.path.join(data, "attempt%d" % k)
    os.makedirs(att)
    for d in ("raw", "configs"):
        os.makedirs(os.path.join(data, d), exist_ok=True)
        os.symlink(os.path.join("..", d), os.path.join(att, d))
    say("reproduce.py --resume · %s · attempt %d in %s (raw/ and configs/ shared with the earlier attempts)" % (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), k, att))
    say("   attempt 1 log, kept as written: " + log_summary(os.path.join(data, "FETCH-LOG.txt")))
    for j in range(2, k):
        lp = os.path.join(data, "attempt%d" % j, "FETCH-LOG.txt")
        if os.path.isfile(lp):
            say("   attempt %d log, kept as written: %s" % (j, log_summary(lp)))
    t1 = time.time()
    f = subprocess.run(["python3", "-I", os.path.join(HERE, "fetch_allen.py"), att, paths["human"], paths["mouse"]])
    lp = os.path.join(att, "FETCH-LOG.txt")
    say("2. fetch_allen.py (attempt %d): exit %d, %.0f s; its log: %s" % (k, f.returncode, time.time() - t1, log_summary(lp) if os.path.isfile(lp) else "no request made"))
    if f.returncode != 0 or not os.path.isfile(os.path.join(att, "manifest.json")):
        say("FAIL: fetch_allen.py did not finish (no manifest.json)")
        sys.exit(1)
    t2 = time.time()
    r = subprocess.run(["python3", "-I", os.path.join(HERE, "replay_ab2.py"), att] + ([] if n is None else ["--subset", str(n)]))
    say("3. replay_ab2.py: exit %d, %.0f s" % (r.returncode, time.time() - t2))
    rc = 0 if r.returncode == 0 else 1
    say("reproduce.py --resume: exit %d · %.0f s in all · %s" % (rc, time.time() - t0, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())))
    sys.exit(rc)


def main():
    args = sys.argv[1:]
    n = None
    resuming = "--resume" in args
    if resuming:
        args.remove("--resume")
    if "--subset" in args:
        i = args.index("--subset")
        try:
            n = int(args[i + 1])
        except (IndexError, ValueError):
            n = 0
        del args[i:i + 2]
        if n < 1:
            say("usage: reproduce.py DATA_DIR [--subset N], N >= 1")
            sys.exit(2)
    if len(args) != 1:
        say("usage: reproduce.py DATA_DIR [--subset N]")
        sys.exit(2)
    data = os.path.abspath(args[0])
    if (data + os.sep).startswith(ROOT + os.sep):
        ig = subprocess.run(["git", "-C", ROOT, "check-ignore", "-q", os.path.join(data, "manifest.json")])
        if ig.returncode != 0:
            say("REFUSED: %s is inside the repository and git does not ignore it; Allen's files are never committed" % data)
            sys.exit(2)
    if resuming:
        resume(data, n, json.load(open(PINS)))
    if os.path.isdir(data) and os.listdir(data):
        say("REFUSED: %s is not empty; a reproduction fetches into an empty folder (fetch_allen.py skips files on disk)" % data)
        sys.exit(2)
    os.makedirs(data, exist_ok=True)
    pins = json.load(open(PINS))
    t0 = time.time()
    say("reproduce.py · %s · DATA_DIR %s%s" % (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), data, "" if n is None else " · subset: first %d per species" % n))

    # 1. the model lists
    lists = {}
    for ml in pins["modelLists"]:
        body, status = fetch(ml["url"])
        if body is None:
            if str(status).startswith("ERR:"):
                say("SKIPPED: api.brain-map.org cannot be reached (%s); nothing fetched, nothing said" % status)
                sys.exit(77)
            say("FAIL: the %s model list answered http=%s" % (ml["species"], status))
            sys.exit(1)
        got = H(body)
        if H(body + b" ") == ml["sha256"]:   # red control: a list with one byte added must not pass
            say("FAIL: red control (a model list with one byte added) did not fire")
            sys.exit(1)
        say("1. %s model list: %d bytes, sha256 %s, pin %s: %s" % (ml["species"], len(body), got, ml["sha256"], "holds" if got == ml["sha256"] else "DIFFERS"))
        if got != ml["sha256"]:
            p = os.path.join(data, "models-%s.moved.json" % ml["species"])
            open(p, "wb").write(body)
            say("MOVED: Allen's bytes for the %s model list are not the bytes pinned on 2026-12-10 (kept at %s); the models "
                "fetched from it need not be the 1,218 the record decided, so nothing else is fetched" % (ml["species"], p))
            sys.exit(3)
        lists[ml["species"]] = body
    say("1. red control (a model list with one byte added): fired")
    paths = {}
    for sp, body in lists.items():
        p = os.path.join(data, "models-%s.json" % sp)
        open(p, "wb").write(body)   # the list as fetched and checked, kept in every mode (a resume re-hashes it)
        if n is not None:   # the first N GLIF1 models of the species, by model id, as fetch_allen.py orders them
            msg = sorted([m for m in json.loads(body)["msg"] if m["neuronal_model_template"]["name"] == GLIF1], key=lambda m: m["id"])[:n]
            p = os.path.join(data, "models-%s.subset.json" % sp)
            body = json.dumps({"msg": msg}).encode()
        open(p, "wb").write(body)
        paths[sp] = p

    # 2. the fetch, by fetch_allen.py unchanged
    t1 = time.time()
    f = subprocess.run(["python3", "-I", os.path.join(HERE, "fetch_allen.py"), data, paths["human"], paths["mouse"]])
    say("2. fetch_allen.py: exit %d, %.0f s" % (f.returncode, time.time() - t1))
    if f.returncode != 0 or not os.path.isfile(os.path.join(data, "manifest.json")):
        say("FAIL: fetch_allen.py did not finish (no manifest.json)")
        sys.exit(1)

    # 3. content, provenance, the deciders again
    t2 = time.time()
    r = subprocess.run(["python3", "-I", os.path.join(HERE, "replay_ab2.py"), data] + ([] if n is None else ["--subset", str(n)]))
    say("3. replay_ab2.py: exit %d, %.0f s" % (r.returncode, time.time() - t2))
    rc = 0 if r.returncode == 0 else 1
    say("reproduce.py: exit %d · %.0f s in all · %s" % (rc, time.time() - t0, time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())))
    sys.exit(rc)


if __name__ == "__main__":
    main()
