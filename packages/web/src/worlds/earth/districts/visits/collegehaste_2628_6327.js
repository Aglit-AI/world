// College Avenue and Haste Street. OpenFreeMap, © OpenStreetMap contributors.
// Local east/south metres relative to the existing Unit 2 survey datum.
import {box as solid} from '../../../../mechanics/climb/solids.js';

import {surface} from '../../../../buildings/architecture/masonry.js';
import {buildVillager,buildHumanoid} from '../../../../characters/player.js';
import {G,C} from '../../../../core.js';

function elevation(h,kit){
  const {i,l,x,z,u,v,wall,base,courtyard}=kit;
  const {edge,levels,trim}=h.campusArt;
  if(courtyard||i!==edge||l<6)return;
  const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const bays=Math.max(3,2*Math.round((l/3.45-1)/2)+1);
  const span=l/bays,pitch=(wall-base)/levels;
  if(pitch<2.45)return;
  for(let row=0;row<levels;row++){
    const y=base+row*pitch;
    for(let j=0;j<bays;j++){
      const a=(j+.5)*span,door=!row&&j===(bays-1)/2;
      const low=y+(door?.07:.82),high=y+Math.min(pitch-.38,2.64);
      const w=Math.min(span-.44,door?1.55:row?1.6:1.92),mid=(low+high)/2;
      band(a,mid,-.066,w,high-low,.048,'#7c9295','pane');
      for(const side of [-1,1]){
        band(a+side*(w/2+.056),mid,.036,.112,high-low+.15,.26,trim);
        if(door)band(a+side*.09,y+1.05,.085,.034,.42,.08,'#d8a452');
      }
      band(a,mid,-.012,.045,high-low,.16,trim);
      band(a,high-.34,-.009,w,.055,.16,trim);
      band(a,high+.08,.05,w+.34,.16,.32,'#e7d7b9');
      if(door){
        band(a,high+.25,.46,2.42,.16,1.18,trim);
        band(a,high+.18,1.04,2.46,.18,.085,'#ca9849');
        h.doors?.push({...h.anchor,normal:Math.atan2(v-z,x-u),length:w,primary:true});
      }else band(a,low-.055,.095,w+.32,.11,.4,'#e7d7b9');
    }
    band(l/2,y+pitch-.095,.055,l,.14,.25,trim);
  }
}
const active=new Set();
function student(parent,p,index){
  if(!parent||active.has(index))return;
  const north=index===3;
  const actor=buildVillager(north?'ucb_haste_inez':'ucb_haste_dev',{
    campus:true,height:north?1.69:1.76,skin:north?'#945f45':'#875537',
    hair:{style:north?'bun':'short',color:'#342524'},eyes:{color:'#352722'},
    extras:north?['backpack','glasses']:['backpack'],
    outfit:{style:'jacket',top:north?'#346576':'#98502c',trim:'#ebcc86',bottom:'#34374b',boots:'#50392a'}
  },buildHumanoid);
  active.add(index);
  parent.add(actor.root);
  let t=0,handle;
  function remove(){
    cancelAnimationFrame(handle);
    parent.removeEventListener('removed',remove);
    active.delete(index);
    actor.root.removeFromParent();
    actor.releaseVillager?.();
    actor.releaseAppearance?.();
  }
  parent.addEventListener('removed',remove);
  function animate(){
    handle=requestAnimationFrame(animate);
    if(!parent.parent||!parent.visible||document.hidden)return;
    const dt=Math.min(.055,G.time.dt||0);
    t=(t+dt)%20;
    const sign=t<10?1:-1,step=t%10,along=sign*(Math.min(step,7)-3.5);
    const [x,y,z]=p(along,-.38,.082),[a,,b]=p(along+sign,-.38,0);
    actor.root.position.set(x,y,z);
    actor.root.rotation.y=Math.atan2(a-x,b-z);
    const anim=step<7?'walk':'idle';
    if(actor.anim!==anim)actor.setAnim(anim);
    actor.update(dt,step<7?1/C.SPRINT_SPEED:0);
  }
  animate();
}
const walks=[
  [35,-148,49,-65],[52,-150,67,-57],[49,-65,-57,-47],
  [54,-46,33,-45],[33,-45,-23,-36],[-23,-36,-69,-29],[54,-46,66,35],
  [66,35,-65,57],[-65,57,-70,-29],[-23,-36,-19,-13],
  [-19,-13,-45,-11],[-45,-11,-37,52],
  [35,-148,51,-149],[49,-65,58,-62],[58,-62,67,-57]
];
const crossings=[[35,-148,34,-164],[52,-150,49,-164],
  [50,-64,54,-46],[67,-57,69,-44],[54,-46,69,-44]];
