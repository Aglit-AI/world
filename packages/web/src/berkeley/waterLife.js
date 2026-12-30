import {waveGLSL} from '../worlds/ocean/water/swell.js';
import {waterDetail} from '../worlds/earth/water/waterDetail.js';
import * as T from 'three';

// Draw the schools through the water surface rather than putting a second
// horizontal plane over the terrain. The silhouettes stay immersed even
// on sloping rivers and when the terrain origin moves.
const size=256,shoals=2,perSchool=6;
function fishMap(){
  const c=document.createElement('canvas');c.width=256;c.height=128;
  const ctx=c.getContext('2d');
  ctx.scale(2,2);
  function shape(color,path){
    ctx.fillStyle=color;ctx.fill(new Path2D(path));
  }
  shape('#578b98','M42 32 Q20 34 6 11 L11 31 6 53 Q19 32 42 32');
  shape('#5ca6aa','M90 25 Q80 9 63 8 L76 26 M90 39 Q80 55 63 56 L76 38');
  const back=ctx.createLinearGradient(0,14,0,48);
  back.addColorStop(0,'#aeddd7');back.addColorStop(.28,'#5fadb3');
  back.addColorStop(.59,'#205373');back.addColorStop(1,'#173952');
  shape(back,'M21 29 Q43 28 65 19 C88 10 112 19 121 32 C112 45 88 54 65 45 Q43 36 21 35 Z');
  // Bake scale highlights, rays and the gill line once, outside the shader.
  ctx.lineWidth=.7;
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      ctx.strokeStyle='rgba(199,246,234,.54)';
      ctx.beginPath();ctx.moveTo(27,32);ctx.lineTo(10,32+side*(4+i*3.1));ctx.stroke();
      ctx.beginPath();ctx.moveTo(84,32+side*8);ctx.lineTo(67+i*2,32+side*(21-i*1.5));ctx.stroke();
    }
    for(let j=0;j<3;j++)for(let x=42+j*11;x<93;x+=4){
      ctx.strokeStyle=j===2?'rgba(226,255,240,.66)':'rgba(177,228,229,.36)';
      ctx.beginPath();ctx.arc(x+j%2*2,32+side*(2+j*3.4),2,2.1,4.1);ctx.stroke();
    }
    ctx.strokeStyle='#123847';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(99,32+side*2);ctx.quadraticCurveTo(89,32+side*6,97,32+side*12);ctx.stroke();
  }
  shape('#a3e7e2','M46 28 Q81 14 100 22 Q76 20 46 28');
  shape('#1c485f','M83 32 L59 26 49 31 72 33 Z');
  shape('#f0d28b','M100 20 L95 30 92 24 Z M100 44 L95 34 92 40 Z');
  for(const y of [25,39]){
    ctx.fillStyle='#092e44';ctx.beginPath();ctx.arc(108,y,3.1,0,2*Math.PI);ctx.fill();
    ctx.fillStyle='#dffdfa';ctx.fillRect(108,y-1,1.4,1.4);
  }
  const image=new T.CanvasTexture(c);image.colorSpace=T.SRGBColorSpace;
  return image;
}

