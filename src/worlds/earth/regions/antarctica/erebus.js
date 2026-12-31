// Ice Tower Ridge, Ross Island. Approximate gazetteer anchor 77°32′S 167°06′E.
// Tier 3: temporary fumaroles change shape. Individual forms and spacing inferred.
export const erebus={siteId:'antarctica-erebus',name:'Antarctica · Ice Tower Ridge',
  loc:[-77.53333,167.1],look:[-77.53303,167.1009],yaw:2.567,view:{pitch:-.21},resume:true,outdoor:true};

// East, south, radius, height, wind lean. Leave an open diagonal trough.
const vents=[[4,-17,3.6,8.65,2.1],[.3,-15,1.25,2.7,.4],[8,-20,1.7,4,.48],
  [18,-13,2.5,5.8,-1.4],[21,-14,1.5,3,.6],[28,-36,4,6.1,1.1],[22,-38,1.9,5,-.4],
  [39,-44,2.2,5.7,1],[54,-48,4.2,10,2.2],[60,-49,2,4.7,.2],
  [-12,4,2.1,4,.4],[-19,13,3.3,8.5,1.1],[-24,11,1.4,3.1,.3],[-43,24,3,7,.4],
  [-51,31,4.3,9,1.6],[-62,36,2.3,6.3,.5],[-70,38,1,2.8,.1]];

export function iceRidge(T,world,x,z,ground){
  const positions=[],colors=[],contacts=[];
  const tint=new T.Color();
  function triangle(a,b,c){
    for(const v of [a,b,c]){
      positions.push(v[0],v[1],v[2]);
      tint.setHex(v[3]).multiplyScalar(v[4]);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  for(const [e,s,r,h,lean] of vents){
    const y=ground(x+e,z+s),n=24;
    contacts.push([x+e,z+s,y,r,h]);
    let prev;
    // Deep blue throat, scalloped snow lip and wind-carved collars.
    for(const [t,w,color] of [[-.3,1.18,0x7295b3],[0,1,0x91bcd2],[.1,.86,0xc4dfef],
      [.23,.72,0xe2eff6],[.34,.67,0xb1d4e6],[.39,.69,0xe5f5ff],[.53,.56,0xc4e3f2],
      [.62,.43,0x9cc7de],[.67,.48,0xe8f7ff],[.81,.39,0xc3deed],[.95,.29,0xe3f6ff],
      [1,.23,0xf8fdff],[.98,.13,0xd3f1fa],[.68,.09,0x395873],[.67,0,0x243b53]]){
      const ring=[];
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n,flute=Math.sin(5*a+e+t*3)+.6*Math.cos(9*a+s-t);
        const shoulder=1+.19*Math.sin(e)*Math.sin(t*5)+.09*Math.cos(2*a+s);
        const radius=r*w*shoulder*(1+.1*flute+.1*Math.sin(3*a+s));
        const u=e+radius*Math.cos(a)+lean*Math.max(0,t)**2;
        const v=s+radius*Math.sin(a)*.88;
        const floor=ground(x+u,z+v);
        const level=y+h*(t+.024*Math.cos(3*a+e)+.012*flute);
        ring.push([u,t<0?Math.min(floor-.6,level):t<.3?level+(floor-y)*(1-t/.3):level,v,color,.93+.04*flute]);
      }
      if(prev)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        triangle(prev[i],ring[i],ring[j]);triangle(prev[i],ring[j],prev[j]);
      }
      prev=ring;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);
  mesh.name='Erebus · Ice Tower Ridge';mesh.position.set(x,0,z);mesh.receiveShadow=true;
  // Condensation follows a crosswind. A single soft point cloud for all plumes.
  const sources=[],phases=[];
  for(const [e,s,r,h,lean] of vents){
    if(h<5.5)continue;
    for(let i=0;i<28;i++){
      sources.push(e+lean,ground(x+e,z+s)+h-.15,s);
      phases.push(i/28,Math.sin(e+i*7),Math.cos(i*3+s));
    }
  }
  const mist=new T.BufferGeometry();
  mist.setAttribute('position',new T.Float32BufferAttribute(sources,3));
  mist.setAttribute('phase',new T.Float32BufferAttribute(phases,3));
  const vapour=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},scale:{value:1}},
    vertexShader:`
      uniform float time,scale;
      attribute vec3 phase;
      varying float opacity;
      void main(){
        float t=fract(phase.x+time*.21);
        vec3 drift=vec3(t*t*7.,t*3.8,-t*1.6);
        drift+=vec3(phase.y,phase.z,phase.y)*(.09+t*.83);
        vec4 eye=modelViewMatrix*vec4(position+drift,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((.45+t*2.7)*scale/max(1.,-eye.z),1.,120.);
        opacity=.24*(1.-t)*smoothstep(0.,.1,t);
      }`,
    fragmentShader:`
      varying float opacity;
      void main(){
        float a=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.92,.97,1.,a*opacity);
      }`
  });
  const steam=new T.Points(mist,vapour);
  steam.onBeforeRender=(renderer,scene,camera)=>{
    vapour.uniforms.time.value=performance.now()*.001;
    vapour.uniforms.scale.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
  };
  mesh.add(steam);
  world.add(mesh);
  return {
    resolve(u,v,r,feet,out){
      if(Math.abs(u-x)>80||Math.abs(v-z)>60)return false;
      for(const [a,b,y,w,h] of contacts){
        if(feet>y+h+1||feet<y-w-1)continue;
        const dx=u-a,dz=v-b,l=Math.hypot(dx,dz),limit=w*.96+r;
        if(l>=limit)continue;
        out.x=a+(l?dx/l:1)*limit;out.z=b+(l?dz/l:0)*limit;out.hit=true;
        return true;
      }
      return false;
    },
    dispose(){mesh.removeFromParent();geo.dispose();mat.dispose();mist.dispose();vapour.dispose()}
  };
}
