import {inventory} from './food-inventory.js';
import {recipe,words,families} from '../src/worlds/earth/food/foodCatalog.js';
import {foodViewer} from '../src/worlds/earth/food/foodModels.js';

const el=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('en');
const data=await inventory();
const {foods,coverage,menus}=data;
const countries=new Map(coverage.map(c=>[c.code,c.name]));
const restaurants=new Map(menus.map(m=>[m.node,m]));
const byId=new Map(foods.map(f=>[f.id,f]));
const category=el('category'),search=el('search'),scope=el('scope'),list=el('results');
const fields=['form','main','finish'].map(el);
const items=[[]];
let viewer,rows=[],offset=0,current;
const size=40;
const normalize=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[-/]/g,' ');
const assigned=f=>f.menus.length||f.regions.length||f.areas.length||f.examples.length;
const index=new Map(foods.map(f=>[f.id,normalize([f.id,f.name,...f.aliases,f.category,...f.regions,
  ...f.regions.map(code=>countries.get(code)),...f.areas,...f.menus.map(node=>restaurants.get(node).name),
  ...f.examples,f.note].join(' '))]));
const regional=coverage.filter(c=>c.dishes.length);
el('summary').textContent=fmt(foods.length)+' models · '+menus.length+' sourced menus · '+regional.length+' of '+coverage.length+' regions with examples';
for(const name of new Set(foods.map(f=>f.category)))category.add(new Option(name,name));
const filters=new Map([
  ['',()=>true],['hand',f=>f.builder!=='recipe'],['variant',f=>f.builder==='recipe'],
  ['menu',f=>f.menus.length],['example',f=>f.regions.length||f.areas.length||f.examples.length],
  ['unused',f=>!assigned(f)]
]);
function group(label,entries){
  const box=document.createElement('optgroup');
  box.label=label;
  for(const [key,name,fn] of entries){
    box.append(new Option(name,key));
    filters.set(key,fn);
  }
  scope.append(box);
}
group('Sourced menus',menus.map(m=>['menu'+m.node,m.name,f=>f.menus.includes(m.node)]));
group('Local examples',data.areas.map(a=>[a.name,a.name,f=>f.areas.includes(a.name)]));
group('Regional examples',regional.sort((a,b)=>a.name.localeCompare(b.name)).map(c=>[c.code,c.name,f=>f.regions.includes(c.code)]));
el('missing').textContent=coverage.filter(c=>!c.dishes.length).map(c=>c.name).sort().join(' · ');
el('gapCount').textContent=(coverage.length-regional.length)+' regions without a dedicated selection';
function page(){
  list.replaceChildren();
  for(const f of rows.slice(offset,offset+size)){
    const button=document.createElement('button'),sub=document.createElement('span');
    button.textContent=f.name;
    sub.textContent=f.category+' · '+(f.menus.length?'Menu':assigned(f)?'Example':'Library');
    button.append(sub);
    button.setAttribute('aria-pressed',String(f.id===current));
    button.onclick=()=>select(f);
    list.append(button);
  }
  list.scrollTop=0;
  if(!rows.length)list.textContent='No matches. Try another ingredient or clear a filter.';
  el('count').textContent=rows.length?(offset+1)+'–'+Math.min(offset+size,rows.length)+' of '+fmt(rows.length):'0 results';
  el('prev').disabled=!offset;
  el('next').disabled=offset+size>=rows.length;
}
function filter(){
  const terms=normalize(search.value).split(/\s+/).filter(Boolean);
  const include=filters.get(scope.value);
  rows=foods.filter(f=>(!category.value||category.value===f.category)&&include(f)&&terms.every(term=>index.get(f.id).includes(term)));
  offset=0;
  el('shuffle').disabled=!rows.length;
  el('detail').hidden=!rows.length;
  if(rows.length)reveal(rows.find(f=>f.id===current)||rows[0]);
  else page();
}
function link(text,href){
  const a=document.createElement('a');
  a.href=href;a.textContent=text;a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function select(f){
  current=f.id;
  const r=recipe(f.id);
  el('group').textContent=f.category+'  /  '+(f.builder==='recipe'?'Recipe variation':'Handcrafted');
  el('title').textContent=f.name;
  el('key').textContent=f.id;
  el('copy').textContent='Copy ID';
  el('fields').hidden=!r||!f.main;
  if(r&&f.main)fields.forEach((field,i)=>{
    const family=families[r.group];
    const options=[family.forms,family.mains,family.finishes][i];
    field.replaceChildren(...options.map(v=>new Option(words(v),v)));
    field.value=f.id.split('/')[i];
  });
  const info=el('info');
  info.replaceChildren();
  function line(label,value){
    const p=document.createElement('p'),b=document.createElement('strong');
    b.textContent=label+'  ·  ';p.append(b,value);info.append(p);
  }
  if(f.note)line('Journal',f.note);
  if(f.reference)info.append(link('Read the source ↗',f.reference));
  for(const node of f.menus){
    const m=restaurants.get(node);
    line('Menu',link(m.name+' — '+m.items.find(item=>item.id===f.id).name+' ↗',m.source));
  }
  const places=[...f.areas,...f.regions.map(code=>countries.get(code))];
  if(places.length)line('Regional examples',places.join(', '));
  else if(f.examples.length)line('Examples','Selected by cuisine or venue type.');
  if(!assigned(f))line('Library','No menu or regional selection yet.');
  items[0]=[f.name,f.id];
  try{
    viewer??=foodViewer(el('view'),items,'Drag or use arrow keys to rotate');
    viewer.select(0);
  }catch(error){
    console.warn(error);el('view').textContent='3D preview unavailable. Open in a WebGL browser.';
  }
  if(location.protocol!=='file:')history.replaceState(null,'','#'+f.id);
  Array.from(list.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(rows[offset+i].id===f.id)));
}
function reveal(f){
  const i=rows.indexOf(f);
  offset=Math.floor(i/size)*size;
  page();
  select(f);
  list.scrollTop=list.children[i-offset].offsetTop-list.firstElementChild.offsetTop;
}
for(const field of fields)field.onchange=()=>{
  const f=byId.get(fields.map(v=>v.value).join('/'));
  if(!rows.includes(f)){search.value=scope.value=category.value='';rows=foods}
  reveal(f);
};
el('prev').onclick=()=>{offset-=size;page()};
el('next').onclick=()=>{offset+=size;page()};
search.oninput=category.onchange=scope.onchange=filter;
el('shuffle').onclick=()=>reveal(rows[Math.floor(Math.random()*rows.length)]);
el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(current);el('copy').textContent='Copied'}
  catch{getSelection().selectAllChildren(el('key'));el('copy').textContent='ID selected'}
};
el('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='world-food-registry.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
};
current=byId.has(location.hash.slice(1))?location.hash.slice(1):'pyongyang-onban/plain/none';
filter();
