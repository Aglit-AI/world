// Elinor Friend Playground, OpenFreeMap landuse 289418752.
// https://www.sfzoo.org/visit-the-zoo/rides-attractions/
// https://scientificartstudio.wordpress.com/2013/04/25/a-new-playground-for-san-francisco-zoo-design-phase/
// Estimated layout and dimensions. Keep the surrounding zoo paths open.
import {box as solid} from '../../../mechanics/climb/solids.js';
import * as T from 'three';

export function friendSite(site,frame,inside){
  const [x,z]=frame.position(37.734103,-122.50292);
  if(Math.hypot(site.x-x,site.z-z)>14||!inside(x,z,site.ring))return site;
  return {x,z,kind:'monument',type:'friendPlayground',draw:play};
}

function play({x,z},ground,{box,quad,tri,parent,addBench},store,offset){
  const bark='#804c31',wood='#b47849',rail='#4d3931',rim='#e2b379';
  const floor=(u,v)=>ground(x+u,z+v);
  function block(u,v,y,w,h,d,color,contact=false,yaw=0){
    box(x+u,y,z+v,w,h,d,yaw,color);
    if(store&&contact)store.add(solid(x+offset.x+u,z+offset.z+v,w/2,d/2,yaw,
      y+offset.y-h/2,y+offset.y+h/2,'thing'));
  }
  function pad(u,v,w,d,color,lift=.145){
    const point=(a,b)=>[x+a,floor(a,b)+lift,z+b];
    const at=(j,r)=>point(u+w*r*Math.cos(j*Math.PI/16),v+d*r*Math.sin(j*Math.PI/16));
    for(let j=0;j<32;j++){
      tri(point(u,v),at(j+1,.4),at(j,.4),color);
      for(const r of [.4,.7])quad(at(j,r),at(j+1,r),at(j+1,r+.3),at(j,r+.3),color);
    }
  }
  function stump(u,v,h,r){
    const y=floor(u,v);
    block(u,v,y+h/2,r*1.7,h,r*1.7,bark,true);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7;
      block(u+r*.85*Math.sin(a),v+r*.85*Math.cos(a),y+h*.48,r*.8,h*1.03,r*.46,i%2?wood:bark,false,a);
    }
    block(u,v,y+h,r*1.8,.1,r*1.8,rim);
    return y+h+.05;
  }
  function chute(u,v,top,dir,length,color){
    let y=top;
    for(let i=0;i<10;i++){
      const t=(i+1)/10,step=length/10,b=v+dir*t*length,a=b-dir*step;
      const end=top+(floor(u,b)+.22-top)*t*t*(3-2*t);
      quad([x+u-.53,y,z+a],[x+u-.53,end,z+b],[x+u+.53,end,z+b],[x+u+.53,y,z+a],color);
      for(const s of [-1,1])block(u+s*.53,(a+b)/2,(y+end)/2+.08,.1,.24+Math.abs(end-y),step+.02,'#508497');
      if(store)store.add(solid(x+offset.x+u,z+offset.z+(a+b)/2,.53,step/2,0,
        offset.y+Math.min(y,end)-.15,offset.y+(dir>0?y:end),'thing',{tilt:(end-y)*dir,thick:.15}));
      y=end;
    }
  }
  // Banyan, aerial roots and three raised landings.
  pad(0,0,8,7.4,'#c89a65');
  const base=floor(0,0);
  // Leave the through route at z=0 clear. A trunk in the centre
  // of a landing starts an automatic climb into the canopy.
  stump(0,2.7,5.25,1.05);
  block(0,1.35,base+4.95,.85,.62,3.4,bark);
  for(const s of [-1,1]){
    stump(5.95*s,0,4.55,.49);
    block(s*3,0,base+4.89,6.4,.54,.7,bark);
    for(let j=0;j<5;j++)block(s*(5.6+j*.2),.35,base+3.75,.095,1.74,.09,wood);
    for(const j of [-1,1])block(s*5.95,j*.66,base+3.6,.16,2.2,.22,bark);
  }
  for(const [u,h,dir] of [[-4,1.55,1],[0,2.45,-1],[4,2,1]]){
    const y=base+h;
    block(u,0,y-.11,2.7,.22,3,wood,true);
    for(const s of [-1,1]){
      for(const j of [-1.38,1.38])block(u+s*1.24,j,y+.44,.1,.93,.1,rail);
      // Open the rail where each bridge meets a deck.
      if(u*s<=0){
        for(const j of [-1,1])for(const h of [.43,.9])
          block(u+s*1.24,j*1.04,y+h,.1,.1,.76,h>.5?rim:rail);
        continue;
      }
      block(u+s*1.24,0,y+.9,.12,.12,2.9,rim);
      block(u+s*1.24,0,y+.43,.065,.065,2.9,rail);
    }
    chute(u,dir*1.5,y,dir,4.1,'#a6d4d4');
  }
  // Approach the low deck from the north, opposite its slide.
  for(let i=0;i<8;i++){
    const v=-4.5+i*.4,top=base+1.55-(7-i)*.18;
    block(-4,v,top-.09,1.36,.18,.41,wood,true);
    for(const s of [-1,1]){
      block(-4+s*.65,v,top+.7,.09,.16,.43,rim);
      if(i%3===0)block(-4+s*.65,v,top+.32,.09,.69,.09,rail);
    }
  }
  for(const s of [-1,1])for(let j=0;j<7;j++){
    const t=j/6,u=s*(1.4+1.2*t),y=base+2.45-(s<0?.9:.45)*t;
    block(u,0,y-.07,.21,.14,1.2,j%2?wood:rim,true);
    for(const side of [-1,1]){
      block(u,side*.61,y+.83,.23,.09,.085,rim);
      if(j%2===0)block(u,side*.61,y+.41,.065,.84,.065,rail);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    block(3.4*Math.cos(a),2.1*Math.sin(a),base+5.42+.32*Math.sin(3*a),3.3,.72,2.3,
      ['#526e3d','#668743','#789a4f'][i%3],false,-a);
  }
  block(0,0,base+6.03,4.6,.9,3.5,'#659253');
  // Polar zone. Two open passages between stepped blue ice faces.
  pad(6,-16,12,7.4,'#79afbf');
  for(const [u,v,h] of [[0,-16,2.35],[9,-17,2.5]]){
    const top=floor(u,v)+h;
    for(const a of [u,u+4.6]){
      const y=floor(a,v),rise=top-y;
      for(let j=0;j<3;j++)block(a,v,y+rise*(j+.5)/3,3-j*.47,rise/3,3.2-j*.48,
        ['#74bad0','#b2e1eb','#f1f9f4'][j],true);
      // Each grip follows its own tier, away from the chute.
      if(a!==u)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
        block(a+(k-1)*.52,v+1.64-j*.24,y+rise*(j+.3+.14*(k%2))/3,
          .24,.13,.16,['#d76c39','#455576','#e6ad44'][(j+k)%3]);
      }
    }
    // A single level deck over a 1.6 m clear passage. Shallow
    // sag in the ropes, continuous walking surface under the planks.
    const deck=u+2.3;
    block(deck,v,top-.12,2.6,.14,1.24,'#46596a',true);
    for(let j=0;j<13;j++){
      const a=deck+(j-6)*.2;
      block(a,v,top-.045,.19,.09,1.32,j%2?wood:rim);
      for(const s of [-1,1]){
        const height=.86+.17*((j-6)/6)**2;
        for(const f of [.48,1])block(a,v+s*.66,top+height*f,.216,.065,.065,rail);
        if(j%3===0)block(a,v+s*.66,top+height/2,.066,height,.066,rail);
      }
    }
    const steps=12,start=v-1.12-steps*.34,foot=floor(u,start)+.13;
    for(let i=0;i<steps;i++){
      const b=start+(i+.5)*.34,level=foot+(top-foot)*(i+1)/steps;
      block(u,b,level-.105,1.44,.21,.35,i%2?'#b2e1eb':'#d9f3fa',true);
      for(const s of [-1,1]){
        block(u+s*.71,b,level+.76,.09,.18,.36,'#43708a');
        if(i%3===0||i===steps-1)block(u+s*.71,b,level+.35,.075,.78,.075,'#43708a');
      }
    }
    chute(u,v+1.1,top,1,3.65,'#e0f3fa');
  }
  // River area, sand, low redwood balance trail and toddler swings.
  pad(-1,15,10,5.5,'#659eac');
  pad(-4,15,4,3.1,'#e5c287',.168);
  for(let i=0;i<7;i++)stump(i-4,12.5+Math.sin(i),.26+.11*(i%4),.38);
  for(const u of [3,7])stump(u,16,2.25,.17);
  block(5,16,floor(5,16)+2.28,4.5,.2,.24,wood);
  for(const u of [4,6]){
    const y=floor(u,16);
    for(const s of [-1,1])block(u+s*.32,16,y+1.4,.042,1.7,.042,rail);
    block(u,16,y+.55,.74,.17,.46,'#ae5530');
    block(u,16.2,y+.72,.74,.29,.09,'#ca7048');
  }
  for(const [u,v] of [[-6,19],[6,-22]]){
    const y=floor(u,v);
    block(u,v,y+.47,2.4,.12,.54,wood,true);
    for(const s of [-1,1])block(u+s*.93,v,y+.22,.14,.5,.43,rail);
    const seat=new T.Matrix4().makeRotationY(v>0?Math.PI:0)
      .scale(new T.Vector3(2.4/2.78,.53/.52,1)).setPosition(x+u,y,z+v);
    addBench(parent,seat,offset,{inside:true});
  }
}
