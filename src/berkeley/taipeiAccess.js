// Reference diagrams only. The player stays in the existing B1 scene.
// The same local frame as the floor map keeps compass and scale consistent.
export function taipeiAccess(entries,local,select){
  const root=document.createElement('details');
  root.style.cssText='padding:8px;margin:8px 0;border:1px solid currentColor;border-radius:8px';
  function add(tag,text){
    const el=document.createElement(tag);
    el.textContent=text;root.append(el);return el;
  }
  add('summary','Y3 and Y5 · Street and stair plans').style.cssText='cursor:pointer;font-weight:600;padding:6px 0';
  const options=entries.filter(e=>e.accessPlan);
  const buttons=options.map(e=>{
    const b=add('button',e.name+' · '+e.accessPlan.destination);
    b.type='button';b.style.cssText='width:50%;min-height:44px;font-size:13px;cursor:pointer';
    b.onclick=()=>select(e);
    return b;
  });
  const ns='http://www.w3.org/2000/svg',map=document.createElementNS(ns,'svg');
  map.setAttribute('viewBox','0 0 320 190');map.setAttribute('role','img');
  map.style.cssText='display:block;width:100%;max-height:240px;background:#f6f2e5;margin:8px auto';
  root.append(map);
  const key=add('div','');
  key.setAttribute('aria-live','polite');
  add('p','Dashed lines show stairs. The green street path passes above them. Elevations are unknown. The stairs and Qsquare entrances are outside the playable area.');
  const link=add('a','Qsquare access guide ↗');
  link.href='https://www.qsquare.com.tw/traffic-public.php';
  link.target='_blank';link.rel='noopener noreferrer';
  function draw(tag,attrs,label){
    const node=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    if(label)node.textContent=label;
    map.append(node);
  }
  function show(e){
    if(!e.accessPlan)return;
    buttons.forEach((b,i)=>{
      const on=e===options[i];
      b.setAttribute('aria-pressed',String(on));
      b.style.background=on?'#164964':'#e2e9ec';b.style.color=on?'white':'#193344';
    });
    const {branch,landing,facade,sidewalk,destination}=e.accessPlan;
    const points=[branch,...landing,[e.lat,e.lon],facade,sidewalk].map(p=>local(...p));
    const xs=points.map(p=>p.x),zs=points.map(p=>p.z);
    const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2;
    // Both plans have the same scale, eight SVG units per metre.
    const xy=points.map(p=>[160+(p.x-cx)*8,95+(p.z-cz)*8]);
    map.replaceChildren();
    map.setAttribute('aria-label',e.name+' · North up · Two stair flights and a landing. Green marks the surface approach.');
    const stair='#934024',street='#136453',lower='#24557c';
    for(const [i,j,color,dash] of [[0,1,stair,true],[1,2,lower],[2,3,stair,true],[3,4,street],[4,5,street]]){
      // Knock out the lower stair where the sidewalk passes above it.
      if(color===street)draw('line',{x1:xy[i][0],y1:xy[i][1],x2:xy[j][0],y2:xy[j][1],
        stroke:'#f6f2e5','stroke-width':10});
      draw('line',{x1:xy[i][0],y1:xy[i][1],x2:xy[j][0],y2:xy[j][1],stroke:color,
        'stroke-width':4,'stroke-dasharray':dash?'6 4':'none'});
    }
    for(const [i,n,color] of [[0,'1',lower],[1,'2',lower],[2,'3',lower],[3,'4',street],[5,'5',street]]){
      const [x,y]=xy[i];
      draw('circle',{cx:x,cy:y,r:10,fill:color,stroke:'white'});
      draw('text',{x,y:y+4,fill:'white','text-anchor':'middle','font-size':12},n);
    }
    draw('text',{x:276,y:22,fill:'#193344','font-size':14},'↑ N');
    draw('path',{d:'M12 161v6h40v-6',fill:'none',stroke:'#193344','stroke-width':2});
    draw('text',{x:22,y:183,fill:'#193344','font-size':12},'5 m');
    key.textContent=e.name+' · '+destination+' access. 1 Mall stair foot · 2–3 Intermediate landing · 4 Street entrance · 5 Sidewalk.';
  }
  show(options[0]);
  return {root,show};
}
