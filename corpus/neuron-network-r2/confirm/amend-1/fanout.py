"""PREREG-R2 Amendment 1: the confirmation runner's processes fanned out to pods, the runner itself unchanged.

The sealed runner (confirm/run_confirm.py, pinned by confirm/inputs.sha256) is imported, not copied, and its pipeline()
runs every stage. One function is swapped: run_confirm.run_rusage, the function that starts a child process and returns
(exit status, child CPU ns, wall ns). For four kinds of child, and only these, the swapped function returns the result
of THE SAME ARGV run earlier on a pod by podjob.py (os.wait4, as run_rusage reads it), and moves the files that child
wrote into place; every other child (training, latency, checker B on certificates, the red controls, rule_b.js) runs
on the Mac as sealed:

  _pass       verifier A on one seed's primary queries (pass 1 and pass 2): one TIMING POD per seed, one process at
              a time (podjob with one worker), pass 2 after pass 1 in a new process on the same pod
  _acc_a      A's exact forward of one export on the 10,000 test images       } the WORK POD, many at once
  forward-images.js  B's exact forward of one export                         } (not timed)
  _secondary  verifier A on one secondary cell (descriptive, no verdict)       }

The argv is byte-identical because each pod holds the repository at the Mac's absolute path (a symlink to /work/cm)
and verifier A's interpreter at the Mac's venv path (a symlink to the pod's venv-r2). A missing pod result stops the
run (REFUSED, resources); nothing falls back to the Mac silently.

  fanout.sh run --attempt attempt-1 --seal-commit <PREREG-R2 seal> --amend-commit <Amendment 1> --pods pods.json
  fanout.sh dry --attempt dry-3 --pods pods.json             (UNTRAINED networks, synthetic inputs, as run_confirm dry)
  fanout.py _raw <attempt_dir>                                (on a pod: the decompressed test IDX files for B)

pods.json: {"work": {"id", "host", "port", "workers"}, "timing": [{"id", "host", "port"}, ...]}; with n timing pods,
seed i of the context's seed list runs on timing[i mod n]; a pod given two seeds runs them one after the other (pass 1
then pass 2 of the first, then of the second), one process at a time, and receives every file of both before its
first job starts. Every pod job's record is appended to <attempt>/pods/jobs.jsonl; the files each
child wrote are pulled into <attempt>/pods/staging/ first and moved into place when the sealed code asks for them.
Exit status (D10): run_confirm.pipeline's.
"""
import argparse
import hashlib
import json
import os
import shlex
import subprocess
import sys
import time

sys.dont_write_bytecode = True
AMEND = os.path.dirname(os.path.abspath(__file__))
CONFIRM = os.path.dirname(AMEND)
sys.path.insert(0, CONFIRM)
import run_confirm as rc  # noqa: E402

REPO = rc.REPO
POD_REPO = "/work/cm"
POD_ENV = "/work/env"
JOBS = "/work/jobs"
KEY = os.path.expanduser("~/.ssh/id_ed25519_runpod")
AMEND_INPUTS = os.path.join(AMEND, "inputs.sha256")
AMEND_FILES = ["fanout.py", "fanout.sh", "podjob.py", "pod_setup.sh"]
PREREG_PATH = rc.PREREG_PATH
REAL_RUN_RUSAGE = rc.run_rusage
SEAL_COMMIT = "012e0675504b430683e6088ea5053d91eb06771f"    # PREREG-R2's seal, 2026-12-11T13:59:22Z (I8)
SEAL_PREREG_SHA256 = "985eb8ded93e03efa3fff798b6ea3e3dbae800dc20155d1de779b629c7307854"
LANE = "corpus/neuron-network-r2/"
WAIT_LIMIT_S = 8 * 3600     # no pod wait outlasts this: REFUSED (resources), the resume steps in the log
POD_PY, POD_FLINT, POD_NODE = "3.12.3", "0.9.0", "v24.14.1"
TIMING_CPU = ["AMD Ryzen Threadripper 7960X 24-Cores"]   # the preflight's pod whose 60 P3 verdicts all equalled the Mac's


def rel(p):
    r = os.path.relpath(p, REPO)
    assert not r.startswith(".."), p
    return r


# ---------------------------------------------------------------- the amendment's own guard

def write_pins():
    with open(AMEND_INPUTS, "w") as f:
        for n in AMEND_FILES:
            f.write("%s  %s\n" % (rc.sha_file(os.path.join(AMEND, n)), n))
    print(rc.sha_file(AMEND_INPUTS), "amend-1/inputs.sha256")


