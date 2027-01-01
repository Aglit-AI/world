// Surveyed footprint IDs are data. Never interpolate agent text into a task.
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const [mode,sender,parent,ticket,...region]=process.argv.slice(2);
if(!/^EFTO-[1-9]\d{0,8}$/.test(ticket))throw Error('Expected parent ticket');
const research='tools/_local/any/research/'+ticket+'.json';
function resolveRegion(){
  if(region.length!==1)return region;
  const key=region[0];
  if(!/^[a-z][a-z0-9-]{0,31}$/.test(key))throw Error('Expected region name');
  const survey=JSON.parse(readFileSync(join(root,research),'utf8'));
  if(!survey.regions||!Object.hasOwn(survey.regions,key))throw Error('Missing surveyed region');
  const {tier,x,y,ids}=survey.regions[key];
  if(!Array.isArray(ids)||ids.some(i=>typeof i!=='string')||
     ![tier,x,y].every(Number.isInteger))throw Error('Expected integer tier/x/y and string IDs');
  return [String(tier),String(x),String(y),...ids];
}
const [tier,x,y,...ids]=resolveRegion();
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
if(!['preview','submit'].includes(mode)||!uuid.test(sender)||!uuid.test(parent)||
   !/^EFTO-[1-9]\d{0,8}$/.test(ticket)||!['0','1'].includes(tier)||
   !/^262[5678]$/.test(x)||!/^632[56789]$/.test(y)||ids.length<2||ids.length>24||
   ids.some(id=>!/^(?:[1-9]\d{0,12}|[a-f0-9]{24})$/.test(id))||new Set(ids).size!==ids.length)
  throw Error('Use preview or submit EMPLOYEE_UUID TASK_UUID EFTO-N TIER X Y followed by 2–24 distinct adjacent footprint IDs');
const inbox=join(root,'tools/_local/any/requests');
const claims=new Set();
for(const e of readdirSync(inbox,{withFileTypes:true})){
  if(!e.isDirectory())continue;
  const [a,b,c,t,,, ...keys]=e.name.split('_');
  if(!uuid.test(a)||!uuid.test(b)||!/^EFTO-/.test(c)||t!==tier)continue;
  if(b===parent&&keys.some(k=>ids.includes(k)))throw Error('Overlapping prior submission from this parent. Inspect '+e.name);
  for(const k of keys)claims.add(k);
}
const authored=new Set();
if(tier==='1'){
  const visits=join(root,'src/berkeley/visits');
  const pattern=new RegExp('\\b(?:'+ids.join('|')+')\\b','g');
  for(const f of readdirSync(visits)){
    if(!f.endsWith('_'+x+'_'+y+'.js'))continue;
    for(const id of readFileSync(join(visits,f),'utf8').match(pattern)||[])authored.add(id);
  }
}
const chosen=[],prefix=[sender,parent,ticket,tier,x,y];
for(const id of ids){
  if(claims.has(id)||authored.has(id))continue;
  if(chosen.length<8&&[...prefix,...chosen,id].join('_').length<=240)chosen.push(id);
}
console.log(JSON.stringify({chosen,claimed:ids.filter(i=>claims.has(i)),possibleAuthored:[...authored],
  research:existsSync(join(root,research))?research:null}));
if(mode==='submit'){
  if(chosen.length<(tier==='1'?3:2))throw Error('Too few eligible footprints. Widen the survey once or report the gap.');
  execFileSync(process.execPath,[join(root,'tools/any-artist.mjs'),'offer',...prefix,...chosen],{cwd:root,stdio:'inherit'});
}
