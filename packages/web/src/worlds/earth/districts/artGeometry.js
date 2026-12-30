import * as T from 'three';
import {box as solid,round} from '../../../mechanics/climb/solids.js';

// Metric sculpture builder. Bake every surface into a single indexed batch
// for the resident cell. All shape and collider offsets use the same yaw.
const {cos,sin}=Math;
const vec=p=>new T.Vector3(...p);
// Only positions and indices feed the sculpture batch. Read this CPU
// template without mutating it or attaching it to any scene.
let unitBlock;
export function sculpture(x,z,ground,store,offset){
  const base=ground(x,z);
  const vertices=[],rgb=[],indices=[];
  const v=new T.Vector3(),color=new T.Color(),up=new T.Vector3(0,1,0);
  let ox=0,oz=0,yaw=0,c=1,s=0;
  function frame(a=0,b=0,t=0){ox=a;oz=b;yaw=t;c=cos(t);s=sin(t)}
  function point(a,y,b){return [ox+a*c+b*s,y,oz+b*c-a*s]}
  function grade(a,b){
    const [u,,w]=point(a,0,b);
    return ground(x+u,z+w)-base;
  }
  function contact(a,b,w,d,h,t=0,lo=-Infinity,kind='thing'){
    if(!store)return;
    const [u,,v]=point(a,0,b);
    store.add(solid(x+offset.x+u,z+offset.z+v,w/2,d/2,yaw+t,offset.y+base+lo,offset.y+base+h,kind,{fixed:true}));
  }
  function post(a,b,r,h,lo=-Infinity,kind='thing'){
    if(!store)return;
    const [u,,v]=point(a,0,b);
    store.add(round(x+offset.x+u,z+offset.z+v,r,offset.y+base+lo,offset.y+base+h,kind,{fixed:true}));
  }
  function vertex(a,h,b){
    vertices.push(ox+a*c+b*s,h,oz+b*c-a*s);
    rgb.push(color.r,color.g,color.b);
  }
  function shape(g,ink){
    const start=vertices.length/3,p=g.attributes.position;
    color.set(ink);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);vertex(v.x,v.y,v.z);
    }
    if(g.index)for(const i of g.index.array)indices.push(start+i);
    else for(let i=0;i<p.count;i++)indices.push(start+i);
    g.dispose();
  }
  function face(points,ink){
    const i=vertices.length/3;
    color.set(ink);
    for(const p of points)vertex(...p);
    for(let j=2;j<points.length;j++)indices.push(i,i+j-1,i+j);
  }
  function grid(cols,rows,fn,ink){
    color.set(ink);
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const k=vertices.length/3;
      vertex(...fn(i/cols,j/rows));
      if(i&&j)indices.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1);
    }
  }
  function block(a,y,b,w,h,d,ink,turn=0,tilt=0,pitch=0){
    if(turn===0&&tilt===0&&pitch===0&&Number.isFinite(w)&&Number.isFinite(h)&&Number.isFinite(d)){
      const unit=unitBlock??=new T.BoxGeometry(1,1,1);
      const start=vertices.length/3,p=unit.attributes.position.array;
      color.set(ink);
      // BoxGeometry writes Float32 corners, then translate writes Float32
      // again. Preserve both rounds before vertex applies the site frame.
      for(let i=0;i<p.length;i+=3){
        vertex(Math.fround(Math.fround(w*p[i])+a),
          Math.fround(Math.fround(h*p[i+1])+y),
          Math.fround(Math.fround(d*p[i+2])+b));
      }
      for(const i of unit.index.array)indices.push(start+i);
      return;
    }
    shape(new T.BoxGeometry(w,h,d).rotateZ(tilt).rotateX(pitch).rotateY(turn).translate(a,y,b),ink);
  }
  function oval(a,y,b,w,h,d,ink,lean=0,pitch=0,n=14){
    shape(new T.SphereGeometry(1,n,Math.max(6,Math.ceil(n*.65))).scale(w,h,d)
      .rotateZ(lean).rotateX(pitch).translate(a,y,b),ink);
  }
  function beam(p,q,r,ink,end=r,n=10){
    const a=vec(p),b=vec(q),axis=b.clone().sub(a),length=axis.length();
    if(length<.00001)return;
    const m=a.lerp(b,.5),rot=new T.Quaternion().setFromUnitVectors(up,axis.normalize());
    shape(new T.CylinderGeometry(end,r,length,n).applyQuaternion(rot).translate(m.x,m.y,m.z),ink);
  }
  const disk=(a,b,y,h,r,ink,top=r,n=40)=>beam([a,y,b],[a,y+h,b],r,ink,top,n);
  function tube(path,r,ink,closed=false,n=7,segments=path.length*2){
    const curve=new T.CatmullRomCurve3(path.map(vec),closed);
    shape(new T.TubeGeometry(curve,segments,r,n,closed),ink);
  }
  function hoop(a,y,b,r,t,ink,pitch=0,turn=0,n=44){
    shape(new T.TorusGeometry(r,t,7,n).rotateX(pitch).rotateY(turn).translate(a,y,b),ink);
  }
  function path(n,fn){return Array.from({length:n},(_,j)=>fn(j/n,j))}
  return {base,vertices,rgb,indices,frame,point,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path,vertex,ink:c=>color.set(c)};
}


// Soft fill for deeply shaded relief, with no extra lights or scene pass.
// Screen-space key helps the viewer read a casting even against the sun.
// Preserve the scene's direct lighting. The fill follows the ambient level.
export function reliefFinish(material){
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float skyFill=clamp(.16+1.15*dot(irradiance,vec3(.20,.68,.12)),.18,1.);
      float faceFill=max(0.,dot(normal,vec3(-.46,.76,.46)));
      float rimFill=pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),3.);
      vec3 bounce=diffuseColor.rgb*(.20+.53*faceFill+.19*faceFill*faceFill);
      bounce+=vec3(.025,.032,.043)*rimFill+vec3(.061,.054,.043)*pow(faceFill,11.);
      outgoingLight+=skyFill*bounce;
      #include <opaque_fragment>
    `);
  };
  return material;
}
