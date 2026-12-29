// Qiusong Hall, 127 Jianshe Road. Original seamless material studies.
// Physical UV scale on each instance, shared across both faces of windows,
// door joinery, counters, street paving, gallery decks and furniture.
import * as T from 'three';
function paper(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
function texture(ctx){
 const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;return map;
}
export function finishes(){
 let seed=461;
 const r=()=>((seed=seed*16807%2147483647)/2147483647);
 const ctx=paper(1024,1024),tile=512;
 for(let i=0;i<4;i++){
  ctx.save();ctx.translate(i%2*tile,(i>>1)*tile);ctx.beginPath();ctx.rect(0,0,tile,tile);ctx.clip();
  ctx.fillStyle='#faf7ef';ctx.fillRect(0,0,tile,tile);
  // lime, oiled timber, stone flags and woven upholstery
  for(let j=0;j<30000;j++){
   const v=r(),a=r()*tile,b=r()*tile;
   ctx.fillStyle=v<.45?'#fffefa4d':i===1?'#401f1230':i===3?'#18131845':'#271f1925';
   ctx.fillRect(a,b,1+r()*(i===1?34:3),1+r()*2.3);
  }
  if(i===0)for(let j=0;j<2300;j++){
   ctx.fillStyle='#533b2810';ctx.beginPath();ctx.arc(r()*512,r()*512,8*r(),0,7);ctx.fill();
  }
  if(i===1){
   for(let j=0;j<320;j++){
    const y=r()*tile,phase=r()*6;
    ctx.strokeStyle=j%2?'#522b1e41':'#ffffe851';ctx.lineWidth=r()*2;
    ctx.beginPath();
    for(let x=0;x<=tile;x+=8)ctx.lineTo(x,y+Math.sin(x/81.487+phase)*3+Math.sin(x/20.37)*1.8);
    ctx.stroke();
   }
   for(let j=0;j<4;j++){
    const x=45+r()*402,y=45+r()*402;
    for(let l=1;l<=5;l++){
     ctx.strokeStyle='#4a291e35';ctx.beginPath();ctx.ellipse(x,y,6*l,1.6*l,.06,0,7);ctx.stroke();
    }
   }
  }
  if(i===2)for(let j=0;j<4;j++)for(let k=-1;k<3;k++){
   const x=k*256+j%2*128;
   ctx.fillStyle='rgba(82,72,66,'+(.05+r()*.14)+')';ctx.fillRect(x,128*j,256,128);
   ctx.strokeStyle='#564f498c';ctx.lineWidth=2;ctx.strokeRect(x,128*j,256,128);
   ctx.strokeStyle='#fffbecc2';ctx.lineWidth=1;ctx.strokeRect(x+2,128*j+2,252,124);
  }
  if(i===3)for(let j=0;j<512;j+=6){
   ctx.fillStyle='#251c1a38';ctx.fillRect(0,j,512,1.7);ctx.fillRect(j,0,1.4,512);
  }
  ctx.restore();
 }
 const map=texture(ctx);
 const material=new T.MeshStandardMaterial({map,roughness:.78});
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 hzSurface;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 v=position*sz;
    vec2 f=abs(normal.y)>.6?v.xz:(abs(normal.x)>.6?v.zy:v.xy);
    vec3 rgb=instanceColor;
    float kind=rgb.r>rgb.b*1.72 && rgb.r<.78 ? 1.0 :
     (rgb.b>rgb.r*1.17 || rgb.g>rgb.r*1.15 ? 3.0 : (abs(normal.y)>.6 && min(sz.x,sz.z)>.6 ? 2.0 : 0.0));
    if(sz.y<.28 && min(sz.x,sz.z)>2. && rgb.r<.17)kind=2.;
    if(kind==1. && abs(f.y)>0. && sz.y>max(sz.x,sz.z))f=f.yx;
    hzSurface=vec3(f/(kind==1.?1.05:kind==3.?.45:2.),kind);
  `);
  shader.fragmentShader='varying vec3 hzSurface;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 cell=vec2(mod(floor(hzSurface.z+.5),2.),floor((hzSurface.z+.5)*.5));
    vec2 f=hzSurface.xy;
    vec2 sampleAt=cell*.5+.003+fract(f)*.494;
    vec3 finish=textureGrad(map,sampleAt,dFdx(f)*.494,dFdy(f)*.494).rgb;
    diffuseColor.rgb*=mix(vec3(1.),finish*1.105,.88);
  `);
 };
 material.customProgramCacheKey=()=> 'huzhou-surface-v1';
 return material;
}
// A branch fan with individual lanceolate leaves and open sky between them.
export function canopy(){
 const ctx=paper(512,512);
 let s=214;const r=()=>((s=s*16807%2147483647)/2147483647);
 for(let j=0;j<96;j++){
  const a=r()*6.283,rad=Math.sqrt(r())*185,x=256+Math.cos(a)*rad,y=256+Math.sin(a)*rad*.83;
  ctx.beginPath();ctx.moveTo(256,286);ctx.quadraticCurveTo(x,310,x,y);
  ctx.lineWidth=1.7;ctx.strokeStyle='#645942';ctx.stroke();
  for(let k=0;k<32;k++){
   const v=105+r()*144;
   ctx.fillStyle='rgb('+v+','+Math.min(255,v+9)+','+(v*.91)+')';
   ctx.beginPath();ctx.ellipse(x+90*r()-45,y+72*r()-36,6+r()*12,3+r()*4,a+r()*3,0,7);ctx.fill();
  }
 }
 return new T.MeshStandardMaterial({map:texture(ctx),alphaTest:.43,roughness:.92,side:T.DoubleSide});
}
