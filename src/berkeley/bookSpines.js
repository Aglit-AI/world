// One 512 × 128 linear mask for instanced shelf boxes. Local ±Z are the
// exposed spines. X is the run. The source tint remains the cloth colour.
// Patterns are illustrative, with no invented titles or catalogue numbers.
import * as T from 'three';

let atlas,users=0;
function makeAtlas(){
  const width=512,height=128,pixels=new Uint8Array(width*height*4);
  let seed=719;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  // DataTexture row zero is the foot of the book. R holds the rounded
  // cloth and wear, G the foil tooling, B the paper label, A its binding dye.
  for(let i=0;i<32;i++){
    const dye=Math.floor(random()*256),tone=.69+.29*random();
    const band=81+Math.floor(random()*23),label=9+Math.floor(random()*12);
    const hasLabel=i%6!==0,tooled=i%3!==1;
    for(let y=0;y<height;y++)for(let x=0;x<16;x++){
      const at=4*(y*width+16*i+x);
      const edge=Math.min(x,15-x),inside=edge>1;
      const round=edge===0?.22:edge===1?.57:.82+.18*Math.sin(x*Math.PI/15);
      const cloth=tone*round*(.91+random()*.09)*(y<2||y>124?.55:1);
      const rule=tooled&&(y===6||y===116||y===119||y===band+6||y===band-15);
      const stamp=inside&&y<=band&&y>band-11&&(band-y)%4<2&&x>2&&x<13&&random()>.22;
      const tag=hasLabel&&inside&&y>=label&&y<label+19;
      const mark=tag&&edge>3&&y>=label+4&&y<label+15&&(y-label)%4<2&&random()>.2;
      pixels[at]=Math.round(255*cloth);
      pixels[at+1]=stamp?158:rule&&edge?121:0;
      pixels[at+2]=tag?(mark?34:174+Math.floor(random()*40)):0;
      pixels[at+3]=dye;
    }
  }
  const map=new T.DataTexture(pixels,width,height);
  map.name='Library · cloth, gilt and paper spine masks';
  map.wrapS=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

// Keep room-specific lighting and disposal hooks. This sampler is separate
// from material.map so releasing one gallery cannot evict another's atlas.
export function bookSpines(material,single=false){
  const map=atlas??=makeAtlas();
  users++;
  function release(){
    material.removeEventListener('dispose',release);
    if(--users===0){map.dispose();atlas=undefined}
  }
  material.addEventListener('dispose',release);
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|book-spines-1/'+single;
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.libraryBindings={value:map};
    const vary='varying vec3 spineUV;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float shelfOffset=floor(32.*fract(dot(instanceMatrix[3].xyz,vec3(.173,.819,.291))));
      float volumes=${single?'1.':'max(1.,floor(length(instanceMatrix[0].xyz)/.046+.5))'};
      spineUV=vec3((shelfOffset+uv.x*volumes)/32.,(uv.y*127.+.5)/128.,abs(normal.z));
    `);
    shader.fragmentShader=vary+'uniform sampler2D libraryBindings;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec4 bindingMask=texture2D(libraryBindings,spineUV.xy);
      vec3 bindingInk=diffuseColor.rgb*bindingMask.r*1.33;
      bindingInk*=mix(vec3(.69,.91,1.23),vec3(1.26,.91,.65),bindingMask.a);
      bindingInk=mix(bindingInk,vec3(.87,.57,.20),bindingMask.g);
      bindingInk=mix(bindingInk,vec3(.88,.84,.70),bindingMask.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,bindingInk,spineUV.z);
    `);
  };
}

