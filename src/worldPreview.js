// Dev serves immutable snapshots. Follow the published revision chain so a
// CSS or model update cannot mask a simultaneous gameplay change.
import {shimmer} from './worldShimmer.js';
import {drawingEntries,installDrawings} from './berkeley/previewParts.js';
const poolFile='berkeley/memorialPool.js',seatFile='berkeley/poolSeats.js';
const renderers=new Map([
  ['src/worlds/earth/streets/streetPilot.js','worlds/earth/streets/streetPilot.js'],
  ['src/'+poolFile,poolFile],
  ['src/'+seatFile,seatFile],
  ['src/worlds/earth/water/waterDetail.js',poolFile],
  ['src/worlds/earth/streets/roadside.js','worlds/earth/streets/roadside.js'],
  ['src/berkeley/streetNames.js','worlds/earth/streets/roadside.js'],
  ['src/worlds/earth/streets/streetRegions.js','worlds/earth/streets/roadside.js'],
  ['src/worlds/earth/architecture/facadeAppearance.js','worlds/earth/architecture/facadeAppearance.js'],
  ['src/worlds/earth/ecology/plants.js','worlds/earth/ecology/plants.js'],
  ['src/berkeley/crown.js','worlds/earth/ecology/plants.js']
]);
async function changes(from,to,readOnly=false){
  const response=await fetch('/dev/log',{cache:'no-store',...(readOnly?{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'}:{}),signal:AbortSignal.timeout(5000)});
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
    if(from===null||row[2]===from)return files;
    to=row[2];
  }
  // A gap still allows known edits from the tail of the chain to apply.
  if(!files.size)return null;
  files.add('(incomplete history)');
  return files;
}

async function style(file,url,bounded=false){
  const link=[...document.querySelectorAll('link[rel=stylesheet]')].find(l=>new URL(l.href).pathname.endsWith('/'+file));
  if(!link)return false;
  const next=link.cloneNode();
  next.href=url;
  await new Promise((ok,fail)=>{
    const stop=()=>{next.onload=next.onerror=null;next.remove();fail(Error(file))};
    const timer=bounded?setTimeout(stop,8000):undefined;
    next.onload=()=>{clearTimeout(timer);link.remove();ok()};
    next.onerror=()=>{clearTimeout(timer);stop()};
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
  }else if(file==='worlds/earth/streets/streetPilot.js'){
    if(!['streetPilot','akihabaraStorefronts','operaStorefronts'].every(
      name=>typeof m[name]==='function'&&m[name].constructor.name==='Function'))return false;
    state.storefronts=m;state.storefrontId=url.split('/')[2];
  }else if(file==='worlds/earth/architecture/facadeAppearance.js'){
    if(typeof m.decode!=='function'||Object.keys(m).length!==1)return false;
    state.facadeDecode=m.decode;state.facadeId=url.split('/')[2];
  }else if(file==='worlds/earth/ecology/plants.js'&&typeof m.plant==='function'&&typeof m.plantRadius==='function'){
    state.plants=m;state.streetId=url.split('/')[2];state.revision++;
  }else if(file==='worlds/earth/streets/roadside.js'&&typeof m.furnish==='function'){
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

// The revision of the entry module is immutable. The local watcher can
// replace individual renderers, but its inspection cursor is not that revision.
function buildBadge(initial){
  const out=document.createElement('div');
  out.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:2147482999;max-width:96vw;width:max-content;background:#10232ee6;color:white;font:11px/1.45 system-ui;padding:2px 6px;border-radius:0 0 5px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none';
  out.setAttribute('role','status');
  document.body.append(out);
  let detail='',lastId;
  return (id,state,files)=>{
    if(id&&id!==lastId){lastId=id;detail=''}
    if(files!==undefined){
      const set=[...(files||[])],names=set.filter(p=>/^src\/(?:[\w-]+\/)*[\w.-]+\.(?:js|css)$/.test(p))
        .map(p=>p.split('/').pop()).filter(n=>n.length<=80);
      detail=names.length?' · '+names.slice(0,2).join(', ')+(names.length>2?' +'+(names.length-2):''):'';
      if(!files||set.some(p=>p.startsWith('(')))detail+=' · partial history';
      else if(!names.length)detail=' · no listed JS/CSS';
    }
    const label='Page '+initial+' · '+(id?'Dev '+id:'Dev ?')+' · '+state+(id?detail:'');
    if(out.textContent!==label)out.textContent=label;
  };
}

export function observeBuild(){
  const initial=new URL(import.meta.url).pathname.split('/')[2];
  if(!/^[a-f0-9]{10}$/.test(initial))return;
  const show=buildBadge(initial);
  const fixedReview=()=>{
    const query=new URLSearchParams(location.search);
    return query.has('qaVersion')||query.get('qaFixed')==='1';
  };
  const pinned=fixedReview();
  const sheets=new Map(['src/ui.css','src/entry.css','src/worlds/dwamptopia/creatures/huntui.css'].map(file=>[file,initial]));
  let scanned,timer,busy=false,nextAt=0,styles=initial,result='';
  const schedule=()=>{timer=setTimeout(check,Math.max(0,nextAt-performance.now()))};
  async function check(){
    if(document.hidden||busy)return;
    busy=true;nextAt=performance.now()+30000;
    try{
      const r=await fetch('/health',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)});
      if(!r.ok)throw Error();
      const {version:v}=await r.json();
      if(typeof v?.id!=='string'||!/^[a-f0-9]{10}$/.test(v.id))throw Error();
      if(document.hidden)return;
      const ready=v.newest?.state==='served';
      if(scanned!==v.id){
        show(v.id,'checking changes');
        const files=await changes(v.id===styles?null:styles,v.id,true).catch(()=>null);
        if(document.hidden)return;
        result=v.id===styles?(styles===initial?'same build':'styles current'):'reload needed';
        // A complete, single-sheet delta only. Keep the previous link on
        // error. Never mix new styles with a changed JS dependency graph.
        const sheet=files?.size===1?[...files][0]:null;
        if(!pinned&&ready&&styles!==v.id&&sheets.has(sheet)&&!fixedReview()){
          const before=location.origin+'/v/'+sheets.get(sheet)+'/'+sheet;
          const links=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>new URL(l.href).pathname.endsWith('/'+sheet));
          if(links.length===1&&links[0].href===before&&!links[0].disabled){
            if(await style(sheet,'/v/'+v.id+'/'+sheet,true).catch(()=>false)){
              sheets.set(sheet,v.id);styles=v.id;
              result='styles applied';
            }
          }
        }
        show(v.id,result,files);
        scanned=v.id;
      }
      const current=styles===initial?'':'CSS '+styles+' · ';
      show(v.id,current+(pinned?'pinned · ':'')+(pinned&&result==='reload needed'?'new session needed':result)+(ready?'':' · build held'));
    }catch{show(null,'unavailable')}
    finally{busy=false;if(!document.hidden)schedule()}
  }
  document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden&&!busy)schedule()});
  show(null,'checking');
  nextAt=performance.now()+1500;schedule();
}

