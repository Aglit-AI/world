import * as T from 'three';

// One shared linear mask. R = porcelain, G = staggered oak, B = plaster.
// Mipmaps filter the joints when the camera moves away.
let atlas;
function finishes(){
  if(atlas)return atlas;
  const n=256,data=new Uint8Array(n*n*4);
  let state=111;
  function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const tones=Array.from({length:32},()=>noise());
  // One wave per plank and one repeating plaster swatch. Compute these
  // before the pixel loop without moving the seeded noise sequence.
  const waves=new Float64Array(16*n),paint=new Float64Array(16*32);
  for(let row=0;row<16;row++){
    for(let x=0;x<n;x++)waves[row*n+x]=Math.sin(x*Math.PI/64+row)*.8+Math.sin(x*Math.PI/32)*.25;
    for(let x=0;x<32;x++)paint[row*32+x]=5*Math.sin(x*Math.PI/16+Math.sin(row*Math.PI/8));
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
    const grain=noise()-.5,row=y>>4,u=x+((row*47)&127);
    const wave=waves[row*n+x];
    const fiber=Math.sin((y+wave)*2.4)+.6*Math.sin((y+wave)*4.5);
    const joint=x%64===0||y%64===0;
    data[i++]=joint?74:133+grain*17+tones[(y>>6)*4+(x>>6)]*13-(noise()<.026?32:0);
    data[i++]=y%16===0||u%128===0?86:129+tones[row*2+((u>>7)&1)]*26+fiber*11+grain*12;
    data[i++]=139+grain*26+paint[(y&15)*32+(x&31)];
    data[i++]=255;
  }
  atlas=new T.DataTexture(data,n,n);
  atlas.name='Shared room finishes';
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping;
  atlas.generateMipmaps=true;
  atlas.minFilter=T.LinearMipmapLinearFilter;
  atlas.magFilter=T.LinearFilter;
  atlas.needsUpdate=true;
  return atlas;
}

// Project in local metres before the model transform, so hinged woodwork
// carries its grain with it. Shop fixtures use the same unit cube at many scales.
export function roomFinish(mat,kind='mixed'){
  mat.map=finishes();
  mat.userData.sharedRoomFinish=true;
  mat.customProgramCacheKey=()=> 'room-finish-1/'+kind;
  mat.onBeforeCompile=shader=>{
    const varying='varying vec3 finishMask;\n';
    const lettering=kind==='lettering';
    const choose={
      wood:'vec3(0.,1.,0.)',tile:'vec3(1.,0.,0.)',paint:'vec3(0.,0.,1.)',
      gallery:'slab ? vec3(1.,0.,0.) : warm ? vec3(0.,1.,0.) : vec3(0.,0.,1.)',
      mixed:'warm ? vec3(0.,1.,0.) : slab ? vec3(1.,0.,0.) : vec3(0.,0.,1.)'
    }[lettering?'mixed':kind];
    shader.vertexShader=varying+shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      {
        vec3 p=position;
        bool slab=normal.y>.99 && abs(p.y)<.015;
        #ifdef USE_INSTANCING
          vec3 sizeM=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          p*=sizeM;
          slab=normal.y>.99 && min(sizeM.x,sizeM.z)>1.9 && abs(sizeM.y-.18)<.001;
        #endif
        bool warm=false;
        #if defined(USE_COLOR) || defined(USE_INSTANCING_COLOR)
          warm=vColor.r>vColor.b*1.8 && vColor.r>vColor.g*1.28;
        #endif
        ${kind==='gallery'?`// Pale stone floors repeat above the ground level.
        slab=normal.y>.99 && vColor.r>.36 && vColor.r<.74 && vColor.g>.31 && vColor.b>.24 && vColor.b<vColor.r;
        warm=warm && vColor.r<.42 && vColor.g<.22;`:''}
        finishMask=${choose};
        vec3 a=abs(normal);
        bool flatFace=a.y>=max(a.x,a.z);
        vec2 st=flatFace?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
        if(!flatFace && finishMask.g>.5)st=st.yx;
        vMapUv=st/2.4;
      }
    `);
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb *= .35+1.18*dot(texture2D(map,vMapUv).rgb,finishMask);'+
      (lettering?'diffuseColor.rgb *= texture2D(emissiveMap,vEmissiveMapUv).rgb;':''));

  };
  return mat;
}
