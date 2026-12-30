import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';

// Static study, metres east/up/south. The outdoor art registry owns the pin.
export function flemingCannon({id,x,z,work},ground,{parent},store,offset){
  if(!parent&&!store)return;
  const [width,depth]=work.inspectionFootprint;
  const points=[],normals=[],colors=[],parts=[];
  const V=(...p)=>new T.Vector3(...p);
  const red=0xb62923,oxblood=0x832428,edge=0xd93b1e,iron=0x38332f,
    hub=0x313534,rim=0x959595,spoke=0xa3a4a1;
  // One opaque batch. Retain component identity as vertex ranges.
  function add(key,g,color){
    const start=points.length/3,c=new T.Color(color);
    const {position:p,normal:n}=g.attributes;
    for(let i=0;i<(g.index?.count??p.count);i++){
      const j=g.index?g.index.getX(i):i;
      points.push(p.getX(j),p.getY(j),p.getZ(j));
      normals.push(n.getX(j),n.getY(j),n.getZ(j));
      const grain=1+.045*Math.sin(37*p.getX(j)+83*p.getZ(j)+19*p.getY(j));
      colors.push(c.r*grain,c.g*grain,c.b*grain);
    }
    parts.push({id:id+'/'+key,start,count:points.length/3-start,
      revision:1,scope:'outdoor',glass:false,lightSource:false});
    g.dispose();
  }
  function box(key,x,y,z,w,h,d,color){
    add(key,new T.BoxGeometry(w,h,d).translate(x,y,z),color);
  }
  function span(key,a,b,r,s,color,faces=12,rect=false){
    const v=V(...b).sub(V(...a)),l=v.length();
    const g=rect?new T.BoxGeometry(r,l,s):new T.CylinderGeometry(s,r,l,faces);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));
    add(key,g.translate(...a.map((u,i)=>(u+b[i])/2)),color);
  }
  // Shallow stone bed, registered to the highest of nine grade samples.
  const heights=[];
  for(const u of [-width/2,0,width/2])for(const v of [-depth/2,0,depth/2])
    heights.push(ground(x+u,z+v));
  const base=Math.max(...heights)+.018,bed=base-Math.min(...heights)+.03;
  function bounds(u,v,w,d,lo,hi){
    if(store)store.add(solid(offset.x+x+u,offset.z+z+v,w/2,d/2,0,
      offset.y+base+lo,offset.y+base+hi,'wall'));
  }
  box('joint',0,-bed/2-.005,0,width,bed-.01,depth,0x83796f);
  for(let i=0;i<6;i++)for(let j=0;j<3;j++)
    box('stone/'+i+'/'+j,(i-2.5)*width/6,-.012,(j-1)*depth/3,
      width/6-.007,.024,depth/3-.007,[0xa69990,0xab9e94,0xb0a499,0xa4978f][(i*3+j)%4]);
  bounds(0,0,width,depth,-bed,0);

  const X=.27,R=.67,Z=.59;
  span('axle',[X,R,-.74],[X,R,.74],.072,.072,hub);
  bounds(X,0,.15,1.48,R-.072,R+.072);
  for(const side of [-1,1]){
    const z=side*Z,k='wheel/'+side+'/';
    function ring(key,inner,outer,d,c){
      const g=new T.LatheGeometry([[inner,-d],[outer,-d],[outer,d],[inner,d],[inner,-d]]
        .map(([r,h])=>new T.Vector2(r,h)),48);
      add(k+key,g.rotateX(Math.PI/2).translate(X,R,z),c);
    }
    ring('felloe',R-.084,R-.016,.046,rim);
    ring('tire',R-.016,R,.05,0x555657);
    span(k+'hub',[X,R,z-.125],[X,R,z+.125],.128,.128,hub,20);
    span(k+'boss',[X,R,z+side*.12],[X,R,z+side*.17],.092,.07,iron,16);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,p=(r,t=0)=>[X+r*Math.cos(a),R+r*Math.sin(a),z+t*side];
      span(k+'spoke/'+i,p(.105),p(R-.072),.027,.018,spoke,8);
      if(i%2===0)span(k+'pin/'+i,p(R-.05,.045),p(R-.05,.054),.012,.012,hub,6);
    }
    bounds(X,z,2*R,.102,0,2*R);
    const t=.198*side;
    span(k+'trail',[-1.49,.108,t],[X,.78,t],.207,.098,red,4,true);
    span(k+'cheek',[-.25,.68,t],[.30,1.08,t],.25,.095,oxblood,4,true);
    span(k+'lip',[-1.42,.25,t],[.23,.89,t],.026,.104,edge,4,true);
    for(let i=0;i<6;i++){
      const a=-1.32+i*.26,h=.108+(a+1.49)*.672/1.76;
      span(k+'stud/'+i,[a,h,t],[a,h,t+side*.065],.022,.022,iron,8);
    }
  }
  box('shoe',-1.42,.065,0,.38,.13,.54,oxblood);
  box('heel',-1.42,.158,0,.32,.056,.52,red);
  span('post',[-1.34,.18,0],[-1.34,.46,0],.044,.036,red);
  span('postCap',[-1.34,.46,0],[-1.34,.49,0],.054,.054,edge);
  bounds(-1.42,0,.38,.54,0,.49);
  for(let i=0;i<6;i++)bounds(-1.34+.30*i,0,.30,.51,.11*i,.40+.135*i);
  span('pivot',[X,1.05,-.29],[X,1.05,.29],.11,.11,red,20);
  // Solid, closed display silhouette with a dark painted end.
  const axis=t=>[X+.82*t,1.05+.572*t,0];
  span('breech',axis(-.87),axis(-.36),.124,.154,0x514b47,24);
  span('tube',axis(-.36),axis(1.55),.154,.096,iron,24);
  span('band',axis(-.39),axis(-.33),.161,.161,hub,24);
  span('lip',axis(1.49),axis(1.58),.108,.112,0x484440,24);
  span('face',axis(1.58),axis(1.582),.082,.082,0x201f20,24);
  for(let i=0;i<10;i++){
    const [a,h]=axis(-.75+i*.246);
    bounds(a,0,.22,.31,h-.198,h+.198);
  }
  if(!parent)return;
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',points],['normal',normals],['color',colors]])
    geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.13});
  const mesh=new T.Mesh(geo,mat);
  mesh.name=work.name;
  mesh.userData.components=parts;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
