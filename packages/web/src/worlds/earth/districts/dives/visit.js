import {expeditionGuide} from '../../../../anime/expeditionGuide.js';
import {plush} from '../../../../pets/plush.js';
import * as T from 'three';
import {chart} from '../../../ocean/navigation/chart.js';
import {G,emit} from '../../../../core.js';
import {t} from '../../../../i18n.js';
import {waterline} from '../../../ocean/water/waterline.js';
import {ocean} from './ocean.js';
import {diveSites} from '../../../ocean/navigation/sites.js';
import {schoolsHere,bottomGrid,roamingSchools} from '../../../ocean/seafloor/ranges.js';
import {soundings,surveyed,refineDepth} from './bathymetry.js';

async function tile(id,signal){
  const response=await fetch(new URL('./'+id+'.json',import.meta.url),{signal});
  if(!response.ok)throw Error('Dive tile '+response.status);
  return response.json();
}

// The land controller still owns position, velocity, camera, interactions and saves.
// Only the rendered environment changes. No second input loop, dialog or canvas.
// National Geophysical Data Center, 1996, Bathymetry of Lake Michigan,
// NOAA doi:10.7289/V5B85627. michigan_lld.grd, 3 arcsecond nodes,
// x[463..503], y[335..295], north first, metres below local low-water
// datum, rounded to cm. Historical interpolation, not for navigation.
function chicagoBed(){
  return [
    -2.6,-1,0.6,1.8,2.7,3.2,3.5,3.5,3.5,3.5,3.5,3.6,3.8,4.2,4.6,5.1,5.6,6.1,6.5,6.8,7.1,7.3,7.5,7.7,7.8,8,8.1,8.3,8.4,8.5,8.6,8.8,8.9,9,9,9.1,9.2,9.3,9.3,9.4,9.5,
    -4.9,-2.9,-1.2,0.2,1.1,1.5,1.6,1.5,1.3,1.1,1.1,1.2,1.5,2,2.6,3.4,4.1,4.8,5.5,6,6.5,6.8,7.1,7.3,7.5,7.7,7.9,8,8.2,8.3,8.5,8.6,8.7,8.8,9,9,9.1,9.2,9.3,9.4,9.4,
    -6.8,-4.7,-2.8,-1.5,-0.7,-0.5,-0.7,-1,-1.4,-1.7,-1.8,-1.6,-1.1,-0.5,0.4,1.3,2.3,3.3,4.2,5,5.6,6.1,6.5,6.8,7.1,7.4,7.6,7.8,8,8.2,8.3,8.5,8.6,8.7,8.9,9,9.1,9.1,9.2,9.3,9.4,
    -8.1,-5.9,-4.2,-3,-2.5,-2.6,-3,-3.6,-4.2,-4.6,-4.7,-4.4,-3.9,-3,-2,-0.8,0.5,1.7,2.8,3.8,4.7,5.3,5.9,6.3,6.7,7,7.3,7.5,7.8,8,8.2,8.3,8.5,8.6,8.8,8.9,9,9.1,9.2,9.2,9.3,
    -8.8,-6.7,-5.2,-4.3,1.1,-2.9,-6.9,-5.9,-11.9,-12.9,-7.9,-8.9,-11.9,-10.9,-4.1,-2.7,-1.3,0.1,1.4,2.6,3.7,4.5,5.2,5.8,6.2,6.6,7,7.3,7.5,7.8,8,8.2,8.4,8.5,8.7,8.8,8.9,9,9.1,9.2,9.3,
    -8.9,-7.1,-5.8,1.1,-0.9,-10.9,-12.9,-19.9,-19.9,-10.9,-9.9,-10.9,-10.9,-7.9,-7.9,-4.4,-2.9,-1.3,0.2,1.5,2.6,3.6,4.5,5.2,5.8,6.3,6.7,7,7.3,7.6,7.8,8.1,8.2,8.4,8.6,8.7,8.8,9,9.1,9.1,9.2,
    -8.8,-7.3,1.1,1.1,-3.9,-15.9,-22.9,-16.9,-10.9,-8.9,-14.9,-11.9,-8.9,-8.9,-6.9,-5.5,-4,-2.5,-0.9,0.5,1.8,2.9,3.8,4.7,5.3,5.9,6.4,6.8,7.1,7.4,7.7,7.9,8.1,8.3,8.5,8.6,8.8,8.9,9,9.1,9.2,
    -0.9,1.1,1.1,-8.9,-5.9,-3.9,3.1,-4.9,-9.9,-8.9,-9.6,-9.4,-8.9,-8.3,-7.3,-6.2,-4.8,-3.2,-1.7,-0.3,1.1,2.3,3.3,4.2,5,5.6,6.2,6.6,7,7.3,7.6,7.8,8.1,8.2,8.4,8.6,8.7,8.8,9,9.1,9.2,
    -4.9,-3.9,-1.9,-17.9,-9.9,-6.9,-14.9,-8.9,-4.9,-3.9,-5.9,-9.9,-12.9,-15.9,-10.9,-5.9,-5.9,-5.9,-3.9,-0.7,0.7,1.9,3,4,4.8,5.4,6,6.5,6.9,7.2,7.5,7.7,8,8.2,8.4,8.5,8.7,8.8,8.9,9,9.1,
    -3.9,-9.9,4.1,-8.9,-9.9,-6.9,-12.9,-7.9,-8.9,-6.9,-6.9,-8.9,-9.9,-10.9,-8.9,-7.9,-5.9,-4.9,-2.9,-0.8,0.6,1.8,2.9,3.9,4.7,5.4,5.9,6.4,6.8,7.1,7.4,7.7,7.9,8.1,8.3,8.5,8.6,8.8,8.9,9,9.1,
    -12.9,-10.9,-9.9,-7.9,-5.2,-5.5,-6,-6.4,-6.7,-7,-7.1,-7.2,-7,-6.7,-6.2,-5.4,-4.3,-3.1,-1.8,-0.5,0.7,1.9,3,3.9,4.7,5.4,5.9,6.4,6.8,7.1,7.4,7.6,7.9,8.1,8.3,8.4,8.6,8.7,8.9,9,9.1,
    -4.9,2.1,2.1,1.1,-4,-4.3,-4.8,-5.2,-5.6,-5.8,-6,-6.1,-6,-5.7,-5.2,-4.5,-3.5,-2.5,-1.3,-0.1,1.1,2.2,3.2,4.1,4.8,5.5,6,6.4,6.8,7.1,7.4,7.6,7.9,8.1,8.2,8.4,8.6,8.7,8.8,9,9.1,
    -1.9,3.1,-3.2,-2.8,-2.8,-3,-3.5,-4,-4.4,-4.7,-4.9,-4.9,-4.8,-4.6,-4.1,-3.4,-2.6,-1.7,-0.6,0.5,1.5,2.6,3.5,4.3,5,5.6,6.1,6.5,6.8,7.1,7.4,7.6,7.8,8,8.2,8.4,8.6,8.7,8.8,8.9,9.1,
    5.1,1.1,-2,-1.6,-1.6,-1.9,-2.4,-2.9,-3.3,-3.6,-3.8,-3.8,-3.7,-3.5,-3,-2.4,-1.7,-0.9,0.1,1.1,2,3,3.8,4.6,5.2,5.7,6.2,6.5,6.9,7.1,7.4,7.6,7.8,8,8.2,8.4,8.5,8.7,8.8,8.9,9,
    0.1,0.1,-1.1,-0.7,-0.8,-1.1,-1.6,-2,-2.4,-2.7,-2.8,-2.8,-2.7,-2.5,-2.1,-1.5,-0.9,-0.1,0.8,1.7,2.5,3.4,4.1,4.8,5.4,5.9,6.3,6.6,6.9,7.2,7.4,7.6,7.9,8,8.2,8.4,8.5,8.7,8.8,8.9,9,
    0.1,0.1,-0.6,-0.2,-0.3,-0.6,-1,-1.4,-1.7,-1.9,-2,-1.9,-1.8,-1.6,-1.2,-0.7,-0.1,0.6,1.4,2.2,3,3.8,4.5,5.1,5.6,6,6.4,6.7,7,7.2,7.5,7.7,7.9,8.1,8.2,8.4,8.5,8.7,8.8,8.9,9,
    0.1,0.1,-0.5,-0.1,-0.1,-0.3,-0.6,-0.9,-1.1,-1.2,-1.2,-1.2,-1,-0.8,-0.4,0.1,0.7,1.3,2,2.7,3.4,4.1,4.7,5.3,5.8,6.2,6.5,6.8,7,7.3,7.5,7.7,7.9,8.1,8.2,8.4,8.5,8.7,8.8,8.9,9,
    0.1,0.1,-0.7,-0.1,0.1,-0.1,-0.3,-0.4,-0.6,-0.6,-0.6,-0.5,-0.3,0,0.3,0.8,1.3,1.9,2.5,3.2,3.8,4.5,5,5.5,5.9,6.3,6.6,6.9,7.1,7.3,7.5,7.7,7.9,8.1,8.3,8.4,8.6,8.7,8.8,8.9,9.1,
    8.1,-2.1,-0.8,-0.1,0.1,0.1,0,-0.1,-0.2,-0.1,-0.1,0.1,0.3,0.6,1,1.4,1.9,2.4,3,3.6,4.2,4.7,5.2,5.7,6,6.4,6.7,6.9,7.2,7.4,7.6,7.8,8,8.1,8.3,8.4,8.6,8.7,8.8,9,9.1,
    -3.7,-1.9,-0.7,-0.1,0.1,0.2,0.2,0.2,0.2,0.3,0.4,0.6,0.9,1.2,1.5,1.9,2.4,2.9,3.5,4,4.5,5,5.4,5.8,6.2,6.5,6.7,7,7.2,7.4,7.6,7.8,8,8.2,8.3,8.5,8.6,8.7,8.8,9,9.1,
    -2.9,-1.5,-0.6,-0.1,0,0.2,0.3,0.4,0.5,0.6,0.8,1.1,1.3,1.7,2,2.4,2.9,3.4,3.8,4.3,4.8,5.2,5.6,6,6.3,6.6,6.8,7,7.3,7.5,7.7,7.9,8,8.2,8.3,8.5,8.6,8.7,8.9,9,9.1,
    -2.1,-1.2,-0.6,-0.3,-0.1,0.2,0.4,0.6,0.8,1,1.2,1.5,1.8,2.1,2.5,2.9,3.3,3.7,4.2,4.6,5,5.4,5.8,6.1,6.4,6.6,6.9,7.1,7.3,7.5,7.7,7.9,8.1,8.2,8.4,8.5,8.6,8.8,8.9,9,9.1,
    -1.7,-1.2,-0.8,-0.4,-0.1,0.2,0.5,0.8,1,1.3,1.6,1.9,2.2,2.5,2.9,3.2,3.7,4.1,4.5,4.9,5.3,5.6,5.9,6.2,6.5,6.7,7,7.2,7.4,7.6,7.8,7.9,8.1,8.3,8.4,8.5,8.7,8.8,8.9,9,9.1,
    -1.9,-1.4,-0.9,-0.5,-0.1,0.3,0.7,1,1.3,1.6,1.9,2.2,2.5,2.9,3.2,3.6,4,4.3,4.7,5.1,5.4,5.8,6.1,6.3,6.6,6.8,7,7.2,7.4,7.6,7.8,8,8.1,8.3,8.4,8.6,8.7,8.8,8.9,9,9.1,
    -2.2,-1.6,-1,-0.4,0,0.5,0.9,1.3,1.6,1.9,2.2,2.5,2.9,3.2,3.5,3.9,4.2,4.6,4.9,5.3,5.6,5.9,6.2,6.4,6.7,6.9,7.1,7.3,7.5,7.7,7.9,8,8.2,8.3,8.5,8.6,8.7,8.8,8.9,9.1,9.2,
    -2.5,-1.7,-1,-0.3,0.2,0.7,1.1,1.5,1.9,2.2,2.5,2.8,3.1,3.5,3.8,4.1,4.4,4.8,5.1,5.4,5.7,6,6.3,6.5,6.8,7,7.2,7.4,7.6,7.7,7.9,8.1,8.2,8.4,8.5,8.6,8.7,8.9,9,9.1,9.2,
    -2.6,-1.7,-0.9,-0.2,0.4,0.9,1.4,1.8,2.2,2.5,2.8,3.1,3.4,3.7,4,4.3,4.6,4.9,5.3,5.6,5.8,6.1,6.4,6.6,6.8,7.1,7.3,7.5,7.6,7.8,8,8.1,8.3,8.4,8.5,8.7,8.8,8.9,9,9.1,9.2,
    -2.5,-1.5,-0.7,0,0.7,1.2,1.6,2,2.4,2.7,3,3.3,3.6,3.9,4.2,4.5,4.8,5.1,5.4,5.7,6,6.2,6.5,6.7,6.9,7.1,7.3,7.5,7.7,7.9,8,8.2,8.3,8.4,8.6,8.7,8.8,8.9,9,9.1,9.2,
    -2.2,-1.3,-0.4,0.3,0.9,1.4,1.9,2.3,2.6,2.9,3.2,3.5,3.8,4.1,4.4,4.7,5,5.2,5.5,5.8,6.1,6.3,6.6,6.8,7,7.2,7.4,7.6,7.8,7.9,8.1,8.2,8.4,8.5,8.6,8.7,8.8,8.9,9,9.1,9.2,
    -1.9,-1,-0.2,0.5,1.1,1.6,2,2.4,2.8,3.1,3.4,3.7,4,4.2,4.5,4.8,5.1,5.4,5.7,5.9,6.2,6.4,6.7,6.9,7.1,7.3,7.5,7.7,7.8,8,8.1,8.3,8.4,8.5,8.7,8.8,8.9,9,9.1,9.2,9.2,
    -1.6,-0.8,0,0.6,1.2,1.7,2.2,2.6,2.9,3.2,3.5,3.8,4.1,4.4,4.7,4.9,5.2,5.5,5.8,6.1,6.3,6.6,6.8,7,7.2,7.4,7.6,7.7,7.9,8.1,8.2,8.3,8.5,8.6,8.7,8.8,8.9,9,9.1,9.2,9.3,
    -1.4,-0.7,0,0.7,1.3,1.8,2.2,2.6,3,3.3,3.6,3.9,4.2,4.5,4.8,5.1,5.4,5.7,5.9,6.2,6.4,6.7,6.9,7.1,7.3,7.5,7.7,7.8,8,8.1,8.3,8.4,8.5,8.6,8.7,8.8,8.9,9,9.1,9.2,9.3,
    -1.3,-0.7,0,0.6,1.2,1.8,2.3,2.7,3,3.3,3.6,3.9,4.2,4.5,4.9,5.2,5.5,5.8,6.1,6.3,6.6,6.8,7,7.2,7.4,7.6,7.7,7.9,8,8.2,8.3,8.4,8.5,8.7,8.8,8.9,9,9,9.1,9.2,9.3,
    -1.4,-0.8,-0.2,0.5,1.1,1.7,2.2,2.6,2.9,3.2,3.5,3.8,4.2,4.6,4.9,5.3,5.6,5.9,6.2,6.5,6.7,6.9,7.1,7.3,7.5,7.7,7.8,8,8.1,8.2,8.4,8.5,8.6,8.7,8.8,8.9,9,9.1,9.2,9.2,9.3,
    -1.7,-1.2,-0.5,0.2,0.9,1.5,2.1,2.4,2.7,3,3.3,3.7,4.1,4.5,5,5.4,5.8,6.1,6.4,6.6,6.8,7.1,7.2,7.4,7.6,7.8,7.9,8,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,9,9.1,9.2,9.2,9.3,
    -2.4,-1.8,-1.1,-0.3,0.5,1.2,1.7,2,2.3,2.6,2.9,3.4,3.9,4.4,5,5.5,5.9,6.3,6.5,6.8,7,7.2,7.4,7.5,7.7,7.8,8,8.1,8.2,8.4,8.5,8.6,8.7,8.8,8.9,8.9,9,9.1,9.2,9.3,9.3,
    -3.6,-2.8,-1.9,-1,-0.1,0.6,1,1.4,1.6,1.9,2.3,2.8,3.5,4.2,5,5.6,6.1,6.4,6.7,6.9,7.1,7.3,7.5,7.6,7.8,7.9,8,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,9,9,9.1,9.2,9.3,9.3,
    -3.9,-11.9,-3,-1.9,-0.9,-0.2,0.2,0.5,0.7,1,1.5,2.2,3.1,4,4.9,5.6,6.2,6.6,6.9,7.1,7.2,7.4,7.6,7.7,7.8,8,8.1,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,9,9.1,9.1,9.2,9.3,9.3,
    -14.9,-12.9,-0.9,1.1,3.1,0.1,2.1,2.1,0.1,0.2,0.8,1.6,2.6,3.7,4.8,5.6,6.3,6.7,7,7.2,7.3,7.5,7.6,7.8,7.9,8,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.8,8.9,9,9.1,9.1,9.2,9.3,9.3,
    -12.9,-12.9,-4.9,0.1,-2.9,-3.9,-4.9,-2.9,-3.9,-9.9,0.3,1.2,2.4,3.6,4.7,5.7,6.4,6.8,7.1,7.3,7.4,7.6,7.7,7.8,7.9,8.1,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,8.9,9,9.1,9.2,9.2,9.3,9.4,
    -11.9,-8.9,-1.9,-0.9,-0.9,-1.9,3.1,-4.9,-7.9,-0.6,0.1,1.1,2.3,3.5,4.7,5.7,6.4,6.8,7.1,7.3,7.4,7.6,7.7,7.8,8,8.1,8.2,8.3,8.4,8.5,8.6,8.7,8.8,8.9,8.9,9,9.1,9.2,9.2,9.3,9.3,
  ];
}
const soundingsChicago=chicagoBed();
export function lakeSounding(lat,lon){
  const u=20+(lon+87.5975)*1200,v=20+(41.8825-lat)*1200;
  if(u<0||v<0||u>=40||v>=40)return;
  const k=Math.floor(v)*41+Math.floor(u),f=u%1,g=v%1,d=soundingsChicago;
  return (d[k]*(1-f)+d[k+1]*f)*(1-g)+(d[k+41]*(1-f)+d[k+42]*f)*g;
}
export async function openWater(loc,name,cancel,previous,arrival=false,fresh=false,inland=null){
  const [lat,lon]=loc;
  const signal=AbortSignal.any([cancel,AbortSignal.timeout(12000)]);
  const limit=previous?2.8:3.8;
  const match=inland?null:fresh?['chicago-lake','Lake Michigan',41.8825,-87.5975]:diveSites.find(([, ,a,b])=>Math.abs(lat-a)*240<limit&&Math.abs(lon-b)*240<limit);
  const start={...G.player.pos};
  const [dive,title,a,b]=match||[null,name,lat,lon];
  // Vary mobile animals between visits. Keep a single seed while swimming
  // across adjacent bathymetry patches, including a return to the same bay.
  const seed=previous?.seed??Math.floor(Math.random()*2147483647);
  const site={dive,name:title,loc:[a,b],continuous:true,seed,dolphinCat,fresh,inland};
  const [data,regional,grid,survey]=fresh?[{depth:inland?[]:soundingsChicago,schools:[]},[],null,null]:await Promise.all([
    dive?tile(dive,signal):soundings(loc,signal).then(depth=>({depth,schools:[]})),
    schoolsHere(lat,lon,signal).catch(()=>[]),
    bottomGrid(signal,site.loc).catch(()=>null),surveyed(site.loc,signal,dive)
  ]);
  site.grid=grid;
  const featured=data.schools[0];
  const seen=new Set(data.schools.map(s=>s.id));
  for(const school of [...regional,...(data.pool||[])]){
    if(!seen.has(school.id)&&school.sample){
      data.schools.push(school);seen.add(school.id);
    }
  }
  const rank=s=>{
    let v=Math.imul((s.id^seed),0x45d9f3b);
    v=Math.imul(v^(v>>>16),0x45d9f3b);
    return (v^(v>>>16))>>>0;
  };
  data.schools.sort((a,b)=>rank(a)-rank(b));
  if(arrival&&featured){
    data.schools.splice(data.schools.indexOf(featured),1);
    data.schools.unshift(featured);
  }
  signal.throwIfAborted();
  if(!inland&&(!(fresh?[41*41]:[81,65*65]).includes(data.depth.length)||!data.depth.every(Number.isFinite)))throw Error('Missing bathymetry');
  if(!fresh)data.depth=refineDepth(data.depth,site.loc,survey);
  // Optional offshore inference must never delay arrival or change the chart.
  const world=ocean(T,data,site,matchMedia('(pointer:coarse)').matches||innerWidth<720);
  if(!world.jump((lon-b)*240,(a-lat)*240)){
    world.dispose();
    emit('toast',{text:t('dive.shallow','Too shallow')});
    return null;
  }
  // Keep Green Island in the existing reef simulation and use its foot
  // contacts. A normal swim, ascent, sub or neighboring dive removes the gear.
  const helmet=arrival?.helmet&&dive==='reef'?new T.Group():null;
  if(helmet){
    const dome=new T.Mesh(new T.SphereGeometry(.35,24,16),new T.MeshStandardMaterial({
      color:0xbdecff,roughness:.13,transparent:true,opacity:.23,depthWrite:false}));
    helmet.add(dome);
    for(const [y,r] of [[-.24,.267],[.22,.278]]){
      const band=new T.Mesh(new T.TorusGeometry(r,.034,8,28),new T.MeshStandardMaterial({color:0xffbb32}));
      band.rotation.x=Math.PI/2;band.position.y=y;helmet.add(band);
    }
    const cap=new T.Mesh(new T.SphereGeometry(.278,20,10),new T.MeshStandardMaterial({color:0xffbf42}));
    cap.scale.y=.42;cap.position.y=.23;helmet.add(cap);
    helmet.visible=false;world.scene.add(helmet);
  }
  const [ox,oz]=world.localPoint;
  const follow={x:ox,z:oz},saved=new T.Vector3();
  // Inferred depths must never be painted as chart soundings.
  const map=inland?null:chart(world,data.depth);
  let floor=world.sounding(...world.point),surfaced=false;
  const roaming=new AbortController();
  if(!dive&&floor>500){
    roamingSchools(lat,lon,AbortSignal.any([cancel,roaming.signal])).then(world.addRoaming)
      .catch(error=>{if(!cancel.aborted&&!roaming.signal.aborted)console.warn('Offshore schools unavailable',error)});
  }
  const surfacePosition=new T.Vector3();
  const eye=new T.Vector3();
  if(arrival){
    // Locations with a specific pelagic encounter have no reason to place
    // the player on an otherwise empty deep bottom. Never move their X/Z.
    if(Number.isFinite(arrival.depth))world.setDepth(arrival.depth,false,true);
    else if(dive==='ross')world.setDepth(1200);
    else if(['kona','azores','galapagos','socorro','maldives','redsea','ningaloo'].includes(dive)&&data.schools[0]?.sample){
      const [low,high]=data.schools[0].sample;
      world.setDepth(Math.min(high,low+3));
    }else world.descend();
  }
  const guide=dive&&!fresh?expeditionGuide(dive):null;
  let anchor;
  if(guide)world.scene.add(guide.body);
  const lens=waterline(T);
  let stroke=previous||arrival?0:1.35,upstroke=0;
  return {
    seed,inferred:!!inland,fresh,marineGrid:survey,visibleFromCamera:world.visibleFromCamera,
    subjects(visit){
      eye.set(follow.x,-world.depth,follow.z);
      world.subjects((point,row,pet,length,bottom)=>visit(point,row,length,world.camera,eye,
        pet?t('dive.companion','Dive companion'):title,bottom));
    },
    companions:world.companions,
    rise(){upstroke=.8;stroke=0},
    downSpeed:0,sub:false,cat:false,
    get walking(){return !this.sub&&!this.cat&&world.walking},
    // Animation and foot planting run in the mapped controller frame.
    // Translate only the small height difference between each foot and root.
    footHeight(x,z,base){
      const u=ox+x-start.x,v=oz+z-start.z,p=G.player.pos;
      const delta=world.support(ox+p.x-start.x,oz+p.z-start.z)-world.support(u,v);
      return Math.abs(delta)<.39?base+delta:null;
    },
    travelSpeed(fast){return this.sub?(fast?23:16):this.cat?(fast?16:11):this.walking?(fast?2.6:1.55):0},
    get surfaced(){return surfaced},
    get depth(){return world.chartDepth},
    get swimDepth(){return world.depth},
    get nearEdge(){return !fresh&&world.point.some(v=>Math.abs(v)>3.55)},
    get motion(){return {stroke,upstroke,speed:world.verticalSpeed}},
    resume(from){
      const motion=from.motion;
      stroke=motion.stroke;upstroke=motion.upstroke;
      world.setDepth(from.swimDepth,from.walking,false,motion.speed);
      this.sub=from.sub;this.cat=from.cat;
    },
    mini(ctx,size){map?.(ctx,size,G.cam.yaw)},
    draw(renderer,dt,renderSurface){
      const {player:p,cam,intent}=G;
      const camera=world.camera,live=G.three.camera;
      if(camera.aspect!==live.aspect||camera.fov!==live.fov){
        camera.aspect=live.aspect;camera.fov=live.fov;camera.updateProjectionMatrix();
      }
      follow.x=ox+p.pos.x-start.x;follow.z=oz+p.pos.z-start.z;
      follow.yaw=cam.yaw;follow.pitch=cam.pitch;
      follow.dist=G.sys.player.cameraDistance?.()||cam.dist;
      follow.sub=this.sub;follow.cat=this.cat;follow.heading=p.yaw;follow.speed=p.speed;
      // Use the existing Drop control for a vertical descent independent
      // of camera aim. A deliberate descent cancels a queued upward stroke.
      const sinking=!G.uiHold&&(intent.dropHeld||intent.drop)&&!intent.jumpHeld&&!intent.jump;
      if(sinking)upstroke=stroke=0;
      const rise=!G.uiHold&&(upstroke>0||intent.jumpHeld||intent.jump);
      follow.rise=rise||(!G.uiHold&&!sinking&&this.downSpeed<-.12);
      upstroke=Math.max(0,upstroke-dt);
      // Forward motion takes over from the brief surface entry stroke.
      if(rise||world.depth>.4&&Math.abs(intent.moveZ)>.05)stroke=0;
      const speed=this.travelSpeed(intent.sprint)||2.56;
      const down=G.uiHold?0:rise?-speed:sinking?speed:stroke>0?2.56:this.downSpeed;
      this.downSpeed=0;
      stroke=Math.max(0,stroke-dt);
      floor=world.tick(dt,0,0,down/1.6,follow);
      const top=world.depth<=.01&&stroke===0;
      surfaced=floor<world.minDepth||top&&down<=0;
      if(surfaced){renderSurface(dt);return}
      if(guide){
        // Anchor once, after arrival depth and the player's bearing are known.
        if(!anchor){
          const a=follow.yaw-Math.PI,s=Math.sin(a),c=Math.cos(a);
          for(const side of [1.6,-1.6,0]){
            const x=ox-3.2*s+side*c,z=oz-3.2*c-side*s;
            const floor=world.support(x,z);
            if(floor>2.3){
              anchor=new T.Vector3(x,-Math.min(floor-.3,Math.max(2.05,world.depth+.88)),z);
              break;
            }
          }
          anchor??=new T.Vector3(ox,-Math.max(2,world.depth+.8),oz);
        }
        const dx=follow.x-anchor.x,dz=follow.z-anchor.z;
        const distance=Math.hypot(dx,dz,world.depth+anchor.y+.9);
        guide.body.visible=distance<45;
        if(guide.body.visible){
          guide.body.position.copy(anchor).y+=guide.update(dt,distance<7);
          guide.body.rotation.y=Math.atan2(dx,dz);
        }
      }
      lens.prepare(renderer,after=>renderSurface(dt,after),world.depth);
      // At zero depth preserve the exact world camera, including collision
      // shortening, pitch, and zoom. Reverse the same curve when rising.
      const root=p.hum.root,parent=root.parent;
      const feet=this.cat?-world.depth-1.18:-world.feetDepth;
      const mix=T.MathUtils.smoothstep(world.depth,0,3.4);
      if(mix<1){
        // Translate the live camera relative to the rendered swimmer. Their
        // wave and animation offsets are absent from the collision position.
        surfacePosition.copy(live.position).sub(root.position);
        surfacePosition.x+=follow.x;surfacePosition.z+=follow.z;
        surfacePosition.y+=feet;
        camera.position.lerp(surfacePosition,1-mix);
        camera.quaternion.slerp(live.quaternion,1-mix);
      }
      if(!this.sub){
        saved.copy(root.position);
        world.scene.add(root);
        root.position.set(follow.x,feet,follow.z);
      }
      if(helmet){
        helmet.visible=this.walking&&!this.cat&&!this.sub;
        if(helmet.visible){
          if(p.hum.headPos)p.hum.headPos(helmet.position);
          else helmet.position.set(follow.x,feet+1.54,follow.z);
        }
      }
      try{renderer.render(world.scene,camera);lens.overlay(renderer,camera)}
      finally{if(!this.sub){root.removeFromParent();parent?.add(root);root.position.copy(saved)}}
    },
    dispose(){guide?.dispose();roaming.abort();lens.release();world.dispose()}
  };
}

// A fantasy mount, never a recordable wildlife encounter. Keep the seat
// centred on the swimmer and the flukes behind the rider.
function dolphinCat(style){
  const pet=plush('dolphin_cat',{outfit:style});
  const body=pet.root;
  body.name='dolphin_cat';
  body.children[0].rotation.y=Math.PI;
  return {body,style,dispose:pet.dispose,follow(dt,speed){
    pet.tick(dt,{speed:speed||0});
  }};
}
