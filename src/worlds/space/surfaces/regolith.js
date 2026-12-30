import * as T from 'three';

// Tileable material channels in linear space. Small grains, erosion and
// loose rocks are illustrative only and never change the survey elevations.
function grains(){
  const n=256,field=new Float32Array(n*n),pixels=new Uint8Array(n*n*4);
  let seed=8345;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const mix=(a,b,f)=>a+(b-a)*f;
  for(let step=1;step<=64;step*=2){
    const w=n/step,noise=Float32Array.from({length:w*w},random);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=Math.floor(x/step),j=Math.floor(y/step),a=(i+1)%w,b=(j+1)%w;
      let u=x/step-i,v=y/step-j;
      u=u*u*(3-2*u);v=v*v*(3-2*v);
      field[y*n+x]+=(mix(mix(noise[j*w+i],noise[j*w+a],u),mix(noise[b*w+i],noise[b*w+a],u),v)-.5)*step**.36;
    }
  }
  const get=(x,y)=>field[(y&255)*n+(x&255)];
  const byte=v=>Math.max(0,Math.min(255,v));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(y*n+x)*4;
    pixels[k]=byte(128+82*(get(x-1,y)-get(x+1,y)));
    pixels[k+1]=byte(128+82*(get(x,y-1)-get(x,y+1)));
    pixels[k+2]=byte(128+39*get(x,y));
    pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}
export function finishSurface(scene,mat,sun,moon){
  const grain=grains(),base=mat.onBeforeCompile;
  const daylight={value:0},dust={value:1};
  const light={value:sun.position};
  mat.customProgramCacheKey=()=>moon?'lunar-soil':'martian-soil';
  mat.onBeforeCompile=s=>{
    base(s);
    Object.assign(s.uniforms,{grainMap:{value:grain},solarDir:light,daylight,dust});
    s.fragmentShader='uniform sampler2D grainMap; uniform vec3 solarDir; uniform float daylight,dust;\n'+s.fragmentShader
      .replace('diffuseColor.rgb*=1.+grain*.24;',`
        p=groundPoint.xz+shift;
        vec3 micro=texture2D(grainMap,p*.83).rgb-.5;
        vec3 gravel=texture2D(grainMap,mat2(.8,.6,-.6,.8)*p*.136).rgb-.5;
        vec3 bed=texture2D(grainMap,p*.017+gravel.b*.032).rgb-.5;
        vec3 layer=texture2D(grainMap,p*.0019+bed.b*.04).rgb-.5;
        vec2 key=mix(vec2(-.82,.53),solarDir.xz,daylight);
        float facets=dot(micro.rg*.87+gravel.rg*.66+bed.rg*.43,key);
        float mottling=grain*.13+micro.b*.32+gravel.b*.47+bed.b*.42+layer.b*.38;
        diffuseColor.rgb*=clamp(1.+mottling+facets,.28,1.68);
        ${moon?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.68);':
        'diffuseColor.rgb*=mix(vec3(.59,.54,.55),vec3(1.13,1.14,1.08),smoothstep(-.36,.25,bed.b+gravel.b*.6));'}
      `);
    if(!moon)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 mist=mix(vec3(.083,.046,.052),vec3(.81,.44,.24),daylight);
      outgoingLight=mix(outgoingLight,mist,dust*.82*(1.-exp(-length(vViewPosition)*.000023)));
      #include <opaque_fragment>`);
  };
  // Blend out the terrestrial-looking star field near the ground. Render
  // behind geometry, preserving the flight sky once the player ascends.
  const sky=new T.Mesh(new T.SphereGeometry(1400000,32,16),new T.ShaderMaterial({
    side:T.BackSide,transparent:true,depthTest:true,depthWrite:false,
    uniforms:{solarDir:light,daylight,dust},
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 ray;uniform vec3 solarDir;uniform float daylight,dust;
    void main(){
      vec3 d=normalize(ray);
      float edge=pow(1.-clamp(d.y,0.,1.),5.);
      float glow=max(0.,dot(d,solarDir));
      vec3 color=${moon?'vec3(.00045,.00065,.0011)':
      'mix(vec3(.003,.005,.014)+edge*vec3(.08,.041,.038),mix(vec3(.20,.082,.052),vec3(.81,.44,.24),edge)+vec3(.48,.42,.36)*pow(glow,32.),daylight)'};
      color+=vec3(1.,.94,.81)*smoothstep(.999982,.999996,glow)*daylight;
      gl_FragColor=vec4(color,dust*${moon?'.87':'.98'});
      #include <colorspace_fragment>
    }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
  return {update(h){
    daylight.value=T.MathUtils.smoothstep(sun.position.y,-.12,.25);
    dust.value=1-T.MathUtils.smoothstep(h,1,moon?8:45);
    sky.visible=dust.value>0;
  },dispose:()=>grain.dispose()};
}

// A deformed, chipped stone with matching coordinates at shared vertices.
export function rockGeometry(){
  const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const k=.87+.14*Math.sin(9*x-4*y+7*z)+.09*Math.cos(4*y+8*z);
    p.setXYZ(i,x*k+.17*y,Math.min(.72,y*k+.09*x),z*k);
  }
  g.computeVertexNormals();
  return g;
}
