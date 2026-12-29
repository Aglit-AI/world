// One registry for the Dev map, Lucky and the expansion inventory.
// Never use a footprint or room center as the player's position.
import {arrivals} from './popularData.js';
import {fold} from './search.js';
const aliases=new Map(Object.entries({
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
export function registry(original,groups){
  const ids=new Map(),routes=new Map(),stops=[],omitted=[],merged=[];
  function add(p,source){
    if(!p)return;
    const loc=p.loc,look=p.look??p.view?.art??p.directory?.entry;
    if(!point(loc)||!p.name||p.pinOnly||p.range||p.dive){omitted.push([source,p.name,'no approach']);return}
    const label=fold(p.name)||p.name;
    const key=p.areaId||p.buildingId||p.artId||p.exhibitId||p.siteId||p.gallery||p.mall?.id||p.directory?.id;
    const id=key||'route-'+(point(look)?look:loc).join(',')+'-'+label.replaceAll(' ','-');
    // The waterfront demo is reserved until its scenic approach is confirmed.
    if(id==='uc-berkeley-dragon-boat'||/berkeley marina|cal dragon boat/i.test(p.name)){
      omitted.push([source,id,'reserved']);return;
    }
    const identity=canonical(id);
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
    const stop=source==='original'?p:{...p,areaId:id,resume:true,yaw,look:hasTarget?look:undefined,
      view:typeof p.view==='object'&&p.view?p.view:{pitch:-.1}};
    stops.push(stop);ids.set(identity,stop);routes.set(signature,{stop,explicit:!!key});
  }
  for(const p of original)add(p,'original');
  for(const [source,rows] of Object.entries(groups))for(const p of rows)add(p,source);
  for(const [id,name,loc,look,pitch] of arrivals.visits)
    add({areaId:'visit-'+id,name,loc,look,view:{pitch}},'visits');
  for(const [artId,name,loc,look,pitch,artPlace] of arrivals.art)
    add({artId,name,loc,look,view:{pitch,art:look},artPlace,category:'Art'},'art');
  return {stops,merged,omitted,ids};
}
