import {savedPaint} from './roofArchive.js';
import {roofService,roofRequest,paintOnly} from '../../../buildings/architecture/roofs/roofServices.js';
import {visitEvidence} from './attributes.js';
import {preserved} from './handmade.js';
import {roofColours} from '../../../buildings/architecture/roofs/roofPatch.js';
import {tiers} from './laser.js';

// Get a small georeferenced patch for the current view. Image providers
// supply roofs and vegetation only. Glazing and walls use separate evidence.
function provider(lat,lon){
  if(lat>24&&lat<50&&lon> -125&&lon< -66||lat>51&&lat<72&&lon< -129||
     lat>18&&lat<23&&lon> -161&&lon< -154||lat>17&&lat<19&&lon> -68&&lon< -64)return 'usgs';
  const service=roofService(lat,lon);
  if(service)return service;
  if(lat>41&&lat<51.2&&lon> -5.2&&lon<9.7)return 'ign';
  if(lat>24&&lat<46&&lon>123&&lon<146)return 'gsi';
}
async function imagery(source,lat,lon,signal){
  // The sampler owns a copy of the pixels. Release the drawing surface on
  // every exit, including a failed export before its tiled retry starts.
  const canvas=document.createElement('canvas');
  try{return await composite(source,lat,lon,signal,canvas)}
  finally{canvas.width=canvas.height=0}
}
async function composite(source,lat,lon,signal,canvas){
  const rad=Math.PI/180,R=6378137,a=R*lon*rad,b=R*Math.asinh(Math.tan(lat*rad));
  const scale=Math.cos(lat*rad),d=520/scale,w=1024;
  const bbox=[a-d,b-d,a+d,b+d].map(v=>v.toFixed(2)).join(',');
  let ctx;
  const sources=[];
  async function draw(url,x=0,y=0,n=w){
    const tile=url.match(/\/(16|17)\/(\d+)\/(\d+)(?:\.jpg)?$/);
    const key='ortho/'+source+'/'+(tile?tile[0]:bbox);
    const store=visitEvidence();
    const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
    if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw Error('No coverage');
    const blob=await res.blob();
    if(signal.aborted)throw signal.reason;
    const bmp=await createImageBitmap(blob);
    try{
      if(signal.aborted)throw signal.reason;
      if(!ctx){
        canvas.width=canvas.height=w;
        ctx=canvas.getContext('2d',{willReadFrequently:true});
        if(!ctx)throw Error('Image canvas unavailable');
      }
      ctx.drawImage(bmp,x,y,n,n);
      sources.push(url);
      // Archive the original encoded image, never the blended canvas.
      // Respect freshness and keep a georeferenced pointer for other imagery.
      if(res)store?.then(m=>{
        if(!m||signal.aborted||!m.allowed(res))return;
        const merc=y=>Math.atan(Math.sinh(y/R))/rad;
        let bounds;
        if(tile){
          const factor=16384/2**Number(tile[1]),i=+tile[source==='gsi'?2:3],j=+tile[source==='gsi'?3:2];
          const lat=y=>merc(Math.PI*R*(1-y*factor/8192));
          bounds=[lat(j+1),i*factor*360/16384-180,lat(j),(i+1)*factor*360/16384-180];
        }else bounds=[merc(b-d),(a-d)/R/rad,merc(b+d),(a+d)/R/rad];
        const policy=res.headers.get('cache-control')||'';
        const age=Number(policy.match(/(?:^|,)[ ]*max-age=(\d+)/i)?.[1]||0);
        const life=Math.min(604800000,(age-Number(res.headers.get('age')||0))*1000);
        const keep=life>0&&!/no-cache/i.test(policy);
        const file=keep?blob:new Blob([url],{type:'text/uri-list'});
        m.save(key,source+' aerial '+(keep?'image':'reference'),bounds,url,file,keep?life:604800000);
      });
    }finally{bmp.close()}
  }
  if(source==='usgs-tiles'){
    // The export endpoint sometimes stalls. The provider also publishes
    // cacheable z16 tiles. Use the four around the nearest grid corner.
    const count=65536,i=count*(180+lon)/360,j=count*(1-b/Math.PI/R)/2;
    const u=Math.round(i)-1,v=Math.round(j)-1,span=2*Math.PI*R*scale/count;
    const requests=[];
    for(let y=0;y<2;y++)for(let x=0;x<2;x++)
      requests.push(draw('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/16/'+
        (v+y)+'/'+(u+x),x*512,y*512,512));
    const results=await Promise.allSettled(requests);
    if(results[Math.floor(i-u)+2*Math.floor(j-v)].status!=='fulfilled')throw Error('No coverage');
    return {sources,geo:[(i-u)/2,(j-v)/2,1/(2*span),1/(2*span)],data:ctx.getImageData(0,0,w,w).data,w};
  }
  if(source==='gsi'){
    // Take four tiles per side at z17, aligned to their own Mercator grid.
    const count=131072,i=count*(180+lon)/360,j=count*(1-b/Math.PI/R)/2;
    const u=Math.round(i)-2,v=Math.round(j)-2;
    const span=2*Math.PI*R*scale/count,tiles=[];
    for(let k=0;k<16;k++)tiles.push(draw('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/17/'+
      (u+k%4)+'/'+(v+(k>>2))+'.jpg',k%4*256,(k>>2)*256,256));
    const results=await Promise.allSettled(tiles);
    if(!results.some(r=>r.status==='fulfilled'))throw Error('No coverage');
    return {sources,geo:[(i-u)/4,(j-v)/4,1/(span*4),1/(span*4)],data:ctx.getImageData(0,0,w,w).data,w};
  }
  if(paintOnly(source))await draw(roofRequest(source,bbox,w));
  else if(source==='ign')await draw('https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ORTHOIMAGERY.ORTHOPHOTOS&STYLES=&CRS=EPSG:3857&BBOX='+bbox+'&WIDTH=1024&HEIGHT=1024&FORMAT=image/jpeg');
  else await draw('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/export?bbox='+bbox+'&bboxSR=3857&imageSR=3857&size=1024,1024&format=jpg&f=image');
  return {sources,geo:[.5,.5,1/1040,1/1040],data:ctx.getImageData(0,0,w,w).data,w};
}
export function ortho(frame,inside,changed){
  let image,job,loading,checked,retry=0,revision=0,nextExport=0;
  async function patchAt(source,lat,lon,signal){
    if(source!=='usgs')return imagery(source,lat,lon,signal);
    if(performance.now()>=nextExport){
      const attempt=new AbortController(),stop=()=>attempt.abort();
      signal.addEventListener('abort',stop,{once:true});
      const timeout=setTimeout(stop,1450);
      try{return await imagery(source,lat,lon,attempt.signal)}
      catch(e){
        if(signal.aborted)throw e;
        nextExport=performance.now()+120000;
      }finally{clearTimeout(timeout);signal.removeEventListener('abort',stop)}
    }
    return imagery('usgs-tiles',lat,lon,signal);
  }
  const scans=[];
  const paintCache=roofColours(frame,inside);
  const {sample,colour,evidence}=paintCache;
  async function survey(x,z){
    if(loading||location.hostname!=='localhost')return;
    const from={x,z,after:performance.now()+9000};
    if(checked){
      const d=Math.hypot(x-checked.x,z-checked.z);
      if(d<100||performance.now()<checked.after)return;
      // Fetch ahead of a moving player. Retain adjacent patches at turns.
      if(d<300){x+=215*(x-checked.x)/d;z+=215*(z-checked.z)/d}
    }
    const [lat,lon]=frame.coords(x,z);
    checked=from;
    const request=loading=new AbortController(),signal=request.signal;
    const timer=setTimeout(()=>request.abort(),16200);
    try{
      const url='/dev/survey?lat='+lat+'&lon='+lon;
      const response=await fetch(url,{signal,headers:{'X-World-Map':'1'}});
      const data=response.ok?await response.json():null;
      if(!data?.top||!data.ground||!(data.step>0)||loading!==request||signal.aborted)return;
      const width=(data.top[0]?.length-1)*data.step,height=(data.top.length-1)*data.step;
      if(width>0&&height>0&&width<=4000&&height<=4000){
        const [s,w]=frame.coords(x+data.x0,z+data.z0+height),[n,e]=frame.coords(x+data.x0+width,z+data.z0);
        visitEvidence()?.then(m=>{
          if(!m||signal.aborted)return;
          const file=m.allowed(response)?new Blob([JSON.stringify(data)],{type:'application/json'}):new Blob([url],{type:'text/uri-list'});
          m.save('surface/'+lat.toFixed(4)+'/'+lon.toFixed(4),'Dev elevation survey',[s,w,n,e],url,file);
        });
      }
      scans.unshift({...data,cx:x,cz:z});
      if(scans.length>4)scans.pop();
      revision++;changed();
    }catch{}finally{clearTimeout(timer);if(loading===request)loading=null}
  }
  function split(h){
    let scan,dist=Infinity;
    for(const s of scans){
      const d=Math.max(Math.abs(h.x-s.cx),Math.abs(h.z-s.cz));
      if(d<dist){dist=d;scan=s}
    }
    return tiers(h,scan,inside);
  }
  async function follow(x,z){
    if(job||performance.now()<retry)return;
    const [lat,lon]=frame.coords(x,z),source=provider(lat,lon);
    if(!source){retry=performance.now()+20000;return}
    if(source==='usgs')survey(x,z);
    if(image&&image.source===source&&Math.hypot(image.x-x,image.z-z)<(source==='gsi'?95:165))return;
    const request=job=new AbortController(),signal=request.signal;
    const timer=setTimeout(()=>request.abort(),paintOnly(source)?6500:3400);
    try{
      const patch=await patchAt(source,lat,lon,signal);
      if(job!==request||signal.aborted)return;
      if(paintOnly(source))retry=performance.now()+5000;
      image={x,z,source,...patch};paintCache.update(image);
      revision++;changed();
    }catch{if(job===request)retry=performance.now()+20000}
    finally{clearTimeout(timer);if(job===request)job=null}
  }
  // A green lawn is ground cover. Require stronger local contrast or
  // canopy shade before growing a tree, especially on athletic fields.
  function greenery(x,z){
    if(!image||paintOnly(image.source))return false;
    const p=sample(x,z);
    return p&&p.l>28&&p.l<192&&p.g>p.r*1.045&&p.g>p.b*1.105;
  }
  function roof(h){
    if(preserved(h)||h.authored||h.campusArt||h.styleInfo?.spec||h.model||h.lift&&!h.stepped||
       h.edited||h.profile||h.east||h.heritage||h.reviewedShell||h.roofEvidence)return h;
    const paint=colour(h)||savedPaint(h);
    // Do not put paint in h.tile. That field also protects mapped roof
    // forms and would suppress a fitted pitch or a regional wall finish.
    const painted=paint?{...h,roofPhoto:paint}:h;
    // Keep any fitted hardware. Only run the denser equipment pass
    // where a panel or vent could actually be installed.
    if(!image||paintOnly(image.source)||h.size<=180||h.fittings?.length||h.stepped&&!h.lift||!sample(h.x,h.z))return painted;
    const ring=h.rim[0],within=(x,z)=>inside(x,z,ring)&&!h.rim.slice(1).some(r=>inside(x,z,r));
    let yaw=0,longest=0,radius=0;
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length],len=Math.hypot(a-x,b-z);
      if(len>longest){longest=len;yaw=Math.atan2(z-b,a-x)}
      radius=Math.max(radius,Math.hypot(x-h.x,z-h.z));
    }
    if(radius>145||ring.length>240)return painted;
    const c=Math.cos(yaw),s=Math.sin(yaw),grid=[],step=Math.max(2,radius/34);
    for(let a=-radius;a<radius;a+=step)for(let d=-radius;d<radius;d+=step){
      const x=h.x+c*a+s*d,z=h.z-s*a+c*d,p=sample(x,z);
      if(p&&p.l>22&&p.l<247&&!(p.g>p.r*1.12&&p.g>p.b*1.14)&&within(x,z))grid.push({x,z,...p});
    }
    if(grid.length<5)return painted;
    grid.sort((a,b)=>a.l-b.l);
    const l=grid[Math.floor(grid.length*.8)].l;
    const fittings=[];
    if(l>100)for(const p of grid){
      if(p.l>l*.74||fittings.length>=Math.min(48,h.size/45))break;
      const {x,z}=p;
      if(!within(x+1,z)||!within(x-1,z)||!within(x,z+1)||!within(x,z-1))continue;
      const panel=p.b>=p.r*.94&&p.l<l*.63&&[1,-1].some(k=>sample(x+k*c*step,z-k*s*step)?.l<l*.63);
      if(panel||p.l>l*.62)fittings.push({x,z,panel,yaw});
    }

    // Only report photographic coverage for a contribution actually used.
    if(!fittings.length)return painted;
    const fittingSource=evidence(h,grid.length,'roof fittings');
    return {...painted,fittings,roofEvidence:fittingSource};
  }
  function plant(k,cell,trees,houses,roads,open){
    if(!image||paintOnly(image.source))return trees;
    const [a,b]=k.split(',').map(n=>Number(n)*cell),out=trees.slice();
    for(let x=a+4;x<a+cell;x+=8)for(let z=b+4;z<b+cell;z+=8){
      const p=sample(x,z);
      if(!p||p.g<p.r*1.04||p.g<p.b*1.1||p.l<28||p.l>121||!open(x,z))continue;
      if(p.l>83&&Math.abs(p.l-(sample(x+4,z)?.l??p.l))<13&&Math.abs(p.l-(sample(x,z+4)?.l??p.l))<13)continue;
      if(out.some(([u,v])=>Math.hypot(u-x,v-z)<5)||houses.some(h=>inside(x,z,h.rim[0])))continue;
      if(roads.some(([u,v,dx,dz,w])=>{
        const t=Math.min(.5,Math.max(-.5,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
        return Math.hypot(x-u-t*dx,z-v-t*dz)<w/2+1;
      }))continue;
      // The same ortho patch can distinguish a broad tree crown from a
      // narrow green strip by a house. Keep the canopy in the greenest
      // part of its cell instead of planting straight rows on an 8 m grid.
      let green=0,dx=0,dz=0;
      for(const [u,v] of [[-2,-2],[2,-2],[2,2],[-2,2]]){
        const q=sample(x+u,z+v);
        if(!q||q.l<23||q.l>148||q.g<q.r*1.045||q.g<q.b*1.09)continue;
        green++;dx+=u;dz+=v;
      }
      const a=x+dx/(green+1),b=z+dz/(green+1);
      const small=green<2;
      // The block's normal acceptance pass also rechecks road, rail,
      // building and burial-ground clearance at the adjusted position.
      if(!open(a,b)||out.some(([u,v])=>(a-u)**2+(b-v)**2<16))continue;
      out.push(small?[a,b,'garden','shrub']:[a,b,'park']);
    }
    return out;
  }
  return {follow,roof,plant,split,greenery,paintCache,get revision(){return revision},
    get busy(){return !!(job||loading)},
    reset(){
      loading?.abort();job?.abort();
      paintCache.update(null);
      scans.length=0;checked=loading=job=image=null;retry=0;revision++;
    }};
}
