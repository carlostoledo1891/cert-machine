"""One fit of network round 2's pilot (DEV-PROTOCOL-R2 section 7, training contract), in round 1's torch environment.

  train.py <out_dir> <model> <width> <lr> <knob> <seed>

model in H-BAND, H-STEP, RELU, HAT; knob is tau (H-BAND, H-STEP) or the initial weight scale (RELU, HAT), written as
a fraction ("1/2", "1/10", "2"). The network is 784 -> w -> w -> 10, biases on, a linear readout of 10 logits.

Contract, as read here:
- torch 2.15.0, float32, CPU, torch.set_num_threads(1), torch.use_deterministic_algorithms(True).
- Initial weights: torch.manual_seed(seed), then torch.nn.Linear(784, w), Linear(w, w), Linear(w, 10) in that order
  (default init). RELU and HAT: every weight matrix (not the biases) multiplied by the scale, as round 1 did
  (corpus/neuron-network/confirm/run_confirm.py). H-BAND and H-STEP: default init, no calibrated bias.
- Minibatch order: torch.Generator().manual_seed(seed); each epoch torch.randperm(55000, generator=g); batches of 128
  in that order, the last one of 88 kept. 20 epochs, fixed, no early stopping.
- Adam(lr), torch.nn.functional.cross_entropy on the 10 logits (mean over the batch), then
  torch.nn.utils.clip_grad_norm_(parameters, 1.0), then the step.
- Hidden units: round 1's BandFn and StepFn, imported from corpus/neuron-network/confirm/models.py after its sha256 is
  checked (not copied); ReLU is torch.relu; HAT is HatFn below (exact derivative, 0 at its kinks 0, 1/2 and 1).
- Pixels p/255 in float32; training uses the 55,000 rows not in pilot/val-index.json. No test file is read.
- A non-finite loss stops the fit: status "nonfinite", no export, accuracy scored 0.

Writes <out_dir>/<name>.export.json (gate-network/1, every float32 parameter as its exact dyadic rational, zero weights
omitted as CERT-FORMAT.md 3 requires) and <name>.fit.json (the fit record, with the float classes of the 5,000
validation rows from the trained network and from the network reloaded from the export).
"""

import hashlib
import json
import os
import sys
import time
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import fmnist  # noqa: E402

ROUND1 = os.path.normpath(os.path.join(HERE, "..", "..", "neuron-network", "confirm"))
MODELS_SHA = "1986262cf01a2c47924930b7ee1fe8e7b6dab4bedff57dcf67a35c9073bbc5f4"
with open(os.path.join(ROUND1, "models.py"), "rb") as _f:
    if hashlib.sha256(_f.read()).hexdigest() != MODELS_SHA:
        sys.exit("REFUSED (data): round 1's models.py does not match its sha256")
sys.path.insert(0, ROUND1)
import torch  # noqa: E402
from models import BandFn, StepFn  # noqa: E402

EPOCHS, BATCH, CLIP = 20, 128, 1.0
ACT = {"H-BAND": "G", "H-STEP": "S", "RELU": "RELU", "HAT": "HAT"}


class HatFn(torch.autograd.Function):
    """phi(t) = max(0, min(2t, 2 - 2t)); derivative 2 on (0, 1/2), -2 on (1/2, 1), 0 elsewhere (0 at the kinks)."""

    @staticmethod
    def forward(ctx, t):
        ctx.save_for_backward(t)
        return torch.clamp(torch.minimum(2 * t, 2 - 2 * t), min=0)

    @staticmethod
    def backward(ctx, g):
        (t,) = ctx.saved_tensors
        d = torch.zeros_like(t)
        d = torch.where((t > 0) & (t < 0.5), torch.full_like(t, 2.0), d)
        d = torch.where((t > 0.5) & (t < 1), torch.full_like(t, -2.0), d)
        return g * d


class Net10(torch.nn.Module):
    def __init__(self, w, model, tau=None):
        super().__init__()
        self.model, self.tau = model, tau
        self.l1 = torch.nn.Linear(784, w)
        self.l2 = torch.nn.Linear(w, w)
        self.l3 = torch.nn.Linear(w, 10)

    def act(self, t):
        if self.model == "H-BAND":
            return BandFn.apply(t, self.tau)
        if self.model == "H-STEP":
            return StepFn.apply(t, self.tau)
        if self.model == "RELU":
            return torch.relu(t)
        return HatFn.apply(t)

    def forward(self, x):
        return self.l3(self.act(self.l2(self.act(self.l1(x)))))


def rat(v):
    return str(Fraction(float(v)))


def pairs(row, offset=0):
    return [[offset + j, rat(v)] for j, v in enumerate(row) if float(v) != 0.0]


def export(net, w, meta):
    act = ACT[net.model]
    units = []
    W1, b1 = net.l1.weight.detach().tolist(), net.l1.bias.detach().tolist()
    W2, b2 = net.l2.weight.detach().tolist(), net.l2.bias.detach().tolist()
    W3, b3 = net.l3.weight.detach().tolist(), net.l3.bias.detach().tolist()
    for k in range(w):
        units.append({"act": act, "a": pairs(W1[k]), "v": [], "c": rat(b1[k])})
    for k in range(w):
        units.append({"act": act, "a": [], "v": pairs(W2[k]), "c": rat(b2[k])})
    for k in range(10):
        units.append({"act": "LINEAR", "a": [], "v": pairs(W3[k], w), "c": rat(b3[k])})
    obj = {"format": "gate-network/1", "n": 784, "units": units,
           "output": {"kind": "logits", "units": list(range(2 * w, 2 * w + 10))}, "meta": meta}
    return json.dumps(obj, sort_keys=True, separators=(",", ":"))