def check_amend(seal, amend):
    """Amendment 1 is committed (I8) before the run. The seal is THE seal (its commit and its PREREG-R2.md bytes); the
    amendment commit's PREREG-R2.md is the sealed text up to "## Amendments", with "### Amendment 1" after it; between
    the two commits nothing in the lane's folder changed but PREREG-R2.md and confirm/amend-1/; the seal is an ancestor
    of the amendment and the amendment of HEAD; amend-1/inputs.sha256 lists exactly the amendment's files, is the
    working copy's, and every file matches."""
    g = lambda *a: subprocess.run(["git", "-C", REPO] + list(a), capture_output=True)
    full_seal = g("rev-parse", seal).stdout.decode().strip()
    sealed_body = g("show", "%s:%s" % (seal, PREREG_PATH)).stdout
    if full_seal != SEAL_COMMIT or hashlib.sha256(sealed_body).hexdigest() != SEAL_PREREG_SHA256:
        raise rc.Refused("statement", "%s is not PREREG-R2's seal %s" % (seal, SEAL_COMMIT))
    body = g("show", "%s:%s" % (amend, PREREG_PATH))
    if body.returncode != 0 or b"### Amendment 1" not in body.stdout:
        raise rc.Refused("statement", "commit %s does not hold PREREG-R2.md with Amendment 1" % amend)
    head = b"## Amendments\n"
    if sealed_body.split(head)[0] != body.stdout.split(head)[0] or body.stdout.count(head) != 1:
        raise rc.Refused("statement", "the amendment commit's PREREG-R2.md changes the sealed text before its Amendments")
    changed = g("diff", "--name-only", seal, amend, "--", LANE).stdout.decode().split()
    other = [f for f in changed if f != PREREG_PATH and not f.startswith(LANE + "confirm/amend-1/")]
    if other:
        raise rc.Refused("statement", "between the seal and the amendment, other lane files changed: " + ", ".join(other))
    if g("merge-base", "--is-ancestor", seal, amend).returncode != 0:
        raise rc.Refused("statement", "the seal %s is not an ancestor of the amendment %s" % (seal, amend))
    if g("merge-base", "--is-ancestor", amend, "HEAD").returncode != 0:
        raise rc.Refused("statement", "the amendment %s is not an ancestor of HEAD" % amend)
    pinned = g("show", "%s:%s" % (amend, rel(AMEND_INPUTS)))
    if pinned.returncode != 0 or pinned.stdout != open(AMEND_INPUTS, "rb").read():
        raise rc.Refused("statement", "the amendment commit's amend-1/inputs.sha256 differs from the working copy")
    bad = []
    listed = []
    for line in open(AMEND_INPUTS):
        h, n = line.rstrip("\n").split("  ", 1)
        listed.append(n)
        if rc.sha_file(os.path.join(AMEND, n)) != h:
            bad.append(n)
    if listed != AMEND_FILES:
        bad.append("inputs.sha256 does not list exactly %s" % AMEND_FILES)
    if bad:
        raise rc.Refused("data", "amend-1 files differ from amend-1/inputs.sha256: " + ", ".join(bad))
    full = g("rev-parse", amend).stdout.decode().strip()
    return {"commit": full, "seal": full_seal, "prereg_sha256": hashlib.sha256(body.stdout).hexdigest(),
            "amend_inputs_sha256": rc.sha_file(AMEND_INPUTS)}


# ---------------------------------------------------------------- pods

