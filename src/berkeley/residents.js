// Each neighbourhood borrows the actual Dream Land cast. Their usual
// animation budget, dialogue, hit reactions and near/far limits still apply.
import {G,hashStr} from '../core.js';
import {DIALOGUES} from '../data.js';
import {FOUNDERS,MARKET_NAMES} from '../earth/residents.js';
import {compactGraphics} from '../quality/index.js';

const travellers=Object.keys({...FOUNDERS,...MARKET_NAMES}).sort();
// At Berkeley these eleven already have permanent campus posts.
const hosts=['elder_wick','brindle','brannoc','rachel','doctor','pella','orrin','juno','ilse','fenwick','hesper'];
const cast=hosts.concat(travellers);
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

export function residents(frame,roads,ground,origin,blocked,locals){
  const occupied=new Map();
  let lastX=Infinity,lastZ=Infinity,next=0,generation=-1,castSize=-1;
  const scratch={};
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
    npc.def=saved.def;npc._it.use=saved.use;
    npc.bark=null;
    position(npc,saved.x,saved.y,saved.z,saved.yaw);
    occupied.delete(post.key);
  }
  function talk({npc,site,x,z}){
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
      if(!roads.clearSite(x,z)||blocked(x,z))continue;
      const wx=x+origin.x,wz=z+origin.z,y=ground(x,z)+origin.y;
      if(G.sys.climb.solids.resolve(wx,wz,.52,y+.28,scratch).hit)continue;
      if(G.npcs.some(other=>other!==npc&&other.visible&&Math.hypot(other.x-wx,other.z-wz)<6))continue;
      const yaw=Math.atan2(site.nx,site.nz)-Math.sign(along)*.45;
      post.npc=npc;post.x=x;post.z=z;
      post.saved={x:npc.x,y:npc.y,z:npc.z,yaw:npc.yaw,def:npc.def,use:npc._it.use};
      npc.def={...npc.def,yaw,barks:null};
      if(!npc.def.shop)npc._it.use=()=>talk(post);
      position(npc,wx,y,wz,yaw);
      occupied.set(post.key,post);
      return true;
    }
    return false;
  }
  function follow(x,z){
    const now=performance.now();
    if(G.mode!=='play'||now<next)return;
    next=now+500;
    if(generation===roads.generation&&castSize===G.npcs.length&&Math.hypot(x-lastX,z-lastZ)<14)return;
    generation=roads.generation;castSize=G.npcs.length;lastX=x;lastZ=z;
    const used=new Set();
    for(const post of occupied.values()){
      // Enter before the ordinary 90 m visibility band, retire well after
      // its 100 m cutoff. Never reassign an actor just because a tile loaded.
      if(Math.hypot(x-post.x,z-post.z)>138){release(post);continue}
      used.add(post.npc.id);
      if(!post.npc.down&&Math.hypot(post.npc.x-origin.x-post.x,post.npc.z-origin.z-post.z)<.01){
        const y=ground(post.x,post.z)+origin.y;
        if(Math.abs(y-post.npc.y)>.01)position(post.npc,post.npc.x,y,post.npc.z,post.npc.yaw);
      }
    }
    if(occupied.size>=limit)return;
    const cells=new Map();
    roads.posts(x,z,116,site=>{
      const post=address(frame,site);
      if(occupied.has(post.key))return;
      // Low density blocks have fewer occupied pavements. Public venues
      // always participate, even in a hamlet with a single building.
      if(!site.name&&!site.kind&&post.seed%10>=Math.min(9,site.count+1))return;
      const options=cells.get(post.key);
      if(!options)cells.set(post.key,[post]);
      else options.push(post);
    });
    const roster=frame.home?travellers:cast;
    const available=new Map(G.npcs.map(n=>[n.id,n]));
    const distance=p=>(x-p.site.x)**2+(z-p.site.z)**2;
    const options=[...cells.values()];
    for(const cell of options)cell.sort((a,b)=>b.score-a.score);
    for(const cell of options.sort((a,b)=>distance(a[0])-distance(b[0]))){
      if(occupied.size>=limit)break;
      // A conflicting resident keeps their first post. Never substitute
      // another face for the same address when the camera turns.
      const id=roster[hashStr(cell[0].key)%roster.length];
      const npc=available.get(id);
      if(!npc?.visible||!npc._it||npc.down||used.has(id))continue;
      for(let i=0;i<Math.min(cell.length,3);i++)if(place(cell[i],npc)){used.add(id);break}
    }
  }
  function reset(){
    for(const post of occupied.values())release(post);
    lastX=lastZ=Infinity;generation=-1;next=0;
    delete DIALOGUES.real_resident;
  }
  return {follow,reset};
}
