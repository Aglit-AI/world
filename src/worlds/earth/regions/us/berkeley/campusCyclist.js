import {G} from '../../../../../core.js';
import {BASE,makeBike} from '../../../../dwamptopia/settlements/riders/bike.js';
import {seatFor,sitOn} from '../../../../dwamptopia/settlements/riders/pose.js';

const clamp=(n,max)=>Math.max(-max,Math.min(max,n));
const hands=()=>{};
const restTime=1.65;

// Each rider has a lane on the same measured path. Map pins, arrivals and
// the actor all sample this function, including when the pair is waiting.
export function campusCyclist(look,ground,autos,clock){
  const side=look.bike,ahead={},front={},rear={};
  function route(out,distance){
    look.route(out,distance);
    // A continuous tangent avoids a side step at each sampled corner.
    look.route(front,distance+.78);
    look.route(rear,distance-.78);
    out.yaw=Math.atan2(front.x-rear.x,front.z-rear.z);
    out.x+=side*.79*Math.cos(out.yaw);
    out.z-=side*.79*Math.sin(out.yaw);
  }
  let fellAt=-Infinity,foot=0,steer=0,pitch=0,rolled=0,seat,bike,body;
  function contact(n,dx,dz,pos,y){
    const now=G.time.playSec;
    if(!n.humanoid||G.mode!=='play'||G.dialogue.active||clock.stopped||now-fellAt<6||dx*dx+dz*dz>42**2)return;
    const player=G.player,dy=player.pos.y-n.y;
    const across=dx*Math.cos(pos.yaw)-dz*Math.sin(pos.yaw);
    const along=dx*Math.sin(pos.yaw)+dz*Math.cos(pos.yaw);
    const bump=player.state!=='dead'&&dy>-.9&&dy<1.2&&Math.abs(across)<.66&&along>-.55&&along<1.05;
    if(!bump&&!autos?.bumper(pos.x,y,pos.z))return;
    fellAt=now;
    clock.hold(restTime);
    n.bark={text:side>0?'I meant to park like that!':'Glasses still on? Good.',t:2.35};
    n._barkCd=12;
  }

  function animate(h,dt,pos,distance,talking){
    // Both the lightweight campus stand-in and the finished costume have
    // the same pose hooks. Fit the bike once and cull it with the actor.
    const skin=h.skin||h.stand?.skin;
    if(!skin){
      if(h.anim!=='idle')h.setAnim('idle');
      h.update(dt,0);
      return;
    }
    if(body!==h){
      seat?.off();
      bike?.dispose();
      body=h;
      const height=seatFor({skin,root:h.root});
      const paint=side>0?'#a684df':'#229c91';
      bike=makeBike({paint,beam:side>0?'#e7b978':'#9d5736',build:side>0?'post':'shop',seat:Math.max(.62,Math.min(1.2,height))});
      bike.root.scale.setScalar(1/h.root.scale.y);
      h.root.add(bike.root);
      h.heldArms=hands;
      seat=sitOn(h,bike);
    }
    const elapsed=G.time.playSec-fellAt,falling=elapsed<restTime;
    // Tip out of the other rider's lane, bounce, then spring back upright.
    const dip=falling?Math.min(1,elapsed/.31)*Math.min(1,(restTime-elapsed)/.63):0;
    const fall=dip*dip*(3-2*dip);
    const bump=falling?Math.max(0,Math.sin((elapsed-.31)*11))*Math.exp(-Math.abs(elapsed-.43)*5):0;
    const k=1-Math.exp(-10*dt),yaw=h.root.rotation.y;
    route(ahead,distance+2.3);
    const turn=ahead.yaw-yaw;
    steer+=(clamp(Math.atan2(Math.sin(turn),Math.cos(turn))*.48,.38)-steer)*k;
    const x=Math.sin(yaw)*BASE/2,z=Math.cos(yaw)*BASE/2;
    // Wheel samples originate in local terrain space. Convert the road
    // contacts back from world space without changing the collision root.
    const {x:wx,z:wz}=h.root.position;
    const center=ground(pos.x,pos.z);
    const frontY=Math.max(ground(pos.x+x,pos.z+z)-center,
      (G.sys.real?.roadHeight?.(wx+x,wz+z)??-Infinity)-pos.floor);
    const rearY=Math.max(ground(pos.x-x,pos.z-z)-center,
      (G.sys.real?.roadHeight?.(wx-x,wz-z)??-Infinity)-pos.floor);
    const rise=frontY-rearY;
    const lift=Math.abs(frontY)<.48&&Math.abs(rearY)<.48?(frontY+rearY)/2:0;
    pitch+=(clamp(-Math.atan2(rise,BASE),.33)-pitch)*k;
    foot+=((clock.stopped&&!falling?1:0)-foot)*k;
    const lean=foot*.1+steer*.66*(1-fall);
    h.root.rotation.set(pitch-.18*bump,yaw,-lean-side*(1.37*fall-.26*bump),'YXZ');
    // Keep the last visual offset between the slower distant pose updates.
    h.cycleLift=lift+.29*fall+.19*bump;
    h.root.position.y=pos.floor+h.cycleLift;
    bike.tick(dt,{go:distance-rolled,steer:steer+side*.52*fall,lamp:G.env.night||0});
    rolled=distance;
    seat.set({foot,lean,look:talking?side*.62:clock.stopped?-side*.72:steer,effort:Math.max(0,clamp(-pitch*3,1))});
    const anim=talking?'talk':'ride';
    if(h.anim!==anim)h.setAnim(anim);
    h.update(dt,0);
  }
  return {route,contact,animate};
}
