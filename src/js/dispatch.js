// A print contract. The ordinary order pays .6. Both rush inks must pass five tests.
import {randomFrom} from './maze.js';
export const budget=[8,32,128,512,2048,8192];
export const contract=.6,blue=.89,amber=.84,passes=5;
export const labels=['Ordinary','Blue','Amber'];
export const settings=['True','Optimistic','20 tests','200 tests'];
export const average=a=>a.reduce((x,y)=>x+y,0)/a.length;
export function licence(p,m=passes,r=contract){
  return {rush:p**m,boundary:r**(1/m),margin:p**m-r};
}
export function predictive(k,n,h){
  let q=1;
  for(let j=0;j<h;j++)q*=(k+1+j)/(n+2+j);
  return q;
}
export function fitted(seed,n){
  const rand=randomFrom('trial-'+seed);
  let ok=0;
  for(let i=0;i<n;i++)ok+=+(rand()<blue);
  return ok/n;
}
export function models(seed){return [blue,.93,fitted(seed,20),fitted(seed,200)];}
export const mean=({visits,total})=>visits?total/visits:0;
export function ucb(edge,n,c=Math.SQRT2){
  return edge.visits===0?Infinity:mean(edge)+c*Math.sqrt(Math.log(n)/edge.visits);
}
const fresh=()=>({visits:0,total:0});
const win=(edges,n,c)=>+(ucb(edges[1],n,c)>ucb(edges[0],n,c));
const preferred=edges=>+(edges[1].visits>edges[0].visits);
const enter=(edge,r)=>{edge.visits++;edge.total+=r;};
// Complete two-level decision tree. Chance at a chosen ink is integrated
// into one Bernoulli draw. Uniforms are paired by ink and pull number.
export function search(seed,p,stops=budget,c=Math.SQRT2){
  const root=[fresh(),fresh()],inks=[fresh(),fresh()];
  const rng=[0,1].map(i=>randomFrom('proof-'+seed+'-'+i));
  const q=[p**passes,amber**passes],out=[];
  for(let t=1;t<=stops.at(-1);t++){
    const a=win(root,t-1,c);
    let r=contract,b=-1;
    if(a){
      b=win(inks,root[1].visits,c);
      r=+(rng[b]()<q[b]);enter(inks[b],r);
    }
    enter(root[a],r);
    if(t===stops[out.length]){
      const plan=preferred(root)?1+preferred(inks):0;
      const predicted=[contract,...q][plan],actual=[contract,blue**passes,amber**passes][plan];
      out.push({t,a,b,r,plan,actual,predicted,
        loss:contract-actual,modelLoss:Math.max(contract,...q)-predicted,
        edges:[...root,...inks].map(e=>({...e}))});
    }
  }
  return out;
}
// Belief that Blue is the working ink. Information costs are in payoff units.
export function signal(b,s){
  const u=b*s+(1-b)*(1-s);
  return {u,yes:u?b*s/u:null,no:u<1?b*(1-s)/(1-u):null};
}
export function inspect(b,s,c,h){
  const stop=Math.max(b,1-b);
  if(!h)return {value:stop,stop,look:null,policy:b>=.5?'Blue':'Amber'};
  const {u,yes,no}=signal(b,s);
  const look=-c+(u?u*inspect(yes,s,c,h-1).value:0)+(u<1?(1-u)*inspect(no,s,c,h-1).value:0);
  return {stop,look,value:Math.max(stop,look),policy:look>stop+1e-12?'Test':b>=.5?'Blue':'Amber'};
}
// Simultaneous play. Positive numbers are paid by the column player.
export const game=[[2,0],[0,1]];
export function response(x,y){
  const rows=[2*y,1-y],cols=[2*x,1-x],pay=x*rows[0]+(1-x)*rows[1];
  const lower=Math.min(...cols),upper=Math.max(...rows);
  return {rows,cols,pay,lower,upper,gap:upper-lower,row:+(rows[0]+1e-12>=rows[1]),col:+(cols[0]<=cols[1]+1e-12)};
}
const logistic=a=>a>=0?1/(1+Math.exp(-a)):Math.exp(a)/(1+Math.exp(a));
export function play(method,n,rate=.5){
  let x=1,y=1,sx=0,sy=0,z=0,w=0,total=0;
  const history=[];
  if(method==='weights')x=y=.5;
  for(let i=1;i<=n;i++){
    const now=response(x,y);
    total+=now.pay;sx+=x;sy+=y;
    const mx=sx/i,my=sy/i,avg=response(mx,my);
    history.push({i,x,y,mx,my,pay:total/i,now,avg});
    if(method==='weights'){
      z+=rate*(now.rows[0]-now.rows[1]);w-=rate*(now.cols[0]-now.cols[1]);
      x=logistic(z);y=logistic(w);
    }else{
      const q=method==='last'?now:avg;
      x=q.row;y=q.col;
    }
  }
  return history;
}
