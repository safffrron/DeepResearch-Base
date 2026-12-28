"""Reproduce the sign experiment. From the repository root run
python tools/representation/signs.py --export
with Python 3.11+, numpy 1.26.4 and CPU PyTorch 2.8.0. No downloads or data files.
Without --export, only print results. The site uses just the first run's five nets.
"""
import argparse
import base64
import json
from pathlib import Path

import torch
from torch import nn
import torch.nn.functional as F

torch.set_num_threads(1)
torch.use_deterministic_algorithms(True)
HERE = Path(__file__).resolve().parents[2]
STEPS, BATCH, TEMPERATURE = 600, 96, 0.16
RULES = ('random', 'both', 'direction', 'ink', 'noTag')
PIXELS = torch.arange(12)
X, Y = PIXELS[None, None, :], PIXELS[None, :, None]


def photograph(tags, attributes, nuisance):
    """Columns of attributes are direction and ink. Positive means right or blue."""
    jx, jy, noise = nuisance
    dx = (X - (5 + jx[:, None, None])) * attributes[:, 0, None, None]
    dy = (Y - (6 + jy[:, None, None])).abs()
    arrow = ((dx.abs() <= 3) & (dy == 0)) | ((dx + dy == 3) & (dy <= 3))
    pixels = arrow.float() * attributes[:, 1, None, None]
    pixels[:, 0, :] = 0.45 * (2 * ((tags[:, None] >> PIXELS) & 1) - 1)
    return (pixels + 0.08 * noise).flatten(1)


def labels(n):
    return 2 * torch.randint(2, (n, 2)) - 1


def photo_noise(n):
    return (torch.randint(-1, 2, (n,)), torch.randint(-1, 2, (n,)),
            torch.randn(n, 12, 12))


def model():
    return nn.Sequential(nn.Linear(144, 48), nn.ReLU(), nn.Linear(48, 32),
                         nn.ReLU(), nn.Linear(32, 4))


def probe(train, y, test, target):
    """Two independent least-squares readouts with a free intercept."""
    centre, mean = train.mean(0), y.float().mean(0)
    X = (train - centre).double()
    w = torch.linalg.solve(X.T @ X + 0.01 * torch.eye(X.size(1)),
                           X.T @ (y - mean).double()).float()
    b = mean - centre @ w
    hit = (torch.sign(test @ w + b) == target).float().mean(0) * 100
    return hit, [w.T, b]


def pack(layers):
    a = torch.cat([layer.detach().flatten() for layer in layers]).numpy().astype('<f4')
    return base64.b64encode(a.tobytes()).decode('ascii')


def read_serial(z, tags, seed):
    """Every sign points right. Only the 12 serial marks can identify a pair."""
    with torch.random.fork_rng(devices=[]):
        torch.manual_seed(2000 + seed)
        views = []
        for _ in range(2):
            attrs = labels(len(tags))
            attrs[:, 0] = 1
            views.append(z(photograph(tags, attrs, photo_noise(len(tags)))).reshape(-1, 32, 4))
        scores = views[0] @ views[1].transpose(1, 2)
        return 100 * (scores.argmax(-1) == torch.arange(32)).float().mean().item()


def run(seed, rule):
    # The split, initialisation, sequence of batches and nuisance draws are
    # identical for the trained rules in each run. In noTag, a separate RNG
    # redraws each visible tag independently (with replacement).
    torch.manual_seed(seed)
    tags = torch.randperm(4096)
    fixed = labels(2048)
    ys, yt = labels(512), labels(1024)
    xs = photograph(tags[2048:2560], ys, photo_noise(512))
    xt = photograph(tags[2560:3584], yt, photo_noise(1024))
    net = model()
    opt = torch.optim.Adam(net.parameters(), lr=0.003)
    order = torch.arange(BATCH)
    keep = torch.tensor([rule != 'ink', rule not in ('direction', 'noTag')])
    tag_rng = torch.Generator().manual_seed(1000 + seed)
    for _ in range(0 if rule == 'random' else STEPS):
        idx = torch.randperm(2048)[:BATCH]
        views = []
        for _ in range(2):
            attrs = torch.where(keep, fixed[idx], labels(BATCH))
            viewtags = (torch.randint(4096, (BATCH,), generator=tag_rng)
                        if rule == 'noTag' else tags[idx])
            views.append(photograph(viewtags, attrs, photo_noise(BATCH)))
        a, b = F.normalize(net(torch.cat(views)), dim=1).chunk(2)
        logits = a @ b.T / TEMPERATURE
        loss = (F.cross_entropy(logits, order) + F.cross_entropy(logits.T, order)) / 2
        opt.zero_grad()
        loss.backward()
        opt.step()
    with torch.no_grad():
        raw, _ = probe(xs, ys, xt, yt)
        h, g = net[:-1], net[-1]
        hidden, hw = probe(h(xs), ys, h(xt), yt)
        z = lambda x: F.normalize(g(h(x)), dim=1)
        final, zw = probe(z(xs), ys, z(xt), yt)
        serial = read_serial(z, tags[2560:3584], seed)
        return torch.cat((raw, hidden, final, torch.tensor([serial]))), pack([*net.parameters(), *hw, *zw])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--export', action='store_true')
    args = parser.parse_args()
    models, trials = {}, {}
    for rule in RULES:
        runs = []
        for seed in range(5):
            accuracy, weights = run(seed, rule)
            if seed == 0:
                models[rule] = weights
            runs.append(accuracy)
        trials[rule] = torch.stack(runs).tolist()
        print(rule, 'pixels, hidden, code (direction, ink), serial retrieval, percent')
        print(torch.stack(runs))
        print('mean', torch.stack(runs).mean(0), 'sample sd', torch.stack(runs).std(0))
    if args.export:
        text = '// Generated by tools/representation/signs.py --export. Little-endian float32.\n'
        text += 'export const trials = ' + json.dumps(trials) + ';\n'
        text += 'export const weights = ' + json.dumps(models, indent=2) + ';\n'
        (HERE / 'src/js/sign-weights.js').write_text(text)
