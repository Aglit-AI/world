import {taipeiAccess} from './taipeiAccess.js';
import {yaechikaGuide} from './yaechikaGuide.js';
import {mallCorridor} from './mallCorridor.js';
import {t} from '../i18n.js';
import {directoryDestination} from './mallDirectoryPlan.js';
export {directoryPlan} from './mallDirectoryPlan.js';
import {fold} from './search.js';

// Only requested by an open atlas. Missing city data leaves the others usable.
export async function mallDestinations(){
  const modules=await Promise.allSettled([
    import('./mallTokyo.js').then(m=>m.mallTokyo),
    import('./mallTaipei.js').then(m=>m.mallTaipei),
    import('./mallSeoul.js').then(m=>m.mallSeoul),
    import('./visits/q6074378_2833_6564.js').then(({spectrum})=>({...directoryDestination(spectrum),yaw:spectrum.yaw})),
    import('../worlds/earth/regions/us/stanford/stanfordWalkMap.js').then(m=>directoryDestination(m.walk)),
    import('./mallDirectories.js').then(m=>m.directories.map(directoryDestination))
  ]);
  const items=modules.pop().value||[];
  const garden=modules.pop().value;
  const spectrum=modules.pop().value;
  if(spectrum)items.push(spectrum);
  if(garden)items.unshift(garden);
  for(const {value:mall} of modules){
    const entry=mall?.entrances?.[0];
    if(!Number.isFinite(entry?.lat)||!Number.isFinite(entry.lon)||!mall.paths?.length)continue;
    const name=mall.name;
    const key=fold([name,mall.city,...(mall.aliases||[]),...mall.shops.map(s=>s.name),'underground mall shopping malls'].join(' '));
    items.push({name,key,category:'Malls',loc:[entry.lat,entry.lon],resume:true,view:false,mall});
  }
  return items;
}

