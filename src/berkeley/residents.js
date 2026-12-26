// Only the regular market extras take street posts. Their usual
// animation budget, dialogue, hit reactions and near/far limits still apply.
import * as THREE from 'three';
import {C,G,hashStr} from '../core.js';
import {t} from '../i18n.js';
import {NPCS,DIALOGUES} from '../data.js';
import {disposeTree} from '../toon.js';
import {dressStudent} from './studentLooks.js';
import {MARKET_NAMES} from '../earth/residents.js';
import {compactGraphics} from '../quality/index.js';

const roster=Object.keys(MARKET_NAMES).sort();
const compass=['north','northeast','east','southeast','south','southwest','west','northwest'];
const limit=compactGraphics?11:17;

// A fixed geographic grid, independent of the camera and of the projection
// origin chosen on teleport. Prefer a named counter to an anonymous doorway.
function address(frame,site){
  const [lat,lon]=frame.coords(site.x,site.z);
  const rows=111320/42,row=Math.floor(lat*rows);
  const col=Math.floor(lon*rows*Math.cos((row+.5)/rows*Math.PI/180));
  const key=row+','+col;
  const seed=hashStr(lat.toFixed(5)+','+lon.toFixed(5));
  const score=seed/4294967296+(site.name?2:0)+(site.kind?1:0);
  return {key,seed,site,score};
}

// Reassign a few of the existing street extras, keeping the same animation,
// visibility and dialogue budgets. A short checked lane lets a visitor stop,
// look at the piece, walk to another angle and pause there.
function artWalk(post,origin,ground){
  const {x,z,site,seed}=post;
  let time=(seed%100)/20,walking=false,pace=0;
  const rest=5+seed%5,duration=2.1;
  const talking=()=>G.dialogue.active&&G.dialogue.npcId===post.npc.id;
  return {
    pedestrian:true,artVisitor:true,
    move(n){
      if(n.down)return;
      const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z;
      if(dx*dx+dz*dz>70*70)return;
      const paused=talking()||dx*dx+dz*dz<2.25;
      if(!paused)time+=G.time.dt;
      const half=rest+duration,back=time%(2*half)>=half;
      const step=Math.max(0,(time%half-rest)/duration);
      const d=back?1-step:step;
      const a=x+post.du*d,b=z+post.dv*d;
      walking=!paused&&step>0&&!!(post.du||post.dv);
      const dir=back?-1:1;
      const face=talking()?Math.atan2(dx,dz):walking?Math.atan2(post.du*dir,post.dv*dir):Math.atan2(site.x-a,site.z-b);
      const turn=face-n.yaw;
      n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*7);
      n._it.x=n.x=origin.x+a;
      n._it.z=n.z=origin.z+b;
      n._it.y=n.y=origin.y+ground(a,b);
      if(n.humanoid){
        n.humanoid.root.position.set(n.x,n.y,n.z);
        n.humanoid.root.rotation.y=n.yaw;
      }
    },
    animate(h,dt){
      const pose=talking()?'talk':walking?'walk':'idle';
      if(h.anim!==pose)h.setAnim(pose);
      if(walking){
        pace+=dt;
        h.cycleM=1.5*h.k;
        h.phase=2*Math.PI*(pace%h.cycleM)/h.cycleM;
        h.blendT=1;
      }
      h.update(dt,walking?1/C.SPRINT_SPEED:0);
    }
  };
}

function retireVisitor(id,def){
  if(NPCS[id]===def)delete NPCS[id];
  delete DIALOGUES[id];
  const i=G.npcs.findIndex(n=>n.def===def);
  if(i<0)return;
  const [n]=G.npcs.splice(i,1),it=n._it;
  it.enabled=false;
  if(G.focus===it)G.focus=null;
  const j=G.interactables.indexOf(it);
  if(j>=0)G.interactables.splice(j,1);
  if(n.humanoid){
    n.humanoid.releaseVillager?.();
    n.humanoid.root.removeFromParent();
    disposeTree(n.humanoid.root);
  }
}

