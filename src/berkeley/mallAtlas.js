import {fold} from './search.js';

// Only requested by an open atlas. Missing city data leaves the others usable.
export async function mallDestinations(){
  const modules=await Promise.allSettled([
    import('./mallTokyo.js').then(m=>m.mallTokyo),
    import('./mallTaipei.js').then(m=>m.mallTaipei),
    import('./mallSeoul.js').then(m=>m.mallSeoul)
  ]);
  const items=[];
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
    <div></div><p></p>
    <a target="_blank" rel="noopener noreferrer">Map source ↗</a>
    <button type="button" class="atlas-option">Back to results</button>`;
  const first=mall.entrances[0],svg=box.querySelector('svg');
  box.querySelector('strong').textContent=mall.city+' · B1 · '+first.name;
  svg.setAttribute('aria-label',mall.name+' underground paths, north up');
  const paths=mall.paths.filter(p=>p.level===-1);
  const shops=mall.shops.filter(p=>p.level===-1);
  const aspect=Math.cos(first.lat*Math.PI/180);
  const xy=(lat,lon)=>[(lon-first.lon)*aspect,first.lat-lat];
  const lines=paths.map(p=>p.points.map(([lat,lon])=>xy(lat,lon)));
  const dots=[...shops,...mall.entrances].map(p=>xy(p.lat,p.lon));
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
  dots.forEach((point,i)=>{
    const dot=document.createElementNS(svg.namespaceURI,'circle');
    const [x,y]=project(point);
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    dot.setAttribute('r',i===shops.length?6:3);
    dot.setAttribute('fill',i<shops.length?'#984009':'#00705a');
    svg.append(dot);
  });
  box.querySelector('div').textContent='Green entrances · Large dot marks arrival'+(shops.length?' · Brown shops':'');
  box.querySelector('p').textContent=mall.note;
  box.querySelector('a').href=mall.source;
  box.querySelector('button').onclick=back;
  return box;
}
