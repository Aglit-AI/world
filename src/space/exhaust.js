import * as T from 'three';

const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

// One draw per vehicle. Nozzle centres, radii and plume lengths in metres.
// The mesh points down -Y and the mount rotates it into its own frame.
export function exhaustJet(nozzles){
  const geo=new T.BufferGeometry(),points=[],uv=[],triangles=[],axis=[];
  for(const [x,y,r,h] of nozzles){
    // Close the throat so a rear view shows a hot core through the plume.
    // Keep it just behind the brass nozzle, even at minimum power.
    const core=points.length/3,lip=y-r*.035;
    points.push(x,lip,0);uv.push(lip,0);axis.push(x);
    for(let i=0;i<=10;i++){
      const t=i/10,w=r*(1-t*t)*(.94+.06*Math.cos(8*t));
      for(let j=0;j<=16;j++){
        const a=j*Math.PI/8,n=points.length/3;
        points.push(x+w*Math.sin(a),lip-t*h,w*Math.cos(a));uv.push(lip,t);axis.push(x);
        if(!i&&j)triangles.push(core,n-1,n);
        if(j&&i)triangles.push(n-18,n-1,n,n-18,n,n-17);
      }
    }
  }
  geo.setIndex(triangles);geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('axisX',new T.Float32BufferAttribute(axis,1));
  const power={value:0},clock={value:0};
  const exhaust=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,uniforms:{power,clock},
    vertexShader:`attribute float axisX; uniform float power,clock;varying float v;
      void main(){
        vec3 p=position;v=uv.y;
        float throat=uv.x;
        // Widen downstream of each nozzle so a burn is visible from aft.
        p.xz=vec2(axisX,0.)+(p.xz-vec2(axisX,0.))*(.62+.38*power+power*1.65*sin(3.14159*v));
        p.y=throat+(p.y-throat)*(.09+power*(1.55+.04*sin(clock*18.)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform float power,clock;varying float v;
      void main(){
        float pulse=.91+.09*sin(32.*v-clock*13.);
        vec3 color=mix(vec3(.8,1.,1.),vec3(.05,.65,1.),smoothstep(.0,.38,v));
        color=mix(color,vec3(.15,.18,1.),smoothstep(.28,.94,v));
        gl_FragColor=vec4(color,sqrt(power)*pulse*(1.-smoothstep(.06,1.,v))*.84);
      }`});
  exhaust.forceSinglePass=true;
  const jet=new T.Mesh(geo,exhaust);jet.frustumCulled=false;jet.visible=false;
  jet.userData.burn=(amount,time)=>{
    power.value=amount;clock.value=reduce?.matches?0:time;jet.visible=amount>.006;
  };
  return jet;
}
