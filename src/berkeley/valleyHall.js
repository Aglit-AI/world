// Westfield Valley Fair, Forest Avenue through the first Level 1 junction.
// © OpenStreetMap contributors, ODbL. Way 24221344 and OpenFreeMap
// 14/2642/6358. https://www.westfield.com/en/united-states/valleyfair/maps
// Positions follow the directory. Widths and the draft cutoffs are estimates.
import {directories} from './mallDirectories.js';

import {valleyExtent,portalWidth} from './valleyExtent.js';

export const ceilingHeight=5.4;
const site=directories.find(d=>d.id==='valley');
export function valleyHall(frame,ring){
  const extent=valleyExtent(site);
  if(!extent)return;
  const [x,z]=frame.position(...extent.entry),[cx,cz]=frame.position(...extent.junction);
  // Only cut the matched unbroken north edge. Reject a changed tile or
  // reversed ring instead of moving the portal to a neighboring storefront.
  const i=ring.findIndex(([a,b],n)=>{
    const [u,v]=ring[(n+1)%ring.length];
    return Math.hypot(a-x+9.38,b-z-.12)<.55&&Math.hypot(u-x-2.49,v-z-.12)<.32;
  });
  if(i<0||Math.hypot(cx-x+2.735,cz-z-31.46)>.3)return;
  const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const edge=d=>[x+d,b+(v-b)*(x+d-a)/(u-a)];
  const [tx,tz]=frame.position(...extent.threshold);
  if(Math.hypot(tx-x,tz-edge(0)[1])>.04)return;
  const west=frame.position(...extent.west),east=frame.position(...extent.east);
  const bendW=frame.position(...extent.bendW),bendE=frame.position(...extent.bendE);
  const fork=frame.position(...extent.fork),turn=frame.position(...extent.turn);
  const half=2.05;
  function inner([u,v],dx){return [cx+dx,cz+(v-cz)*dx/(u-cx)]}
  const north=([x,z])=>[x,z-2],south=([x,z])=>[x,z+2];
  const cross=[inner(bendW,-half),bendW,west,east,turn,fork,bendE,inner(bendE,half)];
  const cut=[edge(-half),...cross.slice(0,3).map(north),south(west),south(bendW),
    south([cx,cz]),south(bendE),south(fork),south(turn),south(east),...cross.slice(3).map(north),edge(half)];
  // Retain the original solid perimeter except for the narrow T. A lifted
  // cap over this same polygon preserves the upper floors and roof.
  const outer=ring.slice();
  outer.splice(i+1,0,...cut);
  const roof=cut.slice().reverse();
  let area=0;
  roof.forEach(([x,z],k)=>{
    const [u,v]=roof[(k+1)%roof.length];
    area+=(x-a)*(v-b)-(u-a)*(z-b);
  });
  return {west,bendW,bendE,fork,turn,east,maxZ:fork[1]+2,outer,roof,area:area/2,first:i+1,anchor:{x,z},junction:[cx,cz],half,width:portalWidth,
    door:edge(0),approach:frame.position(...extent.arrival)};
}

