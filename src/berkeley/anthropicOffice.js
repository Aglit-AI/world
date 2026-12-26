// Foundry Square IV, 500 Howard Street. Original exterior on the streamed
// OpenStreetMap outline. Public references for height, occupancy and glazing:
// https://www.openstreetmap.org/way/113505811
// https://www.costar.com/article/390354131/how-anthropic-is-growing-its-office-empire-in-downtown-san-francisco
// https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250
// https://www.theeastcut.org/open-space/
import {pierpointSpans} from './pierpointSpans.js';
import {gatehouse} from './gatehouse.js';
import {round,box as solid} from '../climb/solids.js';
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

// Mission Bay, Pierpoint Lane. Placement uses the named OpenStreetMap POI
// in the office tile. Original low-poly study of the three coiled supports,
// folded steel and colorful lining, based on the artists' photos and dimensions.
// https://futureforms.squarespace.com/orbital
function pierpoint(data,frame,key){
  const [a,c]=frame.position(37.7698200,-122.3878670);
  const poi=data.names.find(([n,x,z])=>n==='Orbital'&&Math.hypot(x-a,z-c)<6);
  if(!poi)return;
  const [,x,z]=poi,k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  const ring=Array.from({length:20},(_,i)=>[x+4.1*Math.cos(i*Math.PI/10),z+4.1*Math.sin(i*Math.PI/10)]);
  data.cells.get(k).sites.push({kind:'monument',x,z,ring,draw:orbital});
  poi[3]=true;
  for(const cell of data.cells.values()){
    if(cell.trees.length)cell.trees=cell.trees.filter(([u,v,source])=>source==='mapped'||Math.hypot(u-x,v-z)>4.2);
  }
}
function orbital({x,z,ring},ground,{tri},store,offset){
  const floor=ground(x,z);
  if(!Number.isFinite(floor))return;
  const steel=['#eaf4fc','#869eae','#cee1e6','#567787','#b2bfbe','#fbf5e5'];
  const lining=['#ed643c','#ffbc3e','#ef4660','#ed8d30','#ffce62'];
  const pave=([a,c])=>[a,ground(a,c)+.085,c];
  const center=pave([x,z]);
  ring.forEach((v,i)=>tri(center,pave(ring[(i+1)%ring.length]),pave(v),'#ded9ca'));
  // Height, radius of spine, tangential sweep, radial depth, twist.
  const profile=[[0,2.57,.18,.45,0],[1.4,2.68,.22,.53,.08],[2.8,2.77,.34,.65,.19],
    [3.9,2.77,.61,.77,.38],[5.1,2.64,.88,.91,.61],[6.2,2.38,1.04,1.08,.87],
    [7.3,2.09,1.05,1.22,1.18],[8.4,1.89,1.05,1.18,1.48],
    [9.35,1.82,1.04,1.03,1.7],[10.15,1.9,.97,.68,1.92]];
  for(let leg=0;leg<3;leg++){
    const phase=leg*Math.PI*2/3+.4;
    const a=x+2.57*Math.cos(phase),c=z+2.57*Math.sin(phase),foot=ground(a,c);
    if(store)store.add(round(offset.x+a,offset.z+c,.54,offset.y+foot-.1,offset.y+foot+3,'thing'));
    const rows=profile.map(([h,r,s,d,t],j)=>Array.from({length:12},(_,k)=>{
      const q=k*Math.PI/6,theta=phase+t+s*Math.sin(q);
      const radius=r+d*Math.cos(q)+(j&&j<9&&((j+k)%2) ? .09 : 0);
      const u=x+radius*Math.cos(theta),v=z+radius*Math.sin(theta);
      return [u,j?floor+h+(j===9?-.48*(1-Math.cos(q)):.095*Math.sin(q*3)):ground(u,v)-.05,v];
    }));
    for(let j=1;j<rows.length;j++)for(let k=0;k<12;k++){
      const n=(k+1)%12,lo=rows[j-1],hi=rows[j],palette=k>=3&&k<9?lining:steel;
      const shade=(j*7+k*5+leg)%palette.length;
      tri(lo[k],hi[k],hi[n],palette[shade]);
      tri(lo[k],hi[n],lo[n],palette[(shade+2)%palette.length]);
    }
    const top=rows.at(-1);
    for(let k=1;k<11;k++)tri(top[0],top[k+1],top[k],steel[k%steel.length]);
  }
}

