import {occupantHeight,driverName} from './traffic/trafficCulture.js';
import {wardrobeKey,trafficLook} from './traffic/trafficLooks.js';
import * as T from 'three';
import {G} from '../../../core.js';
import {buildVillager,buildHumanoid} from '../../../characters/player.js';
import {narrow} from './roadVehicles.js';

// Traffic residents share the same wardrobe, rig, face and animation queue
// as people on foot. Keep one identity per vehicle until it leaves the area.
const pick=values=>values[Math.floor(Math.random()*values.length)];
function resident(i,key,code){
  const {skin,hair,top,cut,coat}=trafficLook(key,code);
  const h=buildVillager('traffic-resident-'+i,{
    height:occupantHeight(code),skin,campus:true,
    hair:{color:hair,style:pick(['short','ponytail','curly','bun'])},
    eyes:{color:pick(['#52362b','#3c6469','#715438','#383040'])},
    pattern:{cut,coat,fringe:pick(['wisps','curtain','side']),...(Math.random()<.18?{face:'rounds'}:{})},
    outfit:{style:'jacket',top,trim:pick(['#eee8d9','#c2ceda','#e1b878']),bottom:pick(['#28374b','#514940','#383748']),boots:'#302c38'}
  },buildHumanoid);
  h.setAnim('sit');h.blendDur=0;h.detailed=true;
  // Small seated bows are one local greeting option, independent of looks.
  const gestures=code==='JP'||code==='KR'?['bow','bow','nod','wave','tilt']:['nod','wave','tilt'];
  h.trafficSeat={phase:0,gesture:pick(gestures)};
  h.wardrobe=key;h.homeCode=code;
  G.three.scene.add(h.root);
  return h;
}
export function roadPeople(scene,styles,limit){
  const pool=[],world=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3();
  let made=false;
  function begin(){
    made=false;
    scene.updateWorldMatrix(true,false);
    for(const h of pool)h.used=false;
  }
  // Sample once, even if this car leaves camera view and comes back.
  // Slots are driver, front passenger, then the two back seats.
  function manifest(type,bike,bus){
    if(bike||bus)return [0];
    const roll=Math.random();
    if(typeof type!=='number'&&type!=='police')return roll<.42?[0,1]:[0];
    if(type===5)return roll<.35?[3]:roll<.8?[2,3]:[1,2,3];
    if(type===15)return roll<.68?[0,1]:[0];
    const taxi=type===2||type===11;
    const first=taxi?3:1;
    if(roll<.24)return [0];
    if(roll<.62)return [0,first];
    if(roll<.88)return [0,first,taxi?2:pick([2,3])];
    return [0,1,2,3];
  }
  function show(car,pose,d,dt){
    const type=car.type,bike=narrow(type),bus=car.passenger;
    if(bus&&!car.occupied&&d>46)return true;
    if(car.fade<.12&&!car.rider)return !bike;
    let seats=car.seats??=manifest(type,bike,bus);
    if(bus&&car.occupied){
      if(!car.riders){
        const last=Math.floor((styles[type][0]-2.31)/.85),deck=G.player.deck;
        car.riders=[null];
        const choices=[];
        for(let i=-last;i<=last;i++)for(const sign of [-1,1]){
          const row=i*.85;
          if(deck?.bus===car&&Math.sign(deck.across)===sign&&Math.abs(deck.row-row)<.42)continue;
          choices.push({row,sign});
        }
        const count=Math.min(choices.length,1+Math.floor(Math.random()*(last+1)));
        for(let i=0;i<count;i++)car.riders.push(choices.splice(Math.floor(Math.random()*choices.length),1)[0]);
        car.busSeats=car.riders.map((p,i)=>i);
      }
      seats=car.busSeats;
    }else if(bus)car.riders=car.busSeats=null;
    const occupants=car.occupants??=[];
    const region=car.trafficRegion??=car.path[1].link.seg.road.region||{};
    const key=car.wardrobe??=wardrobeKey(region),code=region.code||'';
    const [length,width,belt,roof,,front,rake]=styles[type];
    const direction=car.path[1].link.seg.road.left?-1:1;
    const numeric=typeof type==='number',police=type==='police',rickshaw=type==='rickshaw';
    const van=type==='van'||type==='ambulance';
    const nose=van&&car.carrier!=='Prime'?length-.58:length-.104;
    const row=numeric?Math.min(.43,front-rake-.42):police?.42:rickshaw?.43:nose-.74;
    const seat=bike?.885:bus?(type==='minibus'?.48:type==='doubleDecker'?.51:.65)+.44:
      numeric?roof-.99:police?.48:rickshaw?.62:van?belt-.06:belt+.26;
    world.multiplyMatrices(scene.matrixWorld,pose.matrix);
    world.decompose(pos,rot,scale);
    for(const slot of seats){
      let h=occupants[slot];
      if(!h){
        // Fit drivers first. Limit new wardrobe builds to one per frame.
        if(slot&&d>60)continue;
        h=pool.find(p=>!p.vehicle&&p.wardrobe===key&&p.homeCode===code);
        if(!h){
          if(made)break;
          const free=pool.findIndex(p=>!p.vehicle);
          if(free<0&&pool.length>=limit*4)break;
          const index=free<0?pool.length:free;
          if(free>=0){
            const retired=pool[free];
            retired.root.removeFromParent();retired.releaseVillager();retired.releaseAppearance();
          }
          h=resident(index,key,code);pool[index]=h;made=true;
        }
        occupants[slot]=h;h.vehicle=car;h.slot=slot;
        h.root.userData.driverName=!slot&&!bike?driverName(car):null;
      }
      h.used=true;h.root.visible=true;
      const rider=bus&&slot?car.riders[slot]:null;
      const x=bike?0:rider?rider.sign*(width-.43):bus?.61*direction:rickshaw?0:width*.48*direction*(slot%2?-1:1);
      const z=bike?-.15:rider?rider.row:bus?length-1.02:rickshaw&&slot?-.55:row-(slot>=2?.78:0);
      h.root.position.set(x,seat-.46,z).applyMatrix4(world);
      h.root.quaternion.copy(rot);
      const q=h.trafficSeat;
      q.hello=car.greetSlot===slot&&car.pace<.9&&!car.hit?car.greetProgress:0;
      q.look=car.greetSide||1;
      q.bike=bike;q.passenger=slot!==0;q.pedal=type==='bicycle';
      q.phase=(q.phase+dt*Math.min(10,car.pace*1.7))%(Math.PI*2);
      h.seatH=.46/h.root.scale.x;
      h.update(dt,0);
    }
    return !bike||!!occupants[0];
  }
  function end(){
    for(const h of pool)if(!h.used&&h.vehicle){
      h.vehicle.occupants[h.slot]=null;h.vehicle=null;h.root.visible=false;
    }
  }
  function dispose(){
    for(const h of pool){
      h.root.removeFromParent();h.releaseVillager();h.releaseAppearance();
    }
    pool.length=0;
  }
  return {begin,show,end,dispose};
}
