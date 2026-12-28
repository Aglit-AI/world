import {shopDoorOffset,shopElevation} from './shops.js';
import {entryInside,fitEntry,sideRoom,landingHeight} from './entryFit.js';
import * as T from 'three';
import {storefront} from '../business.js';
import {nearestBusiness} from '../businessMatch.js';
import {C,G,emit,on} from '../core.js';
import {addBench} from '../benches.js';
import {connectEntry} from './uscDoor.js';
import {leaveyLanding} from './uscLeaveyPlans.js';
import {leaveyRooms} from './uscLeaveyRooms.js';
import {bovardFoot} from './uscBovardPlans.js';
import {uscArrival} from './uscArrival.js';
import {chemistryEntry} from './chemistryRooms.js';
import {streetBudget} from './streetBudget.js';
import {openThreshold} from './openThreshold.js';
import {foyerVenues} from './foyerVenues.js';
import {scenicHost,scenicVenue} from './hewlettScenic.js';
import {playhouse} from './playhouseFoyer.js';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {unionSite,unionYaw} from './sproulFootprints.js';
import {haasEntry} from './haasFoyer.js';

// Upper Sproul entrance and two-storey height from mlk.js, aligned to the
// OSM footprint in sproulFootprints.js. Layout and furnishings illustrative.
const site=(u,v=0)=>unionSite(u,37.7+v);

function lobby(origin,floor){
  const group=new T.Group(),store=createStore(),kit=miniature(),slab=kit.box;
  const [x,z]=site(0),y=origin.y+floor;
  group.name='MLK Student Union · Illustrative public lobby';
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=unionYaw;
  function solid(u,v,w,d,lo=-Infinity,top=Infinity){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,unionYaw,lo,top,'smooth'));
  }
  const navy='#173558',gold='#f3bf54',oak='#a26640',stone='#decfb8';
  slab(stone,-9,-.1,0,18,.2,20);
  slab('#fff1d7',-9,9.9,0,18,.2,20);
  solid(-9,0,18,20,y+9.8,y+10);
  slab(stone,-18.2,4.9,0,.4,9.8,20);
  solid(-18.2,0,.4,20);
  // This solid helper takes absolute lower/upper heights, unlike the cafés.
  const opening=2.4,head=2.76,wing=(20-opening)/2;
  slab(stone,.2,(head+9.8)/2,0,.4,9.8-head,opening);
  solid(.2,0,.4,opening,y+head,y+9.8);
  for(const sign of [-1,1]){
    slab(navy,-9,4.9,10.2*sign,18,9.8,.4);
    solid(-9,10.2*sign,18,.4);
    slab(gold,-9,.012,sign*2,18,.024,.09);
    slab(oak,-9,4.55,sign*9.7,18,.45,.6);
    for(let i=0;i<6;i++){
      const u=-1.5-3*i;
      slab('#99c4ce',u,7,sign*9.96,2.72,4,.06);
      slab('#fff7d8',u,9.73,sign*4,.32,.12,6);
    }
    for(const u of [-6,-12]){
      const v=sign*6;
      slab(oak,u,.23,v,3,.46,1);
      slab('#437182',u,.54,v,3,.16,1);
      slab('#437182',u,.86,v+sign*.44,3,.62,.13);
      solid(u,v,3,1,-Infinity,y+1.17);
    }
    const jamb=sign*(opening+wing)/2;
    slab(stone,.2,4.9,jamb,.4,9.8,wing);
    solid(.2,jamb,.4,wing,y,y+9.8);
    slab(navy,-.05,head/2,sign*(opening/2+.05),.1,head,.1);
  }
  slab(navy,-15,.54,0,1.24,1.08,6);
  slab(oak,-15,1.14,0,1.4,.12,6.2);
  solid(-15,0,1.4,6.2,-Infinity,y+1.2);
  for(let i=-12;i<=12;i++)slab(oak,-17.9,4.9,i*.74,.18,9.8,.27);

  // One tiny atlas for both signs. No external assets or live lights.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=navy;ctx.fillRect(0,0,512,128);
  ctx.textAlign='center';ctx.fillStyle=gold;ctx.font='bold 42px sans-serif';
  ctx.fillText('MLK Student Union',256,48,488);
  ctx.fillText('EXIT · Upper Sproul',256,112,488);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map});
  for(const exit of [false,true]){
    const geometry=new T.PlaneGeometry(exit?5:8,exit?.625:1);
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)+(exit?0:1))/2);
    const sign=new T.Mesh(geometry,material);
    sign.rotation.y=(exit?-1:1)*Math.PI/2;
    sign.position.set(exit?-.15:-17.7,exit?3.45:3,0);
    group.add(sign);
  }
  const mesh=kit.mesh(group);
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveIntensity=.12;
  return {group,store,floor,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    for(const part of group.children)part.geometry.dispose();
    mesh.material.dispose();material.dispose();map.dispose();
  }};
}

// Public venues only. Use the exact fitted storefront in this district,
// not the POI pin, which is usually somewhere inside the host building.
// Dimensions below describe the illustrative room, in game metres.
const cafes=[
  {id:'qualcomm-cafe',host:'Sutardja Dai Hall (CITRIS)',tenant:'Qualcomm Cafe',name:'Qualcomm Café'}
];
async function createCafe(...args){
  const cafeRoom=globalThis.worldPreview?.cafeRoom??(await import('./cafeRoom.js')).cafeRoom;
  return cafeRoom(...args);
}
import {vlsbApproach} from './vlsbCourt.js';
import {westArrivals} from './westArrivals.js';
import {coryEntry} from './coryHall.js';
function publicVenues(district){
  const venues=[{id:'mlk-lobby',name:'MLK lobby',site,yaw:unionYaw,depth:18,half:10,
    ceiling:9.8,radius:2.8,offset:.5,exit:'Upper Sproul',create:lobby}];
  for(const cafe of cafes){
    const host=district.list.find(b=>b.name===cafe.host);
    const shop=host?.outlets?.find(o=>o.name===cafe.tenant&&o.theme.type==='coffee');
    if(!shop)continue;
    const {a,c,nx,nz,l}=shop.front;
    // Match the timber door panel in amenities.storefront.
    const shift=shopDoorOffset(shop);
    const x=a+nz*shift,z=c-nx*shift;
    venues.push({...cafe,site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],
      yaw:Math.atan2(-nz,nx),depth:10,half:4.5,ceiling:4.6,radius:1.25,offset:.84,
      exit:'Sutardja Dai Hall plaza',create:createCafe});
  }
  const entrance=district.city.userData.cafeEntrance;
  if(entrance){
    const {x,z,normal,name,floor}=entrance,nx=Math.sin(normal),nz=Math.cos(normal);
    venues.push({id:'etch-va-cafe',tenant:name,name:'V&A Café',floor,portal:entrance,doorType:'sliding',
      site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],yaw:normal-Math.PI/2,
      depth:10,half:4.5,ceiling:4.6,radius:1.05,offset:0,
      exit:'Etcheverry Plaza',approach:2.1,create:createCafe});
  }
  return venues;
}

