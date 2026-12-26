// Dev serves immutable snapshots. Follow the published revision chain so a
// CSS or model update cannot mask a simultaneous gameplay change.
import {drawingEntries,installDrawings} from './berkeley/previewParts.js';
const poolFile='berkeley/memorialPool.js',seatFile='berkeley/poolSeats.js';
const renderers=new Map([
  ['src/berkeley/streetPilot.js','berkeley/streetPilot.js'],
  ['src/'+poolFile,poolFile],
  ['src/'+seatFile,seatFile],
  ['src/berkeley/waterDetail.js',poolFile],
  ['src/berkeley/roadside.js','berkeley/roadside.js'],
  ['src/berkeley/streetNames.js','berkeley/roadside.js'],
  ['src/berkeley/streetRegions.js','berkeley/roadside.js'],
  ['src/berkeley/facadeAppearance.js','berkeley/facadeAppearance.js'],
  ['src/berkeley/plants.js','berkeley/plants.js'],
  ['src/berkeley/crown.js','berkeley/plants.js']
]);
async function changes(from,to){
  const response=await fetch('/dev/log',{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('No revision history');
  const lines=(await response.text()).split('\n'),files=new Set();
  // tools/check/versions.mjs lists up to eight paths per publication.
  for(let i=lines.length-1;i>=0;i--){
    const row=lines[i].match(/^\S+ \[versions\] serving ([a-f0-9]{10}) instead of ([a-f0-9]{10}): \d+ files, changed (.+)$/);
    if(!row||row[1]!==to)continue;
    let names=row[3].replace(/ \(\d+ older problem\(s\).*$/,'');
    if(/ and \d+ more$/.test(names)){
      files.add('(truncated history)');
      names=names.replace(/ and \d+ more$/,'');
    }
    for(const name of names.split(', '))files.add(name);
    if(row[2]===from)return files;
    to=row[2];
  }
  // A gap still allows known edits from the tail of the chain to apply.
  if(!files.size)return null;
  files.add('(incomplete history)');
  return files;
}

async function style(file,url){
  const link=[...document.querySelectorAll('link[rel=stylesheet]')].find(l=>new URL(l.href).pathname.endsWith('/'+file));
  if(!link)return false;
  const next=link.cloneNode();
  next.href=url;
  await new Promise((ok,fail)=>{
    next.onload=()=>{link.remove();ok()};
    next.onerror=()=>{next.remove();fail(Error(file))};
    link.after(next);
  });
  return true;
}

const modelFile='src/berkeley/fieldModelVersion.json';
async function readModelVersion(id){
  const response=await fetch('/v/'+id+'/'+modelFile,{signal:AbortSignal.timeout(5000)});
  if(!response.ok)throw Error('Missing field model version');
  const {version}=await response.json();
  if(typeof version!=='string'||!(/^[a-f0-9]{24}$/).test(version))throw Error('Invalid field model version');
  return version;
}

const reviewed=new Map([
  ['berkeley/reviewed/arcade.js','arcade'],
  ['berkeley/reviewed/latimer.js','architecture'],
  ['berkeley/reviewed/pavilions.js','sculpt']
]);
const rooms=new Map([
  ['berkeley/cafeRoom.js','cafeRoom'],
  ['berkeley/inferredRoom.js','inferredRoom']
]);
for(const file of [...reviewed.keys(),...rooms.keys()])renderers.set('src/'+file,file);

// Native ESM retains immutable URLs until navigation. Bound each allowlisted
// renderer independently so a burst of façade edits cannot block room art.
const imports=new Map();
async function install(file,url,state){
  const count=imports.get(file)||0;
  if(count>=24)return false;
  const kind=reviewed.get(file),room=rooms.get(file);
  if(kind&&typeof state.swapReviewed!=='function')return false;
  imports.set(file,count+1);
  const m=await import(url);
  if(file===seatFile){
    if(typeof m.poolSeats!=='function'||m.poolSeats.constructor.name!=='Function')return false;
    state.pendingSeats={draw:m.poolSeats,id:url.split('/')[2]};
    return true;
  }
  if(file===poolFile){
    if(typeof m.memorialPool!=='function')return false;
    const water=await import(new URL('waterDetail.js',new URL(url,location.href)));
    const id=url.split('/')[2],release=id===state.initial?null:water.releaseWaterDetail;
    const pool={draw:m.memorialPool,release,id};
    state.swapPool?.(pool);
    state.pool=pool;
    return true;
  }
  if(kind)return typeof m[kind]==='function'&&state.swapReviewed(kind,m[kind])===true;
  if(room){
    if(typeof m[room]!=='function')return false;
    state[room]=m[room]; // Only the next entry uses the new factory.
  }else if(file==='berkeley/streetPilot.js'){
    if(!['streetPilot','akihabaraStorefronts','operaStorefronts'].every(
      name=>typeof m[name]==='function'&&m[name].constructor.name==='Function'))return false;
    state.storefronts=m;state.storefrontId=url.split('/')[2];
  }else if(file==='berkeley/facadeAppearance.js'){
    if(typeof m.decode!=='function'||Object.keys(m).length!==1)return false;
    state.facadeDecode=m.decode;state.facadeId=url.split('/')[2];
  }else if(file==='berkeley/plants.js'&&typeof m.plant==='function'&&typeof m.plantRadius==='function'){
    state.plants=m;state.streetId=url.split('/')[2];state.revision++;
  }else if(file==='berkeley/roadside.js'&&typeof m.furnish==='function'){
    state.roadside=m;state.streetId=url.split('/')[2];state.revision++;
  }else return false;
  return true;
}

async function swap(files,id,state){
  const base='/v/'+id+'/',changed=[],seen=new Set();
  let pending=false;
  const entries=drawingEntries(files);
  if(entries.size){
    try{
      await installDrawings(entries,base,state,imports);
      changed.push([...entries].join(', ')+' queued');
    }catch(error){
      pending=true;
      console.warn('[preview] Keeping previous scenery',error);
    }
  }
  for(const file of files){
    try{
      if(file===modelFile){
        const version=await readModelVersion(id);
        if(version!==state.fieldModel){
          state.fieldModel=version;
          changed.push('NN '+version.slice(0,8));
        }
      }else if(file==='src/berkeley/generatedFacades.json'){
        changed.push('façade data'); // liveFacades owns the poll
      }else if(renderers.has(file)){
        const entry=renderers.get(file);
        if(seen.has(entry))continue;
        seen.add(entry);
        if(await install(entry,base+'src/'+entry,state)){
          const when=rooms.has(entry)?' on next entry':entry===seatFile?' queued':entry===poolFile&&!state.swapPool?' on mount':'';
          changed.push(entry.split('/').pop()+when);
        }else pending=true;
      }else if(/^src\/[\w./-]+\.css$/.test(file)){
        if(await style(file,base+file))changed.push(file.split('/').pop());
        else pending=true;
      }else pending=true;
    }catch(error){
      // A bad renderer must not block other changes in this same snapshot.
      pending=true;
      console.warn('[preview] Manual update needed',file,error);
    }
  }
  return {pending,changed};
}

export function watch(state,G){
  const initial=new URL(import.meta.url).pathname.split('/')[2];
  if(!/^[a-f0-9]{10}$/.test(initial))return;
  state.initial=initial;
  // The initial request and every update use the exact published snapshot.
  // A late initial response must never overwrite a newer version.
  readModelVersion(initial).then(version=>{state.fieldModel??=version})
    .catch(error=>{state.fieldModel??='local';console.warn('[preview]',error)});
  const bar=document.createElement('div');
  bar.style.cssText='position:fixed;bottom:30px;left:8px;z-index:2147483000;display:flex;align-items:center;gap:3px;max-width:calc(100vw - 16px)';
  const badge=document.createElement('span'),apply=document.createElement('button'),toggle=document.createElement('button');
  for(const b of [badge,apply,toggle]){
    b.style.cssText='background:#122d35;color:white;font:12px system-ui;border:none;border-radius:8px;padding:5px 9px;touch-action:manipulation';
    if(b!==badge){b.type='button';b.style.cursor='pointer'}
    bar.append(b);
  }
  badge.setAttribute('role','status');
  for(const type of ['pointerdown','mousedown','touchstart','click','keydown'])bar.addEventListener(type,e=>e.stopPropagation());
  document.body.append(bar);
  const explicit=new URLSearchParams(location.search).get('hmr')==='1';
  const controls=()=>explicit||location.hash==='#dev';
  let last=initial,retried=false,pending=false,paused=false,applying=false,hideNotice;
  let shown,status='Live preview · '+initial;
  function display(text=status,brief=false){
    clearTimeout(hideNotice);
    const debug=controls();
    bar.style.display=debug||brief?'flex':'none';
    bar.style.pointerEvents=debug||pending?'auto':'none';
    badge.hidden=!debug&&pending&&text===status;
    badge.textContent=shown=text;
    apply.hidden=!debug&&!pending;
    apply.textContent=pending?'Apply update':'Reload';
    apply.title='Reload at your current World position. Open #dev to show this action again.';
    toggle.hidden=!debug;
    toggle.textContent=paused?'Resume':'Pause';
    if(!debug&&brief)hideNotice=setTimeout(()=>display(),pending?10000:3000);
  }
  function queueUpdate(reason){
    const first=!pending;
    pending=true;
    status=reason+' · update pending';
    if(!paused&&!applying&&(controls()||first))display(status,first);
  }
  window.addEventListener('hashchange',()=>{
    if(!controls())paused=false;
    display(paused?'Preview paused':status);
  });
  toggle.onclick=()=>{
    paused=!paused;
    display(paused?'Preview paused':status);
  };
  display();

  async function latest(){
    const response=await fetch('/health',{cache:'no-store',signal:AbortSignal.timeout(5000)});
    const {version:v}=await response.json();
    if(!response.ok||!/^[a-f0-9]{10}$/.test(v?.id))throw Error('No Dev version');
    return v;
  }
  function capture(){
    const p=G.player,a=document.activeElement;
    if(document.hidden||G.mode!=='play'||G.dialogue?.active||G.uiHold||G.sys.enteringWorld||
       p.state==='dead'||p.deck||p.seat||p.ride&&!p.ride.flight||G.sys.build?.isOpen?.()||G.sys.home?.tending||
       a?.isContentEditable||a?.matches('input,textarea,select')||
       document.querySelector('.L-modal.on,.menu-open,dialog[open],#craftui,#forgeui,.chatting,#gemo.on,.tc-busy,.rs-on'))return null;
    return G.sys.real?.hotSnapshot?.();
  }
  // This click is the only navigation path. A blocked attempt is never queued.
  apply.onclick=async event=>{
    if(!event.isTrusted||applying)return;
    applying=true;
    try{
      const v=await latest();
      if(v.newest?.state!=='served'){display('Build not ready · try again later',true);return}
      const snap=capture();
      if(!snap){display('Return to safe outdoor play and retry',true);return}
      sessionStorage.setItem('world-hot-resume-v1',JSON.stringify({id:v.id,stamp:Date.now(),...snap}));
      location.reload();
    }catch{display('Cannot resume · try again later',true)}
    finally{applying=false}
  };

  async function poll(){
    try{
      if(document.hidden||paused||applying)return;
      const v=await latest();
      if(paused||applying||document.hidden)return;
      if(state.partFailed){
        state.partFailed=false;
        queueUpdate('Scenery change failed');
      }
      if(state.facadeFailed){
        state.facadeFailed=false;
        queueUpdate('Façade change failed');
      }
      if(v.newest?.state!=='served'){
        if(controls())display((v.newest?.state==='held back'?'Preview held':'Waiting for build')+(pending?' · update pending':''));
        return;
      }
      if(last===v.id){if(controls()&&shown!==status)display();return}
      let files;
      try{files=await changes(last,v.id)}
      catch{
        if(paused||applying||document.hidden)return;
        // Keep the revision cursor for one normal poll after a transient failure.
        if(!retried){retried=true;return}
      }
      if(paused||applying||document.hidden)return;
      retried=false;
      // Track the last inspected revision separately from the sticky manual
      // update. Later compatible changes still target their own snapshot.
      last=v.id;
      if(!files){queueUpdate('Revision history unavailable');return}
      const result=await swap(files,v.id,state);
      const label=result.changed.length?'Preview · '+result.changed.join(', ')+' · '+last:'Build '+last;
      if(result.pending||pending)queueUpdate(label);
      else{
        status=label;
        if(!paused&&!applying)display(status,!!result.changed.length);
      }
    }catch{
      if(controls()&&!paused)display('Preview unavailable'+(pending?' · update pending':''));
    }finally{setTimeout(poll,document.hidden?10000:5000)}
  }
  setTimeout(poll,2500);
}
