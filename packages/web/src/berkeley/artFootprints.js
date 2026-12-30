// Metric contours for Tier 1 artwork. Same data for M and the rotating HUD.
// Only the visible spatial branches are read. Geometry stays out of gameplay
// modules and the search index, even on a map with millions of installations.
import {N} from '../worlds/earth/geography/projection.js';
import {outdoorArt} from './outdoorArt.js';
const pyramids=Object.entries(outdoorArt).filter(([,w])=>w.model==='pyramid'&&w.center&&w.width);
const unit=2**31,cache=new Map(),waiting=new Map(),queue=[];
let active=0;
function pump(){
  while(active<3&&queue.length){
    const {key,done}=queue.shift();
    active++;
    const url=new URL('../../assets/art-index/outlines/'+key+'.json',import.meta.url);
    fetch(url,{signal:AbortSignal.timeout(5000),cache:key==='index'?'no-cache':'default'})
      .then(res=>res.ok?res.json():null).catch(()=>null).then(data=>{
        if(data){
          cache.set(key,data);
          if(cache.size>48)cache.delete(cache.keys().next().value);
        }
        waiting.delete(key);active--;done(data);pump();
      });
  }
}
function get(key){
  if(cache.has(key)){
    const data=cache.get(key);
    cache.delete(key);cache.set(key,data);return data;
  }
  if(waiting.has(key))return waiting.get(key);
  if(queue.length>=12)return null;
  const result=new Promise(done=>queue.push({key,done}));
  waiting.set(key,result);pump();return result;
}
async function nearby(cx,cy,rx,ry,stale){
  const matches=([l,t,r,b])=>{
    const dx=(l+r)/(2*unit)-cx;
    return Math.abs(dx-Math.round(dx))<=rx+(r-l)/(2*unit)&&
      Math.abs((b+t)/(2*unit)-cy)<=ry+(b-t)/(2*unit);
  };
  const items=[];
  let remaining=28,incomplete=false;
  async function visit(key){
    if(stale()||remaining--<=0||items.length>=320)return;
    const page=await get(key);
    if(!page){incomplete=true;return}
    if(stale())return;
    if(page.rows){
      for(const row of page.rows)if(matches(row[0]))items.push(row);
    }else{
      // Limit fan-out at dense sites. Old viewports stop after in-flight reads.
      for(const [bounds,next] of page.children)if(matches(bounds))await visit(next);
    }
  }
  await visit('index');
  return {items,incomplete};
}
const metres=lat=>40075016.686*Math.cos(lat*Math.PI/180);
export function atlasOutlines(path,refresh){
  const overlay=document.createElementNS(path.namespaceURI,'g');
  overlay.setAttribute('data-art-outlines','1');
  overlay.style.pointerEvents='none';
  path.before(overlay);
  const shapes=new Map(),visible=new Set(),large=new Set();
  let items=[],sequence=0;
  function move(){sequence++}
  async function load({cx,cy,scale,w,h}){
    if(scale<256*2**14)return;
    const seq=sequence,stale=()=>seq!==sequence||!path.isConnected;
    const result=await nearby(cx,cy,(w/2+60)/scale,(h/2+60)/scale,stale);
    if(stale())return;
    items=result.items;refresh();
  }
  function paint({cx,cy,scale,w,h}){
    visible.clear();large.clear();
    // The three solid monuments own their footprints even when artwork
    // index tiles are still loading. Pins retain their visitor approaches.
    if(scale>=256*2**14)for(const [id,{center:[lat,lon],width}] of pyramids){
      const x=(lon+180)/360-cx,y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2-cy;
      const u=w/2+(x-Math.round(x))*scale,v=h/2+y*scale,r=width*scale/metres(lat)/2;
      if(u+r<0||v+r<0||u-r>w||v-r>h)continue;
      let shape=shapes.get(id);
      if(!shape){
        shape=document.createElementNS(path.namespaceURI,'path');
        shape.setAttribute('data-art-id',id);
        shape.style.cssText='fill:#916467;fill-opacity:.72;stroke:#563f49;stroke-width:1.25;stroke-opacity:.85;vector-effect:non-scaling-stroke;pointer-events:none';
        shape.setAttribute('d','M-1 -1H1V1H-1Z');
        shapes.set(id,shape);overlay.append(shape);
      }
      shape.setAttribute('transform','translate('+u+' '+v+') scale('+r+')');
      visible.add(id);large.add(id);
    }
    if(scale>=256*2**14)for(const [[l,t,r,b],id,lat,lon,rings] of items){
      if(outdoorArt[id]?.model==='pyramid')continue;
      // At campusLayer zoom the survey already owns this building.
      // Suppress its duplicate art dot along with the duplicate contour.
      if(id==='berkeley-campanile'&&scale>=256*2**16){large.add(id);continue}
      const dx=(l+r)/(2*unit)-cx;
      if(Math.abs(dx-Math.round(dx))*scale>(w+(r-l)*scale/unit)/2+3||
         Math.abs((b+t)/(2*unit)-cy)*scale>(h+(b-t)*scale/unit)/2+3)continue;
      let shape=shapes.get(id);
      if(!shape){
        shape=document.createElementNS(path.namespaceURI,'path');
        shape.setAttribute('data-art-id',id);
        shape.style.cssText=id==='berkeley-campanile'
          ?'fill:#916467;fill-opacity:.72;stroke:#563f49;stroke-width:1.25;stroke-opacity:.85;fill-rule:evenodd;vector-effect:non-scaling-stroke;pointer-events:none'
          :'fill:#74988c;fill-opacity:.42;stroke:#31594f;stroke-width:1.25;stroke-opacity:.95;fill-rule:evenodd;vector-effect:non-scaling-stroke;stroke-linejoin:round;pointer-events:none';
        shape.setAttribute('d',rings.map(r=>'M'+r.join(' ')+'Z').join(''));
        shapes.set(id,shape);overlay.append(shape);
      }
      const x=(lon+180)/360-cx,y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2-cy;
      shape.setAttribute('transform','translate('+(w/2+(x-Math.round(x))*scale)+' '+(h/2+y*scale)+') scale('+(scale/metres(lat)/1000)+')');
      visible.add(id);
      // Keep the discovery ring for tiny plaques until their silhouette
      // can stand alone. Never inflate the footprint to marker size.
      if(Math.max(r-l,b-t)*scale/unit>=5)large.add(id);
    }
    for(const [id,shape] of shapes)if(!visible.has(id)){shape.remove();shapes.delete(id)}
    return large;
  }
  function stop(){move();items=[];shapes.clear();overlay.remove()}
  return {move,paint,load,stop};
}

