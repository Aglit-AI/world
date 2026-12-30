// NASA Exoplanet Archive composite rows. Only the map and interstellar
// travel request the index. Each subsequent request covers 128 systems.
import * as T from 'three';
import {PC,AU,LY,data,xyz} from '../objects/models.js';
import {starRow} from '../sky/starField.js';
import {identifyRemnant} from './stellarCatalog.js';
import {t,number} from '../../../i18n.js';

let index;
const rad=Math.PI/180;
const direction=(a,d)=>xyz(Math.cos(a)*Math.cos(d),Math.sin(a)*Math.cos(d),Math.sin(d));
const featured=['Proxima Cen b','TRAPPIST-1 e','Ross 128 b','Kepler-186 f','TOI-700 d','Kepler-442 b',
  'TRAPPIST-1 d','TRAPPIST-1 f','TRAPPIST-1 g','Kepler-1649 c',"Teegarden's Star b",'TOI-700 e'];
export function survey(){
  return index??=Promise.all([data('exoplanets/index'),data('exoplanets/stars')])
    .then(([doc,stars])=>build(doc,stars)).catch(err=>{index=null;throw err;});
}

function build(doc,stars){
  const rows=[],byName=new Map(),groups=new Map(),pages=new Map();
  const coords=new Float64Array(doc.hosts.length*3);
  coords.fill(Infinity);
  const routes=new Map();
  for(const [i,h] of doc.hosts.entries()){
    const [name,ra,dec,pc,,,names,,hip]=h;
    let alias=name;
    if(stars[i]){
      const id=stars[i][0];
      alias+=' '+id;
      routes.set(id,i);
    }
    if(hip)alias+=' HIP '+hip;
    if(pc>0){
      // HYG already includes proper motion in the simulation's epoch.
      // A shared origin is essential even when the catalogs differ by
      // only a few milliarcseconds.
      const c=stars[i]?starRow(stars[i],true).center:direction(ra*rad,dec*rad).multiplyScalar(pc*PC);
      c.toArray(coords,3*i);
    }
    for(const id of names){
      const rank=featured.indexOf(id);
      const entry={id,system:i,catalogPlanet:true,alias,unplaced:!(pc>0),rank:rank<0?99:rank};
      rows.push(entry);byName.set(id,entry);
    }
  }
  rows.sort((a,b)=>a.rank-b.rank);
  // One shared in-flight request per shard, with bounded retention.
  function page(i){
    const n=i>>7;
    if(!pages.has(n)){
      const job=data('exoplanets/'+n).catch(err=>{if(pages.get(n)===job)pages.delete(n);throw err;});
      pages.set(n,job);
      if(pages.size>4)pages.delete(pages.keys().next().value);
    }
    return pages.get(n);
  }
  function load(i){
    if(!groups.has(i)){
      const job=page(i).then(chunk=>{
        const h=doc.hosts[i],records=chunk[i%128];
        if(!records||records.length!==h[6].length||records.some((p,k)=>p[0]!==h[6][k]))
          throw Error('Exoplanet catalog version mismatch');
        const center=h[3]>0?new T.Vector3().fromArray(coords,3*i):null;
        const star=center?hostStar(h,stars[i],center,i):null;
        const planets=records.map(row=>planet(row,h,center,star,i));
        return {i,star,planets,members:star?[star,...planets]:[]};
      }).catch(err=>{if(groups.get(i)===job)groups.delete(i);throw err;});
      groups.set(i,job);
      if(groups.size>6)groups.delete(groups.keys().next().value);
    }
    return groups.get(i);
  }
  // This scan runs at most twice a second, never per frame or on camera
  // rotation. Only the immediately local family reaches the physics loop.
  function nearby(observer,target){
    const goal=target?.system??routes.get(target?.id);
    if(goal!=null&&target.center.distanceToSquared(observer)<(.2*LY)**2)return goal;
    let closest=(.08*LY)**2,which=-1;
    for(let j=0;j<coords.length;j+=3){
      const dx=coords[j]-observer.x;
      if(dx*dx>=closest)continue;
      const d=dx*dx+(coords[j+1]-observer.y)**2+(coords[j+2]-observer.z)**2;
      if(d<closest){closest=d;which=j/3;}
    }
    return which;
  }
  return {rows,byName,load,nearby};
}

