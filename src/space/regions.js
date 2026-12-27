import * as T from 'three';

// The same numerical elevation source as Berkeley. Each level covers the
// four tiles around the observer. Only one level is requested at a time.
export function regions(){
  const levels=[10,7,4].map((z,i)=>({
    z,n:2**z,texture:{value:null},frame:{value:new T.Vector4()},age:0,cols:null,
    start:[0,1,10][i],end:[56,440,2800][i]
  }));
  let loading=null;
  function release(l){
    l.texture.value?.dispose();l.texture.value=null;l.frame.value.w=0;l.cols=null;
    if(loading?.layer===l){loading.controller.abort();loading=null;}
  }
  async function load(l,x,y){
    const controller=new AbortController(),{signal}=controller;
    loading={layer:l,controller};
    try{
      const bytes=new Uint8Array(512*512*4);
      for(const i of [0,1,2,3]){
        const a=(x+(i&1)+l.n)%l.n,b=y+(i>>1);
        const response=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+l.z+'/'+a+'/'+b+'.png',{signal});
        if(!response.ok)throw Error('Terrain '+response.status);
        const bitmap=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
        try{
          if(signal.aborted)return;
          const c=document.createElement('canvas');c.width=c.height=256;
          const ctx=c.getContext('2d');ctx.drawImage(bitmap,0,0);
          const rgba=ctx.getImageData(0,0,256,256).data;
          // Encode elevation and a shaded slope. No imagery is displayed.
          for(let j=0;j<65536;j++){
            const src=j*4,k=4*((i&1)*256+(i>>1)*131072+(j>>8)*512+(j&255));
            const h=rgba[src]*256+rgba[src+1]-32768;
            const next=(j>256&&j%256?j-257:j)*4;
            const slope=(rgba[next]*256+rgba[next+1]-32768-h)*l.n/156543;
            bytes[k]=rgba[src];bytes[k+1]=rgba[src+1];
            bytes[k+2]=T.MathUtils.clamp(128+slope*200,55,216);bytes[k+3]=Math.round(255*T.MathUtils.smoothstep(h,-2,2));
          }
        }finally{bitmap.close();}
      }
      const tile=new T.DataTexture(bytes,512,512);
      tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter;
      tile.generateMipmaps=true;tile.needsUpdate=true;
      l.texture.value?.dispose();l.texture.value=tile;
      l.frame.value.set(x,y,l.n,0);l.cols=[x,y];l.age=performance.now();
    }catch(e){if(!signal.aborted)l.retry=performance.now()+30000;}
    finally{if(loading?.controller===controller)loading=null;}
  }
  function update(p,h){
    const lat=Math.atan2(p.y,Math.hypot(p.x,p.z));
    const u=.5+Math.atan2(-p.z,p.x)/(2*Math.PI),v=.5-Math.asinh(Math.tan(lat))/(2*Math.PI);
    const now=performance.now();
    for(const l of levels){
      if(h>l.end||h<l.start*.6||v<=0||v>=1){release(l);continue;}
      const x=u*l.n,y=v*l.n;
      if(l.cols){
        l.frame.value.w=T.MathUtils.smoothstep(now-l.age,0,1200);
        if(Math.abs(x-l.cols[0]-1)<.88&&Math.abs(y-l.cols[1]-1)<.88)continue;
      }
      if(!loading&&!(now<l.retry))load(l,Math.round(x)-1,T.MathUtils.clamp(Math.round(y)-1,0,l.n-2));
    }
  }
  return {update,dispose:()=>levels.forEach(release),
    uniforms:Object.fromEntries(levels.flatMap((l,i)=>[['dem'+i,l.texture],['bounds'+i,l.frame]]))};
}

export const terrainShader=`
uniform sampler2D dem0,dem1,dem2;
uniform vec4 bounds0,bounds1,bounds2;
vec4 sampleLevel(sampler2D tex,vec4 box,vec2 grid,float limit){
  vec2 cell=grid*box.z-box.xy;
  cell.x-=box.z*floor((cell.x-1.)/max(box.z,1.)+.5);
  vec2 margin=1.-abs(cell-1.);
  float a=box.w*smoothstep(.01,.38,min(margin.x,margin.y))*(1.-smoothstep(limit*.22,limit,h));
  if(a<=0.)return vec4(0.);
  vec4 raw=texture2D(tex,.5*cell);
  float m=dot(raw.rg,vec2(65280.,255.))-32768.;
  vec3 water=mix(vec3(.021,.077,.235),vec3(.06,.42,.52),exp(min(0.,m)*.004));
  vec3 land=mix(vec3(.12,.29,.135),vec3(.45,.44,.24),smoothstep(40.,1900.,m));
  land=mix(land,vec3(.83,.86,.87),smoothstep(2400.,4500.,m));
  return vec4(mix(water,land,raw.a)*(.41+1.2*raw.b),a);
}
vec4 terrainColor(vec3 p,float range){
  vec2 grid=vec2(atan(-p.z,p.x),-atanh(clamp(p.y,-.997,.997)))/6.2831853+.5;
  vec4 c=sampleLevel(dem2,bounds2,grid,2600.);
  vec4 m=sampleLevel(dem1,bounds1,grid,420.);
  vec4 f=sampleLevel(dem0,bounds0,grid,54.);
  c.rgb=mix(c.rgb,m.rgb,m.a);c.a=max(c.a,m.a);
  c.rgb=mix(c.rgb,f.rgb,f.a);c.a=max(c.a,f.a);
  c.a*=1.-smoothstep(650.,2650.,range);
  return c;
}`;