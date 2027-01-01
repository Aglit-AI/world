import {utilitySites} from '../worlds/earth/streets/roadSigns.js';
// Supplemental OSM ways share the existing, cached street window. Keep the
// vector tile authoritative for topology and usable before any reply arrives.
import {carriageway} from './roadLayout.js';
import {roadDividers} from './roadDividers.js';

export function drivingQuery(bounds){
  return '(way[highway~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$|^(residential|unclassified|raceway)$"]'+
    '[~"^(lanes|maxspeed|width|turn:lanes|sidewalk(:(both|left|right))?(:surface)?|kerb:(left:|right:|both:)?colour)$"~"."];way[barrier~"^(guard_rail|jersey_barrier)$"];);out geom('+bounds+') 160;'+
    '(node[power=pole];node[man_made=utility_pole];);out body 180;'+
    '(way[power=minor_line];way[communication=line][location=overhead];);out geom('+bounds+') 80;';
}

export function postedSpeed(value){
  const m=String(value??'').trim().match(/^(\d{1,3})\s*(mph|km\/h|kmh|kph)?$/i);
  const kmh=m&&Number(m[1])*(m[2]?.toLowerCase()==='mph'?1.609344:1);
  return kmh>0&&kmh<=200?kmh:0;
}
function lanes(value){
  const n=Number(value);
  return Number.isInteger(n)&&n>=1&&n<=8?n:0;
}
function profile(t){
  const ramp=/_link$/.test(t.highway);
  const kind=/^(residential|unclassified)$/.test(t.highway)?'minor':t.highway.replace(/_link$/,'');
  const reverse=t.oneway==='-1';
  const one=reverse||/^(1|yes|true)$/.test(t.oneway)||
    (t.oneway==null&&(kind==='motorway'||t.junction==='roundabout'));
  const count=lanes(t.lanes),f=lanes(t['lanes:forward']),b=lanes(t['lanes:backward']);
  const split=f&&b&&f+b===count?f:0;
  const measure=String(t.width||'').match(/^(\d+(?:[.,]\d+)?)\s*(m|ft)?$/);
  const w=measure&&Number(measure[1].replace(',','.'))*(measure[2]==='ft'?.3048:1);
  const width=w>=5&&w<=25&&(!count||w>=count*2.65&&w<=count*4.5+2)?w:0;
  const limit=postedSpeed(t.maxspeed);
  const paint=side=>t['kerb:'+side+':colour']??t['kerb:both:colour']??t['kerb:colour'];
  const leftKerb=paint('left'),rightKerb=paint('right');
  function walk(side){
    const tag=t['sidewalk:'+side]??t['sidewalk:both']??t.sidewalk;
    const surface=t['sidewalk:'+side+':surface']??t['sidewalk:both:surface']??t['sidewalk:surface'];
    if(surface&&!/^(asphalt|concrete|concrete:plates|paving_stones|sett|paved|brick)$/.test(surface))return false;
    if(tag==null)return surface?true:undefined;
    if(tag==='yes'&&t.sidewalk==='yes'&&!t['sidewalk:'+side]&&!t['sidewalk:both'])return;
    return tag===side||tag==='both'||tag==='yes';
  }
  const leftWalk=walk('left'),rightWalk=walk('right');
  if(!count&&!width&&!limit&&!leftKerb&&!rightKerb&&leftWalk==null&&rightWalk==null)return;
  const turns=one&&count&&t['turn:lanes']?.split('|');
  return {kind,ramp,one,reverse,count,split,width,limit,leftKerb,rightKerb,leftWalk,rightWalk,layer:Number(t.layer)||0,
    tunnel:t.tunnel==='yes',bridge:!!t.bridge&&t.bridge!=='no',
    turns:turns?.length===count?turns:undefined};
}

