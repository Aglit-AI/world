import * as T from 'three';
import {batch,sculpt} from './campusWildlife.js';
import {wildlifeModel,wildlifeMotion} from './wildlifeModels.js';

// Midpoints, bearings and half lengths along surveyed pedestrian paths.
// These are fictional routes. No owner, home or real sighting data.
const walks=[
  ['Ellie','cat','#302d40',1,-171.3,-98.98,1.17,4],
  ['Charlie','dog','#e2b174',1.3,-150.23,-78.64,2.09,2.1],
  ['Blueberry','bird','#438dea',.78,-144.4,-90.12,1.36,4],
  ['Koda','cat','#9096a4',1.06,-169.9,-157.99,2.02,2.6],
  ['Luna','cat','#f2dfc7',.94,-125.5,-66.19,-1.29,2.1],
  ['Max','dog','#4c3841',1.2,-217.94,-113.05,1.35,2.1],
  ['Grace','dog','#b36b46',1.3,-78.35,-86.77,.28,4],
  ['Oliver','cat','#de8247',1,-43.01,-43.98,-2.35,2.42],
  ['Pancake','mustache','#955436',1.08,8.04,13.4,-2.85,2.93],
  ['Bella','dog','#f1dab3',1.16,-4.22,-14.74,.26,4],
  ['Milly','chihuahua','#d39966',.72,21.49,-66.83,-1.3,2.1],
  ['Coco','cat','#786054',.99,75.13,-83.21,.3,2.1],
  ['Journey','golden','#edac4f',1.54,102.46,11.65,-2.24,2.1],
  ['Momo','cat','#ed9862',1,-135.39,42.16,1.85,4],
  ['Daisy','dog','#967456',1.21,-186.7,22.5,3.14,2.1],
  ['Lychee','bird','#fffaf3',.73,-259.78,-23.59,-.29,2.1],
  ['Milo','cat','#c4ada4',1,-299.69,38.37,-2.9,2.1],
  ['Twixie','dog','#fffaf2',1.16,-344.51,103.84,1.84,4],
  ['Buddy','golden','#d69044',1.48,-255.17,176.14,-2.93,2.1],
  ['George','bulldog','#bd8152',1.22,-206.92,160.23,-1.32,2.1],
  ['Lucy','cat','#4c494c',.94,-138.56,142.75,-1.32,2.65],
  ['Bailey','dog','#cb8560',1.4,-50.14,151.56,-2.85,4]
];

function companion(kind,fur){
  const {tube,oval,finish}=sculpt();
  const cat=kind==='cat'||kind==='mustache',bull=kind==='bulldog',tiny=kind==='chihuahua';
  const ink='#251e2d',white='#fffaf1',cream='#f5dfc1',rose='#e99587';
  const width=bull?.154:cat?.092:.113, head=bull?.163:tiny?.135:.117;
  const chin=cat?.323:.337, nose=cat||bull?.366:.421;
  oval(0,fur,0,.228,0,width,bull?.14:.105,.247,12);
  oval(0,fur,0,.263,.148,width,.125,.106,10);
  if(kind==='golden')for(const side of [-1,0,1])
    tube(0,'#ffd88a',[[side*.063,.31,.19,.054],[side*.073,.224,.221,.043],[side*.087,.14,.199,0]]);
  oval(1,fur,0,chin,.238,head,.109,.119,12);
  for(const k of [-1,1]){
    if(cat||tiny){
      const spread=tiny?.174:.104;
      tube(1,fur,[[k*.068,.37,.22,.059,.04],[k*spread*.83,.435,.218,.036,.024],[k*spread,tiny?.54:.491,.215,0]],8);
      tube(1,rose,[[k*.072,.403,.252,.029,.008],[k*spread*.95,tiny?.514:.47,.232,0]],6);
    }else{
      oval(1,fur,k*head,.337,.207,.046,bull?.058:.106,.072,9);
      if(bull)oval(1,white,k*.068,.395,.314,.055,.027,.035);
    }
    const eye=k*head*.46;
    oval(1,cat?'#e5c16a':ink,eye,chin+.018,.338,.024,.027,.017,9);
    if(cat)oval(1,ink,eye,chin+.018,.35,.013,.023,.01);
    oval(1,white,eye-.005,chin+.028,.359,.006);
    oval(1,kind==='mustache'||bull?white:cat?fur:cream,k*(bull?.036:.024),chin-.029,nose-.024,
      bull?.052:.034,bull?.045:.026,cat?.028:.048);
    if(kind==='mustache')tube(1,white,[[k*.019,.295,.366,.015],[k*.057,.294,.358,.012],[k*.085,.307,.344,0]]);
    if(cat)for(const s of [-1,1])tube(1,'#e3d8c6',[[k*.04,.296,.351,.0017],[k*.157,.294+s*.021,.341,0]],4);
    for(const end of [-1,1]){
      const bone=k*end>0?2:3,x=k*width*.65,z=end*.144,r=bull?.049:cat?.027:.035;
      tube(bone,fur,[[x,.231,z,r*1.34],[x,.116,z-.019,r],[x,.025,z,r*.87]],8);
      oval(bone,bull?white:fur,x,.025,z+.012,r*1.09,.025,r*1.49);
    }
  }
  oval(1,cat?rose:ink,0,chin-.013,nose+(cat?.003:.018),cat?.014:.028,.015,.016);
  if(!cat)oval(1,rose,0,chin-.063,nose,.018,.026,.012);
  oval(0,cat?'#2faaa6':'#c6414e',0,.304,.162,width*1.04,.026,.104,10);
  oval(0,'#ffce51',0,.269,.266,.019,.022,.009);
  const r=kind==='golden'?.06:cat?.022:.032;
  tube(4,fur,[[0,.246,-.18,r],[0,.287,-.261,r],[0,.357,-.31,r*.94],
    [0,cat?.497:.389,bull?-.30:-.39,r*.75],[.018,cat?.532:.415,cat?-.34:bull?-.27:-.46,0]],8);
  return finish();
}

