import {surface} from '../../../../../buildings/architecture/masonry.js';

// Stanford 01-500. Match paired Quad sash and upper lights in Siegel's
// History Corner (2019) and Margaret Jacks (2023) studies. The rectangular
// and round-headed openings both consume the full wall on this edge.
// https://web.stanford.edu/~siegelr/stanford/quad.html
// https://orsl.stanford.edu/sites/g/files/sbiybj15891/files/media/file/memchuself-guidedtourfy23.docx.pdf
const sandstone='#e4b881',cream='#f5d9ab',bronze='#573b31';
const jewels=['#497999','#e6b564','#863b33','#517f79','#815173','#dfbd83'];

// Synchronous, fixed-size geometry batches. A freshly streamed block is
// renderable immediately, including a capture taken in the same JS turn.
const batches=new WeakMap();
function batch(T,parent,stained,vertices){
  let groups=batches.get(parent);
  if(!groups)batches.set(parent,groups=new Map());
  const live=groups.get(stained);
  // Leave enough room for a whole lancet in each buffer.
  const capacity=6144;
  if(live&&live.count()+vertices<=capacity)return live;
  const geo=new T.BufferGeometry();
  const mat=new T.MeshStandardMaterial({vertexColors:true,transparent:true,
    opacity:stained?.76:.29,roughness:stained?.35:.19,depthWrite:false,
    side:T.DoubleSide,emissive:stained?0x21160e:0x030608});
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(geo,mat);
  mesh.name=stained?'Memorial Church · leaded glazing':'Main Quad · sash glazing';
  mesh.userData.glass=true;mesh.userData.lightSource=false;
  mesh.userData.components=[];
  geo.addEventListener('dispose',()=>mat.dispose());
  const attr=()=>new T.BufferAttribute(new Float32Array(capacity*3),3);
  const pos=attr(),colors=attr(),normals=attr(),tint=new T.Color();
  geo.setAttribute('position',pos);geo.setAttribute('color',colors);geo.setAttribute('normal',normals);
  geo.boundingBox=new T.Box3();geo.boundingSphere=new T.Sphere();
  geo.setDrawRange(0,0);
  parent.add(mesh);
  let count=0;
  const origin=new T.Vector3(),point=new T.Vector3(),normal=new T.Vector3();
  const out={
    count(){return count},
    triangle(a,b,c,color){
      tint.set(color);
      normal.fromArray(b).sub(origin.fromArray(a));
      normal.cross(point.fromArray(c).sub(origin)).normalize();
      for(const pt of [a,b,c]){
        pos.setXYZ(count,...pt);colors.setXYZ(count,tint.r,tint.g,tint.b);
        normals.setXYZ(count,normal.x,normal.y,normal.z);
        geo.boundingBox.expandByPoint(point.fromArray(pt));count++;
      }
    },
    register(id,start){
      mesh.userData.components.push({id,start,count:count-start,glass:true,lightSource:false});
      geo.setDrawRange(0,count);
      geo.boundingBox.getBoundingSphere(geo.boundingSphere);
      pos.needsUpdate=colors.needsUpdate=normals.needsUpdate=true;
    }
  };
  groups.set(stained,out);
  return out;
}

// Three apse lights, as viewed from the crossing (Ron Henggeler, 2024).
// https://www.ronhenggeler.com/Newsletters/2024/2.6/2.6.2024/7.jpg
// Original small panes form the red/amber border, sky, cross and rays.
// The story panels are interpretations, not measured cartoons.
function lancetTone(scene,j,k){
  const x=k-6,h=j-1,d=Math.abs(x),u=(j*3+k*7)%5;
  if(!j||j===20||!k||k===12)return ['#e6b458','#9b283a','#3079ae','#de733c','#faf2ca'][u];
  if(j===1)return '#fff1cb';
  const ivory='#fff4d9',amber='#e8ac47',blue='#315996';
  if(scene==='cross'){
    if(h===15&&d<5||x===0&&h>4)return '#653a23';
    if(h===13&&d<2)return amber;
    if(h===14&&d<5||d===1&&h<13&&h>=7)return ivory;
  }else if(scene==='star'){
    if(h===15&&d<4||x===0&&h>11||d===1&&Math.abs(h-15)===1)return ivory;
    if(h>=6&&h<=8&&d<4)return h===8?ivory:amber;
  }else if(scene==='rays'){
    if(h===14&&d<=4||h>9&&h<17&&d<2)return ivory;
    if(h>8&&(d+h)%4===0)return amber;
  }else if(h>6&&d+Math.abs(h-12)===4)return amber;
  if(h<7||h<10&&d>2){
    if(h===6&&d===3||h===9&&d===4)return '#ffd792';
    if(h<4)return ['#387471','#829663','#c48647','#467069','#805238'][u];
    return x>0?['#8e243c','#b54637','#f5c375'][u%3]:[blue,'#578dc0','#e7eff3'][u%3];
  }
  if(h>15||h===8)return [ivory,'#a4cae2','#e5d2bc','#92bed3','#e8c575'][u];
  return [blue,'#3b79ad','#43689b','#5397a4','#6589b9'][u];
}

