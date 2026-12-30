// JPL SBDB osculating elements. Project in the same J2000 frame as the planets.
// Numbered-object sample, never extrapolate a filled belt from random particles.
import {MakeTime} from '../astronomy/astronomy.js';
import * as T from 'three';
import {AU,data,xyz,dispose} from './models.js';

import {elements} from '../astronomy/elements.js';
const groups=[
  ['MBA','#ffdda4'],['IMB','#ffdda4'],['OMB','#ffdda4'],
  ['APO','#ffac85'],['AMO','#ffac85'],['TJN','#75eada'],['TNO','#97b8ff']
];
// The chart and flight must consult identical elements and perturbations.
// Retain only the seven finite local subsets already requested this session.
const loaded=new Map();
async function catalog(kind,signal){
  if(loaded.has(kind))return loaded.get(kind);
  const doc=await data('orbits-'+kind,signal);
  if(!loaded.has(kind)&&!signal.aborted)loaded.set(kind,doc.rows.map(record=>orbit(record,kind)));
  return loaded.get(kind);
}
export async function savedMinor(kind,id){
  if(!groups.some(([key])=>key===kind))return;
  const rows=await catalog(kind,new AbortController().signal);
  return rows.find(row=>row.name===id)?.body;
}
function orbit(record,kind){
  const row=elements(record);
  row.pos=xyz(0,0,0);
  row.update=jd=>{
    const p=row.position(jd);
    const delta=row.delta;
    if(delta){
      for(let j=0;j<3;j++)p[j]+=delta[j]+(jd-row.time)*delta[j+3];
    }
    row.pos.set(p[0],p[2],-p[1]).multiplyScalar(AU);
  };
  // CNEOS H-to-diameter estimate where no measured diameter is available.
  // Assumed geometric albedo 0.15, https://cneos.jpl.nasa.gov/tools/ast_size_est.html
  row.radius=(row.diameter||1329*10**(-record[11]/5)/Math.sqrt(.15))/2;
  let target;
  Object.defineProperty(row,'body',{get(){
    return target??={id:row.name,minor:true,kind,radius:row.radius,at(date){
      row.update(2451545+MakeTime(date).tt);
      return row.pos.clone();
    }};
  }});
  return row;
}

export function minorPlanets(signal){
  const sets=new Map(),pending=new Set(),retry=new Map();
  let hits=[],worker,unavailable=false;
  function stop(){worker?.terminate();worker=null;}
  signal.addEventListener('abort',stop,{once:true});
  function refine(kind,set,jd){
    if(unavailable||signal.aborted||set.pending)return;
    try{
      if(!worker){
        worker=new Worker(new URL('../../../space/perturb.js',import.meta.url),{type:'module'});
        worker.onerror=()=>{stop();unavailable=true;};
        worker.onmessage=({data:{kind,jd,output}})=>{
          const group=sets.get(kind);
          group.pending=false;
          group.time=jd;
          group.second=null;
          output.forEach((state,i)=>{
            if(!state)return;
            const row=group.rows[i];
            const p=row.position(jd).slice(),a=row.position(jd-.001).slice(),b=row.position(jd+.001);
            row.time=jd;
            row.delta=state.map((n,j)=>n-(j<3?p[j]:(b[j-3]-a[j-3])/.002));
          });
          if(![...sets.values()].some(s=>s.pending))stop();
        };
      }
      set.pending=true;
      worker.postMessage({kind,jd,states:set.rows.map(row=>row.initial)});
    }catch{stop();unavailable=true;}
  }
  function request(kind){
    if(signal.aborted||sets.has(kind)||pending.has(kind)||pending.size>=2||Date.now()<retry.get(kind))return;
    pending.add(kind);
    catalog(kind,signal).then(rows=>{
      if(!signal.aborted)sets.set(kind,{rows,second:null});
    }).catch(error=>{
      if(!signal.aborted){retry.set(kind,Date.now()+30000);console.warn('[space] SBDB',kind,error);}
    }).finally(()=>pending.delete(kind));
  }
  function draw(ctx,place,date,w,h,zoom){
    const second=Math.floor(date.getTime()/1000);
    const jd=2451545+MakeTime(date).tt;
    let used=0;
    ctx.save();
    for(const [kind,color] of groups){
      const set=sets.get(kind);
      if(!set){request(kind);continue;}
      // Refresh perturbations every six hours. Preserve Keplerian motion in between.
      if(!set.time||Math.abs(jd-set.time)>.25)refine(kind,set,jd);
      ctx.fillStyle=color;
      ctx.globalAlpha=kind==='MBA'?.42:.58;
      const size=Math.min(2.4,Math.max(.94,Math.sqrt(zoom)));
      for(const row of set.rows){
        if(second!==set.second)row.update(jd);
        const {x,y}=place(row.pos);
        if(x<0||y<0||x>w||y>h)continue;
        ctx.fillRect(x-size/2,y-size/2,size,size);
        const hit=hits[used]??={};
        hit.x=x;hit.y=y;hit.row=row;hit.kind=kind;used++;
      }
      set.second=second;
    }
    hits.length=used;ctx.restore();
    // Name individual objects once the visible belt resolves to a few
    // points. Keep the full sample available for direct hit testing.
    return used<=12?hits:[];

  }
  function pick(x,y){
    let best,dist=64;
    for(const hit of hits){
      const d=(x-hit.x)**2+(y-hit.y)**2;
      if(d<dist){dist=d;best=hit;}
    }
    return best;
  }
  function count(){
    let n=0;
    for(const set of sets.values())n+=set.rows.length;
    return n;
  }
  return {draw,pick,count};
}