export function apply(data,frame,key,tx,ty){
  if(tx!==2628||ty!==6327)return;
  const [cx,cz]=frame.position(37.86609,-122.25477);
  const cells=[...data.cells.values()];
  const houses=cells.flatMap(c=>c.houses);
  if(!houses.some(h=>h.campusArt?.unit===2&&Math.hypot(h.x-cx,h.z-cz)<75))return;
  // Keep the district opening, glazing, roof and collision builders in control.
  const fronts=[
    [322,1755,342,1751,6,3,'#c69b74','#694539'],
    [343,1790,381,1784,8,3,'#ddd0ad','#4a575b'],
    [408,1842,416,1889,17,3,'#ae7356','#613e36'],
    [357,1940,354,1923,7,2,'#d8c5a1','#576454']
  ];
  for(const h of houses){
    if(h.protected||h.edited||h.draw||h.entryId||h.outlets?.length||h.detailTier<=2||h.coverageTier<=2||h.authored||h.campusArt||h.lift||h.part||h.model||h.residence||h.tiered||
      h.reviewedShell||h.styleInfo?.spec||h.surveyHeight||h.measured||h.rim?.length!==1)continue;
    const ring=h.rim[0];
    const has=(a,b)=>ring.some(([x,z])=>Math.round((frame.ox+x/frame.span-tx)*4096)===a&&
      Math.round((frame.oz+z/frame.span-ty)*4096)===b);
    for(const [a,b,c,d,count,floors,colour,tile] of fronts){
      if(ring.length!==count||!has(a,b)||!has(c,d))continue;
      
      const edge=ring.findIndex(([x,z],i)=>{
        const [u,v]=ring[(i+1)%count];
        return Math.round((frame.ox+x/frame.span-tx)*4096)===({6:323,8:353,17:348,7:357})[count]&&z-v>6&&Math.abs(u-x)<(z-v)*.36;
      });
      if(edge<0||h.levels&&h.levels!==floors)break;
      if(h.unknown&&!h.levels)h.height=Math.max(h.height,floors*3.18+1.1);
      const [x,z]=ring[edge],[u,v]=ring[(edge+1)%count];
      Object.assign(h,{anchor:{x:(x+u)/2,z:(z+v)/2},entryEdge:edge,tiered:true,
        levels:floors,campusArt:{wall:elevation,levels:floors,trim:tile,edge,streetEdges:new Set([edge])}});
      h.colour??=colour;
      h.tile??=tile;
      break;
    }
  }
  function add(a,b,kind,length,yaw,index){
    const x=cx+a,z=cz+b,cell=data.cells.get(key(x,z));
    if(!cell||cell.sites.some(s=>s.draw===draw&&s.index===index))return;
    cell.sites.push({x,z,kind:'monument',style:kind,length,yaw,index,draw});
  }
  let id=0;
  for(const [segments,kind] of [[walks,'walk'],[crossings,'cross']]){
    for(const [a,b,c,d] of segments){
      const len=Math.hypot(c-a,d-b),n=Math.ceil(len/12);
      for(let i=0;i<n;i++){
        const f=(i+.5)/n;
        add(a+(c-a)*f,b+(d-b)*f,kind,len/n,-Math.atan2(d-b,c-a),id++);
      }
    }
  }
  for(const [x,z] of [[40,-131],[44,-106],[49,-78],[57,-133],[62,-102],
    [28,-59],[5,-55],[-36,-48],[59,-30],[64,6],[28,44],[-12,51]])
    add(x,z,'plant',0,.16,id++);
  add(-27,-40,'marker',0,.16,id++);
}
function draw({x,z,yaw,length,style,index},ground,{box,quad,put,parent},store,offset){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  function p(u,v,y){
    const a=x+c*u+s*v,b=z-s*u+c*v;
    return [a,ground(a,b)+y,b];
  }
  function slab(u,v,y,w,h,d,color,block=false){
    const [a,b,f]=p(u,v,y);
    box(a,b,f,w,h,d,yaw,color);
    if(block&&store)store.add(solid(offset.x+a,offset.z+f,w/2,d/2,yaw,-Infinity,offset.y+b+h/2,'thing'));
  }
  function patch(a,b,l,r,h,color){
    quad(p(a,l,h),p(a,r,h),p(b,r,h),p(b,l,h),color);
  }
  if(style==='walk'||style==='cross'){
    if(index===3||index===18)student(parent,p,index);
    const crossing=style==='cross',n=Math.ceil(length/(crossing?1.04:1.55)),step=length/n;
    for(let i=0;i<n;i++){
      const u=i*step-length/2;
      if(crossing)patch(u+.22*step,u+.68*step,-1.38,1.38,.043,'#f1ebd6');
      else{
        patch(u,u+step,-.94,.94,.052,(i+index)%3?'#c6bfb0':'#cfc8b9');
        patch(u,u+.021,-.94,.94,.058,'#948e82');
        patch(u,u+step,.86,.94,.06,'#e3dcc9');
      }
    }
    return;
  }
  if(style==='plant'){
    slab(0,0,.08,1.26,.16,1.26,'#574432');
    slab(0,0,1.6,.22,3.2,.22,'#68513f',true);
    for(let i=0;i<5;i++){
      const a=i*2.4+index;
      put('bush_flowers',...p(Math.cos(a)*.68,Math.sin(a)*.68,3.35+i*.29),a,1.68,1.55,1.68,
        ['#587847','#729353','#486842'][i%3]);
    }
    return;
  }
  // Blue and gold address blade with twin inset bars at the Haste walk.
  slab(0,0,.72,1.44,1.44,.32,'#243e55',true);
  slab(0,0,1.43,1.5,.065,.37,'#dbab4d');
  for(const side of [-1,1])for(const u of [-.12,.12])
    slab(u,side*.17,.86,.104,.61,.035,'#f3d081');
}