function visitorRemark(site,id){
  const lines={
    'nile-sphinx':'There’s a stone between the paws. I thought it was a shadow until I saw the curve at the top.',
    'concourse-pin':'I keep following the needle with my eyes. Imagine trying to fasten that thing.',
    'sf-crows':'Which one do you think started it?',
    'berkeley-campanile':'I keep looking up to see which bell is ringing. You can feel the low ones through the soles of your shoes.',
    'berkeley-rondo-ii':'See the little gap below the rings? I’ve been trying to find what holds them up.',
    'ny-liberty':'Look at her feet if you can. I always missed the broken chain when I looked straight up at the torch.',
    'chicago-cloud-gate':'Walk around the edge with me. The skyline bends in a different place with every step.',
    'van-456':'For once I think the sparrows are watching us.'
  };
  const alternatives=['Come stand over here for a second. I like this angle best.',
    'I came to make a quick sketch. I’ve already filled three pages.',
    'My friend and I always meet here. We can never agree on which side is the front.',
    'I walked past this so many times before I stopped to take a proper look.'];
  const n=hashStr(site.id+id)%alternatives.length;
  return t("art.visitor."+(lines[site.id]?site.id:n),lines[site.id]||alternatives[n]);
}

// Decorative pairs use only live frontage posts. Keep them out of the quest,
// multiplayer and save rosters. One instanced draw, no per-person assets.
function streetPairs(frame,roads,ground,origin,blocked){
  const publicPost=/^(coffee|cafe|restaurant|market|bakery|museum|station|cinema|theatre|library|stadium|mall|food_court|ice_cream)$/;
  const coats=[0x437b83,0xb25346,0x406399,0xd69d46,0x825485,0x59956b];
  const tones=[0x945937,0xce8963,0xeeb089,0x714435,0xf5caa1];
  const live=[],scratch={},pose=new THREE.Object3D(),color=new THREE.Color();
  let mesh,next=0,last=-1,budget=-1,px=Infinity,pz=Infinity;
  const overlaps=(x,z)=>live.some(p=>Math.hypot(x-p.x,z-p.z)<1.65);
  function free(x,z){
    const u=x+origin.x,v=z+origin.z;
    return Math.hypot(u-G.player.pos.x,v-G.player.pos.z)>1.6 &&
      !G.npcs.some(n=>Math.hypot(n.x-u,n.z-v)<2);
  }
  function recruit(x,z,capacity){
    live.length=0;
    if(capacity<2||!roads.ready)return;
    const cells=new Map();
    roads.posts(x,z,68,site=>{
      if(!site.name||!publicPost.test(site.kind)||!(site.width>=5))return;
      if(frame.home&&site.x>-455&&site.x<285&&site.z>-435&&site.z<245)return;
      const p=address(frame,site),old=cells.get(p.key);
      if(!old&&cells.size>=48)return;
      if(!old||p.score>old.score)cells.set(p.key,p);
    });
    const dist=p=>(x-p.site.x)**2+(z-p.site.z)**2;
    let probes=0;
    for(const {site:s,seed} of [...cells.values()].sort((a,b)=>dist(a)-dist(b)).slice(0,12)){
      if(live.length+2>capacity)break;
      const flank=seed%2?1:-1;
      for(const side of [flank,-flank]){
        if(++probes>16)return;
        const start=live.length;
        for(const i of [0,1]){
          // Stand beside the entrance, facing one another, never on its axis.
          const along=side*(1.55+i*1.42),depth=1.9+(seed%5)*.18;
          const a=s.x+s.nx*depth+s.nz*along,b=s.z+s.nz*depth-s.nx*along;
          const h=ground(a,b);
          if(!Number.isFinite(h)||live.slice(0,start).some(q=>Math.hypot(a-q.x,b-q.z)<1.65)||!free(a,b)||
            !roads.clearSite(a,b,.72)||blocked(a,b)||
            G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.6,origin.y+h+.25,scratch).hit)break;
          if(i&&Math.abs(live[start].h-h)>.32)break;
          live.push({x:a,z:b,h,yaw:Math.atan2(s.nx,s.nz)+side*(i?-1.24:1.24),seed:(seed+i*7919)>>>0});
        }
        if(live.length===start+2)break;
        live.length=start;
      }
    }
  }
  function draw(x,z,now){
    if(!mesh&&!live.length)return;
    if(!mesh){
      mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshLambertMaterial(),limit*12);
      mesh.name='street-pairs';
      mesh.frustumCulled=false;
      G.three.scene.add(mesh);
    }
    mesh.count=0;
    let visible=0;
    for(const p of live){
      const d=Math.hypot(p.x-x,p.z-z),near=d<28;
      if(d>65||!free(p.x,p.z))continue;
      visible++;
      const n=p.seed,skin=tones[n%tones.length],coat=coats[(n>>>5)%coats.length];
      const size=.93+(n%15)*.01,turn=p.yaw+(near ? .09*Math.sin(now*.0015+n):0);
      const c=Math.cos(turn),s=Math.sin(turn);
      function part(dx,y,dz,w,h,l,tint){
        pose.position.set(origin.x+p.x+size*(c*dx+s*dz),origin.y+p.h+size*y,origin.z+p.z+size*(c*dz-s*dx));
        pose.rotation.y=turn;
        pose.scale.set(size*w,size*h,size*l);
        pose.updateMatrix();
        mesh.setMatrixAt(mesh.count,pose.matrix);
        mesh.setColorAt(mesh.count++,color.setHex(tint));
      }
      for(const k of [-1,1]){
        part(k*.105,.46,0,.095,.45,.11,0x33405a);
        if(near){
          part(k*.105,.07,.04,.1,.07,.16,0x292434);
          part(k*.245,1.09,0,.078,.3,.095,coat);
          part(k*.245,.82,.035,.065,.095,.07,skin);
        }
      }
      part(0,1.09,0,.235,.4,.17,coat);
      part(0,1.56,.02,.17,.205,.17,skin);
      part(0,1.67,-.025,.18,.135,.185,n%3?0x322632:0x73472c);
      if(near)part(0,1.19,-.17,.18,.23,.095,0x483a46);
    }
    mesh.visible=mesh.count>0;
    mesh.userData.actors=visible;
    mesh.userData.active=live.length;
    mesh.instanceMatrix.needsUpdate=true;
    if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  function follow(x,z,capacity){
    const now=performance.now();
    if(last!==roads.generation||budget!==capacity||Math.hypot(x-px,z-pz)>6){
      live.length=0;
      if(mesh){mesh.visible=false;mesh.count=mesh.userData.active=mesh.userData.actors=0}
      if(now<next)return;
      budget=capacity;last=roads.generation;px=x;pz=z;
      recruit(x,z,capacity);
    }
    if(now<next)return;
    next=now+125;
    draw(x,z,now);
  }
  function reset(){
    live.length=0;last=-1;next=0;px=pz=Infinity;
    if(mesh){mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose();mesh.material.dispose();mesh=null}
  }
  return {follow,reset,overlaps,get count(){return live.length}};
}
export function residents(frame,roads,ground,origin,blocked,locals){
  const pairs=streetPairs(frame,roads,ground,origin,blocked);
  const occupied=new Map();
  let lastX=Infinity,lastZ=Infinity,next=0,generation=-1,castSize=-1;
  const scratch={},hosts=campusHosts(frame,roads,ground,origin,blocked,scratch);
  let visitors;
  function position(n,x,y,z,yaw){
    Object.assign(n,{x,y,z,yaw});
    Object.assign(n._it,{x,y,z});
    if(n.humanoid){
      n.humanoid.root.position.set(x,y,z);
      n.humanoid.root.rotation.y=yaw;
    }
  }
  function release(post){
    const {npc,saved}=post;
    if(post.guest){
      retireVisitor(npc.id,post.guest);
      occupied.delete(post.key);
      return;
    }
    npc.def=saved.def;npc._it.use=saved.use;
    npc.bark=null;
    position(npc,saved.x,saved.y,saved.z,saved.yaw);
    occupied.delete(post.key);
  }
  function talk({npc,site,x,z}){
    if(site.art){
      const line=visitorRemark(site,npc.id);
      DIALOGUES.real_resident={lines:[[npc.id,line]]};
      return G.sys.quests.startDialogue('real_resident',npc.id);
    }
    // Directions only name places in the loaded map. No requests or
    // generated claims about the real people living in this neighbourhood.
    const fact=locals.fact(npc);
    let name,heading,distance=145;
    if(!fact)roads.posts(x,z,distance,p=>{
      if(!p.name||p.name===site.name)return;
      const d=Math.hypot(p.x-x,p.z-z);
      if(d<8||d>=distance)return;
      distance=d;name=p.name;
      heading=compass[(8+Math.round(Math.atan2(p.x-x,z-p.z)*4/Math.PI))%8];
    });
    const greeting=site.name?'I’m meeting a friend outside '+site.name+'. ':'';
    const line=fact||greeting+(name?
      'You’ll find '+name+' about '+Math.round(distance/5)*5+' metres '+heading+' of here.':
      'I like to watch the light change on these rooftops. Stay awhile and you’ll see what I mean.');
    const id=fact?'real_nearby':'real_resident';
    DIALOGUES[id]={lines:[[npc.id,line]]};
    return G.sys.quests.startDialogue(id,npc.id);
  }
  function place(post,npc){
    const {site,seed}=post;
    const side=seed&1?1:-1;
    const step=Math.min(2.5,.31*site.width);
    for(const depth of [2.25,1.6,3.4])for(const along of [side*step,-side*step]){
      const x=site.x+site.nx*depth+site.nz*along,z=site.z+site.nz*depth-site.nx*along;
      if(pairs.overlaps(x,z)||!roads.clearSite(x,z)||blocked(x,z))continue;
      const wx=x+origin.x,wz=z+origin.z,y=ground(x,z)+origin.y;
      if(G.sys.climb.solids.resolve(wx,wz,.52,y+.28,scratch).hit)continue;
      if(G.npcs.some(other=>other!==npc&&other.visible&&Math.hypot(other.x-wx,other.z-wz)<6))continue;
      const yaw=Math.atan2(site.nx,site.nz)-Math.sign(along)*.45;
      post.npc=npc;post.x=x;post.z=z;
      post.saved={x:npc.x,y:npc.y,z:npc.z,yaw:npc.yaw,def:npc.def,use:npc._it.use};
      npc.def={...npc.def,yaw,barks:null,localGuide:site};
      npc._it.use=()=>talk(post);
      position(npc,wx,y,wz,yaw);
      occupied.set(post.key,post);
      return true;
    }
    return false;
  }
  // The market cast is optional in the real world. A visitor whose home
  // is well outside the active area can stand here instead. Reuse the same
  // identity and appearance, and let the normal NPC budget build the rig.
  function visitingArtist(site,seed){
    if(!visitors?.length)return;
    for(let i=0;i<visitors.length;i++){
      const group=visitors[(seed+i)%visitors.length];
      const [cx,cz]=frame.position(group.lat,group.lon);
      if(Math.hypot(site.u-cx,site.v-cz)<400)continue;
      for(let n=0;n<group.people.length;n++){
        const index=(seed+n)%group.people.length;
        const person=group.people[index];
        if(!NPCS[person.id]&&!G.npcs.some(q=>q.id===person.id))return {person,index};
      }
    }
  }
  function hostGuest(post,guest,wx,wz,yaw){
    const {person,index}=guest;
    const {id,name,title,height,skin,style,color,top,extras,base}=person;
    const model={height,skin,hair:{style,color},extras,outfit:{style:'jacket',top}};
    dressStudent(id,name,person.walk?'walk':'meet',model,index,{base,color});
    post.npc=person;
    const routine=artWalk(post,origin,ground);
    post.guest=NPCS[id]={id,name,title,x:wx,z:wz,yaw,model,routine,services:[],talk:[{when:null,dialogue:id}]};
    DIALOGUES[id]={lines:[[id,visitorRemark(post.site,id)]]};
  }
  function admire(points,x,z,available,used,capacity){
    const limitHere=compactGraphics?2:4;
    let count=0;
    for(const q of occupied.values())if(q.site.art)count++;
    if(count>=limitHere)return;
    const sites=points.filter(q=>Math.hypot(x-q.u,z-q.v)<90)
      .sort((a,b)=>Math.hypot(x-a.u,z-a.v)-Math.hypot(x-b.u,z-b.v));
    function clear(a,b){
      const h=ground(a,b);
      return Number.isFinite(h)&&roads.clearSite(a,b,.46)&&!blocked(a,b)&&
        !G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.48,origin.y+h+.25,scratch).hit;
    }
    for(const site of sites){
      // Keep the route and the inspection sightline open down the middle.
      for(const side of [-1,1]){
        if(occupied.size>=capacity||count>=limitHere)return;
        const key='art.'+site.id+'.'+side;
        if(occupied.has(key))continue;
        const seed=hashStr(key);
        let npc;
        for(let i=0;i<roster.length;i++){
          const id=roster[(seed+i)%roster.length],n=available.get(id);
          if(n?.visible&&n.def.name===MARKET_NAMES[id]&&n._it&&!n.down&&!used.has(id)&&!n.def.routine){npc=n;break}
        }
        const guest=npc?null:visitingArtist(site,seed);
        if(!npc&&!guest)return;
        const tx=site.nz*side,tz=-site.nx*side;
        for(const [across,along] of [[3,-1.85],[3.6,0],[5,1.8],[3,-3.35],[6.5,-1]]){
          const a=site.u+tx*across+site.nx*along,b=site.v+tz*across+site.nz*along;
          if(Math.hypot(x-a,z-b)<2.3||!clear(a,b))continue;
          const wx=a+origin.x,wz=b+origin.z;
          if(G.npcs.some(n=>n!==npc&&n.visible&&Math.hypot(n.x-wx,n.z-wz)<2.9))continue;
          const walk=[.52,1.05,1.57,2.1].every(t=>clear(a+tx*t,b+tz*t));
          const yaw=Math.atan2(site.x-a,site.z-b);
          const post={site,key,seed,npc,x:a,z:b,du:walk?tx*2.1:0,dv:walk?tz*2.1:0};
          if(guest)hostGuest(post,guest,wx,wz,yaw);
          else{
            post.saved={x:npc.x,y:npc.y,z:npc.z,yaw:npc.yaw,def:npc.def,use:npc._it.use};
            npc.def={...npc.def,yaw,barks:null,routine:artWalk(post,origin,ground)};
            npc._it.use=()=>talk(post);
            position(npc,wx,origin.y+ground(a,b),wz,yaw);
          }
          occupied.set(key,post);used.add(post.npc.id);count++;break;
        }
      }
    }
  }
  function follow(x,z,visitorSites){
    const now=performance.now();
    if(G.mode!=='play')return;
    pairs.follow(x,z,limit-hosts.count-occupied.size);
    if(now<next)return;
    next=now+500;
    if(generation===roads.generation&&castSize===G.npcs.length&&Math.hypot(x-lastX,z-lastZ)<14)return;
    generation=roads.generation;castSize=G.npcs.length;lastX=x;lastZ=z;
    const art=visitorSites?.()||[];
    if(!frame.home||art.length){
      if(visitors===undefined){
        visitors=[];
        import('./visitors.js').then(m=>{visitors=m.visitorGroups;generation=-1}).catch(()=>{visitors=null});
      }
      if(!frame.home&&visitors)hosts.follow(visitors,x,z,limit-occupied.size);
    }
    const used=new Set();
    for(const post of occupied.values()){
      // Enter before the ordinary 90 m visibility band, retire well after
      // its 100 m cutoff. Never reassign an actor just because a tile loaded.
      if(Math.hypot(x-post.x,z-post.z)>138||
        (post.site.art&&!art.some(q=>q.id===post.site.id&&q.group===post.site.group))){release(post);continue}
      used.add(post.npc.id);
      if(post.guest)continue;
      if(!post.npc.down&&Math.hypot(post.npc.x-origin.x-post.x,post.npc.z-origin.z-post.z)<.01){
        const y=ground(post.x,post.z)+origin.y;
        if(Math.abs(y-post.npc.y)>.01)position(post.npc,post.npc.x,y,post.npc.z,post.npc.yaw);
      }
    }
    // Reserve spots for the fixed guides within the existing resident budget.
    const availablePosts=limit-hosts.count;
    if(occupied.size>=availablePosts){pairs.follow(x,z,0);return}
    const cells=new Map();
    roads.posts(x,z,116,site=>{
      const post=address(frame,site);
      // The campus has its own students, with authored routines.
      if(frame.home&&site.x>-455&&site.x<285&&site.z>-435&&site.z<245)return;
      if(occupied.has(post.key))return;
      // Low density blocks have fewer occupied pavements. Public venues
      // always participate, even in a hamlet with a single building.
      if(!site.name&&!site.kind&&post.seed%10>=Math.min(9,site.count+1))return;
      const options=cells.get(post.key);
      if(!options)cells.set(post.key,[post]);
      else options.push(post);
    });
    const available=new Map(G.npcs.map(n=>[n.id,n]));
    admire(art,x,z,available,used,availablePosts);
    if(occupied.size+pairs.count>availablePosts)pairs.follow(x,z,availablePosts-occupied.size);
    const distance=p=>(x-p.site.x)**2+(z-p.site.z)**2;
    const options=[...cells.values()];
    for(const cell of options)cell.sort((a,b)=>b.score-a.score);
    for(const cell of options.sort((a,b)=>distance(a[0])-distance(b[0]))){
      if(occupied.size+pairs.count>=availablePosts)break;
      // A conflicting resident keeps their first post. Never substitute
      // another face for the same address when the camera turns.
      const id=roster[hashStr(cell[0].key)%roster.length];
      const npc=available.get(id);
      if(!npc?.visible||npc.def.name!==MARKET_NAMES[id]||!npc._it||npc.down||used.has(id))continue;
      for(let i=0;i<Math.min(cell.length,3);i++)if(place(cell[i],npc)){used.add(id);break}
    }
  }
  function reset(){
    pairs.reset();
    hosts.reset();
    if(visitors===null)visitors=undefined;
    for(const post of occupied.values())release(post);
    lastX=lastZ=Infinity;generation=-1;next=0;
    delete DIALOGUES.real_resident;
  }
  return {follow,reset};
}

