// Spatially index only the active map window. A busy plaza should produce
// one arrival, not a sequence of names as the player turns in place.
export function arrivals(frame,roads,list,points,show){
  const bins=new Map(),recent=new Map();
  let version=-1,active,last,next=0,cooldown=0;
  const bin=(x,z)=>Math.floor(x/80)*65536+Math.floor(z/80);
  function add(name,x,z,r,shop=false){
    if(!name||!Number.isFinite(x+z))return;
    const key=bin(x,z);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({name,x,z,r,shop,id:name.toLowerCase().trim()});
  }
  function rebuild(){
    version=roads.coverVersion;bins.clear();
    if(frame.home){
      for(const b of list)if(b.name){
        if(b.front)add(b.name,b.front.a,b.front.c,22);
        else add(b.name,b.x,b.z,Math.min(40,b.radius+10));
      }
      for(const [name,x,z] of points)add(name,x,z,12);
    }
    for(const [name,x,z,major,type] of roads.names()){
      if(type==='skip')continue;
      add(name,x,z,type==='place'?65:major?30:type==='shop'?23:10,type==='shop');
    }
  }
  let cached,request,serial=0;
  async function locality(x,z,known){
    const [lat,lon]=frame.coords(x,z);
    if(known)return (cached={lat,lon,parts:known}).parts;
    if(frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355)return ['Berkeley','California','United States'];
    if(cached&&Math.hypot(lat-cached.lat,lon-cached.lon)<.009)return cached.parts;
    if(location.protocol==='file:')return [];
    request=new AbortController();
    const {signal}=request,timer=setTimeout(()=>request?.signal===signal&&request.abort(),1800);
    try{
      const r=await fetch('https://photon.komoot.io/reverse?lat='+lat.toFixed(3)+'&lon='+lon.toFixed(3)+'&lang=en&limit=1',{signal,referrerPolicy:'no-referrer'});
      if(!r.ok)return [];
      const p=(await r.json()).features?.[0]?.properties;
      if(!p||signal.aborted)return [];
      const parts=[p.city||p.town||p.village||p.county,p.state||p.province,p.country].filter(Boolean);
      cached={lat,lon,parts};return parts;
    }catch{return []}finally{clearTimeout(timer)}
  }
  function announce(name,x,z,known){
    const ticket=++serial;
    request?.abort();
    const now=performance.now();
    cooldown=now+6500;last={x,z};active=null;
    for(const [id,time] of recent)if(now-time>60000)recent.delete(id);
    if(!name)return;
    recent.set(name.toLowerCase().trim(),now);
    locality(x,z,known).then(parts=>{
      if(ticket!==serial)return;
      const sub=[...new Set(parts)].filter(p=>p.toLowerCase()!==name.toLowerCase());
      show(name,sub.join(', '));
    });
  }
  // Street-level names can change more often than the large arrival banner.
  // Keep the current storefront until a different one is clearly closer.
  let frontVersion=-1,fronts=[],label;
  function storefront(x,z){
    if(frontVersion!==roads.generation){
      frontVersion=roads.generation;fronts=roads.venues();
    }
    let name='',score=25;
    function consider(n,a,b){
      const d=Math.hypot(a-x,b-z)-(n===label?.textContent?3:0);
      if(d<score){score=d;name=n}
    }
    for(const [n,a,b] of fronts)consider(n,a,b);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const p of bins.get(bin(x,z)+i*65536+j)||[])if(p.shop)consider(p.name,p.x,p.z);
    if(!name&&!label)return;
    if(!label){
      label=document.createElement('div');
      Object.assign(label.style,{position:'fixed',top:'21%',left:'50%',transform:'translateX(-50%)',zIndex:'3',
        pointerEvents:'none',maxWidth:'65vw',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',
        padding:'4px 12px',background:'#172639cc',borderRadius:'13px',font:'600 13px system-ui',color:'#fff1c2'});
      document.body.append(label);
    }
    if(label.textContent!==name)label.textContent=name;
    label.hidden=!name;
  }
  function hide(){if(label)label.hidden=true}
  function follow(x,z){
    const now=performance.now();
    if(now<next)return;
    next=now+260;
    if(version!==roads.coverVersion)rebuild();
    storefront(x,z);
    if(now<cooldown)return;
    if(last&&Math.hypot(x-last.x,z-last.z)<15)return;
    if(active&&Math.hypot(x-active.x,z-active.z)<active.r+10)return;
    let best=null,score=Infinity;
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const rows=bins.get(bin(x,z)+u*65536+v);
      if(!rows)continue;
      for(const p of rows){
        const d=Math.hypot(x-p.x,z-p.z);
        if(p.shop||d>p.r||now-(recent.get(p.id)??-Infinity)<60000)continue;
        const s=d+(p.r===65?16:p.r===10?6:0);
        if(s<score){score=s;best=p}
      }
    }
    if(best){announce(best.name,x,z);active=best}
  }
  return {follow,announce,hide};
}
