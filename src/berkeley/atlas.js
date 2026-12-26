import {fold,landmarks,worldwide,authored} from './search.js';
import {musicPlaces} from '../musicPlaces.js';
import {coveragePanel} from './coverage.js';
import {region as localityRegion} from '../analytics/cities.js';
import {detailedAreas} from './detailedAreas.js';
import {popularAreas,officePlaces,popularSights} from './popularAreas.js';
import {projection,gladeStart} from './projection.js';
import {account} from '../account.js';
import {station,stationMap} from './stationMap.js';

// Search only metadata. A visit pin is not proof of walkable ground.
// Reuse existing pedestrian viewpoints within rounding tolerance (~2 m).
const songPins = musicPlaces.map(({title,place,visit}) => {
  const route = authored.find(r => Math.hypot(r.loc[0]-visit[0], r.loc[1]-visit[1]) < .00002);
  const name = title+' · '+place;
  return {name, loc:visit, songRoute:route, pinOnly:!route, terms:fold(name)};
});
function songMatches(key) {
  if (key.length < 3) return [];
  const words = key.split(' ');
  return songPins.filter(p => words.every(w => p.terms.includes(w)));
}
// Only visible map tiles are requested. Address lookup is explicit, never per keystroke.
// Lead with playable campus entrances. Search, Popular and the camera
// all use the same authored position, even on a cold offline map.
const highlights=['UC Berkeley · Memorial Glade','Stanford · Main Quad','UCLA · Royce Hall','USC · Bovard','UC Davis · Water Tower',
  'New York · Times Square','Stanford · Hoover Tower','Stanford Shopping Center · Garden Walk',...popularSights.slice(0,2).map(p=>p[2]),...officePlaces.map(p=>p[2]),
  ...popularSights.slice(2,7).map(p=>p[2]),'Tokyo','Paris','San Francisco · Golden Gate Park',
  'London','Sydney Opera House','Rio de Janeiro · Corcovado','Great Pyramid of Khufu','Statue of Liberty','Great Wall of China · Mutianyu'];
