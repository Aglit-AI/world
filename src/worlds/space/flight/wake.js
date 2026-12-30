import * as T from 'three';
import {LIGHT_SPEED} from '../astronomy/physical.js';

// Screen-space light trails, behind the craft. The astronomical sky and
// navigation markers retain their measured bearings and angular sizes.
export function flightWake(scene){
  const u={time:{value:0},strength:{value:0},speed:{value:0},warp:{value:0},
    bank:{value:0},axis:{value:new T.Vector2()},aspect:{value:1},pulse:{value:1}};
  const blend={uniforms:u,transparent:true,depthWrite:false,depthTest:false,
    blending:T.AdditiveBlending,side:T.DoubleSide};
  function add(geometry,vertexShader,fragmentShader){
    const mat=new T.ShaderMaterial({...blend,vertexShader,fragmentShader});
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(geometry,mat);
    mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=12;scene.add(mesh);
    return mesh;
  }

  // Reuse a segmented ribbon for each streak. The vertex shader moves
  // and tapers them, including the broader coloured bands at warp.
  const geometry=new T.InstancedBufferGeometry();
  const points=[],indices=[],seeds=[];
  for(let i=0;i<=5;i++){
    const j=i*2;
    points.push(-1,i/5,0,1,i/5,0);
    if(i)indices.push(j-2,j-1,j,j,j-1,j+1);
  }
  const count=globalThis.matchMedia?.('(pointer: coarse), (max-width: 700px)').matches?164:252;
  for(let i=0;i<count;i++)seeds.push(i*2.399963,(i*.754877666)%1,(i*.569840291)%1);
  geometry.setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),3));
  geometry.instanceCount=count;
  const streaks=add(geometry,`
    attribute vec3 seed;
    uniform float time,speed,strength,warp,bank,aspect;
    uniform vec2 axis;
    varying vec4 light;
    varying vec2 profile;
    void main(){
      float age=fract(seed.y+time*(.39+.39*seed.z));
      float along=position.y;
      float veil=step(.91,seed.z);
      float start=.46-.23*warp;
      float head=start+1.48*age*age;
      float lengthFactor=.025+.18*speed+warp*(.30+.35*seed.z);
      float r=head-lengthFactor*(head-start)*(1.-along);
      float a=seed.x+bank*r*.29;
      vec2 ray=vec2(cos(a),sin(a));
      vec2 normal=normalize(vec2(-ray.y,ray.x*aspect))/vec2(aspect,1.);
      float width=(.0018+.0018*seed.z+warp*(.006+.01*seed.y))*(.48+.7*r);
      width+=veil*.115*warp*r;
      vec2 p=axis*(1.-min(1.,r)) + ray*r + normal*(position.x*width);
      vec3 tint=mix(vec3(.17,.75,1.),vec3(.52,.29,1.),smoothstep(.32,.9,seed.y));
      if(seed.z<.09)tint=vec3(1.,.64,.33);
      float fade=smoothstep(.04,.57,age)*(1.-smoothstep(.80,1.,age));
      light=vec4(tint,strength*fade*mix(.54+.53*seed.z,.22*warp,veil));
      profile=position.xy;
      gl_Position=vec4(p,0.,1.);
    }`,`
    varying vec4 light;
    varying vec2 profile;
    void main(){
      float side=abs(profile.x);
      float edge=1.-smoothstep(.03,1.,side);
      float core=1.-smoothstep(.0,.24,side);
      float tail=profile.y;
      float shape=tail*(1.-smoothstep(.76,1.,tail));
      gl_FragColor=vec4(mix(light.rgb,vec3(.85,.97,1.),core*tail),light.a*shape*(edge+.93*core));
    }`);

  // A single outward-moving wave on the first crossing. Re-arm below
  // 0.8 c so small corrections near the threshold cannot repeat the pulse.
  const ring=add(new T.RingGeometry(.65,1.35,96),`
    uniform float pulse,aspect;
    varying vec2 radial;
    void main(){
      radial=position.xy;
      float r=.16+1.65*pulse*pulse;
      gl_Position=vec4(position.xy*r*max(1.,aspect)/vec2(aspect,1.),0.,1.);
    }`,`
    uniform float pulse;
    varying vec2 radial;
    void main(){
      float d=length(radial)-1.;
      float band=.78*exp(-abs(d)*75.)+.18*exp(-abs(d)*10.);
      float fade=smoothstep(.0,.30,pulse)*(1.-smoothstep(.65,1.,pulse));
      gl_FragColor=vec4(mix(vec3(.43,.22,1.),vec3(.39,.97,1.),smoothstep(-.1,.0,d)),band*fade);
    }`);
  let crossed=false;
  const nose=new T.Vector3(),aim=new T.Vector2();
  return (dt,rate,aspect,pose,speed,kick,enabled)=>{
    const ratio=rate/LIGHT_SPEED;
    if(ratio<.8)crossed=false;
    if(ratio>=1&&!crossed){
      crossed=true;
      if(enabled)u.pulse.value=0;
    }
    u.pulse.value=Math.min(1,u.pulse.value+dt/.94);
    ring.visible=enabled&&u.pulse.value<1;
    const warp=T.MathUtils.smoothstep(ratio,.12,1)*.79+
      .21*T.MathUtils.smoothstep(Math.log2(Math.max(1,ratio)),0,8);
    u.warp.value+=(warp-u.warp.value)*(1-Math.exp(-5*dt));
    // Collapse the streaks as the hull catches up to the camera.
    // The speed-of-light crossing still depends on true flight speed.
    const coast=1-.55*pose.brake;
    u.time.value+=dt*(.32+speed*1.55+kick*.6+u.warp.value*.48)*coast;
    u.aspect.value=aspect;
    u.bank.value=pose.bank;
    u.speed.value=Math.min(1,speed+kick*.22)*coast;
    u.strength.value=(T.MathUtils.smoothstep(speed,.025,.65)*(.28+.41*pose.power+.22*kick)+u.warp.value*.85)*coast;
    nose.set(0,1,0).applyQuaternion(pose.rotation);
    aim.set(nose.x,nose.y).multiplyScalar(.24);
    u.axis.value.lerp(aim,1-Math.exp(-dt*5));
    streaks.visible=enabled&&u.strength.value>.005;
  };
}
