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
  function sheet(fn,n,m,tapered=false){
    if(!tapered)g.grid(n,m,fn,steel);
    else{
      // The rear blade narrows to one vertex at each end.
      g.ink(steel);
      let prev;
      for(let i=0;i<=n;i++){
        const row=[];
        for(let j=0;j<=m;j++){
          if(j&&(i===0||i===n))row.push(row[0]);
          else{
            row.push(g.vertices.length/3);
            g.vertex(...fn(i/n,j/m));
          }
          if(i&&j){
            if(i<n)g.indices.push(prev[j-1],row[j-1],row[j]);
            if(i>1)g.indices.push(prev[j-1],row[j],prev[j]);
          }
        }
        prev=row;
      }
    }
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
    -.721+.82*u+.49*v*Math.sin(Math.PI*u)],30,9,true);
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


// The plaza grid turns the corner of the granite, ending short of the
// cross-campus path. Surface only: the terrain still owns the walk.
function eastApproach(tile,part){
  const brick=[0x985949,0x9f604e,0xac6a57,0x90574b,0x995d50];
  const concrete=[0xc6bfb1,0xc1bbaf,0xc4beb2,0xc9c2b4,0xbeb9ae];
  const soil=[0x715941,0x795f45,0x73604b,0x68523d];
  // A band of red brick frames each group of six scored panels.
  function band(x,z,length,alongX,seed){
    const count=Math.ceil(length/.31),step=length/count;
    for(let i=0;i<count;i++){
      const color=brick[(seed+3*i+i*i)%brick.length];
      if(alongX)tile(x+i*step,z,step,.29,color);
      else tile(x,z+i*step,.29,step,color);
    }
  }
  for(let col=0;col<5;col++){
    const x=-.8+4.2*col;
    // Two bays return along the south edge, with the other three
    // running past the east edge at x=7.6. Leave the lawn untouched.
    for(let row=col<2?0:-1;row<=2;row++){
      const z=4.8+3.4*row,depth=row===2?1.6:3.4;
      const seed=col*7+row+1;
      band(x,z,4.2,true,seed);
      band(x,z+.29,depth-.29,false,seed+2);
      if(col===4)band(x+4.2,z,depth,false,seed+3);
      if(row===1&&(col===0||col===2))continue;
      const w=(4.2-.29)/3,rows=row===2?1:2,d=(depth-.29)/rows;
      for(let i=0;i<3;i++)for(let j=0;j<rows;j++){
        const a=x+.29+i*w,b=z+.29+j*d;
        tile(a,b,w-.014,d-.014,concrete[(seed+i+2*j)%5]);
        tile(a+w-.014,b,.014,d,0x948c81);
        tile(a,b+d-.014,w-.014,.014,0x948c81);
      }
    }
  }
  band(-.8,13.2,21.29,true,9);
  part('east-approach');
  // Inset earth occupies the two open bays in the near tree row.
  // No raised curbs or new trunk contacts across the approach.
  for(const col of [0,2]){
    const x=-.8+4.2*col+.29,z=8.49;
    const w=3.91/7,d=3.11/6;
    for(let i=0;i<7;i++)for(let j=0;j<6;j++)
      tile(x+i*w,z+j*d,w,d,soil[(i*i+3*j+i*j+col)%4]);
    part(col?'east-bed':'west-bed');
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
    eastApproach(tile,part);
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
  const burri=id==='murphygarden-burri-cretto';
  const matisse=reliefIds.includes(id);
  const moore=id==='murphygarden-moore-three';
  if(!round&&!serra&&!burri&&!matisse&&!moore&&id!=='murphygarden-cubi-xx')return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  let cut,components;
  if(moore){
    ({cut,components}=mooreThree(g,id,!outlineOnly&&!!store));
  }else if(matisse){
    ({cut,components}=backs(g,id,work,!outlineOnly&&!!store));
  }else if(burri){
    ({cut,components}=cretto(g,id,outlineOnly));
  }else if(serra){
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
    new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:moore ? .48 : matisse ? .57 : burri ? .34 : serra?.84:round?.52:.33,metalness:burri ? .02 : serra?.29:round?.22:.45})];
  const mesh=new T.Mesh(geo,mats);
  geo.addEventListener('dispose',()=>mats.forEach(m=>m.dispose()));
  mesh.name=work.name;
  Object.assign(mesh.userData,handmade,{glass:false,lightSource:false});
  mesh.userData.components=components??['foundation','sculpture'].map(part=>({id:id+'/'+part,glass:false,lightSource:false}));
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}

