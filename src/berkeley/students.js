import {pickup} from './gladeRelay.js';
import {t as studentText} from '../i18n.js';
import {campusSpirit} from '../worlds/earth/regions/us/berkeley/campusSpirit.js';
import {kashGuide} from './kashGuide.js';
import * as T from 'three';
const smallTalk=[
  "That squirrel knows my lunch schedule.",
  "The bells always beat me to class.",
  "I saved you a spot on the grass.",
  "Did the fog follow you uphill too?",
  "Doe looks different in the afternoon.",
  "I came for one book. I left with five.",
  "There’s a quiet bend in the creek.",
  "Think the tower can see us?",
  "Someone’s practicing trumpet again.",
  "I’m taking the scenic route today.",
  "The best bench is finally free.",
  "Race you to the next patch of shade?",
  "I can hear the creek from here.",
  "I just saw two squirrels trade places.",
  "The library steps are warm today.",
  "I lost a pencil. Found a poem.",
  "My study break needs a study break.",
  "Is that music coming from the plaza?",
  "I could sit here until the bells ring.",
  "Watch your lunch around that tree.",
  "I drew this place from memory once.",
  "I’m one hill away from a nap.",
  "Meet me by the big clock?",
  "There’s chalk all over my sleeve.",
  "I think I took the long shortcut.",
  "No two sunsets here look alike.",
  "I’m still learning all the paths.",
  "Even the birds are in a hurry.",
  "That cloud looks like a little boat.",
  "I promised I’d bring the snacks.",
  "Anyone up for a game of catch?",
  "I should’ve brought a blanket.",
  "I’m counting the steps up the hill.",
  "That breeze smells like eucalyptus.",
  "I wish I could play the bells.",
  "I’m trying to learn the birds by ear.",
  "Somebody left a bookmark in my book.",
  "There goes the last of my coffee.",
  "We should have class outside.",
  "I found a leaf shaped like a heart.",
  "A walk always helps me think.",
  "Do you know a good picnic spot?",
  "I’m waiting for a friend from across the bay.",
  "I bet the view up there is worth it.",
  "I finally finished that chapter.",
  "One more lap around the Glade?",
  "You can see so far from that hill.",
  "I’ve been humming that tune all day.",
  "I’m going to sketch the tower next.",
  "The squirrels have the right idea."
];
import {C,G} from '../core.js';
import {aliasFolk} from '../worlds/dwamptopia/settlements/villagers.js';
import {pairedWalk} from './classmates.js';
import {retireVisitor} from './residents.js';
import {overlapsColumn} from '../climb/solids.js';
import {campusRoster,studentId,DISC_COURT,DISC_PASS,COURTS} from '../worlds/earth/regions/us/berkeley/campusRoster.js';
import {gladeGame} from './gladeGames.js';
import {sproulFair} from './sproulFair.js';
import {installSproulSigns} from './sproulSigns.js';
import {NPCS,DIALOGUES} from '../worlds/dwamptopia/content/data.js';
import {dressStudent} from './studentLooks.js';
import {prepareActivity} from './studentMotion.js';
import {carryUmbrella} from './studentProps.js';
import {campusCyclist} from '../worlds/earth/regions/us/berkeley/campusCyclist.js';

function raining(){
  // Local drizzle and showers share the sky's rain state, even at low density.
  const weather=G.sys.real?.climate?.weather;
  return weather==='rain'||weather==='storm';
}