// An inferred room is a ground-floor slice of the footprint behind a drawn
// doorway. Test the centreline and both sides, including courtyard cutouts.
function inferredEntry(b,door,shop){
  let {x,z,normal}=door;
  if(shop){
    const {a,c,nx,nz,l,yaw}=shop.front;
    const shift=shopDoorOffset(shop);
    x=a+nz*shift;z=c-nx*shift;normal=yaw;
  }
  if(!Number.isFinite(x+z+normal)||b.height<3||!b.rim?.length)return;
  const nx=Math.sin(normal),nz=Math.cos(normal);
  const site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
  const inside=entryInside(b,site);
  // The fitted west doors project beyond the surveyed wall line.
  // Sample from the lining inwards. Keep the drawn threshold fixed.
  const reveal=shop?0:b.name==='Evans Hall'&&Math.hypot(x+20.8,z+168.6)<.85?1.5:
    b.name==='Physics North & Physics South'&&Math.hypot(x-23.9,z+67.5)<.85 ? .5:0;
  if(inside(.6,0)||!inside(-.65-reveal,0))return;
  if(!shop&&door.id==='usc-leavey-front'){
    // Require the approach, the entire cross hall and the study bay to
    // fit this exact streamed ring before offering a continuous entrance.
    for(const [v0,v1,d0,d1] of [[-2.02,2.02,.2,1.2],[-1.7,1.7,1.2,14],[1.7,15,4,9],[15,22.4,4,18]]){
      for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)
        if(!inside(-d0-(d1-d0)*i/10,v0+(v1-v0)*j/10))return;
    }
    let core=true;
    for(const [a,d0,d1] of [[2.65,13,18.8],[1.35,18.8,22.4]]){
      for(let i=0;i<=12;i++)for(const v of [-a,0,a])
        if(!inside(-d0-(d1-d0)*i/12,v))core=false;
    }
    let landing=core;
    if(core)for(let i=0;i<=8;i++)for(const v of [-leaveyLanding.half,0,leaveyLanding.half]){
      const {start,end}=leaveyLanding;
      if(!inside(-start-(end-start)*i/8,v))landing=false;
    }
    return {name:b.name,site,doorType:'unknown',yaw:normal-Math.PI/2,outward:normal,
      depth:landing?leaveyLanding.end:core?22.4:18,half:22.4,ceiling:3.25,offset:.8,radius:1,inferred:true,
      exit:'Entrance Pavilion',create:(origin,floor,site,yaw)=>connectEntry(door,leaveyRooms(origin,floor,site,yaw,core,landing,door.leaveyGround))};
  }
  if(!shop&&(door.id==='usc-bovard-east'||door.id==='usc-doheny-front'||door.id==='usc-bovard-front')){
    const bovard=door.id!=='usc-doheny-front',half=bovard?4.4:4,depth=bovard?12:13;
    for(let d=1;d<=depth;d++)if(!inside(-d,0)||!inside(-d,half)||!inside(-d,-half))return;
    let branches=bovard;
    if(branches)for(const sign of [-1,1]){
      for(let i=0;i<=12;i++)for(const depth of [9.4,11,12.7])
        if(!inside(-depth,sign*(4.4+6.1*i/12)))branches=false;
      for(let i=0;i<=10;i++)for(const v of [5.8,6.75,7.7])
        if(!inside(-4.5-4.9*i/10,sign*v))branches=false;
      const {across,depth:axis,width}=bovardFoot;
      for(const v of [7.7,8,across+.18])for(const offset of [-1,0,1])
        if(!inside(-axis+offset*(width/2+.18),sign*v))branches=false;
    }
    // Cover Bovard's occupied rectangles, including notches and courtyard rings.
    let audience=branches&&b.height>=13.5;
    if(audience){
      const start=bovardFoot.across,turn=start+4.65,end=turn+1.85;
      const boxes=[[-4.4,4.4,0,9.4],[-10.5,10.5,9.4,12.7],
        [-13.3,13.3,12.7,31.8],[-7.8,7.8,31.8,33.51]];
      // Mirror the vestibule, upper deck, stair room, turn slab and three walls.
      for(const [a,c,d,e] of [[5.8,7.7,4.5,9.4],[5.8,start,5.42,9.4],
        [start,end,5.5,9.22],[turn,end,5.48,9.24],[5.87,14.67,5.34,5.5],
        [14.56,14.74,5.39,9.33],[turn,end,9.235,9.385],
        [7.7,start+.18,bovardFoot.depth-bovardFoot.width/2-.18,bovardFoot.depth+bovardFoot.width/2+.18]])
        boxes.push([a,c,d,e],[-c,-a,d,e]);
      // Invert site(-d,v) once. An inside centre suffices if no rim edge
      // enters the open rectangle. Allow tangency at the entrance threshold.
      const rings=b.rim.map(r=>r.map(([X,Z])=>[(Z-z)*nx-(X-x)*nz,(x-X)*nx+(z-Z)*nz]));
      audience=boxes.every(([l,r,n,f])=>{
        const v=(l+r)/2,d=(n+f)/2,eps=1e-7;
        if(!inside(-d,v))return false;
        for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [a,b0]=ring[j],[c,e]=ring[i],dx=c-a,dy=e-b0;
          if(Math.max(a,c)<=l+eps||Math.min(a,c)>=r-eps||
             Math.max(b0,e)<=n+eps||Math.min(b0,e)>=f-eps)continue;
          // Remaining separating axis is the edge normal.
          if(Math.abs((v-a)*dy-(d-b0)*dx)<
             (r-l-2*eps)*Math.abs(dy)/2+(f-n-2*eps)*Math.abs(dx)/2)return false;
        }
        return true;
      });
    }
    let extended=!bovard;
    // Keep the shorter arrival in simplified tiles missing either wing.
    if(extended)for(const [left,right,near,far] of [[-4,4,13,19],[-20.4,14.8,10,15.2],[5,14.8,15.2,21.8]]){
      for(let i=0;i<=24;i++)for(let j=0;j<=6;j++)
        if(!inside(-near-(far-near)*j/6,left+(right-left)*i/24))extended=false;
    }
    // No through-route if either glazed span was lost to tile simplification.
    let reading=!!(extended&&door.reference?.side&&door.reference?.end);
    if(reading)for(const [left,right,near,far] of [[-20.4,-15.4,15.2,20.2],[-25.6,-11,20.2,64]]){
      for(let i=0;i<=10;i++)for(let j=0;j<=24;j++)
        if(!inside(-near-(far-near)*j/24,left+(right-left)*i/10))reading=false;
    }
    return {name:b.name,site,doorType:'unknown',yaw:normal-Math.PI/2,outward:normal,
      depth:audience?33.5:branches?12.7:extended?21.8:depth,half:audience?14.75:branches?10.5:extended?20.4:half,ceiling:audience?13.5:bovard?5.4:reading?10.5:7,offset:.8,radius:1,inferred:true,
      exit:bovard?'Trousdale Parkway':'Alumni Park',
      async create(...args){
        const house=audience?(await import('./bovardHouse.js')).house:null;
        const room=uscArrival(...args.slice(0,4),bovard,extended,reading,branches,door.id==='usc-bovard-east',house);
        return connectEntry(door,room);
      }};
  }
  // A small single-tenant entry need not accommodate the full-size
  // furniture plan. Keep the 2.4 m threshold and both jambs intact.
  // Door heights are local to each entrance. A building on a slope
  // can have several distinct landing levels on the same footprint.
  const sill=shop?undefined:door.uscSill??door.chemSill??door.havilandSill??door.y;
  const floor=Number.isFinite(sill)?sill:undefined;
  const portico=floor!=null&&!door.id&&door.uscSill==null&&door.chemSill==null;
  const ordinary=!b.styleInfo?.durant&&b.styleInfo?.haviland!=='haviland'&&!door.id&&!b.campusArt&&!b.model&&!b.authored&&!b.profile&&!b.protected&&!(b.detailTier<=2);
  const use=b.use||b.metadata?.use;
  if(ordinary&&!shop&&/^(roof|carport|shed|ruins|construction|greenhouse|silo|bridge|storage_tank|grandstand|transformer_tower)$/.test(use))return;
  const shift=shop?Math.abs(shopDoorOffset(shop)):0;
  const limit=ordinary&&shop?Math.min(7,Math.max(1.5,shop.front.l/2-shift)):7;
  const fit=fitEntry(inside,ordinary,limit,reveal);
  if(!fit)return;
  const {depth}=fit;
  let {best}=fit;
  if(!shop){
    if(b.name==='Giauque Hall'||b.name==='Melvin Calvin Laboratory'||b.name==='Calvin Laboratory')return;
    const arrival=chemistryEntry(b,door,site,depth,best);
    if(arrival)return arrival;
  }
  // Use only a mounted Scenic door. Leave the shell, controls and other
  // entrances with their existing owners. The room is an estimated fit.
  if(!shop&&b.name==='Graduate Theological Union Hewlett Library'&&
     Math.hypot(b.x+355.6,b.z+386.6)<1&&nx<-.95&&depth>=12&&best>=6){
    return {name:'Hewlett Library',site,doorType:door.doorType??'unknown',
      yaw:normal-Math.PI/2,outward:normal,depth:12,half:6,ceiling:3.5,
      offset:.8,radius:1,exit:'Scenic Avenue',inferred:true,
      async create(...args){
        const {hewlettReading}=await import('./hewlettReading.js');
        return hewlettReading(...args);
      }};
  }
  // map-ref: cal-soda-arrivals
  // L3 west and L4 east are generated entrance halls, NOT traced floor plans.
  // Historical EECS reference for L3 only, reviewed 2026-12-27:
  // https://people.eecs.berkeley.edu/~sequin/soda/f3.flpl.gif
  // See reviewed/campus.js for the two estimated door anchors. West alignment
  // remains disputed. Neither sheet supplied the playable hallway dimensions,
  // benches, walls or connections. No floor-wide layout is mounted here.
  const level=door.id==='cal-soda-3'?3:door.id==='cal-soda-4'?4:0;
  if(level)best=Math.min(best,2.55);
  const dwelling=ordinary&&!shop&&/^(house|detached|semidetached_house|terrace|bungalow|cabin)$/.test(use)&&(!b.kind||b.kind==='residential');
  const kind=level?'hallway':shop?shop.theme.type:dwelling?'house':b.kind||(/library/i.test(b.name)?'library':/school|college|university/i.test(b.name)?'school':!b.name&&b.height<=13?'residential':'office');
  const levels=b.levels||b.styleInfo?.floors||Math.max(1,Math.round(b.height/3.6));
  const ceiling=level?3.35:Math.max(3,Math.min(5,b.height/levels-.2));
  const label=level?'Soda Hall · L'+level:shop?.name||b.name||(shop?'Shop':'Lobby');
  const name=label.length>28?label.slice(0,27)+'…':label;
  const doorType=door.doorType??shop?.listing?.door??b.doorType??'unknown';
  // Use only display glass that was actually drawn on this face. Solid
  // service doors and private entries stay opaque unless marked sliding.
  const display=ordinary&&shop&&shift===0&&
    !/^(garage|overhead|loading|service|solid|wood|metal|emergency|exit)$/i.test(doorType);
  const glazedEntry=ordinary&&(shop||door.glazedEntry||doorType==='sliding')&&
    !/^(garage|overhead|loading|service|solid|wood|metal|emergency|exit)$/i.test(doorType);
  const returns=[];
  if(ordinary&&door.returnPanes)for(const p of door.returnPanes){
    // A side pane must be on the exterior edge just beyond the fitted
    // wall. Never turn an internal partition into a window.
    const dx=p.x-x,dz=p.z-z,u=dx*nx+dz*nz,v=dz*nx-dx*nz;
    const side=Math.sign(v),gap=Math.abs(v)-best;
    if(gap<-.01||gap>.28||side*(p.nz*nx-p.nx*nz)<.9999||
       u+p.width/2>-.26||u-p.width/2< -depth+.22)continue;
    returns.push({...p,id:'side-'+returns.length,v:u,side,plane:v});
  }
  const previewGlass=ordinary&&(glazedEntry||returns.length>0||!shop&&door.streetPanes?.length>0);
  return {name,site,doorType,glazedEntry,previewGlass,sideWindows:returns,ordinaryShell:ordinary,portico,floor,yaw:normal-Math.PI/2,outward:normal,depth,half:best,ceiling,level,
    offset:.8,radius:1,exit:level===3?'Etcheverry Plaza':level===4?'Le Roy Avenue':'Outside',inferred:true,
    async create(...args){
      if(!shop&&!level&&['Evans Hall','McCone Hall','Earl F. Cheit Hall','Chou Hall (North Academic Building)','Campbell Hall','Physics North & Physics South'].includes(b.name)){
        const {eastArrival}=await import('./eastArrival.js');
        const arrival=eastArrival(...args.slice(0,4),b.name,depth,2*best,ceiling);
        if(arrival)return arrival;
      }
      const inferredRoom=globalThis.worldPreview?.inferredRoom??(await import('./inferredRoom.js')).inferredRoom;
      // The general room loader also passes an assembly callback after
      // the AbortSignal. The inferred builder expects dimensions there.
      const wing=ordinary&&!shop&&!b.outlets?.length&&/^(school|education|university|college|academic|office|civic|hotel|library|business|residential)$/i.test(kind)
        ?sideRoom(b,site,best,depth):undefined;
      const panes=!shop&&!level?[...(door.streetPanes||[])]:[];
      if(display){
        const layout=shopElevation(shop,args[1]);
        const edge=shop.theme.estimated?layout.edge:Math.min(best-.14,layout.edge);
        if(layout.windows&&edge>=2.04&&edge<=best-.1&&layout.hi<=ceiling-.1)for(const side of [-1,1]){
          panes.push({id:side,v:side*(edge+layout.inner)/2,width:edge-layout.inner,
            lo:args[1]+layout.lo,hi:args[1]+layout.hi,display:true,lit:layout.lit,
            framed:!!shop.theme.estimated,pair:edge>3.45});
        }
      }
      if(returns.length)for(const p of returns)if(wing?.side!==p.side)panes.push(p);
      return inferredRoom(...args.slice(0,6),{depth,width:2*best,ceiling,kind,level,tenant:!!shop,
        theme:shop?.theme,compact:best<2.5||depth<5,seed:b.seed,ordinary,fabric:b.fabric||b.streetscape?.fabric,
        streetPanes:panes,wing});
    }};
}

