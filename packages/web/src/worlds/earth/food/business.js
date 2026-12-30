import { t, htmlText as msg, locale, number } from '../../../i18n.js';
import { nearestBusiness } from './businessMatch.js';
import { dialogueChoice } from '../../../ui/worldMenu.js';

import { foodRecorded, recordFood } from '../../../journal/fieldJournal.js';
import { G } from '../../../core.js';
import { branches } from './businessCatalog.js';

const symbols={
  food:'M4 3v6q0 4 4 4t4-4V3M8 3v18M20 21V3q-5 2-5 11h5',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  door:'M2 21h20M5 21V5l10-2v18M15 6h4v15m-8-8h.5'
};

const nodes=new Map(branches.filter(b=>b.node!=null).map(b=>[b.node,b]));
function findBranch(name,info,coords){
  const exact=nodes.get(Number(info.node));
  if(exact)return exact;
  if(coords?.length!==2||!coords.every(Number.isFinite))return;
  const [lat,lon]=coords;
  // Short-range distance in metres, including corners across the date line.
  const east=111320*Math.cos(lat*Math.PI/180);
  return nearestBusiness(name,info,branches,b=>
    Math.hypot((lat-b.lat)*111320,((lon-b.lon+540)%360-180)*east));
}

function week(record) {
  const now=new Date();
  const local=new Intl.DateTimeFormat('en-US',{timeZone:record.timeZone,weekday:'short',hour:'numeric',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const get=type=>local.find(p=>p.type===type).value;
  const today=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(get('weekday'));
  const hour=new Intl.DateTimeFormat(locale,{timeZone:'UTC',hour:'numeric',minute:'2-digit'});
  const dayName=new Intl.DateTimeFormat(locale,{timeZone:'UTC',weekday:'long'});
  const time=h=>hour.format(Date.UTC(2026,0,4,0,h*60));
  const [open,close]=record.schedule(today);
  const current=Number(get('hour'))+Number(get('minute'))/60;
  const status=current>=open&&current<close?
    t('biz.until','Usually open until {time}',{time:time(close)}):t('biz.closed','Usually closed now');
  const rows=[1,2,3,4,5,6,0].map(day=>{
    const [a,b]=record.schedule(day);
    return '<div class="biz-row'+(day===today?' current':'')+'"><strong>'+dayName.format(Date.UTC(2026,0,4+day))+'</strong><span>'+time(a)+' – '+time(b)+'</span></div>';
  }).join('');
  return {status,rows};
}

// Resolve links only when a player opens a named storefront.

function webLink(value){
  if(!value||typeof value!=='string')return;
  try{
    const url=new URL(value.trim().replace(/^www\./i,'https://www.'));
    if(['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&url.hostname.includes('.'))return url;
  }catch{}
}

function businessDetails(record,info){
  const street=[info.number,info.street].filter(Boolean).join(' ');
  const address=record?.address||[info.street&&street,info.city,info.region,info.postcode,info.country].filter(Boolean).join(', ');
  const cuisine=info.cuisine?.replaceAll('_',' ').split(';').filter(Boolean).slice(0,4).join(' · ');
  const website=record&&!record.listing?new URL(record.menu).origin:webLink(info.website)?.href;
  const details=[cuisine,!record&&address,info.phone].filter(Boolean);
  return {website,details};
}

const loadExamples=()=>import('./foodExamples.js').catch(()=>import('./foodExamples.js?retry='+Date.now()));
const foodTypes=new Set(['cafe','restaurant','fast_food','food_court','ice_cream','bakery','pastry','coffee','tea','bubble_tea','noodles','icecream']);
function isFoodVenue(info){
  return [info.amenity,info.kind,info.style,info.theme].some(type=>foodTypes.has(type))&&
    !['bar','biergarten','pub','wine'].includes(info.style);
}

export function storefront(name,enter,inferred,info={},coords) {
  const record=findBranch(name,info,coords);
  if(record?.displayName)name=record.displayName;
  const examples=!record?.loadItems&&isFoodVenue(info);
  const country=examples?G.sys.real?.arrivalCountry:null;
  const loadItems=record?.loadItems||(examples?()=>loadExamples().then(m=>m.examples(name,info,country,coords)):null);
  const hours=record?.schedule?week(record):null;
  const pages=[];
  let summary=t('biz.welcome','Welcome to {name}.',{name});
  if(record)summary=hours?record.address+' · '+hours.status:record.address;
  if(loadItems){
    const title=examples?t('biz.examples','Examples'):t('biz.menu','Menu');
    const ask=examples?t('biz.askExamples','Show me example dishes'):t('biz.askMenu','Can I see the menu?');
    const heading=examples?msg('biz.illustrative','Illustrative only'):msg('biz.sample','Menu highlights');
    pages.push([title,ask,
      '<div class="dish-layout"><div class="dish-picks"><h3>'+heading+'</h3>'+
      '<div class="dish-list scroll"></div></div><div class="dish-detail">'+
      '<div class="dish-stage"></div><div class="dish-name" aria-live="polite"></div>'+
      '<div class="dish-help" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 15l-3 3 3 3M6 18h6c5 0 10-2 10-6s-5-6-10-6S2 8 2 12q0 2 2 3"/></svg>'+
      msg('biz.rotate','Drag to rotate')+'</div></div></div>',record?.menu||webLink(info.menu)?.href,'food',record?.listing]);
  }
  if(hours||info.hours){
    const rows=hours?hours.rows:'<p>'+msg('biz.mappedHours','{hours}',{hours:info.hours})+'</p>';
    pages.push([t('biz.hours','Hours'),t('biz.askHours','When are you open?'),
      '<h4>'+msg('biz.local','Local time')+'</h4>'+rows+'<p>'+msg('biz.holiday','Holiday hours may vary.')+'</p>',record?.hours,'clock']);
  }
  if(enter){
    const note=inferred?t('biz.inferred','The room behind this door is estimated from the building footprint.'):
      t('biz.art','This café has an illustrative interior made for World.');
    pages.push([t('biz.inside','Inside'),t('biz.askInside','What’s it like inside?'),
      '<p>'+note+'</p>',null,'door']);
  }
  return {name,summary,pages,enter,examples,links:businessDetails(record,info),tab:0,loadItems,selected:0};
}

export function businessChat(host,visit){
  host.innerHTML='<section class="biz-chat scroll" role="dialog" aria-labelledby="biz-name">'+
    '<div class="dlg-choices on"></div><div class="dlg"><div class="dlg-plate" id="biz-name"></div><div class="dlg-text"></div></div></section>';
  host.querySelector('.dlg-plate').textContent=visit.name;
  const {website,details}=visit.links;
  host.querySelector('.dlg-text').textContent=[visit.summary,...details].join('\n');
  const list=host.querySelector('.dlg-choices');
  function reply(label,act,arg){
    const button=dialogueChoice(list.childElementCount,label);
    button.dataset.act=act;
    if(arg!==undefined)button.dataset.arg=arg;
    list.append(button);
    return button;
  }
  visit.pages.forEach(([,question],i)=>reply(question,'bizPage',i));
  if(website)reply(t('biz.website','Website'),'bizLink','website').title=new URL(website).hostname;
  if(visit.enter)reply(t('biz.enter','Open the door'),'bizEnter');
  reply(t('biz.bye','Goodbye'),'dismiss');
  list.children[visit.tab]?.focus({preventScroll:true});
}

let viewer,observer;
export function closeBusinessView(){
  observer?.disconnect();
  observer=null;
  viewer?.dispose();
  viewer=null;
}

export function businessPage(host,visit){
  closeBusinessView();
  const [, ,content,url,kind,listing]=visit.pages[visit.tab];
  host.innerHTML='<div class="biz-tabs"></div><div class="scroll biz-content biz-'+kind+'">'+content+
    (kind!=='door'?'':'<button class="btn gold" data-act="bizEnter">'+msg('biz.enter','Open the door')+'</button>')+
    '</div><footer class="biz-foot"><span></span>'+
    (url?'<a target="_blank" rel="noopener noreferrer" >'+(visit.examples&&kind==='food'?msg('biz.menuLink','View menu ↗'):listing?msg('biz.listing','View menu listing ↗'):msg('biz.source','View official site ↗'))+'</a>':'')+'</footer>';
  if(url)host.querySelector('.biz-foot a').href=url;
  host.querySelector('.biz-foot span').textContent=visit.summary;
  const tabs=host.querySelector('.biz-tabs');
  visit.pages.forEach(([title],i)=>{
    const button=document.createElement('button');
    const icon=symbols[visit.pages[i][4]];
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>';
    button.append(title);
    button.className='biz-tab';
    button.setAttribute('aria-pressed',String(i===visit.tab));
    button.dataset.act='bizPage';
    button.dataset.arg=i;
    tabs.append(button);
  });
  tabs.children[visit.tab].focus({preventScroll:true});
  const stage=host.querySelector('.dish-stage');
  if(!stage)return;
  loadMenu(stage,host,visit);
}

async function loadMenu(stage,host,visit){
  stage.setAttribute("aria-busy","true");
  const list=host.querySelector('.dish-list');
  list.textContent=t('biz.loading','Loading menu…');
  let items;
  try{
    items=await visit.loadItems();
  }catch(error){
    console.warn("[World] Menu unavailable",error);
    if(!stage.isConnected)return;
    const retry=document.createElement('button');
    retry.className='btn gold';
    retry.dataset.act='bizPage';
    retry.dataset.arg=visit.tab;
    retry.textContent=t('biz.retry','Try again');
    const message=document.createElement('p');
    message.setAttribute('role','alert');
    message.textContent=t('biz.unavailable','Couldn’t load the menu.');
    stage.closest('.biz-content').replaceChildren(message,retry);
    return;
  }finally{
    stage.removeAttribute("aria-busy");
  }
  if(!stage.isConnected)return;
  list.replaceChildren();
  const label=host.querySelector('.dish-name');
  const record=document.createElement('button');
  record.className='btn gold';
  host.querySelector('.biz-foot span').replaceWith(record);
  function refresh(){
    const [name,id]=items[visit.selected];
    record.disabled=foodRecorded(id);
    record.textContent=record.disabled?t('journal.foodSaved','Recorded'):t('journal.recordFood','Record');
    record.setAttribute('aria-label',record.textContent+' · '+name);
  }
  record.onclick=()=>{
    if(!stage.isConnected)return;
    recordFood(items[visit.selected],visit);
    refresh();
  };
  function choose(index){
    visit.selected=index;
    refresh();
    label.textContent=items[index][0];
    Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    if(visible)show(index);
  }
  items.forEach(([name],index)=>{
    const button=document.createElement('button');
    const n=document.createElement('small');
    n.setAttribute('aria-hidden','true');
    n.textContent=number(index+1,{minimumIntegerDigits:2});
    button.append(n, name);
    button.onclick=()=>choose(index);
    list.append(button);
  });
  let visible=false,request=0,procedural,rendered=-1;
  async function show(index){
    const requestId=++request;
    if(viewer&&rendered===index)return;
    const id=items[index][1];
    const generated=id.endsWith('/plain/none')?'classic':id.includes('/')?'recipe':'base';
    try{
      if(!viewer||generated!==procedural){
        // Start shared geometry and the selected builder in the same round trip.
        const base=import('./foodBase.js');
        const builder=generated==='classic'?import('./foodBasics.js'):
          generated==='recipe'?import('./foodModels.js'):base;
        const [{foodViewer}]=await Promise.all([builder,base]);
        if(requestId!==request||!visible||!stage.isConnected||observer!==watch)return;
        viewer?.dispose();
        viewer=foodViewer(stage,items,t('biz.rotate','Drag to rotate'));
        procedural=generated;
      }
      viewer.select(index);
      rendered=index;
      host.querySelector('.dish-help').hidden=false;
    }catch(error){
      if(requestId!==request||!stage.isConnected||observer!==watch)return;
      console.warn('[World] Dish preview unavailable',error);
      viewer?.dispose();
      viewer=null;
      host.querySelector('.dish-help').hidden=true;
    }
  }
  choose(visit.selected);
  const selected=list.children[visit.selected];
  if(visit.selected)document.fonts.ready.then(()=>{
    if(selected.isConnected&&selected.getAttribute('aria-pressed')==='true')
      selected.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  });
  const watch=observer=new IntersectionObserver(([entry])=>{
    if(observer!==watch||!stage.isConnected)return;
    visible=entry.isIntersecting;
    if(visible)show(visit.selected);
    else request++;
  });
  watch.observe(stage);
}
