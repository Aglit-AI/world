// Build compact public arrival data without importing any visit geometry.
// Only the explicit, rotated local doorway contract is interpreted here.
import {readFileSync,renameSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const root=new URL('../src/berkeley/',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
// Use the same local axes and primary opening as machuPicchuEnclosure.
function terrace(id,s){
  const name=s.match(/name:\s*['"]([^'"\n]+)/)?.[1];
  const pose=s.match(/(?:frame:|const pose=)\s*\[([-.,0-9 ]+)\]/)?.[1].split(',').map(Number);
  const entry=s.match(/entries:\s*\[\[['"]([NSEW])['"],\s*([-.0-9]+)/);
  if(!s.includes('machuPicchuEnclosure.js')||!name||pose?.length!==5||!entry)return;
  const [east,south,width,depth,a]=pose;
  const side=entry[1],at=Number(entry[2]);
  const point=d=>{
    const x=side==='W'?-width/2-d:side==='E'?width/2+d:at;
    const z=side==='N'?-depth/2-d:side==='S'?depth/2+d:at;
    return [-13.165647-(south+x*Math.sin(a)+z*Math.cos(a))/111319.49,
            -72.544969+(east+x*Math.cos(a)-z*Math.sin(a))/108393.2];
  };
  return [id,'Machu Picchu · '+name,point(.705),point(-.295),.04];
}
// Bespoke models describe doors with local offsets. Each tuple follows its
// registered module: label, reference lat/lon, east/south to threshold,
// outward normal in radians, approach distance and vertical camera angle.
const {PI,atan2,sin,cos}=Math;
const machu=[-13.165647,-72.544969];
function rotated(name,origin,east,south,bearing,x,z,normal,range,pitch){
  return [name,...origin,east+x*cos(bearing)+z*sin(bearing),south+z*cos(bearing)-x*sin(bearing),bearing+normal,range,pitch];
}
// Convert the exact z14 tile coordinates used by the building fit.
function tile(i,j,u,v){
  return [Math.atan(Math.sinh(PI*(1-2*(j+v/4096)/16384)))*180/PI,(i+u/4096)*360/16384-180];
}
const approaches={
  cityclubcal:['Berkeley City Club',...tile(2627,6327,2811,1750.5),0,0,atan2(5,32),7,-.12],
  fallrush:['Fall Rush Berkeley',...tile(2627,6327,3346,1491.5),0,0,atan2(-5,-26),2.2,-.06],
  freight:['Freight & Salvage',37.8709053+.59*.000046,-122.2697397+.59*.0003471,0,0,atan2(-5.12,-30.5),4,-.12],
  pasadepot:['Pasadena · Santa Fe Depot',...tile(2814,6537,3816+71/111,516),0,0,PI/2,10,-.14],
  q7122298:['USC Pacific Asia Museum',...tile(2815,6536,1057.6,3397),0,0,atan2(1,104.5)-PI/2,8,-.09],
  tiem:['Türk ve İslam Eserleri Müzesi',...tile(9510,6142,2802,1684),0,0,atan2(162,112),8,-.09],
  cutunam:rotated('Centro Universitario de Teatro',tile(3678,7295,167,3559),0,0,atan2(26,2),4.8,1.12,PI,5.4,-.1),
  mvcpa:['Mountain View Center for the Performing Arts',37.390145,-122.0822789,17.7,30.85,atan2(2.9,7.6),4.8,-.1],
  q66375422:['Palo Alto Downtown Library',37.4438772,-122.1591921,-8.335,-6.915,atan2(-5.69,-4.27),7,-.09],
  edocco:rotated('EDOCCO · IKIIKI',[35.702,139.7679],-37.3,11.2,atan2(29.1,18.5),-9.7,-.11,0,7,-.12),
  cgarden:['Company’s Garden Restaurant',-33.92645,18.41725,-38.025,38.34,atan2(10.9,9.41),8,-.08],
  ds279685572:rotated('David Street · South Market',[31.7766282,35.2275435],215.65,-10.55,atan2(.31,17.35),2.17,0,PI,1.96,-.12),
  q80952:['Buckingham Palace · East Front',51.501,-.142,16.25,-41,atan2(16,-10.5),88,-.09],
  kutubiya:['Marrakech · Koutoubia Minaret',31.624088,-7.993281,0,0,PI,77,-.32],
  richelieu:rotated('Louvre · Pavillon Richelieu',[48.861027,2.335859],0,0,-.361,39,-83,0,42,-.19),
  zzregrade:['Seattle · Playfield Walkway',47.6157,-122.3395,-16,-10.9,atan2(-3.7,4.6),5.7,.03],
  agoragarden:['Athens · Hephaisteion South Garden',37.975604,23.7214117,38.4,93.45,atan2(7.69,2.44),8,.04],
  qutbgarden:['Delhi · Qutb Garden',28.524355,77.185248,27.2,-49.5,atan2(-.6,-31.6),18,.02],
  itzaground:['Chichén Itzá · Gran Nivelación',20.6829916,-88.5686418,-52.5,-148.5,atan2(-8.8,-15.3),17.65,-.02],
  akiba:['Akihabara Station · Electric Town North Exit',35.6983,139.773,-44.2,-31.16,PI,6,-.1],
  bampfa:['Berkeley Art Museum and Pacific Film Archive',37.8707,-122.26615,6.75-59.4*29.5/126,1.96+9.43*29.5/126,atan2(9.43,59.4),7,-.08],
  goodlife:rotated('Robert Mondavi Institute · Sensory Building',[38.534,-121.75],-133.6,126.1,atan2(-26.6,10.3),6.92,.16,PI,9,-.12),
  haenggak:rotated('행각 · Haenggak',[37.5785445,126.9769904],0,0,-.04011,-47.81,-48,PI/2,6,0),
  q30939541:['Centro Cultural Banco do Brasil',-22.9011361,-43.1764778,0,0,atan2(-65.39,27.9),3.8,-.12],
  q4405931:rotated('Cecil H. Green Library · Bing Wing',[37.4268182,-122.16714],0,0,-.262,-82.5,0,-PI/2,10,-.14),
  q836531:rotated('Hawa Mahal',[26.92394,75.82672],0,0,-Math.atan(.25),-37.24,8,-PI/2,8,-.12),
  qianqinggong:rotated('乾清宫 · Palace of Heavenly Purity',[39.9158956,116.3908139],-12.7,-317.42,.021,0,10.05,0,17,-.19),
  sanjusan:rotated('三十三間堂',[34.9882,135.77175],0,0,-Math.atan(.034),2.6,-36,PI/2,5,-.08),
  teichoan:rotated('啼鳥菴',[34.967693,135.774229],.12,2.39,atan2(.49,14.69),6.08,0,0,4,-.09),
  w1393420835:rotated('Tourist Information Center',[31.7767236,35.227833],0,0,atan2(5.25,11.15),2.12,0,0,8,-.14),
  w290692952:rotated('David Street Market',[31.7767348,35.2294253],0,0,atan2(.267,13.27),2.65,2.24,PI,3.06,-.14),
  wumen:['Meridian Gate · 午门',39.9158956,116.3908139,13.1,393.7,atan2(3.2,125),12,-.22],
  versailles:['Château de Versailles · Vestibule de Marbre',48.804727716,2.120546401,0,0,1.21,18,-.28],
  q2583681:['Grand Egyptian Museum',29.99490482372906,31.119643449783325,0,0,atan2(33,-26),12,-.17],
  acm:['Asian Civilisations Museum',1.28712365,103.8518475,0,0,atan2(23.3,16.1),14,-.1],
  acclib:['Accra Children’s Library',5.5442884,-.20543564,0,0,0,2,-.04],
  nkrumah:['Kwame Nkrumah Memorial Park Museum',5.5441075,-.2024859,0,0,-2.479,10.5,-.12],
  usshergh:rotated('Ussher Fort',[5.53847,-.20839],-33.455,-3.9975,-3*PI/4,0,2.6,0,3.5,-.13),
  q6978924:rotated('National Theatre of Ghana',[5.5535,-.196],-509.34,-82.47,atan2(33.88,-38.63),-27.5,-6.6,0,16,-.18),
  q335998:['National Palace Museum of Korea',37.57667,126.97528,18.8,4.45,atan2(22.3,-.4),21,-.18],
  q6102031:['Iziko South African Museum',-33.92891,18.41495,34.7,-29.1,atan2(6.4,-7.4),9,-.12],
  q65070822:['Statue of Liberty Museum',40.6907288,-74.0462715,0,0,PI/4,6,-.12],
  q5077208:['UCLA · Charles E. Young Research Library',34.0749,-118.4415,16,19.5,0,20,-.07],
  q4405663:['UCLA · Powell Library',34.0719108,-118.4421759,0,.27,PI,14,-.18],
  q7864026:['Fowler Museum at UCLA',34.07293982,-118.44317091,-19.24,10.25,-PI/2,12,-.14],
  q2398614:['Chicago Cultural Center',41.8833969735,-87.6249736547,0,0,atan2(2,105),4.25,-.11],
  dmochi:['Design Museum of Chicago',41.8846190757,-87.6253598928,0,-1.5,0,5,-.1],
  q20502066:['New Imperial Hotel',31.7767762,35.2280863,0,0,atan2(2.21,21.25),9,-.15],
  q62124995:['忠犬ハチ公',35.6590597,139.7006279,0,0,PI/2+.136,5,.02],
  q21083961:rotated('Shibu Hachi Box',[35.65907695,139.70077175],0,0,atan2(-12.48,1.94),0,-.325,0,2.48,-.06),
  q1431995:rotated('Museu de Arte Moderna do Rio de Janeiro',[-22.91367345,-43.17168405],0,0,atan2(3.01,54.48),0,5.45,-PI/2,11,-.04),
  q6033782:rotated('Museo Universitario Arte Contemporáneo',[19.3143859,-99.1857284],0,0,atan2(-4.36,68.27),57.8,-6,0,15,-.12),
  twc401:rotated('誠品生活駁二',[22.6203294573,120.2815040946],0,0,atan2(-28.66,57.87),5,0,0,8,-.12),
  q555338:rotated('National Taichung Theater · Entrance 1',[24.16275446,120.64081818],0,0,atan2(103.52,64.85),.18,0,0,14,-.22),
  q6908241:rotated('Moore Theatre',[47.6117649,-122.3415311],0,0,atan2(-43.12,49.16),7.65,-2.35,0,5.25,-.1),
  q99570321:rotated('Huang Engineering Center',[37.4279277884,-122.1742719412],0,0,-atan2(39,146),0,-37,PI,8,-.11),
  binghall:rotated('Bing Concert Hall',[37.43199596,-122.16612339],-50.7+16.6*230/423,19-63.6*230/423,atan2(-63.6,-16.6),0,-3.6,0,18,-.09),
  w136131090:rotated('Wayrana noroeste',machu,-95.914,-438.962,PI/2-.746,0,2.395,0,2,.04),
  w136131091:rotated('Wayrana sureste',machu,-84.536,-430.529,-PI/2-.746,0,2.395,0,2,.04),
  w840960221:rotated('Paso de la Roca Sagrada',machu,-86.588,-444.177,-.746,-6.86,4.19,0,1,.08),
  w844863622:rotated('Casa del Inka · Sala sur',machu,10.53,-199.08,.526,-.13,7,PI,1,.05)
};
function entrance(id,s){
  if(Object.hasOwn(approaches,id)){
    const [label,lat,lon,x,z,yaw,range,pitch]=approaches[id];
    const point=d=>[lat-(z+d*cos(yaw))/111319.49,lon+(x+d*sin(yaw))/(111319.49*cos(lat*PI/180))];
    return [id,label,point(range),point(0),pitch];
  }
  const name=s.match(/\bname=(['"])([^'"\n]+)\1/)?.[2];
  const field=k=>Number(s.match(new RegExp('\\b'+k+'=(-?[0-9.]+)(?=,|;|\\s|$)'))?.[1]);
  const lat=field('lat'),lon=field('lon'),a=field('angle');
  const pair=s.match(/const \[dx,dz\]=world\((axis|0),(toe|D\+\d+(?:\.\d+)?)\)/);
  if(!name||!pair||!s.includes('frame.position(lat,lon)')||!s.includes('x:dx,z:dz,normal:-angle')||
      !s.includes('x*C-z*S')||!s.includes('x*S+z*C'))return;
  const x=pair[1]==='axis'?field('axis'):0;
  const z=pair[2]==='toe'?field('toe'):field('D')+Number(pair[2].slice(2));
  if(![x,z,a,lat,lon].every(Number.isFinite)||z<=0)return;
  const C=Math.cos(a),S=Math.sin(a);
  const point=d=>[lat-(x*S+d*C)/111319.49,lon+(x*C-d*S)/(111319.49*Math.cos(lat*Math.PI/180))];
  return [id,name,point(z+5),point(z),-.1];
}
export function popularData(tiles,write=false){
  const visits=[],unresolved=[],art=[];
  for(const file of [...new Set(Object.values(tiles).flat())].sort()){
    // Seattle already owns the south approach in atlas.js (recent-space-needle).
    if(file==='space_needle_2623_5721.js')continue;
    // Geographic scenery shares a tile with existing destinations.
    if(/^arrival_\d{1,5}_\d{1,5}\.js$/.test(file))continue;
    if(!/^[a-z0-9]+_\d+_\d+\.js$/i.test(file))throw Error('Unexpected visit file');
    const id=file.split('_')[0],source=read('visits/'+file);
    const row=entrance(id,source)??terrace(id,source);
    if(row)visits.push(row);
    else unresolved.push(file);
  }
  const load=file=>JSON.parse(read('../../assets/art-index/'+file+'.json'));
  const d=load('directory');
  for(let n=0;n<Math.ceil(d.total/d.chunk);n++){
    const rev=d.recordPages?.[n],folder=rev?'rev-'+rev+'/':d.folder||'';
    if(folder&&!/^rev-[a-f0-9]+\/$/.test(folder))throw Error('Unknown art folder');
    for(const [id,w] of load(folder+'p'+n))
      art.push([id,w.name,w.view,w.approachFocus??w.center,w.pitch,w.place]);
  }
  if(art.length!==d.total)throw Error('Incomplete art index');
  const output='// Generated by tools/popular-data.mjs from registered visits and artwork.\nexport const arrivals='+JSON.stringify({visits,art})+';\n';
  if(write){
    const target=new URL('popularData.js',root);
    let old;
    try{old=read('popularData.js')}catch(e){if(e.code!=='ENOENT')throw e}
    if(old!==output){
      const tmp=new URL('.popular-'+randomUUID()+'.tmp',root);
      writeFileSync(tmp,output,{flag:'wx'});
      renameSync(tmp,target);
    }
  }
  return {visits,art,unresolved};
}
if(import.meta.main){
  const {visitTiles}=await import('../src/berkeley/visitIndex.js');
  const {visits,art,unresolved}=popularData(visitTiles,true);
  console.log({visits:visits.length,art:art.length,unresolved:unresolved.length});
}
