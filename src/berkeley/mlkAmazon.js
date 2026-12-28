import * as T from 'three';
import {LANTERN} from '../anime/look/palette.js';
import {box,createSolids,createStore} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {glazing} from './glazing.js';
import {floorBatch} from './floorFinish.js';
import {t} from '../i18n.js';

// https://studentunion.berkeley.edu/retail/ — staffed pickup, exterior only.
// https://ctml.berkeley.edu/sites/default/files/pauley_navigation_map.pdf p1.
// Amazon's Jan 14 2016 opening notice gave 3,500 ft² for the entire unit.
// Only fit the public floor, not a route into the unsurveyed rear. Glazing,
// finish, cabinet count, counter and furniture placement are estimates.
// Opening-era lounge: https://www.hercampus.com/school/uc-berkeley/amazonasuc-student-union/
export function pickupRoom(origin,floor,site,yaw,name){
  const group=new T.Group(),kit=miniature(),lights=miniature(),store=createStore();
  const [x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);group.rotation.y=yaw;
  group.name=name;
  Object.assign(group.userData,{entrance:'mlk-amazon',estimated:true,detailTier:1,trainingEligible:false});
  const left=-3.5,right=11,depth=10.6,top=3.85,center=(left+right)/2,width=right-left;
  const pale='#eeeae0',oak='#b78558',steel='#344653',amber='#e4a045',furniture=[];
  function solid(d,h,v,w,t,l){
    const [a,b]=site(-d,v);
    store.add(box(origin.x+a,origin.z+b,w/2,l/2,yaw,y+h-t/2,y+h+t/2,'smooth',{noGrip:true}));
  }
  function block(c,d,h,v,w,t,l){
    kit.box(c,-d,h,v,w,t,l);solid(d,h,v,w,t,l);
  }
  function item(c,d,v,w,l,h){
    block(c,d,h/2,v,w,h,l);
    furniture.push([v-l/2,d-w/2,l,w]);
  }
  const floors=floorBatch(group);
  floors.slab(-depth/2,0,center,depth,width,.18,0xf0ede7);
  floors.install();
  block(pale,depth/2,top+.08,center,depth,.16,width);
  block(oak,depth+.09,top/2,center,.18,top,width);
  for(const v of [left-.09,right+.09])block(pale,depth/2,top/2,v,depth,top,.18);
  // Clip only the panes of the two north bays. The shared threshold
  // handles the moving entrance and collision across the clear sill.
  const windows=glazing(group,`
    if(p.x>-.38 && p.x<.52 && p.y>.25 && p.y<3.48 && p.z> -3.36 && p.z<10.86 &&
       (abs(p.z)>1.30 || p.y>2.94)) discard;`);
  windows.limit([-.38,.25,-3.36],[.52,3.48,10.86]);
  for(const [a,b] of [[left,-1.2],[1.2,right]])block(steel,.07,top/2,(a+b)/2,.14,top,b-a);
  block(steel,.07,(top+2.76)/2,0,.14,top-2.76,2.4);
  for(const [a,b,h,n] of [[-3.36,-1.3,.25,1],[-1.3,1.3,2.94,1],[1.3,10.86,.25,5]]){
    windows.pane('front-'+a,0,h,3.48,(a+b)/2,b-a,true);
    for(let i=0;i<=n;i++)windows.frame.box(steel,0,(h+3.48)/2,a+(b-a)*i/n,.16,3.48-h,.075);
    windows.frame.box(steel,0,2.94,(a+b)/2,.16,.08,b-a);
  }
  // Recessed fronts, individual compartment seams and a scanner panel.
  // Single collider per bank. Leave the approach on the door axis clear.
  for(const d of [3.05,6.66]){
    item(steel,d,left+.35,3.52,.7,2.24);
    for(let col=0;col<7;col++){
      const u=-d+(col-3)*.496;
      if(col===3){
        kit.box(amber,u,1.13,left+.72,.48,2.15,.04);
        kit.box('#172635',u,1.42,left+.755,.38,.44,.045);
        kit.box('#7fabb4',u,1.42,left+.78,.31,.35,.012);
        kit.box(steel,u,1.07,left+.78,.23,.06,.095);
        continue;
      }
      let low=.06;
      for(const high of [.62,1.03,1.43,1.74,2.2]){
        kit.box(col%2?'#e4e3dd':'#cbd2d3',u,(low+high)/2,left+.72,.48,high-low-.016,.04);
        kit.box(steel,u+.174,(low+high)/2,left+.744,.073,.025,.01);
        low=high;
      }
    }
  }
  item(oak,8.7,4.35,1,7.1,1.01);
  kit.box(pale,-8.7,1.055,4.35,1.06,.09,7.18);
  for(const v of [2.1,5.65]){
    kit.box(steel,-8.69,1.2,v,.23,.2,.09);
    kit.box(steel,-8.69,1.42,v,.09,.4,.61);
    kit.box('#bed2d3',-8.638,1.42,v,.012,.33,.54);
  }
  for(const [i,v] of [3.51,4.13,7].entries()){
    const h=.21+i*.08;
    kit.box('#bf9869',-8.68,1.1+h/2,v,.35,h,.54);
    kit.box('#826446',-8.68,1.103+h,v,.36,.006,.06);
  }
  item('#777e82',4.3,right-.57,3.45,1.14,.46);
  kit.box('#777e82',-4.3,.75,right-.14,3.45,.58,.28);
  solid(4.3,.75,right-.14,3.45,.58,.28);
  item(oak,4.3,right-2.75,2.4,.94,.49);
  for(const d of [2,5,8])for(const v of [-1,3,7,10])
    lights.box(LANTERN,-d,top-.027,v,1.8,.054,.14);
  const lamps=lights.mesh(group);
  Object.assign(lamps.userData,{lightSource:true,control:'room'});
  lamps.material.emissive.setHex(0xffeacc);lamps.material.emissiveIntensity=.65;
  const mesh=kit.mesh(group);mesh.material.emissive.setHex(0x25221c);
  windows.install(mesh);
  const plans=[{building:'mlk-amazon',revision:1,estimated:true,source:'https://studentunion.berkeley.edu/retail/',
    id:'2',y:0,rooms:[{id:'pickup',name,kind:'shop',x:left,z:0,w:width,d:depth}],
    doors:[[0,0,2.4,0]],furniture,features:[
      {id:'exit',kind:'exit',name:'Upper Sproul',x:0,z:0,outdoors:true,to:[]},
      {id:'counter',kind:'service',x:4.35,z:7.3,estimated:true,to:[]}
    ]}];
  const contains=(u,v)=>u<=0&&u>=-depth&&v>=left&&v<=right;
  return {group,store,windows,solids:createSolids([store]),sweepEntry:true,floor,floorAt:()=>floor,contains,
    mapAt(u,v){
      if(contains(u,v))return {plans,id:'2',name,room:name,x:v,z:-u,outline:true,
        orientation:t('art.planEstimate','Estimated layout · Entrance at top')};
    },
    dispose(){
      group.removeFromParent();floors.dispose();store.clear();
      group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    }};
}
