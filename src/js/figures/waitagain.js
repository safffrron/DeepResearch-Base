import {exhibit} from '../waymarks.js';
import {label,tag,tile,pin,pointTo,ruleLine,setRange} from '../explore.js';

// Each row is a legal scheduling choice, including a possible wake with no notification.
// Stop the faulty trace before attempting to read an empty deque.
export function schedule(scenario,loop=true){
  const out=[];
  let jobs=0,closed=false,a='Ready',b='Away';
  function event(lock,msg){
    out.push({jobs,closed,a,b,lock,msg});
  }
  function put(){
    jobs++;event('P','Producer pushes one job under lock.');
  }
  function take(){
    if(jobs){jobs--;a='Took job';event('A','A removes the job under lock.');}
    else if(closed){a='Exits';event('A','Closed and drained. A returns no job.');}
    else if(loop){a='Asleep';event('–','The predicate is false. A releases the lock and sleeps again.');}
    else{a='Invalid';event('A','A would read an empty queue. Stop here.');}
  }
  if(scenario==='early'){
    put();event('–','Notification arrives before A waits.');
  }
  a='Checking';event('A','A locks and examines the queue.');
  if(jobs){take();return out;}
  a='Asleep';event('–','A releases the mutex and waits in one operation.');
  if(scenario==='close'){
    closed=true;event('P','Producer closes the queue.');
  }else if(scenario!=='spur')put();
  a='Awake';event('–',scenario==='spur'?'A wakes spuriously. Nobody pushed.':'Producer unlocks, then notifies. A is runnable.');
  if(scenario==='race'){
    b='Checking';event('B','B gets the mutex before A.');
    jobs--;b='Took job';event('B','B takes the only job.');
  }
  a='Resumed';event('A','A has reacquired the mutex.');
  take();
  return out;
}
export default function(fig){
  exhibit(fig,335,(c,w,h,[step],[scenario,style])=>{
    const rows=schedule(scenario,style==='loop'),k=Math.min(step,rows.length-1);
    const {jobs,closed,a,b,lock,msg}=rows[k],m=w/2;
    const limit=rows.length-1,input=fig.querySelector('input');
    if(+input.max!==limit){
      input.max=limit;
      if(step>limit)setRange(fig,0,limit);
    }
    label(c,'One mutex   ·   one queue',m,16);
    const people=[['P','Producer',closed?'Closed':'Open'],['A','Worker A',a],['B','Worker B',b]];
    people.forEach(([who,name,state],j)=>{
      const x=w*(j*2+1)/6,ink=state==='Invalid'?'four':who===lock?'one':state==='Asleep'?'two':'ink-2';
      label(c,name,x,54,ink,11);
      tag(c,state,x,81,Math.min(w/3-5,91),ink);
      if(who===lock)pointTo(c,[m,145],[x,102],'one',2);
    });
    tag(c,lock==='–'?'Mutex free':'Held by '+lock,m,164,126,lock==='–'?'ink-2':'one');
    const u=m-49;
    for(let j=0;j<3;j++){
      tile(c,u+j*35,202,29,29,'ink-2',.11);
      if(j<jobs)tag(c,'J',u+j*35+14.5,216,27,'three',27);
    }
    label(c,'Closed or nonempty?  '+(closed||jobs?'yes':'no'),m,255,closed||jobs?'three':'two');
    const x=j=>25+(w-50)*j/(rows.length-1);
    ruleLine(c,[25,289],[w-25,289]);
    rows.forEach((_,j)=>pin(c,x(j),289,j<=k?'one':'ink-3',j===k?7:3));
    label(c,'Event '+(k+1)+' of '+rows.length,m,316);
    return '<b>'+msg+'</b> '+(a==='Invalid'?'A notification reserved no job for A.':a==='Asleep'&&k===rows.length-1?'A future push or close can wake A.':'');
  },{format:[v=>String(v+1)],action:(i,[n],[scenario])=>setRange(fig,0,[Math.min(n+1,schedule(scenario).length-1),0,7][i])});
}