// Grande Cretto Nero. Mike Parry's raking view shows raised, rounded
// lips and deep pale-bottomed fissures. The LA Times view shows long
// upright pieces at the foot, with smaller branching cells above.
// Reconstruct the 700 separate pieces, not an exact survey of each joint.
function cretto(g,id,outlineOnly){
  const w=14.9352,h=4.8768,cols=50,rows=14,dx=w/cols,dy=h/rows
  const components=[]
  let start=0
  function part(name){
    components.push({id:id+'/'+name,start,count:g.indices.length-start,glass:false,lightSource:false})
    start=g.indices.length
  }
  let low=-.18,y=.09
  for(let j=0;j<=24;j++){
    const grade=g.grade((j/24-.5)*w,.19)
    low=Math.min(low,grade-.14)
    y=Math.max(y,grade+.052)
  }
  g.block(0,(low+y+h)/2,-.048,w+.05,y+h-low,.254,0xaea593)
  g.block(0,y+h+.024,0,w+.09,.048,.398,0xc1bcae)
  g.block(0,y-.04,.083,w,.08,.22,0xb4a388)
  g.block(0,y+h/2,.083,w,h,.012,0x24201f)
  g.contact(0,0,w+.09,.408,y+h+.048,0,low,'smooth')
  // Return meets the blind end of the Broad east wing at local z=-85.
  g.block(-w/2-.295,(low+y+h)/2,-.045,.61,y+h-low,.24,0xd9d3c6)
  g.contact(-w/2-.295,-.045,.61,.24,y+h,0,low,'smooth')
  part('wall')
  const cut=start
  if(outlineOnly)return {cut,components}
  let seed=1977
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const sites=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const s=(i+.5+.83*(rand()-.5))/cols,t=(j+.5+.8*(rand()-.5))/rows
    sites.push([w*s+.137*Math.sin(24*s+8*t)*Math.sin(Math.PI*s),
      h*t+.16*Math.sin(29*s+5*t)*Math.sin(Math.PI*t)])
  }
  // Clip in the panel plane. A common bend at each shared edge keeps
  // the neighboring lips parallel even when the ceramic depth varies.
  for(let i=0;i<sites.length;i++){
    const [a,b]=sites[i],col=i%cols,row=Math.floor(i/cols)
    let poly=[[0,0],[w,0],[w,h],[0,h]]
    for(let v=Math.max(0,row-3);v<=Math.min(rows-1,row+3);v++)
    for(let u=Math.max(0,col-3);u<=Math.min(cols-1,col+3);u++){
      const n=v*cols+u
      if(n===i)continue
      const [c,d]=sites[n],mid=(c*c+d*d-a*a-b*b)/2
      const dist=([x,z])=>x*(c-a)+z*(d-b)-mid
      const next=[]
      let left=poly.at(-1),f=dist(left)
      for(const right of poly){
        const r=dist(right)
        if((f>0)!==(r>0)){
          const t=f/(f-r)
          next.push([left[0]+t*(right[0]-left[0]),left[1]+t*(right[1]-left[1])])
        }
        if(r<=0)next.push(right)
        left=right;f=r
      }
      poly=next
    }
    const rim=[]
    for(let k=0;k<poly.length;k++){
      const [x,z]=poly[k],[u,v]=poly[(k+1)%poly.length]
      rim.push([x,z])
      const X=(x+u)/2,Y=(z+v)/2
      if(X>.01&&Y>.01&&X<w-.01&&Y<h-.01&&Math.hypot(x-u,z-v)>.12)
        rim.push([X+.009*Math.sin(X*7+Y*16),Y+.009*Math.cos(Y*9-X*11)])
    }
    const depth=.147+.044*rand(),roll=(rand()-.5)*.058
    const tone=[0x312e2e,0x282729,0x343133,0x252426,0x302d2f][Math.floor(rand()*5)]
    const at=([x,z],scale,r)=>[a-w/2+(x-a)*scale,y+b+(z-b)*scale,r+(x-a)*roll]
    const inner=at([a,b],0,depth-.004)
    for(let k=0;k<rim.length;k++){
      const p=rim[k],q=rim[(k+1)%rim.length]
      const A=at(p,.95,depth-.014),B=at(q,.95,depth-.014)
      const C=at(p,.89,depth),D=at(q,.89,depth)
      g.face([at(p,.95,.086),at(q,.95,.086),B,A],0x191718)
      g.face([A,B,D,C],0x423c3a)
      g.face([C,D,inner],tone)
    }
    part('ceramic-'+(i+1))
  }
  return {cut,components}
}

