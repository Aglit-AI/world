import {tones} from './cover.js';
import {waterLife} from './waterLife.js';
import {groundChunks} from './groundChunks.js';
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
function surfaceMaterial(lighting,origin){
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
    shader.uniforms.surveyOrigin={value:origin};
    shader.vertexShader='uniform vec3 surveyOrigin; attribute vec3 surfaceMix; varying vec2 detailUV; varying vec3 groundMix;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 at=position.xz+modelMatrix[3].xz;
      detailUV=at/8.;groundMix=surfaceMix;
      // Tuck the underlay under the fine mesh only after computing normals.
      vec2 d=vec2(425.,400.)-abs(at-surveyOrigin.xz+vec2(85.,45.));
      float rim=min(d.x,d.y);
      transformed.y-=.18*smoothstep(-10.,0.,rim)+3.*smoothstep(10.,30.,rim);
    `);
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
  const surface=surfaceMaterial(lighting,world.position);
  // The vertex shader lowers the underlay by up to 3.18 m at the survey.
  const land=groundChunks(geo,surface,-2,3.2);
  const water=waterLife();
  water.attach(surface);
  world.add(land.root);
  let settle,revision=0,cx=Infinity,cz=Infinity,changed=true,retry=0;
  function sample(x,z){
    const edge=Math.max(-510-x,x-340,-445-z,z-355);
    if(edge<=0)return survey(x,z);
    const {span,ox,oz}=frame;
    const u=ox+x/span,v=oz+z/span;
    const i=Math.floor(u),j=Math.floor(v);
    const tile=j>=0&&j<N&&tiles.get(tileKey(i,j))?.data;
    const a=(u-i)*256-.5,b=(v-j)*256-.5;
    const col=Math.floor(a),row=Math.floor(b),dx=a-col,dz=b-row;
    let y;
    if(tile&&col>=0&&col<255&&row>=0&&row<255){
      const k=col+row*256;
      y=(tile[k]*(1-dx)+tile[k+1]*dx)*(1-dz)+(tile[k+256]*(1-dx)+tile[k+257]*dx)*dz;
    }else if(tile){
      // DEM samples sit at pixel centres. The half-pixel on either side
      // of a boundary must interpolate the same pair of heights.
      const read=(c,r)=>{
        const ty=j+(r>>8),other=ty>=0&&ty<N&&tiles.get(tileKey(i+(c>>8),ty))?.data;
        return other?other[(r&255)*256+(c&255)]:tile[clamp(r,0,255)*256+clamp(c,0,255)];
      };
      y=(read(col,row)*(1-dx)+read(col+1,row)*dx)*(1-dz)+(read(col,row+1)*(1-dx)+read(col+1,row+1)*dx)*dz;
    }else{
      // Continue the nearest loaded contour while its neighbour is arriving.
      if(!tiles.size)return frame.home?survey(x,z):0;
      const ca=clamp(col,0,254),cb=clamp(row,0,254);
      let weight=0,sum=0;
      for(let side=-1;side<=1;side+=2){
        const across=tiles.get(tileKey(i+side,j))?.data;
        const along=j+side>=0&&j+side<N&&tiles.get(tileKey(i,j+side))?.data;
        if(across){
          const k=cb*256+(side<0?255:0),w=1/(.01+(side<0?a+.5:255.5-a)**2);
          sum+=T.MathUtils.lerp(across[k],across[k+256],clamp(b-cb,0,1))*w;weight+=w;
        }
        if(along){
          const k=(side<0?255:0)*256+ca,w=1/(.01+(side<0?b+.5:255.5-b)**2);
          sum+=T.MathUtils.lerp(along[k],along[k+1],clamp(a-ca,0,1))*w;weight+=w;
        }
      }
      if(!weight)return frame.home?survey(x,z):0;
      y=sum/weight;
    }
    return edge>=75?y:T.MathUtils.lerp(survey(x,z),y,T.MathUtils.smoothstep(edge,5,75));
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
    const repaint=streets&&maskVersion!==streets.maskVersion;
    const recolor=repaint&&performance.now()>=recolorAt;
    const a=Math.round(x/step)*step,b=Math.round(z/step)*step;
    water.follow(x,z,a,b,streets);
    if(!recolor&&!changed&&cx===a&&cz===b&&(!retry||performance.now()<retry))return;
    if(streets)maskVersion=streets.maskVersion;
    recolorAt=performance.now()+200;
    const regrade=changed||cx!==a||cz!==b;
    // Each 160 m shift exposes only 16 of the 321 rows or columns. Retain
    // the overlapping terrain in world coordinates unless new data arrived.
    const stride=segments+1,dx=(a-cx)/10,dz=(b-cz)/10;
    let slide=regrade&&!changed&&Math.abs(dx)<segments&&Math.abs(dz)<segments;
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
    for(const [k,t] of tiles)if(!keep.has(k)){
      if(t.data&&intersects(t.i,t.j,reach))slide=false;
      t.abort.abort();tiles.delete(k);
    }
    land.root.position.set(a,0,b);
    const left=Math.max(0,-dx),right=Math.min(segments,segments-dx);
    const top=Math.max(0,-dz),bottom=Math.min(segments,segments-dz);
    if(slide){
      // Shift the height component only. Local horizontal coordinates never
      // move. Copy toward the vacated edge so source rows remain available.
      const shift=dz*stride+dx,step=shift>0?1:-1;
      const n=pos.count-Math.abs(shift),start=shift>0?0:pos.count-1;
      for(let k=start,i=0;i<n;i++,k+=step)pos.array[k*3+1]=pos.array[(k+shift)*3+1];
      if(!repaint)for(const {array} of [rgb,mix]){
        array.copyWithin(Math.max(0,-shift)*3,Math.max(0,shift)*3);
      }
    }
    if(regrade)for(let k=0;k<pos.count;k++){
      const row=Math.floor(k/stride);
      if(slide&&row>=top&&row<=bottom&&k%stride>=left&&k%stride<=right)continue;
      const u=a+pos.getX(k),v=b+pos.getZ(k);
      pos.setY(k,sample(u,v));
    }
    for(let k=0;k<pos.count;k++){
      // Repaint the first retained row and column as well. Their upslope
      // neighbours may just have appeared or left the grid.
      const row=Math.floor(k/stride);
      if(slide&&!repaint&&row>top&&row<=bottom&&k%stride>left&&k%stride<=right)continue;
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
    if(regrade){pos.needsUpdate=true;geo.computeVertexNormals();land.updateBounds()}
  }
  function reset(){
    water.reset();
    clearTimeout(settle);
    for(const t of tiles.values())t.abort.abort();
    tiles.clear();changed=true;revision++;retry=0;
  }
  return {connect(source){streets=source},material,height,follow,reset,get revision(){return revision}};
}
