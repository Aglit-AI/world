import {downtownBerkeley as layout} from '../worlds/earth/regions/us/berkeley/downtownBerkeley.js';
import {indoorLevels} from '../worlds/earth/architecture/indoorLevels.js';
import {projection} from '../worlds/earth/geography/projection.js';

export const station={name:layout.name,key:'downtown berkeley bart station transit train subway floor map',
  loc:layout.nodes.gate.slice(0,2),category:'Transit'};

// A fresh local projection keeps the plan independent of travel or a remote
// player's frame. Use a relative datum only. No underground travel is implied.
export function stationMap(select,back){
  const plan=indoorLevels(projection(),()=>0,layout);
  const box=document.createElement('section');
  box.setAttribute('aria-label',plan.name+' station plan');
  box.style.cssText='font:14px/1.4 system-ui;color:var(--ink);padding:0 3px 10px';
  box.innerHTML=`
    <div class="atlas-browse" role="group" aria-label="Station level" style="justify-content:space-between"></div>
    <svg viewBox="0 0 300 146" role="img" style="width:100%;max-height:235px;display:block;background:#f6f2e5;border-radius:12px;margin-top:6px">
      <text x="12" y="20" font-size="12" fill="#43516b">← North</text>
      <g stroke-width="5" stroke-linecap="round"></g>
      <g font-size="14" font-weight="700" fill="#253653" text-anchor="middle"></g>
    </svg>
    <div role="status" style="padding:.4em 0;font-weight:600"></div>
    <div class="atlas-browse" role="group" aria-label="Select a street entrance"></div>
    <p style="margin:.5em 0">Solid lines show mapped passages. Dashes show stairs. Depths are estimates. Only part of the station is mapped.</p>
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">© OpenStreetMap contributors</a>
    <button type="button" class="atlas-option">Back to places</button>`;
  const [tabs,entries]=box.querySelectorAll('.atlas-browse');
  const svg=box.querySelector('svg'),[lines,labels]=svg.querySelectorAll('g');
  const status=box.querySelector('[role=status]');
  box.querySelector('.atlas-option').onclick=back;
  function button(parent,text,run){
    const el=document.createElement('button');
    el.type='button';el.textContent=text;el.onclick=run;parent.append(el);
    return el;
  }
  // Rotate the north–south axis to fit a phone sidebar. One uniform scale
  // preserves the bends and the short spur through the fare gate.
  const first=plan.points.get('B1'),scale=244/(plan.points.get('B3').z-first.z);
  const xy=p=>[28+(p.z-first.z)*scale,110-(p.x-first.x)*scale];
  function shape(parent,tag,attrs){
    const el=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    parent.append(el);return el;
  }
  const pieces=plan.segments.map(({a,b,kind})=>{
    const [x1,y1]=xy(a),[x2,y2]=xy(b);
    const el=shape(lines,'line',{x1,y1,x2,y2});
    if(kind==='steps')el.setAttribute('stroke-dasharray','2 7');
    return {a,b,el};
  });
  const dots=[];
  for(const [key,name,dy] of [['B1','B1',21],['B3','B3',23],['gate','Fare gate',30],['platform','Platform stairs',-27]]){
    const point=plan.points.get(key),[x,y]=xy(point);
    const dot=shape(labels,'circle',{cx:x,cy:y,r:5,stroke:'white','stroke-width':2});
    shape(labels,'text',{x,y:y+dy}).textContent=name;
    dots.push({dot,point});
  }
  const controls=new Map();
  function show(level){
    for(const [id,tab] of controls)tab.setAttribute('aria-pressed',String(id===level));
    for(const {a,b,el} of pieces){
      // Null-level bends belong to the street-to-concourse stairs.
      const active=a.level===level||b.level===level||(level!==-2&&(a.level==null||b.level==null));
      el.setAttribute('stroke',active?'#00766f':'#bec6cc');
    }
    for(const {point,dot} of dots)dot.setAttribute('fill',point.level===level?'#b74821':'#4d5c71');
    const depth=Math.abs(plan.levels[level].offset);
    status.textContent=level===0?'Street · Entrances B1 and B3':
      plan.levels[level].name+' · About '+depth+' m below street';
    svg.setAttribute('aria-label',status.textContent+'. Stairs from B1 and B3 connect to the concourse. The platform stairs are beyond the fare gate.');
  }
  for(const level of [0,-1,-2])controls.set(level,button(tabs,plan.levels[level].name,()=>show(level)));
  for(const entry of plan.entries){
    button(entries,'Select '+entry.key,()=>{
      select({name:plan.name+' · '+entry.key,loc:layout.nodes[entry.key].slice(0,2)});
    });
  }
  show(-1);
  return box;
}