// OSM Third St ways 46594527, 396957211 and 620728084 have two
// lanes each. The generic 12 m strip covers the concrete sidewalks
// (675897306, 675897366) about 5 m from each carriageway centre.
// Fit two 4 m lanes between the tracks and each walk on this block.
function pierpointPaving(data,frame){
  const [x,z]=frame.position(37.7697903,-122.3892671);
  for(const part of data.cells.values())for(const s of part.roads){
    if(!s.road||s[7]||s.deck||s.road.ramp)continue;
    const dx=s[0]-x,dz=s[1]-z;
    if(Math.abs(dz)>110||dx< -35||dx>139)continue;
    const r=s.road;
    // The named pedestrian/bike way 1047715322 lacks a surface
    // in the tile. Use the promenade finish up to Orbital only.
    if(r.kind==='pedestrian'&&!r.surface&&dx>=0&&Math.abs(dz)<15){
      s.road={...r,surface:'paved'};
      continue;
    }
    if(s[4]!==12||r.kind!=='primary'||!r.oneway||!r.drivable||
       Math.abs(s[2])>.15*Math.abs(s[3])||r.lanes&&r.lanes!==2)continue;
    // Follow Third's slight slant. Leave cross streets, driveways,
    // tracks and the pedestrian network in their original positions.
    const across=dx-.075*dz;
    if(dz< -77||dz>96||Math.min(Math.abs(across),Math.abs(across+21))>1.5)continue;
    s[4]=8;
  }
}

export function anthropicOffice(data,frame,missionBay=false,key){
  if(missionBay){pierpoint(data,frame,key);gatehouse(data,frame);pierpointSpans(data,frame);terraceSteps(data,frame)}
  const [cx,cz]=missionBay?frame.position(37.7693366,-122.3888862):frame.position(37.78849,-122.39674);
  const [px,pz]=missionBay?frame.position(37.7697988,-122.3889828):frame.position(37.78857,-122.39625);
  let best=Infinity,house,edge,anchor,reverse;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.campusArt||h.size<1200||h.size>(missionBay?12500:5300)||
       Math.hypot(h.x-cx,h.z-cz)>(missionBay?32:23))continue;
    const ring=h.rim[0],s=winding(ring);
    // Pick a usable bay facing the First & Howard plaza, independent of
    // vertex order and of tenant labels supplied by the map.
    ring.forEach(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
      if(l<9)return;
      const a=(x+u)/2,c=(z+v)/2;
      const facing=s*((px-a)*(v-z)-(pz-c)*(u-x))/l;
      const score=Math.hypot(px-a,pz-c)-.4*facing;
      if(facing<=0||score>=best)return;
      best=score;house=h;edge=i;anchor={x:a,z:c};reverse=s<0;
    });
  }
  if(missionBay){
    // Preserve the existing tree clearance pass before changing the paint.
    if(house)thirdWalk(data,house,key);
    pierpointPaving(data,frame);
  }
  if(!house)return;
  const name=missionBay?'OpenAI · 1515 Third':'Anthropic · 500 Howard';
  // Retain mapped height on the Third Street volume. The adjoining lower
  // wing continues the glazed elevations along Pierpoint without a second entry.
  const height=missionBay?(house.height>=12?house.height:32):46;
  const levels=missionBay?6:10;
  if(missionBay){
    const [a,c]=frame.position(37.7693536,-122.3881942);
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h===house||h.lift||h.part||h.model||h.campusArt||h.size<3000||
         Math.hypot(h.x-a,h.z-c)>20||h.height<16||h.height>25)continue;
      Object.assign(h,{levels:Math.round(h.height/4),tiered:true,shape:'flat',pitched:false,
        colour:'#283747',tile:'#617382',campusArt:{wall:thirdWall,reverse:winding(h.rim[0])<0,edge:-1,missionBay:true}});
    }
  }
  Object.assign(house,{name,anchor,height,levels,unknown:false,shape:'flat',
    pitched:false,tiered:true,colour:missionBay?'#283747':'#6191a5',tile:'#617382',
    metadata:{...house.metadata,'building:material':'glass'},
    campusArt:{wall:missionBay?thirdWall:curtain,reverse,edge,missionBay,entryId:missionBay?'sf-third-1515':'sf-foundry-iv',approach:missionBay?10:17,pitch:missionBay?-.32:-.42}});
  if(!data.names.some(([n])=>n===name))data.names.push([name,anchor.x,anchor.z,true]);
}

