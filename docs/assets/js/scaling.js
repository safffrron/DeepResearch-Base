// Pure accounting models for Training at scale. Bytes are counted explicitly.
export const GiB=2**30,MiB=2**20;
export function decoder(d=1024,l=16,t=2048,v=32768){
  const layers=12*l*d*d,head=v*d,norm=(2*l+1)*d,dense=6*(layers+head);
  const square=12*l*t*d,triangle=6*l*(t+1)*d;
  return {layers,head,norm,total:layers+head+norm,dense,square,triangle};
}
export const footprint=(p,d,stage)=>[2,2,4,8].map((size,j)=>size*p/((stage>=[3,2,1,1][j])?d:1));
export const add=a=>a.reduce((s,x)=>s+x,0);
export function step(b,t,ms,d=8,peak=100){
  const m=decoder(1024,16,t),rate=d*b*t*1000/ms;
  return {rate,mfu:rate*(m.dense+m.square)/(d*peak*1e12),lower:rate*(m.dense+m.triangle)/(d*peak*1e12)};
}
export const bits=(v,digits=2)=>(v/GiB).toFixed(digits);
export const pow=e=>2**e;
export const power=e=>String(2**e);
export const roundTo=(x,step)=>{
  const a=x/step,f=Math.floor(a);
  return step*(a-f>.5||((a-f)===.5&&f%2!==0)?f+1:f);
};
export const formats=[
  {name:'FP32',p:24,emin:-126,emax:127},
  {name:'FP16',p:11,emin:-14,emax:15},
  {name:'BF16',p:8,emin:-126,emax:127}
];
// Round-to-nearest-even, gradual underflow. No flush-to-zero or stochastic rounding.
export function quantise(x,f){
  if(!x||!Number.isFinite(x))return x;
  const {p,emin,emax}=formats[f],v=Math.abs(x);
  const e=Math.max(emin,Math.floor(Math.log2(v)));
  const a=roundTo(v,2**(e-p+1));
  return Math.sign(x)*(a>=2**(emax+1)?Infinity:a);
}
export function accumulate(f,delta,n){
  const direct=[1],master=[1],copy=[1];
  for(let t=0;t<n;t++){
    direct.push(quantise(direct[t]-delta,f));
    master.push(Math.fround(master[t]-delta));
    copy.push(quantise(master[t+1],f));
  }
  return {direct,master,copy};
}
export function cost(a,b,k){
  return {separate:k*(a+b),overlap:a+b+(k-1)*Math.max(a,b)};
}
export function ramp(q,r,n){
  let weight=0,residual=0;
  const traj=[0];
  for(let i=1;i<=n;i++){
    const u=q+(r?residual:0),sent=roundTo(u,1);
    residual=u-sent;weight+=sent;traj.push(weight);
  }
  return {weight,residual,traj};
}
export function gradients(a,b,c,d){
  const count=a+b+c+d,sum=a+2*b+3*c+4*d;
  return {count,micro:-2.5,rank:-.5*((a+2*b)/(a+b)+(3*c+4*d)/(c+d)),correct:-sum/count};
}
export function ring(n,bytes,gbps,us){
  const rounds=2*(n-1),send=rounds*bytes/n,latency=rounds*us/1000,wire=send/(gbps*1e6);
  return {rounds,send,latency,wire,ms:latency+wire};
}
export function buckets(k,alpha,transfer=8,backward=12){
  let end=0;
  const list=[];
  for(let i=1;i<=k;i++){
    const ready=i*backward/k,start=Math.max(ready,end);
    end=start+alpha+transfer/k;
    list.push({ready,start,end});
  }
  return {end,list,tail:end-backward,total:transfer+k*alpha};
}
export function pipe(p,m,t=1){
  const slots=2*(m+p-1),rows=[];
  for(let j=0;j<p;j++){
    const row=[];
    for(let i=0;i<m;i++){
      row.push({start:i+j,index:i,forward:true});
      row.push({start:m+p-1+(p-1-j)+i,index:m-1-i,forward:false});
    }
    rows.push(row);
  }
  return {slots,rows,work:2*m,util:m/(m+p-1),time:slots*t};
}
export function scaling(n,serial,network){
  const overhead=network*Math.log2(n);
  const fixed=serial+(1-serial)/n+overhead,weak=1+overhead;
  return {fixed,weak,speed:1/fixed,eff:1/(n*fixed),weakEff:1/weak};
}
export const waste=(minutes,c,m)=>c/minutes+minutes/(2*m);
export const safeTime=(c,m)=>Math.sqrt(2*c*m);
