import * as T from 'three';
import {patterns as builtin} from './metroRoutes.js';
import {t} from '../../../i18n.js';

const colors={Yellow:'#f6d936',Red:'#dd343e',Green:'#379964',Orange:'#ee9633',Blue:'#1795dd'};
const silver='#c4ccd2';
const stock={
  JY:{name:'JR 山手線 · Yamanote',count:11,half:9.73,w:1.475,door:7.26,deck:1.12,four:true,
    paint:silver,seat:'#698e4c',band:'#99cf37',doors:'#97c93e'},
  V:{name:'Victoria line',count:8,half:8.03,w:1.34,door:5.85,deck:.88,four:true,
    paint:'#f5f5ec',seat:'#38537e',band:'#17407a',doors:'#cd2438'},
  NY:{name:'NYC · 7',count:11,half:7.53,w:1.34,door:5.16,deck:1.13,
    paint:silver,seat:'#77b2cf',band:'#252c38',doors:'#9daab3'}
};
for(const key of Object.keys(colors))stock[key]={name:'BART · '+key,count:key==='Yellow'?8:6,
  half:10.36,w:1.6,door:7.3,deck:1.14,paint:'#e4e9ea',band:'#1688c2',doors:'#2389c1',seat:'#87b743'};

// Load only the region the player is visiting. Index street access points
// separately from train stopping positions, especially at large interchanges.
const patterns={...builtin},areas=new Map(),loading=new Map();
const cell=(lat,lon)=>Math.floor(lat*250)*100000+Math.floor(lon*250);
function register(key,route){
  const {path,stops,entrances,model}=route;
  if(!path?.length||!stops?.length||stops.length<2||!(model||stock[key]))return;
  if(stops.some(([i],j)=>!path[i]||j&&i<=stops[j-1][0]))return;
  patterns[key]=route;
  if(model){
    const bus=/Metrobús|\bBRT\b/i.test(model.name);
    stock[key]=bus?{...model,bus,deck:.69}:model;
  }
  // Airport ring services use separate platforms at their terminus.
  // End there instead of drawing an artificial segment across the yard.
  const loop=route.loop&&!route.oneDirection||key==='JY';
  for(let i=0;i<stops.length-(loop?1:0);i++){
    const doors=entrances?.[i],verified=!!doors?.length;
    for(const loc of verified?doors:[path[stops[i][0]]]){
      const k=cell(loc[0],loc[1]);
      if(!areas.has(k))areas.set(k,[]);
      areas.get(k).push({key,i,loc,verified,loop});
    }
  }
}
for(const [key,route] of Object.entries(builtin))if(key!=='NY'&&key!=='V')register(key,route);
// Golden Gate Ferry. Approximate navigable course around the city piers,
// south of Alcatraz, then into Richardson Bay. Access is on dry land.
register('GGF_Sausalito',{
  model:{name:'Golden Gate Ferry',ferry:true,count:1,half:10.6,w:3.15,door:7.8,deck:1.55,
    paint:'#faf8f0',band:'#cf4528',seat:'#297d8c',doors:'#eaecee'},
  speed:6.7,path:[[37.79634,-122.39168],[37.79706,-122.39063],[37.798,-122.3902],
    [37.799,-122.39035],[37.8003,-122.3911],[37.806,-122.396],[37.8113,-122.4025],
    [37.8135,-122.407],[37.815,-122.412],[37.817,-122.423],[37.82,-122.433],
    [37.825,-122.440],[37.837,-122.452],[37.848,-122.465],[37.854,-122.473],
    [37.8554,-122.4759],[37.8559,-122.4779]],
  stops:[[0,'San Francisco Ferry Building',0],[16,'Sausalito Ferry Terminal',0]],
  entrances:{0:[[37.79553,-122.39405]],1:[[37.85585,-122.47978]]}
});
export function boardPrompt(model){
  return model.ferry?t('transit.boardFerry','Board ferry'):model.bus?t('transit.boardBus','Board bus'):t('transit.boardTrain','Board train');
}
// One-degree buckets with overlapping edges. Derived from all registered
// station access points, so cross-border services load on either side.
const areasFallback=new Set();
const regionCells={"18685":["South"],"19044":["South"],"19045":["South"],"19074":["Auckland"],"19075":["Auckland"],"19434":["Auckland"],"19921":["Latin"],"20269":["Latin"],"20490":["South"],"20491":["South"],"22888":["Africa"],"23248":["Africa"],"23892":["Latin"],"23893":["Latin"],"23896":["Latin"],"24256":["Latin"],"30166":["South"],"30167":["South"],"33043":["South"],"33044":["South"],"33401":["South"],"33761":["South"],"34664":["Latin"],"34743":["Africa"],"35498":["Africa"],"35858":["Africa"],"37360":["South"],"37740":["South"],"37741":["South"],"39132":["South"],"39320":["Latin"],"39321":["Latin"],"39492":["South"],"40613":["EastAsia"],"40614":["EastAsia"],"41266":["Africa"],"41275":["Africa"],"41341":["EastAsia"],"41499":["Americas"],"41631":["Africa"],"41635":["Africa"],"41701":["EastAsia"],"42736":["South"],"42737":["South"],"43051":["Africa"],"43411":["Africa"],"43501":["EastAsia"],"43774":["Africa"],"43775":["Africa"],"43861":["EastAsia"],"43982":["Americas"],"43983":["Americas"],"44002":["Americas"],"44003":["Americas"],"44134":["Africa"],"44341":["Americas"],"44363":["Americas"],"44375":["Americas"],"44452":["Africa"],"44453":["Africa"],"44590":["EastAsia"],"44701":["Americas"],"44702":["Americas"],"44813":["Africa"],"44955":["EastAsia"],"45230":["Africa"],"45231":["Africa"],"45315":["EastAsia"],"45319":["EastAsia"],"45543":["Africa"],"45550":["Africa"],"45666":["EastAsia"],"45667":["EastAsia"],"45777":["Muni"],"46026":["EastAsia"],"46027":["EastAsia"],"46182":["Americas"],"46183":["Americas"],"46387":["EastAsia"],"46400":["EastAsia"],"46514":["Americas"],"46515":["Americas"],"46542":["Americas"],"46543":["Americas"],"46544":["Americas"],"46736":["EastAsia"],"46867":["Americas"],"46868":["Americas"],"46904":["Americas"],"46905":["NYC","NorthRail"],"46906":["NYC","NorthRail"],"46907":["NorthRail"],"46976":["Europe"],"47008":["Africa"],"47009":["Africa"],"47096":["EastAsia"],"47227":["Americas"],"47228":["Americas"],"47252":["Americas"],"47265":["NorthRail"],"47266":["NorthRail"],"47267":["NorthRail"],"47268":["NorthRail"],"47342":["Europe"],"47352":["Europe"],"47368":["Africa"],"47369":["Africa"],"47612":["Americas"],"47628":["Americas"],"47629":["Americas"],"47841":["EastAsia"],"47980":["Americas"],"48201":["EastAsia"],"48326":["Americas"],"48656":["Americas"],"48657":["Americas"],"48686":["Americas"],"48706":["Americas"],"49377":["Americas"],"49862":["Europe"],"49876":["Europe"],"50096":["Americas"],"50097":["Americas"],"50594":["Europe"],"50939":["Europe"],"50940":["Europe"],"51313":["Europe"],"52417":["Europe"],"54204":["Helsinki"],"54205":["Helsinki"]};
function load(region){
  if(loading.has(region))return;
  loading.set(region,true);
  import('./network'+region+'.js').then(({networks})=>{
    for(const [key,route] of Object.entries(networks))register(key,route);
  }).catch(()=>{
    setTimeout(()=>loading.delete(region),30000);
    if(region==='NYC'&&builtin.NY&&!areasFallback.has('NY')){register('NY',builtin.NY);areasFallback.add('NY')}
    if(region==='Europe'&&builtin.V&&!areasFallback.has('V')){register('V',builtin.V);areasFallback.add('V')}
  });
}
export function nearbyLines(frame,x,z,blocked){
  const [lat,lon]=frame.coords(x,z),choices=[],near=new Map();
  for(const region of regionCells[(Math.floor(lat)+90)*360+Math.floor(lon)+180]||[])load(region);
  const k=cell(lat,lon);
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    for(const entry of areas.get(k+a*100000+b)||[]){
      const {key,i,loc,verified,loop}=entry;
      const [u,v]=frame.position(loc[0],loc[1]),distance=Math.hypot(u-x,v-z);
      // A mapped entrance can be inside an unenterable station pavilion.
      // Match the same short walk to clear ground allowed by surfaceExit.
      if(verified?distance>20||distance>10&&!blocked?.(u,v):distance>(loop?72:54))continue;
      const id=key+':'+i;
      if(!near.has(id)||distance<near.get(id).distance)near.set(id,{...entry,distance});
    }
  }
  for(const {key,i,loc,verified,loop,distance} of near.values()){
    const {stops,speed,entrances}=patterns[key],name=stops[i][1];
    for(const direction of patterns[key].oneDirection?[1]:[1,-1]){
      if(!loop&&!stops[i+direction])continue;
      const seq=[],exits=[],count=loop?stops.length-1:stops.length;
      for(let j=i;seq.length<stops.length;j+=direction){
        const n=loop?(j+count)%count:j;
        if(!stops[n])break;
        seq.push(stops[n]);exits.push(entrances?.[n]);
      }
      const model=stock[key],destination=seq[loop?1:seq.length-1][1];
      choices.push({distance,key,name,seq,model,direction,destination,loop,exits,speed,entry:verified?loc[2]:null});
    }
  }
  // Two feed variants can converge onto the same remaining stops.
  // Keep the closest access point for that ride.
  const unique=new Map();
  for(const c of choices){
    const signature=c.model.name+'|'+c.seq.map(s=>s[1]).join('|');
    if(!unique.has(signature)||c.distance<unique.get(signature).distance)unique.set(signature,c);
  }
  return [...unique.values()].sort((a,b)=>a.distance-b.distance||a.model.name.localeCompare(b.model.name));
}