// Dev-only, tab-local interruption evidence. No coordinates, account data,
// network reports or save changes. Missing pagehide is not proof of OOM.
function watchTouchExit(state,G){
  const key='world.dev.touchExit.v1';
  let lost=false,closing=false,wasFlying=false;
  function record(){
    try{
      if(closing||document.hidden||(!lost&&G.mode!=='play')){
        sessionStorage.removeItem(key);
        return;
      }
      const memory=G.three?.renderer?.info?.memory;
      wasFlying=!!G.player?.ride?.rocket;
      const altitude=G.sys?.real?.altitude;
      const flight=G.sys?.space?'orbit':Number.isFinite(altitude)?Math.round(altitude)+' m':'takeoff';
      sessionStorage.setItem(key,JSON.stringify({at:Date.now(),lost,flight:wasFlying?flight:undefined,
        textures:memory?.textures, shapes:memory?.geometries}));
    }catch{}
  }
  try{
    const previous=JSON.parse(sessionStorage.getItem(key));
    sessionStorage.removeItem(key);
    const age=Date.now()-previous?.at;
    if(age>=0&&age<60000&&!window.opener){
      state.previousExit=previous.lost?'Graphics context lost':
        document.wasDiscarded?'Tab discarded':'Play interrupted without page exit';
      const badge=document.getElementById('dev-version');
      if(badge){
        const note=document.createElement('span');
        const numbers=Number.isSafeInteger(previous.textures)&&Number.isSafeInteger(previous.shapes)
          ? ' · '+previous.textures+' textures, '+previous.shapes+' shapes':'';
        const flight=previous.flight?' · Rocket '+previous.flight:'';
        note.textContent=state.previousExit+flight+numbers;
        note.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);padding:5px 9px;background:#122d35;color:white;border-radius:8px;font:12px system-ui;max-width:90vw;width:max-content;text-align:center;pointer-events:none';
        // Append separately because the version badge replaces its own text.
        note.style.zIndex='2147483000';
        document.body.append(note);
        setTimeout(()=>note.remove(),30000);
      }
    }
  }catch{}
  const canvas=document.getElementById('game-canvas');
  canvas?.addEventListener('webglcontextlost',()=>{lost=true;record()});
  canvas?.addEventListener('webglcontextrestored',()=>{lost=false;record()});
  window.addEventListener('pagehide',()=>{closing=true;record()});
  window.addEventListener('pageshow',()=>{closing=false;record()});
  document.addEventListener('visibilitychange',record);
  // Retain the last flight phase locally even on a short ascent.
  let tick=0;
  setInterval(()=>{
    if(++tick%5===0||wasFlying||G.player?.ride?.rocket)record();
  },1000);
  record();
}

