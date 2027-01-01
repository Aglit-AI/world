import * as T from 'three';
import {G,emit} from '../../../core.js';
import {pickup} from './gladeRelay.js';
import {base,team,goal,centre,dist,advance,canReach,flight,newDuo} from './duoRules.js';
import {say} from './gladeSportsData.js';
const blue=0x30d7ff,red=0xff7352,gold=0xffdc4a;
const names={dig:['Bump','Recibe'],set:['Set','Coloca'],spike:['Spike down','Remata'],serve:['Serve','Saca'],catch:['Catch','Atrapa'],throw:['Pass','Pasa']};
export function duoView(root,origin,ground,r,site){
 const {g,i}=r,disc=g===2,[cx,cz]=centre(g),mine=team(i),direction=goal(mine);
 const group=new T.Group();root.add(group);
 const pos=(obj,[x,z],dy=.09)=>obj.position.set(cx+x,ground(cx+x,cz+z)+dy,cz+z);
 function mark(geo,color,opacity=1){
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}));
   m.rotation.x=-Math.PI/2;group.add(m);return m;
 }
 const band=mark(new T.RingGeometry(.84,1,40),gold);
 const beat=mark(new T.RingGeometry(.97,1.025,52),0xffffff,.94);
 const arrow=mark(new T.ConeGeometry(.26,.52,5),gold);
 arrow.rotation.x=Math.PI;
 const dots=Array.from({length:9},()=>mark(new T.CircleGeometry(.085,8),gold));
 const players=Array.from({length:4},(_,j)=>mark(new T.RingGeometry(.39,.48,28),team(j)===mine?blue:red));
 const passPath=disc?Array.from({length:12},()=>mark(new T.CircleGeometry(.1,8),blue)):[];
 const landing=disc?mark(new T.RingGeometry(.55,.68,32),blue):null;
 const actors=Array.from({length:4},(_,j)=>[...base(g,j)]);
 if(disc){
   for(const side of [-1,1]){
     const color=side===direction?blue:red;
     for(let k=-5;k<=5;k++){
       pos(mark(new T.PlaneGeometry(2.6,1.02),color,.36),[side*8.3,k],.06);
       pos(mark(new T.PlaneGeometry(.14,1.02),0xffffff),[side*7,k],.08);
     }
     for(let j=-9;j<=9;j++)pos(mark(new T.PlaneGeometry(1,.08),0xffffff),[j,side*5.5]);
     for(const z of [-5.5,5.5]){
       const p=mark(new T.CylinderGeometry(.08,.12,1.7),color);
       p.rotation.x=0;pos(p,[side*7,z],.85);
       pos(mark(new T.RingGeometry(.3,.4,24),color),[side*7,z]);
     }
   }
 }
 const hud=document.createElement('div');
 hud.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 52px);left:50%;transform:translateX(-50%);background:#0a2038ed;color:white;text-align:center;border-radius:16px;padding:8px 15px;font:700 14px/1.45 system-ui;z-index:20;pointer-events:none;width:max-content;max-width:78vw';
 const score=document.createElement('div'),cue=document.createElement('div');
 cue.style.color='#ffe584';hud.append(score,cue);document.body.append(hud);
 const lane=document.createElement('div'),needle=document.createElement('div'),resultLine=document.createElement('div');
 lane.style.cssText='position:relative;height:12px;background:#42516a;border-radius:9px;margin:8px auto;width:min(280px,65vw)';
 needle.style.cssText='position:absolute;top:-4px;bottom:-4px;width:4px;border-radius:3px;background:white;box-shadow:0 0 0 2px #112035;transform:translateX(-50%)';
 resultLine.style.cssText='color:#95ffdf;font-weight:900;letter-spacing:.04em';
 lane.append(needle);hud.append(lane,resultLine);
 let previousPossession=-1;
 let until=0,grade='',chain=0;
 function flash(text,ok=false){
   until=t+.85;resultLine.textContent=text;resultLine.style.color=ok?'#95ffdf':'#ffb098';
 }
 function contact(kind){
   if(kind==='serve'||kind==='throw')flash(say('Sent!','¡Enviado!'),true);
   else flash(grade+'  ×'+(++chain),true);
   reward(kind);
 }
 const saved={pitch:G.cam.pitch,yaw:G.cam.yaw,dist:G.cam.dist};
 const focus=G.sys.courtView={x:origin.x+cx,z:origin.z+cz,amount:0};
 const localStart=G.time.playSec;
 const aim=disc?direction*Math.PI/2:Math.atan2(focus.x-G.player.pos.x,focus.z-G.player.pos.z);
 let s=r.match||newDuo(g,0,i),feet=[0,0],t=0,previous=0,waiting=-1,accepted=null,personal=0,previousKind,dead=false;
 const role=site.role;
 pickup.role=role;
 const board=pickup.board={role,actors,ball:[cx,cz,1],hit:-1,pulse:0};
 function reward(kind){
   if((disc&&kind!=='catch')||(!disc&&kind==='serve'))return;
   personal++;
   if(personal===site.goal)emit('world:viewpoint',{id:site.id});
 }
 function use(){
   if(dead||waiting===s.seq)return false;
   if(!canReach(s,i,t,feet)){
     if(s.i===i||disc&&s.kind==='catch'&&team(s.i)!==mine){
       if(!canReach(s,i,s.end,feet))flash(disc&&Math.abs(s.to[0])>=7?say('Cross the goal line','Cruza la línea'):say('Move closer!','¡Acércate!'));
       else flash(t<s.end?say('Early · wait for gold','Pronto · espera el dorado'):say('Late!','¡Tarde!'));
     }
     return false;
   }
   const kind=s.kind;
   grade=Math.abs(t-s.end)<.105?say('Perfect!','¡Perfecto!'):say('Good!','¡Bien!');
   if(r.link){
     if(!r.link.send({t:'glade',op:'play',duo:true,g,beat:s.seq}))return false;
     waiting=s.seq;previousKind=kind;
   }else if(advance(s,t,pickup.holders,{seq:s.seq,i,feet}))contact(kind);
   return true;
 }
 function update(x,z){
   const dt=Math.min(.1,G.time.dt);
   t=r.link?r.link.now()/1000:G.time.playSec-localStart;
   feet=[x-cx,z-cz];
   if(disc?Math.abs(feet[0])>12||Math.abs(feet[1])>10:dist(feet,[0,0])>8)return null;
   if(r.link){
     s=r.match;
     if(r.last.seats[i]?.[2]===waiting&&waiting>=0&&accepted!==waiting){contact(previousKind);accepted=waiting}
   }else advance(s,t,pickup.holders);
   if(s.seq!==previous){
     if(previous){
       board.hit=board.next;board.pulse=1;
     }
     previous=s.seq;
   }
   board.next=s.i;board.pulse=Math.max(0,board.pulse-dt*3.6);
   pickup.time=t;
   const end=s.kind==='won'||s.kind==='point',block=disc&&s.kind==='catch'&&team(s.i)!==mine;
   const receiver=disc&&s.kind==='throw'&&(i^1)===s.i;
   const defend=disc&&s.kind==='throw'&&team(s.i)!==mine;
   const passing=disc&&s.kind==='throw'&&s.i===i;
   const active=i===s.i||block;
   const ready=waiting!==s.seq&&!end&&canReach(s,i,t,feet);
   const [bx,bz,by]=flight(s,t);board.ball=[cx+bx,cz+bz,by];
   // Preview the same lead pass the room will send, including its end-zone cut.
   let lead;
   if(disc){
     const dir=goal(team(s.i));
     lead=[dir*Math.min(8,Math.max(-2,dir*s.to[0]+5)),(s.i%2?-1:1)*(2.2+.45*(s.seq%3))];
     landing.visible=passing;
     if(passing){
       pos(landing,lead,.18);landing.scale.setScalar(1+.14*Math.sin(t*8));
     }
     passPath.forEach((m,j)=>{
       m.visible=passing;
       if(!passing)return;
       const q=(j+(t*5%1))/passPath.length;
       pos(m,[s.to[0]+(lead[0]-s.to[0])*q,s.to[1]+(lead[1]-s.to[1])*q],.16);
     });
   }
   const target=receiver||defend?lead:s.to;
   const far=receiver||defend?dist(feet,target)>1:active&&!canReach(s,i,s.end,feet);
   const show=!end&&(active||receiver||defend);
   const held=s.kind==='throw'||s.kind==='serve';
   const left=Math.max(0,s.end-t);
   r.focus.kind=s.kind;r.focus.ready=ready;
   r.focus.wind=active&&!far&&!end?Math.max(0,.56-left*.72):0;
   r.focus.progress=show?(held&&ready?1:1-Math.min(1,left/1.6)):null;
   beat.visible=show&&!held;pos(beat,target,.145);
   beat.scale.setScalar(1+Math.min(1.45,left)*.85);
   arrow.visible=show&&far;
   if(arrow.visible)pos(arrow,target,1.4+.14*Math.sin(7*t));
   band.visible=show;
   pos(band,target,.13);band.material.color.setHex(ready?0x49ff93:gold);
   band.scale.setScalar(1+.055*Math.cos(t*9));
   dots.forEach((m,j)=>{
     m.visible=show&&far;
     if(m.visible){
       const q=(j+(t*3%1))/dots.length;
       pos(m,[feet[0]+(target[0]-feet[0])*q,feet[1]+(target[1]-feet[1])*q],.115);
     }
   });

   for(let j=0;j<4;j++){
     const p=actors[j],home=base(g,j);
     let to=home;
     if(j===s.i)to=s.to;
     else if(disc){
       if(j===(s.i^1))to=s.kind==='throw'?lead:[goal(team(j))*Math.min(8,goal(team(j))*s.to[0]+5),home[1]];
       else to=[T.MathUtils.clamp(s.to[0]+goal(team(s.i))*1.8,-6,6),home[1]*1.42];
     }else if(j===board.hit&&board.pulse>0)to=s.from;
     const step=Math.min(1,dt*5.8/Math.max(.01,dist(p,to)));
     p[0]+=(to[0]-p[0])*step;p[1]+=(to[1]-p[1])*step;
     players[j].visible=j===i||!pickup.holders[j];
     pos(players[j],j===i?feet:p,.105);
   }
   const zoom=1-Math.exp(-5*dt);
   if(focus.amount<.96)G.cam.yaw+=Math.atan2(Math.sin(aim-G.cam.yaw),Math.cos(aim-G.cam.yaw))*zoom;
   focus.amount+=(1-focus.amount)*zoom;
   focus.x=origin.x+cx+(disc?feet[0]*.68+target[0]*.32:feet[0]*.24);
   focus.z=origin.z+cz+(disc?feet[1]*.68+target[1]*.32:feet[1]*.24);
   G.cam.dist+=((disc?10.3:4.85+Math.max(0,dist(feet,[0,0])-1.6)*.73)-G.cam.dist)*zoom;
   G.cam.pitch+=((disc?.98:.81)-G.cam.pitch)*zoom;
   const act=block?say('Intercept','Intercepta'):names[s.kind]?say(...names[s.kind]):'';
   let msg;
   if(end)msg=(team(s.i)===mine?say('Blue scores!','¡Punto azul!'):say('Orange scores','Punto naranja'));
   else if(ready)msg=act+'!';
   else if(defend)msg=far?say('Cut off the pass','Corta el pase'):say('Hold here · intercept on gold','Espera · intercepta en dorado');
   else if(receiver&&!far)msg=say('Ready · wait for the throw','Espera el pase');
   else if(receiver)msg=say('Run ahead for the pass','Corre para recibir');
   else if(active)msg=(far?say('Run to yellow','Corre al amarillo'):say('Get ready','Prepárate'))+' · '+act;
   else if(team(s.i)===mine)msg=say('Your teammate','Tu compañero')+' · '+act;
   else msg=disc?say('Defend the orange end','Defiende la zona naranja'):say('Watch the rebound','Mira el rebote');
   if(show&&far&&disc&&Math.abs(target[0])>=7&&!block&&!defend)msg=say('Run into the BLUE end zone','Corre a la zona AZUL');
   if(passing&&ready)msg=direction*lead[0]>=7?say('Pass into blue!','¡Pasa a la zona azul!'):say('Pass to your teammate!','¡Pasa a tu compañero!');
   if(passing&&far)msg=say('Return to the disc','Vuelve al disco');
   if(disc&&s.kind==='catch'&&ready&&!block&&direction*target[0]>=7)msg=say('Catch to score!','¡Atrapa para anotar!');
   if(s.kind==='won'){
     msg=team(s.i)===mine?say('You won!','¡Ganaste!'):say('Orange wins','Gana naranja');
     if(t>s.start+2.8)return null;
   }
   const heading=say('You · Blue ','Tú · Azul ')+s.points[mine]+'  —  '+s.points[1-mine]+say(' Orange',' Naranja')+'  ·  2v2';
   const rule=disc?say('Catch in blue · First to 3','Atrapa en azul · A 3 puntos'):say('Bump → Set → Spike','Recibe → Coloca → Remata');
   if(show&&far){
     const dx=target[0]-feet[0],dz=target[1]-feet[1];
     const angle=G.cam.yaw-Math.atan2(dx,dz);
     const dir=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8];
     msg=dir+' '+Math.ceil(Math.hypot(dx,dz))+' m · '+msg;
   }
   const timed=active&&!held&&!end&&waiting!==s.seq;
   if(disc&&s.kind==='throw'&&team(s.i)!==mine&&previousPossession===mine)flash(say('Turnover · defend!','¡Pérdida · defiende!'));
   if(disc&&!end)previousPossession=team(s.i);
   lane.hidden=!timed;
   resultLine.hidden=t>until||!until;
   if(end||disc&&s.kind==='throw'&&team(s.i)!==mine)chain=0;
   if(timed){
     // Show the same early, perfect and late thresholds as the rally.
     const span=1.6+(block&&!pickup.holders[s.i]?0:.42),pct=v=>100*(1.6+v)/span+'%';
     const open=pct(block?-.58:-.4),a=pct(-.105),b=pct(.105);
     lane.style.background='linear-gradient(90deg,#42516a '+open+',#f2aa34 '+open+' '+a+',#fff4ad '+a+' '+b+',#f2aa34 '+b+')';
     needle.style.left=pct(Math.max(-1.6,Math.min(.42,t-s.end)));
     if(!far&&!ready&&t<s.end)msg=say('Hold position · hit on gold','Quédate · golpea en dorado');
   }
   if(ready)msg=(G.intent.device==='touch'?say('TAP','TOCA'):G.intent.device==='gamepad'?'A / X':say('SPACE','ESPACIO'))+' · '+msg;
   const text=msg+(end||timed?'':' · '+Math.max(0,s.end+.42-t).toFixed(1)+'s');
   const header=heading+' · '+rule;
   if(score.textContent!==header)score.textContent=header;
   if(cue.textContent!==text)cue.textContent=text;
   hud.hidden=G.mode!=='play';
   return ready?act+'!':end?msg:show?far?say('Run →','Corre →'):say('Get ready','Prepárate'):say('Watch','Observa');
 }
 function clear(){
   dead=true;hud.remove();root.remove(group);
   group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
   if(pickup.board===board)pickup.board=null;
   if(G.sys.courtView===focus){delete G.sys.courtView;Object.assign(G.cam,saved)}
 }
 return {update,use,clear};
}
