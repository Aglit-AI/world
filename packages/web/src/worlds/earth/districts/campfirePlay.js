import {partyCook} from './partyCook.js';
import * as T from 'three';
import {G,emit,activeHero,heroStats,activeHeroId} from '../../../core.js';
import {locale} from '../../../i18n.js';
import {miniature} from './miniatures.js';

const say=(en,es)=>locale.startsWith('es')?es:en;
const tell=(en,es)=>emit('toast',{kind:'info',text:say(en,es)});
const tau=2*Math.PI;
const spot=(r,i,n,y)=>[r*Math.sin(i*tau/n),y,r*Math.cos(i*tau/n)];

// Low-profile fire bowl. An additive pool of light avoids creating extra
// scene lights and recompiling every lit material when a player makes camp.
function hearth(parent,x,y,z,ground,compact){
  const group=new T.Group(),kit=miniature(true);
  group.name='Campfire';group.position.set(x,y,z);
  // A small insulated brass fire bowl takes the place of loose stones
  // where the pedestrian paving leaves too little room for a full ring.
  if(compact){
    group.scale.setScalar(.66);
    kit.bead(0x293e52,0,.132,0,.41,.14,.41);
    kit.hoop(0xf8ad56,0,.19,0,.39,Math.PI/2);
    kit.hoop(0x344359,0,.055,0,.29,Math.PI/2);
  }else for(let i=0;i<13;i++){
    const [u,,v]=spot(.46,i,13,0);
    kit.bead([0x79665e,0xa7866a,0x665c62][i%3],u,ground(x+u,z+v)-y+.072,v,.14,.127,.125,i);
    kit.rod(0x46333c,spot(.38,i,13,.14),spot(.38,i+1,13,.14),.075);
  }
  kit.bead(0x442632,0,.12,0,.41,.135,.41);
  for(const s of [-1,1]){
    kit.rod(0x673731,[-.32,.20,s*.14],[.32,.20,s*.14],.078);
    kit.rod(0x743d27,[s*.13,.31,-.3],[s*.13,.31,.3],.067);
    for(const end of [-1,1]){
      kit.bead(0xe09e57,end*.32,.20,s*.14,.017,.068,.068);
      kit.bead(0xe09e57,s*.13,.31,end*.3,.055,.055,.017);
    }
  }
  kit.mesh(group);
  const fire=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),25);
  const pose=new T.Object3D(),color=new T.Color();
  for(let i=0;i<25;i++)fire.setColorAt(i,color.set(i<7?0xff521d:i<14?0xffcc44:0xffe998));
  fire.frustumCulled=false;group.add(fire);
  const pool=new T.CircleGeometry(1.36,32);
  pool.rotateX(-Math.PI/2);
  const pos=pool.getAttribute('position'),rgb=[];
  for(let i=0;i<pos.count;i++){
    const k=group.scale.x;
    pos.setY(i,(ground(x+k*pos.getX(i),z+k*pos.getZ(i))-y+.03)/k);
    rgb.push(i?0:1,i?0:.36,i?0:.075);
  }
  pool.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const light=new T.Mesh(pool,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  group.add(light);
  const stick=new T.Group(),branch=miniature();
  branch.rod(0x915733,[.18,.015,.16],[.22,.27,1.09],.023);
  branch.rod(0x412735,[.21,.237,.96],[.22,.27,1.09],.036);
  branch.mesh(stick);
  const treat=new T.Mesh(new T.CylinderGeometry(.094,.092,.185,16),new T.MeshStandardMaterial({color:0xfff8dc}));
  treat.position.set(.17,0,.13);treat.rotation.x=1.3;stick.add(treat);group.add(stick);
  function draw(t,cooking,ratio,yaw){
    stick.visible=cooking;
    if(cooking){
      stick.position.y=.79+.03*Math.sin(5*t);
      stick.rotation.y=yaw;
      treat.material.color.set(0xfff8dc).lerp(color.set(0xff9628),Math.min(1,ratio));
      if(ratio>1)treat.material.color.lerp(color.set(0x542b21),Math.min(1,(ratio-1)*2.2));
    }
    light.material.opacity=.37+.05*Math.sin(7*t)+.03*Math.sin(11*t);
    for(let i=0;i<25;i++){
      const a=i*2.4,phase=(t*.76+i*.618)%1;
      if(i<14){
        const r=i%7===0?0:i<7?.19:.145;
        const h=(r ? .19 : .285)*(i<7?1:.76)*(1+.19*Math.sin(8*t+a));
        pose.position.set(Math.cos(a)*r+.031*Math.sin(t*4+a),.25+h*.83,Math.sin(a)*r);
        pose.scale.set(.11,h,.11);pose.rotation.set(.18*Math.cos(t*4+a),a,.22*Math.sin(t*5+a));
      }else{
        pose.position.set(.16*Math.sin(a+phase*3)+.27*phase*phase,.45+phase*1.32,.18*Math.cos(a+phase*2));
        pose.scale.setScalar(.023*(1-phase));
      }
      pose.updateMatrix();fire.setMatrixAt(i,pose.matrix);
    }
    fire.instanceMatrix.needsUpdate=true;
  }
  parent.add(group);
  return {draw,dispose(){
    group.removeFromParent();
    group.traverse(o=>{if(o.isMesh){if(o.isInstancedMesh)o.dispose();o.geometry.dispose();o.material.dispose()}});
  }};
}

