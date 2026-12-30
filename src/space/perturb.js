// Heliocentric EQJ states in AU and AU/day, grouped by the SBDB epoch.
// The game can show two-body predictions while the worker integrates.
import {AstroTime,GravitySimulator,StateVector} from '../worlds/space/astronomy/astronomy.js';
const time=jd=>AstroTime.FromTerrestrialTime(jd-2451545);
export function refine(states,jd,step){
  const epochs=new Map(),result=[];
  for(const [i,[epoch,...state]] of states.entries()){
    if(Math.abs(jd-epoch)>730)continue;
    if(!epochs.has(epoch))epochs.set(epoch,[]);
    epochs.get(epoch).push([i,state]);
  }
  for(const [epoch,batch] of epochs){
    const start=time(epoch);
    const simulator=new GravitySimulator('Sun',start,batch.map(([,s])=>new StateVector(...s,start)));
    const steps=Math.max(1,Math.ceil(Math.abs(jd-epoch)/step));
    let output;
    for(let j=1;j<=steps;j++)output=simulator.Update(time(epoch+(jd-epoch)*j/steps));
    output.forEach(({x,y,z,vx,vy,vz},j)=>{result[batch[j][0]]=[x,y,z,vx,vy,vz];});
  }
  return result;
}
if(typeof self!=='undefined'&&typeof document==='undefined'){
  self.onmessage=({data:{kind,states,jd}})=>{
    const output=refine(states,jd,kind==='APO'||kind==='AMO'? .125 : .25);
    self.postMessage({kind,jd,output});
  };
}
