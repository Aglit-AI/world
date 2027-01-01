import {matchFocus} from './matchFocus.js';
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {humanRig,BONES,PARENT} from '../../../characters/human.js';
import {miniature} from './miniatures.js';
import {cities} from './tennisSites.js';
import {nearCourts} from './tennisIndex.js';
import {say} from './gladeSportsData.js';

const toast=text=>emit('toast',{text,kind:'info'});
const clamp=t=>Math.min(1,Math.max(0,t));
function dispose(group){
 group.removeFromParent();
 group.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();m.skeleton?.dispose()}});
}
function racket(parent){
 const art=miniature(true);
 art.rod(0x152a44,[0,0,0],[0,.36,0],.032);
 for(let j=0;j<24;j++){
   const p=k=>[.177*Math.sin(k*Math.PI/12),.53+.22*Math.cos(k*Math.PI/12),0];
   art.rod(0xff6848,p(j),p(j+1),.017);
 }
 for(let i=-4;i<=4;i++){
   const d=i*.034,l=2*Math.sqrt(.17**2-d*d);
   art.box(0xfbf9ed,d,.53,0,.008,l*1.23,.007);
   art.box(0xfbf9ed,0,.53+d*1.23,0,l,.008,.007);
 }
 return art.mesh(parent);
}
function partner(parent){
 const rig=humanRig(BONES,PARENT,{frame:'female',pattern:{coat:'club',lower:'pleats',boot:'laced',hat:'flatbrim',main:'teal',trim:'cream',legs:'white'}},true);
 const body=rig.scene,bone=name=>rig.humanoid.getRawBoneNode(name);
 parent.add(body);
 const bat=racket(bone('rightHand'));bat.rotation.z=1.82;
 bone('leftUpperArm').rotation.z=-1.16;
 bone('leftLowerArm').rotation.y=-.94;
 return (x,y,z,step,swing)=>{
   body.position.set(x,y+.04*Math.abs(Math.sin(step)),z);
   body.rotation.y=Math.PI+.35*swing;
   bone('rightUpperArm').rotation.set(0,.38+.98*swing,.88-.58*swing);
   bone('rightLowerArm').rotation.y=.5;
   bone('leftUpperLeg').rotation.x=.28*Math.sin(step);
   bone('rightUpperLeg').rotation.x=-.28*Math.sin(step);
 };
}
function court(root,row,frame,ground){
 const [city,a,b,angle,length,width,id]=row,[x,z]=frame.position(a/1e6,b/1e6);
 const yaw=angle*Math.PI/180,c=Math.cos(yaw),s=Math.sin(yaw),L=length/20,W=width/20;
 const group=new T.Group(),base=ground(x,z);
 group.position.set(x,base,z);group.rotation.y=yaw;
 const h=(u,v)=>ground(x+c*u+s*v,z-s*u+c*v)-base;
 const local=(px,pz)=>[(px-x)*c-(pz-z)*s,(px-x)*s+(pz-z)*c];
 const art=miniature(),white=0xfffdf1,ink=0x163350;
 const grid=Array.from({length:25},(_,j)=>Array.from({length:13},(_,i)=>h(W*(i/6-1),L*(j/12-1))));
 if(grid.some(r=>r.some(y=>!Number.isFinite(y)||Math.abs(y)>2)))return null;
 art.surface(12,24,(u,v)=>[(2*u-1)*W,.034+grid[Math.round(24*v)][Math.round(12*u)],(2*v-1)*L,u<.1||u>.9?0x397e70:0x306e93],false);
 function line(u,v,d,e){
   const n=Math.ceil(Math.hypot(d-u,e-v)),p=k=>{const a=u+(d-u)*k/n,b=v+(e-v)*k/n;return [a,h(a,b)+.065,b]};
   for(let i=0;i<n;i++)art.rod(white,p(i),p(i+1),.034);
 }
 for(const side of [-1,1]){
   line(-W,side*L,W,side*L);line(-.75*W,side*6.4,.75*W,side*6.4);
   for(const u of [W,.75*W])line(side*u,-L,side*u,L);
   art.rod(ink,[side*W,h(side*W,0),0],[side*W,h(side*W,0)+1.14,0],.052);
 }
 line(0,-6.4,0,6.4);
 for(let i=0;i<=64;i++){
   const u=W*(i/32-1),y=h(u,0),top=.96+.13*Math.abs(u/W);
   art.rod(ink,[u,y+.06,0],[u,y+top,0],.009);
   if(i===64)continue;
   const d=u+W/32,dy=h(d,0);
   for(let j=1;j<=7;j++)art.rod(j===7?white:ink,[u,y+j*top/7,0],[d,dy+j*(.96+.13*Math.abs(d/W))/7,0],j===7?.031:.008);
 }
 art.mesh(group);root.add(group);
 return {id,city,x,z,h,group,local,L,W,yaw};
}
function match(site,side){
 const group=new T.Group();site.group.add(group);
 group.rotation.y=side===1?0:Math.PI;
 const {L}=site,D=L-1.65,h=(u,v)=>site.h(side*u,side*v);
 const cpu=partner(group),bat=racket(group);
 const mesh=(geo,color)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));group.add(m);return m};
 const ball=mesh(new T.SphereGeometry(.113,14,9),0xe3ff45),ring=mesh(new T.RingGeometry(.9,1.07,40),0xffcf58);
 ring.rotation.x=-Math.PI/2;
 let score=0,lane=0,t=0,back=false,source=0,target=0,step=0,last=0,duration=1.8,ended=false;
 let won=false,lives=3,best=0,reset=0,focus;
 const windowSize=()=>Math.max(.14,.29-score*.015);
 const ready=()=>!back&&!reset&&Math.abs(t-duration)<=windowSize();
 const close=(u,v)=>Math.hypot(u-lane,v+D)<=1.16;
 function fault(reason){
   lives--;score=0;reset=lives?1.05:1.6;
   focus.result(reason,false);
   if(!lives)toast(say('Best rally · ','Mejor racha · ')+best);
 }
 function swing(u,v){
   if(back||ended||reset||!focus)return false;
   if(!close(u,v)){focus.result(say('Move closer!','¡Acércate!'),false);return false}
   if(!ready()){
     if(t<duration-windowSize()-.155)focus.result(say('Early · wait for gold','Pronto · espera el dorado'),false);
     return false;
   }
   focus.result((Math.abs(t-duration)<.09?say('Perfect!','¡Perfecto!'):say('Good!','¡Bien!'))+' ×'+(score+1),true);
   best=Math.max(best,score+1);
   score++;back=true;t=0;source=lane;target=T.MathUtils.clamp(-lane*.83+(Math.random()-.5)*2,-3,3);duration=1.11;
   if(score===5&&!won){won=true;emit('world:viewpoint',{id:'glade_tennis'});toast(say('Baseline Ace · 5 returns!','¡As de fondo · 5 devoluciones!'))}
   return true;
 }
 function update(u,v,dt,controls){
   focus=controls;
   if(reset){
     reset=Math.max(0,reset-dt);
     if(!reset){
       if(!lives)ended=true;
       source=last;target=lane=0;duration=1.9;t=0;
     }
   }else t+=dt;
   if(back&&t>=duration){
     back=false;t-=duration;source=target;
     const shift=(1.1+Math.random()*1.65)*(Math.random()<.5?-1:1);
     const next=lane+shift;
     lane=target=Math.abs(next)>3.45?lane-shift:next;
     duration=Math.max(.97,1.64-.06*score);
   }
   if(!back&&!reset&&t>duration+windowSize())fault(close(u,v)?say('Late!','¡Tarde!'):say('Out of reach','Fuera de alcance'));
   const q=clamp(t/duration),x=source+(target-source)*q,z=(back?1:-1)*D*(2*q-1);
   // Contact, bounce inside the service half, then rise to racket height.
   const p=q<.78?q/.78:(q-.78)/.22;
   const y=q<.78?1.19-1.04*p+5.6*p*(1-p):.15+.96*p+.42*p*(1-p);
   ball.position.set(x,h(x,z)+y,z);
   const aiX=(back?last+(target-last)*T.MathUtils.smoothstep(q,0,.91):source)-.74;
   if(!back)last=source;
   if(back)step+=dt*13;
   cpu(aiX,h(aiX,D),D,step,Math.max(0,1-(back?duration-t:t)/.36));
   bat.position.set(u+.42,h(u,v)+1,v+.36);
   bat.rotation.set(.3+(back?Math.max(0,1-t*3)*1.8:0),0,-.92);
   ring.visible=!back&&!reset;ball.visible=!reset;ring.position.set(lane,h(lane,-D)+.097,-D);
   ring.material.color.setHex(ready()&&close(u,v)?0x31ff93:0xffcf58);
   const on=close(u,v),swingNow=ready()&&on;
   const yaw=site.yaw+(side===1?0:Math.PI),c=Math.cos(yaw),sn=Math.sin(yaw);
   const dx=lane-u,dz=-D-v;
   const dir=focus.direction(dx*c+dz*sn,dz*c-dx*sn);
   const prompt=reset?lives?say('Next serve','Otro saque'):say('Match over','Fin'):back?say('Recover','Vuelve'):!on?dir: swingNow?say('Swing!','¡Golpea!'):say('Watch the bounce','Mira el bote');
   const cue=back?say('Recover toward center','Vuelve al centro'):reset||swingNow?prompt:!on?dir+say(' · Run to yellow',' · Corre al amarillo'):say('Bounce → Swing on gold','Bote → Golpea en dorado');
   focus.coach(say('Tennis · ','Tenis · ')+score+'/5  ·  '+say('Best ','Récord ')+best+'  ·  '+'●'.repeat(lives)+'○'.repeat(3-lives),cue,back||reset?null:t-duration,windowSize(),.09);
   focus.ready=swingNow;focus.wind=(!reset&&!back&&on) ? .54*clamp(t/duration) : 0;
   return prompt+' · '+score;
 }
 return {group,side,update,swing,get progress(){return back||reset?null:clamp(t/duration)},get ended(){return ended}};
}
export function tennisPlay(root,origin,ground,frame){
 const active=new Map();
 let pending=[];
 let game,site,px,pz,lastX=Infinity,lastZ=Infinity;
 const post={id:'world_tennis',kind:'sport',auto:false,radius:.7,enabled:false,use(){
   if(!post.enabled||!site||G.mode!=='play'||G.uiHold)return false;
   const [u,v]=site.local(px,pz);
   if(!game){
     game=match(site,v>0?-1:1);
     game.focus=matchFocus(post,stop);
     toast(say('Run to yellow · Swing on gold · 3 chances','Corre al amarillo · Golpea en dorado · 3 intentos'));
   }
   else return game.swing(u*game.side,v*game.side);
   return true;
 }};
 function stop(){
   if(game){game.focus?.clear();dispose(game.group)}
   site=game=null;post.enabled=false;
   if(G.focus===post)G.focus=null;
   const i=G.interactables.indexOf(post);if(i>=0)G.interactables.splice(i,1);
 }
 function clear(){stop();for(const c of active.values())if(c)dispose(c.group);active.clear();pending=[];lastX=lastZ=Infinity}
 function update(x,z,inside){
   px=x;pz=z;
   if(Math.hypot(lastX-x,lastZ-z)>12){
     lastX=x;lastZ=z;
     const list=nearCourts(...frame.coords(x,z),75).slice(0,16);
     for(const [id,c] of active)if(!list.some(r=>r[6]===id)){
       if(c&&site===c)stop();if(c)dispose(c.group);active.delete(id);
     }
     pending=list.filter(row=>!active.has(row[6]));
   }
   // Build the nearest surface first, spreading large tennis centres over frames.
   if(pending.length){
     const row=pending.shift();
     active.set(row[6],court(root,row,frame,ground));
   }
   if(inside||!active.size){if(site)stop();return}
   if(game){
     const [a,b]=site.local(x,z),u=a*game.side,v=b*game.side;
     if(game.ended||Math.abs(u)>site.W+1||Math.abs(v+site.L-1.65)>4.6){stop();return}
     const dt=G.mode==='play'&&!G.uiHold?Math.min(.1,G.time.dt):0;
     game.focus.camera(origin.x+site.x*.45+x*.55,origin.z+site.z*.45+z*.55,site.yaw+(game.side===1?0:Math.PI),11,.57,dt);
     post.prompt=game.update(u,v,dt,game.focus);
     game.focus.kind='spike';game.focus.progress=game.progress;

     game.focus.step();
   }else{
     site=null;
     for(const c of active.values())if(c){
       const [u,v]=c.local(x,z);
       if(Math.abs(u)<c.W&&Math.abs(Math.abs(v)-c.L+1.65)<2.6){site=c;break}
     }
     if(!site){if(post.enabled)stop();return}
     post.label='Tennis · '+cities[site.city];post.prompt=say('Play tennis','Jugar al tenis');
   }
   if(!G.interactables.includes(post))G.interactables.push(post);
   Object.assign(post,{enabled:true,x:origin.x+x,y:origin.y+ground(x,z),z:origin.z+z});
 }
 return {update,clear};
}
