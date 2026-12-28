import * as T from 'three';
import {box as solid} from '../climb/solids.js';

// Cloud Gate, AT&T Plaza. The envelope is 66 × 42 × 33 feet. A 12-foot
// arch opens into the deeper omphalos. Individual contours are estimates.
// https://pbcchicago.com/press_releases/millennium-park-sculpture-named-cloud-gate-by-artist-anish-kapoor/
// https://chicago.gov/city/en/depts/dca/supp_info/chicago_s_publicartcloudgateinmillenniumpark.html
// One meridian for the steel, the head clearance and the walkable crown.
// u is the north–south position divided by half the length.
function section(u){
  const r=Math.sqrt(Math.max(0,1-u*u));
  const crown=3.9+6.16*r;
  const sill=3.9-6.16*r+5.92*r**14*(1+6*u*u)-.60*r**22*(1+8*u*u);
  return {half:6.4*r,mid:(crown+sill)/2,rise:(crown-sill)/2,lift:3.55*r**24};
}
function shell(){
  const axial=80,around=112,positions=[-10.06,3.9,0],indices=[];
  // Cross sections shrink to a common tangent at either tip. Lift the
  // entrance and the inner chamber independently so both lips stay rounded.
  for(let i=1;i<axial;i++){
    const u=Math.sin(Math.PI*(i/axial-.5));
    const {half,mid,rise,lift}=section(u);
    for(let j=0;j<around;j++){
      const a=j*Math.PI*2/around,s=Math.sin(a);
      const chamber=lift*Math.max(0,-s)**23;
      positions.push(10.06*u,mid+rise*s+chamber,half*Math.cos(a));
    }
  }
  const last=positions.length/3;
  positions.push(10.06,3.9,0);
  // Weld the seam and share each pole, including its normal. Tiny normal
  // discontinuities are particularly visible against the mirrored horizon.
  for(let j=0;j<around;j++){
    const next=(j+1)%around;
    indices.push(0,1+j,1+next,last,last-around+next,last-around+j);
    for(let i=0;i<axial-2;i++){
      const a=i*around+1+j,b=i*around+1+next;
      indices.push(a,a+around,b,b,a+around,b+around);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// A small original panorama for the polished skin. Broad light over the
// lake to the east, a stepped skyline along Michigan Avenue to the west.
// The silhouettes suggest the park surround, not a survey of every tower.
function park(){
  const canvas=document.createElement('canvas'),w=canvas.width=1536,h=canvas.height=384;
  const g=canvas.getContext('2d'),horizon=h*.90;
  let seed=2006;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function rect(x,y,width,height,color){
    g.fillStyle=color;g.fillRect(x,y,width,height);
  }
  function oval(x,y,rx,ry,color){
    g.fillStyle=color;g.beginPath();
    g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
  }
  const sky=g.createLinearGradient(0,0,0,horizon);
  sky.addColorStop(0,'#5289c4');sky.addColorStop(.55,'#8fbee1');sky.addColorStop(1,'#fff4dd');
  rect(0,0,w,h,sky);
  for(let i=0;i<23;i++){
    const x=100+random()*(w-200),y=60+random()*208,r=12+random()*33;
    const cloud=g.createLinearGradient(0,y-r,0,y+r*.6);
    cloud.addColorStop(0,'#fffef7');cloud.addColorStop(.64,'#eff7fa');cloud.addColorStop(1,'#c6deef');
    oval(x,y,r*2,r*.48,cloud);
    for(let k=-1;k<=1;k++)oval(x+r*k*.78,y-r*.16,r*.78,r*(.45+.48*random()),cloud);
  }
  // Distant curtain walls, masonry piers and individual penthouses.
  for(let row=0;row<2;row++){
    for(let x=0;x<w;){
      const width=14+Math.floor(random()*36),west=x<w*.59||x>w*.89;
      const height=(west?62+random()*142:13+random()*17)*(row ? .68 : 1);
      const y=horizon-height,warm=random()>.56;
      const face=warm?'#c1ad92':row?'#6e858f':'#89a5bb';
      const shade=warm?'#665e5e':'#32475c';
      const front=width*(.5+random()*.33);
      rect(x+width*.21,y-6,width*.51,9,shade);
      rect(x,y,width,height,shade);
      rect(x,y,front,height,face);
      rect(x,y,front,2,'#f7e7c8');
      for(let a=x+2;a<x+front-1;a+=5)rect(a,y+4,2,height-4,shade);
      for(let b=y+8;b<horizon;b+=7)rect(x,b,width,1,row?'#242f3e':'#b2c5cf');
      if(west&&height>180)rect(x+width*.5,y-24,1,24,shade);
      x+=width+Math.floor(random()*9);
    }
  }
  // A broken tree line and the pale plaza rim sit below the windows.
  rect(0,horizon-6,w,h,'#353e44');
  for(let i=0;i<220;i++){
    const x=random()*w,y=horizon-9-random()*11,r=6+random()*14;
    rect(x-1,y,3,28,'#393c3e');
    oval(x,y,r,r*.87,'#253b40');
    oval(x-3,y-r*.3,r*.86,r*.56,random()>.4?'#516953':'#789067');
  }
  rect(0,horizon+4,w,2,'#e0d5bb');
  rect(0,horizon+6,w,34,'#565c64');
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=T.RepeatWrapping;
  return texture;
}

function polishedSteel(panorama){
  const material=new T.MeshPhongMaterial({shininess:104,specular:0xe4efff});
  material.onBeforeCompile=shader=>{
    shader.uniforms.gatePark={value:panorama};
    shader.vertexShader='varying vec3 gatePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ngatePoint=position;');
    shader.fragmentShader='varying vec3 gatePoint; uniform sampler2D gatePark;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 p=gatePoint;
        vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float shade=1.;
        // Inside the concavity, approximate one further reflection in
        // the opposite lobe before the ray reaches the plaza or skyline.
        if(abs(p.x)<4.8&&p.y<7.){
          vec3 center=vec3(sign(ray.x)*6.35,3.5,0.);
          vec3 scale=vec3(1./3.38,1./3.68,1./4.84);
          vec3 o=(p-center)*scale,d=ray*scale;
          float a=dot(d,d),b=dot(o,d),disc=b*b-a*(dot(o,o)-1.);
          if(disc>0.&&b<0.){
            float t=(-b-sqrt(disc))/a;
            if(t>.04){
              p+=t*ray;
              ray=reflect(ray,normalize((p-center)*scale*scale));
              shade=.69;
            }
          }
        }
        vec2 uvGate=vec2(.5+atan(ray.x,ray.z)*.15915494,.1+.9*ray.y);
        vec3 mirrored=texture2D(gatePark,uvGate).rgb;
        // The near paving has parallax. Filter its joints at grazing angles.
        vec2 floorXZ=p.xz+ray.xz*max(p.y,0.)/max(-ray.y,.015);
        vec2 tile=floorXZ/vec2(1.28,.82);
        vec2 seam=abs(fract(tile+.5)-.5)/max(fwidth(tile),vec2(.008));
        float joint=1.-smoothstep(.1,1.1,min(seam.x,seam.y));
        float nearGate=1.-smoothstep(.48,1.18,length(floorXZ*vec2(.096,.17)));
        vec3 plaza=mix(vec3(.61,.566,.488),vec3(.105,.122,.149),nearGate);
        plaza*=1.-.32*joint*(1.-smoothstep(.04,.36,length(fwidth(tile))));
        mirrored=mix(mirrored,plaza,smoothstep(.023,.115,-ray.y));
        vec3 daylight=vec3(1.);
        #ifdef USE_FOG
          daylight=clamp(vec3(.075)+fogColor*vec3(1.52,1.22,1.08),vec3(.08),vec3(1.17));
        #endif
        outgoingLight=shade*mirrored*daylight+reflectedLight.directSpecular+.028*outgoingLight;
        #include <opaque_fragment>
      `);
  };
  return material;
}

export function cloudGate({x,z},ground,{parent},store,offset){
  const base=ground(x,z),geometry=shell(),panorama=park(),steel=polishedSteel(panorama);
  const mesh=new T.Mesh(geometry,steel);
  mesh.name='Cloud Gate';
  // 2017 Cook County (USGS 3DEP). The principal axis of high steel
  // returns runs north–south. Local +X points south, +Z faces the plaza.
  const yaw=-Math.PI/2;
  mesh.position.set(x,base,z);mesh.rotation.y=yaw;mesh.castShadow=true;
  parent.add(mesh);
  // Streets release block geometries. The local shader and panorama share
  // that lifetime, with no extra render pass, scene hooks or global cache.
  geometry.addEventListener('dispose',()=>{steel.dispose();panorama.dispose()});
  if(!store)return;
  const X=offset.x+x,Y=offset.y+base,Z=offset.z+z;
  function sampleTop(x,z){
    const {half,mid,rise}=section((z-Z)/10.06);
    return Y+mid+rise*Math.sqrt(Math.max(0,1-((x-X)/(half||1))**2));
  }
  // Local detail grid only. Sample more finely where the lip drops towards
  // the paving. The hollow under the centre stays open from either plaza.
  const knots=[0,1.5,2.75,3.35,3.85,4.25,4.65,5.05,5.5,6.1,6.9,7.6,8.2,8.8,9.4,9.82,10.06];
  for(let i=1;i<knots.length;i++){
    const a=knots[i-1],b=knots[i],z=(a+b)/2;
    const {half,mid,rise,lift}=section(z/10.06);
    const n=Math.ceil(half/.8),step=half/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*step,s=Math.sqrt(1-(x/half)**2);
      const lo=Y+mid-rise*s+lift*s**23;
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const q=solid(X+sx*x,Z+sz*z,step/2,(b-a)/2,0,lo,Y+10.06,'wall',
          {sampleTop,crossbar:true,material:'metal'});
        store.addDetail(q);
      }
    }
  }
}