// Hand-built interiors share the exterior's real door frame, including the
// threshold elevation. A Maps result is an approach on the pavement.
// Only look for compatible room geometry on mount. Never replace the
// physics store during a visit. Normal game builds keep their pinned imports.
async function currentRoom(pinned,origin,floor,site,yaw,assemble){
  const build=pinned.doeReadingRoom;
  // A newer Dev module has a different core.js. Keep the host clock, input
  // and player together with its scene and collision store on either path.
  const host={G,T,box,createStore,createSolids,assemble};
  if(document.getElementById('dev-version') && location.hostname==='world.dev.aglit.ai'){
    try{
      const response=await fetch('/health',{cache:'no-store',signal:AbortSignal.timeout(1200)});
      const {version}=await response.json();
      if(response.ok && /^[a-f0-9]{10}$/.test(version?.id)){
        const path='/v/'+version.id+'/src/berkeley/doeReadingRoom.js';
        if(!import.meta.url.includes('/v/'+version.id+'/')){
          const current=await import(path);
          if(current.roomAPI===pinned.roomAPI && typeof current.doeReadingRoom==='function')
            return current.doeReadingRoom(origin,floor,site,yaw,host);
        }
      }
    }catch(error){console.warn('[World] Keeping bundled Doe room',error)}
  }
  return build(origin,floor,site,yaw,host);
}

