"""CPU oracle for the update and a small torch.compile capture experiment."""
import torch
torch.set_num_threads(1)
torch.manual_seed(38)

def update():
    # Dyadic inputs let these small sums be exact in binary64.
    x = torch.randint(-3,4,(8192,8),dtype=torch.float64)/4
    y = torch.randint(-3,4,(8192,),dtype=torch.float64)/4
    w = torch.arange(8,dtype=torch.float64).requires_grad_()/8
    def grad(x,y):
        return torch.autograd.grad(((x@w-y)**2).sum(),w)[0]
    parts = torch.stack([grad(a,b) for a,b in zip(x.chunk(8),y.chunk(8))])
    reference = w-grad(x,y)/8192/16
    for size in (8,4):
        # Rank j in each group owns the same parameter slice. Reduce inside
        # the group first, then sum the replicas of that slice across groups.
        groups = parts.reshape(8//size,size,8)
        shards = [s.sum(1).sum(0) for s in groups.chunk(size,dim=2)]
        result = w-torch.cat(shards)/8192/16
        assert torch.equal(result,reference)
        print('group',size,'max update error',float((result-reference).abs().max().detach()))
    print('first updated weight',reference[0].item())

def capture(split):
    torch._dynamo.reset()
    graphs=[]
    def record(module, sample_inputs):
        graphs.append(module)
        return module.forward
    def plain(x):
        return (x+1).square()
    def broken(x):
        z=x+1
        torch._dynamo.graph_break()
        return z.square()
    f=torch.compile(broken if split else plain,backend=record,dynamic=False)
    counts=[]
    for length in [8,8,12,8]:
        x=torch.arange(length,dtype=torch.float32)
        torch.testing.assert_close(f(x),plain(x))
        counts.append(len(graphs))
    print('split',split,'cumulative backend calls',counts)

if __name__=='__main__':
    update()
    capture(False)
    capture(True)
