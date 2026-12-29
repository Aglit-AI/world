// Youth Park, between Moranbong Station and the Taedong. OFM 14/13915/6259
// lawns 12741803422–452 and surrounding wood. Paths derived from the gaps
// between the lawns and overhead views. Paving, crowns and edging estimated.
import {theatrePlanting} from './theatrePlanting.js';
export const anchor=[414,52.8];
const a=.214,c=Math.cos(a),s=Math.sin(a),tau=2*Math.PI;
const at=(u,v)=>[414+c*u-s*v,52.8+s*u+c*v];
const radial=(r,t)=>at(r*Math.cos(t),r*Math.sin(t));
const paths=[
  [at(-55,0),at(-7.7,0),10],
  [at(8.9,0),at(25.5,0),4.6],
  [at(0,-81),at(0,-8.9),4.8],
  [at(0,8.9),at(0,55),4.8],
  [at(0,54),[397,121],5],
  [[394,119],[409,127],5],
  [[409,127],[401,184],4.2],
  [[401,184],[422,186],3.2],
  [[401,184],[379,179],3.2],
  [[403.7,164],[424,145],3.1]
];
export const probes=[anchor,...paths.map(p=>p[0]),[441,80],[375,181],[414,158]];
export const covers=()=>false;
export function hardscape(x,z){
  if(x<354||x>448||z< -32||z>190)return false;
  const d=(x-414)**2+(z-52.8)**2;
  if(d<105||d>553&&d<890)return true;
  for(const [[u,v],[e,n],width] of paths){
    const dx=e-u,dz=n-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)));
    if((x-u-dx*t)**2+(z-v-dz*t)**2<(width*.5+.72)**2)return true;
  }
  return false;
}
const trunks=[[438,126],[396,173],[410,-11],[431,103],[436,148],[442,80],[434,84],[361,154],[432,178],[440,98],[380,87],[432,94],[374,-18],[416,93],[385,72],[362,177],[372,186],[386,99],[365,109],[378,151],[379,137],[369,175],[432,164],[406,-17],[367,149],[437,5],[416,-15],[392,83],[442,114],[370,165],[437,139],[450,50],[367,131],[419,166],[359,57],[424,101],[438,31],[443,-1],[434,120],[368,10],[449,16],[425,118],[367,23],[378,112],[430,8],[376,-26],[373,89],[433,190],[416,105],[370,3],[365,89],[425,83],[363,32],[398,89],[390,19],[390,167],[378,69],[443,69],[373,142],[398,-3],[363,143],[445,92],[363,118],[385,81],[434,155],[383,21],[395,98],[371,116],[395,193],[364,169],[385,193],[375,159],[448,75],[438,108],[375,130],[388,91],[421,158],[446,32],[377,96],[442,38],[424,92],[371,82],[392,-9],[442,19],[373,75],[361,162],[386,13],[427,18],[377,170],[426,109],[403,-9],[435,171],[432,113],[370,193],[419,112],[396,4],[430,127],[416,-7]];
export function garden(T,ground,coarse=false){
  const root=new T.Group(),pos=[],tints=[],indices=[],color=new T.Color();
  root.name='Youth Park · circular garden';
  function line(sample,rows,cols,y,tone){
    let start=pos.length/3;
    for(let i=0;i<=rows;i++){
      for(let j=0;j<=cols;j++){
        const f=j/cols,t=i/rows,[x,z]=sample(t,f);
        pos.push(x,ground(x,z)+y,z);
        color.setHex(tone).multiplyScalar(.976+.024*Math.cos(i*.64+j*.7));
        tints.push(color.r,color.g,color.b);
        const k=start+i*(cols+1)+j;
        if(i&&j)indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);
      }
    }
  }
  // Spokes meet both rings. Each granite band follows the actual
  // terrain, including when the stream replaces the initial grade.
  function arc(r,w,h,tone,gaps){
    for(let k=0;k<4;k++){
      const da=gaps?Math.asin((k===2?5.1:2.5)/r):0;
      const db=gaps?Math.asin((k===1?5.1:2.5)/r):0;
      const angle=k*Math.PI/2+da,len=Math.PI/2-da-db;
      line((t,f)=>radial(r+w*f,angle+len*t),Math.ceil(r*len/.89),Math.ceil(w),h,tone);
    }
  }
  const granite=0xc4bdaa,edge=0xe0dbcc;
  for(const [r,w] of [[5,4.52],[24.15,4.7]]){
    arc(r,w,.068,granite,false);
    arc(r-.16,.22,.104,edge,r>6);
    arc(r+w-.08,.21,.107,edge,true);
    arc(r+.36,.09,.083,0xa9a18d,r>6);
  }
  for(const [[x,z],[e,n],width] of paths){
    const dx=e-x,dz=n-z,d=Math.hypot(dx,dz);
    function strip(offset,w,h,tone,start,end){
      line((t,f)=>{
        const u=start+(end-start)*t,v=offset+w*f;
        return [x+dx*u-dz*v/d,z+dz*u+dx*v/d];
      },Math.ceil(d*(end-start)),Math.ceil(w),h,tone);
    }
    strip(-width/2,width,.079,granite,0,1);
    for(const side of [-1,1]){
      const start=x>404&&x<425&&z>35&&z<70?1.3/d:0;
      for(let i=0;i<Math.ceil(d);i++){
        const t=(i+.5)/Math.ceil(d),r=Math.hypot(x+dx*t-414,z+dz*t-52.8);
        if(r<9.4||r>23.65&&r<29.2||t<start)continue;
        strip(side*width/2-.095,.19,.105,edge,i/Math.ceil(d),(i+1)/Math.ceil(d));
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const pavement=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1}));
  pavement.receiveShadow=true;root.add(pavement);
  theatrePlanting(T,root,coarse,(tree,bush,rand)=>{
    tree(413.45,ground(413.45,52.1)-.15,52.1,7.7,true);
    for(let i=0;i<20;i++){
      const [x,z]=radial(3.92,i*tau/20);
      bush(x,ground(x,z),z,.62+.23*rand());
    }
    for(const [x,z] of trunks){
      if(hardscape(x,z))continue;
      tree(x,ground(x,z)-.14,z,6+rand()*8,rand()<.22);
      if(rand()<.59&&!hardscape(x+1,z+1))bush(x+1,ground(x+1,z+1),z+1,.8+rand()*.57);
    }
    for(const [u,v] of [[-14,-13],[-19,-8],[15,11],[18,7],[-8,16]]){
      const [x,z]=at(u,v);
      tree(x,ground(x,z)-.17,z,6.3+rand()*3.5,u===-14);
    }
  });
  return root;
}
export function mapGarden(ctx,x,z){
  ctx.save();ctx.translate(x,z);ctx.strokeStyle='#ece0bf';
  for(const [r,w] of [[7.25,4.52],[26.5,4.7]]){
    ctx.beginPath();ctx.lineWidth=w;ctx.arc(...anchor,r,0,tau);ctx.stroke();
  }
  for(const [p,q,width] of paths){
    ctx.beginPath();ctx.lineWidth=width;ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();
  }
  ctx.restore();
}
