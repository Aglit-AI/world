// Natural Earth polygons and GEBCO representative points. Only requested in water.
import {readPage} from '../../../journal/speciesReader.js';
import {diveSites,divePin} from './sites.js';

function contains([,,west,south,east,north,rings],lat,lon){
  if(lon<west||lon>east||lat<south||lat>north)return false;
  let inside=false;
  for(const ring of rings){
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const a=ring[i+1],b=ring[j+1];
      if((a>lat)!==(b>lat)&&lon<(ring[j]-ring[i])*(lat-a)/(b-a)+ring[i])inside=!inside;
    }
  }
  return inside;
}
export async function waterName(lat,lon,lake,local,signal){
  const page=lake?'lakes-'+Math.floor((lon+180)/30)+'-'+Math.floor((lat+90)/30):'marine';
  const [areas,features]=await Promise.all([
    readPage('water/'+page+'.json',signal).catch(()=>[]),
    lake?[]:readPage('seafloor.json',signal).catch(()=>[])
  ]);
  signal.throwIfAborted();
  const names=new Set();

  if(!lake){
    const scale=Math.cos(lat*Math.PI/180);
    let distance=1.5,closest;
    function consider(name,a,b){
      if(Math.abs(lat-a)>.014)return;
      const km=111.2*Math.hypot(lat-a,((lon-b+540)%360-180)*scale);
      if(km<distance){closest=name;distance=km}
    }
    for(const [id,title,a,b] of diveSites){
      const name=title.replace(/^Dive · |^Buceo · /,'').split(' · ')[0];
      consider(name,...divePin(id,a,b));
    }
    for(const [name,a,b] of features)consider(name,a,b);
    if(closest)names.add(closest);
  }
  if(local)names.add(local);
  for(const area of areas)if(contains(area,lat,lon))names.add(area[0]);
  return [...names].join(' · ');
}
