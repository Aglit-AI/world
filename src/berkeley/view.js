import * as T from '../../assets/vendor/three/build/three.module.js';
const $=id=>document.getElementById(id), V=T.Vector3, clamp=T.MathUtils.clamp;
const fetchAsset=async name=>{
  const res=await fetch('./'+name);
  if(!res.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin') ? res.arrayBuffer():res.json();
};
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
async function start(){
const data=await fetchAsset('model.json'), DEM=new Int16Array(decode(data.floor));
function ground(x,z){
  const u=clamp((x+510)/5,0,169.999),v=clamp((z+445)/5,0,159.999);
  const a=Math.floor(u),b=Math.floor(v),i=b*171+a;
  return .1*((1-v+b)*((1-u+a)*DEM[i]+(u-a)*DEM[i+1])+(v-b)*((1-u+a)*DEM[i+171]+(u-a)*DEM[i+172]));
}
const gl=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}),world=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.17,1550);
gl.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.append(gl.domElement);
const city=new T.Group();world.add(city);
world.background=new T.Color('#b1d7e5');world.fog=new T.FogExp2('#c1dae2',.00228);
const sky=new T.HemisphereLight(0xfff6ef,0xb3c6e0,1.84),sun=new T.DirectionalLight(0xffefd0,2.05);
sun.position.set(-225,340,160);world.add(sky,sun,sun.target);
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-240,right:240,top:240,bottom:-240,near:1,far:900});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.16;sun.shadow.bias=-.00015;
gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
let seed=103;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const colors=new Map();function color(c){if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)}
const bins=new Map();
function group(x,z){
  const id=Math.floor(x/115)+','+Math.floor(z/115);
  if(!bins.has(id))bins.set(id,{v:[],c:[],boxes:[],leaves:[]});
  return bins.get(id);
}
let g=group(0,0);
function tri(a,b,c,t){
  g.v.push(...a,...b,...c);const {r,g:y,b:z}=color(t);
  for(let i=0;i<3;i++)g.c.push(r,y,z);
}
function quad(a,b,c,d,t){tri(a,b,c,t);tri(a,c,d,t)}
function box(x,y,z,w,h,d,yaw,t){g.boxes.push([x,y,z,w,h,d,yaw,t])}
const land=new T.PlaneGeometry(850,800,170,160);land.rotateX(-Math.PI/2);
const p=land.attributes.position,cs=[];
for(let i=0;i<p.count;i++){
  p.setY(i,DEM[i]*.1);
  const c=color('#92b577').clone().multiplyScalar(.88+rand()*.13);cs.push(c.r,c.g,c.b);
}
land.setAttribute('color',new T.Float32BufferAttribute(cs,3));land.computeVertexNormals();
const turf=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true}));turf.position.set(-85,0,-45);city.add(turf);turf.receiveShadow=true;
for(const [width,path] of data.paths){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[x,z]=path[i],l=Math.hypot(x-a,z-b);
    if(l<.1||l>370)continue;
    const dx=(x-a)/l,dz=(z-b)/l,w=(width||4)/2;
    const point=(s,o)=>{const u=a+dx*s+dz*o,v=b+dz*s-dx*o;return [u,ground(u,v)+.11+(width>=5?.03:0),v]};
    for(let j=0;j<l;j+=3){
      const k=Math.min(j+3,l)+.15;g=group(a+j*dx,b+j*dz);
      quad(point(j-.15,w),point(k,w),point(k,-w),point(j-.15,-w),width===0?'#479499':width>=5?'#737b7f':'#dfd0ab');
    }
  }
}
const list=data.buildings.sort((a,b)=>b.height-a.height);
for(const b of list){
  g=group(b.x,b.z);
  const {points:q,faces:f,rim,eave,base}=b;
  const rise=eave-base, tall=rise>30, levels=Math.max(1,Math.round(rise/3.85));
  const coat=tall?'#c2c7c0':b.pitched?'#e7c9a0':['#f0e0bf','#d7c2a4','#e8d5b2','#d2b397'][Math.floor(rand()*4)];
  const tile=b.profile?'#7a999d':tall?'#969c9b':b.pitched?'#ad5941':'#969c9b', trim=tall?'#d9dcd4':'#f4e5c8';
  const point=i=>[q[3*i],q[3*i+1],q[3*i+2]];
  for(let i=0;i<f.length;i+=3)tri(point(f[i]),point(f[i+1]),point(f[i+2]),tile);
  // Connect each measured roof perimeter sample down to a continuous facade.
  let offset=0,segment=0;
  for(const ring of rim){
    const lengths=ring.map(([x,z],i)=>Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1]));
    const count=b.segments.slice(segment,segment+ring.length),end=offset+count.reduce((s,n)=>s+n,0),start=offset;
    segment+=ring.length;
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=lengths[i],yaw=-Math.atan2(v-z,u-x);
      if(!l){offset+=count[i];return}
      let wall=Infinity;
      for(let j=0;j<count[i];j++,offset++){
        const a=point(offset),c=point(offset+1===end?start:offset+1);
        quad(a,c,[c[0],base-9,c[2]],[a[0],base-9,a[2]],coat);
        wall=Math.min(wall,a[1],c[1]);
      }
      const height=Math.min(eave,wall)-base;
      const at=(d,y,w,h,t,depth=.26)=>box(x+(u-x)*d/l,y,z+(v-z)*d/l,w,h,depth,yaw,t);
      at(l/2,wall-.24,l+.17,.44,trim,.55);
      if(height<2||l<1.4)return;
      if(b.profile){
        // A slender masonry structure has vertical piers instead of repeated floor bands.
        const split=b.profile[3],span=Math.max(1,wall-split);
        at(l/2,split,l+.44,.68,trim,.82);
        at(l/2,wall-.65,l+.5,.45,trim,.86);
        const bays=Math.max(1,Math.round(l/3.4));
        for(let j=0;j<bays;j++){
          const pos=l*(j+.5)/bays;
          at(pos,split+span*.5,l/bays*.58,span*.73,'#364756',.31);
          at(pos,(base+split)/2,Math.min(.46,l/bays*.25),(split-base)*.92,'#ebe3cd',.36);
        }
        return;
      }
      const cols=Math.max(1,Math.floor(l/(tall?2.7:3.55))),step=l/cols;
      for(let j=0;j<levels;j++){
        const y=base+(j+.53)*rise/levels;
        if(y>wall-1.25)break;
        if(tall)at(l/2,y-1.33,l,.32,trim,.44);
        for(let k=0;k<cols;k++){
          const pos=step*(k+.5),w=Math.min(step*(tall?.76:.53),2.6);
          at(pos,y,w,1.94,rand()<.15?'#76969f':'#39566a');
          if(!tall)at(pos,y-1.02,w+.32,.16,trim,.45);
        }
      }
    });
  }
}
for(const [x,z,h] of data.trees){
  g=group(x,z);const y=ground(x,z),r=Math.min(5.6,h*.31);
  box(x,y+h*.31,z,r*.17,h*.62,r*.17,0,'#745641');
  const tone=['#38765e','#598e5d','#41785c','#749c56','#8c9d50'][Math.floor(rand()*5)];
  g.leaves.push([x,y+h*.68,z,r,h*.32,r*.89,rand()*3,tone]);
  g.leaves.push([x+r*.47,y+h*.56,z+r*.44,r*.69,h*.25,r*.64,rand()*3,tone]);
}
const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.95}),paint=new T.MeshStandardMaterial();
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1),dummy=new T.Object3D();
function add(mesh){mesh.castShadow=mesh.receiveShadow=true;city.add(mesh)}
for(const batch of bins.values()){
  if(batch.v.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(batch.v,3));geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));geo.computeVertexNormals();add(new T.Mesh(geo,m));
  }
  for(const [rows,geom] of [[batch.boxes,cube],[batch.leaves,ball]]){
    if(!rows.length)continue;
    const mesh=new T.InstancedMesh(geom,paint,rows.length);
    rows.forEach(([x,y,z,w,h,d,r,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color(c))});
    add(mesh);
  }
}
bins.clear();
let focus=list[0],target=new V(),yaw=.62,pitch=.47,distance=144,walking=false,raw=false,scan,dirty=true;
const select=$('place'),keys=new Set();
for(const b of list.filter(b=>b.name).sort((a,b)=>a.name.localeCompare(b.name)))select.add(new Option(b.name,String(list.indexOf(b))));
function stats(){
 $('stats').textContent=raw?'459,010 sampled returns · 2021 survey':focus.name?'≈ '+focus.height+' m tall · '+focus.n.toLocaleString()+' roof cells':'Campus survey';
 $('walk').textContent=walking?'Fly':'Walk';$('built').classList.toggle('active',!raw);$('raw').classList.toggle('active',raw);
 dirty=true;
}
function visit(b){
 focus=b;walking=false;select.value=String(list.indexOf(b));yaw=.62;pitch=.47;
 target.set(b.x,b.base+b.height*.44,b.z);
 const radius=Math.max(...b.rim[0].map(([x,z])=>Math.hypot(x-b.x,z-b.z)));
 distance=Math.max(70,b.height*1.6,radius*2.1)*(innerWidth<innerHeight?1.3:1);
 sun.target.position.set(b.x,0,b.z);sun.position.set(b.x-225,340,b.z+160);gl.shadowMap.needsUpdate=true;stats();
}
function inside(x,z,r){
 let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){
   const [a,b]=r[i],[u,v]=r[j];if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)c=!c;
 }return c;
}
const blocked=(x,z)=>list.some(b=>inside(x,z,b.rim[0])&&!b.rim.slice(1).some(r=>inside(x,z,r)));
function walk(){
 if(walking){walking=false;target.y+=10;distance=85;pitch=.55;stats();return}
 for(let d=22;d<150;d+=2){
   const x=target.x+Math.sin(yaw)*d,z=target.z+Math.cos(yaw)*d;
   if(blocked(x,z)||x< -492||x>325||z< -430||z>340)continue;
   pitch=Math.atan2(target.y-ground(x,z)-1.75,d);
   target.set(x,ground(x,z)+1.75,z);walking=true;stats();return;
 }
}
let pending;
async function setScan(on){
 raw=on;
 if(raw&&!scan){
  $('status').hidden=false;$('status').textContent='Reading sampled returns…';
  try{
   pending??=fetchAsset('scan.bin');
   const a=new Int16Array(await pending),xyz=new Float32Array(a.length),rgb=new Float32Array(a.length);
   for(let i=0;i<a.length;i+=3){
    const x=a[i]/10,y=a[i+1]/10,z=a[i+2]/10;
    xyz[i]=x;xyz[i+1]=y;xyz[i+2]=z;
    const h=clamp((y-ground(x,z))/50,0,1);rgb[i]=.08+.92*h;rgb[i+1]=.56+.22*h;rgb[i+2]=1-h*.7;
   }
   if(!scan){
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(xyz,3));geom.setAttribute('color',new T.BufferAttribute(rgb,3));
    scan=new T.Points(geom,new T.PointsMaterial({size:.86,vertexColors:true}));world.add(scan);
   }
   $('status').hidden=true;
  }catch{pending=null;raw=false;$('status').textContent='Scan unavailable';setTimeout(()=>$('status').hidden=true,2500)}
 }
 city.visible=!raw;if(scan)scan.visible=raw;world.background.set(raw?'#071823':'#b1d7e5');world.fog.color.set(raw?'#071823':'#c1dae2');stats();
}
$('raw').onclick=()=>setScan(true);$('built').onclick=()=>setScan(false);$('walk').onclick=walk;
$('home').onclick=()=>{visit(list[0]);setScan(false)};select.onchange=()=>{visit(list[+select.value]);select.blur()};
const canvas=gl.domElement;let drag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
canvas.onpointermove=e=>{
 if(!drag)return;
 yaw-=(e.clientX-drag[0])*.006;
 pitch=clamp(pitch+(e.clientY-drag[1])*(walking?-.006:.006),walking?-1.3:.05,1.5);
 drag=[e.clientX,e.clientY];dirty=true;
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onwheel=e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.001),10,680);dirty=true};
for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};
 el.onlostpointercapture=()=>keys.delete(el.dataset.key);
}
window.onkeydown=e=>{if(e.target===select)return;keys.add(e.key.toLowerCase())};
window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>keys.clear();
function resize(){gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}
window.onresize=resize;resize();visit(focus);let last=0;
function tick(ms){
 const dt=Math.min(.05,(ms-last)/1000);last=ms;
 const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'));
 const r=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 if(f||r){
  const step=dt*(walking?6:52),x=clamp(target.x+step*(r*Math.cos(yaw)-f*Math.sin(yaw)),-495,326),z=clamp(target.z-step*(f*Math.cos(yaw)+r*Math.sin(yaw)),-431,340);
  if(!walking||!blocked(x,target.z))target.x=x;
  if(!walking||!blocked(target.x,z))target.z=z;
  target.y=ground(target.x,target.z)+(walking?1.75:focus.height*.44);dirty=true;
 }
 if(dirty){
  const dir=new V(Math.sin(yaw)*Math.cos(pitch),walking?-Math.sin(pitch):Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
  if(walking){cam.position.copy(target);cam.lookAt(target.clone().sub(dir))}
  else{cam.position.copy(target).addScaledVector(dir,distance);cam.lookAt(target)}
  gl.render(world,cam);dirty=false;
 }
 requestAnimationFrame(tick);
}
$('status').hidden=true;tick(0);
}
start().catch(e=>{$('status').textContent=e.message;console.error(e)});