export function mallPlan(mall,back){
  const box=document.createElement('section');
  box.style.cssText='font:14px/1.4 system-ui;color:var(--ink);padding:4px';
  box.innerHTML=`
    <strong></strong>
    <svg viewBox="0 0 300 160" role="img" style="display:block;width:100%;max-height:220px;background:#f6f2e5;margin:6px 0">
      <g stroke="#24557c" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="none"></g>
    </svg>
    <div class="mall-key"></div><p></p>
    <a target="_blank" rel="noopener noreferrer">Map source ↗</a>
    <button type="button" class="atlas-option">Back to results</button>`;
  const first=mall.entrances[0],svg=box.querySelector('svg');
  box.querySelector('strong').textContent=mall.city+' · B1 · '+first.name;
  svg.setAttribute('aria-label',mall.name+' underground paths, north up');
  const paths=mall.paths.filter(p=>p.level===-1);
  if(mall.storefront)svg.querySelector('g').setAttribute('stroke-width','1.6');
  const shops=mall.shops.filter(p=>p.level===-1);
  const {project:local,spawn,paths:segments}=mallCorridor(mall);
  const xy=(lat,lon)=>{
    const {x,z}=local(lat,lon);
    return [x,z];
  };
  const lines=paths.map(p=>p.points.map(([lat,lon])=>xy(lat,lon)));
  const street=mall.id==='goto-mall'&&!!mall.access;
  const start=street?first:{name:t('mall.b1Start','B1 walk start')};
  const places=[...shops,...mall.entrances];
  if(!street)places.push(start);
  const startIndex=places.indexOf(start);
  const dots=places.map(p=>!street&&p===start?[spawn.x,spawn.z]:xy(p.lat,p.lon));
  const points=lines.flat().concat(dots);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const scale=Math.min(276/w,136/h);
  const left=150-(Math.min(...xs)+w/2)*scale,top=80-(Math.min(...ys)+h/2)*scale;
  const project=([x,y])=>[left+x*scale,top+y*scale];
  for(const line of lines){
    const path=document.createElementNS(svg.namespaceURI,'polyline');
    path.setAttribute('points',line.map(project).join(' '));
    svg.querySelector('g').append(path);
  }
  const picker=document.createElement('select');
  const label=place=>place.accessPlan?place.name+' · '+place.accessPlan.destination:place.guideNumber?t('mall.foodNumber','{name} · Dining {number}',{name:place.name,number:place.guideNumber}):place.name;
  picker.className='atlas-filter';picker.style.cssText='width:100%;min-height:44px';
  picker.setAttribute('aria-label',street?t('mall.gatePicker','Street entrance and B1 shops'):t('mall.b1Picker','B1 start and map landmarks'));
  const detail=document.createElement('div');
  detail.setAttribute('aria-live','polite');
  detail.style.fontWeight='600';
  svg.after(detail);
  svg.before(picker);
  const ring=document.createElementNS(svg.namespaceURI,'circle');
  ring.setAttribute('fill','none');ring.setAttribute('stroke','#be3022');
  ring.setAttribute('r','6');ring.setAttribute('stroke-width','2');
  ring.setAttribute('pointer-events','none');
  const access=mall.id==='taipei-city-mall'&&mall.entrances.some(e=>e.accessPlan)
    ?taipeiAccess(mall.entrances,local,e=>focusPoint(places.indexOf(e))):null;
  function focusPoint(i){
    if(access&&places[i].accessPlan){
      access.show(places[i]);
      access.root.open=true;
    }else if(access)access.root.open=false;
    const [x,y]=project(dots[i]);
    picker.selectedIndex=i;
    ring.setAttribute('cx',x);ring.setAttribute('cy',y);
    const distance=Math.round(Math.hypot(dots[i][0]-dots[startIndex][0],dots[i][1]-dots[startIndex][1]));
    detail.textContent=i===startIndex?
      (street?t('mall.gateHeading','Street entrance 8-1 · Heading {bearing}°',
        {bearing:Math.round(180-spawn.yaw*180/Math.PI+360)%360}):
        t('mall.startFacing','B1 start · Heading {bearing}°',
          {bearing:Math.round(180-spawn.yaw*180/Math.PI+360)%360})):
      t('mall.fromStart','{name} · {distance} m from start in plan view',{name:label(places[i]),distance});
    svg.setAttribute('aria-label',mall.name+' · B1 · '+detail.textContent);
  }
  picker.onchange=()=>focusPoint(picker.selectedIndex);
  dots.forEach((point,i)=>{
    picker.add(new Option(label(places[i])));
    const dot=document.createElementNS(svg.namespaceURI,'circle');
    const [x,y]=project(point);
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    dot.setAttribute('r',i===startIndex&&!street?2:i===shops.length?4.5:places[i].block?1.5:3);
    dot.setAttribute('fill',places[i].approachOnly?'#73478b':i<shops.length?'#984009':'#00705a');
    dot.style.cursor='pointer';
    dot.onclick=()=>focusPoint(i);
    if(i===startIndex){
      // Keep the underlying entrance selectable when markers overlap.
      if(!street){
        dot.setAttribute('fill','#ef8d12');
        dot.setAttribute('pointer-events','none');
      }
      const arrow=document.createElementNS(svg.namespaceURI,'path');
      arrow.setAttribute('d','M0 -11 L3.5 -5 L0 -6 L-3.5 -5 Z');
      arrow.setAttribute('transform','translate('+x+' '+y+') rotate('+(180-spawn.yaw*180/Math.PI)+')');
      arrow.setAttribute('fill','#ef8d12');arrow.setAttribute('stroke','#412715');
      arrow.style.cursor='pointer';arrow.onclick=()=>focusPoint(i);
      svg.append(arrow);
    }
    svg.append(dot);
  });
  svg.querySelector('g').after(ring);focusPoint(startIndex);
  box.querySelector('.mall-key').textContent=mall.storefront?
    t('mall.twinKey','North up · Green entrance 8-1 · Orange arrow shows arrival direction · Brown shop blocks'):first.approachOnly?
    t('mall.stationStartKey','North up · Orange start · Purple station exit · Blue estimated aisle'):
    t('mall.startKey','North up · Orange start · Green surface entrances · Brown shops');
  const guide=document.createElement('a');
  guide.textContent=t('mall.guide','Visitor guide ↗');guide.style.display='block';
  guide.href=mall.visitorMap;guide.target='_blank';guide.rel='noopener noreferrer';
  const backButton=box.querySelector('button');
  backButton.before(guide);
  backButton.textContent=t('mall.back','Back to results');
  // Sum the authored centerlines once, excluding the collision end caps.
  const length=Math.round(segments.reduce((sum,q)=>sum+2*(q.h-q.r),0));
  box.querySelector('p').textContent=mall.storefront?
    t('mall.twinWalk','{length} m of passages. Take the stairs at 8-1 down to B1. To leave, follow 8-1 up to the street.',{length})+' '+mall.note:
    t('mall.b1Network',
    'You start on B1, with {length} m of mapped passages. Use Exit to street to leave. Stairs and lifts are unconnected.',{length})+' '+mall.note;
  const source=box.querySelector('a');
  source.href=mall.source;
  backButton.onclick=back;
  if(access)source.before(access.root);
  if(mall.id==='yaechika'&&mall.lowerGuide)source.before(yaechikaGuide());
  return box;
}
