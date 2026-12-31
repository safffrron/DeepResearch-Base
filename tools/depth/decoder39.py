"""Two-hop causal retrieval. One CPU thread, no files or network required.
python decoder39.py [--details]  # prints JSON. Timing varies by machine.
"""
import json, sys, statistics, time
import torch
from torch import nn
from torch.nn import functional as F
torch.set_num_threads(1)
torch.manual_seed(390)
torch.use_deterministic_algorithms(True)
D, HEADS, DEPTH, NKEY = 16, 2, 2, 8
STEPS, TRIALS = 600, 512

def batch(b,n,rng):
    # The eight records form a random directed cycle on distinct keys.
    order = torch.rand(b,NKEY,generator=rng).argsort(-1)
    successor = torch.empty_like(order).scatter_(1,order,order.roll(-1,1))
    slots = torch.rand(b,n,generator=rng).argsort(-1)[:,:NKEY]
    keys = torch.full((b,n),NKEY).scatter_(1,slots,torch.arange(NKEY).expand(b,-1))
    vals = torch.full((b,n),NKEY).scatter_(1,slots,successor)
    query=order[:,:1]
    return keys,vals,query,order[:,1:3],slots,successor


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.norm=nn.LayerNorm(D)
        self.qkv=nn.Linear(D,3*D)
        self.out=nn.Linear(D,D)
        self.ff=nn.Sequential(nn.LayerNorm(D),nn.Linear(D,2*D),nn.GELU(),nn.Linear(2*D,D))
    def forward(self,x,past=None):
        b,t,d=x.shape
        q,k,v=self.qkv(self.norm(x)).reshape(b,t,3,HEADS,D//HEADS).permute(2,0,3,1,4)
        if past is not None:
            assert t==1
            k,v=(torch.cat((old,new),dim=2) for old,new in zip(past,[k,v]))
        att=F.scaled_dot_product_attention(q,k,v,is_causal=past is None)
        x=x+self.out(att.transpose(1,2).reshape(b,t,d))
        return x+self.ff(x),(k,v)


class Reader(nn.Module):
    def __init__(self):
        super().__init__()
        self.key=nn.Embedding(NKEY+1,D)
        self.value=nn.Embedding(NKEY+1,D)
        self.ask=nn.Parameter(torch.randn(D))
        self.blocks=nn.ModuleList([Block() for _ in range(DEPTH)])
        self.read=nn.Sequential(nn.LayerNorm(D),nn.Linear(D,NKEY))
    def run(self,x,past=None):
        state=[]
        for j,layer in enumerate(self.blocks):
            x,kv=layer(x,None if past is None else past[j])
            state.append(kv)
        return x,state
    def prompt(self,k,v): return self.key(k)+self.value(v)
    def query(self,q): return self.key(q)+self.ask
    def train_logits(self,k,v,q,y):
        x=torch.cat((self.prompt(k,v),self.query(torch.cat((q,y[:,:1]),1))),dim=1)
        return self.read(self.run(x)[0][:,-2:])


def train():
    net=Reader()
    opt=torch.optim.AdamW(net.parameters(),lr=.007)
    rng=torch.Generator().manual_seed(391)
    for step in range(STEPS):
        k,v,q,y,*_=batch(48,32,rng)
        loss=F.cross_entropy(net.train_logits(k,v,q,y).flatten(0,1),y.flatten())
        opt.zero_grad();loss.backward();opt.step()
        if step%100==99:print('step',step+1,'loss',loss.item(),file=sys.stderr,flush=True)
    return net.eval()


def encode(x):
    # Shape batch, heads, time, channel. One FP16 scale per token per K or V.
    scale=(x.abs().amax((1,3),keepdim=True)/7).clamp_min(1e-5).half()
    q=(x/scale.float()).round().clamp(-7,7).to(torch.int16)+7
    return (q[...,::2]+16*q[...,1::2]).byte().contiguous(),scale.contiguous()


def decode(pair):
    code,s=pair
    return (torch.stack((code%16,code//16),dim=-1).flatten(-2).float()-7)*s.float()


def freeze(state,policy,keys):
    n=keys.shape[1]
    keep=n*5//16
    if policy=='mark' or policy=='only':
        if policy=='only':keep=NKEY
        # No query, answers or future observations enter the retention score.
        score=(keys!=NKEY).long()*n+torch.arange(n)
        ix=score.topk(keep,dim=1).indices.sort(1).values
    def one(x):
        if policy=='packed':return encode(x)
        if policy=='suffix': x=x[:,:,-keep:]
        if policy in ('mark','only'):
            x=x.gather(2,ix[:,None,:,None].expand(-1,HEADS,-1,D//HEADS))
        return x.half().contiguous()
    return [[one(x) for x in layer] for layer in state]


def allocation(obj):
    if isinstance(obj,torch.Tensor):return obj.untyped_storage().nbytes()
    return sum(allocation(v) for v in obj)


def token(net,q,frozen,extra=None):
    x=net.query(q)
    fresh=[]
    for j,block in enumerate(net.blocks):
        kv=[decode(t) if isinstance(t,tuple) else t.float() for t in frozen[j]]
        if extra:kv=[torch.cat((v,prev),dim=2) for v,prev in zip(kv,extra[j])]
        x,cache=block(x,kv)
        fresh.append([a[:,:,-1:].clone() for a in cache])
    return net.read(x),fresh
def peak(fn):
    # Only CPU tensor allocations in this interval, excluding memory already held.
    from torch.profiler import profile,ProfilerActivity
    from tempfile import TemporaryDirectory
    with TemporaryDirectory() as d:
        with profile(activities=[ProfilerActivity.CPU],profile_memory=True) as prof:
            out=fn()
        prof.export_chrome_trace(d+'/slice.json')
        with open(d+'/slice.json') as f: events=json.load(f)['traceEvents']
    live=0;high=0
    for e in sorted((e for e in events if e.get('name')=='[memory]'),key=lambda e:e['ts']):
        live+=e['args']['Bytes']
        high=max(high,live)
    return high


def measure(fn):
    for _ in range(3):fn()
    times=[]
    for _ in range(15):
        start=time.perf_counter_ns()
        for i in range(4):fn()
        times.append(round((time.perf_counter_ns()-start)/4000,2))
    return times


def slotscores(k,v,q,y,width):
    b=len(k)
    tab=torch.full((b,width),-1,dtype=torch.long)
    for a,z in zip(k.T,v.T):
        valid=a!=NKEY
        tab[valid,a[valid]%width]=z[valid]
    first=tab.gather(1,q%width)
    second=tab.gather(1,first%width)
    return int((torch.cat((first,second),1)==y).all(1).sum())


@torch.inference_mode()
def evaluate(net):
    log={}
    for n in (32,64,128):
        k,v,q,y,place,nxt=batch(TRIALS,n,torch.Generator().manual_seed(600+n))
        state=net.run(net.prompt(k,v))[1]
        bucket=(place.gather(1,q).flatten()*4)//n
        table={'slots':[slotscores(k,v,q,y,r) for r in [1,2,4,8]],'quarter':[int((bucket==j).sum()) for j in range(4)]}
        for policy in ['full','suffix','mark','packed','only']:
            frozen=freeze(state,policy,k)
            first,extra=token(net,q,frozen)
            teacher=token(net,y[:,:1],frozen,extra)[0]
            guess=first.argmax(-1)
            free=token(net,guess,frozen,extra)[0].argmax(-1)
            hits=(torch.cat((guess,free),dim=1)==y).all(1)
            loss=F.cross_entropy(torch.cat((first,teacher),dim=1).flatten(0,1),y.flatten())
            if policy=='full':
                baseline=hits
                direct=net.train_logits(k[:16],v[:16],q[:16],y[:16])
                # Plain FP32 incremental computation before storage rounding.
                uncut=net.run(net.prompt(k[:16],v[:16]))[1]
                a,tmp=token(net,q[:16],uncut)
                b=token(net,y[:16,:1],uncut,tmp)[0]
                torch.testing.assert_close(torch.cat((a,b),1),direct,atol=2e-5,rtol=2e-5)
            # Time the same 16 questions after prefill. Free second query uses its own first outputs.
            state16=net.run(net.prompt(k[:16],v[:16]))[1]
            f=freeze(state16,policy,k[:16])
            assert allocation(f)*TRIALS==allocation(frozen)*16
            t1=lambda:token(net,q[:16],f)
            logits,tmp=t1()
            follow=logits.argmax(-1)
            t2=lambda:token(net,follow,f,tmp)
            rows=[measure(t1),measure(t2)]
            entry={'bytes':allocation(f)//16,'nll':round(float(loss),7),'correct':int(hits.sum()),
                   'lost':int((baseline&~hits).sum()),'won':int((~baseline&hits).sum()),
                   'quarters':[int(hits[bucket==j].sum()) for j in range(4)],
                   'us':[statistics.median(z) for z in rows],
                   'peak':peak(t2)}
            entry['sample']={'q':int(q[0,0]),'target':y[0].tolist(),'slots':place[0].tolist(),
                             'out':[int(guess[0,0]),int(free[0,0])]}
            if '--details' in sys.argv:entry['trials']=rows
            table[policy]=entry
        log[n]=table
    return log


if __name__=='__main__':
    print(json.dumps(evaluate(train()),indent=2))
