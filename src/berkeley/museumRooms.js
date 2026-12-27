import {handmade} from './handmade.js';
// Small indoor scenes on World's existing walk, camera, journal and interaction
// systems. See assets/museums/museum-galleries.md for measured vs reconstructed elements.
import * as T from 'three';
import {G} from '../core.js';
import {t} from '../i18n.js';
import {DIALOGUES} from '../data.js';
import {collectArt} from '../artCollection.js';
import {box,createStore} from '../climb/solids.js';
import {photographArt} from './artThumbnail.js';
import {miniature} from './miniatures.js';

// All exhibit positions, collision and inspection cameras share the
// coordinate frame of the doorway. All dimensions are in metres.
export async function walkGallery(site,origin,threshold,door,yaw,signal,entry){
  const load=({
    denon:()=>import('./denon.js'),
    'deep-time':()=>import('./fossilHall.js'),
    'wallace-atrium':()=>import('./wallaceAtrium.js'),
    moore:()=>import('./mooreLobby.js')
  })[site.gallery];
  const module=await load();
  signal.throwIfAborted();
  const plan=await module.plan(signal);
  if(signal.aborted){plan.dispose?.();signal.throwIfAborted()}
  const {h,r,ceiling,works}=plan;
  const berkeley=site.gallery==='wallace-atrium',mining=site.gallery==='moore';
  // North entrance to VLSB is on the floor above the fossil cast.
  // Offset the gallery west to stay clear of the open court.
  const lead=berkeley ? 25.2 : mining ? .64 : site.gallery==='deep-time' ? .72 : 3;
  const drop=berkeley?3.64:0;
  const opening=berkeley?-5.4:site.gallery==='denon'?7.35:0;
  const rear=r+(mining?3.1:0);
  const [ox,oz]=door(-lead-r,opening);
  const normal=yaw+Math.PI/2,c=Math.cos(normal),s=Math.sin(normal);
  const group=new T.Group(),store=createStore(),kit=miniature();
  const X=origin.x+ox,Y=origin.y+threshold-drop,Z=origin.z+oz;
  group.position.set(X,Y,Z);
  group.rotation.y=normal;
  group.name=site.name;
  Object.assign(group.userData,handmade,{gallery:site.gallery});
  const localX=(a,b)=>(a-X)*c-(b-Z)*s,localZ=(a,b)=>(a-X)*s+(b-Z)*c;
  function barrier(x,z,width,depth,yaw=0,lo=-.22,hi=ceiling,sample){
    const q=box(X+x*c+z*s,Z+z*c-x*s,width/2,depth/2,normal+yaw,Y+lo,Y+hi,'smooth',{noGrip:true});
    if(sample)q.sampleTop=(a,b)=>Y+sample(localX(a,b),localZ(a,b));
    return store.add(q);
  }
  function dispose(){
    group.removeFromParent();
    group.traverse(obj=>{
      if(!obj.isMesh)return;
      obj.material.map?.dispose();
      obj.material.dispose();
      obj.geometry.dispose();
    });
  }
  // Corridor datum follows the broad treads, with level landings at
  // each end. The approach blends only outside the wall plane.
  const lowerEnd=8,run=7.28,steps=22;
  const level=d=>drop*Math.min(1,Math.max(0,(d-lowerEnd)/run));
  function passage(){
    const {box:slab,rod}=kit;
    const x=opening,w=1.2;
    for(const sign of [-1,1]){
      const a=sign*h,b=x+sign*w;
      barrier((a+b)/2,r+.075,Math.abs(a-b),.17);
      barrier(h*sign,(r-rear)/2,.18,r+rear+.1);
      barrier(x+sign*1.27,r+lead/2,.14,lead+.1,0,-.3,drop+4.2);
      slab(0xe6ddc9,x+sign*1.27,drop/2+1.87,r+lead/2,.14,drop+3.8,lead+.01);
    }
    barrier(0,-rear,2*h,.13);
    barrier(x,r+.08,2.4,.18,0,2.76,ceiling);
    barrier(0,(r-rear)/2,2*h,r+rear,0,ceiling-.08,ceiling+.12);
    slab(0xf3edda,x,drop+3.76,r+lead/2,2.4,.12,lead);
    if(!drop){
      slab(0xdccbae,x,-.088,r+lead/2,2.4,.176,lead+.028);
      slab(0xf1ead4,x,3.23,r+lead-.07,2.41,.93,.14);
      if(lead>1)slab(0xfff6c4,x,3.67,r+lead/2,.44,.07,.83);
      return;
    }
    slab(0xf3eee2,x,-.081,r+lowerEnd/2,2.4,.162,lowerEnd);
    const top=lowerEnd+run;
    slab(0xd8cdbd,x,drop-.08,r+(lead+top)/2,2.4,.16,lead-top+.02);
    for(let j=0;j<steps;j++){
      const a=(j+.5)/steps,d=r+lowerEnd+a*run,y=drop*a;
      slab(j%2?0xdbd6cb:0xe0dbd4,x,y-.078,d,2.4,.19,run/steps+.01);
      slab(0x756958,x,y+.024,d-.139,2.4,.014,.05);
    }
    for(const side of [-1,1]){
      const u=x+side*1.12;
      const rail=d=>[u,level(d)+.94,r+d];
      for(const [a,b] of [[0,lowerEnd],[lowerEnd,top],[top,lead]])
        rod(0x51473e,rail(a),rail(b),.049);
      for(let i=0;i<13;i++){
        const d=1.02+1.91*i;
        slab(0x8f7559,u,level(d)+.875,r+d,.17,.068,.063);
        slab(0x95857a,x+side*1.187,level(d)+1.8,r+d,.028,3.6,.056);
      }
    }
    for(let i=0;i<7;i++){
      const d=1.8+i*3.6;
      slab(0xd4cabc,x,level(d)+3.66,r+d,2.4,.3,3.61);
      slab(0xfffdee,x,level(d)+3.49,r+d,.5,.07,1.6);
    }
  }
  let windows;
  try{
    passage();
    windows=module.windows?.(group,entry,r+lead);
    plan.draw({kit,group,barrier,solid:barrier,walkIn:true,windows});
    const room=kit.mesh(group);
    // Keep the shared kit’s lit vertex colours and World’s day/night exposure.
    windows?.install(room);
    room.receiveShadow=false;
  }catch(error){dispose();throw error}
  let focused,viewing;
  function artView(aspect){
    if(!viewing||!G.dialogue.active||G.dialogue.id!=='world_artwork'||!(aspect>0))return;

    const {eye:[a,b,c],target:[u,v,w],width,height}=viewing.shot;
    const distance=Math.hypot(a-u,b-v,c-w);
    // Reserve space below the subject for the shared dialogue box. Widen
    // the lens for portrait displays without backing through another wall.
    const span=Math.max(height/.64,width/(aspect*.88));
    const fov=Math.min(125,360/Math.PI*Math.atan(span/(distance*2)));
    const cos=Math.cos(normal),sin=Math.sin(normal);
    return [fov,X+a*cos+c*sin,Y+b,Z+c*cos-a*sin,
      X+u*cos+w*sin,Y+v-Math.min(span,distance*2.5)*.135,Z+w*cos-u*sin];
  }
  const inspect={kind:'artwork',radius:1,enabled:false,auto:false,use(){
    if(!this.enabled||!focused||!group.parent||G.mode!=='play'||G.uiHold||G.dialogue.active)return false;
    const work=focused;
    DIALOGUES.world_artwork={lines:[[work.name,work.fact]],indoorView:true};
    if(!G.sys.quests.startDialogue('world_artwork'))return false;
    viewing=work;
    // An accession belongs to its collection even if its maker is unknown.
    const record={...work,view:site.loc,center:site.loc,gallery:site.gallery,place:site.name};
    const collect=plan.collect??collectArt;
    collect(work.id,record,ready=>photographArt(G.sys.real,artView,G.three.camera,ready));
    return true;
  }};
  function update(within){
    const p=G.player.pos,x=localX(p.x,p.z),z=localZ(p.x,p.z);
    let next,range=Infinity;
    if(within&&Math.abs(p.y-Y)<1.25)for(const work of works){
      const [a,b,radius]=work.station,d=(a-x)**2+(b-z)**2;
      if(d<radius*radius&&d<range){range=d;next=work}
    }
    if(next!==focused){
      focused=next;
      if(G.focus===inspect)G.focus=null;
      inspect.enabled=!!next;
      if(next)Object.assign(inspect,{id:'exhibit_'+next.id,ref:next.id,label:next.name,
        prompt:'Examine'});
    }
    inspect.x=p.x;inspect.y=p.y;inspect.z=p.z;
  }
  function release(){
    inspect.enabled=false;
    focused=viewing=undefined;
    if(G.focus===inspect)G.focus=null;
    const i=G.interactables.indexOf(inspect);
    if(i>=0)G.interactables.splice(i,1);
  }
  G.interactables.unshift(inspect);
  return {group,store,update,artView,drop,windows,floor:threshold,
    dimensions:{depth:lead+r+rear,half:h,ceiling,drop,opening},
    contains(u,v){
      // Include the full solid reveal. A handhold trace probes every
      // 8 cm and must hit the room's smooth, no-grip wall before the
      // exterior footprint becomes eligible behind the glazing.
      if(u> -lead+.17)return Math.abs(v)<1.34;
      return Math.abs(v-opening)<h+.09;
    },
    floorAt:u=>threshold-drop+level(lead+u),
    dispose(){release();dispose()}};
}
