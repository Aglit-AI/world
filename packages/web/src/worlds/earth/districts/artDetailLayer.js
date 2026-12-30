// Optional map overlay, imported only after a player opens the atlas.
// Read compact projected installation points, never a full catalog page.
import {artDirectory} from './artLibrary.js';
import {atlasOutlines} from './artFootprints.js';

const unit=2**31;
export function artRings(path){
  const cache=new Map(),failed=new Set(),loading=new Set();
  const lifetime=new AbortController();
  const outlines=atlasOutlines(path,schedule);
  let directory,viewport,timer,render,remaining=0,settled=false;
  const alive=()=>!lifetime.signal.aborted&&path.isConnected;
  function schedule(){
    if(!render&&alive())render=requestAnimationFrame(paint);
  }
  async function read(key){
    if(!remaining||loading.size>=2||loading.has(key)||failed.has(key))return;
    remaining--;loading.add(key);
    try{
      const url=new URL('../../../../assets/art-index/'+(directory.folder||'')+key+'.json',import.meta.url);
      url.searchParams.set('v',directory.revision);
      const res=await fetch(url,{signal:AbortSignal.any([lifetime.signal,AbortSignal.timeout(4500)])});
      if(!res.ok)throw Error('No map page');
      const page=await res.json();
      if(!alive())return;
      cache.set(key,page);
      if(cache.size>48)cache.delete(cache.keys().next().value);
    }catch{
      failed.add(key);
      if(failed.size>24)failed.delete(failed.values().next().value);
    }finally{
      loading.delete(key);schedule();
    }
  }
  function paint(){
    render=0;
    if(!alive()||!viewport)return;
    const outlined=outlines.paint(viewport);
    if(directory?.artDetail?.tier!==1)return;
    const {cx,cy,scale,w,h}=viewport;
    const occupied=new Set(),gap=scale>256*2**17?14:24;
    let d='',nodes=0;
    function dot(x,y,id){
      if(outlined.has(id))return;
      const dx=x/unit-cx,u=Math.round(w/2+(dx-Math.round(dx))*scale);
      const v=Math.round(h/2+(y/unit-cy)*scale);
      if(u< -10||u>w+10||v< -10||v>h+10)return;
      const bucket=Math.floor(u/gap)+8192*Math.floor(v/gap);
      if(occupied.has(bucket))return;
      occupied.add(bucket);
      const r=gap===14?6:10;
      d+='M'+(u-r)+' '+v+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0z';
    }
    function visit(key){
      if(nodes>=32||occupied.size>=640)return false;
      const page=cache.get(key);
      if(!page){
        if(settled)read(key);
        return false;
      }
      cache.delete(key);cache.set(key,page);
      nodes++;
      if(page.points){
        for(const [x,y,id] of page.points)dot(x,y,id);
        return true;
      }
      for(const [x,y,id,l,t,r,b,child] of page.branches){
        const dx=(l+r)/(2*unit)-cx,dy=(b+t)/(2*unit)-cy;
        const width=(r-l)*scale/unit,height=(b-t)*scale/unit;
        if(Math.abs(dx-Math.round(dx))*scale>(w+width)/2+12||
           Math.abs(dy)*scale>(h+height)/2+12)continue;
        if(!child||Math.max(width,height)<gap*.85||!visit(child))dot(x,y,id);
      }
      return true;
    }
    visit(directory.artDetail.root);
    if(d!==path.getAttribute('d'))path.setAttribute('d',d);
  }
  function move(cx,cy,scale,w,h){
    if(viewport&&cx===viewport.cx&&cy===viewport.cy&&scale===viewport.scale&&w===viewport.w&&h===viewport.h)return;
    outlines.move();viewport={cx,cy,scale,w,h};settled=false;
    clearTimeout(timer);
    // Reproject from cache while panning. Start at most two requests once still.
    schedule();
    timer=setTimeout(async()=>{
      if(!alive())return;
      settled=true;remaining=16;
      outlines.load(viewport);
      try{directory??=await artDirectory()}catch{return}
      schedule();
    },110);
  }
  function stop(){
    clearTimeout(timer);cancelAnimationFrame(render);
    outlines.stop();lifetime.abort();cache.clear();viewport=null;
  }
  return {move,stop};
}
