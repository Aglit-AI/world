import {moons,quarter} from './moons.js';
import * as T from 'three';
import {relief,paint} from './planet.js';
import {JupiterMoons,HelioVector, RotationAxis, Rotation_EQD_EQJ, RotateVector, SiderealTime, Vector, MakeTime} from './astronomy.js';


export const PC = 3.08567758149e13, LY = 9.46073047258e12, AU = 149597870.7;
const rad = Math.PI/180;
export const solar = {Earth:6371, Moon:1737.4, Mars:3389.5, Sun:695700, Mercury:2439.7,
  Venus:6051.8, Jupiter:69911, Saturn:58232, Uranus:25362, Neptune:24622};
export const asset = file => new URL('assets/space/'+file, document.baseURI).href;
export async function data(file,signal) {
  const r = await fetch(asset(file+'.json'), {signal});
  if (!r.ok) throw Error(file+' '+r.status);
  return r.json();
}
// Equatorial J2000 to right-handed, Y-up render coordinates. Keep km in JS doubles.
export const xyz = (x,y,z) => new T.Vector3(x,z,-y);
const eq = v => xyz(v.x,v.y,v.z);
const byName=new Map(moons.map(m=>[m.id,m]));
let windowId,loading,tracks=new Map(),jupiterTime,jupiter;
export function loadMoons(){
  const id=quarter();
  if(id<0||id>=13)return Promise.resolve([]);
  if(windowId===id)return loading;
  windowId=id;
  loading=fetch(asset('satellites-'+id+'.bin')).then(async response=>{
    if(!response.ok)throw Error('Horizons '+response.status);
    const buffer=await response.arrayBuffer(),view=new DataView(buffer),next=new Map();
    for(let at=0;at<buffer.byteLength;){
      const code=view.getUint32(at,true),step=view.getUint32(at+4,true),count=view.getUint32(at+8,true);
      at+=12;
      if(!step||count!==129600/step+13)throw Error('Invalid ephemeris');
      next.set(code,{step,values:new Float32Array(buffer,at,count*3),id});
      at+=count*12;
    }
    if(windowId===id)tracks=next;
    return moons.filter(m=>next.has(m.code));
  }).catch(error=>{windowId=undefined;console.warn('[space] moons',error);return [];});
  return loading;
}
// Planet-relative geometric ICRF vectors in km. TT approximates TDB within
// milliseconds. Ten local samples with guards either side of the 90-day tile.
function relative(m,date){
  if(m.parent==='Jupiter'){
    if(jupiterTime!==+date){jupiter=JupiterMoons(date);jupiterTime=+date;}
    return eq(jupiter[m.id.toLowerCase()]).multiplyScalar(AU);
  }
  const {step,values,id}=tracks.get(m.code);
  const x=(MakeTime(date).tt+2451545-2461041.5-id*90)*1440/step+6;
  if(quarter()!==id&&windowId===id)loadMoons();
  const start=Math.max(0,Math.min(values.length/3-10,Math.floor(x)-4));
  const u=T.MathUtils.clamp(x-start,0,9);
  const v=new T.Vector3();
  for(let i=0;i<10;i++){
    let weight=1;
    for(let j=0;j<10;j++)if(j!==i)weight*=(u-j)/(i-j);
    const k=3*(start+i);
    v.x+=values[k]*weight;v.y+=values[k+2]*weight;v.z-=values[k+1]*weight;
  }
  return v;
}
// One ephemeris per frame. Look-ahead samples have their own Date objects.
// Return independent vectors because navigation subtracts the observer in place.
const frames=new WeakMap();
export function position(body,date) {
  if(body.minor)return body.at(date);
  // Circular approximation. The ascending node and some conjunction epochs
  // are unknown. This offset is for illustration, not transit prediction.
  if(body.orbit){
    const {epoch,period,across,near}=body.orbit;
    const angle=2*Math.PI*((+date/86400000+2440587.5-epoch)%period)/period;
    return body.center.clone().addScaledVector(across,Math.sin(angle)).addScaledVector(near,Math.cos(angle));
  }
  if(body.center)return body.center;
  let frame=frames.get(date);
  if(!frame||frame.ms!==+date){
    frame={ms:+date,positions:new Map()};frames.set(date,frame);
  }
  const positions=frame.positions;
  const id=body.craft?'Earth':body.parent||body.id;
  if(!positions.has(id))positions.set(id,eq(HelioVector(id,date)).multiplyScalar(AU));
  if(!body.parent&&!body.craft)return positions.get(id).clone();
  if(!positions.has(body)){
    const delta=body.craft?body.relative(date):relative(body,date);
    positions.set(body,positions.get(id).clone().add(delta));
  }
  return positions.get(body).clone();
}
export function orient(mesh,id,date) {
  if(mesh.userData.minor)return;
  if(mesh.userData.craft){
    const r=mesh.userData.craft.relative(date),v=mesh.userData.craft.relative(new Date(+date+1000)).sub(r);
    const y=r.normalize(),x=y.clone().cross(v).normalize();
    mesh.children[0].quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
    return;
  }
  const moon=byName.get(id);
  if(moon){
    // Approximate synchronous attitude from the instantaneous orbital plane.
    const r=relative(moon,date),forward=relative(moon,new Date(+date+60e3));
    const pole=r.clone().cross(forward).normalize(),zero=r.normalize().negate();
    mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(zero,pole,zero.clone().cross(pole)));
    return;
  }
  const axis = RotationAxis(id,date), pole = eq(axis.north).normalize();
  // IAU node on the J2000 equator, then prime meridian rotation about the pole.
  let zero = xyz(-Math.sin(axis.ra*15*rad), Math.cos(axis.ra*15*rad),0)
    .applyAxisAngle(pole,axis.spin*rad);
  if (id==='Earth') {
    const a=SiderealTime(date)*15*rad;
    zero=eq(RotateVector(Rotation_EQD_EQJ(date),new Vector(Math.cos(a),Math.sin(a),0,MakeTime(date))));
  }
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(zero,pole,zero.clone().cross(pole)));
}