export function waterLife(frame){
  // Beijing fisheries bureau 2022 stocking, MBC 1997 pond dredging.
  // Restrict carp to wet school anchors. No changes to catch tables.
  // Reproject when the player travels and the district origin changes.
  let pools=[];
  let request,marine=false,roster=[],region;
  const tint=Array.from({length:shoals},()=>new T.Vector3(1,1,1));
  function surfaceRoster(streets,x,z){
    const wet=streets.fishingWater(x,z,true,true)==='ocean';
    const [lat,lon]=frame.coords(x,z);
    const cell=Math.floor((lat+90)*128/180)*256+Math.floor((lon+180)*256/360)%256;
    if(wet===marine&&(!wet||region===cell))return;
    request?.abort();marine=wet;roster=[];region=cell;
    if(!wet){tint.forEach(v=>v.setScalar(1));return}
    const {signal}=request=new AbortController();
    import('../worlds/ocean/seafloor/ranges.js').then(m=>m.schoolsHere(lat,lon,signal)).then(rows=>{
      if(signal.aborted)return;
      roster=rows.filter(s=>s.sample[0]<=4).slice(0,shoals);
      roster.forEach((s,i)=>tint[i].copy(new T.Color(s.color)).multiplyScalar(2));
    }).catch(()=>{});
  }
  // One metre per texel. Signed eighth-metres retain the subpixel bank
  // position from the vector fill. One filtered R8 texture costs 64 KiB.
  const bytes=new Uint8Array(size*size);
  const mask=new T.DataTexture(bytes,size,size,T.RedFormat);
  mask.magFilter=mask.minFilter=T.LinearFilter;mask.needsUpdate=true;
  const positions=Array.from({length:shoals*perSchool},()=>new T.Vector4());
  const anchors=Array.from({length:shoals},()=>new T.Vector2(500,500));
  const area=new T.Vector4(),focus=new T.Vector2(),clock={value:0},visible={value:0},fish=fishMap();
  let ox=0,oz=0,version=-1,groups=[],ctx;
  function survey(streets){
    pools=[[37.57975,126.97563,100,80],[39.91335,116.39091,125,40]]
      .map(([lat,lon,w,h])=>[...frame.position(lat,lon),w,h])
      .filter(([x,z,w,h])=>x+w>=ox&&x-w<=ox+size&&z+h>=oz&&z-h<=oz+size);
    let painted=false;
    visible.value=0;
    streets.waterWindow(ox,oz,size,path=>{
      if(!painted){
        if(!ctx){
          const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
          ctx=canvas.getContext('2d',{willReadFrequently:true});
        }
        ctx.setTransform(1,0,0,1,-ox,-oz);
        ctx.clearRect(ox,oz,size,size);painted=true;
      }
      ctx.fill(path,'evenodd');
    });
    if(!painted)return;
    const rgba=ctx.getImageData(0,0,size,size).data;
    let open=true;
    for(let k=0;k<bytes.length;k++){
      const a=rgba[4*k+3];
      bytes[k]=a===0?0:a===255?255:124+Math.round(a*8/255);
      if(a<255)open=false;
      if(a>=128)visible.value=1;
    }
    if(!visible.value)return;
    if(open){mask.needsUpdate=true;return}
    // Sweep in both directions with unit and diagonal costs. A neighbour
    // across the bank is at least half a texel away. Keep partial coverage
    // on the original edge, even for a thin inlet.
    for(const sign of [1,-1]){
      const first=sign===1?0:size-1,last=size-1-first;
      for(let j=first;j>=0&&j<size;j+=sign)for(let i=first;i>=0&&i<size;i+=sign){
        const k=j*size+i,p=k-size*sign;
        const d=bytes[k];
        if(d>=124&&d<=132)continue;
        const wet=d>128,far=wet?255:0;
        const u=i===first?far:bytes[k-sign],v=j===first?far:bytes[p];
        const a=j===first||i===first?far:bytes[p-sign],b=j===first||i===last?far:bytes[p+sign];
        bytes[k]=wet?
          Math.min(d,Math.max(132,Math.min(u,v)+8),Math.max(134,Math.min(a,b)+11)):
          Math.max(d,Math.min(124,Math.max(u,v)-8),Math.min(122,Math.max(a,b)-11));
      }
    }
    mask.needsUpdate=true;
  }
  function follow(x,z,a,b,streets){
    if(!streets)return;
    // Keep the 110 m water radius inside the 256 m texture, but stagger
    // bank-distance sweeps halfway between the 160 m terrain grid shifts.
    const left=Math.floor(x/32)*32+16-size/2,top=Math.floor(z/32)*32+16-size/2;
    const changed=left!==ox||top!==oz||version!==streets.waterVersion;
    if(changed){
      version=streets.waterVersion;ox=left;oz=top;
      survey(streets);groups=[];
    }
    if(!visible.value)return;
    area.set(a-ox,b-oz,ox,oz);focus.set(x-ox,z-oz);
    const t=clock.value=performance.now()*.001;
    // Use stable sites and hold on to a school as the camera passes it.
    // A channel must have several metres of water on both sides.
    if(changed||Math.abs(x-lastX)>7||Math.abs(z-lastZ)>7){
      lastX=x;lastZ=z;surfaceRoster(streets,x,z);
      groups=groups.filter(g=>Math.hypot(g.x-x,g.z-z)<31);
      const options=[];
      for(let i=Math.round(x/8)-3;i<=Math.round(x/8)+3;i++)
      for(let j=Math.round(z/8)-3;j<=Math.round(z/8)+3;j++){
        const u=i*8+1,v=j*8+1,dist=Math.hypot(u-x,v-z);
        if(dist>26)continue;
        const k=(u-ox)+(v-oz)*size;
        const carp=!marine&&pools.some(([a,b,w,h])=>Math.abs(u-a)<w&&Math.abs(v-b)<h);
        if(bytes[k]>=128+(carp?3.5:6)*8)options.push({x:u,z:v,dist,carp,seed:Math.sin(u*.73+v*1.71)*8});
      }
      options.sort((a,b)=>a.dist-b.dist);
      for(const g of options){
        if(groups.length===shoals)break;
        if(!groups.some(r=>Math.hypot(r.x-g.x,r.z-g.z)<10))groups.push(g);
      }
    }
    for(let i=0;i<shoals;i++){
      const g=marine&&!roster[i]?null:groups[i];
      if(!g){anchors[i].set(500,500);continue}
      anchors[i].set(g.x-ox,g.z-oz);
      if(!marine){
        if(g.carp)tint[i].set(3.2,i%2?.34:1.1,.16);
        else tint[i].setScalar(1);
      }
      // The furthest swimmer is within 3 m of a site with 6 m clearance.
      for(let j=0;j<perSchool;j++){
        const phase=t*.48+g.seed-j*.43+.09*Math.sin(t+.73*j);
        const r=1.88+.29*(j%3)+.17*Math.cos(t*.8+j);
        const dx=Math.cos(phase),dz=Math.sin(phase);
        const u=g.x+dx*r,v=g.z+dz*r*.79;
        const info=positions[i*perSchool+j];
        const scale=(marine?roster[i].length/.56:g.carp?1.25:1)*(.56+.18*Math.cos(j*2+g.seed))/Math.hypot(dz,dx*.79);
        info.set(u-ox,v-oz,-dz*scale,dx*.79*scale);
      }
    }
  }
  let lastX=Infinity,lastZ=Infinity;
  function attach(material){
    const previous=material.onBeforeCompile;
    material.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      Object.assign(shader.uniforms,{
        waterArea:{value:area},waterFocus:{value:focus},waterMask:{value:mask},fishShape:{value:fish},
        waterTime:clock,waterTile:{value:waterDetail()},hasWater:visible,schoolTint:{value:tint},schools:{value:anchors},swimmers:{value:positions}
      });
      shader.vertexShader=waveGLSL+'uniform sampler2D waterMask; uniform float waterTime,hasWater; uniform vec2 waterFocus; uniform vec4 waterArea; varying vec2 bankPosition;\n'+
        shader.vertexShader.replace('#include <begin_vertex>',
          `#include <begin_vertex>
          bankPosition=position.xz+waterArea.xy;
          vec2 span=bankPosition-waterFocus;
          float range2=dot(span,span);
          if(hasWater>.5 && range2<10000.){
            float coast=texture2D(waterMask,bankPosition/${size}.0).r;
            transformed.y+=smoothstep(.58,.88,coast)*(1.-smoothstep(3600.,10000.,range2))
              *swellY(bankPosition+waterArea.zw,waterTime);
          }`);
      shader.fragmentShader=`
        uniform sampler2D waterMask,fishShape,waterTile;
        uniform vec4 waterArea,swimmers[${shoals*perSchool}];
        uniform float waterTime,hasWater;
        uniform vec2 waterFocus;
        uniform vec3 schoolTint[${shoals}];
        uniform vec2 schools[${shoals}];
        varying vec2 bankPosition;
      `+shader.fragmentShader.replace('#include <alphamap_fragment>',`
        #include <alphamap_fragment>
        if(hasWater>.5){
          // Fade about the player, independently of the 32 m window steps.
          vec2 offsetToWater=bankPosition-waterFocus;
          float radius2=dot(offsetToWater,offsetToWater);
          if(radius2<12100.){
            float fade=1.-smoothstep(4096.,12100.,radius2);
            float shore=(texture2D(waterMask,bankPosition/${size}.0).r*255.-128.)*.125;
            float aa=clamp(.62*fwidth(shore),.16,.84);
            float coverage=smoothstep(-aa,aa,shore);
            // Clean the ten-metre vertex tint on the dry side of a bank.
            float bleed=smoothstep(.035,.19,diffuseColor.b-diffuseColor.r)*(1.-smoothstep(9.,15.,abs(shore)));
            float damp=1.-smoothstep(.1,1.65,abs(shore));
            vec3 bankTone=vec3(.164,.184,.136)*(1.-.33*damp);
            diffuseColor.rgb=mix(diffuseColor.rgb,bankTone,max(bleed,.78*damp)*fade);
            if(coverage>0.){
              float depth=max(0.,shore)*.047;
              vec2 flow=bankPosition+waterArea.zw;
              vec4 tide=texture2D(waterTile,flow*.113-vec2(waterTime*.03125,0.));
              float ripple=2.*tide.r-1., wave=2.*tide.g-1.;
              float crest=sin(dot(bankPosition+waterArea.zw,vec2(.089,.062))-waterTime*1.03);
              wave+=.68*crest*smoothstep(1.,6.,shore);
              float shallow=1.-smoothstep(.025,.68,depth+.017*ripple);
              vec3 pool=mix(vec3(.028,.239,.439),vec3(.105,.54,.578),shallow);
              pool*=1.+.095*ripple+.078*wave+shallow*(.094*tide.b+.12*(tide.a-.5));
              float swell=sin(48.*depth+1.24*waterTime+.48*wave+.26*ripple);
              float lace=smoothstep(.68,.97,swell)*(1.-smoothstep(.05,.29,depth));
              for(int group=0;group<${shoals};group++){
                vec2 drift=bankPosition-schools[group];
                if(dot(drift,drift)>16.)continue;
                for(int j=0;j<${perSchool};j++){
                  vec4 body=swimmers[group*${perSchool}+j];
                  vec2 d=bankPosition-body.xy;
                  if(dot(d,d)>.34*dot(body.zw,body.zw))continue;
                  vec2 f=vec2(dot(d,body.zw),dot(d,vec2(-body.w,body.z)))/dot(body.zw,body.zw);
                  f.y+=.085*sin(10.*waterTime+float(j)*3.+4.*f.x)*(1.-smoothstep(-.47,.15,f.x));
                  vec2 uv=vec2(.5+f.x,.5+2.*f.y);
                  if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
                    vec4 fish=texture2D(fishShape,uv);
                    vec3 scales=fish.rgb*mix(vec3(1.),schoolTint[group],.55);
                    pool=mix(pool,scales,fish.a*.94);
                  }
                }
              }
              float glint=smoothstep(1.51,1.94,ripple+wave);
              float edge=(1.-smoothstep(.056,.143,depth))*(.76+.24*wave);
              pool+=vec3(.31,.45,.45)*(.46*glint+.32*edge+.39*lace);
              diffuseColor.rgb=mix(diffuseColor.rgb,pool,coverage*fade);
            }
          }
        }
      `);
    };
    material.addEventListener('dispose',()=>{mask.dispose();fish.dispose()});
  }
  function reset(){request?.abort();marine=false;roster=[];visible.value=0;version=-1;groups=[]}
  // The shader and interaction picker share the same current fish centres.
  function subjects(visit){
    if(!visible.value)return;
    for(let i=0;i<groups.length;i++){
      const s=marine?roster[i]:null;
      if(!s&&(marine||!groups[i].carp))continue;
      const row=s?[s.id,s.species,s.name,s.es,'animal']:['palace_carp','Cyprinus carpio','Common carp','Carpa común','animal'];
      for(let j=0;j<perSchool;j++){
        const pos=positions[i*perSchool+j];
        visit(pos.x+ox,pos.y+oz,row,Math.hypot(pos.z,pos.w));
      }
    }
  }
  return {attach,follow,reset,subjects};
}