function stride(shader){
  shader.vertexShader='attribute float joint; attribute vec4 motion;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if(joint==2. || joint==3.){
      float side=joint==2.?1.:-1.;
      float foot=1.-smoothstep(.025,.214,position.y);
      transformed.z+=side*motion.x*.083*foot;
      transformed.y+=max(0.,side*motion.y)*.046*foot;
    }else if(joint==4.){
      transformed.x+=motion.z*max(0.,.24-position.z-.44);
    }else if(joint==1.){
      transformed.y-=motion.w*(position.z-.125);
    }
  `);
}
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function petGeometry(kind,fur) {
  return kind === 'bird' ? wildlifeModel({kind,paint:[fur,fur,'#f8f7ed',fur,'#ebb04a','#fffdfa',null]}) : companion(kind,fur);
}
export function campusPetGeometry(id) {
  const pet = walks.find(([name]) => 'campus_' + name.toLowerCase().replaceAll(' ','_') === id);
  return pet && petGeometry(pet[1],pet[2]);
}
export function campusPets(city,ground){
  const pose=new T.Object3D();
  const pets=walks.map(([name,kind,fur,size,x,z,yaw,reach],i)=>{
    const bird=kind==='bird';
    const make=()=>petGeometry(kind,fur);
    return {name,bird,size,x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw),reach,offset:i*4.71,
      model:batch(city,name,make,1,bird?wildlifeMotion:stride)};
  });
  return (x,z,time,home)=>{
    let nearest,best=121;
    for(const q of pets){
      const d2=(q.x-x)**2+(q.z-z)**2;
      if(!home||d2>32*32){if(q.active){q.model.flush();q.active=false}continue}
      const fade=ease((32-Math.sqrt(d2))/7),scale=q.size*fade;
      const span=2*q.reach/(q.bird?.74:q.size*.85),half=span+2.8;
      const t=time+q.offset,leg=t%half,turn=Math.floor(t/half)%2;
      const u=Math.min(1,leg/span),step=4*u*(1-u);
      const along=q.reach*(2*ease(u)-1)*(turn?-1:1);
      const a=q.x+q.dx*along,b=q.z+q.dz*along;
      const phase=along*(turn?-1:1)*(q.bird?17:19/q.size);
      const hop=Math.abs(Math.sin(phase))*step,look=Math.sin(t*2.7);
      const y=ground(a,b,true)+scale*(.005+hop*(q.bird?.11:.014));
      const yaw=q.yaw+Math.PI*(turn+ease((leg-span-1.6)/1.1));
      pose.position.set(a,y,b);pose.rotation.set(0,yaw,0);pose.scale.setScalar(scale);
      if(q.bird)q.model.show(pose,look*.39,hop,(1-step)*Math.max(0,look),0);
      else q.model.show(pose,Math.sin(phase)*step,Math.cos(phase)*step,.48*Math.sin(t*3.4),.38*(1-step)*Math.max(0,look));
      q.model.flush();q.active=true;
      const dist=(a-x)**2+(b-z)**2;
      if(dist<best){
        best=dist;nearest=q;q.labelX=a;q.labelZ=b;q.labelY=y+scale*(q.bird?.34:.56)+.09;
      }
    }
    return nearest;
  };
}