export function metroMenu(options,ride){
  let detail;
  return {title:options[0].name,render(esc){
    const row=(key,title,info)=>'<button class="row" data-act="ctPick" data-arg="'+key+
      '"><span class="row-main"><b>'+esc(title)+'</b><small>'+esc(info)+'</small></span></button>';
    let body='';
    if(detail){
      body+=row('back',t('common.back','Back'),detail.name);
      body+=row('ride',boardPrompt(detail.model),detail.model.name+' → '+detail.destination);
      body+=detail.seq.map(s=>'<p>'+esc(s[1])+'</p>').join('');
    }else options.forEach((o,i)=>{
      body+=row(i,o.model.name+' → '+o.destination,(o.entry?o.entry+' · ':'')+o.name+' → '+o.seq[1][1]);
    });
    const region=(detail||options[0]).key.split('_')[0];
    const attribution={
      GGF:'Golden Gate Ferry · San Francisco – Sausalito',Muni:'SFMTA',
      NYC:'MTA New York City Transit · MTA Subway Entrances and Exits',
      NorthRail:'MTA · LIRR / Metro-North GTFS',
      Helsinki:'© HSL 2026 · GTFS · CC BY 4.0',
      Auckland:'Auckland Transport · GTFS · CC BY 4.0',
      Europe:'Powered by TfL Open Data · Powered by CRTM · Île-de-France Mobilités · VBB · TMB · Roma Servizi per la Mobilità · PID/ROPID · Wiener Linien',
      EastAsia:'国土数値情報（鉄道データ）国土交通省 2025 · MTR',
      South:'Prasarana Malaysia · Victoria Department of Transport and Planning (CC BY 4.0) · LTA MRT Station Exit (2026)',
      Americas:'Regional GTFS · MBTA · CTA · WMATA · TTC · STM · TransLink · SEPTA',
      Latin:'SBASE / Gobierno de la Ciudad de Buenos Aires (CC BY 2.5 AR) · Prefeitura do Rio de Janeiro (CC BY 4.0) · SEMOVI · DTPM · SPTrans · Metro de Medellín · SMTR',
      Africa:'ODbL 1.0',JY:'国土数値情報（鉄道データ）国土交通省 2024',V:'Powered by TfL Open Data'
    }[region]||'BART';
    body+='<p><small>'+esc(attribution)+'</small></p>';
    if(['Africa','EastAsia','South','Europe'].includes(region))body+='<p><small>© OpenStreetMap contributors · openstreetmap.org/copyright · ODbL 1.0</small></p>';
    return '<div class="scroll explore-list">'+body+'</div>';
  },pick(key){
    if(key==='ride'&&detail){ride(detail);return true}
    detail=key==='back'?null:options[Number(key)];return false;
  }};
}