export function watch(state,G){
  const initial=new URL(import.meta.url).pathname.split('/')[2];
  if(!/^[a-f0-9]{10}$/.test(initial))return;
  state.initial=initial;
  state.shimmer=roots=>shimmer(roots,G.three.camera);
  const info=new URLSearchParams(location.search).get('dev')==='1'?buildBadge(initial):null;
  info?.(null,'checking');
  // The initial request and every update use the exact published snapshot.
  // A late initial response must never overwrite a newer version.
  readModelVersion(initial).then(version=>{state.fieldModel??=version})
    .catch(error=>{state.fieldModel??='local';console.warn('[preview]',error)});
  const bar=document.createElement('div');bar.id='world-preview-controls';
  bar.style.cssText='position:fixed;bottom:30px;left:8px;z-index:2147483000;display:flex;align-items:center;gap:3px;max-width:calc(100vw - 16px)';
  // A pending update used to put a trusted one-tap reload over the movement stick.
  // Keep ordinary touch notices passive. Explicit Dev controls still allow applying.
  const touch=globalThis.matchMedia?.('(any-pointer: coarse)').matches===true;
  if(touch){
    if(state.sharedPreview&&window===window.top)watchTouchExit(state,G);
    Object.assign(bar.style,{bottom:'auto',top:'calc(env(safe-area-inset-top, 0px) + 26px)',left:'50%',transform:'translateX(-50%)',width:'max-content'});
    // The server's version label also becomes clickable on missing scenery.
    const version=document.getElementById('dev-version');
    version?.addEventListener('click',event=>{
      if(G.mode==='play'&&!window.confirm('Reload World to get the latest build?')){
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },true);
  }
  const badge=document.createElement('span'),apply=document.createElement('button'),toggle=document.createElement('button');
  for(const b of [badge,apply,toggle]){
    b.style.cssText='background:#122d35;color:white;font:12px system-ui;border:none;border-radius:8px;padding:5px 9px;touch-action:manipulation';
    if(b!==badge){b.type='button';b.style.cursor='pointer'}
    bar.append(b);
  }
  badge.setAttribute('role','status');
  for(const type of ['pointerdown','mousedown','touchstart','click','keydown'])bar.addEventListener(type,e=>e.stopPropagation());
  document.body.append(bar);
  const hmr=new URLSearchParams(location.search).get('hmr');
  const explicit=hmr==='1';
  // Avoid keeping both versions of a streamed scene alive on a phone.
  // The current build remains playable. A manual refresh gets the next one.
  const pinned=hmr==='0'||(touch&&!explicit);
  const controls=()=>explicit||location.hash==='#dev';
  let last=initial,retried=false,pending=false,paused=false,applying=false,hideNotice;
  let shown,status='Live preview · '+initial;
  function display(text=status,brief=false){
    clearTimeout(hideNotice);
    const debug=controls();
    bar.style.display=debug||brief?'flex':'none';
    const passive=touch&&!debug;
    bar.style.pointerEvents=debug||(pending&&!passive)?'auto':'none';
    badge.hidden=!passive&&!debug&&pending&&text===status;
    shown=text;
    badge.textContent=passive&&pending?'Update available · refresh when ready':text;
    apply.hidden=!debug&&(!pending||passive);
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
    info?.(null,paused?'paused':'checking');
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
    if(!event.isTrusted||applying||apply.hidden)return;
    if(touch&&!window.confirm('Reload World at your current position?'))return;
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
      info?.(v.id,v.newest?.state!=='served'?'build held':pending?'reload needed':
        last!==v.id?'checking':last===initial?'same build':'preview checked');
      if(v.newest?.state!=='served'){
        if(controls())display((v.newest?.state==='held back'?'Preview held':'Waiting for build')+(pending?' · update pending':''));
        return;
      }
      if(last===v.id){if(controls()&&shown!==status)display();return}
      if(pinned){
        last=v.id;
        queueUpdate('New build available');
        info?.(last,'refresh when ready');
        return;
      }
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
      if(!files){info?.(last,'reload needed',null);queueUpdate('Revision history unavailable');return}
      const result=await swap(files,v.id,state);
      if(!result.pending && result.changed.some(name=>!name.endsWith('.css') && !/ on (mount|next entry)$/.test(name))){
        state.sceneUpdate={id:v.id,time:performance.now()};
      }
      if(!paused)info?.(last,result.pending||pending?'reload needed':'preview checked',files);
      const label=result.changed.length?'Preview · '+result.changed.join(', ')+' · '+last:'Build '+last;
      if(result.pending||pending)queueUpdate(label);
      else{
        status=label;
        if(!paused&&!applying)display(status,!!result.changed.length);
      }
    }catch{
      if(!paused)info?.(null,'unavailable');
      if(controls()&&!paused)display('Preview unavailable'+(pending?' · update pending':''));
    }finally{setTimeout(poll,document.hidden?10000:5000)}
  }
  setTimeout(poll,2500);
}
