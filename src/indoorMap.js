import {emit} from './core.js';
import {mapTrip} from './mapControls.js';
import {floorIcons} from './submaps/icons.js';
import {checkAccess} from './submaps/access.js';

import {floorDetails,directions,floorName,mapLabel,isGenericHall} from './submaps/circulation.js';

import {t} from './i18n.js';
// Public plans are versioned independently of journeys. The pinned copy is
// also the offline fallback while a server is waiting for a new version.
export function indoorMap(body,site,yaw=0,pick,onTravel){
 const {plans,x,z,id}=site,controller=new AbortController();
 let selected=id,picked=false,access;
 const registered=()=>access??=checkAccess(site);
 const add=(parent,tag,text,cls)=>{
   const node=document.createElement(tag);
   if(text)node.textContent=text;
   if(cls)node.className=cls;
   parent.append(node);return node;
 };
 const panel=add(body,'section',null,'indoor-plan');
 const scoped=['usc-bovard','wallace-atrium'].includes(plans[0]?.building);
 if(scoped)panel.classList.add('floor-choices');
 const planOnly=t('floor.planOnly','Plan only');
 const reference=(floor,item)=>scoped&&(floor.planOnly||item?.planOnly);
 const named=(floor,item,name)=>reference(floor,item)?mapLabel(name)+' · '+planOnly:mapLabel(name);
 add(panel,'style',`
 .indoor-plan{display:grid;grid-template-columns:minmax(0,1fr) clamp(195px,25%,295px);width:100%;height:100%;min-height:0;color:var(--world-ink);font-family:var(--f-body);background:var(--world-surface)}
 .indoor-plan .diagram{display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-height:0;min-width:0;padding:12px;background:radial-gradient(#d5cbb8 1px,transparent 1px) 0 0/18px 18px}
 .indoor-plan nav{display:flex;flex-wrap:wrap;align-items:stretch;gap:8px;padding:5px 5px 10px;min-width:0;max-height:clamp(68px,24dvh,155px);overflow-y:auto;touch-action:pan-y;scroll-padding:5px}
 .indoor-plan nav button{flex:0 0 auto;box-sizing:border-box;max-width:100%;height:auto;padding:9px 14px;line-height:1.3;white-space:normal;overflow-wrap:anywhere;text-wrap:balance}
 .indoor-plan :is(nav,aside) button{min-width:44px;min-height:44px;border:1px solid #bfad8b;background:#fff9ec;color:var(--world-ink);border-radius:10px;font:700 17px var(--f-body);cursor:pointer}
 .indoor-plan button:focus-visible{outline:3px solid #176566}
 .indoor-plan button[aria-pressed=true]{background:var(--world-gold);border-color:#926d36}
 .indoor-plan svg{width:100%;height:100%;display:block}
 .indoor-plan aside{overflow:auto;touch-action:pan-y;border-left:1px solid #cbbb9b;padding:13px}
 .indoor-plan h2{font:700 23px var(--f-display);margin:0 0 8px}
 .indoor-plan p{margin:5px 0 8px;font-size:16px}
 .indoor-plan aside button{display:flex;box-sizing:border-box;width:100%;height:auto;align-items:center;text-align:left;gap:9px;padding:9px 11px;margin-bottom:7px;white-space:normal;overflow-wrap:anywhere}
 .indoor-plan aside button span{min-width:0;line-height:1.3}
 .indoor-plan b{color:#226260}
 .indoor-plan details{border-top:1px solid #bfad8b70}
 .indoor-plan summary{cursor:pointer;padding:13px 4px;min-height:44px;box-sizing:border-box;font-size:16px;font-weight:700}
 .indoor-plan summary:focus-visible{outline:2px solid #176566;outline-offset:-2px}
 .indoor-plan .map-directory[hidden]{display:none}
 .indoor-plan small{background:#fff9e8;padding:4px 8px;justify-self:start}
 @media(max-width:660px) and (orientation:portrait){.indoor-plan{grid-template-columns:1fr;grid-template-rows:58% 42%}.indoor-plan aside{border-left:none;border-top:1px solid #cbbb9b}.indoor-plan .diagram{padding:6px}}
 @media(max-height:480px){.indoor-plan .diagram{padding:3px}.indoor-plan nav{gap:6px;padding:4px 4px 6px;max-height:106px}.indoor-plan nav button{padding:7px 10px;font-size:15px}.indoor-plan small{font-size:12px}}
 .indoor-plan.compact{position:relative;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}
 .indoor-plan.compact aside{border:0;padding:4px 12px;max-height:32vh}
 .indoor-plan.compact .map-directory,.indoor-plan.compact aside>p,.indoor-plan.compact aside>h2{display:none}
 .indoor-plan .atlas-trip{box-sizing:border-box;bottom:8px;width:min(40em,calc(100% - 16px))}
 .indoor-plan .atlas-place{min-width:0;flex:1;overflow-wrap:anywhere}
 .indoor-plan .atlas-trip .atlas-travel{min-height:44px}
 .indoor-plan .atlas-trip .atlas-cancel{min-width:44px;min-height:44px}
 .indoor-plan.compact .diagram{grid-template-rows:auto minmax(0,1fr) auto}
 .indoor-plan.compact:has(>aside>.level-overview){grid-template-rows:auto minmax(0,1fr)}
 .indoor-plan.compact:has(>aside>.level-overview) .diagram{padding-bottom:0}
 .indoor-plan.compact:has(>aside>.level-overview) :is(.diagram>svg,nav button[aria-pressed=false]){display:none}
 .indoor-plan.compact:has(>aside>.level-overview) nav{display:flex}
 .indoor-plan.compact aside:has(>.level-overview){min-height:0;max-height:none;overflow-y:auto;overscroll-behavior:contain;scroll-padding:8px;padding:8px 12px 14px}
 .indoor-plan .level-overview{display:grid;gap:8px;max-width:34rem;margin:auto;grid-template-columns:minmax(0,1fr)}
 .indoor-plan .level-overview button{margin:0;display:grid;grid-template-columns:36% minmax(0,1fr);padding:10px 14px;gap:clamp(10px,2vw,22px);min-height:64px;white-space:normal;font-size:clamp(16px,2vw,19px)}
 .indoor-plan .level-overview button[aria-current]{background:#f9e5b2;border-color:#98743d;box-shadow:inset 4px 0 #98743d}
 .indoor-plan .level-overview button:hover{border-color:#176566}
 .indoor-plan .level-overview .floor-shape{height:clamp(44px,10dvh,86px);width:100%;pointer-events:none}
 .indoor-plan .level-overview .level-name{display:flex;gap:8px 14px;align-items:center;flex-wrap:wrap;overflow-wrap:anywhere}
 .indoor-plan .level-overview .level-link{display:inline-flex;gap:4px;align-items:center;font-size:15px;color:#17625e}
 .indoor-plan .level-overview .level-link svg{width:19px;height:19px}
 .indoor-plan .level-overview .level-link[data-plan]{color:#66538e;border-bottom:2px dotted}
 .indoor-plan.floor-choices .diagram{grid-template-columns:minmax(0,1fr)}
 .indoor-plan.floor-choices nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));align-content:start}
 .indoor-plan.floor-choices nav button{min-width:0;white-space:normal;overflow-wrap:anywhere}
 .indoor-plan.floor-choices [data-reference]{fill:#66577b;stroke:#fff;stroke-dasharray:.28 .18}
 `);
 panel.classList.add('compact')
 const main=add(panel,'div',null,'diagram'),nav=add(main,'nav');
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 main.append(svg);svg.setAttribute('role','group');
 const note=scoped?add(main,'small','⬚ '+planOnly):null;
 const side=add(panel,'aside'),buttons=new Map();
 panel.insertAdjacentHTML('beforeend',mapTrip());
 const trip=panel.querySelector('.atlas-trip'),go=trip.querySelector('.atlas-travel');
 const guide=trip.querySelector('.atlas-guide');
 const level=f=>named(f,null,floorName(f));
 const draw=(tag,attrs,text)=>{
   const el=document.createElementNS(ns,tag);
   for(const [k,v]of Object.entries(attrs))el.setAttribute(k,String(v));
   if(text!=null)el.textContent=text;
   svg.append(el);return el;
 };
 function render(f,target){
  // Filter the building directory across levels without walking or moving the player.
  const actions=new Map();
  for(const [key,b]of buttons)b.setAttribute('aria-pressed',String(key===f.id));
  if(scoped)requestAnimationFrame(()=>{
   const button=buttons.get(f.id);
   if(!panel.isConnected||button?.getAttribute('aria-pressed')!=='true')return;
   const box=button.getBoundingClientRect(),view=nav.getBoundingClientRect();
   if(box.top<view.top||box.bottom>view.bottom)nav.scrollTop+=box.top-view.top-4;
  });
  trip.hidden=true;svg.replaceChildren();side.replaceChildren();side.scrollTop=0;
  const rooms=f.rooms,left=Math.min(...rooms.map(r=>r.x),...floorDetails(f).features.map(p=>p.x-1)),top=Math.min(...rooms.map(r=>r.z),...floorDetails(f).features.map(p=>p.z-1));
  const w=Math.max(...rooms.map(r=>r.x+r.w),...floorDetails(f).features.map(p=>p.x+1))-left,d=Math.max(...rooms.map(r=>r.z+r.d),...floorDetails(f).features.map(p=>p.z+1))-top;
  svg.setAttribute('viewBox',[left-3,top-3,w+6,d+6].join(' '));
  const title=mapLabel(site.name)+' · '+level(f);
  svg.setAttribute('aria-label',title);
  const doe=f.building==='cal-doe-main';
  add(side,'h2',doe?(f.id==='1'?'Doe · Main Stacks A':f.id==='2'?'Doe · '+level(f):'Main Stacks · '+f.id):title);
  if(location.hash==='#dev'){
   const report=add(side,'details')
   const summary=add(report,'summary','Check floor connections')
   import('./submaps/liftReview.js').then(({reviewLifts})=>{
    if(!report.isConnected)return
    const {count,issues}=reviewLifts(site)
    issues.push(...(site.circulation?.issues||[]),...registered().issues)
    for(const level of plans)for(const p of level.features||[]){
     if(p.kind==='stairs'&&(p.planOnly||!p.to?.length))issues.push(level.id+' · '+(p.name||p.id)+' · check stair landings')
    }
    summary.textContent=count+' lift markers · '+issues.length+' connection flags'
    for(const issue of issues)add(report,'p',issue)
    add(report,'p','Geometry review only. Walk each route both ways.')
   }).catch(()=>{summary.textContent='Connection review unavailable'})
  }
  const here=f.id===id&&Number.isFinite(x)&&Number.isFinite(z);
  if(Number.isFinite(x)&&Number.isFinite(z))add(side,'p',here?t('floor.here','You are here')+' · '+site.room:t('floor.on','You are on')+' '+level(plans.find(a=>a.id===id)));
  function clearPick(){
   trip.hidden=true;go.onclick=null;picked=false;
   active?.setAttribute('aria-pressed','false');
   if(region)region.setAttribute('fill',originalFill);
   region=active=null;
   ring.setAttribute('visibility','hidden');
  }
  trip.querySelector('.atlas-cancel').onclick=clearPick;
  function destination(btn,goal){
   trip.hidden=false;
   trip.querySelector('.atlas-destination').textContent=named(f,goal,goal.name);
   const mounted=plans.find(level=>level.id===f.id)
   const travel=onTravel&&mounted&&!mounted.planOnly&&!goal.emergencyOnly&&!goal.planOnly&&!f.planOnly&&site.arrival?.(mounted,goal,registered())
   go.hidden=!travel;
   go.textContent=t('floor.teleport','Teleport');
   const unavailable=t('floor.unavailable','No safe arrival yet');
   guide.hidden=false;
   guide.textContent=travel||!onTravel?level(f):unavailable;
   go.onclick=travel?()=>{
    if(travel())onTravel();
    else{go.hidden=true;guide.textContent=unavailable}
   }:null;
  }
  const search=add(side,'input'),results=add(side,'div');
  search.type='search';
  search.setAttribute('aria-label',t('map.search','Search'));
  find.hidden=false;
  const showSearch=open=>{
   search.hidden=results.hidden=!open;
   find.setAttribute('aria-expanded',String(open));
   if(open)search.focus();
  };
  showSearch(false);
  find.onclick=()=>showSearch(search.hidden);
  search.style.cssText='width:100%;box-sizing:border-box;font-size:16px;padding:9px;border:1px solid #bfad8b;border-radius:8px;margin-bottom:8px';
  search.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
  search.oninput=()=>{
   clearPick();
   results.replaceChildren();
   const q=search.value.trim().toLowerCase();
   directory.hidden=!!q;
   if(!q)return;
   for(const plan of plans){
    const features=floorDetails(plan).features;
    for(const p of [...features,...plan.rooms]){
     if(!features.includes(p)&&(!p.name||isGenericHall(p)||features.length&&(p.kind==='stairs'||p.kind==='art'||p.name==='Library Makerspace')))continue;
     const aliases={restroom:'wc bathroom toilet washroom restroom',lift:'lift elevator',shop:'shop store',store:'shop store'};
     const name=p.name||p.kind,desc=[name,p.kind,aliases[p.kind],t('floor.'+p.kind,p.kind)].join(' ').toLowerCase();
     if(!q.split(/\s+/).every(word=>desc.includes(word)))continue;
     const hit=add(results,'button',level(plan)+' · '+(plan.planOnly?name:named(plan,p,name)));hit.type='button';
     hit.onclick=()=>{
      if(plan.id===f.id){
       const match=features.includes(p)?marks.find(a=>a.id===p.id&&a.x===p.x&&a.z===p.z):rooms[plan.rooms.indexOf(p)];
       actions.get(match)?.();
       for(const row of results.children)row.setAttribute('aria-pressed',String(row===hit));
      }else{selected=plan.id;render(plan,p)}
     };
    }
   }
   if(!results.childElementCount)add(results,'p',t('floor.none','No matching places on these floor plans.'));
  };
  const swatches={hall:'#fae9bc',office:'#f1e6cf',room:'#fdfbf0',stairs:'#c0ddd6',studio:'#edcfb1',art:'#eab195'};
  const {traced}=floorDetails(f);
  // Fill the bands in one operation to avoid antialiasing seams. Keep
  // individual hit areas for selecting a point and restoring its fill.
  if(traced){
   const d=rooms.filter(r=>r.kind==='hall').map(r=>'M'+r.x+' '+r.z+'h'+r.w+'v'+r.d+'h'+(-r.w)+'Z').join('');
   if(d)draw('path',{d,fill:swatches.hall,'pointer-events':'none'});
  }
  const regions=rooms.map(r=>draw('rect',{x:r.x,y:r.z,width:r.w,height:r.d,
   fill:traced&&r.kind==='hall'?'transparent':swatches[r.kind]??swatches.room,
   stroke:traced?'none':'#4a5961','stroke-width':.32}));
  for(const {points,kind} of f.footprints||[])
    draw('polygon',{points:points.join(' '),fill:kind==='partition'?'#283e52':kind==='step'?'#78c5b4':'#bd9873',
      stroke:traced&&kind==='partition'?'#283e52':'none','stroke-width':.55,'vector-effect':'non-scaling-stroke','pointer-events':'none'});
  for(const [x,z,a,b]of [...floorDetails(f).furniture,...(f.shelves||[])])draw('rect',{x:x-a/2,y:z-b/2,width:a,height:b,rx:.18,fill:'#ab9070'});
  for(const [x,z,a,b]of f.doors||[]){
   const d='M'+(x-a/2)+' '+(z-b/2)+'l'+a+' '+b;
   draw('path',{d,stroke:'#fff7db','stroke-width':.86,'pointer-events':'none'});
   draw('path',{d,stroke:'#00786c','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none'});
  }
  for(const p of f.windows||[])draw('path',{d:'M'+(p.x-p.width/2)+' -1h'+p.width,stroke:'#329cc2','stroke-width':.73});
  const size=Math.max(.45,Math.min(1.75,Math.max(w,d)*.045),w*.019);
  const marks=floorDetails(f).features, pins=[];
  if(note)note.hidden=![...marks,...rooms].some(p=>reference(f,p));
  let routes;
  if(marks.length){

   routes=add(side,'div',null,'map-routes');
   const kinds={specimen:t('art.specimen','Specimen'),exit:t('floor.exit','Exit'),restroom:t('floor.wc','Restroom'),stairs:t('floor.stairs','Stairs'),lift:t('floor.lift','Elevator'),art:t('floor.art','Art'),service:t('floor.service','Desk'),studio:t('floor.studio','Workshop')};
   Object.assign(kinds,{exit:t('floor.exit','Exit'),emergency:t('floor.emergency','Emergency exit'),restroom:t('floor.restroom','Restrooms'),water:t('floor.water','Drinking fountain'),computer:t('floor.computer','Public computers'),printer:t('floor.printer','Print station'),scanner:t('floor.scanner','Book scanner')});
   Object.assign(kinds,{entrance:t('floor.entry','Entrance'),shop:t('floor.shop','Shop'),elevator:t('floor.lift','Elevator')});
   const symbols={entrance:'↪',lift:'⇅',elevator:'⇅',exit:'➜',emergency:'!',restroom:'WC',water:'W',computer:'PC',printer:'P',scanner:'S'};
   for(const p of marks){
    const icon=symbols[p.kind]||{stairs:'↗',lift:'↕',art:'◆',service:'i',studio:'✦'}[p.kind]||'●';
    const color={entrance:'#176747',elevator:'#66538e',exit:'#176747',emergency:'#993d31',restroom:'#345878',water:'#145f89',computer:'#775520',printer:'#475461',scanner:'#475461',stairs:'#17625e',lift:'#66538e',art:'#a74a23',service:'#1c527d',specimen:'#714c29',studio:'#73501d'}[p.kind];
    const detail=mapLabel((kinds[p.kind]||p.kind)+(p.name?' · '+p.name:''));
    const link=(p.to||[]).map(k=>plans.find(a=>a.id===k)).filter(Boolean);
    const info=reference(f,p)?named(f,p,detail):detail+(link.length?' → '+directions(f,p,plans):'');
    const r=symbols[p.kind]?size*.98:size*1.12;
    const pin=draw('rect',{x:p.x-r,y:p.z-r,width:r*2,height:r*2,rx:r*.38,fill:color||'#244864',stroke:'white','stroke-width':.22});
    if(reference(f,p))pin.setAttribute('data-reference','');
    const glyph=floorIcons[p.kind]?draw('path',{d:floorIcons[p.kind],transform:'translate('+p.x+' '+p.z+') scale('+r/9+')',fill:'none',stroke:'white','stroke-width':1.45,'stroke-linecap':'round','stroke-linejoin':'round'}):draw('text',{x:p.x,y:p.z,'dominant-baseline':'central','text-anchor':'middle','font-size':r*(icon.length>1?.95:1.44),'font-weight':800,fill:'white'},icon);
    const btn=add(routes,'button');btn.type='button';btn.dataset.kind=p.kind;
    const key=add(btn,'b',icon);key.style.color=color||'#244864';
    const kind=kinds[p.kind]||p.kind;
    const label=p.name?(p.name.toLowerCase().includes(kind.toLowerCase())?p.name:kind+' · '+p.name):kind;
    add(btn,'span',named(f,p,label));
    btn.title=info;btn.setAttribute('aria-label',info);
    const open=()=>{
     highlight(btn,p.x,p.z);
     destination(btn,{...p,name:label});
    };
    pin.setAttribute('tabindex','0');pin.setAttribute('role','button');pin.setAttribute('aria-label',info)
    pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
    pins.push(pin,glyph);
    btn.onclick=open;actions.set(p,open);
    for(const target of [pin,glyph]){target.style.cursor='pointer';target.onclick=open}
    const title=document.createElementNS(ns,'title');title.textContent=info;pin.append(title);
   }
  }

  const items=[];
  for(const [j,r]of rooms.entries()){
   if(!r.name||isGenericHall(r)||marks.length&&(r.kind==='stairs'||r.kind==='art'||r.name==='Library Makerspace'))continue;
   const n=items.length+1,px=r.x+r.w/2,pz=r.z+r.d/2;
   const crowded=marks.some(p=>Math.hypot(p.x-px,p.z-pz)<size*2.16);
   const dot=draw('circle',{cx:px,cy:pz,r:size,fill:'#27465b',stroke:'#fff6dc','stroke-width':.18});
   const label=draw('text',{x:px,y:pz,'dominant-baseline':'central','text-anchor':'middle','font-size':size*1.2,'font-weight':700,fill:'white'},n);
   if(crowded){dot.remove();label.remove()}
   if(reference(f,r))dot.setAttribute('data-reference','');
   const btn=add(side,'button');btn.type='button';if(!crowded)add(btn,'b',String(n));add(btn,'span',named(f,r,r.name));
   const choose=()=>{
    highlight(btn,px,pz,regions[j]);
    destination(btn,{name:r.name,x:px,z:pz,planOnly:r.planOnly,emergencyOnly:r.emergencyOnly});
   };
   const item={el:regions[j],r,btn,crowded};items.push(item);btn.onclick=choose;actions.set(r,choose);
   for(const target of [dot,label]){target.style.cursor='pointer';target.onclick=choose}
  }
  // Place readable captions in free space around fixed anchors. Keep every
  // full name in the directory even when the diagram is too dense.
  const occupied=marks.map(p=>[p.x,p.z,size*2.3,size*2.3]);
  for(const {r,crowded} of items)if(!crowded)occupied.push([r.x+r.w/2,r.z+r.d/2,size*2,size*2]);
  const font=size*1.05;
  function caption(text,cx,cz){
   text=mapLabel(text);
   if(!text)return;
   const width=font*(.64*Array.from(text).length+1),height=font*1.4;
   for(const sign of [1,-1]){
    const y=cz+sign*size*2.08;
    if(y-height/2<top-2||y+height/2>top+d+2||width>w)continue;
    const x=Math.max(left+width/2,Math.min(left+w-width/2,cx));
    if(Math.abs(cx-x)>width*.42||occupied.some(([u,v,a,b])=>Math.abs(u-x)<(a+width)/2&&Math.abs(v-y)<(b+height)/2))continue;
    occupied.push([x,y,width,height]);
    draw('text',{x,y,'font-size':font,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',
      'pointer-events':'none',fill:'#18344d',stroke:'#fffaf0','paint-order':'stroke','stroke-width':font*.32,'stroke-linejoin':'round'},text);
    return;
   }
  }
  // Keep the same room anchors as the HUD. Reserve room names before
  // exhibit captions, including when an exhibit occupies the centre.
  function roomCaption(r){
   const cx=r.x+r.w/2,cz=r.z+r.d/2;
   const name=mapLabel(r.name);
   if(!name)return true;
   const words=name.split(/\s+/);
   const lines=[name];
   const measure=s=>font*(.64*Array.from(s).length+1);
   if(measure(name)>r.w&&words.length>1){
    let cut=1;
    for(let i=2;i<words.length;i++)
     if(Math.abs(words.slice(0,i).join(' ').length-name.length/2)<Math.abs(words.slice(0,cut).join(' ').length-name.length/2))cut=i;
    lines.splice(0,1,words.slice(0,cut).join(' ').replace(/ ·$/,''),words.slice(cut).join(' ').replace(/^· /,''));
   }
   const width=Math.max(...lines.map(measure)),height=font*(.28+1.15*lines.length);
   if(width>r.w||height>r.d)return false;
   for(const offset of [0,1,-1,.65,-.65]){
    const y=cz+offset*(r.d-height)*.47;
    if(occupied.some(([u,v,a,b])=>Math.abs(u-cx)<(a+width)/2&&Math.abs(v-y)<(b+height)/2))continue;
    occupied.push([cx,y,width,height]);
    lines.forEach((line,i)=>draw('text',{x:cx,y:y+(i-(lines.length-1)/2)*font*1.15,
     'font-size':font,'font-weight':800,'text-anchor':'middle','dominant-baseline':'central',
     'pointer-events':'none',fill:'#18344d',stroke:'#fffaf0','paint-order':'stroke',
     'stroke-width':font*.32,'stroke-linejoin':'round'},line));
    return true;
   }
   return false;
  }
  const small=items.filter(({r})=>!roomCaption(r));
  for(const {r} of small)caption(r.name,r.x+r.w/2,r.z+r.d/2);
  for(const p of marks)if(['shop','store','art','specimen','entrance','exit'].includes(p.kind))caption(p.name,p.x,p.z);
  for(const marker of pins)svg.append(marker);
  const directory=add(side,'div',null,'map-directory');
  if(routes&&(doe||marks.length>8)){
   // Keep all destinations searchable and all icons clickable. Long
   // feature lists belong behind a single tap, ahead of the room list.
   const groups=[
    [t('floor.connections','Stairs, elevators & exits'),['stairs','lift','elevator','exit','entrance','emergency','passage']],
    [t('floor.amenities','Services & amenities'),['service','printer','scanner','computer','water']],
    [t('floor.exhibits','Art & exhibits'),['art','specimen']]
   ];
   const links=Array.from(routes.children);
   for(const [heading,kinds] of groups){
    const buttons=links.filter(b=>kinds.includes(b.dataset.kind));
    if(!buttons.length)continue;
    const group=add(routes,'details');
    add(group,'summary',heading);
    group.append(...buttons);
   }
  }
  if(routes)directory.append(routes);
  for(const item of items)directory.append(item.btn);
  // Selection stays inside the plan. Keep the scale, scroll and player fixed.
  const ring=draw('circle',{r:size*1.76,fill:'none',stroke:'#b84906','stroke-width':size*.28,visibility:'hidden','pointer-events':'none'});
  let active,region,originalFill;
  function highlight(btn,px,pz,shape){
   active?.setAttribute('aria-pressed','false');
   if(region)region.setAttribute('fill',originalFill);
   active=btn;active?.setAttribute('aria-pressed','true');
   region=shape;
   if(region){originalFill=region.getAttribute('fill');region.setAttribute('fill','#f4c970')}
   ring.setAttribute('cx',px);ring.setAttribute('cy',pz);ring.setAttribute('visibility','visible');
   picked=true;
  }
  // Invert the displayed SVG transform, including letterboxing on phones.
  // Markers keep their named destination. Blank space selects a floor point.
  svg.style.cursor=onTravel?'crosshair':'';
  svg.onclick=e=>{
   if(e.target.closest('[role="button"]')||e.target!==svg&&e.target.onclick)return;
   const matrix=svg.getScreenCTM();
   if(!matrix)return;
   const point=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
   const px=point.x,pz=point.y;
   const j=rooms.findLastIndex(r=>px>=r.x&&px<=r.x+r.w&&pz>=r.z&&pz<=r.z+r.d);
   if(j<0){clearPick();return}
   const r=rooms[j],item=items.find(item=>item.r===r);
   if(!onTravel&&item){item.btn.click();return}
   highlight(item?.btn,px,pz,regions[j]);
   destination(item?.btn,{...r,x:px,z:pz,name:r.name||site.name,point:true});
  };
  if(target)actions.get(target)?.();
  if(here){
   const angle=-(yaw+Math.PI+(site.planAngle||0));
   const turn=Math.atan2(Math.sin(angle)/(f.frame?.xScale||1),Math.cos(angle))*180/Math.PI;
   draw('circle',{cx:x,cy:z,r:size*1.35,fill:'#176bd9',opacity:.2,'pointer-events':'none'});
   draw('path',{d:'M0 -1.32 L.9 .96 L0 .58 L-.9 .96 Z',transform:'translate('+x+' '+z+') rotate('+turn+') scale('+size+')',
    fill:'#145ccc',stroke:'#fff','stroke-width':.2,'stroke-linejoin':'round','pointer-events':'none'});
  }
 }
 for(const f of plans){
  const b=add(nav,'button',level(f));b.type='button';buttons.set(f.id,b);
  b.onclick=()=>{picked=false;selected=f.id;render(f)};
 }
 if(plans.length>1){
  const stack=add(nav,'button',t('floor.stack','All floors'));stack.type='button';
  buttons.set('*',stack);
  stack.onclick=()=>{
   selected='*';trip.hidden=true;svg.onclick=null;svg.style.cursor='';side.replaceChildren();svg.replaceChildren();
   if(note)note.hidden=true;
   find.hidden=true;
   for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key==='*'));
   const levels=plans.slice().sort((a,b)=>(b.floorOrder??b.y)-(a.floorOrder??a.y));
   const order=new Map(levels.map((f,i)=>[f.id,i]));
   const list=add(side,'div',null,'level-overview');
   list.setAttribute('role','group');
   list.setAttribute('aria-label',site.name+' · '+stack.textContent);
   const part=(parent,tag,attrs)=>{
    const el=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
    parent.append(el);
    return el;
   };
   // Fit each miniature independently. Labels and routes stay in CSS
   // pixels even for very small landings and long, narrow plans.
   for(const f of levels){
    const b=add(list,'button');b.type='button';
    if(f.id===id)b.setAttribute('aria-current','location');
    b.onclick=()=>{
     const tab=buttons.get(f.id);
     tab.click();
     tab.focus();
    };
    const mini=part(b,'svg',{class:'floor-shape','aria-hidden':true,focusable:false});
    const {features,traced}=floorDetails(f);
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    function polygon(points){
     return points.map(([x,z])=>{
      const u=x-.51*z,v=z*.32+x*.075;
      left=Math.min(left,u);right=Math.max(right,u);
      top=Math.min(top,v);bottom=Math.max(bottom,v);
      return u+','+v;
     }).join(' ');
    }
    const bands=[];
    for(const {x,z,w,d,kind} of f.rooms){
     const points=polygon([[x,z],[x+w,z],[x+w,z+d],[x,z+d]]);
     if(traced&&kind==='hall'){bands.push('M'+points+'Z');continue}
     part(mini,'polygon',{points,fill:kind==='stairs'?'#60aaa0':f.id===id?'#f4cd81':'#fff5de',
      stroke:'#456066','stroke-width':1,'vector-effect':'non-scaling-stroke'});
    }
    if(bands.length){
     const fill=part(mini,'path',{d:bands.join(''),fill:f.id===id?'#f4cd81':'#d2e5de'});
     mini.prepend(fill);
    }
    if(traced)for(const wall of f.footprints)if(wall.kind==='partition')
     part(mini,'polygon',{points:polygon(wall.points),fill:'#456066',stroke:'#456066','stroke-width':.7,'vector-effect':'non-scaling-stroke'});
    if(right>left&&bottom>top){
     const pad=Math.max(right-left,bottom-top)*.035;
     mini.setAttribute('viewBox',[left-pad,top-pad,right-left+2*pad,bottom-top+2*pad].join(' '));
    }
    const label=add(b,'span',level(f),'level-name');
    // Collapse parallel cars and stairs by kind. Only show directions
    // declared on this level, never infer a link from matching shaft IDs.
    const links=new Map();
    for(const p of features){
     const kind=p.kind==='elevator'?'lift':p.kind;
     if((kind!=='stairs'&&kind!=='lift')||!p.to?.length)continue;
     const planned=!!(f.planOnly||p.planOnly),key=kind+planned;
     if(!links.has(key))links.set(key,{kind,planned,to:new Set()});
     for(const dest of p.to)if(order.has(dest)&&dest!==f.id)links.get(key).to.add(dest);
    }
    for(const {kind,planned,to} of links.values()){
     if(!to.size)continue;
     const route=directions(f,{to:[...to]},levels);
     const name=kind==='stairs'?t('floor.stairs','Stairs'):t('floor.lift','Elevator');
     const link=add(label,'span',null,'level-link');
     link.title=[name,planned?planOnly:'',route].filter(Boolean).join(' · ');
     link.setAttribute('role','img');link.setAttribute('aria-label',link.title);
     if(planned)link.dataset.plan='';
     const icon=part(link,'svg',{viewBox:'-9 -9 18 18','aria-hidden':true});
     part(icon,'path',{d:floorIcons[kind],stroke:'currentColor','stroke-width':1.65,fill:'none','stroke-linejoin':'round'});
     const up=[...to].some(k=>order.get(k)<order.get(f.id));
     const down=[...to].some(k=>order.get(k)>order.get(f.id));
     link.append(up&&down?'↕':up?'↑':'↓');
    }
   }
   list.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  };
 }
 const find=add(nav,'button',t('map.search','Search'));
 find.type='button';
 if(onTravel){
  const report=add(nav,'button',t('map.reportIssue','Report issue'));
  report.type='button';
  report.onclick=()=>emit('map:report',{name:site.name});
 }
 const first=plans.find(f=>f.id===id)
 render(first,pick&&floorDetails(first).features.find(p=>p===pick||p.id===pick.id&&p.x===pick.x&&p.z===pick.z));
 const {building,revision}=plans[0];
 if(!site.outline)fetch('/floor-plans/'+encodeURIComponent(building)+'/'+revision,{signal:controller.signal}).then(r=>r.ok&&r.headers.get('content-type')?.includes('application/json')?r.json():null).then(rows=>{
   if(controller.signal.aborted||!Array.isArray(rows)||rows.length!==plans.length)return;
   if(!plans.every(f=>rows.some(r=>r.building===building&&r.revision===revision&&r.id===f.id&&Array.isArray(r.rooms)&&Array.isArray(r.doors))))return;
   if(site.localizePlan)rows=rows.map(site.localizePlan);
   for(const f of rows)buttons.get(f.id).onclick=()=>{picked=false;selected=f.id;render(f)};
   if(selected!=='*'&&!side.contains(document.activeElement)&&!side.querySelector('input:not([hidden])')&&!picked&&!side.querySelector('details[open]'))render(rows.find(r=>r.id===selected));
 }).catch(()=>{});
 return ()=>{controller.abort();panel.remove()};
}
