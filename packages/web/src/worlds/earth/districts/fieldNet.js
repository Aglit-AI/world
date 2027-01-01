// Lightweight observation net. The renderer retains ownership of each animal.
// A sweep only records a live contact if it is still in reach at impact.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {locale,t} from '../../../i18n.js';
import {journalName} from '../../../journal/animalIdentity.js';
import {MOVES} from '../../../mechanics/gestures/moves.js';
import {miniature} from './miniatures.js';

const line=(key,en,es,values)=>t('fieldNet.'+key,locale.startsWith('es')?es:en,values);
const tell=text=>emit('toast',{kind:'info',text});
const slot=Symbol('field sweep'),strike=.29,finish=.74;
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const reach=time=>ease(time/strike)*(1-ease((time-strike-.08)/.35));
const swing={id:'wildlife_field_sweep',gesture:true,in:.09,out:.16,dur:finish,walk:true,props:[],
  body(c){const a=reach(c.t);c.bend('chest',.16*a,-.22*a);c.bend('spine',.09*a)},
  hands(c){const a=reach(c.t);c.hand('L',c.at('chest',.38-.25*a,.12-.32*a,.2+.28*a),[.21,.78,.5],[0,-.3,1],.74)}
};
function kit(root){
  const group=new T.Group();root.add(group);
  const copper='#f7ae4b',navy='#243457',mint='#73f1da';
  const handle=miniature();
  handle.rod(navy,[0,0,-.13],[0,0,1],.022);
  handle.rod(copper,[0,0,.07],[0,0,.13],.031);
  handle.rod(mint,[0,0,.91],[0,0,1],.032);
  const stick=handle.mesh(group);
  const net=miniature(),tau=Math.PI*2;
  const point=(i,k)=>[Math.sin(i*tau/24)*(.445-.075*k),k*.099,Math.cos(i*tau/24)*(.445-.075*k)];
  for(let i=0;i<24;i++){
    net.rod(i%6?copper:navy,point(i,0),point(i+1,0),.021);
    if(i%2===0)net.rod('#f5ffff',point(i,0),point(i,5),.006);
    for(let j=1;j<=5;j++)net.rod(j===5?copper:mint,point(i,j),point(i+1,j),.005);
  }
  const head=net.mesh(group);
  const ring=new T.Mesh(new T.TorusGeometry(.45,.019,6,32),new T.MeshBasicMaterial({color:mint}));
  ring.rotation.x=Math.PI/2;group.add(ring);
  const stars=new T.InstancedMesh(new T.OctahedronGeometry(.065),new T.MeshBasicMaterial({color:0xffc454}),10);
  stars.frustumCulled=false;group.add(stars);
  const basis=new T.Object3D();
  function release(at,q){
    stars.visible=q>=0&&q<1;
    if(!stars.visible)return;
    for(let i=0;i<10;i++){
      const r=.16+q*.64;
      basis.position.set(at.x+r*Math.cos(i*tau/10),at.y+.09+q*(i%2 ? .9 : 1.31),at.z+r*Math.sin(i*tau/10));
      basis.scale.set(1-q,1.5*(1-q),1-q);basis.updateMatrix();
      stars.setMatrixAt(i,basis.matrix);
    }
    stars.instanceMatrix.needsUpdate=true;
  }
  function dispose(){
    group.removeFromParent();stars.dispose();
    group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  }
  return {stick,head,ring,release,dispose,group};
}

