// Original Palm Beach regulars. The district owns the green and club bag.
// The normal NPC scheduler owns character visibility, dialogue and rig updates.
import * as T from 'three';
import {round} from '../../../../mechanics/climb/solids.js';
import {G} from '../../../../core.js';
import {NPCS,DIALOGUES} from '../../../dwamptopia/content/data.js';
import {t} from '../../../../i18n.js';
import {reach} from '../../../../characters/hold/arm.js';
import {dressStudent} from '../studentLooks.js';
import {retireVisitor} from '../residents.js';

const cast=[
  {id:'palm_donald',name:'Donald',x:28,z:3,yaw:Math.PI/2,
    title:t('palm.d.title','Swim coach'),height:1.93,base:'M',skin:'#e5ac81',color:'#ffda78',eye:'#35769b',
    style:'short',top:'#147e86',trim:'#ffd447',bottom:'#fff4dc',
    pattern:{coat:'fieldday',cut:'spikes',fringe:'side',jaw:'angular',lower:'tapered',boot:'laced'},
    lines:[
      t('palm.d.1','I teach people to swim in six-foot waves. This little patch of grass scares me silly.'),
      t('palm.d.2','I give the ball a pep talk. Go on, Lemon. You’ve got the whole afternoon.'),
      t('palm.d.3','Cleo told me to picture the cup as a tiny swimming pool.'),
      t('palm.d.4','Now I keep telling Lemon to walk around the edge.') ]},
  {id:'palm_cleo',name:'Cleo',x:26.45,z:.75,yaw:.8,
    title:t('palm.c.title','Florist and fairway commentator'),height:1.72,base:'F',skin:'#9f6046',color:'#842e28',eye:'#287868',
    style:'ponytail',top:'#f46053',trim:'#fff4dc',bottom:'#fff3d4',
    pattern:{coat:'varsity',cut:'tail',jaw:'heart',lower:'pleats',hem:'knee',boot:'laced',legwear:'socks'},
    lines:[
      t('palm.c.1','We’re live from the green. Donald has asked for absolute silence.'),
      t('palm.c.2','I’m whispering into a hibiscus. It’s the best microphone I could find.'),
      t('palm.c.3','A thrilling turn of events! Our audience has doubled.'),
      t('palm.c.4','You and that lizard on the flowerpot. Stay with us.') ]},
  {id:'palm_otis',name:'Otis',x:26,z:3.18,yaw:1.92,
    title:t('palm.o.title','Drummer and scorekeeper'),height:1.64,base:'M',skin:'#804633',color:'#24192c',eye:'#a76b38',
    style:'curly',top:'#43398f',trim:'#79e2c1',bottom:'#fab685',
    pattern:{coat:'field',cut:'curls',fringe:'curl',face:'rounds',jaw:'round',lower:'wide',boot:'laced'},
    lines:[
      t('palm.o.1','One, two, three… Donald likes to putt on four.'),
      t('palm.o.2','Yesterday he waited sixteen bars. I had time for a solo.'),
      t('palm.o.3','I keep score in slices of key lime pie. Cleo owes me two.'),
      t('palm.o.4','She says the broadcast rights cover it. I should’ve read the napkin.') ]}
];
// One short exchange per three practice putts, through the normal NPC bubbles.
const chatter=[
  [[2,.55,t('palm.count','One, two, three…')],[0,3.04,t('palm.four','FOUR!')],[1,5.1,t('palm.fore','He means the number. You can come out now.')]],
  [[1,.45,t('palm.radio','The crowd falls silent.')],[2,2.7,t('palm.mute','Cleo, that includes you.')],[1,5.2,t('palm.roar','The crowd goes wild!')]],
  [[0,.52,t('palm.lemon','Deep breath, Lemon.')],[1,3.25,t('palm.dive','A perfect dive!')],[2,5.3,t('palm.judge','Nine point five. Tiny splash.')]]
];
const looks=new Map(),again=new Set();
function wardrobe(person,i){
  const {id,name,height,skin,style,color,top,bottom,pattern}=person;
  if(!looks.has(id)){
    const model={height,skin,hair:{style,color},extras:i===2?['glasses']:[],
      outfit:{style:'jacket',top},pattern};
    dressStudent(id,name,'run',model,i,person);
    model.outfit.bottom=bottom;
    looks.set(id,model);
  }
  return looks.get(id);
}

