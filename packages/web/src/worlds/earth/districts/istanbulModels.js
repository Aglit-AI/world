import {G} from '../../../core.js';
import {beddingPlants} from './beddingPlants.js';
import {box as solid} from '../../../mechanics/climb/solids.js';
import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Sculptural studies in World metres. See istanbulArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// Approximate central pedestrian strip along the Hippodrome axis.
// Cross-track east, along-track northeast from the Serpent Column.
// Use the same boundary for the planting mask and the flush stonework.
const axis=Math.atan2(23.45,29.0);
const court=(u,v)=>[u*cos(axis)+v*sin(axis),u*sin(axis)-v*cos(axis)];
// OpenFreeMap 20261227_080001_pt, z14/9510/6142. Local metres
// across and along the Hippodrome from the Serpent Column. Preserve the
// lawn corners at 46–69 m and 78–101 m and the crossing at 74 m.
const south=-47, north=51;
const seats=[-26,-14,14,26], northSeats=[57,64,85,93,113,139,166,182];
const outline=[[-9,south],[9,south],[9,48],[8.5,69],[8.5,186],[9.5,200],
  [10.5,204],[10.5,212],[5,217.5],[-3.5,217.5],[-9,212],[-9,204],
  [-7.5,200],[-7.5,186],[-8,78],[-8,46],[-9,43]];
const octagon=(ctx,r)=>{
  ctx.beginPath();
  for(let j=0;j<8;j++){
    const a=(j+.5)*PI/4;
    ctx.lineTo(.8+r*sin(a),208.29+r*cos(a));
  }
  ctx.closePath();
};
istanbul.pavingOutline=id=>id==='istanbul-415157636'?outline.map(p=>court(...p)):null;
istanbul.pavingFinish=(id,x,z)=>id!=='istanbul-415157636'?null:ctx=>{
  ctx.translate(x,z);
  ctx.transform(cos(axis),sin(axis),sin(axis),-cos(axis),0,0);
  // The road painter clips by cell. Also clip to the actual perimeter.
  ctx.beginPath();
  for(const [u,v] of outline)ctx.lineTo(u,v);
  ctx.closePath();ctx.clip();
  ctx.fillStyle='#c7bcb1';
  ctx.fillRect(-10,south,21,218-south);
  ctx.strokeStyle='#958e87';ctx.lineWidth=1.35;ctx.stroke();
  ctx.fillStyle='#958e87';
  for(const side of [-1,1]){
    ctx.fillRect(side*6.2-.2,south,.4,200-south);
    for(const v of [...seats,...northSeats])ctx.fillRect(side*7.15-.68,v-1.65,1.36,3.3);
  }
  for(let v=-24;v<=24;v+=8)if(v)ctx.fillRect(-6.2,v-.23,12.4,.46);
  ctx.strokeStyle='#a49a90';ctx.lineWidth=.55;
  for(const [u,v,r] of [[.5,-36.6,6.5],[0,0,3.4],[.1,38,6.4]]){
    ctx.beginPath();ctx.arc(u,v,r,0,tau);ctx.stroke();
  }
  // Keep the transverse paths legible between bays of warm grey stone.
  for(const v of [north,74,104,126,158,190]){
    ctx.fillStyle='#d6cec1';ctx.fillRect(-9,v-1.6,19,3.2);
    ctx.fillStyle='#998e84';
    for(const d of [-1,1])ctx.fillRect(-9,v+d*1.6-.21,19,.42);
  }
  octagon(ctx,9.2);ctx.fillStyle='#ddd3c4';ctx.fill();
  ctx.strokeStyle='#93867b';ctx.lineWidth=.62;ctx.stroke();
  octagon(ctx,6.1);ctx.lineWidth=.4;ctx.stroke();
};

// Sultan Ahmet Parkı. OpenFreeMap 20261227_080001_pt, 14/9510/6142.
// The circular water polygon and the surrounding footpath are distinct.
// The basin's measured bounding box is 25.69 m square. Stone courses,
// nozzle arrangement, show timing and side paths' widths are estimates.
const parkCentre=[97.404,300.602];
const parkRoute=[[.9,215.32],[-.35,252],[27,253],[29,263],[46,297],[80,300]];
// Follow the mapped two arms around the park lawns and join the
// east-west walk on Ayasofya Meydanı. End before the building footprints.
const parkWalks=[
  parkRoute,
  [[115,302],[128.5,302.7],[125,339],[114,338],[110,345],[105,349],[97,352],[93,352]],
  [[46,297],[60,334],[70,335],[75,344],[79,348],[85,351],[93,352]],
  [[93,352],[87,375],[83,406]],
  [[45,373],[87,375],[128,378],[125,403]],
  [[125,339],[123,357],[128,357.5],[128,378]],
  [[59,374],[54,405]]
];
istanbul.sideCourts=function*(id,x,z){
  if(id!=='istanbul-415157636')return;
  const at=(u,v)=>{
    const [a,b]=court(u,v);
    return [x+a,z+b];
  };
  for(const [branch,walk] of parkWalks.entries())for(let j=1;j<walk.length;j++){
    const [a,b]=at(...walk[j-1]),[e,f]=at(...walk[j]);
    const length=Math.hypot(e-a,f-b),c=(e-a)/length,s=(f-b)/length;
    const corner=(u,v)=>[a+c*u-s*v,b+s*u+c*v];
    yield {source:id+'/park-walk/'+branch+'/'+j,local:true,
      points:[corner(-1.8,-2),corner(length+1.8,-2),corner(length+1.8,2),corner(-1.8,2)],
      finish(ctx){
        ctx.translate(a,b);ctx.rotate(Math.atan2(s,c));
        ctx.fillStyle='#d5c8b8';ctx.fillRect(-1.8,-2,length+3.6,4);
        ctx.fillStyle='#948980';
        for(const v of [-1.95,1.55])ctx.fillRect(0,v,length,.4);
      }};
  }
  const [cx,cz]=at(...parkCentre);
  const ring=r=>Array.from({length:64},(_,i)=>[cx+r*sin(i*tau/64),cz+r*cos(i*tau/64)]);
  // Only replace the uniquely matching lake. Keep fishing and swimming
  // enabled on every other water feature in the tile.
  yield {source:id+'/park-basin',local:true,points:ring(12.85),basin:true,surfaceBuilt:true};
  yield {source:id+'/park-ring',local:true,points:ring(18.65),finish(ctx){
    ctx.translate(cx,cz);
    ctx.fillStyle='#d5c8b8';ctx.beginPath();ctx.arc(0,0,18.65,0,tau);ctx.fill();
    ctx.strokeStyle='#a4998a';ctx.lineWidth=.52;
    for(const r of [14.3,18.25]){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()}
    for(let i=0;i<24;i++){
      ctx.rotate(tau/24);ctx.fillStyle='#b7a995';ctx.fillRect(-.18,14.5,.36,3.5);
    }
  }};
};

// The z14 flowerbed polygons are mapped. The planting rotation is
// illustrative, kept separate from observations and collecting.
const beds=[
  [[115.27,308.97],[117.08,313.9],[120.03,314.55],[122.3,311.75],[122.24,308.23],[119.93,307.51]],
  [[107.6,281.9],[112.32,281.08],[113.67,278.69],[112.07,275.66],[108.55,275.71],[107.13,277.46]]
];
function parkBed({x,z,ring:boundary},ground,{parent}){
  const ring=boundary.map(([east,south])=>[east-x,south-z]);
  const month=Math.floor(G.sys.real?.climate?.monthPosition??new Date().getUTCMonth());
  const species=month===2||month===3?'Tulipa gesneriana':
    month>=4&&month<=9?'Begonia × semperflorens-cultorum':'Viola × wittrockiana';
  const plant=beddingPlants.get(species),base=ground(x,z);
  const height=(a,b)=>ground(x+a,z+b)-base+.075;
  const bed=sculpture(x,z,ground);
  const edge=ring.map(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length],len=Math.hypot(c-a,d-b);
    const p=[a,height(a,b),b],q=[c,height(c,d),d];
    bed.face([[0,height(0,0),0],p,q],i%2?'#715140':'#694838');
    bed.face([p,q,[c,q[1]-.23,d],[a,p[1]-.23,b]],'#553e32');
    return (u,v)=>((u-a)*(d-b)-(v-b)*(c-a))/len;
  });
  const sign=Math.sign(edge[0](0,0));
  function geometry(g){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
    geo.setIndex(g.indices);geo.computeVertexNormals();
    return geo;
  }
  const finish=()=>new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const soil=new T.Mesh(geometry(bed),finish());
  soil.position.set(x,base,z);soil.receiveShadow=true;
  soil.geometry.addEventListener('dispose',()=>soil.material.dispose());
  parent.add(soil);
  const rows=[[],[]];
  for(let j=-14;j<=14;j++)for(let i=-14;i<=14;i++){
    const a=.34*(i+.5*(j&1)),b=.31*j;
    if(edge.some(distance=>sign*distance(a,b)<.15))continue;
    const phase=i*3.79+j*5.16,scale=.93+.13*sin(phase);
    const m=new T.Matrix4().makeRotationY(phase).scale(new T.Vector3(scale,scale,scale));
    m.setPosition(a,height(a,b)-.02,b);
    rows[Math.hypot(a,b)<1.58?0:1].push(m);
  }
  rows.forEach((matrices,band)=>{
    if(!matrices.length)return;
    const g=sculpture(0,0,()=>0);
    plant.draw(g,plant.height,band);
    const mesh=new T.InstancedMesh(geometry(g),finish(),matrices.length);
    mesh.position.set(x,base,z);mesh.receiveShadow=true;
    matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.addEventListener('dispose',()=>{mesh.geometry.dispose();mesh.material.dispose()});
    parent.add(mesh);
  });
}

function parkFountain({x,z},ground,{parent,lighting},store,offset){
  const {vertices,rgb,indices,base,grade,block,disk,tube,post,hoop}=sculpture(x,z,ground,store,offset);
  const count=80,outer=13.27;
  let low=0,high=0;
  for(let i=0;i<count;i++){
    const a=i*tau/count,h=grade(outer*sin(a),outer*cos(a));
    low=Math.min(low,h);high=Math.max(high,h);
  }
  const surface=high+.37,lip=surface+.18;
  disk(0,0,low-.22,surface-low+.19,13.1,'#887e73',13.1,count);
  for(let j=0;j<count;j++){
    const a=tau*j/count;
    block(12.94*sin(a),lip-.07,12.94*cos(a),1.025,.14,.66,j%3?'#d9d2c3':'#c9c2b5',a);
    block(12.89*sin(a),surface-.018,12.89*cos(a),1.03,.14,.59,'#56898b',a);
  }
  post(0,0,outer,lip);
  const water=vertices.length/3;
  disk(0,0,surface-.035,.05,12.62,'#4899a3',12.62,count);
  // The curved streams share a single clock. Scale only their height,
  // preserving both ends at the surface as the pressure changes.
  const jets=vertices.length/3;
  for(const [n,start,end,height] of [[36,10.65,6.35,2.05],[18,4.85,1.65,3.4],[9,.56,.93,5.25]]){
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      const points=Array.from({length:9},(_,j)=>{
        const t=j/8;
        return radial(a,start+(end-start)*t,surface+4*height*t*(1-t));
      });
      tube(points,n===9?.079:.049,'#d2f6ff',false,4,15);
      hoop(sin(a)*end,surface+.037,cos(a)*end,.29,.035,'#a3dddd',PI/2,0,12);
    }
  }
  const geo=new T.BufferGeometry(),flow=new Float32Array(vertices.length/3);
  flow.fill(1,water,jets);flow.fill(2,jets);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('flow',new T.BufferAttribute(flow,1));
  geo.setIndex(indices);geo.computeVertexNormals();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:43});
  const clock={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.parkTime=clock;
    shader.uniforms.parkLevel={value:surface};
    shader.uniforms.parkNight=lighting?.night||{value:0};
    shader.vertexShader='attribute float flow; uniform float parkTime,parkLevel; varying vec3 parkWater;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float phase=length(position.xz)*.57;
        if(flow>1.5)transformed.y=parkLevel+(position.y-parkLevel)*(.82+.18*sin(parkTime*1.65+phase));
        parkWater=vec3(position.xz,flow);
      `);
    shader.fragmentShader='uniform float parkTime,parkNight; varying vec3 parkWater;\n'+
      shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if(parkWater.z>.5){
          float r=length(parkWater.xy);
          float wave=.5+.5*sin(7.*r-3.*parkTime+sin(parkWater.x*3.+parkTime));
          vec3 hue=mix(vec3(.04,.32,1.),vec3(.94,.06,.52),.5+.5*sin(.59*parkTime+.34*r));
          float strength=parkWater.z>1.5?.72:.13+.12*wave;
          totalEmissiveRadiance+=parkNight*hue*strength+vec3(.018,.055,.063)*wave;
        }
      `);
  };
  const mesh=new T.Mesh(geo,material);
  mesh.position.set(x,base,z);mesh.receiveShadow=true;
  mesh.onBeforeRender=()=>{clock.value=performance.now()*.001};
  geo.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}

