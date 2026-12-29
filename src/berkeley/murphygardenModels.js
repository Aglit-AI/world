import * as T from 'three';
import {carvedStone} from './carvedStone.js';
import {handmade} from './handmade.js';

// Hammer records describe the object above its pad, in metres. Keep
// the lower pad course buried even where the lawn falls away.
function gardenBase(g,round){
  const {grade,block,disk,post,contact}=g;
  const top=round?.17:.246,r=round?.894:.676;
  let bottom=-.1;
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12,a=Math.sin(t),b=Math.cos(t);
    const d=round?r:r/Math.max(Math.abs(a),Math.abs(b));
    bottom=Math.min(bottom,grade(d*a,d*b)-.065);
    // A thin worn verge follows the actual lawn, not the pedestal datum.
    function pt(j,u){
      const a=Math.sin(j*Math.PI/12),b=Math.cos(j*Math.PI/12);
      const l=(round?r:r/Math.max(Math.abs(a),Math.abs(b)))+u;
      return [l*a,grade(l*a,l*b)+.012,l*b];
    }
    const e=j=>.058+.037*Math.cos(j*Math.PI/2);
    g.face([pt(i,-.012),pt(i,e(i)),pt(i+1,e(i+1)),pt(i+1,-.012)],i%3?0x786649:0x897055);
  }
  if(round){
    disk(0,0,bottom,top-bottom-.015,r,0xa59b8c,r,64);
    disk(0,0,top-.015,.015,r,0xc7bcae,r-.016,64);
    post(0,0,r,top);
  }else{
    block(0,(top+bottom)/2,0,2*r,top-bottom,2*r,0xb6a691);
    contact(0,0,2*r,2*r,top);
  }
  const x=round?0:.47,z=round?.72:.36;
  block(x,top+.004,z,.205,.008,.123,0x68533c);
  block(x,top+.009,z,.186,.004,.105,0xab945e);
  for(let j=-2;j<=2;j++)block(x,top+.0115,z+j*.014,j===-2?.09:.14,.001,.004,0x524739);
  return top;
}

// Hammer 67.40.06774. 1.778 x 1.321 x 1.092. Curved blades sampled
// from front and oblique profiles, retaining the air between three feet.
function flower(g,y){
  const steel=0x28272b,edge=0x49484b;
  function sheet(fn,n,m){
    g.grid(n,m,(u,v)=>fn(u,v),steel);
    for(const k of [0,1]){
      const rail=[];
      for(let i=0;i<=n;i++)rail.push(fn(i/n,k));
      for(let i=0;i<n;i++)g.beam(rail[i],rail[i+1],.004,edge,.004,5);
    }
  }
  // Broad spine widens below the collar and bends into the left toe.
  sheet((u,v)=>{
    const h=1.724*u,a=-.65+.342*(1-(1-u)**3);
    const b=-.14-.212*Math.pow(u,4)+.37*Math.sin(Math.PI*u);
    return [a+(b-a)*v,y+h+v*.48*(1-u),.326-.29*u-.1*v];
  },30,8);
  // A folded rear blade and a crescent project out of the central weld.
  sheet((u,v)=>[-.075+.19*u+(.36-.07*u)*v*Math.sin(Math.PI*u),y+1.51*u,
    -.721+.82*u+.49*v*Math.sin(Math.PI*u)],30,9);
  sheet((u,v)=>[.661-.392*Math.sin(Math.PI*u)+.014*v,y+1.446*u,
    .322-(.055+.56*Math.sin(Math.PI*u))*v],30,9);
  const hub=[.056,y+.568,.046];
  for(const q of [[-.48,y+.568,.24],[.301,y+.568,.31],[.29,y+.568,-.25],[.056,y+.568,-.36]])
    g.beam(hub,q,.012,edge);
  g.face([[-.38,y+.57,.22],[.29,y+.57,.26],[.29,y+.57,-.24],[.055,y+.57,-.36]],steel);
  g.beam([-.265,y+1.506,.055],[-.27,y+1.53,.047],.15,steel,.15,44);
  g.beam([-.351,y+1.716,.041],[-.347,y+1.73,.04],.106,steel,.106,44);
  for(const [a,b] of [[-.65,.326],[.66,.29],[-.075,-.721]]){
    g.disk(a,b,y,.014,.032,edge);
    g.post(a,b,.056,y+.15,y);
  }
  for(let j=0;j<9;j++){
    const t=(j+.5)/9;
    const x=-.65+.342*(1-(1-t)**3);
    g.contact(x+.084,.32-.29*t,.21,.148,y+(j+1)*.19,0,y+j*.19);
    if(j<8){
      const a=.66-.392*Math.sin(Math.PI*t);
      g.contact(a,.17,.14,.33,y+(j+1)*.17,0,y+j*.17);
      g.contact(-.075+.19*t,-.72+.82*t,.17,.22,y+(j+1)*.18,0,y+j*.18);
    }
  }
  g.contact(.025,0,.55,.55,y+.79,0,y+.51);
}