// Two straight stretches and rounded ends keep the shoppers in mapped
// pedestrian lanes without path searches, object creation or wall probes.
function walkLap(id,x,z,[run,radius,speed,start],origin,ground){
  const leg=run+Math.PI*radius;
  let travelled=start;
  const talking=()=>G.dialogue.active&&G.dialogue.npcId===id;
  return {
    pedestrian:true,
    move(n){
      if(n.down)return;
      const paused=talking();
      if(!paused)travelled+=G.time.dt*speed;
      const distance=travelled%(2*leg);
      const back=distance>=leg,side=back?-1:1,d=distance%leg;
      const angle=Math.max(0,d-run)/radius;
      const a=x+radius*(1-side*Math.cos(angle));
      const b=z+run/2+side*(Math.min(d,run)-run/2+radius*Math.sin(angle));
      n._it.x=n.x=origin.x+a;
      n._it.z=n.z=origin.z+b;
      const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z;
      if(dx*dx+dz*dz>76*76&&!paused)return;
      n._it.y=n.y=origin.y+ground(a,b)+.133;
      const face=paused?Math.atan2(dx,dz):angle+(back?Math.PI:0);
      const turn=face-n.yaw;
      n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*14);
      if(n.humanoid){
        n.humanoid.root.position.set(n.x,n.y,n.z);
        n.humanoid.root.rotation.y=n.yaw;
      }
    },
    animate(h,dt){
      const paused=talking(),pose=paused?'talk':'walk';
      if(h.anim!==pose)h.setAnim(pose);
      if(!paused){
        h.cycleM=1.5*h.k;
        h.phase=2*Math.PI*((travelled-speed*dt)%h.cycleM)/h.cycleM;
        h.blendT=1;
      }
      h.update(dt,paused?0:speed/C.SPRINT_SPEED);
    }
  };
}

