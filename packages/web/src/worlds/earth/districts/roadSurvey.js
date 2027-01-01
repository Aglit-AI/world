// Supplemental lane data is optional. Keep the live network's junctions,
// one-way direction and bridge graph. Never connect ways by proximity.
import {records} from './roadSurveyData.js';

export function roadSurvey(tile,frame){
  const rows=records[tile];
  if(!rows)return;
  const index=new Map(),barriers=[];
  const key=(i,j)=>i+','+j,bin=x=>Math.floor(x/32);
  for(const row of rows){
    const [kind,lanes,one,forward,level,toll]=row;
    let [a,b]=frame.position(row[7]/1e6,row[6]/1e6);
    for(let n=8;n<row.length;n+=2){
      const [x,z]=frame.position(row[n+1]/1e6,row[n]/1e6);
      const dx=x-a,dz=z-b,len=Math.hypot(dx,dz);
      if(!lanes)barriers.push({kind,a,b,x,z});
      else if(len>.1){
        const link={kind,lanes,one,forward,level,toll,a,b,len,u:dx/len,v:dz/len};
        for(let i=bin(Math.min(a,x)-4);i<=bin(Math.max(a,x)+4);i++)
        for(let j=bin(Math.min(b,z)-4);j<=bin(Math.max(b,z)+4);j++){
          const k=key(i,j);
          if(!index.has(k))index.set(k,[]);
          index.get(k).push(link);
        }
      }
      a=x;b=z;
    }
  }
  function match(x,z,u,v,kind,level,toll,one,reverse){
    let best,score=kind==='motorway'?3.6:2.15;
    for(const s of index.get(key(bin(x),bin(z)))||[]){
      if(s.kind!==kind||s.level!==level||!!s.one!==one||!!s.toll!==toll)continue;
      const dot=u*s.u+v*s.v;
      if(one?(reverse?-dot:dot)<.92:Math.abs(dot)<.92)continue;
      const t=Math.max(0,Math.min(s.len,(x-s.a)*s.u+(z-s.b)*s.v));
      const d=Math.hypot(x-s.a-t*s.u,z-s.b-t*s.v)+6*(1-Math.abs(dot));
      if(d>=score)continue;
      score=d;
      const forward=s.forward&&dot<0?s.lanes-s.forward:s.forward;
      best=s.lanes+forward*16;
    }
    return best;
  }
  function profile(path,tags,kind,ramp){
    if(tags.lanes||!['motorway','trunk','primary','secondary','tertiary'].includes(kind))return;
    const reverse=+tags.oneway===-1||+tags.oneway>Number.MAX_SAFE_INTEGER;
    const one=reverse||+tags.oneway===1||tags.oneway==='yes'||(tags.oneway==null&&kind==='motorway');
    const klass=kind+(ramp?'_link':''),level=Number(tags.layer)||0,toll=!!+tags.toll;
    const votes=new Map();
    let length=0,most=0,winner;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,len=Math.hypot(dx,dz);
      if(len<.1)continue;
      const n=Math.ceil(len/8);
      length+=len;
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        const hit=match(x+t*dx,z+t*dz,dx/len,dz/len,klass,level,toll,one,reverse);
        if(!hit)continue;
        const weight=(votes.get(hit)||0)+len/n;
        votes.set(hit,weight);
        if(weight>most){winner=hit;most=weight}
      }
    }
    // Don't invent a lane change where the vector source merged unrelated ways.
    if(winner&&most>=length*.6)return {lanes:winner%16,forward:Math.floor(winner/16)};
  }
  return {profile,barriers};
}
