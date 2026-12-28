// USC Trojan Event Services fact sheet pp38–40, 42. Seating sections
// only. No surveyed riser elevations or visitor paths on these diagrams.
import {t} from '../i18n.js';
// p42 lower flights start at the vestibules, not on the return runs.
// Digitized from the same crop as the main plan. No vertical datum.
const scale=38*.3048/254;
export const bovardFoot={across:(667-486)*scale,depth:(1050-910)*scale,width:38*scale};
export function bovardDirectory(live){
  const source=live.source.split('#')[0],flags={estimated:true,trainingEligible:false,planOnly:true};
  const features=live.features.slice(),rooms=live.rooms.slice();
  // Page 42 crop (394,557) at 2570px width. Lobby centre (667,1050).
  // Plaster line opening spans 254 px. USC Full-Stage-Measurements
  // gives 38 feet at that line. Only horizontal plan scale is inferred.
  const plaster=(1050-215)*scale;
  const stageWidth=(53+4/12)*.3048,stageDepth=(39+1/12)*.3048;
  const apron=plaster-(20+10/12)*.3048;
  const pin=(id,kind,px,py,name='',to=[])=>features.push({...flags,id:'usc-bovard-'+id,kind,
    name,x:(667-px)*scale,z:(1050-py)*scale,to});
  pin('elevator','lift',294,557,t('usc.balconyOne','First balcony'),['balcony-1']);
  for(const [side,key,label] of [[1,'south',t('usc.southStair','South stairs')],
    [-1,'north',t('usc.northStair','North stairs')]]){
    features.push({...flags,id:'usc-bovard-'+key+'-stair',kind:'stairs',name:label,
      x:side*bovardFoot.across,z:bovardFoot.depth,to:[]});
  }
  for(const [i,x,y] of [[1,378,814],[2,950,814],[3,174,577],[4,1151,575]])pin('wc-'+i,'restroom',x,y);
  const plan=t('floor.planOnly','Plan only');
  for(const [name,x,z,w,d] of [[t('usc.stage','Stage'),-stageWidth/2,apron,stageWidth,stageDepth],
    [t('usc.orchestra','Orchestra seating'),-11.7,16.4,23.4,apron-16.4]]){
    rooms.push({...flags,name:name+' · '+plan,x,z,w,d,kind:'room'});
  }
  const main={...live,rooms,features,stageSource:'https://trojanevents.usc.edu/wp-content/uploads/2022/12/Full-Stage-Measurements.pdf',floorOrder:0,floorLabel:'F1 · '+t('usc.lobby','Lobby')};
  function balcony(n){
    const first=n===1,level=first?t('usc.balconyOne','First balcony'):t('usc.balconyTwo','Second balcony');
    const zones=[],marks=[];
    // Charts are audience views, front rows at the bottom. Preserve the
    // central and two side blocks and the transverse aisle between banks.
    // The first balcony's central bank is wider than the second's.
    // The side banks advance toward the stage. These are schematic
    // areas, not exact seats. Do not project the F1 lift onto a balcony.
    for(const [row,z,d] of [['A–F',18,5.8],['G, H, J, K',13.7,3.4]]){
      const half=first?6.6:4.7,side=half+1.2;
      for(const [label,x,w] of [[t('usc.north','North'),-13.3,13.3-side],
        [t('usc.center','Center'),-half,2*half],[t('usc.south','South'),side,13.3-side]]){
        const access=first&&x>0&&row==='A–F';
        zones.push({...flags,name:label+' · '+row+(access?' · '+t('usc.wheelchairSeats','Wheelchair and companion seating'):''),
          x,z:z+(x===-half?0:1.2),w,d,kind:'room'});
      }
    }
    return {...flags,building:live.building,revision:live.revision,id:'balcony-'+n,
      floorLabel:level+' · '+plan,floorOrder:n,y:n,rooms:zones,features:marks,
      doors:[],links:[],furniture:[],source:source+'#page='+(38+n)};
  }
  return [main,balcony(1),balcony(2)];
}
