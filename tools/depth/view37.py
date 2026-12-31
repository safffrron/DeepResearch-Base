"""python view37.py [--cuda]  requires PyTorch; the CUDA path also needs Triton.

A fresh, contiguous transposed matrix with explicit strides. The CPU path is a
model of program indexing, not a Triton interpreter or a timing measurement.
"""
import sys
import torch

USE_CUDA = '--cuda' in sys.argv
T = 16

if USE_CUDA:
    if not torch.cuda.is_available():
        raise RuntimeError('No CUDA device available')
    import triton
    import triton.language as tl

    @triton.jit
    def tile_copy(x, y, m, n, sx, sy, BLOCK: tl.constexpr):
        r = tl.program_id(0) * BLOCK + tl.arange(0, BLOCK)
        c = tl.program_id(1) * BLOCK + tl.arange(0, BLOCK)
        ok = (r[:, None] < m) & (c[None, :] < n)
        v = tl.load(x + r[:, None] * sx + c[None, :] * sy, mask=ok, other=0.0)
        tl.store(y + c[None, :] * m + r[:, None], v, mask=ok)


def cpu_tiles(x, y):
    m, n = x.shape
    # Start at this view's first element, just as the pointer passed to Triton does.
    span = (m-1)*x.stride(0) + (n-1)*x.stride(1) + 1
    base = x.as_strided((span,), (1,))
    covered = set()
    for br in range(0, m, T):
        for bc in range(0, n, T):
            for i in range(T):
                for j in range(T):
                    r, c = br+i, bc+j
                    if r < m and c < n:
                        dst = c*m+r
                        assert dst not in covered
                        covered.add(dst)
                        y.view(-1)[dst] = base[r*x.stride(0) + c*x.stride(1)]
    assert len(covered) == m*n


def validate(x):
    if x.layout != torch.strided or x.ndim != 2 or x.dtype != torch.float32:
        raise ValueError('requires a strided FP32 matrix')
    if x.device.type not in (('cpu','cuda') if USE_CUDA else ('cpu',)):
        raise ValueError('unsupported device for this run')
    m, n = x.shape
    if m*n >= 2**30 or (m and n and (m+T)*x.stride(0)+(n+T)*x.stride(1) >= 2**30):
        raise ValueError('teaching kernel uses small offsets')
    if x.is_cuda and n > 65535*T:
        raise ValueError('grid y dimension too large')


@torch.library.custom_op('dr37::flip_copy', mutates_args=())
def flip_copy(x: torch.Tensor) -> torch.Tensor:
    validate(x)
    m, n = x.shape
    y = x.new_empty((n, m))
    if m and n:
        if x.is_cuda:
            with torch.cuda.device(x.device):
                tile_copy[(triton.cdiv(m,T),triton.cdiv(n,T))](x,y,m,n,*x.stride(),BLOCK=T)
        else:
            cpu_tiles(x,y)
    return y


@flip_copy.register_fake
def fake(x):
    validate(x)
    return x.new_empty((x.shape[1],x.shape[0]))


def backward(ctx, grad):
    return grad.transpose(0,1)


flip_copy.register_autograd(backward)


def run(device):
    torch.manual_seed(37)
    base = torch.randn((35,135), device=device)
    x = base[:,1::2].detach().requires_grad_()
    for a in [x, x.detach().T, x.detach().contiguous(),
              base[:0,:8], base[:4,:0], base[:1,:5], base[:1,:4].expand(5,4)]:
        y = flip_copy(a)
        assert y.device == a.device and y.is_contiguous() and y.dtype == a.dtype
        torch.testing.assert_close(y,a.T,rtol=0,atol=0)
    # The gradient of a sum would be all ones and hide a swapped-index bug.
    w = torch.randn((67,35),device=device)
    got, = torch.autograd.grad((flip_copy(x)*w).sum(),x)
    ref, = torch.autograd.grad((x.T*w).sum(),x)
    torch.testing.assert_close(got,ref,rtol=0,atol=0)
    for bad in (x.double(),x[0]):
        try:
            flip_copy(bad)
        except ValueError:
            pass
        else:
            raise AssertionError('input contract was bypassed')
    print(device, '7 layouts, 2 rejections, nonconstant cotangent passed')
    print(torch.library.opcheck(torch.ops.dr37.flip_copy.default, (x,)))


if __name__ == '__main__':
    run('cpu')
    if USE_CUDA:
        dev = torch.device('cuda', torch.cuda.device_count()-1)
        run(dev)
        s = torch.cuda.Stream(device=dev)
        # Producer, operator and consumer should appear in this stream on a trace.
        with torch.cuda.stream(s):
            x = torch.arange(35*135,device=dev,dtype=torch.float32).view(35,135)[:,1::2]
            y = flip_copy(x)
            err = (y-x.T).abs().max()
            ready = s.record_event()
        ready.synchronize()
        assert err.item()==0
        print('Side stream sentinel passed. Inspect stream IDs in a timeline as well.')
