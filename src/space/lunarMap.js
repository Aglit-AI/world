// NASA PDS LRO LOLA GDR, LDEM_16.IMG, east-positive, first row north.
// https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/document/archsis.htm
// tools/space-relief.py averages 8x8 samples to metres for the overview.
// tools/space-lola.py preserves half metres and a 16-sample border per tile.
import {asset} from './models.js';

const rad=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Fixed north-west cartographic lighting makes relief legible on both sides.
// Compute once per grid, including the overlap so slopes cross tile boundaries.
function shade(grid,band){
  const fine=band!==undefined;
  const W=fine?512:720,H=fine?512:360,unit=fine ? .5 : 1;
  const metres=1895*(fine?1:8),gain=(fine?4.2:8)*unit/(2*metres);
  const image=document.createElement('canvas');
  image.width=W;image.height=H;
  const ctx=image.getContext('2d'),pixels=ctx.createImageData(W,H),out=pixels.data;
  for(let y=0;y<H;y++){
    const lat=90-(fine?band*30+(y-16+.5)/16:(y+.5)/2);
    const east=gain/Math.max(.12,Math.cos(lat*rad));
    const n=Math.max(0,y-1)*W,s=Math.min(H-1,y+1)*W;
    for(let x=0;x<W;x++){
      const k=y*W+x,h=grid[k];
      const left=grid[x?k-1:k+W-1],right=grid[x<W-1?k+1:k-W+1];
      const up=grid[n+x],down=grid[s+x];
      const dx=(right-left)*east,dy=(down-up)*gain;
      const light=(.64+.51*dx+.57*dy)/Math.sqrt(1+dx*dx+dy*dy);
      const rim=clamp((4*h-left-right-up-down)*unit/metres,-.55,.55);
      const height=clamp(h*unit/5000,-1,1);
      const intensity=98+92*light+31*rim+38*height;
      const warm=height*9+12*(light-.64);
      out[k*4]=intensity+warm;out[k*4+1]=intensity;
      out[k*4+2]=intensity+11-warm;
      // Adjacent 30° cores are opaque. Their shared 1° margins taper
      // into the overview while a neighbouring tile is still in transit.
      const edge=fine?Math.min(1,x/16,y/16,(W-1-x)/16,(H-1-y)/16):1;
      out[k*4+3]=255*edge*edge*(3-2*edge);
    }
  }
  ctx.putImageData(pixels,0,0);
  return image;
}

export function lunarMap(signal,invalidate){
  const tiles=new Map(),retry=new Map();
  const compact=matchMedia('(pointer: coarse), (max-width: 700px)').matches;
  const limit=compact?10:16;
  let base,pending;
  signal.addEventListener('abort',()=>{
    pending?.controller.abort();tiles.clear();base=null;
  },{once:true});

  // Keep one request in flight and let a new pan replace the queue.
  function request(key){
    const controller=new AbortController();
    pending={key,controller};
    fetch(asset('lola/'+key+'.bin'),{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error('LOLA '+response.status);
      const raw=await response.arrayBuffer();
      if(raw.byteLength!==512*512*2)throw Error('LOLA tile size');
      if(signal.aborted||controller.signal.aborted)return;
      const image=shade(new Int16Array(raw),Math.floor(key/12));
      if(tiles.size>=limit)tiles.delete(tiles.keys().next().value);
      tiles.set(key,{image,at:performance.now()});
    }).catch(()=>{
      if(!controller.signal.aborted)retry.set(key,performance.now()+30000);
    }).finally(()=>{
      pending=null;
      if(!signal.aborted)invalidate();
    });
  }
  function release(){
    pending?.controller.abort();
    tiles.clear();
  }
  function draw(ctx,grid,w,h,centerX,top,world,drag,mini=false){
    if(signal.aborted)return;
    if(grid&&!base)base=shade(grid);
    if(mini&&!base)return false;
    const left=Math.max(0,(w-world)/2),right=w-left;
    const bottom=top+world/2,size=world/12;
    const now=performance.now(),cells=[];
    ctx.save();
    if(!mini){ctx.beginPath();ctx.rect(left,top,right-left,world/2);ctx.clip();}
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality=drag?'low':'high';
    if(!base){ctx.fillStyle='#6c7387';ctx.fillRect(left,top,right-left,world/2);}
    // Paint two copies across the longitude seam. Data starts at 0° east.
    const start=centerX+Math.floor((left-centerX)/world)*world;
    if(base){
      ctx.drawImage(base,start,top,world+.25,world/2);
      ctx.drawImage(base,start+world,top,world,world/2);
    }
    // The minimap uses only the already-shaded overview. Reflect across
    // either pole with a half-turn so the chart continues to the far side.
    if(mini){
      if(top>0||bottom<h){
        const pole=top>0?top:bottom;
        ctx.translate(0,pole*2);ctx.scale(1,-1);
        const x=start+(start+world/2>left?-world/2:world/2);
        ctx.drawImage(base,x,top,world+.25,world/2);
        ctx.drawImage(base,x+world,top,world,world/2);
      }
      ctx.restore();
      return true;
    }
    if(size>=125&&world>=w*2){
      for(let row=0;row<6;row++){
        const y=top+row*size;
        if(y>=h||y+size<=0)continue;
        for(let i=Math.floor((left-centerX)/size);centerX+i*size<right;i++){
          const x=centerX+i*size,key=12*row+((i%12)+12)%12;
          const distance=(x+size/2-w/2)**2+(y+size/2-h/2)**2;
          cells.push({x,y,key,distance});
        }
      }
    }
    cells.sort((a,b)=>a.distance-b.distance);
    cells.length=Math.min(limit,cells.length);
    let missing;
    for(const {x,y,key} of cells){
      const tile=tiles.get(key);
      if(!tile){
        if(missing==null&&!(retry.get(key)>now))missing=key;
        continue;
      }
      tiles.delete(key);tiles.set(key,tile);
      ctx.globalAlpha=clamp((now-tile.at)/230,0,1);
      if(ctx.globalAlpha<1)invalidate();
      const pad=size/30;
      ctx.drawImage(tile.image,x-pad,y-pad,size+2*pad,size+2*pad);
    }
    if(pending&&!cells.some(c=>c.key===pending.key))pending.controller.abort();
    if(!drag&&!pending&&missing!=null)request(missing);
    ctx.globalAlpha=1;
    ctx.lineWidth=1;ctx.strokeStyle='#edf4ff32';ctx.beginPath();
    for(let i=Math.ceil((left-centerX)/size);centerX+i*size<right;i++){
      const x=centerX+i*size;ctx.moveTo(x,top);ctx.lineTo(x,bottom);
    }
    for(let i=0;i<=6;i++){const y=top+i*size;ctx.moveTo(left,y);ctx.lineTo(right,y);}
    ctx.stroke();ctx.restore();
  }
  draw.release=release;
  return draw;
}