function elevation(kit,lights,stained,upper=false){
  if(!lights.length)return false;
  const {T,parent,base,top,x,z,u,v,l,quad,i}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const front=.025,rear=-.39,plane=-.15;
  function stone(a,b,y,h){
    if(b-a>.001&&h>y)band((a+b)/2,(y+h)/2,(front+rear)/2,b-a,h-y,front-rear,sandstone);
  }
  const frame=(a,y,w,h,color=bronze)=>band(a,y,plane,w,h,.113,color,'windowFrame');
  const foot=upper?base:base-9;
  let cursor=0;
  for(const [index,light] of lights.entries()){
    const picture=stained&&!upper;
    const panes=batch(T,parent,stained,picture?36+13*21*6:252);
    const {a,r,low,high,timber}=light,start=panes.count();
    const left=a-r,right=a+r;
    stone(cursor,left,foot,top);
    stone(left,right,foot,timber?base-.24:low);
    cursor=right;
    if(timber){
      // Keep the existing non-public timber panels closed. Transom above.
      const y=base+2.58;
      if(light.ten){
        band(a,(base+y)/2-.12,plane,2*r,2.82,.14,'#432f28','windowFrame');
        for(const h of [.66,1.86]){
          band(a,base+h,plane+.081,2*r-.19,1.04,.044,'#614239','windowFrame');
          band(a,base+h,plane+.107,2*r-.28,.95,.024,'#51362f','windowFrame');
        }
        band(a+r-.145,base+1.07,plane+.144,.064,.27,.11,'#b48f5a','windowFrame');
      }else for(const side of [-1,1]){
        const m=a+side*r/2;
        band(m,(base+y)/2-.12,plane,r,2.82,.14,'#55352a','windowFrame');
        for(const h of [.64,1.85])band(m,base+h,plane+.083,r-.17,1.03,.045,'#704934','windowFrame');
        band(a+side*.12,base+1.06,plane+.15,.044,.31,.06,'#c5995b','windowFrame');
      }
    }
    const spring=stained?high-r:high;
    if(!stained)stone(left,right,high,top);
    else{
      const arc=(j,d,w=0)=>p(a+(r+w)*Math.cos(j*Math.PI/12),spring+(r+w)*Math.sin(j*Math.PI/12),d);
      const crown=([x,,z])=>[x,top,z];
      for(let j=0;j<12;j++){
        const A=arc(j,front),B=arc(j+1,front),C=arc(j+1,rear),D=arc(j,rear);
        quad(A,B,crown(B),crown(A),sandstone);
        quad(C,D,crown(D),crown(C),sandstone);
        quad(A,D,C,B,'#85583a');
        quad(arc(j,.055),arc(j+1,.055),arc(j+1,.055,.16),arc(j,.055,.16),j%3?cream:'#cc9b71');
        panes.triangle(p(a,spring,plane),arc(j,plane),arc(j+1,plane),jewels[(j+index)%6]);
      }
    }
    const rows=light.ten?(timber?1:2):picture?21:stained?6:timber?1:3,cols=light.ten?1:picture?13:stained?3:2;
    for(let j=0;j<rows;j++){
      const split=light.ten&&!timber;
      const y=split?(j?base+2.80:low):low+(spring-low)*j/rows;
      const h=split?(j?spring:base+2.58):low+(spring-low)*(j+1)/rows;
      for(let k=0;k<cols;k++){
        const a0=left+2*r*k/cols,a1=left+2*r*(k+1)/cols;
        const A=p(a0,y,plane),B=p(a1,y,plane),C=p(a1,h,plane),D=p(a0,h,plane);
        if(picture){
          const tone=lancetTone(light.scene,j,k);
          panes.triangle(A,B,C,tone);panes.triangle(A,C,D,tone);
        }else if(stained){
          const O=p((a0+a1)/2,(y+h)/2,plane);
          const tone=(j+k+index)%6;
          panes.triangle(A,B,O,jewels[tone]);panes.triangle(B,C,O,jewels[(tone+1)%6]);
          panes.triangle(C,D,O,jewels[tone]);panes.triangle(D,A,O,jewels[(tone+2)%6]);
        }else{
          panes.triangle(A,B,C,'#88aabd');panes.triangle(A,C,D,'#88aabd');
        }
      }
      if(!picture||j%5===0)frame(a,h,2*r,stained?.037:.075);
    }
    for(let k=0;k<=cols;k++){
      if(picture&&k!==0&&k!==cols)continue;
      const stile=left+2*r*k/cols;
      if(light.ten&&!timber){
        frame(stile,(low+base+2.58)/2,.081,base+2.58-low);
        frame(stile,(base+2.80+spring)/2,.081,spring-base-2.80);
      }else frame(stile,(low+spring)/2,stained?.045:.081,spring-low);
    }
    frame(a,low,2*r,.08);
    if(light.ten){
      stone(left,right,base+2.58,base+2.80);
      if(!timber)frame(a,base+2.80,2*r,.08);
    }
    if(!(light.ten&&timber))band(a,low-.072,.038,2*r+.28,.14,.29,cream,'windowFrame');
    for(const side of [-1,1])band(a+side*(r+.074),(low+spring)/2,.061,.148,spring-low,.16,
      stained?cream:'#c99967','windowFrame');
    const site=light.ten?'stanford-01-010':stained?'stanford-memorial-north/'+(upper?'upper':'f1'):'stanford-main-quad';
    panes.register(site+'/glazing/'+i+'/'+index,start);
  }
  stone(cursor,l,foot,top);
  band(l/2,top-.29,.12,l,.24,.4,cream);
  return true;
}