function authoredVenues(district,sites){
  const venues=[];
  // The district streams the baked walls after the pilot starts. Keep
  // only the authored hosts and bind to their live threshold on mount.
  for(const host of district.list){
    if(scenicHost(host)){
      venues.push(scenicVenue(host,inferredEntry));
      continue;
    }
    if(host.campusArt?.id===61 && host.name==='Zellerbach Playhouse'){
      venues.push(playhouse(host));
      continue;
    }
    const wing=host.name==='Moffitt Undergraduate Library'?29:host.name==='Bancroft Library'?22:
      host.name==='C V Starr East Asian Library'?11:host.name==='Wheeler Hall'?122:0;
    const id=wing?'campus-slot-'+wing:host.name==='Doe Memorial Library'?'cal-doe-main':
      host.name==='The Campanile (Sather Tower)'?'cal-sather-north':
      host.name==='Valley Life Sciences Building'?'cal-vlsb-north':
      host.name==='Hearst Memorial Mining Building'?'cal-hmmb-south':null;
    if(!id)continue;
    const venue={id,wing,name:host.name,authored:true,host,offset:.78,radius:1.75,yaw:0,
      site:()=>[host.x,host.z],
      bind(){
        const doe=id==='cal-doe-main';
        const door=doe?host.entry:host.doors?.find(d=>wing?d.primary:d.id===id);
        if(doe&&(door?.id!==id||!Number.isFinite(host.landing)))return false;
        if(!door)return false;
        if(this.threshold===door)return true;
        const {x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
        this.threshold=door;
        this.site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
        this.yaw=normal-Math.PI/2;this.outward=normal;
        this.floor=door.y;this.doorType=door.doorType??'unknown';
        [this.x,this.z]=this.site(this.offset);
        if(wing===122){
          this.floor=host.landing??door.y;
          Object.assign(this,{depth:39.7,half:18,ceiling:7.2,drop:2.88,doorType:'hinged',
            async create(origin,floor,site,yaw){
              const {wheelerHall}=await import('./wheelerHall.js');
              return wheelerHall(origin,floor,site,yaw,{T,box,createStore,createSolids,env:G.env});
            }});
        }else if(wing){
          const [depth,half,ceiling]=wing===11?[18,5.5,7.7]:wing===22?[12,4,4.45]:wing===29?[22,16,12.12]:[10,9.5,3.5];
          Object.assign(this,{depth,half,ceiling,doorType:'sliding',
            async create(origin,floor,site,yaw){
              const {libraryWing}=await import('./libraryWing.js');
              return libraryWing(wing,origin,floor,site,yaw,{T,box,createStore,createSolids});
            }});
        }else if(doe){
          this.floor=host.landing;
          Object.assign(this,{depth:33.7,half:33.2,ceiling:21.5,
            async create(origin,floor,site,yaw,name,signal,assemble){
              const pinned=await import('./doeReadingRoom.js');
              return currentRoom(pinned,origin,floor,site,yaw,assemble);
            }});
        }else if(door.stairs){
          Object.assign(this,{depth:10,half:3.72,ceiling:4.3,
            async create(origin,floor,site,yaw,name){
              const {satherLobby}=await import('./satherLobby.js');
              return satherLobby(origin,floor,site,yaw,name,door);
            }});
        }else{
          const gallery=sites.find(g=>g.gallery===door.gallery);
          if(!gallery)return false;
          this.name=gallery.name;
          attachGallery(this,gallery);
        }
        return true;
      }};
    venue.bind();
    venues.push(venue);
  }
  for(const gallery of sites){
    if(gallery.campus||!gallery.wall)continue;
    const {normal,loc}=gallery.wall,nx=Math.sin(normal),nz=Math.cos(normal);
    const venue={id:'gallery-'+gallery.gallery,authored:true,remote:true,name:gallery.name,
      yaw:normal-Math.PI/2,doorType:gallery.wall.doorType??'unknown',offset:.75,radius:1.8,
      site(u,v=0){
        const [x,z]=district.frame.position(...loc);
        return [x+nx*u-nz*v,z+nz*u+nx*v];
      }};
    attachGallery(venue,gallery);
    venues.push(venue);
  }
  return venues;
}

function attachGallery(venue,gallery){
  venue.gallery=gallery;
  venue.create=async(origin,floor,site,yaw,name,signal,assemble)=>{
    const {walkGallery}=await import('./museumRooms.js');
    return walkGallery(gallery,origin,floor,site,yaw,signal,venue.threshold,assemble);
  };
}

export function interiorPilot(root,origin,district,ground,remember,galleries=[]){
  let loading;
  // Stream the museum shell before mounting the matching display room.
  function releaseFront(v){
    v.preparing=null;
    if(!v.front)return;
    if(street?.venue===v){if(room)leave();else clearStreet()}
    const {sources}=G.sys.climb.solids,index=sources.indexOf(v.front.store);
    if(index>=0)sources.splice(index,1);
    v.front.dispose();v.front=null;
  }
  function approachFront(v,d2){
    if(d2>94*94||district.frame.home){
      if(room?.venue!==v)releaseFront(v);
      return;
    }
    if(v.preparing||d2>76*76||room?.venue===v||performance.now()<v.frontRetryAt)return;
    const [x,z]=v.site(0);
    if(v.front){
      if(v.front.gradeCurrent?.()??(Math.abs(ground(x,z,true)-v.front.y)<.22))return;
      releaseFront(v);
    }
    const token=v.preparing={};
    import('./museumApproach.js').then(({museumApproach})=>{
      if(v.preparing!==token||!active)return;
      const front=museumApproach(v,origin,ground);
      v.frontRetryAt=0;
      v.front=front;
      G.three.scene.add(front.group);
      G.sys.climb.addSource(front.store);
    }).catch(error=>{
      if(v.preparing===token){
        // Failed module imports can stay rejected for the life of a tab.
        v.frontRetryAt=performance.now()+30000;
        console.warn('[World] Museum frontage unavailable',error);
      }
    }).finally(()=>{if(v.preparing===token)v.preparing=null});
  }
  let room=null,offTravel,readyAt=0,pending=false,ticket=0,active=false;
  const foyers=foyerVenues(district.list,inferredEntry);
  const venues=[...foyers.venues,...authoredVenues(district,galleries),...publicVenues(district),...haasEntry(district)];
  const mallEntry=venues.find(v=>v.gallery?.mallCourt);
  for(const door of district.city.userData.shopEntrances||[]){
    venues.push({id:door.id,tenant:door.name,name:door.name,source:door,
      site:()=>[door.x,door.z],yaw:door.normal-Math.PI/2,radius:1,infoOnly:true});
  }
  venues.push(...westArrivals(district.list,ground));
  venues.push(...coryEntry(district,ground));
  // Pick the closest compatible pin for each built-in entrance, independent of map order.
  const claimed=new Set();
  const outlets=district.list.flatMap(h=>h.outlets||[]).filter(s=>s.listing?.node);
  for(const venue of venues){
    if(!venue.tenant||venue.source)continue;
    const [x,z]=venue.site(venue.offset);
    const match=nearestBusiness(venue.tenant,{},outlets,s=>Math.hypot(x-s.x,z-s.z),20);
    if(match&&!claimed.has(match)){
      venue.source=match;
      claimed.add(match);
    }
  }
  // A mapped food business can be visited even without an interior or a menu.
  for(const host of district.list)for(const shop of host.outlets||[]){
    if(!shop.listing?.node||claimed.has(shop))continue;
    const {a,c,nx,nz,yaw,l}=shop.front;
    const shift=shopDoorOffset(shop);
    venues.push({id:'shop-node-'+shop.listing.node,tenant:shop.name,name:shop.name,source:shop,
      mappedShop:true,yaw:yaw-Math.PI/2,site:u=>[a+nx*u+nz*shift,c+nz*u-nx*shift],offset:.8,radius:1.25,
      prepare(){
        const plan=shop.eave-ground(a,c)>=3.01&&inferredEntry(host,shop,shop);
        if(plan)Object.assign(this,plan);
        this.infoOnly=!plan;
        this.prepare=null;
      }});
  }
  for(const venue of venues){
    const [x,z]=venue.site(venue.offset);
    venue.x=x;venue.z=z;venue.outward=venue.yaw+Math.PI/2;
    venue.door={id:venue.id,kind:'door',x:origin.x+x,z:origin.z+z,y:0,
      radius:venue.radius,auto:false,enabled:false,use:()=>listing(venue)};
  }
  // Keep a single reusable interaction for nearby ordinary buildings.
  // Candidate records belong to the mounted block and expire with it.
  const plans=new WeakMap();
  const inferred={id:'public-room',inferred:true,radius:1};
  const dynamic=inferred.door={id:inferred.id,kind:'door',radius:inferred.radius,auto:false,enabled:false,use:()=>listing(inferred)};
  const all=[...venues,inferred];
  // Window visibility follows the occupied wall, independently of the
  // door prompt. Measure only on the exterior side of a fitted window.
  function streetDistance(plan,a,b,x,z){
    const dx=a-x,dz=b-z;
    const nx=Math.sin(plan.outward),nz=Math.cos(plan.outward);
    const normal=dx*nx+dz*nz,tangent=Math.max(0,Math.abs(dz*nx-dx*nz)-(plan.half||0));
    let distance=normal>=-.95?normal*normal+tangent*tangent:Infinity;
    for(const p of plan.sideWindows||[]){
      const u=a-p.x,v=b-p.z;
      if(u*p.nx+v*p.nz>=-.25)distance=Math.min(distance,u*u+v*v);
    }
    return distance;
  }
  let searchAt=0;
  function scan(a,b){
    const hits=[];
    function consider(host){
      if(scenicHost(host)||host.name==='Wheeler Hall')return;
      if((host.x-a)**2+(host.z-b)**2>((host.radius||0)+13)**2)return;
      for(const door of host.interiorDoors??host.doors??[]){
        if(host.campusArt?.id===61 && host.name==='Zellerbach Playhouse' && door.primary)continue;
        if(door.stairs||door.gallery||foyers.bound.has(door))continue;
        const d=(door.x-a)**2+(door.z-b)**2;
        if((d<30||d<625&&door.returnPanes?.length||d<225&&(door.glazedEntry||door.streetPanes?.length))&&Number.isFinite(door.normal))hits.push({host,door,d});
      }
      for(const shop of host.outlets||[]){
        if(shop.listing?.node&&district.frame.home&&district.list.includes(host))continue;
        const {a:x,c:z}=shop.front;
        const d=(x-a)**2+(z-b)**2;
        if(d<(shop.returnPanes?.length?625:225))hits.push({host,door:shop,shop,d});
      }
    }
    if(district.frame.home)for(const host of district.list)consider(host);
    for(const block of district.city.children){
      const buildings=block.userData.publicDoors;
      if(buildings)for(const host of buildings)consider(host);
    }
    let nearest=null,source=null,best=196;
    for(const {host,door,shop} of hits){
      if(!plans.has(door)){
        let plan=inferredEntry(host,door,shop);
        if(plan?.create&&!shop&&!door.id&&plan.floor==null){
          const level=landingHeight(plan.site,origin,district.climb,ground(...plan.site(0),true));
          if(level!=null){plan.floor=level;plan.portico=true}
        }
        // Even a narrow shop with no safe interior can have a listing.
        if(shop?.name&&(!plan||shop.eave-ground(shop.front.a,shop.front.c)<3.01)){
          const {a,c,nx,nz,yaw,l}=shop.front;
          const shift=shopDoorOffset(shop);
          plan={name:shop.name,site:()=>[a+nx*.8+nz*shift,c+nz*.8-nx*shift],outward:yaw,offset:0};
        }
        plans.set(door,plan);
      }
      const plan=plans.get(door);
      if(!plan)continue;
      const [x,z]=plan.site(plan.offset);
      const doorD=(x-a)**2+(z-b)**2;
      const d=plan.previewGlass?streetDistance(plan,a,b,x,z):doorD;
      if(d>196||d>16&&!plan.previewGlass||Math.abs(origin.y+(door.uscSill??door.chemSill??plan.floor??ground(x,z))-G.player.pos.y)>2.4)continue;
      // Never offer a door through the back of a wall.
      const facing=(a-x)*Math.sin(plan.outward)+(b-z)*Math.cos(plan.outward)>=-.75;
      if(!plan.previewGlass&&!facing)continue;
      const score=doorD<6&&facing?doorD-7:d*(street?.venue===inferred&&inferred.source===door ? .65 : 1);
      if(score<best){nearest=plan;source=door;best=score}
    }
    if(!nearest){
      dynamic.available=dynamic.enabled=false;
      if(G.focus===dynamic)G.focus=null;
      return;
    }
    if(inferred.source!==source||!dynamic.available){
      // Do not rebind a live preview to another address.
      if(street?.venue===inferred&&inferred.source!==source)clearStreet();
      const [x,z]=nearest.site(nearest.offset);
      const tenant=source.front?source.name:null;
      // Do not carry room-specific fields over to the next reusable door.
      for(const key of Object.keys(inferred))if(!['id','door','radius','inferred'].includes(key))delete inferred[key];
      Object.assign(inferred,nearest,{source,x,z,tenant,infoOnly:!nearest.create});
      Object.assign(dynamic,{available:true,radius:tenant?1.25:1,x:origin.x+x,z:origin.z+z});
      prompt(inferred);
    }
  }
  // V&A has a structural opening and sliding doors in northside.js.
  // Door leaves stay on the building. Furnishings exist only during a visit.
  const cafe=venues.find(v=>v.portal);
  let walk=null;
  function insideCafe(){
    if(!walk)return false;
    const p=G.player.pos,dx=p.x-cafe.door.x,dz=p.z-cafe.door.z;
    const c=Math.cos(cafe.yaw),s=Math.sin(cafe.yaw),u=dx*c-dz*s;
    return u<0&&u>=-10.78&&Math.abs(dx*s+dz*c)<4.5&&p.y<cafe.door.y+4.6;
  }
  function releaseCafe(){
    if(!walk)return;
    const sources=G.sys.climb.solids.sources,i=sources.indexOf(walk.store);
    if(i>=0)sources.splice(i,1);
    cafe.portal.open=false;
    cafe.portal.slide(0);
    clearService();
    walk.dispose();walk=null;offTravel?.();offTravel=null;
    prompt(cafe);
  }
  // Keep the interior and its colliders until the player is outside
  // and both panels finish closing. Reverse smoothly on a quick return.
  function advanceDoor(state,within,distance2,move){
    const now=performance.now();
    const dt=Math.min(80,Math.max(0,now-state.tick));
    state.tick=now;
    const closing=!within&&distance2>3.8**2;
    const t=Math.max(0,Math.min(1,state.travel+(closing?-dt:dt)/350));
    if(t!==state.travel){
      state.travel=t;
      move(t*t*(3-2*t));
    }
    return closing&&t===0;
  }
  function followCafe(a,b){
    if(!walk)return;
    if(!district.frame.home||advanceDoor(walk,insideCafe(),(a-cafe.x)**2+(b-cafe.z)**2,cafe.portal.slide)){
      releaseCafe();
    }
  }
  async function openCafe(id){
    try{
      if(!walk){
        const shifted=(u,v)=>cafe.site(u-.78,v);
        const next=await createCafe(origin,cafe.floor,shifted,cafe.yaw,cafe.name,true);
        if(id!==ticket||!reachable(cafe)||!G.player.grounded){
          next.dispose();return;
        }
        remember();
        walk=next;offTravel=on('player:teleport',leave);
        G.sys.climb.addSource(walk.store);
        G.three.scene.add(walk.group);
      }
      cafe.portal.open=true;
      walk.tick=performance.now();walk.travel=0;readyAt=walk.tick+450;
      prompt(cafe);
    }catch(error){
      if(ticket!==id)return;
      cafe.failedSource=cafe;
      releaseCafe();
      console.warn('[World] V&A door unavailable',error);
      emit('toast',{text:'Café unavailable. Try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  function prompt(venue){
    const {door,x,z}=venue;
    const current=room?.venue===venue;
    door.enabled=!!(door.available&&venue.infoOnly&&!venue.prepare);
    door.prompt=(venue.portal?.open||(current&&room.open))?'Close':'Open';
    door.label=venue.name+(venue.inferred?' · Inferred':' · Illustrative');
    if(venue.tenant&&!current&&!venue.portal?.open){
      door.prompt='Visit';
      door.label=venue.tenant;
    }
    door.y=origin.y+(current?room.floor:venue.source?.uscSill??venue.source?.chemSill??venue.floor??venue.front?.courtY??ground(x,z,true));
    if(G.focus===door)G.focus=null;
  }
  // Keep a single authored room behind its windows for the life of the
  // detailed street view. Only a real approach activates movement and UI.
  const budget=streetBudget();
  const doeLimit2=mounted=>mounted?104**2:94**2;
  let street=null;
  function release(place){
    try{
      place.front?.showRoom(false);
      place.restore?.();
    }finally{place.dispose()}
  }
  function clearStreet(){
    if(!street)return;
    const old=street;street=null;
    old.request.abort();
    if(old.place)release(old.place);
  }
  function leave(park=false){
    ticket++;pending=false;loading?.abort();loading=null;releaseCafe();
    offTravel?.();offTravel=null;
    dynamic.available=dynamic.enabled=false;searchAt=0;
    clearService();
    if(!room){clearStreet();return}
    const old=room;room=null;
    if(old.physics.localSource===localSource)old.physics.localSource=null;
    if(old.inside)G.env.indoors=old.shelter;
    if(park===true&&street?.place===old){
      old.open=old.inside=false;
      old.moveDoor(0);
      old.park?.();
    }else if(street?.place===old)clearStreet();
    else release(old);
    prompt(old.venue);
  }
  // Coordinates relative to the actual wall, not the offset prompt.
  // These hot queries use world metres, like the climb stores.
  function localSource(x,z,y){
    if(!room||!Number.isFinite(y)||y<room.y-(room.drop||0)-1||y>room.y+room.venue.ceiling+.1)return;
    const dx=x-room.x,dz=z-room.z,u=dx*room.c-dz*room.s;
    const lateral=dx*room.s+dz*room.c;
    if(room.extendsRoom?.(u,lateral))return room.store;
    if(u< -room.venue.depth-.1||u>1.1)return;
    if(u<=0&&room.contains)return room.contains(u,lateral)?room.store:undefined;
    const v=Math.abs(lateral);
    if(v<=(u<=0?room.venue.half+.1:1.2))return room.store;
  }
  function surface(x,z){
    // The outdoor flight remains underfoot before, during and after room mount.
    const court=mallEntry?.front?.courtSurface?.(x,z);
    if(court!==undefined)return court;
    if(!room)return;
    const p=G.player.pos;
    if(!localSource(x,z,p.y)){
      // slopeAt and normalAt sample up to 1.5 m past the avatar. Extend
      // the supporting floor through masonry for those probes only.
      // Keep the physical boundary for collision, entry and exit.
      if((!room.sweepEntry&&!room.venue.wing&&room.venue.id!=='cal-doe-main')||!room.inside||
         Math.hypot(x-p.x,z-p.z)>1.51)return;
      return room.floorAt((p.x-room.x)*room.c-(p.z-room.z)*room.s,
        (p.x-room.x)*room.s+(p.z-room.z)*room.c,p.y);
    }
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    // Match the level slab at the sill and blend to the existing terrain
    // over the last metre. Do not flatten the street or neighbouring lots.
    if(u<=0||room.extendsRoom?.(u,(x-room.x)*room.s+(z-room.z)*room.c))return room.floorAt?.(u,(x-room.x)*room.s+(z-room.z)*room.c,G.player.pos.y)??room.floor;
    // The last 1.1 m of Bovard's stair run belongs to the open door.
    // Match staircase() at that boundary instead of introducing a .30 m ledge.
    if(room.venue.source?.id==='usc-bovard-east'){
      const [a,b]=room.venue.site(3.2);
      const foot=Math.min(room.floor-.15,ground(a,b));
      return room.floor-(room.floor-foot)*u/3.2;
    }
    if(room.venue.source?.chemSill!=null||room.venue.threshold?.gallery==='wallace-atrium')return room.floor;
    if(room.venue.portico){
      // A thin sill over paving can meet grade over the last 85 cm.
      // Keep raised platforms flat even when the terrain below slopes.
      const delta=ground(x-origin.x,z-origin.z,true)-room.floor;
      const weight=Math.min(1,Math.max(0,(.28-Math.abs(delta))/.1));
      const t=Math.max(0,(u-.25)/.85);
      return room.floor+delta*weight*t*t*(3-2*t);
    }
    return room.floor+(ground(x-origin.x,z-origin.z,true)-room.floor)*u/1.1;
  }
  // A long stride can query a point beyond a thin indoor wall. Resolving
  // against the outer building there would eject the player onto the street.
  // Sweep in short steps using the active room and allow only the ground
  // level threshold to hand movement back to the normal district solver.
  function resolveWalk(from,x,z,r,feet,out){
    if(!room||(!room.sweepEntry&&!room.venue.wing&&room.venue.id!=='cal-doe-main')||!inside())return false;
    if(room.exitLanding?.(from.x,from.z,x,z))return false;
    const dx=x-from.x,dz=z-from.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09));
    let a=from.x,b=from.z,hit=false;
    const allowed=(px,pz)=>{
      const u=(px-room.x)*room.c-(pz-room.z)*room.s;
      if(room.extendsRoom?.(u,(px-room.x)*room.s+(pz-room.z)*room.c))return true;
      if(u>0)return from.y<room.y+2.76 && Math.abs((px-room.x)*room.s+(pz-room.z)*room.c)<=1.2;
      return localSource(px,pz,feet)===room.store;
    };
    for(let i=0;i<n;i++){
      const u=a+dx/n,v=b+dz/n;
      if(!allowed(u,v)){hit=true;break}
      room.solids.resolve(u,v,r,feet,out);
      if(!allowed(out.x,out.z)||Math.hypot(out.x-a,out.z-b)>.24){hit=true;break}
      a=out.x;b=out.z;hit=hit||out.hit;
      if((a-room.x)*room.c-(b-room.z)*room.s>0&&Math.abs((a-room.x)*room.s+(b-room.z)*room.c)<1.2&&from.y>=room.y-.5)break;
    }
    out.x=a;out.z=b;out.hit=hit;out.tree=null;
    return true;
  }
  // Travel only from a map action. Recheck mounted coordinates and headroom
  // at confirmation so a reload cannot leave a stale landing inside a wall.
  function arrival(place,f,goal,access){
    if(!place?.inside||place!==room||!place.floorAt||!Number.isFinite(f.y))return;
    const doe=f.building==='cal-doe-main',reverse=place.venue.wing;
    function check(x,z){
      const u=reverse?z:-z-(doe?f.frame.zInset:0),v=reverse?-x:x*(f.frame?.xScale||1);
      const y=place.y+f.y;
      if(!localSource(place.x+u*place.c+v*place.s,place.z-u*place.s+v*place.c,y))return;
      const probe=place.mapAt(u,v,y);
      if(!probe||probe.id!==f.id||!Number.isFinite(probe.x)||!Number.isFinite(probe.z)||
         Math.hypot(probe.x-x,probe.z-z)>.04)return;
      const support=place.floorAt(u,v,y);
      if(!Number.isFinite(support)||!Number.isFinite(place.floor)||Math.abs(support-place.floor-f.y)>.08)return;
      const X=place.x+u*place.c+v*place.s,Z=place.z-u*place.s+v*place.c;
      const out={};
      place.solids.resolve(X,Z,Math.max(.42,G.player.shape?.r||0),y+.1,out);
      if(out.hit||place.solids.ceiling(X,Z,y+.08)<y+1.9)return;
      if(probe.liftStops?.().some(c=>c.floor===f.id&&Math.abs(c.x-x)<1.6&&(z-c.z)*c.dir<.58&&(z-c.z)*c.dir> -2.6))return;
      return {X,Z,y};
    }
    const pt=access.landing(f,goal,check);
    if(!pt)return;
    return ()=>{
      if(place!==room||!place.inside||G.mode!=='menu')return false;
      const point=check(pt.x,pt.z);
      if(!point)return false;
      G.sys.player.teleport(point.X,point.Z,undefined,{floorY:point.y});
      return true;
    };
  }
  function inside(){
    if(!room)return false;
    const {x,y,z}=G.player.pos;
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    return !!localSource(x,z,y)&&(u<0||!!room.extendsRoom?.(u,(x-room.x)*room.s+(z-room.z)*room.c));
  }
  function reachable(venue){
    const {door}=venue,p=G.player;
    return active&&door.available&&(venue.inferred||venue.remote||district.frame.home)&&G.mode==='play'&&
      !p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.pos.y-door.y)<=3.6&&
      Math.hypot(p.pos.x-door.x,p.pos.z-door.z)<=C.INTERACT_RANGE+door.radius;
  }
  function install(next,venue,floor){
    if(next.dimensions)Object.assign(venue,next.dimensions);
    const [a,b]=venue.site(0),x=origin.x+a,z=origin.z+b,y=origin.y+floor;
    const c=Math.cos(venue.yaw),s=Math.sin(venue.yaw);
    const place=Object.assign(next,{venue,front:venue.front,physics:G.sys.climb.solids,
      x,y,z,c,s,inside:false,open:false});
    try{
      const add=(u,v,w,d,lo,top)=>place.store.add(box(x+c*u+s*v,z-s*u+c*v,
        w/2,d/2,venue.yaw,y+lo,y+top,'smooth',{noGrip:true}));
      for(const sign of [-1,1])add(.43,sign*1.35,1.34,.3,-1,2.76);
      add(.43,0,1.34,2.4,2.76,venue.ceiling);
      if(place.indoorArt==='berkeley-monmouth')
        district.city.getObjectByName('Doe · Heyns Reading Room')?.userData.prepareArtwork?.();
      const aperture=place.chemistryDoor?{...venue,...place.chemistryDoor}:
        place.glazedEntryId?{...venue,id:place.glazedEntryId,authored:true}:venue;
      place.restore=openThreshold(root,origin,aperture,floor,place.windows,(venue.remote||venue.id==='public-room'||venue.id==='cal-doe-main'||place.windows?.street)?district.city:null,place.store);
      place.front?.showRoom(true,place.windows);
      place.moveDoor=t=>{
        place.restore.moveDoor(t);
        // Retire the distant museum proxy as soon as the room's moving
        // panels take over. Restore it when the parked room closes.
        place.front?.passable(t>0);
      };
      place.moveDoor(0);
      // An async install can finish between update and draw. Enable the
      // aperture in the same turn as its glass, before the first draw.
      place.showWindows?.(place.group.visible);
      G.three.scene.add(place.group);
      // Authored seats use local floor coordinates and a +Z facing yaw.
      // One proximity prompt for the whole room. Removal follows the group.
      if(place.seats?.length){
        place.group.updateWorldMatrix(true,false);
        const m=new T.Matrix4();
        for(const {x,y,z,yaw,width,height} of place.seats){
          m.makeRotationY(yaw).scale(new T.Vector3(width/2.78,height/.52,1));
          m.setPosition(x,y,z).premultiply(place.group.matrixWorld);
          addBench(place.group,m,null,place);
        }
      }
      return place;
    }catch(error){release(place);throw error}
  }
  function floorAt(venue){
    return venue.source?.uscSill??venue.source?.chemSill??venue.floor??venue.front?.y??ground(...venue.site(0),true);
  }
  // Upload locally drawn room signs and surface maps before attachment. Limit
  // work between paints, and leave hidden levels cold until they are visible.
  async function warmRoom(next,signal){
    const renderer=G.three.renderer;
    if(!renderer.initTexture||signal.aborted||!next.group?.traverseVisible)return;
    const maps=new Set();
    next.group.traverseVisible(child=>{
      const map=child.material?.map;
      if(map?.isCanvasTexture&&map.image?.width&&map.image.height)maps.add(map);
    });
    let pixels=0,start=performance.now();
    for(const map of maps){
      if(signal.aborted)return;
      if(pixels>=524288||performance.now()-start>=2){
        await budget.pause();
        if(signal.aborted)return;
        pixels=0;start=performance.now();
      }
      try{renderer.initTexture(map)}catch{return}
      pixels+=map.image.width*map.image.height;
    }
  }
  async function prepareStreet(venue,afterRelease){
    const request=new AbortController(),floor=floorAt(venue);
    const view=street={venue,request,front:venue.front,threshold:venue.threshold};
    try{
      // Reserve the slot before yielding so a second update cannot start
      // another build. Keep assembly out of the previous room's disposal frame.
      if(afterRelease){
        await budget.pause();
        if(view!==street||request.signal.aborted)return;
      }
      // All World previews share one admission slot. Separate expensive builds
      // from window, collision and seat registration, even for sync builders.
      const start=performance.now();
      const next=await venue.create(origin,floor,venue.site,venue.yaw,venue.name,request.signal,
        steps=>budget.assemble(steps,request.signal));
      if(view===street&&performance.now()-start>=3)await budget.pause();
      if(view===street)await warmRoom(next,request.signal);
      if(view!==street||!active||view.front!==venue.front||view.threshold!==venue.threshold){
        next.dispose();
        if(view===street)clearStreet();
        return;
      }
      if(next.windows?.previewDistance){
        const p=G.player.pos;
        next.windows.previewDistance(streetDistance(venue,p.x-origin.x,p.z-origin.z,venue.x,venue.z));
      }
      view.place=install(next,venue,floor);
    }catch(error){
      if(view!==street)return;
      clearStreet();
      venue.retryAt=performance.now()+15000;
      console.warn('[World] Street view unavailable',error);
    }
  }
  function followStreet(venue){
    if(room||pending||walk)return;
    const replacing=!!street?.place;
    if(street&&(street.venue!==venue||street.front!==venue.front||street.threshold!==venue.threshold))clearStreet();
    if(venue&&!street&&active&&G.mode==='play'&&!(performance.now()<venue.retryAt)&&
       G.sys.climb.solids.sources.includes(district.climb))void prepareStreet(venue,replacing);
  }
  async function enter(venue,id){
    try{
      if(street?.venue!==venue)clearStreet();
      let place=street?.place;
      if(!place){
        const floor=floorAt(venue),request=loading=new AbortController();
        const start=performance.now();
        const next=await venue.create(origin,floor,venue.site,venue.yaw,venue.name,request.signal,
          steps=>budget.assemble(steps,request.signal));
        if(ticket===id&&performance.now()-start>=3)await budget.pause();
        if(ticket===id)await warmRoom(next,request.signal);
        if(loading===request)loading=null;
        if(ticket!==id||!reachable(venue)||!G.player.grounded||venue.portico&&!onLanding(venue,false)||!G.sys.climb.solids.sources.includes(district.climb)){
          next.dispose();return;
        }
        place=install(next,venue,floor);
        if(venue.authored||venue.previewGlass)street={venue,request,place,front:venue.front,threshold:venue.threshold};
      }
      room=place;
      remember();
      room.open=true;
      room.travel=0;room.tick=performance.now();
      room.physics.localSource=localSource;
      prompt(venue);
      readyAt=room.tick+400;
      if(G.player.ride)G.sys.mount.dismount();
      offTravel=on('player:teleport',leave);
    }catch(error){
      if(ticket!==id)return;
      venue.failedSource=venue.source??venue;
      leave();
      console.warn('[World] Could not open interior',error);
      emit('toast',{text:'Interior unavailable. Please try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  // The only interactable in a walk-in shop is the physical till.
  const service={id:'shop-register',kind:'door',auto:false,enabled:false,radius:0,
    prompt:'Visit',use:()=>service.enabled&&atTill()&&showBusiness(room?.venue??cafe)};
  function clearService(){
    service.enabled=false;
    if(G.focus===service)G.focus=null;
  }
  function atTill(){
    const place=room??walk,p=G.player.pos;
    if(!place?.till||!(room?inside():insideCafe()))return false;
    const [x,z]=place.till;
    return Math.abs(p.y-origin.y-place.floor)<1.8&&
      (p.x-origin.x-x)**2+(p.z-origin.z-z)**2<=2.35**2;
  }
  function updateService(){
    const venue=room?.venue??cafe;
    if(!venue?.tenant||!atTill()){clearService();return}
    const place=room??walk,[x,z]=place.till;
    service.x=origin.x+x;service.z=origin.z+z;service.y=origin.y+place.floor;
    service.label=venue.tenant;
    service.enabled=true;
  }
  function showBusiness(venue){
    if(!venue?.tenant||G.mode!=='play')return false;
    const source=venue.source;
    const info={...source?.listing,kind:source?.kind??source?.listing?.kind,style:source?.style??source?.listing?.style,
      theme:source?.theme?.type??(venue.create===createCafe?'coffee':undefined)};
    emit('menu:open',{menu:'storefront',arg:storefront(venue.tenant,null,venue.inferred,
      info,district.frame.coords(venue.x,venue.z))});
    return true;
  }
  function listing(venue){
    return venue.infoOnly&&venue.door.enabled&&reachable(venue)&&showBusiness(venue);
  }
  function onLanding(venue,approaching){
    const p=G.player,dx=p.pos.x-venue.door.x,dz=p.pos.z-venue.door.z;
    const c=Math.cos(venue.yaw),s=Math.sin(venue.yaw);
    const u=dx*c-dz*s+venue.offset;
    // Stay on the real flat landing. A sideways pass or a player
    // standing below the steps must never switch the collision store.
    if(u<-.12||u>1.85||Math.abs(dx*s+dz*c)>.99||
       Math.abs(p.pos.y-origin.y-venue.floor)>.18)return false;
    return !approaching||p.vel.x*c-p.vel.z*s<-.08;
  }
  function approach(venue){
    if(venue.portico&&!onLanding(venue,true))return;
    if(venue.canEnter&&!venue.canEnter())return;
    if(venue.failedSource){
      if(venue.failedSource===(venue.portal?venue:venue.source??venue)&&reachable(venue))return;
      venue.failedSource=null;
    }
    if((street?.venue===venue&&!street.place)||(venue.remote&&!venue.front))return;
    if(pending||room||walk||!venue.door.available||!G.player.grounded||
       (venue.infoOnly&&!venue.prepare)||performance.now()<readyAt||!reachable(venue))return;
    const {door,offset}=venue,p=G.player.pos,yaw=venue.entryYaw??venue.yaw;
    const dx=p.x-door.x,dz=p.z-door.z,c=Math.cos(yaw),s=Math.sin(yaw);
    const u=dx*c-dz*s+offset;
    if(u<-.35||u>(venue.authored?3.75:2.7)||Math.abs(dx*s+dz*c)>1.18||Math.abs(p.y-(venue.entryHeight==null?door.y:origin.y+venue.entryHeight))>1.5)return;
    if(venue.prepare){
      venue.prepare();
      prompt(venue);
      if(venue.infoOnly)return;
    }
    pending=true;
    readyAt=performance.now()+1500;
    if(venue.portal){clearStreet();void openCafe(++ticket)}
    else void enter(venue,++ticket);
  }
  function activate(){
    active=true;
    if(!G.interactables.includes(service))G.interactables.push(service);
    for(const venue of all){
      if(venue!==inferred)prompt(venue);
      if(!G.interactables.includes(venue.door))G.interactables.push(venue.door);
    }
  }
  function deactivate(){
    active=false;leave();
    for(const venue of venues)if(venue.remote)releaseFront(venue);
    const index=G.interactables.indexOf(service);
    if(index>=0)G.interactables.splice(index,1);
    for(const {door} of all){
      door.available=door.enabled=false;
      if(G.focus===door)G.focus=null;
      const i=G.interactables.indexOf(door);
      if(i>=0)G.interactables.splice(i,1);
    }
  }
  function update(a,b){
    followCafe(a,b);
    if(room){
      const within=inside();
      if(room.track){
        const p=G.player.pos,dx=p.x-room.x,dz=p.z-room.z;
        room.track(dx*room.c-dz*room.s,dx*room.s+dz*room.c,p.y,within);
      }
      room.update?.(within);
      if(room.windows&&within!==room.inside)G.three.renderer.shadowMap.needsUpdate=true;
      if(within&&!room.inside)room.shelter=G.env.indoors;
      // VLSB keeps the floor map and contacts active across its open court.
      if(within)G.env.indoors=!room.openAir;
      else if(room.inside)G.env.indoors=room.shelter;
      room.inside=within;
      if(!room.venue.inferred&&!room.venue.remote&&!district.frame.home)leave();
      else if(advanceDoor(room,within||room.retain?.(),(a-room.venue.x)**2+(b-room.venue.z)**2,room.moveDoor))leave(true);
    }
    const preview=!room&&!pending&&!walk&&active&&G.mode==='play';
    if(preview)budget.begin(G.three,origin,a,b);
    let nearest,best=Infinity;
    for(const venue of venues){
      if(venue.bind){
        if(!district.frame.home||!venue.bind()){
          venue.door.enabled=venue.door.available=false;
          continue;
        }
        if(venue.id==='cal-vlsb-north')vlsbApproach(venue,a,b);
        venue.door.x=origin.x+venue.x;
        venue.door.z=origin.z+venue.z;
      }
      if(venue.remote&&(venue.frame!==district.frame.ox||venue.frameZ!==district.frame.oz)){
        releaseFront(venue);
        venue.frame=district.frame.ox;venue.frameZ=district.frame.oz;
        [venue.x,venue.z]=venue.site(venue.offset);
        venue.door.x=origin.x+venue.x;
        venue.door.z=origin.z+venue.z;
      }
      const {door,x,z}=venue;
      const d2=(x-a)**2+(z-b)**2;
      if(venue.remote)approachFront(venue,d2);
      if(preview&&venue.mappedShop&&district.frame.home&&d2<(venue.source?.returnPanes?.length?625:225)&&venue.prepare){
        venue.prepare();
        prompt(venue);
      }
      if(venue.authored&&(!venue.remote||venue.front)){
        if(preview){
          // Only build rooms that can be shown. Use the same hysteresis
          // as the glazing below so the preview cannot hold a hidden hall.
          const current=street?.venue===venue;
          const score=venue.id==='cal-doe-main'&&d2>=doeLimit2(current)
            ? Infinity : budget.score(venue,d2,current);
          if(score<best){nearest=venue;best=score}
        }
      }
      const enabled=(venue.remote?!district.frame.home:district.frame.home)&&(room?venue===room.venue:d2<144||venue.previewGlass&&d2<625&&streetDistance(venue,a,b,x,z)<196);
      if(enabled&&venue.remote&&!room)door.y=origin.y+(venue.front?.courtY??ground(x,z,true));
      if(enabled!==door.available){
        door.available=enabled;
        prompt(venue);
      }
      if(enabled)approach(venue);
    }
    // Keep the existing one-room budget. Reuse that very same group when
    // the player reaches the sill, including while the door swings shut.
    if(preview){
      if(G.player.grounded&&!G.player.deck&&!G.player.seat&&performance.now()>=searchAt){
        searchAt=performance.now()+300;
        if(!venues.some(v=>!foyers.venues.includes(v)&&(v.remote?!district.frame.home:district.frame.home)&&(v.x-a)**2+(v.z-b)**2<(v.source?.listing?.node?9:36)))scan(a,b);
        else dynamic.available=dynamic.enabled=false;
      }
      for(const v of all){
        if(!v.previewGlass||!v.create||!v.door.available||v.authored)continue;
        const d2=streetDistance(v,a,b,v.x,v.z);
        if(d2>196||Math.abs(G.player.pos.y-v.door.y)>2.4)continue;
        const doorD=(a-v.x)**2+(b-v.z)**2;
        const score=doorD<6?doorD-7:budget.score(v,d2,street?.venue===v);
        if(score<best){best=score;nearest=v}
      }
      const current=street?.venue;
      followStreet(budget.choose(nearest,current?.previewGlass&&!current.door.available?null:current));
    }
    const panes=street?.place?.windows;
    if(panes?.previewDistance){
      const v=street.venue;
      panes.previewDistance(room||pending?0:streetDistance(v,a,b,v.x,v.z));
    }
    // Keep the glass, lining and contents mounted as a unit at every
    // climb height. Cull only above the actual roof or far from the wing.
    if(street?.place && street.venue.id==='cal-doe-main'){
      const place=street.place;
      const height=G.player.pos.y-place.y;
      const visible=room===place||(height<place.venue.ceiling+(place.group.visible?5:3)
        && height> -8 && (a-street.venue.x)**2+(b-street.venue.z)**2<doeLimit2(true));
      if(place.group.visible!==visible)G.three.renderer.shadowMap.needsUpdate=true;
      place.group.visible=visible;
      place.showWindows?.(visible);
    }
    updateService();
    if(walk){dynamic.available=dynamic.enabled=false;return false}
    if(!room){
      // A preview never activates movement or service interactions.
      if(dynamic.available&&!inferred.infoOnly&&inferred.create)approach(inferred);
      return false;
    }
    dynamic.enabled=false;
    return room.inside;
  }
  function entrance(name){
    const venue=venues.find(v=>v.tenant&&(v.tenant===name||v.name===name));
    if(!venue)return;
    return {x:venue.x,z:venue.z,normal:venue.outward,approach:venue.approach??3.25,pitch:.13};
  }
  // map-ref: shared-playable-estimate
  // Generated local metres, no documentary sheet or photo used. Origin is the
  // installed sill. Source IDs identify inputs, never evidence of real exits.
  const estimatedMap=(()=>{
    const cache=new WeakMap();
    const revision='playable-v1';
    const finite=Number.isFinite;
    const key=n=>Math.round(n*100);
    const sources=(...items)=>[...new Set(items.flatMap(i=>i?.sourceIds||[]))];

    function footprint(q,a){
      const x=q.x-a.x,z=q.z-a.z;
      const points=[];
      function point(dx,dz){
        points.push([(x+dx)*a.s+(z+dz)*a.c,(z+dz)*a.s-(x+dx)*a.c]);
      }
      if(q.r>0){
        for(let i=0;i<16;i++)point(q.r*Math.cos(i*Math.PI/8),q.r*Math.sin(i*Math.PI/8));
      }else if(q.hx>0&&q.hz>0){
        for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])
          point(u*q.hx*q.c+v*q.hz*q.s,v*q.hz*q.c-u*q.hx*q.s);
      }
      return points;
    }

    // No route graph or arrival callback. Bounds give context, not floor support.
    function compile(owner,a,site,id,height,all,partial,aligned){
      const {half,depth,source}=site;
      const building=partial?.building??partial?.plans?.[0]?.building??source?.buildingId??site.buildingId??(site.id==='public-room'
        ? source?.id??source?.listing?.node??('entry-'+key(site.x)+'-'+key(site.z)):site.id);
      const prefix=building+'/'+id+'/';
      const estimate=owner.group?.userData?.estimate;
      const sourceIds=['playable-volume',...sources(source,site,estimate,owner,partial)];
      const floor={building,id,y:height,revision,estimated:true,trainingEligible:false,
        source:null,sourceIds,confidence:1,mapOrigin:'generated-collision',doors:[],features:[],
        rooms:[{id:prefix+'bounds',x:-half,z:0,w:2*half,d:depth,kind:'hall',sourceIds}],
        furniture:owner.furniture||[],footprints:[]};
      const wing=owner.sideBay;
      if(wing){
        const {side,span,near,far}=wing;
        floor.rooms.push({id:prefix+'side',x:side>0?half:-half-span,z:near,w:span,d:far-near,kind:'hall',sourceIds});
      }
      const feet=a.y+height;
      const seen=new Set();
      for(const q of all){
        // Swept panels move independently of the static aperture.
        if(q.sweepRadius!=null||q.top<=feet+.02||q.lo>=feet+1.9)continue;
        const points=footprint(q,a);
        if(!points.length||points.some(([x,z])=>!finite(x)||!finite(z)))continue;
        const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
        if(Math.min(...xs)>half+(wing?.side===1?wing.span:0)||Math.max(...xs)<-half-(wing?.side===-1?wing.span:0)||Math.max(...zs)<0||Math.min(...zs)>depth)continue;
        const step=['step','stairs','stair','tread'].includes(q.kind);
        const kind=step?'step':q.kind==='thing'||q.top<feet+1?'object':'partition';
        const featureId=prefix+kind+'/'+(q.componentId??q.id??points.map(p=>p.map(key).join(',')).join('_'));
        if(seen.has(featureId))continue;
        seen.add(featureId);
        floor.footprints.push({id:featureId,points,kind,sourceIds:['playable-solids',...sources(q)]});
      }
      // The installed jambs flank ±1.2 m only on the entrance level.
      if(height===0){
        sourceIds.push('playable-sill');
        floor.doors.push([0,0,2.4,0]);
        floor.doorIds=[prefix+'sill'];
        if(wing){
          floor.doors.push([wing.side*half,(wing.near+wing.far)/2,0,2.1]);
          floor.doorIds.push(prefix+'side-door');
        }
      }
      // Only explicitly registered room-local anchors, never inferred shaft pairs.
      // A partial sheet can use another frame. Require matching player coordinates.
      const stops=owner.liftStops?.()??(aligned?partial.liftStops?.():null)??[];
      for(const stop of stops){
        if(!finite(stop.y)||Math.abs(stop.y-height)>.08||!finite(stop.x)||!finite(stop.z))continue;
        floor.features.push({id:prefix+'lift/'+(stop.id??[key(stop.x),key(stop.z)].join(',')),
          x:stop.x,z:stop.z,kind:'lift',name:'Lift landing',planOnly:true,
          sourceIds:['playable-stops',...sources(stop)]});
      }
      return [floor];
    }

    return function estimate(owner,a,site,u,v,y,partial){
      if(!(site.half>0&&site.depth>0))return;
      const support=owner.floorAt?.(u,v,y);
      const relative=finite(support)&&finite(owner.floor)?support-owner.floor:owner.floorAt?y-a.y:0;
      // Bin continuous ramps so a footstep does not invalidate every frame.
      const height=finite(relative)&&Math.abs(relative)>.08?relative:0;
      const slice=Math.round(height*4)/4;
      const id=String(partial?.id??(height===0?site.level||'entry':slice+' m'));
      const all=owner.store?.all;
      let entry=cache.get(owner);
      if(!entry||entry.all!==all||entry.count!==all?.length||entry.revision!==owner.mapRevision){
        entry={all,count:all?.length,revision:owner.mapRevision,floors:new Map()};
        cache.set(owner,entry);
      }
      const cacheKey=id+'@'+slice;
      let plans=entry.floors.get(cacheKey);
      if(!plans){
        const aligned=partial&&Math.abs(partial.x-v)<.01&&Math.abs(partial.z+u)<.01&&
          Math.abs((partial.planAngle??Math.PI/2-site.yaw)-(Math.PI/2-site.yaw))<.001;
        plans=compile(owner,a,site,id,height,all||[],partial,aligned);
        // Bound retained slices on moving platforms and continuous slopes.
        if(entry.floors.size>=16)entry.floors.delete(entry.floors.keys().next().value);
        entry.floors.set(cacheKey,plans);
      }
      return {name:site.name,room:site.name,id,plans,x:v,z:-u,planAngle:Math.PI/2-site.yaw,
        outline:true,orientation:'Estimated layout · Collision geometry only'};
    };
  })();
  return {activate,deactivate,update,leave,entrance,insideCafe,surface,inside,resolveWalk,
    get indoorMap(){
      const p=G.player.pos;
      if(!room){
        if(!walk||p.y<cafe.door.y-1||p.y>=cafe.door.y+4.6)return;
        const dx=p.x-cafe.door.x,dz=p.z-cafe.door.z,c=Math.cos(cafe.yaw),s=Math.sin(cafe.yaw);
        const u=dx*c-dz*s,v=dx*s+dz*c;
        if(!insideCafe()&&!(cafe.portal.open&&u>=0&&u<=1.1&&Math.abs(v)<=1.2))return;
        return estimatedMap(walk,{...cafe.door,c,s},{...cafe,half:4.5,depth:10.78},u,v,p.y);
      }
      const tower=room.towerMap?.(p);
      if(tower?.plans?.some(f=>f.id===tower.id&&f.rooms?.length))return tower;
      const dx=p.x-room.x,dz=p.z-room.z,u=dx*room.c-dz*room.s,v=dx*room.s+dz*room.c;
      // Use the live collision envelope even before the inside flag flips.
      if(!room.inside&&!localSource(p.x,p.z,p.y))return;
      const threshold=u>=0&&!room.extendsRoom?.(u,v);
      if(threshold&&(!room.open||u>1.1||Math.abs(v)>1.2||p.y>=room.y+2.76))return;
      const plan=room.mapAt?.(u,v,p.y);
      if(plan?.plans?.some(f=>f.id===plan.id&&f.rooms?.length))
        return {...plan,arrival:arrival.bind(null,room),planAngle:plan.planAngle??Math.PI/2-room.venue.yaw};
      return estimatedMap(room,room,room.venue,u,v,p.y,plan??tower);
    },
    get roomName(){
      if(!room?.inside||!room.roomName)return;
      const p=G.player.pos,dx=p.x-room.x,dz=p.z-room.z;
      return room.roomName(dx*room.c-dz*room.s,dx*room.s+dz*room.c,p.y);
    },
    // The enclosed Gardner floors sit directly under the outdoor campus.
    get belowCampus(){
      return !!room?.inside && room.venue.id==='cal-doe-main' && G.player.pos.y<room.y-2.5;
    },
    get indoorArt(){return room?.indoorArt},
    artView:aspect=>room?.artView?.(aspect),
    get museum(){return room?.venue.gallery},
    get inTower(){return !!room?.venue.threshold?.stairs},
    // Continue the same boom policy across the fitted courtyard sill.
    // Weather, maps and movement still switch at the actual wall.
    get thresholdCamera(){
      if(room?.venue.id!=='cal-north-gate-south/press')return false;
      const {x,y,z}=G.player.pos;
      return !!localSource(x,z,y);
    },
    cameraLimit(x,y,z,bx,by,bz,dist){
      if(!room||room.openAir)return dist;
      if(room.venue.id==='cal-north-gate-south/press'){
        // The press ceiling ends at the facade. Never project it across
        // the courtyard when looking in. The boom probes handle the jambs.
        if(by<=0)return dist;
        const {c,s}=room,u=(x-room.x)*c-(z-room.z)*s,du=bx*c-bz*s;
        const t=(room.y+room.venue.ceiling-y-.2)/by;
        if(t>0&&u+t*du<=0)dist=Math.min(dist,Math.max(.35,t));
        // Retain the lower header on rays passing through the opening.
        const head=(room.y+2.76-y-.2)/by;
        if(head>0){
          const at=u+head*du;
          if(Math.abs(at)<=.22)dist=Math.min(dist,Math.max(.35,head));
          else if(at*du<0)dist=Math.min(dist,Math.max(.35,(Math.sign(at)*.22-u)/du));
        }
        return dist;
      }
      if(!room.inside)return dist;
      if(by>0){
        const top=Math.min(room.y+room.venue.ceiling,room.solids?.ceiling?.(x,z,y)??Infinity);
        if(top>y)dist=Math.min(dist,Math.max(.35,(top-y-.2)/by));
      }
      if(!room.cameraLimit)return dist;
      const dx=x-room.x,dz=z-room.z,{c,s}=room;
      return room.cameraLimit(dx*c-dz*s,dx*s+dz*c,y,bx*c-bz*s,bx*s+bz*c,by,dist);
    },
    get sheltered(){return !!room?.inside&&!room.openAir},get activeDoor(){return !!room||!!walk}};
}