const ease=T.MathUtils.smoothstep;
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
function prepare(h,i,clock){
  // Reserve both arms for the task, just as the campus cyclists do.
  h.heldArms=()=>{};
  const key=new T.Euler(),point=new T.Vector3(),axis=new T.Vector3();
  const grips=[1,-1].map(s=>({pole:new T.Vector3(s*.55,-1,-.35),palm:new T.Vector3(),mem:{}}));
  const club=new T.Group(),flower=new T.Group();
  if(i===1){
    // Cleo uses a coral hibiscus as a microphone. Its stem shares the
    // left palm target, including while she lifts it to celebrate.
    const stem=new T.Mesh(new T.CylinderGeometry(.005,.007,.235,8),
      new T.MeshStandardMaterial({color:0x387747}));
    stem.position.y=.03;flower.add(stem);
    const petals=new T.InstancedMesh(new T.SphereGeometry(1,10,8),
      new T.MeshStandardMaterial(),6);
    const pose=new T.Object3D();
    for(let j=0;j<6;j++){
      const a=j*Math.PI*.4;
      pose.rotation.z=a;
      pose.position.set(j<5?-.039*Math.sin(a):0,.155+(j<5?.039*Math.cos(a):0),j<5?0:.02);
      if(j<5)pose.scale.set(.034,.049,.016);else pose.scale.setScalar(.022);
      pose.updateMatrix();petals.setMatrixAt(j,pose.matrix);
      petals.setColorAt(j,new T.Color(j===5?0xffcf30:0xec2458));
    }
    flower.add(petals);h.root.add(flower);
    h.root.addEventListener('removed',()=>{
      stem.material.dispose();petals.material.dispose();petals.dispose();
    });
  }
  if(!i){
    // The pivot is the centre of the two hands. Both grips and the blade
    // use this transform, including during the pendulum follow-through.
    const part=(geometry,color,y)=>{
      const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.4}));
      m.position.y=y;m.castShadow=true;club.add(m);
    };
    part(new T.CylinderGeometry(.011,.008,.82,10),0xadb9bd,-.485);
    part(new T.CylinderGeometry(.023,.017,.25,12),0x253344,0);
    part(new T.BoxGeometry(.045,.055,.17),0x263441,-.89);
    part(new T.BoxGeometry(.048,.012,.065),0xffdd55,-.866);
    h.root.add(club);
    h.root.addEventListener('removed',()=>club.children.forEach(part=>part.material.dispose()));
  }
  h.carryBody=(sk,p)=>{
    const t=clock.time,q=p.q;
    if(!i){
      const bend=.35-.21*ease(t,3.35,4.8)+.21*ease(t,6,7.6);
      q[2].setFromEuler(key.set(bend,0,0));
      q[5].setFromEuler(key.set(.34,-.56*pulse(t,3.1,4.4,5.8,7),0));
    }else if(!clock.speaker){
      const cheer=pulse(t,4.48,4.95,5.54,6.42);
      q[3].setFromEuler(key.set(i===1?.21-.35*cheer:.075*Math.sin(t*6.28),0,.045*Math.sin(t*3)));
      q[5].setFromEuler(key.set(.14,i===2?.36*Math.sin(t*10)*cheer:-.5*ease(t,3,4.6)+.5*ease(t,6,7),0));
    }
  };
  h.carryHands=(sk,p)=>{
    const t=clock.time;
    if(i===1)flower.visible=!clock.speaker;
    const hand=(j,x,y,z,along=null)=>{
      const grip=grips[j];
      grip.palm.copy(j?sk.palmR:sk.palmL);grip.palm.y=-.012/sk.scale;grip.axis=along;
      point.set(x,y,z);point.y-=sk.footLift;point.multiplyScalar(1/sk.scale);
      reach(sk,p,!j,point,grip);
    };
    if(!i){
      const swing=-.29*ease(t,1.8,2.7)+.58*ease(t,2.7,3.3)-.29*ease(t,4.5,6.2);
      club.position.set(.13*swing,.901,.344);
      club.rotation.set(-.25,0,swing);
      axis.set(0,1,0).applyQuaternion(club.quaternion);
      for(let j=0;j<2;j++){
        const d=j?-.047:.047;
        hand(j,club.position.x+d*axis.x,.901+d*axis.y,.344+d*axis.z,axis);
      }
    }else if(!clock.speaker){
      const cheer=pulse(t,4.48,4.95,5.54,6.42);
      if(i===1){
        const x=.12+.28*cheer,y=1.34+.39*cheer,z=.32-.22*cheer;
        flower.position.set(x,y,z);hand(0,x,y,z,axis.set(0,1,0));
        hand(1,-.2-.23*cheer,.93+.8*cheer,.31-.21*cheer);
      }else{
        const tap=.12*(1-Math.cos(2*Math.PI*t));
        hand(0,.08,1,.31);hand(1,.015,1.07+tap,.31);
      }
    }
  };
}

