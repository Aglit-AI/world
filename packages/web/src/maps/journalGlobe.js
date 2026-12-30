// Natural Earth 1:110m land, public domain. Coastline rings rounded to .01°.
// Use an equirectangular map so both observation grids remain rectangular.
// Survey centres and records stay approximate, never individual animal pins.
import {t,number,locale} from '../i18n.js';
import {readPage} from '../journal/speciesReader.js';
import {mapNav} from './mapControls.js';

if(typeof document!=='undefined'&&!document.querySelector('link[data-journal-globe]')){
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.dataset.journalGlobe='';
  sheet.href=new URL('./journalGlobe.css',import.meta.url).href;
  document.head.append(sheet);
}

import {worldHeat} from './locationHeat.js';
export function coordinates({lat,lon}){
  const deg=n=>number(n,{maximumFractionDigits:2})+'°';
  return deg(lat)+', '+deg(lon);
}
export function gridPoint(code,columns){
  const step=360/columns;
  return {code,lat:(Math.floor(code/columns)+.5)*step-90,lon:(code%columns+.5)*step-180};
}
let coast,regions;
const countries=globalThis.Intl?.DisplayNames&&new Intl.DisplayNames([locale],{type:'region'});
export function areaName(p,columns){
  if(p.name&&p.code==null)return p.name;
  const code=regions?.[columns]?.slice(p.code*2,p.code*2+2).trim();
  const country=code&&countries?.of(code);
  return [p.name,country,coordinates(p)].filter(Boolean).join(' · ');
}
export async function land(signal){
  if(coast)return coast;
  const data=await readPage('journal-land.bin',signal);
  const path=new Path2D();
  for(const ring of data.coast||data){
    for(let i=0;i<ring.length;i++){
      const [lon,lat]=ring[i];
      if(i)path.lineTo(lon,-lat);
      else path.moveTo(lon,-lat);
    }
    path.closePath();
  }
  regions={'256':data[256],'360':data[360]};
  return coast=path;
}

// Keep Back/Close in the menu frame. Expansion gives the map the entire body.
export function expandControl(nav,signal){
  const panel=nav.closest('.menu-panel');
  if(!panel)return;
  const button=document.createElement('button');
  button.type='button';button.className='geo-expand';
  function expand(on){
    panel.classList.toggle('geo-expanded',on);
    button.title=on?t('geo.collapse','Show details'):t('geo.expand','Expand map');
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(on));
    button.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+
      (on?'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4':'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5')+'"/></svg>';
  }
  button.onclick=()=>expand(!panel.classList.contains('geo-expanded'));
  expand(false);nav.append(button);
  signal.addEventListener('abort',()=>{panel.classList.remove('geo-expanded');button.remove()},{once:true});
  return ()=>expand(false);
}