export function miniOutlines(frame){
  let anchor,paths=[],retry=0;
  return (ctx,x,z,radius,ppm)=>{
    if(!anchor||anchor.ox!==frame.ox||anchor.oz!==frame.oz||anchor.span!==frame.span||
       radius!==anchor.radius||Math.hypot(x-anchor.x,z-anchor.z)>56||retry&&performance.now()>retry){
      const {ox,oz,span}=frame;
      const view=anchor={ox,oz,span,x,z,radius};
      retry=0;paths=[];
      const range=(radius+72)/(span*N);
      const stale=()=>anchor!==view||ox!==frame.ox||oz!==frame.oz||span!==frame.span;
      nearby((ox+x/span)/N,(oz+z/span)/N,range,range,stale).then(({items,incomplete})=>{
        if(stale())return;
        if(incomplete)retry=performance.now()+15000;
        for(const [,id,lat,lon,rings] of items){
          if(outdoorArt[id]?.model==='pyramid')continue; // drawn with buildings in real.js
          if(frame.home&&id==='berkeley-campanile')continue; // mapHalls already paints the survey
          const [a,b]=frame.position(lat,lon),p=new Path2D();
          for(const ring of rings){
            p.moveTo(a+ring[0]/1000,b+ring[1]/1000);
            for(let i=2;i<ring.length;i+=2)p.lineTo(a+ring[i]/1000,b+ring[i+1]/1000);
            p.closePath();
          }
          paths.push(p);
        }
      });
    }
    if(!paths.length)return;
    ctx.save();ctx.lineJoin='round';ctx.lineWidth=1.2/ppm;
    ctx.fillStyle='#d9b47d';ctx.strokeStyle='#573e2c';
    for(const path of paths){ctx.fill(path,'evenodd');ctx.stroke(path)}
    ctx.restore();
  };
}
