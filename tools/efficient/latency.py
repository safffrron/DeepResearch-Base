"""CPU timings of representation choices. Run python tools/efficient/latency.py.
The two paired comparisons use the same mathematical weights within a pair.
"""
import random
import statistics
from time import perf_counter_ns

import torch
from cache import pack, unpack

N, R = 1024, 128
torch.set_num_threads(1)
torch.manual_seed(64)
order = random.Random(11)


@torch.no_grad()
def measure(batch):
    x = torch.randn(batch, N)
    packed = pack(torch.randn(N, N//64, 64)/N**.5)

    def expand():
        return unpack(*packed).reshape(N, N)

    decoded = expand()
    u, v = torch.randn(N, R)/N**.5, torch.randn(R, N)/R**.5
    merged = u @ v
    calls = {
        "decoded": lambda: x @ decoded,
        "expand_each": lambda: x @ expand(),
        "merged": lambda: x @ merged,
        "factors": lambda: (x @ u) @ v,
    }
    torch.testing.assert_close(calls["decoded"](), calls["expand_each"](), rtol=0, atol=0)
    torch.testing.assert_close(calls["merged"](), calls["factors"](), rtol=1e-4, atol=1e-5)
    records = {name: [] for name in calls}
    repeat = {"decoded": 20, "expand_each": 1, "merged": 20, "factors": 20}
    for _ in range(8):
        for run in calls.values():
            run()
    keys = list(calls)
    for _ in range(31):
        order.shuffle(keys)
        for name in keys:
            run, loops = calls[name], repeat[name]
            start = perf_counter_ns()
            for _ in range(loops):
                run()
            records[name].append((perf_counter_ns()-start)/loops/1000)
    for name, times in records.items():
        q = statistics.quantiles(times, n=4, method="inclusive")
        print(batch, name, *(round(v, 2) for v in q))


if __name__ == "__main__":
    print("PyTorch", torch.__version__, "CPU FP32, 1 intra-op thread")
    print("rows method quartile1 median quartile3 (microseconds per call)")
    for rows in (1, 64):
        measure(rows)
