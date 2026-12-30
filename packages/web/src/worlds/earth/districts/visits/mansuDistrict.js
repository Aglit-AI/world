// Neighbouring public buildings use the same earth axes, foot contacts,
// map and grade revisions as the monument. Register only mounted geometry.
import * as T from 'three';
import {box} from '../../../../mechanics/climb/solids.js';
import * as liberation from './moranLiberation.js';
import * as riverside from './okryuRestaurant.js';
import * as pavilion from './chongryuPavilion.js';
import * as fountains from './haktanggolPark.js';
import * as aeryonPavilion from './aeryonPavilion.js';
import * as sunginHalls from './sunginHalls.js';
import * as sinwonPark from './sinwonPark.js';
import * as taedongCinema from './taedongCinema.js';
import * as lotus from './aeryonGarden.js';
import * as ryongwangWalk from './ryongwangWalk.js';
import * as taedongGate from './taedongGate.js';
import * as ulmilPavilion from './ulmilPavilion.js';
import * as mansudaeArtTheatre from './mansudaeArtTheatre.js';
import * as mansudaeFountains from './mansudaeFountains.js';
import * as squareTribune from './squareTribune.js';
import * as kaesonArch from './kaesonArch.js';
import * as taedongmunPark from './taedongmunPark.js';
import * as pothongGate from './pothongGate.js';
import * as studyHouse from './studyHouse.js';
import * as historyMuseum from './historyMuseum.js';
import * as koreanArtMuseum from './koreanArtMuseum.js';
import * as squareSouth from './squareSouth.js';
import * as squareNorth from './squareNorth.js';
import * as juchePark from './juchePark.js';
import * as jucheTower from './jucheTower.js';
import * as okryuBank from './okryuBank.js';
import * as flowerExhibition from './flowerExhibition.js';
import * as eastPyongyangTheatre from './eastPyongyangTheatre.js';
import * as ryugyongHealth from './ryugyongHealth.js';
import * as kaesonPark from './kaesonPark.js';
import * as kaesonMetro from './kaesonMetro.js';
import * as moranStadium from './moranStadium.js';
import * as pubyokPavilion from './pubyokPavilion.js';
import * as hyonmuGate from './hyonmuGate.js';
import * as friendshipTower from './friendshipTower.js';
import * as puebloQuay from './puebloQuay.js';
import * as culturePalace from './culturePalace.js';
import * as ryugyongArena from './ryugyongArena.js';
import * as konsolMetro from './konsolMetro.js';
import * as pothongIce from './pothongIce.js';
import * as warMuseum from './warMuseum.js';
import * as ryugyongHotel from './ryugyongHotel.js';
import * as hwanggumbolMetro from './hwanggumbolMetro.js';
import * as pothongStore from './pothongStore.js';
import * as pothongStadium from './pothongStadium.js';
import * as changgwangHotel from './changgwangHotel.js';
import * as changgwangHealth from './changgwangHealth.js';
import * as haebangsanHotel from './haebangsanHotel.js';
import * as taedonggangHotel from './taedonggangHotel.js';
import * as pyongyangShop from './pyongyangShop.js';
import * as taedongWestBank from './taedongWestBank.js';
import * as jucheSouthBank from './jucheSouthBank.js';
import * as andaeriQuay from './andaeriQuay.js';
import * as taedongDiplomaticClub from './taedongDiplomaticClub.js';
import * as jucheApartments from './jucheApartments.js';
import * as taedongSail from './taedongSail.js';
import * as youthOpenAir from './youthOpenAir.js';
import * as paekHall from './paekHall.js';
import * as samjiyonTheatre from './samjiyonTheatre.js';
import * as southRest from './osm24560220b_13915_6259.js';
import * as youthWalk from './youthParkWalk.js';
import * as moranMetro from './osm24560220_13915_6259.js';
import * as flags from './osm2394247112_13916_6259.js';
import * as partyFounding from './osm10663897492_13916_6259.js';
import * as goldLane from './osm12788417562_13915_6260.js';
import * as rungraRollerPark from './rungraRollerPark.js';
import * as rungraWaterPark from './rungraWaterPark.js';
import * as rungraMiniGolf from './rungraMiniGolf.js';
import * as rungraDolphinarium from './rungraDolphinarium.js';
import * as rungraCourt from './rungraCourt.js';
import * as rungraRides from './rungraRides.js';
import * as rungraNorth from './rungraNorth.js';
import * as tongamGate from './tongamGate.js';
import * as gate from './chilsongGate.js';
import * as theatre from './moranbongTheatre.js';
import * as people from './mansuPeopleTheatre.js';
import * as store from './pyongyangChildrenStore.js';
import {garden,hardscape} from './puksaeWalk.js';

