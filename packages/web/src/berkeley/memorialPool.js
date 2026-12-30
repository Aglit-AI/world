// Memorial Pool, northwest of Memorial Glade. OSM way 128463532
// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/way/128463532
// https://www.berkeley.edu/map/memorial-pool/
// Exterior projected into the survey's east/south metre frame, rounded to 1 cm.
import * as T from 'three';
import {waterDetail} from '../worlds/earth/water/waterDetail.js';

const rim=[
  [-209.16,-115.22],[-210.22,-115.16],[-211.62,-114.41],[-212.26,-113.57],
  [-212.57,-112.54],[-212.51,-111.48],[-212.11,-110.51],[-211.39,-109.72],
  [-210.44,-109.23],[-209.67,-109.09],[-208.60,-109.23],[-207.65,-109.72],
  [-206.85,-110.63],[-206.49,-111.63],[-206.49,-112.70],[-206.85,-113.70],
  [-207.54,-114.53],[-208.47,-115.06]
];

// Existing-condition view, UC Berkeley Campus Lighting Master Planning Study,
// May 2017, Memorial Pool, printed p.60. Broad stone coping and dark water.
// Gray paving follows the current site reference. Joint spacing is estimated.
// https://observatory.truman.edu/files/2024/06/UC-Berkeley-Campus-Lighting-Master-Plan_2017.pdf#page=61
function reflectingWater(){
  const time={value:0};
  const mat=new T.MeshPhongMaterial({specular:0x667472,shininess:65});
  mat.onBeforeCompile=s=>{
    s.uniforms.poolTime=time;
    s.uniforms.poolTile={value:waterDetail()};
    s.vertexShader='varying vec3 poolUV; varying vec3 poolView;\n'+s.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      poolUV=vec3(position.xz+vec2(209.53,112.15),uv.x);
      poolView=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;`);
    s.fragmentShader='varying vec3 poolUV; varying vec3 poolView; uniform float poolTime; uniform sampler2D poolTile;\n'+
      s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=poolUV.xy;
      vec2 a=texture2D(poolTile,p*.31+vec2(poolTime,0.)).rg-.5;
      vec2 b=texture2D(poolTile,p.yx*.51-vec2(poolTime,2.*poolTime)).rg-.5;
      vec2 tilt=a*.12+b*.065;
      vec3 eye=normalize(poolView);
      vec3 ray=reflect(-eye,normalize(vec3(tilt.x,1.,tilt.y)));
      float sky=smoothstep(.17,.9,ray.y);
      float bank=smoothstep(.78,.995,poolUV.z+.02*a.y);
      float glint=smoothstep(.45,.72,a.x+b.y);
      vec3 reflected=mix(vec3(.025,.082,.068),vec3(.21,.36,.44),sky);
      vec3 basin=mix(vec3(.011,.054,.058),vec3(.035,.11,.105),.5+a.y);
      diffuseColor.rgb=mix(basin,reflected,.36+.59*pow(1.-abs(eye.y),2.))
        +vec3(.16,.21,.21)*glint;
      diffuseColor.rgb*=1.-.63*bank;
      diffuseColor.rgb+=vec3(.14,.16,.15)*smoothstep(.978,.996,poolUV.z+.008*b.x);`);
  };
  const mesh=new T.Mesh(new T.BufferGeometry(),mat);
  mesh.onBeforeRender=()=>{time.value=(performance.now()%64000)/64000};
  return mesh;
}

// Aligned gray slabs with fine joints and low-contrast mineral grain.
function stonePaving(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(128,128);
  let seed=37;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const k=(y*128+x)*4,joint=x%64===0||y%64===0;
    const tone=(joint?147:175+(x>>6)*3-(y>>6)*2)+(seed>>>29)-3;
    pixels.data[k]=tone;pixels.data[k+1]=tone+1;pixels.data[k+2]=tone+2;pixels.data[k+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(c);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({map,vertexColors:true}));
}