class Pod:
    def __init__(self, name, spec):
        self.name, self.id, self.host, self.port = name, spec["id"], spec["host"], int(spec["port"])
        self.workers = int(spec.get("workers", 1))

    def ssh_cmd(self):
        return ["ssh", "-i", KEY, "-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=/dev/null",
                "-o", "LogLevel=ERROR", "-o", "ServerAliveInterval=10", "-o", "ConnectTimeout=20",
                "-p", str(self.port), "root@" + self.host]

    def sh(self, script, stdin=None, tries=4):
        for t in range(tries):
            p = subprocess.run(self.ssh_cmd() + [script], input=stdin, capture_output=True)
            if p.returncode != 255:   # 255: ssh itself failed; anything else is the script's status
                return p
            time.sleep(10 * (t + 1))
        return p

    def push(self, paths):
        """tar the repository-relative paths to the pod's /work/cm (the same relative layout)."""
        tar = subprocess.run(["tar", "--no-xattrs", "-cf", "-", "-C", REPO] + paths, capture_output=True,
                             env=dict(os.environ, COPYFILE_DISABLE="1"))
        if tar.returncode != 0:
            raise rc.Refused("resources", "tar for %s failed: %s" % (self.name, tar.stderr.decode()[-400:]))
        p = self.sh("mkdir -p %s && tar --warning=no-unknown-keyword -xf - -C %s" % (POD_REPO, POD_REPO),
                    stdin=tar.stdout)
        if p.returncode != 0:
            raise rc.Refused("resources", "push to %s failed: %s" % (self.name, (p.stdout + p.stderr).decode()[-400:]))

    def pull(self, att_rel, rels, dest):
        """tar the attempt-relative paths from the pod into dest (a staging folder); every file's sha256, listed on
        the pod, is checked after the copy. Returns {path: sha256}."""
        os.makedirs(dest, exist_ok=True)
        q = " ".join(shlex.quote(r) for r in rels)
        man = self.sh("cd %s/%s && find %s -type f -print0 | xargs -0 sha256sum" % (POD_REPO, att_rel, q))
        if man.returncode != 0:
            raise rc.Refused("resources", "manifest on %s failed: %s" % (self.name, man.stderr.decode()[-300:]))
        want = {l[66:]: l[:64] for l in man.stdout.decode().splitlines() if len(l) > 66}
        script = "cd %s/%s && tar -cf - %s" % (POD_REPO, att_rel, q)
        for t in range(4):
            p = subprocess.run(self.ssh_cmd() + [script], capture_output=True)
            if p.returncode == 0:
                x = subprocess.run(["tar", "-xf", "-", "-C", dest], input=p.stdout, capture_output=True)
                if x.returncode == 0:
                    bad = [f for f, h in want.items() if rc.sha_file(os.path.join(dest, f)) != h]
                    if not bad:
                        return want
                    p = subprocess.CompletedProcess([], 1, b"", ("sha256 differs: " + ", ".join(bad[:5])).encode())
            time.sleep(10 * (t + 1))
        raise rc.Refused("resources", "pull from %s failed: %s" % (self.name, p.stderr.decode()[-400:]))

    def submit(self, jobs):
        """jobs: [{"id", "prio", "argv", "out"}]; written to /work/jobs/q as .tmp then renamed."""
        lines = ["set -e", "mkdir -p %s/q %s/run %s/done" % (JOBS, JOBS, JOBS), "cd %s" % JOBS]
        for j in jobs:   # a job already queued, running or done on the pod is not queued again
            body = json.dumps(j, sort_keys=True)
            lines.append("if [ ! -e q/{i}.json ] && [ ! -e run/{i}.json ] && [ ! -e done/{i}.json ]; then\n"
                         "cat > q/{i}.json.tmp <<'JOBEOF'\n{b}\nJOBEOF\nmv q/{i}.json.tmp q/{i}.json\nfi".format(
                             i=j["id"], b=body))
        p = self.sh("bash -s", stdin="\n".join(lines).encode() + b"\n")
        if p.returncode != 0:
            raise rc.Refused("resources", "submit to %s failed" % self.name)

    def alive(self):
        p = self.sh("cat %s/alive.json 2>/dev/null; echo; date -u +%%s; stat -c %%Y %s/alive.json 2>/dev/null; "
                    "ls %s/q %s/run 2>/dev/null | grep -c json; true" % (JOBS, JOBS, JOBS, JOBS))
        lines = p.stdout.decode().splitlines()
        try:
            a = json.loads(lines[0])
            a["age_s"] = int(lines[1]) - int(lines[2])
            a["queued_or_running"] = int(lines[3])
            return a
        except (ValueError, IndexError):
            return None

    def done(self):
        p = self.sh("cat %s/done/*.json 2>/dev/null | tr '\\n' ' ' ; true" % JOBS)
        out = {}
        dec = json.JSONDecoder()
        s = p.stdout.decode().strip()
        i = 0
        while i < len(s):
            while i < len(s) and s[i] in " \n":
                i += 1
            if i >= len(s):
                break
            o, i = dec.raw_decode(s, i)
            out[o["id"]] = o
        return out


