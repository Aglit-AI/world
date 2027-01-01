import * as T from 'three';
import {emit} from '../../../core.js';
import {locationKey} from './atlas.js';
import {route} from './skiData.js';
import {book,say} from './lanternBook.js';
import {gates,lights,heat,cross,rivals} from './lanternRace.js';
// First 480 m of the Backside Express run. OSM via OpenSkiMap, ODbL 1.0.
const path=[[-12014050,3924112],[-12014042,3924132],[-12014052,3924162],[-12014105,3924206],[-12014127,3924249],[-12014132,3924315],[-12014116,3924348],[-12014120,3924448],[-12014109,3924483],[-12014089,3924508],[-12014071,3924548],[-12014016,3924610]];
const tell=text=>emit('toast',{kind:'info',text});
const award=id=>emit('world:viewpoint',{id});
export function northstar(G,root,origin,frame,outer){
  let line,art,charm,active,revision,owner,page,seconds,seen=false;
  function dispose(group){
    group?.removeFromParent();
    group?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  }
  function clear(){
    dispose(art);dispose(charm);art=charm=line=active=null;seen=false;
  }
  function gem(parent,color,size){
    const g=new T.Mesh(new T.OctahedronGeometry(size),new T.MeshBasicMaterial({color}));
    parent.add(g);return g;
  }
  function flags(){
    dispose(art);art=new T.Group();root.add(art);revision=outer.revision;
    for(const [i,s] of [7,...gates].entries()){
      for(const side of [-1,1]){
        const p=line.at(s,side*7.5);
        const mast=new T.Mesh(new T.CylinderGeometry(.075,.11,3.6,7),new T.MeshStandardMaterial({color:0x122544}));
        mast.position.set(p.x,outer.height(p.x,p.z)+1.55,p.z);art.add(mast);
        const banner=new T.Mesh(new T.BoxGeometry(1.65,.9,.08),new T.MeshBasicMaterial({color:i===gates.length?0xffbf36:i%2?0x04bebb:0xe53860}));
        const q=line.at(s,side*6.7);
        banner.position.set(q.x,mast.position.y+1.05,q.z);banner.rotation.y=p.yaw;art.add(banner);
      }
      if(i&&lights[i-1]){
        const p=line.at(s,-lights[i-1]);
        gem(art,0xffb928,.72).position.set(p.x,outer.height(p.x,p.z)+1.25,p.z);
      }
    }
  }
  function sample(pos){
    const x=pos.x-origin.x,z=pos.z-origin.z,{s,dist}=line.nearest(x,z);
    const a=line.at(s),b=line.at(Math.min(s+9,line.length));
    const yaw=Math.atan2(b.x-a.x,b.z-a.z);
    return {s,dist,yaw,offset:Math.sign((z-a.z)*Math.sin(yaw)-(x-a.x)*Math.cos(yaw)||1)*dist,
      pitch:Math.atan2(outer.height(a.x,a.z)-outer.height(b.x,b.z),9)};
  }
  function update(){
    const p=G.player;
    if(owner!==locationKey()){clear();owner=locationKey();page=book(owner)}
    if(page.show&&page.lights===7&&p.hum?.root){
      if(!charm)charm=gem(p.hum.root,page.medal?0xffaf29:0x53ece9,.105);
      if(charm.parent!==p.hum.root)p.hum.root.add(charm);
      charm.position.set(.53,1.52+.08*Math.sin(G.time.playSec*3),-.24);
      charm.rotation.y=G.time.playSec*2;
    }else if(charm){dispose(charm);charm=null}
    if(frame.home)return;
    const [x,z]=frame.position(39.24112,-120.14050);
    if(Math.hypot(p.pos.x-origin.x-x,p.pos.z-origin.z-z)>560){
      if(line){dispose(art);art=line=active=null;seen=false}
      return;
    }
    line??=route(frame,path);
    if(!art||revision!==outer.revision)flags();
    if(G.mode!=='play'||G.sys.real?.arrivalPending)return;
    const q=sample(p.pos);
    if(q.s<14&&q.dist<8&&!seen){
      seen=true;tell(say('Mira · My brother left three lights in the storm. Ski through the amber stars.','Mira · Mi hermano dejó tres luces en la tormenta. Cruza las estrellas doradas.'));
    }
    if(!active)return;
    if(q.dist>11||p.seat||p.ride||!p.grounded){active=null;return}
    const now=Date.now(),h=active;
    rivals(h,G.sys.net,sample,now);
    const count=Math.max(0,Math.ceil((h.start-now)/1000));
    if(count!==seconds){
      seconds=count;
      if(!count)tell(say('Go! Carve into amber stars for a boost.','¡Ya! Gira hacia las estrellas para acelerar.'));
      else if(count<=3||count===Math.ceil((h.start-h.joined)/1000))tell('Northstar · '+count+' s');
    }
    if(count)return;
    const i=cross(h.me,q.s,q.offset,now,h.start);
    if(h.me.out){active=null;tell(say('Missed gate · Return to Backside Express','Puerta perdida · Vuelve a Backside Express'));return}
    let note=i===0?say('Sol · I can hear you! Keep going.','Sol · ¡Te oigo! Sigue adelante.'):
      i===5?say('Mira · Two gates left. Bring him home.','Mira · Quedan dos puertas. Tráelo a casa.') : '';
    if(i!=null&&lights[i]&&Math.abs(q.offset-lights[i])<1.85){
      h.boostUntil=now+2100;
      h.chain=(h.chain||0)+1;
      const bit=1<<(i>>1);
      if(!(page.lights&bit)){
        page.lights|=bit;page.save();
        if(page.lights===7){award('northstar_light');note=say('Mira · His light is yours now.','Mira · Ahora su luz es tuya.')}
        else note=say('Radio · Mira, I see your signal!','Radio · ¡Mira, veo tu señal!');
      }
      note=say('Boost','Turbo')+' ×'+h.chain+(note?' · '+note:'');
    }
    if(h.me.finish){
      const ms=h.me.finish;
      page.best480=Math.min(page.best480||Infinity,ms);award('northstar_run');
      if(ms<23000){page.medal=true;award('northstar_gold')}
      page.save();
      const crowd=[...h.others.values()].filter(r=>r.next>0&&!r.out);
      const rank=1+crowd.filter(r=>r.finish&&r.finish<ms).length;
      const place=crowd.length?' · #'+rank+'/'+(1+crowd.length):'';
      tell((ms/1000).toFixed(2)+' s'+place+' · '+(note|| (ms<23000?say('Sol · You won gold!','Sol · ¡Ganaste el oro!'):say('Sol is home · Nightfall skis unlocked','Sol regresó · Esquís del ocaso'))));
      active=null;
    }else if(note)tell(note);
  }
  function ready(){if(!line)return false;const q=sample(G.player.pos);return q.s<14&&q.dist<8}
  return {update,clear,ready,
    begin(){if(ready()){const now=Date.now();active=heat(now,!!G.sys.net?.live);active.joined=now;seconds=-1}},
    stop(){active=null},
    get waiting(){return active&&Date.now()<active.start},
    get boosting(){return !!active&&Date.now()<active.boostUntil},
    get racing(){return !!active},
    get reward(){return page?.best480||page?.best},
    run(){if(line&&(active||ready())){const q=sample(G.player.pos);if(q.dist<11)return q}}
  };
}
