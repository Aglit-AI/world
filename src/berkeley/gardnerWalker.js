// One reader travels between the A and B landings. Keep the route attached to
// the mounted Doe frame, including its non-uniform plan fit and sill offset.
import {G,C} from '../core.js';
import {NPCS,DIALOGUES} from '../data.js';
import {t} from '../i18n.js';
import {dressStudent} from './studentLooks.js';
import {shaft,rise,plans} from './libraryPlans.js';

const id='cal_reader_inez',tau=2*Math.PI,radius=3.52,pad=.53;
const run=tau-2*pad,step=run/36,turn=1.2,ramp=.48;
const omega=.96/radius,walk=tau/omega+ramp,leg=walk+turn;
const smooth=x=>x*x*(3-2*x);
export function gardnerWalker(retire){
 let host,def,model,indoors=false,clock=leg*.32;
 function reset(){
  if(def)retire(id,def);
  def=host=null;
 }
 function mount(root){
  const floor=root.readerFloor;
  const [cx,cz]=shaft,spot=root.position.clone();
  const inset=floor.stairInset??plans[0].frame.zInset;
  const scale=root.scale.x,yaw=root.rotation.y;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  let heading,pace,phase;
  function locate(){
   // A full lap ends on the same XZ but one level down. Brake on the
   // level sector, turn in place, then retrace the same steps in reverse.
   const down=clock<leg,time=clock%leg,left=walk-time;
   const angle=left<=0?tau:time<ramp?omega*time*time/(2*ramp):
    left<ramp?tau-omega*left*left/(2*ramp):omega*(time-ramp/2);
   const a=down?angle:tau-angle,sin=Math.sin(a),cos=Math.cos(a);
   const x=cx+radius*sin,z=cz+radius*cos;
   const y=-rise*Math.max(0,Math.min(1,(a-pad)/run));
   const height=floor.stairElevation?.(x,z,y)??y;
   spot.set(root.position.x+c*x*scale+s*(z+inset),root.position.y+height,
    root.position.z-s*x*scale+c*(z+inset));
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
  const matches=o=>o.visible&&o.userData?.entrance==='cal-doe-main'&&o.readerFloor&&
   (o.readerFloor.stairVisible??(site?.obstacles===o.readerFloor.obstacles&&
     o.readerFloor.supports(shaft[0],-rise,shaft[1]+radius)));
  if(host?.parent===scene&&matches(host)){
   indoors=site?.obstacles===host.readerFloor.obstacles;
   return;
  }
  if(host)reset();
  if(NPCS[id])return;
  host=scene.children.find(matches);
  if(host){
   indoors=site?.obstacles===host.readerFloor.obstacles;
   mount(host);
  }
 }
 return {follow,reset};
}
