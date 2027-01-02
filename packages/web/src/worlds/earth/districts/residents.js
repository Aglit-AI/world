// Site rosters stay at their own anchors. General street and artwork
// visitors use a bounded set of anonymous slots on the normal character rig.
import {C,G,hashStr,emit,makeRng} from '../../../core.js';
import {roadLocation} from '../streets/traffic/trafficWorld.js';
import {localTime,trafficPeriod} from './trafficCounts.js';
import {densityWindow,densityPeriod} from '../streets/streetDensity.js';
import {inPuma,puma} from './tiputini.js';
import {libraryStudents} from './libraryStudents.js';
import {inKorea,localPerson,localStops} from '../regions/korea/koreaResidents.js';
import {visitorVoice,campusVoice} from './monumentTalk.js';
import {locale} from '../../../i18n.js';
import {NPCS,DIALOGUES,QUESTS,SHOPS} from '../../dwamptopia/content/data.js';
import {disposeTree} from '../../../rendering/toon.js';
import {dressStudent} from './studentLooks.js';
import {compactGraphics} from '../../../rendering/quality/index.js';

const compass=['north','northeast','east','southeast','south','southwest','west','northwest'];
const limit=compactGraphics?11:17;

// Everyday visitor layers, fictional choices. The native human and moving
// stand consume model.pattern. Legacy fabric callbacks cannot dress either.
function streetLook(frame,x,z,id,model,pick=hashStr(id)%3){
  if(!model||frame.home||model.pattern?.design)return model;
  const [lat,lon]=frame.coords(x,z);
  const tokyo=Math.hypot((lat-35.6995855)*111320,(lon-139.7711704)*90400)<2200;
  const kyoto=Math.hypot((lat-34.967131)*111320,(lon-135.772653)*91200)<2200;
  if(!tokyo&&!kyoto)return model;
  const cut=tokyo?
    id==='akiba_nao'||pick===0?['bay','#2a3f7a','#c59666','#343946','#eae6dd']:
    pick===1?['studio','#656158','#ddd3bc','#242736','#f8f2df']:
      ['field','#365367','#99b5ad','#34323f','#2b2934']:
    id==='inari_emi'||id!=='inari_sota'&&pick===0?
      ['dawn','#e8dfcd','#824936','#433e40','#774735']:
    id==='inari_sota'||pick===1?['coast','#303949','#767e73','#504a44','#352e29']:
      ['studio','#728071','#e2d9bd','#343845','#e8e4d8'];
  const [coat,top,trim,bottom,boots]=cut;
  const pattern={...model.pattern,coat,sleeve:'cuff',boot:'laced',lower:coat==='dawn'||coat==='studio'?'wide':'tapered',
    accent:'cream',bits:tokyo?'iron':'walnut'};
  delete pattern.hem;
  for(const k of ['main','trim','legs','shoes'])delete pattern[k];
  if(model.extras?.includes('backpack'))pattern.back='pack';
  if(model.extras?.includes('satchel'))pattern.hip='pouch';
  if(model.extras?.includes('glasses'))pattern.face='rounds';
  return {...model,pattern,outfit:{...model.outfit,style:'jacket',top,trim,bottom,boots,accent:'#fff1d6'}};
}


// A plaza viewing position only. The mounted reviewed site owns the
// Pyramid, paving and entry. No duplicate work, discovery or guide.
function courtVisitors(frame,x,z,art){
  if(!frame.reviewPaving||frame.home)return;
  const [a,b]=frame.position(48.861027,2.335859);
  if(Math.hypot(a-x,b-z)>240||!frame.reviewPaving(a,b))return;
  const [u,v]=frame.position(48.8603282,2.3365128);
  if(art.some(q=>q.id==='louvre-pyramide'||Math.hypot(q.u-u,q.v-v)<8))return;
  const d=Math.hypot(u-a,v-b);
  if(!(d>1))return;
  art.push({art:true,id:'louvre-pyramide',group:frame.reviewPaving,
    name:'Cour Napoléon',work:{name:'Pyramide du Louvre',type:'architecture'},
    x:a,z:b,u,v,nx:(u-a)/d,nz:(v-b)/d,span:4});
}

// Set at creation. A forecast arriving late never redresses a visible guest.
function museumWalk(model,rng,paris,walk,sketch){
  const sky=G.sys.real?.climate;
  const month=sky?.monthPosition??new Date().getUTCMonth(),temp=sky?.temperatureC;
  const cold=Number.isFinite(temp)?temp<10:month<2||month>=10;
  const warm=Number.isFinite(temp)?temp>=23:month>=5&&month<9;
  const wet=['rain','storm','snow'].includes(sky?.weather);
  const coat=wet?'field':cold?rng.pick(paris?['long','field','long']:['bay','field','coast']):
    warm?'fieldday':walk?'bay':paris?'dawn':'studio';
  const top=rng.pick(paris?(warm?['#ede1cc','#8ca7ae','#ab725d']:['#30404d','#835649','#5e6357','#644257']):
    (warm?['#b3c9ca','#d4c590','#8fa895']:['#345378','#6a4543','#397066','#586172']));
  Object.assign(model.outfit,{top,trim:rng.pick(['#cfb999','#cedad3','#8899aa']),
    boots:wet?'#453c34':walk?'#deded6':rng.pick(['#342d2d','#745640','#e6ded0'])});
  const p=model.pattern;
  Object.assign(p,{coat,lower:walk||wet?'tapered':rng.pick(['wide','tapered']),boot:'laced',
    bits:paris?'walnut':'iron',accent:'cream'});
  if(cold||wet)p.collar='high';
  if(!warm)p.sleeve='cuff';
  if(model.extras.includes('glasses'))p.face='rounds';
  if(walk)p.back='pack';
  else p.hip=sketch?'book':'pouch';
}

// Fictional lines. Facts from the Louvre (Cour Napoléon and Carrousel)
// and NPS (Washington Monument Historic Structure Report I, Reflecting Pool).
function museumLine(paris,sketch,side){
  if(paris)return sketch?(side<0?
    'I keep drawing the Pyramid in line with the Arc du Carrousel. Then I look up and have to move it.':
    'I’ve drawn the big Pyramid. Now I’m looking for the little ones in the courtyard.'):
    (side<0?'I’m heading to the Carrousel Garden. I like finding sculptures between the hedges.':
    'My favourite pyramid at the Louvre hangs upside down in the Carrousel.');
  return sketch?(side<0?
    'I need two pencils for the Washington Monument. Look for the change in stone about 150 feet up.':
    'I’m trying to fit both rows of elms beside the Reflecting Pool onto one page.'):
    (side<0?'I’ll walk back along the elms by the Reflecting Pool. That’s my favourite stretch.':
    'Have you spotted the change in color on the Washington Monument? I missed it on my first walk.');
}

