// The sign tip is drawn from equally weighted Gaussians with centres ±mu and width tau.
// Angle increases towards noise. Every sampler here integrates in the opposite direction.

export const end = Math.PI/2;
export const degrees = u => u + '°';
export const angle = u => u*end/90;
export const coeff = t => t===end ? [0,1] : [Math.cos(t),Math.sin(t)];
export const pdf = (x,m,v) => Math.exp(-.5*(x-m)**2/v)/Math.sqrt(2*Math.PI*v);
export function oracle(x,t,mu=2,tau=.35) {
  const [a,b] = coeff(t), v=(tau*a)**2+b*b, m=mu*a;
  const label=Math.tanh(x*m/v), score=(m*label-x)/v;
  const clean=(a*tau*tau*x+b*b*mu*label)/v, noise=-b*score;
  return {a,b,m,v,label,score,clean,noise,velocity:a*noise-b*clean,density:(pdf(x,m,v)+pdf(x,-m,v))/2};
}
export function advance(x,t,s,kind,mu=2,tau=.35) {
  const dt=t-s, v=oracle(x,t,mu,tau).velocity;
  if(kind==='ddim') return Math.cos(dt)*x-Math.sin(dt)*v;
  if(kind==='euler') return x-dt*v;
  const trial=x-dt*v;
  return x-dt*(v+oracle(trial,s,mu,tau).velocity)/2;
}
export function trajectory(seed,calls,kind,mu=2,tau=.35) {
  const n=kind==='heun'?calls/2:calls, out=[[end,seed]];
  for(let k=1;k<=n;k++){
    const [t,x]=out[k-1], s=end*(1-k/n);
    out.push([s,advance(x,t,s,kind,mu,tau)]);
  }
  return out;
}
