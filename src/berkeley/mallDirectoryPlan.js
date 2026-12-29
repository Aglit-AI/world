import {valleyExtent,coverDepth,portalWidth} from './valleyExtent.js';
import {t,locale} from '../i18n.js';
import {fold} from './search.js';

// Directory data never enters the basement renderer. Only the public
// approach is a travel target, including when launching from the title map.
export function directoryDestination(directory){
  const {city,name,aliases,approach,shops}=directory;
  const key=fold([city,name,...aliases,'mall shopping malls centro comercial',...shops.map(s=>s[1]),...(directory.listings||[]).flatMap(l=>[l.label,...l.names])].join(' '));
  return {name,key,category:'Malls',loc:approach,resume:true,view:false,directory};
}

export function directoryPlan(site,back,query,player){
  const garden=site.id==='stanford'||site.garden===true;
  const box=document.createElement('section');
  box.style.cssText='font:14px/1.4 var(--f-body);color:var(--ink);padding:4px';
  const add=(tag,label)=>{
    const el=document.createElement(tag);
    if(label)el.textContent=label;
    box.append(el);
    return el;
  };
  const levels=new Map(site.levels);
  // A landmark may also be a site alias. Match its full name before
  // removing words that identify the shopping center.
  const key=fold(query),siteWords=new Set(fold([site.name,site.city,...site.aliases].join(' ')).split(' '));
  const terms=key.split(' ').filter(w=>w&&!siteWords.has(w));
  const match=site.selectedShop||key&&(site.shops.find(s=>fold(s[1])===key)||
    site.shops.find(s=>key.endsWith(' '+fold(s[1])))||
    (terms.length&&site.shops.find(s=>terms.every(w=>fold(s[1]).includes(w)))));
  const listings=site.listings||[];
  const listing=terms.length&&listings.find(l=>terms.every(w=>fold([l.label,...l.names].join(' ')).includes(w)));
  let level=match?match[0]:listing?.level!=null?listing.level:levels.has(0)?0:site.levels[0]?.[0]??null;
  const tabs=add('nav');
  tabs.style.cssText='display:flex;gap:4px;flex-wrap:wrap';
  const buttons=new Map();
  for(const [id,label] of levels){
    const button=document.createElement('button');
    button.type='button';button.className='atlas-filter';
    button.style.cssText='flex:1;min-height:44px';
    button.textContent=t('mall.floor','Floor {floor}',{floor:label});
    button.onclick=()=>{level=id;render()};
    tabs.append(button);buttons.set(id,button);
  }
  // A directory listing is not a pin. Never borrow another floor's
  // outline, street entrance, or player marker for unregistered levels.
  for(const l of listings){
    const details=add('details');
    details.open=listing===l&&!match;
    const summary=document.createElement('summary');
    summary.style.cssText='cursor:pointer;padding:10px 0;font-weight:600';
    summary.textContent=t('mall.listOnly','{floor} · Directory only',{floor:l.label});
    const list=document.createElement('ul');
    for(const name of l.names){
      const row=document.createElement('li');
      row.textContent=name;list.append(row);
    }
    const guide=document.createElement('a');
    guide.href=l.url;guide.target='_blank';guide.rel='noopener noreferrer';
    guide.textContent=t('mall.ownerListing','Official listing ↗');
    details.append(summary,list,guide);
  }
  const select=add('select');
  select.className='atlas-filter';select.style.cssText='width:100%;min-height:44px;margin:6px 0';
  select.setAttribute('aria-label',garden?t('garden.find','Find a landmark'):t('mall.find','Find a shop'));
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 320 224');svg.setAttribute('role','img');
  svg.style.cssText='display:block;width:100%;background:#f7f2e6;border-radius:10px';
  box.append(svg);
  const current=add('strong');current.setAttribute('aria-live','polite');
  const legend=add('p');

  add('p',site.id==='stanford-shopping-apple'?t('garden.appleExtent','Travel starts facing Apple. Two passages beside the displays lead to the service room. The doors are modeled from a historical plan.'):
    garden?t('garden.extent','Outdoor draft · Travel starts south of Apple. The west path is mapped. The pool shortcut and east path remain unverified.'):
    site.id==='valley'?t('mall.valleyExtent','Travel starts outside. The Level 1 draft includes the north hall and part of the cross passage. Shops, stairs, lifts and other floors are outside the walk.'):
    t('mall.directoryOnly','Directory only · Travel takes you outside. No connected indoor walk is modeled here.'));
  if(site.visitorMap){
    const guide=add('a',t('mall.visitor','Visitor directory ↗'));
    guide.href=site.visitorMap;guide.target='_blank';guide.rel='noopener noreferrer';
    guide.style.display='block';
  }
  const source=add('a',garden?'Simon · Garden Walk ↗':'© OpenStreetMap contributors · ODbL ↗');
  source.href=site.source;source.target='_blank';source.rel='noopener noreferrer';
  if(garden){
    const pathSource=add('a',' · © OpenStreetMap contributors ↗');
    pathSource.href='https://www.openstreetmap.org/copyright';
    pathSource.target='_blank';pathSource.rel='noopener noreferrer';
  }
  const close=add('button',t('mall.back','Back to results'));
  close.type='button';close.className='atlas-option';close.onclick=back;

  // Use the same north-up projection and scale across every floor.
  const [lat,lon]=site.entry,aspect=Math.cos(lat*Math.PI/180);
  const project=([a,b])=>[(b-lon)*aspect,lat-a];
  const extent=site.id==='valley'?valleyExtent(site):null;
  const north=extent?northEntrance(site,project,extent,player):null;
  if(north)legend.after(north);
  const points=site.outlines.flat().concat(site.paths.flatMap(p=>p.slice(1))).map(project);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);
  const scale=Math.min(294/w,196/h);
  function xy(point){
    const [x,y]=project(point);
    return [160+(x-minX-w/2)*scale,112+(y-minY-h/2)*scale];
  }
  const minX=Math.min(...xs),minY=Math.min(...ys);
  function draw(tag,attrs){
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    svg.append(node);return node;
  }
  function render(selected){
    for(const [id,b] of buttons){
      b.setAttribute('aria-pressed',String(id===level));
      b.style.background=id===level?'var(--world-gold,#efd28c)':'transparent';
    }
    const shops=site.shops.filter(s=>s[0]===level).sort((a,b)=>a[1].localeCompare(b[1],locale));
    const paths=site.paths.filter(p=>p[0]===level);
    select.replaceChildren(new Option(garden?t('garden.landmarks','Garden landmarks'):t('mall.shops','Shops and dining ({count})',{count:shops.length}), ''));
    svg.replaceChildren();
    for(const ring of site.outlines)draw('polygon',{points:ring.map(xy).join(' '),fill:'#e5dbc5',stroke:'#998667'});
    for(const feature of site.features||[])draw('polygon',{points:feature.points.map(xy).join(' '),fill:feature.color});
    for(const path of paths)draw('polyline',{points:path.slice(1).map(xy).join(' '),fill:'none',stroke:extent?'#958c81':'#276392','stroke-width':extent?1.6:2.4,'stroke-linecap':'round'});
    for(const location of site.lamps||[]){
      const [cx,cy]=xy(location);
      draw('circle',{cx,cy,r:2.1,fill:'#ffc85a',stroke:'#68400d','stroke-width':.9});
    }
    const [x,y]=xy(extent?.threshold??site.entry);
    const showEntry=garden||(site.entryLevel!=null&&site.entryLevel===level);
    if(north){
      north.hidden=!showEntry;
      if(showEntry)drawNorthWalk(draw,xy,extent,3);
    }
    if(showEntry)draw('rect',{x:x-4,y:y-4,width:8,height:8,fill:'#14705e',stroke:'white'});
    const dots=shops.map((shop,i)=>{
      const [cx,cy]=xy(shop.slice(2));
      select.add(new Option(shop[1],String(i)));
      const dot=draw('circle',{cx,cy,r:2.7,fill:'#894422',stroke:'#fff8e5','stroke-width':.65});
      dot.style.cursor='pointer';
      dot.onclick=()=>pick(i);
      const title=document.createElementNS(ns,'title');title.textContent=shop[1];dot.append(title);
      return dot;
    });
    let here=false;
    if(player&&(showEntry||!levels.size)){
      const [cx,cy]=xy(player);
      if(cx>=6&&cx<=314&&cy>=6&&cy<=218){
        draw('circle',{cx,cy,r:4,fill:'#1747bb',stroke:'white','stroke-width':1.5,'pointer-events':'none'});
        here=true;
      }
    }
    const ring=draw('circle',{r:7,fill:'none',stroke:'#be3022','stroke-width':3,'pointer-events':'none'});
    function pick(index){
      const shop=shops[index];
      select.value=shop?String(index):'';
      ring.setAttribute('visibility',shop?'visible':'hidden');
      if(shop){
        const [cx,cy]=xy(shop.slice(2));
        ring.setAttribute('cx',cx);ring.setAttribute('cy',cy);
      }
      current.textContent=shop?shop[1]:site.name;
      svg.setAttribute('aria-label',current.textContent+' · '+legend.textContent);
    }
    legend.textContent=garden?t('garden.lampKey','North up · Green square marks arrival · Brown dots mark landmarks · Gold dots mark lamps'):(
      showEntry?t('mall.entryDraft','North up · Green square marks the mapped entrance · Brown dots mark shops · Door access unverified'):
        t('mall.noEntrance','North up · Brown dots mark shops · No confirmed street entrance on this plan'))+
      (extent?(showEntry?t('mall.draftHall',' · Blue marks the modeled hall. Gray paths are directory only.'):
        t('mall.referenceFloor',' · Gray paths are directory only. This level is outside the walk.')):
        paths.length?t('mall.paths',' · Blue lines show corridors'):'');
    if(garden&&paths.length)legend.textContent+=t('garden.pathKey',' · Blue line shows the mapped west path. Live walk unverified.');
    if(here)legend.textContent+=t('mall.position',' · Blue dot marks your position');
    select.onchange=()=>pick(select.selectedIndex-1);
    pick(shops.indexOf(selected));
  }
  render(match);
  return box;
}

