import {bindVisitSlab} from '../terrain.js';
import {taihePlan,taiheDuplicate} from '../timberHall.js';
import {sodaRooms} from './sodaArrival.js';
import {preserved} from '../handmade.js';
// The bridge is the floor over open water. Make this pair available
// before teleport samples the bay. Other sites still load on demand.
import * as bridgePlan from './bridgePlan.js';
import * as bridgeSpan from './span.js';
import * as T from 'three';
import {box,round,createStore,supportGrid} from '../../../../mechanics/climb/solids.js';
import {compactGraphics as coarse} from '../../../../rendering/quality/index.js';
import {retire} from './campus.js';
const sites=[
 ['mansudae',39.032178,125.75294,3600,69.8,17.7,-.135,'Mansudae Grand Monument'],
 ['marALago',26.67705,-80.036929,430,37,9,.12,'Mar-a-Lago'],
 ['qiusong',30.86086095,120.10326919,1180,-8.8,9.3,.18,'Qiusong Hall · 虬松堂'],
 ['davisShields',38.5396151,-121.7497878,440,-22,5,.15,'Peter J. Shields Library'],
 ['newman',37.8655614,-122.2537695,310,0,0,0,'Newman Hall – Holy Spirit Parish'],
 ['coit',37.802377,-122.405841,370,-8.7,-38,.23,'Coit Tower'],
 ['louvre',48.861027,2.335859,315,-60,-19,.145,'Pyramide du Louvre'],
 ['fushimi',34.967131,135.772653,335,-30,1.8,.19,'Fushimi Inari Taisha'],
 ['bridge',37.81975427,-122.47854393,1470,0,0,0,'Golden Gate Bridge'],
 ['tokyo',35.65858,139.745432,740,144,196,.51,'Tokyo Tower'],
 ['beijing',39.9158956,116.3908139,555,13.31642,87.37827,.205,'Hall of Supreme Harmony'],
 ['seoul',37.5785445,126.9769904,475,12,58,.165,'Geunjeongjeon'],
 ['school',34.193,-118.179,560,38,37,.12,'La Cañada High School'],
 ['lucky',37.90068,-122.29862,410,-39,-27,.095,'Lucky'],
 ['notre',48.8529729,2.3499096,640,-134,-68,.28,'Notre-Dame de Paris'],
 ['paris',48.8720173,2.3317167,620,26,134,.215,'Palais Garnier'],
 // Look across the lagoon from the east footpath. The south colonnade blocks a head-on approach.
 ['rotunda',37.80292775,-122.44842,555,114,-17,.246,'Palace of Fine Arts'],
 ['shop',37.8723029,-122.268629,277,-11,24,.07,'McDonald’s']
];
const load={
  mansudae:()=>import('../visits/q1325633_13915_6259.js').then(m=>[m,m]),
  marALago:()=>import('./marALago.js').then(m=>[m,m]),
  qiusong:()=>import('./qiusong.js').then(m=>[m,m]),
  davisShields:()=>import('./davisShields.js').then(m=>[m,m]),
  newman:()=>import('../newmanHall.js').then(m=>[m,m]),
  coit:()=>import('./coit.js').then(m=>[m,m]),
  louvre:()=>import('./louvre.js').then(m=>[m,m]),
  fushimi:()=>import('./fushimi.js').then(m=>[m,m]),
  rotunda:()=>Promise.all([import('./rotundaPlan.js'),import('./rotunda.js')]),
  tokyo:()=>Promise.all([import('./tokyoPlan.js'),import('./tokyo.js')]),
  bridge:()=>[bridgePlan,bridgeSpan],
  shop:()=>Promise.all([import('./shopPlan.js'),import('./stores.js')]),
  lucky:()=>Promise.all([import('./luckyPlan.js'),import('./stores.js')]),
  school:()=>Promise.all([import('./schoolPlan.js'),import('./stores.js')]),
  beijing:()=>Promise.all([import('./beijingPlan.js'),import('./pavilions.js')]),
  seoul:()=>Promise.all([import('./seoulPlan.js'),import('./pavilions.js')]),
  notre:()=>Promise.all([import('./notrePlan.js'),import('./pavilions.js')]),
  paris:()=>Promise.all([import('./parisPlan.js'),import('./pavilions.js')]),
};
function inside(x,z,ring){
  let odd=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,c]=ring[i],[u,v]=ring[j];
    if((c>z)!==(v>z)&&x<(u-a)*(z-c)/(v-c)+a)odd=!odd;
  }
  return odd;
}
export function reviewedSites(G,root,origin,district){
  const {frame}=district,solids=createStore();
  const jacobs=()=>frame.home?district.city.userData.jacobsHall:null;
  const kash=()=>frame.home?district.city.userData.kashCafe:null;
  const sodaHost=district.list.find(b=>b.name==='Soda Hall');
  const soda=()=>frame.home?sodaRooms.get(sodaHost):null;
  let site,node,plan,renderer,epoch=0,rev=-1,cx,cz,dx,dz,basis,basisZ,basisSpan,next=0;
  // Sample player position again after a deferred import, including
  // teleports between two points within the same Pyongyang catchment.
  let focusX,focusZ;
  function selectBlocks(){
    if(site?.[0]!=='mansudae'||!node?.userData.district?.select)return false;
    const neighborhood=node.userData.district;
    if(!neighborhood.select(focusX-cx,focusZ-cz,retire))return false;
    node.userData.surveyRings=plan.rings.concat(neighborhood.rings);
    return true;
  }
  // Keep retry delays local to the failed landmark.
  const retryAfter=new Map();
  // Only trace explicit building polygons, never collision bounds or
  // landmark catchment radii. Reproject once when the local frame moves.
  let mapFootprints=[];
  const mapObservers=new Set();
  function watchFootprints(fn){
    mapObservers.add(fn);
    return ()=>mapObservers.delete(fn);
  }
  function clear(){
    const planting=node?.userData.shieldsPlanting;
    mapFootprints=[];
    for(const fn of mapObservers)fn();
    epoch++;
    if(node){node.userData.party?.dispose();retire(node);frame.reviewRevision=(frame.reviewRevision||0)+1}
    if(frame.mansuArt?.[0]?.group===node)frame.mansuArt=null;
    if(frame.taiheDial?.group===node)frame.taiheDial=null;
    if(frame.seoulDapdo?.group===node)frame.seoulDapdo=null;
    if(frame.romonFoxes?.group===node)frame.romonFoxes=null;
    site=node=plan=renderer=null;
    rev=-1;solids.clear();frame.surveyCovers=null;
    frame.reviewPaving=planting?.paving?
      (frame.reviewPaving===planting.paving?planting.prior:frame.reviewPaving):null;
    frame.reviewAvoid=planting?(frame.reviewAvoid===planting.avoid?planting.previous:frame.reviewAvoid):null;
    frame.reviewCourse=null;
  }
  function locate(){
    [cx,cz]=frame.position(site[1],site[2]);
    if(plan){
      const newman=site[0]==='newman';
      const rings=newman?[plan.ring]:node?.userData.surveyRings??plan.rings??plan.models?.map(m=>m.poly)??(plan.footprint?[plan.footprint]:[]);
      if(plan.taihe?.central)rings.push(plan.taihe.central.ring,plan.taihe.central.baoRing);
      const x=cx-(newman?356.99:0),z=cz-(newman?723.39:0);
      mapFootprints=rings.map(r=>({rim:[r.map(([u,v])=>[x+u,z+v])]}));
      // Snapshot active outside thresholds independently of rings. The artist
      // already rotated them into east/south metres about the site anchor.
      const data=node?.userData;
      for(const entries of [node?.publicEntrances,data?.publicEntrances,
          data?.southMuseum?.publicEntrances,data?.district?.publicEntrances,plan.publicEntrances]){
        if(!Array.isArray(entries))continue;
        for(const d of entries)if(d&&Number.isFinite(d.x)&&Number.isFinite(d.z)&&Number.isFinite(d.normal))
          (mapFootprints.publicEntrances??=[]).push({...d,x:cx+d.x,z:cz+d.z});
      }
      const draw=plan.walkMap,central=plan.taihe?.central.walkMap;
      if(draw||central)mapFootprints.walkMap=ctx=>{
        if(!newman||node?.userData.newmanReady)draw?.(ctx,x,z);
        central?.(ctx,x,z);
        if(plan?.taihe?.dial){
          const dial=plan.taihe.dial;
          ctx.save();ctx.translate(x+dial.x,z+dial.z);
          ctx.rotate(plan.parts[0].b[4]);
          ctx.fillStyle='#766957';ctx.fillRect(-1.16,-1.16,2.32,2.32);
          ctx.fillStyle='#e2dbc9';ctx.fillRect(-.92,-.92,1.84,1.84);
          ctx.restore();
        }
      };
      // Include the southern stairs and Bao apron beyond the three roof rings.
      if(central)mapFootprints.walkBounds=[x-60,z-142,156,228];
      // Geunjeongjeon court, including both side pavilions and south steps
      // after the 0.04011 rad turn. Reuse the existing ground-level painter.
      else if(site[0]==='seoul'&&plan.seoul&&draw)mapFootprints.walkBounds=[x-72,z-48,144,152];
      // A map already open during streaming needs its painter on first sync.
      for(const fn of mapObservers)fn();
    }
    if(site[0]==='bridge'){
      const [u,v]=frame.position(37.825498105,-122.4792127566);
      const length=Math.hypot(u-cx,v-cz);
      dx=(u-cx)/length;dz=(v-cz)/length;
    }
    rev=-1;
  }
  function publishNewmanEntry(){
    if(site?.[0]!=='newman'||!node)return;
    const ready=!!node.userData.newmanReady;
    if(!!mapFootprints.newmanReady===ready)return;
    mapFootprints=Object.assign([...mapFootprints],mapFootprints,{newmanReady:ready});
    for(const fn of mapObservers)fn();
  }
  function place(){
    rev=district.outer.revision;
    if(site[0]==='newman'){
      solids.clear();
      renderer.mount(node,district.ground,origin,solids,cx,cz,retire,coarse);
      publishNewmanEntry();
      return;
    }
    solids.clear();
    if(site[0]==='bridge'){
      node.position.set(cx,-origin.y,cz);
      node.rotation.y=-Math.atan2(dz,dx);
      plan.mountEast?.(T,node,solids,origin,district,cx,cz,dx,dz);
      return;
    }
    // Seoul's plaza ribbon is .082 above the shared terrain triangles.
    const floor=site[0]==='notre'&&westReady697(plan)?district.ground(cx+plan.west687[0],cz+plan.west687[1])+.055:
      site[0]==='lucky'&&node.userData.luckyWalls?district.ground(cx,cz)+.46:
      plan.seoul?district.outer.height(cx,cz)+.082:district.ground(cx,cz),y=origin.y+floor;
    node.position.set(cx,floor,cz);
    if(plan.seoul)frame.seoulDapdo=plan.seoul.dapdo(node,cx,cz,floor);
    if(site[0]==='qiusong'){
      node.position.y=floor+.14;
      renderer.contacts(node,solids,origin,cx,cz,node.position.y);
    }else if(site[0]==='davisShields'){
      node.position.y=floor+.6;
      renderer.contacts(node,solids,origin,cx,cz,node.position.y,district.outer.height);
      const data=node.userData;
      if(typeof data.avoids==='function'&&!data.shieldsPlanting){
        const previous=frame.reviewAvoid;
        const avoid=(x,z,pad)=>previous?.(x,z,pad)||data.avoids(x-cx,z-cz,pad);
        const prior=frame.reviewPaving;
        const paving=typeof data.hardscape==='function'
          ?(x,z)=>prior?.(x,z)||data.hardscape(x-cx,z-cz):null;
        data.shieldsPlanting={previous,avoid,prior,paving};
        if(paving)frame.reviewPaving=paving;
        frame.reviewAvoid=avoid;
      }
    }else if(site[0]==='rotunda'){
      node.position.set(cx-plan.c[0],floor+.135-plan.floor,cz-plan.c[1]);
      renderer.contacts(plan,solids,origin,cx,cz,floor+.135);
    }else if(site[0]==='coit'||site[0]==='marALago'||site[0]==='mansudae'){
      renderer.contacts(plan,solids,origin,cx,cz,floor,node,district);
      if(site[0]==='mansudae')frame.mansuArt=node.userData.stations;
    }else if(site[0]==='louvre'){
      renderer.contacts(plan,solids,origin,cx,cz,floor);
      if(renderer.well464){
        node.userData.releaseWell464?.();
        node.userData.releaseWell464=bindVisitSlab(district.outer.height,node,
          [cx,cz,Math.cos(plan.yaw),Math.sin(plan.yaw)],renderer.well464);
      }
    }else if(site[0]==='fushimi'){
      const x=plan.hall.x;
      const delta=district.ground(cx+x*Math.cos(plan.yaw),cz-x*Math.sin(plan.yaw))-floor;
      node.getObjectByName('outer-hall').position.y=delta;
      renderer.contacts(plan,solids,origin,cx,cz,floor,delta,node,district.ground);
      frame.romonFoxes=renderer.foxStation?.(node,cx,cz,floor,plan.yaw);
    }else if(plan.parts){
      for(const part of plan.parts){
        const [x,z,w,d,theta]=part.b,[bottom,top]=part.y;
        if(plan.seoul&&part.roundShaft){
          solids.add(round(cx+x+origin.x,cz+z+origin.z,w/2,y+bottom,y+top,'wall',{noGrip:true}));
          continue;
        }
        // The Taihedian reveal, fixed leaves and visitor rail are
        // structural even when thinner than ordinary decorative trim.
        if((w<1||d<1)&&!part.taiheMember&&!part.seoulStone&&!(plan.taihe&&part.stair))continue;
        // Treads remain walkable and guards remain solid. Neither the
        // divider nor a higher riser behind the current step is a handhold.
        const contact=part.seoulStone?{noGrip:true,stair:!!part.walk}:plan.taihe&&part.taiheStone?{noGrip:true,stair:part.stair}:null;
        const q=box(cx+x+origin.x,cz+z+origin.z,w/2,d/2,-theta,y+bottom,y+top,'wall',contact);
        // Use the nearest point on the actual sloped cheek. Recreate
        // with the other contacts on every origin and grade change.
        if(plan.taihe&&part.grade)q.sampleTop=(X,Z)=>
          q.lo+part.grade(q.hz-(X-q.x)*q.s-(Z-q.z)*q.c)+(q.top-q.lo-3);
        solids.add(q);
      }
      if(site[0]==='notre'&&westReady697(plan))plan.mount687?.(T,node,G,origin,solids,box,cx,cz,floor,district.outer.height,bindVisitSlab);
      if(site[0]==='tokyo')node.userData.registerTokyoDoors(solids,box,cx+origin.x,y,cz+origin.z);
      if(plan.taihe){
        const {columns,base,head}=plan.taihe.viewing;
        for(const [x,z] of columns){
          const X=cx+x+origin.x,Z=cz+z+origin.z;
          solids.add(round(X,Z,.57,y+base,y+base+.54,'wall',{noGrip:true}));
          solids.add(round(X,Z,.44,y+base+.54,y+head+.12,'wall',{noGrip:true}));
        }
        if(plan.taihe.dial){
          const {c,s,dial}=plan.taihe,deck=plan.parts[0].y[1];
          const X=cx+dial.x,Z=cz+dial.z,yaw=-plan.parts[0].b[4];
          for(const [a,b,w,d,lo,hi] of dial.hits)
            solids.add(box(origin.x+X+a,origin.z+Z+b,w/2,d/2,yaw,y+deck+lo,y+deck+hi,'wall',{noGrip:true}));
          frame.taiheDial={group:node,id:'taihedian-sundial',x:X,z:Z,radius:1.16,
            view:[X-2*c-2.4*s,Z-2*s+2.4*c],viewBase:floor+deck};
        }
        for(const [x,z] of plan.taihe.vessels)
          solids.add(box(cx+x+origin.x,cz+z+origin.z,.84,.84,0,y+9,y+11.21));
      }
    }else if(plan.pavilion){
      for(const [lo,hi,w,d] of plan.decks)solids.add(box(cx+origin.x,cz+origin.z,w,d,-plan.yaw,y+lo,y+hi));
      const [lo,hi,r]=plan.pavilion;
      solids.add(box(cx+origin.x,cz+origin.z,r,r,-plan.yaw,y+lo,y+hi));
    }else for(const {poly,base,h} of plan.models||[]){
      const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
      const X=cx+origin.x,Z=cz+origin.z;
      if(site[0]==='lucky'&&node.userData.luckyWalls){
        const {positions,cols,rows}=node.userData.luckyApron;
        supportGrid(solids,{x:X,y,z:Z},positions,cols,rows);
        for(const [x,z,w,d,a,lo,hi] of node.userData.luckyWalls)
          solids.add(box(X+x,Z+z,w/2,d/2,a,y+lo,y+hi,'wall'));
        for(const [lo,hi,kind] of [[base-1.2,base,'floor'],[base+h-.33,base+h,'roof']])
          solids.add(box(X+(x0+x1)/2,Z+(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,y+lo,y+hi,kind,
            {footprint:(x,z)=>inside(x-X,z-Z,poly)}));
        continue;
      }
      solids.add(box(X+(x0+x1)/2,Z+(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,y+base-1.2,y+base+h,'wall',
        {footprint:(x,z)=>inside(x-X,z-Z,poly)}));
    }
    // Lucky storefront canopy columns and plinths, local to the reviewed plan.
    if(site[0]==='lucky'){
      for(const [x,z,hx,hz,yaw,lo,hi] of [
        [-1.085851,18.183455,0.21,0.24,-1.191123,0,4.95],
        [-1.085851,18.183455,0.33,0.33,-1.191123,-1.2,0.96],
        [10.529284,47.291603,0.21,0.24,-1.191123,0,4.95],
        [10.529284,47.291603,0.33,0.33,-1.191123,-1.2,0.96]
      ])solids.add(box(cx+origin.x+x,cz+origin.z+z,hx,hz,yaw,y+lo,y+hi,'wall'));
    }
    node.updateMatrixWorld(true);
  }
  function covers(b){
    if(!node||preserved(b)||b.campusArt||b.authored||b.draw||b.steps||b.colonnade||b.entryId||b.profile)return false;
    const x=b.x-cx,z=b.z-cz;
    if(site[0]==='mansudae')return renderer.covers(b,cx,cz,node);
    if(site[0]==='qiusong'||site[0]==='marALago')return renderer.covers(b,cx,cz);
    if(site[0]==='beijing')return taiheDuplicate(b,cx,cz)||plan.taihe.central.eastFlight(b,cx,cz)||plan.taihe.central.baoShell(b,cx,cz);
    if(site[0]==='newman')return renderer.matchesNewman(b,inside,cx-356.99,cz-723.39);
    if(site[0]==='coit'||site[0]==='davisShields')return renderer.covers(b,cx,cz);
    if(site[0]==='louvre')return Math.abs(x)<58&&Math.abs(z)<58&&renderer.covers(b,cx,cz);
    if(site[0]==='fushimi'){
      const ring=b.rim?.[0];
      if(!ring?.length||Math.abs(x)>33||Math.abs(z)>21)return false;
      let l=Infinity,r=-Infinity,n=Infinity,s=-Infinity;
      for(const [u,v] of ring){
        l=Math.min(l,u-cx);r=Math.max(r,u-cx);n=Math.min(n,v-cz);s=Math.max(s,v-cz);
      }
      const match=(a,b,c,d)=>Math.max(Math.abs(l-a),Math.abs(r-b),Math.abs(n-c),Math.abs(s-d))<1.6;
      return match(-6.36,5.88,-14.68,14.68)||match(12.23,25.94,-10.28,7.34);
    }
    // The dome comes as overlapping raised outlines and eight full-height
    // piers. Keep the theatre and the colonnades outside the drum intact.
    if(site[0]==='rotunda')return x*x+z*z<31**2 &&
      b.rim[0].every(([u,v])=>(u-cx)**2+(v-cz)**2<36**2);
    if(plan.seoul)return !b.model&&plan.seoul.covers(b,cx,cz);
    if(b.model||b.lift)return false;
    if(site[0]==='tokyo')return x*x+z*z<28**2;
    if(plan.models)return plan.models.some(m=>inside(x,z,m.poly));
    return !!plan.footprint&&inside(x,z,plan.footprint);
  }
  function westReady697(candidate){
    return candidate?.westRevision===697&&typeof candidate.mount687==='function'&&
      typeof candidate.notreSurface==='function'&&typeof candidate.walkMap==='function'&&
      Array.isArray(candidate.west687)&&candidate.west687.length===2&&
      candidate.west687.every(Number.isFinite);
  }
  async function build(stamp,key){
    const [module,art]=key==='bridge'?load.bridge():await load[key]();
    const source=module.default;
    const west=key==='notre'&&typeof module.visitor697==='function'?module.visitor697():null;
    const p=key==='beijing'?taihePlan(source):westReady697(west)?west:source;
    if(epoch!==stamp)return;
    const subject=key==='newman'?new T.Group():key==='rotunda'?art.sketch(p):key==='bridge'?art.bridgeStudy(T,coarse,p):
      key==='tokyo'?art.buildTower(T,p,coarse):p.models?art.ordinary(T,p,coarse):art.sculpt(p,coarse);
    if(epoch!==stamp){retire(subject);return}
    node=subject;renderer=art;plan=p;selectBlocks();
    if(coarse)node.traverse(m=>{if(m.isMesh)m.castShadow=false});
    p.seoul?.inscriptions(T,node);
    node.name=site[7];locate();place();root.add(node);
    // Limit automatic wildflowers and grass to the edges of hard plazas.
    if(key==='mansudae'){
      frame.reviewPaving=(x,z)=>art.paved(x-cx,z-cz,subject);
      frame.reviewAvoid=(x,z,pad)=>subject.userData.district.avoid?.(x-cx,z-cz,pad);
    }else if(key==='qiusong'||key==='marALago'){
      frame.reviewPaving=(x,z)=>art.paved(x-cx,z-cz);
    }else if(key==='beijing'){
      const {c,s,central}=p.taihe;
      // A positive 2D building test on the marble below the feet must
      // not send the arrival to a road outside the east balustrade.
      frame.reviewCourse=(h,x,z)=>(central.terrace(x-cx,z-cz)!=null||
        p.eastWalk(x-cx,z-cz)!=null)&&central.course(h,cx,cz);
      frame.reviewPaving=(x,z)=>{
        const u=(x-cx)*c+(z-cz)*s,v=(z-cz)*c-(x-cx)*s;
        return Math.abs(u)<66&&v>20&&v<120 ||
          Math.abs(u)<53&&v>=-32&&v<=20 ||
          Math.abs(u+1.25)<21.75&&v>=-83&&v< -32 || central.eastPaving(u,v) || central.baoPaved(u,v);
      };
    }else if(key==='seoul'){
      frame.reviewPaving=(x,z)=>p.seoul.paved(x-cx,z-cz);
    }else if(key==='notre'&&westReady697(p)){
      // Bind this generation only. Late planting probes must never address
      // the next reviewed site through a stale callback.
      const paved=(x,z)=>node===subject&&plan===p&&!!p.notreSurface?.(x-cx,z-cz);
      frame.reviewPaving=paved;
      frame.reviewAvoid=(x,z,pad=0)=>node===subject&&plan===p&&
        (paved(x,z)||Math.hypot(x-cx-p.west687[0],z-cz-p.west687[1])<4+pad);
    }else if(key==='louvre'||key==='fushimi'){
      const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
      frame.reviewPaving=(x,z)=>{
        const a=x-cx,b=z-cz;
        if(Math.abs(a)>77||Math.abs(b)>77)return false;
        const u=a*c-b*s,v=Math.abs(a*s+b*c);
        if(key==='fushimi')return (u>=-31&&u<12&&v<3.35)||(u>=12&&u<26&&v<7.35);
        return (Math.abs(u)<=39&&v<=39)||(u>=-65&&u<=-39&&v<=14)||
          (Math.abs(u)<5&&v<51)||(u>39&&u<51&&v<5);
      };
    }
    frame.surveyCovers=covers;frame.reviewRevision=(frame.reviewRevision||0)+1;
    if(location.hash==='#dev')console.info('[world] Reviewed',node.name);
  }
  function follow(x,z,immediate=false){
    const now=performance.now();
    jacobs()?.tick(x,z,G.player.pos.y-origin.y,now);
    kash()?.tick(x,z,G.player.pos.y-origin.y,now);
    soda()?.tick(x,z,origin,now,G.player.pos.y-origin.y);
    node?.userData.animateHall?.(x,z,G.env?.night);
    publishNewmanEntry();
    if(!immediate&&now<next)return;
    next=now+470;focusX=x;focusZ=z;
    const changed=basis!==frame.ox||basisZ!==frame.oz||basisSpan!==frame.span;
    basis=frame.ox;basisZ=frame.oz;basisSpan=frame.span;
    const chosen=sites.find(([,lat,lon,r])=>{
      const [a,b]=frame.position(lat,lon);
      return (x-a)**2+(z-b)**2<r*r;
    });
    if(chosen!==site){
      if(site)clear();
      if(!chosen)return;
      const key=chosen[0];
      if(!immediate&&now<(retryAfter.get(key)||0))return;
      retryAfter.delete(key);
      site=chosen;
      locate();
      const stamp=epoch;
      build(stamp,key).catch(error=>{
        if(epoch===stamp){clear();retryAfter.set(key,performance.now()+30000);console.warn('Keeping map outline',error)}
      });
    }else if(site&&changed)locate();
    if(selectBlocks()){
      locate();
      frame.reviewRevision=(frame.reviewRevision||0)+1;
    }
    if(node&&rev!==district.outer.revision)place();
  }
  function surface(x,z){
    const entry=jacobs()?.surface(x,z)??kash()?.surface(x,z)??soda()?.surface(x,z);
    if(entry!=null)return entry;
    // Teleport asks for height before the climb store resolves feet.
    // Follow the mounted plinth datum through streaming and rebases.
    if(node&&site[0]==='mansudae'){
      const level=renderer.courtSurface?.(x-cx,z-cz);
      if(level!=null)return node.position.y+level;
    }
    if(node&&site[0]==='notre'&&westReady697(plan)&&plan.notreSurface?.(x-cx,z-cz))return node.position.y;
    if(node&&site[0]==='louvre'){
      const level=renderer.surface464?.(plan,x-cx,z-cz);
      if(level!=null)return node.position.y+level;
    }
    if(node&&site[0]==='beijing'){
      const height=plan.eastWalk(x-cx,z-cz)??plan.taihe.central.terrace(x-cx,z-cz);
      if(height!=null)return node.position.y+height;
    }
    if(node&&plan.seoul){
      const h=plan.seoul.surface(x-cx,z-cz);
      if(h!=null)return node.position.y+h;
    }
    if(node&&(site[0]==='davisShields'||site[0]==='qiusong'))return renderer.surface(x-cx,z-cz,node.position.y);
    if(!node||site[0]!=='bridge')return;
    const s=(x-cx)*dx+(z-cz)*dz,u=(z-cz)*dx-(x-cx)*dz;
    const east=node.userData.eastHeight?.(s,u);
    // Keep the lower paths beneath the approach on their own grade.
    if(east!=null&&(Math.abs(s)<=plan.span*.5||G.player.pos.y>=east-3))return east-origin.y;
    if(Math.abs(s)>plan.span*.5||Math.abs(u)>plan.width*.5)return;
    const [a,b,c]=plan.deck;
    return (a*s+b)*s+c-origin.y;
  }
  // The registered reviewed-bridge coordinate is in a traffic lane.
  // Resolve only that exact approach and its own stationary recheck.
  function eastArrival(x,z){
    const [a,b]=frame.position(37.823534098,-122.478921414);
    if(Math.hypot(x-a,z-b)>.21){
      if(site?.[0]!=='bridge'||!node||
         Math.hypot(x-(cx+dx*422-dz*11.85),z-(cz+dz*422+dx*11.85))>.05)return;
    }else follow(x,z,true);
    if(site?.[0]!=='bridge'||!node?.parent||!Number.isFinite(node.userData.eastHeight?.(422,11.85)))return;
    return [cx+dx*422-dz*11.85,cz+dz*422+dx*11.85];
  }
  function arrive(x,z){
    follow(x,z,true);
    if(site?.[0]==='mansudae'&&Math.hypot(x-cx+6.1,z-cz+236.5)<15){
      // Stay on the southeast footway even if Maps selects the shaft.
      const yaw=Math.atan2(-42.5,-59.5);
      G.sys.player.teleport(origin.x+cx+36.4,origin.z+cz-177,yaw);
      G.cam.yaw=yaw;G.cam.pitch=-.244;
      return 'Chollima Statue';
    }
    // Honor both the monument pin and the original off-axis tour stop.
    const approach=site?.[0]==='mansudae'&&Math.hypot(x-cx-61.7,z-cz+11.1)<4;
    if(!site||site[0]==='newman'||!approach&&Math.hypot(x-cx,z-cz)>(site[0]==='rotunda'?34:site[0]==='qiusong'?9:14))return false;
    const bridge=site[0]==='bridge';
    const u=cx+(bridge?dx*422-dz*11.85:site[4]),v=cz+(bridge?dz*422+dx*11.85:site[5]);
    // Match the authored approach even when Maps selects the hall centre.
    const yaw=site[0]==='beijing'?-Math.PI+.02646:
      bridge?Math.atan2(dx,dz):Math.atan2(cx-u,cz-v);
    G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
    G.cam.yaw=yaw;G.cam.pitch=bridge?-.20:-site[6];
    return site[7];
  }
  function indoorMap(){
    const player=G.player.pos;
    const landing=jacobs()?.mapAt(player.x-origin.x,player.z-origin.z,player.y-origin.y)??kash()?.mapAt(player.x-origin.x,player.z-origin.z,player.y-origin.y)??soda()?.mapAt(player.x-origin.x,player.z-origin.z,player.y-origin.y);
    if(landing)return landing;
    // Each mounted landmark checks its own floor and door boundaries.
    return node?.userData.mapAt?.(player.x-origin.x-cx,player.z-origin.z-cz,player.y-origin.y-node.position.y);
  }
  // During arrival, carry the reviewed contacts in the publication frame.
  // Avoid repeating follow's animation, selection and network work.
  function syncLanding(){
    if(node&&rev!==district.outer.revision)place();
    return !site||!!node;
  }
  return {syncLanding,surface,follow,arrive,eastArrival,clear,solids,indoorMap,watchFootprints,get mapFootprints(){return mapFootprints}};
}
