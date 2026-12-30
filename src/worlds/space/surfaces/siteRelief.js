import {landingGrids} from './landingGrids.js';
import {sample,elevationSources} from './elevationGrid.js';
import {asset} from '../objects/models.js';

const longitude=x=>x-360*Math.floor((x+180)/360);
const cache=new Map();
export function localGrids(body){
  return landingGrids.filter(g=>g.body===body.id);
}
export function loadSite(grid){
  const key=grid.file;
  if(cache.has(key))return cache.get(key);
  const task=fetch(asset('sites/'+key+'.bin')).then(async response=>{
    if(!response.ok)throw Error('Terrain '+response.status);
    const heights=new Int16Array(await response.arrayBuffer());
    if(heights.length!==512*512)throw Error('Invalid site grid');
    return heights;
  }).catch(error=>{cache.delete(key);throw error;});
  if(cache.size>=5)cache.delete(cache.keys().next().value);
  cache.set(key,task);
  return task;
}
export function inSite(g,y,x){
  return Math.max(Math.abs(g.lat-y),Math.abs(longitude(x-g.lon)))*g.ppd<255;
}
export function siteHeight(g,heights,y,x,base){
  const u=longitude(x-g.lon)*g.ppd,v=(g.lat-y)*g.ppd;
  const edge=255-Math.max(Math.abs(u),Math.abs(v));
  if(edge<=0)return base;
  const t=Math.min(1,edge/48);
  const value=sample(heights,u+255.5,v+255.5,512)*elevationSources[g.body].unit;
  return base+(value-base)*t*t*(3-2*t);
}
