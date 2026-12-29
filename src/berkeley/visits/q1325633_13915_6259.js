// Mansu Hill, Pyongyang. Static architectural study, local +Z down the approach.
// OSM 425992659, 425992663, 425992671/2, 355478071. Elevation details
// estimated from Commons DPRK - (40247907324).png. No photographic textures.
import * as T from 'three';
import {chollimaBronze} from './chollimaBronze.js';
import {buildDistrict} from './mansuDistrict.js';
import {mansuPaths} from './mansuPaths.js';
import {court,outline,terrace} from './chollimaCourt.js';
import {box} from '../../climb/solids.js';
const yaw=Math.atan2(.975,.222),c=Math.cos(yaw),s=Math.sin(yaw);
const world=([x,z])=>[c*x+s*z,c*z-s*x];
const museum=[[-132,-65],[-132,-157],[-56,-157],[-56,-136],[74,-136],[74,-105],[85,-105],[85,-41],[-95,-41],[-95,-65]];
export default {rings:[museum.map(world),outline]};
// Teleports must start on the finished surface, including the ten risers.
// Leave the protected pedestal and the side processions to their barriers.
const deck=1.6;
const tread=i=>deck-(i+1)*.14;
export function courtSurface(e,n){
  const x=e*c-n*s,z=e*s+n*c;
  if(Math.abs(x)>42||z<5.8||z>76)return;
  if(z<=56)return deck;
  if(z>=60.8)return .09;
  return tread(Math.min(9,Math.floor((z-56)/.48)));
}

