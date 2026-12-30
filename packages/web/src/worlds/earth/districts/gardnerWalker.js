// One reader travels between the A and B landings. Keep the route attached to
// the permanent stair so the student can be seen before the Doe visit loads.
import {G,C} from '../../../core.js';
import {NPCS,DIALOGUES} from '../../dwamptopia/content/data.js';
import {t} from '../../../i18n.js';
import {dressStudent} from './studentLooks.js';
import {shaft,rise} from './libraryPlans.js';
import {stairPad as pad,stairCount,turn as tau} from './gardnerStair.js';

const id='cal_reader_inez',radius=3.52;
const run=tau-2*pad,step=run/stairCount,turn=1.2,ramp=.48;
const omega=.96/radius,walk=tau/omega+ramp,leg=walk+turn;
const smooth=x=>x*x*(3-2*x);
export function gardnerWalker(retire){
 let host,def,model,floor,indoors=false,clock=leg*.32;
 function reset(){
  if(def)retire(id,def);
  def=host=floor=null;
 }
 function mount(root){
  const [cx,cz]=shaft,spot=root.position.clone();
  const scale=root.scale.x,yaw=root.rotation.y;
  let heading,pace,phase;
  function locate(){
   // A full lap ends on the same XZ but one level down. Brake on the
   // level sector, turn in place, then retrace the same steps in reverse.
   const down=clock<leg,time=clock%leg,left=walk-time;
   const angle=left<=0?tau:time<ramp?omega*time*time/(2*ramp):
    left<ramp?tau-omega*left*left/(2*ramp):omega*(time-ramp/2);
   const a=down?angle:tau-angle,sin=Math.sin(a),cos=Math.cos(a);
   const x=radius*sin,z=radius*cos;
   const y=-rise*Math.max(0,Math.min(1,(a-pad)/run));
   const height=floor?.stairElevation?.(cx+x,cz+z,y)??y;
   root.localToWorld(spot.set(x,height,z));
   heading=yaw+Math.atan2(scale*cos,-sin)+(down?0:Math.PI)+Math.PI*smooth(Math.max(0,-left/turn));
   // Lock the stride to the tread pitch in either direction. Half strides
   // straddle the risers, including after a pause or a culled pose.
   phase=Math.PI*((angle-pad)/step+.5);
   pace=omega*radius*Math.min(1,time/ramp,Math.max(0,left/ramp));
  }
  locate();
  if(!model){
   model={height:1.68,skin:'#ca875d',hair:{style:'ponytail',color:'#2e2331'},
    extras:['backpack'],outfit:{style:'jacket',top:'#ed993c'}};
   dressStudent(id,'Inez','walk',model,12,{base:'F',color:'#2e2331'});
  }
  const speaking=()=>G.dialogue.active&&G.dialogue.npcId===id;
  const routine={
   ownDialogue:true,
   move(n){
    if(n.down)return;
    const talking=speaking();
    if(!talking)clock=(clock+Math.min(.1,G.time.dt))%(2*leg);
    locate();
    n.x=n._it.x=spot.x;n.y=n._it.y=spot.y;n.z=n._it.z=spot.z;
    // Glass admits a view, not a conversation through the roof.
    n._it.enabled=indoors;
    const face=talking?Math.atan2(G.player.pos.x-n.x,G.player.pos.z-n.z):heading;
    const delta=face-n.yaw;
    n.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-18*G.time.dt));
    if(n.humanoid){
     n.humanoid.root.position.copy(spot);
     n.humanoid.root.rotation.y=n.yaw;
    }
   },
   animate(h,dt){
    const anim=speaking()?'talk':pace>.05?'walk':'idle';
    if(h.anim!==anim)h.setAnim(anim);
    h.cycleM=2*radius*step;
    if(anim==='walk')h.phase=phase-tau*pace*dt/h.cycleM;
    h.update(dt,anim==='walk'?pace/C.SPRINT_SPEED:0);
   }
  };
  const line=[t('cal.stairs.inez','I always lose count of the steps when I look up at the skylight.')];
  def={id,name:'Inez',title:'Berkeley student',model,x:spot.x,y:spot.y,z:spot.z,yaw:heading,
   services:[],routine,line,talk:[{when:null,dialogue:id}]};
  NPCS[id]=def;
  DIALOGUES[id]={lines:[[id,line[0]]]};
 }
 // The residents pass runs twice a second. Floor swaps retire seated readers,
 // but must not reset the walking reader in the middle of a flight.
 function follow(site){
  const pos=G.sys.real?.planPosition?.site;
  if(!pos||Math.hypot(pos[0]+107.21,pos[1]+80.62)>60){if(host)reset();return}
  const scene=G.three.scene;
  indoors=site?.plans?.[0]?.building==='cal-doe-main';
  if(!indoors)floor=null;
  else if(floor?.obstacles!==site.obstacles)
   floor=scene.children.find(o=>o.readerFloor?.obstacles===site.obstacles)?.readerFloor;
  if(host?.parent)return;
  if(host)reset();
  if(NPCS[id])return;
  // Only look up the permanent object on arrival. Restrict the lookup to
  // the campus and its city group, never traverse the rendered scene.
  const named=o=>o.name==='Gardner · A–D spiral';
  host=scene.children.find(named);
  if(!host){
   const p=G.player.pos;
   const world=scene.children.find(o=>Math.abs(o.position.x-p.x+pos[0])<.01&&
    Math.abs(o.position.z-p.z+pos[1])<.01&&o.children.some(c=>c.userData.creek));
   const city=world?.children.find(o=>o.userData.creek);
   host=city?.children.find(named);
  }
  if(host)mount(host);
 }
 return {follow,reset};
}