export function sideClerestory(kit){
  const {l,top}=kit;
  if(l<2.9)return false;
  const n=Math.max(1,Math.floor(l/4));
  return elevation(kit,Array.from({length:n},(_,j)=>({
    a:(j+.5)*l/n,r:.71,low:top-5.7,high:top-1.99
  })),true,true);
}

export function quadElevation(b,kit){
  const {door,courtRange}=b.campusArt;
  const {i,x,z,u,v,l,base,top,quad}=kit;
  const inner=courtRange&&i>=courtRange[0]&&i<=courtRange[1];
  if(inner){
    // Building 10, looking north from the Inner Quad. East to west.
    // https://campus-map.stanford.edu/images_repo/bldg/01-010/01-010-1.jpg
    // Stations fitted between the corner and the west passage reveal.
    // Neither closed office panel is registered as a walkable entrance.
    if(i===b.campusArt.tenEdge&&l>20&&l<25){
      const lights=[3,4.42,5.84,8.02,10.46,12.87,15.34,17.55,18.97,20.39]
        .map((s,j)=>{
          const timber=j===3||j===6;
          return {a:s*l/22.7,r:(timber?.66:.54)*l/22.7,
            low:base+(timber?2.80:1.07),high:base+3.53,timber,ten:true};
        });
      return elevation(kit,lights,false);
    }
    // The merged court ring wraps the sanctuary. The six old flat
    // coloured blocks belong on these two jamb-to-jamb wall runs.
    const station=(a,d)=>(d-door.z)*door.dx-(a-door.x)*door.dz;
    const offset=(a,d)=>(a-door.x)*door.dx+(d-door.z)*door.dz;
    const a=station(x,z),end=station(u,v);
    const near=(x,y)=>Math.abs(x-y)<.02;
    if(near(Math.abs(offset(x,z)),10.8)&&near(l,22)&&near(Math.min(a,end),2)){
      return elevation(kit,[10.5,15.5,20.5].map(d=>({
        a:Math.abs(d-a),r:1.28,low:base+1.79,high:base+6.45
      })).sort((p,q)=>p.a-q.a),true);
    }
    // Windows above the gallery seats. Glaze the same wall opening
    // rather than crossing the balcony floor with a tall pane.
    if(near(Math.abs(offset(x,z)),22)&&near(l,6.3)&&near(Math.min(a,end),34.7)){
      return elevation(kit,[1.15,3.15,5.15].map(t=>({
        a:t,r:.69,low:base+4.93,high:base+7.28
      })),true);
    }
    // The faceted apse is built from steps in the surveyed floor plan.
    // Register each light on its wall instead of floating in front of it.
    if(near(a,end)&&((near(a,57)&&near(l,6))||(near(a,55)&&near(l,2)))){
      const windows=near(l,6)?[1,3,5]:[1];
      return elevation(kit,windows.map(t=>{
        const east=offset(x,z)+(offset(u,v)-offset(x,z))*t/l;
        return {a:t,r:.76,low:base+3.19,high:base+6.75,
          scene:l<3?'border':east>1?'rays':east< -1?'star':'cross'};
      }),true);
    }
  }
  if(l<12||inner&&l<52)return false;
  const {p}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const n=Math.round(l/6.4),step=l/n,lights=[];
  for(let j=0;j<n;j++){
    const a=(j+.5)*step,[px,,pz]=p(a,0,0);
    if(Math.hypot(px-door.x,pz-door.z)<door.length/2+step*.32)continue;
    const timber=j%4===2;
    lights.push({a,r:1.095,low:base+(timber?2.58:1.07),high:base+3.37,timber});
  }
  if(!elevation(kit,lights,false))return false;
  if(!inner)quad(p(0,top-.78,.9),p(l,top-.78,.9),p(l,top,0),p(0,top,0),'#ba563c');
  return true;
}