const key=(i,j)=>i+','+j;
const cell=(x,z)=>key(Math.floor(x/128),Math.floor(z/128));
const bin=n=>Math.floor(n/16);
const original=new WeakMap();
export function roadEvidence(){
  let current=new Map(),previous=new Map();
  function replace(rows,frame,x,z){
    const cells=new Map(),grid=new Map(),barriers=new Map();
    const window={grid,barriers,profiles:new WeakMap()};
    window.utilities=new Map();
    for(const p of utilitySites(rows,frame,x,z)){
      const k=cell(p.x,p.z);
      cells.set(k,window);
      if(!window.utilities.has(k))window.utilities.set(k,[]);
      window.utilities.get(k).push(p);
    }
    let budget=12000;
    // Clipped geometry contains nulls outside the query. Never bridge gaps
    // or let a long, malformed segment allocate a global spatial index.
    for(const row of rows){
      const t=row.tags,path=row.geometry;
      if(row.type!=='way'||!Array.isArray(path)||!t||path.length>2048)continue;
      const rail=/^(guard_rail|jersey_barrier)$/.test(t.barrier);
      if(rail&&(Number(t.layer)||t.bridge||t.tunnel))continue;
      if(!rail&&(!t.highway||t.area==='yes'))continue;
      const p=rail?null:profile(t);
      if(!rail&&!p)continue;
      let last;
      for(const q of path){
        if(!q||!Number.isFinite(q.lat+q.lon)){last=null;continue}
        const point=frame.position(q.lat,q.lon),from=last;
        last=point;
        if(!from)continue;
        const [a,b]=from,dx=point[0]-a,dz=point[1]-b,len=Math.hypot(dx,dz);
        if(!(len>.1&&len<1600))continue;
        const n=Math.ceil(len/(rail?2.8:12));
        if((budget-=n)<0)break;
        for(let i=0;i<n;i++){
          const u=dx/n,v=dz/n,m=a+u*(i+.5),r=b+v*(i+.5);
          if(Math.abs(m-x)>325||Math.abs(r-z)>325)continue;
          if(rail){
            const k=cell(m,r);
            cells.set(k,window);
            if(!barriers.has(k))barriers.set(k,[]);
            barriers.get(k).push({kind:t.barrier,a:m-u/2,b:r-v/2,x:m+u/2,z:r+v/2});
            continue;
          }
          const link={p,m,r,ux:dx/len,uz:dz/len,half:len/(2*n)};
          for(let h=bin(m-9);h<=bin(m+9);h++)for(let j=bin(r-9);j<=bin(r+9);j++){
            const k=key(h,j);
            cells.set(key(Math.floor(h/8),Math.floor(j/8)),window);
            if(!grid.has(k))grid.set(k,[]);
            grid.get(k).push(link);
          }
        }
      }
      if(budget<0)break;
    }
    previous=current;current=cells;
  }
  return {replace,get:k=>current.get(k)||previous.get(k),reset(){current.clear();previous.clear()}};
}

function match(grid,s,road){
  const [x,z,a,b]=s,l=Math.hypot(a,b);
  if(!l)return;
  let best=road.freeway?2.9:1.85,hit;
  for(const q of grid.get(key(bin(x),bin(z)))||[]){
    const {p,m,r,ux,uz,half}=q;
    if(road.roadClass!==p.kind||road.ramp!==p.ramp||road.oneway!==p.one||
        road.layer!==p.layer||road.tunnel!==p.tunnel||road.bridge!==p.bridge)continue;
    const dot=(a*ux+b*uz)/l;
    if(Math.abs(dot)<.93||p.one&&(dot<0)!==(road.reverse!==p.reverse))continue;
    const along=Math.max(0,Math.abs((x-m)*ux+(z-r)*uz)-half);
    const score=Math.hypot(along,(x-m)*uz-(z-r)*ux)+6*(1-Math.abs(dot));
    if(score>=best)continue;
    best=score;hit={p,flipped:dot<0};
  }
  return hit;
}

// Match individual samples. One vector path can contain several speed zones
// and turn pockets. Leave decks, tunnel shells and authored spans intact.
export function refineRoads(window,segments){
  if(!window)return;
  for(const s of segments){
    if(!s.road?.drivable||s.reserve)continue;
    const base=original.get(s)||{road:s.road,width:s[4]};
    const {road,width}=base,hit=match(window.grid,s,road);
    if(!hit)continue;
    original.set(s,base);
    const {p,flipped}=hit;
    let variants=window.profiles.get(road);
    if(!variants)window.profiles.set(road,variants=[new Map(),new Map()]);
    const cache=variants[+flipped];
    let refined=cache.get(p);
    if(!refined){
      const count=road.surveyed?road.lanes:p.count||road.lanes;
      const forward=road.surveyed?road.forward:p.split&&flipped?count-p.split:p.split;
      const limit=p.limit||road.limit;
      const fixed=road.surveyed||s[7]||s.deck;
      const target=p.width||carriageway(width,p.kind,p.ramp,count);
      // Existing meshes, medians and buildings were fitted to this envelope.
      const w=fixed?width:Math.min(width,Math.max(road.fast?5.5:7,target));
      const division=road.surface==='unpaved'||count===1?'none':road.oneway?'white':
        w>=10?'double':count>=2?'yellow':road.division;
      const turns=p.turns&&p.count===count&&count*2.65<=w?p.turns:undefined;
      refined={width:w,road:{...road,lanes:count,forward,limit,turns,division,
        leftWalk:flipped?p.rightWalk:p.leftWalk,rightWalk:flipped?p.leftWalk:p.rightWalk,
        leftKerb:flipped?p.rightKerb:p.leftKerb,rightKerb:flipped?p.leftKerb:p.rightKerb,
        cruise:limit?Math.min(road.cruise,limit/3.6):road.cruise}};
      cache.set(p,refined);
    }
    s.road=refined.road;s[4]=refined.width;
  }
}

export function addRails(window,k,paths,sites,neighbors){
  for(const p of window?.utilities?.get(k)||[])sites.push(p);
  const mapped=window?.barriers.get(k);
  if(!mapped?.length)return;
  const near=neighbors(),existing=near.flatMap(p=>p.sites.filter(q=>q.kind==='roadDivider'));
  const output={sites:[]};
  for(const _ of roadDividers(near,mapped,()=>true,()=>output,true)){}
  for(const q of output.sites){
    if(existing.some(r=>Math.hypot(q.x-r.x,q.z-r.z)<2.1))continue;
    if(paths.some(s=>s.road?.drivable&&!s[7]&&Math.hypot(q.x-s[0],q.z-s[1])<s[4]/2+7))
      sites.push(q);
  }
}
