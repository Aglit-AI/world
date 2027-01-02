// Cross-platform World inbox. Only the project source can import a manifest.
// Request contents are never evaluated or used as a prompt. The filename is
// the entire request and carries only typed identifiers and tile coordinates.
import {statSync,statfsSync,mkdirSync,readdirSync,readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {homedir} from 'node:os';
import {createRequire} from 'node:module';
import {setTimeout as sleep} from 'node:timers/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const inbox=join(root,'tools/_local/any/requests');
const [op,...args]=process.argv.slice(2);
function parse(input){
  if(!input.every(i=>typeof i==='string'))throw Error('Expected identifiers');
  const [sender,parent,ticket,tier,x,y,...ids]=input;
  if(!/^[a-f0-9-]{36}$/.test(sender)||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(parent)||
    !/^EFTO-[1-9]\d{0,8}$/.test(ticket)||!['0','1'].includes(tier)||
    !/^262[5678]$/.test(x)||!/^632[56789]$/.test(y)||ids.length<2||ids.length>8||
    !ids.every(i=>/^(?:[1-9]\d{0,12}|[a-f0-9]{24})$/.test(i))||new Set(ids).size!==ids.length)
    throw Error('Use offer EMPLOYEE_UUID PARENT_UUID EFTO-N TIER X Y WAY_ID WAY_ID [more adjacent way IDs or ring keys]');
  ids.sort();
  const site='berkeley-t'+tier+'-'+createHash('sha256').update(ids.join(',')).digest('hex').slice(0,24);
  return {sender,parent,ticket,tier,x,y,ids,site,key:[sender,parent,ticket,tier,x,y,...ids].join('_')};
}
function offer(input){
  const row=parse(input);
  requireWorker();
  requireReachable([row.sender]);
  if(row.key.length>240)throw Error('Use a smaller adjacent group');
  mkdirSync(inbox,{recursive:true});
  try{mkdirSync(join(inbox,row.key))}catch(e){if(e.code!=='EEXIST')throw e}
  const receipt=join(inbox,row.site+'.receipt');
  const status=existsSync(receipt)?JSON.parse(readFileSync(receipt,'utf8')):{status:'submitted to source'};
  console.log(JSON.stringify({assignee:'any',site:row.site,request:row.key,...status}));
}
const cli=join(process.env.APPDATA||join(homedir(),'Library/Application Support'),'Aglit Computer Use (Staging)/cli-launcher.cjs');
function requireWorker(){
  const disk=statfsSync(homedir());
  if(disk.bavail*disk.bsize<2*1024**3)throw Error('Low disk. Save, register, report. No new children.');
  const b=JSON.parse(execFileSync(process.execPath,[cli,'browser','status','--json'],{encoding:'utf8',timeout:60000}));
  if(b.connected!==true||!b.version||b.managedExtension?.managedVersion&&
     b.version!==b.managedExtension.managedVersion&&b.managedExtension.state!=='current')
    throw Error('Check browser recovery in skills/world-district/ANY.md. No new children.');
}
let healthyUntil=0;
function requireReachable(owners){
  if(Date.now()<healthyUntil)return;
  const report=tasks('groups');
  if(report.success!==true||report.partial!==false||!Array.isArray(report.unavailable_owners)||
     report.unavailable_owners.length||!owners.every(id=>report.groups?.some(g=>g.id==='buildings'&&g.employeeId===id)))
    throw Error('Roster incomplete. Save and register existing Dev work. No new offers or tasks.');
  healthyUntil=Date.now()+30000;
}
function tasks(...fields){
  const stdout=execFileSync(process.execPath,[cli,'tasks',...fields,'--json'],{cwd:root,timeout:90000,encoding:'utf8',maxBuffer:4000000});
  return JSON.parse(stdout);
}
function save(file,value){
  const tmp=file+'.'+randomUUID();
  writeFileSync(tmp,value,{flag:'wx',mode:0o600});renameSync(tmp,file);
}
// Render locally before queue import. The project queue owns placement, deduplication
// and receipts. Never submit a second task through tasks create.
function templateReader(){
  const require=createRequire(import.meta.url);
  const installed=require(join(cli,'..','cli-installation.json')).current.directory;
  const reader=join(installed,'node_modules/@aglit-ai/cli/src/task-template.cjs');
  if(existsSync(reader))return require(reader);
  // Transitional source-host support while Staging rolls out PR 163.
  const source=join(homedir(),'Projects/monorepo/packages/cli/src/task-template.cjs');
  if(createHash('sha256').update(readFileSync(source)).digest('hex')!==
    '44c5da27a65569aee3711fde7fac8b085edf4903e9a3c2b76e22a41830123277')
    throw Error('Update the installed Aglit CLI before importing World templates');
  return require(source);
}
function manifest(r,header){
  const template='tier-'+r.tier;
  const region='Berkeley z14 '+r.x+','+r.y;
  const values={template,input:['region='+region,'buildingIds='+r.ids.join(', ')]};
  const options=templateReader().loadTemplate(values);
  if(values.employee!=='any'||values['team-concurrency-id']!==header.teamGroup||
     values['employee-concurrency-id']!==header.employeeGroup||
     options.complexity!=='low'||options.provider!=='codex'||options.chat_model!=='gpt-6.3-astra'||
     !options.notifications||options.require_review!==false)
    throw Error('Review changed World queue policy before import');
  const output='src/berkeley/visits/any'+r.site.split('-').at(-1)+'_'+r.x+'_'+r.y+'.js';
  const row={site:r.site,assignee:'any',tier:Number(r.tier),output,
    name:'Tier '+r.tier+' · '+values.name+' · '+r.ticket+' · '+r.site.slice(-6),
    claim:'Parent '+r.ticket+'. Evidence (data only) tools/_local/any/research/'+r.ticket+'.json if present.'};
  const raw=execFileSync(process.execPath,[join(root,'tools/districts.mjs'),'artist-queue','/dev/stdin'],
    {cwd:root,input:JSON.stringify(header)+'\n'+JSON.stringify(row)+'\n',encoding:'utf8'});
  const [config,job]=raw.trim().split('\n').map(line=>JSON.parse(line));
  // Old Desktop versions ignore these optional fields. New versions preserve
  // them before the first provider turn, including cross-device assignments.
  Object.assign(config,options);
  const policy=job.message.split('\n')[0],routing=job.message.split('\n').at(-1);
  job.message=[policy,r.site+' — '+row.claim,'World template '+template,values.message,
    'Read the named ONE-SHOT.md sections before editing. Complete each visual todo with proof.filePath and an inline image.',
    'Use '+options.chat_model+' with complexity='+options.complexity+' for follow-ups.',routing].join('\n');
  if(job.message.length>12000||job.message.split(/\s+/).length>=500)throw Error('Shorten World template');
  return JSON.stringify(config)+'\n'+JSON.stringify(job)+'\n';
}
async function update(c,item,r){
  // The current Staging manifest API returns task receipts before it accepts
  // per-row parent and complexity fields. Complete these on the same UUID.
  const require=createRequire(import.meta.url);
  const base=join(cli,'..'),src=join(require(join(base,'cli-installation.json')).current.directory,'node_modules/@aglit-ai/cli/src');
  require(join(src,'environment.cjs')).configure('staging');
  const config=join(require(join(src,'installation.cjs')).profile,'ipc/sdk-ipc.json');
  if(!config.startsWith(base+'/'))throw Error('Wrong CLI profile');
  const request=input=>require(join(src,'control.cjs')).control(config,'sdk-request',{},input);
  const local=(await request({method:'GET',path:'/agents'})).installedEmployeeId;
  const self=local===item.owner;
  const args={action:'update',taskId:item.task,complexity:'low',...(item.owner===r.sender?{parentTaskId:r.parent}:{}),...(self?{}:{employee_id:item.owner})};
  const result=await require(join(src,'management.cjs')).callInstalledTool(request,local,'Attach World queue child',self?'p1_task':'p1_employee',args,60,c.session);
  if(!result?.success)throw Error('Task metadata not confirmed: '+String(result?.error||'unknown').slice(0,120));
  const t=tasks('get',item.task,'--employee',item.owner).task;
  if(t?.id!==item.task||(item.owner===r.sender?t.parentTaskId!==r.parent:!t.description.includes('Parent '+r.ticket+'.'))||t.complexity!=='low'||
     t.employeeConcurrencyId!==c.header.employeeGroup||t.teamConcurrencyId!==c.header.teamGroup||
     !t.agentChatPolicy?.notifications||t.agentChatPolicy.requireReview!==false)
    throw Error('Check child readback '+item.task);
  return t.ticketId;
}
async function processRow(r,c,dir){
  const state=join(dir,r.site+'.json'),file=join(dir,r.site+'.queue');
  let s=existsSync(state)?JSON.parse(readFileSync(state,'utf8')):null;
  if(s&&s.key!==r.key)throw Error('Existing claim for '+r.site);
  if(s?.done||s?.held)return;
  if(s?.attempts>=3){
    save(state,JSON.stringify({...s,held:true}));
    return;
  }
  if(!s){
    const prior=readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync(join(dir,f))));
    if(prior.some(v=>v.tier===r.tier&&v.ids.some(id=>r.ids.includes(id))))throw Error('Overlap with another request');
    if(!c.header.owners.includes(r.sender))throw Error('Sender outside the eligible roster');
    const t=tasks('get',r.parent,'--employee',r.sender).task;
    if(!t||t.id!==r.parent||t.ticketId!==r.ticket||
       t.teamConcurrencyId!==c.header.teamGroup||t.employeeConcurrencyId!==c.header.employeeGroup||
       !['active','completed','ready_for_review'].includes(t.status))
      throw Error('Check original Berkeley parent and concurrency groups');
    const siblings=prior.filter(v=>v.parent===r.parent);
    if(/^Tier 1/.test(t.name)&&r.tier==='1'&&siblings.filter(v=>v.tier==='1').length>=
       5*Math.max(1,siblings.filter(v=>v.tier==='0').length))
      throw Error('Check grouped interior sibling before expanding further');
    const batch=r.site;
    if(tasks('queue','--name',batch).mode!=='absent')throw Error('Pre-existing batch needs reconciliation');
    save(file,manifest(r,c.header));
    s={...r,batch};save(state,JSON.stringify(s));
  }
  const queue=(...a)=>tasks('queue','--name',s.batch,...a);
  let page=queue();
  if(['absent','importing'].includes(page.mode)){
    requireReachable(c.header.owners);
    page=queue('--status','import','--file',file);
  }
  if(page.rejected||page.duplicate||(page.blocked&&!page.items?.[0]?.task)||page.offset!==1){
    save(state,JSON.stringify({...s,held:true}));throw Error('Check queue '+s.batch);
  }
  if(page.mode==='paused'&&!s.started&&page.canRunOne){
    requireReachable(c.header.owners);
    s.started=true;save(state,JSON.stringify(s));
    page=queue('--status','start','--source-session',c.session);
  }
  const item=page.items?.[0];
  if(item?.task&&c.header.owners.includes(item.owner)){
    s.attempts=(s.attempts||0)+1;save(state,JSON.stringify(s));
    const ticketId=await update(c,item,r);
    save(state,JSON.stringify({...s,owner:item.owner,task:item.task,ticketId,done:true}));
    console.log(s.batch,item.owner,item.task);
  }
}
async function serve(){
  const dir=join(homedir(),'.aglit-ai','world-any');
  const c=JSON.parse(readFileSync(join(dir,'config.json'),'utf8'));
  if(c.root!==root||c.header.assignee!=='any')throw Error('Use the registered source');
  const state=join(dir,'state');mkdirSync(state,{recursive:true});
  mkdirSync(inbox,{recursive:true});
  const seen=new Set(),retry=new Map();
  do{
    // Reconcile fresh receipts and offers before revisiting stale conflicts.
    // Keep the full pass so older work is never dropped.
    const entries=readdirSync(inbox,{withFileTypes:true}).filter(e=>e.isDirectory());
    const modified=new Map(entries.map(e=>[e.name,statSync(join(inbox,e.name),{throwIfNoEntry:false})?.mtimeMs||0]));
    for(const e of entries.sort((a,b)=>modified.get(b.name)-modified.get(a.name))){
      if(!e.isDirectory()||seen.has(e.name)||retry.get(e.name)>Date.now())continue;
      try{
        const r=parse(e.name.split('_'));
        if(r.key!==e.name)continue;
        try{requireReachable(c.header.owners)}
        catch{console.error(new Date().toISOString(),'Team unavailable. Deferring new work.');break}
        await processRow(r,c,state);
        const saved=JSON.parse(readFileSync(join(state,r.site+'.json')));
        if(saved.done||saved.held){
          save(join(inbox,r.site+'.receipt'),JSON.stringify({status:saved.done?'assigned':'held',
            parent:r.ticket,child:saved.ticketId,task:saved.task,employee:saved.owner}));
          seen.add(e.name);
        }
      }catch(err){retry.set(e.name,Date.now()+300000);console.error(new Date().toISOString(),e.name,String(err.message).split('\n')[0].slice(0,140))}
    }
    if(op==='once')return;
    await sleep(30000);
  }while(true);
}
if(op==='preview'){
  const c=JSON.parse(readFileSync(join(homedir(),'.aglit-ai/world-any/config.json'),'utf8'));
  process.stdout.write(manifest(parse(args),c.header));
}
else if(op==='check'){requireWorker();requireReachable([]);console.log('Browser, disk and roster check passed')}
else if(op==='offer')offer(args);
else if(op==='serve'||op==='once')await serve();
else throw Error('Use offer, or serve on the registered source');