const reliefIds=['murphygarden-matisse-i','murphygarden-matisse-ii',
  'murphygarden-matisse-iii','murphygarden-matisse-iv']
// LA Times, 2 August 2020, east elevation. Coordinates across the plate
// and up from the lower lip. Each profile row gives the two silhouette
// edges and the height of its crest above the cast field, in metres.
function backs(g,id,work,site){
  const {block,contact,grade,face,indices}=g
  const w=work.width,h=work.height,y=.59
  const n=reliefIds.indexOf(id)
  const components=[]
  let first=0
  function part(label){
    components.push({id:id+'/'+label,start:first,count:indices.length-first,glass:false,lightSource:false})
    first=indices.length
  }
  const {sin,cos,PI}=Math
  if(site){
    // Each panel owns its share of the board-marked concrete wall and
    // square brick paving. End bays stop before the Wight entrance.
    block(0,1.85,-.092,2.18,4.5,.028,0xd7d1c6)
    for(const a of [-.83,.83])for(const b of [.24,2.26,3.56]){
      g.oval(a,b,-.078,.021,.021,.003,0x91897c,0,0,8)
    }
    for(let i=0;i<10;i++)for(let j=0;j<13;j++){
      const x=i*.218-1.09,z=j*.218-.077
      const p=(u,v)=>[x+u,grade(x+u,z+v)+.037,z+v]
      face([p(0,0),p(0,.211),p(.211,.211),p(.211,0)],
        [0x95574b,0xa66253,0xaf7463,0x924d40,0xb57b63][(i*i+j*7+n+i*j)%5])
    }
    part('wall-and-brick')
  }
  const cut=indices.length
  block(0,y+h/2,-.055,w,h,.051,0x463328)
  block(0,y-.019,.009,w+.026,.042,.183,0x604736)
  contact(0,0,w+.026,.205,y+h,0,y-.043,'smooth')
  part('casting')
  // Shallow tool marks catch light across the background, especially
  // where there is open space behind the outer shoulder and ankle.
  function pt(u,v,d){return [u*w,y+h*v,d-.031+.003*sin(156*u+77*v)+.002*cos(181*v-24*u)]}
  const field=[0x573e2c,0x51392c,0x60412c,0x48372b]
  for(let i=0;i<25;i++)for(let j=0;j<39;j++){
    const p=(a,b)=>pt((i+a)/25-.5,(j+b)/39,.005+.003*cos(45*(i+a)+31*(j+b)))
    face([p(0,0),p(1,0),p(1,1),p(0,1)],field[(i*j+i+3*j+n)%4])
  }
  part('field')
  function rise(label,rows,ink=0x674932){
    let prev
    for(const [v,l,r,d] of rows){
      const row=[]
      for(let k=0;k<=12;k++){
        const t=k/12
        const mound=sin(t*PI)**[.56,.43,.32,.21][n]
        row.push(pt(l+(r-l)*t,v,.001+d*mound))
        if(prev&&k)face([prev[k-1],prev[k],row[k],row[k-1]],ink)
      }
      prev=row
    }
    part(label)
  }
  if(n===0){
    rise('supporting-leg',[[0,-.067,.101,.02],[.09,-.079,.1,.078],[.244,-.11,.105,.091],[.39,-.144,.106,.12],[.484,-.113,.093,.033]])
    rise('raised-heel',[[0,.123,.207,.03],[.039,.106,.256,.099],[.14,.244,.31,.114],[.206,.157,.318,.066],[.355,.08,.292,.096],[.46,.08,.263,.037]],0x593c29)
    rise('torso',[[.383,-.051,.11,.019],[.433,-.151,.203,.106],[.488,-.12,.221,.135],[.562,-.036,.18,.098],[.66,-.085,.187,.074],[.744,-.203,.226,.108],[.811,-.23,.208,.104],[.862,-.073,.155,.012]])
    rise('hip',[[.345,.144,.239,.02],[.384,.093,.282,.108],[.447,.059,.286,.132],[.535,.093,.245,.101],[.55,.22,.234,.009]],0x765339)
    rise('blade',[[.61,-.18,-.064,.023],[.712,-.241,.053,.098],[.786,-.261,.035,.13],[.818,-.124,-.01,.031]])
  }else if(n===1){
    rise('supporting-leg',[[0,-.063,.09,.016],[.083,-.091,.106,.07],[.398,-.152,.102,.11],[.452,-.143,.134,.047]])
    rise('angled-leg',[[0,.137,.254,.02],[.163,.126,.319,.11],[.208,.14,.204,.047],[.333,.055,.316,.086],[.513,.118,.246,.012]])
    rise('flank',[[.361,-.15,.05,.071],[.445,-.174,.175,.12],[.582,-.142,.108,.112],[.719,-.065,.208,.074],[.847,-.135,.238,.051],[.901,-.034,.117,.008]])
    rise('hip-plane',[[.324,.236,.303,.03],[.386,.119,.307,.113],[.524,.063,.246,.092],[.662,.243,.252,.009]],0x795638)
    rise('blade',[[.609,-.15,-.074,.02],[.691,-.24,.091,.11],[.839,-.239,.144,.121],[.91,-.17,.009,.017]])
  }else if(n===2){
    rise('left-column',[[0,-.158,.055,.054],[.273,-.224,.042,.091],[.444,-.251,.057,.116],[.603,-.201,.076,.083],[.706,-.083,.019,.011]])
    rise('right-column',[[0,.112,.296,.047],[.335,.117,.289,.091],[.423,.074,.325,.115],[.567,.09,.236,.066],[.617,.139,.194,.014]],0x593d2e)
    rise('torso',[[.456,.039,.106,.012],[.689,-.219,.233,.061],[.802,-.206,.281,.09],[.874,-.173,.207,.034]])
    rise('braid',[[0,.022,.107,.037],[.5,-.002,.135,.122],[.849,-.064,.118,.128],[.975,-.097,.087,.077],[1,-.055,.064,.005]],0x785137)
  }else{
    rise('left-mass',[[0,-.279,.006,.059],[.166,-.294,.018,.088],[.49,-.306,.02,.11],[.673,-.253,-.007,.077],[.857,-.227,.074,.101],[.908,-.136,.01,.061]])
    rise('right-mass',[[0,.062,.292,.06],[.491,.076,.28,.097],[.829,.027,.341,.101],[.879,.079,.26,.021]],0x563d2b)
    rise('central-ridge',[[0,-.018,.112,.084],[.388,-.022,.138,.12],[.86,-.039,.154,.13],[.976,-.091,.151,.112],[1,-.056,.087,.014]],0x745136)
  }
  if(n<3){
    rise('hanging-arm',[[.411,.267,.31,.019],[.474,.268,.328,.081],[.603,.267,.354,.091],[.739,.228,.309,.074],[.82,.145,.259,.092],[.867,.1,.184,.012]],0x503728)
    for(let j=0;j<4-n;j++){
      const v=.376+.026*j
      rise('finger-'+j,[[v,.344,.373,.024],[v+.012,.265,.392,.072],[v+.026,.258,.357,.019]],0x704b33)
    }
  }
  rise('head',[[.79,-.193,.01,.004],[.863,-.232,.016,.078],[.935,-.238,-.019,.119],[.978,-.15,-.042,.037]],0x513624)
  const e=[-.327,-.356,-.394,-.423][n]
  rise('bent-arm',[[.712,-.111,.012,.029],[.768,e+.122,.018,.109],[.835,e+.045,-.051,.134],[.901,e,-.171,.128],[.953,e+.042,-.085,.104],[.981,-.231,-.073,.012]],0x735038)
  return {cut,components}
}

