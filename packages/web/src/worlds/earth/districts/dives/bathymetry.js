import {depthTile} from '../popularGeography.js';
import {readPage} from '../../../../journal/speciesReader.js';
// Mapzen Terrarium, the same elevation source as World terrain. Preserve
// negative heights here. Dives and the zoomed map share the submerged part of the grid.
export async function soundings([lat,lon],signal){
  // Preserve every source pixel intersecting the patch, including the
  // one-pixel border used to interpolate across tile and date-line seams.
  const n=512*256,tiles=new Map(),cols=[],rows=[];
  for(let k=-32;k<=32;k++){
    const a=Math.max(-85.05112878,Math.min(85.05112878,lat-k/1920))*Math.PI/180;
    cols.push((lon+k/1920+180)/360*n-.5);
    rows.push(Math.max(0,Math.min(n-1.001,(1-Math.asinh(Math.tan(a))/Math.PI)*n/2-.5)));
  }
  const firstX=Math.floor(cols[0]),lastX=Math.floor(cols[64])+1;
  const firstY=Math.floor(rows[0]),lastY=Math.floor(rows[64])+1;
  const key=(i,j)=>((i+512)%512)+'/'+j;
  for(let j=Math.floor(firstY/256);j<=Math.floor(lastY/256);j++)
    for(let i=Math.floor(firstX/256);i<=Math.floor(lastX/256);i++){
      const id=key(i,j);
      tiles.set(id,loadDepth(id,signal));
    }
  const images=new Map(await Promise.all([...tiles].map(async([id,p])=>[id,await p])));
  const width=lastX-firstX+1,pixels=new Float32Array(width*(lastY-firstY+1));
  for(let j=firstY;j<=lastY;j++)for(let i=firstX;i<=lastX;i++){
    const rgb=images.get(key(Math.floor(i/256),Math.floor(j/256))),k=4*((i&255)+(j&255)*256);
    pixels[i-firstX+(j-firstY)*width]=rgb[k+3]?32768-rgb[k]*256-rgb[k+1]-rgb[k+2]/256:NaN;
  }
  // Only fill missing pixels. Use simultaneous passes so the direction
  // of the scan cannot bias the slope through a hole.
  if(pixels.includes(NaN)){
    if(!pixels.some(Number.isFinite))throw Error('Missing soundings');
    const next=pixels.slice();
    while(pixels.includes(NaN)){
      for(let k=0;k<pixels.length;k++)if(!Number.isFinite(pixels[k])){
        let sum=0,n=0;
        for(const j of [k-width,k+width,k%width?k-1:-1,(k+1)%width?k+1:-1]){
          if(Number.isFinite(pixels[j])){sum+=pixels[j];n++}
        }
        if(n)next[k]=sum/n;
      }
      pixels.set(next);
    }
  }
  const grid=new Float32Array(65*65);
  let index=0;
  for(const y of rows)for(const x of cols){
    const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=i-firstX+(j-firstY)*width;
    grid[index++]=(1-b)*((1-a)*pixels[k]+a*pixels[k+1])+b*((1-a)*pixels[k+width]+a*pixels[k+width+1]);
  }
  return grid;
}
export async function loadDepth(key,signal,level=9){
  const id=level+'/'+key;
  const packed=await depthTile(id,signal);
  if(signal?.aborted)throw signal.reason;
  let image;
  if(packed){
    try{image=await createImageBitmap(new Blob([packed],{type:'image/png'}),{colorSpaceConversion:'none'})}
    catch(error){if(signal?.aborted)throw error}
  }
  if(!image){
    const response=await fetch('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+id+'.png',{signal});
    if(!response.ok)throw Error('Depth tile '+response.status);
    image=await createImageBitmap(await response.blob(),{colorSpaceConversion:'none'});
  }
  try{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    return ctx.getImageData(0,0,256,256).data;
  }finally{image.close()}
}

// GMRT topo-mask excludes the low-resolution background. GridServer
// returns ESRI ASCII, west to east in rows starting at the north edge.
const recent=new Map();
async function patch(w,e,s,n,signal){
  const key=[w,e,s,n].join('/');
  if(recent.has(key))return recent.get(key);
  const q=new URLSearchParams({west:w,east:e,south:s,north:n,layer:'topo-mask',format:'esriascii',resolution:'max'});
  const response=await fetch('https://www.gmrt.org/services/GridServer?'+q,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)return null;
  return decodeSurvey(await response.text(),key);
}
function decodeSurvey(ascii,key){
  if(ascii.length>900000||!/^ncols\s/i.test(ascii))return null;
  const words=ascii.trim().split(/\s+/);
  const [width,height,west,south,step,missing]=[1,3,5,7,9,11].map(i=>Number(words[i]));
  if(!Number.isInteger(width)||!Number.isInteger(height)||!(step>0)||words.length!==12+width*height)return null;
  const values=Float32Array.from(words.slice(12),v=>Number(v)===missing?NaN:-Number(v));
  const read=(lat,lon)=>{
    const x=(lon-west)/step-.5,y=height-.5-(lat-south)/step,i=Math.floor(x),j=Math.floor(y);
    if(i<0||j<0||i>=width-1||j>=height-1)return NaN;
    const a=x-i,b=y-j,k=i+j*width;
    return (1-b)*((1-a)*values[k]+a*values[k+1])+b*((1-a)*values[k+width]+a*values[k+width+1]);
  };
  recent.set(key,read);
  if(recent.size>4)recent.delete(recent.keys().next().value);
  return read;
}
export async function surveyed([lat,lon],cancel,dive){
  if(dive&&globalThis.DecompressionStream){
    if(recent.has(dive))return recent.get(dive);
    const tile=await readPage('survey-dive-'+dive+'.bin',cancel).catch(()=>null);
    if(tile&&tile[0]===lat&&tile[1]===lon)return decodeSurvey(tile[2],dive);
  }
  const signal=AbortSignal.any([cancel,AbortSignal.timeout(4500)]);
  const lo=v=>Math.floor((v-.018)*200)/200,hi=v=>Math.ceil((v+.018)*200)/200;
  const west=lo(lon),east=hi(lon),south=Math.max(-90,lo(lat)),north=Math.min(90,hi(lat));
  const bounds=west< -180?[[west+360,180],[-180,east]]:east>180?[[west,180],[-180,east-360]]:[[west,east]];
  const parts=await Promise.all(bounds.map(([w,e])=>patch(w,e,south,north,signal).catch(()=>null)));
  if(!parts.some(Boolean))return;
  return (a,b)=>{
    b=((b+540)%360)-180;
    const i=b>=bounds[0][0]&&b<=bounds[0][1]?0:1;
    return parts[i]?.(a,b);
  };
}
// Keep original geographic bounds and the existing 64×64 mesh budget.
export function refineDepth(depth,[lat,lon],read){
  if(!read)return depth;
  const result=new Float32Array(65*65),fixed=new Uint8Array(result.length);
  const offset=new Float32Array(result.length),next=new Float32Array(result.length);
  let found=0;
  for(let j=0;j<=64;j++)for(let i=0;i<=64;i++){
    const k=j*65+i;
    if(depth.length===result.length)result[k]=depth[k];
    else{
      const x=Math.min(7,i>>3),y=Math.min(7,j>>3),u=i/8-x,v=j/8-y,h=y*9+x;
      result[k]=(1-v)*((1-u)*depth[h]+u*depth[h+1])+v*((1-u)*depth[h+9]+u*depth[h+10]);
    }
    const sample=read(lat+(32-j)/1920,lon+(i-32)/1920);
    if(sample>0&&sample<12000){
      fixed[k]=1;found++;
      if(result[k]>0)offset[k]=sample-result[k];
      result[k]=sample;
    }else if(result[k]<=0||Number.isFinite(sample))fixed[k]=1;
  }
  if(!found)return depth;
  // Interpolate survey-minus-chart differences through small holes. Fixed
  // samples never move. Across large unsurveyed spans retain the map slope
  // and gradually return to its datum. Never spread the correction onto land.
  next.set(offset);
  for(let pass=0;pass<24&&found<result.length;pass++){
    for(let k=0;k<result.length;k++){
      if(fixed[k])continue;
      const i=k%65,l=i?k-1:k,r=i<64?k+1:k,u=k>=65?k-65:k,d=k<4160?k+65:k;
      next[k]=.25*(offset[l]+offset[r]+offset[u]+offset[d]);
    }
    offset.set(next);
  }
  for(let k=0;k<result.length;k++)if(!fixed[k]){
    result[k]=Math.max(.01,result[k]+offset[k]);
  }
  return result;
}
