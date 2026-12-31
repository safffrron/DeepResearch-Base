"""Verify removing a hidden unit with two consumers and shared attention heads."""
import torch
torch.manual_seed(39)
torch.set_num_threads(1)
x=torch.randint(-3,4,(5,3)).float()
a=torch.randn(4,3)
b=torch.randn(4)
heads=[torch.randn(2,4),torch.randn(1,4)]
for j in range(4):
    keep=[i for i in range(4) if i!=j]
    wide=torch.relu(x@a.T+b)
    wide[:,j]=0
    small=torch.relu(x@a[keep].T+b[keep])
    for w in heads:
        torch.testing.assert_close(wide@w.T,small@w[:,keep].T)
        print(j,tuple(small.shape),tuple(w[:,keep].shape))
q=torch.randn(2,32,1,128)
k,v=torch.randn(2,2,8,256,128).unbind(0)
for a in (k,v):
    view=a.unsqueeze(2).expand(-1,-1,4,-1,-1)
    repeated=a.repeat_interleave(4,dim=1)
    assert view.untyped_storage().data_ptr()==a.untyped_storage().data_ptr()
    assert repeated.data_ptr()!=a.data_ptr()
    assert view.stride(2)==0
    print('logical payload and repeat per tensor',a.numel()*4,repeated.numel()*4)
def run(q,k,v):
    return (q@k.transpose(-2,-1)/128**.5).softmax(-1)@v
grouped=run(q.view(2,8,4,1,128),k[:,:,None],v[:,:,None])
copied=run(q,k.repeat_interleave(4,1),v.repeat_interleave(4,1))
torch.testing.assert_close(grouped.flatten(1,2),copied,atol=1e-6,rtol=1e-5)
print('all consumers and grouped outputs agree')