export function memorialPool(city,heightAt,surface,W,colors){
  // Interpolate through every measured point, including the unevenly spaced
  // north edge. No fitted circle replaces the mapped water boundary.
  const curve=new T.CatmullRomCurve3(rim.map(([x,z])=>new T.Vector3(x,0,z)),true);
  const count=rim.length*6,outline=curve.getPoints(count);
  const cx=-209.53,cz=-112.15;
  // The survey slopes west. Keep water just above its highest covered
  // sample, then recess it behind a level coping with a bevel on each lip.
  let high=heightAt(cx,cz);
  for(const {x,z} of outline)high=Math.max(high,heightAt(x,z));
  const level=high+.028,top=level+.15;
  const path=new Path2D();
  const water=reflectingWater(),apron=stonePaving();
  const stone=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true}));
  const tone=new T.Color();
  function batch(mesh){
    const pos=[],uv=[],rgb=[];
    function point([x,y,z],shade){
      pos.push(x,y,z);
      if(mesh===water)uv.push(x===cx&&z===cz?0:1,0);
      if(mesh===apron)uv.push((x-cx)/1.04,(z-cz)/1.04);
      if(mesh!==water)rgb.push(tone.r*shade,tone.g*shade,tone.b*shade);
    }
    function band(a,b,c,d,color,shade=1){
      tone.set(color);
      point(a,shade);point(b,shade);point(c,shade);
      if(d){point(a,shade);point(c,shade);point(d,shade)}
    }
    function finish(){
      const g=mesh.geometry;
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      if(rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.computeVertexNormals();mesh.receiveShadow=true;city.add(mesh);
    }
    return {band,finish};
  }
  const cap=batch(water),blocks=batch(stone),slabs=batch(apron);
  const rings=outline.map(({x,z},i)=>{
    const dx=x-cx,dz=z-cz,r=Math.hypot(dx,dz);
    const at=(d,y)=>[x+dx*d/r,y,z+dz*d/r];
    const p=at(.50,0);
    const profile=[at(0,level),at(0,top-.035),at(.035,top),at(.485,top),
      at(.52,top-.035),at(.52,top-.135),at(.50,top-.15),
      at(.50,heightAt(p[0],p[2])-.09)];
    // End at the inside edge of the existing 2.1 m survey walk.
    const paving=[];
    for(let j=0;j<=4;j++){
      const v=at(.48+(4.76-r-.48)*j/4,0);
      v[1]=heightAt(v[0],v[2])+.036;
      paving.push(v);
    }
    const [u,,v]=paving[4];
    if(i)path.lineTo(u,v);else path.moveTo(u,v);
    return {profile,paving};
  });
  path.closePath();
  const finish=['#766f64','#cec4ae','#bfb49f','#d7cdb7','#a39886','#655f57','#928b80'];
  for(let i=0;i<count;i++){
    const a=rings[i],b=rings[i+1];
    cap.band([cx,level,cz],a.profile[0],b.profile[0],null,0xffffff);
    const shade=1-.035*(Math.floor(i/6)%3);
    for(let k=0;k<finish.length;k++){
      const p=a.profile[k],q=a.profile[k+1],u=b.profile[k+1],v=b.profile[k];
      if(i%6===0){
        const near=(p,v)=>p.map((s,j)=>s+.07*(v[j]-s));
        const m=near(p,v),n=near(q,u);
        blocks.band(p,q,n,m,'#746f65');
        blocks.band(m,n,u,v,finish[k],shade);
      }else blocks.band(p,q,u,v,finish[k],shade);
    }
    for(let j=0;j<4;j++)slabs.band(a.paving[j],a.paving[j+1],b.paving[j+1],b.paving[j],0xffffff,j===0?.89:1);
  }
  cap.finish();blocks.finish();slabs.finish();

  // Keep the pool and apron out of the planting and flagstone masks.
  // Use separate colours from creeks so the surrounding walk stays dry.
  const wet=colors.push('#335959')-1,dry=colors.push('#afb0b1')-1;
  for(let z=-117;z<=-107;z+=.5)for(let x=-215;x<=-204;x+=.5){
    const d=Math.hypot(x-cx,z-cz);
    if(d>4.76)continue;
    let inside=false;
    for(let i=0;i<count;i++){
      const a=outline[i],b=outline[i+1];
      if((a.z>z)!==(b.z>z)&&x<a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z))inside=!inside;
    }
    surface[(z+445)*2*W+(x+510)*2]=inside?wet:dry;
  }
  return path;
}