function hostStar(h,row,center,system){
  const [id,,,,r,k]=h;
  const star=row?starRow(row):{id,star:true};
  star.center=center;
  star.system=system;star.hostPlanet=h[6][0];
  if(r>0){star.radius=r*695700;star.estimatedRadius=false;}
  identifyRemnant(star,id);
  if(k>0){
    star.temperature=k-273.15;
    star.color=new T.Color(k<3700?0xff9667:k<5000?0xffc077:k<6200?0xffecb5:k<7800?0xfffcf5:0xb0cdff);
    star.temperatureSource='NASA Exoplanet Archive';
  }
  if(h[7]>0)star.gm=h[7]*132712440041.279419;
  return star;
}

// Use a right-handed tangent basis in the same equatorial frame as HYG.
// A node is usually unmeasured. The reference direction and unobserved
// phases are illustrations, never a transit prediction.
function orbit(row,h,radius,star){
  const [,ra,dec,,,,,ms]=h;
  let [,,,a,period,conjunction,inclination,e,w,peri]=row;
  const years=365.2568983;
  if(!(a>0)&&period>0&&ms>0)a=Math.cbrt(ms*(period/years)**2);
  if(!(period>0)&&a>0&&ms>0)period=years*Math.sqrt(a**3/ms);
  const separation=!!(row[15]&16);
  const inferred=!(row[3]>0)||separation;
  // Unresolved systems still have a real stellar location. A schematic
  // offset allows close inspection without placing a planet inside its star.
  const floor=((star.radius||0)+radius)*1.02/AU;
  const schematic=!(a>floor);
  if(schematic)a=Math.max(floor*2,1);
  if(!(e>0&&e<1&&a*(1-e)>floor))e=0;
  const inc=(inclination??90)*rad,omega=(w??0)*rad;
  const line=direction(ra*rad,dec*rad),east=direction(ra*rad+Math.PI/2,0);
  const north=direction(ra*rad,dec*rad+Math.PI/2).multiplyScalar(Math.cos(inc)).addScaledVector(line,-Math.sin(inc));
  const major=east.clone().multiplyScalar(Math.cos(omega)).addScaledVector(north,Math.sin(omega)).multiplyScalar(a*AU);
  const minor=north.multiplyScalar(Math.cos(omega)).addScaledVector(east,-Math.sin(omega)).multiplyScalar(a*AU*Math.sqrt(1-e*e));
  const transit=conjunction>2e6;
  const epoch=transit?conjunction:peri>2e6?peri:2451545;
  const f=Math.PI/2-omega;
  const E0=Math.atan2(Math.sqrt(1-e*e)*Math.sin(f),e+Math.cos(f));
  const phase=transit?E0-e*Math.sin(E0):peri>2e6?0:(row[0].split('').reduce((s,c)=>(31*s+c.charCodeAt(0))>>>0,0)%360)*rad;
  return {a,period,e,inferred,schematic,separation,at(date){
    const dt=+date/86400000+2440587.5-epoch;
    const mean=phase+(period>0?2*Math.PI*((dt%period)/period):0);
    const m=Math.atan2(Math.sin(mean),Math.cos(mean));
    let E=e<.8?m:Math.sign(m)*Math.PI;
    for(let j=0;e&&j<10;j++){
      const correction=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E));
      E-=correction;
      if(Math.abs(correction)<1e-10)break;
    }
    return star.center.clone().addScaledVector(major,Math.cos(E)-e).addScaledVector(minor,Math.sin(E));
  }};
}

const fmt=x=>number(x,{maximumSignificantDigits:4});
const colorSet=(k,r)=>k>1300?[0x874149,0xffda95,49]:k>650?[0x8f5242,0xfbc982,36]:
  k&&k<170?[0x285299,0x84deef,22]:r>6?[0x975a42,0xf7dcae,54]:[0x397795,0xa8e5de,21];

