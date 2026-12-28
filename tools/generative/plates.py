"""Exact coordinate updates for the four signs. Run with Python 3.9+.
No packages, downloads, sampling of x or z, or scalar symmetry shortcut.
"""
from itertools import product
from math import prod, log2, isclose
from random import Random

SIGNS = [(d, c, d*c) for d, c in product((-1, 1), repeat=2)]
ALL = list(product((-1, 1), repeat=3))


def probability(x, mu):
    """A product of three Bernoulli masses, parametrised by signed means."""
    return prod((1 + t*m)/2 for t, m in zip(x, mu))


def fit_encoder(plates, beta):
    q = []
    for x in SIGNS:
        row = [probability(x, mu)**(1/beta) for mu in plates]
        total = sum(row)
        assert total > 0
        q.append([u/total for u in row])
    return q


def fit_decoder(q, old):
    # One weighted coin per feature and plate. Keep an unused plate as it is.
    # Keep a positive tail when a weighted mean rounds to exactly 1 or -1.
    cap = 1 - 1e-15
    plates = []
    for j, weights in enumerate(zip(*q)):
        n = sum(weights)
        plates.append([max(-cap, min(cap, sum(w*t for w, t in zip(weights, bit))/n))
                       for bit in zip(*SIGNS)] if n else old[j])
    return plates


def scores(q, plates):
    k = len(plates)
    rate = distortion = 0.
    for x, row in zip(SIGNS, q):
        for w, mu in zip(row, plates):
            if w:
                rate += w*log2(k*w)/4
                distortion -= w*log2(probability(x, mu))/4
    mass = [sum(probability(x, mu) for mu in plates)/k for x in ALL]
    assert isclose(sum(mass), 1.)
    invalid = sum(p for x, p in zip(ALL, mass) if prod(x) < 0)
    nll = -sum(log2(p) for x, p in zip(ALL, mass) if prod(x) > 0)/4
    assert rate + distortion + 1e-10 >= nll >= 2 - 1e-10
    return distortion, rate, invalid, nll


def train(plates, beta, rounds=80):
    last = float('inf')
    for _ in range(rounds):
        q = fit_encoder(plates, beta)
        plates = fit_decoder(q, plates)
        d, r, bad, nll = scores(q, plates)
        assert d + beta*r <= last + 1e-10
        last = d + beta*r
    return plates, (d, r, bad, nll)


def symmetric(a):
    return [[a*t for t in x] for x in SIGNS]


if __name__ == '__main__':
    print('beta start final_a distortion rate objective invalid_fraction NLL (bits)')
    for b in (0.75, 1.25, 1.4, 1.5, 1.6, 1.75):
        for start in (0.1, 0.5, 0.9, 0.99):
            fitted, (d, r, bad, nll) = train(symmetric(start), b)
            a = start
            for _ in range(80):
                u = ((1-a)/(1+a))**(2/b)
                a = (1-u)/(1+3*u)
            assert max(abs(x-y) for p, t in zip(fitted, symmetric(a))
                       for x, y in zip(p, t)) < 1e-8
            print(b, start, *(f'{v:.6f}' for v in (a, d, r, d+b*r, bad, nll)))

    print('Jittered starts: beta start low_error high_error other')
    for b in (1.25, 1.5, 1.6):
        for start in (0.1, 0.5, 0.9):
            bins = [0, 0, 0]
            for seed in range(20):
                rng = Random(seed)
                init = [[u + rng.uniform(-0.05, 0.05) for u in row]
                        for row in symmetric(start)]
                _, (_, _, bad, _) = train(init, b)
                bins[0 if bad < .01 else 1 if bad > .49 else 2] += 1
            print(b, start, *bins)
