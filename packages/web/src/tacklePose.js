// One clock for the shoulder drive, impact, pin and recovery.
export const tackleDuration=2.05;
function ease(t,a,b){
  const x=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return x*x*(3-2*x);
}
// Seconds, pelvis pitch, hip height, travel, spine, twist, chin,
// left reach, elbow, right reach, elbow, left thigh, knee, right thigh, knee.
// Right leg drives off the ground, left knee takes the landing.
const captor=[
 [0,    0,.75,0,    0,0,0,     .1,.25,.1,.25,  0,0,0,0],
 [.16,.18,.61,-.11,.38,-.32,-.44, .8,.85,.52,.68, .94,1.35,.04,.7],
 [.31,.49,.57,.09,.32,-.25,-.44, 1.68,.6,1.54,.75, 1.27,1.43,.12,.25],
 [.48,.84,.55,.36,.33,.14,-.53, 1.13,1.15,1.23,1, 1.31,1.58,.28,.42],
 [.67,1.18,.42,.64,.38,.23,-.58, .56,1.04,.85,.76, .91,1.51,.05,.78],
 [.79,1.11,.49,.63,.31,.16,-.69, .42,1.12,.72,.8, .97,1.42,.12,.64],
 [1.1,1.08,.47,.59,.35,.06,-.58, .56,.93,.67,.87, .98,1.55,.25,.51],
 [1.32,.94,.46,.48,.34,-.17,-.55, .99,.42,.47,.86, 1.21,1.78,.35,.71],
 [1.52,.53,.42,.24,.43,-.24,-.48, 1.1,.32,.51,.7, 1.78,1.62,.41,1.56],
 [1.72,.25,.54,.08,.35,.13,-.28, .63,.6,.12,.56, 1.27,1.43,.26,1.22],
 [1.98,0,.75,0,0,0,0, .1,.25,.1,.25, 0,0,0,0]
];
const runner=[
 [0,0,.75,0,0,0,0, .1,.25,.1,.25, 0,0,0,0],
 [.22,.06,.71,0,.06,.16,-.05, .58,.85,.3,.76, .35,.62,.04,.23],
 [.36,-.28,.62,.11,.47,-.22,.11, 1.1,.74,.89,1.15, .26,1.14,.22,.73],
 [.54,-.89,.48,.37,.33,-.35,.24, .57,.46,1.29,.67, .49,1.32,.09,.97],
 [.69,-1.53,.20,.56,.03,-.15,.25, .21,.36,.71,.88, .75,1.12,.24,.42],
 [.81,-1.44,.24,.61,.11,.09,.19, .56,.78,.92,.71, .92,1.3,.48,.8],
 [1.08,-1.56,.17,.68,.03,.1,.21, .26,.6,.48,.58, .62,1.1,.19,.32],
 [1.33,-1.46,.18,.69,.15,.26,.32, .31,.43,.15,.71, .7,1.36,.23,.46],
 [1.53,-1.04,.2,.65,.64,.36,.18, .3,.3,.91,.82, 1.02,1.93,.66,1.24],
 [1.72,-.37,.34,.32,.88,.12,.07, 1.34,.39,1.04,.54, 1.16,2.18,.49,1.84],
 [1.87,-.06,.58,.08,.61,-.09,-.32, 1.05,.5,.79,.52, .79,1.57,.31,1.26],
 [2.05,0,.75,0,0,0,0, .1,.25,.1,.25, 0,0,0,0]
];
// Shape-preserving cubic tangents keep weight moving between keys without
// overshooting joint limits at changes of direction.
function sample(m,keys){
  const t=m.time;
  const pose=keys===captor?(m.drive??=[]):(m.fall??=[]);
  if(pose[0]===t)return pose;
  let i=0;
  while(i<keys.length-2&&t>keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],prev=keys[i-1],next=keys[i+2];
  const dt=b[0]-a[0],u=Math.max(0,Math.min(1,(t-a[0])/dt));
  pose[0]=t;
  for(let j=1;j<a.length;j++){
    const d=b[j]-a[j];
    const left=prev&&d*(a[j]-prev[j])>0?(b[j]-prev[j])*dt/(b[0]-prev[0]):0;
    const right=next&&d*(next[j]-b[j])>0?(next[j]-a[j])*dt/(next[0]-a[0]):0;
    pose[j]=a[j]+d*u*u*(3-2*u)+u*(1-u)*((1-u)*left-u*right);
  }
  return pose;
}
export function fallPose(m,scale=1){
  const [,pitch,height,travel]=sample(m,runner);
  const roll=.12*Math.sin(m.time*9)*ease(m.time,.23,.52)*(1-ease(m.time,1.3,1.75));
  return {pitch,roll,lift:scale*(height-.75*Math.cos(pitch)),shift:scale*(travel+.75*Math.sin(pitch))};
}
export function drivePose(m,n,h){
  const [,pitch,height,travel]=sample(m,captor);
  const k=h.k||1,yaw=m.yaw;
  const weight=ease(m.time,.1,.5)*(1-ease(m.time,1.35,1.93));
  const drive=.28*ease(m.time,.16,.34)+.53*ease(m.time,.32,.6);
  const reach=k*(travel-.75*Math.sin(pitch))+(m.gap-.96)*weight+drive*(1-ease(m.time,1.23,1.85));
  const side=.14*weight;
  h.root.position.set(n.x+Math.sin(yaw)*reach+Math.cos(yaw)*side,n.y+k*(height-.75*Math.cos(pitch)),n.z+Math.cos(yaw)*reach-Math.sin(yaw)*side);
  h.root.rotation.set(pitch,yaw,.09*weight,'YXZ');
}
export function tackleJoints(m,p,driving){
  const [,,,,spine,twist,chin,l,le,r,re,lt,lk,rt,rk]=sample(m,driving?captor:runner);
  const w=ease(m.time,0,.12)*(1-ease(m.time,1.89,2.05));
  const wrap=driving?ease(m.time,.21,.42)*(1-ease(m.time,1.1,1.45)):0;
  const spread=driving ? .24+.28*ease(m.time,.07,.22)-.35*wrap:.32+.37*ease(m.time,.25,.54);
  // Same joint order as applyPose, through the right knee.
  const target=[0,0,0,0,spine,twist,-twist*.38,chin,-twist*.6,0,
    l+.61*wrap,wrap*.36,spread,le,r+.52*wrap,wrap*.34,spread*.82,re,lt,.22,lk,rt,.16,rk];
  for(let i=0;i<target.length;i++)p[i]+=(target[i]-p[i])*w;
  p[31]*=1-w;
}
export function frameTackle(m,yaw,pitch,dist,y,aspect){
  const t=m.time,k=ease(t,0,.42)*(1-ease(t,1.59,tackleDuration));
  const side=m.side??=Math.sin(yaw-m.yaw)<0?-1:1;
  const delta=m.yaw+side*1.44-yaw;
  return {yaw:yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*k,
    pitch:pitch+(.39-pitch)*k,dist:dist+(Math.max(3.3,3.05/aspect)-dist)*k,
    y:y+(.88-.32*ease(t,.25,.65)*(1-ease(t,1.45,1.9))-y)*k};
}