def reload(text, w, model, tau):
    """The float32 network rebuilt from the export's rationals (the framework's rounded execution of the export)."""
    obj = json.loads(text)
    net = Net10(w, model, tau)
    U = obj["units"]
    with torch.no_grad():
        for L in (net.l1, net.l2, net.l3):
            L.weight.zero_()
        for k in range(w):
            for i, v in U[k]["a"]:
                net.l1.weight[k, i] = float(Fraction(v))
            net.l1.bias[k] = float(Fraction(U[k]["c"]))
        for k in range(w):
            for j, v in U[w + k]["v"]:
                net.l2.weight[k, j] = float(Fraction(v))
            net.l2.bias[k] = float(Fraction(U[w + k]["c"]))
        for k in range(10):
            for j, v in U[2 * w + k]["v"]:
                net.l3.weight[k, j - w] = float(Fraction(v))
            net.l3.bias[k] = float(Fraction(U[2 * w + k]["c"]))
    return net


def classes(logits):
    """Strict argmax; -1 when the top logit is tied (a tie counts wrong)."""
    top, idx = logits.max(dim=1)
    ties = (logits == top.unsqueeze(1)).sum(dim=1) > 1
    return [(-1 if t else int(i)) for i, t in zip(idx.tolist(), ties.tolist())]


def main():
    out, model, w, lr, knob, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5], int(sys.argv[6])
    name = "%s-w%d-lr%s-k%s-s%d" % (model, w, lr, knob.replace("/", "_"), seed)
    os.makedirs(out, exist_ok=True)
    if os.path.exists(os.path.join(out, name + ".fit.json")):
        sys.exit("exists: " + name)
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    kq = Fraction(knob)
    tau = float(kq) if model in ("H-BAND", "H-STEP") else None
    scale = float(kq) if model in ("RELU", "HAT") else None
    c0, w0 = time.process_time(), time.perf_counter()
    tr, va = fmnist.split()
    pix = torch.frombuffer(bytearray(fmnist.train_images()), dtype=torch.uint8).reshape(60000, 784)
    lab = torch.tensor(fmnist.train_labels(), dtype=torch.long)
    X = pix.to(torch.float32) / 255.0
    Xtr, ytr = X[tr], lab[tr]
    Xva, yva = X[va], lab[va]
    load_s = time.perf_counter() - w0
    rec = {"name": name, "model": model, "width": w, "lr": lr, "knob": knob,
           "knob_kind": "tau" if tau is not None else "init_scale", "seed": seed,
           "trainable": None, "n_train": len(tr), "n_validation": len(va), "epochs": EPOCHS, "batch": BATCH,
           "status": None, "epoch_loss": [], "models_py_sha256": MODELS_SHA,
           "torch": torch.__version__, "threads": torch.get_num_threads()}
    torch.manual_seed(seed)
    net = Net10(w, model, tau)
    if scale is not None and scale != 1.0:
        with torch.no_grad():
            for L in (net.l1, net.l2, net.l3):
                L.weight.mul_(scale)
    rec["trainable"] = sum(p.numel() for p in net.parameters())
    assert rec["trainable"] == w * w + 796 * w + 10
    opt = torch.optim.Adam(net.parameters(), lr=float(lr))
    g = torch.Generator().manual_seed(seed)
    status, steps = "done", 0
    t_train = time.perf_counter()
    for ep in range(EPOCHS):
        perm = torch.randperm(len(tr), generator=g)
        tot, nb = 0.0, 0
        for b0 in range(0, len(tr), BATCH):
            bi = perm[b0:b0 + BATCH]
            loss = torch.nn.functional.cross_entropy(net(Xtr[bi]), ytr[bi])
            if not torch.isfinite(loss):
                status = "nonfinite"
                break
            opt.zero_grad()
            loss.backward()
            torch.nn.utils.clip_grad_norm_(net.parameters(), CLIP)
            opt.step()
            steps += 1
            tot += float(loss.detach())
            nb += 1
        if status != "done":
            break
        rec["epoch_loss"].append(round(tot / nb, 6))
    rec["train_wall_s"] = round(time.perf_counter() - t_train, 3)
    rec["steps"] = steps
    if status == "done" and not all(torch.isfinite(p).all() for p in net.parameters()):
        status = "nonfinite"
    rec["status"] = status
    if status == "done":
        meta = "network round 2 pilot fit %s (DEV-PROTOCOL-R2 section 7)" % name
        text = export(net, w, meta)
        body = text.encode()
        with open(os.path.join(out, name + ".export.json"), "wb") as f:
            f.write(body)
        rec["export_sha256"] = hashlib.sha256(body).hexdigest()
        rec["export_bytes"] = len(body)
        with torch.no_grad():
            fc = classes(net(Xva))
            rc = classes(reload(text, w, model, tau)(Xva))
        rec["float_val_classes"] = fc
        rec["float_val_correct"] = sum(1 for c, y in zip(fc, yva.tolist()) if c == y)
        rec["reload_classes_equal"] = (fc == rc)
        rec["reload_class_mismatches"] = sum(1 for a, b in zip(fc, rc) if a != b)
    rec["load_wall_s"] = round(load_s, 3)
    rec["total_cpu_s"] = round(time.process_time() - c0, 3)
    rec["total_wall_s"] = round(time.perf_counter() - w0, 3)
    with open(os.path.join(out, name + ".fit.json"), "w") as f:
        json.dump(rec, f, separators=(",", ":"))
        f.write("\n")
    print(name, status, rec.get("float_val_correct"), "train %.1fs" % rec["train_wall_s"])


if __name__ == "__main__":
    main()
