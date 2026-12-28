// Run with node tools/planning/check.mjs. No dependencies or network.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {outline} from '../../content/outline.mjs';
import {campaigns} from '../../src/js/campaigns.js';
import {known,policies,horizons,settings,exceed,pick,plan,study,machine,rows,
  solve,backup,improve,iterate,policySteps,occupancy,gap,scores} from '../../src/js/decisions.js';
globalThis.matchMedia=()=>({matches:false});
const fig=name=>import(new URL('../../src/js/figures/'+name+'.js',import.meta.url));
const {schedule}=await fig('vanishing'),{index}=await fig('optimist');
const {betaDensity}=await fig('wetink'),{ellipse}=await fig('ellipsebonus');
const {green}=await fig('signalboard'),{mixtures}=await fig('chooseblend');
const {certificate}=await fig('residcert');
let count=0;
function close(a,b,tol=1e-9) {
  assert.ok(Math.abs(a-b)<tol,a+' differs from '+b);
  count++;
}
const slug='decisions/bandits-and-mdps';
const html=await readFile(new URL('../../content/chapters/'+slug+'.html',import.meta.url),'utf8');
// The article calculation works backward. For a cross-check take the plan
// as fixed and push probability mass forward through every possible record.
function forward(table,rule,truth) {
  const {H,b,idx,play}=table;
  const side=H+2,cells=side*side;
  let q=new Float64Array(cells),uses=0,value=0;
  q[0]=1;
  for(let t=1;t<=H;t++){
    const next=new Float64Array(cells);
    for(let j=0;j<cells;j++){
      if(!q[j])continue;
      const s=Math.floor(j/side),f=j%side;
      const p=truth??((s+1)/(s+f+2));
      const trial=pick(rule,s,f,t,play[idx(H-t+1,s,f)],b);
      const w=q[j]*trial,old=q[j]-w;
      uses+=w;value+=w*p+old*b;
      next[j]+=old;
      next[j+side]+=w*p;
      next[j+1]+=w*(1-p);
    }
    q=next;
    close(q.reduce((a,b)=>a+b),1);
  }
  return [value,uses];
}
assert.deepEqual(study(),campaigns);
for(const [j,h] of horizons.entries()){
  const table=plan(h),results=campaigns[j];
  close(table.values[table.idx(h,0,0)],results[0][4][0]);
  close(results[0][3][1],h*(1-known));
  close(results[0][0][2],.10125*h);
  const cells=results[0].map(a=>'<td>'+(a[2]+1e-12).toFixed(5)+'</td>').join('');
  assert.ok(html.includes('<th scope="row">'+h+'</th>'+cells));
  for(const [i,p] of settings.entries())for(let k=0;k<policies.length;k++){
    const [pay,uses,regret]=results[i][k];
    const [actual,n]=forward(table,k,p);
    close(pay,actual);close(uses,n);
    if(p===null)assert.ok(regret>=results[0][4][2]-1e-10);
    else close(regret,(p>known?h-uses:uses)*Math.abs(known-p));
  }
}
const two=plan(4);
close(two.values[two.idx(2,0,0)],133/120);
close(two.values[two.idx(2,1,1)],1.10);
for(let k=0;k<17;k++){
  const n=2**k;
  assert.ok(schedule(n,1).missed<=1/Math.sqrt(n+1));
  assert.ok(schedule(n,2).missed>=1-Math.PI**2/12);
}
close(index(100,4,.25),.25+Math.sqrt(Math.log(10)));
close(exceed(3,2),.55848234375);
for(const s of [0,1,5,15,30])for(const f of [0,2,13,30]){
  const b=.55,h=1e-6;
  close((exceed(s,f,b-h)-exceed(s,f,b+h))/(2*h),betaDensity(s,f,b),1e-6);
  close(exceed(s,f,b)+exceed(f,s,1-b),1);
}
for(const n of [0,5,100])for(const m of [0,2,90])for(let k=0;k<=90;k++){
  const {mu,mean,r,tip,u,v}=ellipse(n,m,k);
  close((tip[0]-mu[0])**2*(n+1)+(tip[1]-mu[1])**2*(m+1),1);
  close(tip[0]*u+tip[1]*v,mean+r);
}
close(green(.2,.3).post,3/7);
close(mixtures(.5,.9)[0],655/31);close(mixtures(.5,.9)[1],835/49);
const m=machine(),g=.9;
const route=policySteps(m,g);
assert.deepEqual(route.map(a=>a.pi),[[1,0],[1,1],[0,1]]);
close(route.at(-1).v[0],1420/49);close(route.at(-1).v[1],1180/49);
close(occupancy(m,[0,1],g,1)[0],40/49);
close(iterate(m,1,3)[1],5.25);
close(certificate(.9,2).loss,0);close(certificate(.9,2).residual,2.3325);
const det=[[0,0],[0,1],[1,0],[1,1]];
for(const wear of [0,.01,.25,.5,.75,1])for(const cost of [0,2,6])for(const discount of [0,.3,4/7,.6,.9,.95,.99]){
  const env=machine(wear,cost),best=policySteps(env,discount).at(-1).v;
  close(gap(best,backup(env,best,discount)),0);
  for(const pi of [...det,[.1,.4],[.6,.9]]){
    const v=solve(env,pi,discount),[[a,p],[b,q]]=rows(env,pi);
    close(gap(backup(env,v,discount,pi),v),0);
    for(let i=0;i<2;i++)assert.ok(v[i]<=best[i]+1e-9);
    const better=solve(env,improve(env,v,discount,pi),discount);
    assert.ok(v.every((x,i)=>x<=better[i]+1e-9));
    const d=occupancy(env,pi,discount,1);
    close(d[0],1-discount+discount*(d[0]*p+d[1]*q));
    close((1-discount)*v[0],d[0]*a+d[1]*b);
    const advantage=backup(env,best,discount,pi);
    close(v[0]-best[0],(d[0]*(advantage[0]-best[0])+d[1]*(advantage[1]-best[1]))/(1-discount));
  }
  for(const v of [[0,0],[24,-11],[4,1],[7,7]]){
    const delta=gap(backup(env,v,discount),v);
    assert.ok(gap(best,v)<=delta/(1-discount)+1e-9);
    const policy=solve(env,improve(env,v,discount),discount);
    assert.ok(gap(policy,best)<=2*discount*delta/(1-discount)+1e-9);
  }
}
for(let h=1;h<=12;h++)for(let z=0;z<=12;z++){
  const prev=iterate(m,1,h-1,[z,0]),v=iterate(m,1,h,[z,0]);
  const q=scores(m,prev,1);
  close(v[0],Math.max(...q[0]));close(v[1],Math.max(...q[1]));
}
for(const [key,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',27],['data-figure=',18],['<li id="ref-',13]])assert.equal(html.split(key).length-1,n);
assert.deepEqual(Array.from(html.matchAll(/data-covers="([^"]+)"/g),m=>m[1]),outline[slug].flatMap(s=>s[1]));
for(const [,name] of html.matchAll(/data-figure="([^"]+)"/g))assert.equal(typeof (await fig(name)).default,'function');
console.log('Bandits and MDPs passed.',count,'numerical checks, 175 forward evaluations, policy improvement, error bounds and chapter structure agree.');