// The source heat raster is independent of panning and display pixel ratio.
const clamp=(n,limit)=>Math.max(-limit,Math.min(limit,n));
export async function globe(host,signal,{counts,columns,overview=false,spots=[],camera={},active,describe,pick,title}){
  const shape=await land(signal);
  signal.throwIfAborted();
  const surveys=spots.filter(p=>p.circle),cells=spots.filter(p=>!p.circle);
  let pixels,closeView;
  const box=document.createElement('div'),canvas=document.createElement('canvas'),hint=document.createElement('span');
  box.className='journal-globe';
  canvas.tabIndex=0;canvas.setAttribute('role','application');
  canvas.setAttribute('aria-label',title);
  canvas.setAttribute('aria-description',t('geo.keys','Use arrow keys to explore areas, Enter to choose, and + or − to zoom.'));
  hint.className='globe-label';hint.hidden=true;
  hint.setAttribute('role','status');
  box.append(canvas,hint);
  box.insertAdjacentHTML('beforeend',mapNav());
  const [plus,minus,reset]=box.querySelectorAll('button');
  reset.title=t('geo.reset','Show the whole world');
  reset.setAttribute('aria-label',reset.title);
  const ctx=canvas.getContext('2d');
  let x=camera.x||0,y=camera.y||0,zoom=camera.zoom||1,unit=1,w=0,h=0,frame,hover;
  const screen=p=>[w/2+(p.lon-x)*unit,h/2-(p.lat-y)*unit];
  function draw(){
    frame=0;
    w=box.clientWidth;h=box.clientHeight;
    if(!w||!h)return;
    unit=Math.min(w/368,h/184)*zoom;
    x=clamp(x,Math.max(0,184-w/(2*unit)));
    y=clamp(y,Math.max(0,92-h/(2*unit)));
    Object.assign(camera,{x,y,zoom});
    const dpr=Math.min(devicePixelRatio||1,2),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2-x*unit,h/2+y*unit);ctx.scale(unit,unit);
    ctx.fillStyle='#faf4dd';ctx.fill(shape,'evenodd');
    ctx.strokeStyle='#90ac9f';ctx.lineWidth=.7/unit;ctx.stroke(shape);
    const increment=zoom<3?30:zoom<10?10:5;
    ctx.beginPath();
    for(let v=-180;v<=180;v+=increment){ctx.moveTo(v,-90);ctx.lineTo(v,90)}
    for(let v=-90;v<=90;v+=increment){ctx.moveTo(-180,v);ctx.lineTo(180,v)}
    ctx.strokeStyle='#547a8c30';ctx.stroke();
    if(!pixels||closeView!==(zoom>4)){
      closeView=zoom>4;
      pixels=worldHeat(counts,columns,spots,overview,zoom);
    }
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(pixels,-180,-90,360,180);
    ctx.restore();
    for(const p of [active,hover]){
      if(!p)continue;
      const [px,py]=screen(p);
      ctx.beginPath();
      for(const dx of [-1,1])for(const dy of [-1,1]){
        ctx.moveTo(px+dx*5,py+dy*10);
        ctx.lineTo(px+dx*10,py+dy*10);
        ctx.lineTo(px+dx*10,py+dy*5);
      }
      ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#17374e';ctx.lineWidth=2;ctx.stroke();
    }
    hint.hidden=!hover;
    if(hover){
      const [px,py]=screen(hover),s=describe(hover);
      if(hint.textContent!==s)hint.textContent=s;
      hint.style.left=Math.min(w-hint.offsetWidth-5,Math.max(5,px-hint.offsetWidth/2))+'px';
      hint.style.top=(py>hint.offsetHeight+18?py-hint.offsetHeight-14:py+14)+'px';
    }
    plus.disabled=zoom>=32;minus.disabled=zoom<=1;
  }
  function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
  function scale(factor,u=0,v=0){
    const next=Math.max(1,Math.min(32,zoom*factor));
    const shift=(1-zoom/next)/unit;
    x+=u*shift;y-=v*shift;zoom=next;hover=null;redraw();
  }
  plus.onclick=()=>{
    if(active){
      const [u,v]=screen(active);
      if(u>=0&&u<=w&&v>=0&&v<=h){x=active.lon;y=active.lat}
    }
    scale(1.65);
  };
  minus.onclick=()=>scale(1/1.65);
  reset.onclick=()=>{x=y=0;zoom=1;hover=null;redraw()};
  function nearest(lon,lat,touch){
    let found,dist=((touch?12:8)/unit)**2;
    function consider(p){
      const d=(p.lon-lon)**2+(p.lat-lat)**2;
      if(d<=dist){found=p;dist=d}
    }
    for(const p of surveys)consider(p);
    if(found)return found;
    const radius=(touch?10:4)/unit;
    dist=radius**2;
    for(const p of cells){
      const half=Math.max((p.count?3:2)/unit,(p.step||1)/2);
      if(Math.max(Math.abs(p.lon-lon),Math.abs(p.lat-lat))<=half){
        if(!found)dist=Infinity;
        consider(p);
      }
    }
    if(found)return found;
    if(counts){
      const step=360/columns,a=Math.floor((lon+180)/step),b=Math.floor((lat+90)/step);
      const index=b*columns+a;
      if(a>=0&&a<columns&&counts[index])return {...gridPoint(index,columns),count:counts[index]};
      const r=Math.ceil(radius/step);
      for(let j=Math.max(0,b-r);j<=Math.min(columns/2-1,b+r);j++){
        for(let i=Math.max(0,a-r);i<=Math.min(columns-1,a+r);i++){
          const code=j*columns+i;
          if(counts[code])consider({...gridPoint(code,columns),count:counts[code]});
        }
      }
    }
    return found;
  }
  const local=e=>{
    const rect=canvas.getBoundingClientRect();
    return [e.clientX-rect.left-w/2,e.clientY-rect.top-h/2];
  };
  function target(e){
    const [u,v]=local(e);
    const lon=x+u/unit,lat=y-v/unit;
    return nearest(lon,lat,e.pointerType==='touch')||
      (Math.abs(lat)<=85&&Math.abs(lon)<=180?{point:true,lat,lon}:null);
  }
  function select(p){
    if(!p)return;
    collapse?.();active=p;hover=null;redraw();pick(p);
  }
  const pointers=new Map();
  let drag;
  function pair(){
    const [[a,b],[c,d]]=pointers.values();
    return [(a+c)/2,(b+d)/2,Math.max(1,Math.hypot(a-c,b-d))];
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,local(e));
    drag=pointers.size===1?{x,y,point:local(e),tap:true}:null;
    hover=null;redraw();
  };
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId)){
      if(e.pointerType==='mouse'){hover=target(e);redraw()}
      return;
    }
    const [u,v]=local(e),prev=pointers.size===2&&pair();
    pointers.set(e.pointerId,[u,v]);
    if(prev){
      const [a,b,d]=pair();
      x-=(a-prev[0])/unit;y+=(b-prev[1])/unit;
      scale(d/prev[2],a,b);
    }else if(drag){
      const dx=u-drag.point[0],dy=v-drag.point[1];
      if(Math.hypot(dx,dy)>5)drag.tap=false;
      if(!drag.tap){x=drag.x-dx/unit;y=drag.y+dy/unit;redraw()}
    }
  };
  canvas.onpointerup=e=>{
    if(pointers.delete(e.pointerId)&&drag?.tap)select(target(e));
    drag=null;
  };
  canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=null};
  canvas.onpointerleave=()=>{hover=null;redraw()};
  canvas.onwheel=e=>{
    e.preventDefault();
    scale(Math.exp(clamp(-e.deltaY*(e.deltaMode?16:1)/(e.ctrlKey?80:380),.6)),...local(e));
  };
  canvas.onkeydown=e=>{
    const direction={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(direction){
      const base=hover||active||{lon:x,lat:y},[dx,dy]=direction;
      let score=Infinity,next;
      function visit(p){
        const u=p.lon-base.lon,v=p.lat-base.lat,along=u*dx+v*dy;
        if(along<.001)return;
        const cost=along+Math.abs(u*dy-v*dx)*3;
        if(cost<score){score=cost;next=p}
      }
      for(const p of spots)visit(p);
      counts?.forEach((n,i)=>{if(n)visit({...gridPoint(i,columns),count:n})});
      if(next){
        hover=next;
        const [a,b]=screen(next);
        if(a<22||a>w-22||b<22||b>h-22){x=next.lon;y=next.lat}
        redraw();
      }
    }else if(e.key==='Enter'||e.key===' ')select(hover||active);
    else if(e.key==='+'||e.key==='=')plus.click();
    else if(e.key==='-')scale(1/1.65);
    else return;
    e.stopPropagation();e.preventDefault();
  };
  // The same overview can sit over the Maps camera. Never send a second
  // gesture or create a pin on the underlying regional map.
  for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel'])
    box.addEventListener(type,e=>e.stopPropagation());
  const observer=new ResizeObserver(redraw);
  signal.addEventListener('abort',()=>{
    observer.disconnect();cancelAnimationFrame(frame);box.remove();
  },{once:true});
  host.append(box);
  const collapse=expandControl(box.querySelector('.atlas-nav'),signal);
  observer.observe(box);draw();
  return {focus:()=>canvas.focus({preventScroll:true})};
}
