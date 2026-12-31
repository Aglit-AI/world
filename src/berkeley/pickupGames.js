import {matchFocus} from './matchFocus.js';
import {duoView} from './duoView.js';
import * as T from 'three';
import {G,emit} from '../core.js';
import {locationKey} from './atlas.js';
import {stations,say} from './gladeSportsData.js';
import {pickup,turn,games} from './gladeRelay.js';
import {COURTS,DISC_COURT} from '../worlds/earth/regions/us/berkeley/campusRoster.js';

const spots=stations.map(s=>COURTS[s.role]?.spots.map(([x,z])=>[x+s.x,z+s.z])??DISC_COURT);
const info=text=>emit('toast',{text,kind:'info'});
const online=()=>G.sys.net?.live&&G.sys.net.link?.gladeEnabled?G.sys.net.link:null;
const actions={pass:['Set','Coloca'],jump:['Spike','Remata'],smash:['Smash','Remata'],catch:['Catch','Atrapa']};
export function pickupGames(root,origin,ground,frame){
 let near,round,ring,beat;
 const post={kind:'sport',radius:.7,auto:false,enabled:false,use};
 function clear(){
   round?.view?.clear();round?.focus?.clear();
   if(round?.link)round.link.send({t:'glade',op:'leave',g:round.g,duo:round.duo});
   if(round){
     Object.assign(pickup,{role:null,holders:[],flash:-1,time:0});
     round=null;
   }
   if(beat){root.remove(beat);beat.material.dispose();beat.geometry.dispose();beat=null}
   if(ring){root.remove(ring);ring.material.dispose();ring.geometry.dispose();ring=null}
   near=null;post.enabled=false;
   if(G.focus===post)G.focus=null;
   const i=G.interactables.indexOf(post);if(i>=0)G.interactables.splice(i,1);
 }
 function begin(g,i){
   const link=online();
   if(g===2&&i===4)i=1;
   round={g,i,link,duo:g!==1,window:link?.31:.4,
     score:0,total:0,count:1,ack:performance.now(),ping:performance.now(),start:G.time.playSec,
     offset:games[g].cycle+games[g].turns.find(t=>t.seat===i).at-2};
   if(link){
     link.glade=null;
     if(!link.send({t:'glade',g,i,op:'join',duo:round.duo})){clear();return}
   }else pickup.holders=[...spots[g]].map((_,j)=>i===j);
   post.prompt=say('Joining…','Entrando…');
   round.focus=matchFocus(post,clear);
   if(round.duo)return;
   info(say('Move back to set · Rush the net to spike','Retrocede para colocar · Corre a la red para rematar'));
 }
 function miss(reason=say('Missed ball','Balón perdido')){
   round.score=0;
   round.focus.result(reason,false);
 }
 function score(){
   const r=round,s=stations[r.g];
   r.score++;pickup.flash=pickup.time;
   r.focus.result((r.score===s.goal?say('Goal!','¡Meta!'):r.perfect?say('Perfect!','¡Perfecto!'):say('Good!','¡Bien!'))+' ×'+r.score,true);
   try{
     const key=locationKey()+'.sports.'+s.id;
     if(r.score>Number(localStorage.getItem(key)||0))localStorage.setItem(key,String(r.score));
   }catch{}
   if(r.score===s.goal)emit('world:viewpoint',{id:s.id});
 }
 function use(){
   if(!post.enabled||G.mode!=='play'||G.uiHold)return false;
   if(!round){begin(near.g,near.i);return true}
   if(round.duo)return round.view?.use()??false;
   const r=round,h=r.hit;
   if(!h||r.played===h.beat||r.pending!=null)return false;
   if(!r.inPlace){r.focus.result(say('Move closer!','¡Acércate!'),false);return false}
   if(Math.abs(h.delta)>r.window){
     if(h.delta>0)r.focus.result(say('Late!','¡Tarde!'),false);
     else if(h.delta< -r.window-.155)r.focus.result(say('Early · wait for gold','Pronto · espera el dorado'),false);
     return false;
   }
   r.perfect=Math.abs(h.delta)<=.1;
   r.played=h.beat;
   if(r.link){
     r.pending=h.beat;r.sent=performance.now();
     r.link.send({t:'glade',g:r.g,op:'play',beat:h.beat});
   }else score();
   return true;
 }
 function sync(r,now){
   const l=r.link;
   if(l!==online()||now-r.ack>5000){clear();info(say('Pickup disconnected','Partida desconectada'));return false}
   if(now-r.ping>(r.duo?330:1100)){l.send({t:'glade',g:r.g,op:'stay',duo:r.duo});r.ping=now}
   const m=l.glade;
   if(m&&m.g===r.g&&r.last!==m){
     r.last=m;r.ack=now;
     const i=m.seats?.findIndex(v=>v?.[0]===l.you)??-1;
     if(i<0){clear();info(say('No open spots','No hay plazas'));return false}
     r.i=i;r.ready=true;
     if(r.duo){
       if(!m.match){clear();info(say('Reconnect to play 2v2','Reconecta para jugar 2v2'));return false}
       r.match=m.match;
     }
     pickup.holders=m.seats;r.count=m.seats.filter(Boolean).length;
     const total=m.seats.reduce((n,v)=>n+(v?.[1]||0),0);
     if(total>r.total)pickup.flash=pickup.time;
     r.total=total;
     if(r.pending!=null&&m.seats[i][2]===r.pending){r.pending=null;score()}
   }
   if(r.pending!=null&&now-r.sent>1400){r.pending=null;miss()}
   return r.ready;
 }
 function update(x,z,inside){
   if(!frame.home||inside||Math.abs(x+162)>35||Math.abs(z+105)>22){
     if(post.enabled||round)clear();return;
   }
   const distance=([a,b])=>Math.hypot(x-a,z-b);
   if(!round){
     let best=4.5;near=null;
     spots.forEach((list,g)=>list.forEach((spot,i)=>{
       const d=distance(spot);if(d<best){best=d;near={g,i}}
     }));
     if(!near){if(post.enabled)clear();return}
   }
   const r=round,g=(r||near).g,s=stations[g];
   if(!G.interactables.includes(post))G.interactables.push(post);
   Object.assign(post,{enabled:true,id:s.id,label:s.label,x:G.player.pos.x,z:G.player.pos.z,y:origin.y+ground(x,z)});
   if(!r){post.prompt=say('Join ','Jugar ')+say(s.name,s.es);return}
   const now=performance.now();
   if(r.link&&!sync(r,now)){post.prompt=say('Joining…','Entrando…');return}
   if(r.duo){
     r.view??=duoView(root,origin,ground,r,s);
     const prompt=r.view.update(x,z);
     if(prompt==null){clear();return}
     post.prompt=prompt;r.focus.step();return;
   }
   const home=spots[g][r.i];
   if(distance(home)>9){clear();return}
   pickup.role=s.role;pickup.time=r.link?Math.max(0,r.link.now()/1000):r.offset+G.time.playSec-r.start;
   let h=turn(g,r.i,pickup.time);
   // Once this contact resolves, show the next landing point immediately.
   if(h.delta>r.window||r.played===h.beat){
     if(r.played!==h.beat&&r.missed!==h.beat&&r.hit?.beat===h.beat){
       r.missed=h.beat;miss(r.inPlace?say('Too late','Muy tarde'):say('Out of reach','Fuera de alcance'));
     }
     const game=games[g],j=h.beat%game.turns.length;
     const next=game.turns.find(v=>v.seat===r.i&&v.j>j)||game.turns.find(v=>v.seat===r.i);
     const advance=next.at-game.turns[j].at+(next.j<=j?game.cycle:0);
     h={kind:next.kind,beat:h.beat+(next.j-j+game.turns.length)%game.turns.length,delta:h.delta-advance};
   }
   const side=Math.sign(home[0]-s.x),jump=h.kind==='jump';
   const spot=[s.x+side*(jump?1.24:3.9),home[1]],d=distance(spot);
   r.hit=h;r.inPlace=d<=1.05;
   const ready=Math.abs(h.delta)<=r.window&&r.played!==h.beat&&r.pending==null;
   if(!ring){
     const hoop=(a,b,color)=>{const m=new T.Mesh(new T.RingGeometry(a,b,48),new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,opacity:.9}));m.rotation.x=-Math.PI/2;root.add(m);return m};
     ring=hoop(.86,1.05,0xffce49);beat=hoop(.98,1.035,0xffffff);
   }
   ring.position.set(spot[0],ground(...spot)+.11,spot[1]);
   beat.position.copy(ring.position);beat.position.y+=.02;
   beat.scale.setScalar(1+Math.min(1.6,Math.max(0,-h.delta))*.85);
   ring.material.color.setHex(ready&&r.inPlace?0x29ff7e:0xffce49);
   const f=r.focus,act=say(...actions[h.kind]);
   f.kind=h.kind;f.ready=ready&&r.inPlace;
   f.progress=1-Math.min(1,Math.max(0,-h.delta)/1.6);
   f.wind=r.inPlace?f.progress*.52:0;
   f.camera(origin.x+s.x+side*.8,origin.z+s.z,-side*Math.PI/2,7.8,.67,G.time.dt);
   const cue=!r.inPlace?f.direction(spot[0]-x,spot[1]-z)+' · '+(jump?say('Rush the net','Corre a la red'):say('Drop back','Retrocede')):ready?act+'!':act+say(' · Hit on gold',' · Golpea en dorado');
   f.coach(say('Volleyball · ','Voleibol · ')+r.score+'/'+s.goal+(r.link?' · '+r.count+'P '+say('Team ','Equipo ')+r.total:''),cue,h.delta,r.window);
   post.prompt=!r.inPlace?say('Run →','Corre →'):ready?act+'!':say('Get ready','Prepárate');
   r.focus.step();
 }
 return {update,clear};
}