// Each fixture belongs to the block under its feet. Neither the Journal
// nor a distant sculpture mesh should retain seating or lamp instances.
istanbul.courtSites=function*(id,x,z){
  if(id!=='istanbul-415157636')return;
  function site(u,v,type,yaw){
    const [a,b]=court(u,v),ref=id+'/'+type+'/'+u+'/'+v;
    const p={x:x+a,z:z+b,id:ref,type,yaw};
    if(type!=='lamp')return {...p,kind:'monument',draw:streetFitting,
      components:[{id:ref+'/body',glass:false,lightSource:false}]};
    return {...p,kind:'lamp',streetStyle:{pole:'#304139',lampHeight:4.15},
      components:[{id:ref+'/housing',glass:false,lightSource:false},
        {id:ref+'/globe',glass:true,lightSource:true,light:{kind:'lantern',
          floor:'outdoor',position:[a,4.15,b],color:'#ffe5bc',control:'dusk',group:'hippodrome'}}]};
  }
  for(const d of [-1,1]){
    const yaw=-axis-d*PI/2;
    for(const v of [...seats,...northSeats])yield site(d*7.15,v,'bench',yaw);
    // Estimated intervals along the furnished sides, clear of junctions.
    for(const v of [-33,-6,33,48,68,81,99,119,145,174,196])
      yield site(d*7.15,v,'lamp',yaw);
  }
  yield site(16.07,74.01,'cycle-stand',-axis+PI/2);
  yield site(5.33,190.5,'litter-bin',-axis);
  const [u,v]=parkCentre;
  for(const polygon of beds){
    const a=polygon.reduce((sum,p)=>sum+p[0],0)/polygon.length;
    const b=polygon.reduce((sum,p)=>sum+p[1],0)/polygon.length;
    const ring=polygon.map(([u,v])=>{
      const [east,south]=court(u,v);
      return [x+east,z+south];
    });
    yield {...site(a,b,'seasonal-bed',0),ring,draw:parkBed};
  }
  yield site(79,362,'cycle-stand',-axis);
  for(const [a,b] of [[63,330],[82,343],[106,345],[132,326],[96,366],[67,378],[111,381]])
    yield site(a,b,'lamp',-axis);
  const fountain=site(u,v,'park-fountain',0);
  yield {...fountain,draw:parkFountain,components:[
    ...fountain.components,
    {id:fountain.id+'/nozzles',glass:true,lightSource:true,light:{kind:'underwater',
      floor:'outdoor',position:[0,.37,0],color:'#509dff',control:'dusk',group:'sultan-park'}}
  ]};
  // Leave both east and west paths unobstructed.
  for(const j of [1,3,5,7,9,11,13,15]){
    const a=j*PI/8,du=17.95*sin(a),dv=17.95*cos(a);
    const [dx,dz]=court(du,dv);
    yield site(u+du,v+dv,'bench',Math.atan2(-dx,-dz));
  }
  for(const [a,b] of [[-2.7,232],[3,248],[23,256],[34,281],[52,301],[72,296]])
    yield site(a,b,'lamp',-axis);
};

