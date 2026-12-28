import {exhibit,centred} from '../waymarks.js';
import {bar} from '../press.js';
export const records=[[0,24,2359296,8,48,8],[1,8,262144,16,64,16],[2,4,131072,16,64,16],[4,2,65536,16,64,16],[8,1,32768,16,64,16]];
export default function(fig){
  exhibit(fig,151,(c,w,h,_,[i])=>{
    const [,n,b,z,m]=records[+i];
    bar(c,w,33,'Saved KiB',b/records[0][2],String(b/1024));
    bar(c,w,85,'Products',m/64,String(m),'two');
    centred(c,'Eight residual blocks on CPU',w/2,126);
    return 'Forward retained <b>'+n+' storages</b>. Block entries including replay '+z+'. Maximum absolute gradient difference 0 in this run.';
  });
}
