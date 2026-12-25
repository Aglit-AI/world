import {fold,landmarks,worldwide} from './search.js';
import {coveragePanel} from './coverage.js';
import {region as localityRegion} from '../analytics/cities.js';
import {detailedAreas} from './detailedAreas.js';
import {projection,gladeStart} from './projection.js';
import {account} from '../account.js';
// Only visible map tiles are requested. Address lookup is explicit, never per keystroke.
const rad=Math.PI/180;
function project(lat,lon){
  const a=Math.max(-85,Math.min(85,lat));
  return [(lon+180)/360,(1-Math.asinh(Math.tan(a*rad))/Math.PI)/2];
}
function coords(x,y){
  return [Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad,((x%1+1)%1)*360-180];
}
// Project once when opening the atlas. The overlay shares the tile redraw
// schedule and stays below the interactive pins, even at regional zoom.
function detailLayer(svg,key){
  const areas=detailedAreas.map(({name,polygons})=>{
    const rings=polygons.map(ring=>ring.map(([lon,lat])=>project(lat,lon)));
    const points=rings.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
    const path=document.createElementNS(svg.namespaceURI,'path');
    svg.append(path);
    return {name,rings,path,x:(left+right)/2,y:(top+bottom)/2,rx:(right-left)/2,ry:(bottom-top)/2};
  });
  return (cx,cy,scale,w,h)=>{
    const dots=[],visible=[];
    for(const {name,rings,path,x,y,rx,ry} of areas){
      const u=w/2+(x-cx-Math.round(x-cx))*scale,v=h/2+(y-cy)*scale;
      const marker=Math.max(rx,ry)*scale<13;
      const dx=marker?19:rx*scale,dy=marker?19:ry*scale;
      if(u+dx<0||u-dx>w||v+dy<0||v-dy>h){
        path.removeAttribute('d');continue;
      }
      visible.push(name);
      if(marker){
        if(dots.some(([a,b])=>Math.hypot(a-u,b-v)<38)){path.removeAttribute('d');continue}
        dots.push([u,v]);
        // Leave a gold rim visible around overlapping player and travel pins.
        path.setAttribute('d','M'+u+' '+v+'m-17 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0z');
      }else{
        path.setAttribute('d',rings.map(ring=>'M'+ring.map(([a,b])=>
          (u+(a-x)*scale)+','+(v+(b-y)*scale)).join(' ')+'Z').join(''));
      }
    }
    key.hidden=!visible.length;
    key.setAttribute('aria-label','AI-crafted detail: '+visible.join(', '));
  };
}
function coordinatePair(text){
  const parts=text.split(',');
  if(parts.length!==2||!parts.every(v=>v.trim()))return;
  const [lat,lon]=parts.map(Number);
  if(Math.abs(lat)<=85&&Math.abs(lon)<=180)return [lat,lon];
}
export const locationKey=()=> 'world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest');
export function savedPosition(visit){
  try{
    let cached;
    try{cached=JSON.parse(localStorage.getItem(locationKey()))}catch{}
    const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p?.lon)&&Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180;
    const pos=valid(visit)&&(!valid(cached)||(Number(visit.at)||0)>=(Number(cached.at)||0))?{...visit}:cached;
    if(valid(pos)){
      // Older visits used the coordinate pair itself as the place name.
      const name=typeof pos.name==='string'?pos.name.trim():'';
      pos.name=coordinatePair(name)?'':name.slice(0,180);
      return pos;
    }
  }catch{} // Browsing with storage disabled.
}
// Opening the map must not create a district, move the player or leave their room.
export function preview(body,launch){
  const frame=projection(),pos=savedPosition();
  const start=pos?frame.position(pos.lat,pos.lon):[gladeStart.x,gladeStart.z];
  const names=pos?[]:[['Starting point',...start,true]];
  if(pos)names.unshift([pos.name||'Last visit',...start,true]);
  return atlas(body,null,frame,start,names,null,null,{launch,pos});
}
export function atlas(body,close,frame,[px,pz],names,go,readCoverage,preview,previous){
  body.innerHTML=`<section class="map atlas">
    <div class="map-view">
      <div class="atlas-tiles"></div>
      <svg class="atlas-detail" aria-hidden="true" width="100%" height="100%"></svg>
      <div class="atlas-pins"></div>
      <span class="atlas-detail-key" role="img" hidden>AI-crafted detail</span>
      <div class="atlas-nav"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Center on player">◎</button></div>
      <div class="atlas-trip" hidden>
        <div class="atlas-destination" role="status"></div>
        <button class="btn gold atlas-travel" type="button">Travel</button>
        <button class="atlas-cancel" type="button" aria-label="Clear destination">×</button>
      </div>
      <a class="atlas-credit" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
    </div>
    <div class="map-side">
      <form><input type="search" aria-label="Address or place" placeholder="Search worldwide" maxlength="180"><button type="submit" class="btn gold">Search</button></form>
      <div class="atlas-status" role="status"></div>
      <div class="atlas-list scroll"></div>
      <details class="atlas-coverage"><summary>Map coverage · 180 m around you</summary><div></div></details>
      <small><a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">© Overture Maps Foundation</a> · MLIT PLATEAU (modified) · Photon · OpenFreeMap · OpenMapTiles · USGS 3DEP / The National Map · IGN France BD ORTHO · GSI Japan seamless aerial imagery (modified) · Mapzen · Weather adapted from <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · NWS · GTFS via MobilityData</small>
    </div>
  </section>`;
  const $=s=>body.querySelector(s),view=$('.map-view'),tiles=$('.atlas-tiles'),pins=$('.atlas-pins'),status=$('.atlas-status'),list=$('.atlas-list'),input=$('input');
  if(preview){
    $('.atlas-coverage').remove();
    $('.map-side>small').textContent='Address search by Photon';
    $('.atlas-nav button:last-child').setAttribute('aria-label','Center on starting point');
  }else coveragePanel($('.atlas-coverage'),readCoverage);
  const me=project(...frame.coords(px,pz)),images=new Map();
  const drawDetail=detailLayer($('.atlas-detail'),$('.atlas-detail-key'));
  // A street can have dozens of labelled segments, and a campus site may
  // be present in both layers. Keep a single nearby result per named place.
  const locations=new Map();
  const near=names.map(([name,x,z,major,type,title,entry])=>({name,major,type,title,entry:type==='entrance'?entry:null,d:Math.hypot(x-px,z-pz),loc:frame.coords(x,z)})).sort((a,b)=>a.d-b.d).filter(p=>{
    const key=p.key=fold(p.name);
    const matches=locations.get(key)||[];
    if(matches.some(q=>Math.hypot(q.loc[0]-p.loc[0],q.loc[1]-p.loc[1])<.0015))return false;
    matches.push(p);locations.set(key,matches);return true;
  });
  const doors=near.filter(p=>p.entry);
  const waypoints=[],seen=new Set();
  for(const item of near){
    if(!item.major||seen.has(item.name))continue;
    const [a,b]=item.loc;
    if(item.type!=='activity'&&waypoints.some(p=>Math.hypot(a-p.loc[0],b-p.loc[1])<.0007))continue;
    seen.add(item.name);waypoints.push(item);
    if(waypoints.length>=45)break;
  }
  if(!waypoints.length)waypoints.push(...near.slice(0,10));
  let cx=me[0],cy=me[1],zoom=16,selected=null,drag,request;
  const size=()=>256*2**zoom;
  const markers=new Map(),positions=new WeakMap();
  const trip=$('.atlas-trip'),travel=$('.atlas-travel'),title=$('.atlas-destination');
  function cancelSearch(){request?.abort();request=null}
  function option(item){
    const button=document.createElement('button');
    button.textContent=item.name;
    button.className='atlas-option';
    if(Number.isFinite(item.d)){
      const label=document.createElement('small');
      label.textContent=item.d>999?(item.d/1000).toFixed(1)+' km':Math.round(item.d)+' m';
      button.append(label);
    }
    button.onclick=()=>select(item);
    return button;
  }
  // Map controls need a label. Leave unnamed destinations blank for the
  // arrival banner so it can use a real locality or stay silent.
  const pinLabel=item=>item.name||(item.resume?'Last visit':'Dropped pin');
  function select(item){
    cancelSearch();input.blur();
    if(preview&&item===near[0]){
      const {pos}=preview;
      item={...item,home:!pos,resume:!!pos,yaw:pos?.yaw,name:pos?pos.name:item.name};
    }
    selected=item;[cx,cy]=project(...item.loc);zoom=Math.max(16,zoom);
    if(status.textContent==='Looking up address…')status.textContent='';
    const label=pinLabel(item);
    title.textContent=label;title.title=label;
    travel.setAttribute('aria-label','Travel to '+label);
    trip.hidden=false;draw();
  }
  $('.atlas-cancel').onclick=()=>{selected=null;trip.hidden=true;draw()};
  travel.onclick=()=>{
    const item=selected;
    if(!item||travel.disabled)return;
    if(preview){preview.launch(travel,item);return}
    close();go(...item.loc,item.title||item.name,!!item.resume,item.yaw,item.region,item.entry,item.view);
  };
  const resultLimit=30;
  function results(items,title){
    selected=null;trip.hidden=true;status.textContent=title;
    list.replaceChildren(...items.slice(0,resultLimit).map(item=>option(item)));list.scrollTop=0;
    draw();
  }
  function draw(){
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    const level=Math.round(zoom),count=2**level,tile=size()/count,ox=cx*size()-w/2,oy=cy*size()-h/2,wanted=new Set();
    for(let i=Math.floor(ox/tile);i*tile<ox+w;i++)for(let j=Math.max(0,Math.floor(oy/tile));j<count&&j*tile<oy+h;j++){
      const k=level+'/'+i+'/'+j;wanted.add(k);
      let img=images.get(k);
      if(!img){
        img=new Image();img.alt='';img.draggable=false;img.referrerPolicy='origin';
        img.src='https://tile.openstreetmap.org/'+level+'/'+((i%count+count)%count)+'/'+j+'.png';
        images.set(k,img);tiles.append(img);
      }
      img.style.width=img.style.height=(tile+.5)+'px';
      img.style.transform='translate('+(i*tile-ox)+'px,'+(j*tile-oy)+'px)';
    }
    for(const [k,img] of images)if(!wanted.has(k)){img.remove();images.delete(k)}
    drawDetail(cx,cy,size(),w,h);
    const placed=[],active=new Set();
    function pin(pos,label,kind,item){
      const x=w/2+(pos[0]-cx-Math.round(pos[0]-cx))*size(),y=h/2+(pos[1]-cy)*size();
      if(x<0||y<0||x>w||y>h||kind==='waypoint'&&placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<44))return;
      placed.push([x,y]);
      const key=kind==='waypoint'?item:kind;
      active.add(key);
      let el=markers.get(key);
      if(!el){
        el=document.createElement(item?'button':'span');
        el.className='atlas-pin '+kind;
        if(item)el.onclick=()=>{if(kind!=='chosen')select(item)};
        markers.set(key,el);pins.append(el);
      }
      if(el.title!==label){el.title=label;el.setAttribute('aria-label',label)}
      el.style.left=x+'px';el.style.top=y+'px';
    }
    if(selected)pin(project(...selected.loc),pinLabel(selected),'chosen',selected);
    if(!preview)pin(me,'You','player');
    if(zoom>=18)for(const item of doors){
      if(!positions.has(item))positions.set(item,project(...item.loc));
      pin(positions.get(item),item.name,'waypoint',item);
      markers.get(item)?.classList.add('entrance');
    }
    for(const item of waypoints){
      if(!positions.has(item))positions.set(item,project(...item.loc));
      pin(positions.get(item),item.name,'waypoint',item);
    }
    for(const [key,el] of markers)if(!active.has(key)){el.remove();markers.delete(key)}
  }
  const nav=body.querySelectorAll('.atlas-nav button');
  let queued=false;
  function redraw(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(view.isConnected)draw()})}}
  function scale(d,x=0,y=0){
    const before=size();
    zoom=Math.max(2,Math.min(19,zoom+d));
    cx+=x*(1/before-1/size());cy=Math.max(0,Math.min(1,cy+y*(1/before-1/size())));
    redraw();
  }
  function relative(e){
    const r=view.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2];
  }
  nav[0].onclick=()=>scale(1);nav[1].onclick=()=>scale(-1);
  nav[2].onclick=()=>{[cx,cy]=me;zoom=16;input.value='';local()};
  view.onwheel=e=>{
    e.preventDefault();e.stopPropagation();
    const pixels=e.deltaY*(e.deltaMode?16:1);
    scale(Math.max(-1,Math.min(1,-pixels/(e.ctrlKey?55:300))),...relative(e));
  };
  const pointers=new Map();
  let pinch=null;
  function pair(){
    const [[x,y],[u,v]]=pointers.values();
    return {x:(x+u)/2,y:(y+v)/2,d:Math.max(1,Math.hypot(u-x,v-y))};
  }
  view.onpointerdown=e=>{
    if(e.target.closest('.atlas-nav,.atlas-trip,a'))return;
    view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,relative(e));
    if(pointers.size===2){pinch=pair();drag=null;return}
    drag={x:e.clientX,y:e.clientY,cx,cy,pin:e.target.closest('button.atlas-pin')};
  };
  view.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,relative(e));
    if(pinch&&pointers.size===2){
      const next=pair();cx-=(next.x-pinch.x)/size();cy-=(next.y-pinch.y)/size();
      scale(Math.log2(next.d/pinch.d),next.x,next.y);pinch=next;return;
    }
    if(!drag)return;
    cx=drag.cx-(e.clientX-drag.x)/size();cy=Math.max(0,Math.min(1,drag.cy-(e.clientY-drag.y)/size()));redraw();
  };
  view.onpointercancel=e=>{pointers.delete(e.pointerId);drag=pinch=null};
  view.onpointerup=e=>{
    pointers.delete(e.pointerId);
    if(pinch){pinch=drag=null;return}
    if(!drag||!e.isPrimary)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
      if(drag.pin){const pin=drag.pin;drag=null;pin.click();return}
      const rect=view.getBoundingClientRect();
      const loc=coords(cx+(e.clientX-rect.left-rect.width/2)/size(),cy+(e.clientY-rect.top-rect.height/2)/size());
      select({loc});
    }
    drag=null;
  };
  // Keep nearby club and place names visible when Search adds worldwide
  // results. A full name wins over a substring, then distance breaks ties.
  function nearbyMatches(query){
    const key=fold(query);
    if(!key)return [];
    const featured=landmarks(key),matches=[...(locations.get(key)||[])];
    const words=key.split(' ');
    for(const item of near){
      if(matches.length>=resultLimit)break;
      if(item.key!==key&&words.every(w=>item.key.includes(w)))matches.push(item);
    }
    // A modeled entrance is a better arrival than the centroid of a large building.
    return [...featured,...matches.filter(i=>i.entry),...matches.filter(i=>!i.entry)];
  }
  function local(){
    cancelSearch();
    const text=input.value.trim();
    if(preview&&!text){
      const pos=preview.pos;
      results([near[0]],pos?.name?'Last visit':'');
      const hint=document.createElement('p');
      hint.textContent='Search for an address or tap the map to choose where to travel.';
      list.append(hint);
      return;
    }
    results(text?nearbyMatches(text):waypoints,text?'Select a place or search worldwide':'Nearby waypoints');
    if(!text&&previous){
      const {lat,lon,yaw,name}=previous;
      const entry=option({loc:[lat,lon],name,resume:true,yaw});
      entry.textContent=name?'Last visit · '+name:'Last visit';
      list.prepend(entry);
    }
  }
  input.oninput=local;
  input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  $('form').onsubmit=async e=>{
    e.preventDefault();const q=input.value.trim();
    if(!q)return local();
    input.blur();cancelSearch();trip.hidden=true;selected=null;draw();
    const loc=coordinatePair(q);
    if(loc){input.value='';local();return select({loc})}
    const nearby=nearbyMatches(q);
    if(nearby.length)results(nearby,'World destinations');
    request=new AbortController();
    const current=request,timer=setTimeout(()=>current.abort(),12000);
    status.textContent='Looking up address…';
    try{
      const {hits:rows,area}=await worldwide(q,current.signal);
      if(current.signal.aborted||!view.isConnected)return;
      const hits=rows.map(f=>{
        const p=f.properties,[lon,lat]=f.geometry.coordinates;
        const name=[...new Set([p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.city,p.state,p.country].filter(Boolean))].join(', ');
        const region=localityRegion(p);
        return {name,loc:[lat,lon],title:p.name||[p.housenumber,p.street].filter(Boolean).join(' ')||region[0],region:region.length?region:undefined};
      }).filter(i=>i.name&&Math.abs(i.loc[0])<=85&&Math.abs(i.loc[1])<=180);
      if(nearby.length||hits.length){
        const first=nearby.filter(p=>p.view||p.entry||p.key===fold(q)).slice(0,6);
        const rest=nearby.filter(p=>!first.includes(p));
        results([...first,...hits,...rest],area?'Near '+area+' · check the map pin':'Select a destination');
      }
      else status.textContent='No address found. Tap the map to drop a pin.';
    }catch{if(nearby.length&&request===current)results(nearby,'World destinations');else if(request===current&&input.value.trim()===q)status.textContent='Address search unavailable. Tap the map to drop a pin.'}
    finally{clearTimeout(timer)}
  };
  const observer=new ResizeObserver(()=>{if(view.isConnected)draw();else {observer.disconnect();request?.abort()}});
  observer.observe(view);local();
  return ()=>{observer.disconnect();cancelSearch()};
}