export function campfirePlay(root,origin,ground,frame,{roads,blocked}={}){
  let camp,inside=true;
  const scratch={};
  const post={kind:'sport',id:'campfire_toast',label:say('Campfire','Fogata'),prompt:'',auto:false,enabled:false,radius:.42,use};
  function clear(){
    post.enabled=false;
    if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);
    if(i!==-1)G.interactables.splice(i,1);
    camp?.cook?.clear();camp?.art.dispose();camp=null;
  }
  function standing(){
    const p=G.player,r=G.sys.real;
    return !!r&&!inside&&!r.arrivalPending&&!r.underwater&&!r.ski?.riding&&!r.balance?.riding&&
      p.grounded&&p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.action&&!p.climb?.on;
  }
  function transportLanes(x,z){
    const lanes=[];
    // This local map callback also visits rails and open streams. Never
    // treat their clearSite veto, or a wide carriageway, as foot traffic.
    roads?.draw?.((path,width,rail,rings,creek)=>{
      if(path?.length!==2||!width||(!rail&&!creek&&width<5))return;
      const [[a,b],[u,v]]=path,dx=u-a,dz=v-b;
      lanes.push([a,b,dx,dz,width*.5+.38]);
    },x-18,z-18,x+18,z+18);
    return lanes;
  }
  function site(x,z,compact,lanes){
    // clearSite reserves even footpaths for permanent scenery. A hand-sized,
    // ephemeral bowl can also use open dry paving. Keep solid, traffic,
    // habitat, protected-site, water and reach tests in both cases.
    const pad=compact ? .38 : .85;
    const y=ground(x,z),Y=origin.y+y,X=origin.x+x,Z=origin.z+z;
    if(!Number.isFinite(Y)||blocked?.(x,z)||frame.skiTrail?.(x,z)||
       frame.reviewAvoid?.(x,z,pad)||roads?.indoorHabitat(x,z,y,pad)||
       roads?.traffic?.clearTrack?.(x,z,pad)===false||
       roads?.autos?.contact?.(x,y,z,x,z,pad)||
       (compact?!['hard','urban','grounds','plaza','stone',''].includes(roads?.surface(x,z)):
         roads&&!roads.clearSite(x,z,pad))||
       G.sys.climb?.solids?.resolve(X,Z,pad,Y+.22,scratch).hit)return;
    if(compact)for(const [a,b,dx,dz,r] of lanes){
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
      if(Math.hypot(x-a-dx*t,z-b-dz*t)<r)return;
    }
    const real=G.sys.real;
    if(real.clearRemarkPath&&!real.clearRemarkPath(G.player.pos,{x:X,y:Y+1,z:Z}))return;
    for(let i=0;i<=8;i++){
      const [dx,,dz]=spot(i===8?0:Math.min(.62,pad),i,8,0),u=x+dx,v=z+dz,h=ground(u,v);
      const surface=roads?.surface(u,v);
      if(!Number.isFinite(h)||blocked?.(u,v)||Math.abs(h-y)>(compact ? .085 : .13)||surface==='water'||surface==='road'||surface==='court'||
         real.waterColumn?.(origin.x+u,origin.z+v))return;
    }
    for(const other of G.interactables){
      if(other.enabled&&other!==post&&Math.abs(other.y-Y)<1.9&&Math.hypot(other.x-X,other.z-Z)<pad+Math.min(1,other.radius||0))return;
    }
    return y;
  }
  function start(){
    if(camp){clear();tell('Campfire packed.','Fogata guardada.');return true}
    if(!standing()){
      tell('Stand outdoors on dry ground.','Ponte de pie en terreno seco al aire libre.');return false;
    }
    const p=G.player;
    let lanes;
    for(const compact of [false,true])for(const turn of [0,.48,-.48,.95,-.95,1.45,-1.45,2,-2,2.58,-2.58,Math.PI]){
      const reach=compact?1.08:1.7;
      const x=p.pos.x-origin.x+reach*Math.sin(p.yaw+turn),z=p.pos.z-origin.z+reach*Math.cos(p.yaw+turn);
      if(compact)lanes??=transportLanes(p.pos.x-origin.x,p.pos.z-origin.z);
      const y=site(x,z,compact,lanes);
      if(y==null||Math.abs(origin.y+y-p.pos.y)>.44)continue;
      camp={x,z,y,compact,ox:frame.ox,oz:frame.oz,span:frame.span,time:0,nextCheck:1,streak:0,heat:null,art:hearth(root,x,y,z,ground,compact)};
      Object.assign(post,{x:origin.x+x,y:origin.y+y,z:origin.z+z});
      G.interactables.push(post);
      camp.art.draw(0,false,0,0);
      function align(a,b){
        const h=ground(a,b);
        if(!Number.isFinite(h)||blocked?.(a,b)||Math.hypot(a-camp.x,b-camp.z)>14)return false;
        for(const [u,v] of [[-3,0],[3,0],[0,3]]){
          if(blocked?.(a+u,b+v)||Math.abs(ground(a+u,b+v)-h)>.65||['water','road'].includes(roads?.surface(a+u,b+v))){
            tell('Find a larger, flat lawn for your cookout.','Busca un césped amplio y llano.');return false;
          }
        }
        camp.art.dispose();
        Object.assign(camp,{x:a,z:b,y:h,art:hearth(root,a,h,b,ground,compact)});
        Object.assign(post,{x:a+origin.x,z:b+origin.z,y:h+origin.y});
        return true;
      }
      camp.cook=partyCook(root,ground,frame,camp,align,clear);
      if(camp.cook){tell('Party cookout! Friends nearby can join with Fire kit.','¡Fogata en equipo! Tus amigos pueden unirse con la fogata.');return true}
      if(Math.abs(turn)>1.45)tell('Fire kit behind you. Turn to toast a marshmallow!','Fogata detrás de ti. ¡Gira para tostar una nube!');
      else if(compact)tell('Mini fire bowl ready. Lift the marshmallow when golden!','Brasero listo. ¡Retira la nube cuando esté dorada!');
      else tell('Toast a marshmallow. Lift it when golden! Choose Fire kit again to pack.','Tuesta una nube y retírala al dorarse. Elige Fogata para guardarla.');
      return true;
    }
    tell('Move a few steps to a dry, open sidewalk or lawn.','Da unos pasos hasta una acera o un césped despejado y seco.');
    return false;
  }
  function use(){
    if(!camp||!post.enabled||G.mode!=='play'||G.uiHold||!standing())return false;
    const p=G.player.pos;
    if(Math.hypot(p.x-post.x,p.z-post.z)>2.75||Math.abs(p.y-post.y)>.55)return false;
    if(camp.heat==null){
      camp.heat=0;camp.goal=1.8+.48*Math.sin(camp.time*2)+.24*Math.cos(camp.time);
      camp.window=Math.max(.68,1.35-.16*camp.streak);
    }else if(camp.heat<camp.goal){
      camp.heat=null;camp.streak=0;
      tell('Still soft. Let it turn gold next time.','Aún está blanda. Espera a que se dore.');
    }else{
      camp.heat=null;camp.streak++;
      if(camp.streak===3)emit('world:viewpoint',{id:'campfire_chef'});
      tell('Golden marshmallow! ×'+camp.streak,'¡Nube dorada! ×'+camp.streak);
    }
    return true;
  }
  function update(x,z,indoors){
    inside=!!indoors;
    if(!camp)return;
    const c=camp,p=G.player,d=Math.hypot(x-c.x,z-c.z);
    if(inside||d>30||frame.ox!==c.ox||frame.oz!==c.oz||frame.span!==c.span){clear();return}
    if(c.compact&&roads?.autos?.contact?.(c.x,c.y,c.z,c.x,c.z,.38)){clear();return}
    const dt=G.mode==='play'&&!G.uiHold?Math.min(.1,G.time.dt):0;
    c.time+=dt;
    if(c.time>=c.nextCheck){
      c.nextCheck=c.time+1;
      if(roads?.indoorHabitat(c.x,c.z,c.y,c.compact ? .38 : .85)||G.sys.climb?.solids?.resolve(post.x,post.z,c.compact ? .38 : .85,post.y+.22,scratch).hit||Math.abs(ground(c.x,c.z)-c.y)>.16||G.sys.real?.waterColumn?.(post.x,post.z)||blocked?.(c.x,c.z)){clear();return}
    }
    const nearby=d<=2.75&&Math.abs(p.pos.y-post.y)<=.55&&standing();
    const touching=nearby&&d<(c.compact ? .32 : .49)&&Math.abs(p.pos.y-post.y)<=.31;
    // A local prop only. Contact interrupts toasting and never knocks out the player.
    if(touching&&dt>0&&c.time+1e-6>=(c.nextBurn||0)){
      c.nextBurn=c.time+1;
      const hp=activeHero()?.hp||0;
      if(hp>1){
        const amount=Math.min(Math.floor(hp-1),Math.max(1,Math.round(.03*heroStats(activeHeroId()).maxHp)));
        if(amount>0)G.sys.combat?.hurtHero({kind:'env',element:'ember',amount});
      }
    }
    if(c.cook){
      post.enabled=false;
      const heat=c.cook.update(x,z,standing()&&!touching);
      if(camp===c)c.art.draw(c.time,!!heat,heat||0,Math.atan2(x-c.x,z-c.z));
      return;
    }
    post.enabled=nearby&&!touching;
    if(!post.enabled){
      if(G.focus===post)G.focus=null;
      c.heat=null;
    }else{
      if(!G.interactables.includes(post))G.interactables.push(post);
      if(p.staminaLockT<=0)p.stamina=Math.min(p.maxStamina,p.stamina+6*dt);
      if(c.heat!=null){
        c.heat+=dt;
        if(c.heat>c.goal+c.window){
          c.heat=null;c.streak=0;
          tell('A little crispy. Try again!','¡Quedó crujiente! Inténtalo de nuevo.');
        }
      }
    }
    post.prompt=c.heat==null?say('Toast marshmallow','Tostar nube')+' · '+c.streak:
      c.heat>=c.goal?say('Golden! Lift now','¡Dorada! Retírala'):say('Toasting','Tostando')+' · '+Math.floor(100*c.heat/c.goal)+'%';
    const ratio=c.heat==null?0:c.heat<c.goal?c.heat/c.goal:1+.34*(c.heat-c.goal)/c.window;
    c.art.draw(c.time,c.heat!=null,ratio,Math.atan2(x-c.x,z-c.z));
  }
  return {start,update,clear,get active(){return !!camp}};
}
