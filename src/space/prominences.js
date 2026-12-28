import * as T from 'three';
import {activeRegions} from './starSurface.js';

// Magnetic loops are illustrative, in the same rotating frame as the
// paired spots. One ribbon batch for the whole star, in stellar radii.
export function prominences(){
  const points=[],strips=[],params=[],samples=[],regions=[];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const strands=matchMedia('(max-width: 700px), (pointer: coarse)').matches?4:6;
  const eye=new T.Vector3(),view=new T.Matrix3(),matrix=new T.Matrix4();
  const rot=new T.Quaternion(),toward=new T.Vector3(),dir=new T.Vector3();
  const steps=40;
  for(const [index,[lat,lon,span]] of activeRegions.entries()){
    const a=lat*Math.PI/180,b=lon*Math.PI/180;
    const up=new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b));
    const east=new T.Vector3(-Math.sin(b),0,-Math.cos(b));
    const north=east.clone().cross(up);
    for(let j=0;j<strands;j++){
      const seed=index*5.8+j*2.4;
      for(let i=0;i<=steps;i++){
        const t=i/steps,theta=Math.PI*t,arch=Math.sin(theta);
        const loop=(1.24+.37*Math.sin(index*4.1))*(1-.12*j);
        const curl=.07*Math.sin(4*theta+seed)+.035*Math.sin(9*theta+seed);
        const p=up.clone().multiplyScalar(Math.cos(span)+span*arch*(loop+curl))
          .addScaledVector(east,-Math.cos(theta)*Math.sin(span)+span*arch*.13*Math.sin(3*theta+seed))
          .addScaledVector(north,span*arch*(.19*Math.sin(seed)+.16*Math.cos(3*theta+seed)));
        if((j===0||j===strands-1)&&i%2===0)samples.push({p,t,span});
        if(j===strands-1&&i===steps/2)regions.push({lat,lon,span,apex:p});
        const v=points.length/3;
        for(const side of [-1,1]){
          points.push(...p.toArray());
          params.push(t,side,seed,span*(j===0?.16:.067));
        }
        if(i)strips.push(v-2,v-1,v,v,v-1,v+1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(strips);
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('param',new T.Float32BufferAttribute(params,4));
  const u={eye:{value:eye},view:{value:view},clock:{value:0},fade:{value:1}};
  const material=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      uniform vec3 eye;
      uniform mat3 view;
      uniform float clock;
      attribute vec4 param;
      varying vec3 path;
      varying vec3 v;
      void main(){
        float t=param.x;
        vec3 radial=normalize(position);
        vec3 east=normalize(cross(vec3(0,1,0),radial));
        float a=t*3.141593;
        vec3 edge=normalize(sin(a)*radial-cos(a)*east);
        float drift=sin(param.z+clock*.59+a*5.)+.5*sin(9.*a+clock*.83);
        vec3 p=position+param.w*(edge*param.y+radial*drift*.15*sin(a));
        path=p-eye;
        v=param.xyz;
        gl_Position=projectionMatrix*vec4(view*path*100.,1.);
      }`,
    fragmentShader:`
      uniform vec3 eye;
      uniform float clock,fade;
      varying vec3 path;
      varying vec3 v;
      void main(){
        // Clip the back of each arch against the analytic photosphere,
        // including when the camera flies between the two footpoints.
        vec3 closest=eye+path*clamp(-dot(eye,path)/max(1.e-12,dot(path,path)),0.,1.);
        if(dot(closest,closest)<.999999)discard;
        float edge=abs(v.y);
        float flow=.5+.5*sin(v.x*37.-clock*2.3+v.z+1.5*sin(v.x*21.+clock));
        float flare=pow(max(0.,sin(clock*.53+v.z)),8.)*exp(-v.x*12.);
        float core=exp(-edge*8.);
        vec3 rgb=mix(vec3(1.,.12,.035),vec3(1.,.93,.45),min(1.,core+.38*flow+flare));
        float alpha=(.43+.42*flow+.15*core+flare)*pow(1.-min(edge,1.),2.);
        // A magnetic loop merges into its two footprints. Ease out
        // the ribbon where the photospheric flare takes over.
        float join=smoothstep(0.,.03,min(v.x,1.-v.x));
        float thread=.5+.5*cos(v.y*45.+1.8*sin(v.x*32.+v.z-clock*1.6));
        gl_FragColor=vec4(rgb,clamp(alpha*fade*join*(.76+.24*thread),0.,1.));
      }`});
  material.forceSinglePass=true;
  const stage=new T.Scene(),mesh=new T.Mesh(geo,material);
  mesh.frustumCulled=false;stage.add(mesh);
  let feature=null;
  function draw(renderer,camera,axes,relative,radius,dt){
    rot.copy(axes.quaternion).invert();
    eye.copy(relative).applyQuaternion(rot).divideScalar(radius);
    u.fade.value=1-T.MathUtils.smoothstep(eye.length(),2.6,3.9);
    feature=null;
    if(!u.fade.value)return;
    rot.multiply(camera.quaternion);
    dir.set(0,0,-1).applyQuaternion(rot);
    view.setFromMatrix4(matrix.makeRotationFromQuaternion(rot.invert()));
    if(!reduced)u.clock.value+=dt;
    // Inspect the geometry the player can actually see, including either
    // foot. An arch on the other hemisphere cannot win this selection.
    let best=Infinity;
    for(const {p,t,span} of samples){
      toward.subVectors(p,eye);
      const depth=toward.dot(dir);
      if(depth<=0)continue;
      const error=toward.lengthSq()-depth*depth;
      if(error>=best||error>(span*.14+depth*.015)**2)continue;
      const along=T.MathUtils.clamp(-eye.dot(toward)/toward.lengthSq(),0,1);
      if(toward.multiplyScalar(along).add(eye).lengthSq()<.999999)continue;
      best=error;feature=t<.14?'flare':t>.86?'spots':'loop';
    }
    const clear=renderer.autoClear;
    renderer.autoClear=false;
    try{renderer.render(stage,camera);}finally{renderer.autoClear=clear;}
  }
  return {draw,regions,get feature(){return feature;},dispose(){geo.dispose();material.dispose();}};
}
