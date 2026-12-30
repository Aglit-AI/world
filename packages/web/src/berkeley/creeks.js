import * as T from 'three';
import {waterDetail} from '../worlds/earth/water/waterDetail.js';
import {pave} from './pavement.js';

// Round only actual bends, leaving straight reaches and tile endpoints alone.
// Bound deviation by channel width so bridges still meet their approaches.
function bends(path,width){
  if(path.length<3)return path;
  const pts=[path[0]];
  for(let i=1;i<path.length-1;i++){
    const [x,z]=path[i],a=path[i-1],b=path[i+1];
    const dx=x-a[0],dz=z-a[1],ex=b[0]-x,ez=b[1]-z;
    const l=Math.hypot(dx,dz),r=Math.hypot(ex,ez);
    if(l<.05||r<.05)continue;
    const turn=1-(dx*ex+dz*ez)/(l*r);
    const cut=Math.min(l*.46,r*.46,1.12*width,1.65/Math.sqrt(Math.max(.01,turn)));
    if(turn<.009||cut<.24||turn>1.96){pts.push(path[i]);continue}
    const steps=Math.min(6,Math.max(2,Math.ceil(2.6*Math.sqrt(turn*cut))));
    for(let j=0;j<=steps;j++){
      const t=j/steps,u=cut*(1-t)**2/l,v=cut*t*t/r;
      pts.push([x-dx*u+ex*v,z-dz*u+ez*v]);
    }
  }
  pts.push(path[path.length-1]);
  return pts;
}

// A watercourse stores distance along its centreline. At bends, bisect the
// normals so neighbouring ribbons meet, then cut against the terrain faces.
export function channel(path,width,emit){
  path=bends(path,width);
  let station=0,prev;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);
    if(len<.05)continue;
    const nx=(v-z)/len,nz=(x-u)/len;
    const miter=([a,b])=>{
      const k=width*.5/Math.max(.64,1+nx*a+nz*b);
      return [(nx+a)*k,(nz+b)*k];
    };
    const p=path[i+1],l=p&&Math.hypot(p[0]-u,p[1]-v);
    const start=miter(prev||[nx,nz]),end=miter(l>.05?[(p[1]-v)/l,(u-p[0])/l]:[nx,nz]);
    const pieces=Math.ceil(len/18);
    for(let j=0;j<pieces;j++){
      const section=t=>[x+t*(u-x),z+t*(v-z),start[0]+t*(end[0]-start[0]),start[1]+t*(end[1]-start[1]),station+t*len];
      const a=section(j/pieces),b=section((j+1)/pieces);
      emit({kind:'creek',x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,a,b,width});
    }
    station+=len;prev=[nx,nz];
  }
  return path;
}

// Use the same surveyed extent for the animated ribbon and the bank mask.
// The source creek continues west beyond the survey DEM. Clamping those
// points to the last DEM column used to suspend it over streamed terrain.
export const insideCreekSurvey=(x,z)=>x>=-495&&x<=335&&z>=-435&&z<=345;
export function creekSection(q,survey,emit){
  const {a,b}=q;
  let lo=0,hi=1;
  for(const [axis,min,max] of [[0,-495,335],[1,-435,345]]){
    const d=b[axis]-a[axis];
    if(!d){
      if(a[axis]<min||a[axis]>max){if(!survey)emit(q);return}
      continue;
    }
    const u=(min-a[axis])/d,v=(max-a[axis])/d;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
  }
  if(lo>=hi){if(!survey)emit(q);return}
  if(lo===0&&hi===1){if(survey)emit(q);return}
  // Interpolate both bank vectors and the flow UV distance at the seam.
  const at=t=>a.map((x,i)=>x+(b[i]-x)*t);
  function part(start,end){
    if(end-start<1e-6)return;
    const p=at(start),r=at(end);
    emit({...q,a:p,b:r,x:(p[0]+r[0])/2,z:(p[1]+r[1])/2});
  }
  if(survey)part(lo,hi);
  else{part(0,lo);part(hi,1)}
}

