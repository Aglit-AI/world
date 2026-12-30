import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';

// OpenFreeMap / OpenStreetMap POIs at Gilman Street, December 2026.
// Individual fixtures, finishes and orientation are approximations.
const stops=[
  [37.87751256,-122.30955720,'picnic'],
  [37.87751256,-122.30967522,'water'],
  // Move 3.4 m south of the pin to clear the rendered service lane.
  [37.8773338,-122.30966985,'rack']
];
export function gilmanShore(frame,key,k,sites){
  for(const [lat,lon,type] of stops){
    const [x,z]=frame.position(lat,lon);
    if(key(x,z)===k)sites.push({kind:'monument',x,z,type,draw:fixture});
  }
}

function fixture({x,z,type},ground,{box,parent,addBench},store,offset){
  const y=ground(x,z),steel='#425762',wood='#af7243',rim='#b2babb';
  const part=(u,v,h,w,d,t,color)=>box(x+u,y+h,z+v,w,t,d,0,color);
  function contact(u,v,w,d,top){
    if(store)store.add(solid(offset.x+x+u,offset.z+z+v,w/2,d/2,0,offset.y+y-.18,offset.y+y+top,'thing'));
  }
  if(type==='picnic'){
    for(let j=-2;j<=2;j++)part(0,j*.175,.775,2.4,.166,.09,j%2?wood:'#be8655');
    contact(0,0,2.4,.87,.82);
    for(const s of [-1,1]){
      part(.82*s,0,.395,.12,.12,.83,steel);
      part(.82*s,0,.37,.12,2.05,.09,steel);
      for(const j of [-1,1]){
        part(.82*s,j*.86,.12,.105,.105,.49,steel);
        part(0,s*.87+j*.097,.455,2.4,.184,.09,wood);
      }
      contact(0,s*.87,2.4,.38,.5);
      const seat=new T.Matrix4().makeRotationY(s>0?Math.PI:0)
        .scale(new T.Vector3(2.4/2.78,.5/.52,1)).setPosition(x,y,z+s*.87);
      // Return to the approach, clear of the tabletop.
      addBench(parent,seat,offset,{inside:true});
    }
  }else if(type==='water'){
    part(0,0,.44,.31,.31,1.09,'#256258');
    part(0,0,.05,.5,.5,.1,steel);
    for(const s of [-1,1]){
      const h=s>0?.78:.99;
      part(.29*s,0,h-.085,.54,.41,.15,steel);
      part(.33*s,0,h,.47,.43,.05,rim);
      part(.33*s,0,h+.028,.34,.31,.012,'#526475');
      part(.46*s,0,h+.07,.06,.085,.11,rim);
    }
    contact(0,0,1.12,.43,1.04);
  }else{
    for(const j of [-1,0,1]){
      for(const s of [-1,1])part(j*.86,s*.39,.35,.065,.065,.99,steel);
      part(j*.86,0,.84,.07,.84,.07,steel);
      contact(j*.86,0,.07,.84,.875);
    }
  }
}

export {fixture as parkFixture};