// A fixed geographic grid, independent of the camera and of the projection
// origin chosen on teleport. Prefer a named counter to an anonymous doorway.
// Relative preferences for new arrivals only. Existing walks and conversations
// finish naturally. Read the same destination clock and weekday as road traffic.
function streetRhythm(frame,x,z){
  const {zone}=roadLocation(...frame.coords(x,z));
  const {day,time}=localTime(zone,trafficPeriod());
  const peak=(centre,width)=>Math.max(0,1-Math.abs(time-centre)/width);
  const rush=day<5?Math.max(peak(8.5,2),peak(17.5,2.5)):0;
  const meals=Math.max(peak(12.5,1.75),peak(19,2.5));
  const daylight=time>=8&&time<18;
  const workday=day<5&&time>=6&&time<21;
  return site=>{
    if(site.office)return {weight:workday ? .8+.55*rush : .3,
      commute:workday ? .55+.39*rush : .09,walk:.72,sketch:.04};
    const meal=/cafe|restaurant|bakery|food/.test(site.kind||'')?meals:0;
    const outing=day>=5&&daylight&&(site.name||site.kind);
    return {weight:.91+.22*rush+.36*meal+(outing ? .22 : 0),
      walk:.59+.28*rush-.18*meal,sketch:daylight?(outing ? .42 : .23):.04};
  };
}

function address(frame,site){
  const [lat,lon]=frame.coords(site.x,site.z);
  const rows=111320/42,row=Math.floor(lat*rows);
  const col=Math.floor(lon*rows*Math.cos((row+.5)/rows*Math.PI/180));
  const key=row+','+col;
  const seed=hashStr(lat.toFixed(5)+','+lon.toFixed(5));
  const score=seed/4294967296+(site.name?2:0)+(site.kind?1:0)+(site.office?1.5:0);
  return {key,seed,site,score};
}

// Reassign a few of the existing street extras, keeping the same animation,
// visibility and dialogue budgets. A short checked lane lets a visitor stop,
// look at the piece, walk to another angle and pause there.
function artWalk(post,origin,ground){
  const {x,z,site,seed}=post;
  let time=(seed%100)/20,walking=false,pace=0;
  const commute=site.office&&post.du!=null;
  const rest=commute?1.5+seed%4:5+seed%5;
  const speed=commute?1.12+(seed%5)*.085:1;
  const duration=commute?Math.hypot(post.du,post.dv)/speed:2.1;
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
        pace+=dt*speed;
        h.cycleM=1.5*h.k;
        h.phase=2*Math.PI*(pace%h.cycleM)/h.cycleM;
        h.blendT=1;
      }
      h.update(dt,walking?speed/C.SPRINT_SPEED:0);
    }
  };
}