const destinations=popularAreas.map(([lat,lon,name,category])=>{
  const entrance=authored.find(p=>Math.abs(p.loc[0]-lat)+Math.abs(p.loc[1]-lon)<.0001);
  category ||= /UC Berkeley|Stanford|University|UCLA|UC Davis|USC/.test(name)?'Campuses':'Cities';
  const key=fold(name),rank=highlights.indexOf(name);
  return {...entrance,name,loc:[lat,lon],category,key,rank:rank<0?Infinity:rank};
}).sort((a,b)=>a.rank-b.rank||a.key.localeCompare(b.key));
// Keep a station plan findable even before the local map tiles load.
destinations.splice(1,0,station);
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
function detailLayer(svg){
  const areas=detailedAreas.map(({polygons})=>{
    const rings=polygons.map(ring=>ring.map(([lon,lat])=>project(lat,lon)));
    const points=rings.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
    const path=document.createElementNS(svg.namespaceURI,'path');
    svg.append(path);
    return {rings,path,x:(left+right)/2,y:(top+bottom)/2,rx:(right-left)/2,ry:(bottom-top)/2};
  });
  // All suggested destinations share one noninteractive SVG path under
  // the pins. Project once and drop overlapping circles as the map zooms out.
  const suggestions=popularAreas.map(([lat,lon])=>project(lat,lon));
  const hints=document.createElementNS(svg.namespaceURI,'path');
  svg.append(hints);
  return (cx,cy,scale,w,h)=>{
    const dots=[];
    for(const {rings,path,x,y,rx,ry} of areas){
      const u=w/2+(x-cx-Math.round(x-cx))*scale,v=h/2+(y-cy)*scale;
      const marker=Math.max(rx,ry)*scale<13;
      const dx=marker?19:rx*scale,dy=marker?19:ry*scale;
      if(u+dx<0||u-dx>w||v+dy<0||v-dy>h){
        path.removeAttribute('d');continue;
      }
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
    // At street level only the actual district outlines should remain.
    const radius=Math.min(16,Math.round(7+Math.log2(scale/1024)*1.3));
    let circles='';
    if(scale<256*2**18){
      const gap=radius*2+5;
      const clusters=[];
      for(const [x,y] of suggestions){
        const u=w/2+(x-cx-Math.round(x-cx))*scale,v=h/2+(y-cy)*scale;
        if(u < -radius || u>w+radius || v < -radius || v>h+radius)continue;
        if(dots.some(([a,b])=>(u-a)**2+(v-b)**2<(radius+21)**2))continue;
        if(clusters.some(([a,b])=>(u-a)**2+(v-b)**2<gap*gap))continue;
        clusters.push([u,v]);
        circles+='M'+Math.round(u-radius)+' '+Math.round(v)+'a'+radius+' '+radius+' 0 1 0 '+2*radius+' 0a'+radius+' '+radius+' 0 1 0 '+(-2*radius)+' 0z';
      }
    }
    if(hints.getAttribute('d')!==circles)hints.setAttribute('d',circles);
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
export function atlas(body,close,frame,[px,pz],names,go,readCoverage,preview,previous,camera){
  body.innerHTML=`<section class="map atlas">
    <div class="map-view">
      <div class="atlas-tiles"></div>
      <svg class="atlas-detail" aria-hidden="true" width="100%" height="100%"></svg>
      <div class="atlas-pins"></div>
      <div class="atlas-nav"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Center on player">◎</button></div>
      <button type="button" class="atlas-google" aria-label="Open Google Street View near map center in a new tab">Street View<span>Near map center</span></button>
      <div class="atlas-trip" hidden>
        <div class="atlas-destination" role="status"></div>
        <button class="btn gold atlas-travel" type="button">Travel</button>
        <button class="atlas-cancel" type="button" aria-label="Clear destination">×</button>
      </div>
      <a class="atlas-credit" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
    </div>
    <div class="map-side">
      <form><input type="search" aria-label="Address or place" placeholder="Search worldwide" maxlength="180"><button type="submit" class="btn gold">Search</button></form>
      <div class="atlas-browse" role="group" aria-label="Browse destinations">
        <button type="button" class="atlas-nearby" aria-pressed="true">Nearby</button>
        <button type="button" class="atlas-popular" aria-label="Popular places" aria-pressed="false">Popular</button>
        <button type="button" class="atlas-favorites" aria-pressed="false" ${preview?'hidden':''}>★ Favorites</button>
        <select class="atlas-filter" aria-label="Popular place category" hidden>
          <option value="">All places</option><option>Trails</option><option>Gardens</option>
          <option>Art</option><option>Sights</option><option>Cities</option><option>Campuses</option><option>Offices</option><option>Transit</option><option>Malls</option>
        </select>
        <div class="atlas-pages" hidden>
          <button type="button" aria-label="Previous page">‹</button>
          <span role="status" aria-live="polite" aria-atomic="true"></span>
          <button type="button" aria-label="Next page">›</button>
        </div>
      </div>
      <div class="atlas-status" role="status"></div>
      <div class="atlas-list scroll"></div>
      ${readCoverage&&!preview?'<details class="atlas-coverage"><summary>Map coverage · 180 m around you</summary><div></div></details>':''}
      <small><a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">© Overture Maps Foundation</a> · MLIT PLATEAU (modified) · Photon · <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0) · OpenFreeMap · OpenMapTiles · USGS 3DEP / The National Map · IGN France BD ORTHO · GSI Japan seamless aerial imagery (modified) · Mapzen · Weather adapted from <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · NWS · GTFS via MobilityData · <a href="https://mvgo.org/developers/" target="_blank" rel="noopener">MVgo</a> (<a href="https://opendatacommons.org/licenses/by/1-0/" target="_blank" rel="noopener">ODC-BY</a>) · Aircraft © <a href="https://www.adsb.lol/" target="_blank" rel="noopener">adsb.lol contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>, delayed, landings inferred) · Signal timing simulated</small>
    </div>
  </section>`;
  const $=s=>body.querySelector(s),view=$('.map-view'),tiles=$('.atlas-tiles'),pins=$('.atlas-pins'),status=$('.atlas-status'),list=$('.atlas-list'),input=$('input');
  const coverage=$('.atlas-coverage');
  const stopCoverage=coverage&&coveragePanel(coverage,readCoverage);
  if(preview){
    $('.map-side>small').textContent='Address search by Photon';
    $('.atlas-nav button:last-child').setAttribute('aria-label','Center on starting point');
  }
  const me=project(...frame.coords(px,pz)),images=new Map();
  const drawDetail=detailLayer($('.atlas-detail'));
  // A street can have dozens of labelled segments, and a campus site may
  // be present in both layers. Keep a single nearby result per named place.
  const locations=new Map();
  const near=names.map(([name,x,z,major,type,title,entry])=>({name,major,type,title,tags:type==='artwork'?fold(entry):'',entry:type==='entrance'?entry:null,d:Math.hypot(x-px,z-pz),loc:frame.coords(x,z)})).sort((a,b)=>a.d-b.d).filter(p=>{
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
    button.textContent=item.mall?item.mall.city+' · '+item.name+' · B1':item===station?item.name+' · Floor map':item.name;
    button.className='atlas-option';
    if(Number.isFinite(item.d)){
      const label=document.createElement('small');
      label.textContent=item.d>999?(item.d/1000).toFixed(1)+' km':Math.round(item.d)+' m';
      button.append(label);
    }
    button.onclick=e=>{
      select(item.songRoute || item);
      if(item.pinOnly)return;
      if(!e.detail)(item===station?list.querySelector('[aria-pressed="true"]'):travel)?.focus({preventScroll:true});
    };
    return button;
  }
  // Map controls need a label. Leave unnamed destinations blank for the
  // arrival banner so it can use a real locality or stay silent.
  const pinLabel=item=>item.name||(item.resume?'Last visit':'Dropped pin');
  function select(item){
    cancelSearch();input.blur();
    if(item===station||item.mall)favorites.setAttribute('aria-pressed','false');
    if(item===station){
      selected=null;trip.hidden=true;pages.hidden=filter.hidden=true;
      nearby.setAttribute('aria-pressed','false');popular.setAttribute('aria-pressed','false');
      status.textContent=station.name;
      [cx,cy]=project(...station.loc);zoom=18;
      list.replaceChildren(stationMap(select,local));
      list.scrollTop=0;$('.map-side').scrollTop=0;draw();return;
    }
    if(preview&&item===near[0]){
      const {pos}=preview;
      item={...item,home:!pos,resume:!!pos,yaw:pos?.yaw,name:pos?pos.name:item.name};
    }
    if(item.mall){
      pages.hidden=filter.hidden=true;
      nearby.setAttribute('aria-pressed','false');popular.setAttribute('aria-pressed','false');
      status.textContent=item.name;
      list.replaceChildren(mallPlan(item.mall,local));
      list.scrollTop=0;$('.map-side').scrollTop=0;
    }
    selected=item;[cx,cy]=project(...item.loc);zoom=Math.max(16,zoom);
    if(status.textContent==='Looking up address…'||status.textContent.startsWith('Map pin only'))status.textContent='';
    const label=pinLabel(item);
    if(item.pinOnly){
      trip.hidden=true;
      status.textContent='Map pin only · no verified walking entrance';
      draw();
      return;
    }
    title.textContent=label;title.title=label;
    travel.setAttribute('aria-label','Travel to '+label);
    trip.hidden=false;draw();
  }
  $('.atlas-cancel').onclick=()=>{selected=null;trip.hidden=true;draw()};
  travel.onclick=()=>{
    const item=selected;
    if(!item||item.pinOnly||travel.disabled)return;
    if(preview){preview.launch(travel,item);return}
    close();
    if(item.mall)return go(...item.loc,item.mall.name,true,undefined,undefined,undefined,false,item.mall);
    go(...item.loc,item.view?.favorite?undefined:item.title||item.name,!!item.resume,item.yaw,item.region,item.entry,item.view);
  };
  const resultLimit=30,pageSize=8;
  const nearby=$('.atlas-nearby'),popular=$('.atlas-popular'),pages=$('.atlas-pages');
  const [prev,next]=pages.querySelectorAll('button'),number=pages.querySelector('span');
  const filter=$('.atlas-filter'),favorites=$('.atlas-favorites');
  // Keep private labels out of geocoding, arrival banners and shared world state.
  const favoriteKey='world.favorites.v1.'+locationKey();
  function readViews(){
    const rows=JSON.parse(localStorage.getItem(favoriteKey)||'[]');
    if(!Array.isArray(rows))throw Error('Invalid favorites');
    return rows.filter(p=>typeof p?.name==='string'&&p.name.length<=64&&
      [p.lat,p.lon,p.yaw,p.pitch,p.dist].every(Number.isFinite)&&
      Math.abs(p.lat)<=85&&Math.abs(p.lon)<=180&&Math.abs(p.pitch)<=1.57&&p.dist>=1&&p.dist<=12);
  }
  function showViews(){
    cancelSearch();popularOpen=false;input.value='';
    results([], 'Saved on this browser · outdoor views');
    nearby.setAttribute('aria-pressed','false');
    favorites.setAttribute('aria-pressed','true');
    let rows;
    try{rows=readViews()}catch{status.textContent='Cannot read favorites in this browser.';return}
    const form=document.createElement('form');
    form.className='atlas-save';
    const name=document.createElement('input'),save=document.createElement('button');
    name.maxLength=64;name.placeholder='Name this view';
    name.setAttribute('aria-label','Favorite name');
    name.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
    save.className='btn gold';save.type='submit';save.textContent='Save current view';
    form.append(name,save);list.append(form);
    function write(next,message){
      try{
        if(favoriteKey!=='world.favorites.v1.'+locationKey()||JSON.stringify(readViews())!==JSON.stringify(rows)){
          status.textContent='Favorites changed. Reopen Favorites to refresh.';return;
        }
        localStorage.setItem(favoriteKey,JSON.stringify(next));
      }catch{status.textContent='Could not save. Check browser storage.';return}
      showViews();status.textContent=message;
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const [lat,lon]=frame.coords(px,pz);
      const {yaw,pitch,dist}=camera;
      if(![lat,lon,yaw,pitch,dist].every(Number.isFinite)||Math.abs(lat)>85||Math.abs(lon)>180){
        status.textContent='Move outdoors to save a view.';return;
      }
      const label=name.value.trim()||[lat,lon].map(n=>n.toFixed(5)).join(', ');
      const same=p=>p.name===label&&Math.abs(p.lat-lat)+Math.abs(p.lon-lon)<1e-6;
      const rest=rows.filter(p=>!same(p));
      if(rest.length>=100){status.textContent='Remove a favorite to save another (100 max).';return}
      write([{name:label,lat,lon,yaw,pitch,dist,...viewAngles(camera)},...rest],'Saved · '+label);
    };
    for(const row of rows){
      const line=document.createElement('div'),remove=document.createElement('button');
      line.className='atlas-saved';
      const {name,lat,lon,yaw,pitch,dist,heading,tilt}=row;
      const visit=option({name,loc:[lat,lon],resume:true,yaw,view:{favorite:true,pitch,dist,heading,tilt}});
      remove.type='button';remove.textContent='Remove';
      remove.setAttribute('aria-label','Remove '+name);
      remove.onclick=()=>{
        if(remove.textContent==='Confirm')return write(rows.filter(p=>p!==row),'Favorite removed');
        remove.textContent='Confirm';remove.setAttribute('aria-label','Confirm removal of '+name);
      };
      remove.onblur=()=>{remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+name)};
      line.append(visit,remove);list.append(line);
    }
  }
  favorites.onclick=showViews;
  let popularOpen=true,page=0,collection=destinations,lastPage=Math.ceil(collection.length/pageSize)-1;
  let malls=[],mallPlan;
  // Atlas is imported during startup. Load the optional floor data only
  // after the map opens and keep an in-flight search or selection intact.
  const ready=import('./mallAtlas.js').then(async module=>{
    mallPlan=module.mallPlan;
    malls=await module.mallDestinations();
  }).catch(()=>{});
  ready.then(()=>{
    if(!view.isConnected||selected||list.querySelector('section'))return;
    if(request){
      const matches=nearbyMatches(input.value.trim()).filter(p=>p.mall);
      if(matches.length){
        list.prepend(...matches.map(option));
        status.textContent='World destinations';
      }
      return;
    }
    if(input.value.trim())local();
    else if(popularOpen&&filter.value==='Malls')filter.onchange();
  });
  filter.onchange=()=>{
    collection=filter.value==='Malls'?malls:destinations.filter(p=>!filter.value||p.category===filter.value);
    page=0;lastPage=Math.max(0,Math.ceil(collection.length/pageSize)-1);browse(true);
  };
  function results(items,title,paged=false){
    selected=null;trip.hidden=true;status.textContent=title;
    favorites.setAttribute('aria-pressed','false');
    nearby.setAttribute('aria-pressed',String(!paged&&!input.value.trim()));
    popular.setAttribute('aria-pressed',String(paged));
    filter.hidden=!paged;pages.hidden=!paged;
    if(paged){
      prev.disabled=page===0;next.disabled=page===lastPage;
      number.textContent=(page+1)+' / '+(lastPage+1);
    }
    list.replaceChildren(...items.slice(0,resultLimit).map(item=>option(item)));
    list.scrollTop=0;$('.map-side').scrollTop=0;
    draw();
  }
  function browse(showPopular){
    input.value='';popularOpen=showPopular;local();
  }
  nearby.onclick=()=>browse(false);
  popular.onclick=()=>browse(true);
  function turn(delta){
    const target=page+delta;
    if(target<0||target>lastPage)return;
    page=target;local();
  }
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
  $('.map-side').addEventListener('keydown',e=>{
    if(pages.hidden||e.target===input||!['PageUp','PageDown'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();
    turn(e.key==='PageUp'?-1:1);
    list.querySelector('button')?.focus({preventScroll:true});
  });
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
    if(zoom>=14){
      pin(project(...station.loc),station.name+' · Floor map','waypoint',station);
      const badge=markers.get(station);
      if(badge&&!badge.firstChild){
        badge.style.cssText='border-radius:50%;transform:translate(-50%,-50%);width:28px;height:28px;background:#174e89;color:white;font:bold 15px system-ui;padding:0;left:'+badge.style.left+';top:'+badge.style.top;
        badge.textContent='B';
      }
    }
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
  nav[2].onclick=()=>{[cx,cy]=me;zoom=16;browse(false)};
  // Save the final view direction, including the camera's automatic lift.
  function viewAngles(cam){
    if(!cam)return {};
    const {fx,fy,fz}=cam,flat=Math.hypot(fx,fz);
    return flat>1e-5?{heading:Math.atan2(fx,-fz)/rad,tilt:Math.atan2(fy,flat)/rad}:{};
  }
  // Resolve the visible center only on activation. Google chooses the
  // nearest available panorama, which may be offset from the map pin.
  $('.atlas-google').onclick=()=>{
    const [lat,lon]=coords(cx,cy);
    if(!Number.isFinite(lat)||!Number.isFinite(lon))return;
    const center=encodeURIComponent(lat.toFixed(6)+','+lon.toFixed(6));
    let url='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+center;
    const saved=selected?.view?.favorite&&Math.abs(lat-selected.loc[0])+Math.abs(lon-selected.loc[1])<1e-6;
    let {heading,tilt:pitch}=viewAngles(camera);
    if(saved){
      heading=Number.isFinite(selected.view.heading)?selected.view.heading:180-selected.yaw/rad;
      pitch=Number.isFinite(selected.view.tilt)?selected.view.tilt:-selected.view.pitch/rad;
    }
    if(Number.isFinite(heading))url+='&heading='+((Math.round(heading*100)/100+360)%360);
    if(Number.isFinite(pitch))url+='&pitch='+Math.max(-90,Math.min(90,Math.round(pitch*100)/100));
    window.open(url,'_blank','noopener,noreferrer');
  };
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
    if(e.target.closest('.atlas-nav,.atlas-google,.atlas-trip,a'))return;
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
      if(item.key!==key&&words.every(w=>item.key.includes(w)||item.tags?.includes(w)))matches.push(item);
    }
    const terms=key.replace(/\bnyc\b/g,'new york').split(' ');
    const suggestions=destinations.filter(p=>terms.every(t=>p.key.includes(t))&&
      !featured.some(q=>Math.abs(q.loc[0]-p.loc[0])+Math.abs(q.loc[1]-p.loc[1])<.0005));
    // Keep authored entrances and exact matches before the general suggestions.
    const indoor=malls.filter(p=>terms.every(t=>p.key.includes(t)));
    return [...indoor,...featured,...matches.filter(i=>i.entry||i.key===key),...suggestions,
      ...matches.filter(i=>!i.entry&&i.key!==key),...songMatches(key)];
  }
  function local(){
    cancelSearch();
    const text=input.value.trim();
    if(popularOpen&&!text){
      const start=page*pageSize;
      results(collection.slice(start,start+pageSize),collection.length?'':'No floor maps available.',true);
      return;
    }
    if(preview&&!text){
      const pos=preview.pos;
      results([near[0]],pos?.name?'Last visit':'');
      const hint=document.createElement('p');
      hint.textContent='Search for an address or tap the map to choose where to travel.';
      list.append(hint);
      return;
    }
    const atStation=Math.hypot(...frame.position(...station.loc).map((v,i)=>v-(i?pz:px)))<2200;
    results(text?nearbyMatches(text):atStation?[station,...waypoints]:waypoints,text?'Select a place or search worldwide':'');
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
    request=new AbortController();
    const current=request;
    let nearby=nearbyMatches(q);
    if(nearby.length)results(nearby,'World destinations');
    const timer=setTimeout(()=>current.abort(),12000);
    status.textContent='Looking up address…';
    try{
      const {hits:rows,area}=await worldwide(q,current.signal);
      if(request!==current||current.signal.aborted||!view.isConnected)return;
      nearby=nearbyMatches(q);
      const hits=rows.map(f=>{
        const p=f.properties,[lon,lat]=f.geometry.coordinates;
        const name=[...new Set([p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.city,p.state,p.country].filter(Boolean))].join(', ');
        const region=localityRegion(p);
        return {name,loc:[lat,lon],title:p.name||[p.housenumber,p.street].filter(Boolean).join(' ')||region[0],region:region.length?region:undefined};
      }).filter(i=>i.name&&Math.abs(i.loc[0])<=85&&Math.abs(i.loc[1])<=180);
      if(nearby.length||hits.length){
        const first=nearby.filter(p=>p.mall||p===station||p.view||p.entry||p.key===fold(q)).slice(0,6);
        const rest=nearby.filter(p=>!first.includes(p));
        results([...first,...hits,...rest],area?'Near '+area+' · check the map pin':'Select a destination');
      }
      else status.textContent='No address found. Tap the map to drop a pin.';
    }catch{
      if(request!==current)return;
      nearby=nearbyMatches(q);
      if(nearby.length)results(nearby,'World destinations');
      else status.textContent='Address search unavailable. Tap the map to drop a pin.';
    }
    finally{clearTimeout(timer)}
  };
  const observer=new ResizeObserver(()=>{if(view.isConnected)draw();else {observer.disconnect();request?.abort();stopCoverage?.()}});
  observer.observe(view);local();
  return ()=>{observer.disconnect();cancelSearch();stopCoverage?.()};
}