function contains(x,z,ring){
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes;
  }
  return yes;
}
// OSM 1281204619, with the four rounded lobes and centre stone
// visible from above. The coping height and inactive nozzle are estimates.
function basin(){
  const root=new T.Group(),anchor=[168.81,-320.97],blocks=[];
  root.position.set(anchor[0],0,anchor[1]);
  const rim=new T.Shape(),n=96;
  for(let i=0;i<=n;i++){
    const a=2*Math.PI*i/n,r=4.7+.86*Math.cos(4*(a-.12))+.12*Math.sin(8*a);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    if(!i)rim.moveTo(x,z);else rim.lineTo(x,z);
  }
  function layer(scale,top,depth,color,gloss=false){
    const g=new T.ExtrudeGeometry(rim,{depth,bevelEnabled:false,curveSegments:8});
    const m=new T.Mesh(g,new T.MeshPhongMaterial({color,shininess:gloss?70:6,specular:gloss?0xaac4cc:0x181818}));
    m.scale.set(scale,scale,1);m.rotation.x=-Math.PI/2;m.position.y=top-depth;
    m.receiveShadow=true;root.add(m);
  }
  layer(1.16,.17,.38,0xb0a89c);layer(1.08,.35,.18,0x967f69);
  layer(1.1,.43,.08,0xdbcdb6);layer(.97,.439,.02,0x466565,true);
  for(const [r,top,h,col] of [[1,.58,.18,0xc0b9ae],[.68,.83,.25,0xe2dacf],[.34,1.09,.26,0x998976]]){
    const m=new T.Mesh(new T.CylinderGeometry(r*.92,r,h,24),new T.MeshLambertMaterial({color:col}));
    m.position.y=top-h/2;root.add(m);
  }
  for(const [x,z,w,d] of [[0,0,8.4,8.4],[0,0,11.8,4.4],[0,0,4.4,11.8]])
    blocks.push([anchor[0]+x,anchor[1]+z,w,d,-.12,-1,1.16]);
  return {root,anchor,blocks,rings:[]};
}
export function buildDistrict(root,coarse){
  const pond={anchor:[168.81,-320.97],build:basin};
  const west={anchor:[-564,-162],garden,probes:[[-564,-104],[-558,-125],[-549,-183],[-566,-255]]};
  const lookout={anchor:[-720.28,39.7],build:(T,coarse)=>sinwonPark.build(T,coarse,true)};
  const westSites=[ryugyongHotel,hwanggumbolMetro,pothongStore,pothongStadium,changgwangHotel,changgwangHealth];
  const southSites=[haebangsanHotel,taedonggangHotel,pyongyangShop,taedongWestBank];
  const eastBank=[jucheSouthBank,andaeriQuay,taedongDiplomaticClub,jucheApartments,taedongSail];
  const innerSites=[southRest,youthWalk,moranMetro,flags,partyFounding,goldLane,rungraRollerPark,rungraWaterPark,rungraMiniGolf,rungraDolphinarium,rungraCourt,rungraRides,rungraNorth,youthOpenAir,paekHall,samjiyonTheatre,tongamGate];
  const modules=[...innerSites,...eastBank,...southSites,...westSites,warMuseum,puebloQuay,culturePalace,ryugyongArena,konsolMetro,pothongIce,friendshipTower,kaesonPark,kaesonMetro,moranStadium,pubyokPavilion,hyonmuGate,juchePark,ryugyongHealth,jucheTower,okryuBank,flowerExhibition,eastPyongyangTheatre,squareTribune,historyMuseum,koreanArtMuseum,squareSouth,squareNorth,kaesonArch,taedongmunPark,pothongGate,studyHouse,ryongwangWalk,taedongGate,ulmilPavilion,mansudaeArtTheatre,mansudaeFountains,pond,west,lookout,lotus,sunginHalls,{...sinwonPark,probes:[[-742,-64],[-715,-52],[-697,-24],[-721,40]]},taedongCinema,aeryonPavilion,gate,theatre,people,store,liberation,riverside,pavilion,fountains];
  const active=new Map(),rings=[],bounds=[];
  const publicEntrances=[];
  return {rings,publicEntrances,
    follow(e,n){
      active.get(southRest)?.follow(e,n);
      active.get(goldLane)?.follow(e,n);
      active.get(riverside)?.follow?.(e,n);
    },
    mapAt(e,n,h){return active.get(southRest)?.mapAt(e,n,h)??active.get(goldLane)?.mapAt?.(e,n,h)??active.get(rungraWaterPark)?.mapAt?.(e,n,h)??active.get(rungraMiniGolf)?.mapAt?.(e,n,h)??active.get(rungraDolphinarium)?.mapAt?.(e,n,h)??active.get(rungraCourt)?.mapAt?.(e,n,h)??active.get(rungraRides)?.mapAt?.(e,n,h)??active.get(rungraNorth)?.mapAt?.(e,n,h)},
    // Retain an extra band behind the walker. A stop at the load edge
    // must not repeatedly discard and rebuild the street and map.
    select(e,n,retire){
      let changed=false;
      for(const module of modules){
        const [x,z]=module.anchor;
        const part=active.get(module);
        const distance=Math.hypot(x-e,z-n);
        if(part){
          if(distance<(module===ryugyongHotel?2680:module===jucheTower?1210:module===partyFounding?1300:860))continue;
          if(part.walk)retire(part.walk);
          retire(part.root);
          active.delete(module);
        }else{
          // Keep the tower silhouette visible from the opposite square.
          if(distance>(module===ryugyongHotel?2450:module===jucheTower?1060:module===partyFounding?1100:655))continue;
          const item=module.build?module.build(T,coarse):{root:new T.Group(),blocks:[],rings:[]};
          if(coarse)item.root.traverse(m=>{if(m.isMesh)m.castShadow=false});
          root.add(item.root);
          active.set(module,{...item,anchor:module.anchor});
        }
        changed=true;
      }
      if(!changed)return false;
      rings.length=bounds.length=0;
      publicEntrances.length=0;
      for(const part of active.values())if(part.publicEntrances)publicEntrances.push(...part.publicEntrances);
      for(const part of active.values())for(const ring of part.rings){
        const x=ring.map(p=>p[0]),z=ring.map(p=>p[1]);
        rings.push(ring);
        bounds.push({ring,left:Math.min(...x),right:Math.max(...x),north:Math.min(...z),south:Math.max(...z)});
      }
      return true;
    },
    covers(e,n){
      // The southern building outline encloses the entire courtyard.
      if(active.has(sunginHalls)&&Math.hypot(e+150.7,n-852.7)<3)return true;
      if(active.has(mansudaeArtTheatre)&&mansudaeArtTheatre.covers(e,n))return true;
      if(active.has(ulmilPavilion)&&Math.hypot(e-568,n+1026)<13)return true;
      if(active.has(taedongGate)&&Math.abs(e-329.3)<9&&Math.abs(n-1068.8)<14)return true;
      if(active.has(ryongwangWalk)&&Math.hypot(e-384,n-984)<4)return true;
      if(active.has(historyMuseum)&&historyMuseum.covers(e,n))return true;
      if(active.has(koreanArtMuseum)&&koreanArtMuseum.covers(e,n))return true;
      if(active.has(squareSouth)&&squareSouth.covers(e,n))return true;
      if(active.has(squareNorth)&&squareNorth.covers(e,n))return true;
      if(active.has(jucheTower)&&jucheTower.covers(e,n))return true;
      if(active.has(flowerExhibition)&&flowerExhibition.covers(e,n))return true;
      if(active.has(eastPyongyangTheatre)&&eastPyongyangTheatre.covers(e,n))return true;
      if(active.has(ryugyongHealth)&&ryugyongHealth.covers(e,n))return true;
      if(active.has(kaesonMetro)&&kaesonMetro.covers(e,n))return true;
      if(active.has(moranStadium)&&moranStadium.covers(e,n))return true;
      if(active.has(pubyokPavilion)&&pubyokPavilion.covers(e,n))return true;
      if(active.has(hyonmuGate)&&hyonmuGate.covers(e,n))return true;
      if(active.has(puebloQuay)&&puebloQuay.covers(e,n))return true;
      if(active.has(culturePalace)&&culturePalace.covers(e,n))return true;
      if(active.has(ryugyongArena)&&ryugyongArena.covers(e,n))return true;
      if(active.has(konsolMetro)&&konsolMetro.covers(e,n))return true;
      if(active.has(pothongIce)&&pothongIce.covers(e,n))return true;
      if(e< -1340)for(const m of westSites)if(active.has(m)&&m.covers(e,n))return true;
      if(n>1590)for(const m of southSites)if(active.has(m)&&m.covers?.(e,n))return true;
      if(n>1660&&e>300)for(const m of eastBank)if(active.has(m)&&m.covers?.(e,n))return true;
      for(const m of innerSites)if(active.has(m)&&m.covers(e,n))return true;
      if(active.has(warMuseum)&&warMuseum.covers(e,n))return true;
      if(active.has(studyHouse)&&studyHouse.covers(e,n))return true;
      if(active.has(kaesonArch)&&e> -12&&e<53&&n> -1415&&n< -1367)return true;
      if(active.has(pothongGate)&&Math.hypot(e+956,n-565.5)<21)return true;
      if(active.has(gate)&&Math.abs(e-119.2)<5.4&&Math.abs(n+428.1)<3.65)return true;
      // Both centroid conventions occur in the street and detail tiles.
      if(active.has(store)&&(Math.hypot(e-364.57,n-253.21)<2||Math.hypot(e-376.65,n-266.8)<1.35))return true;
      for(const r of bounds){
        if(e>=r.left&&e<=r.right&&n>=r.north&&n<=r.south&&contains(e,n,r.ring))return true;
      }
      return false;
    },
    // These basins replace the generic swim layer. Do not assign
    // residents to the now-dry terrain beneath their water surfaces.
    avoid(e,n,pad){
      if(innerSites.some(m=>m.hardscape(e,n)))return true;
      if(n>1660&&e>300&&eastBank.some(m=>m.hardscape(e,n)))return true;
      if(n>1490&&n<2220&&southSites.some(m=>m.hardscape(e,n)))return true;
      if(e< -1340&&westSites.some(m=>m.hardscape(e,n)))return true;
      if(e< -1250&&n< -900&&warMuseum.hardscape(e,n))return true;
      if(e< -1050&&(puebloQuay.hardscape(e,n)||pothongIce.hardscape(e,n)||culturePalace.covers(e,n)||
        konsolMetro.covers(e,n)||ryugyongArena.covers(e,n)))return true;
      if(n< -1990&&friendshipTower.hardscape(e,n))return true;
      if(Math.hypot(e-328,n+1695)<12+pad||moranStadium.covers(e,n))return true;
      if(e>690&&e<1100&&n>1360&&n<1880){
        const dx=e-921.2,dz=n-1618.5,x=Math.abs(-.225*dx+.97436*dz),z=-.97436*dx-.225*dz;
        // Keep the tower, bronze, flanking groups, dry basins and
        // axial sightline free of auto-placed visitors.
        if(x<28+pad&&z> -28-pad&&z<66+pad||x<6+pad&&z>=66&&z<151)return true;
        if(x>74-pad&&x<171+pad&&(Math.abs(z+34)<14+pad||Math.abs(z-54)<16+pad))return true;
      }
      if(Math.abs(.973*(e+27)+.229*(n-1397)+131)<32+pad&&Math.abs(.973*(n-1397)-.229*(e+27))<67+pad)return true;
      if(Math.hypot(e+316.79,n-633.06)<18+pad||
         Math.hypot(e-168.81,n+320.97)<6.4+pad)return true;
      const near=(ring)=>{
        if(contains(e,n,ring))return true;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [x,z]=ring[j],dx=ring[i][0]-x,dz=ring[i][1]-z;
          const t=Math.max(0,Math.min(1,((e-x)*dx+(n-z)*dz)/(dx*dx+dz*dz||1)));
          if(Math.hypot(e-x-t*dx,n-z-t*dz)<pad+.64)return true;
        }
        return false;
      };
      if(e>400&&e<435&&n< -754&&n> -783)return near(lotus.edge);
      return e> -304&&e< -159&&n>870&&n<1075&&mansudaeFountains.pools.some(near);
    },
    paved(e,n){
      if(innerSites.some(m=>m.hardscape(e,n)))return true;
      if(n>1660&&e>300&&eastBank.some(m=>m.hardscape(e,n)))return true;
      if(n>1490&&n<2220&&southSites.some(m=>m.hardscape(e,n)))return true;
      if(e< -1340&&westSites.some(m=>m.hardscape(e,n)))return true;
      if(e< -1250&&n< -900&&warMuseum.hardscape(e,n))return true;
      if(e< -1050){
        if(puebloQuay.hardscape(e,n)||pothongIce.hardscape(e,n)||culturePalace.covers(e,n)||konsolMetro.covers(e,n))return true;
        const x=.6*(e+1268)-.8*(n-735),z=.8*(e+1268)+.6*(n-735);
        if(x> -34&&x<23&&z>61&&z<126)return true;
        const a=e+1533.4,b=n+885.9,t=.668*a+.744*b;
        if(Math.hypot(a,b)<83||Math.abs(.744*a-.668*b)<27&&t> -130&&t<0)return true;
      }
      if(n< -1990&&friendshipTower.hardscape(e,n))return true;
      if(n< -900&&(hyonmuGate.hardscape(e,n)||kaesonPark.hardscape(e,n)||
        moranStadium.covers(e,n)||Math.hypot(e-801.1,n+1036.7)<13||
        (e>44&&e<111&&n> -1252&&n< -1198)))return true;
      if(Math.abs(e-1341)<44&&Math.abs(n-176)<95){
        const dx=e-1314.2,dz=n-169.8;
        const x=.97134*dx+.2377*dz,z=.97134*dz-.2377*dx;
        if(x>16&&x<33&&Math.abs(z)<66)return true;
      }
      if(juchePark.hardscape(e,n)||okryuBank.hardscape(e,n))return true;
      if(squareTribune.hardscape(e,n)||taedongmunPark.hardscape(e,n))return true;
      if(Math.hypot(e+956,n-565.5)<17||Math.hypot(e-21.3,n+1391.59)<32)return true;
      if(e> -299&&e< -157&&n>872&&n<1075)return true;
      if(e> -364&&e< -308&&Math.abs(n-880)<24)return true;
      if(Math.abs(e-329)<17&&Math.abs(n-1069)<17)return true;
      if(Math.hypot(e-348,n-1021)<7||Math.hypot(e-384,n-985)<15)return true;
      if(Math.hypot(e-573,n+1033)<15)return true;
      if(hardscape(e,n)||sinwonPark.hardscape(e,n))return true;
      if(Math.abs(e-419)<14&&Math.abs(n+772)<15)return true;
      if(Math.abs(e+155)<21&&Math.abs(n-842)<32)return true;
      if(Math.abs(e-209)<11&&Math.abs(n-825)<18)return true;
      if(e>430&&e<467&&Math.abs(n-370)<12)return true;
      if(e< -255&&Math.hypot(e+316.79,n-633.06)<55)return true;
      if(e>480&&Math.hypot(e-507.9,n+324.2)<22)return true;
      if(e>570&&Math.hypot(e-584.91,n+520.43)<9)return true;
      if(e<362&&n<239&&Math.hypot(e-359,n-236.4)<26)return true;
      if(Math.abs(e-119.2)<6&&Math.abs(n+428.1)<6)return true;
      if(Math.abs(e-174)<18&&n> -352&&n< -336||Math.hypot(e-169,n+321)<20)return true;
      if(e>0&&e<101&&Math.hypot(e-50.5,n-429.15)<49)return true;
      return false;
    },
    place(ground,solids,origin,u,v,floor){
      for(const [module,part] of active){
        const y=part.root.position.y=ground(...part.anchor);
        const base=origin.y+floor+y;
        for(const [x,z,w,d,angle,lo,hi] of part.blocks){
          solids.add(box(origin.x+u+x,origin.z+v+z,w*.5,d*.5,angle,base+lo,base+hi,'wall',{noGrip:true}));
        }
        part.connect?.(solids,origin.x+u,origin.z+v,base);
        if(!module.garden)continue;
        const stamp=module.probes.map(p=>ground(...p)).join('/');
        if(part.revision===stamp)continue;
        if(part.walk){
          part.walk.removeFromParent();
          part.walk.traverse(m=>{if(m.isInstancedMesh)m.dispose();m.geometry?.dispose();m.material?.dispose()});
        }
        part.walk=module===youthWalk?module.garden(T,ground,coarse):module.garden(T,ground);
        root.add(part.walk);
        part.revision=stamp;
      }
    }
  };
}