def prepare(pod, att, ctx, log):
    """The base tree, the pod's software (pod_setup.sh), the symlinks that make the argv identical, the input pins
    checked on the pod, and podjob started."""
    r2 = rel(rc.R2)
    base = [r2 + "/confirm/" + f for f in rc.INPUT_FILES if not f.startswith("..")] + \
        [os.path.normpath(r2 + "/confirm/" + f) for f in rc.INPUT_FILES if f.startswith("..")] + \
        [r2 + "/confirm/inputs.sha256"] + [r2 + "/confirm/amend-1/" + f for f in AMEND_FILES] + \
        [r2 + "/code/rv/" + f for f in sorted(os.listdir(rc.RV)) if f.endswith(".py")] + \
        [r2 + "/code/rv/calib/" + f for f in sorted(os.listdir(os.path.join(rc.RV, "calib"))) if f.endswith(".py")] + \
        [r2 + "/code/checkb/run.sh"] + \
        [r2 + "/code/checkb/" + f for f in sorted(os.listdir(rc.CHECKB)) if f.endswith(".js")]
    if not ctx["dry"]:
        base += [rel(os.path.join(rc.testdata.REAL_DATA, rc.testdata.REAL_IMAGES)),
                 rel(os.path.join(rc.testdata.REAL_DATA, rc.testdata.REAL_LABELS))]
    pod.push(sorted(set(base)))
    script = """set -e
[ -s {env}/env.json ] || bash {cm}/{r2}/confirm/amend-1/pod_setup.sh /work > /work/setup.log 2>&1
mkdir -p "$(dirname {repo})" "{scr}" /usr/local/bin
[ -L {repo} ] || ln -s {cm} {repo}
[ -L {scr}/venv-r2 ] || ln -s {env}/venv-r2 {scr}/venv-r2
ln -sf {env}/node-v24.14.1-linux-x64/bin/node /usr/local/bin/node
cd {repo}/{r2}/confirm && {py} run_confirm.py pins --check
cd {repo}/{r2}/confirm && {py} -c "import run_confirm as R; print('frozen', R.check_frozen())"
echo "runtime $({py} -c 'import platform, flint; print(platform.python_version(), flint.__version__)') $(node --version)"
cd {repo}/{r2}/confirm/amend-1 && sha256sum {files}
mkdir -p {jobs}
nohup {py} {repo}/{r2}/confirm/amend-1/podjob.py {jobs} {w} > /work/podjob.$(date -u +%s).log 2>&1 &
cat {env}/env.json
""".format(env=POD_ENV, cm=POD_REPO, r2=r2, repo=REPO, scr=rc.SCR, py=rc.PY_R, jobs=JOBS, w=pod.workers,
           files=" ".join(AMEND_FILES))
    p = pod.sh(script)
    out = p.stdout.decode()
    if p.returncode != 0:
        raise rc.Refused("resources", "pod %s setup failed: %s" % (pod.name, (out + p.stderr.decode())[-600:]))
    mine = {l.split()[1]: l.split()[0] for l in open(AMEND_INPUTS)} if os.path.exists(AMEND_INPUTS) else \
        {f: rc.sha_file(os.path.join(AMEND, f)) for f in AMEND_FILES}
    theirs = {l.split()[1]: l.split()[0] for l in out.splitlines() if len(l.split()) == 2 and l.split()[1] in mine}
    if theirs != mine:
        raise rc.Refused("data", "pod %s holds other amend-1 files" % pod.name)
    rt = [l.split()[1:] for l in out.splitlines() if l.startswith("runtime ")]
    if rt != [[POD_PY, POD_FLINT, POD_NODE]]:
        raise rc.Refused("resources", "pod %s runtime %s, not Python %s, flint %s, Node %s" % (
            pod.name, rt, POD_PY, POD_FLINT, POD_NODE))
    if not any(l.startswith("frozen ") for l in out.splitlines()):
        raise rc.Refused("control", "pod %s: code/rv/FROZEN.json not confirmed on the pod" % pod.name)
    env = json.loads(out[out.index("{"):])
    if pod.name != "work" and not ctx["dry"] and env["cpu_model"] != TIMING_CPU:
        raise rc.Refused("resources", "timing pod %s (%s) is a %s, not %s: replace it before any job" % (
            pod.name, pod.id, env["cpu_model"], TIMING_CPU))
    t0 = time.time()
    while True:   # the handshake: ONE daemon (podjob holds a lock), with the worker count asked for
        a = pod.alive()
        if a and a["age_s"] < 30 and a["workers"] == pod.workers:
            break
        if time.time() - t0 > 90:
            raise rc.Refused("resources", "pod %s: no podjob with %d workers answers (%s)" % (pod.name, pod.workers, a))
        time.sleep(5)
    env["podjob"] = {"pid": a["pid"], "workers": a["workers"], "queued_or_running_at_start": a["queued_or_running"]}
    log("pod %s (%s): ready; inputs, FROZEN.json and runtime checked on the pod; %s" % (
        pod.name, pod.id, json.dumps(env, sort_keys=True)))
    return env


