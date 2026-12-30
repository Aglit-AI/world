// Draw measured negative elevations only. Cache decoded tiles for this map
// session, and defer reads until panning stops. No gameplay frame work.
import {shortDistance} from '../../../distance.js';
import {loadDepth} from '../../earth/districts/dives/bathymetry.js';
export function contours(canvas,signal){
  const ctx=canvas.getContext('2d'),cache=new Map();
  let pending,timer,previous;
  function stop(){clearTimeout(timer);pending?.abort()}
  signal.addEventListener('abort',stop,{once:true});
  return (cx,cy,scale,w,h,level)=>{
    const key=[cx,cy,scale,w,h].join('/');
    if(previous===key||signal.aborted)return;
    previous=key;stop();canvas.width=w;canvas.height=h;
    if(level<6)return;
    timer=setTimeout(async()=>{
      const request=pending=new AbortController();
      const z=Math.min(9,level-2),n=2**z,tile=scale/n;
      const X=cx*n-w/(2*tile),Y=cy*n-h/(2*tile);
      const jobs=[];
      for(let i=Math.floor(X);i<=X+w/tile;i++)
      for(let j=Math.max(0,Math.floor(Y));j<n&&j<=Y+h/tile;j++){
        const id=((i%n+n)%n)+'/'+j,k=z+'/'+id;
        jobs.push((async()=>{
          const pixels=cache.get(k)||await loadDepth(id,request.signal,z);
          if(request.signal.aborted)return;
          cache.set(k,pixels);
          if(cache.size>12)cache.delete(cache.keys().next().value);
          draw(ctx,pixels,(i-X)*tile,(j-Y)*tile,tile,w,h,level);
        })());
      }
      await Promise.allSettled(jobs);
    },170);
  };
}
function draw(ctx,data,left,top,tile,w,h,level){
  const unit=tile/256;
  const depth=(i,j)=>{
    const k=4*(j*256+i);
    return data[k+3]?32768-data[k]*256-data[k+1]-data[k+2]/256:0;
  };
  const step=level>=14?5:level>=12?20:level>=10?100:500;
  const labels=[],path=new Path2D();
  for(let j=Math.max(0,Math.floor(-top/unit));j<255&&j*unit+top<h;j++)
  for(let i=Math.max(0,Math.floor(-left/unit));i<255&&i*unit+left<w;i++){
    const a=depth(i,j),b=depth(i+1,j),c=depth(i+1,j+1),d=depth(i,j+1);
    const low=Math.min(a,b,c,d),high=Math.max(a,b,c,d);
    if(high<=0)continue;
    const x=left+i*unit,y=top+j*unit;
    if(low>0){
      ctx.fillStyle='rgba(0,65,124,'+(.12+.46*Math.min(1,Math.log1p(low)/8.5))+')';
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(x+unit)-Math.round(x),Math.round(y+unit)-Math.round(y));
    }
    const interval=step*Math.max(1,Math.ceil((high-low)/(step*6)));
    for(let m=Math.max(interval,Math.ceil(low/interval)*interval);m<=high;m+=interval){
      let start=true;
      function edge(p,q,u,v,du,dv){
        if((p<m)===(q<m))return;
        const t=(m-p)/(q-p),sx=x+(u+du*t)*unit,sy=y+(v+dv*t)*unit;
        if(start)path.moveTo(sx,sy);else path.lineTo(sx,sy);
        start=!start;
        if(sx>36&&sx<w-36&&sy>20&&sy<h-20&&labels.length<32&&
           !labels.some(([a,b])=>Math.abs(a-sx)<125&&Math.abs(b-sy)<78))labels.push([sx,sy,m]);
      }
      edge(a,b,0,0,1,0);edge(b,c,1,0,0,1);edge(c,d,1,1,-1,0);edge(d,a,0,1,0,-1);
    }
  }
  ctx.strokeStyle='#154d7599';ctx.lineWidth=1;ctx.stroke(path);
  ctx.textAlign='center';ctx.font='600 11px system-ui';ctx.lineWidth=3;
  ctx.strokeStyle='#deffffcc';ctx.fillStyle='#0d4163';
  for(const [x,y,m] of labels){const label=shortDistance(m);ctx.strokeText(label,x,y);ctx.fillText(label,x,y)}
}