export function dispose(root) {
  root.removeFromParent();
  const resources = new Set();
  root.traverse(o=>{
    if(o.isInstancedMesh) resources.add(o);
    if(o.geometry) resources.add(o.geometry);
    if(o.userData.elevationMap)resources.add(o.userData.elevationMap);
    if(o.material) { resources.add(o.material); if(o.material.map) resources.add(o.material.map); if(o.material.alphaMap)resources.add(o.material.alphaMap); }
  });
  resources.forEach(r=>r.dispose());
}
export async function globe(body,signal) {
  if(body.minor){const rock=(await import('./minor.js')).asteroid(body);rock.userData.minor=true;return rock;}
  if(body.type)return (await import('./remnants.js')).remnant(body);
  if(body.craft){
    const model=(await import('./craft.js')).station(body);
    model.userData.craft=body;
    const earth=await globe({id:'Earth',radius:6371},signal);
    model.userData.earth=earth;earth.visible=false;model.add(earth);return model;
  }
  if(body.galaxy) return galaxy();
  const measured=['Earth','Moon','Mars'].includes(body.id);
  const geo=measured?await relief(body,asset(body.id+'-relief.bin'),signal):new T.SphereGeometry(1,112,72);
  const map=body.rock?(await import('./terrain.js')).makeSurface(T,body.id):null;
  const luminous=body.star||body.id==='Sun';
  const mat=luminous?new T.MeshBasicMaterial({color:body.color||0xffffff}):
    new T.MeshLambertMaterial({map,vertexColors:measured,color:body.tint??0xffffff});
  const sphere=new T.Mesh(geo,mat);
  if(body.id==='Moon'||body.id==='Mars'){
    const grid=geo.userData.heights;
    const bytes=new Uint8Array(grid.length);
    for(let i=0;i<grid.length;i++)bytes[i]=T.MathUtils.clamp(Math.round(128+grid[i]/80),0,255);
    const dem=new T.DataTexture(bytes,720,360,T.RedFormat);
    dem.generateMipmaps=true;dem.minFilter=T.LinearMipmapLinearFilter;dem.magFilter=T.LinearFilter;
    dem.wrapS=T.RepeatWrapping;dem.needsUpdate=true;
    sphere.userData.elevationMap=dem;
  }
  if(!map)paint(mat,body,luminous,sphere.userData.elevationMap);
  const flatten={Earth:.99665,Mars:.9941,Jupiter:.9351,Saturn:.902,Uranus:.977,Neptune:.983};
  sphere.scale.y=flatten[body.id]||1;
  if(body.id==='Earth'){
    // The atmosphere pass owns scattering while the camera is inside the shells.
    const strength=sphere.userData.atmosphere={value:1};
    const air=new T.Mesh(new T.SphereGeometry(1.003,112,72),new T.ShaderMaterial({
      uniforms:{strength},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform float strength; varying float edge;void main(){gl_FragColor=vec4(.23,.63,1.,strength*.96*pow(edge,3.));}'}));
    sphere.add(air);
  }
  if(body.id==='Saturn') {
    for(const [inner,outer,opacity] of [[1.24,1.52,.32],[1.53,1.95,.85],[2.03,2.27,.66]]) {
      const ring=new T.Mesh(new T.RingGeometry(inner,outer,192),new T.MeshBasicMaterial({
        side:T.DoubleSide,color:0xdac69e,transparent:true,opacity}));
      ring.rotation.x=Math.PI/2; sphere.add(ring);
    }
  }
  if(luminous || body.id==='Earth') {
    const halo=new T.Mesh(new T.SphereGeometry(luminous?1.23:1.034,80,48),new T.ShaderMaterial({
      uniforms:{strength:sphere.userData.atmosphere||(sphere.userData.corona={value:1}),tint:{value:new T.Color(luminous?body.color||0xff9b32:0x479dff)}},
      vertexShader:'varying float rim; void main(){vec4 p=modelViewMatrix*vec4(position,1.);rim=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform float strength; uniform vec3 tint; varying float rim; void main(){gl_FragColor=vec4(tint,strength*smoothstep(0.,.64,rim)*.8);}',
      side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    sphere.add(halo);
  }
  return sphere;
}
// Illustrative disk, never used as a catalog of individual stars.
function galaxy() {
  const points=[],colors=[];
  let seed=148;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const count=matchMedia('(max-width: 700px), (pointer: coarse)').matches?9000:24000;
  const warm=new T.Color(0xffcf90),cool=new T.Color(0x78acff),shade=new T.Color();
  for(let i=0;i<count;i++){
    const r=rand()**1.6, a=i%2*Math.PI+r*5+rand()**2*1.5;
    points.push(r*Math.cos(a),(rand()-.5)*(.12-.1*r),r*Math.sin(a));
    shade.copy(warm).lerp(cool,Math.min(1,r*2)).toArray(colors,i*3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const disk=new T.Points(g,new T.PointsMaterial({size:2,sizeAttenuation:false,vertexColors:true,
    transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false}));
  disk.rotation.x=.51; disk.rotation.z=.3;
  return disk;
}
