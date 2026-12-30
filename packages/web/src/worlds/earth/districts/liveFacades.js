import {preserved} from './handmade.js';
import {packagedFacades} from './surveyAssets.js';
import {captureDraws,affected,swapped,validateDraw} from './previewParts.js';
import {decode} from '../../../buildings/architecture/facadeAppearance.js';
import {hasPlan} from './reviewed/campus.js';
// Pin packaged clients to their release. Only the loopback Dev server
// exposes a changing file. Never poll the CDN or request the private study.
import * as T from 'three';

function release(meshes) {
  for (const mesh of meshes) {
    mesh.removeFromParent();
    if (mesh.isInstancedMesh) mesh.dispose(); // shared cube and material
    else mesh.geometry.dispose();
  }
}

export function liveFacades(list, styles, architecture, redraw, onCampus, modelHud, ground) {
  const watch = ['127.0.0.1','localhost','[::1]'].includes(location.hostname) &&
    !!document.getElementById('dev-version');
  const preview=(watch||globalThis.worldPreview?.sharedPreview)&&globalThis.worldPreview;
  const appearance=()=>preview?.facadeDecode||decode;
  let seen=appearance();
  function visualFit(make,b,p,signature){
    if(make===decode)return make(b,p,signature);
    try{
      const fit=make(b,p,signature);
      if(fit?.signature!==signature||!Number.isFinite(fit.wall)||!Number.isFinite(fit.roof)||
         typeof fit.decorate!=='function'||typeof fit.eaves!=='function'||typeof fit.colour!=='function')
        throw Error('Incompatible facade appearance');
      return fit;
    }catch(error){
      // An invalid prediction can fail both decoders. Only flag a version
      // mismatch when the original renderer accepts this same wall.
      decode(b,p,signature);
      preview.facadeFailed=true;
      throw Object.assign(Error('Incompatible facade update',{cause:error}),{facadeUpdate:true});
    }
  }
  // The field renderer holds this callback for the lifetime of the district.
  // Footprint copies share their rim arrays with streets' source houses.
  function fieldDecode(b,p,signature){
    const fit=visualFit(appearance(),b,p,signature);
    if(preview)(preview.fittedRims??=new WeakSet()).add(b.rim);
    return fit;
  }
  const sourceURL = watch ? '/src/worlds/earth/districts/generatedFacades.json' : new URL('./generatedFacades.json',import.meta.url);
  const eligible = new Map(), pending = new Set(), owner = new Map();
  const fits = new Map(), estimates = new Map(), mounted = new Map();
  const get=b=>fits.get(b)??estimates.get(b);
  // Index only the wall spans with predictions. A large hall can have a
  // nearby storefront even when the centre of its footprint is far away.
  function campusDecode(b,p,signature){
    const make=appearance(),fit=visualFit(make,b,p,signature),edges=new Map();
    if(preview)fit.appearance=make;
    function edge(r,i){
      const ring=b.rim[r],start=ring[i];
      if(edges.has(start))return;
      const [x,z]=start,[a,c]=ring[(i+1)%ring.length],u=a-x,v=c-z;
      edges.set(start,{x,z,u,v,inv:1/(u*u+v*v||1)});
    }
    for(const [r,i,panes] of p.learned)if(panes.length)edge(r,i);
    for(const [r,i] of p.openings||[])edge(r,i);
    let lastX,lastZ,distance;
    fit.distanceSq=(px,pz)=>{
      if(px===lastX&&pz===lastZ)return distance;
      lastX=px;lastZ=pz;distance=Infinity;
      for(const {x,z,u,v,inv} of edges.values()){
        const dx=px-x,dz=pz-z,t=Math.max(0,Math.min(1,(dx*u+dz*v)*inv));
        distance=Math.min(distance,(dx-t*u)**2+(dz-t*v)**2);
      }
      return distance;
    };
    return fit;
  }
  function protectedFit(b,p,signature,make=fieldDecode){
    if(!b.outlets?.length)return make(b,p,signature);
    // Protect the whole width of each existing storefront, including the
    // canopy and sign. Keep upper storeys and the rest of that wall eligible.
    const shops=b.outlets.map(({front:f})=>{
      const [x,z]=b.rim[0][f.i];
      return {i:f.i,d:Math.hypot(f.a-x,f.c-z),radius:Math.min(f.l/2,3.7)+.4,
        top:ground(f.a,f.c)+4.25-b.base};
    });
    const blocked=(r,i,d,w,bottom)=>r===0&&shops.some(shop=>i===shop.i&&
      Math.abs(shop.d-d/10)<shop.radius+w/20&&bottom<shop.top);
    const learned=p.learned.map(([r,i,panes])=>[r,i,panes.filter(([d,y,w,h])=>
      !blocked(r,i,d,w,(y-h/2)/10))]);
    if(!learned.some(([, ,panes])=>panes.length))return;
    // Doors stand on local grade, which may be far below this shell's base.
    const openings=(p.openings||[]).filter(([r,i,d,w])=>!blocked(r,i,d,w,-Infinity));
    return make(b,{...p,learned,openings},signature);
  }
  const campus={
    allowed,get,appliedFit:b=>applied?.get(b),
    *candidates(version){
      if(!onCampus()||request&&next===0)return;
      for(const b of owner.keys()){
        if(!fits.has(b)&&estimates.get(b)?.version!==version&&allowed(b))yield b;
      }
    },
    apply(b,p,version){
      if(closed||!allowed(b)||fits.has(b)||!owner.has(b))return;
      try{
        const signature=JSON.stringify(p),prior=estimates.get(b);
        if(prior?.signature===signature){prior.version=version;return}
        const fit=protectedFit(b,p,signature,campusDecode);
        if(!fit)return;
        fit.estimated=true;fit.version=version;
        estimates.set(b,fit);
        pending.add(owner.get(b));
      }catch(error){
        if(location.hash==='#dev')console.warn('[campus] Skipped estimate',b.name,error);
      }
    }
  };
  const applied=watch&&modelHud?new Map():null;
  let removeHud;
  for (const [i,b] of list.entries()) {
    if (preserved(b) || hasPlan(b) || b.residence || !b.styleInfo || b.styleInfo.mode || b.styleInfo.spec || b.styleInfo.west || b.styleInfo.north || b.authored ||
        b.profile || b.campusArt || b.steps || b.model || b.part || b.colonnade ||
        (!watch&&(b.outlets?.length||b.tenants?.length)) || b.name==='Alumni House' ||
        b.name==='Physics North & Physics South' ||
        b.name==='Stanley Hall' || b.name==='Campbell Hall' || b.name==='Evans Hall' || b.name==='The Campanile (Sather Tower)') continue;
    eligible.set(b.x+','+b.z,{i,b});
  }
  function allowed(b) {
    const row = eligible.get(b.x+','+b.z);
    if (row?.b !== b) return false;
    const s = styles[row.i];
    return s.design==='auto' && !s.tiles && s.pitch===100;
  }
  let tag='', next=0, request=null, closed=false, fading=null, count=0;
  async function poll() {
    const abort = request = new AbortController(), timer = setTimeout(()=>abort.abort(),6000);
    try {
      let rows = packagedFacades();
      if (!rows) {
        const options = {
          cache:watch?'no-cache':'default', signal:abort.signal, headers:tag ? {'If-None-Match':tag} : {}
        };
        let response;
        if(watch)response=await fetch('/dev/campus-facades',{...options,headers:{...options.headers,'X-World-Map':'1'}});
        if(!response||response.status===404)response=await fetch(sourceURL,options);
        if (response.status===304) return;
        if (!response.ok) throw Error('Facade source unavailable');
        if (tag && response.headers.get('ETag')===tag) return;
        rows = await response.json();
        tag = response.headers.get('ETag') || '';
      }
      if (closed) return;
      if (!Array.isArray(rows)) throw Error('Invalid facade response');
      const current = new Map();
      for (const row of rows) {
        if (!Array.isArray(row) || row.length !== 3) throw Error('Invalid facade row');
        const [x,z,p] = row;
        // Unreviewed predictions stay on loopback dev servers.
        if(p?.experimental===1&&!watch)continue;
        const b = eligible.get(x+','+z)?.b;
        if (!b || !allowed(b)) continue;
        const prior = fits.get(b), signature = JSON.stringify(p);
        try {
          const fit=prior?.signature===signature ? prior : protectedFit(b,p,signature,campusDecode);
          if(fit)current.set(b,fit);
        } catch {
          if(prior)current.set(b,prior);
          if (location.hash==='#dev') console.warn('[campus] Invalid facade fit',b.name);
        }
      }
      // Never consume a partial response or lose updates while a batch is fading.
      for (const b of new Set([...fits.keys(),...current.keys()])) {
        const fit = current.get(b);
        if (fit?.signature === fits.get(b)?.signature) continue;
        if (fit) fits.set(b,fit); else fits.delete(b);
        const batch = owner.get(b);
        if (batch) pending.add(batch);
      }
      if (location.hash==='#dev') console.info('[campus] Available facade fits:',fits.size);
    } catch (error) {
      // Keep the last complete snapshot and its ETag across outages.
      // A valid empty response can still deliberately remove all fits.
      if(!closed&&location.hash==='#dev')console.warn('[campus] Keeping previous fits',error);
    }
    finally { clearTimeout(timer); request=null; next=watch?performance.now()+5500:Infinity; }
  }
  function invalidate(changed){
    for(const batch of new Set(owner.values()))if(affected(batch.used,changed)){
      batch.redraw=preview.artId;
      pending.add(batch);
    }
  }
  function mount(source,bake,used) {
    const first=architecture.children.length;
    bake(architecture);
    const batch={source, meshes:architecture.children.slice(first),used,redraw:affected(used,preview?.drawings)&&preview.artId};
    for (const b of source) owner.set(b,batch);
    // The first bake is always the original survey. Stage fits separately
    // even when the response arrived before this zone was mounted.
    if (batch.redraw||source.some(b=>get(b))) pending.add(batch);
  }
  // Fade only retired draw data. The new opaque shell and colliders stay
  // continuously in place. Keep at most one extra batch alive at any time.
  // The last disposed Three material also releases its shader program.
  // Reuse transparent variants across a burst of updates, never geometry.
  const overlays = new Map();
  let expireAt = 0;
  function finish(clear=false) {
    if (fading) release(fading.meshes);
    fading=null;
    if (clear || overlays.size>8) {
      for (const material of overlays.values()) material.dispose();
      overlays.clear();
    }
  }
  let queuedAt=0;
  function tick(freeFrame, onCampus, busy, x, z) {
    if (!onCampus) { if (fading || overlays.size) finish(true); return false; }
    const now = performance.now();
    if (!fading && overlays.size && now>=expireAt) finish(true);
    if (!document.hidden && !closed && !request && now >= next && !fading) void poll();
    if (fading) {
      const t = Math.min(1,(now-fading.start)/280);
      if (t>=1) finish();
      else for (const material of overlays.values()) material.opacity=1-t*t*(3-2*t);
      return false;
    }
    // Reuse the normal nearest-first queue and fade. Only decode the
    // selected batch, even when several edits arrived while away.
    if(preview&&seen!==appearance()){
      seen=appearance();
      for(const b of mounted.keys())pending.add(owner.get(b));
    }
    if (!pending.size) { queuedAt=0; return false; }
    // A consistently slow device should still get its nearest replacement.
    // Never share a frame with a building bake, even after a long wait.
    if (!queuedAt) queuedAt=now;
    if (!freeFrame || (busy && now-queuedAt<3500)) return false;
    queuedAt=0;
    let batch, best=Infinity;
    // Compare the mounted and desired fits only when a frame is free.
    // Unchanged neighbours in the same mesh must not raise its priority.
    for(const candidate of pending){
      let nearest=Infinity;
      for(const b of candidate.source){
        if(candidate.redraw)nearest=Math.min(nearest,(b.x-x)**2+(b.z-z)**2);
        const before=mounted.get(b),after=get(b);
        if(before===after&&(!preview||!after||after.appearance===seen))continue;
        if(after)nearest=Math.min(nearest,after.distanceSq(x,z));
        if(before)nearest=Math.min(nearest,before.distanceSq(x,z));
      }
      if(nearest===Infinity)pending.delete(candidate);
      else if(nearest<best){best=nearest;batch=candidate}
    }
    if (!batch) return false;
    pending.delete(batch);
    const art=batch.redraw;
    batch.redraw=false;
    if (!batch.source.every(allowed) || (!art && !batch.replaced && !batch.source.some(b=>get(b)))) return false;
    // Decode the entire batch before publishing any changed fits. Keep
    // their original identities for the next edit if a later bake fails.
    const changes=new Map();
    function restore(){
      for(const [b,previous] of changes)(previous.estimated?estimates:fits).set(b,previous);
    }
    if(preview){
      try{
        for(const b of batch.source){
          const previous=get(b);
          if(!previous||previous.appearance===seen)continue;
          const fit=protectedFit(b,JSON.parse(previous.signature),previous.signature,campusDecode);
          if(previous.estimated){fit.estimated=true;fit.version=previous.version}
          changes.set(b,previous);
          (previous.estimated?estimates:fits).set(b,fit);
        }
      }catch(error){
        restore();
        preview.facadeFailed=true;
        console.warn('[campus] Keeping the mounted facade',error);
        return false;
      }
    }
    const repaint=changes.size>0;
    const staged = new T.Group();
    if(applied)staged.userData.modelApplied=new Set();
    let replacement,used;
    try {
      try {
        used=captureDraws(preview,true,()=>redraw(batch.source,staged));
        if (!staged.children.length) throw Error('Empty facade batch');
        if(art||repaint)validateDraw(staged);
      } catch (error) {
        restore();
        release(staged.children.slice());
        staged.userData.modelApplied?.clear();
        staged.userData.interiorDoors?.clear();
        if(art||affected(batch.used,preview?.drawings)){
          preview.partFailed=true;
          console.warn('[preview] Keeping mounted campus batch',error);
          return false;
        }
        // Keep the previous mounted estimate if its replacement cannot bake.
        if(!repaint&&batch.source.some(b=>mounted.get(b)?.estimated&&estimates.get(b)!==mounted.get(b))){
          for(const b of batch.source)if(mounted.get(b)?.estimated)estimates.set(b,mounted.get(b));
          console.warn('[campus] Retaining previous estimates',error);
          return false;
        }
        if(repaint){
          preview.facadeFailed=true;
          console.warn('[campus] Keeping the mounted facade',error);
          return false;
        }
        // Discard failed replacements before rebuilding from the original
        // survey. The mounted geometry stays in the scene until this succeeds.
        for (const b of batch.source) {fits.delete(b);estimates.delete(b)}
        if (location.hash==='#dev') console.warn('[campus] Restoring survey',error);
        if (!batch.replaced) return false;
        redraw(batch.source,staged);
        if (!staged.children.length) return false;
      }
      for (const mesh of batch.meshes) {
        const base = mesh.material;
        if (overlays.has(base)) continue;
        const overlay = base.clone();
        overlay.onBeforeCompile = base.onBeforeCompile;
        overlay.customProgramCacheKey = base.customProgramCacheKey;
        overlay.transparent = true;
        // The opaque replacement already occludes the back of the shell.
        overlay.forceSinglePass = true;
        overlay.depthWrite = false;
        overlay.polygonOffset = true;
        overlay.polygonOffsetFactor = overlay.polygonOffsetUnits = -1;
        overlays.set(base,overlay);
      }
      replacement=staged.children.slice();
      architecture.add(...replacement);
    } catch (error) {
      restore();
      release(replacement || staged.children.slice());
      finish(true);
      console.warn('[campus] Keeping the previous facade',error);
      return false;
    }
    fading = {start:performance.now(), meshes:batch.meshes};
    expireAt = fading.start + 20000;
    for (const mesh of batch.meshes) {
      mesh.material=overlays.get(mesh.material);
      mesh.material.opacity=1;
      mesh.castShadow=false;
    }
    if(art||repaint)swapped(preview,'campus',batch.source.map(b=>b.name),batch.meshes[0]?.uuid,replacement[0].uuid,art||preview.facadeId,replacement);
    if(used)batch.used=used;
    batch.meshes=replacement;
    for(const [b,doors] of staged.userData.interiorDoors||[])b.interiorDoors=doors;
    for(const b of batch.source){
      const fit=get(b);
      if(fit)mounted.set(b,fit);else mounted.delete(b);
    }
    batch.replaced=batch.source.some(b=>mounted.has(b));
    // Commit the diagnostic counters only once the complete batch mounted.
    // Failed redraws leave the previous batch and its counters untouched.
    if(applied){
      for(const b of batch.source)applied.delete(b);
      for(const b of staged.userData.modelApplied)applied.set(b,get(b));
    }
    count++;
    if (location.hash==='#dev') console.info('[campus] Updated facade batch',count,batch.source.map(b=>b.name));
    return true;
  }
  function reset() {
    closed=true;
    removeHud?.();
    applied?.clear();
    request?.abort();
    finish(true);
    pending.clear();owner.clear();fits.clear();estimates.clear();mounted.clear();
  }
  if (watch && !document.hidden) void poll();
  if(applied){
    try{
      removeHud=modelHud({applied,decode:protectedFit,onCampus,campus});
    }catch(error){console.error('[campus] Local inference unavailable',error)}
  }
  // Once a pinned file is resolved, batch unaffected buildings normally.
  const editable=b=>allowed(b)&&(watch||preview||next===0||fits.has(b));
  return {allowed:editable, mount, tick, reset, get, invalidate};
}
