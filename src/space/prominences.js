import * as T from 'three';
import {stellarProfile} from './starSurface.js';

// Magnetic loops are illustrative, in the same rotating frame as the
// paired spots. One ribbon batch for the whole star, in stellar radii.
export function prominences(body){
  const profile=stellarProfile(body),solar=profile.kind==='solar';
  const glow=profile.kind==='aStar';
  const fan=glow||profile.kind==='wind'||profile.kind==='plume';
  const plume=profile.kind==='plume';
  const points=[],strips=[],params=[],samples=[],regions=[];
  const strands=matchMedia('(max-width: 700px), (pointer: coarse)').matches?6:9;
  const focusStrand=Math.floor(strands/2);
  const eye=new T.Vector3(),view=new T.Matrix3(),matrix=new T.Matrix4();
  const rot=new T.Quaternion(),toward=new T.Vector3(),dir=new T.Vector3();
  const steps=56;
  for(const [index,[lat,lon,span]] of profile.regions.entries()){
    const a=lat*Math.PI/180,b=lon*Math.PI/180;
    const up=new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b));
    const east=new T.Vector3(-Math.sin(b),0,-Math.cos(b));
    const north=east.clone().cross(up);
    for(let j=0;j<strands;j++){
      const seed=index*5.8+profile.uniforms.activity.value.y+j*2.4;
      const spread=2*j/(strands-1)-1;
      for(let i=0;i<=steps;i++){
        const t=i/steps,theta=Math.PI*t,arch=Math.sin(theta);
        const loop=(1.24+.33*Math.sin(index*4.1))*(1-.58*j/strands)*(profile.kind==='flare'?1.24:1);
        const curl=.07*Math.sin(4*theta+seed)+.035*Math.sin(9*theta+seed);
        const p=up.clone().multiplyScalar(Math.cos(span)+span*arch*(loop+curl))
          .addScaledVector(east,-Math.cos(theta)*Math.sin(span)+span*arch*.13*Math.sin(3*theta+seed))
          .addScaledVector(north,span*arch*(.19*Math.sin(seed)+.16*Math.cos(3*theta+seed)));
        if(fan){
          // Streams diverge from the same bright foot as the spot shader.
          // A giant's expanding plume curls over as the gas rises.
          // Keep height increasing along a streamer. Broad ribbons that
          // fold back on themselves form horizontal seams in grazing views.
          const rise=plume?1.56*t+.095*arch:glow?.91*t:1.96*t;
          const flare=plume?.88*arch:1.19*t*t;
          const bend=plume?1.18*t+.33*Math.sin(2*theta-1)*arch:1.35*t*t;
          p.copy(up).multiplyScalar(Math.cos(span)+span*rise*(1-.16*Math.abs(spread)))
            .addScaledVector(east,-Math.sin(span)+span*(bend+spread*(.052+flare)+.08*arch*Math.sin(4*theta+seed)+.36*curl*t))
            .addScaledVector(north,span*(spread*.38*arch+.14*Math.sin(2*theta+seed)*t));
        }
        if(i%2===0&&(j===0||j===focusStrand||j===strands-1))samples.push({p,t,span});
        if(j===focusStrand&&i===steps/2)regions.push({lat,lon,span,apex:p});
        const v=points.length/3;
        for(const side of [-1,1]){
          points.push(...p.toArray());
          params.push(t,side,seed,span*(fan?(glow?.45:plume?.34:.23):j===0?.22:.11));
        }
        if(i)strips.push(v-2,v-1,v,v,v-1,v+1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(strips);
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('param',new T.Float32BufferAttribute(params,4));
  const u={eye:{value:eye},view:{value:view},clock:profile.uniforms.stellarTime,
    filament:profile.uniforms.filament,embers:profile.uniforms.embers,fan:{value:fan?1:0},fade:{value:1}};
  const material=new T.ShaderMaterial({uniforms:u,defines:glow?{GLOW:1}:{},side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
      uniform vec3 eye;
      uniform mat3 view;
      uniform float clock,fan;
      attribute vec4 param;
      varying vec3 path;
      varying vec3 v;
      void main(){
        float t=param.x;
        vec3 radial=normalize(position);
        vec3 east=normalize(cross(vec3(0,1,0),radial));
        float a=t*3.141593;
        vec3 edge=normalize(mix(sin(a)*radial-cos(a)*east,east,fan));
        float drift=sin(param.z+clock*.59+a*5.)+.5*sin(9.*a+clock*.83);
        vec3 p=position+param.w*(edge*(param.y+fan*t*drift*.33)+radial*drift*.21*sin(a)*(1.-fan));
        path=p-eye;
        v=param.xyz;
        gl_Position=projectionMatrix*vec4(view*path*100.,1.);
      }`,
    fragmentShader:`
      uniform vec3 eye;
      uniform float clock,fade,fan;
      uniform vec3 filament,embers;
      varying vec3 path;
      varying vec3 v;
      void main(){
        // Clip the back of each arch against the analytic photosphere,
        // including when the camera flies between the two footpoints.
        vec3 closest=eye+path*clamp(-dot(eye,path)/max(1.e-12,dot(path,path)),0.,1.);
        if(dot(closest,closest)<.999999)discard;
        float edge=abs(v.y);
        float flow=.5+.5*sin(v.x*37.-clock*2.3+v.z+1.5*sin(v.x*21.+clock));
        float flare=(1.-fan)*pow(max(0.,sin(clock*.53+v.z)),8.)*exp(-v.x*12.);
        float core=exp(-edge*8.);
        float jet=exp(-190.*pow(abs(fract(clock*.14+v.z*.173)-v.x),2.));
        vec3 rgb=mix(embers,filament,min(1.,core+.38*flow+flare+.33*jet));
        rgb+=vec3(.76,.83,1.)*(core*(.26+.8*jet)+.3*flare);
        float alpha=(.48+.38*flow+.24*core+flare+.27*jet)*pow(1.-min(edge,1.),1.7);
        // A magnetic loop merges into its two footprints. Ease out
        // the ribbon where the photospheric flare takes over.
        float join=smoothstep(0.,.025,v.x)*(1.-smoothstep(mix(.97,.49,fan),1.,v.x));
        float thread=.5+.5*cos(v.y*45.+1.8*sin(v.x*32.+v.z-clock*1.6));
        #ifdef GLOW
        rgb=mix(embers,filament,.56+.35*flow);
        alpha*=.49;
        #endif
        gl_FragColor=vec4(rgb,clamp(alpha*fade*join*(.72+.28*thread),0.,1.));
        #include <colorspace_fragment>
      }`});
  material.forceSinglePass=true;
  const stage=new T.Scene(),mesh=new T.Mesh(geo,material);
  mesh.frustumCulled=false;stage.add(mesh);
  let feature=null;
  function draw(renderer,camera,axes,relative,radius){
    rot.copy(axes.quaternion).invert();
    eye.copy(relative).applyQuaternion(rot).divideScalar(radius);
    u.fade.value=1-T.MathUtils.smoothstep(eye.length(),2.6,3.9);
    feature=null;
    if(!u.fade.value)return;
    rot.multiply(camera.quaternion);
    dir.set(0,0,-1).applyQuaternion(rot);
    view.setFromMatrix4(matrix.makeRotationFromQuaternion(rot.invert()));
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
      best=error;
      feature=solar?(t<.14?'flare':t>.86?'spots':'loop'):
        fan?profile.kind:profile.kind==='flare'&&t<.2?'eruption':'arch';
    }
    const clear=renderer.autoClear;
    renderer.autoClear=false;
    try{renderer.render(stage,camera);}finally{renderer.autoClear=clear;}
  }
  return {draw,regions,get feature(){return feature;},dispose(){geo.dispose();material.dispose();}};
}
