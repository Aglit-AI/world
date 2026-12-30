// NASA PDS LRO LOLA GDR, LDEM_16.IMG, east-positive, first row north.
// https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/document/archsis.htm
// tools/space-relief.py averages 8x8 samples to metres for the overview.
// tools/space-lola.py preserves native LOLA and Mars MOLA units and a 16-sample border.
import {localGrids,loadSite,inSite,siteHeight} from '../surfaces/siteRelief.js';
import {sample,elevationSources} from '../surfaces/elevationGrid.js';
import {asset} from '../objects/models.js';

const rad=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Fixed north-west cartographic lighting makes relief legible on both sides.
// Compute once per grid, including the overlap so slopes cross tile boundaries.
function shade(grid,body,band,site){
  const mars=body.id==='Mars';
  const fine=band!==undefined;
  const W=fine?512:720,H=fine?512:360,unit=fine?elevationSources[body.id].unit:1;
  const metres=body.radius*1000*rad/(site?.ppd||16)*(fine?1:8),gain=(fine?4.2:8)*unit/(2*metres);
  const image=document.createElement('canvas');
  image.width=W;image.height=H;
  const ctx=image.getContext('2d'),pixels=ctx.createImageData(W,H),out=pixels.data;
  for(let y=0;y<H;y++){
    const lat=site?site.lat+(255.5-y)/site.ppd:90-(fine?band*30+(y-16+.5)/16:(y+.5)/2);
    const east=gain/Math.max(.12,Math.cos(lat*rad));
    const n=Math.max(0,y-1)*W,s=Math.min(H-1,y+1)*W;
    for(let x=0;x<W;x++){
      const k=y*W+x,h=grid[k];
      const left=grid[x?k-1:k+W-1],right=grid[x<W-1?k+1:k-W+1];
      const up=grid[n+x],down=grid[s+x];
      const dx=(right-left)*east,dy=(down-up)*gain;
      const light=(.64+.51*dx+.57*dy)/Math.sqrt(1+dx*dx+dy*dy);
      const rim=clamp((4*h-left-right-up-down)*unit/metres,-.55,.55);
      const height=clamp(h*unit/(mars?9500:5000),-1,1);
      const intensity=98+92*light+31*rim+38*height;
      const warm=height*9+12*(light-.64);
      out[k*4]=mars?intensity+48:intensity+warm;out[k*4+1]=mars?intensity*.78:intensity;
      out[k*4+2]=mars?intensity*.54:intensity+11-warm;
      // Adjacent 30° cores are opaque. Their shared 1° margins taper
      // into the overview while a neighbouring tile is still in transit.
      const edge=fine?Math.min(1,Math.min(x,y,W-1-x,H-1-y)/(site?48:16)):1;
      out[k*4+3]=255*edge*edge*(3-2*edge);
    }
  }
  ctx.putImageData(pixels,0,0);
  return image;
}

