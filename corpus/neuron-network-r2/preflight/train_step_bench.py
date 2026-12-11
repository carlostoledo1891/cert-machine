import os, sys, time, torch
sys.path.insert(0, os.path.expanduser('~/Projects/cert-machine/corpus/neuron-network/confirm'))
import models
torch.set_num_threads(1); torch.manual_seed(0)
X = torch.rand(1280, 784); Y = torch.randint(0, 10, (1280,))   # random, not a task
for w in (32, 64, 128):
    for kind in ("H-BAND", "RELU"):
        net = models.Net(784, w, kind, tau=0.25); net.l3 = torch.nn.Linear(w, 10)
        opt = torch.optim.Adam(net.parameters(), 1e-3); lossf = torch.nn.CrossEntropyLoss()
        t = time.perf_counter()
        for s in range(100):
            xb = X[(s % 10) * 128:(s % 10 + 1) * 128]; yb = Y[(s % 10) * 128:(s % 10 + 1) * 128]
            opt.zero_grad(); out = net.l3(net.act(net.l2(net.act(net.l1(xb))))); lossf(out, yb).backward(); opt.step()
        dt = (time.perf_counter() - t) / 100
        print(f"w={w} {kind}: {dt*1e3:.2f} ms/step, 20 epochs of 60k at batch 128 = {dt*9375:.0f} s")