// Intersect the actual mitred ribbon, including its clipped ends. The
// station and lateral coordinate are the same ones used by movingWater.
// No sounding is implied by a centreline. Use a shallow parabolic section
// with alternating pools and riffles. Only wider rivers allow swimming.
export function sectionDepth(q,x,z){
  const {a,b,width}=q;
  if(q.covered||Math.abs(q.x-x)>10+width||Math.abs(q.z-z)>10+width)return 0;
  const u=x-a[0],v=z-a[1],dx=b[0]-a[0],dz=b[1]-a[1];
  const start=v*a[2]-u*a[3],end=(dz-v)*b[2]-(dx-u)*b[3];
  if(start<0||end<0||start+end<1e-8)return 0;
  const t=start/(start+end),length=Math.hypot(dx,dz);
  const side=2*(u*dz-v*dx)/(length*width);
  if(Math.abs(side)>=1)return 0;
  const station=a[4]+t*(b[4]-a[4]);
  return Math.min(q.river?2.4:.95,width*(q.river?.2:.1))*(.81+.19*Math.sin(station*.31))*(1-side*side);
}

let material;
const clock={value:0};
function movingWater(){
  if(material)return material;
  material=new T.MeshLambertMaterial({side:T.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.streamTime=clock;
    shader.uniforms.currentTile={value:waterDetail()};
    shader.vertexShader='varying vec2 current;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncurrent=uv;');
    shader.fragmentShader='varying vec2 current; uniform float streamTime; uniform sampler2D currentTile;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float t=streamTime,x=current.y,s=current.x;
      vec2 uvFlow=vec2(s*.22,x*.51);
      vec4 wave=texture2D(currentTile,uvFlow-vec2(t*.125,0.));
      vec4 eddy=texture2D(currentTile,uvFlow*vec2(1.63,1.13)-vec2(t*.1875,t*.015625));
      float bank=abs(x)+.062*(wave.r-.5)+.042*(eddy.g-.5);
      float section=(.81+.19*sin(s*.31))*max(0.,1.-bank*bank);
      float shallows=1.-smoothstep(.04,.9,section);
      vec3 pool=mix(vec3(.022,.196,.314),vec3(.098,.474,.457),shallows);
      float glint=smoothstep(1.31,1.76,wave.r+eddy.g);
      float lace=wave.b*(.25+.75*eddy.r);
      pool*=.84+.21*wave.r+.12*eddy.r;
      pool+=vec3(.47,.67,.7)*(.59*glint+.22*lace+smoothstep(.72,.94,bank)*(.18+.39*eddy.g));
      // A stationary gravel bed with a moving refracted highlight.
      float gravel=texture2D(currentTile,uvFlow*2.2+.018*(wave.rg-.5)).a;
      pool=mix(pool,vec3(.16,.22,.16)*(.42+gravel),.18+.48*shallows);
      pool+=vec3(.36,.54,.56)*glint*(1.-section)*.45;
      diffuseColor.rgb=mix(pool,vec3(.12,.18,.142)*(.45+gravel),smoothstep(.89,1.,bank));
    `);
  };
  return material;
}
export function streams(parent,sites,ground,step=10){
  const pos=[],uv=[];
  function face(a,b,c){
    for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
  }
  const point=([x,z,nx,nz,s],side)=>{
    const a=x+nx*side,b=z+nz*side;
    return [a,ground(a,b)+.032,b,s,side];
  };
  for(const q of sites)if(q.kind==='creek'&&!q.covered){
    const {a,b}=q;
    pave([point(a,-1),point(a,1),point(b,1),point(b,-1)],.032,null,ground,face,0,step);
  }
  if(!pos.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Lighting follows the surface of the water, not each terrain triangle.
  const normals=new Float32Array(pos.length);
  for(let i=1;i<normals.length;i+=3)normals[i]=-1;
  geo.setAttribute('normal',new T.BufferAttribute(normals,3));
  const mesh=new T.Mesh(geo,movingWater());
  mesh.receiveShadow=true;
  mesh.onBeforeRender=()=>{clock.value=performance.now()*.001%256};
  parent.add(mesh);
}
