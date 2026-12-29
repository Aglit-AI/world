import * as T from 'three';
import {stellarProfile,stellarPaint} from './starSurface.js';
import {REGIONS,PAPER} from '../anime/look/palette.js';

const {meadow,highlands}=REGIONS;
const clamp=T.MathUtils.clamp;
const smooth=T.MathUtils.smoothstep;
const colors=values=>values.map(c=>new T.Color(c));
const sea=colors(['#203e83',meadow.water.deep,meadow.water.mid,meadow.water.shallow]);
const land=colors([meadow.foliage[0],meadow.ground[0],highlands.ground[0],highlands.rock[0],PAPER]);
const dry=colors([meadow.sand[0],meadow.path[0],meadow.rock[0],PAPER]);
const basalt=colors(['#524f70','#797991','#a7a4b2','#d9d1ca','#fff0db']);
const rust=colors(['#793745','#b35442','#de8054','#ffb574','#ffda9d']);
const ice=new T.Color(PAPER);

function ramp(c,stops,t){
  const f=clamp(t,0,.9999)*(stops.length-1),i=Math.floor(f);
  return c.lerpColors(stops[i],stops[i+1],f-i);
}

// Shared by the flight mesh and the arrival globe. Ocean depth survives
// all the way to the pole. Snow follows land relief and the local snowline.
export function earthColor(c,h,lat,lon){
  if(h<0)return ramp(c,sea,1-Math.sqrt(Math.min(1,-h/6200)));
  const zone=Math.abs(lat);
  lon=(lon%360+360)%360;
  const arid=zone>13&&zone<36&&((lon>160&&lon<246)||(lon>290&&lat<0)||(lon<78&&lat>0));
  ramp(c,arid?dry:land,.06+.16*Math.sin(zone*.043)+.8*Math.pow(h/5100,.7));
  if(h<75)c.lerp(dry[0],.3);
  const snowline=4600-4650*smooth(zone,22,lat<0?68:79);
  return c.lerp(ice,smooth(h,snowline-180,snowline+550));
}

export function lunarColor(c,height){
  return ramp(c,basalt,(height+4900)/10400);
}

// Both orbit and local patches use north-first elevations in metres.
// In the World frame longitude zero is +X and 90 degrees east is -Z.
export async function relief(body,url,signal){
  const r=await fetch(url,{signal});
  if(!r.ok)throw Error('Terrain '+r.status);
  const grid=new Int16Array(await r.arrayBuffer());
  if(grid.length!==720*360)throw Error('Incomplete elevation grid');
  const earth=body.id==='Earth',mars=body.id==='Mars';
  // Fewer triangles on small displays. Sample the same source coordinates.
  const compact=matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const stride=(compact?2:1)*(earth?1:.5);
  const rows=180/stride,cols=360/stride;
  // Keep steering responsive while building a newly visible globe.
  let slice=performance.now();
  const resume=async()=>{
    await new Promise(resolve=>requestAnimationFrame(resolve));
    if(signal?.aborted){geo.dispose();throw signal.reason;}
    slice=performance.now();
  };
  const geo=new T.SphereGeometry(1,cols,rows);
  const pos=geo.attributes.position;
  const pigment=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  const c=new T.Color(),v=new T.Vector3();
  for(let j=0;j<=rows;j++){
    if(j%8===0&&performance.now()-slice>=3)await resume();
    const lat=90-j*stride,zone=Math.abs(lat);
    const y=clamp(j*stride*2,1,359);
    for(let i=0;i<=cols;i++){
      const k=j*(cols+1)+i,lon=i*stride,x=(lon*2+360)%720;
      const a=y*720+x,b=y*720+(x+719)%720;
      let h=(grid[a]+grid[b]+grid[a-720]+grid[b-720])*.25;
      if(earth){
        earthColor(c,h,lat,lon);
        h=Math.max(0,h);
      }else if(mars){
        ramp(c,rust,(h+6800)/13700);
        c.lerp(ice,smooth(zone,78,87));
      }else lunarColor(c,h);
      v.fromBufferAttribute(pos,k).multiplyScalar(1+h/(body.radius*1000));
      pos.setXYZ(k,v.x,v.y,v.z);
      pigment.setXYZ(k,c.r,c.g,c.b);
    }
  }
  if(performance.now()-slice>=3)await resume();
  geo.setAttribute('color',pigment);geo.computeVertexNormals();
  geo.userData.heights=grid;
  return geo;
}

