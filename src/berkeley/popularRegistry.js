import {views as viewsb202612310530} from './vistab202612310530.js';
import {views as viewsb202612310430} from './vistab202612310430.js';
import {views as viewsb202612310415} from './vistab202612310415.js';
import {views as viewsb202612310033} from './vistab202612310033.js';
import {views as viewsb202612310017} from './vistab202612310017.js';
import {views as scenicViews} from './vistasites.js';
// One registry for the Dev map, Lucky and the expansion inventory.
// Never use a footprint or room center as the player's position.
import {arrivals} from './popularData.js';
import {visitTiles} from './visitIndex.js';
import {fold} from './search.js';
const aliases=new Map(Object.entries({
  'q18153439':'stanford-lathrop','q105771067':'ucla-broad-art',
  'route-37.5785445,126.9769904-seoul-geunjeongjeon':'seoul',
  'route-39.9157006539,116.3909495069-beijing-hall-of-supreme-harmony':'beijing',
  'route-34.072483,-118.442182-ucla-royce-hall':'ucla',
  'route-34.020895,-118.285361-usc-bovard':'usc-bovard',
  'cernglobe':'cern-globe','csulage':'csula-golden-eagle-bookstore-west',
  'w549066320':'umekita-event-court',
  'w241876412':'seattle-wright-memorial-fountain','gccverdugo':'q5568357',
  'space_needle':'space-needle','q62124995':'shibuya-hachiko',
  'sajeongjeon-haenggak-170199470':'haenggak','shibu-hachi-box':'q21083961',
  'cal-hilgard-east':'campus-edge-44','cal-weill-north':'campus-edge-30',
  'wellesley-jewett-arts-center':'route-42.2934253,-71.306811-wellesley-college-jewett-arts-center',
  'route-42.2935872,-71.3072929-wellesley-college-davis-museum':'wellesley-davis-museum',
  'marinaM':'uc-berkeley-dragon-boat',
  'sf-openai-1515-third':'sf-mission-bay','sf-anthropic-500-howard':'sf-foundry-square',
  'wallace-atrium':'cal-vlsb-north','moore':'cal-hmmb-south','starr':'campus-slot-11',
  'wang-north':'wellesley-wang-north-bridge',
  'route-33.608001,-7.632792-casablanca-hassan-ii-mosque':'hassanii',
  'route-38.5396151,-121.7497878-uc-davis-shields-library':'ucd-3390',
  'route-37.427163,-122.17036-stanford-university-main-quad':'route-37.427163,-122.17036-stanford-main-quad',
  'w49475769':'itza-court','q1128327':'chichen-itza-castillo',
  'dc-washington':'dc-mall','giza-khufu':'giza',
  'monteriggioni':'monteriggioni-assunta','sangimignano':'san-gimignano-collegiata',
  'q756824':'athens-hephaisteion','q1263335':'agora-stoa','q187635':'delhi-qutb-minar',
  'q15059100':'delhi-quwwat','q61638119':'delhi-alai','q6141068':'itza-tables',
  'q1097330':'san-gimignano-collegiata','q3673315':'monteriggioni-assunta','q3995190':'san-gimignano-torre',
  'q312812':'jerusalem-jaffa-gate','q48596158':'amazon-spheres','q13689':'ny-battery',
  'twls01':'taipei-liberty-square','jantarm':'deccan-102878289','taiheaxis':'beijing',
  'route-37.7717261,-122.4051109-airbnb-san-francisco':'brannan888',
  'route-37.7703055,-122.4064922-999-brannan-san-francisco':'brannan999',
  'route-37.770702,-122.4033111-scale-ai-san-francisco':'scaleai',
  'w1267633674':'delhi-iltutmish','groundzero':'ny-ground-zero','rwcsquare':'redwood-city',
  'palocaltrain':'palo-alto','ycpiers':'yc104','sultanahmet':'istanbul-109874498',
  'route-37.4217445,-122.0807166-googleplex-gradient-canopy':'mountain-view',
  'route-37.78840763,-122.3965062-anthropic-san-francisco':'sf-foundry-square',
  'route-37.7698763,-122.3891055-openai-san-francisco':'sf-mission-bay',
  'route-37.4417757,-122.1723917-apple-stanford-shopping-center':'stanford-shopping-apple',
  'route-38.5335128,-121.7480736-uc-davis-manetti-shrem-museum':'q30593651',
  'route-42.2942824,-71.3088233-wellesley-college-wang-campus-center':'wellesley',
  'route-42.2947754,-71.3091563-wellesley-college-wang-north-bridge':'wellesley-wang-north-bridge',
  'route-24.412262,54.47417-abu-dhabi-sheikh-zayed-grand-mosque':'zayedgrand',
  'route-24.412262,54.47417-abu-dhabi-grand-mosque':'zayedgrand'
}));
export function canonical(id){
  const key=id.replace(/^(?:visit|recent)-/,'').replace(/^[QWR](?=\d)/,c=>c.toLowerCase());
  return aliases.get(key)??key;
}
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=85&&Math.abs(p[1])<=180;
// Street-level footways in the same z14 tiles as the rendered roads.
// Only replace the surveyed start. Keep the target, pitch and route ID.
const footways=new Map([
  ['prairie-lions',[[41.879317,-87.6244425],[41.879337,-87.624188]]],
  ['bayside-dragon',[[37.79055525,-122.40566048],[37.790478,-122.405694]]],
  ['route-37.790583,-122.4207-california-cable-car-california-st-van-ness-ave',
    [[37.790394,-122.422238],[37.790315,-122.422068]]],
  ['route-37.791362,-122.414068-san-francisco-california-cable-car',
    [[37.791347,-122.414098],[37.791342,-122.414016]]],
  ['route-37.793527,-122.397474-california-cable-car-california-st-drumm-st',
    [[37.793668,-122.396403],[37.793684,-122.39622]]],
  ['route-37.784703,-122.407711-powell-hyde-powell-mason-powell-st-market-st',
    [[37.784412,-122.407648],[37.784538,-122.407705]]]
]);
export function registry(original,groups){
  const ids=new Map(),routes=new Map(),stops=[],omitted=[],merged=[];
  function add(p,source){
    if(!p)return;
    let loc=p.loc;
    const look=p.look??p.view?.art??p.directory?.entry;
    if(!point(loc)||!p.name||p.pinOnly||p.range||p.dive){omitted.push([source,p.name,'no approach']);return}
    const label=fold(p.name)||p.name;
    const key=p.areaId||p.buildingId||p.artId||p.exhibitId||p.siteId||p.gallery||p.mall?.id||p.directory?.id;
    const id=key||'route-'+(point(look)?look:loc).join(',')+'-'+label.replaceAll(' ','-');
    const identity=canonical(id);
    const correction=footways.get(id);
    if(correction&&String(loc)===String(correction[0]))loc=correction[1];
    const signature=loc.join(',')+'|'+label;
    const existing=ids.get(identity)||(!key||!routes.get(signature)?.explicit?routes.get(signature)?.stop:null);
    if(existing){
      ids.set(identity,existing);
      merged.push([source,id,existing.areaId]);
      return;
    }
    let yaw=p.yaw;
    // A directory entry may be the starting point itself. Keep its authored bearing.
    const hasTarget=point(look)&&String(look)!==String(loc);
    if(hasTarget)
      yaw=Math.atan2((look[1]-loc[1])*Math.cos(loc[0]*Math.PI/180),loc[0]-look[0]);
    if(!Number.isFinite(yaw)&&!p.view?.tower){omitted.push([source,id,'no bearing']);return}
    const stop=source==='original'&&loc===p.loc?p:{...p,loc,areaId:id,resume:true,yaw,look:hasTarget?look:undefined,
      view:typeof p.view==='object'&&p.view?p.view:{pitch:-.1}};
    stops.push(stop);ids.set(identity,stop);routes.set(signature,{stop,explicit:!!key});
  }
  for(const p of original)add(p,'original');
  for(const [areaId,name,loc,look] of viewsb202612310530)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  for(const [areaId,name,loc,look] of viewsb202612310430)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  for(const [areaId,name,loc,look] of viewsb202612310415)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  for(const [areaId,name,loc,look] of viewsb202612310033)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  for(const [areaId,name,loc,look] of viewsb202612310017)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  for(const [areaId,name,loc,look] of scenicViews)
    add({areaId,name,loc,look,outdoor:true,placeFirst:true,view:{pitch:.04}},'walks');
  // M Dock dry path, looking down the gangway from the shore side of the rail.
  add({areaId:'uc-berkeley-dragon-boat',name:'Berkeley Marina · Cal Dragon Boat',
    loc:[37.864081,-122.315675],look:[37.864277,-122.315719],
    view:{pitch:22*Math.PI/180},outdoor:true,placeFirst:true},'entrances');
  // Public approaches to distinct sites embedded in larger district modules.
  for(const [areaId,name,loc,look,pitch] of [
    ["q105725129","UCLA · Ackerman Union",[34.070569,-118.443856],[34.070569,-118.443952],-0.06],
    ["cal-goldman-west-250","UC Berkeley · Goldman School · West entrance",[37.87577107,-122.25804456],[37.87576107,-122.25811158],-0.1],
    ["lawrence-hall-of-science","UC Berkeley · Lawrence Hall of Science",[37.87930926,-122.2466872],[37.8792374,-122.2466872],-0.1],
    ["old-oakland-ninth","Old Oakland · Ninth Street",[37.80119279,-122.27434811],[37.80129587,-122.27410515],-0.1],
    ["shibuya-station-a8","Shibuya · Shibuchika · A8 entrance",[35.65925,139.70069],[35.65913,139.7008],0.03],
    ["caltech-glanville","Caltech · Beckman Institute · East lobby",[34.13921823,-118.1264094],[34.13921823,-118.12661345],-0.08],
    ["caltech-glanville-snub-cube","Caltech · The Snub Cube",[34.13919937,-118.12676489],[34.13919937,-118.12672198],-0.13],
    ["siam-roi-hall","Wat Burapha Phiram · Assembly Hall",[16.06183668,103.6585752],[16.06184261,103.65838834],-0.14],
    ["w34220947","Japanese Tea Garden · Tea House",[37.77037785,-122.46989303],[37.77041603,-122.46979018],-0.05],
    ["w34220963","Japanese Tea Garden · Gift Shop",[37.7704746,-122.46975905],[37.770525,-122.46978916],-0.07],
    ["w136888944","Japanese Tea Garden · Temple Gate",[37.76991414,-122.47033009],[37.77001655,-122.4702744],-0.2],
    ["w34218824","Japanese Tea Garden · Long Bridge",[37.7701831,-122.47022781],[37.7703138,-122.47008235],-0.04],
    ["w34221099","Japanese Tea Garden · five-tier pagoda",[37.7701831,-122.47022781],[37.77011087,-122.47039991],-0.32],
    ["campus-slot-38","UC Berkeley · Gilman Hall",[37.87271814,-122.25650737],[37.87272789,-122.25646356],-0.1],
    ["campus-slot-36","UC Berkeley · Hildebrand Hall",[37.87241695,-122.25589828],[37.87242741,-122.25585473],-0.1],
    ["campus-slot-19","UC Berkeley · Tan Hall",[37.87305992,-122.25665644],[37.8730697,-122.25661264],-0.1],
    ["campus-slot-35","UC Berkeley · Lewis Hall",[37.87298038,-122.25538506],[37.87300278,-122.25534946],-0.1],
    ["campus-slot-18","UC Berkeley · Latimer Hall",[37.87330587,-122.25598407],[37.87327128,-122.25597175],-0.1],
    ["campus-slot-20","UC Berkeley · Pimentel Hall",[37.87340173,-122.25625527],[37.87340027,-122.25620979],-0.1],
    ["campus-slot-120-court","UC Berkeley · Earl F. Cheit Hall",[37.87175565,-122.2544116],[37.87175861,-122.25436623],-0.1],
    ["campus-slot-94-court","UC Berkeley · Chou Hall",[37.87222499,-122.25417776],[37.87226077,-122.25418188],-0.1],
    ["campus-slot-15-north","UC Berkeley · Campbell Hall",[37.87318163,-122.25709947],[37.87314722,-122.25708636],-0.1],
    ["campus-slot-16-north","UC Berkeley · Physics North",[37.87265602,-122.25760361],[37.87266636,-122.25756002],-0.1],
    ["campus-slot-16-south","UC Berkeley · Physics South",[37.8724187,-122.25660823],[37.87240855,-122.2566519],-0.1],
    ["cal-giannini-main","UC Berkeley · Giannini Hall",[37.87321553,-122.26203456],[37.87326553,-122.26215297],-0.1],
    ["campus-edge-44","UC Berkeley · Hilgard Hall",[37.87322685,-122.26327355],[37.87322331,-122.26331885],-0.1],
    ["campus-edge-30","UC Berkeley · Weill Hall",[37.87183038,-122.26327544],[37.87179859,-122.26329666],-0.1],
    ["cal-pelican-south","UC Berkeley · Anthony Hall",[37.87057256,-122.25816761],[37.87060651,-122.2581825],-0.1],
    ["campus-slot-47","UC Berkeley · Blum Hall",[37.87504546,-122.2585723],[37.87503965,-122.25861722],-0.1],
    ["yc102","San Francisco · Y Combinator · Powerhouse",[37.76069265,-122.38662077],[37.76073813,-122.38662551],-0.12],
    // reviewed/sites.js arrival offsets, including the northbound bridge walkway.
    ["reviewed-coit","San Francisco · Coit Tower",[37.80271836,-122.405939912],[37.802377,-122.405841],-0.23],
    ["reviewed-lucky","El Cerrito · Lucky",[37.900922545,-122.299063991],[37.90068,-122.29862],-0.095],
    ["reviewed-notre","Notre-Dame de Paris",[48.853583754,2.348080186],[48.8529729,2.3499096],-0.28],
    ["reviewed-paris","Paris · Palais Garnier",[48.870813558,2.332071796],[48.8720173,2.3317167],-0.215],
    ["reviewed-shop","Berkeley · McDonald’s",[37.872087304,-122.26875418],[37.8723029,-122.268629],-0.07],
    ["reviewed-bridge","Golden Gate Bridge",[37.823534098,-122.478921414],[37.824732102,-122.479070029],-0.2]
  ])add({areaId,name,loc,look,view:{pitch},outdoor:true,placeFirst:true},'entrances');
  for(const [source,rows] of Object.entries(groups))for(const p of rows)add(p,source);
  // One public approach per registered campus. City pins stay independent.
  // Require the owning tile so a held or removed module cannot leave a start.
  for(const [id,tile,parentId,name,loc,look,pitch] of [
    ['q5568357','2811,6535',null,'Glendale Community College · Verdugo Campus',
      [34.167536786244575,-118.22881483943178],[34.16750826,-118.22877290795466],-.1],
    // Melnitz west apron, 8 m back from the center pair at local (4,50).
    ['q105550633','2801,6540','ucla','UCLA · Melnitz Hall',[34.07614906,-118.44046647],[34.07614906,-118.44037970],-.08],
    ['w1010785802','9032,9837','fynbos-ct4','Cape Town · SACS High School',[-33.97141252,18.45844480],[-33.97132735,18.45849135],.11],
    ['w1551714112','12918,8130','straits-cenotaph','Singapore · Raffles Institution',[1.34736761,103.843389544],[1.3472946,103.8433441],-.08],
    ['w145495481','14551,6451','tokyo-akihabara','Tokyo · Hibiya High School',[35.67530075,139.74063771],[35.67553700,139.74073200],-.06],
    ['w227726120','6226,9263','carioca-368659554','Rio de Janeiro · Colégio Pedro II – Centro',[-22.90175240,-43.18435130],[-22.90173356,-43.18436058],.08],
    ['q1059546','8298,5637','paris-louvre','Paris · Lycée Louis-le-Grand',[48.848126212,2.344180109],[48.8480743,2.3441925],-.16],
    ['w250568901','4823,6159','ny-ground-zero','New York · Stuyvesant High School',[40.71772707,-74.01389809],[40.71781912,-74.01382522],-.10],
    ['q7659840','15074,9833','sydney-opera-house','Sydney · Sydney Boys High School',[-33.8918431,151.2192281],[-33.8918924,151.2192637],-.08],
    ['r17885278','13722,7014','taipei-liberty-square','Taipei · Taipei First Girls High School',[25.03867605,121.51295830],[25.03862348,121.51299842],-.09]
  ]){
    if(!visitTiles[tile]?.includes(id+'_'+tile.replace(',','_')+'.js')||ids.has(canonical(id)))continue;
    add({areaId:'visit-'+id,buildingId:id,parentId,name,loc,look,view:{pitch},outdoor:true,placeFirst:true},'campuses');
  }
  for(const [id,name,loc,look,pitch] of arrivals.visits)
    add({areaId:'visit-'+id,name,loc,look,view:{pitch}},'visits');
  for(const [artId,name,loc,look,pitch,artPlace] of arrivals.art)
    add({artId,name,loc,look,view:{pitch,art:look},artPlace,category:'Art'},'art');
  // reviewed/fushimi.js. Approach Reikonsha via the side steps. The two
  // western shrines face the gravel apron at local z = -11.6 m.
  for(const [areaId,title,loc,look,pitch] of [
    ['omote-reikonsha','Reikonsha',[34.96707962,135.77186819],[34.96716046,135.77186655],-.10],
    ['omote-fujiosha','Fujiosha',[34.9672352,135.77182411],[34.96728551,135.77182411],-.05],
    ['omote-kumanosha','Kumanosha',[34.9672352,135.77177993],[34.96728551,135.77177993],-.05],
  ])add({areaId,parentId:'kyoto-fushimi',name:'Fushimi Inari · '+title,loc,look,
    view:{pitch},outdoor:true,placeFirst:true},'entrances');
  if(visitTiles["3677,7296"]?.includes("perisurmx_3677_7296.js")&&!ids.has(canonical("perisurmx")))
    add({"areaId":"visit-perisurmx","buildingId":"perisurmx","name":"Mexico City · Perisur","loc":[19.30424289,-99.18732226],"look":[19.3041467,-99.18783188],"view":{"pitch":-0.07},"outdoor":true,"placeFirst":true},'entrances');
  if(visitTiles["3412,6217"]?.includes("cirrusdenver_3412_6217.js")&&!ids.has(canonical("cirrusdenver")))
    add({"areaId":"visit-cirrusdenver","buildingId":"cirrusdenver","name":"Denver · Cirrus Apartments","loc":[39.742091828,-105.025611520],"look":[39.742163,-105.025794],"view":{"pitch":-0.07},"outdoor":true,"placeFirst":true},'entrances');
  if(visitTiles["14979,9909"]?.includes("canberracentre_14979_9909.js")&&!ids.has(canonical("canberracentre")))
    add({"areaId":"visit-canberracentre","buildingId":"canberracentre","name":"Canberra Centre","loc":[-35.280626,149.132335],"look":[-35.280448,149.132857],"view":{"pitch":-0.07},"outdoor":true,"placeFirst":true},'entrances');
  if(visitTiles["9333,4738"]?.includes("itishelsinki_9333_4738.js")&&!ids.has(canonical("itishelsinki")))
    add({"areaId":"visit-itishelsinki","buildingId":"itishelsinki","name":"Helsinki · Itis","loc":[60.210846,25.080062],"look":[60.2109437,25.0807098],"view":{"pitch":-0.07},"outdoor":true,"placeFirst":true},'entrances');
  // The bookstore entry and the Golden Eagle statue have independent arrivals.
  // Start on the public promenade at local (0,-8), facing the west doors.
  if(visitTiles['2814,6541']?.includes('csulage_2814_6541.js')&&!ids.has(canonical('csulage')))
    add({areaId:'csula-golden-eagle-bookstore-west',name:'Cal State LA · University Bookstore',
      loc:[34.06736591,-118.16850543],look:[34.06736591,-118.16844642],
      view:{pitch:-.06},outdoor:true,placeFirst:true},'entrances');
  // Umekita event court. Look back along the paving from the open SE diagonal.
  if(visitTiles['14358,6506']?.includes('w549066320_14358_6506.js')&&!ids.has(canonical('w549066320')))
    add({areaId:'umekita-event-court',name:'Osaka · Umekita Square',
      loc:[34.70342884,135.49452563],look:[34.70346477086406,135.49444913864136],
      view:{pitch:.19},outdoor:true,placeFirst:true},'entrances');
  // South forecourt. Keep the fountain separate from the tower and lobby.
  if(visitTiles['2623,5721']?.includes('w241876412_2623_5721.js')&&!ids.has(canonical('w241876412'))){
    const look=[47.62008592,-122.34930217];
    add({artId:'seattle-wright-memorial-fountain',name:'Wright Memorial Fountain',
      artPlace:'Seattle Center, Seattle',category:'Art',loc:[47.62014207,-122.34930217],
      look,view:{art:look,pitch:-.12},outdoor:true,placeFirst:true},'art');
  }
  return {stops,merged,omitted,ids};
}
