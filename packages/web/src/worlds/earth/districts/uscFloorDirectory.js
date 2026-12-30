// One sheet per physical level. Add only reference areas which do not
// overlap the playable footprint. Keep collision and room lookup separate.
import {t} from '../../../i18n.js';

export function uscDirectory(live,diagrams){
  const overview=diagrams.find(p=>p.id==='1-guide');
  const rooms=live.rooms.slice(),features=live.features.slice();
  const reference=t('floor.planOnly','Plan only');
  for(const r of overview.rooms){
    if(!r.name||rooms.some(a=>a.name===r.name))continue;
    if(rooms.some(a=>a.x<r.x+r.w&&a.x+a.w>r.x&&a.z<r.z+r.d&&a.z+a.d>r.z))continue;
    rooms.push({...r,name:r.name+' · '+reference,planOnly:true});
  }
  for(const p of overview.features){
    if(p.kind==='entrance'||p.kind==='service'||features.some(a=>a.id===p.id))continue;
    features.push({...p,planOnly:true});
  }
  const plans=[...diagrams.filter(f=>f!==overview),{...live,rooms,features,floorLabel:'F1'}];
  for(const plan of plans){
    plan.floorOrder=plan.y;
    plan.features=plan.features.map(p=>({...p,to:(p.to||[]).map(k=>k==='1-guide'?'1':k).filter(k=>k!==plan.id)}));
  }
  return plans.sort((a,b)=>a.floorOrder-b.floorOrder);
}
