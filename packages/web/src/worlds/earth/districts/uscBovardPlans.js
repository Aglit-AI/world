// USC Trojan Event Services fact sheet pp38–40, 42. Seating sections
// only. No surveyed riser elevations or visitor paths on these diagrams.
import {t} from '../../../i18n.js';
// p42 lower flights start at the vestibules, not on the return runs.
// Digitized from the same crop as the main plan. No vertical datum.
const scale=38*.3048/254;
export const bovardFoot={across:(667-486)*scale,depth:(1050-910)*scale,width:38*scale};
export function bovardDirectory(live,guideObstacles){
  const source=live.source.split('#')[0],flags={estimated:true,trainingEligible:false,planOnly:true};
  const features=live.features.slice(),rooms=live.rooms.map(r=>({...r,planOnly:!!r.planOnly}));
  const stops=new Map(rooms.filter(r=>r.closedBoundary).map(r=>[r.closedBoundary.id,r.closedBoundary]));
  // Page 42 crop (394,557) at 2570px width. Lobby centre (667,1050).
  // Plaster line opening spans 254 px. USC Full-Stage-Measurements
  // gives 38 feet at that line. Only horizontal plan scale is inferred.
  const plaster=(1050-215)*scale;
  const stageWidth=(53+4/12)*.3048,stageDepth=(39+1/12)*.3048;
  const apron=plaster-(20+10/12)*.3048;
  const pin=(id,kind,px,py,name='',to=[])=>features.push({...flags,id:'usc-bovard-'+id,kind,
    name,x:(667-px)*scale,z:(1050-py)*scale,to});
  const north=t('usc.north','North'),south=t('usc.south','South');
  // p42 shows the elevator in the south bank. The destination label
  // is supplied by the linked sheet. No mapped path through the lobby.
  pin('elevator','lift',294,557,south,['balcony-1']);
  for(const [side,key,label] of [[1,'south',t('usc.southStair','South stairs')],
    [-1,'north',t('usc.northStair','North stairs')]]){
    // Pin the blocked first riser in the full model. On smaller
    // footprints keep its published position as a reference only.
    const id='usc-bovard-'+key+'-stair',stop=stops.get(id);
    features.push({...flags,id,kind:'stairs',name:label,passable:false,
      x:stop?.x??side*bovardFoot.across,z:stop?.z??bovardFoot.depth,to:[]});
  }
  for(const [i,x,y,label] of [[1,378,814,t('usc.southLobby','South lobby')],
    [2,950,814,t('usc.northLobby','North lobby')],[3,174,577,south],[4,1151,575,north]])
    pin('wc-'+i,'restroom',x,y,label);
  const plan=t('floor.planOnly','Plan only');
  // The rotating map keeps only the first segment before ' · '.
  // Keep reference status attached to the noun at every display size.
  const diagramName=label=>label;
  rooms.push({...flags,name:diagramName(t('usc.stage','Stage')),x:-stageWidth/2,z:apron,
    w:stageWidth,d:stageDepth,kind:'room'});
  // p38 is printed with the stage below the audience. Both side
  // sections show wheelchair positions. Bound the banks schematically,
  // without turning the seat symbols into accessible-route waypoints.
  const orchestra=t('usc.orchestra','Orchestra seating');
  const seating=t('usc.wheelchairSeats','Wheelchair and companion seating');
  for(const [side,x,w] of [[north,-11.7,6.6],[t('usc.center','Center'),-4.3,8.6],[south,5.1,6.6]]){
    rooms.push({...flags,name:[diagramName(orchestra),side,w===6.6?seating:''].filter(Boolean).join(' · '),
      x,z:16.4,w,d:apron-16.4,kind:'room',source:source+'#page=38'});
  }
  // The shared guide paints every room rectangle before applying its
  // obstacle mask. Exclude reference areas even from intermediate cells.
  // Only the F1 map consumes this list. No new world solids or lifts.
  if(guideObstacles)for(const r of rooms)if(r.planOnly)
    guideObstacles.push([r.x+r.w/2,0,r.z+r.d/2,r.w,2,r.d]);
  // Only the F1 public rooms form the playable region. Keep both
  // seating charts searchable without advertising a floor transition.
  const main={...live,planOnly:false,rooms,features,stageSource:'https://trojanevents.usc.edu/wp-content/uploads/2022/12/Full-Stage-Measurements.pdf',floorOrder:0,floorLabel:'F1 · '+t('usc.lobby','Lobby')};
  function balcony(n){
    const first=n===1,level=first?t('usc.balconyOne','First balcony'):t('usc.balconyTwo','Second balcony');
    const zones=[],marks=[];
    // Charts are audience views, front rows at the bottom. Preserve the
    // central and two side blocks and the transverse aisle between banks.
    // pp39–40 at 810px page width. Normalize printed seat edges to
    // the schematic span. The rear centre aisle occurs only on p39.
    // These diagram gaps establish neither doors nor walkable routes.
    const unit=13.3/(first?351:346),center=t('usc.center','Center');
    for(const [row,z,d] of [['A–F',18,5.8],['G, H, J, K',13.7,3.4]]){
      const rear=row!=='A–F';
      const half=(rear?(first?134:95):(first?100:98))*unit;
      const side=(rear?(first?182:184):130)*unit;
      const gap=first&&rear?31*unit:0;
      const middle=gap?[[center,-half,half-gap],[center,gap,half-gap]]:[[center,-half,2*half]];
      for(const [label,x,w] of [[t('usc.north','North'),-13.3,13.3-side],
        ...middle,[t('usc.south','South'),side,13.3-side]]){
        const access=first&&x>0&&row==='A–F';
        zones.push({...flags,name:label+' · Rows '+row+(access?' · '+t('usc.wheelchairSeats','Wheelchair and companion seating'):''),
          x,z:z+(label===center?0:1.2),w,d,kind:'room'});
      }
    }
    return {...flags,building:live.building,revision:live.revision,id:'balcony-'+n,
      floorLabel:level,floorOrder:n,y:n,rooms:zones,features:marks,
      doors:[],links:[],furniture:[],source:source+'#page='+(38+n)};
  }
  return [main,balcony(1),balcony(2)];
}