export function golfParty(node){
  const clock={time:0,speaker:null,round:0,previous:0},live=new Map();
  const ball=new T.Mesh(new T.SphereGeometry(.032,16,12),new T.MeshStandardMaterial({color:0xffdf16}));
  ball.castShadow=true;node.add(ball);
  let X,Z,Y,grade;
  function place(x,z,ground,base,store){
    X=x;Z=z;Y=base;grade=ground;
    for(const [i,person] of cast.entries()){
      const {id,name,title,yaw,lines}=person;
      if(NPCS[id]&&!live.has(id))continue;
      // Routine NPCs do not receive the default stationary obstacle.
      const foot=grade(person.x,person.z)+.05;
      store.add(round(X+person.x,Z+person.z,.32,foot-.12,foot+person.height,'smooth',{noGrip:true}));
      if(live.has(id))continue;
      let active=false,current;
      function script(){
        const start=again.has(id)?2:0;
        DIALOGUES[id]={lines:lines.slice(start,start+2).map(line=>[id,line])};
      }
      const routine={
        ownDialogue:true,
        move(n){
          if(n.down)return;
          // Their timed exchanges own this bubble even between shots.
          n._barkCd=2;
          if(G.dialogue.active)n.bark=null;
          if(!G.dialogue.active&&G.mode==='play'&&clock.round%3===0&&
            Math.hypot(n.x-G.player.pos.x,n.z-G.player.pos.z)<15){
            for(const [who,at,text] of chatter[clock.round/3%chatter.length]){
              if(i===who&&clock.previous<at&&clock.time>=at)n.bark={text,t:1.95};
            }
          }
          const talk=G.dialogue.active&&G.dialogue.npcId===id;
          if(active&&!talk){
            if(again.has(id))again.delete(id);else again.add(id);
            script();
          }
          active=talk;
          n.x=n._it.x=X+person.x;n.z=n._it.z=Z+person.z;
          n.y=n._it.y=grade(person.x,person.z)+.05;
          const face=talk?Math.atan2(G.player.pos.x-n.x,G.player.pos.z-n.z):yaw;
          const turn=face-n.yaw;
          n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*9);
          if(n.humanoid){
            n.humanoid.root.position.set(n.x,n.y,n.z);
            n.humanoid.root.rotation.y=n.yaw;
          }
        },
        animate(h,dt){
          if(current!==h){prepare(h,i,clock);current=h}
          const anim=active?'talk':'idle';
          if(h.anim!==anim)h.setAnim(anim);
          h.update(dt,0);
        }
      };
      const def={id,name,title,model:wardrobe(person,i),x:X+person.x,z:Z+person.z,yaw,
        services:[],routine,talk:[{when:null,dialogue:id}]};
      NPCS[id]=def;live.set(id,def);script();
    }
  }
  function tick(){
    clock.speaker=G.dialogue.active&&live.has(G.dialogue.npcId)?G.dialogue.npcId:null;
    clock.previous=clock.time;
    if(!clock.speaker&&G.mode==='play'){
      clock.time+=G.time.dt;
      if(clock.time>=8){clock.time%=8;clock.round++}
    }
    const progress=T.MathUtils.clamp((clock.time-3.015)/1.55,0,1);
    const z=clock.time>6.75?2.94:2.94-3.29*progress*(2-progress);
    ball.position.set(28.65,grade(28.65,z)-Y+.082,z);
    ball.visible=progress<1||clock.time>6.75;
  }
  function dispose(){
    for(const [id,def] of live){
      if(NPCS[id]===def)retireVisitor(id,def);
    }
    live.clear();
  }
  return {place,tick,dispose};
}
