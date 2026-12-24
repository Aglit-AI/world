// Local to Memorial Glade. Use the original machine and the park's instanced
// slimes without registering a combat encounter or a networked Dream Land pet.
import {G,emit} from '../core.js';
import {makeMachine} from '../kevins/machine.js';
import {ARC,MAKE,STAY,TONG,NAMES} from '../kevins/rules.js';
import {tag} from '../kevins/tags.js';
import {createStore,round} from '../climb/solids.js';

import {factorySite as site} from './gladeSite.js';
const name='Slime factory · Memorial Glade';
const landing={x:site.x+2.7,z:site.z+4.2};
const duration=MAKE/1000, flight=ARC/1000;

export function gladeFactory(root,frame,ground,origin,flock){
  let machine=null,lever=null,start=null,popped=-100,revision=-1;
  const solids=createStore(),friends=[];
  const place=[name,landing.x,landing.z,true,'activity'];
  function visit(label){
    if(label!==name||!frame.home)return false;
    G.sys.player.teleport(origin.x+landing.x,origin.z+landing.z,Math.atan2(site.x-landing.x,site.z-landing.z));
    return true;
  }
  function use(){
    if(!lever?.enabled||G.mode!=='play'||G.uiHold)return false;
    if(start===null){
      machine.pull();machine.gulp();machine.ripple();
      start=G.time.playSec;
    }
    return true;
  }
  function fit(){
    machine.reseat();
    lever.y=origin.y+ground(lever.x-origin.x,lever.z-origin.z);
    solids.clear();
    for(const [u,v,r,h] of [[0,0,1.73,3.2],[-2.95,0,.73,2.25],[-4.6,.2,1.73,.35],[2.05,1.38,.26,1.2]]){
      const {x,z}=machine.spot(u,v);
      solids.add(round(origin.x+x,origin.z+z,r,-Infinity,origin.y+ground(x,z)+h));
    }
  }
  function spawn(){
    machine=makeMachine(root,site,ground);
    const {x,z}=machine.spot(2.55,1.7);
    lever={id:'glade_slime_lever',kind:'lever',radius:1.24,x:x+origin.x,z:z+origin.z,
      auto:false,enabled:true,prompt:'Summon',label:'Slime',use};
    G.interactables.push(lever);
    G.sys.climb.addSource(solids);
  }
  function reset(){
    if(!machine)return;
    machine.dispose();machine=null;
    lever.enabled=false;
    const i=G.interactables.indexOf(lever);if(i>=0)G.interactables.splice(i,1);
    if(G.focus===lever)G.focus=null;
    const sources=G.sys.climb.solids.sources,j=sources.indexOf(solids);
    if(j>=0)sources.splice(j,1);
    solids.clear();friends.length=0;lever=null;start=null;popped=-100;revision=-1;
  }
  function follow(x,z,generation){
    const dist=Math.hypot(x-site.x,z-site.z);
    if(!frame.home||dist>125){reset();return}
    if(!machine&&dist>100)return;
    if(!machine){spawn();fit();revision=generation}
    if(revision!==generation){fit();revision=generation}
    const now=G.time.playSec,dt=Math.min(.075,G.time.dt||0);
    let work=start===null?-1:(now-start)/duration;
    if(work>=1){
      popped=now;work=-1;start=null;machine.puff(5);
      const kind=Math.random()<TONG?1:0;
      if(friends.length>=8)friends.shift();
      friends.push({kind,x:site.x,z:site.z+2.15,born:now,angle:Math.random()*Math.PI*2,yaw:0});
      emit('toast',{text:NAMES[kind]+' is following you around the Glade!',kind:'reward'});
    }
    lever.prompt=start===null?'Summon':'Mixing';
    lever.label=start===null?'Slime':'Slime · '+Math.ceil(duration*(1-work))+'s';
    machine.update(dt,work,now-popped,dist<14?[Math.sin(Math.atan2(x-site.x,z-site.z)),.3]:null);
    for(let i=0;i<friends.length;i++){
      const q=friends[i],age=now-q.born,t=Math.min(1,age/flight);
      let up=0;
      if(t<1){
        q.z=site.z+2.15+3.25*t;
        up=(1-t)*.95+6*t*(1-t);
      }else{
        const trail=age<STAY/1000&&dist<34;
        const a=q.angle+now*(trail?.5:.27),r=trail?1.5+i*.24:2.5;
        const dx=(trail?x:site.x)+Math.sin(a)*r-q.x,dz=(trail?z:site.z+7)+Math.cos(a)*r-q.z;
        const d=Math.hypot(dx,dz);
        if(d>.3){
          const stride=Math.min(1,dt*(trail?5:2.8)/d);
          q.x+=dx*stride;q.z+=dz*stride;q.yaw=Math.atan2(dx,dz);
          const p=G.sys.world.resolveCircle(origin.x+q.x,origin.z+q.z,.3);
          if(p.hit){q.x=p.x-origin.x;q.z=p.z-origin.z}
          up=.35*Math.abs(Math.sin((age-flight)*7));
        }
      }
      const y=ground(q.x,q.z);
      flock.put({kind:q.kind,x:q.x,z:q.z,y:y+up,ground:y,yaw:q.yaw,sq:.92+Math.min(.24,up*.6),mood:age<4?'happy':'calm'});
      tag(NAMES[q.kind],origin.x+q.x,origin.y+y+up,origin.z+q.z);
    }
  }
  return {place,visit,follow,reset};
}