def push_attempt(pod, att, names, extra=()):
    a = rel(att.d)
    paths = [a + "/context.json", a + "/frozen.json", a + "/fits.jsonl"] + \
        [a + "/fits/%s.export.json" % n for n in names] + [a + "/" + e for e in extra]
    if att.ctx()["dry"]:
        paths.append(a + "/synthetic")
    pod.push(paths)


# ---------------------------------------------------------------- the jobs, built as the sealed code builds them

def argv_acc_a(att, name):
    return [rc.PY_R, os.path.join(rc.HERE, "run_confirm.py"), "_acc_a", att.d, name]


def argv_acc_b(att, name):
    raw = att.p("testdata-raw")
    return [rc.NODE, os.path.join(rc.CHECKB, "forward-images.js"), "--images", os.path.join(raw, "images.idx3"),
            "--labels", os.path.join(raw, "labels.idx1"), "--export", rc.export_path(att, name),
            "--out", att.p("acc", name + ".b.jsonl")]


def argv_pass(att, pas, seed):
    return [rc.PY_R, os.path.join(rc.HERE, "run_confirm.py"), "_pass", att.d, str(pas), str(seed)]


def argv_sec(att, p, k):
    return [rc.PY_R, os.path.join(rc.HERE, "run_confirm.py"), "_secondary", att.d, str(p["seed"]), p["eps"],
            ",".join(p["cells"]), "secondary/%s" % p["tag"]] + ([str(k)] if k else [])


def jid(argv):
    return hashlib.sha256("\0".join(argv).encode()).hexdigest()[:20]


def acc_jobs(att, names, prio):
    jobs = []
    for n in names:
        slow = n.startswith("RELU-") or n.startswith("HAT-")
        jobs.append({"argv": argv_acc_b(att, n), "out": att.p("acc", n + ".b.stdout"), "prio": prio + (0 if slow else 1),
                     "products": ["acc/%s.b.jsonl" % n]})
        jobs.append({"argv": argv_acc_a(att, n), "out": att.p("acc", n + ".a.stdout"), "prio": prio + 2,
                     "products": ["acc/%s.a.json" % n]})
    return jobs


