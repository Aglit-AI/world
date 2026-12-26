// Each reviewed location is a small on-demand module. The main bundle
// contains only the catchment, viewpoint and load function for each one.
import * as T from 'three';
import {box,createStore} from '../../climb/solids.js';
import {compactGraphics as coarse} from '../../quality/index.js';
import {retire} from './campus.js';
const sites=[
 ['bridge',37.81975427,-122.47854393,1470,0,0,0,'Golden Gate Bridge'],
 ['tokyo',35.65858,139.745432,740,144,196,.51,'Tokyo Tower'],
 ['beijing',39.9158956,116.3908139,555,10,87,.205,'Hall of Supreme Harmony'],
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
  rotunda:()=>Promise.all([import('./rotundaPlan.js'),import('./rotunda.js')]),
  tokyo:()=>Promise.all([import('./tokyoPlan.js'),import('./tokyo.js')]),
  bridge:()=>Promise.all([import('./bridgePlan.js'),import('./span.js')]),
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
  let site,node,plan,renderer,epoch=0,rev=-1,cx,cz,dx,dz,basis,next=0;
  function clear(){
    epoch++;
    if(node){retire(node);frame.reviewRevision=(frame.reviewRevision||0)+1}
    site=node=plan=renderer=null;
    rev=-1;solids.clear();frame.surveyCovers=null;
  }
  function locate(){
    [cx,cz]=frame.position(site[1],site[2]);
    if(site[0]==='bridge'){
      const [u,v]=frame.position(37.825498105,-122.4792127566);
      const length=Math.hypot(u-cx,v-cz);
      dx=(u-cx)/length;dz=(v-cz)/length;
    }
    rev=-1;
  }
  function place(){
    rev=district.outer.revision;
    solids.clear();
    if(site[0]==='bridge'){
      node.position.set(cx,-origin.y,cz);
      node.rotation.y=-Math.atan2(dz,dx);
      return;
    }
    const floor=district.ground(cx,cz),y=origin.y+floor;
    node.position.set(cx,floor,cz);
    if(site[0]==='rotunda'){
      node.position.set(cx-plan.c[0],floor+.135-plan.floor,cz-plan.c[1]);
      renderer.contacts(plan,solids,origin,cx,cz,floor+.135);
    }else if(plan.parts){
      for(const part of plan.parts){
        const [x,z,w,d,theta]=part.b,[bottom,top]=part.y;
        if(w<1||d<1)continue;
        solids.add(box(cx+x+origin.x,cz+z+origin.z,w/2,d/2,-theta,y+bottom,y+top));
      }
    }else if(plan.pavilion){
      for(const [lo,hi,w,d] of plan.decks)solids.add(box(cx+origin.x,cz+origin.z,w,d,-plan.yaw,y+lo,y+hi));
      const [lo,hi,r]=plan.pavilion;
      solids.add(box(cx+origin.x,cz+origin.z,r,r,-plan.yaw,y+lo,y+hi));
    }else for(const {poly,base,h} of plan.models||[]){
      const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
      const X=cx+origin.x,Z=cz+origin.z;
      solids.add(box(X+(x0+x1)/2,Z+(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,y+base-1.2,y+base+h,'wall',
        {footprint:(x,z)=>inside(x-X,z-Z,poly)}));
    }
    node.updateMatrixWorld(true);
  }
  function covers(b){
    if(!node||b.campusArt||b.authored||b.draw||b.steps||b.colonnade||b.entryId||b.profile)return false;
    const x=b.x-cx,z=b.z-cz;
    // The dome comes as overlapping raised outlines and eight full-height
    // piers. Keep the theatre and the colonnades outside the drum intact.
    if(site[0]==='rotunda')return x*x+z*z<31**2 &&
      b.rim[0].every(([u,v])=>(u-cx)**2+(v-cz)**2<36**2);
    if(b.model||b.lift)return false;
    if(site[0]==='tokyo')return x*x+z*z<28**2;
    if(plan.models)return plan.models.some(m=>inside(x,z,m.poly));
    return !!plan.footprint&&inside(x,z,plan.footprint);
  }
  async function build(stamp,key){
    const [{default:p},art]=await load[key]();
    if(epoch!==stamp)return;
    const subject=key==='rotunda'?art.sketch(p):key==='bridge'?await art.bridgeStudy(T,coarse,p):
      key==='tokyo'?art.buildTower(T,p,coarse):p.models?art.ordinary(T,p,coarse):art.sculpt(p,coarse);
    if(epoch!==stamp){retire(subject);return}
    node=subject;renderer=art;plan=p;
    if(coarse)node.traverse(m=>{if(m.isMesh)m.castShadow=false});
    node.name=site[7];locate();place();root.add(node);
    frame.surveyCovers=covers;frame.reviewRevision=(frame.reviewRevision||0)+1;
    if(location.hash==='#dev')console.info('[world] Reviewed',node.name);
  }
  function follow(x,z,immediate=false){
    const now=performance.now();
    if(!immediate&&now<next)return;
    next=now+470;
    const changed=basis!==frame.ox;
    basis=frame.ox;
    const chosen=sites.find(([,lat,lon,r])=>{
      const [a,b]=frame.position(lat,lon);
      return (x-a)**2+(z-b)**2<r*r;
    });
    if(chosen!==site){
      if(site)clear();
      site=chosen;
      if(!site)return;
      locate();
      const stamp=epoch;
      build(stamp,site[0]).catch(error=>{
        if(epoch===stamp){clear();next=performance.now()+30000;console.warn('Keeping map outline',error)}
      });
    }else if(site&&changed)locate();
    if(node&&rev!==district.outer.revision)place();
  }
  function surface(x,z){
    if(!node||site[0]!=='bridge')return;
    const s=(x-cx)*dx+(z-cz)*dz,u=(z-cz)*dx-(x-cx)*dz;
    if(Math.abs(s)>plan.span*.5||Math.abs(u)>plan.width*.5)return;
    const [a,b,c]=plan.deck;
    return (a*s+b)*s+c-origin.y;
  }
  function arrive(x,z){
    follow(x,z,true);
    if(!site||Math.hypot(x-cx,z-cz)>(site[0]==='rotunda'?34:14))return false;
    const bridge=site[0]==='bridge';
    const u=cx+(bridge?dx*422-dz*8:site[4]),v=cz+(bridge?dz*422+dx*8:site[5]);
    const yaw=bridge?Math.atan2(dx,dz):Math.atan2(cx-u,cz-v);
    G.sys.player.teleport(origin.x+u,origin.z+v,yaw);
    G.cam.yaw=yaw;G.cam.pitch=bridge?-.20:-site[6];
    return site[7];
  }
  return {surface,follow,arrive,clear,solids};
}