// Build just the selected direction. Reuse GTFS geometry in reverse for
// the opposite direction. Keep the Tokyo seam continuous in both directions.
export function routeFor({seq,key,direction}){
  const source=patterns[key].path,path=[],stops=[];
  for(let j=0;j<seq.length;j++){
    const [end,name,under]=seq[j];
    if(j){
      let i=seq[j-1][0];
      while(i!==end){
        i+=direction;
        if(i<0)i=source.length-2;
        if(i===source.length-1&&end===0)i=0;
        if(i>=source.length)i=1;
        if(i!==end)path.push(source[i]);
      }
    }
    stops.push([path.length,name,under]);path.push(source[end]);
  }
  return {path,stops};
}

// Short rolling strip of track. Rebuild only when passing a sleeper group
// or changing the projection. Independent of total network length.
export function guideway(scene,route,frame,ground,model,key){
  if(model.ferry)return {level:()=>0,update(){},dispose(){}};
  if(model.bus)return {level:(s,p)=>ground(p.x,p.z)+.035,update(){},dispose(){}};
  const geom=new T.BoxGeometry(),mat=new T.MeshBasicMaterial();
  const mesh=new T.InstancedMesh(geom,mat,1536);
  mesh.frustumCulled=false;scene.add(mesh);
  const pose=new T.Object3D(),color=new T.Color(),a=new T.Vector3(),b=new T.Vector3();
  const stations=route.stations;
  // Repeat the nearest platform name on both sides from one canvas texture.
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
  const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  const boards=new T.InstancedMesh(new T.PlaneGeometry(4.6,.77),new T.MeshBasicMaterial({map:texture}),64);
  boards.frustumCulled=false;scene.add(boards);
  let printed;
  function print(name){
    if(name===printed)return;
    printed=name;
    ctx.fillStyle='#102035';ctx.fillRect(0,0,768,128);
    ctx.fillStyle=colors[key]||model.band;ctx.fillRect(0,0,768,11);
    ctx.fillStyle='#ffffff';ctx.font='bold 56px sans-serif';ctx.textAlign='center';
    ctx.fillText(name,384,88,728);texture.needsUpdate=true;
  }
  let previous,ox,oz,span;
  function segment(s){
    let j=1;
    while(j<stations.length-1&&stations[j].s<s)j++;
    return j;
  }
  function level(s,p){
    const j=segment(s),left=stations[j-1],right=stations[j];
    let f=T.MathUtils.smoothstep((s-left.s)/(right.s-left.s||1),.24,.76);
    if(left.name==='West Oakland'&&right.name==='Embarcadero')f=T.MathUtils.smoothstep(s-left.s,120,900);
    if(right.name==='West Oakland'&&left.name==='Embarcadero')f=T.MathUtils.smoothstep(right.s-s,120,900);
    const below=left.under+(right.under-left.under)*f;
    const surface=ground(p.x,p.z);
    if(model.commuter)return surface+.36-below*19;
    if(model.muni)return surface+.07-below*15;
    return surface+(key==='JY'?3.8:6.4)*(1-below)-below*22;
  }
  function update(position){
    const cell=Math.floor(position/8);
    if(previous===cell&&ox===frame.ox&&oz===frame.oz&&span===frame.span)return;
    previous=cell;ox=frame.ox;oz=frame.oz;span=frame.span;
    const idx=segment(position);
    const focus=position-stations[idx-1].s<stations[idx].s-position?stations[idx-1]:stations[idx];
    let n=0,signCount=0;
    for(let k=cell-31;k<=cell+31;k++){
      const s=k*8;
      route.sample(s,frame,a);route.sample(s+8,frame,b);
      a.y=level(s,a);b.y=level(s+8,b);
      const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1;
      const len=a.distanceTo(b)+.28;
      pose.rotation.set(0,Math.atan2(-dz,dx),Math.atan2(b.y-a.y,d),'YXZ');
      function box(y,z,h,w,c,length=len){
        pose.position.set((a.x+b.x)/2-dz*z/d,(a.y+b.y)/2+y,(a.z+b.z)/2+dx*z/d);
        pose.scale.set(length,h,w);pose.updateMatrix();
        mesh.setMatrixAt(n,pose.matrix);mesh.setColorAt(n++,color.set(c));
      }
      const j=segment(s),nearest=s-stations[j-1].s<stations[j].s-s?stations[j-1]:stations[j];
      const platform=Math.abs(nearest.s-s)<model.count*(model.half+.27)+7;
      const dark=a.y<ground(a.x,a.z)-.5;
      box(-.36,0,.54,4.2,'#444b52');
      for(const sign of [-1,1]){
        box(-.036,sign*.76,.14,.082,'#aaaeb4');
        if(dark){
          box(2.05,sign*(platform?5.4:2.55),5,.34,platform?'#697989':'#242934',len+.58);
          box(3.65,sign*2,.1,.15,'#ffefce',3);
          if(!platform){
            box(2.02,sign*2.34,4.25,.12,'#38414a',.26);
            box(1.8,sign*2.28,.078,.052,'#707983');
            box(1.66,sign*2.28,.065,.052,'#12191f');
            box(2.86,sign*2.26,.15,.066,k%3?'#abb2ad':'#fff5cf',k%3?.29:1.18);
          }
        }
        if(platform&&(!model.muni||dark)){
          box(model.deck-.36,sign*(model.w+1.88),.68,3.54,'#9da1aa');
          box(model.deck,sign*(model.w+.34),.045,.29,'#f1c955');
          box(2.28,sign*4.89,2.36,.21,'#495a6d',.23);
          box(3.56,sign*3.76,.12,2.88,'#5c6873');
          box(3.46,sign*3.54,.07,.19,'#fffae4',6.3);
          if(nearest===focus&&signCount<64){
            print(nearest.name);
            pose.position.set((a.x+b.x)/2-dz*sign*4.69/d,(a.y+b.y)/2+2.54,(a.z+b.z)/2+dx*sign*4.69/d);
            pose.scale.set(1,1,1);
            const yaw=pose.rotation.y;
            if(sign>0)pose.rotation.y+=Math.PI;
            pose.updateMatrix();boards.setMatrixAt(signCount++,pose.matrix);
            pose.rotation.y=yaw;
          }
          box(3.14,sign*4.89,.31,.27,colors[key]||model.band);
        }
      }
      if(!dark&&k%3===0){
        const height=a.y-ground(a.x,a.z);
        if(height>1)box(-height*.5,0,height,1.36,'#888987',1.43);
      }
      if(dark)box(4.42,0,.45,platform?11.4:5.8,'#343c42',len+.66);
    }
    boards.count=signCount;boards.instanceMatrix.needsUpdate=true;
    mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }
  return {level,update,dispose(){
    boards.removeFromParent();boards.dispose();boards.geometry.dispose();boards.material.dispose();texture.dispose();
    mesh.removeFromParent();mesh.dispose();geom.dispose();mat.dispose();
  }};
}