// The shared indoor renderer uses rectangular rooms. Transfer positions
// from the same triangles as the floor so the player stays in the schematic
// through the skewed junction. Preserve the real coordinates for movement.
export function valleyStudy(hall){
  const {half,door,junction,west,bendW,bendE,fork,turn,east}=hall;
  const distance=([x,z])=>Math.hypot(x-junction[0],z-junction[1]);
  const span=([a,b],[x,z])=>Math.hypot(x-a,z-b);
  const w=-distance(bendW),e=distance(bendE);
  const split=e+span(fork,bendE),t=split+span(turn,fork);
  const left=w-span(west,bendW),right=t+span(east,turn),side=(half-hall.width/2)/2;
  // The shared renderer places the entrance glazing on z = -1.
  const length=distance(door),center=length-1,end=center-2;
  // Guide-only clearance around the shell and fixed glass. The shared
  // 40 cm grid shortcuts one cell when it turns. Keep those shortcuts
  // away from inside corners without narrowing the playable geometry.
  const obstacles=[];
  function margin(x,z,w,d){obstacles.push([x,0,z,w,ceilingHeight,d])}
  for(const s of [-1,1]){
    margin(s*half,(end-1)/2,1.4,end+1);
    margin(s*(half-side),-1,2*side,1.2);
  }
  margin((left-half)/2,end,-half-left,1.4);
  margin((right+half)/2,end,right-half,1.4);
  margin((left+right)/2,end+4,right-left,1.4);
  for(const x of [left,right])margin(x,center,1.4,4);
  // East wall fractions from the north sill. Keep the guide inside the public hall.
  const frontage={stop:.16,span:.20,depth:.36};
  const stop=-1+frontage.stop*(end+1),join=2*stop+1;
  margin(half-frontage.depth/2,stop,frontage.depth+.65,frontage.span*(end+1)+.6);
  const rooms=[
    {x:-half,z:join,w:2*half,d:end-join,name:'North hall',kind:'hall'},
    {x:-half,z:end,w:2*half,d:4,name:'Junction',kind:'hall'},
    {x:left,z:end,w:-half-left,d:4,name:'West passage',kind:'hall'},
    {x:half,z:end,w:split-half,d:4,name:'East passage',kind:'hall'},
    {x:split,z:end,w:right-split,d:4,name:'East bend',kind:'hall'},
    {x:-half,z:-1,w:2*half,d:join+1,name:'Prada window',kind:'hall'}];
  // map-ref: valley-forest-l1
  // Westfield Valley Fair, undated Level 1 (B1-L1), store 50984, checked 2026-12-27.
  // https://www.westfield.com/en/united-states/valleyfair/maps
  // OSM 0, metres, north up. Sill to T straightened. East display span estimated
  // from Forest Avenue photo and earlier interior review. No retail door implied.
  const plans=[{building:'valley',revision:5,id:'1',y:0,
    source:'https://www.westfield.com/en/united-states/valleyfair/maps',
    floorLabel:'Level 1 · Forest Avenue',furniture:[],rooms,
    windows:[-1,1].map(s=>({x:s*(half-side),width:2*side})),
    doors:[[0,-1,hall.width,0],[0,join,2*half,0],[0,end,2*half,0],[-half,center,0,4],[half,center,0,4],[split,center,0,4]],
    features:[{id:'valley-north',kind:'exit',x:0,z:-1,name:'Forest Avenue',outdoors:true,to:[]}]}];
  const model=[...hall.roof.slice().reverse(),junction];
  const drawing=[[-half,-1],[-half,end],[w,end],[left,end],[left,end+4],[w,end+4],[0,end+4],
    [e,end+4],[split,end+4],[t,end+4],[right,end+4],[right,end],[t,end],[split,end],
    [e,end],[half,end],[half,-1],[0,center]];
  const cells=[[0,1,15],[0,15,16],[2,3,4],[2,4,5],
    [17,1,2],[17,2,5],[17,5,6],[17,6,7],[17,7,14],[17,14,15],[17,15,1]];
  // Pair each lower edge with the corresponding upper edge on the return.
  for(let i=7;i<10;i++)cells.push([i,i+1,20-i],[i,20-i,21-i]);
  function mapAt(X,Z,feet){
    if(feet< -1.5||feet>ceilingHeight||X<west[0]-.05||X>east[0]+.05||
       Z<door[1]-.05||Z>hall.maxZ+.05)return;
    for(const [i,j,k] of cells){
      const [a,b]=model[i],[c,d]=model[j],[e,f]=model[k];
      const det=(c-a)*(f-b)-(d-b)*(e-a);
      const u=((X-a)*(f-b)-(Z-b)*(e-a))/det;
      const v=((c-a)*(Z-b)-(d-b)*(X-a))/det;
      if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue;
      const pos=n=>(1-u-v)*drawing[i][n]+u*drawing[j][n]+v*drawing[k][n];
      const x=pos(0),z=pos(1);
      return {name:site.name,plans,id:'1',x,z,planAngle:0,obstacles,
        room:rooms[z<join?5:z<end?0:x< -half?2:x>split?4:x>half?3:1].name,
        orientation:'Level 1 schematic · Forest Avenue exit at top · Both passages end in the draft'};
    }
  }
  return {door:{x:door[0],z:door[1]},mapAt,frontage};
}