function planet(row,h,center,star,system){
  const [id,r,m,,,,,,,,k,prov,estimated,year,method,flags,flux,density]=row;
  // There is no measured surface map. A small radius is a rendering
  // heuristic, not a composition measurement or a habitability claim.
  const radius=(r||1)*6371;
  const rock=r>0&&r<=1.6&&(!density||density>2)&&!(k>1800);
  const band=rock?null:colorSet(k,r);
  const path=center?orbit(row,h,radius,star):null;
  const body={id,system,center,orbit:path,exoplanet:true,primary:h[0],radius,rock,band,
    gravity:m&&r?9.80665*m/(r*r):0,gm:m?398600.435507*m:0,
    tint:rock?(k>700?0xd57042:k&&k<190?0xbdd3ea:0xc7a190):band[1],
    temperature:k>0?k-273.15:undefined,
    url:'https://exoplanetarchive.ipac.caltech.edu/overview/'+encodeURIComponent(id)};
  body.describe=()=>{
    const measurement=[];
    if(r)measurement.push((estimated?'≈ ':'')+fmt(r)+' R⊕');
    if(m)measurement.push((prov==='Msini'?'m sin i = ':prov==='Mass'?'':'≈ ')+fmt(m)+' M⊕');
    if(path?.period||row[4])measurement.push((row[4]?'':'≈ ')+fmt(path?.period||row[4])+' '+t('exo.days','days'));
    if(row[3]||path&&!path.schematic)measurement.push((flags&16?t('exo.projected','Projected')+' ':row[3]?'':'≈ ')+fmt(row[3]||path.a)+' AU');
    if(k)measurement.push(t('exo.equilibrium','Equilibrium')+' ≈ '+fmt(k)+' K');
    if(flux)measurement.push(fmt(flux)+' S⊕');
    if(density)measurement.push(fmt(density)+' g/cm³');
    const model=rock?t('exo.rock','Simulated rocky terrain'):r?t('exo.clouds','Simulated cloud layers'):t('exo.size','Unknown radius · illustrative size');
    const status=!center?t('exo.unplaced','Distance unknown · sky direction only'):
      path.schematic?t('exo.schematic','Orbital separation unknown · illustrative placement'):
      t('exo.approx','Approximate orbit');
    const first=[h[0],year,method&&t('exo.method.'+method,method),flags&2?t('exo.binary','Binary system'):'',
      flags&1?t('exo.controversial','Confirmation disputed'):''].filter(Boolean).join(' · ');
    return {description:first+'\n'+measurement.join(' · '),
      range:[status,center?model:'',h[3]&&starsDiffer(center,h[3])?t('exo.hyg','Position follows the World star catalog'):'',
        (estimated||prov==='M-R relationship')?t('exo.inferred','Mass or radius inferred'):''].filter(Boolean).join(' · ')};
  };
  return body;
}
function starsDiffer(center,pc){
  return center&&Math.abs(center.length()/PC-pc)>.05*pc;
}

// Share the loaded star with all of its planets, including when the player
// flies there directly without ever opening the map. Leave the rest on disk.
export function neighbourhood(signal){
  let active,pending,next=0,joined,baseSize=-1,lastTarget,requested=-1;
  const last=new T.Vector3();
  function populate(db,observer,target){
    const i=db.nearby(observer,target);
    if(active?.i===i)return;
    requested=i;
    if(i<0){active=joined=null;return;}
    return db.load(i).then(group=>{
      if(!signal.aborted&&requested===i){active=group;joined=null;}
    });
  }
  return function nearby(now,observer,bodies,target){
    if(observer.lengthSq()<(.05*LY)**2||observer.lengthSq()>(1e5*LY)**2){
      if(active||pending){requested=-1;active=joined=null;last.setScalar(0);}
      return bodies;
    }
    if(!pending&&(target!==lastTarget||now>=next&&last.distanceToSquared(observer)>(.001*LY)**2)){
      if(target!==lastTarget)joined=null;
      last.copy(observer);lastTarget=target;next=now+500;
      pending=survey().then(db=>signal.aborted?null:populate(db,observer,target))
        .catch(()=>{last.setScalar(0);next=performance.now()+15000;}).finally(()=>{pending=null;});
    }
    if(!active||observer.distanceToSquared(active.star.center)>(.25*LY)**2)return bodies;
    if(!joined||baseSize!==bodies.length){
      const ids=new Set(bodies.map(b=>b.id));
      joined=bodies.concat(active.members.filter(b=>!ids.has(b.id)));
      baseSize=bodies.length;
    }
    return joined;
  };
}
