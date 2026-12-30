import {trackMlkSlab} from '../regions/us/berkeley/campusFloorMask.js';
import {floorBatch} from '../../../buildings/architecture/floorFinish.js';
import {buildDining} from './mlkDining.js';
import {dining,games} from './mlkPlan.js';
import {LANTERN} from '../../../characters/look/palette.js';
import * as T from 'three';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';
import {unionYaw} from './sproulFootprints.js';
import {t} from '../../../i18n.js';
import {layout,unionPlans,bank,washrooms} from './mlkPlan.js';

// Upper Sproul, not the separate Bancroft entrance. Interior materials and
// glass stair reference: Architectural Record, Lower Sproul Redevelopment,
// November 2015, lobby view 6. The stair is unfolded to fit the public bay.
export function unionLobby(origin,floor,site){
  const {half:H,depth:D,rise,shaft:S,start:A,mid:B,restart:C,end:E}=layout;
  const group=new T.Group(),store=createStore(),kit=miniature(),lights=miniature(),seats=[];
  const [x,z]=site(0),y=origin.y+floor,top=9.8,plans=unionPlans.map(p=>({...p,furniture:[]}));
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=unionYaw;
  group.name='MLK Student Union';
  Object.assign(group.userData,{entrance:'mlk-lobby',detailTier:1,estimated:true,trainingEligible:false});
  const stone='#b4b1a9',white='#efece3',oak='#aa693e',steel='#414f54',green='#216e69',navy='#183958';
  const draw=(color,d,h,v,w,t,l)=>kit.box(color,-d,h,v,w,t,l);
  const fixed=[];
  function stop(d,h,v,w,t,l){
    fixed.push([v,h-t/2,d,l,t,w]);
    const [a,b]=site(-d,v);
    store.add(box(origin.x+a,origin.z+b,w/2,l/2,unionYaw,y+h-t/2,y+h+t/2,'smooth',{noGrip:true}));
  }
  function block(...args){draw(...args);stop(...args.slice(1))}
  const floors=floorBatch(group);
  floors.slab(-D/2,0,0,D,H*2,.22,0xb4b1a9);
  block(white,D/2,top+.1,0,D,.2,2*H);
  const throat=dining.half;
  // Berkeley Life, October 2025, view down from the second floor.
  // The opening faces the dining bay. Retain the mezzanine back wall
  // and a solid guard at the real slab edge. No travel into the void.
  const overlook=(H+throat)/2;
  block(oak,D+.12,top/2,overlook,.24,top,H-throat);
  block(oak,D+.12,(top+3.9)/2,-overlook,.24,top-3.9,H-throat);
  stop(D,.55,-overlook,.12,1.1,H-throat);
  draw(oak,D,1.1,-overlook,.13,.08,H-throat);
  for(let j=0;j<=4;j++)draw(steel,D,.54,-H+j*(H-throat)/4,.065,1.08,.055);
  block(oak,D+.12,(top+3.9)/2,0,.24,top-3.9,2*throat);
  // Only the F2 passage opens through the north wall. Keep the
  // mezzanine enclosed and the collision source continuous at the sill.
  const {start,near,far,north,left,right,opening}=bank;
  const lintel=2.5,ceiling=3.2;
  block(white,start/2,top/2,-H-.12,start,top,.24);
  block(white,(D+near)/2,top/2,-H-.12,D-near,top,.24);
  block(white,(start+near)/2,(top+lintel)/2,-H-.12,near-start,top-lintel,.24);
  block(white,D/2,top/2,H+.12,D,top,.24);
  for(const side of [-1,1]){
    stop(-.15,top/2,side*(H+1.2)/2,.3,top,H-1.2);
    for(let i=0;i<20;i++)if(side>0&&i*.45>=throat)draw(i%3?oak:'#bc8356',D-.025,top/2,side*(i+.5)*.45,.05,top,.432);
  }
  stop(-.15,(top+2.76)/2,0,.3,top-2.76,2.4);
  // All exterior glazing stays on the building. Only the stair and mezzanine
  // balustrades belong to this room. No discard shader on its interior.
  const panes=miniature(),components=[];
  function surface(id,cols,rows,point,wrap){
    components.push({id:'mlk-lobby/'+id,first:components.length*6,count:6,collision:'solid'});
    panes.surface(cols,rows,point,wrap);
  }
  surface('dining-overlook',1,1,(i,j)=>[-D,j*1.1,-H+i*(H-throat),0xa6d4e3],false);
  // Same plan coordinates as the indoor map: d is depth, v is lateral.
  // The schematic identifies two rooms only. Furniture, material,
  // ceiling, openings and privacy partitions are illustrative.
  function wing(a,b,v){
    const mid=(a+b)/2,center=(v-H)/2;
    floors.slab(-mid,0,center,b-a,-H-v,.2,0xc6c7be);
    block(white,mid,ceiling+.08,center,b-a,.16,-H-v);
  }
  wing(start,near,left);
  wing(near,far,north);
  function cross(d,a,b){
    block(white,d,ceiling/2,(a+b)/2,.14,ceiling,b-a);
  }
  cross(start-.07,left,-H);
  cross(near-.07,north,left);
  cross(near+.07,right,-H);
  cross(far+.07,north,-H);
  block(white,(near+far)/2,ceiling/2,north-.07,far-near,ceiling,.14);
  function fixture(d,v,w,l,h){
    stop(d,h/2,v,w,h,l);
    plans[0].furniture.push([v,d,l,w]);
  }
  for(const {wall,door,side,w} of washrooms){
    const back=wall+side*w;
    const a=door-opening/2,b=door+opening/2,from=side<0?start:near;
    block(white,(from+a)/2,ceiling/2,wall,a-from,ceiling,.14);
    block(white,(b+far)/2,ceiling/2,wall,far-b,ceiling,.14);
    block(white,door,(lintel+ceiling)/2,wall,opening,ceiling-lintel,.14);
    // Wall-backed vanity, mirror, recessed bowls and taps.
    const edge=back-side*(side>0?.24:0),v=edge-side*.34;
    draw(green,18,.4,v,2.6,.8,.54);
    draw(white,18,.84,v,2.72,.08,.68);
    draw(steel,18,1.5,edge-side*.025,2.66,.94,.05);
    draw('#acc8c9',18,1.5,edge-side*.065,2.57,.85,.04);
    fixture(18,v,2.72,.68,.88);
    for(const d of [17.35,18.65]){
      kit.bead('#839b9f',-d,.883,v-side*.06,.3,.025,.18);
      const tap=edge-side*.14;
      kit.rod(steel,[-d,.88,tap],[-d,1.07,tap],.025);
      kit.rod(steel,[-d,1.07,tap],[-d,1.07,v],.025);
    }
    // A short screen leaves a clear route along the passage side.
    const seat=edge-side*.82;
    draw('#658886',20.8,1,seat,.09,2,1.64);
    fixture(20.8,seat,.09,1.64,2);
    draw(white,far-.16,.56,seat,.3,.68,.45);
    draw(white,far-.48,.18,seat,.35,.36,.32);
    kit.bead(white,-far+.54,.36,seat,.41,.13,.28);
    kit.bead('#8aa5ab',-far+.54,.465,seat,.24,.04,.165);
    fixture(far-.48,seat,.96,.56,.9);
    for(const d of [13,18,22])lights.box(LANTERN,-d,ceiling-.035,wall+side*w/2,1.3,.055,.15);
  }
  for(const d of [9,14,19,22])lights.box(LANTERN,-d,ceiling-.035,(left+right)/2,1.3,.055,.15);
  // Supported continuous stair contact through both runs and the intermediate landing.
  const progress=(d,a,b)=>Math.max(0,Math.min(1,(d-a)/(b-a)));
  const ramp=d=>rise*.5*(progress(d,A,B)+progress(d,C,E));
  for(const [a,b] of [[A,B],[B,C],[C,E]]){
    const n=a===B?1:15,w=(b-a)/n;
    for(let i=0;i<n;i++){
      const d=a+(i+.5)*w,h=ramp(d);
      draw(stone,d,h-.105,7,w,.21,4);
      draw(steel,d-w/2+.025,h+.004,7,.05,.008,4);
    }
    for(const v of [S+.06,H-.06]){
      surface('rail-'+a+'-'+v,1,1,(t,k)=>{
        const d=a+t*(b-a);
        return [-d,ramp(d)-.15+k*1.18,v,0x389886];
      },false);
      for(const h of [-.1,1.04])kit.rod(h<0?green:oak,[-a,ramp(a)+h,v],[-b,ramp(b)+h,v],.055);
      for(let j=0;j<4;j++){
        const d=a+(b-a)*j/4;
        kit.rod(steel,[-d,ramp(d)-.1,v],[-d,ramp(d)+1.02,v],.022);
      }
    }
  }
  // Separate the stair from the void. The high landing joins the mezzanine
  // without switching collision sources or moving the character.
  stop((A+E)/2,3,S,E-A,7,.12);
  const thickness=.24,soffit=rise-thickness;
  floors.slab(-(D+E)/2,rise,0,D-E,2*H,thickness,0xb4b1a9);
  stop((D+E)/2,rise-thickness/2,0,D-E,thickness,2*H);
  // Only the tiled slab reaches Kerr Lobby. End the plaster underneath
  // and butt the return against the long wall behind the last riser.
  stop((D+E)/2,rise/2,S,D-E,rise,.18);
  stop(E,rise/2,7,.18,rise,4);
  draw(white,(D+E)/2,soffit/2,S,D-E,soffit,.18);
  draw(white,E+.09,soffit/2,(H+S+.09)/2,.18,soffit,H-S-.09);
  stop(E,rise+.51,-2,.12,1.06,14);
  surface('kerr-balcony',1,1,(i,j)=>[-E,rise+1.04*j,-9+14*i,0xa6d4e3],false);
  draw(oak,E,rise+1.05,-2,.12,.085,14);
  for(let v=-9;v<=5;v+=2)draw(steel,E,rise+.52,v,.08,1.04,.053);
  for(const h of [0,rise]){
    const f=plans[h?1:0].furniture;
    for(const d of [17,22,27]){
      const v=-7.75;
      draw(oak,d,h+.21,v,3,.42,1);
      draw(navy,d,h+.47,v,3,.1,1);
      draw(navy,d,h+.84,v-.46,3,.65,.12);
      stop(d,h+.57,v,3,1.14,1);
      seats.push({x:-d,y:h,z:v,yaw:0,width:3,height:.52});
      f.push([v,d,1,3]);
      for(const offset of [-.77,.77]){
        const p=-d+offset;
        kit.rod(steel,[p,h,-6.38],[p,h+.74,-6.38],.065);
        kit.rod(white,[p,h+.74,-6.38],[p,h+.81,-6.38],.55);
        stop(-p,h+.405,-6.38,1,.81,1);
        f.push([-6.38,-p,1,1]);
      }
    }
    for(let d=16;d<D;d+=4)for(const v of [-5,0,4]){
      const yLight=h?top-.04:rise-.28;
      lights.box(LANTERN,-d,yLight,v,.16,.045,1.8);
    }
  }
  // Information counter facing the entry and a separate coffee counter.
  for(const [d,v,width] of [[11,1.8,3.7],[6,-7,3.2]]){
    block(oak,d,.5,v,1.2,1,width);
    draw(white,d,1.04,v,1.36,.08,width+.16);
    for(let i=0;i<16;i++)draw('#87502e',d-.62,.5,v-width/2+width*(i+.5)/16,.05,.97,.045);
    plans[0].furniture.push([v,d,width,1.2]);
  }
  draw(steel,10.96,1.33,1.8,.09,.46,.76);
  draw(navy,10.9,1.33,1.8,.04,.37,.66);
  draw(steel,6,1.36,-7,.75,.55,1.4);
  for(let i=0;i<5;i++)kit.rod(white,[-6,1.64,-7.5+i*.24],[-6,1.79,-7.5+i*.24],.09);
  for(let d=2;d<E;d+=3)for(const v of [-5,0,5])lights.box(LANTERN,-d,top-.04,v,.15,.06,1.8);
  buildDining({draw,block,stop,kit,floors,lights,plan:plans[2],seats,surface});
  // Goldie's pastry case beside the coffee machine, within its counter.
  draw(steel,5.85,1.14,-5.93,.91,.07,.91);
  for(const h of [1.22,1.46]){
    draw(white,5.85,h,-5.93,.87,.032,.85);
    for(const k of [-1,0,1])kit.bead('#c58b43',-5.74,h+.074,-5.93+k*.24,.14,.065,.09);
  }
  for(const k of [-1,1])draw(steel,5.41,1.42,-5.93+k*.43,.042,.59,.045);
  surface('pastry-case',1,1,(i,j)=>[-5.4,1.16+.54*j,-6.36+.86*i,0xb6d7df],false);
  draw(steel,5.85,1.71,-5.93,.94,.04,.94);
  for(const [d,h,v,power,radius] of [[6,3.8,-6,24,7],[35,1.94,-15,72,11],[39,1.94,-21,58,10],[42,1.94,-9,60,10]]){
    if(d===6){
      kit.rod(steel,[-d,top,v],[-d,4.04,v],.018);
      lights.box(LANTERN,-d,3.99,v,.68,.1,.31);
    }
    const light=new T.PointLight(0xffe4bc,power,radius,2);
    light.position.set(-d,h,v);group.add(light);
  }
  floors.install();
  trackMlkSlab(group);
  const lamps=lights.mesh(group);
  lamps.name='Ceiling light strips';
  lamps.userData.lightSource=true;
  lamps.userData.control='room';
  lamps.material.emissive.setHex(0xffdea1);
  lamps.material.emissiveIntensity=.65;
  const mesh=kit.mesh(group);
  mesh.material.emissive.setHex(0x24211d);
  sheet(panes,group,components);
  // joinRoom adds the two mounted door contacts after construction.
  // Slice their live orientation in plan metres. Static review uses
  // mountPair's exact open limit and never turns a rendered leaf.
  const c=Math.cos(unionYaw),s=Math.sin(unionYaw);
  function obstacles(review=false){
    const result=fixed.slice();
    for(const q of store.all){
      if(!q.sweepRadius)continue;
      const dx=q.x-origin.x-x,dz=q.z-origin.z-z;
      const v=dx*s+dz*c,d=-dx*c+dz*s;
      if(review){
        result.push([Math.sign(v)*1.18,0,-.59,.12,2.76,1.2]);
        continue;
      }
      const C=q.c*c+q.s*s,S=q.s*c-q.c*s;
      for(let i=0;i<10;i++){
        const t=(i-4.5)*q.hz/5;
        result.push([v+t*C,q.lo-y,d-t*S,2*q.hx*Math.abs(S)+q.hz*Math.abs(C)/5,
          q.top-q.lo,2*q.hx*Math.abs(C)+q.hz*Math.abs(S)/5]);
      }
    }
    return result;
  }
  // The builders use F2, F3, F1 indices. Keep those references intact.
  // The map selects by live id, independently of the tab order.
  const displayPlans=plans.slice().sort((a,b)=>a.y-b.y);
  const access={plans:displayPlans,reviewObstacles:()=>obstacles(true)};
  // Read door slices only for the map, never from the movement loop.
  const upper=h=>h>y+rise-1.45;
  const flight=(d,v)=>d>=D&&d<=dining.foot&&Math.abs(v)<=throat;
  const below=(d,v)=>d>=dining.near&&d<=dining.far&&v>=dining.north&&v<=dining.south;
  function floorAt(u,v,h){
    const d=-u;
    if(flight(d,v))return floor-dining.drop*progress(d,dining.top,dining.foot);
    if(below(d,v)&&(d>D||h<y-2))return floor-dining.drop;
    if(v>S)return floor+ramp(-u);
    return floor+(v>=-H&&-u>=E&&upper(h)?rise:0);
  }
  function contains(u,v){
    const d=-u;
    return d>=0&&d<=D&&v<=H&&(v>=-H||d>=start&&d<=far&&v>=(d<near?left:north));
  }
  return {group,store,seats,floor,contains,drop:dining.drop,
    extendsRoom:(u,v,h)=>flight(-u,v)||below(-u,v)&&(h<y-2||-u>dining.foot),sweepEntry:true,solids:createSolids([store]),floorAt,
    mapAt(u,v,h){
      if(flight(-u,v)||below(-u,v)&&h<y-2){
        const down=h<y-2;
        return {...access,obstacles:obstacles(),id:down?'1':'2',x:v,z:-u,name:group.name,outline:true,
          orientation:t('art.planEstimate','Estimated layout · Entrance at top'),
          room:flight(-u,v)?'West stairs':games.contains(v,-u)?'Game Zone':v>=-7.5&&v<=-throat&&-u<24?t('floor.wc','Restroom'):'Dining hall'};
      }
      if(!contains(u,v))return;
      const restroom=v< -H&&-u>=near&&(v<left||v>right);
      const high=v>S?-u>=(B+C)/2:v>=-H&&-u>=E&&upper(h);
      return {...access,obstacles:obstacles(),id:high?'3':'2',x:v,z:-u,name:group.name,outline:true,
        orientation:t('art.planEstimate','Estimated layout · Entrance at top'),
        room:restroom?t('floor.wc','Restroom'):v< -H?group.name:!high&&v< -4&&-u<8?'Goldie’s':high?'Kerr Lobby':v>S&&-u>A?'Stairs':-u>E?'Campus Living Room':'MLK Student Union'};
    },
    dispose(){
      group.removeFromParent();
      group.traverse(o=>{if(o.isLight)o.dispose?.();if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      floors.dispose();store.clear();
    }};
}