// Hammer 67.40.06766, cast 5/7. North terrace, two views (2011
// oblique and Hammer frontal). Local +X runs south along the plate.
function mooreThree(g,id,site){
  const {grade,block,contact,face,grid,indices,beam,post,oval}=g
  const {cos,sin,PI,pow,sign,abs}=Math
  const components=[]
  let start=0
  function part(label){
    components.push({id:id+'/'+label,start,count:indices.length-start,glass:false,lightSource:false})
    start=indices.length
  }
  if(site){
    // Bands of small brick pavers between concrete panels. Leave the
    // four planting cuts and the decomposed granite beneath the bronze.
    function tile(x,z,w,d,tint,h=.026){
      const p=(a,b)=>[a,grade(a,b)+h,b]
      face([p(x,z),p(x,z+d),p(x+w,z+d),p(x+w,z)],tint)
    }
    for(let i=-3;i<3;i++)for(let j=-5;j<5;j++){
      const x=i*1.776,z=j*1.776
      const soil=(i===-2||i===1)&&(j===-4||j===3)
      const sand=abs(i+.5)<1&&abs(j+.5)<1
      tile(x,z,1.776,1.776,soil?0x806849:sand?0xd0b897:0xbda99a)
      if(soil||sand)continue
      for(let k=0;k<8;k++){
        tile(x+.222*k,z,.217,.119,k%3?0x9d735b:0x96634d,.033)
        tile(x,z+.222*k+.12,.119,.202,k%2?0xa77865:0x936353,.033)
      }
      for(let a=0;a<2;a++)for(let b=0;b<2;b++)
        tile(x+.12+.828*a,z+.12+.828*b,.819,.819,(i+j+a+b)%3?0xcac3b9:0xc4bfb7,.034)
    }
    for(const s of [-1,1]){
      block(s*1.84,.146,0,.089,.283,1.94,0x4d5051)
      block(s*1.947,.158,0,.39,.039,1.93,0x707473,0,-s*.66)
    }
    part('north-terrace')
    // Erythrina caffra, UCLA Campus Plants marker 734 farther west.
    // Texture, fork habit and bed rhythm inferred from the terrace photos.
    for(const side of [-1,1])for(const end of [-1,1]){
      const x=side*2.664,z=end*6.216,y=grade(x,z)
      const at=(a,r,h)=>[x+sin(a)*r,y+h,z+cos(a)*r]
      const root=at(0,0,-.12),fork=at(side,.17,.88)
      beam(root,fork,.43,0x8e8272,.31,10)
      post(x,z,.41,2.36)
      for(let j=0;j<6;j++){
        const a=j*2.4+end*.41+side,r=2.55+.6*cos(9*j+side),h=4.82+sin(j*7+end)
        beam(at(a,.12,.42),at(a,.84,.019),.19,0x857969,.044,7)
        const elbow=at(a,.55,1.89+.25*cos(j)),knee=at(a+.09,r*.55,h*.72)
        beam(fork,elbow,.23,0x9c9083,.175,9)
        beam(elbow,knee,.178,0x9d958b,.106,8)
        for(const turn of [-1,1]){
          const b=a+.38*turn,tip=at(b,r,h+.38*turn)
          beam(knee,tip,.106,0x93887b,.044,7)
          for(let k=0;k<3;k++){
            const crown=at(b+.21*(k-1),r+.56*cos(k*7+a),h+.61+.51*sin(k*8+b))
            beam(tip,crown,.037,0x756659,.009,5)
            oval(...crown,1.22+.25*cos(j),.68,1.13,[0x536b38,0x647943,0x445f36][k],.24*turn,.1,8)
            for(let m=0;m<4;m++){
              const [u,v,w]=crown,t=m*1.63+b
              const leaf=(q,r,h)=>[u+r*cos(q),v+h,w+r*sin(q)]
              face([leaf(t,.68,-.24),leaf(t-.13,1.06,-.27),leaf(t,1.21,-.4),leaf(t+.14,1,-.29)],0x7a8a4a)
            }
          }
        }
      }
      part('erythrina-caffra-'+side+'-'+end)
    }
  }
  const y=.392
  block(0,.111,0,3.24,.455,1.56,0x373532)
  block(0,.362,0,3.58,.06,1.79,0x44483f)
  contact(0,0,3.58,1.79,y)
  contact(-.773,.02,1.34,1.12,y+.39,0,y)
  contact(-.95,.015,.91,.8,y+1.07,0,y+.39)
  contact(-.956,0,.36,.37,y+1.524,0,y+1.07)
  contact(.813,0,1.25,1.372,y+.94,0,y)
  contact(.796,0,.865,1.04,y+1.077,0,y+.94)
  part('plate')
  const cut=start
  const cool=0x394543,green=0x3b4b46,shadow=0x2b3535
  const curve=(a,p)=>sign(a)*pow(abs(a),p)
  // A continuous, rounded annulus leaves a real opening under the arm.
  // Outer shoulder, lower edge, aperture, mid-plane and local depth.
  const ring=[
    [-1.44,.049,-1.117,.295,.063,.29],[-.997,.014,-.973,.303,.123,.349],
    [-.563,.026,-.783,.295,.157,.321],[-.131,.023,-.629,.283,.11,.364],
    [-.071,.411,-.581,.341,.081,.341],[-.538,.417,-.622,.409,.045,.191],
    [-.412,.89,-.712,.524,-.043,.317],[-.334,1.024,-.794,.534,-.102,.354],
    [-.551,1.109,-.899,.565,-.12,.386],[-.917,1.094,-1.031,.555,-.077,.391],
    [-1.289,1.088,-1.111,.497,.034,.373],[-1.433,.939,-1.137,.421,.092,.343],
    [-1.393,.626,-1.142,.344,.13,.261]
  ]
  function interp(rows,u,wrap){
    const m=rows.length,i=Math.floor(u),t=u-i
    const row=j=>rows[wrap?(j+m)%m:Math.max(0,Math.min(m-1,j))]
    return row(i).map((b,k)=>{
      const a=row(i-1)[k],c=row(i+1)[k],d=row(i+2)[k]
      return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
    })
  }
  grid(117,32,(u,v)=>{
    const [a,b,c,d,z,r]=interp(ring,u*ring.length,true),t=2*PI*v
    const f=.5+.5*curve(cos(t),.66)
    return [c+(a-c)*f,y+d+(b-d)*f,z+r*curve(sin(t),.73)+.005*sin(119*u+12*sin(t))]
  },cool)
  part('pierced-shoulder')
  // Successive transverse sections. The knee turns sharply back under
  // itself. Its lower edge is separate from the smaller block below.
  function cast(label,rows,color,exponent,flute){
    grid((rows.length-1)*6,48,(u,v)=>{
      const [a,b,c,w,d]=interp(rows,u*(rows.length-1),false)
      const t=2*PI*v,r=1+flute*(.6*sin(17*t+u)+.41*sin(23*t-u*2))+.006*cos(133*u+4*sin(t))
      return [a+w*r*curve(cos(t),exponent),y+b,c+d*r*curve(sin(t),exponent)]
    },color)
    part(label)
  }
  cast('neck-and-head',[
    [-.96,.96,-.06,0,0],[-.947,1.076,-.074,.202,.167],[-.933,1.23,-.044,.104,.102],
    [-.874,1.412,-.027,.141,.146],[-.884,1.493,-.046,.12,.099],[-.909,1.524,-.049,0,0]
  ],green,.83,.021)
  cast('far-knee',[
    [1.028,.002,-.303,0,0],[1.03,.013,-.312,.397,.323],[.947,.33,-.337,.356,.333],
    [.809,.828,-.279,.371,.338],[.695,.985,-.214,.39,.337],[.693,1.045,-.146,0,0]
  ],shadow,.36,.034)
  cast('fold',[
    [.308,.368,-.071,0,0],[.211,.411,-.057,.347,.185],[.288,.503,-.071,.536,.21],
    [.433,.783,.007,.624,.301],[.641,.972,.033,.391,.331],[.761,1.066,.021,0,0]
  ],cool,.56,.025)
  cast('near-knee',[
    [.655,.002,.255,0,0],[.668,.018,.27,.464,.391],[.563,.179,.222,.416,.351],
    [.652,.321,.246,.326,.343],[.728,.438,.273,.317,.382],[.714,.581,.201,.238,.307],
    [.657,.896,.23,.313,.34],[.729,1.019,.183,.247,.239],[.799,1.074,.123,0,0]
  ],green,.42,.041)
  return {cut,components}
}