// Split both views at the same sill as the sidewalk and hall strips.
function drawNorthWalk(draw,xy,{arrival,threshold,junction,passage},width){
  draw('polyline',{points:[arrival,threshold].map(xy).join(' '),fill:'none',
    stroke:'#b6550e','stroke-width':3});
  for(const line of [[threshold,junction],passage])
    draw('polyline',{points:line.map(xy).join(' '),fill:'none',stroke:'#276392','stroke-width':width});
}

// Forest Avenue, Level 1. Draw the existing directory geometry.
// The outdoor footway and door are separate points, with no inferred stairs.
function northEntrance(site,project,extent,player){
  const {threshold:entry,junction,west,east}=extent,lon=entry[1];
  const section=document.createElement('details');
  section.open=true;
  const heading=document.createElement('summary');
  heading.textContent=t('mall.forest','Forest Avenue · Level 1 entrance');
  heading.style.cssText='cursor:pointer;padding:10px 0;font-weight:600';
  const ns='http://www.w3.org/2000/svg',map=document.createElementNS(ns,'svg');
  map.setAttribute('viewBox','0 0 320 212');
  map.setAttribute('role','img');map.setAttribute('aria-label',heading.textContent);
  map.style.cssText='display:block;width:100%;background:#f7f2e6;border-radius:10px';
  section.append(heading,map);
  const xy=p=>{
    const [x,y]=project(p);
    return [150+x*111319.49*2.05,62+y*111319.49*2.05];
  };
  function draw(tag,attrs,text){
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    if(text)node.textContent=text;
    map.append(node);
  }
  for(const ring of site.outlines)draw('polygon',{points:ring.map(xy).join(' '),fill:'#e5dbc5',stroke:'#998667'});
  for(const [level,...points] of site.paths)if(level===site.entryLevel)
    draw('polyline',{points:points.map(xy).join(' '),fill:'none',stroke:'#958c81','stroke-width':2});
  // Keep the public footway distinct from the indoor hall. The same
  // modeled threshold is their common endpoint, not a shop POI.
  const [doorX,doorY]=xy(entry);
  drawNorthWalk(draw,xy,extent,4);
  const roofY=doorY-coverDepth*2.05;
  draw('path',{d:'M'+(doorX-7)+' '+roofY+'H'+(doorX+7),stroke:'#3a4a51','stroke-width':2});
  for(const point of [west,east]){
    const [x,y]=xy(point);
    draw('rect',{x:x-3,y:y-6,width:6,height:12,fill:'#902f25',stroke:'#fff'});
  }
  function mark(p,label,color,left=false){
    const [x,y]=xy(p);
    draw('circle',{cx:x,cy:y,r:4,fill:color,stroke:'white'});
    draw('text',{x:x+(left?-8:8),y:y+4,'font-size':12,'font-weight':600,
      'text-anchor':left?'end':'start',fill:'#222e38',stroke:'#f7f2e6','stroke-width':3,'paint-order':'stroke'},label);
  }
  mark(extent.arrival,t('mall.outside','Outdoor start'),'#c56a11');
  mark(entry,t('mall.northDoor','North entrance'),'#14705e',true);
  mark(junction,t('mall.crossHall','Junction'),'#276392',true);
  for(const [level,name,a,b] of site.shops){
    if(level===site.entryLevel&&['Saint Laurent','Prada'].includes(name))
      mark([a,b],name,'#894422',b<lon);
  }
  // State the estimated dimensions separately from the OSM run.
  draw('rect',{x:6,y:160,width:308,height:48,rx:5,fill:'#f7f2e6',stroke:'#998667'});
  draw('text',{x:16,y:178,'font-size':12,'font-weight':600,fill:'#253c49'},
    t('mall.coveredApproach','Sidewalk to north door · 10.8 m'));
  draw('text',{x:16,y:197,'font-size':11,fill:'#253c49'},
    t('mall.coverDimensions','Cover {depth} m · Opening {width} m (est.)',{depth:coverDepth,width:portalWidth}));
  if(player){
    const [x,y]=xy(player);
    if(x>=6&&x<=314&&y>=6&&y<=151)
      draw('circle',{cx:x,cy:y,r:3.5,fill:'#1747bb',stroke:'white','stroke-width':1.5});
  }
  const caption=document.createElement('p');
  caption.textContent=t('mall.northApproachKey','North up · Orange marks the sidewalk. The dark bar marks the canopy edge. Blue shows the hall, red bars its limits and gray the remaining directory paths. The junction is about 31 m inside. Return via the north hall.');
  section.append(caption);
  return section;
}
