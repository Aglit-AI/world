// The base tiles merge features by render height and discard original tags.
// Fetch one bounded window of attributes, without persisting city profiles.
import {identity} from './details.js';
export function attributes(frame,refresh){
  let last,request,next=0,revision=0;
  const cells=new Map(),names=[];
  function reset(){
    request?.abort();last=null;cells.clear();names.length=0;revision++;
  }
  function follow(x,z){
    if(frame.home&&Math.abs(x)<340&&Math.abs(z)<290)return;
    const now=performance.now();
    if(now<next||last&&Math.hypot(x-last.x,z-last.z)<175)return;
    const [s,w]=frame.coords(x-285,z+285),[n,e]=frame.coords(x+285,z-285);
    if(w>e)return;
    last={x,z};next=now+25000;
    request?.abort();request=new AbortController();
    const {signal}=request,timer=setTimeout(()=>request?.signal===signal&&request.abort(),14500);
    const bounds=[s,w,n,e].map(v=>v.toFixed(5)).join(',');
    const data='[out:json][timeout:10];way[building]('+bounds+');out tags center 600;';
    fetch('https://overpass-api.de/api/interpreter?'+new URLSearchParams({data}),{signal,credentials:'omit',referrerPolicy:'no-referrer'})
      .then(r=>{if(!r.ok)throw Error();return r.json()}).then(result=>{
        if(signal.aborted||!Array.isArray(result.elements))return;
        cells.clear();names.length=0;
        for(const {tags:t,center} of result.elements){
          if(!t||!center||!Number.isFinite(center.lat+center.lon))continue;
          const [a,b]=frame.position(center.lat,center.lon);
          const name=t.name?.trim().slice(0,110);
          if(name)names.push([name,a,b,/hall|tower|museum|library|church|temple|theatre|palace|cathedral/i.test(name),'building']);
          const k=Math.floor(a/32)+','+Math.floor(b/32);
          if(!cells.has(k))cells.set(k,[]);
          cells.get(k).push({a,b,t,name});
        }
        revision++;refresh();
      }).catch(()=>{if(request.signal===signal){last=null;next=performance.now()+90000}})
      .finally(()=>clearTimeout(timer));
  }
  function match(h,inside){
    if(h.lift||h.inferred||!cells.size)return h;
    let best,limit=Math.min(36,Math.max(4,Math.sqrt(h.size)*.45));
    // OSM returns the centre of the bounds. It may lie outside an L-shaped
    // footprint or in an open courtyard, far from the vertex average.
    const xs=h.rim[0].map(p=>p[0]),zs=h.rim[0].map(p=>p[1]);
    const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
    const i=Math.floor(x/32),j=Math.floor(z/32);
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      for(const p of cells.get(u+','+v)||[]){
        const d=Math.hypot(p.a-x,p.b-z);
        if(d>=limit||d>2&&(!inside(p.a,p.b,h.rim[0])||h.rim.slice(1).some(r=>inside(p.a,p.b,r))))continue;
        best=p;limit=d;
      }
    }
    if(!best)return h;
    const {name,t}=best;
    const info=identity({class:t.building,subclass:t.amenity||t.tourism,name});
    const b={...h,tagged:true,name:name||h.name,metadata:{...h.metadata,year:parseInt(t.start_date,10)||h.metadata?.year,
      'building:material':t['building:material']||h.metadata?.['building:material']}};
    if(info&&(!b.kind||b.kind==='school')){b.kind=info.kind;b.style=info.style}
    const levels=Number(t['building:levels']),height=Number(t.height?.replace(/\s*m$/,''));
    if(levels>=1&&levels<=150)b.levels=Math.round(levels);
    if(height>=3&&height<=850)b.height=height;
    else if(b.levels&&h.height===5)b.height=b.levels*3.35+1;
    if(info?.kind==='residential'&&h.size>480&&b.height<45){
      b.residential=true;
      if(!levels&&!height&&(h.height===5||h.quad&&h.levels)){
        b.levels=Math.min(7,Math.max(3,Math.round(Math.sqrt(h.size)/16)));
        b.height=b.levels*3.25+1;
      }
    }
    b.pitched=b.height<16;
    b.shape=t['roof:shape']||b.shape;
    b.roofHeight=Number(t['roof:height'])||b.roofHeight;
    const paint=v=>/^#[0-9a-f]{6}$/i.test(v)?v:({brick:'#ac6451',stone:'#d1ba93',red:'#ad503b',tiles:'#ae573b',sandstone:'#d6b98b',concrete:'#bcb7ac'})[v];
    b.colour=paint(t['building:colour']||t['building:material'])||b.colour;
    b.tile=paint(t['roof:colour']||t['roof:material'])||b.tile;
    return b;
  }
  return {follow,match,reset,names,get revision(){return revision}};
}