export function fieldNet(root,origin,ground,frame,options){
  let art,inside=false,elapsed=0,age=-1,lock=null,releaseAt=-1,actor;
  const hand=new T.Vector3(),aim=new T.Vector3(),rest=new T.Vector3(),catchAt=new T.Vector3();
  const post={id:'field_net',kind:'sport',radius:.24,enabled:false,auto:false,label:'',prompt:'',use};
  function available(){
    const p=G.player,r=G.sys.real;
    return !inside&&r?.wildlife&&!r.underwater&&!r.arrivalPending&&!r.ski?.riding&&!r.balance?.riding&&
      p.grounded&&p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&!p.action&&!p.shape;
  }
  function clear(){
    if(actor?.gest?.m===swing)G.sys.gestures?.stop(actor);
    actor=null;post.enabled=false;if(G.focus===post)G.focus=null;
    const i=G.interactables.indexOf(post);if(i>=0)G.interactables.splice(i,1);
    art?.dispose();art=null;age=releaseAt=-1;lock=null;
  }
  function start(){
    if(!available()){tell(line('ground','Stand outdoors to use the net.','Sal al aire libre para usar la red.'));return false}
    clear();art=kit(root);elapsed=0;G.interactables.push(post);
    tell(line('intro','Face a nearby bird or animal. Swing when the ring turns mint.','Mira a un ave o animal cercano. Usa la red cuando el aro se ponga verde.'));
    const p=G.player.pos;update(p.x-origin.x,p.z-origin.z,false);return true;
  }
  function nearest(match=null){
    const p=G.player.pos,r=G.sys.real,w=r.wildlife;
    const yaw=G.cam?.yaw??G.player.yaw,s=Math.sin(yaw),c=Math.cos(yaw);
    let chosen=null,best=Infinity;
    function test(a){
      if(!a?.k?.id||a.trapped||a.removed||a.root?.visible===false||a.individual)return;
      const dx=a.x-p.x,dz=a.z-p.z,dy=a.y-p.y,d2=dx*dx+dz*dz;
      if(!Number.isFinite(d2+dy)||d2>5.29||dy<-.6||dy>2.16)return;
      if(match&&(a.k.id!==match.id||(match.i!=null?a.i!==match.i:Math.hypot(a.x-match.x,a.z-match.z)>1)))return;
      const along=s*dx+c*dz;
      if(d2>.22&&along<Math.sqrt(d2)*(match ? .31 : .54))return;
      const score=d2+.63*Math.abs(dx*c-dz*s);
      if(score>=best||r.clearRemarkPath&&!r.clearRemarkPath(p,a))return;
      chosen=a;best=score;
    }
    for(const a of w.animals)test(a);
    test(w.fieldVisitor);
    return chosen;
  }
  function use(){
    if(!post.enabled||age>=0||!available()||G.mode!=='play'||G.uiHold)return false;
    const a=nearest();
    lock=a?{id:a.k.id,i:a.i,x:a.x,z:a.z}:null;
    age=0;post.enabled=false;
    actor=G.player.hum;
    if(actor?.skin&&G.sys.gestures?.act&&!actor.gest){
      MOVES[slot]=swing;
      try{G.sys.gestures.act(actor,slot,{quiet:true})}finally{delete MOVES[slot]}
    }
    return true;
  }
  function locate(a,v){
    return v.set(a.x-origin.x,a.y-origin.y+((a.flying||a.airborne) ? .04 : .25),a.z-origin.z);
  }
  function settle(a){
    if(!a){tell(line('miss','Missed. Move closer and aim at the animal.','Fallaste. Acércate y apunta al animal.'));return}
    locate(a,catchAt);releaseAt=elapsed;
    const journal=G.sys.wildlife?.journal,k=a.k,name=journalName(k.id,k)||k.name;
    const added=journal&&!journal.seen(k.id,k)&&journal.meet(k,undefined,undefined,{showDetails:false});
    tell(added?line('entry','{name} · Released and recorded','{name} · En libertad y en tu diario',{name})
      :line('release','{name} · Released','{name} · En libertad',{name}));
  }
  function update(x,z,indoors){
    inside=indoors;if(!art)return;
    if(inside||!G.sys.real||G.sys.real.underwater){clear();return}
    if(G.mode!=='play'||G.uiHold)return;
    const p=G.player,pos=p.pos;
    if(!available()){
      post.enabled=false;art.group.visible=false;age=-1;lock=null;
      if(G.focus===post)G.focus=null;
      return;
    }
    art.group.visible=true;
    const dt=Math.min(.1,G.time.dt),prior=age;elapsed+=dt;
    if(age>=0)age+=dt;
    if(age>=finish){age=-1;lock=null}
    const a=age<0?nearest():lock?nearest(lock):null;
    if(prior>=0&&prior<strike&&age>=strike)settle(a);
    const yaw=G.cam?.yaw??p.yaw,s=Math.sin(yaw),c=Math.cos(yaw),y=pos.y-origin.y;
    const wrist=p.hum?.handL;
    if(wrist?.parent)root.worldToLocal(wrist.getWorldPosition(hand));
    if(!wrist?.parent||Math.hypot(hand.x-x,hand.z-z)>1.4||hand.y<y+.16||hand.y>y+2.25)
      hand.set(x+.31*c,y+.94,z-.31*s);
    rest.set(hand.x+.9*c+.39*s,hand.y+.76+.05*Math.sin(elapsed*3),hand.z-.9*s+.39*c);
    if(a)locate(a,aim);else aim.set(x+s*1.65,y+.4,z+c*1.65);
    art.head.position.copy(rest).lerp(aim,reach(age));
    art.head.rotation.set(.68*(1-reach(age)),yaw,-.29*(1-reach(age)),'YXZ');
    art.stick.position.copy(hand);art.stick.lookAt(aim.copy(art.head.position).add(origin));
    art.stick.scale.z=Math.max(.01,hand.distanceTo(art.head.position)-.40);
    art.ring.visible=!!a&&age<0;
    if(art.ring.visible){locate(a,art.ring.position);art.ring.scale.setScalar(1+.065*Math.sin(elapsed*6))}
    art.release(catchAt,releaseAt<0?-1:(elapsed-releaseAt)/.7);
    post.enabled=age<0;post.x=pos.x;post.y=pos.y;post.z=pos.z;
    post.label=a?journalName(a.k.id,a.k)||a.k.name:line('net','Field net','Red de campo');
    post.prompt=a?line('catch','Catch & release','Atrapar y soltar'):line('swing','Swing net','Usar red');
    if(!post.enabled&&G.focus===post)G.focus=null;
  }
  return {start,clear,update,get active(){return !!art}};
}