const ink='#253e55',metal='#bcd1d5',light='#fff0cf';
function curtain(b,kit){
  const {l,i,wall,base,signs,courtyard}=kit;
  if(courtyard||l<.6)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  // The shell itself is the blue glass. Single faces add spandrels and
  // cel highlights without building a second skin or a box per window.
  const strip=(a,c,y,h,d,t)=>kit.quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  const rows=b.levels-1;
  const lobby=base+6.4,step=(wall-lobby)/rows;
  const bays=Math.max(1,Math.round(l/2.05)),w=l/bays;
  band(m,wall-.32,.14,l,.64,.38,metal);
  if(l<2)return;
  for(let row=0;row<rows;row++){
    const y=lobby+row*step;
    strip(0,l,y-.38,.76,.055,ink);
    strip(0,l,y+.38,.13,.055,metal);
    // A stepped skyline reflection, interrupted by occasional warm blinds.
    const start=(row*3+i)%bays;
    const end=Math.min(bays,start+Math.ceil(bays*.28));
    strip(start*w,end*w,y+.51,step-1,.055,row>5?'#a7d9df':'#47768c');
    if(row%3===1&&start>0)strip((start-1)*w,start*w,y+.51,1.65,.055,'#ffdaaa');
  }
  for(let j=0;j<bays;j++){
    const a=j*w;
    strip(a,a+.11,lobby-.38,wall-lobby-.03,.11,j%4?metal:ink);
  }
  band(m,lobby-.36,.22,l,.24,.55,metal);
  const front=i===b.campusArt.edge;
  for(let j=0;j<bays;j+=2){
    const a=j*w+.2;
    if(!front||Math.abs(a-m)>3.7)band(a,base+2.8,.18,.37,6.2,.47,'#ddd6cb');
  }
  if(!front)return;
  // Projecting steel canopy, amber soffit and twin pairs of glass doors.
  band(m,base+4.25,1.15,8.4,.27,2.55,ink);
  band(m,base+4.12,2.14,8,.09,.27,light);
  band(m,base+4.45,2.36,8.4,.24,.16,metal);
  strip(m-2.6,m+2.6,base,4,.14,'#24475c');
  for(let k=-2;k<=2;k++)band(m+k*1.28,base+2,.21,.105,4,.18,metal);
  for(const s of [-1,1])for(const t of [-1,1])
    band(m+s*1.28+t*.19,base+1.23,.37,.055,.84,.09,light);
  const plaque=base+5.33;
  band(m,plaque,.26,8.4,1.25,.57,ink);
  signs.push({name:'500 HOWARD',engraved:true,theme:{tint:ink},plaque,
    letterHeight:.84,projection:.58,front:{a:b.anchor.x,c:b.anchor.z,nx:dz,nz:-dx,l:8}});
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:5.2,primary:true});
}


// Southwest view, Third at Warriors Way, and the gold soffit on Pierpoint:
// https://commons.wikimedia.org/wiki/File:1515_Third_Street.jpg
// https://www.gooood.cn/topic-mission-bay-uber-headquarters-by-shop-architects.htm
// Estimated spacing. Keep the mapped sidewalk and use the district's trees
// for both shadows and collisions. No additional trunks over mapped trees.
function thirdWalk(data,h,key){
  const ring=h.rim[0],s=winding(ring);
  ring.forEach(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    if(l<24||s*(v-z)>-.93*l)return;
    for(let d=7;d<l-4;d+=12){
      const a=x+((u-x)*d+s*(v-z)*3.6)/l,c=z+((v-z)*d-s*(u-x)*3.6)/l;
      const cell=data.cells.get(key(a,c));
      if(!cell)continue;
      let clear=true;
      for(const part of data.cells.values()){
        if(part.trees.some(([p,q])=>(a-p)**2+(c-q)**2<16)||
           part.roads.some(([p,q,dx,dz,w,,,raised])=>{
             if(raised||w<4||Math.abs(a-p)>w+4||Math.abs(c-q)>w+4)return false;
             const t=Math.max(-.5,Math.min(.5,((a-p)*dx+(c-q)*dz)/(dx*dx+dz*dz||1)));
             return (a-p-t*dx)**2+(c-q-t*dz)**2<(w/2+.6)**2;
           })){clear=false;break}
      }
      if(clear)cell.trees.push([a,c,'garden','fanPalm']);
    }
  });
}

