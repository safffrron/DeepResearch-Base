import {num} from '../kit.js';
import {exhibit,mean} from '../waymarks.js';
import {label,ruleLine,curve,pin,handle,setRange,tile} from '../explore.js';

export const windows={"expand":[[1,22400,1978400666,501572792],[2,22144,1965945031,503021167],[3,22272,1977187798,500093125],[4,22528,1997513849,501250792],[5,22272,1976477007,501241375],[6,22016,1976148012,501175167],[7,22272,2001099421,501897041],[8,21632,1915345272,502444792],[9,22528,2010696954,501887542],[10,21888,1975971178,500753292],[11,22272,1957412434,500484458],[12,18176,1611460972,500815584]],"fused":[[1,36352,1768890591,500266584],[2,38400,1832635300,501612833],[3,39552,1914919652,501320084],[4,39040,1898094059,500247583],[5,39424,1882133332,500875417],[6,39040,1848726424,500766375],[7,39296,1883488869,500942125],[8,37376,1789288814,500616500],[9,39552,1899478367,501266208],[10,39040,1866375449,501556167],[11,39424,1892884670,500502125],[12,39552,1898093847,500050875]],"dense":[[1,83200,1771857850,500433000],[2,98432,2116535455,500337583],[3,98432,2126790031,500648375],[4,98560,2101219799,500146417],[5,99072,2145558388,500593583],[6,98432,2131858944,500167875],[7,99200,2148701056,500229958],[8,96768,2101079545,500369125],[9,99200,2144154514,500469250],[10,97920,2126804068,500064125],[11,98688,2168729821,500113917],[12,98176,2131599855,500409834]]};
export const joules=name=>windows[name].map(([,n,e])=>e/n/1000);
export const micros=name=>windows[name].map(([,n,,t])=>t/n/1000);
export function interval(values){
  const avg=mean(values),se=Math.sqrt(mean(values.map(x=>(x-avg)**2))/(values.length-1));
  return {avg,half:2.201*se};
}
export default function(fig){
  const drag=handle(fig);
  exhibit(fig,293,(c,w,h,[j],[mode])=>{
    const data=joules(mode),{avg,half}=interval(data),m=w/2;
    const x=i=>23+(w-46)*i/11,lo=Math.min(...data),hi=Math.max(...data),y=v=>164-93*(v-lo)/(hi-lo);
    label(c,'Process energy   ·   µJ per inference',m,17);
    label(c,'Range '+num(lo,2)+' to '+num(hi,2),m,42);
    tile(c,20,y(avg+half),w-40,y(avg-half)-y(avg+half),'three',.12);
    ruleLine(c,[20,y(avg)],[w-20,y(avg)],'three',1,true);
    curve(c,data.map((v,i)=>[x(i),y(v)]),'one',1.5);
    data.forEach((v,i)=>{pin(c,x(i),y(v),'one',3.8);label(c,i+1,x(i),190,'ink-2',10);});
    drag(c,[x(j-1),y(data[j-1])],'two',u=>setRange(fig,0,1+11*(u-23)/(w-46)));
    label(c,'Block '+j+'   ·   '+num(data[j-1],2)+' µJ',m,224);
    label(c,'Mean  '+num(avg,2)+' ± '+num(half,2)+' µJ',m,261,'three',14);
    const [,n,e,t]=windows[mode][j-1];
    return n+' correct decisions in '+num(t/1e9,4)+' s. Counter increase <b>'+num(e/1e9,4)+' J</b>. Chart rescales per method. The band is an approximate interval for the mean.';
  },{format:[String]});
}
