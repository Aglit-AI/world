import {drivingQuery,roadEvidence} from './roadEvidence.js';
import {installed} from './outline.js';
import {landmarkDetail,streetWindow} from './landmarkDetail.js';
import {houseDistrict,sameHouse} from './houseDistricts.js';
import {durantBuildings} from './durantBuildings.js';
import {outline} from './outline.js';
import {berkeleySignals} from '../worlds/earth/regions/us/berkeley/berkeleySignals.js';
import {furnitureIndex,furnitureQuery} from '../worlds/earth/streets/streetFurniture.js';
import {plantingIndex,plantingQuery} from '../worlds/earth/ecology/planting.js';
import {roadIndex,roadQuery} from '../worlds/earth/streets/roadside.js';
// The base tiles merge features by render height and discard original tags.
// Only Dev retains bounded public source packets for subsequent visits.
let archive;
export function visitEvidence(){
  if(!globalThis.location||!['localhost','127.0.0.1','[::1]','world.dev.aglit.ai'].includes(location.hostname)||
     !('indexedDB' in globalThis))return;
  return archive??=import('./arrivalEvidence.js').catch(()=>null);
}
import {Color} from 'three';
import {nearbyFinish} from '../worlds/earth/architecture/architecture.js';
import {identity} from './details.js';
import {tenant} from './shops.js';

export function architecturalTags(t,prior){
  const architecture=t['building:architecture']||t.architectural_style||t.architecture||prior?.architecture;
  const material=t['building:material']||t['facade:material']||prior?.['building:material'];
  const roofMaterial=t['roof:material']||t['building:roof:material']||prior?.roofMaterial;
  const year=parseInt(t.start_date,10)||prior?.year;
  const historic=t.historic||prior?.historic;
  const use=t.building&&t.building!=='yes'?t.building:prior?.use;
  const number=t['addr:housenumber']||prior?.number;
  if(architecture||material||roofMaterial||year||historic||use||number)return {number,architecture,roofMaterial,year,historic,use,'building:material':material};
}

// Use the first recognized value in a compound tag. An explicit paint
// colour takes precedence over a material's approximate natural colour.
const finishes=new Map();
for(const [hex,keys] of Object.entries({
  '#ad6752':'brick bricks brickwork red_brick masonry',
  '#d5ba84':'yellow_brick buff_brick sandstone',
  '#e1d6bd':'limestone white_stone plaster stucco render',
  '#bdb7ad':'concrete reinforced_concrete concrete_block cement concrete_panels',
  '#ac9e91':'stone fieldstone stonework natural_stone',
  '#c58b59':'wood wooden timber wood_panels clapboard',
  '#967454':'wood_shingles shingle shingles shake',
  '#93a5ad':'metal sheet_metal corrugated_metal aluminium aluminum steel zinc',
  '#607281':'slate eternit fibre_cement fiber_cement',
  '#b75940':'tile tiles roof_tiles clay clay_tiles terracotta terra_cotta pantile',
  '#8cb0bf':'glass glazed glazing mirror curtain_wall',
  '#6f988a':'copper oxidized_copper',
  '#555761':'tar tar_paper bitumen asphalt asphalt_shingles roofing_felt',
  '#839967':'grass green_roof living_roof vegetation plants',
  '#ceb47d':'thatch thatched straw',
  '#f2ead7':'off_white cream ivory_white',
  '#45474c':'anthracite charcoal',
}))for(const key of keys.split(' '))finishes.set(key,hex);