// The routes follow surveyed walks. Round the turns and cache arc-length
// samples so a wide corner takes longer to run than a narrow one.
function circuit(path){
  const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.24);
  const length=curve.getLength(),n=Math.ceil(length*2),points=curve.getSpacedPoints(n);
  return (out,distance)=>{
    const t=((distance%length)+length)%length*n/length,i=Math.floor(t);
    const a=points[i],b=points[i+1],prev=points[(i+n-1)%n],next=points[(i+2)%n];
    out.x=a.x+(b.x-a.x)*(t-i);out.z=a.z+(b.z-a.z)*(t-i);
    out.yaw=Math.atan2(next.x-prev.x,next.z-prev.z);
  };
}
export function students(ground,origin,slacklines,root,tower,autos,frame,district){
  const band=circuit([[6.4,8.2],[12.6,6.4],[9.8,-2.7],[6.9,-12.3],[-2.8,-9.4],[-12,-6.7],[-9.2,2.4],[-6.3,12],[-.4,10.3]]);
  // Give both walking lanes and the runners clearance beyond the Doe
  // apron, rails and lower landing (10.38 m from the north wall). The east
  // turn must go around Bancroft, which shares a wall with Doe.
  const doeWalk=[[-190,-55.4],[-159,-64.6],[-128,-73.5],[-113,-77.8]];
  const doe=circuit([...doeWalk.slice().reverse(),[-203,-43],[-205.7,-13],[-209.6,-.2],[-200,29],[-188,36],[-183,56],[-113,35.8],[-91,29],[-55,10],[-56,-5],[-65,-34],[-75,-61],[-97,-72]]);
  const south=circuit([[-44,14],[-22,10],[-15,32],[-7,38],[10,48],[7,37],[3,23],[0,10],[7,8],[10,20],[15,41],[11,49],[-14,75],[-21,73],[-34,35]]);
  const west=circuit([[-205.7,-13],[-209.6,-.2],[-200,29],[-188,36],[-187,20],[-193,-4]]);
  const glade=circuit([[-192,-108],[-185,-130],[-176,-145],[-126,-148],[-101,-138],[-98,-99],[-125,-90],[-151,-93],[-180,-90],[-194,-94]]);
  const green=circuit([[11,19],[14,35],[10,47],[-7,38],[-15,32],[-21,11],[-11,4],[-7,12],[1,11],[7,10]]);
  const cast=[],searchable=[];
  // Hold just the group in conversation, resuming from the same step.
  // A shared clock keeps the band in formation when a musician pauses.
  function clock(sport){
    const ids=new Set();
    let pausedAt=null,elapsed=0,resumeAt=0;
    return {ids,get stopped(){return pausedAt!==null||G.time.playSec<resumeAt},
      hold(seconds){
        // Deduct a planned pause once, even when the actors are out of view.
        const now=G.time.playSec,end=Math.max(resumeAt,now+seconds);
        elapsed+=end-Math.max(resumeAt,now);
        resumeAt=end;
      },read(){
      if(sport&&pickup.role===sport)return pickup.time;
      const now=Math.max(G.time.playSec,resumeAt);
      if(G.dialogue.active&&ids.has(G.dialogue.npcId)){
        pausedAt??=now;
        return pausedAt-elapsed;
      }
      if(pausedAt!==null){elapsed+=now-pausedAt;pausedAt=null}
      return now-elapsed;
    }};
  }
  const bandClock=clock(),discClock=clock('disc'),bikeClock=clock();
  const games=new Map();
  for(const role of Object.keys(COURTS))games.set(role,gladeGame(root,ground,role,clock(role),raining));
  const disc=new T.Mesh(new T.CylinderGeometry(.18,.19,.04,24),new T.MeshToonMaterial({color:'#ff712b'}));
  disc.name='Memorial Glade flying disc';disc.visible=false;root.add(disc);
  const throwTime=()=>discClock.read()/DISC_PASS;
  function thrower(i,t,out){
    const [x,z]=DISC_COURT[i];
    // Cut to meet the pass, plant for the catch and pivot toward the receiver.
    const n=DISC_COURT.length,phase=(t-i+n)%n;
    const next=DISC_COURT[(i+1)%n],prev=DISC_COURT[(i+n-1)%n];
    const incoming=Math.atan2(prev[0]-x,prev[1]-z),outgoing=Math.atan2(next[0]-x,next[1]-z);
    const turn=Math.atan2(Math.sin(outgoing-incoming),Math.cos(outgoing-incoming));
    const along=incoming+turn/2+Math.sign(turn)*Math.PI/2;
    const ease=T.MathUtils.smoothstep;
    // Run along the sideline, turn on planted feet, then cut back for the pass.
    // Different starts and distances keep the five routes out of lockstep.
    const start=.55+.16*i,end=start+1.1,back=n-1.12,stop=n-.32;
    const length=2.8+.18*i;
    const distance=length*(ease(phase,start,end)-ease(phase,back,stop));
    const u=T.MathUtils.clamp((phase-start)/(end-start),0,1);
    const v=T.MathUtils.clamp((phase-back)/(stop-back),0,1);
    out.speed=6*length/DISC_PASS*(u*(1-u)/(end-start)+v*(1-v)/(stop-back));
    out.x=x+distance*Math.sin(along);
    out.z=z+distance*Math.cos(along);
    out.y=ground(out.x,out.z)+1.28;
    const side=along-outgoing;
    out.yaw=incoming+turn*ease(phase,0,.14)+side*ease(phase,start-.25,start)
      -(turn+side)*ease(phase,end,end+.38)-side*(ease(phase,back-.28,back)-ease(phase,stop,stop+.23));
    return out;
  }
  const a={},b={};
  function follow(x,z){
    if(district)followBerth(x,z);
    fair.follow(x,z);
    for(const game of games.values())game.follow(x,z);
    disc.visible=(x+146)**2+(z+111)**2<85**2;
    if(!disc.visible)return;
    if(pickup.board?.role==='disc'){
      const [a,b,y]=pickup.board.ball;
      disc.position.set(a,ground(a,b)+y,b);disc.rotation.z=.12;disc.rotation.y=pickup.time*10;
      return;
    }
    const t=throwTime(),turn=Math.floor(t),u=T.MathUtils.smoothstep(t-turn,.14,1);
    if(!u)thrower(turn%DISC_COURT.length,t,a);
    const bow=u*(1-u);
    // Same right-hand reach as studentMotion. During flight both endpoints
    // stay at the contact marks even while the receiver is finishing a cut.
    const from=DISC_COURT[turn%DISC_COURT.length],to=DISC_COURT[(turn+1)%DISC_COURT.length];
    const yaw=u===0?a.yaw:Math.atan2(to[0]-from[0],to[1]-from[1]);
    const dx=.48*Math.sin(yaw)-.16*Math.cos(yaw),dz=.48*Math.cos(yaw)+.16*Math.sin(yaw);
    disc.position.set(from[0]+dx+(to[0]-from[0]-2*dx)*u+bow*2,
      1.28+ground(...from)*(1-u)+ground(...to)*u+bow*6.6,from[1]+dz+(to[1]-from[1]-2*dz)*u-bow*2);
    disc.rotation.z=.32*(u-.5);
  }
  const movingStops=new Map();
  function arrive(name){
    const track=movingStops.get(name);
    if(track){
      const {route,speed,delay}=track,d=track.clock.read()*speed-delay;
      route(a,d);
      route(b,d+(route===doe?10:5));
      // Look across the walk, giving the group room to go past.
      const x=b.x+1.35*Math.cos(b.yaw),z=b.z-1.35*Math.sin(b.yaw);
      G.sys.player.teleport(origin.x+x,origin.z+z,Math.atan2(a.x-x,a.z-z));
      return true;
    }
    const stop=stops.find(([key])=>key===name);
    if(!stop)return false;
    const [,x,z,dx,dz]=stop;
    G.sys.player.teleport(origin.x+x,origin.z+z,Math.atan2(dx-x,dz-z));
    return true;
  }
  const poppyStop=studentText('cal.poppy.visit','Doughnut fishing · Poppy at Ludwig’s Fountain');
  searchable.push([poppyStop,-141.2,279.5,false]);
  const stops=[
    ['Campanile steps',-32,9.8,0,0],
    ['Memorial Glade',-146,-94,-146,-112],['Flying disc · Memorial Glade',-146,-94,-146,-112],
    ['CS study group · Jules and Rumi at Soda Hall',-75,-362,-75,-366],
    [poppyStop,-140.5,274,-141.2,279.5],
    ['Lucas · Campanile wall',-4.16,12.53,-5.13,14.36],
    ['Fox squirrels · Campanile lawn',14.2,19,11,14],
    ['Rachel · Doe Memorial Library',-156,-60,-154.8,-56],
    ['Florian · Dance practice at Lower Sproul',-218,312,-222,314],
    ['Slackline club · Nia and Ari',-4,-22,2,-24]
  ];
  for(const {name,x,z} of Object.values(COURTS)){
    stops.push([name,x-6,z-2,x,z]);
    searchable.push([name,x,z,true]);
  }
  function student(name,title,role,x,z,yaw,top,style,extras,line,delay=0,look={}){
    if(look.deck&&!tower)return;
    const k=cast.length,id=studentId(name,look.key);
    const model={height:[1.69,1.76,1.64,1.8][k%4],skin:['#b1714e','#ffdebd','#815039','#efb685','#d8946e'][k%5],
      hair:{style,color:['#34293c','#783b2c','#211f2e','#d78b36'][k%4]},extras,
      outfit:{style:'jacket',top,trim:'#ffca48',bottom:'#242e4b',boots:'#fff3dd',accent:'#f8f0d4'}};
    if(role==='dance')model.height=1.96;
    if(look.height)model.height=look.height;
    if(look.skin)model.skin=look.skin;
    if(!look.berth) dressStudent(id,name,role,model,k,look);
    const rider=look.bike&&campusCyclist(look,ground,autos,bikeClock);
    const route=rider?rider.route:role==='walk'?(look.route||(delay<0?west:south)):role==='run'?(delay<0?glade:delay>=400?green:doe):['snare','trumpet','tuba','clarinet'].includes(role)?band:null;
    const lineRig=role==='balance'?slacklines[delay]:null;
    let impact=0,spill=null;
    const speed=rider?3.85:look.deck&&delay?.64:role==='walk'?(look.walkClock?1.32:1.21+.09*(k%4)):role==='run'?3.56+.13*(k%5):route===band?1.52:lineRig?0.52:0;
    const pos={x,z,yaw};
    if(look.pavingLift!=null)pos.lift=look.pavingLift;
    let bench=0;
    const game=games.get(role);
    const timeline=rider?bikeClock:game?game.clock:route===band?bandClock:role==='disc'?discClock:(look.walkClock??clock());
    timeline.ids.add(id);
    const track={route,speed,delay,clock:timeline};
    if(look.search){
      if(look.rally)searchable.push([look.search,x,z,false]);
      if(route)movingStops.set(look.search,track);
      else if(game)stops.push([look.search,COURTS[role].x-6,COURTS[role].z-2,x,z]);
      else stops.push([look.search,...(look.approach||[x,z+3.7]),x,z]);
    }
    if(name==='Zuri')movingStops.set('Doe running club · Zuri and Pax',track);
    if(name==='Brian'){
      movingStops.set('Brian · Clarinet in the marching band',track);
      movingStops.set('Campus marching band · Campanile',track);
    }
    const routine={
      ownDialogue:look.ownDialogue,
      pedestrian:!rider&&!lineRig&&!look.deck&&(role==='walk'||role==='run'||role==='meet')?timeline:null,
      get rally(){return role==='disc'||(!!game&&!pos.walking)},
      move(n){
        if(n.down)return;
        if((game||role==='disc'||look.key==='sproul')&&(G.player.pos.x-origin.x-x)**2+(G.player.pos.z-origin.z-z)**2>115**2)return;
        const t=timeline.read();
        let height;
        if(game)game.move(delay,t,pos);
        if(route)route(pos,t*speed-delay);
        if(look.berth&&pos.browsing)pos.yaw=look.partnerYaw;
        if(role==='disc'){thrower(delay,t/DISC_PASS,pos);height=pos.y-1.28}
        if(game||role==='disc'){
          const board=pickup.board?.role===role?pickup.board:null;
          const occupied=pickup.role===role&&(pickup.holders[delay]||board&&delay===4);
          if(board&&delay<4&&!occupied){
            const [a,b]=board.actors[delay],court=COURTS[role];
            const nx=(court?.x??-146)+a,nz=(court?.z??-109)+b;
            const dist=Math.hypot(nx+origin.x-n.x,nz+origin.z-n.z),step=Math.min(1,6*G.time.dt/Math.max(.001,dist));
            pos.x=n.x-origin.x+(nx+origin.x-n.x)*step;pos.z=n.z-origin.z+(nz+origin.z-n.z)*step;
            pos.yaw=Math.atan2(board.ball[0]-pos.x,board.ball[1]-pos.z);
            pos.walking=dist>.18;pos.speed=pos.walking?4.6:0;
            pos.jump=pos.lift=pos.crouch=pos.step=0;
            pos.hit=board.hit===delay?board.pulse:0;pos.progress=pos.hit;
            height=ground(pos.x,pos.z);
          }
          bench+=T.MathUtils.clamp((occupied?1:0)-bench,-3*G.time.dt,3*G.time.dt);
          if(bench){
            const court=COURTS[role],cx=court?.x??-146,cz=court?.z??-109;
            const [dx,dz]=court?court.spots[delay]:[DISC_COURT[delay][0]-cx,DISC_COURT[delay][1]-cz];
            const k=1+2.25/Math.hypot(dx,dz);
            const bx=board?(court?cx+(delay<2?-5:5):cx-5+delay*2.5):cx+k*dx;
            const bz=board?(court?cz+(delay%2?2:-2):cz+6.6):cz+k*dz;
            pos.x+=(bx-pos.x)*bench;pos.z+=(bz-pos.z)*bench;
            pos.yaw=Math.atan2(-dx,-dz);pos.lift=0;pos.hit=0;
            if(!court)height=ground(pos.x,pos.z);
          }
        }
        if(role==='dance'){
          pos.x=x+Math.sin(t*2.7)*.46;
          pos.yaw=yaw+Math.sin(t*2.7)*.39+Math.PI*2*T.MathUtils.smoothstep(t%9,7.6,8.65);
        }
        if(look.deck){
          height=tower.base+61;
          pos.yaw=yaw+.84*Math.sin((t+delay)*.43);
          if(delay){
            const walk=(Math.sin(t*.31)+1)*.5;
            pos.z=z+walk*4.2;
            pos.browsing=walk<.15||walk>.85;
            if(!pos.browsing)pos.yaw=Math.cos(t*.31)>0?0:Math.PI;
          }
        }
        if(lineRig){
          const phase=t*.27+delay*2,walk=Math.sin(phase);
          if(impact!==(lineRig.impact||0)){
            impact=lineRig.impact;
            if(!spill){
              const side=delay?1:-1;
              spill={time:0,side,x:pos.x,z:pos.z,
                y:n.y-origin.y,dx:side*Math.cos(lineRig.yaw),dz:-side*Math.sin(lineRig.yaw)};
              n.bark={text:'Whoa! A little warning next time?',t:2.5};n._barkCd=5;
            }
          }
          if(spill){
            const age=spill.time+=G.time.dt;
            const fall=T.MathUtils.smoothstep(age,0,.46);
            const slide=T.MathUtils.smoothstep(age,0,.57);
            const returnToLine=lineRig.loaded?0:T.MathUtils.smoothstep(age,2.4,3.4);
            if(lineRig.loaded)spill.time=Math.min(spill.time,2.25);
            const dx=spill.x+spill.dx*.96*slide,dz=spill.z+spill.dz*.96*slide;
            pos.x=dx;pos.z=dz;
            height=T.MathUtils.lerp(spill.y,ground(dx,dz),fall)+.155*Math.sin(fall*Math.PI);
            if(returnToLine>0){
              const v=lineRig.bend(.5+.34*walk,.08+.14*returnToLine);
              pos.x=T.MathUtils.lerp(dx,v.x,returnToLine);pos.z=T.MathUtils.lerp(dz,v.z,returnToLine);
              height=T.MathUtils.lerp(height,v.y+.025,returnToLine)+.26*Math.sin(Math.PI*returnToLine);
              if(returnToLine===1)spill=null;
            }
          }else{
            const v=lineRig.bend(.5+.34*walk,.25-.09*walk*walk+.018*Math.sin(6*t));
            pos.x=v.x;pos.z=v.z;height=v.y+.025;
            pos.yaw=lineRig.yaw+Math.PI*T.MathUtils.smoothstep(-Math.cos(phase),-.12,.12);
          }
        }
        const stepX=pos.x+origin.x-n.x,stepZ=pos.z+origin.z-n.z;
        const stride=stepX*stepX+stepZ*stepZ;
        if(route&&!rider&&!timeline.stopped&&stride>1e-7&&stride<1)
          pos.yaw=Math.atan2(stepX,stepZ);
        n.x=pos.x+origin.x;n.z=pos.z+origin.z;
        const dx=G.player.pos.x-n.x,dz=G.player.pos.z-n.z;
        // Actors keep their place on distant loops without querying terrain
        // thousands of kilometres away or updating off-screen skeletons.
        if(look.rally&&dx*dx+dz*dz>115**2)look.rally(n,timeline,dx*dx+dz*dz,pos);
        if(dx*dx+dz*dz>115**2){n._it.x=n.x;n._it.z=n.z;return}
        n.y=(height??ground(pos.x,pos.z,!rider))+origin.y+(pos.lift||0);
        const talking=G.dialogue.active&&G.dialogue.npcId===id;
        if(rider){
          pos.floor=n.y;
          rider.contact(n,dx,dz,pos,n.y-origin.y);
        }
        if(look.rally)pos.waving=look.rally(n,timeline,dx*dx+dz*dz,pos);
        const face=(talking||pos.waving||look.rally&&timeline.stopped&&n.bark)&&!lineRig&&!rider?Math.atan2(dx,dz):pos.yaw;
        const turn=face-n.yaw;
        const delta=Math.atan2(Math.sin(turn),Math.cos(turn));
        n.yaw+=delta*(route&&!look.berth&&!talking&&Math.abs(delta)>1.45?1:1-Math.exp(-16*G.time.dt));
        n._it.x=n.x;n._it.y=n.y;n._it.z=n.z;
        if(n.humanoid){
          n.humanoid.root.position.set(n.x,n.y+(n.humanoid.cycleLift||0),n.z);
          n.humanoid.root.rotation.y=n.yaw;
        }
      },
      animate(h,dt){
        const t=timeline.read();
        const talking=G.dialogue.active&&G.dialogue.npcId===id;
        if(rider){rider.animate(h,dt,pos,speed*t-delay,talking);return}
        if(lineRig){
          h.root.rotation.set(0,pos.yaw,0,'YXZ');
          if(spill){
            if(h.activity){
              h.root.remove(h.activity.hat,h.activity.gear);
              h.carryBody=null;h.carryHands=null;h.activity=null;
            }
            const t=spill.time;
            const down=T.MathUtils.smoothstep(t,.04,.45)*(1-T.MathUtils.smoothstep(t,.67,1.17));
            h.root.rotation.z=spill.side*down*1.38;
            h.root.position.y+=.135*down;
            const state=t<.49?'fall':t<.99?'hit':t>2.44?'jump':'idle';
            if(h.anim!==state)h.setAnim(state);
            h.update(dt,0);
            return;
          }
        }
        const welcome=look.host&&(t+delay)%8<1.45;
        const pace=role==='disc'?(pos.speed>.08?pos.speed:0):pos.walking?pos.speed:speed;
        // A different partner takes the stroke count at each end of the walk.
        const exchange=look.berth&&pos.browsing&&!timeline.stopped&&look.speaks(pos);
        const anim=talking||exchange?'talk':pos.waving?'wave':timeline.stopped||pos.browsing?'idle':welcome?'talk':role==='run'?'run':pace?'walk':'idle';
        if(h.anim!==anim)h.setAnim(anim);
        if((role==='walk'&&!look.deck)||role==='volleyball')carryUmbrella(h,raining(),k);
        if(role!=='run'&&role!=='walk'&&role!=='meet'){
          prepareActivity(h,role,delay);
          h.activity.elapsed=t;
          h.activity.talking=talking;
          if(game)h.activity.rally=pos.walking?null:pos;
        }
        // Advance from distance along the route. A character who was
        // culled can re-enter mid-stride even on a slow rendering frame.
        if((route||pos.walking)&&!timeline.stopped&&!pos.browsing){
          h.cycleM=route===band?1.52:(role==='run'?2.7:1.5)*h.k;
          const travelled=pace*(t-dt)-(route===band?0:delay);
          h.phase=2*Math.PI*(travelled%h.cycleM)/h.cycleM;
          h.blendT=1;
        }
        h.update(dt,timeline.stopped||pos.browsing?0:pace/C.SPRINT_SPEED);
      }
    };
    const def={id,name,title,model:look.berth?.model??model,x:x+origin.x,z:z+origin.z,yaw,services:[],routine,
      talk:[{when:null,dialogue:id}],barks:look.rally?[]:look.course||look.ownDialogue?[line[0]]:[line[0],...smallTalk],line};
    if(look.berth)return def;
    cast.push(def);
  }
  // BRCC lists Cal Dragon Boat at Berth M (https://thebrcc.org/teams/).
  // OpenFreeMap 20261227 z14/2625/6327, path 103204790 on shore,
  // west of the entrance. Fictional team walk, not a practice schedule.
  // No actors on the pier, gangway, landing bench or water.
  let shore,crew,revision,generation,water,checkAfter=0;
  function resetBerth(){
    if(crew)for(const def of crew)if(NPCS[def.id]===def)retireVisitor(def.id,def);
    crew=shore=null;
    checkAfter=0;
  }
  function followBerth(x,z){
    if(!shore||shore.ox!==frame.ox||shore.oz!==frame.oz||shore.span!==frame.span){
      resetBerth();
      shore={ox:frame.ox,oz:frame.oz,span:frame.span,
        start:frame.position(37.86405785,-122.31582284),end:frame.position(37.86407560,-122.31570482)};
    }
    const {start,end}=shore;
    if((x-end[0])**2+(z-end[1])**2>(crew?145:102)**2){
      if(crew)resetBerth();
      return;
    }
    const {outer,roads,climb}=district;
    if(crew&&revision===outer.revision&&generation===roads.generation&&water===roads.waterVersion)return;
    const now=performance.now();
    if(now<checkAfter)return;
    checkAfter=now+750;
    // Wait for this actual path, not a general "streets ready" count.
    for(const [u,v] of [start,end]){
      if(!outer.landingReady(u,v)||!roads.landingReady(u,v,outer.revision))return;
    }
    const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
    const count=Math.ceil(length/.55);
    for(const side of [-.59,.59]){
      let previous;
      for(let j=0;j<=count;j++){
        const u=start[0]+dx*j/count+side*dz/length,v=start[1]+dz*j/count-side*dx/length;
        const y=ground(u,v,true);
        let unsafe=!Number.isFinite(y)||Math.abs(y-previous)>.24||
          roads.surface(u,v)==='water'||roads.fishingWater(u,v,false,true);
        if(!unsafe)climb.near(origin.x+u,origin.z+v,.5,q=>{
          if(overlapsColumn(q,origin.x+u,origin.z+v,.5,origin.y+y+.16,origin.y+y+1.85))unsafe=true;
        });
        if(unsafe){
          if(crew)resetBerth();
          return;
        }
        previous=y;
      }
    }
    revision=outer.revision;generation=roads.generation;water=roads.waterVersion;
    if(crew)return;
    const team=pairedWalk([start,end],clock(),'Berth M · Berkeley Marina');
    const defs=['Andrea','Jeremy'].map((name,i)=>{
      const berth=cast.find(actor=>actor.id===studentId(name));
      const side=i?1:-1,walk=team(side),pos={};
      walk.route(pos,walk.walkClock.read()*1.32);
      return student(name,'Cal Dragon Boat','walk',pos.x,pos.z,pos.yaw,
        berth.model.outfit.top,berth.model.hair.style,[],berth.line,0,
        {...walk,key:'berth_m',berth,partnerYaw:Math.atan2(-side*dz,side*dx),
         speaks:p=>(p.x<(start[0]+end[0])/2)===(i===0)});
    });
    if(defs.some(d=>NPCS[d.id]||DIALOGUES[d.id]||G.npcs.some(n=>n.id===d.id)))return;
    if(!defs.every(d=>aliasFolk(d.id,studentId(d.name))))return;
    crew=defs;
    for(const def of crew){
      NPCS[def.id]=def;
      DIALOGUES[def.id]={lines:def.line.map(text=>[def.id,text])};
    }
  }
  campusRoster(student,circuit,{south,west,glade,green,doeWalk,churchClock:clock(),walkClock:clock});
  kashGuide(student);
  campusSpirit(student,circuit,frame);
  installSproulSigns();
  const fair=sproulFair(root,ground,origin,student,stops,searchable);
  // Mining Circle's outer footway, campus.json (© OpenStreetMap
  // contributors, ODbL). Leave the pool steps free for art visitors.
  const mining=circuit([[102.5,-181.7],[101.6,-188.6],[98.8,-195],[94.2,-201],
    [88.3,-205.6],[81.4,-208.6],[73.9,-209.7],[66.5,-208.9],[57.9,-205.3],
    [51,-199.2],[46.3,-191.3],[44.3,-182.3],[45.3,-173.1],[47.4,-167.5],
    [50.7,-162.5],[54.9,-158.3],[59.9,-155],[65.4,-152.8],[71.4,-151.8],
    [76.6,-151.9],[81.6,-152.9],[87.5,-155.3],[92.8,-159],[97,-163.8],
    [100.2,-169.3],[102,-175.4]]);
  // https://dac.berkeley.edu/wayfinding/campus-buildings/stanley-hall
  // https://news.berkeley.edu/2013/07/11/an-illusion-floats-on-mining-circle-pool/
  student('Yuna','Berkeley student','walk',102.5,-181.7,0,'#b85435','ponytail',['satchel'],
    [studentText('cal.walk.yuna.1','I keep trying to sketch the rings in the pool. Every time the wind picks up, the reflections change.')],0,
    {route:mining,base:'F',ownDialogue:true,place:'Hearst Mining Circle',search:'Yuna · Hearst Mining Circle'});
  student('Corin','Berkeley student','walk',44.3,-182.3,0,'#256660','curly',['backpack'],
    [studentText('cal.walk.corin.1','Heading to Stanley? The entrance faces the pool. The ramp is just south of the stairs.')],86,
    {route:mining,base:'M',ownDialogue:true,place:'Hearst Mining Circle',search:'Corin · Hearst Mining Circle'});
  // Dwinelle to the Alumni House junction, campus.json footway.
  // Centre the single walker between the rails. ground() applies deck lift.
  const fork=pairedWalk([[-263.2,205.3],[-261,214.1],[-260.5,217.1],
    [-259.3,228.7],[-258.4,237.4],[-257.7,242.9]],clock(),'Strawberry Creek, UC Berkeley');
  student('Renata','Berkeley student','walk',-263.2,205.3,0,'#346778','braid',['backpack'],
    [studentText('cal.walk.renata.1','I take this bridge after class. Turn west on the far bank and the creek path takes you toward Alumni House.')],-10,
    {...fork(.1),base:'F',search:'Renata · Strawberry Creek'});
  // West gym footway, campus.json. Keep the entry apron clear.
  // https://pe.berkeley.edu/rentals/hearst-memorial-gymnasium-north-pool-deck
  const gymWalk=pairedWalk([[18.5,264],[21.3,272.9],[24.4,283.1],[32.1,308.3],
    [35,317.7],[39.7,332.8]],clock(),'Hearst Memorial Gymnasium');
  student('Tobin','Berkeley student','walk',24.4,283.1,0,'#2a697c','curly',['backpack'],
    [studentText('cal.walk.tobin.1','You can see the Campanile from the north pool deck. I use it to check the time between laps.')],-21,
    {...gymWalk(-.45),base:'M',search:'Tobin · Hearst Gym'});
  // Scenic Avenue to the library apron. Stay back from the live doors.
  // https://gtu.edu/academics/flora-lamson-hewlett-library
  const libraryWalk=pairedWalk([[-388.4,-381.6],[-380.4,-382.8]],clock(),'Scenic Avenue');
  student('Nell','Library visitor','walk',-388.4,-381.6,0,'#885043','bun',['satchel'],
    [studentText('cal.walk.nell.1','The skylight inspired the Graduate Theological Union logo. Now I see it every time I pick up a library book.')],-3,
    {...libraryWalk(.6),base:'F',search:'Nell · Hewlett Library'});
  // South sidewalk of Virginia Street, west of the Euclid 65 stop.
  // https://www.actransit.org/stop/55314
  const virginiaWalk=pairedWalk([[-357,-614.8],[-337,-618],[-331,-619]],clock(),'Virginia Street');
  student('Orla','Northside commuter','walk',-337,-618,0,'#bb6333','curly',['backpack'],
    [studentText('cal.walk.orla.1','I catch the 65 downtown. Turn right at Euclid and the stop is just past the corner.')],-12,
    {...virginiaWalk(.5),base:'F',search:'Orla · Virginia Street'});
  // West sidewalk between the Ridge crossing and the Euclid sandwich counter.
  // https://www.ghebanhmirolls.com/
  const euclidWalk=pairedWalk([[-226.6,-428],[-224,-412.6]],clock(),'Euclid Avenue');
  student('Luz','Northside student','walk',-226,-425,0,'#40756c','bun',['satchel'],
    [studentText('cal.walk.luz.1','My study group meets outside The Campus Store. I usually sneak next door for a bánh mì and coffee first.')],-5,
    {...euclidWalk(.5),base:'F',search:'Luz · Euclid Avenue'});
  // Waiting spots beside the photographed entrances, outside the door swings.
  student('Inez','Berkeley student','meet',-213.65,173.8,-2.65,'#35746d','braid',['satchel'],
    [studentText('cal.dwinelle.inez','I tell everyone to meet by the three doors under the balcony.')],0,
    {base:'F',place:'Dwinelle Hall',ownDialogue:true});
  student('Kiran','Berkeley student','meet',-267.95,-26.25,1.4,'#925139','curly',['backpack'],
    [studentText('cal.moffitt.kiran','I can see my study group through the library doors.')],0,
    {base:'M',place:'Moffitt Library',ownDialogue:true});
  return {
    follow,arrive,resetBerth,
    // Keep fixed destinations on the map without exposing student positions.
    names:[['Campanile steps',-32,9.8,true],['Flying disc · Memorial Glade',-146,-94,true],...searchable],
    activate(){
      fair.activate();
      for(const def of cast){
        NPCS[def.id]=def;
        DIALOGUES[def.id]={lines:def.line.map(text=>[def.id,text])};
      }
    },
    deactivate(){
      resetBerth();
      fair.deactivate();
      for(const def of cast){delete NPCS[def.id];delete DIALOGUES[def.id]}
    }
  };
}
