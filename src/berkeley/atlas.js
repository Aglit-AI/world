// Only visible map tiles are requested. Address lookup is explicit, never per keystroke.
const rad=Math.PI/180;
function project(lat,lon){
  const a=Math.max(-85,Math.min(85,lat));
  return [(lon+180)/360,(1-Math.asinh(Math.tan(a*rad))/Math.PI)/2];
}
function coords(x,y){
  return [Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad,((x%1+1)%1)*360-180];
}
let lastRequest=0;
export function atlas(body,close,frame,[px,pz],names,go,home){
  body.innerHTML=`<section class="map atlas">
    <div class="map-view">
      <div class="atlas-tiles"></div><div class="atlas-pins"></div>
      <div class="atlas-nav"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Center on player">◎</button></div>
      <a class="atlas-credit" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
    </div>
    <div class="map-side">
      <form><input type="search" aria-label="Address or place" placeholder="Search worldwide" maxlength="180"><button type="submit" class="btn gold">Search</button></form>
      <button class="btn atlas-home">Return to start</button>
      <div class="atlas-status" role="status"></div>
      <div class="atlas-list scroll"></div>
      <small>Photon · OpenFreeMap · OpenMapTiles · USGS · Mapzen · NWS</small>
    </div>
  </section>`;
  const $=s=>body.querySelector(s),view=$('.map-view'),tiles=$('.atlas-tiles'),pins=$('.atlas-pins'),status=$('.atlas-status'),list=$('.atlas-list'),input=$('input');
  const me=project(...frame.coords(px,pz)),images=new Map();
  const near=names.map(([name,x,z,major])=>({name,major,d:Math.hypot(x-px,z-pz),loc:frame.coords(x,z)})).sort((a,b)=>a.d-b.d);
  const waypoints=[],seen=new Set();
  for(const item of near){
    if(!item.major||seen.has(item.name))continue;
    const [a,b]=item.loc;
    if(waypoints.some(p=>Math.hypot(a-p.loc[0],b-p.loc[1])<.0007))continue;
    seen.add(item.name);waypoints.push(item);
    if(waypoints.length>=45)break;
  }
  if(!waypoints.length)waypoints.push(...near.slice(0,10));
  let cx=me[0],cy=me[1],zoom=16,selected=null,drag,request;
  const size=()=>256*2**zoom;
  const point=(x,y)=>[view.clientWidth/2+(x-cx-Math.round(x-cx))*size(),view.clientHeight/2+(y-cy)*size()];
  function option(item,travel=false){
    const button=document.createElement('button');
    button.textContent=(travel?'Teleport to ':'')+item.name;
    button.className=travel?'btn gold':'atlas-option';
    if(!travel&&Number.isFinite(item.d)){
      const label=document.createElement('small');
      label.textContent=item.d>999?(item.d/1000).toFixed(1)+' km':Math.round(item.d)+' m';
      button.append(label);
    }
    button.onclick=()=>{if(travel){close();go(...item.loc,item.name)}else select(item)};
    return button;
  }
  function select(item){
    selected=item;[cx,cy]=project(...item.loc);zoom=Math.max(16,zoom);
    status.replaceChildren(option(item,true));draw();
  }
  function results(items,title){
    selected=null;status.textContent=title;
    list.replaceChildren(...items.slice(0,30).map(item=>option(item)));list.scrollTop=0;
    draw();
  }
  function draw(){
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const count=2**zoom,ox=cx*size()-w/2,oy=cy*size()-h/2,wanted=new Set();
    for(let i=Math.floor(ox/256);i*256<ox+w;i++)for(let j=Math.max(0,Math.floor(oy/256));j<count&&j*256<oy+h;j++){
      const k=zoom+'/'+i+'/'+j;wanted.add(k);
      let img=images.get(k);
      if(!img){
        img=new Image();img.alt='';img.draggable=false;img.referrerPolicy='origin';
        img.src='https://tile.openstreetmap.org/'+zoom+'/'+((i%count+count)%count)+'/'+j+'.png';
        images.set(k,img);tiles.append(img);
      }
      img.style.transform='translate('+Math.round(i*256-ox)+'px,'+Math.round(j*256-oy)+'px)';
    }
    for(const [k,img] of images)if(!wanted.has(k)){img.remove();images.delete(k)}
    pins.replaceChildren();
    const placed=[];
    function pin(pos,label,kind,item){
      const [x,y]=point(...pos);
      if(x<0||y<0||x>w||y>h||kind==='waypoint'&&placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<36))return;
      placed.push([x,y]);
      const el=document.createElement(item?'button':'span');
      el.className='atlas-pin '+kind;el.title=label;el.setAttribute('aria-label',label);
      el.style.left=x+'px';el.style.top=y+'px';
      if(item)el.onclick=()=>select(item);
      pins.append(el);
    }
    if(selected)pin(project(...selected.loc),selected.name,'chosen',selected);
    pin(me,'You','player');
    for(const item of waypoints)pin(project(...item.loc),item.name,'waypoint',item);
  }
  const nav=body.querySelectorAll('.atlas-nav button');
  function scale(d){zoom=Math.max(2,Math.min(19,zoom+d));draw()}
  nav[0].onclick=()=>scale(1);nav[1].onclick=()=>scale(-1);
  nav[2].onclick=()=>{[cx,cy]=me;zoom=16;results(waypoints,'Nearby waypoints')};
  $('.atlas-home').onclick=()=>{close();home()};
  view.onwheel=e=>{e.preventDefault();e.stopPropagation();scale(e.deltaY<0?1:-1)};
  view.onpointerdown=e=>{
    if(e.target.closest('button,a')||!e.isPrimary)return;
    view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,cx,cy};
  };
  view.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    cx=drag.cx-(e.clientX-drag.x)/size();cy=Math.max(0,Math.min(1,drag.cy-(e.clientY-drag.y)/size()));draw();
  };
  view.onpointercancel=()=>{drag=null};
  view.onpointerup=e=>{
    if(!drag||!e.isPrimary)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      const rect=view.getBoundingClientRect();
      const loc=coords(cx+(e.clientX-rect.left-rect.width/2)/size(),cy+(e.clientY-rect.top-rect.height/2)/size());
      select({loc,name:loc.map(n=>n.toFixed(5)).join(', ')});
    }
    drag=null;
  };
  function local(){
    request?.abort();
    const text=input.value.trim().toLowerCase();
    results(text?near.filter(p=>p.name.toLowerCase().includes(text)):waypoints,text?'Press Search for worldwide results':'Nearby waypoints');
  }
  input.oninput=local;
  input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  $('form').onsubmit=async e=>{
    e.preventDefault();const q=input.value.trim();
    if(!q)return local();
    const loc=q.split(',').map(Number);
    if(loc.length===2&&q.split(',').every(v=>v.trim())&&Math.abs(loc[0])<=85&&Math.abs(loc[1])<=180)return select({loc,name:q});
    if(Date.now()-lastRequest<1200){status.textContent='Please wait a moment before searching again.';return}
    lastRequest=Date.now();request?.abort();request=new AbortController();
    const current=request,timer=setTimeout(()=>current.abort(),12000);
    status.textContent='Looking up address…';
    try{
      const response=await fetch('https://photon.komoot.io/api/?limit=12&q='+encodeURIComponent(q),{signal:current.signal,referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error();
      const data=await response.json();
      if(current.signal.aborted||!view.isConnected)return;
      const hits=data.features.map(f=>{
        const p=f.properties,[lon,lat]=f.geometry.coordinates;
        const name=[...new Set([p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.city,p.state,p.country].filter(Boolean))].join(', ');
        return {name,loc:[lat,lon]};
      }).filter(i=>i.name&&Math.abs(i.loc[0])<=85&&Math.abs(i.loc[1])<=180);
      if(hits.length)results(hits,'Select a destination');
      else status.textContent='No address found. Tap the map to drop a pin.';
    }catch{if(request===current&&input.value.trim()===q)status.textContent='Address search unavailable. Tap the map to drop a pin.'}
    finally{clearTimeout(timer)}
  };
  const observer=new ResizeObserver(()=>{if(view.isConnected)draw();else observer.disconnect()});
  observer.observe(view);local();
}
