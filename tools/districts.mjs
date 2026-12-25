// World work allocator. The public route list is the source of truth.
// Leases coordinate agents on this checkout only. Run from the source checkout
// before delegating a task to any remote device. No reports or player data here.
import {statfsSync,readFileSync,writeFileSync,mkdirSync,renameSync,unlinkSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const path=join(root,'DISTRICTS.md'),work=join(root,'tools','_districts');
const [op='status',arg,token]=process.argv.slice(2);
const doc=readFileSync(path,'utf8');
const rows=doc.split('\n').filter(l=>/^\| [a-z][a-z0-9-]* \|/.test(l)).map(line=>{
  const parts=line.split('|').slice(1,-1).map(x=>x.trim());
  const [id,...brief]=parts,status=brief.pop();
  return {id,status,brief:brief.join(' · ')};
});
if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Check route IDs in DISTRICTS.md.');
const disk=statfsSync(root);
const freeGiB=Math.floor(disk.bavail*disk.bsize/2**30*10)/10;
const now=Date.now(),out=value=>console.log(JSON.stringify(value,null,2));
const lease=id=>join(work,id+'.json');
function read(id){
  try{return JSON.parse(readFileSync(lease(id),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
}
const task=rows.find(t=>t.id===arg);
if(op==='status'){
  const counts={};
  for(const t of rows)counts[t.status]=(counts[t.status]||0)+1;
  out({freeGiB,lowSpace:freeGiB<20,counts,busy:rows.filter(t=>read(t.id)?.until>now).map(t=>t.id),
    next:rows.filter(t=>t.status==='Queued'&&!(read(t.id)?.until>now)).slice(0,3),
    review:rows.filter(t=>t.status.includes('review')).map(t=>t.id)});
}else if(op==='claim'||op==='release'){
  mkdirSync(work,{recursive:true});
  const lock=join(work,'coordinator.lock');
  writeFileSync(lock,new Date().toISOString(),{flag:'wx'});
  try{
    if(op==='release'){
      if(!task||!token||read(arg)?.token!==token)throw Error('The matching lease token is required.');
      unlinkSync(lease(arg));out({released:arg});
    }else{
      if(freeGiB<20)throw Error('Storage alert. '+freeGiB+' GiB free on the project volume.');
      const t=arg?task:rows.find(t=>t.status==='Queued'&&!(read(t.id)?.until>now));
      if(!t||!(t.status==='Queued'||t.status.includes('review')))throw Error('No matching outstanding task.');
      if(read(t.id)?.until>now)throw Error('Already assigned.');
      const record={until:now+6*3600000,token:randomUUID()};
      const tmp=lease(t.id)+'.tmp';
      writeFileSync(tmp,JSON.stringify(record),{mode:0o600});
      renameSync(tmp,lease(t.id));
      out({...t,...record,guide:'skills/world-district/SKILL.md'});
    }
  }finally{unlinkSync(lock)}
}else throw Error('Use status, claim [route] or release route token.');
