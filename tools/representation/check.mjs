// Run with node tools/representation/check.mjs. No build or npm packages needed.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
globalThis.matchMedia = () => ({matches: false});
const app = new URL('../../src/js/', import.meta.url);
const figure = (name) => import(new URL('figures/' + name + '.js', app));
const { signs, pixels, patch } = await import(new URL('waymarks.js', app));
const { weights, trials } = await import(new URL('sign-weights.js', app));
const { read } = await import(new URL('signreader.js', app));
const { correct } = await figure('onebit');
const { risk } = await figure('rankline');
const { denoise } = await figure('truemean');
const { atlas, infer } = await figure('maskposter');
const { components, bestReader } = await figure('samesign');
const { contest } = await figure('fewscores');
const { bound } = await figure('lostink');
const { stats, project } = await figure('narrowcloud');
const { summary } = await figure('postmarks');
const { match } = await figure('twoways');
const { votes } = await figure('manynames');
const { evidence } = await figure('wordorder');
const { testPair } = await figure('twinreader');
const { counts } = await figure('sightline');
const close = (x, y, tolerance = 1e-9) => assert.ok(Math.abs(x-y) <= tolerance, x + ' differs from ' + y);
const sum = (a) => a.reduce((x, y) => x+y, 0);

for (const q of ['direction', 'ink', 'product']) {
  for (const r of ['direction', 'ink', 'product', 'constant']) assert.equal(correct(r, q), r === q ? 4 : 2);
}
for (const a of [.3, 1, 2.4, 3]) {
  close(risk(a, 0), 1);
  close(risk(a, Math.PI / 2), a ** 2);
}
for (const s of [.25, .75, 1, 2]) for (const y of [-1.3, 0, .7, 2]) {
  const p = Math.exp(-.5 * ((y-1)/s) ** 2), q = Math.exp(-.5 * ((y+1)/s) ** 2);
  close(denoise(y,s), (p-q)/(p+q));
}
assert.equal(new Set(atlas.map((x) => x.join())).size, 36);
const indices = Array.from({length:16}, (_,i) => i);
for (const image of atlas) {
  assert.equal(infer(image, new Set()).count, 1);
  const invisible = infer(image, new Set(indices));
  assert.equal(invisible.count, 36);
  close(invisible.error, 13/144);
  let previous = 36;
  for (let i=1; i<=16; i++){
    const hidden = new Set(indices.slice(i));
    const {avg,count} = infer(image, hidden);
    assert.ok(count >= 1 && count <= previous);
    previous = count;
    avg.forEach((v,j) => { if (!hidden.has(patch(j))) assert.equal(v,image[j]); });
  }
}
for (const i of indices) {
  const edges = i.toString(2).replaceAll('0','').length;
  assert.equal(new Set(components(i)).size, Math.max(1,4-edges));
}
for (let n=0; n<8; n++) for (const a of [0,25,52,90,180]) for (const t of [.03,.2,1.5]){
  const {p,loss}=contest(a,t,n);
  close(sum(p), 1);
  close(-Math.log(p[0]), loss);
  assert.ok(loss+1e-10 >= Math.log(n+1));
}
for (let m=2;m<=256;m*=2){
  let last=0;
  for(let n=1;n<=256;n*=2){
    const b=bound(m,n);
    assert.ok(b+1e-9>=last && b<=Math.log2(Math.min(m,n))+1e-9);last=b;
  }
}
close(bound(2,96),.9924462686447986);
assert.deepEqual(stats(1,1),{eigen:[2,0],penalty:0,cov:1});
const expected = {random:[69,99,53.6,75.9,5.8],both:[82.9,100,56.4,99.4,43.7],
  direction:[56,77.4,51.1,49.7,85.6],ink:[52.5,100,50.2,99,47.2],noTag:[100,99.8,100,71.8,4.2]};
for(const key of Object.keys(weights)){
  const a=trials[key];assert.equal(a.length,5);
  expected[key].forEach((m,i)=>close(summary(a.map(row=>row[i+2]))[0],m,.05));
  for(const sign of signs) for(const serial of [0,1153,4095]) {
    const {h,z,hidden,code}=read(key,pixels(sign,0,0,serial));
    close(Math.hypot(...z),1);
    assert.equal(h.length,32);
    assert.ok([...h,...hidden,...code].every(Number.isFinite));
    if (key==='noTag') assert.equal(Math.sign(code[0]),sign[0]);
  }
}
for (const t of [.05,.35,1.5]) for(const axis of ['row','col']){
  close(match('full',t,axis).cost,2*Math.log1p(Math.exp(-1/t)));
  assert.ok(match('ink',t,axis).cost >= Math.log(2));
  assert.ok(match('swap',t,axis).cost > match('full',t,axis).cost);
}
for(let n=1;n<=6;n++){
  const [p,q]=votes(.18,n,.2);close(p+n*q,1);
}
for(const swap of [true,false]) for(const ink of ['blue','amber']){
  const e=evidence(swap,1.2,ink);close(e.prediction,e[ink]*Math.tanh(1.2));
}
assert.equal(counts(448,16,0,128).pairs,416328);
// Check the new interventions against exhaustive readers, not just chosen examples.
for (let mask = 0; mask < 16; mask++) {
  const groups = components(mask);
  for (const attr of [0,1]) {
    const scores = Array.from({length:16}, (_, policy) =>
      signs.filter((s,j) => s[attr] === ((policy >> groups[j]) & 1 ? 1 : -1)).length / 4);
    close(bestReader(groups, attr), Math.max(...scores));
  }
}
for (const r of [0, .6, .99, 1]) {
  const encoded = signs.map(s => project(s, r, 1));
  close(meanProduct(0,0), 1); close(meanProduct(1,1), 1); close(meanProduct(0,1), r);
  function meanProduct(i,j) {return sum(encoded.map(v => v[i]*v[j])) / 4;}
  for (const [j,[x,y]] of encoded.entries()) {
    close(x,signs[j][0]);
    close((y-r*x)*signs[j][1], Math.sqrt(1-r*r));
  }
}
for (const [task,gain,sd] of [[4,48.91,3.33],[6,-81.39,1.39]]) {
  const [avg,spread] = summary(trials.noTag.map((row,i) => row[task]-trials.direction[i][task]));
  close(avg,gain,.005); close(spread,sd,.005);
}
for (const i of [0,1,2,3]) for (const swap of [true,false]) {
  const {correct,both,changed} = testPair(i,swap);
  assert.equal(both, i===2 || (i===0 && !swap));
  assert.equal(changed, i!==1);
  close(correct.filter(Boolean).length/2, Number(both)+(1-Number(changed))/2);
}
const chapter = await readFile(new URL('../../content/chapters/modelling/representation-learning.html',import.meta.url),'utf8');
for(const [tag,n] of [['class="problem"',24],['<summary>Solution</summary>',24],['data-about=',21],['data-figure=',16]]) {
  assert.equal(chapter.split(tag).length-1,n);
}
console.log('Representation learning: signs, inference, data, losses, geometry, costs and chapter structure agree.');
