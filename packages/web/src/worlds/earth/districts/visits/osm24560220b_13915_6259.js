// South walk, Mansu Hill. OFM 14/13915/6259 includes several disjoint
// footprints under 24560220. Only the 12.3 by 5.6 m rectangle here.
// Roof and paved frontage from overhead imagery. Uses and fit-out inferred.
import {doorLeaf} from '../../../../mechanics/climb/solids.js';
export const anchor=[56.81,144.76];
const yaw=1.381,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(x,z)=>[anchor[0]+x*c+z*s,anchor[1]-x*s+z*c];
function local(e,n){
  const x=e-anchor[0],z=n-anchor[1];
  return [c*x-s*z,s*x+c*z];
}
export function covers(e,n){
  const [x,z]=local(e,n);
  return Math.abs(x)<6.5&&Math.abs(z)<3.15;
}
export function hardscape(e,n){
  if(e<49||e>69||n<135||n>155)return false;
  const [x,z]=local(e,n);
  return Math.abs(x)<7.5&&z> -4&&z<8.7;
}
export const probes=[anchor,at(0,8)];
export function build(T){
  const publicEntrances=[];
  function threshold(u,v,angle){
    const [x,z]=at(u,v);
    publicEntrances.push({x,z,normal:yaw+angle});
  }
  const root=new T.Group(),blocks=[],parts=[],glass=[],leaves=[],furniture=[];
  root.name='Mansu Hill · south walk';root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const lime=0xe4decf,stone=0xb5ab99,frame=0x405558,wood=0x965f3b,oak=0xc49057,metal=0x737d79;
  function piece(x,y,z,w,h,d,col,clear=false){(clear?glass:parts).push([x,y,z,w,h,d,col])}
  function solid(x,z,w,d,lo,hi,col){
    piece(x,(lo+hi)/2,z,w,hi-lo,d,col);
    blocks.push([...at(x,z),w,d,yaw,lo,hi]);
  }
  // All contacts share the same floor plane, including the veranda.
  solid(0,0,12.3,5.64,-1,.18,stone);
  solid(0,4.07,13.3,2.5,-.78,.18,0xd0c8b5);
  solid(0,6.83,13.3,3.02,-.76,.12,0xc0b8a6);
  for(let i=-6;i<=6;i++)piece(i,.183,4.07,.012,.006,2.5,stone);
  for(let i=-6;i<=6;i++)piece(i,.123,6.83,.012,.006,3,0x938f87);
  for(let j=0;j<4;j++)piece(0,.124,5.4+j*.81,13.29,.006,.013,0x938f87);
  for(const x of [-6.06,6.06])solid(x,0,.18,5.64,.18,3.74,lime);
  solid(0,-2.73,11.94,.18,.18,3.74,lime);
  for(const side of [-1,1]){
    const x=side*3.6;
    solid(x,2.73,4.8,.18,.18,1.03,lime);
    solid(x,2.73,4.8,.18,3.01,3.74,lime);
    for(const j of [-1,1])solid(x+j*2.14,2.73,.52,.18,1.03,3.01,lime);
    blocks.push([...at(x,2.73),3.76,.045,yaw,1.03,3.01]);
    piece(x,2.02,2.73,3.76,1.98,.045,0x81a5ac,true);
    for(let i=-3;i<=3;i++)piece(x+i*.627,2.02,2.73,.055,1.98,.105,frame);
    for(const y of [1.03,2.47,3.01])piece(x,y,2.73,3.81,.068,.12,frame);
    piece(x,1,2.79,3.95,.09,.36,stone);
    for(const dx of [-2.1,2.1])piece(x+dx,1.97,2.845,.22,3.54,.085,stone);
    for(const z of [-1.74,1.74])solid(side*2.62,z,.15,1.86,.18,3.74,lime);
    solid(side*2.62,0,.15,1.62,2.68,3.74,lime);
    for(const z of [-.84,.84])piece(side*2.62,1.43,z,.2,2.5,.075,wood);
    piece(side*2.62,2.68,0,.2,.1,1.76,wood);
    piece(4.16*side,3.58,0,1.25,.08,.37,0xfff4cd);
    solid(side*6.34,4,.2,.2,.18,3.36,stone);
  }
  solid(0,2.73,2.4,.18,2.94,3.74,lime);
  solid(0,.05,12.72,6,3.74,4.03,0xe8e3d9);
  piece(0,4.05,0,12.46, .065,5.76,0x526568);
  for(let i=-9;i<=9;i++)piece(i*.65,4.1,0,.025,.045,5.73,0x75827f);
  for(const z of [-2.95,2.95])piece(0,4.12,z,12.73,.19,.12,lime);
  for(const x of [-6.3,6.3])piece(x,4.12,0,.12,.19,5.8,lime);
  solid(0,3.93,13.18,2.48,3.36,3.56,lime);
  piece(0,3.32,5.1,13.18,.095,.11,frame);
  for(let i=-5;i<=5;i++)piece(i*1.16,3.29,3.95,.069,.13,2.19,stone);
  function item(x,z,w,d,h,col){
    furniture.push([x,z,w,d]);solid(x,z,w,d,.18,.18+h,col);
  }
  // Timber seats, desk and filing drawers, open supply shelving.
  item(0,-2.15,3.95,.59,.43,wood);
  for(let j=0;j<4;j++)piece(0,.7+j*.115,-2.4,3.96,.089,.085,oak);
  for(let j=-3;j<=3;j++)piece(j*.58,.4,-1.85,.07,.42,.07,frame);
  item(4.27,-1.51,2.03,.78,.75,wood);
  piece(4.27,.948,-1.51,2.1,.065,.82,oak);
  item(4.35,-2.24,.54,.53,.43,frame);
  piece(4.35,.85,-2.49,.53,.51,.08,frame);
  item(5.6,1.4,.61,1.45,1.29,metal);
  for(let i=0;i<4;i++)piece(5.27,.4+i*.29,1.4,.07,.045,.51,frame);
  for(const x of [3.8,4.26])piece(x,1,-1.47,.34,.045,.44,lime);
  furniture.push([-4.33,-2.17,2.95,.62]);
  blocks.push([...at(-4.33,-2.17),2.95,.62,yaw,.18,2.27]);
  piece(-4.33,.245,-2.17,2.95,.13,.62,metal);
  for(const x of [-5.73,-2.93])piece(x,1.22,-2.17,.065,2.1,.62,metal);
  for(let j=0;j<4;j++){
    piece(-4.33,.76+j*.49,-2.17,2.9,.06,.6,metal);
    for(let k=0;k<3;k++)piece(-5.22+k*.91,.54+j*.49,-2.18,.77,.34,.48,[oak,stone,frame][(j+k)%3]);
  }
  item(-5.56,1.22,.68,1.64,1.22,wood);
  for(const [list,alpha] of [[parts,1],[glass,.34]]){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({
      transparent:alpha<1,opacity:alpha,depthWrite:alpha===1}),list.length);
    list.forEach(([x,y,z,w,h,d,tint],i)=>{
      mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
      mesh.setColorAt(i,new T.Color(tint));
    });
    mesh.castShadow=alpha===1;mesh.receiveShadow=true;root.add(mesh);
  }
  for(const side of [-1,1]){
    const panel=new T.Group();
    function bar(x,y,w,h,color,opacity=1){
      const m=new T.Mesh(new T.BoxGeometry(w,h,.09),new T.MeshLambertMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1}));
      m.position.set(x,y,0);panel.add(m);
    }
    bar(0,1.56,1.09,2.64,0x75999e,.35);
    for(const x of [-.57,.57])bar(x,1.56,.06,2.76,frame);
    for(const y of [.24,1.12,2.89])bar(0,y,1.2,.1,frame);
    panel.position.set(side*.6,0,2.91);root.add(panel);leaves.push({panel,side});
  }
  let open=0,last=0;
  function move(){
    for(const leaf of leaves){
      const x=leaf.side*(.6+1.23*open);
      leaf.panel.position.x=x;leaf.shift?.(0,x);
    }
  }
  function connect(store,e,n,y){
    const [x,z]=at(0,2.91);
    for(const leaf of leaves)leaf.shift=doorLeaf(store,e+x,y+.18,n+z,yaw+Math.PI/2);
    move();
  }
  function follow(e,n){
    const [x,z]=local(e,n),now=performance.now(),dt=Math.min(.12,(now-last)/1000);
    last=now;
    const near=Math.abs(x)<2.7&&Math.abs(z-2.91)<3.25;
    const next=near?Math.min(1,open+dt*3.6):Math.max(0,open-dt*1.65);
    if(next!==open){open=next;move()}
  }
  const rooms=[
    {name:'Rest area',x:-2.62,z:-2.73,w:5.24,d:5.46,kind:'room'},
    {name:'Staff office',x:2.62,z:-2.73,w:3.44,d:5.46,kind:'room'},
    {name:'Supply room',x:-6.06,z:-2.73,w:3.44,d:5.46,kind:'room'}
  ];
  const plans=[{id:'1',building:'osm24560220b_13915_6259',revision:1,y:.18,floorLabel:'Ground floor',
    trainingEligible:false,confidence:'inferred',rooms,furniture,doors:[[0,2.73,2.4,0],[-2.62,0,0,1.62],[2.62,0,0,1.62]],
    features:[{id:'walk',kind:'exit',name:'South walk',x:0,z:2.73,outdoors:true,to:[]}]}];
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    if(Math.abs(x)>6.06||Math.abs(z)>2.75||h<root.position.y-.3||h>root.position.y+3.74)return;
    return {name:'Mansu Hill · south walk',plans,id:'1',x,z,planAngle:-yaw,
      room:rooms[x< -2.62?2:x>2.62?1:0].name,orientation:'South walk entrance below',obstacles:[]};
  }
  threshold(0,2.73,0);
  return {root,blocks,publicEntrances,connect,follow,mapAt,rings:[[[-6.15,-2.82],[6.15,-2.82],[6.15,2.82],[-6.15,2.82]].map(p=>at(...p))]};
}