export function retireVisitor(id,def){
  if(NPCS[id]===def){
    for(const key of def.replyIds||[])delete DIALOGUES[key];
    delete NPCS[id];
  }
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

export function residents(frame,roads,ground,origin,blocked,locals,soda){
  const readers=libraryStudents(retireVisitor);
  const occupied=new Map();
  let dressedForCold=false;
  // Only reseed on a new visit. Occupancy, animation and camera ticks never
  // roll an outfit. Slot IDs cap the villager tailor's per-ID cache.
  let visit=Math.floor(Math.random()*4294967296);
  let lastX=Infinity,lastZ=Infinity,next=0,generation=-1,castSize=-1;
  const scratch={},hosts=campusHosts(frame,roads,ground,origin,blocked,scratch);
  let visitors,reviewRevision,period,crew;
  function position(n,x,y,z,yaw){
    Object.assign(n,{x,y,z,yaw});
    Object.assign(n._it,{x,y,z});
    if(n.humanoid){
      n.humanoid.root.position.set(x,y,z);
      n.humanoid.root.rotation.y=yaw;
    }
  }
  function release(post){
    retireVisitor(post.guest.id,post.guest);
    occupied.delete(post.key);
  }
  function talk({npc,site,x,z,remark}){
    if(remark&&!site.art&&!npc.localRemarkHeard){
      npc.localRemarkHeard=true;
      DIALOGUES.real_resident={lines:[[npc.id,remark]]};
      return G.sys.quests.startDialogue('real_resident',npc.id);
    }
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
  // Distinct fictional combinations, independent of real people, ancestry or
  // user location history. Place, trip and task decide gear and activity.
  function createVisitor(post,x,z,yaw,side,inView){
    const rng=makeRng(visit+':'+post.key);
    let id;
    for(let i=0;i<limit;i++){
      const key='world_stroll_'+i;
      if(!NPCS[key]&&!DIALOGUES[key]&&!G.npcs.some(n=>n.id===key)){id=key;break}
    }
    if(!id)return false;
    const [lat,lon]=frame.coords(x,z);
    const near=(a,b,r=2200)=>Math.hypot((lat-a)*111320,(lon-b)*111320*Math.cos(a*Math.PI/180))<r;
    const tokyo=near(35.6995855,139.7711704),kyoto=near(34.967131,135.772653);
    const bay=frame.home||near(37.769032,-122.38910,6000),japan=tokyo||kyoto;
    const paris=near(48.861027,2.335859,720);
    const mall=lat>=38.886&&lat<=38.8938&&lon>=-77.051&&lon<=-77.012;
    const first=paris?['Camille','Léa','Émile','Nora','Bilal','Lou','Inès','Idris','Sacha','Jeanne','Amel','Yanis']:
      mall?['Audrey','Amal','Jay','Theo','Imani','Riley','Mateo','Dev','Nia','Jade','Micah','Eli']:japan?['Yuki','Rin','Jun','Haru','Kaede','Aki','Kei','Rei','Riku','Sora','Miki','Rui']:
      ['Alex','Dara','Lou','Morgan','Ari','Robin','Imani','Sam','Zoe','Nico','Avery','Asha','Remy','Noor','Kai','Dani'];
    const last=paris?['Caron','Diallo','Morel','Bertrand','Haddad','Nguyen','Rossi','Petit','Benali','Pereira','Leclerc','Roy']:
      mall?['Porter','Walker','Brooks','Malik','Torres','Ali','Pham','Soto','Wright','Patel','Yoon','Baker']:japan?['Endo','Kato','Mori','Kondo','Wada','Hayashi','Miura','Hara','Ueda','Ono','Abe','Kubo']:
      ['Chen','Bell','Diaz','Reed','Wells','Singh','Park','Bennett','Shah','Costa','Lee','Santos','Khan','Grant','Kim','Mora'];
    let name;
    for(let i=0;i<16;i++){
      const n=rng.pick(first)+' '+rng.pick(last);
      if(!G.npcs.some(p=>p.def.name===n)&&!Object.values(NPCS).some(p=>p?.name===n)){
        name=n;break;
      }
    }
    if(!name)return false;
    const base=rng.pick(['F','M']),color=rng.pick(['#262338','#744638','#49322b','#a16e51','#352a2f','#5e595d']);
    const skin=rng.pick(['#ffe5d4','#f6c8a7','#dfa377','#bd7955','#995b40','#754331','#522e27']);
    const commuter=post.site.office&&rng.chance(post.rhythm?.commute??.82);
    const sketch=!commuter&&(!!post.site.art||rng.chance(post.rhythm?.sketch??.36));
    const walk=commuter||!sketch&&rng.chance(post.rhythm?.walk??.6);
    const extras=walk&&(!commuter||rng.chance(.35))?['backpack']:['satchel'];
    if(rng.chance(.32))extras.push('glasses');
    const top=rng.pick(bay?['#273f63','#55738b','#823947','#42675d']:['#8c5046','#364962','#526653','#69556d','#45646e']);
    const model={height:rng.range(1.55,1.87),skin,hair:{style:'short',color},extras,outfit:{style:'jacket',top}};
    dressStudent(id,name,'walk',model,rng.int(0,6),{base,color,eye:rng.pick(['#42352b','#384659','#506253','#694c37'])});
    const pack=extras.includes('backpack')?{back:'pack'}:{hip:sketch?'book':'pouch'};
    Object.assign(model.pattern,{cut:rng.pick(['sweep','bob','part','low','curls','shag','swept','knot']),
      jaw:rng.pick(['angular','soft','oval','diamond']),fringe:rng.pick(['side','wisps','curtain']),
      coat:rng.pick(bay?['bay','varsity','studio','coast']:['studio','field','bay','dawn','coast']),
      lower:rng.pick(['wide','tapered']),boot:'laced',bits:rng.pick(['walnut','iron','night','slate'])});
    delete model.pattern.hem;
    Object.assign(model.outfit,{bottom:rng.pick(['#303541','#4c4540','#283f55','#59464b']),
      trim:rng.pick(['#dbcba9','#b99d71','#93aba6']),boots:rng.pick(['#e5dfd2','#383439','#715440'])});
    if(commuter){
      Object.assign(model.pattern,{coat:rng.pick(['blazer','studio','bay']),lower:'tapered',sleeve:'cuff'});
      Object.assign(model.outfit,{top:rng.pick(['#293951','#495451','#685554','#524564']),
        trim:rng.pick(['#ece0cd','#abc2c9','#c19263']),boots:'#332e30'});
    }
    Object.assign(model,streetLook(frame,x,z,id,model,rng.int(0,2)));
    Object.assign(model.pattern,pack);
    const regional=paris||mall;
    if(regional)museumWalk(model,rng,paris,walk,sketch);
    else if(dressedForCold){
      Object.assign(model.pattern,{coat:'field',lower:'tapered',boot:'snow',sleeve:'cuff'});
      Object.assign(model.outfit,{style:'jacket',gloves:'#344255',boots:'#403b3b'});
      model.extras.push('earmuffs');
    }
    const localLine=regional?museumLine(paris,sketch,side):null;
    const [purpose,remark]=regional?[sketch?'Sketching':walk?'Walking':'Exploring',localLine]:post.site.art?['Sketching',null]:tokyo?
      (sketch?['Sketching','I’m sketching the storefronts one sign at a time.']:['Shopping','I’m comparing parts for a little speaker I’m building.']):kyoto?
      (walk?['Walking','I’m taking a break before the climb.']:['Exploring','I’m looking for a quiet side street for my next drawing.']):bay?
      (sketch?['Sketching','I’m drawing the shapes of the rooftops.']:['Walking','I brought a layer for the walk back. The wind can pick up.']):
      (walk?['Walking','I’m taking the long way home.']:['Exploring','I’m saving this corner for my sketchbook.']);
    Object.assign(post,{x,z,remark});
    if(post.site.art){
      const voice=visitorVoice(post.site,side,id);
      post.voice=voice;
      if(post.site.id==='louvre-pyramide'||post.site.id==='dc-washington'){
        let firstLine=localLine;
        if(firstLine&&/^en(-|$)/i.test(locale))post.voice={greeting:firstLine,speak(npc){
          if(!firstLine)return voice.speak(npc);
          const text=firstLine;firstLine=null;
          return {text,single:true};
        }};
      }
    }
    // Only a checked strip along the actual frontage can support a stroll.
    // Turn a blocked route into a resting post without changing the person.
    if(walk){
      const dx=post.site.nz*side,dz=-post.site.nx*side;
      const steps=commuter?Math.min(12+post.seed%10,Math.floor((post.site.width/2-3)/.34)):4;
      for(let j=1;j<=steps;j++){
        const d=j*.34,a=x+dx*d,b=z+dz*d,h=ground(a,b);
        if(!Number.isFinite(h)||inView(a,b)||!roads.clearSite(a,b,.52)||blocked(a,b)||
           !spaced(a,b,2)||G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.48,origin.y+h+.25,scratch).hit)break;
        if(j>=4){post.du=dx*d;post.dv=dz*d}
      }
    }
    const stroll=!post.site.art&&(post.du||post.dv)?artWalk(post,origin,ground):null;
    const routine=post.site.art?artWalk(post,origin,ground):{
      pedestrian:true,
      move(n){
        if(n.down)return;
        if(post.npc!==n){
          post.npc=n;post.fresh=n;
          n._it.use=()=>talk(post);
        }
        if(stroll)return stroll.move(n);
        if(n!==post.fresh&&Math.hypot(n.x-G.player.pos.x,n.z-G.player.pos.z)>35)return;
        post.fresh=null;
        const y=origin.y+ground(x,z);
        if(Math.abs(n.y-y)>.01)position(n,origin.x+x,y,origin.z+z,n.yaw);
      },
      animate(h,dt){
        if(stroll)return stroll.animate(h,dt);
        const pose=G.dialogue.active&&G.dialogue.npcId===id?'talk':'idle';
        if(h.anim!==pose)h.setAnim(pose);
        h.update(dt,0);
      }
    };
    post.guest=NPCS[id]={id,name,title:purpose,x:origin.x+x,z:origin.z+z,yaw,model,routine,
      services:[],talk:[{when:null,dialogue:id}]};
    post.npc=post.guest;
    DIALOGUES[id]={lines:[[id,post.voice?.greeting||remark]]};
    occupied.set(post.key,post);
    return true;
  }
  function spaced(x,z,d){
    if(G.npcs.some(n=>n.visible&&Math.hypot(n.x-origin.x-x,n.z-origin.z-z)<d))return false;
    for(const q of occupied.values())if(Math.hypot(q.x-x,q.z-z)<d)return false;
    return true;
  }
  function place(post,inView){
    const {site,seed}=post;
    const side=seed&1?1:-1;
    const step=Math.min(2.5,.31*site.width);
    for(const depth of [2.25,1.6,3.4])for(const along of [side*step,-side*step]){
      const x=site.x+site.nx*depth+site.nz*along,z=site.z+site.nz*depth-site.nx*along;
      if(inView(x,z)||!roads.clearSite(x,z)||blocked(x,z))continue;
      const wx=x+origin.x,wz=z+origin.z,y=ground(x,z)+origin.y;
      if(G.sys.climb.solids.resolve(wx,wz,.52,y+.28,scratch).hit)continue;
      if(!spaced(x,z,6))continue;
      const yaw=Math.atan2(site.nx,site.nz)-Math.sign(along)*.45;
      return createVisitor(post,x,z,yaw,site.office?Math.sign(along):side,inView);
    }
    return false;
  }
  function admire(points,x,z,capacity,inView){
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
        const tx=site.nz*side,tz=-site.nx*side;
        for(const [across,along] of [[3,-1.85],[3.6,0],[5,1.8],[3,-3.35],[6.5,-1]]){
          const a=site.u+tx*across+site.nx*along,b=site.v+tz*across+site.nz*along;
          if(Math.hypot(x-a,z-b)<2.3||!clear(a,b))continue;
          if(!spaced(a,b,2.9))continue;
          const walk=[.525,1.05,1.575,2.1].every(t=>clear(a+tx*t,b+tz*t));
          const yaw=Math.atan2(site.x-a,site.z-b);
          const post={site,key,seed,du:walk?tx*2.1:0,dv:walk?tz*2.1:0};
          if(!createVisitor(post,a,b,yaw,side))return;
          count++;break;
        }
      }
    }
  }
  // One extra resident at most. The original guide never leaves his seat.
  let guest,checkAt=0,hostRoom;
  function reserved(n){
    if(n.marker||n.down||n.saw||n._waveT>0||G.quests.pendingSay?.length)return true;
    for(const id in G.quests.active){
      const q=QUESTS[id];
      if(q?.giver===n.id||q?.steps?.[G.quests.active[id].step]?.objectives?.some(o=>o.npc===n.id))return true;
    }
    return false;
  }
  let seated;
  function openSurvey(landmark){
    emit('lucas:met',{});
    emit('menu:open',{menu:'survey',arg:{landmark}});
    return true;
  }
  function seatSurvey(n){
    if(seated&&seated.it.use===seated.open){
      seated.it.use=seated.use;seated.it.prompt=seated.prompt;
    }
    seated=null;
    if(!n?.def.lucasSeat||!n._it||n._it.use||reserved(n))return;
    const it=n._it;
    function open(){
      if(!n.def.lucasSeat||reserved(n)||G.mode!=='play'||G.dialogue.active||G.sys.talk?.active?.())return false;
      return openSurvey('Campanile wall');
    }
    seated={it,open,use:it.use,prompt:it.prompt};
    it.use=open;it.prompt='Survey';
  }
  function leaveHost(){
    if(guest)retireVisitor(guest.id,guest);
    guest=null;
  }
  function key(kind,x,z){
    return 'lucas_'+kind+'_'+frame.coords(x,z).map(v=>v.toFixed(6)).join('_');
  }
  function fitsPlan(map){
    const f=map?.plans?.find?.(p=>p.id===map.id);
    if(!f||!Number.isFinite(map.x+map.z))return false;
    const {x,z}=map;
    if(!Array.isArray(f.rooms)||!f.rooms.some(r=>['hall','lobby','entrance','foyer'].includes(r.kind)&&
      x>r.x+.65&&x<r.x+r.w-.65&&z>r.z+.65&&z<r.z+r.d-.65))return false;
    const clear=(a,pad)=>Array.isArray(a)&&a.length>=4&&
      (Math.abs(x-a[0])>Math.abs(a[2])/2+pad||Math.abs(z-a[1])>Math.abs(a[3])/2+pad);
    return Array.isArray(f.doors)&&f.doors.length&&f.doors.every(d=>clear(d,1.42))&&
      Array.isArray(f.furniture)&&f.furniture.every(d=>clear(d,.65));
  }
  function indoor(room){
    if(!room.venue||typeof room.mapAt!=='function')return;
    const id=key('hall',room.x-origin.x,room.z-origin.z),rng=makeRng(id);
    const {half,depth}=room.venue;
    if(!(half>=2.5&&depth>=3.8))return;
    // Stable side bay opposite the stock bench, clear of the door and central aisle.
    const u=-rng.range(1.95,2.25),v=Math.min(2.25,half-.9)+rng.range(-.06,.06);
    if(room.contains&&!room.contains(u,v))return;
    const floor=room.floorAt?.(u,v,room.y)??room.floor;
    if(!Number.isFinite(floor)||Math.abs(floor-room.floor)>.12)return;
    const y=origin.y+floor,map=room.mapAt(u,v,y);
    if(!fitsPlan(map)||map.id!==G.sys.real?.indoorMap?.id)return;
    return {id,name:map.name,level:map.id,x:room.x+room.c*u+room.s*v,y,
      z:room.z-room.s*u+room.c*v,yaw:room.venue.yaw-Math.PI/2};
  }
  function reviewedLobby(){
    // Soda's reviewed rooms bypass interiorPilot. The mapped L3 return
    // is north of the through lane and before the opening into 310.
    const e=soda?.publicEntrances?.find(d=>d.id==='cal-soda-3');
    if(!e)return;
    const id='lucas_cal_soda_3',rng=makeRng(id);
    const t=rng.range(6.2,6.36),a=-rng.range(2.64,2.78);
    const c=-Math.sin(e.normal),s=Math.cos(e.normal);
    const x=e.x+c*t+s*a,z=e.z-s*t+c*a;
    const map=G.sys.real?.indoorMap;
    if(map?.name!=='Soda Hall'||map.id!=='3'||!fitsPlan({...map,x:e.u+t,z:e.v+a}))return;
    return {id,name:map.name,level:map.id,x:origin.x+x,y:origin.y+ground(x,z),z:origin.z+z,yaw:e.normal+Math.PI/2};
  }
  function parking(x,z){
    const p=roads.guidePost(x,z);
    if(!p?.parking)return;
    const id=key('parking',p.x,p.z),rng=makeRng(id);
    const side=rng.sign()*rng.range(2,2.8),out=rng.sign()*.82;
    const a=p.x+p.nx*out+p.nz*side,b=p.z+p.nz*out-p.nx*side;
    if(!roads.clearSite(a,b)||blocked(a,b))return;
    return {id,parking:true,post:p.ref,x:origin.x+a,y:origin.y+ground(a,b),
      z:origin.z+b,yaw:Math.atan2(p.nx,p.nz)};
  }
  function host(room,x,z){
    if(room!==hostRoom||room==null){
      leaveHost();hostRoom=room;checkAt=0;
    }
    if(room==null||G.mode!=='play'||G.dialogue.active||G.uiHold)return;
    const now=performance.now();
    if(now<checkAt)return;
    checkAt=now+450;
    const p=G.player.pos;
    const sodaArea=!room&&frame.home&&soda&&Math.abs(x-soda.x)<32&&Math.abs(z-soda.z)<32;
    const atSoda=sodaArea&&G.sys.real?.indoorMap?.name==='Soda Hall';
    if(guest){
      const q=guest.spot;
      if(q.parking&&guest.generation!==roads.generation){
        const marker=roads.guidePost(q.post.x,q.post.z);
        if(marker?.parking&&key('parking',marker.x,marker.z)===guest.id)guest.generation=roads.generation;
      }
      if(NPCS[guest.id]===guest&&Math.hypot(q.x-p.x,q.z-p.z)<32&&
         (q.parking?!atSoda&&guest.generation===roads.generation:
          (room||atSoda)&&G.sys.real?.indoorMap?.id===q.level))return;
      leaveHost();
    }
    if(G.combat.inCombat||!NPCS.lucas_npc?.model||hosts.count+occupied.size>=limit)return;
    const q=room?indoor(room):atSoda?reviewedLobby():parking(x,z);
    if(!q||!Number.isFinite(q.x+q.y+q.z+q.yaw)||Math.abs(q.y-p.y)>1.25||
       Math.hypot(q.x-p.x,q.z-p.z)<1.15||Math.hypot(q.x-p.x,q.z-p.z)>22||
       NPCS[q.id]||DIALOGUES[q.id]||
       G.npcs.some(n=>n.id===q.id||n.visible&&Math.abs(q.y-n.y)<2&&Math.hypot(q.x-n.x,q.z-n.z)<1.45)||
       G.sys.climb.solids.resolve(q.x,q.z,.55,q.y+.28,scratch).hit)return;
    function guideVisible(){
      const p=G.player.pos;
      if(guest!==def||Math.abs(p.y-q.y)>1.25)return false;
      if(q.parking?!G.sys.real?.clearRemarkPath(p,q):G.sys.real?.indoorMap?.id!==q.level)return false;
      const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
      if(d>5)return false;
      const steps=Math.ceil(d/.28);
      for(let i=1;i<steps;i++){
        const t=i/steps;
        if(G.sys.climb.solids.resolve(p.x+t*dx,p.z+t*dz,.15,p.y+t*(q.y-p.y)+.28,scratch).hit)return false;
      }
      return true;
    }
    const def={id:q.id,name:'Lucas',title:'Survey',model:NPCS.lucas_npc.model,
      x:q.x,z:q.z,yaw:q.yaw,spot:q,generation:roads.generation,services:[],talk:[],guideVisible,
      routine:{
        move(n){
          // Quest registration supplies terrain Y. Set the mapped floor
          // and interaction exactly once before the first rig build.
          if(n._it.use)return;
          position(n,q.x,q.y,q.z,q.yaw);
          n._it.prompt='Survey';
          n._it.use=()=>G.mode==='play'&&!G.dialogue.active&&!G.combat.inCombat&&
            !reserved(n)&&guideVisible()&&openSurvey(q.name);
        },
        animate(h,dt){
          if(h.anim!=='idle')h.setAnim('idle');
          h.update(dt,0);
        }
      }};
    guest=NPCS[q.id]=def;
  }
  function follow(x,z,visitorSites){
    const now=performance.now();
    if(G.mode!=='play')return;
    if(now<next)return;
    next=now+500;
    if(dressedForCold!==roads.winter.cold&&!G.dialogue.active){
      dressedForCold=roads.winter.cold;
      for(const post of occupied.values())release(post);
      generation=-1;
    }
    readers.follow(frame.home?G.sys.real?.indoorMap:null);
    const current=densityPeriod();
    if(period===current&&reviewRevision===frame.reviewRevision&&generation===roads.generation&&castSize===G.npcs.length&&Math.hypot(x-lastX,z-lastZ)<14)return;
    generation=roads.generation;castSize=G.npcs.length;lastX=x;lastZ=z;
    period=current;reviewRevision=frame.reviewRevision;
    const art=visitorSites?.()||[];
    // Use the registered overlook when a mounted point only supplies the
    // obelisk itself. Keep its original identity, camera and host group.
    for(const q of art)if(q.id==='dc-washington'&&Array.isArray(q.work?.view)){
      const [u,v]=frame.position(...q.work.view),d=Math.hypot(u-q.x,v-q.z);
      if(d>1&&Math.hypot(q.u-u,q.v-v)>1)Object.assign(q,{u,v,nx:(u-q.x)/d,nz:(v-q.z)/d});
    }
    courtVisitors(frame,x,z,art);
    const inView=viewingLanes(art,x,z);
    if(!frame.home&&inPuma(...frame.coords(x,z))){
      for(const post of occupied.values())release(post);
      if(!crew){
        crew=import('./tiputiniCrew.js').then(m=>{crew=m;generation=-1})
          .catch(err=>{crew=null;console.warn('Tiputini visitors',err)});
      }
      if(crew.fieldTeam)hosts.forest(crew,x,z,limit-(guest?1:0));
      return;
    }
    const local=!frame.home&&inKorea(...frame.coords(x,z));
    if(local){
      // Keep generic visitors out of local roles.
      for(const post of occupied.values())release(post);
      // The three Mansudae viewpoints share the same processional axis.
      // Keep the whole pair visible, including shoes below the near crest.
      const pair=frame.mansuArt?.find(q=>q.id==='pyongyang-mansudae');
      const reserved=pair?(a,b)=>{
        const e=a-pair.x,n=b-pair.z,along=.975*e+.222*n;
        return (along>=-9&&along<=139&&Math.abs(.222*e-.975*n+2)<14)||inView(a,b);
      }:inView;
      hosts.localStreet(x,z,limit-(guest?1:0),reserved);
      return;
    }
    if(frame.home){
      hosts.follow(westWalks,x,z,limit-occupied.size-(guest?1:0),spaced);
    }else{
      if(visitors===undefined){
        visitors=[];
        import('./visitors.js').then(m=>{visitors=m.visitorGroups;generation=-1}).catch(()=>{visitors=null});
      }
      // Give local guides first choice of the existing capacity.
      if(visitors&&!visitors.length)return;
      if(visitors)hosts.follow(visitors,x,z,limit-occupied.size-(guest?1:0),spaced,requested=>{
        // Reserve authored posts before generic slots. Leave a conversation
        // alone, and only recycle the most distant anonymous walkers.
        let free=limit-occupied.size-(guest?1:0);
        if(free>=requested||G.dialogue.active)return free;
        const distance=p=>(p.x-x)**2+(p.z-z)**2;
        for(const p of [...occupied.values()].filter(p=>!p.site.art).sort((a,b)=>distance(b)-distance(a))){
          if(free>=requested||distance(p)<9)break;
          release(p);free++;
        }
        return free;
      });
    }
    for(const post of occupied.values()){
      // Enter before the ordinary 90 m visibility band, retire well after
      // its 100 m cutoff. Never reassign an actor just because a tile loaded.
      // A later tile may add a view across a previously clear walk.
      const crosses=post.site.art&&(inView(post.x,post.z)||
        ((post.du||post.dv)&&[.25,.5,.75,1].some(t=>inView(post.x+t*post.du,post.z+t*post.dv))));
      if(crosses||Math.hypot(x-post.x,z-post.z)>138||
        (post.site.art&&!art.some(q=>q.id===post.site.id&&q.group===post.site.group))){release(post);continue}
    }
    // Reserve spots for the fixed guides within the existing resident budget.
    const availablePosts=limit-hosts.count-(guest?1:0);
    if(occupied.size>=availablePosts)return;
    const cells=new Map(),density=densityWindow(frame,x,z);
    const rhythm=density&&streetRhythm(frame,x,z);
    roads.posts(x,z,116,site=>{
      const post=address(frame,site);
      // The campus has its own students, with authored routines.
      if(frame.home&&site.x>-455&&site.x<285&&site.z>-435&&site.z<245)return;
      if(occupied.has(post.key))return;
      // Gate whole 42 m cells consistently across tile rebuilds. Keep
      // local frontage density and favour venues within eligible cells.
      const ordinary=!site.office&&!site.name&&!site.kind;
      if(density&&!density.protectedAt(site.x,site.z,site)){
        post.rhythm=rhythm(site);
        const activity=density.foot*post.rhythm.weight*(.8+.05*Math.min(8,site.count||0));
        if(hashStr('foot:'+post.key)/4294967296>=activity)return;
        if(ordinary&&post.seed%10>=Math.min(10,site.count+1+Math.floor(activity*2)))return;
      }else if(ordinary&&post.seed%10>=Math.min(9,site.count+1))return;
      const options=cells.get(post.key);
      if(!options)cells.set(post.key,[post]);
      else options.push(post);
    });
    admire(art,x,z,availablePosts,inView);
    const distance=p=>(x-p.site.x)**2+(z-p.site.z)**2;
    const options=[...cells.values()];
    for(const cell of options)cell.sort((a,b)=>b.score-a.score);
    for(const cell of options.sort((a,b)=>distance(a[0])-distance(b[0]))){
      if(occupied.size>=availablePosts)break;
      for(let i=0;i<Math.min(cell.length,3);i++)if(place(cell[i],inView))break;
    }
  }
  function reset(shift){
    host(null);
    if(!shift)visit=Math.floor(Math.random()*4294967296);
    readers.reset();
    hosts.reset();
    if(visitors===null)visitors=undefined;
    for(const post of occupied.values())release(post);
    lastX=lastZ=Infinity;generation=-1;next=0;
    delete DIALOGUES.real_resident;
  }
  return {follow,reset,host,seatSurvey};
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
function walkLap(id,x,z,lane,origin,ground,clear,roads,lift=.133){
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
      n._it.y=n.y=origin.y+ground(a,b)+lift;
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
// Short sidewalk loops outside Cal, in the same survey frame as perimeterWest.
// Reuse the local roster, animation, dialogue and collision-aware lap routine.
const westWalks=[
  ['inez','Inez','Printmaker',-897,-26,'#964737','I pick up proofs on University before the shops get busy.'],
  ['dev','Dev','Bike commuter',-748,-177,'#305661','I walk my bike here. The Oxford corners get crowded between classes.'],
  ['mei','Mei','Architecture student',-624,462,'#517151','Look down Bancroft. The shop windows step down the hill.']
].map(([key,name,title,x,z,top,text])=>({
  lat:37.87206-z/111319.49,lon:-122.257832+x/87876,localOnly:true,
  people:[{id:'cal_west_'+key,name,title,east:0,south:-1.4,perimeter:true,
    walk:[2.8,.43,.95,.6],walkLift:0,base:key==='dev'?'M':'F',height:1.7,
    skin:key==='dev'?'#aa7350':'#dba77f',style:'curly',color:'#392d2b',top,
    extras:[key==='mei'?'backpack':'satchel'],line:[text]}]
}));
function campusHosts(frame,roads,ground,origin,blocked,scratch){
  const cast=new Map();
  const street={localOnly:true};
  let school,townsendCast;
  function forest(team,x,z,capacity){
    if(school!==team){reset();school=team}
    if(!roads.ready)return;
    const [cx,cz]=frame.position(...puma);
    const hour=localTime('America/Guayaquil',trafficPeriod()).hour;
    const distance=p=>Math.hypot(cx+p.east-x,cz+p.south-z);
    // Keep the trail games available after dark and allow room for walking loops.
    const nearby=team.fieldTeam.filter(p=>distance(p)<(cast.has(p.id)?132:104)&&
      (p.field.index<7||p.id==='puma_eva'||p.id==='puma_raul'||hour>=6&&hour<19||distance(p)<45||cast.has(p.id)))
      .sort((a,b)=>distance(a)-distance(b)).slice(0,capacity);
    const keep=new Set(nearby.map(p=>p.id));
    for(const [id,def] of cast)if(!keep.has(id)){
      retireVisitor(id,def);cast.delete(id);
    }
    for(const p of nearby)if(!cast.has(p.id))add(p,p.field.index,cx,cz);
  }
  function localStreet(x,z,capacity,inView){
    if(school!==street){reset();school=street}
    if(!roads.ready)return;
    const taken=new Set();
    for(const [id,def] of cast){
      const a=def.x-origin.x,b=def.z-origin.z;
      if(Math.hypot(x-a,z-b)>135||blocked(a,b)||!roads.clearSite(a,b,.52)||inView(a,b)){
        retireVisitor(id,def);cast.delete(id);
      }else taken.add(def.address);
    }
    function offer(key,cx,cz,yaw,place,slot){
      if(cast.size>=capacity||taken.has(key))return;
      const seed=hashStr(key)>>>0;
      for(let k=0;k<18;k++){
        const index=(seed+k)%18;
        if(cast.has('kp_walk_'+index))continue;
        const person=localPerson(index,G.sys.real?.climate,place,slot);
        person.east=person.south=0;person.facing=yaw;
        person.avoid=(a,b)=>inView(a,b)||Math.hypot(a-x,b-z)<1.35||
          [...cast.values()].some(n=>Math.hypot(n.x-origin.x-a,n.z-origin.z-b)<2.8);
        add(person,index,cx,cz);
        const def=cast.get(person.id);
        if(def){def.address=key;taken.add(key)}
        break;
      }
    }
    // Reserve the sides of a public approach. Never stand on the axis
    // between a visitor and a memorial, or assign a post to the artwork.
    for(const [lat,lon,name] of localStops){
      const [a,b]=frame.position(lat,lon);
      if(Math.hypot(a-x,b-z)>98)continue;
      const key='stop'+lat+','+lon;
      // Use the flat side margins. Additional camera pins must not
      // create new hosts on the stairs or interrupt the approach.
      if(name.startsWith('Mansudae upper court')||name.startsWith('Mansudae lower plaza'))continue;
      const offsets=name==='Mansudae'?[[-11,17],[-12,21],[-13,25],[-14,29]]:[[4,3],[-5,-4],[8,-4],[-7,8],[0,9],[10,8]];
      for(let k=0;k<offsets.length;k++){
        const [dx,dz]=offsets[k],slot=k%2;
        const facing=name==='Mansudae'?Math.atan2(-69.8-dx,-17.7-dz):Math.atan2(-dx,-dz);
        offer(key+':'+slot,a+dx,b+dz,facing,name,slot);
      }
    }
    const options=[];
    roads.posts(x,z,105,site=>{
      const post=address(frame,site);
      if(!taken.has(post.key))options.push(post);
    });
    options.sort((a,b)=>Math.hypot(a.site.x-x,a.site.z-z)-Math.hypot(b.site.x-x,b.site.z-z));
    for(const {site,key,seed} of options.slice(0,64)){
      if(cast.size>=capacity)break;
      const side=seed&1?2:-2;
      offer(key,site.x+site.nx*3+site.nz*side,site.z+site.nz*3-site.nx*side,
        Math.atan2(site.nx,site.nz),'',0);
    }
  }
  function reset(){
    if(!school)return;
    for(const [id,def] of cast){
      retireVisitor(id,def);
    }
    cast.clear();
    school=null;
    townsendCast=undefined;
  }
  // A desk host stays on the authored floor even when campusWalk is
  // sampling an upper deck for the player at the same horizontal point.
  function support(post,x,z){
    const h=roads.campusWalk(x,z);
    if(!post.floorId||!Number.isFinite(h))return h;
    const map=roads.campusFloor(x,z,h);
    const from=map?.plans.find(f=>f.building===post.floorBuilding&&f.id===map.id);
    const to=map?.plans.find(f=>f.building===post.floorBuilding&&f.id===post.floorId);
    if(from&&to)return h-from.y+to.y;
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
      return Number.isFinite(h)&&(!(p.field||p.perimeter)||!p.walk||roads.clearSite(a,b,.48))&&!blocked(a,b)&&
        !G.sys.climb.solids.resolve(origin.x+a,origin.z+b,.48,origin.y+h+.25,scratch).hit;
    };
    const laneX=cx+east,laneZ=cz+south;
    // A hosted indoor post requires its actual mounted plan and support.
    // Never move an usher onto the street while waiting for the interior.
    let indoorY,chair;
    if(p.officePost){
      const entry=roads.entrances().find(row=>row[3]?.id===p.floorBuilding)?.[3];
      if(!entry?.officeLobby||!Number.isFinite(entry.y))return;
      const c=Math.cos(entry.normal),s=Math.sin(entry.normal);
      x=entry.x-east*c-south*s;z=entry.z+east*s-south*c;
      const rise=entry.officeLevels?.[p.floorId]??(p.floorId==='G'?0:undefined);
      if(!Number.isFinite(rise))return;
      indoorY=entry.y+rise;
      p={...p,facing:entry.normal+(south<5?Math.PI:0)};
    }else if(p.floorBuilding){
      const h=support(p,laneX,laneZ);
      if(!Number.isFinite(h))return;
      const plan=roads.campusFloor(laneX,laneZ,h);
      const floor=plan?.plans.find(f=>f.id===plan.id&&f.building===p.floorBuilding);
      if(!floor||(p.floorId&&floor.id!==p.floorId))return;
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
      // A fixed lawn host waits for her own post, never an alternate lane.
      if(p.fixedPost&&(dx||dz))break;
      if(p.avoid?.(a,b)||!roads.clearSite(a,b,.48)||!clear(a,b))continue;
      x=a;z=b;break;
    }
    if(x===undefined)return;
    const model={height,skin,hair:{style,color},extras,outfit:{style:'jacket',top}};
    dressStudent(id,name,p.walk?'walk':'meet',model,index,p.korean?
      {base,color,korean:true,cold:p.cold,skirt:p.skirt,wardrobe:p.wardrobe,cut:p.cut,eye:'#392b26'}:{base,color,trim:p.trim});
    const yaw=chair?.yaw??p.facing??Math.atan2(cx-x,cz-z);
    if(p.field)school.fieldOutfit(model,p.field);
    if(id==='plaza_tibo')model.pattern.skin='pearl';
    if(id==='wang_brenda'){
      // Same campus wardrobe on the moving mesh and the conversation rig.
      Object.assign(model.pattern,{coat:'studio',sleeve:'cuff',boot:'laced',
        back:'pack',face:'rounds',bits:'walnut'});
      model.eyes.color='#402c27';
    }
    if(!p.korean&&!p.floorBuilding)Object.assign(model,streetLook(frame,x,z,id,model));
    let waveUntil=0,near=false;
    // Keep the sketcher at the checked post if the short sidewalk lane
    // meets traffic or masonry. No destination change for existing walks.
    const sketch=p.sketch&&[.34,.68,1.02,1.36,1.7,2.04].every(d=>
      roads.clearSite(x,z+d,.48)&&clear(x,z+d));
    const routine=sketch?artWalk({x,z,du:0,dv:2.04,npc:p,site:{x:cx,z:cz-20},seed:hashStr(id)},origin,ground):
      p.walk?walkLap(id,laneX,laneZ,p.walk,origin,ground,clear,roads,p.walkLift):{
      pedestrian:true,
      distantStanding:!chair && indoorY==null,
      move(n){
        if(n.down)return;
        const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z,d2=dx*dx+dz*dz;
        if(d2>(this.distantStanding?115*115:70*70))return;
        n._it.y=n.y=origin.y+(indoorY??ground(x,z));
        if(!n.humanoid)return;
        const sameFloor=!p.floorId||Math.abs(G.player.pos.y-n.y)<1.35;
        if(!sameFloor){near=false;waveUntil=0}
        if(sameFloor&&!near&&d2<49){near=true;if(!p.quiet)waveUntil=G.time.playSec+1.35}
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
    if(p.circle){routine.artVisitor=true;routine.voice=campusVoice(p);}
    const def={id,name,title,officePost:p.officePost,officeLevel:p.floorId,floorBuilding:p.floorBuilding,floorY:indoorY,x:origin.x+x,z:origin.z+z,yaw,model,routine,services:[],
      talk:[{when:null,dialogue:id}],barks:[line[0]],line};
    NPCS[id]=def;
    DIALOGUES[id]={lines:line.map(text=>[id,text])};
    if(p.floorId){
      def.floorId=p.floorId;
      def.guideVisible=()=>cast.get(id)===def&&Math.abs(G.player.pos.y-origin.y-indoorY)<1.35;
    }
    if(p.field)school.fieldTalk(def,p.field,DIALOGUES);
    else if(p.counter){
      const {shop,order,leave}=p.counter;
      SHOPS[shop.id]={...shop,keeper:id};
      def.shop=shop.id;
      routine.ownDialogue=true;
      DIALOGUES[id]={lines:[[id,line[0]]],choices:[
        {text:order,actions:[['openShop',shop.id]]},{text:leave}
      ]};
    }else if(p.replies){
      routine.ownDialogue=true;
      def.replyIds=[];
      DIALOGUES[id]={lines:[[id,line[0]]],choices:p.replies.map(({key,text,answer})=>{
        if(!key)return {text};
        const target=id+'_'+key;
        def.replyIds.push(target);
        DIALOGUES[target]={lines:[[id,line[answer]]]};
        return {text,goto:target};
      })};
    }
    cast.set(id,def);
  }
  function follow(groups,x,z,capacity,spaced,reserve){
    if(!roads.ready)return;
    // A walk from Third Street to Thrive City crosses the two hosts' radii.
    // Prefer the closer venue with a small margin to avoid swapping at a seam.
    let winner=null,best=Infinity;
    const room=roads.campusFloor?.(x,z,G.player.pos.y-origin.y);
    for(const group of groups){
      if(group.building&&group.building===room?.building){winner=group;break;}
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
    if(winner.thirdStreet)capacity=reserve(winner.people.length);
    // Reclaim only anonymous distant slots on arrival. Never churn
    // the street pool for an obstructed visitor post on every update.
    if(winner.palaceCourt&&winner!==school)capacity=reserve(Math.min(winner.people.length,limit-1));
    for(const [id,def] of cast){
      if(!def.floorBuilding)continue;
      if(def.officePost){
        if(roads.entrances().some(row=>row[3]?.id===def.floorBuilding&&
          Math.abs(row[3].y+(row[3].officeLevels?.[def.officeLevel]??0)-def.floorY)<.01))continue;
        retireVisitor(id,def);cast.delete(id);continue;
      }
      const a=def.x-origin.x,b=def.z-origin.z,h=support(def,a,b);
      if(Number.isFinite(h)&&Math.abs(h-def.floorY)<.01&&
        roads.campusFloor(a,b,h)?.plans.some(f=>f.building===def.floorBuilding))continue;
      retireVisitor(id,def);cast.delete(id);
    }
    // One Seattle roster spans adjacent venues. Only offer a post when
    // its own primary entrance is actually mounted at this location.
    // Reconcile during the existing placement refresh, never per frame.
    if(winner.plazaTeam){
      school=winner;
      const [cx,cz]=frame.position(winner.lat,winner.lon);
      const doors=roads.entrances();
      winner.people.forEach((p,i)=>{
        const a=cx+p.east,b=cz+p.south;
        const [door,east,south]=p.plazaDoor;
        const mounted=doors.some(([,u,v,d])=>d?.id===door&&Math.hypot(u-cx-east,v-cz-south)<1.2);
        const prior=cast.get(p.id);
        if(prior){
          if(!mounted||blocked(a,b)||!roads.clearSite(a,b,.48)){
            retireVisitor(p.id,prior);cast.delete(p.id);
          }
          return;
        }
        if(mounted&&cast.size<capacity&&Math.hypot(x-a,z-b)>1.25&&spaced(a,b,2))
          add(p,i,cx,cz);
      });
      return;
    }
    // Only the Townsend group opts into a visit-stable work shift.
    const roster=winner.townsendArrival?
      (townsendCast??=winner.townsendArrival(winner.people)):winner.people;
    if(cast.size===roster.length)return;
    school=winner;
    const [cx,cz]=frame.position(school.lat,school.lon);
    roster.forEach((p,i)=>{
      if((!school.localOnly&&!p.walk)||cast.size<capacity)add(p,i,cx,cz);
    });
  }
  return {follow,forest,localStreet,reset,get count(){return cast.size}};
}
