import * as T from 'three';
import {facadeHint} from '../../../berkeley/bmat.js';

// Values share district's one-byte surface attribute. Measured cladding
// takes priority over the architectural family assigned by the generator.
export function wallFinish(b,style,survey){
  const tag=b.metadata?.['building:material']||survey?.['building:material']||'';
  if(/brick|terracotta/i.test(tag))return 6;
  if(/timber|wood|siding|clapboard|weatherboard/i.test(tag))return 8;
  if(/concrete|cement|precast|panel|metal/i.test(tag))return 7;
  if(/stone|granite|sandstone|masonry/i.test(tag))return 3;
  if(tag)return 5;
  const predicted=facadeHint(b)?.finish;
  if(predicted&&!style&&!b.colour&&!survey)return predicted;
  if(style?.type==='classical'||b.design==='limestone'||b.design==='masonry')return 3;
  if(style?.type==='victorian'||b.design==='brick')return 6;
  if(b.design==='timber')return 8;
  if(style?.type==='concrete'||style?.type==='modern'||b.kind==='industry'||b.model||b.height>25)return 7;
  return 5;
}

// Four metre-scaled finishes in one 256² sheet. Keep every channel close
// to half grey, so filtering to the smallest mip preserves the survey tint.
let sheet;
export function wallDetail(){
  if(sheet)return sheet;
  const data=new Uint8Array(256*256*4);
  let state=739;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296-.5);
  const grid=n=>Float32Array.from({length:n*n},rand);
  const inlay=grid(16),boards=grid(4);
  function field(n){
    const q=grid(n),cell=(x,y)=>q[(x%n)+(y%n)*n];
    return (x,y)=>{
      const u=x*n/256,v=y*n/256,a=u|0,b=v|0,s=u-a,t=v-b;
      return (cell(a,b)*(1-s)+cell(a+1,b)*s)*(1-t)+(cell(a,b+1)*(1-s)+cell(a+1,b+1)*s)*t;
    };
  }
  const patches=field(8),wash=field(4),dust=field(32);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=(y*256+x)*4,grain=rand(),cloud=patches(x,y),base=wash(x,y),grit=dust(x,y);
    const chip=grain<-.47?-22:grain>.46?21:grain*18;
    data[i]=128+base*28+cloud*24+grit*19+chip;
    // Running bond. Mortar, shadowed bed, and one bright shoulder.
    const row=y>>4,u=(x+(row%2)*16)&255,a=u%32,b=y%16;
    const face=inlay[(u>>5)+row*16];
    const joint=b===0||a===0,lip=b===1||a===1;
    data[i+1]=joint?79+chip*.44:lip?157+chip*.5:
      132+face*35+cloud*16+grit*24+chip*.76-(b===15||a===31?18:0);
    // Cast panels with form ties near each corner and a subtle runoff mark.
    const sx=x%64,sy=y%128,dx=Math.min(sx,64-sx),dy=Math.min(sy,128-sy);
    const tie=(dx-7)**2+(dy-7)**2;
    const concrete=sx===0||sy===0?-57:sx===1||sy===1?28:tie<3?-46:tie<7?12:0;
    const drip=dx>=6&&dx<=8&&sy>94?(sy-94)*.38:0;
    data[i+2]=129+boards[(x>>6)+4*(y>>7)]*14+cloud*18+base*16+grit*12+chip+concrete-drip;
    // Lap siding with grain that follows the long edge.
    const warp=2*cloud+base+Math.cos(x*Math.PI/32+row);
    const grainLine=Math.sin((b+warp*.48)*2.3);
    data[i+3]=b===0?77:b===1?158:139-b*1.1+boards[row]*24+chip*.46+grainLine*6+cloud*16;
  }
  // Correct residual bias from the joints before generating the mip chain.
  for(let k=0;k<4;k++){
    let sum=0;
    for(let i=k;i<data.length;i+=4)sum+=data[i];
    const bias=Math.round(127.5-sum/65536);
    for(let i=k;i<data.length;i+=4)data[i]+=bias;
  }
  sheet=new T.DataTexture(data,256,256);
  sheet.wrapS=sheet.wrapT=T.RepeatWrapping;
  sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter;
  sheet.anisotropy=2;sheet.generateMipmaps=true;sheet.needsUpdate=true;
  return sheet;
}
