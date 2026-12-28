"""Two local CPU processes. Run python tools/scale/gradients.py on one host.
No GPU, downloaded data or external rendezvous service is required.
"""
import os
import sys
import tempfile
from contextlib import nullcontext
from datetime import timedelta
from pathlib import Path

import torch
import torch.distributed as dist
import torch.multiprocessing as mp
from torch.nn.parallel import DistributedDataParallel as DDP


def worker(rank, path):
    torch.set_num_threads(1)
    dist.init_process_group(
        backend="gloo", init_method=path, rank=rank, world_size=2,
        timeout=timedelta(seconds=45))
    try:
        # (target, valid token count) for each microbatch.
        data = [[(1, 1), (2, 1)], [(3, 3), (4, 5)]]
        batches = data[rank]
        size = torch.tensor(sum(n for _, n in batches))
        dist.all_reduce(size)
        network = torch.nn.Linear(1, 1, bias=False).double()
        with torch.no_grad():
            network.weight.zero_()
        ddp = DDP(network)
        results = {}
        for mode in ("micro_mean", "rank_mean", "global", "global_once"):
            ddp.zero_grad(set_to_none=True)
            for i, (y, n) in enumerate(batches):
                skip = mode == "global_once" and i < len(batches)-1
                with (ddp.no_sync() if skip else nullcontext()):
                    x = torch.ones(n, 1, dtype=torch.float64)
                    loss = (ddp(x)-y).square().sum()/2
                    if mode == "micro_mean":
                        loss = loss/(len(batches)*n)
                    elif mode == "rank_mean":
                        loss = loss/sum(k for _, k in batches)
                    else:
                        loss = loss*dist.get_world_size()/size
                    loss.backward()
            results[mode] = network.weight.grad.item()
        ref = torch.zeros((), dtype=torch.float64, requires_grad=True)
        all_tokens = torch.tensor([v for seq in data for v, n in seq for _ in range(n)],
                                  dtype=torch.float64)
        ((ref-all_tokens).square().mean()/2).backward()
        for key, want in zip(results, (-2.5, -2.5625, ref.grad.item(), ref.grad.item())):
            assert abs(results[key]-want) < 1e-12, (key, results[key], want)
        # Each rank owns one complete two-coordinate input and then one output shard.
        vector = torch.tensor([1., 2.]) + rank*2
        summed = vector.clone()
        dist.all_reduce(summed)
        chunk = torch.zeros(1)
        dist.reduce_scatter_tensor(chunk, vector)
        parts = [torch.empty_like(chunk) for _ in range(2)]
        dist.all_gather(parts, chunk)
        torch.testing.assert_close(summed, torch.tensor([4., 6.]))
        torch.testing.assert_close(torch.cat(parts), summed)
        if rank == 0:
            print("PyTorch", torch.__version__, "Gloo, 2 CPU ranks")
            print("tokens", size.item(), "reference", ref.grad.item(), results)
            print("all-reduce", summed.tolist(), "gathered", torch.cat(parts).tolist())
    finally:
        dist.destroy_process_group()


if __name__ == "__main__":
    if not dist.is_gloo_available():
        raise RuntimeError("This experiment requires PyTorch with Gloo.")
    if sys.platform in ("darwin", "linux"):
        os.environ["GLOO_SOCKET_IFNAME"] = "lo0" if sys.platform == "darwin" else "lo"
    with tempfile.TemporaryDirectory() as folder:
        url = (Path(folder).resolve() / "init").as_uri()
        mp.spawn(worker, args=(url,), nprocs=2, join=True)
