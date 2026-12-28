// Main Stacks only. Reuse the same fixture grid for geometry and diffuse
// lighting. Dimensions are fitted to the game aisles, not surveyed.
// https://commons.wikimedia.org/wiki/File:Gardner_(MAIN)_Stacks_Level_C_2.JPG
import {rise,shaft} from './libraryPlans.js';
const run=4.54,height=4.37,pitch=6;
export function strips(f,box,white){
  for(const west of [true,false]){
    const first=west?-32:37,back=west?f.west+2:-27;
    for(let x=first;x<(west?34:78);x+=pitch)for(let z=back;z<(west?-4:12);z+=pitch){
      if(Math.abs(x-shaft[0])<6+run/2&&Math.abs(z-shaft[1])<6.2)continue;
      const id='cal-doe-main/stacks/'+f.id+'/'+x+'/'+z;
      box(x,f.y+height+.09,z,run+.11,.14,.25,{componentId:id+'/housing',tint:white});
      box(x,f.y+height,z,run,.05,.17,{componentId:id+'/tube',tint:0xfff5dd,strip:true,emitter:true});
    }
  }
}

// Analytic area-light approximation in unscaled plan metres. Evaluate the
// nearest strip only. No light list, shadow maps, extra passes or textures.
export function illuminateStacks(mat,inset,night){
  const compile=mat.onBeforeCompile;
  const strength={value:1};
  const previousKey=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>previousKey+'|gardner-strip-v2';
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.stackStrength=strength;
    shader.vertexShader='varying vec3 stackPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      stackPosition=(instanceMatrix*vec4(transformed,1.0)).xyz-vec3(0.0,0.0,${inset});
    `);
    shader.fragmentShader='varying vec3 stackPosition; uniform float stackStrength;\n'+shader.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 sp=stackPosition;
      // The top of a shared slab belongs to the level above it. Leave
      // 5 mm of tolerance for float error at the B and C walking planes.
      float deck=clamp(ceil(-sp.y/${rise}-0.001),1.0,3.0);
      bool west=sp.x<34.0;
      vec2 baseXZ=west?vec2(-32.0,deck<1.5?-12.0:-26.0):vec2(37.0,-27.0);
      vec2 lastXZ=west?vec2(28.0,deck<1.5?-6.0:-8.0):vec2(73.0,9.0);
      vec2 lamp=clamp(baseXZ+${pitch.toFixed(1)}*floor((sp.xz-baseXZ)/${pitch.toFixed(1)}+.5),baseXZ,lastXZ);
      if(abs(lamp.x-58.686)<8.27&&abs(lamp.y+14.368)<6.2)lamp.y=lamp.y< -14.368?-21.0:-3.0;
      vec3 ray=vec3(lamp.x,${height}-deck*${rise},lamp.y)-sp;
      ray.x-=clamp(ray.x,-${run/2},${run/2});
      float r2=dot(ray,ray);
      vec3 face=normalize(cross(dFdx(sp),dFdy(sp)));
      float front=max(dot(face,ray)*inversesqrt(.01+r2),0.0);
      float pool=(.14+front)*smoothstep(-.2,.6,ray.y)/(1.0+.12*r2);
      reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.0,.93,.8)*pool*stackStrength;
    `);
  };
  return ()=>{strength.value=.82+.45*night()};
}