function thirdWall(b,kit){
  const {i,l,base,wall,quad,courtyard}=kit;
  if(courtyard||l<.8)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2,{p,band}=surface(x,z,dx,dz,kit);
  const west=dz<-.92,south=dx<-.92,front=i===b.campusArt.edge;
  const bronze='#855942',brass='#d6a261',dark='#253342',cap='#dbc5ac';
  const lobby=base+5.2,top=wall-.62,rows=b.levels-1,step=(top-lobby)/rows;
  const n=Math.max(1,Math.round(l/(west?1.6:2.15))),w=l/n;
  // One plane of adjacent, non-overlapping panes and rails. The gaps
  // reveal dark gasket lines in the original solid, including at night.
  const face=(a,c,y,h,t)=>quad(p(a,y,.19),p(a,y+h,.19),p(c,y+h,.19),p(c,y,.19),t);
  const glass=['#496577','#678796','#96b7bd','#aecbd0','#628398'];
  for(let k=0;k<rows;k++){
    const y=lobby+k*step;
    face(0,l,y,.14,bronze);
    for(let j=0;j<n;j++){
      const a=j*w,c=a+w;
      const screen=south&&c<l-6;
      const tone=screen?['#536179','#303d50','#a6b9cd','#414c60','#93abc5'][k%5]:
        glass[(Math.floor((j+2*k)/5)+k+i)%5];
      face(a+.055,c-.055,y+.14,step-.14,tone);
    }
  }
  // Projecting bronze blades, deep champagne corner posts and cornice.
  if(west||front||south)for(let j=1;j<n;j++){
    if(south&&j*w<l-6)continue;
    band(j*w,(top+lobby)/2,.32,.1,top-lobby,.39,j%3?bronze:brass);
  }
  band(m,wall-.31,.21,l,.62,.48,cap);
  if(l>4)band(.15,(top+lobby)/2,.31,.3,top-lobby,.49,cap);
  const depth=front?3.1:1.05;
  band(m,lobby-.4,depth/2,l,.8,depth,bronze);
  band(m,lobby-.74,depth+.08,l,.12,.16,brass);
  const head=lobby-.8;
  const corner=b.campusArt.edge>=0&&(front||west);
  if(corner)pierpointGlass({p,band},kit,l,front);
  for(let j=0;j<n;j++){
    const a=j*w;
    if(corner&&(front||j>=n-15))continue;
    face(a+.06,a+w-.06,base-.45,head-base+.45,j%4?'#213541':'#455560');
  }
  if(south&&l>14){
    // Paired splayed supports behind the Warriors Way fascia.
    for(let a=4;a<l-7;a+=7)for(const s of [-1,1]){
      const c=a+s*1.65;
      quad(p(c-.2,base-.2,.38),p(a+s*.22-.2,head,.38),p(a+s*.22+.2,head,.38),p(c+.2,base-.2,.38),'#6b6160');
    }
  }
  if(!front)return;
  for(let j=0;j<9;j++)band(m,head-.08,.35+j*.3,l,.15,.21,j%2?'#eaae55':'#ffda86');
  band(m,base+2,.15,6.2,4,.14,'#865c3c');
  for(let j=0;j<4;j++){
    const a=m+(j-1.5)*1.39;
    band(a,base+1.7,.46,1.3,3.4,.14,j%2?'#97b8b9':'#648b92');
    band(a+(j%2?-.49:.49),base+1.28,.63,.065,1.04,.12,cap);
  }
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:5.56,primary:true});
}


