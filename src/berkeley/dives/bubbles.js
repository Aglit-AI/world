// One depth-tested point batch. Birth positions stay in the water as the
// swimmer moves away. No particles persist beyond this dive.
export function bubbleTrail(T,scene,mobile){
  const count=mobile?32:64,life=3.6;
  const geometry=new T.BufferGeometry();
  const origins=new T.BufferAttribute(new Float32Array(count*3),3);
  const born=new T.BufferAttribute(new Float32Array(count).fill(-10),1);
  geometry.setAttribute('position',origins.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('born',born.setUsage(T.DynamicDrawUsage));
  const clock={value:0},pixels={value:1};
  const points=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{clock,pixels},transparent:true,depthWrite:false,
    vertexShader:`
      attribute float born;
      uniform float clock,pixels;
      varying float alpha;
      void main(){
        float age=clock-born;
        float seed=fract(born*37.61);
        vec3 p=position;
        p.y+=age*(.48+.54*seed);
        p.xz+=age*vec2(.08,.025)+min(age,.6)*.14*vec2(sin(age*5.+seed*15.),cos(age*4.+seed*21.));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        alpha=smoothstep(0.,.12,age)*(1.-smoothstep(2.,3.6,age))*
          smoothstep(.1,.38,-p.y)*smoothstep(.35,.95,-eye.z)*(1.-smoothstep(7.,14.,-eye.z));
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(pixels*projectionMatrix[1][1]*(.017+.036*seed)*(.8+.18*age)/max(.2,-eye.z),1.,26.);
      }`,
    fragmentShader:`
      varying float alpha;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float r=length(p);
        float rim=smoothstep(.54,.85,r)*(1.-smoothstep(.85,1.,r));
        float shine=1.-smoothstep(.04,.32,length(p+vec2(.36,.42)));
        gl_FragColor=vec4(mix(vec3(.47,.84,.92),vec3(1.),shine),alpha*(.68*rim+.89*shine+.055*(1.-smoothstep(.7,1.,r))));
      }`
  }));
  const size=new T.Vector2();
  points.onBeforeRender=renderer=>{pixels.value=renderer.getDrawingBufferSize(size).y};
  points.frustumCulled=false;points.visible=false;scene.add(points);
  let index=0,next=0,last=-10;
  return (time,x,y,z,heading,speed,sub,wet)=>{
    if(!wet&&!points.visible)return;
    if(time<clock.value||!wet){
      born.array.fill(-10);born.needsUpdate=true;next=0;last=-10;
    }
    clock.value=time;
    // Short exhalations, or an intermittent wake at the stern under thrust.
    if(wet&&time>=next&&(sub?speed>1.2:time%3.4<.68)){
      const back=sub?1.9:-.24,side=(sub?(index%2?.94:-.94):0)+(Math.random()-.5)*.17;
      const s=Math.sin(heading),c=Math.cos(heading);
      origins.setXYZ(index,x-back*s+side*c,-y+(sub?-.27:.38),z-back*c-side*s);
      born.setX(index,time);
      origins.needsUpdate=born.needsUpdate=true;
      index=(index+1)%count;
      last=time;next=time+(mobile?.12:.067)*(sub?.82:1);
    }
    points.visible=wet&&time-last<life;
  };
}
