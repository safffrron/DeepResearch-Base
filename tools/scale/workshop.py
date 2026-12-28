"""Saved activation storage, operator calls and a deterministic restart.
Run python tools/scale/workshop.py. CPU PyTorch, no external data.
"""
import copy

import torch
from torch.profiler import ProfilerActivity, profile
from torch.utils.checkpoint import checkpoint

torch.set_num_threads(1)
torch.use_deterministic_algorithms(True)


class Block(torch.nn.Module):
    def __init__(self, width):
        super().__init__()
        self.net = torch.nn.Sequential(
            torch.nn.Linear(width, 4*width, bias=False),
            torch.nn.GELU(),
            torch.nn.Linear(4*width, width, bias=False))
        self.calls = 0

    def forward(self, x):
        self.calls += 1
        return x + self.net(x)


def footprint(group, tokens=128, width=64, depth=8):
    torch.manual_seed(29)
    blocks = torch.nn.ModuleList(Block(width) for _ in range(depth))
    inputs = torch.randn(tokens, width, requires_grad=True)
    params = {p.untyped_storage().data_ptr() for p in blocks.parameters()}
    saved = {}

    def pack(t):
        store = t.untyped_storage()
        addr = store.data_ptr()
        if addr and addr not in params:
            saved[addr] = store.nbytes()
        return t.detach()

    with profile(activities=[ProfilerActivity.CPU]) as prof:
        out = inputs
        with torch.autograd.graph.saved_tensors_hooks(pack, lambda x: x):
            for i in range(0, depth, group or depth):
                def segment(x, start=i):
                    for j in range(start, min(start+(group or depth), depth)):
                        x = blocks[j](x)
                    return x
                out = checkpoint(segment, out, use_reentrant=False) if group else segment(out)
        out.square().mean().backward()
    keys = {e.key: e.count for e in prof.key_averages()}
    grad = torch.cat([inputs.grad.flatten()]+[p.grad.flatten() for p in blocks.parameters()])
    summary = (group, len(saved), sum(saved.values()), sum(b.calls for b in blocks),
               keys.get("aten::mm", 0), keys.get("aten::gelu", 0))
    return summary, grad


def resume():
    torch.manual_seed(71)
    model = torch.nn.Sequential(torch.nn.Linear(12, 16), torch.nn.GELU(),
                                torch.nn.Dropout(.25), torch.nn.Linear(16, 1))
    opt = torch.optim.AdamW(model.parameters(), lr=.01)
    data = [(torch.randn(9, 12), torch.randn(9, 1)) for _ in range(8)]

    def steps(start, end):
        losses = []
        for x, y in data[start:end]:
            opt.zero_grad(set_to_none=True)
            loss = (model(x)-y).square().mean()
            loss.backward()
            opt.step()
            losses.append(loss.item())
        flat = torch.cat([p.detach().flatten() for p in model.parameters()])
        return flat, losses

    steps(0, 4)
    # Snapshot after a committed update, before the next stochastic forward.
    state = copy.deepcopy((model.state_dict(), opt.state_dict(), 4, torch.get_rng_state()))
    final, losses = steps(4, 8)
    errors = {}
    for which in ("all", "no_moments", "wrong_rng", "repeat_one"):
        net, slots, pos, rng = copy.deepcopy(state)
        model.load_state_dict(net)
        opt = torch.optim.AdamW(model.parameters(), lr=.01)
        if which != "no_moments":
            opt.load_state_dict(slots)
        torch.set_rng_state(rng)
        if which == "wrong_rng":
            torch.rand(17)
        got, replay = steps(pos-int(which == "repeat_one"), 8)
        errors[which] = (final-got).abs().max().item()
        if which == "all":
            assert torch.equal(final, got) and losses == replay
        else:
            assert errors[which] > 0
    return errors


def layout():
    x = torch.arange(4*8*16*32).view(4, 8, 16, 32)
    y = x.transpose(1, 2)
    flat = y.reshape(4*16, 8*32)
    assert torch.equal(flat, y.contiguous().view(4*16, 8*32))
    assert flat.untyped_storage().data_ptr() != x.untyped_storage().data_ptr()
    return x.stride(), y.stride(), flat.untyped_storage().nbytes()


if __name__ == "__main__":
    print("PyTorch", torch.__version__, "CPU")
    print("group, saved storages, bytes, block entries, mm calls, gelu calls, max gradient change")
    base = None
    for size in (0, 1, 2, 4, 8):
        record, grad = footprint(size)
        if base is None:
            base = grad
        torch.testing.assert_close(grad, base)
        print(*record, (grad-base).abs().max().item())
    print("layout", layout())
    print("max restart errors", resume())
