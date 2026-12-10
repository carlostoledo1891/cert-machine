"""The S3a models (DEV-PROTOCOL.md section 4): n -> 16 -> 16 -> 1, biases on, linear readout.
Hard forwards return float32 tensors holding exact 0.0 and 1.0; the surrogate backward is a custom gradient."""
import torch


class BandFn(torch.autograd.Function):
    """Forward G(t) = 1 iff 0 < t <= 1; backward d/dt of sigma(t/tau) * sigma((1 - t)/tau) (PROGRAM.md 6.2)."""

    @staticmethod
    def forward(ctx, t, tau):
        ctx.save_for_backward(t)
        ctx.tau = tau
        return ((t > 0) & (t <= 1)).to(t.dtype)

    @staticmethod
    def backward(ctx, g):
        (t,) = ctx.saved_tensors
        tau = ctx.tau
        a = torch.sigmoid(t / tau)
        b = torch.sigmoid((1 - t) / tau)
        d = (a * (1 - a) * b - a * b * (1 - b)) / tau
        return g * d, None


class StepFn(torch.autograd.Function):
    """Forward S(t) = 1 iff t > 0; backward d/dt of sigma(t/tau), the same tau."""

    @staticmethod
    def forward(ctx, t, tau):
        ctx.save_for_backward(t)
        ctx.tau = tau
        return (t > 0).to(t.dtype)

    @staticmethod
    def backward(ctx, g):
        (t,) = ctx.saved_tensors
        a = torch.sigmoid(t / ctx.tau)
        return g * a * (1 - a) / ctx.tau, None


class Net(torch.nn.Module):
    def __init__(self, n, w, kind, tau=None):
        super().__init__()
        self.kind, self.tau = kind, tau
        self.l1 = torch.nn.Linear(n, w)
        self.l2 = torch.nn.Linear(w, w)
        self.l3 = torch.nn.Linear(w, 1)

    def act(self, t):
        if self.kind == "H-BAND":
            return BandFn.apply(t, self.tau)
        if self.kind == "H-STEP":
            return StepFn.apply(t, self.tau)
        return torch.relu(t)

    def forward(self, x, keep=False):
        t1 = self.l1(x)
        h1 = self.act(t1)
        t2 = self.l2(h1)
        h2 = self.act(t2)
        out = self.l3(h2).squeeze(-1)
        if keep:
            return out, (t1, h1, t2, h2)
        return out

    def export_kind(self):
        return {"H-BAND": "G", "H-STEP": "STEP", "RELU": "RELU"}[self.kind]


def calibrate(net, Xtr, target):
    """Data-calibrated bias (PROGRAM.md 6.3), training rows only, layer 1 then layer 2:
    add (target - median preactivation) to each unit's bias."""
    with torch.no_grad():
        t1 = net.l1(Xtr)
        net.l1.bias += target - t1.median(dim=0).values
        h1 = net.act(net.l1(Xtr))
        t2 = net.l2(h1)
        net.l2.bias += target - t2.median(dim=0).values
