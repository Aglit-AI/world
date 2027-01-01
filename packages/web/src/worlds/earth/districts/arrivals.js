// Spatially index only the active map window. A busy plaza should produce
// one arrival, not a sequence of names as the player turns in place.
import {G} from '../../../core.js';
import {indoorTitle,placeLabel} from '../../../maps/submaps/circulation.js';
import { region,shortPlace,siteLabel,arrivalText } from '../../../locality.js';
import { visit as recordCityVisit } from '../../../session.js';
import { berkeleyMusicArea, placeSoundtrackAt } from '../../../audio/musicRegions.js';
import {undergroundName} from '../regions/us/berkeley/campusMap.js';
import {ridgePlace} from './mutianyuPath.js';
import {inSurvey,roomAt,surveyGround,surveyPlaces} from './surveyPlaces.js';
export function arrivals(frame,roads,list,points,show,feet){
  // Survey pins also feed M, construction and interaction. Filter only
  // this local arrival index. Object centres never define a neighborhood.
  const objects=new Set([
    'Mitchell Monument','Class of 1914 Fountain',"Ludwig's Fountain",'Grizzly Bear','The Football Players',
    'Rondo II','Macchi Bears','Standing Waves','Builders of Berkeley','Pappy Waldorf','The Last Dryad',
    'Voyage','Golden Bear','Smilodon','The Pelican','Class of 1877 sundial','Student Union Piano',
    'The Bent of The Tau Beta Pi Association - CA Alpha Chapter','Japanese Lanterns','Baldwin Blues',
    'Exegesis 14','Chipogolo','Cornucopia','Untitled','The Smiling Angel',"Walking W's",'Glide-Bye',
    'Kikwit','Aruba',"“Mother and Daughter” Burchell's Zebras, Kenya, Africa",'Flock Falcon',
    'Albert Einstein 1879-1955','Hans Kelsen','The Bosphorus','Interior Forge','Hermes',
    'Still Life and Blossoming Almond Trees','Augustus','Homer','Mark Twain','Class Reunion Gifts',
    'Apples from Heaven: The Armenian Alphabet','Washington Rallying the Troops at Monmouth',
    'Music and Painting','Sculpture and Dancing'
  ]);
  points=points.filter(([name])=>!objects.has(name));
  const bins=new Map(),recent=new Map(),areas=[],lines=new Map();
  let version=-1,active,last,next=0,cooldown=0;
  const bin=(x,z)=>Math.floor(x/80)*65536+Math.floor(z/80);
  function add(name,x,z,r,shop=false){
    if(!name||!Number.isFinite(x+z)||frame.home&&undergroundName(name))return;
    const key=bin(x,z);
    let bucket=bins.get(key);
    if(!bucket)bins.set(key,bucket=[]);
    bucket.push({name,x,z,r,shop,id:name.toLowerCase().trim()});
  }
  function outline(name,paths,type){
    const open=type==='street'||type==='waterway'||type==='water_name'||type==='cliff';
    if(!open){
      let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
      for(const ring of paths)for(const [x,z] of ring){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)}
      areas.push({name,id:name.toLowerCase().trim(),l,r,t,b,paths,type,area:(r-l)*(b-t)});
      return;
    }
    // Retain segments, not just the middle vertex of a long street or river.
    // Neighbouring segments often share a bin. Reuse its list only
    // within this outline. Deduplication still starts over per segment.
    let id,lastKey,bucket;
    for(const path of paths)for(let k=1;k<path.length;k++){
      const [a,b]=path[k-1],[c,d]=path[k],dx=c-a,dz=d-b;
      id??=name.toLowerCase().trim();
      const line={name,id,a,b,dx,dz,type};
      // Below 54 m the original 55 m sampler always takes one step.
      // Keep its exact arithmetic near the boundary and for long lines.
      const steps=dx*dx+dz*dz<54*54?1:Math.ceil(Math.hypot(dx,dz)/55)||1;
      let prev;
      for(let i=0;i<=steps;i++){
        const key=bin(a+dx*i/steps,b+dz*i/steps);
        if(key===prev)continue;
        if(key!==lastKey){
          bucket=lines.get(key);
          if(!bucket)lines.set(key,bucket=[]);
          lastKey=key;
        }
        bucket.push(line);prev=key;
      }
    }
  }
  function districtAt(x,z,overhead,music=false){
    let best;
    for(const a of areas){
      if(music==='zone'){
        if(a.type!=='park'||a.area<250000||Math.min(a.r-a.l,a.b-a.t)<250)continue;
      }else if(music&&!['place','district','neighbourhood','neighborhood'].includes(a.type))continue;
      if(overhead&&a.type==='building')continue;
      if(x<a.l||x>a.r||z<a.t||z>a.b||best&&a.area>=best.area)continue;
      let inside=false;
      for(const ring of a.paths)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [u,v]=ring[i],[s,t]=ring[j];
        if((v>z)!==(t>z)&&x<(s-u)*(z-v)/(t-v)+u)inside=!inside;
      }
      if(inside)best=a;
    }
    return best;
  }
  // Music reads only map place labels and named district outlines.
  // Keep this separate from the transient nearest entrance and street toast.
  const districts=[], settlements=[];
  let sampled, sampleUntil=0;
  function musicCity(x,z){
    const now=performance.now();
    if(now<sampleUntil && version===roads.nameVersion)return sampled;
    if(version!==roads.nameVersion)rebuild();
    sampleUntil=now+250;
    return sampled=settlementAt(x,z);
  }
  function settlementAt(x,z){
    const parts=regionAt(x,z);
    const city=parts.musicCity;
    if(city && cached?.parts===parts){
      const [lat,lon]=frame.coords(x,z);
      const metres=111195*Math.hypot(lat-cached.lat,(lon-cached.lon)*Math.cos(lat*Math.PI/180));
      if(metres <= (city.centre ? 650 : 300))return city;
    }
    // Only close settlement labels count. Never use an arbitrary nearby POI.
    let closest,limit=350*350;
    for(const place of settlements){
      const d=(place.x-x)**2+(place.z-z)**2;
      if(d<limit){closest=place;limit=d}
    }
    // Retain regional context when the same town is also on the tile.
    return closest && closest.name===city?.name ? city : closest;
  }
  function musicDistrict(x,z){
    if(version!==roads.nameVersion)rebuild();
    const area=districtAt(x,z,true,true);
    if(area)return {name:area.name,outline:true,kind:'district',city:cityAt(x,z)};
    let best,range=1200;
    for(const d of districts){
      const distance=Math.hypot(x-d.x,z-d.z);
      if(distance<range){range=distance;best=d}
    }
    if(best){
      const [lat,lon]=frame.coords(best.x,best.z);
      return {name:best.name,lat,lon,kind:'district',city:cityAt(x,z)};
    }
  }
  // Only the active map window. Discard conflicting readings rather than
  // borrowing one business's spelling for a different business.
  const aliases=new Map();
  function remember(from,to){
    if(from!==to)aliases.set(from,!aliases.has(from)||aliases.get(from)===to?to:null);
  }
  function display(name,x,z){
    if(!name)return name;
    const [lat,lon]=frame.coords(x,z);
    return arrivalText(name,aliases,lat,lon,regionAt(x,z).japan);
  }
  function rebuild(){
    aliases.clear();
    const meter=G.sys.guestFrameCosts?.timingArrivals?G.sys.guestFrameCosts:null;
    const started=meter?performance.now():0;
    districts.length=settlements.length=0;
    version=roads.nameVersion;bins.clear();areas.length=0;lines.clear();
    if(frame.home){
      for(const b of list)if(b.name){
        if(b.entry)add(b.name,b.entry.x,b.entry.z,22);
        else if(b.front)add(b.name,b.front.a,b.front.c,22);
        else add(b.name,b.x,b.z,Math.min(40,b.radius+10));
      }
      for(const [name,x,z] of points)add(name,x,z,12);
    }
    for(const [name,x,z,major,type,,paths,kind,reading] of roads.names()){
      if(Array.isArray(reading)){
        remember(reading[0],reading[1]);
        remember(name,reading[1]);
      }
      if(type==='place'&&!paths&&/^(neighbou?rhood|suburb|quarter|district|borough|city_district)$/.test(kind))districts.push({name,x,z});
      if(type==='place'&&!paths&&/^(city|town|village)$/.test(kind))settlements.push({name,x,z});
      if(type==='skip'||type==='poi'&&/^(artwork|sculpture|statue|bust|memorial)$/i.test(kind))continue;
      if(paths){outline(name,paths,type);continue}
      const range=type==='place'?72:type==='waterfall'||type==='volcano'?80:major?50:22;
      add(name,x,z,range,type==='shop');
    }
    if(meter){
      meter.indexMs+=performance.now()-started;
      meter.indexRuns++;
    }
  }
  let cached,request,serial=0,pending,current,streetAfter=0,waiting=false;
  const campus=region({city:'Berkeley',state:'California',country:'United States'});
  const stanford=region({city:'Stanford',state:'California',country:'United States'});
  let refreshAfter=0;
  const huayna=region({city:'Machu Picchu',state:'Cusco',country:'Peru',countrycode:'PE'});
  function regionAt(x,z,known){
    const [lat,lon]=frame.coords(x,z);
    // Cover the summit arrival radius even before a reverse lookup completes.
    if(!known?.length&&Math.hypot(lat+13.15667085,(lon+72.54603309)*.974)<.00135)return huayna;
    // Survey bounds are reliable even with no connection. Both the first
    // arrival and the next hall, path or shop must see the same locality.
    if(frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355)known=campus;
    // Reverse geocoding here often returns the county instead of the campus.
    if(Math.abs(lat-37.42749)<.004 && Math.abs(lon+122.17026)<.006)return stanford;
    if(known?.length){
      if(cached?.parts!==known)cached={lat,lon,parts:known};
      return known;
    }
    return cached&&Math.hypot(lat-cached.lat,lon-cached.lon)<.009?cached.parts:[];
  }
  function localTitle(name,parts){
    return name&&name===parts[0]&&parts.display?.[0]||name;
  }
  function subtitle(name,parts){
    return shortPlace(parts.display||parts,localTitle(name,parts)).join(', ');
  }
  async function locality(x,z,known){
    const local=regionAt(x,z,known);
    if(local.length)return local;
    const [lat,lon]=frame.coords(x,z);
    if(location.protocol==='file:')return [];
    refreshAfter=performance.now()+15000;
    request=new AbortController();
    const {signal}=request,timer=setTimeout(()=>request?.signal===signal&&request.abort(),1800);
    try{
      const r=await fetch('https://photon.komoot.io/reverse?lat='+lat.toFixed(3)+'&lon='+lon.toFixed(3)+'&lang=en&limit=1',{signal,referrerPolicy:'no-referrer'});
      if(!r.ok)return [];
      const feature=(await r.json()).features?.[0],p=feature?.properties;
      if(!p||signal.aborted)return [];
      const parts=region(p);
      // Reverse lookup can return a settlement many kilometres from a trail.
      const [east,north]=feature.geometry?.coordinates||[];
      if(!(111195*Math.hypot(north-lat,(east-lon)*Math.cos(lat*Math.PI/180))<=175))
        delete parts.musicCity;
      if(parts.length)cached={lat,lon,parts};
      return parts;
    }catch{return []}finally{clearTimeout(timer);if(request?.signal===signal)request=null}
  }
  // Only a displayed major title publishes a new, fixed scoring position.
  // Keep geographic anchors across scenery recentering and tile rebuilds.
  let displayed, candidate, queued, travelling=false, nextMajor=0, lastSample=0;
  const key=name=>name?.trim().toLowerCase()||'';
  function distance(a,b){
    return 111195*Math.hypot(a.lat-b.lat,(a.lon-b.lon)*Math.cos(a.lat*Math.PI/180));
  }
  function sampleArea(x,z,known){
    const [lat,lon]=frame.coords(x,z),parts=regionAt(x,z);
    const settlement=musicCity(x,z);
    const city=settlement?.name||parts.musicCity?.name||(parts.cityLabel&&parts[0])||'';
    const zone=districtAt(x,z,true,'zone');
    const district=known?.musicDistrict
      ? {kind:'district',name:known.musicDistrict,city:known[0],lat,lon}
      : musicDistrict(x,z);
    const campus=berkeleyMusicArea({lat,lon});
    const name=campus||zone?.name||district?.name||city;
    return {lat,lon,name,city,district,settlement,campus,zone:!!zone,id:key(name)};
  }
  // The last occupied floor and the first outdoor sample belong to one
  // crossing. Keep the exit local to this doorway, even during a long pause.
  let interiorEdge=null,returnArea=null,passage=0;
  function forgetExit(){interiorEdge=returnArea=null;passage++}
  function boundary(x,z,surveyed,plan,indoor,enclosed){
    if(enclosed){
      if(!interiorEdge)passage++;
      returnArea=null;
      const host=placeLabel(plan?.name,plan)||interiorEdge?.host||indoor;
      interiorEdge={x,z,host,shell:surveyed?locate(x,z):''};
      return;
    }
    if(interiorEdge){
      const prior=interiorEdge;
      interiorEdge=null;
      // Ignore jumps, including a rebase between two sampled frames.
      if(Math.hypot(x-prior.x,z-prior.z)>12)return;
      const area=sampleArea(x,z),district=districtAt(x,z,false);
      // Read the occupied aperture once. Its rendered title can differ
      // from the interior label. Never adopt a later neighbouring door.
      const threshold=roads.thresholdAt?.(x,z,feet());
      const names=[prior.host,prior.shell,prior.host?.split(' · ')[0],threshold,
        !surveyed&&roads.plazaAt(x,z,feet()),surveyed&&surveyGround(x,z),
        area.name,area.city,area.district?.name,regionAt(x,z)[0],
        district?.type!=='building'&&district?.name,
        surveyed?'UC Berkeley':''];
      returnArea={x,z,area,names:new Set(names.filter(Boolean).map(key))};
    }else if(returnArea&&Math.hypot(x-returnArea.x,z-returnArea.z)>32)returnArea=null;
  }
  // real.js stamps discovery before dispatch. A consumed cue bypasses
  // both immediate and deferred HUD rendering. Settle the original cue
  // once so a silent area change still updates music and cannot retry.
  const consumed={valid:()=>false};
  function paintArrival(name,detail,late,cue){
    const {x,z}=current;
    if(!late)current.heading=display(name,x,z);
    // City and prefecture can become identical only after reading
    // conversion. Collapse adjacent display components, not discovery IDs.
    const subtitle=display(detail,x,z);
    const label=subtitle?.includes(', ')?subtitle.split(' · ').map(group=>
      group.split(', ').filter((part,i,all)=>!i||key(part)!==key(all[i-1])).join(', ')
    ).join(' · '):subtitle;
    show(name,detail,late,cue,{name:current.heading||name,subtitle:label});
  }
  function announceWalk(name,cue){
    if(returnArea&&!owned?.enclosed&&returnArea.names.has(key(name))){
      current.silent=true;
      cue?.shown();
      show(name,current.subtitle,false,consumed);
      return;
    }
    paintArrival(localTitle(name,regionAt(current.x,current.z)),current.subtitle,false,cue);
  }
  // A district queued behind a fanfare before entry must not reappear
  // after the door closes. The existing major and owner cues self-invalidate.
  function outdoorCue(){
    const token=passage,arrival=current;
    return {valid:()=>token===passage&&current===arrival,shown(){},cancel(){}};
  }
  function beginMusic(){
    forgetExit();
    displayed=candidate=queued=null;
    travelling=false;nextMajor=0;
  }
  function musicArea(x,z){
    // Cancel a slow previous request as soon as travel starts, even before
    // the destination's locality or banner has arrived.
    if(travelling)return null;
    // Check the player, never the banner, destination pin or held score.
    const site=placeSoundtrackAt(...frame.coords(x,z));
    if(site)return site;
    if(candidate)return null;
    return displayed ||= sampleArea(x,z);
  }
  function sameArea(a,b){
    if(!a||distance(a,b)>45000)return false;
    if(a.campus||b.campus)return a.campus===b.campus;
    if(a.id&&b.id)return a.id===b.id&&
      (distance(a,b)<3000||!a.city||!b.city||key(a.city)===key(b.city));
    // Never let a missing tile turn a nearby trip into a new music area.
    return distance(a,b)<750;
  }
  // Only these surveyed areas can settle without a second movement sample.
  const campusHall=area=>area?.campus==='UC Berkeley'||area?.campus==='Soda & Cory Halls';
  function cueFor(area,travel){
    const ticket=serial;
    const cue=queued={
      area,expires:performance.now()+15000,
      valid:()=>queued===cue&&ticket===serial,
      cancel(){
        if(!cue.valid())return;
        queued=candidate=null;
        travelling=false;
      },
      shown(){
        if(!cue.valid())return;
        if(!travel||campusHall(area)||!sameArea(displayed,area))displayed=area;
        else displayed={...area,score:displayed.score||displayed};
        nextMajor=performance.now()+(area.campus?12000:25000);
        queued=candidate=null;travelling=false;
      }
    };
    return cue;
  }
  function walkArea(x,z,now){
    const area=sampleArea(x,z);
    if(returnArea&&area.id&&!sameArea(returnArea.area,area))returnArea=null;
    const surveyed=campusHall(area);
    if(!surveyed&&now-lastSample>1500){queued?.cancel();candidate=null}
    lastSample=now;
    if(!displayed){displayed=area;return false}
    const moved=distance(displayed,area);
    // A late first label describes where we already were. A missing district
    // is not evidence of a move back to its parent city.
    const campusCrossing=area.campus||displayed.campus;
    const lateLabel=!displayed.id||(!displayed.district&&!displayed.zone&&area.district);
    if(!campusCrossing&&lateLabel&&area.id&&moved<140){
      displayed={...area,score:displayed.score||displayed};
    }
    const parent=!campusCrossing&&!area.zone&&!area.district&&displayed.district&&
      (!displayed.city||key(displayed.city)===area.id);
    // A retained score can outlive its label. Compare the actual recording
    // anchor before deciding that the campus banner is already current.
    const staleScore=surveyed&&displayed.score&&!sameArea(displayed.score,area);
    if(!area.id||parent||(!staleScore&&sameArea(displayed,area))){
      candidate=queued=null;
      return false;
    }
    if(!candidate||!sameArea(candidate,area)){
      queued=null;candidate={...area,since:now};
      return false;
    }
    // Small, surveyed campus zones have exact borders. Streamed district
    // labels need wider spacing as their nearest centre can change by block.
    if(queued)return false;
    if(surveyed){
      // Recheck the footprint after a pause. A stationary player can finish
      // the dwell, even just across the boundary or during a prior cooldown.
      if(now-candidate.since<2500||now<Math.min(nextMajor,candidate.since+5000))return false;
    }else if(now<nextMajor||now-candidate.since<6000||
       moved<(campusCrossing?20:140)||distance(candidate,area)<(campusCrossing?10:18))return false;
    const cue=cueFor(area,false);
    // A music zone can span separate buildings and the street between
    // them (Soda & Cory). Keep the scoring cue, but show the actual place.
    const title=owned?.name||area.name;
    current={name:title,x,z,owner:owned,subtitle:subtitle(title,regionAt(x,z))};
    last={x,z};recent.set(area.id,now);cooldown=streetAfter=now+5000;
    announceWalk(title,cue);
    return true;
  }
  // A curated map label can supply a location while the area is still
  // streaming. Keep it out of the locality cache and music selection.
  function travelSubtitle(title,parts,banner){
    if(banner?.siteId)return banner.location;
    const area=subtitle(title,parts)||banner?.location;
    return [banner?.detail,area].filter(Boolean).join(' · ');
  }
  // A short lookup timeout can outlive the cover. Reuse existing samples,
  // but only resolve a confirmed pin near its own landing on the same trip.
  let unresolvedPin=null;
  function reportArrival(parts,x,z){
    if(G.mode!=='play')return;
    const pin=unresolvedPin;
    if(pin){
      if(pin.ticket!==serial||Math.hypot(x-pin.x,z-pin.z)>25)unresolvedPin=null;
      else if(parts?.gameLocation){
        unresolvedPin=null;
        pin.onCity(parts);
      }
    }
    recordCityVisit(parts);
  }
  function announce(name,x,z,known,travel=false,banner,onCity){
    forgetExit();
    candidate=queued=null;
    travelling=travel;
    sampleUntil=0;
    const ticket=++serial;
    unresolvedPin=onCity?{ticket,x,z,onCity}:null;
    request?.abort();request=null;refreshAfter=0;
    const now=performance.now();
    pending=current=active=last=ridgeActive=owned=null;
    sampleAfter=0;
    waiting=true;
    for(const [id,time] of recent)if(now-time>60000)recent.delete(id);
    cooldown=now+2200;
    locality(x,z,known).then(parts=>{
      if(ticket!==serial)return;
      waiting=false;
      // Capture short arrivals even between regular position samples.
      reportArrival(parts,x,z);
      const title=banner?.title||localTitle(name||parts[0],parts);
      if(!title){travelling=false;return}
      pending={name:title,subtitle:travelSubtitle(title,parts,banner),banner,awaitingArea:!banner?.siteId&&!parts.length,x,z,known,travel,until:performance.now()+2500};
    });
  }
  const locate=surveyPlaces(list,points);
  let owned=null,sampleAfter=0;
  // Outside the fixed survey, M already resolves reviewed sites, interiors
  // and streamed visits in priority order. Reuse only its occupied floor.
  function visitName(x,z,plan,indoor,inside){
    if(indoor&&(!plan?.room||plan.room===indoor)){
      const label=placeLabel(indoor,plan);
      if(label)return label;
    }
    if(plan){
      const room=roomAt(plan)||placeLabel(plan.room,plan),host=placeLabel(plan.name,plan);
      if(room&&!/^(?:main )?(?:lobby|entrance|foyer|vestibule)$/i.test(room))return room;
      return host||room;
    }
    if(!inside)return roads.thresholdAt?.(x,z,feet());
  }
  function ownerAt(x,z,indoor,inside,readPlan){
    const plan=readPlan?.();
    if(!inSurvey(frame,x,z))return visitName(x,z,plan,indoor,inside)||undefined;
    return locate(x,z,plan,indoor,inside);
  }
  function nearbyName(x,z){
    if(inSurvey(frame,x,z))return owned?.name||locate(x,z);
    const plaza=roads.plazaAt(x,z,feet());
    if(plaza)return plaza;
    const place=current||pending;
    if(place?.owner?.plaza)return '';
    return place&&Math.hypot(place.x-x,place.z-z)<65?place.name:'';
  }
  // Feed nearby storefronts into the game's existing area banner.
  let frontVersion=-1,fronts=[],doors=[];
  function storefront(x,z){
    if(frontVersion!==roads.generation){
      frontVersion=roads.generation;fronts=roads.venues();doors=roads.entrances();
      if(frame.home)for(const b of list)for(const shop of b.outlets||[]){
        if(shop.name)fronts.push([shop.name,shop.front.a,shop.front.c]);
      }
    }
    let score=32,shop;
    function consider(name,a,b){
      const d=Math.hypot(a-x,b-z)-(name===current?.name?3:0);
      if(d<score){
        score=d;
        shop={name,id:name.toLowerCase().trim(),x:a,z:b,r:32,shop:true};
      }
    }
    for(const [n,a,b] of fronts)consider(n,a,b);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      for(const p of bins.get(bin(x,z)+i*65536+j)||[])if(p.shop)consider(p.name,p.x,p.z);
    return shop;
  }
  // A deferred banner may be on the wrong side of a hall boundary even
  // within the usual travel tolerance. Check before the HUD can show it.
  function leftCampusArea(area,x,z){
    const [lat,lon]=frame.coords(x,z);
    const live={campus:berkeleyMusicArea({lat,lon})};
    return (campusHall(area)||campusHall(live))&&area.campus!==live.campus;
  }
  // Each tower is a landmark inside one music region. A visit to B
  // rearms A immediately, independent of generic POI name cooldowns.
  let ridgeActive=null;
  function ridgeArrival(x,z,now){
    const fort=ridgePlace(frame,x,z,ridgeActive);
    if(!fort){ridgeActive=null;return false}
    if(fort===ridgeActive)return true;
    ridgeActive=fort;
    const kind=fort[5];
    const label=kind==='beacon'?'Signal Platform':kind==='pavilion'?'Gabled Pavilion':'Watchtower '+kind;
    const name='Mutianyu · '+label;
    candidate=null;
    active=null;
    last={x,z};
    cooldown=streetAfter=now+4200;
    if(current?.name!==name){
      current={name,x,z,subtitle:'Huairou, Beijing, China'};
      show(name,current.subtitle,false);
    }
    return true;
  }
  // Use the normal HUD queue but invalidate a delayed title on a room,
  // storey, survey boundary or trip change. A place cue never changes music.
  function placeCue(place,arrival){
    return {
      sourceName:place.name,
      get indoorTitle(){return display(place.indoorTitle,arrival.x,arrival.z)},
      valid:()=>owned===place&&current===arrival,
      shown(){arrival.acknowledged=true},
      cancel(){if(current===arrival&&!arrival.acknowledged)current=null}
    };
  }
  function publishOwner(x,z,now){
    const place=owned;
    if(!place||now-place.since<500)return;
    if(current?.name===place.name&&!(current.silent&&place.enclosed)&&(!current.owner||current.owner===place||current.acknowledged))return;
    if(!place.enclosed&&now<streetAfter&&current?.travel)return;
    const name=place.name;
    current={name,x,z,owner:place,subtitle:subtitle(name,regionAt(x,z))};
    last={x,z};
    announceWalk(name,placeCue(place,current));
  }
  let roomTitle='',roomSince=0;
  let nextCitySample=0;
  function follow(x,z,overhead=false,indoor='',inside=false,readPlan){
    const now=performance.now();
    // Indoor banners can own every frame. Sample the known locality
    // independently without triggering another reverse lookup.
    if(!waiting&&now>=nextCitySample){
      nextCitySample=now+260;
      reportArrival(regionAt(x,z),x,z);
    }
    const surveyed=inSurvey(frame,x,z);
    if(!overhead&&now<sampleAfter&&owned?.inside===inside&&owned.indoor===indoor&&
       (surveyed?!owned.visit:owned.visit))return;
    // Outdoors, sample on the existing POI tick, not every animation frame.
    const sample=surveyed||owned?.visit||now>=next||((inside||indoor)&&now>=sampleAfter);
    if(!surveyed&&sample&&(inside||indoor))sampleAfter=now+120;
    const plan=!overhead&&sample?readPlan?.():undefined;
    // An explicit outdoor floor remains a map, not an enclosed room.
    const enclosed=plan?!plan.outdoors:!!(inside||indoor);
    const visit=sample&&!surveyed&&!overhead&&visitName(x,z,plan,indoor,inside);
    if(overhead||travelling||waiting||pending){
      if(interiorEdge||returnArea)forgetExit();
    }
    else if(sample)boundary(x,z,surveyed,plan,indoor,enclosed);
    if(!visit&&owned?.visit){
      if(current?.owner?.visit)current=last=null;
      owned=null;
    }
    // A floor, doorway or existing authored plaza still owns its label.
    const outdoor=!visit&&!surveyed&&!overhead&&!inside&&!indoor;
    const plaza=outdoor&&roads.plazaAt(x,z,feet());
    if(owned?.plaza&&owned.name!==plaza){
      if(current?.owner===owned){
        queued?.cancel();
        current=last=null;
        streetAfter=cooldown=0;
      }
      owned=null;
    }
    if(plaza){
      if(!owned?.plaza){
        owned={name:plaza,plaza:true,enclosed:false,since:now};
        active=null;
      }
    }else if((surveyed||visit)&&!overhead){
      // Use the same mounted plan as M, including its floor selection. Never
      // search other levels or guess a level from the HUD elevation.
      sampleAfter=now+120;
      const name=visit||locate(x,z,plan,indoor,inside);
      if(!owned||!!visit!==owned.visit||name!==owned.name||owned.floor!==plan?.id||owned.enclosed!==enclosed){
        if(queued&&current?.owner&&!current.travel)queued.cancel();
        owned={name,visit:!!visit,floor:plan?.id,inside,indoor,enclosed,since:visit&&active?.shop?now-500:now};
        active=null;
      }
      owned.inside=inside;owned.indoor=indoor;
      // Leave ownership, discovery keys and delayed subtitles on their
      // original names. Only shorten a matched indoor banner.
      if(owned.siteName!==plan?.name||owned.siteRoom!==plan?.room){
        owned.siteName=plan?.name;owned.siteRoom=plan?.room;
        const heading=plan&&placeLabel(plan.name,plan);
        owned.indoorTitle=plan&&(name===heading||name===placeLabel(plan.room,plan)||
          heading.startsWith(name+' · '))?indoorTitle(plan):undefined;
      }
      if(enclosed){
        queued?.cancel();candidate=null;
        if(waiting||pending){
          serial++;request?.abort();request=null;pending=null;waiting=travelling=false;
        }
        publishOwner(x,z,now);
        return;
      }
    }else owned=null;
    // Reaching this fallback without a mounted plan cannot identify a venue from G.
    if(indoor){
      indoor=placeLabel(indoor,plan);
      if(!indoor){roomTitle='';return}
    }
    if(indoor!==roomTitle){roomTitle=indoor;roomSince=now}
    if(indoor){
      queued?.cancel();candidate=null;
      if(now-roomSince>500&&current?.name!==indoor){
        serial++;request?.abort();request=null;pending=active=null;
        travelling=waiting=false;
        current={name:indoor,x,z,subtitle:subtitle(indoor,regionAt(x,z))};
        last={x,z};cooldown=streetAfter=now+2200;
        paintArrival(indoor,current.subtitle,false);
      }
      return;
    }
    if(queued&&leftCampusArea(queued.area,x,z))queued.cancel();
    if(now<next)return;
    next=now+260;
    if(version!==roads.nameVersion)rebuild();
    if(waiting)return;
    // Refresh as the player walks out of a locality. Update a visible
    // subtitle in place so the entrance animation and sound fire once.
    if(!request&&now>=refreshAfter&&!regionAt(x,z).length&&location.protocol!=='file:'){
      const ticket=serial;
      locality(x,z).then(parts=>{
        if(ticket!==serial||!parts.length)return;
        reportArrival(parts,x,z);
        const place=pending||current;
        if(!place||(place.subtitle&&!place.awaitingArea)||Math.hypot(place.x-x,place.z-z)>250)return;
        place.awaitingArea=false;
        const text=travelSubtitle(place.name,parts,place.banner);
        if(!text||text===place.subtitle)return;
        place.subtitle=text;
        if(!pending&&place.subtitle)paintArrival(place.name,place.subtitle,true);
      });
    }
    // Give a delayed HUD a frame to acknowledge the title after resuming.
    // If it was lost altogether, retry through the normal dwell and banner.
    if(queued&&campusHall(queued.area)&&now>=queued.expires){
      if(queued.overdue)queued.cancel();
      else queued.overdue=true;
    }
    // Deliver only in gameplay, once the first street blocks have had time to load.
    if(pending){
      if(roads.pending&&now<pending.until)return;
      current=pending;pending=null;
      recent.set(current.name.toLowerCase().trim(),now);
      last={x,z};cooldown=now+6500;streetAfter=now+2250;
      const destination=current.travel&&sampleArea(current.x,current.z,current.known);
      if(destination&&(Math.hypot(x-current.x,z-current.z)>140||leftCampusArea(destination,x,z))){
        travelling=false;current=null;return;
      }
      // A delayed coordinate arrival may have crossed several campus
      // boundaries while the first street tiles loaded.
      if(owned&&!destination){
        current.name=owned.name;
        current.owner=owned;
        current.subtitle=subtitle(owned.name,regionAt(x,z));
      }
      const cue=destination?cueFor(destination,true):owned?placeCue(owned,current):null;
      if(cue&&current.banner?.siteId){
        const arrival=current,ticket=serial;
        cue.displayPlace=update=>siteLabel(arrival.banner.siteId,label=>{
          if(ticket===serial&&arrival===current)update(label);
        });
      }
      paintArrival(localTitle(current.name,regionAt(x,z)),current.subtitle,false,cue);
      return;
    }
    if(travelling&&queued){
      if(Math.hypot(x-current.x,z-current.z)>140)queued.cancel();
      else return;
    }
    if(overhead){queued?.cancel();candidate=null}
    else if(!queued&&ridgeArrival(x,z,now))return;
    else if(walkArea(x,z,now))return;
    if(queued)return;
    // Within the authored survey, a cooling-down winner still owns the
    // location. Never fall through to the next-nearest streamed POI.
    if(surveyed||plaza||visit){
      publishOwner(x,z,now);
      return;
    }
    // Passing a shop takes less time than the general landmark cooldown.
    // Use the same banner immediately without awaiting the road queue or reverse geocoding.
    const shop=overhead?null:storefront(x,z);
    if(shop&&now>=streetAfter&&(shop.id!==current?.name.toLowerCase().trim()||!active)&&
       (!last||Math.hypot(x-last.x,z-last.z)>1.5)&&now-(recent.get(shop.id)??-Infinity)>12000){
      current={name:shop.name,x,z,subtitle:subtitle(shop.name,regionAt(x,z))};
      active=shop;last={x,z};recent.set(shop.id,now);
      streetAfter=now+2250;cooldown=now+4500;
      announceWalk(current.name);
      return;
    }
    if(active?.shop&&!shop&&Math.hypot(x-active.x,z-active.z)>32)active=null;
    if(now<cooldown||last&&Math.hypot(x-last.x,z-last.z)<4)return;
    if(shop&&active?.shop&&shop.id===active.id)return;
    let best=null,score=Infinity;
    function consider(name,id,d,r,penalty=0){
      if(frame.home&&undergroundName(name))return;
      // The gate's major POI radius reaches Geunjeongjeon's south
      // porch. Keep its arrival cue near the passage on either side.
      if(d>12&&/^(사정문|Sajeongmun(?: Gate)?)$/i.test(name))return;
      if(d>r||id===candidate?.id||id===displayed?.id||id===current?.name.toLowerCase().trim()||now-(recent.get(id)??-Infinity)<60000)return;
      if(d+penalty<score){score=d+penalty;best={name,id,x,z,r}}
    }
    if(!overhead)for(const [name,a,b] of doors)consider(name,name.toLowerCase().trim(),Math.hypot(x-a,z-b),27);
    for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
      const key=bin(x,z)+u*65536+v;
      for(const p of bins.get(key)||[]){
        if(!p.shop&&(!overhead||p.r>=50))consider(p.name,p.id,Math.hypot(x-p.x,z-p.z),p.r,p.r===72?20:0);
      }
      if(overhead)continue;
      for(const p of lines.get(key)||[]){
        const {a,b,dx,dz}=p;
        const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
        const street=p.type==='street';
        consider(p.name,p.id,Math.hypot(x-a-t*dx,z-b-t*dz),street?12:40,street?110:45);
      }
    }
    const area=districtAt(x,z,overhead);
    if(area)consider(area.name,area.id,0,35,37);
    if(best){
      // A new arrival should not wait for a network round trip for the subtitle.
      current={...best,subtitle:subtitle(best.name,regionAt(x,z))};
      recent.set(best.id,now);active=best;last={x,z};cooldown=now+5300;streetAfter=now+2300;
      const ambient=(!!area&&best.id===area?.id&&area?.type!=='building')||best.id===key(regionAt(x,z)[0]);
      announceWalk(best.name,ambient?outdoorCue():undefined);
      for(const [id,time] of recent)if(now-time>60000)recent.delete(id);
    }
  }
  function reset(){
    unresolvedPin=null;
    forgetExit();
    candidate=queued=null;travelling=false;
    serial++;request?.abort();request=null;waiting=false;
    sampleUntil=0;
    pending=current=active=last=cached=ridgeActive=owned=null;
    roomTitle='';roomSince=sampleAfter=0;
    cooldown=streetAfter=next=nextCitySample=refreshAfter=0;recent.clear();
    bins.clear();lines.clear();areas.length=0;districts.length=0;version=frontVersion=-1;fronts=[];doors=[];
  }
  // Read the same locality used by the arrival banner, independent of
  // short-lived street names and storefronts. No extra geocoder request.
  function cityAt(x,z){return regionAt(x,z)[0]||''}
  function mapCityAt(x,z){
    // The HUD shares the outdoor owner. Keep cityAt and music regional.
    const parts=regionAt(x,z),city=parts.display?.[0]||parts[0]||'';
    return parts.stateCode?city+', '+parts.stateCode:city;
  }
  return {beginMusic,musicArea,musicCity,musicDistrict,follow,announce,ownerAt,nearbyName,cityAt,mapCityAt,countryAt:(x,z)=>regionAt(x,z).countryCode,reset};
}