function streetFitting({x,z,yaw,type},ground,{box,parent,addBench},store,offset){
  const c=cos(yaw),s=sin(yaw),base=ground(x,z)+.082;
  const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
  function part(u,h,v,w,height,d,color){
    const [a,b]=at(u,v);
    box(a,base+h,b,w,height,d,yaw,color);
  }
  function hit(u,v,w,d,h){
    if(!store)return;
    const [a,b]=at(u,v);
    store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,-Infinity,base+offset.y+h,'thing',{fixed:true}));
  }
  const iron='#344248',slats=['#99573c','#ae704a','#8f5035','#a66341'];
  if(type==='cycle-stand'){
    for(const u of [-1.2,-.4,.4,1.2]){
      for(const v of [-.35,.35]){
        part(u,.33,v,.055,.91,.055,'#858d8e');
        part(u,.024,v,.16,.048,.16,iron);
      }
      part(u,.79,0,.058,.058,.755,'#97a1a3');
      hit(u,0,.063,.755,.82);
    }
    return;
  }
  if(type==='litter-bin'){
    part(0,.31,0,.48,.82,.48,iron);
    for(const k of [-1,1])for(let i=-2;i<=2;i++){
      part(i*.096,.37,k*.25,.078,.65,.03,slats[(i+2)%4]);
      part(k*.25,.37,i*.096,.03,.65,.078,slats[(i+2)%4]);
    }
    for(const k of [-1,1])part(k*.228,.8,0,.045,.22,.47,iron);
    part(0,.925,0,.59,.075,.59,iron);hit(0,0,.55,.55,.96);
    return;
  }
  for(let i=0;i<4;i++){
    part(0,.445,(i-1.5)*.126,2.32,.05,.113,slats[i]);
    part(0,.56+i*.116,-.265,2.32,.1,.044,slats[3-i]);
  }
  for(const u of [-.91,.91]){
    part(u,.391,0,.07,.065,.56,iron);
    for(const v of [-.18,.18]){
      const low=ground(...at(u,v))-base-.06;
      part(u,(low+.39)/2,v,.067,.39-low,.076,iron);
      part(u,.033,v,.144,.066,.144,iron);
    }
    part(u,.66,-.294,.056,.60,.054,iron);
    part(u,.535,.18,.05,.29,.05,iron);
    part(u,.68,-.05,.068,.046,.48,iron);
  }
  hit(0,0,2.32,.5,.47);
  hit(0,-.283,2.32,.08,.965);
  if(store&&addBench){
    const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(2.32/2.78,.47/.52,1));
    matrix.setPosition(x,base,z);
    addBench(parent,matrix,offset);
  }
}

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function istanbul({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],iron='#45515a';
  const cream='#e1d4ba',grey='#92908b';
  const graphite='#35383b';
  let seed=197568;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  function plate(points,d,col,rim,back=col){
    const q=points.map(p=>add(p,d));
    face(points,col);face(q.slice().reverse(),back);
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length;
      face([points[i],points[j],q[j],q[i]],rim);
    }
  }
  function bar(p,q,w,d,col,twist=0){
    const a=vec(p),b=vec(q),delta=b.clone().sub(a),length=delta.length();
    if(length<.0001)return;
    const center=a.lerp(b,.5),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    shape(new T.BoxGeometry(w,length,d).rotateY(twist).applyQuaternion(turn).translate(center.x,center.y,center.z),col);
  }

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
  // Stacked cross sections for masonry and drapery. A level is
  // [height,xRadius,zRadius,xOffset,zOffset]. Stagger folds with height.
  function profiles(rows,ink,n=24,pleats=0){
    const at=(row,a)=>{
      const [h,w,d,x=0,z=0]=row,f=1+pleats*cos(13*a+.48*h);
      return [x+w*f*sin(a),h,z+d*f*cos(a)];
    };
    grid(n,rows.length-1,(u,v)=>at(rows[Math.round(v*(rows.length-1))],tau*u),ink);
    face(path(n,u=>at(rows.at(-1),u*tau)),ink);
    face(path(n,u=>at(rows[0],-u*tau)),ink);
  }
  function pedestal(levels){
    for(const [y,w,d,h,col] of levels)block(0,y+h/2,0,w,h,d,col);
  }
  // Use short marks for the fine type on plaques. Selected short labels
  // have separate stroke geometry to remain legible in the street.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.12);
    block(a,(h+g)/2,b,w,h-g,d,ink);
    contact(a,b,w,d,h);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  // Low-facet face with an actual brow, cheeks, nose and chin.
  function head(x,y,z,s,ink,shadow=darkBronze,stare=graphite,tilt=0){
    const p=(a,h,d)=>[x+s*a,y+s*(h*cos(tilt)-d*sin(tilt)),z+s*(d*cos(tilt)+h*sin(tilt))];
    oval(x,y,z,.409*s,.538*s,.446*s,ink,0,tilt,11);
    oval(...p(0,-.236,.167),.32*s,.298*s,.281*s,ink,0,tilt,9);
    beam(p(0,-.306,0),p(0,-.863,0),.201*s,ink,.267*s,9);
    for(const k of sides){
      oval(...p(k*.398,-.031,0),.062*s,.116*s,.076*s,ink,0,0,7);
      bar(p(k*.043,.053,.431),p(k*.276,.063,.341),.061*s,.054*s,shadow);
      bar(p(k*.071,-.017,.436),p(k*.224,-.017,.393),.031*s,.026*s,stare);
    }
    facet(p(0,-.064,.431),.082*s,.179*s,.119*s,ink);
    bar(p(-.102,-.287,.446),p(.102,-.287,.446),.029*s,.036*s,shadow);
  }
  // A low-facet cross-section for small figurative details.
  const chip=(p,q,r,tint,end=r)=>{
    const d=vec(q).sub(vec(p)).normalize(),e=new T.Vector3(0,0,1);
    if(Math.abs(d.z)>.92)e.set(1,0,0);
    const a=d.clone().cross(e).normalize(),b=a.clone().cross(d);
    const ring=(c,w)=>sides.flatMap(k=>[add(c,a.clone().multiplyScalar(k*w).toArray()),add(c,b.clone().multiplyScalar(k*w).toArray())]);
    const l=ring(p,r),m=ring(q,end);
    face(l,tint);face(m.slice().reverse(),tint);
    for(let j=0;j<4;j++){
      const u=(j+1)%4;
      face([l[j],l[u],m[u],m[j]],tint);
    }
  };
  const prism=(foot,top,c)=>{
    face(foot,c);face(top.slice().reverse(),c);
    for(let j=0;j<foot.length;j++){
      const next=(j+1)%foot.length;
      face([foot[j],foot[next],top[next],top[j]],c);
    }
  };
  function palm(p,s,col){
    oval(...p,s*.624,s*.241,s*.667,col,0,0,8);
    for(let j=-1;j<=2;j++)bar(add(p,[s*j*.216,0,.009]),add(p,[s*j*.246,s*.131,s*(.784-.103*Math.abs(j))]),s*.152,s*.137,col);
  }
  const brass='#cd9b46',pale='#f1e7ce',shadow='#6a6257',steel='#868d92',indigo='#35526e';
  // Portrait work uses head-height units. The rings narrow at the temples,
  // turn under the jaw and carry the nose, eyelids and lips in real relief.
  function portrait([x,y,z],s,ink,dark,round=.4,lobes=.14,shut=false){
    const p=(a,b,d)=>[x+a*s,y+b*s,z+d*s];
    const rows=[[-.496,.164,.192,.174],[-.438,.262,.277,.117],[-.283,.337,.366,.054],
      [-.142,.383,.411,.008],[-.026,round,.421,.003],[.081,round,.427,0],
      [.22,round*.977,.412,-.021],[.364,round*.799,.346,-.046],[.456,.207,.226,-.049],[.5,.06,.09,-.033]];
    profiles(rows.map(([b,w,d,v])=>[y+b*s,w*s,d*s,x,z+v*s]),ink,24);
    for(let k of sides){
      oval(...p(k*round,-.094,.015),.066*s,lobes*s,.075*s,ink,.069*k,0,10);
      oval(...p(k*round,-.085,.063),.027*s,.069*s,.021*s,dark,0,0,7);
      const lid=t=>p(k*(.047+.207*t),.003-.019*sin(t*PI)+.015*t,.423-.091*t);
      tube(path(7,t=>lid(7*t/6)),.012*s,dark,false,5,7);
      tube(path(7,t=>p(k*(.053+.226*t),.058+.032*sin(t*PI*1.171),.429-.11*t)),.023*s,ink,false,5,8);
      if(!shut)oval(...p(.126*k,.008,.397),.023*s,.017*s,.017*s,dark,0,0,7);
      oval(...p(k*.112,-.125,.352),.126*s,.079*s,.054*s,ink,k*.377,0,9);
      oval(...p(k*.058,-.188,.441),.037*s,.026*s,.044*s,ink,0,0,8);
    }
    prism([p(-.043,.079,.391),p(.043,.079,.391),p(0,.073,.444)],
      [p(-.073,-.183,.388),p(.074,-.183,.388),p(0,-.206,.546)],ink);
    oval(...p(0,-.321,.411),.091*s,.024*s,.023*s,ink,0,0,9);
    tube(path(9,u=>p(.25*(u-.453),-.304+.017*cos(2*PI*u),.427-.027*cos(tau*u))),.009*s,dark,false,5,9);
    beam(p(0,-.274,0),p(0,-.821,0),.193*s,ink,.28*s,14);
  }
  function toes(a,b,z,r,ink){
    oval(a,b+.066*r,z,.152*r,.078*r,.304*r,ink,0,0,12);
    for(let j=0;j<5;j++)oval(a+(j-2)*.051*r,b+.044*r,z+(.248-.01*j)*r,.028*r,.039*r,.058*r,ink,0,0,7);
  }
  function hand(p,s,k,ink,raised=true){
    const [a,h,b]=p,d=raised?1:-1;
    oval(a,h,b,.19*s,.216*s,.084*s,ink,0,0,10);
    for(let j=0;j<4;j++){
      const x=a+k*.079*s*(j-1.5);
      beam([x,h+.129*d*s,b],[x+(x-a)*.197,h+(.455-.037*Math.abs(1-j))*d*s,b+.043*s],.043*s,ink,.029*s,8);
    }
    beam([a-k*.117*s,h-.079*d*s,b],[a-k*.24*s,h+.177*d*s,b+.105*s],.057*s,ink,.043*s,8);
  }

  // The stations below have their own stances and silhouettes. These
  // smaller details keep faces and hand poses readable from the pavement.
  function pointHand(p,q,s,ink){
    const d=vec(q).sub(vec(p)).normalize(),u=new T.Vector3(0,1,0);
    if(Math.abs(d.y)>.88)u.set(1,0,0);
    const t=d.clone().cross(u).normalize();
    const at=(a,b,c)=>vec(p).addScaledVector(d,a*s).addScaledVector(t,b*s).addScaledVector(u,c*s).toArray();
    beam(p,at(.517,0,0),s*.246,ink,s*.304,8);
    beam(at(.378,.113,.099),q,s*.134,ink,s*.077,7);
    for(let j=0;j<3;j++)beam(at(.482,.152-j*.133,-.067),at(.519,.168-j*.147,-.291),.085*s,ink,.078*s,6);
    beam(at(.11,.099,.096),at(.521,.053,.162),.103*s,ink,.075*s,7);
  }
  function shoe([a,h,b],s,c){
    oval(a,h+.08*s,b+.083*s,.112*s,.091*s,.231*s,c,0,.077,10);
    block(a,h+.033*s,b+.087*s,.182*s,.041*s,.393*s,c);
  }
  function plaque(a,y,b,w,h,c=graphite,letters=brass,n=5){
    block(a,y,b,w,h,.052,c);
    for(let k of sides){
      block(a+k*.472*w,y,b+.028,.018,.931*h,.008,letters);
      block(a,y+k*.446*h,b+.028,.96*w,.013,.008,letters);
    }
    marks(a,y,b+.033,.723*w,.587*h,n,letters);
  }
  // Origins for figures use ankle height rather than the absolute base.
  function figure(t,a,h,b,turn=0){
    frame(a*cos(t)+b*sin(t),b*cos(t)-a*sin(t),t+turn);
    return (x,y,z)=>[x,y+h,z];
  }
  const black='#2c2a27',cast='#58463b',glint='#795f4c',oxide='#3a3732',mint='#759488';
  const paleStone='#d1c9b8',red='#a84933';
  const rect=(y,w,d,a=0,b=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[a+x*w/2,y,b+z*d/2]);

  // Clothing follows the gesture of the trunk. Buttons, lapels and hems
  // sit on the same local centreline as the weight-bearing leg.
  function lapels(p,s,c,d){
    const at=(x,y,z)=>add(p,[x*s,y*s,z*s]);
    face([at(-.37,.86,.338),at(.34,.88,.34),at(0,.055,.628)],d);
    for(const k of sides){
      const v=(x,y,z)=>at(k*x,y,z);
      face([v(.327,.94,.303),v(.774,.711,.424),v(.548,.557,.504),v(.681,.47,.479),v(.023,-.146,.686)],c);
      bar(v(.385,.924,.317),v(.037,-.091,.671),.046*s,.059*s,c);
    }
    bar(at(0,.725,.416),at(0,.104,.637),s*.118,s*.081,c);
    for(let j=0;j<3;j++)oval(...at(.016,-.125-j*.282,.624-.027*j),s*.045,s*.047,s*.043,d,0,0,7);
  }
  function trousers(hip,knee,ankle,r,c,d){
    limb(hip,knee,ankle,r,c,.647);
    shoe(add(ankle,[0,-r*.711,0]),r*5.3,d);
    for(let j=0;j<3;j++){
      const a=mix(knee,ankle,.791+j*.082);
      beam(add(a,[-.57*r,.13*r,r*.47]),add(a,[r*.55,-.12*r,r*.46]),.103*r,c,.069*r,7);
    }
  }
  function swept(p,s,c,k=1){
    const a=(x,y,z)=>add(p,[k*x*s,y*s,z*s]);
    oval(...a(.009,.33,-.049),s*.401,s*.224,s*.421,c,0,-.155,11);
    for(let j=0;j<5;j++){
      const d=.043*j;
      tube([a(-.373,.089,-.071+d),a(-.303,.33,.171+d*.7),a(.162,.441,.104+d),a(.375,.157,-.091+d)],.039*s,c,false,5,7);
    }
  }
  function stone(y,w,d,h,c,bevel){
    prism(rect(y,w,d),rect(y+h,w-2*bevel,d-2*bevel),c);
  }
  function glyphs(label,x,y,z,h,c){
    const dict={A:'60 02 28 35',D:'06 01 15 57 76',1:'31 17 68',9:'02 25 53 30 58 86',5:'20 03 35 58 86',7:'02 27',
      M:'60 04 42 28',C:'20 06 68',L:'06 68',X:'08 26',' ':'',E:'20 06 68 34',R:'60 02 25 53 48',O:'02 28 86 60',
      F:'60 02 34',J:'02 17 76 63',N:'60 08 82',U:'06 68 82',S:'20 03 35 58 86',T:'02 17',I:'02 17 68',G:'20 06 68 85 54',W:'06 64 48 82',K:'06 32 38',Y:'04 24 47',B:'06 02 28 86 35',P:'06 02 25 53'};
    for(let j=0;j<label.length;j++){
      const p=n=>[x+(j-(label.length-1)/2)*.792*h+(n%3-1)*h*.269,y+(.5-.5*Math.floor(n/3))*h,z];
      for(let pair of (dict[label[j]]||'').split(' '))if(pair)bar(p(+pair[0]),p(+pair[1]),.083*h,.052*h,c);
    }
  }

  const marble='#e3dbce',linen='#f3eee2',ash='#89847e',aged='#b2a28f',sandstone='#cbb394',rose='#aa746b',clay='#955344';
  // Local frames keep relief details square to each side, including
  // oblique bases along the long axis of the old Hippodrome.
  function side(t,d,r=0){
    const a=t+d;
    frame(r*sin(a),r*cos(a),a);
  }
  function wreath(x,h,z,r,c,n=18){
    hoop(x,h,z,r,.094*r,c,0,0,n);
    around(n,a=>{
      const p=(v,r0)=>[x+sin(v)*r0,h+cos(v)*r0,z+.044*r];
      chip(p(a,r*.933),p(a+.208,r*1.19),.088*r,c,.013*r);
    });
  }
  function acanthus(h,r,c,metal=shade){
    const s=(x,y)=>[h+y*r,x*r,x*r];
    profiles([s(.98,0),s(1.103,.131),s(1.075,.298),s(1.224,.89),s(1.42,1.345),s(1.371,1.658)],c,24);
    for(let row=0;row<2;row++)around(10,t=>{
      const a=t+row*PI/10,y=h+(.152+.51*row)*r,k=1.071+.153*row;
      const p=(u,v,b)=>radial(a+u,(k+b)*r,y+v*r);
      for(let j of [-1,0,1]){
        const m=j*.159;
        const pts=[p(m*.29,0,0),p(m-.084,.337,.144),p(m,.629-.123*Math.abs(j),.278),p(m+.084,.337,.144)];
        face(pts,row?c:metal);
        chip(p(m*.23,.129,.05),p(m,.634-.123*Math.abs(j),.278),.048*r,c,.027*r);
      }
    });
    for(let i of sides)for(let j of sides){
      oval(i*r*1.23,h+1.423*r,j*r*1.23,.268*r,.242*r,.283*r,metal,0,0,9);
      hoop(i*r*1.23,h+1.423*r,j*r*1.411,.173*r,.041*r,c,0,0,12);
    }
    block(0,h+1.69*r,0,3.288*r,.239*r,3.288*r,c);
  }

  function flag(p,w,h,c,sway=.188){
    grid(11,4,(u,v)=>add(p,[w*u,-h*v-u*h*.148+.073*h*sin(8*u+v),sway*u*sin(8.16*u+1.41*v)]),c);
  }
  // Low-poly figures for dense groups. Ankle, elbow and hand offsets are
  // given separately for both sides to preserve the gesture of each person.
  function crowd(p,h,ink,back,stance,arms,hat=false){
    const at=(x,y,z)=>add(p,[h*x,h*y,h*z]);
    const section=(y,w,d,z)=>[p[1]+h*y,h*w,h*d,p[0],p[2]+z*h];
    profiles([section(.352,.163,.096,-.016),section(.563,.112,.079,0),section(.764,.156,.079,.02),section(.829,.061,.062,.029)],ink,7);
    facet(at(0,.907,.044),h*.064,h*.084,h*.071,ink);
    chip(at(0,.792,.036),at(0,.891,.039),.039*h,ink);
    chip(at(0,.923,.097),at(0,.895,.12),.013*h,back);
    if(hat)chip(at(0,.958,.026),at(0,1.003,.026),.083*h,back,.071*h);
    for(let j=0;j<2;j++){
      const s=sides[j],a=stance[j],b=arms[j];
      const ankle=at(a[0],.034,a[1]),knee=at(.061*s+.361*a[0],.249,.028+.445*a[1]);
      chip(at(.072*s,.446,0),knee,.061*h,ink,.042*h);
      chip(knee,ankle,.048*h,ink,.034*h);
      chip(ankle,add(ankle,[0,0,.093*h]),.04*h,back,.029*h);
      const e=at(...b.slice(0,3)),v=at(...b.slice(3));
      chip(at(s*.114,.738,.025),e,.051*h,ink,.037*h);
      chip(e,v,.04*h,ink,.027*h);
      facet(v,.034*h,.04*h,.037*h,back);
    }
  }

  // Horse proportions in withers-height units. Lift rotates the upper
  // body around the haunch. Hocks, fetlocks and hooves articulate below.
  function mount(y,s,c,d,lift=0,step=0){
    const p=(x,h,z)=>[s*x,y+s*(.65+(h-.65)*cos(lift)+(z+.342)*sin(lift)),s*(-.342+(z+.342)*cos(lift)-(h-.65)*sin(lift))];
    const limbAt=(a,b,r,k)=>beam(a,b,s*r,c,s*k,7);
    const muscle=(a,w,h,l,t=0)=>oval(...a,s*w,s*h,s*l,c,0,t-lift,10);
    muscle(p(0,.687,-.009),.212,.249,.571);
    muscle(p(0,.746,-.414),.218,.229,.227);
    muscle(p(0,.773,.376),.195,.248,.216);
    limbAt(p(0,.812,.354),p(0,1.269,.624),.201,.095);
    muscle(p(0,1.219,.671),.103,.146,.157,.529);
    limbAt(p(0,1.246,.696),p(0,1.039,.886),.113,.066);
    muscle(p(0,1.034,.871),.082,.066,.073);
    for(let j=0;j<7;j++){
      const u=j/7;
      chip(p(-.042,1.323-.383*u,.56-.383*u),p(-.118,1.258-.369*u,.417-.389*u),s*.07,d,.014*s);
    }
    for(let k of sides){
      chip(p(.067*k,1.305,.645),p(.081*k,1.445,.652),.041*s,c,.003*s);
      facet(p(.097*k,1.238,.742),s*.018,s*.018,s*.017,d);
      facet(p(.058*k,1.054,.913),s*.021,s*.015,s*.023,d);
      const thigh=p(.117*k,.723,-.408),hock=[k*s*.147,y+s*.348,s*(-.553+.069*k)],knee=p(.157*k,.455,-.348);
      const back=[k*s*.135,y+.067*s,s*(-.438+.109*k-.263*lift)];
      limbAt(thigh,knee,.121,.079);limbAt(knee,hock,.081,.042);limbAt(hock,back,.043,.027);
      const bend=lift?1:k<0?step:0,ankle=p(.151*k,.447+.235*bend,.376+.311*bend);
      const fore=lift?p(k*.158,.441+.083*k,.497+.097*k):[.148*k*s,y+s*(.067+.284*bend),s*(.419+.092*k+.129*bend)];
      limbAt(p(.119*k,.75,.382),ankle,.099,.049);
      limbAt(ankle,fore,.047,.025);
      for(let a of [back,fore])beam(a,add(a,[0,-.067*s,.017*s]),s*.045,d,s*.063,7);
      if(!lift)tube([p(k*.054,1.087,.847),p(k*.109,1.212,.676),p(k*.088,1.343,.624)],s*.012,d,false,4,6);
    }
    const tail=[p(0,.87,-.542),p(.019,.733,-.742),p(.109,.398,-.741),p(.112,.219,-.674-.321*lift)];
    for(let j=0;j<3;j++)beam(tail[j],tail[j+1],s*[.046,.079,.092][j],d,s*[.079,.092,.012][j],7);
    return p;
  }
  function marshal(p,s,c,d,point=false,free=false){
    for(const k of sides){
      const knee=p(.232*k,.751,.123),boot=p(.221*k,.474,.031);
      chip(p(k*.071,.968,-.073),knee,.093*s,c,.076*s);
      beam(knee,boot,.079*s,d,.04*s,8);
      oval(...add(boot,[0,0,.052*s]),.048*s,.043*s,.115*s,d,0,0,8);
      if(!free)tube([p(.068*k,1.046,.883),p(.168*k,.913,.526),p(.105*k,1.201,.221)],s*.009,d,false,4,8);
    }
    const seat=add(p(0,.927,-.088),[0,free ? .291*s : 0,0]),at=(a,b,z)=>add(seat,[s*a,s*b,s*z]);
    beam(p(0,.919,-.088),at(0,.301,.019),.114*s,c,.135*s,12);
    oval(...at(0,.338,.019),.166*s,.099*s,.111*s,c,0,0,9);
    beam(at(0,.121,.012),at(0,.152,.012),.133*s,d,.132*s,10);
    head(...at(0,.499,.022),.153*s,c,d,d);
    if(!free)beam(at(0,.542,.017),at(0,.622,.019),.073*s,d,.066*s,10);
    for(let k of sides){
      const a=at(k*.137,.332,.019),b=point&&k<0?at(-.239,.348,.248):at(k*.173,.174,.049);
      const v=point&&k<0?at(-.341,.389,.455):free?at(.224*k,.086,.283):p(.105*k,1.201,.221);
      beam(a,b,.057*s,c,.046*s,8);beam(b,v,.045*s,c,.026*s,8);
      facet(v,.04*s,.034*s,.042*s,c);
      if(point&&k<0)pointHand(v,at(-.392,.408,.586),s*.113,c);
    }
    return at;
  }
  // Square iron surrounds, interpreted from Sultanahmet Meydanı
  // dikilitaşlar (2), Wikimedia Commons. Keep the existing plinths.
  function surround(yaw,r){
    if(!store)return;
    const enamel='#284957',trim='#47717b',bay=2*r/6;
    for(let j=0;j<4;j++){
      side(yaw,j*PI/2);
      // Follow the street at every pier. Each bay shares its two levels
      // with the rails, coping and solid on the same side.
      let y=grade(-r,r);
      for(let k=0;k<6;k++){
        const a=-r+k*bay,b=a+bay,end=grade(b,r),top=y+1.14;
        const p=(u,h)=>[a+bay*u,y+(end-y)*u+h,r];
        block(a,y+.61,r,.088,1.05,.088,enamel);
        block(a,top-.05,r,.132,.064,.132,trim);
        facet([a,top+.042,r],.069,.112,.069,trim);
        bar(p(0,.083),p(1,.083),.29,.258,aged);
        bar(p(0,.216),p(1,.216),.076,.295,marble);
        for(const h of [.31,.89,1.025])bar(p(0,h),p(1,h),.033,.044,enamel);
        for(let n=0;n<4;n++){
          const u=(n+.5)/4;
          bar(p(u,.24),p(u,1.026),.025,.026,enamel);
          for(const d of sides){
            bar(p(u,.36),p(u+d*.114,.61),.022,.022,trim);
            bar(p(u+d*.114,.61),p(u,.86),.022,.022,trim);
          }
        }
        contact((a+b)/2,r,bay+.015,.3,Math.max(y,end)+1.14);
        y=end;
      }
    }
    frame();
  }

  switch(id){

    case 'istanbul-1120852417':{
      const t=-.696;
      surround(t,4.08);
      frame(0,0,t);
      slab(0,0,6.649,6.649,.317,grey);
      for(let j=0;j<3;j++){
        const d=6.125-j*.553;
        block(0,.317+.264*(j+.5),0,d,.264,d,j===1?aged:shade);
        contact(0,0,d,d,.317+.264*(j+1));
      }
      pedestal([[1.109,4.868,4.868,.163,shade],[1.272,4.567,4.567,1.036,marble],[2.308,4.559,4.559,.106,shade],[2.757,3.918,3.918,.127,aged],[2.884,3.647,3.647,1.818,marble],[4.702,3.91,3.91,.152,linen]]);
      for(let k of sides)for(let j of sides){
        block(k*1.436,2.587,j*1.436,.838,.352,.838,rose);
        block(k*.946,5.014,j*.946,.397,.32,.397,patina);
      }
      contact(0,0,4.443,4.443,4.858);
      contact(0,0,2.287,2.286,24.44);
      prism(rect(5.174,2.296,2.296),rect(23.232,1.413,1.413),rose);
      prism(rect(23.232,1.415,1.415),rect(24.44,.029,.029),'#b98b77');
      for(let j=0;j<4;j++){
        side(t,j*PI/2);
        if(j%2===1)marks(.156,1.801,2.289,3.731,.634,6,aged);
        else for(let k=-5;k<=5;k++){
          const x=k*.39;
          grid(9,1,(u,v)=>[x+(.127-.046*v)*cos(tau*u),1.583+(.127-.046*v)*sin(tau*u),2.301],aged);
          chip([x-.109,1.726,2.31],[x+.09,2.008,2.31],.039,shade);
          chip([x-.135,1.856,2.31],[x+.113,1.774,2.31],.049,aged);
        }
        block(0,3.79,1.841,3.669,.082,.079,shade);
        for(let k=-7;k<=7;k++){
          const x=.229*k;
          const h=3.614+.051*cos(k*1.31+j);
          chip([x,3.029,1.833],[x,h-.145,1.841],.123,aged,.081);
          facet([x,h-.054,1.858],.092,.131,.071,paleStone);
          const a=4.36+.18*(Math.abs(k)<3);
          chip([x,3.857,1.857],[x,a-.186,1.861],.105,shade,.071);
          facet([x,a-.117,1.851],.101,.122,.094,linen);
          if(Math.abs(k)%3===0)bar([x,3.788,1.875],[x,4.635,1.875],.052,.074,paleStone);
        }
        for(let k=0;k<8;k++){
          const x=-1.579+k*.444;
          for(let d of sides)chip([x-.21*d,3.259,1.929],[x+.208*d,3.694,1.929],.013,linen);
        }
        // Relief arranged in a narrowing central band on each granite face.
        const cut=(x,h)=>[x*(1.148-(h-5.174)*.02445),h,1.163-(h-5.174)*.02445];
        for(let k of sides)chip(cut(k*.36,5.266),cut(k*.36,23.111),.019,'#694c43');
        for(let k=0;k<23;k++){
          const h=5.401+k*.748,c='#80594f';
          chip(cut(-.202,h),cut(.222,h-.032),.027,c);
          if(k%5===0)grid(9,1,(u,v)=>cut((.17-.052*v)*cos(tau*u),h+.287+(.17-.052*v)*sin(tau*u)),c);
          else{
            const b=.217*sin(k*1.85);
            chip(cut(-b,h+.087),cut(b,h+.351),.052,c,.023);
            chip(cut(-.193,h+.287),cut(.184,h+.183),.027,c);
          }
        }
      }
      break;
    }
    case 'istanbul-415157636':{
      const radius=2.394;
      disk(0,0,-.138,.185,radius,slate,radius,40);
      disk(0,0,.047,.038,radius-.282,'#60554a');
      hoop(0,.126,0,radius-.111,.118,marble,PI/2);
      for(let j=0;j<3;j++){
        const run=u=>{
          const t=(j+u*(28.95-.366*j))*tau/3;
          return radial(t,.117-.023*u+.005*cos(t*4),.148+u*(5.179-.059*j));
        };
        tube(path(178,t=>run(t*178/177)),.091,j===2?'#488372':j===1?'#509582':'#3d7163',false,6,139);
        const p=run(1);
        chip(add(p,[0,-.059,0]),add(p,[.031,.08,.027]),.072,verdigris,.008);
      }
      const enamel='#28556b',rim=radius-.12;
      // Pier caps and paired diamond ironwork between the uprights.
      around(18,t=>{
        const at=(u,h)=>radial(t+u*tau/18,rim,h);
        bar(at(0,.14),at(0,1.08),.053,.053,enamel);
        facet(at(0,1.11),.058,.088,.058,'#457084');
        for(const u of [.25,.75]){
          const diamond=[at(u,.34),at(u+.215,.625),at(u,.91),at(u-.215,.625)];
          for(let k=0;k<4;k++)bar(diamond[k],diamond[(k+1)%4],.021,.023,enamel);
          bar(at(u,.225),at(u,1.015),.018,.021,iron);
          facet(at(u,.625),.042,.049,.042,'#547783');
        }
      });
      for(const h of [.245,.34,.91,1.015])hoop(0,h,0,rim,.023,enamel,PI/2,0,54);
      post(0,0,radius,1.063);
      post(0,0,.209,5.38);
      break;
    }
    case 'istanbul-1120852418':{
      surround(-.71,4.24);
      frame(0,0,-.71);
      // Keep the lowest course seated across the slope inside the railings.
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*3.416,j*3.416))))-.12;
      block(0,(.23+bottom)/2,0,6.832,.23-bottom,6.832,shade);
      contact(0,0,6.832,6.832,.23);
      for(let j=0;j<4;j++){
        const w=6.385-j*.592;
        block(0,.23+.23*(j+.5),0,w,.23,w,j===2?aged:paleStone);
        contact(0,0,w,w,.23*(j+2));
      }
      pedestal([[1.15,3.885,3.885,.153,marble],[1.303,3.491,3.491,1.176,shade],[2.479,3.714,3.714,.171,paleStone]]);
      contact(0,0,3.512,3.512,2.634);
      contact(0,0,2.327,2.327,32);
      marks(.057,1.882,1.758,2.851,.755,7,ash);
      const palette=['#b5a087','#bfae97','#baaa93','#c8b69f','#d2c3ac','#c3af93'];
      const r=y=>1.179-.559*(y-2.65)/28.369;
      prism(rect(2.65,2.331,2.331),rect(31.019,1.21,1.21),ash);
      for(let j=0;j<4;j++){
        side(-.71,j*PI/2);
        for(let n=0;n<57;n++){
          const y=2.659+n*28.36/57,y1=y+.469;
          const split=n%3===0?[0,.362+.181*random(),1]:[0,1];
          for(let i=1;i<split.length;i++){
            const u=2*split[i-1]-1,v=2*split[i]-1,c=palette[Math.floor(6*random())];
            const p=(t,h,w)=>[t*r(h)+w,h,r(h)+.013];
            plate([p(u,y,.012),p(v,y,-.012),p(v,y1,-.012),p(u,y1,.012)],[0,0,-.042],c,aged);
          }
          if(n%2===0)for(let k of sides)block(.62*k*r(y),y+.25,r(y)+.021,.063,.063,.017,shadow);
        }
      }
      prism(rect(31.019,1.24,1.24),rect(32,.116,.116),sandstone);
      break;
    }
    case 'istanbul-1153684927':{
      frame(0,0,-.079);
      // Seat the downhill edge below grade without moving the walking surface.
      const bottom=Math.min(0,...sides.flatMap(i=>sides.map(j=>grade(i*4.0665,j*4.0565))))-.12;
      block(0,(.352+bottom)/2,0,8.133,.352-bottom,8.113,slate);
      contact(0,0,8.133,8.113,.352);
      stone(.352,7.787,7.796,1.916,grey,.528);
      stone(2.268,6.731,6.739,3.781,shade,.417);
      stone(6.049,5.898,5.898,.711,grey,.634);
      contact(0,0,6.844,6.826,6.611);
      post(0,0,1.837,34.8);
      for(let k=0;k<4;k++){
        side(-.079,k*PI/2);
        for(let j=0;j<8;j++){
          const y=2.396+j*.431,w=3.367-.111*(y-2.27);
          bar([-w,y,w+.016],[w,y,w+.016],.029,.037,ash);
          for(let n=-2;n<=2;n++){
            const x=1.033*n+(j%2?.227:-.218);
            bar([x,y,w+.023],[x,y+.437,w-.024],.026,.034,ash);
          }
        }
      }
      const stoneColors=['#61473e','#694c42','#583e37','#645049','#594339','#644c43','#563a32'];
      for(let i=0;i<7;i++){
        const y=6.755+i*3.468;
        disk(0,0,y,3.467,1.448,stoneColors[i],1.45,32);
        for(let j=0;j<4;j++)disk(0,0,y+.304+.767*j,.148,1.503,graphite,1.504,28);
        disk(0,0,y+3.097,.344,1.606,oxide,1.619,26);
        around(18,t=>chip(radial(t,1.633,y+3.146),radial(t+.228,1.647,y+3.399),.091,bronze,.028));
      }
      for(let j=0;j<9;j++)disk(0,0,31.032+j*.37,.361,1.444+.032*(j%2),j%3?aged:grey,1.444+.03*(j%2),28);
      disk(0,0,34.352,.192,1.635,shade,1.723);
      disk(0,0,34.544,.256,1.716,grey);
      break;
    }

    case 'istanbul-3236233297':{
      frame(0,0,PI);
      slab(0,0,4.373,4.377,.243,shade);
      pedestal([[.243,3.814,3.814,.345,paleStone],[.588,3.397,3.397,.326,shade],[.914,3.065,3.065,.317,marble],[1.231,2.517,2.517,2.548,paleStone],[3.779,2.788,2.788,.313,shade]]);
      contact(0,0,2.834,2.835,4.071);
      post(0,0,1.007,17.01);
      disk(0,0,4.092,.326,1.207,marble,.991);
      disk(0,0,4.418,.271,.952,aged,.827);
      disk(0,0,4.689,9.996,.806,'#a98c84',.711,32);
      acanthus(14.685,.762,marble);
      block(0,16.504,0,2.111,.903,2.105,paleStone);
      for(let k of sides)for(let j of sides){
        facet([k*.994,16.54,j*.992],.209,.277,.22,marble);
        for(let i=0;i<4;i++)chip([k*1.019,16.424,j*1.104],[k*(.746-.107*i),16.884-.062*i,j*1.117],.061,shade,.031);
      }
      for(let i=0;i<4;i++){
        side(PI,i*PI/2);
        if(i===0){
          beam([0,2.666,1.264],[0,2.666,1.346],.469,aged,.449,23);
          marks(.064,3.469,1.268,2.238,.228,3,ash);
          for(let k of sides){
            const x=k*.678;
            facet([x,2.946,1.334],.121,.152,.097,marble);
            chip([x,2.831,1.313],[x*.829,2.183,1.326],.127,marble,.156);
            for(let j=0;j<6;j++)chip([x,2.817,1.316],[k*(1.169-j*.009),3.189-.137*j,1.321],.064,shade,.019);
            for(let j=0;j<5;j++)chip([x*.817,2.154,1.338],[k*(.466+j*.114),1.626+.033*j,1.332],.064,marble,.035);
            for(let j of sides)chip([x,2.703,1.334],[k*.323,2.66+j*.233,1.359],.067,marble);
          }
        }else{
          wreath(0,2.586,1.331,.823,marble,22);
          bar([0,1.979,1.318],[0,3.202,1.318],.102,.119,marble);
          if(i===2)bar([-.413,2.739,1.332],[.413,2.739,1.332],.094,.077,marble);
          else for(let k of sides)chip([.494*k,2.113,1.347],[-.496*k,3.023,1.347],.061,marble);
        }
      }
      break;
    }
    case 'istanbul-4695996389':{
      frame(0,0,.539);
      slab(0,0,3.113,3.108,.199,shade);
      pedestal([[.199,2.917,2.917,.168,aged],[.367,2.69,2.69,.181,marble],[.548,2.344,2.344,.238,paleStone],[.786,2.069,2.069,.979,marble],[1.765,2.28,2.28,.159,shade]]);
      marks(.091,1.318,1.043,1.763,.493,3,ash);
      contact(0,0,2.328,2.334,1.873);
      disk(0,0,1.924,.257,.99,marble,.817);
      disk(0,0,2.181,15,.803,paleStone,.679,36);
      post(0,0,.862,18.485);
      // Veining tapers out along a single shaft rather than crossing the surface as joints.
      for(let j=0;j<64;j++){
        const y=2.491+13.711*random(),t=tau*random(),r=.825-.00825*y;
        chip(radial(t,r,y),radial(t+.077,r-.006,y+.617),.009,aged,.002);
      }
      acanthus(17.181,.723,marble,aged);
      break;
    }
    case 'istanbul-3254460381':{
      frame(0,0,-.167);
      slab(0,0,6.019,6.02,.079,shade);
      pedestal([[.079,2.099,2.099,.341,paleStone],[.42,1.933,1.933,.177,shade],[.597,1.782,1.782,1.833,marble],[2.43,1.962,1.962,.169,shade],[2.599,1.813,1.813,.172,linen]]);
      contact(0,0,2.112,2.118,2.708);
      disk(0,0,2.771,.419,.754,marble,.528);
      disk(0,0,3.19,.156,.551,shade,.537);
      const top=path(31,u=>[.412*sin(tau*u),7.117+.263*sin(tau*u)+.18*(random()-.5),.412*cos(tau*u)]);
      prism(path(31,u=>radial(u*tau,.421,3.346)),top,marble);
      post(0,0,.537,7.483);
      for(let j=0;j<4;j++){
        side(-.167,j*PI/2);
        beam([0,1.534,.887],[0,1.534,.932],.714,patina,.712,32);
        hoop(0,1.534,.937,.649,.027,verdigris);
        if(j===0){
          for(let i=-4;i<5;i++){
            const x=.112*i;
            block(x,1.401,.952,.095,.216+.044*(i%3),.036,verdigris);
            if(i%2===0){
              bar([x,1.421,.955],[x,1.771+.099*cos(i),.955],.029,.032,bronze);
              facet([x,1.809+.099*cos(i),.955],.036,.099,.039,glint);
            }else oval(x,1.554,.963,.096,.114,.026,verdigris);
          }
        }else if(j===2){
          for(let k of sides)face([[k*.539,1.307,.943],[k*.223,1.817,.943],[k*.018,1.307,.943]],verdigris);
          chip([-.162,1.873,.961],[.199,1.764,.965],.036,glint);
          chip([.123,1.956,.964],[-.044,1.663,.965],.043,verdigris);
        }else marks(.057,1.571,.944,1.062,.627,6,glint);
      }
      break;
    }
    case 'istanbul-2930603491':{
      frame(0,0,.17);
      slab(0,0,3.16,3.16,.264,aged);
      pedestal([[.264,2.816,2.816,.276,paleStone],[.54,2.446,2.446,.318,shade],[.858,2.181,2.181,.974,marble],[1.832,2.322,2.322,.242,paleStone]]);
      contact(0,0,2.394,2.393,2.036);
      disk(0,0,2.074,.244,1.052,shade,.886);
      disk(0,0,2.316,11.296,.762,shade,.693,22);
      for(let j=0;j<44;j++){
        const y=2.316+j*.2566,r=.824-.0014*j;
        profiles([[y,r-.043,r-.043],[y+.064,r,r],[y+.187,r,r],[y+.242,r-.04,r-.04]],j%3?marble:paleStone,13);
      }
      post(0,0,.886,15.001);
      acanthus(13.604,.773,paleStone,aged);
      break;
    }
    case 'istanbul-109874498':{
      const t=-.692;
      // Present a flat octagon face to each bay, including the gated stair.
      frame(0,0,t+PI/8);
      disk(0,0,-.173,.391,4.645,grey,4.645,8);
      disk(0,0,.218,1.102,3.434,paleStone,3.434,8);
      disk(0,0,1.32,.165,3.579,marble,3.571,8);
      // ITU A|Z 12(2), pp.120,124 figs 1,7. Closed reservoir and the
      // narrow bench corridor visible through the grille. Heights estimated.
      // Four crossed rectangles cover precisely the eight flats of each
      // disk. The apron is a step, not empty air in front of a round wall.
      function octagon(r,top,lo){
        for(let k=0;k<4;k++)contact(0,0,2*r*sin(PI/8),2*r*cos(PI/8),top,k*PI/4-PI/8,lo);
      }
      octagon(4.645,.218,-.173);
      octagon(3.434,1.32,.218);
      octagon(3.579,1.485,1.32);
      disk(0,0,1.485,1.045,1.44,paleStone);
      disk(0,0,2.53,.105,1.49,marble,1.46);
      grid(32,9,(u,v)=>radial(tau*u,1.46*cos(1.28*v),2.635+.79*sin(1.28*v)),alabaster);
      disk(0,0,3.39,.12,.43,shade,.38);
      disk(0,0,3.51,.11,.36,darkBronze);
      post(0,0,1.46,2.635,1.485);
      post(0,0,1.05,3.39,2.635);
      post(0,0,.43,3.62,3.39);
      for(let j=0;j<8;j++){
        const a=j*PI/4;
        side(t,a);
        const x=1.191,z=2.875;
        disk(x,z,1.485,.895,.319,marble,.319,12);
        disk(x,z,2.38,.177,.337,verdigris,.245,12);
        disk(x,z,2.557,2.354,.231,'#34353a',.217,16);
        disk(x,z,4.911,.358,.221,patina,.349,12);
        block(x,5.331,z,.684,.125,.681,brass,PI/8);
        post(x,z,.32,2.557,1.485);
        post(x,z,.231,5.358,2.557);
        // A. Savin, Nov 2021 frontal photograph. Continue the marble
        // above each arch to the cornice, keeping the opening clear.
        const arc=u=>[1.18*cos(PI*u),5.306+1.18*sin(PI*u),z];
        for(let k=0;k<13;k++){
          const p=(u,r)=>[r*cos(PI*u),5.306+r*sin(PI*u),z];
          const l=k/13,m=(k+1)/13;
          const left=arc(l),right=arc(m);
          plate([p(l,.953),p(m,.953),right,left],[0,0,-.338],k%2?marble:alabaster,aged);
          plate([left,right,[right[0],6.544,z],[left[0],6.544,z]],[0,0,-.338],marble,shade);
          const [dx,dy]=p((l+m)/2,1.065);
          face([[dx,dy+.092,z+.004],[dx+.087,dy,z+.004],[dx,dy-.092,z+.004],[dx-.087,dy,z+.004]],indigo);
          face(path(8,u=>[dx+.063*cos(tau*u),dy+.063*sin(tau*u),z+.006]),gold);
        }
        hoop(0,6.461,z+.033,.117,.025,brass,0,0,18);
        if(!j){
          // ITU A|Z 12(2), p.120 fig.1. Keep the public flight outside
          // the plinth contact and finish at the closed iron gate.
          const sill=3.317,run=.2;
          for(let i=0;i<7;i++){
            const h=1.485*(i+1)/7,z0=sill+(6.5-i)*run;
            const w=i===0?2.52:i===1?2.22:1.84;
            block(0,(h-.1)/2,z0,w,h+.1,run,marble);
            contact(0,z0,w,run,h);
          }
          for(let i=-6;i<=6;i++){
            const x=i*.15,top=3.27-.58*Math.abs(x);
            beam([x,1.485,sill],[x,top,sill],i%6?.012:.026,iron);
          }
          for(const k of sides){
            beam([0,3.25,sill],[k*.9,2.728,sill],.021,iron);
            beam([0,1.612,sill],[k*.9,1.612,sill],.021,iron);
          }
          for(const k of sides){
            block(k*1.095,1.922,3.043,.35,.874,.43,marble);
            contact(k*1.095,3.043,.35,.43,2.359,0,1.485);
            for(let i=0;i<6;i++){
              const a=k*(i+.5)*.15;
              hoop(a,1.705,sill,.065,.009,iron,0,0,10);
              hoop(a,3.127-.58*Math.abs(a),sill,.065,.009,iron,0,0,10);
            }
          }
          contact(0,sill,1.84,.052,3.27,0,1.485);
        }else{
          // Curved projecting bowls and diamond-shaped tap plates.
          // https://turkey1tabi.up.seesaa.net/image/E38389E382A4E38384E381AEE6B389E381A7.jpg
          // https://www.istanbulwebguide.com/wp-content/uploads/2022/09/DSC_0018.jpg
          block(0,1.8725,3.045,2.51,.775,.35,marble);
          block(0,2.32,3.045,2.55,.12,.45,alabaster);
          contact(0,3.045,2.55,.45,2.38,0,1.485);
          block(0,1.685,2.735,1.72,.4,.27,aged);
          block(0,1.919,2.695,1.81,.068,.35,paleStone);
          contact(0,2.695,1.81,.35,1.953,0,1.485);
          for(let i=-5;i<=5;i++)hoop(i*.214,2.05,3.227,.097,.014,paleStone,0,0,12);
          const rim=(u,r,h)=>[.76*r*cos(PI*u),h,3.165+.53*r*sin(PI*u)];
          grid(20,5,(u,v)=>rim(u,.48+.48*sin(v*PI/2),.218+.57*v),paleStone);
          grid(20,8,(u,v)=>rim(u,.93+.085*cos(tau*v),.8+.067*sin(tau*v)),marble);
          grid(20,2,(u,v)=>rim(u,.66+.19*v,.697+.103*v),shade);
          face(path(21,u=>rim(u*21/20,.66,.697)),'#536d70');
          // Cover the marble lip at the crown between the two middle contacts.
          contact(0,3.434,.12,.538,.867,0,.218);
          for(let i=0;i<6;i++){
            const a=(i+.5)*PI/6,d=.536*sin(a);
            contact(.63*cos(a),3.165+d/2,.26,d,.867,0,.218);
          }
          plate([[0,1.723,3.273],[.212,1.314,3.273],[0,.943,3.273],[-.212,1.314,3.273]],
            [0,0,-.11],patina,darkBronze);
          hoop(0,1.314,3.282,.104,.016,bronze,0,0,16);
          beam([0,1.314,3.27],[0,1.314,3.476],.046,brass,.037);
          beam([0,1.35,3.471],[0,1.223,3.47],.037,bronze);
          beam([0,1.34,3.418],[0,1.444,3.418],.014,brass);
          beam([-.066,1.444,3.418],[.066,1.444,3.418],.017,brass);
        }
      }
      frame(0,0,t+PI/8);
      for(const [y,h,r,c] of [[6.544,.221,3.419,shade],[6.765,.107,3.573,verdigris]]){
        grid(8,1,(u,v)=>radial(tau*u,r,y+h*v),c);
        grid(8,1,(u,v)=>radial(tau*u,2.769,y+h*v),brass);
        grid(8,1,(u,v)=>radial(tau*u,2.769+v*(r-2.769),y),c);
        if(h<.16)grid(8,1,(u,v)=>radial(tau*u,2.769+v*(r-2.769),y+h),c);
      }
      const dome=(a,v,r)=>radial(a,r*cos(v*PI/2),6.855+.731*r*sin(v*PI/2));
      for(let r of [3.481,3.426])grid(32,10,(u,v)=>dome(tau*u,v,r),r>3.46?'#43786b':'#dbad44');
      grid(32,1,(u,v)=>radial(tau*u,3.426+.055*v,6.855),patina);
      around(16,a=>tube(path(11,u=>dome(a,1.1*u,3.494)),.032,patina,false,5,10));
      disk(0,0,9.378,.378,.137,brass,.011,10);
      oval(0,9.473,0,.118,.126,.116,gold);
      break;
    }
    case 'istanbul-2892392880':{
      frame(0,0,-.319);
      slab(0,0,3.833,1.616,.221,grey);
      stone(.221,3.649,1.583,.119,aged,.071);
      block(0,.371,0,3.279,.074,1.317,patina);
      contact(0,0,3.58,1.416,.401);
      const hide='#544940',polish='#916a40';
      oval(.165,1.462,0,1.072,.481,.403,hide,.048,0,20);
      oval(.771,1.513,0,.479,.514,.436,hide,.157,0,16);
      oval(-.487,1.617,0,.619,.544,.447,hide,-.127,0,16);
      oval(-.877,1.532,0,.536,.453,.357,hide,.467,0,16);
      oval(-1.245,1.291,.028,.388,.291,.313,hide,.456,0,15);
      oval(-1.482,1.111,.082,.213,.153,.258,polish,.278,0,13);
      contact(0,0,2.612,.834,1.968);
      for(let k of sides){
        oval(-1.609,1.122,.075+k*.148,.054,.048,.048,black,0,0,9);
        oval(-1.322,1.338,.024+k*.277,.043,.026,.026,black,.139);
        oval(-1.043,1.59,k*.334,.161,.064,.098,hide,.087,.336*k,11);
        const horn=[[-1.232,1.533,.281*k],[-1.36,1.604,.465*k],[-1.544,1.614,.569*k],[-1.723,1.666,.563*k],[-1.856,1.838,.478*k]];
        for(let j=0;j<4;j++)beam(horn[j],horn[j+1],.078-.016*j,polish,j===3?.004:.062-.016*j,9);
        for(let s of sides){
          const x=s>0?.768:-.514,p=[x,1.464,k*.237],h=[x+(s>0?.154:-.071),.967,k*.284],u=[x+.236*s*k,.542,k*.343];
          oval(x,1.299,.252*k,.282,.461,.203,hide,s*.173,0,11);
          limb(p,h,u,.141,hide,.485);
          oval(u[0]-.047,.487,u[2],.119,.085,.086,oxide,.082,0,9);
          chip([u[0]-.16,.502,u[2]],[u[0]-.15,.451,u[2]],.011,black);
        }
      }
      tube([[1.105,1.726,-.034],[1.314,1.332,-.267],[1.391,.962,-.347],[1.571,1.177,-.153],[1.433,1.472,.027]],.038,hide);
      oval(1.409,1.491,.031,.071,.149,.077,hide,.339);
      for(let j=0;j<6;j++)tube([[-.997+j*.057,1.27,.257],[-.915+j*.059,1.45,.356],[-.757+j*.063,1.72,.382]],.015,glint,false,5,5);
      break;
    }

    case 'istanbul-5478162925':{
      frame(0,0,-.827);
      slab(0,0,3.228,3.121,.213,grey);
      stone(.213,2.941,2.797,.264,paleStone,.141);
      pedestal([[.477,2.468,2.412,.148,shade],[.625,2.215,2.112,1.935,marble],[2.56,2.374,2.281,.14,shade],[2.7,2.198,2.134,.151,paleStone],[2.851,1.386,1.152,.149,patina]]);
      contact(0,0,2.455,2.413,2.891);
      post(0,0,.841,6.014);
      hoop(0,1.837,1.071,.307,.031,patina);
      wreath(0,1.839,1.078,.368,verdigris);
      marks(.103,1.339,1.07,1.184,.239,3,shadow);
      trousers([-.168,4.527,0],[-.201,3.842,.194],[-.333,3.128,.241],.179,patina,oxide);
      trousers([.174,4.527,0],[.224,3.846,-.051],[.306,3.133,-.162],.186,patina,oxide);
      profiles([[4.172,.432,.27],[4.576,.361,.249],[4.987,.329,.229],[5.354,.455,.254],[5.461,.354,.216],[5.495,.18,.122]],patina,19,.029);
      lapels([0,5.037,-.012],.453,verdigris,oxide);
      limb([-.361,5.346,0],[-.691,4.94,-.078],[-.322,4.688,.171],.142,patina,.592);
      limb([.398,5.322,0],[.486,4.841,.008],[.513,4.383,.052],.137,patina,.442);
      oval(.513,4.344,.058,.091,.117,.077,verdigris);
      portrait([.012,5.753,.057],.432,patina,oxide,.384);
      swept([.012,5.753,.057],.442,verdigris,-1);
      for(let k of sides)bar([.012,5.662,.247],[.012+k*.077,5.641,.233],.02,.023,oxide);
      break;
    }
    case 'istanbul-2329194003':{
      const t=-.253,pink='#ca9286',pine='#476660',blush='#deb1a3';
      frame(0,0,t);
      disk(0,0,-.177,.392,5.715,shade,5.715,36);
      for(let j=0;j<3;j++)disk(0,0,.215+j*.211,.211,5.16-.428*j,j%2?pink:paleStone,5.16-.428*j,30);
      post(0,0,5.125,.625);
      post(0,0,4.378,.869);
      pedestal([[.849,6.359,5.659,.282,pine],[1.131,6.063,5.448,.676,pink],[1.807,5.861,5.243,.229,pine]]);
      contact(0,0,6.236,5.53,1.968);
      for(const k of sides){
        block(k*2.258,5.223,0,1.307,6.379,3.598,pink);
        for(const j of sides){
          block(k*2.361,5.542,j*1.851,.824,6.998,.442,blush);
          block(k*2.355,6.342,j*2.083,.431,4.63,.041,pine);
          block(k*2.347,7.19,j*2.154,.267,2.816,.159,pink);
          for(let y of [3.513,3.789,8.688,9.027])block(k*2.35,y,j*1.91,1.084,.17,.791,pine);
        }
        block(k*2.871,5.028,0,.44,5.978,2.045,pink);
      }
      contact(0,0,5.853,4.312,9.681);
      for(let j=0;j<23;j++){
        const a=(u,r)=>[r*cos(u*PI),5.933+r*sin(u*PI),1.87];
        const b=j/23,d=(j+.995)/23;
        plate([a(b,1.628),a(d,1.628),a(d,2.311),a(b,2.311)],[0,0,-3.74],j%2?pink:blush,pine);
      }
      block(0,8.584,0,4.016,1.966,3.189,pink);
      for(let [y,w,d,h,c] of [[9.071,6.267,4.643,.284,pine],[9.355,6.719,4.781,.322,pink],[9.677,6.339,4.522,.138,blush],[9.815,5.801,4.083,.277,pine],[10.092,5.653,3.949,.351,pink]])block(0,y+h/2,0,w,h,d,c);
      prism(rect(10.443,5.616,3.921),rect(11,4.365,2.718),blush);
      for(let j=0;j<2;j++){
        side(t,j*PI);
        for(let i=-2;i<=2;i++){
          const a=Math.abs(i);
          crowd([.705*i,2.039,2.217-a*.571],3.224-.221*a,i===0?verdigris:patina,oxide,[[-.087,.027],[.099,-.03]],
          [[-.167,.589,.071,-.158,.421,.123],[.174,.585,.047,.071,.536,.128]],!!j||a>1);
        }
        for(let i of sides)crowd([i*.411,2.082,.443],3.051,oxide,patina,[[-.107,.015],[.103,.062]],
          [[-.167,.581,.079,-.128,.405,.126],[.146,.575,.056,.15,.401,.15]],!!j);
        for(let i=-5;i<=5;i++)block(i*.471,9.871,2.135,.188,.14,.303,blush);
        side(t,PI/2+j*PI);
        crowd([0,2.028,3.112],3.066,patina,oxide,[[-.121,.023],[.12,-.07]],[[-.188,.58,.056,-.206,.756,.116],[.191,.571,.1,.083,.395,.121]],true);
        bar([-.638,2.031,3.489],[-.638,6.323,3.489],.064,.066,verdigris);
        flag([-.638,6.162,3.477],1.287,1.09,patina);
        beam([0,7.191,2.908],[0,7.191,3.184],.711,pine,.692,20);
        oval(0,7.181,3.161,.336,.435,.137,verdigris);
      }
      break;
    }
    case 'istanbul-269479694':{
      const t=.673;
      frame(0,0,t);
      slab(0,0,5.361,7.132,.211,shade);
      const prow=(y,f)=>[[-2.33,y,-3.414],[2.33,y,-3.414],[2.33,y,1.585],[0,y,f],[-2.33,y,1.585]];
      prism(prow(.211,2.531),prow(2.32,3.482),sandstone);
      prism(prow(2.32,3.487),prow(2.5,3.506),paleStone);
      contact(0,-.83,4.631,5.156,2.507);
      contact(0,2.286,2.526,1.305,2.507);
      prism(rect(2.485,3.227,2.217,0,-2.111),rect(10.202,.973,.834,.331,-2.763),sandstone);
      contact(0,-2.107,3.286,2.183,10.207);
      for(let i=0;i<19;i++){
        const u=i/20;
        bar([-1.619+1.441*u,2.719+7.317*u,-.982-1.357*u],[1.616-.754*u,2.719+7.317*u,-.982-1.357*u],.019,.025,aged);
      }
      for(let k of sides){
        block(k*2.341,1.367,-.684,.047,1.261,3.76,patina);
        for(let j=-3;j<=3;j++){
          const z=-.57+j*.467;
          chip([k*2.387,.867,z],[k*2.384,1.514,z+.097],.155,verdigris,.112);
          facet([k*2.379,1.68,z+.097],.087,.16,.114,verdigris);
        }
        crowd([k*1.099,2.497,.221],2.295,patina,oxide,[[-.168,.101],[.168,-.088]],[[-.151,.522,.141,-.201,.632,.191],[.187,.538,.141,.201,.702,.218]],true);
      }
      bar([1.562,2.49,.743],[1.562,6.421,.743],.071,.067,patina);
      flag([1.565,6.378,.738],-1.963,1.361,patina,.322);
      profiles([[2.501,.621,.433,0,1.493],[3.327,.569,.44,0,1.453],[4.121,.389,.303,0,1.41],[4.69,.549,.302,0,1.438],[4.826,.211,.178,0,1.441]],patina,23,.102);
      for(let k of sides){
        limb([k*.433,4.594,1.464],[k*.506,4.211,1.601],[k*.112,4.047,1.911],.173,patina,.521);
        tube([[k*.169,4.798,1.638],[k*.159,4.223,1.731],[k*.241,3.61,1.794],[k*.276,2.627,1.971]],.046,verdigris);
      }
      portrait([0,5.041,1.514],.411,verdigris,oxide);
      oval(0,4.862,1.639,.157,.226,.097,oxide);
      for(let j=0;j<4;j++)oval(0,5.175+j*.042,1.503,.329-.014*j,.092,.281,patina,j%2?.221:-.167,0,12);
      break;
    }
    case 'istanbul-2436912685':{
      frame(0,0,-1.089);
      disk(0,0,-.135,.477,1.319,slate);
      disk(0,0,.342,.225,1.166,paleStone,.871);
      oval(0,1.342,0,1.059,1.013,1.059,patina,0,0,19);
      for(let j=-3;j<=3;j++)hoop(0,1.342+j*.224,0,1.058*Math.sqrt(1-(j*.224/1.013)**2),.011,brass,PI/2,0,23);
      around(14,t=>oval(...radial(t,1.067,1.44),.083,.099,.084,glint,0,0,7));
      disk(0,0,2.139,.114,.977,cast,.947,22);
      post(0,0,1.138,4.484);
      const sail=(u,v)=>[-1.042+u*1.963*(1-v)+1.819*v,2.271+v*2.654,-.651-.291*(1-v)*sin(PI*u)];
      grid(11,13,sail,'#9caaad');
      for(let j=0;j<=5;j++)bar(sail(j/5,0),sail(j/5,1),.032,.037,steel);
      for(let k of sides){
        const x=.378*k;
        const p=[x,2.253,.016];
        crowd(p,k>0?1.651:1.771,cast,oxide,[[-.094,.029],[.091,-.034]],[[-.127,.587,.053,-.107,.516,.262],[.16,.553,.056,.134,.592,.262]],false);
        portrait([x,k>0?3.746:3.853,.073],.216,cast,black);
        swept([x,k>0?3.746:3.853,.073],.245,oxide,k);
      }
      hoop(-.287,3.229,.479,.384,.028,glint);
      around(8,t=>bar([-.287,3.229,.479],[-.287+.453*sin(t),3.229+.453*cos(t),.479],.026,.032,bronze));
      bar([-.287,2.23,.471],[-.287,3.229,.471],.062,.064,cast);
      oval(.416,2.456,.632,.137,.229,.119,glint);
      head(.41,2.683,.628,.194,glint);
      for(let k of sides)facet([.411+k*.069,2.754,.616],.039,.092,.041,cast);
      tube([[.494,2.426,.628],[.61,2.321,.681],[.338,2.294,.795],[.26,2.349,.753]],.021,glint);
      break;
    }
    case 'istanbul-9963867334':{
      frame(0,0,.555);
      slab(0,0,2.196,1.076,.153,paleStone);
      block(0,.204,0,2.101,.102,1.02,marble);
      for(let j=0;j<6;j++)bar([-.853,.263,.277+.034*j],[.732-.223*random(),.263,.277+.034*j],.009,.012,shadow);
      const p=t=>[-.913+1.861*t,.401+.055*sin(t*4.32)-.098*t,-.034+.235*t*sin(7.87*t)];
      grid(37,13,(t,u)=>{
        const w=t<.21?.127+.044*t:t<.531?.151+.047*sin(9.71*(t-.226)):.18*(1-t)/.469;
        return add(p(t),[0,w*.757*cos(tau*u),w*sin(tau*u)]);
      },cast);
      for(let k of sides){
        for(let j=0;j<2;j++){
          const x=j===0?-.354:.063;
          limb([x,.438,k*.089],[x-.063,.383,k*.219],[x+.087,.277,k*.254],.051,cast,.571);
          for(let i=-1;i<=1;i++)chip([x+.072,.293,k*.251],[x+.156,.266,k*(.246+i*.031)],.012,glint);
        }
        oval(-.626,.537,k*.073,.043,.051,.036,glint);
        oval(-.644,.549,k*.089,.017,.018,.021,oxide);
        tube([[-.908,.389,k*.107],[-.814,.395,k*.117],[-.671,.417,k*.132]],.009,black);
      }
      for(let j=0;j<17;j++){
        const u=.222+j*.042,w=Math.min(.149,.318*(1-u));
        for(let k of sides)facet(add(p(u),[0,w*.767,w*.416*k]),.034,.047,.022,glint);
      }
      contact(0,0,1.874,.461,.579);
      break;
    }

    case 'istanbul-2726221369':{
      const t=-1.18,s=2.681;
      frame(0,0,t);
      const baseTri=[[-5.785,.195,3.898],[5.785,.195,3.898],[0,.195,-6.391]];
      prism(baseTri.map(([u,y,v])=>[u,-.283,v]),baseTri,shade);
      for(let j=0;j<6;j++)contact(0,.954-1.611*j+2.145,10.517-1.691*j,1.615,.195);
      slab(0,0,4.181,5.187,.528,aged);
      pedestal([[.528,3.878,4.93,.342,rose],[.87,3.401,4.651,.211,shade],[1.081,3.083,4.393,3.697,'#97675a'],[4.778,3.327,4.593,.223,rose],[5.001,3.053,4.369,.175,aged],[5.176,2.662,4.126,.131,oxide]]);
      contact(0,0,3.411,4.655,5.318);
      for(let k of sides){
        side(t,k*PI/2);
        block(0,2.79,1.579,4.036,2.563,.147,oxide);
        for(let j=-4;j<=4;j++){
          const x=.408*j,h=3.587+.248*sin(4*j);
          chip([x,1.754,1.62],[x-.129,h-.27,1.651],.196,patina,.252);
          facet([x-.129,h-.113,1.747],.171,.212,.16,verdigris);
          chip([x-.237,2.67,1.743],[x+.28,2.928,1.748],.077,patina);
        }
      }
      frame(0,0,t);
      marks(.089,2.427,2.201,2.351,.873,5,oxide);
      wreath(0,3.745,2.228,.479,patina,14);
      const p=mount(5.307,s,patina,oxide);
      marshal(p,s,patina,oxide);
      for(let k of sides){
        const at=figure(t,k*3.951,.516,2.752,k*.281);
        slab(0,0,1.438,1.642,.516,rose);
        post(0,0,.568,2.987);
        crowd(at(0,0,0),2.558,patina,oxide,[[-.111,.102],[.114,-.094]],
          [[-.2,.624,.162,-.227,.71,.179],k<0?[.247,.722,.145,.298,.871,.303]:[.227,.749,.063,.068,.93,.143]],true);
        beam(at(-.511,.125,.287),at(-.637,2.256,.49),.06,oxide,.043,7);
        chip(at(-.637,2.213,.485),at(-.678,2.721,.541),.034,verdigris,.004);
      }
      figure(t,0,0,-3.892,PI);
      slab(0,0,1.632,1.771,.541,rose);
      post(0,0,.634,3.19);
      crowd([0,.544,0],2.432,patina,oxide,[[-.09,.109],[.12,-.104]],[[-.193,.617,.142,-.128,.859,.171],[.179,.608,.056,.118,.72,.14]]);
      profiles([[.738,.462,.311],[1.374,.369,.314],[1.911,.278,.247]],patina,17,.063);
      beam([-.35,2.66,-.647],[-.35,2.644,.462],.148,patina);
      beam([-.35,2.644,.462],[-.35,2.641,.771],.147,patina,.027);
      break;
    }
    case 'istanbul-4621807650':{
      frame(0,0,-.451);
      const c='#493f35',d='#655545',hair='#352e29';
      slab(0,-.175,1.156,.488,.069,grey);
      block(0,.246,-.188,.884,.38,.441,shade);
      block(0,.47,-.166,1.107,.086,.522,paleStone);
      contact(0,.033,1.089,.943,.963);
      profiles([[.137,.199,.142,.061,.303],[.267,.189,.191,.048,.283],[.503,.21,.236,.02,.232],[.605,.22,.329,0,.112],[.701,.188,.179,0,-.067],[.815,.131,.148,0,-.043],[1.008,.222,.149,0,.011],[1.106,.163,.128,0,.043],[1.131,.096,.085,0,.067]],c,27,.042);
      for(let k of sides){
        shoe([.058+.091*k,.031,.436-.055*k],.69,c);
        limb([k*.187,1.034,.013],[.249*k,.781,.103],[.177*k,.762,.387],.083,c);
        palm([.178*k,.762,.386],.072,d);
        for(let j=1;j<=4;j++){
          const a=.038*k*j;
          tube([[a,.638,.351],[a+.02,.569,.446],[a+.043,.341,.424],[a+.078,.144,.411]],.013,d,false,5,8);
        }
        const page=(x,z)=>[x*k,.691+.412*x+.314*z,.261+z];
        plate([page(0,0),page(.168,0),page(.168,.216),page(0,.216)],[0,-.029,0],'#947456',d);
        for(let j=0;j<10;j++)bar(page(.021,.023+.019*j),page(.145-.014*random(),.023+.019*j),.005,.006,hair);
      }
      beam([0,1.083,.041],[0,1.203,.122],.081,c,.061);
      head(0,1.247,.146,.266,d,hair,hair,.563);
      oval(0,1.336,.105,.123,.112,.13,hair);
      for(let j=-4;j<=4;j++){
        const x=.03*j;
        tube([[x*.261,1.385,.21],[x*.78,1.435-.004*j*j,.103],[x,1.282,.009],[x,1.153,-.011]],.018,c,false,5,9);
      }
      break;
    }
    case 'istanbul-6250867666':{
      frame(0,0,-1.39);
      slab(0,0,2.393,1.988,.237,shade);
      pedestal([[.237,2.141,1.819,.155,paleStone],[.392,1.886,1.553,.648,marble],[1.04,1.979,1.684,.148,paleStone]]);
      contact(0,0,1.945,1.71,1.19);
      glyphs('MIMAR SINAN',0,.814,.789,.135,shadow);
      marks(.129,.583,.783,1.206,.18,3,ash);
      for(let k of sides)shoe([k*.184,1.178,.179+.098*k],1.591,marble);
      profiles([[1.246,.557,.422,0,-.087],[1.591,.469,.37,0,-.017],[2.451,.337,.29],[2.698,.307,.252],[3.242,.465,.289],[3.439,.235,.174]],alabaster,33,.049);
      for(let k of sides){
        const v=k<0?.04:.232;
        limb([k*.356,3.241,.022],[.431*k,2.898,.091],[k*v,2.713,.351],.153,marble,.566);
        tube([[k*.144,3.381,.177],[k*.164,3.061,.273],[k*.147,2.482,.248],[k*.287,1.298,.291]],.043,linen,false,7,13);
        tube([[k*.16,3.373,.177],[k*.376,3.263,.173],[k*.326,2.164,-.275],[k*.449,1.309,-.348]],.124,paleStone,false,7,12);
      }
      portrait([0,3.678,.054],.507,alabaster,ash);
      profiles([[3.312,.062,.05,0,.246],[3.503,.171,.127,0,.165],[3.614,.184,.131,0,.14]],paleStone,21,.086);
      for(let j=-3;j<=3;j++)chip([j*.041,3.581,.261],[j*.019,3.306+.012*j*j,.301],.032,alabaster,.014);
      profiles([[3.764,.222,.229],[3.831,.31,.331],[3.958,.32,.343],[4.072,.223,.212],[4.249,.158,.156],[4.3,.038,.031]],linen,23);
      for(let j=0;j<3;j++)hoop(0,3.849+.056*j,0,.316,.03,alabaster,PI/2+.151*(j-1),0,19);
      break;
    }
    case 'istanbul-638950300':{
      const t=PI-.2,stoneRed='#a58477',darkRed='#866960',paleRed='#bc9c8d';
      frame(0,0,t);
      slab(0,-5.83,36.924,7.763,.24,darkRed);
      block(0,4.12,-5.039,13.377,7.76,4.152,stoneRed);
      contact(0,-5.039,13.377,4.152,8);
      block(0,1.051,-2.109,16.302,1.642,3.174,stoneRed);
      contact(0,-2.109,16.302,3.19,1.87);
      for(let j=1;j<=7;j++)block(0,1.908+j*.761,-2.946,13.371,.025,.031,darkRed);
      for(let j=-3;j<=3;j++)block(j*1.887,4.911,-2.953,.021,6.078,.037,darkRed);
      for(let k of sides){
        slab(12.585*k,-1.611,8.168,15.721,.249,shade);
        block(12.114*k,1.121,-1.826,9.155,1.752,15.363,stoneRed);
        contact(12.114*k,-1.826,9.155,15.363,2);
        block(k*7.069,1.006,-5.171,1.061,1.974,5.646,darkRed);
        for(let j=0;j<8;j++){
          const x=k*(8.224+j*1.074);
          const u=1.213+.417*sin(j*2.12);
          chip([x,.323,5.872],[x+.178*k,u,5.879],.354,darkRed,.252);
          facet([x+.171*k,u+.168,5.926],.154,.193,.127,paleRed);
          chip([x-.107*k,u-.102,5.921],[x+.569*k,u-.438,5.96],.136,paleRed,.089);
          chip([x,.361,-9.511],[x-.192*k,u,-9.542],.371,darkRed,.296);
          facet([x-.192*k,u+.133,-9.573],.168,.203,.135,paleRed);
        }
        const p=figure(t,k*1.579,1.875,-1.849,k*.284),c=k<0?'#423e34':'#515246';
        for(let i of sides){
          const h=p(i*.383,2.792,0),n=p(i*.559,1.638,i*.41),a=p(i*.79,.211,.434*i);
          beam(h,n,.406,c,.277,9);
          beam(n,a,.298,c,.166,10);
          shoe(add(a,[0,-.211,0]),2.507,c);
        }
        profiles([[4.417,.692,.519],[4.953,.543,.469],[5.458,.726,.546],[6.213,.961,.549],[6.646,.682,.368],[6.756,.351,.327]],c,14);
        for(let i of sides)oval(...p(i*.398,4.177,.381),.462,.279,.231,c,.163*i,0,8);
        head(...p(0,5.41,.104),.916,c,black,oxide,.137);
        if(k<0)chip(p(0,5.272,.398),p(0,4.731,.559),.302,oxide,.058);
        const grip=p(k*1.441,k<0?3.917:4.867,.618);
        limb(p(k*.817,4.408,.018),p(k*1.31,3.603,.211),grip,.297,c,.638);
        limb(p(-k*.817,4.412,.026),p(-k*.957,3.597,.337),p(-k*.139,3.303,.608),.298,c,.612);
        beam(p(k*1.782,.022,.583),p(k*1.359,k<0?4.893:5.47,.633),.084,oxide,.106);
        frame(0,0,t);
      }
      marks(0,1.068,-.508,11.761,.465,1,oxide);
      frame(0,0,t+PI);
      for(let i=-5;i<=5;i++){
        const x=i*1.067,h=i===0?7.261:5.929-.183*Math.abs(i);
        chip([x,.667,7.111],[x,h-.993,7.156],.569,darkRed,.611);
        facet([x,h-.482,7.234],.455,.562,.437,paleRed);
        chip([x-.454,3.131,7.263],[x+.782,h-1.214,7.369],.227,stoneRed);
      }
      break;
    }

    case 'istanbul-6372383188':{
      const t=-1.584,c='#3b4140',d='#282d29',stoneDark='#763f35';
      frame(0,0,t);
      slab(0,0,5.977,6.502,.187,shade);
      for(let j=0;j<3;j++){
        const w=5.492-.484*j;
        block(0,.278+.181*j,0,w,.181,w+.585,j===1?aged:marble);
        contact(0,0,w,w+.585,.369+.181*j);
      }
      pedestal([[.731,3.986,4.769,.211,stoneDark],[.942,3.71,4.38,.354,clay],[1.296,3.482,4.281,.193,stoneDark],[1.489,3.163,4.004,2.169,'#854b3a'],[3.658,3.515,4.278,.181,rose],[3.839,3.341,4.181,.243,stoneDark],[4.082,2.371,4.024,.149,d]]);
      contact(0,0,3.711,4.422,4.23);
      for(let k of sides){
        side(t,k*PI/2);
        block(0,2.526,1.594,3.718,1.836,.101,c);
        for(let j=-4;j<=4;j++){
          const x=.382*j;
          chip([x,1.752,1.636],[x-.172,2.765+.122*sin(j*2),1.697],.207,patina,.164);
          facet([x-.178,2.939+.121*sin(j*2),1.692],.119,.148,.111,mint);
          chip([x-.251,2.59,1.711],[x+.295,2.11,1.695],.081,verdigris);
        }
      }
      frame(0,0,t);
      block(0,2.521,2.035,2.797,1.868,.071,d);
      for(let [a,h,k] of [[-.639,1.551,-1],[0,.851,1],[.661,1.548,1]]){
        crowd([a,1.613,2.071],h,patina,c,[[-.092,.076],[.083,-.091]],[[-.166,.582,.104,-.181,.556,.118],[.171,.649,.051,.209,.733-.149*k,.071]],a>0);
      }
      beam([-.316,1.689,2.214],[-.316,3.418,2.214],.033,c);
      flag([-.316,3.391,2.214],.698,.371,verdigris,.078);
      const p=mount(4.231,2.801,c,d,0,.957);
      const at=marshal(p,2.801,patina,d,true);
      plate([at(-.137,.364,0),at(.141,.346,-.039),at(.302,-.159,-.43),at(-.271,-.122,-.403)],[0,0,-.067],c,d);
      for(let i=-2;i<=2;i++)chip(at(.062*i,.32,-.038),at(.124*i,-.123,-.446),.097,patina,.051);
      break;
    }
    case 'istanbul-8440791220':{
      const t=-1.396,c='#394440',d='#202725';
      frame(0,0,t);
      slab(0,0,3.215,2.743,.181,ash);
      pedestal([[.181,2.784,2.373,.201,rose],[.382,2.466,2.018,1.381,'#854839'],[1.763,2.639,2.103,.153,clay],[1.916,2.151,1.713,.084,oxide]]);
      contact(0,0,2.643,2.108,1.986);
      glyphs('HASAN TAHSIN',0,1.203,1.029,.186,brass);
      marks(.118,.84,1.026,1.648,.352,4,brass);
      for(let k of sides){
        side(t,k*PI/2);
        block(0,1.089,1.26,1.779,1.203,.114,d);
        for(let j=-2;j<=2;j++){
          const x=.316*j;
          chip([x,.573,1.32],[x-.089*k,1.318,1.348],.15,patina,.107);
          facet([x-.084*k,1.437,1.348],.092,.134,.078,verdigris);
          chip([x-.165,.976,1.351],[x+.117,1.513,1.351],.031,mint);
        }
      }
      frame(0,0,t);
      trousers([-.166,3.401,.028],[-.288,2.941,.501],[-.463,2.128,.531],.19,c,d);
      trousers([.151,3.382,.027],[.431,2.886,-.177],[.716,2.126,-.657],.191,c,d);
      profiles([[3.161,.348,.226,.073,-.091],[3.718,.274,.211,0,.046],[4.187,.367,.212,-.067,.127],[4.326,.183,.143,-.094,.141]],c,16);
      lapels([-.058,3.952,.134],.371,patina,d);
      for(let k of sides){
        grid(8,8,(u,v)=>[k*(.301+.442*v)*cos(.44-u*1.889)+.267*v,3.981-1.192*v+.121*v*sin(7*u),.043+(.263+.529*v)*sin(.419-u*1.887)-.48*v+.089*v*cos(11*u)],c);
      }
      portrait([-.134,4.534,.217],.401,patina,d);
      swept([-.134,4.534,.217],.401,d);
      for(let k of sides)chip([-.129,4.438,.387],[-.129+k*.102,4.399,.359],.023,d,.013);
      limb([-.328,4.156,.173],[-.706,4.552,.257],[-.936,5.012,.366],.136,c,.551);
      bar([-.903,4.94,.317],[-.969,5.132,.398],.083,.067,d);
      bar([-.952,5.061,.359],[-1.184,5.358,.459],.081,.082,d);
      limb([.232,4.167,.133],[.618,3.884,.106],[.857,4.268,.239],.149,c,.558);
      beam([.506,2.208,.235],[1.054,5.385,.237],.044,patina,.035);
      flag([1.047,5.318,.232],.743,.554,c);
      break;
    }
    case 'istanbul-11146359996':{
      frame(0,0,1.037);
      const rust='#a0462d',sun='#cb623d',old='#793622';
      // Exposed keel and bilges, with nothing stretched across the gaps.
      const rail=(u,v,k)=>[
        12.891*u*(.875+.125*v),
        .073+.884*u**4+v*(1.947+.502*u**4+.027*u),
        k*(.094+2.808*Math.pow(Math.max(0,1-u*u),.588)*sin(v*1.531))];
      for(let j=0;j<=24;j++){
        const u=j/12-1;
        if(j<24){
          const a=rail(u,0,0),b=rail(u+1/12,0,0);
          bar(a,b,.253,.239,old);
          contact((a[0]+b[0])/2,0,b[0]-a[0],.246,Math.max(a[1],b[1])+.11);
        }
        for(let k of sides){
          for(let i=0;i<8;i++){
            const a=rail(u,i/8,k),b=rail(u,(i+1)/8,k);
            bar(a,b,.174,.168,j%4===0?sun:rust);
            if(i===1||i===4||i===7)post(a[0],a[2],.172,b[1],a[1]-.193);
          }
          if(j===24)continue;
          for(let v of [.524,.969]){
            const a=rail(u,v,k),b=rail(u+1/12,v,k);
            bar(a,b,.123,.113,v>.9?sun:old);
          }
        }
      }
      break;
    }
    case 'istanbul-3779971357':{
      const t=-1.884,skin='#a48160',drab='#815e46',c='#664532';
      frame(0,0,t);
      disk(0,0,-.273,.557,4.697,paleStone,4.697,28);
      disk(0,0,.284,.269,3.617,ash,3.579,24);
      post(0,0,3.632,.554);
      profiles([[.553,2.308,2.308],[2.584,1.662,1.664],[4.914,2.158,2.154],[6.691,3.675,3.673],[8.481,4.621,4.618]],marble,12);
      post(0,0,2.047,5.026);
      around(12,(a,j)=>{
        side(t,a+PI/12);
        for(const [v,w,h,b] of [[3.081,.961,2.231,1.921],[5.484,1.431,2.583,2.817],[7.594,2.193,1.812,3.976]]){
          block(0,v,b,w,h,.546,j%3?paleStone:alabaster,0,0,.414);
        }
        block(0,7.941,4.419,2.221,1.059,.449,marble);
        marks(.112,7.994,4.652,1.796,.225,1,ash);
        const x=j%2?.073:-.147;
        chip([x,1.034,2.124],[x+.13,2.743,2.242],.333,aged,.302);
        facet([x+.118,2.962,2.274],.212,.292,.221,shade);
        chip([x-.145,2.583,2.316],[x+.469,2.236,2.356],.138,shade);
        if(j===0||j===4)block(.371,2.23,2.422,.47,.397,.078,paleStone,0,.296);
        if(j===1)block(.412,1.84,2.213,.44,.486,.443,ash);
      });
      // Ten separate, angular horse silhouettes emerge from the crown.
      around(10,(a,j)=>{
        side(t,a,.536);
        const h=8.483,f=1-.087*(j%3),p=(x,y,z)=>[x+.41*sin(j),h+y*f,z];
        const sh=j%2?c:drab;
        chip(p(0,2.308,.32),p(0,2.17,3.304),.739,sh,.694);
        chip(p(0,2.166,3.137),p(.191,3.822,3.846),.636,c,.297);
        chip(p(.194,3.794,3.825),p(.296,3.272,4.772),.353,drab,.24);
        for(let k of sides){
          chip(p(.229*k,3.956,3.731),p(.078+.271*k,4.298,3.644),.091,skin,.009);
          const knee=p(.365*k,1.853+.201*k,3.549+.343*k);
          chip(p(.306*k,2.271,2.996),knee,.225,drab,.166);
          chip(knee,p(.551*k,.728+.393*k,3.703-.161*k),.168,c,.089);
          chip(p(.261*k,2.509,1.093),p(.517*k,0,.631+.511*k),.435,sh,.296);
          chip(p(0,2.691,1.734),p(k*.752,1.746,2.092),.227,skin,.174);
          chip(p(.284*k,3.951,1.831),p(.615*k,3.234+.137*k,2.794),.181,drab,.117);
        }
        chip(p(0,2.473,1.727),p(.061,4.213,1.821),.512,drab,.452);
        facet(p(.091,4.596,1.867),.317,.414,.334,skin);
        chip(p(.04,4.079,1.717),p(-.276,3.363,.008),.352,c,.131);
      });
      break;
    }

    case 'istanbul-925554838':{
      const t=-2.855,c='#374341',d='#222c29',sun='#60645b';
      frame(0,0,t);
      slab(0,0,6.667,12.171,.211,shade);
      for(let j=0;j<9;j++){
        const u=j/8,w=6.183-1.171*u,h=.301+4.051*u*u,b=-5.632+.601*j;
        block(0,.211+h*.5,b,w,h,.629,j%2?aged:paleStone);
        contact(0,b,w,.629,.211+h);
        for(let k of sides)block(w*.489*k,.201+h,b,.194,.053,.602,cream);
      }
      prism(rect(.189,5.271,5.611,0,1.607),rect(5.224,4.575,4.512,0,.548),paleStone);
      contact(0,1.012,5.316,5.614,5.252);
      for(let j=0;j<6;j++){
        const u=j/5;
        block(0,.447+u*4.477,3.896-u*1.486,5.543-u*.911,.818,1.472,j%2?marble:shade);
      }
      block(0,5.323,-.279,5.638,.283,5.228,aged);
      block(0,5.574,-.441,5.821,.227,5.322,marble);
      block(0,5.72,-.704,5.657,.101,4.429,d);
      glyphs('19 MAYIS 1919',0,.517,4.647,.304,oxide);
      for(let j=1;j<6;j++)marks(.212,.447+j*.895,4.643-j*.297,3.279,.421,2,oxide);
      const p=mount(5.77,3.205,c,d,.61);
      const at=marshal(p,3.205,c,d,false,true);
      plate([at(-.123,.333,-.039),at(.147,.331,-.076),at(.418,-.103,-.582),at(-.227,-.174,-.533)],[0,0,-.092],patina,d);
      for(let k of sides){
        const a=figure(t,k*1.793,5.741,-.623,.266*k);
        if(k<0){
          profiles([[6.013,.644,.507,-.165,-.441],[6.862,.531,.437,-.096,-.24],[7.69,.387,.324],[8.663,.514,.326,.031,.118],[8.828,.251,.214,.054,.112]],c,16,.113);
          for(let j=-2;j<=2;j++)chip(a(j*.15,1.866,.249),a(j*.27-.153,.305,.074),.091,patina,.042);
        }else{
          for(let i of sides){
            const knee=a(.381*i,1.044,.327*i);
            chip(a(.176*i,1.85,0),knee,.318,patina,.238);
            chip(knee,a(.534*i,.067,.617*i),.233,c,.163);
          }
          profiles([[7.374,.487,.383],[8.057,.319,.311],[8.764,.592,.377],[8.992,.276,.217]],c,12);
        }
        head(...a(.043,3.431+.075*k,.164),.572,c,d,d);
        oval(...a(.045,3.604+.075*k,.143),.259,.174,.228,d,0,.093,8);
        const raised=a(k*.976,4.464,.548);
        limb(a(k*.436,2.933,.141),a(k*.827,3.608,.348),raised,.21,c,.503);
        hand(raised,.523,k,sun);
        limb(a(-k*.442,2.916,.067),a(-k*.652,2.36,.416),a(-k*.967,2.704,.811),.21,patina,.594);
      }
      break;
    }
    case 'istanbul-2300063918':{
      frame(0,0,1.206);
      const c='#5a5041',d='#302d27',edge='#786548';
      slab(0,0,2.313,2.117,.148,shade);
      pedestal([[.148,2.061,1.917,.201,paleStone],[.349,1.779,1.552,.879,cream],[1.228,1.926,1.697,.172,paleStone]]);
      contact(0,0,1.986,1.819,1.401);
      glyphs('II ATTALOS',0,.978,.792,.141,oxide);
      marks(.123,.681,.786,1.298,.274,5,shadow);
      for(let j=0;j<26;j++){
        const x=random()*1.683-.841;
        block(x,.392+.767*random(),.779,.028+.076*random(),.006,.004,aged);
      }
      for(let k of sides){
        const shoeZ=.103+.127*k;
        toes(.178*k,1.404,shoeZ,.74,c);
        beam([k*.178,1.502,shoeZ-.034],[k*.233,2.369,.077*k],.076,c,.143);
      }
      profiles([[1.574,.436,.334,.043,-.117],[1.766,.396,.381,.041,-.087],[2.593,.313,.277],[2.814,.246,.203],[3.281,.364,.193],[3.409,.247,.162]],c,26,.088);
      grid(18,7,(u,v)=>{
        const a=u*3.11-1.437,f=.039*sin(17*u+1.63*v);
        return [(.369+.125*v+f)*sin(a),3.21+.542*(u-.5)-.283*sin(PI*u)-1.154*v,(.218+.129*v+f)*cos(a)+.028];
      },edge);
      for(let j=0;j<7;j++){
        tube([[-.366,3.021-.143*j,.063],[-.183,2.906-.164*j,.245],[.066,2.943-.15*j,.256+.021*j],[.342,3.441-.171*j,.161]],.019,c,false,5,10);
      }
      limb([-.312,3.239,.034],[-.479,2.96,.094],[-.638,3.136,.297],.101,c,.576);
      limb([.279,3.261,.013],[.467,2.857,.098],[.288,2.663,.327],.109,c,.562);
      beam([-.63,1.409,.306],[-.644,3.936,.28],.029,d,.024,9);
      beam([-.644,3.882,.283],[-.644,3.965,.281],.05,edge,.021,8);
      portrait([-.029,3.697,.053],.464,c,d);
      for(let j=0;j<2;j++)around(13,a=>{
        const h=3.82+.076*j+.031*cos(a);
        oval(-.029+(.162-.046*j)*sin(a),h,.037+(.171-.038*j)*cos(a),.064,.069,.079,d,0,0,7);
      });
      hoop(-.031,3.835,.028,.203,.017,edge,PI/2+.068,0,21);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x373937,shininess:37});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