// Each destination owns a small, fixed cast. The normal quest system builds
// the figures as they enter view and handles their dialogue and speech bubbles.
function campusHosts(frame,roads,ground,origin,blocked,scratch){
  const cast=new Map();
  let school;
  function reset(){
    if(!school)return;
    for(const [id,def] of cast){
      retireVisitor(id,def);
    }
    cast.clear();
    school=null;
  }
  function add(p,index,cx,cz){
    const {id,name,title,east,south,height,skin,style,color,top,extras,line,base}=p;
    if(cast.has(id)||NPCS[id])return;
    // Keep these posts independent of player position and random market extras.
    // Only step aside for a wall, tree, road or creek at the exact post.
    let x,z;
    // Authored walking lanes use the plaza paving, including mapped
    // pedestrian ways. Never offset a lane toward a bench or storefront.
    for(const [dx,dz] of p.walk?[[0,0]]:[[0,0],[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]]){
      const a=cx+east+dx,b=cz+south+dz;
      if((!p.walk&&!roads.clearSite(a,b,.48))||blocked(a,b))continue;
      if(G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.48,origin.y+ground(a,b)+.25,scratch).hit)continue;
      x=a;z=b;break;
    }
    if(x===undefined)return;
    const model={height,skin,hair:{style,color},extras,outfit:{style:'jacket',top}};
    dressStudent(id,name,p.walk?'walk':'meet',model,index,{base,color});
    const yaw=Math.atan2(cx-x,cz-z);
    let waveUntil=0,near=false;
    const routine=p.walk?walkLap(id,x,z,p.walk,origin,ground):{
      pedestrian:true,
      move(n){
        if(n.down)return;
        const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z,d2=dx*dx+dz*dz;
        if(d2>70*70)return;
        n._it.y=n.y=origin.y+ground(x,z);
        if(!n.humanoid)return;
        if(!near&&d2<49){near=true;waveUntil=G.time.playSec+1.35}
        if(d2>144)near=false;
        const turn=(near?Math.atan2(dx,dz):yaw)-n.yaw;
        n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*8);
        n.humanoid.root.position.y=n.y;
        n.humanoid.root.rotation.y=n.yaw;
      },
      animate(h,dt){
        const talking=G.dialogue.active&&G.dialogue.npcId===id;
        const pose=talking?'talk':G.time.playSec<waveUntil?'wave':'idle';
        if(h.anim!==pose)h.setAnim(pose);
        h.update(dt,0);
      }
    };
    const def={id,name,title,x:origin.x+x,z:origin.z+z,yaw,model,routine,services:[],
      talk:[{when:null,dialogue:id}],barks:[line[0]],line};
    NPCS[id]=def;
    DIALOGUES[id]={lines:line.map(text=>[id,text])};
    cast.set(id,def);
  }
  function follow(groups,x,z,capacity){
    if(school){
      const [cx,cz]=frame.position(school.lat,school.lon);
      if(Math.hypot(cx-x,cz-z)>195)reset();
      else if(cast.size===school.people.length)return;
    }
    if(!roads.ready)return;
    for(const group of groups){
      const [cx,cz]=frame.position(group.lat,group.lon);
      if(Math.hypot(cx-x,cz-z)>128)continue;
      if(group.entrance&&!roads.entrances().some(row=>row[3]?.id===group.entrance))continue;
      school=group;
      group.people.forEach((p,i)=>{
        if(!p.walk||cast.size<capacity)add(p,i,cx,cz);
      });
      break;
    }
  }
  return {follow,reset,get count(){return cast.size}};
}