// Hammer 67.40.06768. Two round supports break the rhythm of the
// rectangular members. Bias the opposing braces in different planes.
function cubi(g,y){
  const metal=0xb9bdc0,shadow=0x989fa6;
  const box=(x,h,z,w,t,d,c=metal)=>{
    g.block(x,y+h,z,w,t,d,c);
    g.contact(x,z,w,d,y+h+t/2,0,y+h-t/2);
  };
  box(0,.134,0,.685,.268,.61);
  g.disk(0,0,y+.268,.625,.145,shadow,.145,42);
  g.post(0,0,.145,y+.893,y+.268);
  box(0,1.078,0,.924,.37,.61);
  g.disk(.237,-.169,y+1.263,.919,.126,metal,.126,40);
  g.post(.237,-.169,.126,y+2.182,y+1.263);
  box(-.052,2.284,.051,.987,.204,.582);
  function brace(a,b,w,d,color){
    const [x,h,z]=a,dx=b[0]-x,dh=b[1]-h,dz=b[2]-z;
    const l=Math.hypot(dx,dh,dz);
    g.block(x+dx/2,y+h+dh/2,z+dz/2,w,l,d,color,0,-Math.asin(dx/l),Math.atan2(dz,dh));
    for(let j=0;j<9;j++){
      const f=(j+.5)/9;
      g.contact(x+f*dx,z+f*dz,w+Math.abs(dx)/9,d+Math.abs(dz)/9,y+h+dh*(j+1)/9,0,y+h+dh*j/9);
    }
  }
  brace([-.43,1.092,.34],[-.08,2.78,.457],.2,.244,metal);
  brace([.591,.727,-.15],[.186,2.522,-.346],.186,.298,shadow);
  brace([-.324,1.595,.024],[-.52,2.346,-.31],.189,.16,metal);
  // Short intersecting sweeps on the lower polished face.
  for(let j=0;j<14;j++){
    const a=-.412+j*.058;
    for(let k=0;k<8;k++){
      const at=i=>[a+.042*Math.sin(.38*i+j),y+.947+.185*i/8,.306];
      g.beam(at(k),at(k+1),.00155,j%2?0xd6d8d6:0xa4a9a8,.00155,4);
    }
  }
}

