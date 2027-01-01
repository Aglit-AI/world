import * as T from 'three';
import {G,emit} from '../../../core.js';
import {isPartyCode,channel} from '../../../net/choice.js';
import {say} from './gladeSportsData.js';
import {tables,recipes} from './cookRelay.js';
import {matchFocus} from './matchFocus.js';
import {miniature} from './miniatures.js';

export function partyCook(root,ground,frame,camp,move,leave){
 const link=G.sys.net?.link;
 if(!isPartyCode(channel())||!link?.gladeEnabled||!G.sys.net.live)return null;
 const [lat,lon]=frame.coords(camp.x,camp.z);
 const send=(op,extra={})=>link.send({t:'glade',g:3,op,...extra});
 link.glade=null;
 if(!send('join',{lat,lon}))return null;
 let last,focus,group,ring,hud,goal,allowed=false,ping=performance.now(),ack=ping,finished=0;
 const post={label:say('Party cookout','Cocina en equipo'),prompt:'',use(){
   if(!allowed||!last||G.mode!=='play')return false;
   allowed=false;return send('play',{beat:last.rev,i:goal});
 }};
 function build(){
   group=new T.Group();root.add(group);
   for(const i of [0,1,3]){
     const [dx,dz]=tables[i],x=camp.x+dx,z=camp.z+dz;
     const art=miniature();
     for(const a of [-.5,.5])for(const b of [-.24,.24])art.box(0x77432d,a,.36,b,.1,.78,.1);
     art.box(0xbd7044,0,.78,0,1.3,.12,.85);
     art.box(i===0?0xc93a56:i===1?0xeba833:0x209d88,0,.85,0,1.25,.05,.76);
     if(i===3){
       for(const a of [-.31,.31])art.bead(0xfaf4d9,a,.92,0,.26,.045,.26);
     }else for(let j=0;j<8;j++){
       const a=(j%4-1.5)*.24,b=j<4?-.14:.14;
       if(i===0){art.bead(0xff3044,a,1,b,.13);art.bead(0x73b245,a,1.13,b,.09,.04,.06)}
       else art.box(0xfff9e2,a,1,b,.18,.23,.19);
     }
     art.mesh(group).position.set(x,ground(x,z),z);
   }
   ring=new T.Mesh(new T.RingGeometry(1,1.13,40),new T.MeshBasicMaterial({color:0xffda50,side:T.DoubleSide}));
   ring.rotation.x=-Math.PI/2;group.add(ring);
   hud=document.createElement('div');document.body.append(hud);
   hud.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);padding:10px 15px;border-radius:16px;background:#102844ee;color:#fff3d8;z-index:20;font:700 16px/1.45 system-ui;text-align:center;white-space:pre-line;max-width:80vw;width:max-content;pointer-events:none';
   focus=matchFocus(post,leave);
 }
 function clear(){
   send('leave');focus?.clear();hud?.remove();
   group?.removeFromParent();group?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 }
 function update(x,z,standing){
   const now=performance.now(),m=link.glade;
   if(link!==G.sys.net?.link||now-ack>5000||!G.sys.net.live||m?.g===3&&m.full){
     emit('toast',{text:say('Use Fire kit together on the same open lawn.','Usen la fogata juntos en el mismo césped.'),kind:'info'});
     leave();return;
   }
   if(now-ping>520){ping=now;send('stay')}
   if(m?.g===3&&m.kitchen&&m.kitchen!==last){
     last=m.kitchen;ack=now;
     if(!group){
       if(!move(...frame.position(last.lat,last.lon))){leave();return}
       build();
     }
   }
   if(!last)return;
   const {count,prep,hand,hot,done,plate,burns}=last;
   hud.hidden=G.mode!=='play';
   if(done===recipes.length){
     if(!finished){
       finished=now;
       if(last.work)emit('world:viewpoint',{id:'campfire_chef'});
       hud.textContent=say('Three orders served!','¡Tres pedidos servidos!');
       post.prompt=say('Feast!','¡Fiesta!');allowed=false;focus.step();
     }
     if(now-finished>2700)leave();
     return;
   }
   const ingredient=recipes[done][prep],elapsed=hot?link.now()/1000-hot:0;
   goal=plate?3:hot||hand===ingredient?2:ingredient;
   const [dx,dz]=tables[goal],a=camp.x+dx,b=camp.z+dz,d=Math.hypot(x-a,z-b);
   const near=d<(goal===2?2.05:1.56)&&(goal!==2||d>.53);
   const name=ingredient===0?say('berries','frutas'):say('marshmallow','nube');
   const action=plate?say('Serve at teal table','Sirve en la mesa verde'):hot?
     elapsed>=2.25?say('Lift now!','¡Retira ya!'):say('Wait for gold','Espera el dorado'):
     goal===2?say('Add ','Añade ')+name:say('Take ','Recoge ')+name;
   allowed=standing&&near&&(!hot||elapsed>=2.25&&elapsed<4.55);
   ring.position.set(a,ground(a,b)+.085,b);ring.material.color.setHex(allowed?0x68ffba:0xffd65a);
   const recipe=recipes[done].map((n,j)=>(j<prep?'✓ ':'')+(n===0?say('Berry','Fruta'):say('Mallow','Nube'))).join(' + ');
   const text=say('Order ','Pedido ')+(done+1)+'/3 · '+count+say(' cooks',' cocineros')+'\n'+recipe+'\n'+action+(burns?' · '+say('Retries ','Reintentos ')+burns:'');
   if(hud.textContent!==text)hud.textContent=text;
   post.prompt=near?action:say('Run to gold','Corre al amarillo');
   focus.ready=allowed;focus.progress=hot?Math.min(1,elapsed/2.25):null;focus.step();
   return hot?elapsed/2.25:0;
 }
 return {update,clear};
}
