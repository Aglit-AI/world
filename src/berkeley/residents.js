// Only the regular market extras take street posts. Their usual
// animation budget, dialogue, hit reactions and near/far limits still apply.
import {C,G,hashStr} from '../core.js';
import {libraryStudents} from './libraryStudents.js';
import {visitorVoice} from './monumentTalk.js';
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
    // Visitors stop for conversation. Running up to them shouldn't
    // trigger the two-person street tumble or throw either off the path.
    artVisitor:true,voice:post.voice,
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

export function retireVisitor(id,def){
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

// Visitors at one work can cross a neighbouring inspection or stand on
// its landing. Reserve the actual sightlines of mounted works together.
// Build on a placement refresh only. Walking and rendering do no lookups.
function viewingLanes(points,x,z){
  if(!points.length)return ()=>false;
  // Only 26 cells span the local window, so a stride of 64 separates columns.
  const cells=new Map(),tile=n=>Math.floor(n/12);
  function reserve(a,b,c,d,start,end){
    const dx=c-a,dz=d-b,sq=dx*dx+dz*dz;
    const guard={a,b,dx,dz,inv:sq?1/sq:0,start,growth:end-start};
    const pad=Math.max(start,end);
    for(let i=tile(Math.max(x-150,Math.min(a,c)-pad));i<=tile(Math.min(x+150,Math.max(a,c)+pad));i++)
      for(let j=tile(Math.max(z-150,Math.min(b,d)-pad));j<=tile(Math.min(z+150,Math.max(b,d)+pad));j++){
        const key=i*64+j;
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(guard);
      }
  }
  for(const q of points){
    const span=(q.span||1)+.72;
    // Give the following camera room behind the player, too.
    reserve(q.u+q.nx*4,q.v+q.nz*4,q.x,q.z,1.55,span);
    reserve(q.u,q.v,q.u,q.v,2.65,2.65);
    if(Number.isFinite(q.eyeX))reserve(q.eyeX,q.eyeZ,q.aimX,q.aimZ,1.12,span);
  }
  return (a,b)=>{
    const entries=cells.get(tile(a)*64+tile(b));
    if(!entries)return false;
    for(const q of entries){
      const u=a-q.a,v=b-q.b;
      const t=Math.min(1,Math.max(0,(u*q.dx+v*q.dz)*q.inv));
      const dx=u-q.dx*t,dz=v-q.dz*t,r=q.start+t*q.growth;
      if(dx*dx+dz*dz<r*r)return true;
    }
    return false;
  };
}

export function residents(frame,roads,ground,origin,blocked,locals){
  const readers=libraryStudents(retireVisitor);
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
      const line=locals.fact(npc);
      if(!line)return false;
      DIALOGUES.real_nearby={lines:[[npc.id,line]]};
      return G.sys.quests.startDialogue('real_nearby',npc.id);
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
  function place(post,npc,inView){
    const {site,seed}=post;
    const side=seed&1?1:-1;
    const step=Math.min(2.5,.31*site.width);
    for(const depth of [2.25,1.6,3.4])for(const along of [side*step,-side*step]){
      const x=site.x+site.nx*depth+site.nz*along,z=site.z+site.nz*depth-site.nx*along;
      if(inView(x,z)||!roads.clearSite(x,z)||blocked(x,z))continue;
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
      if(group.localOnly)continue;
      const [cx,cz]=frame.position(group.lat,group.lon);
      if(Math.hypot(site.u-cx,site.v-cz)<400)continue;
      for(let n=0;n<group.people.length;n++){
        const index=(seed+n)%group.people.length;
        const person=group.people[index];
        if(!person.floorBuilding&&!NPCS[person.id]&&!G.npcs.some(q=>q.id===person.id))return {person,index};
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
    DIALOGUES[id]={lines:[[id,post.voice.greeting]]};
  }
  function admire(points,x,z,available,used,capacity,inView){
    const limitHere=compactGraphics?2:4;
    let count=0;
    for(const q of occupied.values())if(q.site.art)count++;
    if(count>=limitHere)return;
    const sites=points.filter(q=>Math.hypot(x-q.u,z-q.v)<90)
      .sort((a,b)=>Math.hypot(x-a.u,z-a.v)-Math.hypot(x-b.u,z-b.v));
    function clear(a,b){
      if(inView(a,b))return false;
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
          const walk=[.525,1.05,1.575,2.1].every(t=>clear(a+tx*t,b+tz*t));
          const yaw=Math.atan2(site.x-a,site.z-b);
          const post={site,key,seed,npc,x:a,z:b,du:walk?tx*2.1:0,dv:walk?tz*2.1:0};
          post.voice=visitorVoice(site,side,npc?.id||guest.person.id);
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
    if(now<next)return;
    next=now+500;
    readers.follow(frame.home?G.sys.real?.indoorMap:null);
    if(generation===roads.generation&&castSize===G.npcs.length&&Math.hypot(x-lastX,z-lastZ)<14)return;
    generation=roads.generation;castSize=G.npcs.length;lastX=x;lastZ=z;
    const art=visitorSites?.()||[];
    const inView=viewingLanes(art,x,z);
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
      // A later tile may add a view across a previously clear walk.
      const crosses=post.site.art&&(inView(post.x,post.z)||
        ((post.du||post.dv)&&[.25,.5,.75,1].some(t=>inView(post.x+t*post.du,post.z+t*post.dv))));
      if(crosses||Math.hypot(x-post.x,z-post.z)>138||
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
    if(occupied.size>=availablePosts)return;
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
    admire(art,x,z,available,used,availablePosts,inView);
    const distance=p=>(x-p.site.x)**2+(z-p.site.z)**2;
    const options=[...cells.values()];
    for(const cell of options)cell.sort((a,b)=>b.score-a.score);
    for(const cell of options.sort((a,b)=>distance(a[0])-distance(b[0]))){
      if(occupied.size>=availablePosts)break;
      // A conflicting resident keeps their first post. Never substitute
      // another face for the same address when the camera turns.
      const id=roster[hashStr(cell[0].key)%roster.length];
      const npc=available.get(id);
      if(!npc?.visible||npc.def.name!==MARKET_NAMES[id]||!npc._it||npc.down||used.has(id))continue;
      for(let i=0;i<Math.min(cell.length,3);i++)if(place(cell[i],npc,inView)){used.add(id);break}
    }
  }
  function reset(){
    readers.reset();
    hosts.reset();
    if(visitors===null)visitors=undefined;
    for(const post of occupied.values())release(post);
    lastX=lastZ=Infinity;generation=-1;next=0;
    delete DIALOGUES.real_resident;
  }
  return {follow,reset};
}

// Use the same rounded lane for the initial post, travel and wall checks.
function lapPoint(out,x,z,[run,radius],distance){
  const leg=run+Math.PI*radius;
  distance=((distance%(2*leg))+2*leg)%(2*leg);
  const back=distance>=leg,side=back?-1:1,d=distance%leg;
  const angle=Math.max(0,d-run)/radius;
  out.x=x+radius*(1-side*Math.cos(angle));
  out.z=z+run/2+side*(Math.min(d,run)-run/2+radius*Math.sin(angle));
  out.angle=angle+(back?Math.PI:0);
  return out;
}
function walkLap(id,x,z,lane,origin,ground,clear,roads){
  const [,,speed,start]=lane,point={};
  let travelled=start,direction=1,checked=0,generation,retry=0,stopped=false;
  const talking=()=>G.dialogue.active&&G.dialogue.npcId===id;
  return {
    pedestrian:true,
    move(n){
      if(n.down)return;
      const paused=talking();
      if(generation!==roads.generation){generation=roads.generation;checked=0;retry=0}
      if(!paused){
        retry=Math.max(0,retry-G.time.dt);
        // Check a short arc before entering it, even after a long frame.
        // A .48 m clearance disc at its midpoint covers a .30 m body
        // throughout a .34 m arc, including the rounded ends.
        if(!checked&&!retry){
          for(let i=0;i<2;i++){
            lapPoint(point,x,z,lane,travelled+direction*.17);
            if(clear(point.x,point.z)){checked=.34;break}
            direction=-direction;
          }
          if(!checked)retry=.5;
        }
        stopped=!checked;
        const step=Math.min(checked,G.time.dt*speed);
        travelled+=direction*step;
        checked-=step;
      }
      const {x:a,z:b,angle}=lapPoint(point,x,z,lane,travelled);
      n._it.x=n.x=origin.x+a;
      n._it.z=n.z=origin.z+b;
      const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z;
      if(dx*dx+dz*dz>115*115&&!paused)return;
      n._it.y=n.y=origin.y+ground(a,b)+.133;
      const face=paused?Math.atan2(dx,dz):angle+(direction<0?Math.PI:0);
      const turn=face-n.yaw;
      n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*14);
      if(n.humanoid){
        n.humanoid.root.position.set(n.x,n.y,n.z);
        n.humanoid.root.rotation.y=n.yaw;
      }
    },
    animate(h,dt){
      const paused=talking(),pose=paused?'talk':stopped?'idle':'walk';
      if(h.anim!==pose)h.setAnim(pose);
      if(!paused&&!stopped){
        h.cycleM=1.5*h.k;
        h.phase=2*Math.PI*((travelled-speed*dt)%h.cycleM)/h.cycleM;
        h.blendT=1;
      }
      h.update(dt,paused||stopped?0:speed/C.SPRINT_SPEED);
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
    // Check the actual phase on the lane rather than its nominal base.
    const clear=(a,b)=>{
      const h=ground(a,b);
      return Number.isFinite(h)&&!blocked(a,b)&&
        !G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.48,origin.y+h+.25,scratch).hit;
    };
    const laneX=cx+east,laneZ=cz+south;
    // A hosted indoor post requires its actual mounted plan and support.
    // Never move an usher onto the street while waiting for the interior.
    let indoorY,chair;
    if(p.floorBuilding){
      const h=roads.campusWalk(laneX,laneZ);
      if(!Number.isFinite(h))return;
      const plan=roads.campusFloor(laneX,laneZ,h);
      const floor=plan?.plans.find(f=>f.id===plan.id&&f.building===p.floorBuilding);
      if(!floor)return;
      if(p.audience){
        // Only the mounted room can assign a seated post. Never fall
        // back to standing in a bank of seats or beside the building.
        chair=floor.audience?.[id];
        if(!chair)return;
        x=chair.x;z=chair.z;indoorY=roads.campusWalk(x,z);
        if(!Number.isFinite(indoorY)||Math.abs(indoorY-h)>.01)return;
      }else{
        if(G.sys.climb.solids.resolve(origin.x+laneX,origin.z+laneZ,.48,origin.y+h+.12,scratch).hit)return;
        x=laneX;z=laneZ;indoorY=h;
      }
    }else if(p.walk){
      const start=lapPoint({},laneX,laneZ,p.walk,p.walk[3]);
      if(!clear(start.x,start.z))return;
      x=start.x;z=start.z;
    }else for(const [dx,dz] of [[0,0],[1.7,0],[-1.7,0],[0,1.7],[0,-1.7]]){
      const a=laneX+dx,b=laneZ+dz;
      if(!roads.clearSite(a,b,.48)||!clear(a,b))continue;
      x=a;z=b;break;
    }
    if(x===undefined)return;
    const model={height,skin,hair:{style,color},extras,outfit:{style:'jacket',top}};
    dressStudent(id,name,p.walk?'walk':'meet',model,index,{base,color,trim:p.trim});
    const yaw=chair?.yaw??p.facing??Math.atan2(cx-x,cz-z);
    let waveUntil=0,near=false;
    const routine=p.walk?walkLap(id,laneX,laneZ,p.walk,origin,ground,clear,roads):{
      pedestrian:true,
      distantStanding:!chair && indoorY==null,
      move(n){
        if(n.down)return;
        const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z,d2=dx*dx+dz*dz;
        if(d2>(this.distantStanding?115*115:70*70))return;
        n._it.y=n.y=origin.y+(indoorY??ground(x,z));
        if(!n.humanoid)return;
        if(!near&&d2<49){near=true;waveUntil=G.time.playSec+1.35}
        if(d2>144)near=false;
        const turn=(near&&!chair?Math.atan2(dx,dz):yaw)-n.yaw;
        n.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,G.time.dt*8);
        n.humanoid.root.position.y=n.y;
        n.humanoid.root.rotation.y=n.yaw;
      },
      animate(h,dt){
        const talking=G.dialogue.active&&G.dialogue.npcId===id;
        if(chair)h.seatH=chair.height/h.root.scale.y;
        const pose=chair?'sit':talking?'talk':G.time.playSec<waveUntil?'wave':'idle';
        if(h.anim!==pose)h.setAnim(pose);
        h.update(dt,0);
      }
    };
    const def={id,name,title,floorBuilding:p.floorBuilding,floorY:indoorY,x:origin.x+x,z:origin.z+z,yaw,model,routine,services:[],
      talk:[{when:null,dialogue:id}],barks:[line[0]],line};
    NPCS[id]=def;
    DIALOGUES[id]={lines:line.map(text=>[id,text])};
    cast.set(id,def);
  }
  function follow(groups,x,z,capacity){
    if(!roads.ready)return;
    // A walk from Third Street to Thrive City crosses the two hosts' radii.
    // Prefer the closer venue with a small margin to avoid swapping at a seam.
    let winner=null,best=Infinity;
    for(const group of groups){
      const [cx,cz]=frame.position(group.lat,group.lon);
      const distance=Math.hypot(cx-x,cz-z);
      if(distance>(group===school?195:128))continue;
      const score=distance-(group===school?12:0);
      if(score>=best)continue;
      if(group.entrance&&!roads.entrances().some(row=>row[3]?.id===group.entrance))continue;
      winner=group;best=score;
    }
    if(winner!==school)reset();
    if(!winner)return;
    for(const [id,def] of cast){
      if(!def.floorBuilding)continue;
      const a=def.x-origin.x,b=def.z-origin.z,h=roads.campusWalk(a,b);
      if(Number.isFinite(h)&&Math.abs(h-def.floorY)<.01&&
        roads.campusFloor(a,b,h)?.plans.some(f=>f.building===def.floorBuilding))continue;
      retireVisitor(id,def);cast.delete(id);
    }
    if(cast.size===winner.people.length)return;
    school=winner;
    const [cx,cz]=frame.position(school.lat,school.lon);
    school.people.forEach((p,i)=>{
      if((!school.localOnly&&!p.walk)||cast.size<capacity)add(p,i,cx,cz);
    });
  }
  return {follow,reset,get count(){return cast.size}};
}