class Fanout:
    def __init__(self, att, pods):
        self.att, self.pods = att, pods
        self.pending = {}    # job id -> (pod, job)
        self.ready = {}      # tuple(argv) -> {"rec", "staging", "products", "out"}
        self.jl = att.p("pods", "jobs.jsonl")
        os.makedirs(att.p("pods", "staging"), exist_ok=True)

    def send(self, pod, jobs):
        for j in jobs:
            j["id"] = jid(j["argv"])
            if j["id"] in self.pending or tuple(j["argv"]) in self.ready:
                continue
            self.pending[j["id"]] = (pod, j)
        pod.submit([{"id": j["id"], "prio": j["prio"], "argv": j["argv"], "out": j["out"]} for j in jobs])

    def collect(self, pod_names=None, ids=None):
        """Poll the pods; pull each finished job's files into staging; return the ids still pending among `ids`."""
        by_pod = {}
        for i, (pod, j) in self.pending.items():
            if (pod_names is None or pod.name in pod_names) and (ids is None or i in ids):
                by_pod.setdefault(pod.name, (pod, []))[1].append(j)
        for name, (pod, jobs) in by_pod.items():
            fin = pod.done()
            if name.startswith("t") and not all(j["id"] in fin for j in jobs):
                continue   # a timing pod is copied from only when both its passes have ended: nothing runs beside one
            jobs = [j for j in jobs if j["id"] in fin]
            if not jobs:
                continue
            st = self.att.p("pods", "staging", pod.name)
            want = sorted({w for j in jobs for w in j["products"] + [os.path.relpath(j["out"], self.att.d)]})
            have = set(pod.sh("cd %s/%s && for f in %s; do [ -e \"$f\" ] && echo \"$f\"; done; true" % (
                POD_REPO, rel(self.att.d), " ".join(shlex.quote(w) for w in want))).stdout.decode().split())
            sums = pod.pull(rel(self.att.d), sorted(have), st) if have else {}
            for j in jobs:
                rec = fin[j["id"]]
                if rec.get("argv") not in (None, j["argv"]):
                    raise rc.Refused("control", "Amendment 1: pod %s reports job %s with another argv" % (pod.name, j["id"]))
                got = [w for w in j["products"] + [os.path.relpath(j["out"], self.att.d)] if w in have]
                files = {f: h for f, h in sums.items() if any(f == g or f.startswith(g + "/") for g in got)}
                rec = dict(rec, pod=pod.name, pod_id=pod.id, products=j["products"], pulled=got,
                           pulled_sha256=files, collected=rc.utc())
                with open(self.jl, "a") as f:
                    f.write(json.dumps(rec, sort_keys=True) + "\n")
                self.ready[tuple(j["argv"])] = {"rec": rec, "staging": st, "products": j["products"],
                                                "out": os.path.relpath(j["out"], self.att.d)}
                del self.pending[j["id"]]
        left = [i for i in self.pending if ids is None or i in ids]
        return left

    def wait(self, ids, what, every=60):
        ids = set(ids)
        last = None
        t0 = time.time()
        while True:
            left = [i for i in self.collect(ids=ids)]
            if not left:
                return
            if len(left) != last:
                self.att.log("Amendment 1: %s: %d of %d pod jobs still running" % (what, len(left), len(ids)))
                last = len(left)
            if time.time() - t0 > WAIT_LIMIT_S:
                raise rc.Refused("resources", "Amendment 1: %s: %d pod jobs not done after %d s" % (
                    what, len(left), WAIT_LIMIT_S))
            for pod in {self.pending[i][0].name: self.pending[i][0] for i in left}.values():
                a = pod.alive()
                if not a or a["age_s"] > 120:
                    self.att.log("Amendment 1: pod %s (%s): podjob silent (%s)" % (pod.name, pod.id, a))
            time.sleep(every)

    def run_rusage(self, cmd, out_path=None, err_path=None, env=None):
        """The swapped run_confirm.run_rusage."""
        kind = None
        if len(cmd) > 2 and cmd[1].endswith("run_confirm.py") and cmd[2] in ("_pass", "_acc_a", "_secondary"):
            kind = cmd[2]
        elif len(cmd) > 1 and cmd[1].endswith("forward-images.js"):
            kind = "forward-images"
        if kind is None:
            return REAL_RUN_RUSAGE(cmd, out_path, err_path, env)
        r = self.ready.get(tuple(cmd))
        if r is None:
            raise rc.Refused("resources", "Amendment 1: no pod result for %s (%s)" % (kind, " ".join(cmd[2:5])))
        if out_path is None or os.path.relpath(out_path, self.att.d) != r["out"]:
            raise rc.Refused("control", "Amendment 1: %s asked with another output file" % kind)
        rec = r["rec"]
        for p in r["products"] + [r["out"]]:
            src, dst = os.path.join(r["staging"], p), self.att.p(p)
            if not os.path.exists(src):
                if rec["exit"] == 0 or p == r["out"]:
                    raise rc.Refused("control", "Amendment 1: %s exited 0 on pod %s but %s was not copied home" % (
                        kind, rec["pod"], p))
                continue   # a failed child that wrote nothing: the sealed code handles the exit status as it would
            if os.path.exists(dst):
                raise rc.Refused("control", "Amendment 1: %s exists before its pod result is placed" % p)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            os.rename(src, dst)
        self.att.log("Amendment 1: %s %s placed from pod %s (%s, %s): exit %s, CPU %.1f s" % (
            kind, " ".join(cmd[4:6]) if kind != "forward-images" else os.path.basename(cmd[7]), rec["pod"],
            rec["pod_id"], ", ".join(rec.get("cpu_model", [])), rec["exit"], rec.get("cpu_ns", 0) / 1e9))
        if rec["exit"] == -1:
            raise rc.Refused("resources", "Amendment 1: podjob could not start %s: %s" % (kind, rec.get("error")))
        return rec["exit"], rec["cpu_ns"], rec["wall_ns"]


# ---------------------------------------------------------------- the run

def pipeline_args(args, dry, skip_secondary, resume):
    ns = argparse.Namespace(attempt=args.attempt, jobs=args.jobs, b_jobs=args.b_jobs, b_when="after",
                            sec_jobs=args.sec_jobs, resume=resume, skip_secondary=skip_secondary)
    if dry:
        ns.seeds, ns.k, ns.n_syn, ns.n_val, ns.sec_k = args.seeds, args.k, args.n_syn, args.n_val, args.sec_k
    else:
        ns.seal_commit = args.seal_commit
    return ns


def sealed(args, dry, stages, skip_secondary=True, fan=None):
    """run_confirm.pipeline over the first stages of its own list, with run_rusage swapped when fan is given."""
    full = rc.STAGES
    resume = os.path.exists(os.path.join(rc.HERE, "out", args.attempt))
    if resume:
        rc.Attempt(os.path.join(rc.HERE, "out", args.attempt)).log(
            "Amendment 1: run_confirm.pipeline over its stages %s .. %s%s%s" % (
                stages[0], stages[-1], "" if skip_secondary else " and secondary",
                "; run_rusage swapped (pod results)" if fan else ""))
    try:
        rc.STAGES = stages
        rc.run_rusage = fan.run_rusage if fan else REAL_RUN_RUSAGE
        e = rc.pipeline(pipeline_args(args, dry, skip_secondary, resume), dry)
    finally:
        rc.STAGES = full
        rc.run_rusage = REAL_RUN_RUSAGE
    if e != 0:
        raise SystemExit(e)