// Pierpoint Lane, westward view, Santiago Mejia / SF Chronicle, 4 May 2021.
// https://www.sfchronicle.com/local/article/Uber-delivers-a-surprise-San-Francisco-s-16146203.php
// Bronze stairs on the north terrace are distinct from 1515's south-side lobby.
// The glass is an open framework in front of a shallow, shaded reveal. No
// transparent material sorting, private interiors or cuts in the collision rim.
function pierpointGlass({band,p},kit,l,front){
  const {base,wall,quad,tri}=kit;
  const width=front?l:l*Math.min(1,15/Math.round(l/1.6)),start=l-width;
  const n=front?24:14,w=width/n,mid=l/2;
  const pale='#ffdf9f',bronze='#ae7148',dark='#343e47';
  const panel=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  for(let j=0;j<n;j++){
    const a=start+j*w,c=a+w;
    if(front&&j>=10&&j<14)continue;
    // Pale floor and overhead returns recede to the back of the glass.
    panel(a,c,base-.6,3.88,.105,['#507581','#709497','#66838c','#415d67'][j%4]);
    panel(a,c,base+3.28,1.12,.105,j%3?'#a47b55':'#d4ab72');
    quad(p(a,base+.09,.13),p(c,base+.09,.13),p(c,base+.09,.74),p(a,base+.09,.74),'#bea886');
    band(a+w*.5,base+3.76,.24,w*.75,.085,.14,pale);
    if(j%3===1)band(a+w*.28,base+1.92,.33,.21,4.24,.22,'#dfc19b');
    // Short angled glints leave an unobstructed view between the posts.
    const y=base+2.45+(j%3)*.18;
    tri(p(a+.06,y,.57),p(a+.06,base+3.26,.57),p(c-.08,base+3.26,.57),'#abc9cb');
    band(a+.05,base+1.96,.66,.09,4.84,.14,dark);
    band(a+w/2,base+3.32,.66,w,.1,.14,bronze);
  }
  if(!front)return;
  // Secondary shadow boxes behind the fins, between bridge landings.
  for(const f of [0,1,3]){
    const y=base+5.2+f*(wall-base-5.82)/5;
    for(const j of [1,5,10,14,20]){
      band(j*w,y+.78,.3,w*1.8,.14,.19,'#663e32');
      band(j*w,y+1.73,.32,w*1.8,.07,.12,'#efd8b2');
      for(const side of [-1,1])band((j+side*.85)*w,y+1.25,.31,.065,.92,.09,bronze);
    }
  }
  for(const s of [-1,1]){
    band(mid+s*3.2,base+2,.53,.19,4.8,.92,bronze);
    band(mid+s*2.95,base+1.72,.55,.21,3.46,.22,pale);
    // A narrow planted margin only, outside the door and the lane.
    const a=mid+s*10;
    band(a,base+.09,.48,7,.46,.85,'#a69a82');
    band(a,base+.34,.48,6.88,.09,.74,'#445847');
    for(let j=0;j<24;j++){
      const t=a-3.23+j*.28,y=base+.64+.27*Math.sin(j*2.1)**2;
      for(const d of [-1,1])tri(p(t-.19,base+.34,.8),p(t+d*.23,y,.58+d*.16),
        p(t+.2,base+.34,.71),d>0?'#94a959':'#587c57');
    }
  }
}

// Register against the actual mapped private stair, never the public lane.
// OpenFreeMap 14/2621/6333. Tread count and bronze rail height are estimates.
function terraceSteps(data,frame){
  const [ox,oz]=frame.position(37.76982,-122.3885);
  for(const cell of data.cells.values())for(const seg of cell.roads){
    const route=seg[7];
    if(route?.kind!=='steps'||route.path.length!==2)continue;
    const [[x,z],[u,v]]=route.path;
    if(Math.hypot(x-ox-25.02,z-oz+14.63)>1||Math.hypot(u-ox-12.28,v-oz+13.69)>1)continue;
    cell.sites.push({kind:'monument',x,z,u,v,draw:bronzeSteps});
    return;
  }
}

function bronzeSteps({x,z,u,v},ground,kit,store,offset){
  const l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {band,p,yaw}=surface(x,z,dx,dz,kit),foot=ground(x,z)+.1;
  if(!Number.isFinite(foot))return;
  const step=(l-1.9)/32,rise=.17;
  function slab(a,y,w,h){
    band(a,y-h/2,0,w,h,2.28,'#b99572');
    const [cx,,cz]=p(a,y,0);
    if(store)store.add(solid(offset.x+cx,offset.z+cz,w/2,1.14,yaw,offset.y+y-h,offset.y+y,'roof'));
  }
  for(let i=0;i<32;i++)slab((i+.5)*step+(i>=16?.95:0),foot+(i+1)*rise,step,.34);
  for(let k=1;k<=2;k++)slab(k*(16*step+.95)-.475,foot+k*16*rise,.95,.34);
  // Support the landing above the existing narrow approach.
  for(const d of [-.88,.88])band(l-.45,foot+2.39,d,.23,5.45,.23,'#674238');
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const a=k*(16*step+.95),c=a+16*step,y=foot+k*16*rise,h=y+16*rise;
      const run=(lo,hi,d,t)=>kit.quad(p(a,y+lo,d),p(a,y+hi,d),p(c,h+hi,d),p(c,h+lo,d),t);
      run(-.38,1,s*1.16,'#995631');
      run(-.38,1,s*1.1,'#76432f');
      run(1.04,1.12,s*1.15,'#e8c592');
      band(c+.475,h+.31,s*1.14,.95,1.38,.1,'#995631');
    }
  }
}