export function reliefMap(body,signal,invalidate){
  const {folder,unit}=elevationSources[body.id];
  const grids=localGrids(body),overlays=new Map();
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
    fetch(asset(folder+'/'+key+'.bin'),{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw Error(folder+' '+response.status);
      const raw=await response.arrayBuffer();
      if(raw.byteLength!==512*512*2)throw Error(folder+' tile size');
      if(signal.aborted||controller.signal.aborted)return;
      const heights=new Int16Array(raw);
      const image=shade(heights,body,Math.floor(key/12));
      if(tiles.size>=limit)tiles.delete(tiles.keys().next().value);
      tiles.set(key,{image,heights,at:performance.now()});
    }).catch(()=>{
      if(!controller.signal.aborted)retry.set(key,performance.now()+30000);
    }).finally(()=>{
      pending=null;
      if(!signal.aborted)invalidate();
    });
  }
  function release(){
    pending?.controller.abort();
    tiles.clear();overlays.clear();
  }
  function draw(ctx,grid,w,h,centerX,top,world,drag,mini=false){
    if(signal.aborted)return;
    if(grid&&!base)base=shade(grid,body);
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
    // Reflect the overview across
    // either pole with a half-turn so the chart continues to the far side.
    if(mini&&(top>0||bottom<h)){
      const pole=top>0?top:bottom;
      ctx.translate(0,pole*2);ctx.scale(1,-1);
      const x=start+(start+world/2>left?-world/2:world/2);
      ctx.drawImage(base,x,top,world+.25,world/2);
      ctx.drawImage(base,x+world,top,world,world/2);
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
      if(!mini&&!drag&&size>=1920)contours(ctx,tile.heights,x,y,size/480,w,h,1000/unit);
    }
    if(!drag&&!mini&&size>=250){
      ctx.globalAlpha=1;
      for(const g of grids){
        const span=world*512/(360*g.ppd);
        const cx=centerX+world*g.lon/360;
        const x=cx+world*Math.round((w/2-cx)/world)-span/2;
        const y=top+world*(90-g.lat)/360-span/2;
        if(x>w||x+span<0||y>h||y+span<0)continue;
        const overlay=overlays.get(g);
        if(overlay)ctx.drawImage(overlay.image,x,y,span,span);
        else if(!overlays.has(g)&&!(retry.get(g)>now)){
          overlays.set(g,null);
          loadSite(g).then(heights=>{
            if(signal.aborted||!overlays.has(g))return;
            overlays.set(g,{heights,image:shade(heights,body,0,g)});
            invalidate();
          }).catch(()=>{overlays.delete(g);retry.set(g,performance.now()+30000);});
        }
      }
    }
    if(!mini&&pending&&!cells.some(c=>c.key===pending.key))pending.controller.abort();
    if((mini||!drag)&&!pending&&missing!=null)request(missing);
    if(mini){ctx.restore();return true;}
    ctx.globalAlpha=1;
    ctx.lineWidth=1;ctx.strokeStyle='#edf4ff32';ctx.beginPath();
    for(let i=Math.ceil((left-centerX)/size);centerX+i*size<right;i++){
      const x=centerX+i*size;ctx.moveTo(x,top);ctx.lineTo(x,bottom);
    }
    for(let i=0;i<=6;i++){const y=top+i*size;ctx.moveTo(left,y);ctx.lineTo(right,y);}
    ctx.stroke();ctx.restore();
  }
  // Same pixel centres, interpolation and native units as the walk mesh.
  draw.elevation=(lat,lon)=>{
    const u=((lon%360)+360)%360/30,v=clamp((90-lat)/30,0,6);
    const i=Math.floor(u),j=Math.min(5,Math.floor(v));
    const tile=tiles.get(j*12+i);
    if(!tile)return;
    const base=sample(tile.heights,15.5+480*(u-i),15.5+480*(v-j),512)*unit;
    for(const [g,overlay] of overlays)if(overlay&&inSite(g,lat,lon))
      return siteHeight(g,overlay.heights,lat,lon,base);
    return base;
  };
  draw.release=release;
  return draw;
}

// Trace 1 km contours only over visible cells. Split each cell along a
// diagonal to keep saddle crossings continuous, including at tile edges.
function contours(ctx,g,x,y,step,w,h,interval){
  const x0=Math.max(0,Math.floor(-x/step-.5)),x1=Math.min(480,Math.ceil((w-x)/step-.5));
  const y0=Math.max(0,Math.floor(-y/step-.5)),y1=Math.min(480,Math.ceil((h-y)/step-.5));
  ctx.save();ctx.beginPath();ctx.rect(x,y,480*step,480*step);ctx.clip();
  ctx.beginPath();
  function triangle(a,b,c,u,v,d){
    const low=Math.min(a,b,c),high=Math.max(a,b,c);
    for(let l=interval*(Math.floor(low/interval)+1);l<=high;l+=interval){
      const ab=(a<l)!==(b<l),ac=(a<l)!==(c<l);
      if(ab)ctx.moveTo(u+d*(l-a)/(b-a),v);
      if(ac){
        const px=u,py=v+d*(l-a)/(c-a);
        if(ab)ctx.lineTo(px,py);else ctx.moveTo(px,py);
      }
      if(ab!==ac){
        const t=(l-b)/(c-b);
        ctx.lineTo(u+d*(1-t),v+d*t);
      }
    }
  }
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    const k=(j+15)*512+i+15,u=x+(i-.5)*step,v=y+(j-.5)*step;
    triangle(g[k],g[k+1],g[k+512],u,v,step);
    triangle(g[k+513],g[k+512],g[k+1],u+step,v+step,-step);
  }
  ctx.strokeStyle='rgba(28,24,49,.48)';ctx.lineWidth=.9;ctx.stroke();ctx.restore();
}