export function covers(b,u,v,node){
  const e=b.x-u,n=b.z-v,x=e*c-n*s,z=e*s+n*c;
  if(terrace(e,n,true)||node.userData.district.covers(e,n))return true;
  return x<85&&x>-132&&z<-41&&z>-157&&(x>=-95||z<-65)&&(x<-56||z>-136)&&(x<74||z>-105);
}
export function walkMap(ctx,x,z){
  ctx.save();ctx.translate(x+1340.5,z+723);ctx.rotate(.221);
  ctx.fillStyle='#654c2c';ctx.fillRect(-34.2,4.75,2.55,3.3);
  ctx.fillStyle='#ffda4a';ctx.fillRect(-33.92,5.03,2,2.74);
  ctx.restore();
}
export function paved(e,n,node){return terrace(e,n)||node.userData.district.paved(e,n)||Math.abs(e*c-n*s)<56&&e*s+n*c>-42&&e*s+n*c<76}
export function contacts(plan,solids,origin,u,v,floor,node,district){
  const hill=node.userData.north;
  const ground=(e,n)=>district.outer.height(u+e,v+n)-floor;
  node.userData.district.place(ground,solids,origin,u,v,floor);
  const h=hill.court.place(ground,solids,origin,u,v,floor);
  const stamp=[ground(11,-183),ground(31,-147),ground(-16,-200),ground(22,-126),h].join('/');
  if(hill.stamp!==stamp){
    hill.stamp=stamp;
    if(hill.paths){
      hill.paths.removeFromParent();
      hill.paths.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
    }
    hill.paths=mansuPaths(T,ground,hill.coarse);
    hill.root.add(hill.paths);
  }
  node.userData.stations=[
    {id:'pyongyang-liberation-tower',group:node,x:u+507.9,z:v-324.2,radius:12,
      view:[u+505,v-299.4],viewBase:floor+ground(507.9,-324.2)},
    {id:'pyongyang-mansudae',group:node,x:u,z:v,radius:12,view:[u+61.7,v-11.1],viewBase:floor},
    {id:'pyongyang-chollima',group:node,x:u-6.1,z:v-236.5,radius:10,view:[u+36.4,v-177],viewBase:floor+h}
  ];
  for(const [x,z,w,d,h] of node.userData.blocks){
    const [e,n]=world([x,z]);
    solids.add(box(origin.x+u+e,origin.z+v+n,w/2,d/2,yaw,-Infinity,origin.y+floor+h,'wall',{noGrip:true}));
  }
}
export function sculpt(plan,coarse){
  const group=new T.Group(),blocks=group.userData.blocks=[];
  group.rotation.y=yaw;
  // The north walk uses the original earth axes. Rebase at the museum
  // with the rest of the site, sampling the actual hillside under each bed.
  const root=new T.Group();root.rotation.y=-yaw;group.add(root);
  group.userData.district=buildDistrict(root,coarse);
  group.userData.mapAt=(e,n,h)=>group.userData.district.mapAt?.(e,n,h);
  group.userData.animateHall=(x,z)=>group.userData.district.follow?.(x-group.position.x,z-group.position.z);
  group.userData.surveyRings=plan.rings.concat(group.userData.district.rings);
  const hill=court(chollimaBronze(T,coarse));
  root.add(hill.root);
  group.userData.north={root,court:hill,coarse};
  const points=[],normals=[],colors=[],indices=[],V=T.Vector3;
  function add(g,tint){
    const offset=points.length/3,rgb=new T.Color(tint);
    points.push(...g.attributes.position.array);
    normals.push(...g.attributes.normal.array);
    for(let i=0;i<g.attributes.position.count;i++)colors.push(rgb.r,rgb.g,rgb.b);
    if(g.index)for(const i of g.index.array)indices.push(i+offset);
    else for(let i=offset;i<points.length/3;i++)indices.push(i);
    g.dispose();
  }
  function slab(x,y,z,w,h,d,col){add(new T.BoxGeometry(w,h,d).translate(x,y,z),col)}
  function oval(x,y,z,w,h,d,col,n=coarse?10:16){
    add(new T.SphereGeometry(1,n,Math.max(5,n/2)).scale(w,h,d).translate(x,y,z),col);
  }
  function stem(a,b,r,t,col,n=10){
    const p=new V(...a),q=new V(...b),mid=p.clone().lerp(q,.5);
    const g=new T.CylinderGeometry(t,r,p.distanceTo(q),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),q.sub(p).normalize()));
    add(g.translate(mid.x,mid.y,mid.z),col);
  }
  function skin(rows,col,n=coarse?16:32){
    const g=new T.BufferGeometry(),p=[],idx=[];
    for(const [x,y,z,w,d,fold=0] of rows){
      for(let i=0;i<n;i++){
        const a=i*2*Math.PI/n,f=1+fold*Math.cos(6*a);
        p.push(x+w*f*Math.sin(a),y,z+d*f*Math.cos(a));
      }
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n);
    }
    for(let i=1,k=n*(rows.length-1);i<n-1;i++)idx.push(0,i+1,i,k,k+i,k+i+1);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,col);
  }
  const pale=0xe1dcd4,shade=0xafa99f,bronze=0xa76a3e,edge=0xc18a56,dark=0x69432e;
  const axis=-1.8;
  // Lower apron, ten shallow risers, upper court.
  slab(0,-.25,15,112,.68,122,0x98938e);
  slab(0,.68,7,112,1.84,98,0xc1bbb2);
  blocks.push([0,7,112,98,deck]);
  for(let i=0;i<10;i++){
    const z=56.24+i*.48,h=tread(i);
    slab(0,h/2,z,112,h,.48,i%2?pale:0xd6d0c6);blocks.push([0,z,112,.48,h]);
  }
  // Staggered rectangular paving visible in Mauricio Moreno's 5 March
  // 2018 view. Repeat a small, seeded granite study across each level.
  function pavement(z,depth,y,upper){
    const tile=document.createElement('canvas');tile.width=tile.height=512;
    const brush=tile.getContext('2d');
    let state=upper?3021:2407;
    const noise=()=>((state=state*16807%2147483647)/2147483647);
    brush.fillStyle=upper?'#a49e94':'#6d6863';brush.fillRect(0,0,512,512);
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*64+(j%2)*32,t=j*32,b=(upper?194:146)+Math.floor(14*noise());
      brush.fillStyle='rgb('+b+','+(b-5)+','+(b-11)+')';
      brush.fillRect(x+1,t+1,63,31);
      brush.fillStyle='#fff7df40';brush.fillRect(x+1,t+1,63,1);
    }
    const pixels=brush.getImageData(0,0,512,512);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=16*(noise()-.5);
      for(let k=0;k<3;k++)pixels.data[i+k]+=v;
    }
    brush.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(tile);
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
    map.repeat.set(14,depth/8);map.anisotropy=4;
    const mat=new T.MeshPhongMaterial({map,specular:0x171513,shininess:18});
    mat.addEventListener('dispose',()=>map.dispose());
    const face=new T.Mesh(new T.PlaneGeometry(112,depth),mat);
    face.rotation.x=-Math.PI/2;face.position.set(0,y,z);face.receiveShadow=true;group.add(face);
  }
  pavement(7,98,deck+.014,true);pavement(68.4,15.2,.104,false);
  for(let i=0;i<10;i++){
    const z=56.24+i*.48,h=tread(i);
    slab(0,h-.017,z+.238,112,.034,.018,0xafa79b);
    if(!coarse)for(let j=-18;j<=18;j++)slab(j*3+(i%2)*1.5,h+.002,z,.014,.004,.48,0xaaa499);
  }
  for(const [w,d,h,y,col] of [[26,13,.45,0,pale],[25,12,.95,.45,0xd6cfc7],[24.8,11.9,.18,1.4,pale]]){
    slab(axis,deck+y+h/2,-1.5,w,h,d,col);
  }
  blocks.push([axis,-1.5,26,13,Infinity]);
  for(let i=-5;i<=5;i++)slab(axis+i*2.1,deck+.93,4.51,.018,.94,.02,shade);
  for(let i=0;i<36;i++){
    const x=axis+Math.sin(i*17)*4,z=5.15+(i%3)*.16;
    stem([x-.3,deck+.04,z+.21],[x,deck+.14,z],.025,.065,0x435638,6);
    oval(x,deck+.15,z,.13,.105,.14,[0xad202a,0xefcfb8,0xca3640][i%3],6);
  }
  // Two independent stationary castings. Profile rings give the coats
  // separate hems, shoulders and collars, with relief on the front.
  function casting(x,long){
    const h=deck+2.18,z=-1.5;
    slab(x,h-.30,z,8.9,.60,6,0xad8154);
    const ell=(u,v,w,...rest)=>oval(x+u,h+v,z+w,...rest);
    const pt=([u,v,w])=>[x+u,h+v,z+w];
    const line=(a,b,...rest)=>stem(pt(a),pt(b),...rest);
    const form=(rows,col)=>skin(rows.map(([u,v,w,...r])=>[...pt([u,v,w]),...r]),col);
    // Draped fabric follows cross sections, with alternating tension
    // and loose folds. Open outer layers turn back at the lapels.
    function drape(rows,gap,col,wrinkle=.04){
      const g=new T.BufferGeometry(),p=[],idx=[],n=coarse?36:72;
      const curves=rows[0].map((_,i)=>new T.SplineCurve(rows.map((r,j)=>new T.Vector2(j,r[i]))));
      const count=rows.length*4;
      for(let j=0;j<=count;j++){
        const [u,y,v,w,d]=curves.map(q=>q.getPoint(j/count).y),a0=gap(y);
        for(let i=0;i<=n;i++){
          const a=a0+(Math.PI-a0)*2*i/n;
          const f=1+wrinkle*(Math.cos(8*a+.27*y)+.55*Math.sin(13*a-.46*y)+.5*Math.sin(5*y+2*Math.sin(3*a)));
          p.push(x+u+w*f*Math.sin(a),h+y+.045*Math.cos(5*a+y),z+v+d*f*Math.cos(a));
          const t=j*(n+1)+i;
          if(j&&i)idx.push(t-n-2,t-n-1,t,t-n-2,t,t-1);
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,col);
    }
    const closed=()=>0;
    for(const k of [-1,1]){
      const a=k*1.34,b=k*1.05,l=k*(long?.53:-.42);
      ell(a,.21,l+.43,.86,.23,1.67,dark);
      ell(a,.43,l+.63,.82,.34,1.53,bronze);
      ell(a,.62,l,.77,.61,.97,bronze);
      drape([[a,.57,l,.86,.87],[a,.85,l,.91,1.06],[a,1.15,l,.81,.96],[a,1.44,l,.89,.97],[a,1.82,l,.81,.87],[a,3.8,l+.09,.83,.89],[a,4.81,l+.19,.87,.94],[a,5.09,l+.22,.91,1.03],[a,5.47,l+.23,.93,.98],[b,8.5,.05,1.14,1.23],[b,10.8,0,1.16,1.31]],closed,bronze,.021);
      line([a,1.42,l+.9],[a,5,l+1.25],.029,.04,edge);
      line([a,5.27,l+1.19],[b,9,1.32],.044,.029,edge);
    }
    form([[0,9.3,0,1.82,1.22],[0,11,0,2.15,1.47],[0,14.5,0,2.46,1.57],[0,16,0,1.56,1.34],[0,16.68,0,.98,1]],dark);
    if(long){
      drape([[0,9.12,.06,2.19,1.46],[0,10.52,.1,2.11,1.48],[0,12.4,0,2.01,1.59],[0,14.53,0,2.28,1.57],[0,15.8,0,2.42,1.24],[0,16.34,0,1.24,1.03]],y=>Math.max(.005,(y-12.5)*.148,(10.57-y)*.21),bronze,.015);
      form([[0,12.4,1.6,.04,.06],[0,14.91,1.58,.235,.085],[0,15.85,1.34,.13,.07],[0,16,1.33,.25,.11],[0,16.28,1.27,.21,.1]],edge);
      for(const k of [-1,1]){
        line([k*.71,16.46,1.05],[k*.41,15.68,1.47],.17,.065,edge);
        line([k*1.03,15.76,1.33],[k*.05,12.36,1.7],.105,.032,edge);
      }
    }else{
      drape([[0,10.05,.09,2.08,1.49],[0,10.43,.09,2.13,1.54],[0,10.69,.13,2.38,1.76],[0,11.06,.1,2.31,1.69],[0,11.47,.11,2.39,1.74],[0,13,.16,2.28,1.71],[0,14.81,0,2.45,1.67],[0,15.81,0,2.31,1.49],[0,16.21,0,1.37,1.23]],closed,bronze,.029);
      line([0,10.17,1.75],[0,13.3,1.97],.053,.063,edge);
      line([0,13.3,1.97],[0,16.22,1.38],.063,.056,edge);
      for(const k of [-1,1])line([k*.85,16.43,1.05],[k*.39,15.49,1.6],.25,.11,edge);
    }
    drape([[0,long?5.42:7.1,-.38,3.62,2.26],[0,8.81,-.23,3.19,2.18],[0,11.5,-.18,2.84,2.17],[0,14.6,-.09,2.87,1.96],[0,15.78,-.04,2.8,1.71],[0,16.31,0,1.81,1.46],[0,16.63,0,1.09,1.08]],y=>Math.min(1.47,.61+(16.6-y)*.022),bronze,.034);
    for(const k of [-1,1]){
      line([k*.75,16.57,.93],[k*1.89,15.32,1.54],.29,.189,edge);
      line([k*1.89,15.32,1.54],[k*1.87,12.27,1.57],.187,.067,bronze);
      if(long&&k<0)continue;
      const elbow=!long&&k===1?[3.65,13,.14]:[k*3.05,12.81,.08];
      const wrist=!long&&k===1?[2.4,11.1,1.05]:[k*2.98,9.88,.83];
      ell(k*2.42,15.01,0,.98,1.09,1.12,bronze);
      line([k*2.42,15.15,0],elbow,.99,.84,bronze);
      ell(...elbow,.86,.85,.86,bronze);
      line(elbow,wrist,.86,.62,bronze);
      ell(wrist[0],wrist[1]-.55,wrist[2],.47,.77,.45,edge);
      for(let j=-1;j<=2;j++)ell(wrist[0]+j*.17,wrist[1]-.95,wrist[2]+.25,.11,.38,.15,bronze);
    }
    if(long){
      line([-2.18,15.21,0],[-4.43,16.45,1.32],1.08,.84,bronze);
      ell(-4.43,16.45,1.32,.86,.86,.87,bronze);
      line([-4.43,16.45,1.32],[-5.59,18.66,3.17],.85,.56,bronze);
      ell(-5.73,19.03,3.45,.43,.69,.49,edge);
      for(let j=0;j<4;j++)line([-5.95+j*.16,19.35,3.49],[-6.22+j*.19,20.06+.18*Math.sin(j),4],.12,.085,edge);
      line([-5.47,19,3.53],[-5.12,19.57,3.86],.16,.10,edge);
    }
    if(long)for(let i=0;i<3;i++)ell(.05,10.62+i*.81,1.64,.103,.103,.09,edge);
    ell(0,16.67,0,.85,1,.84,dark);
    form([[0,16.88,.38,.59,.66],[0,17.23,.25,.93,1],[0,17.93,.13,1.17,1.15],[0,18.84,0,1.12,1.18],[0,19.33,0,.84,.91],[0,19.49,0,.35,.47]],bronze);
    ell(0,19.13,-.21,1.21,long?.63:.84,1.18,dark);
    for(let i=-4;i<=4;i++)ell(i*.243,19.25-.38*(i/4)**2,-.04,.34,long?.48:.68,.98-.022*i*i,0x815032);
    for(const k of [-1,1]){
      ell(k*1.13,17.99,0,.23,.39,.26,bronze);
      ell(k*.52,17.85,1,.44,.32,.24,bronze);
      ell(k*.46,18.19,1.16,.28,.065,.08,dark);
      line([k*.15,18.45,1.17],[k*.83,18.44,.93],.092,.065,dark);
      const rim=new T.TorusGeometry(.38,.036,6,20).scale(1,.76,1);
      add(rim.translate(x+k*.48,h+18.17,z+1.26),dark);
      line([k*.84,18.22,1.23],[k*1.19,18.2,.11],.04,.04,dark);
      line([0,17.48,1.3],[k*.43,17.55,1.21],.044,.035,dark);
    }
    ell(0,18,1.27,.19,.35,.23,edge);
    line([-.15,18.2,1.31],[.15,18.2,1.31],.039,.039,dark);
  }
  const startCast=indices.length;
  casting(-7.5,true);casting(3.9,false);
  const endCast=indices.length;

  // Flanking granite standards and bronze processions. The figures
  // are an abbreviated relief study, not a person-by-person inventory.
  for(const side of [-1,1]){
    const x=side*47.6;
    slab(x,deck+1.78,31,10,3.56,53,pale);
    slab(x,deck+3.7,31,9,.32,51,shade);
    blocks.push([x,31,10,53,Infinity]);
    // Continuous rippled stone crest with a rolled upper lip.
    const crest=t=>[x+side*.85*Math.sin(t*.35),deck+11.84+.153*t+1.3*Math.sin(t*.21)+.8*Math.cos(t*.42),7+t];
    for(let i=0;i<96;i++){
      const a=crest(i/2),b=crest((i+1)/2);
      const p=[],idx=[];
      for(const [u,v,z] of [a,b])for(const k of [-1,1])p.push(u+k*.7,deck+3.75,z,u+k*.7,v,z);
      idx.push(0,4,1,4,5,1,2,3,6,3,7,6,1,5,3,3,5,7);
      if(!i)idx.push(0,1,2,2,1,3);
      if(i===95)idx.push(4,6,5,6,7,5);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();add(g,0x852e22);
      stem(a,b,.155,.155,0xad4732);
    }
    stem([x,deck+3,56],[x,deck+20,56],.3,.24,0x904028);
    for(let i=0;i<43;i++){
      const u=x-side*((i%2?2.86:1.97)+.32*Math.sin(i*7)),z=6.97+1.14*i,h=deck+3.85;
      const patina=[0x55483a,0x413e34,0x63513d,0x494333][i%4],f=.89+.12*Math.sin(i*13)+.007*i;
      const lean=.42*Math.cos(7*i),stride=.4+.43*Math.sin(i*6.8);
      const p=(a,b,d)=>[u+a*side,h+b*f,z+d+lean*b/5];
      for(const k of [-1,1]){
        const knee=p(.28*k,1.26,k*stride*.54+.24);
        stem(p(.41*k,0,k*stride),knee,.21,.29,patina,7);
        stem(knee,p(k*.27,2.71,0),.29,.4,patina,7);
        const up=(i%6===0||i%7===1)&&k<0,reach=Math.sin(4*i+k);
        const elbow=p(k*.91,up?5.06:3.55,reach*.54);
        const hand=p(k*(up?1:.66),up?5.94:3.61+.89*reach,.74+reach*.59);
        stem(p(k*.62,4.35,.04),elbow,.33,.26,patina,8);
        stem(elbow,hand,.26,.18,patina,8);
        oval(...hand,.22,.29,.21,patina,8);
      }
      skin([[2.18,.78,.56],[2.95,.57,.46],[3.8,.69,.5],[4.35,.83,.42],[4.58,.34,.34]].map(([y,w,d])=>[...p(0,y,0),w,d,.06]),patina,10);
      oval(...p(0,4.97,.16),.418,.59*f,.47,patina,8);
      oval(...p(-.19,4.94,.56),.14,.17,.14,patina,6);
      if(i%3)oval(...p(0,5.29,.22),.49,.25,.58,patina,8);
      if(i%5===2)stem(p(.34,2,-.53),p(.55,6.72,.92),.091,.062,patina,6);
    }
  }
  // Museum footprint split at the surveyed setbacks.
  function wing(x,z,w,d,h){
    slab(x,(h-18)/2,z,w,h+18,d,0xd7d5ce);
    slab(x,h-.62,z,w+2.6,1.26,d+2.6,pale);
    slab(x,h-1.52,z,w+.75,.5,d+.75,shade);
    blocks.push([x,z,w,d,h]);
  }
  wing(-5,-73,180,64,26);wing(-10.5,-120.5,169,31,25.9);
  wing(-113.5,-111,37,92,24);wing(-75.5,-146.5,39,21,24);
  wing(-2,-74,102,42,33);
  // Three light courses over a recessed shadow band. Centre block
  // sits behind the lower gallery and has a separate projecting cap.
  for(const [x,y,z,width] of [[-5,26,-41,180],[-2,33,-53,102]]){
    slab(x,y-1.88,z-.05,width+.7,.46,1.84,0x827c73);
    slab(x,y-1.49,z,width+1.6,.32,2.36,0xcac5bc);
    slab(x,y-.72,z,width+3.2,1.17,3.8,0xe9e6de);
    slab(x,y-.08,z,width+3.46,.18,4.12,0xf4f0e9);
    for(let j=1;j<width/5;j++)slab(x-width/2+j*5,y-.72,z+1.91,.026,1.08,.03,shade);
  }
  for(let i=-7;i<=7;i++){
    slab(-2+i*6.5,28.36,-52.76,6.39,4.5,.5,0xe4e1db);
    slab(-2+i*6.5,29.93,-52.35,6.37,.14,.49,shade);
  }
  slab(-5,4,-40.8,180,8,1.2,0x937650);
  slab(-5,7.3,-40,180,1.3,2.8,shade);
  for(let i=-9;i<=8;i++){
    if(i>=-4&&i<=3)continue;
    const x=i*10+3;
    slab(x,15.8,-40.15,9.68,15.5,1.6,pale);
    slab(x-4.77,15.8,-39,1.28,16,1.3,0xe7e3db);
    slab(x,18.82,-39.22,.95,1.1,.42,pale);
    for(let j=0;j<3;j++)slab(x+j*2.6-2.6,4.15,-40,2.36,4.95,.5,0x493f34);
  }
  slab(-2,15.9,-40,80,16.6,2.45,pale);
  // Original layered ridge mosaic on the central panel.
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=300;
  const ctx=canvas.getContext('2d'),sky=ctx.createLinearGradient(0,0,0,300);
  sky.addColorStop(0,'#e7c99a');sky.addColorStop(.66,'#fff2d7');sky.addColorStop(1,'#c3c9ca');
  ctx.fillStyle=sky;ctx.fillRect(0,0,1536,300);
  let seed=68;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function polygon(col,...a){
    ctx.fillStyle=col;ctx.beginPath();for(const [x,y] of a)ctx.lineTo(x,y);ctx.closePath();ctx.fill();
  }
  // Branched dark gullies beneath the continuous snowy crest.
  const ridge=[[0,160],[122,142],[218,108],[340,56],[408,51],[470,73],[522,58],
    [586,89],[677,74],[737,49],[810,68],[905,121],[1018,74],[1084,50],
    [1190,95],[1312,118],[1434,153],[1536,171]];
  polygon('#e4e1d9',...ridge,[1536,300],[0,300]);
  for(let j=1;j<ridge.length;j++){
    const [x,y]=ridge[j-1],[X,Y]=ridge[j],dir=(Y>y?1:-1);
    for(let i=x;i<X;i+=5){
      const a=y+(Y-y)*(i-x)/(X-x)+rand()*5;
      const d=dir*(35+rand()*140),v=a+35+rand()*74;
      polygon(Y>y?'#aaa9a6':'#c6c5be',[i,a],[i+6,a+1],[i+d*.4,v-20],[i+d,v],[i+d*.33,v-10]);
      polygon('#fdfbf5',[i,a+3],[i+5,a+1],[i+d*.2,v-24],[i+d*.74,v+3]);
      if(rand()<.18)polygon('#797e82',[i,a+9],[i+d*.25,v-22],[i+d,v+9],[i+d*.3,v-15]);
    }
  }
  for(let j=0;j<4;j++){
    const base=196+j*24;
    const line=Array.from({length:81},(_,i)=>[i*19.2,base+11*Math.cos(i*.22+j)+8*Math.sin(i*.37)+rand()*5]);
    polygon(['#b1b1ab','#989b98','#777e7c','#adb0a9'][j],...line,[1536,300],[0,300]);
  }
  for(let i=0;i<1536;i+=4)for(let j=0;j<300;j+=4){
    ctx.fillStyle=rand()<.5?'#55534212':'#ffffff26';ctx.fillRect(i,j,3,3);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const mural=new T.Mesh(new T.PlaneGeometry(77.6,13.2),new T.MeshLambertMaterial({map}));
  mural.position.set(-2,15.9,-38.7);group.add(mural);
  for(const k of [-1,1]){
    slab(-2,15.9+k*6.75,-38.61,78.1,.28,.47,0xddd6ca);
    slab(-2+k*38.94,15.9,-38.61,.28,13.65,.47,0xd0c8b9);
  }
  const geo=new T.BufferGeometry();
  for(const [key,a] of [['position',points],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3));
  geo.setIndex(indices);
  // Procedural bronze reflections. Sky above the court, granite below,
  // warm sun, softer bounce across the opposite cheek and sleeve folds.
  const size=192,data=new Uint8Array(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const u=2*i/size-1,v=2*j/size-1,r=Math.hypot(u,v);
    const w=Math.sqrt(Math.max(0,1-r*r)),rx=2*u*w,ry=2*v*w,rz=2*w*w-1;
    const key=Math.max(0,-.69*rx+.56*ry+.46*rz);
    const bounce=Math.max(0,.85*rx+.08*ry+.52*rz);
    const light=.28+.29*w+.34*v-.13*u+.35*Math.pow(r,5)+
      .26*Math.tanh(ry*7)+.28*Math.exp(-((ry+.48)**2)*19)+
      .88*key**8+1.45*key**71+.56*bounce**22;
    const a=(j*size+i)*4;
    for(let k=0;k<3;k++)data[a+k]=Math.min(255,Math.max(0,light*[163,97,52][k]+Math.max(0,light-1.07)*[69,118,124][k]));
    data[a+3]=255;
  }
  const reflection=new T.DataTexture(data,size,size);reflection.colorSpace=T.SRGBColorSpace;
  reflection.magFilter=T.LinearFilter;reflection.needsUpdate=true;
  const metal=new T.MeshMatcapMaterial({matcap:reflection,side:T.DoubleSide});
  metal.addEventListener('dispose',()=>reflection.dispose());
  const masonry=new T.MeshPhongMaterial({vertexColors:true,specular:0x272321,shininess:24});
  geo.addGroup(0,startCast,0);geo.addGroup(startCast,endCast-startCast,1);geo.addGroup(endCast,indices.length-endCast,0);
  const stone=new T.Mesh(geo,[masonry,metal]);
  stone.castShadow=stone.receiveShadow=true;group.add(stone);
  return group;
}