export const weather=`
float hash3(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float field(vec3 p){
  vec3 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  vec3 a=vec3(1.,0.,0.),b=a.yxz,d=a.yzx;
  return mix(mix(mix(hash3(k),hash3(k+a),u.x),mix(hash3(k+b),hash3(k+a+b),u.x),u.y),
    mix(mix(hash3(k+d),hash3(k+a+d),u.x),mix(hash3(k+b+d),hash3(k+a+b+d),u.x),u.y),u.z);
}
float winds(vec3 p){
  return .54*field(p)+.28*field(p*2.1)+.13*field(p*4.3)+.05*field(p*9.);
}
`;
const bands={
  Jupiter:['#995948','#f9e1bd',54],Saturn:['#cd9a62','#ffeab9',66],
  Neptune:['#1d449e','#68bcf6',24],Uranus:['#4abac3','#b7f8ec',16],Venus:['#c8874d','#ffebb5',12]
};
export function paint(mat,body,luminous,elevationMap){
  const shift=mat.userData.shift={value:0};
  const sunward=luminous?null:mat.userData.sunward={value:new T.Vector3()};
  const band=body.band||bands[body.id];
  const rock=body.id==='Mercury';
  let paint;
  if(luminous)paint=`
    diffuseColor.rgb=radiance(p,emberBase,emberPeak,vec3(0.),0.);`;
  else if(elevationMap)paint=`
    vec2 uvh=vec2(atan(-p.z,p.x)/6.2831853,.5-asin(clamp(p.y,-1.,1.))/3.14159265);
    vec2 stepH=vec2(1./720.,1./360.);
    float level=texture2D(reliefMap,uvh).r;
    float slope=texture2D(reliefMap,uvh-stepH).r-texture2D(reliefMap,uvh+stepH).r;
    float mottling=winds(p*57.);
    diffuseColor.rgb*=clamp(1.+slope*1.65,.51,1.44)*(.8+.4*mottling);
    ${body.id==='Moon'?`
    // The smoother low plains are darker than the excavated crater rims.
    float low=1.-smoothstep(.27,.43,level+abs(slope)*.45);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.092,.095,.115)*(.7+.6*mottling),low*.68);
    diffuseColor.rgb+=vec3(.14,.13,.125)*smoothstep(.07,.24,abs(slope));`:''}`;
  else if(band)paint=`
    float lat=p.y+.065*(winds(p*vec3(6.,20.,6.))-.5);
    float stripe=.5+.28*sin(lat*${band[2]}.)+.09*cos(lat*153.)+.22*sin(lat*24.+1.);
    diffuseColor.rgb=mix(lowBand,highBand,smoothstep(.12,.89,stripe));
    ${body.id==='Jupiter'?`float storm=length((p.xy-vec2(.28,-.36))*vec2(6.,13.));
    if(p.z>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.19,.09),1.-smoothstep(.68,1.,storm));`:''}`;
  else if(body.id==='Earth')paint=`
    vec3 q=p*vec3(8.,17.,8.);
    q.y+=.71*sin(q.z+q.x*.65)+.34*sin(q.x*2.);
    float wisps=winds(q+1.6*field(p*7.))+.07*(field(p*81.)-.5);
    diffuseColor.rgb*=.94+.13*field(49.*p);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.84,.94),.26*smoothstep(.54,.58,wisps));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.96,.89),.8*smoothstep(.60,.66,wisps));`;
  else paint=`
    float n=winds(p*16.);
    ${rock?'diffuseColor.rgb=mix(vec3(.12,.095,.10),vec3(.64,.57,.49),n);':''}
    diffuseColor.rgb*=.76+.36*smoothstep(.38,.51,n)+.085*field(128.*p);`;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.radialShift=shift;
    if(sunward){
      // Each globe sees sunlight from its own direction even when several
      // worlds share a single directional light and camera-relative scene.
      shader.uniforms.toSun=sunward;
      const lights=T.ShaderChunk.lights_fragment_begin.replace(
        'getDirectionalLightInfo( directionalLight, directLight );',
        '$&\nif(dot(toSun,toSun)>.5)directLight.direction=mat3(viewMatrix)*toSun;');
      shader.fragmentShader='uniform vec3 toSun;\n'+shader.fragmentShader.replace('#include <lights_fragment_begin>',lights);
    }
    if(luminous)Object.assign(shader.uniforms,stellarProfile(body).uniforms);
    if(elevationMap)shader.uniforms.reliefMap={value:elevationMap};
    if(band){
      shader.uniforms.lowBand={value:new T.Color(band[0])};
      shader.uniforms.highBand={value:new T.Color(band[1])};
    }
    shader.vertexShader='varying vec3 planet;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplanet=position;');
    shader.fragmentShader=weather+(luminous?stellarPaint:'')+'varying vec3 planet; uniform float radialShift; uniform sampler2D reliefMap; uniform vec3 lowBand,highBand;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>','#include <color_fragment>\n{vec3 p=normalize(planet);'+paint+' diffuseColor.rb*=vec2(1.-radialShift,1.+radialShift);}');
  };
  mat.customProgramCacheKey=()=>body.star?'stellar':body.band?'exo-'+band[2]:body.id;
}

