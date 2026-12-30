import * as T from 'three';
import {AU,solar} from '../objects/models.js';

const hues={Mercury:0xe4cdb7,Venus:0xffedc7,Earth:0x74c8ff,Moon:0xe3e2e4,
  Mars:0xff8253,Jupiter:0xffd4a2,Saturn:0xffe1a5,Uranus:0x97f2eb,Neptune:0x6da4ff,Sun:0xffedb2};
const {smoothstep}=T.MathUtils;

// Solar-system bodies use one draw until their discs resolve. The small
// light footprint is for visibility only. Navigation always uses real km.
export function discs(scene){
  const geometry=new T.InstancedBufferGeometry();
  geometry.setIndex([0,1,2,0,2,3]);
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  function stream(name){
    const attr=new T.InstancedBufferAttribute(new Float32Array(64*4),4).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute(name,attr);
    return attr;
  }
  const axes=stream('axis'),colors=stream('tint'),lights=stream('sunward');
  const glare={value:0},extent={value:1.55};
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{glare,extent},
    vertexShader:`
      uniform float extent;
      attribute vec4 axis,tint,sunward;
      varying vec2 uvDisk;
      varying vec4 hue,lightDir;
      void main(){
        vec3 c=mat3(viewMatrix)*axis.xyz;
        vec3 z=normalize(-c),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);
        vec3 L=mat3(viewMatrix)*sunward.xyz;
        lightDir=vec4(dot(x,L),dot(y,L),dot(z,L),sunward.w);
        uvDisk=position.xy*(sunward.w>=1.?extent:1.55);hue=tint;
        gl_Position=projectionMatrix*vec4(c+axis.w*(x*uvDisk.x+y*uvDisk.y),1.);
      }`,
    fragmentShader:`
      uniform float glare,extent;
      varying vec2 uvDisk;
      varying vec4 hue,lightDir;
      void main(){
        float r=length(uvDisk),aa=clamp(.55*fwidth(r),.008,.5);
        vec3 face=vec3(uvDisk,sqrt(max(0.,1.-r*r)));
        float phase=max(0.,dot(lightDir.xyz,face));
        float shade=mix(.075+.925*phase,1.,min(1.,abs(lightDir.w)));
        float mask=1.-smoothstep(1.-aa,1.+aa,r);
        // Unresolved sources become soft points. Fade continuously into
        // the true limb and phase as the angular diameter grows.
        if(lightDir.w<0.||lightDir.w>1.)mask=mix(mask,exp(-3.2*r*r),lightDir.w<0.?-lightDir.w:lightDir.w-1.);
        vec3 rgb=hue.rgb*shade;
        float alpha=mask*hue.a;
        if(lightDir.w>=1.&&glare>0.){
          float h=max(0.,r-1.);
          float halo=glare*(.74*exp(-h*.62)+.34*exp(-h*.126)+.115*exp(-h*.045))
                     *(1.-smoothstep(.6*extent,extent,r))*(1.-mask);
          vec3 tint=mix(vec3(1.,.37,.075),hue.rgb,exp(-h*.27));
          rgb=(rgb*alpha+tint*halo)/max(.00001,alpha+halo);
          alpha+=halo;
        }
        gl_FragColor=vec4(rgb,alpha);
        #include <colorspace_fragment>
      }`});
  const batch=new T.Mesh(geometry,mat);
  batch.visible=false;batch.frustumCulled=false;batch.renderOrder=2;scene.add(batch);
  const order=[],scratch=new Float32Array(64*4);
  const color=new T.Color(),ray=new T.Vector3(),light=new T.Vector3(),inverse=new T.Quaternion();
  let count=0,focal=1,wide=1,tall=1;
  const toSun=new T.Vector3();
  let solarDistance,solarRadius,exposure;
  function begin(camera,observer){
    solarDistance=observer.length();
    solarRadius=solar.Sun/Math.max(solar.Sun,solarDistance);
    toSun.copy(observer).negate().normalize();
    exposure=1;glare.value=0;
    count=order.length=0;inverse.copy(camera.quaternion).invert();
    tall=Math.tan(camera.fov*Math.PI/360);wide=tall*camera.aspect;
    focal=innerHeight/(2*tall);
    batch.position.copy(camera.position);
  }
  // Returns true only when there is enough visible detail for a globe.
  function project(body,center,delta,d,depth,loaded,selected,shift=0){
    const ratio=body.radius/d;
    const sun=body.id==='Sun';
    // Reduce glare when an intervening body covers the Sun. The
    // foreground disc itself handles the exact silhouette.
    if(!sun&&d>0&&d<solarDistance&&ratio>solarRadius*.01&&delta.dot(toSun)>0){
      const separation=ray.copy(delta).divideScalar(d).distanceTo(toSun);
      const overlap=(solarRadius+ratio-separation)/(2*solarRadius);
      if(overlap>0)exposure*=1-Math.min(1,overlap,(ratio/solarRadius)**2);
    }
    if(!d||loaded&&ratio>.12)return true;
    const tangent=ratio/Math.sqrt(Math.max(1e-6,1-ratio*ratio));
    const px=focal*tangent;
    ray.copy(delta).applyQuaternion(inverse).multiplyScalar(1/d);
    if(sun)extent.value=1.55+Math.min(39,.225/Math.max(tangent,1/focal));
    const pad=sun?extent.value*Math.max(tangent,1/focal):Math.max(3/focal,ratio)*2;
    if(ray.z>=0||Math.abs(ray.x)>pad-ray.z*wide||Math.abs(ray.y)>pad-ray.z*tall)return ratio>.12;
    // Tiny moons are visible locally. Do not turn a gas giant into a cluster
    // of indistinguishable dots all the way from Earth.
    const visibility=body.parent&&!selected?smoothstep(px,.10,.65):1-smoothstep(d,55*AU,120*AU);
    if(visibility>0&&(sun||!loaded||px<11)&&count<axes.count){
      // Continue the glare around the resolved globe, then make room for
      // the actual corona. Distance controls brightness independently of zoom.
      if(sun)glare.value=visibility*(1-smoothstep(ratio,.035,.119))*
        Math.min(1,Math.pow(AU/d,.68))*smoothstep(px,.04,.85);
      color.set(body.tint??hues[body.id]??0xe2d9cc);
      light.copy(center).negate();
      if(body.orbit)light.add(body.center);
      light.normalize();
      // On a plane in front of the sphere the radius is tan(asin(r/d)).
      depth*=Math.max(.001,1-ratio);
      const radius=Math.max(tangent,1/focal);
      const unresolved=1-smoothstep(px,.45,1.35);
      const lit=body.id==='Sun'?1:.5-.5*light.dot(delta)/d;
      const intensity=(.32+.68*Math.sqrt(Math.max(0,lit)))*(.42+.58*Math.min(1,Math.sqrt(px)));
      const strength=(loaded?1-smoothstep(px,3,11):1)*(1-unresolved*(1-intensity));
      order.push(count);
      axes.setXYZW(count,depth*delta.x/d,depth*delta.y/d,depth*delta.z/d,depth*radius);
      colors.setXYZW(count,color.r*(1-shift),color.g,color.b*(1+shift),visibility*strength);
      lights.setXYZW(count++,light.x,light.y,light.z,body.id==='Sun'?1+unresolved:-unresolved);
    }
    return px>3;
  }
  function end(){
    glare.value*=exposure;
    geometry.instanceCount=count;batch.visible=count>0;
    if(count>1){
      // Blend translucent footprints far to near, e.g. the Moon over the Sun.
      const d=i=>axes.getX(i)**2+axes.getY(i)**2+axes.getZ(i)**2;
      order.sort((a,b)=>d(b)-d(a));
      for(const stream of [axes,colors,lights]){
        const values=stream.array;
        scratch.set(values);
        for(let i=0;i<count;i++)for(let j=0;j<4;j++)values[4*i+j]=scratch[4*order[i]+j];
      }
    }
    if(count)axes.needsUpdate=colors.needsUpdate=lights.needsUpdate=true;
  }
  return {begin,project,end,hide(){batch.visible=false;}};
}