// UCLA, Broad plaza. The low and high ellipses turn in opposite
// directions. Keep the open cut at the southwest, with a closed rear weld.
function teucla(g,id,site,collide){
  const {cos,sin,atan2,hypot,PI}=Math;
  const height=4.2672,a=4.81,b=2.53,half=.0254;
  const components=[];
  let start=0;
  function part(name){
    components.push({id:id+'/'+name,start,count:g.indices.length-start,glass:false,lightSource:false});
    start=g.indices.length;
  }
  if(site){
    // Decomposed granite up to the brick walk. Draped surfacing only.
    const ground=(x,z,dy=.025)=>[x,g.grade(x,z)+dy,z];
    const tile=(x,z,w,d,color,dy)=>g.face([ground(x,z,dy),ground(x,z+d,dy),
      ground(x+w,z+d,dy),ground(x+w,z,dy)],color);
    const tones=[0xc3ae90,0xc6b294,0xc9b496,0xc4af91,0xc7b292];
    for(let i=0;i<21;i++)for(let j=0;j<17;j++)
      tile(-5+i*.6,-5.4+j*.6,.6,.6,tones[(i*i+j*37+i*j*7)%5]);
    part('granite');
    // Light transverse bands in the red running bond west of the work.
    for(let j=0;j<3;j++){
      const z=-5.4+j*3.4;
      tile(-8.42,z,3.42,.19,0xa59e92);
      tile(-5.19,z+.19,.19,3.21,0x9e968b);
      for(let k=0;k<16;k++){
        const left=-8.42,right=-5.19;
        for(let i=0;i<9;i++){
          const x=left+(i-(k%2)*.5)*.404;
          const l=Math.max(left,x),r=Math.min(right,x+.404);
          if(r>l)tile(l,z+.19+k*.200625,r-l,.200625,
            [0x9a5b45,0x98543d,0xa9644e,0xb16e59,0x924d38][(k*3+j+i*i)%5]);
        }
      }
    }
    part('brick-walk');
  }
  const cut=g.indices.length;
  // Solve for each cut edge on the actual turning cross section. The
  // gap is open from grade to sky. The far edges share one welded line.
  function point(panel,u,v,side=0){
    const turn=-.62+1.29*v,c=cos(turn),s=sin(turn);
    const phi=atan2(-b*s,a*c),r=hypot(a*c,b*s);
    const edge=dx=>phi+Math.acos((-1.52-.63*v+dx)/r);
    const seam=edge(0)+PI;
    const from=panel?seam:edge(-.75),to=panel?edge(.75)+2*PI:seam;
    const t=from+(to-from)*u,p=cos(t),q=sin(t);
    const n=side*half/hypot(p/a,q/b);
    const x=(a+n/a)*p,z=(b+n/b)*q;
    return [x*c-z*s,height*v,z*c+x*s];
  }
  for(let panel=0;panel<2;panel++){
    const pos=(u,v,side=0)=>{
      const p=point(panel,u,v,side);
      // Keep the rolled rim level and bury the foot just below the grade.
      if(v<.12)p[1]+=(1-v/.12)*(g.grade(p[0],p[2])-.018);
      return p;
    };
    for(const side of [1,-1]){
      const start=g.rgb.length;
      g.grid(60,20,(u,v)=>pos(u,v,side),side===1?0x7e483b:0x593934);
      // A deeper band at grade and fine, irregular vertical weathering.
      for(let i=0;i<=60;i++)for(let j=0;j<=20;j++){
        const k=start+(i*21+j)*3;
        const patina=.88+.09*sin(i*.54+j*.21)+.07*sin(i*14.6+panel)+
          .05*sin(i*3.2+j*9.7)+.14*j/20-(j<2?.19:0);
        for(let h=0;h<3;h++)g.rgb[k+h]*=patina;
      }
    }
    for(const v of [0,1])g.grid(60,1,(u,w)=>pos(u,v,2*w-1),0x9b6952);
    const end=panel?1:0;
    g.grid(1,20,(w,v)=>pos(end,v,2*w-1),0x56362e);
    part(panel?'east-plate':'west-plate');
    if(!collide)continue;
    // Height slices follow the lean and leave the middle hollow.
    for(let j=0;j<8;j++)for(let i=0;i<24;i++){
      const v=(j+.5)/8,L=point(panel,i/24,v),R=point(panel,(i+1)/24,v);
      const x=(L[0]+R[0])/2,z=(L[2]+R[2])/2;
      const dx=R[0]-L[0],dz=R[2]-L[2],length=hypot(dx,dz);
      let reach=0;
      for(const k of [j,j+1])for(const u of [i,i+.5,i+1]){
        const p=point(panel,u/24,k/8);
        reach=Math.max(reach,Math.abs((p[0]-x)*dz-(p[2]-z)*dx)/length);
      }
      g.contact(x,z,length+.038,2*(half+reach),height*(j+1)/8,atan2(-dz,dx),
        j?height*j/8:-Infinity,'wall');
    }
  }
  return {cut,components};
}

export function murphygarden({id,x,z,work,outlineOnly=false},ground,{parent},store,offset){
  const round=id==='murphygarden-button-flower';
  const serra=id==='murphygarden-teucla';
  if(!round&&!serra&&id!=='murphygarden-cubi-xx')return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  let cut,components;
  if(serra){
    ({cut,components}=teucla(g,id,!outlineOnly&&!!store,!!store));
  }else{
    const y=gardenBase(g,round);
    cut=g.indices.length;
    if(round)flower(g,y);else cubi(g,y);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  if(cut)geo.addGroup(0,cut,0);
  geo.addGroup(cut,g.indices.length-cut,1);
  const mats=[new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}),
    new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:serra?.84:round?.52:.33,metalness:serra?.29:round?.22:.45})];
  const mesh=new T.Mesh(geo,mats);
  geo.addEventListener('dispose',()=>mats.forEach(m=>m.dispose()));
  mesh.name=work.name;
  Object.assign(mesh.userData,handmade,{glass:false,lightSource:false});
  mesh.userData.components=components??['foundation','sculpture'].map(part=>({id:id+'/'+part,glass:false,lightSource:false}));
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
