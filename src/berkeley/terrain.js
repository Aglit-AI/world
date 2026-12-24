import {tones} from './cover.js';
import {waterLife} from './waterLife.js';
import * as T from 'three';

import {N} from './projection.js';
// Warm limestone, shaded slate and cooler foliage. Keep non-ground cover unchanged.
const groundTones={...tones,
  grounds:[.48,.401,.29],hard:[.306,.329,.39],urban:[.414,.367,.336],
  grass:[.166,.445,.19],woods:[.075,.27,.145],scrub:[.284,.403,.18],
  stone:[.303,.314,.388],sand:[.79,.564,.285]
};
// One repeatable texture packs paving, fractured stone, granular soil and wind ridges.
// Use metres in the world frame to keep seams fixed when the grid recentres.
function surfaceMaterial(lighting){
  const side=256,bytes=new Uint8Array(side*side*4);
  let seed=491;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const sites=Array.from({length:64},()=>[.15+random()*.7,.15+random()*.7,random()]);
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    const grain=random()-.5;
    const u=x/32+.13*Math.sin(y*.098175)+.03*grain,v=y/32+.12*Math.sin(x*.147262);
    let first=10,second=10,shade=0;
    for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++)for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++){
      const [a,b,t]=sites[(i&7)+8*(j&7)],d=(u-i-a)**2+(v-j-b)**2;
      if(d<first){second=first;first=d;shade=t}
      else if(d<second)second=d;
    }
    const k=(x+y*side)*4,rowX=(x+32*((y>>5)&1))%side,px=rowX%64,py=y%32;
    bytes[k]=(px===0||py===0?80:px===1||py===1?154:120+sites[(rowX>>6)+4*(y>>5)][2]*17)+grain*12;
    const a=x*Math.PI/128,b=y*Math.PI/128;
    const vein=Math.sin(5*a+8*b+2*Math.sin(3*a-b)+.3*Math.sin(18*b));
    const patch=Math.sin(3*a+2*b+Math.sin(4*b))+Math.cos(7*b-2*a+Math.sin(5*a));
    const pebble=first<.018?16:first<.031?-13:0;
    bytes[k+1]=(second-first<.042?65:second-first<.105?152:104+shade*44)
      +grain*23+patch*4+(vein>.968?14:vein>.87?-5:0);
    bytes[k+2]=128+grain*28+patch*7+(shade-.5)*17+pebble;
    const ridge=14*b+4*a+1.6*Math.sin(3*a+b)+.6*Math.cos(6*a-4*b);
    bytes[k+3]=128+10*Math.sin(ridge)+4*Math.sin(2*ridge)+grain*13+patch*3;
  }
  const map=new T.DataTexture(bytes,side,side);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=new T.MeshToonMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    lighting?.attach(shader);
    shader.uniforms.detailMap={value:map};
    shader.vertexShader='attribute vec3 surfaceMix; varying vec2 detailUV; varying vec3 groundMix;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n detailUV=(position.xz+modelMatrix[3].xz)/8.;groundMix=surfaceMix;');
    shader.fragmentShader='uniform sampler2D detailMap; varying vec2 detailUV; varying vec3 groundMix;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 small=texture2D(detailMap,detailUV.xy);
      vec4 broad=texture2D(detailMap,detailUV.yx*.375);
      float base=mix(small.b*.77+broad.b*.23,small.r,groundMix.x);
      float mineral=broad.g*.66+small.g*.34;
      float grit=mix(base,mineral,groundMix.y);
      grit=mix(grit,small.a*.85+broad.b*.15,groundMix.z);
      diffuseColor.rgb*=grit*1.992+(broad.b-.5)*vec3(.55,.09,-.42);
    `);
  };
  return mat;
}
export function terrain(world,survey,invalidate,frame,lighting){
  const tiles=new Map(),clamp=T.MathUtils.clamp;
  // Keep unwrapped columns distinct at the date line. Rows are in [0,N).
  const tileKey=(i,j)=>i*N+j;
  const reach=1600,step=160,segments=320;
  const geo=new T.PlaneGeometry(2*reach,2*reach,segments,segments);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const rgb=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  geo.setAttribute('color',rgb);
  const mix=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  geo.setAttribute('surfaceMix',mix);
  const land=new T.Mesh(geo,surfaceMaterial(lighting));
  const water=waterLife();
  water.attach(land.material);
  land.receiveShadow=true;
  world.add(land);
  let settle,revision=0,cx=Infinity,cz=Infinity,changed=true,retry=0;
  function sample(x,z){
    const edge=Math.max(-510-x,x-340,-445-z,z-355);
    if(edge<=0)return survey(x,z);
    const {span,ox,oz}=frame;
    const u=ox+x/span,v=oz+z/span;
    const i=Math.floor(u),j=Math.floor(v);
    const tile=j>=0&&j<N&&tiles.get(tileKey(i,j))?.data;
    if(!tile)return frame.home?survey(x,z):0;
    const a=clamp((u-i)*256-.5,0,254.999);
    const b=clamp((v-j)*256-.5,0,254.999);
    const k=Math.floor(a)+Math.floor(b)*256,dx=a%1,dz=b%1;
    const y=(tile[k]*(1-dx)+tile[k+1]*dx)*(1-dz)+(tile[k+256]*(1-dx)+tile[k+257]*dx)*dz;
    return edge>=75?y:T.MathUtils.lerp(survey(x,z),y,T.MathUtils.smoothstep(edge,0,75));
  }
  // Drape streamed streets and feet over the same triangle as the terrain.
  function height(x,z){
    if(x>=-510&&x<=340&&z>=-445&&z<=355)return survey(x,z);
    const a=Math.floor(x/10)*10,b=Math.floor(z/10)*10,u=(x-a)/10,v=(z-b)/10;
    const ends=u+v<=1?sample(a,b)*(1-u-v):sample(a+10,b+10)*(u+v-1);
    return ends+sample(a+10,b)*Math.min(u,1-v)+sample(a,b+10)*Math.min(v,1-u);
  }
  function intersects(i,j,radius){
    const {ox,oz,span}=frame;
    const x=(i-ox)*span,z=(j-oz)*span;
    return x<=cx+radius&&x+span>=cx-radius&&z<=cz+radius&&z+span>=cz-radius;
  }
  async function load(i,j,key){
    const t={abort:new AbortController(),i,j};tiles.set(key,t);
    try{
      const url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/'+((i%N+N)%N)+'/'+j+'.png';
      const res=await fetch(url,{signal:t.abort.signal});
      if(!res.ok)throw Error('Terrain '+res.status);
      const bitmap=await createImageBitmap(await res.blob());
      const c=document.createElement('canvas');c.width=c.height=256;
      const ctx=c.getContext('2d');ctx.drawImage(bitmap,0,0);bitmap.close();
      const pixels=ctx.getImageData(0,0,256,256).data;
      t.pending=new Float32Array(65536);
      for(let k=0;k<65536;k++)t.pending[k]=Math.max(0,pixels[k*4]*256+pixels[k*4+1]+pixels[k*4+2]/256-32768)-96;
    }catch(e){
      if(t.abort.signal.aborted)return;
      t.failed=true;retry=performance.now()+30000;
    }
    if(t.abort.signal.aborted||t.failed)return;
    // Prefetched tiles can wait for the next grid movement. They shouldn't
    // restart the debounce or rebuild the streets underneath the player.
    if(!intersects(i,j,reach)){t.data=t.pending;t.pending=null;return}
    // Coalesce neighbouring tile completions before regrading every street.
    clearTimeout(settle);
    settle=setTimeout(()=>{
      let visible=false;
      for(const t of tiles.values())if(t.pending){
        t.data=t.pending;t.pending=null;
        if(intersects(t.i,t.j,reach))visible=true;
      }
      if(visible){revision++;changed=true;invalidate()}
    },180);
  }
  let streets,maskVersion=-1,recolorAt=0;
  function material(x,z,slope){
    const mapped=streets?.surface(x,z,slope);
    if(slope>.58&&(!mapped||mapped==='scrub'||mapped==='woods'||mapped==='grass'))return 'stone';
    if(mapped)return mapped;
    if(slope>.46)return 'stone';
    if(slope>.28)return 'scrub';
    return 'grass';
  }
  function follow(x,z){
    const recolor=streets&&maskVersion!==streets.maskVersion&&performance.now()>=recolorAt;
    const a=Math.round(x/step)*step,b=Math.round(z/step)*step;
    water.follow(x,z,a,b,streets);
    if(!recolor&&!changed&&cx===a&&cz===b&&(!retry||performance.now()<retry))return;
    if(streets)maskVersion=streets.maskVersion;
    recolorAt=performance.now()+200;
    const regrade=changed||cx!==a||cz!==b;
    cx=a;cz=b;changed=false;
    const {span,ox,oz}=frame;
    const i=Math.floor(ox+x/span),j=Math.floor(oz+z/span);
    const refresh=retry&&performance.now()>=retry;if(refresh)retry=0;
    // Request the landing tile first. Keep the same 3x3 cache, but defer
    // downloads beyond the visible grid and one full movement step of padding.
    const keep=new Set();
    for(const u of [i,i-1,i+1])for(const v of [j,j-1,j+1]){
      if(v<0||v>=N)continue;
      const key=tileKey(u,v);keep.add(key);
      if(refresh&&tiles.get(key)?.failed)tiles.delete(key);
      if(!tiles.has(key)&&intersects(u,v,reach+step))load(u,v,key);
    }
    for(const [k,t] of tiles)if(!keep.has(k)){t.abort.abort();tiles.delete(k)}
    land.position.set(a,0,b);
    if(regrade)for(let k=0;k<pos.count;k++){
      const u=a+pos.getX(k),v=b+pos.getZ(k);
      const y=sample(u,v);
      pos.setY(k,y-(u> -510&&u<340&&v> -440&&v<350?18:0));
    }
    const stride=segments+1;
    for(let k=0;k<pos.count;k++){
      const u=a+pos.getX(k),v=b+pos.getZ(k),y=pos.getY(k);
      const slope=Math.hypot(k%stride?y-pos.getY(k-1):0,k>=stride?y-pos.getY(k-stride):0)/10;
      const d=.025*Math.sin(u/57)*Math.cos(v/76)+.015*Math.sin(u*.42+v*.32);
      mix.setXYZ(k,0,0,0);
      if(y<=-95.98)rgb.setXYZ(k,.075,.39,.59);
      else{
        const kind=material(u,v,slope),[r,g,b]=groundTones[kind];
        mix.setXYZ(k,kind==='urban'||kind==='hard'||kind==='grounds'?1:0,kind==='stone'||kind==='rust'?1:0,kind==='sand'?1:0);
        rgb.setXYZ(k,r+1.6*d,g+d,b-.32*d);
      }
    }
    rgb.needsUpdate=mix.needsUpdate=true;
    if(regrade){pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()}
  }
  function reset(){
    water.reset();
    clearTimeout(settle);
    for(const t of tiles.values())t.abort.abort();
    tiles.clear();changed=true;revision++;retry=0;
  }
  return {connect(source){streets=source},material,height,follow,reset,get revision(){return revision}};
}
