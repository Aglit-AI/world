// A single shoulder-relative salute for the wheel, passers-by and network copies.
// -X runs down the right arm in bind space, -Y points out of the palm.
import { Matrix4, Quaternion, Vector3 } from 'three';

const x=new Vector3(),y=new Vector3(),z=new Vector3(),basis=new Matrix4();
const upper=new Quaternion(),fore=new Quaternion(),palm=new Quaternion(),q=new Quaternion();
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
function orient(result,dx,dy,dz) {
  x.set(-dx,-dy,-dz).normalize();
  z.crossVectors(x,y.set(0,0,-1)).normalize();
  y.crossVectors(z,x);
  result.setFromRotationMatrix(basis.makeBasis(x,y,z));
}

export function waveArm(nodes,fingers,t,weight) {
  if(!(weight>.001))return;
  const swing=time=>Math.sin((time-.38)*8.6)*ease((time-.27)/.26)*(1-.35*ease((time-.8)/.85));
  const beat=swing(t),trail=swing(t-.067);
  // Keep the elbow low, slightly ahead of the ribs. The forearm rises beside
  // the cheek, not above the head. Only the wrist follows the full arc.
  orient(upper,-.615+.023*beat,-.69,.38);
  orient(fore,.05+.175*beat,.97,.215);
  orient(palm,.04+.405*trail,.98,.046);
  nodes[10].quaternion.slerp(q.identity(),weight);
  nodes[11].quaternion.slerp(upper,weight);
  nodes[12].quaternion.slerp(q.copy(upper).invert().multiply(fore),weight);
  nodes[13].quaternion.slerp(q.copy(fore).invert().multiply(palm),weight);
  for(const {node,right,f,j} of fingers)if(right){
    // Preserve the thumb's rest opposition. Fan the four fingertips just a little.
    const spread=j===0&&f<4?(.95-f)*.042:0;
    node.quaternion.slerp(q.setFromAxisAngle(y.set(0,1,0),spread),weight);
  }
}

export function greeting(sk) {
  const {h,pp,nodes,fingers}=sk;
  if(h.inspectPose||h.carryHands||h.atk)return;
  if(h.gest){
    if(h.gest.m.id==='wave')waveArm(nodes,fingers,h.gest.c.t,h.gest.w);
    return;
  }
  if(h.anim==='wave'||pp?.greet>=0){
    const t=h.anim==='wave'?sk.t:pp.greet;
    waveArm(nodes,fingers,t,ease(t/.38)*ease((1.8-t)/.42));
  }else if(pp?.lastEmo==='wave'&&pp.ew>.001){
    waveArm(nodes,fingers,pp.et,pp.ew);
  }
}
