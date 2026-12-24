import {tones} from './cover.js';
import * as T from 'three';

import {N} from './projection.js';
export function terrain(world,survey,invalidate,frame){
  const tiles=new Map(),clamp=T.MathUtils.clamp;
  const geo=new T.PlaneGeometry(3200,3200,320,320);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const rgb=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  geo.setAttribute('color',rgb);
  const land=new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true}));
  world.add(land);
  let settle,revision=0,cx=Infinity,cz=Infinity,changed=true,retry=0;
  function sample(x,z){
    const edge=Math.max(-510-x,x-340,-445-z,z-355);
    if(edge<=0)return survey(x,z);
    const {span,ox,oz}=frame;
    const u=ox+x/span,v=oz+z/span;
    const tile=tiles.get(Math.floor(u)+','+Math.floor(v))?.data;
    if(!tile)return frame.home?survey(x,z):0;
    const a=clamp((u-Math.floor(u))*256-.5,0,254.999);
    const b=clamp((v-Math.floor(v))*256-.5,0,254.999);
    const i=Math.floor(a)+Math.floor(b)*256,dx=a%1,dz=b%1;
    const y=(tile[i]*(1-dx)+tile[i+1]*dx)*(1-dz)+(tile[i+256]*(1-dx)+tile[i+257]*dx)*dz;
    return edge>=75?y:T.MathUtils.lerp(survey(x,z),y,T.MathUtils.smoothstep(edge,0,75));
  }
  // Drape streamed streets and feet over the same triangle as the terrain.
  function height(x,z){
    if(x>=-510&&x<=340&&z>=-445&&z<=355)return survey(x,z);
    const a=Math.floor(x/10)*10,b=Math.floor(z/10)*10,u=(x-a)/10,v=(z-b)/10;
    const ends=u+v<=1?sample(a,b)*(1-u-v):sample(a+10,b+10)*(u+v-1);
    return ends+sample(a+10,b)*Math.min(u,1-v)+sample(a,b+10)*Math.min(v,1-u);
  }
  async function load(i,j,key){
    const t={abort:new AbortController()};tiles.set(key,t);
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
    // Coalesce neighbouring tile completions before regrading every street.
    clearTimeout(settle);
    settle=setTimeout(()=>{
      for(const t of tiles.values())if(t.pending){t.data=t.pending;t.pending=null}
      revision++;changed=true;invalidate();
    },180);
  }
  let streets,coverVersion=-1;
  function material(x,z,slope){
    const mapped=streets?.surface(x,z,slope);
    if(slope>.58&&(!mapped||mapped==='scrub'||mapped==='woods'||mapped==='grass'))return 'stone';
    if(mapped)return mapped;
    if(slope>.46)return 'stone';
    if(slope>.28)return 'scrub';
    return 'grass';
  }
  function follow(x,z){
    const recolor=streets&&coverVersion!==streets.coverVersion;
    if(streets)coverVersion=streets.coverVersion;
    const a=Math.round(x/160)*160,b=Math.round(z/160)*160;
    if(!recolor&&!changed&&cx===a&&cz===b&&(!retry||performance.now()<retry))return;
    const regrade=changed||cx!==a||cz!==b;
    cx=a;cz=b;changed=false;
    const {span,ox,oz}=frame;
    const i=Math.floor(ox+x/span),j=Math.floor(oz+z/span);
    const refresh=retry&&performance.now()>=retry;if(refresh)retry=0;
    const keep=new Set();
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const key=u+','+v;keep.add(key);
      if(!tiles.has(key)||(refresh&&tiles.get(key).failed))load(u,v,key);
    }
    for(const [k,t] of tiles)if(!keep.has(k)){t.abort.abort();tiles.delete(k)}
    land.position.set(a,0,b);
    if(regrade)for(let k=0;k<pos.count;k++){
      const u=a+pos.getX(k),v=b+pos.getZ(k);
      const y=sample(u,v);
      pos.setY(k,y-(u> -510&&u<340&&v> -440&&v<350?18:0));
    }
    const stride=321;
    for(let k=0;k<pos.count;k++){
      const u=a+pos.getX(k),v=b+pos.getZ(k),y=pos.getY(k);
      const slope=Math.hypot(k%stride?y-pos.getY(k-1):0,k>=stride?y-pos.getY(k-stride):0)/10;
      const d=.025*Math.sin(u/57)*Math.cos(v/76)+.015*Math.sin(u*.42+v*.32);
      if(y<=-95.98)rgb.setXYZ(k,.075,.39,.59);
      else{
        const [r,g,b]=tones[material(u,v,slope)];
        rgb.setXYZ(k,r+d,g+d,b+d);
      }
    }
    rgb.needsUpdate=true;
    if(regrade){pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()}
  }
  function reset(){
    clearTimeout(settle);
    for(const t of tiles.values())t.abort.abort();
    tiles.clear();changed=true;revision++;retry=0;
  }
  return {connect(source){streets=source},material,height,follow,reset,get revision(){return revision}};
}