def main_run(args, dry):
    att = rc.Attempt(os.path.join(rc.HERE, "out", args.attempt))
    if dry != args.attempt.startswith("dry-"):
        print("REFUSED (statement): attempt names: dry-* for dry runs only")
        return 2
    first = not os.path.exists(att.d)
    amend = None
    if not dry:
        amend = check_amend(args.seal_commit, args.amend_commit)
    spec = json.load(open(args.pods))
    pods = {"work": Pod("work", spec["work"])}
    for i, t in enumerate(spec["timing"]):
        pods["t%d" % i] = Pod("t%d" % i, t)
    ends = [(p.host, p.port) for p in pods.values()]
    ids = [p.id for p in pods.values()]
    if len(set(ends)) != len(ends) or len(set(ids)) != len(ids):
        raise rc.Refused("resources", "Amendment 1: two pod entries name the same pod")
    if any(p.workers != 1 for k, p in pods.items() if k != "work"):
        raise rc.Refused("statement", "Amendment 1: a timing pod runs one process at a time (workers 1)")
    bind = att.p("pods", "binding.json")
    if os.path.exists(bind) and rc.jload(bind)["pods"] != spec:
        raise rc.Refused("statement", "Amendment 1: this attempt was bound to other pods; a new pod set is a new "
                                      "attempt (D8)")
    S = rc.STAGES
    # 1. guard, train, freeze, latency: on the Mac, the sealed code as sealed (the attempt folder is born here)
    sealed(args, dry, S[:S.index("latency") + 1])
    if not os.path.exists(bind):
        os.makedirs(att.p("pods"), exist_ok=True)
        rc.jdump(bind, {"pods": spec, "written": rc.utc(), "amendment": amend})
    rc.jdump(att.p("pods.json"), dict(spec, written=rc.utc()))
    att.log("Amendment 1 fanout%s: amendment %s; pods %s" % (
        "" if first else " (resume)", json.dumps(amend, sort_keys=True) if amend else "BYPASSED (dry run)",
        ", ".join("%s=%s" % (k, p.id) for k, p in pods.items())))
    ctx = att.ctx()
    seeds = ctx["seeds"]
    nt = len(spec["timing"])
    if nt < 1:
        raise rc.Refused("resources", "Amendment 1: no timing pod")
    of_seed = {s: ("t%d" % (i % nt), i // nt) for i, s in enumerate(seeds)}   # seed -> (pod, its turn on that pod)
    fz = rc.jload(att.p("frozen.json"))
    prim = [n for n in rc.primary_names(ctx) if n in fz["exports"]]
    rest = [n for n in fz["exports"] if n not in rc.primary_names(ctx)]
    fan = Fanout(att, pods)
    W = pods["work"]
    # 2. the work pod: A and B accuracy of every export (primary first), the test IDX files decompressed there
    envs = {"work": prepare(W, att, ctx, att.log)}
    push_attempt(W, att, sorted(fz["exports"]))
    p = W.sh("cd %s && %s %s/fanout.py _raw %s" % (REPO, rc.PY_R, AMEND, att.d))
    if p.returncode != 0:
        raise rc.Refused("resources", "Amendment 1: _raw on the work pod: " + (p.stdout + p.stderr).decode()[-400:])
    att.log("Amendment 1: work pod: %s" % p.stdout.decode().strip())
    pj = acc_jobs(att, prim, 0)
    sj = acc_jobs(att, rest, 10)
    fan.send(W, pj + sj)
    # the timing pods are prepared while the accuracy runs
    for i in range(min(nt, len(seeds))):
        envs["t%d" % i] = prepare(pods["t%d" % i], att, ctx, att.log)
    rc.jdump(att.p("pods", "envs.json"), envs)
    fan.wait([j["id"] for j in pj], "primary accuracy")
    # 3. accuracy (replayed from the pod) and select: the sealed stages
    sealed(args, dry, S[:S.index("select") + 1], fan=fan)
    # 4. the timing pods: seed i on pod t<i>, pass 1 then pass 2, one process at a time
    sel = rc.jload(att.p("selection.json"))["seeds"]
    tj = []
    plan = {}   # pod -> [(turn, seed, export names)]
    for s in seeds:
        e = sel[str(s)]
        if e["refused"] and not e["images"]:
            continue   # the sealed stage_pass skips it and marks why
        pn, turn = of_seed[s]
        plan.setdefault(pn, []).append((turn, s, [e["nets"][m]["name"] for m in rc.PRIMARY
                                                  if e["nets"][m]["status"] == "done"]))
    for pn, items in sorted(plan.items()):   # every file a pod needs is on it before its first job
        push_attempt(pods[pn], att, [n for _, _, ns in items for n in ns], extra=["selection.json"])
    for pn, items in sorted(plan.items()):
        for turn, s, _ in sorted(items):
            jobs = [{"argv": argv_pass(att, pas, s), "out": att.p("pass%d" % pas, "seed-%d.stdout" % s),
                     "prio": 10 * turn + pas, "products": ["pass%d/seed-%d" % (pas, s)]} for pas in (1, 2)]
            fan.send(pods[pn], jobs)
            tj += jobs
        att.log("Amendment 1: timing pod %s (%s): seeds %s, in this order" % (
            pn, pods[pn].id, ", ".join(str(s) for _, s, _ in sorted(items))))
    # the secondary cells go to the work pod now (descriptive; they share it with the secondary accuracy)
    push_attempt(W, att, [], extra=["selection.json"])
    k = args.sec_k if dry else None
    sec = [{"argv": argv_sec(att, p, k), "out": att.p("secondary", p["tag"], "seed-%d.stdout" % p["seed"]),
            "prio": 5, "products": ["secondary/%s/seed-%d" % (p["tag"], p["seed"])]} for p in rc.secondary_plan(ctx)]
    fan.send(W, sec)
    fan.wait([j["id"] for j in tj], "primary passes")
    # 5. pass 1, pass 2 (replayed), checkb, summary, controls, final: the sealed stages
    sealed(args, dry, S, fan=fan)
    # 6. the secondary stage (accuracy and queries replayed, B on the Mac): the sealed stage
    fan.wait([j["id"] for j in sj + sec], "secondary")
    sealed(args, dry, S, skip_secondary=False, fan=fan)
    sm = rc.jload(att.p("secondary", "summary.json"))
    failed = [r["job"] for r in sm["runs"] if r["exit"] != 0]
    att.log("Amendment 1 fanout: every stage ran; secondary jobs that failed: %d%s; exit 0" % (
        len(failed), (" (" + ", ".join(failed) + ")") if failed else ""))
    return 0


def cmd_raw(att_dir):
    """On a pod: write the decompressed test IDX files as stage_accuracy writes them (after the pins check)."""
    att = rc.Attempt(att_dir)
    ctx = att.ctx()
    d = rc.load_test(att, ctx)
    raw = att.p("testdata-raw")
    os.makedirs(raw, exist_ok=True)
    with open(os.path.join(raw, "images.idx3"), "wb") as f:
        f.write(d["raw_images"])
    with open(os.path.join(raw, "labels.idx1"), "wb") as f:
        f.write(d["raw_labels"])
    print("testdata-raw written: images %s labels %s" % (d["sha256"]["images_raw"], d["sha256"]["labels_raw"]))
    return 0


def main():
    a = sys.argv[1:]
    if a and a[0] == "_raw":
        return cmd_raw(a[1])
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd")
    for name in ("run", "dry"):
        p = sub.add_parser(name)
        p.add_argument("--attempt", required=True)
        p.add_argument("--pods", required=True)
        p.add_argument("--jobs", type=int, default=6)
        p.add_argument("--b-jobs", type=int, default=6)
        p.add_argument("--sec-jobs", type=int, default=7)
        if name == "run":
            p.add_argument("--seal-commit", required=True)
            p.add_argument("--amend-commit", required=True)
        else:
            p.add_argument("--seeds", default=",".join(str(s) for s in rc.DRY_SEEDS))
            p.add_argument("--k", type=int, default=4)
            p.add_argument("--n-syn", type=int, default=120)
            p.add_argument("--n-val", type=int, default=50)
            p.add_argument("--sec-k", type=int, default=2)
    p = sub.add_parser("pins")
    p.add_argument("--write", action="store_true")
    args = ap.parse_args()
    if args.cmd == "pins":
        write_pins()
        return 0
    if args.cmd in ("run", "dry"):
        try:
            return main_run(args, args.cmd == "dry")
        except rc.Refused as e:
            rc.Attempt(os.path.join(rc.HERE, "out", args.attempt)).log(str(e) + "; fanout: exit 1")
            return 1
    ap.print_help()
    return 2


if __name__ == "__main__":
    sys.exit(main())
