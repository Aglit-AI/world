// Westfield Valley Fair, Forest Avenue through the first Level 1 junction.
// © OpenStreetMap contributors, ODbL. Way 24221344 and OpenFreeMap
// 14/2642/6358. https://www.westfield.com/en/united-states/valleyfair/maps
// Positions follow the directory. Widths and the draft cutoffs are estimates.
import {directories} from './mallDirectories.js';

import {valleyExtent,portalWidth} from './valleyExtent.js';

export const ceilingHeight=8.6;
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
  const north=([x,z])=>[x,z-3.5],south=([x,z])=>[x,z+3.5];
  const cross=[inner(bendW,-half),bendW,west,east,turn,fork,bendE,inner(bendE,half)];
  const cut=[edge(-half),...cross.slice(0,3).map(north),south(west),south(bendW),
    south([cx,cz]),south(bendE),south(fork),south(turn),south(east),...cross.slice(3).map(north),edge(half)];
  // Retain the original solid perimeter except for the narrow T. A lifted
  // cap over this same polygon preserves the upper floors and roof.
  // Westfield B1-L1 location 14906. The OSM pin is south of the
  // west passage. Estimate its frontage and depth from that position.
  const h0=cut[5],h1=cut[6],run=h1[0]-h0[0],slope=(h1[1]-h0[1])/run;
  const centre=frame.position(37.3260299,-121.9450703)[0];
  const point=(a,d)=>[centre+a,h0[1]+(centre+a-h0[0])*slope+d];
  if(centre-h0[0]<6||h1[0]-centre<6)return;
  const boutique=[point(-1.4,0),point(-1.4,.55),point(-4.8,.55),point(-4.8,9),
    point(4.8,9),point(4.8,.55),point(1.4,.55),point(1.4,0)];
  const shell=cut.slice();
  shell.splice(6,0,...boutique);
  // South of the west arm. Shop pins constrain the ordering, not the
  // partitions. Westfield B1-L1 14792, B1-L2 14481, 14480 and 14536.
  const [ox,oz]=cut[4],len=spanWest(cut[4],cut[5]);
  function spanWest(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}
  const dx=(cut[5][0]-ox)/len,dz=(cut[5][1]-oz)/len;
  function spot(a,r){return [ox+a*dx-r*dz,oz+a*dz+r*dx]}
  const arcade={ox,oz,dx,dz,spot,deck:5.04,
    flights:[[3,15,18],[56,44,41]],
    bays:[
      [[2,21,'Cartier'],[21,30,'Lounge'],[30,37,'Restrooms']],
      [[2,9,'Matcha Cafe Maiko'],[9,22,'POP MART'],[22,37,'Hollister Co.']]
    ]};
  shell.splice(5,0,spot(2,0),spot(2,10),spot(37,10),spot(37,0));
  // Garage 58770, L2. Clip to the east of the lower Burberry return.
  // https://www.westfield.com/en/united-states/valleyfair/maps
  const lo=54.6,hi=62,depth=9.2;
  const along=([x,z])=>(x-ox)*dx+(z-oz)*dz;
  const from=along(boutique[7]),to=along(h1);
  if(from+3.5>lo||to<=hi||along(boutique[4])>=lo)return;
  const front=[lo,hi].map(a=>boutique[7].map((v,i)=>v+(h1[i]-v)*(a-from)/(to-from)));
  arcade.garage={lo,hi,depth,mid:(lo+hi)/2,half:1.45,front};
  shell.splice(18,0,front[0],spot(lo,depth),spot(hi,depth),front[1]);
  // Westfield 7659, location 14533 (Level 2). OSM tenant point
  // 37.3260021,-121.9447564. Lease edges and shop fit-out estimated.
  // https://www.westfield.com/en/united-states/valleyfair/retailers/journeys/7659
  const westJ=72,eastJ=81,rear=10.6;
  const edgeA=along(cut[7]),edgeB=along(cut[8]);
  if(edgeA>=westJ||edgeB<=eastJ)return;
  const jambs=[westJ,eastJ].map(t=>cut[7].map((v,i)=>
    v+(cut[8][i]-v)*(t-edgeA)/(edgeB-edgeA)));
  const cap=[jambs[0],spot(westJ,rear),spot(eastJ,rear),jambs[1]];
  arcade.journeys={westJ,eastJ,rear,cap,door:3.05,mid:(westJ+eastJ)/2,gap:1.6};
  shell.splice(24,0,...cap);
  // Unit B-575 in the 2025 lease schedule. Use its suite number only.
  // The OSM accessory shop point is historical. No current operator
  // established. Fit the inferred lease between the two existing cuts.
  const startA=63.25,endA=69.65,depthA=9.9;
  if(startA<=to||endA>=edgeA)return;
  const returns=[startA,endA].map(t=>h1.map((v,i)=>
    v+(cut[7][i]-v)*(t-to)/(edgeA-to)));
  const unitCut=[returns[0],spot(startA,depthA),spot(endA,depthA),returns[1]];
  arcade.unit={startA,endA,depthA,unitCut,centerA:(startA+endA)/2,sillA:2.85,
    opening:2.6,link:1.83};
  shell.splice(23,0,...unitCut);
  // Ruby Thai, Westfield 45243 / 14703, Level 2. OSM point
  // 37.3261561,-121.9448082. Preserve the original lower passage bend.
  // https://www.westfield.com/en/united-states/valleyfair/restaurants/ruby-thai/45243
  const startR=65.6,endR=74.8,backR=-13.6;
  function intersect(p,q,a){
    const f=(a-along(p))/(along(q)-along(p));
    if(f<=0||f>=1)return;
    return p.map((v,k)=>v+f*(q[k]-v));
  }
  const rightR=intersect(cut[13],cut[14],endR);
  const leftR=intersect(cut[14],cut[15],startR);
  if(!rightR||!leftR||shell[38]!==cut[14])return;
  const lid=[rightR,spot(endR,backR),spot(startR,backR),leftR];
  arcade.ruby={startR,endR,backR,lid,lower:[rightR,cut[14],leftR],
    axis:(startR+endR)/2,sill:-6.35,halfGap:2.05,join:-3.35};
  shell.splice(38,1,...lid);
  const outer=ring.slice();
  outer.splice(i+1,0,...shell);
  const roof=shell.slice().reverse();
  let area=0;
  roof.forEach(([x,z],k)=>{
    const [u,v]=roof[(k+1)%roof.length];
    area+=(x-a)*(v-b)-(u-a)*(z-b);
  });
  return {west,bendW,bendE,fork,turn,east,maxZ:Math.max(fork[1]+3.5,boutique[4][1],cap[2][1]),arcade,boutique,cut,outer,roof,area:area/2,first:i+1,anchor:{x,z},junction:[cx,cz],half,width:portalWidth,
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
  const length=distance(door),center=length-1,end=center-3.5;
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
  const shop=hall.boutique;
  const [start,finish]=[shop[0],shop[7]].map(q=>w*(junction[0]-q[0])/(junction[0]-bendW[0]));
  const mid=(start+finish)/2,back=end+7;
  margin((left+37+start)/2,back,start-left-37,1.4);
  margin((right+finish)/2,back,right-finish,1.4);
  for(const sign of [-1,1])margin(mid+sign*4.8,back+4.8,.66,8.45);
  margin(mid,back+9,9.6,.66);
  for(const x of [left,right])margin(x,center,1.4,7);
  // East wall fractions from the north sill. Keep the guide inside the public hall.
  const frontage={stop:.16,span:.20,depth:.36};
  const stop=-1+frontage.stop*(end+1),join=2*stop+1;
  margin(half-frontage.depth/2,stop,frontage.depth+.65,frontage.span*(end+1)+.6);
  const rooms=[
    {x:-half,z:join,w:2*half,d:end-join,name:'North hall',kind:'hall'},
    {x:-half,z:end,w:2*half,d:7,name:'North atrium',kind:'hall'},
    {x:left,z:end,w:-half-left,d:7,name:'West passage',kind:'hall'},
    {x:half,z:end,w:split-half,d:7,name:'East passage',kind:'hall'},
    {x:split,z:end,w:right-split,d:7,name:'East bend',kind:'hall'},
    {x:-half,z:-1,w:2*half,d:join+1,name:'Prada window',kind:'hall'},
    {x:mid-4.8,z:back,w:9.6,d:9,name:'Burberry',kind:'hall'}];
  // map-ref: valley-forest-l1
  // Westfield Valley Fair, undated Level 1 (B1-L1), store 50984, checked 2026-12-27.
  // https://www.westfield.com/en/united-states/valleyfair/maps
  // OSM 0, metres, north up. Sill to T straightened. East display span estimated
  // from Forest Avenue photo and earlier interior review. Burberry threshold and room dimensions estimated.
  const plans=[{building:'valley',revision:11,id:'1',y:0,
    source:'https://www.westfield.com/en/united-states/valleyfair/maps',
    floorLabel:'Level 1 · Forest Avenue',furniture:[],rooms,
    windows:[-1,1].map(s=>({x:s*(half-side),width:2*side})),
    doors:[[0,-1,hall.width,0],[0,join,2*half,0],[0,end,2*half,0],[-half,center,0,7],[half,center,0,7],[split,center,0,7],[mid,back,finish-start,0]],
    features:[{id:'valley-north',kind:'exit',x:0,z:-1,name:'Forest Avenue',outdoors:true,to:[]}]}];
  const {ox,oz,dx,dz,bays,flights,deck}=hall.arcade;
  const upper={building:'valley',revision:11,id:'2',y:deck,source:plans[0].source,
    floorLabel:'Level 2 · West gallery',furniture:[],windows:[],doors:[],features:[],
    rooms:[{x:left+2,z:back-3.35,w:60,d:3.35,name:'West gallery',kind:'hall'}]};
  plans.push(upper);
  const upstairs=[];
  for(const [level,plan] of plans.entries()){
    const walls=level?upstairs:obstacles;
    const bar=(a,r,b,d)=>walls.push([left+a,plan.y,back+r,b,3.3,d]);
    for(const [a,b,name] of bays[level]){
      const m=(a+b)/2;
      plan.rooms.push({x:left+a,z:back,w:b-a,d:10,name,kind:name==='Restrooms'?'restroom':'hall'});
      plan.features.push({id:'valley-room-'+level+'-'+a,kind:name==='Restrooms'?'restroom':'service',
        x:left+m,z:back+.7,name,to:[]});
      plan.doors.push([left+m,back,2.8,0]);
      bar(a,5,.2,10);bar(m,10,b-a,.3);
      for(const s of [-1,1])bar(m+s*((b-a)/4+.7),0,(b-a)/2-1.4,.24);
      if(name==='Lounge')for(const s of [-1,1])bar(m+s*2.4,5,1,4);
      else if(name==='Restrooms')bar(m,5,3,.2);
      else for(const s of [-1,1])bar(m+s*(b-a)*.26,5,1,2.4);
    }
    bar(37,5,.2,10);
    for(const [toe,head,far] of flights){
      const m=(head+far)/2,ref=toe===3?'west':'east';
      plan.features.push({id:'valley-'+ref+'-'+plan.id,kind:'stairs',connectionId:'valley-flight-'+toe,x:left+(level?m:toe),
        z:back-4.95,name:(ref==='west'?'West':'East')+' stairs',to:[level?'1':'2']});
      plan.rooms.push({id:'valley-flight-'+toe,x:left+Math.min(toe,far),z:back-6.18,w:15,d:2.46,
        name:ref==='west'?'West stairs':'East stairs',kind:'stairs'});
      if(level)plan.doors.push([left+m,back-3.35,3,0]);
      else for(const r of [-6.14,-3.76])bar((head+toe)/2,r,12,.09);
    }
  }
  const {lo,hi,mid:shopX,depth,half:opening}=hall.arcade.garage;
  upper.rooms.push({x:left+lo,z:back,w:hi-lo,d:depth,name:'Garage',kind:'hall'});
  upper.doors.push([left+shopX,back,opening*2,0]);
  upper.features.push({id:'valley-garage',kind:'service',name:'Garage',x:left+shopX,z:back+.65,to:[]});
  const fixture=(a,r,w,d)=>upstairs.push([left+a,deck,back+r,w,3.3,d]);
  fixture(shopX,depth,hi-lo,.14);
  fixture(shopX,4.04,1.34,2.24);
  fixture(shopX,depth-1.03,2.78,.83);
  fixture((37+lo)/2,-.32,lo-37,.09);
  for(const s of [-1,1]){
    const wing=(hi-lo)/2-opening;
    fixture(shopX+s*(opening+wing/2),0,wing,.14);
    fixture(shopX+s*(hi-lo)/2,depth/2,.12,depth);
    fixture(shopX+s*2.54,.84,1.48,.76);
    fixture(shopX+s*3.16,4.65,.75,4.8);
  }
  const {westJ,eastJ,rear,door:sill,mid:j,gap}=hall.arcade.journeys;
  const wing=(eastJ-westJ)/2-gap;
  upper.rooms.push(
    {x:left+hi,z:back-3.35,w:eastJ-hi,d:2.9,name:'East gallery',kind:'hall'},
    {x:left+westJ,z:back-.45,w:eastJ-westJ,d:sill+.45,name:'East gallery',kind:'hall'},
    {x:left+westJ,z:back+sill,w:eastJ-westJ,d:rear-sill,name:'Journeys',kind:'hall'});
  upper.doors.push([left+hi,back-1.9,0,2.9],[left+j,back-.45,eastJ-westJ,0],[left+j,back+sill,2*gap,0]);
  upper.features.push({id:'valley-journeys',kind:'service',name:'Journeys',x:left+j,z:back+sill+.55,to:[]});
  const {startA,endA,centerA,sillA,depthA,opening:clearA,link}=hall.arcade.unit;
  const wingA=(endA-startA-clearA)/2;
  upper.rooms.push(
    {x:left+startA,z:back-.45,w:endA-startA,d:sillA+.45,name:'East gallery',kind:'hall'},
    {x:left+endA,z:back-.45,w:westJ-endA,d:link+.45,name:'East gallery',kind:'hall'},
    {x:left+startA,z:back+sillA,w:endA-startA,d:depthA-sillA,name:'B-575',kind:'hall'});
  upper.doors.push([left+centerA,back-.45,endA-startA,0],
    [left+centerA,back+sillA,clearA,0],
    [left+endA,back+.69,0,link+.45],[left+westJ,back+.69,0,link+.45],
    [left+(endA+westJ)/2,back-.45,westJ-endA,0]);
  upper.features.push({id:'valley-b575',kind:'service',name:'B-575',x:left+centerA,z:back+sillA+.6,to:[]});
  fixture((hi+startA)/2,-.45,startA-hi,.1);
  fixture((endA+westJ)/2,link,westJ-endA,.1);
  fixture(startA,(depthA-.45)/2,.12,depthA+.45);
  fixture(endA,(depthA+link)/2,.12,depthA-link);
  fixture(centerA,depthA,endA-startA,.1);
  fixture(centerA,6.08,1.02,1.66);
  fixture(centerA,8.88,2.78,.82);
  for(const s of [-1,1]){
    fixture(centerA+s*(clearA+wingA)/2,sillA,wingA,.14);
    fixture(centerA+s*2.85,6.47,.56,4.76);
    fixture(centerA+s*2.19,3.52,1.1,.62);
  }
  const {startR,endR,backR,axis,sill:line,halfGap,join:seam}=hall.arcade.ruby;
  const spanR=endR-startR;
  upper.rooms.push({x:left+startR,z:back+line,w:spanR,d:seam-line,name:'East gallery',kind:'hall'},
    {x:left+startR,z:back+backR,w:spanR,d:line-backR,name:'Ruby Thai',kind:'hall'});
  upper.doors.push([left+axis,back+seam,spanR,0],[left+axis,back+line,2*halfGap,0]);
  upper.features.push({id:'valley-ruby-thai',name:'Ruby Thai',kind:'service',x:left+axis,z:back-9.45,to:[]});
  fixture((hi+startR)/2,seam,startR-hi,.1);
  fixture((endR+eastJ)/2,seam,eastJ-endR,.1);
  fixture(axis,backR,spanR,.12);
  fixture(axis,-10.63,5.94,.98);
  fixture(axis,-13.09,7.7,.83);
  fixture(axis-3.6,-5.02,.76,2.18);
  for(const s of [-1,1]){
    fixture(axis+s*spanR/2,(backR+seam)/2,.12,seam-backR);
    const width=spanR/2-halfGap;
    fixture(axis+s*(halfGap+width/2),line,width,.12);
  }
  fixture(eastJ,(rear-3.35)/2,.12,rear+3.35);
  fixture(westJ,(rear+link)/2,.12,rear-link);
  fixture(j,rear,eastJ-westJ,.12);
  fixture(j,6.12,1.36,2.04);
  fixture(j,9.48,2.78,.82);
  for(const s of [-1,1]){
    fixture(j+s*(gap+wing/2),sill,wing,.16);
    fixture(j+s*3,4,.98,.68);
    fixture(j+s*4.04,7.42,.78,5.2);
  }
  function galleryAt(X,Z,feet){
    const a=(X-ox)*dx+(Z-oz)*dz,r=(Z-oz)*dx-(X-ox)*dz;
    if(a<1.99||a>eastJ+.01||r<backR-.01||r>rear+.01)return;
    const level=feet>deck-.55?1:0;
    let room;
    if(level&&a>=startR&&a<=endR&&r>=backR&&r<=seam)room=r<=line?'Ruby Thai':'East gallery';
    else if(level&&a>=startA&&a<=endA&&r>=sillA&&r<=depthA)room='B-575';
    else if(level&&r>=-.45&&((a>=startA&&a<=endA&&r<sillA)||(a>=endA&&a<=westJ&&r<=link)))room='East gallery';
    else if(level&&a>=westJ&&a<=eastJ&&r>=sill&&r<=rear)room='Journeys';
    else if(level&&a>=hi&&a<=eastJ&&r>=-3.35&&(r<=-.45||a>=westJ&&r<sill))room='East gallery';
    else if(level&&r>=0&&r<=depth&&a>=lo&&a<=hi)room='Garage';
    else if(r>=0&&r<=10&&a<=37)room=bays[level].find(([lo,hi])=>a>=lo&&a<=hi)?.[2];
    else if(level&&a<=hi&&r>=-3.35&&r<=0)room='West gallery';
    if(!room&&r< -3.32){
      for(const [toe,head,far] of flights){
        const part=(a-toe)/(head-toe);
        if(part<-.0001||part>1.2501||r< -6.18||part<1&&r> -3.72)continue;
        if(Math.abs(feet-Math.min(1,part)*deck)<.64)
          room=toe===3?'West stairs':'East stairs';
      }
    }
    if(!room)return;
    return {name:site.name,plans,id:plans[level].id,x:left+a,z:back+r,room,
      planAngle:0,obstacles:level?upstairs:obstacles,orientation:plans[level].floorLabel};
  }
  const model=[...hall.cut,junction,...shop];
  const drawing=[[-half,-1],[-half,end],[w,end],[left,end],[left,end+7],[w,end+7],[0,end+7],
    [e,end+7],[split,end+7],[t,end+7],[right,end+7],[right,end],[t,end],[split,end],
    [e,end],[half,end],[half,-1],[0,center],
    [start,back],[start,back+.55],[mid-4.8,back+.55],[mid-4.8,back+9],
    [mid+4.8,back+9],[mid+4.8,back+.55],[finish,back+.55],[finish,back]];
  const cells=[[18,19,24],[18,24,25],[20,21,22],[20,22,23],[0,1,15],[0,15,16],[2,3,4],[2,4,5],
    [17,1,2],[17,2,5],[17,5,6],[17,6,7],[17,7,14],[17,14,15],[17,15,1]];
  // Pair each lower edge with the corresponding upper edge on the return.
  for(let i=7;i<10;i++)cells.push([i,i+1,20-i],[i,20-i,21-i]);
  function mapAt(X,Z,feet){
    if(feet< -1.5||feet>ceilingHeight||X<west[0]-.05||X>east[0]+.05||
       Z<door[1]-.05||Z>hall.maxZ+.05)return;
    const gallery=galleryAt(X,Z,feet);
    if(gallery)return gallery;
    for(const [i,j,k] of cells){
      const [a,b]=model[i],[c,d]=model[j],[e,f]=model[k];
      const det=(c-a)*(f-b)-(d-b)*(e-a);
      const u=((X-a)*(f-b)-(Z-b)*(e-a))/det;
      const v=((c-a)*(Z-b)-(d-b)*(X-a))/det;
      if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue;
      const pos=n=>(1-u-v)*drawing[i][n]+u*drawing[j][n]+v*drawing[k][n];
      const x=pos(0),z=pos(1);
      return {name:site.name,plans,id:'1',x,z,planAngle:0,obstacles,
        room:rooms[i>=18?6:z<join?5:z<end?0:x< -half?2:x>split?4:x>half?3:1].name,
        orientation:'Level 1 schematic · Forest Avenue exit at top · Both passages end in the draft'};
    }
  }
  return {door:{x:door[0],z:door[1]},mapAt,frontage};
}