function paint(...values){
  for(const value of values){
    if(typeof value!=='string')continue;
    for(const item of value.toLowerCase().split(';')){
      const key=item.trim().replace(/[ -]+/g,'_');
      if(/^#[a-f\d]{3}$/.test(key))return '#'+[...key.slice(1)].map(c=>c+c).join('');
      if(/^#?[a-f\d]{6}$/.test(key))return '#'+key.slice(-6);
      const rgb=Color.NAMES[key.replace(/_/g,'').replace(/grey/g,'gray')];
      if(typeof rgb==='number')return '#'+rgb.toString(16).padStart(6,'0');
      if(finishes.has(key))return finishes.get(key);
    }
  }
}
function taggedColour(t,...prefixes){
  for(const prefix of prefixes){
    const color=paint(t[prefix+'colour'],t[prefix+'color']);
    if(color)return color;
  }
}
// Reuse the detailed tag parser on first paint, before any supplemental
// data arrives. Most vector tiles provide bare numbers and no colours.
export function metres(value){
  if(typeof value==='number')return Number.isFinite(value)&&value>=0?value:undefined;
  if(value==null)return;
  const s=String(value??'').trim().toLowerCase().replace(',','.');
  const metric=s.match(/^(\d+(?:\.\d+)?)\s*(?:m|metres?|meters?)?$/);
  if(metric)return +metric[1];
  const feet=s.match(/^(\d+(?:\.\d+)?)\s*(?:ft\.?|feet|foot|'|′)\s*(?:(\d+(?:\.\d+)?)\s*(?:in\.?|inches|inch|"|″))?$/);
  if(feet&&!(+feet[2]>=12))return +feet[1]*.3048+Number(feet[2]||0)*.0254;
}

export function applyFinishes(b,t){
  b.colour=taggedColour(t,'building:','facade:','')||b.colour||paint(t['building:material'],t['facade:material']);
  b.tile=taggedColour(t,'roof:','building:roof:')||b.tile||paint(t['roof:material'],t['building:roof:material']);
  const glass=taggedColour(t,'window:','glass:','building:windows:','windows:','building:window:','building:glass:');
  if(glass)b.glass=glass;
}

const ordinary=/^(yes|house|detached|terrace|residential|apartments|semidetached_house)$/;
const plain=t=>!t.amenity&&!t.historic&&!t.tourism&&ordinary.test(t.building);
const finishRange=48;
export function attributes(frame,refresh){
  const finishesByCell=new Map();
  let last,request,next=0,revision=0,limited=false,failures=0;
  const cells=new Map(),names=[],features=[],ways=[];
  // Keep only a nearby, bounded trail of mapped shop points in this coordinate frame.
  let shops=new Map();
  const shopCells=new Map(),roadside=roadIndex(),driving=roadEvidence(),furniture=furnitureIndex(),planting=plantingIndex();
  let seeded,durant,detailOwner;
  function indexShops(){
    shopCells.clear();
    function add(p){
      if(!p.groundFloor||!p.kind)return;
      const k=Math.floor(p.x/32)+','+Math.floor(p.z/32);
      if(!shopCells.has(k))shopCells.set(k,[]);
      shopCells.get(k).push(p);
    }
    for(const p of shops.values())add(p);
    if(durant&&!shops.has(durant.cafe.id))add(durant.cafe);
  }
  function reset(){
    detailOwner=null;shops.clear();shopCells.clear();roadside.reset();driving.reset();furniture.reset();planting.reset();seeded=null;durant=null;
    request?.abort();request=null;last=null;failures=0;limited=false;next=0;ways.length=0;cells.clear();finishesByCell.clear();names.length=features.length=0;revision++;
  }
  function follow(x,z){
    if(!seeded||Math.hypot(x-seeded.x,z-seeded.z)>175){
      seeded={x,z};
      // Seed before the first block is locked, even without network access.
      const [dx,dz]=frame.position(37.867839,-122.258637);
      const near=Math.hypot(dx-x,dz-z)<850;
      if(near!==!!durant){
        durant=near?durantBuildings(frame):null;
        indexShops();revision++;refresh();
      }
      const rows=berkeleySignals(frame,x,z);
      if(rows.length){roadside.replace(rows,frame,x,z);revision++;refresh()}
    }
    if(frame.home&&Math.abs(x)<340&&Math.abs(z)<290)return;
    const now=performance.now();
    if(now<next||last&&Math.hypot(x-last.x,z-last.z)<175)return;
    const reach=failures?190:285;
    const [s,w]=frame.coords(x-reach,z+reach),[n,e]=frame.coords(x+reach,z-reach);
    if(w>e)return;
    last={x,z};next=now+25000;
    request?.abort();request=new AbortController();
    const owner=request,{signal}=owner,{ox,oz,span}=frame;
    const current=()=>request===owner&&frame.ox===ox&&frame.oz===oz&&frame.span===span;
    const timer=setTimeout(()=>owner.abort(),14500);
    const bounds=[s,w,n,e].map(v=>v.toFixed(5)).join(',');
    // A tenant is often a node inside an unnamed building. Keep separate
    // result limits so a dense residential block cannot crowd out the POIs.
    const data='[out:json][timeout:10][bbox:'+bounds+'];'+
      '(node[waterway=waterfall];way[waterway=waterfall];node[natural=volcano];);out geom 24;'+
      '(node[name][~"^(shop|amenity|tourism|leisure|historic|office|craft)$"~"."];'+
      'way[name][~"^(shop|amenity|tourism|leisure|historic|office|craft)$"~"."];);out center 360;'+
      'way[building];out geom 600;node(w)["entrance"~"^(main|yes)$"];out body 250;'+roadQuery+furnitureQuery+plantingQuery+drivingQuery(bounds);
    const endpoint='https://overpass-api.de/api/interpreter';
    const key='osm-base/'+reach+'/'+Math.round((s+n)*1000)+'/'+Math.round((w+e)*1000);
    async function windowData(){
      const store=visitEvidence();
      if(store){
        // Only reuse a complete response for this exact query and bounds.
        // The rounded evidence key alone can span different street windows.
        const saved=await (await store)?.restore(key,86400000,endpoint+'?'+new URLSearchParams({data}));
        if(saved)try{
          const result=JSON.parse(await saved.text());
          if(Array.isArray(result.elements)&&!result.remark)return result;
        }catch{}
      }
      const r=await fetch(endpoint+'?'+new URLSearchParams({data}),{signal,headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer'});
      if(!r.ok)throw Error();
      if(!store)return r.json();
      const raw=await r.blob(),result=JSON.parse(await raw.text());
      if(current()&&!signal.aborted&&result.elements?.length&&!result.remark)
        store.then(m=>m?.allowed(r)&&m.save(key,'OpenStreetMap contributors / ODbL',[s,w,n,e],endpoint+'?'+new URLSearchParams({data}),raw));
      return result;
    }
    // The local layer can arrive before or after the network. Retire it on
    // travel or a newer window, even if that request has already finished.
    const windowOwner=detailOwner=owner;
    let local=[],live;
    const nearby=landmarkDetail(frame,x,z);
    if(nearby)nearby.then(rows=>{
      if(!rows.length||detailOwner!==windowOwner||frame.ox!==ox||frame.oz!==oz||frame.span!==span)return;
      local=rows;
      install(live||{elements:[]},!live);
      refresh();
    }).catch(error=>console.warn('Landmark detail unavailable',error));
    function install(response,seedOnly=false){
        const result={...response,elements:streetWindow(response.elements,local,frame,x,z)};
        if(!Array.isArray(result.elements))throw Error('Missing building attributes');
        if(!seedOnly){
          cells.clear();finishesByCell.clear();names.length=features.length=0;
          failures=0;limited=!!result.remark;
        }else{
          for(let i=names.length-1;i>=0;i--)if(names[i][4]==='shop')names.splice(i,1);
        }
        const incoming=[],fresh=new Map(),doors=new Map();
        // Only a node belonging to the matched way can locate its entrance.
        for(const r of result.elements){
          const tags=r.tags;
          if(r.type!=='node'||!['main','yes'].includes(tags?.entrance)||
             (tags.level!=null&&String(tags.level)!=='0')||
             (tags.access&&!['yes','public','permissive'].includes(tags.access))||
             !Number.isFinite(r.lat+r.lon))continue;
          doors.set(r.id,{point:frame.position(r.lat,r.lon),main:tags.entrance==='main'});
        }
        for(const row of result.elements){
          if(row.geometry?.length&&!row.center){
            const pts=row.geometry.filter(p=>p&&Number.isFinite(p.lat+p.lon));
            if(pts.length!==row.geometry.length||pts.length>2000)continue;
            const ys=pts.map(p=>p.lat),xs=pts.map(p=>p.lon);
            row.center={lat:(Math.min(...ys)+Math.max(...ys))/2,lon:(Math.min(...xs)+Math.max(...xs))/2};
          }
          const {tags:t}=row,center=row.center||row;
          if(!t||!center||!Number.isFinite(center.lat+center.lon))continue;
          const [a,b]=frame.position(center.lat,center.lon);
          const name=(t.name||t['name:en']||t['name:fr']||t.brand)?.trim().slice(0,110);
          const nature=t.waterway==='waterfall'?'waterfall':t.natural==='volcano'?'volcano':null;
          if(nature){
            features.push({kind:nature,x:a,z:b,name,height:parseFloat(t.height),status:t['volcano:status'],path:row.geometry?.map(p=>frame.position(p.lat,p.lon))});
            if(name)names.push([name,a,b,true,nature]);
            continue;
          }
          if(name&&(t.shop||t.craft||t.amenity||t.tourism||t.leisure||t.historic||t.office)&&
             !/^(bench|toilets|parking|waste_basket|bicycle_parking|vending_machine|recycling)$/.test(t.amenity)){
            const shop=t.shop||t.craft||/^(cafe|restaurant|bar|fast_food|bank|pharmacy|pub|ice_cream|clinic|dentist)$/.test(t.amenity);
            if(shop){
              const id=row.type+':'+row.id;
              const cuisine=t.cuisine?.split(';')[0]?.trim().toLowerCase();
              const food=/^(cafe|restaurant|fast_food|ice_cream)$/.test(t.amenity);
              const style=t.shop||t.craft||(food&&/^(ramen|noodle|coffee|tea|bubble_tea|ice_cream)$/.test(cuisine)?cuisine:t.amenity);
              const info=identity({class:style,name});
              const kind=t.shop||t.craft?'market':info?.kind;
              const groundFloor=t.level==null||String(t.level).split(';').includes('0');
              if(Math.hypot(a-x,b-z)<560)fresh.set(id,{x:a,z:b,name,kind,style,groundFloor,
                // Keep only listing fields from this shop's existing map response.
                listing:{
                  node:id,style,website:t.website||t['contact:website']||t.url,
                  yelp:t['contact:yelp']||t.yelp,
                  hours:t.opening_hours,phone:t.phone||t['contact:phone'],cuisine:t.cuisine,
                  street:t['addr:street'],number:t['addr:housenumber'],city:t['addr:city'],
                  region:t['addr:state'],postcode:t['addr:postcode'],country:t['addr:country']
                }});
            }else if(t.tourism==='information'&&t.information==='board'&&t.board_type==='notice'&&
                     t.highway!=='elevator'&&t.amenity!=='elevator'&&t.indoor!=='elevator'){
              // Keep the sign searchable without announcing its subject as a destination.
              names.push([name,a,b,false,'skip']);
            }else names.push([name,a,b,!!(t.historic||t.tourism||t.leisure==='park'),'poi']);
          }
          if(!t.building||t.indoor||row.type!=='way')continue;
          const way=outline(row,frame);
          const entries=doors.size&&row.nodes?[...new Set(row.nodes)].map(id=>doors.get(id)).filter(Boolean):[];
          const mains=entries.filter(e=>e.main);
          const entry=(mains.length===1?mains[0]:entries.length===1?entries[0]:null)?.point;
          if(way){
            const height=metres(t.height??t['building:height']);
            if(height>=3&&height<=850){
              way.height=height;way.unknown=false;way.measured=true;
              way.pitched=way.shape?way.shape!=='flat':height<16;
            }
            if(entry)way.mappedEntry=entry;
            incoming.push(way);
          }
          if(name)names.push([name,a,b,/hall|tower|museum|library|church|temple|theatre|palace|cathedral/i.test(name),'building']);
          const k=Math.floor(a/32)+','+Math.floor(b/32);
          if(!cells.has(k))cells.set(k,[]);
          const sample={a,b,t,name,id:row.id,entry};
          const candidate=houseDistrict(row,way);
          if(candidate)sample.houseCandidate=candidate;
          cells.get(k).push(sample);
          if(plain(t)){
            applyFinishes(sample,t);
            if(sample.colour||sample.tile){
              const bin=Math.floor(a/finishRange)+','+Math.floor(b/finishRange);
              if(!finishesByCell.has(bin))finishesByCell.set(bin,new Map());
              finishesByCell.get(bin).set(row.id,sample);
            }
          }
        }
        // Street controls have their own limits, so a dense crossing never
        // displaces a building. Keep the previous window on incomplete data.
        if(!result.remark||local.length){
          const seen=new Set(result.elements.filter(r=>r.type==='node').map(r=>r.id));
          roadside.replace(result.elements.concat(berkeleySignals(frame,x,z).filter(r=>!seen.has(r.id))),frame,x,z);
          furniture.replace(result.elements,frame,x,z);
          planting.replace(result.elements,frame,x,z,local.length?320:reach);
        }
        // Two query windows at most. A new point for the same OSM object wins.
        for(const [id,p] of shops){
          if(fresh.size>=720)break;
          if(!fresh.has(id)&&Math.hypot(p.x-x,p.z-z)<560)fresh.set(id,p);
        }
        shops=fresh;indexShops();
        for(const p of shops.values())names.push([p.name,p.x,p.z,false,'shop']);
        limited ||= incoming.length>=600;
        if(!seedOnly){
          const previous=ways.filter(h=>Math.hypot(x-h.x,z-h.z)<560);
          ways.length=0;ways.push(...incoming,...previous.slice(0,600));
        }
        revision++;
    }
    windowData().then(result=>{
        if(signal.aborted||!current())return;
        // Clipped road geometry can include null vertices. Keep it out of
        // the building and landmark pass, which requires complete outlines.
        if(Array.isArray(result.elements)){
          const ways=[];
          result.elements=result.elements.filter(row=>{
            if(row.type==='node'&&(row.tags?.power==='pole'||row.tags?.man_made==='utility_pole')||
              row.type==='way'&&(row.tags?.power==='minor_line'||row.tags?.communication==='line'&&row.tags.location==='overhead')){
              ways.push(row);return false;
            }
            if(row.type!=='way'||!row.geometry||row.tags?.building||
                !(row.tags?.highway||/^(guard_rail|jersey_barrier)$/.test(row.tags?.barrier)))return true;
            ways.push(row);return false;
          });
          if(!result.remark&&ways.length){
            try{driving.replace(ways,frame,x,z)}catch{} // Keep the rest of the street window usable.
          }
        }
        install(result);
        live=result;
      }).catch(()=>{if(current()){last=null;limited=true;next=performance.now()+(++failures===1?12500:90000)}})
      .finally(()=>{
        clearTimeout(timer);
        if(request!==owner)return;
        if(!current()){last=null;next=0}
        request=null;
        refresh();
      });
  }
  // Join on the actual footprint, including holes, never the closest street.
  // Only clone changed shells. A locked block keeps its exact shape and heights.
  function withShops(houses,inside){
    if(!shopCells.size||!houses.length)return houses;
    const hits=new Map();
    for(const h of houses){
      if(h.part||h.lift||h.model||(installed(h)&&!h.campusArt?.site?.retainShops)||h.inferred)continue;
      const rim=h.rim[0];
      let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
      for(const [x,z] of rim){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)}
      if(r-l>320||b-t>320)continue;
      for(let i=Math.floor(l/32);i<=Math.floor(r/32);i++)for(let j=Math.floor(t/32);j<=Math.floor(b/32);j++){
        for(const p of shopCells.get(i+','+j)||[]){
          if(p.x<l||p.x>r||p.z<t||p.z>b||!inside(p.x,p.z,rim)||h.rim.slice(1).some(hole=>inside(p.x,p.z,hole)))continue;
          if(!hits.has(p)||hits.get(p).size>h.size)hits.set(p,h);
        }
      }
    }
    if(!hits.size)return houses;
    const edits=new Map();
    for(const [p,h] of hits){
      const target=edits.get(h)||{...h,tenants:[...(h.tenants||[])]};
      // A vector-tile pin may already occupy this storefront. Enrich it
      // only if its name and location agree within this same footprint.
      const index=target.tenants.findIndex(t=>t.name===p.name&&Math.hypot(t.x-p.x,t.z-p.z)<20);
      if(index>=0&&p.listing){
        target.tenants[index]={...target.tenants[index],listing:p.listing};
        edits.set(h,target);
        continue;
      }
      const count=target.tenants.length;
      tenant(target,p);
      if(target.tenants.length>count)edits.set(h,target);
    }
    return edits.size?houses.map(h=>edits.get(h)||h):houses;
  }
  function match(h,inside){
    if(h.lift||h.inferred||(!cells.size&&!durant))return h;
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
    // Live tags take priority. Require close bounds and comparable area
    // before transferring historical tags to a tile polygon.
    const fallback=!best&&durant&&!h.model&&!h.campusArt&&!h.part&&!h.tiered&&!h.measured;
    if(fallback){
      limit=2;
      for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
        for(const p of durant.cells.get(u+','+v)||[]){
          if(Math.abs(p.size-h.size)>.2*h.size)continue;
          const d=Math.hypot(p.a-x,p.b-z);
          if(d<limit){best=p;limit=d}
        }
      }
    }
    // Only fill missing finishes on ordinary low-rise shells. A matched
    // footprint never votes for its own fallback.
    function suggested(b){
      if(!finishesByCell.size||(best&&!plain(best.t))||(b.colour&&b.tile)||b.height>18||b.size>650||
         (b.kind&&b.kind!=='residential')||b.part||b.model||b.authored||b.campusArt||b.tiered)return b;
      const others=[],cx=Math.floor(x/finishRange),cz=Math.floor(z/finishRange);
      for(let u=cx-1;u<=cx+1;u++)for(let v=cz-1;v<=cz+1;v++){
        const bin=finishesByCell.get(u+','+v);
        if(!bin)continue;
        for(const p of bin.values()){
          const d2=(p.a-x)**2+(p.b-z)**2;
          if(p.id!==best?.id&&d2>4&&d2<=finishRange**2)others.push(p);
        }
      }
      const nearCoat=b.colour?undefined:nearbyFinish(others,'colour');
      const nearTile=b.tile||b.shape==='flat'?undefined:nearbyFinish(others,'tile');
      return nearCoat||nearTile?{...b,nearCoat,nearTile}:b;
    }
    if(!best)return suggested(h);
    const {name,t}=best;
    const info=identity({class:t.building,subclass:t.amenity||t.tourism,name});
    if(info&&t.religion)info.style=t.religion;
    const b={...h,tagged:true,name:name||h.name,metadata:architecturalTags(t,h.metadata)};
    if(best.entry&&!fallback)b.mappedEntry=best.entry;
    if(info&&(!b.kind||b.kind==='school')){b.kind=info.kind;b.style=info.style}
    const floors=Number(t['building:levels']??t['building:storeys']??t['building:stories']??t.levels);
    const levels=floors>=1&&floors<=150?Math.round(floors):0;
    if(levels)b.levels=levels;
    const roof=metres(t['roof:height']);
    if(roof>=0&&roof<=100)b.roofHeight=roof;
    const height=metres(t.height??t['building:height']);
    const measured=height>=3&&height<=850&&!(height===5&&b.levels>1);
    if(measured){b.measured=true;b.height=height;b.unknown=false;b.estimate=null}
    else if(b.levels&&h.unknown&&!h.measured){
      // Five metres is the vector tile fallback for an unknown building.
      const cap=Number.isFinite(b.roofHeight)?b.roofHeight:1;
      b.height=b.levels*3.25+cap;
    }
    if(info?.kind==='residential'&&h.size>480&&b.height<45){
      b.residential=true;
      if(!fallback&&!levels&&!measured&&!h.measured&&h.unknown&&(!h.levels||h.quad)){
        b.levels=Math.min(7,Math.max(3,Math.round(Math.sqrt(h.size)/16)));
        b.height=b.levels*3.25+1;
      }
    }
    b.pitched=b.height<16;
    b.shape=t['roof:shape']||b.shape;
    applyFinishes(b,t);
    if(h.reviewedShell&&!fallback&&t.building==='yes'&&Object.keys(t).length===1)b.unspecifiedShell=true;
    if(best.houseCandidate&&!fallback&&sameHouse(h,best.houseCandidate,best.id))
      b.houseDistrict=best.houseCandidate.district;
    return suggested(b);
  }
  return {follow,match,withShops,reset,names,features,
    // fillOutlines takes the first occurrence of each direct way ID.
    get ways(){return durant?ways.concat(durant.ways):ways},
    roadside,driving,furniture,planting,get limited(){return limited},get busy(){return !!request},get revision(){return revision}};
}