// A deterministic, illustrative form. The orbital model scales the unit
// sphere by the physical radius, rather than the chart's pointer target.
export function asteroid(body){
  let seed=17;
  for(const c of body.id)seed=(seed*31+c.charCodeAt(0))>>>0;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const phase=6.28*random(),rough=.018+.11/(1+body.radius/75);
  const geom=new T.IcosahedronGeometry(1,7),pos=geom.attributes.position;
  const colors=new T.BufferAttribute(new Float32Array(3*pos.count),3);
  const base=new T.Color([0xc2aaa0,0xa3a0aa,0x9896a1,0xac8c78][Math.floor(4*random())]);
  const pits=Array.from({length:9},()=>{
    const t=2*Math.PI*random(),y=random()*2-1,k=Math.sqrt(1-y*y);
    return [k*Math.cos(t),y,k*Math.sin(t),.012+.05*random()];
  });
  let outer=0;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const grain=Math.sin(17*x+9*z+phase)*Math.cos(22*y+8*z);
    let h=1+rough*(Math.sin(3*x+phase)*Math.cos(4*z)-.45*y*y+.18*grain);
    let shade=1+.12*grain;
    for(const [a,b,c,width] of pits){
      const q=(1-x*a-y*b-z*c)/width;
      if(q>1.45)continue;
      h+=rough*(.23*Math.exp(-19*(q-1)**2)-.74*Math.max(0,1-q));
      shade*=.66+.34*Math.min(1,q);
    }
    pos.setXYZ(i,x*h,y*h,z*h);
    colors.setXYZ(i,base.r*shade,base.g*shade,base.b*shade);
    outer=Math.max(outer,h);
  }
  geom.scale(1/outer,1/outer,1/outer);
  geom.setAttribute('color',colors);geom.computeVertexNormals();
  return new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}));
}

// Envelopes of perihelion and aphelion for each shipped SBDB sample, AU.
// Only investigate relevant families, spreading a scan over multiple frames.
const zones={APO:[.13,4.8],AMO:[1.01,7.3],IMB:[1.65,2.33],MBA:[1.65,4.28],
  OMB:[1.44,5.55],TJN:[3.75,6.61],TNO:[2.48,2626]};
export function flyby(signal,scene){
  const shown=new Map(),cursor=new Map(),offset=new T.Vector3();
  let active,loadAt=0;
  function clear(){
    for(const mesh of shown.values())dispose(mesh);
    shown.clear();active=null;
  }
  signal.addEventListener('abort',clear,{once:true});
  return (observer,date,selected,passing)=>{
    if(signal.aborted)return;
    const au=observer.length()/AU;
    if(au<.13||au>2626){
      if(shown.size)clear();
      return;
    }
    const jd=2451545+MakeTime(date).tt;
    const now=performance.now();
    for(const [kind] of groups){
      const [lo,hi]=zones[kind];
      if(au<lo||au>hi)continue;
      const rows=loaded.get(kind);
      if(!rows){
        if(!active&&now>=loadAt){
          active=kind;loadAt=now+500;
          catalog(kind,signal).catch(()=>{loadAt=performance.now()+30000;}).finally(()=>{active=null;});
        }
        continue;
      }
      // Do a bounded amount of work per frame even in the main belt.
      let at=cursor.get(kind)||0;
      const steps=Math.min(rows.length,kind==='MBA'?96:24);
      for(let n=0;n<steps;n++){
        const row=rows[at];at=(at+1)%rows.length;
        if(row.name===selected?.id||shown.has(row)||shown.size>=8)continue;
        row.update(jd);
        if(row.pos.distanceToSquared(observer)>(row.radius*1800)**2)continue;
        if(passing?.has(row.body))continue;
        const mesh=asteroid(row.body);
        scene.add(mesh);shown.set(row,mesh);
      }
      cursor.set(kind,at);
    }
    for(const [row,mesh] of shown){
      row.update(jd);
      const d=offset.subVectors(row.pos,observer).length();
      if(d>row.radius*2000||row.name===selected?.id||passing?.has(row.body)||!d){
        dispose(mesh);shown.delete(row);continue;
      }
      const depth=50+Math.min(900,Math.log1p(d)*16);
      mesh.position.copy(offset).setLength(depth);
      mesh.scale.setScalar(depth*row.radius/d);
    }
  };
}
