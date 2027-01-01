// Foundry Square IV, 500 Howard Street. Original exterior on the streamed
// OpenStreetMap outline. Public references for height, occupancy and glazing:
// https://www.openstreetmap.org/way/113505811
// https://www.costar.com/article/390354131/how-anthropic-is-growing-its-office-empire-in-downtown-san-francisco
// https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250
// https://www.theeastcut.org/open-space/
import * as T from 'three';
import {installLifts as lifts415,liftMounts as mounts415} from './libraryLifts.js';
import {G as guest415} from '../../../core.js';
import {uberNorth1655} from './uberNorth1655.js';
import {officePair,diningBay} from './officeLobby.js';
import {finishBatch,entrancePaving} from './sfOfficePanes.js';
import {pierpointSpans,firstRise,officeRise} from './pierpointSpans.js';
import {gatehouse} from './gatehouse.js';
import {round,box as solid} from '../../../mechanics/climb/solids.js';
import {surface} from '../../../buildings/architecture/masonry.js';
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
  data.cells.get(k).sites.push({kind:'monument',x,z,ring,draw:orbital,art:{id:'sf-pierpoint-orbital',x,z,radius:3.6}});
  poi[3]=true;
  for(const cell of data.cells.values()){
    if(cell.trees.length)cell.trees=cell.trees.filter(([u,v,source])=>source==='mapped'||Math.hypot(u-x,v-z)>4.2);
  }
}
export function orbital({x,z,ring},ground,{tri},store,offset){
  const floor=ground(x,z);
  if(!Number.isFinite(floor))return;
  const steel=['#eaf4fc','#869eae','#cee1e6','#567787','#b2bfbe','#fbf5e5'];
  // FUTUREFORMS 5129, upward view. Cool scales roll into magenta.
  const lining=['#087e9d','#23539b','#463678','#802973','#bc2869','#802973','#463678','#23539b'];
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
      const shade=palette===lining?(j+k+leg*2)%8:(j*7+k*5+leg)%palette.length;
      tri(lo[k],hi[k],hi[n],palette[shade]);
      tri(lo[k],hi[n],lo[n],palette[(shade+(palette===lining?1:2))%palette.length]);
    }
    const top=rows.at(-1);
    for(let k=1;k<11;k++)tri(top[0],top[k+1],top[k],steel[k%steel.length]);
  }
}

// OSM Third St ways 46594527, 396957211 and 620728084 have two
// lanes each. The generic 12 m strip covers the concrete sidewalks
// (675897306, 675897366) about 5 m from each carriageway centre.
// Fit the Third frontage to the curb-tree row. Keep the opposite side unchanged.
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
    // Along 1515, median tree axis ~4.4 m from the streamed centre.
    // Subtract half a 5 ft planting well. Width is an estimate, taper
    // back to the existing strip outside the photographed frontage.
    const blend=Math.min(1,Math.max(0,Math.min(dz-8,96-dz)/6));
    s[4]=Math.abs(across)<1.5?8-.75*blend:8;
    if(s.crossing)s.crossing.w=s[4];
  }
}

export function anthropicOffice(data,frame,missionBay=false,key,officeOnly=false){
  if(!officeOnly){
    officeCrossings(data,frame,missionBay);
    officeCanopy(data,frame,key,missionBay);
    if(!missionBay)mission415Apron(data,frame,key);
  }
  if(missionBay&&!officeOnly){uberNorth1655(data,frame);pierpoint(data,frame,key);gatehouse(data,frame);pierpointSpans(data,frame);terraceSteps(data,frame);pierpointTower(data,frame);hearstExterior(data,frame);hearstCanopies(data,frame,key)}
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
  if(missionBay&&!officeOnly){
    pierpointPaving(data,frame);
    pierpointRoute(data,frame,key);
  }
  if(!house)return;
  // Foundry IV's numbered canopy faces Howard. The northeast recess
  // faces the public plaza. Keep the search arrival there. Distances
  // estimated from way 113505811 and the Deacon sculpture west of the door.
  if(!missionBay){
    const ring=house.rim[0],sign=reverse?-1:1;
    const j=ring.findIndex(([x,z],i)=>{
      const [u,v]=ring[(i+1)%ring.length];
      return (x-u)*sign>26&&(v-z)*sign>26&&Math.hypot(x-u,z-v)<50;
    });
    if(j>=0){
      const [x,z]=ring[j],[u,v]=ring[(j+1)%ring.length],t=reverse ? .72 : .28;
      edge=j;
      // Anchor both pavement meshes to the same streamed wall endpoint.
      foundryPlaza(data,key,reverse?u:x,reverse?v:z);
      anchor={x:x+(u-x)*t,z:z+(v-z)*t};
    }
  }
  const name=missionBay?'1515 Third Street':'Anthropic · 500 Howard';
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
        metadata:{...h.metadata,'building:material':'glass'},
        colour:'#283747',tile:'#617382',campusArt:{wall:thirdWall,reverse:winding(h.rim[0])<0,edge:-1,missionBay:true}});
    }
  }
  Object.assign(house,{name,anchor,height,levels,unknown:false,shape:'flat',
    pitched:false,tiered:true,colour:missionBay?'#283747':'#6191a5',tile:'#617382',
    metadata:{...house.metadata,'building:material':'glass'},
    campusArt:{fixtures:true,wall:missionBay?thirdWall:curtain,reverse,edge,missionBay,entryId:missionBay?'sf-third-1515':'sf-foundry-iv',approach:missionBay?3.25:4,pitch:missionBay?-.14:-.42}});
  if(!missionBay){
    const r=house.rim[0],[a,c]=r[edge],[u,v]=r[(edge+1)%r.length];
    const length=Math.hypot(u-a,v-c);
    if(length>40&&length<50){
      const sign=reverse?-1:1;
      house.campusArt.drawElevation=howardElevation;
      // Store the real column footprints on the same cell as the facade.
      const cell=[...data.cells.values()].find(cell=>cell.houses.includes(house));
      const x=reverse?u:a,z=reverse?v:c,dx=(u-a)*sign/length,dz=(v-c)*sign/length;
      const center=(anchor.x-x)*dx+(anchor.z-z)*dz;
      // The two short edges of the concave corner front the plaza.
      // Leave the other returns alone if tile simplification changes it.
      const returns=[1,2].map(k=>(edge-sign*k+r.length)%r.length);
      if(returns.every(i=>{
        const [a,c]=r[i],[u,v]=r[(i+1)%r.length],l=Math.hypot(u-a,v-c);
        return l>12&&l<15;
      }))house.campusArt.plaza=returns;
      const posts=[],walls=[...(house.campusArt.plaza||[])];
      // The next short run faces First. Check its direction as well as
      // length so changes to the mapped recess cannot select another wall.
      if(walls.length===2){
        const i=(edge-sign*3+r.length)%r.length;
        const [a,c]=r[i],[u,v]=r[(i+1)%r.length],l=Math.hypot(u-a,v-c);
        if(l>12&&l<15&&sign*((u-a)*dz-(v-c)*dx)>.98*l){
          house.campusArt.firstBay=i;
          walls.push(i);
        }
      }
      for(const i of walls){
        const [a,c]=r[reverse?(i+1)%r.length:i],[u,v]=r[reverse?i:(i+1)%r.length];
        const len=Math.hypot(u-a,v-c),{p,yaw}=surface(a,c,(u-a)/len,(v-c)/len,{});
        const first=i===house.campusArt.firstBay;
        for(const along of first?[len*.15,len*.76]:plazaPosts(len)){
          const [px,,pz]=p(along,0,first ? .94 : .18);
          posts.push({px,pz,yaw,first});
        }
      }
      // OSM 113505811 is the upper outline. Deacon node 11019019812
      // projects ~3 m behind it. SF Planning, Today's Downtown Gallery
      // p.11 and the 2026 entrance view show an open, roofed arcade.
      // Fit the photographed return to existing mullions. The rear glass
      // offset and platform limits are estimates, not indoor survey data.
      let arcade=null;
      if(!reverse&&edge===r.length-1&&walls.length===3){
        const pitch=length/Math.round(length/2.05);
        const start=pitch,end=12*pitch,depth=5.15;
        const point=(a,d)=>[x+dx*a+dz*d,z+dz*a-dx*d];
        const [sx,sz]=frame.position(37.7883643,-122.3965256);
        const artAlong=(sx-x)*dx+(sz-z)*dz;
        if(artAlong>center+3&&artAlong<center+6){
          arcade={start,end,depth,artAlong,x,z,u,v,length};
          house.rim=[[...r,point(start,0),point(start,-depth),point(end,-depth),point(end,0)]];
          // Move the threshold while keeping the sidewalk camera fixed.
          Object.assign(house.campusArt,{arcade,approach:4.55+depth,pitch:-.18});
        }
      }
      const grades=house.campusArt.grades=new WeakMap();
      const treePits=[];
      for(const part of data.cells.values())for(const [u,v,source] of part.trees){
        if(source!=='mapped')continue;
        const a=(u-x)*dx+(v-z)*dz,d=(u-x)*dz-(v-z)*dx;
        if(a>=0&&a<length+.6&&d>3.5&&d<5.7)treePits.push([u,v]);
      }
      const prior=data.mask.paving;
      data.mask.paving=(u,v)=>{
        const a=(u-x)*dx+(v-z)*dz,d=(u-x)*dz-(v-z)*dx;
        if(arcade&&a>=arcade.start&&a<=arcade.end&&d>=-arcade.depth&&d<=0)return true;
        if(a>=-foundryWidth&&a<=length&&d>=0&&d<=5.6&&!treePits.some(([e,f])=>Math.hypot(e-u,f-v)<.44))return true;
        return !!prior?.(u,v);
      };
      const [lx,,lz]=surface(x,z,dx,dz,{}).p(-9,0,5);
      const lamp=![...data.cells.values()].some(part=>part.sites.some(site=>
        site.kind==='lamp'&&Math.hypot(site.x-lx,site.z-lz)<4));
      cell.sites.push({kind:'monument',x,z,dx,dz,center,length,anchor,grades,lamp,treePits,posts,arcade,draw:howardColumns});
    }
  }
  if(missionBay){
    const outline=house.rim[0];
    house.campusArt.materials=i=>frame.original?.materials?.(outline,i);
    officeLinks(data,house);
    thirdVolumes(data,house,officeOnly?[]:thirdWalk(data,frame,key));
  }
  // Keep the structural base. Only the two fitted reception doors
  // register an interior. Retail leaves and upper bands stay independent.
  house.part='base';
  const art=house.campusArt;
  let arrival;
  if(art.arcade){
    const {x,z,u,v,length,depth}=art.arcade;
    // The 1F lease exhibit and 19 Nov 2026 KQED / Mission Local views
    // resolve two door pairs separated by one fixed bay. Fit the measured
    // photo ratios to our mullion pitch, keeping the established approach.
    const pitch=length/Math.round(length/2.05),half=.46*pitch,along=-2*pitch;
    arrival=outside(anchor.x,anchor.z,(u-x)/length,(v-z)/length,-depth,2*half);
    const entry=art.exteriorEntry;
    const other=entry.officeTwin={v:along,half,height:1.21*pitch,
      x:entry.x+(u-x)*along/length,z:entry.z+(v-z)*along/length,
      id:entry.id+'-return',normal:entry.normal,length:2*half};
    house.publicEntrances=[entry,other];
  }else if(art.lobbyOnly){
    const [x,z]=house.rim[0][3],[u,v]=house.rim[0][4],l=Math.hypot(u-x,v-z);
    const {a,width}=entryRuns('south',l).find(q=>q.id==='office');
    const dx=(u-x)/l,dz=(v-z)/l;
    arrival=outside(x+a*dx,z+a*dz,dx,dz,0,width);
  }
  // The shared grade anchor can be far from the address. Keep the major
  // map label on the sidewalk even before the detailed block mounts.
  if(arrival&&!data.names.some(([n])=>n===name))data.names.push([name,...arrival,true]);
  function outside(x,z,dx,dz,depth,length){
    const entry=art.exteriorEntry={campus:art.campus,shops:art.shops,x:x+dz*depth,z:z-dx*depth,normal:Math.atan2(dz,-dx),
      id:art.entryId,length,primary:true,side:'Exterior'};
    return [entry.x+dz*art.approach,entry.z-dx*art.approach];
  }
}

const ink='#253e55',metal='#bcd1d5',light='#fff0cf';
function howardFoot(ground,u,v,base){
  const grade=ground?.(u,v);
  return Number.isFinite(grade)?Math.min(base,grade)-.27:base-.27;
}
function howardPiers(center,length){
  const columns=[];
  for(let a=center-2.85;a>.52;a-=5.7)columns.push(a);
  for(let a=center+2.85;a<Math.min(length-.52,center+9);a+=5.7)columns.push(a);
  return columns;
}
function howardColumns({x,z,dx,dz,center,length,anchor,grades,lamp,treePits,posts,arcade},ground,kit,store,offset){
  const {p,yaw}=surface(x,z,dx,dz,kit);
  if(kit.parent)grades.set(kit.parent,{ground,lamp});
  treeGrates(treePits,ground,kit);
  const datum=ground(anchor.x,anchor.z);
  if(!Number.isFinite(datum))return;
  // Construct from the sampled footing to the lower face of each rail.
  // Site geometry and the climb store share the same vertical interval.
  for(const {px,pz,yaw,first} of posts){
    const foot=ground(px,pz)-.15,cap=datum+7.8;
    if(!Number.isFinite(foot)||foot>=cap)continue;
    if(first){
      const at=(j,y)=>[px+.31*Math.cos(j*Math.PI/8),y,pz+.31*Math.sin(j*Math.PI/8)];
      for(let j=0;j<16;j++)kit.quad(at(j,foot),at(j,cap),at(j+1,cap),at(j+1,foot),'#e2dccf');
      if(store)store.add(round(px+offset.x,pz+offset.z,.31,foot+offset.y,cap+offset.y,'wall'));
    }else{
      kit.box(px,(foot+cap)/2,pz,.37,cap-foot,.47,yaw,'#ddd6cb');
      if(store)store.add(solid(px+offset.x,pz+offset.z,.185,.235,yaw,foot+offset.y,cap+offset.y,'wall'));
    }
  }
  if(arcade){
    const {start,end,depth,artAlong}=arcade;
    const [rx,,rz]=p((start+end)/2,0,-depth/2);
    if(store)store.add(solid(offset.x+rx,offset.z+rz,(end-start)/2,depth/2,yaw,
      offset.y+datum+7.3,offset.y+datum+46,'roof'));
    // Dark stone dais behind the western pair of piers. This is a
    // platform contact only. The art node does not supply an outline.
    const left=Math.max(center+2.95,artAlong-2.5),right=center+9;
    const [px,,pz]=p((left+right)/2,0,-depth/2);
    const y=ground(px,pz);
    if(Number.isFinite(y)){
      kit.box(px,y+.1,pz,right-left,.66,depth,yaw,'#474545');
      kit.box(px,y+.455,pz,right-left,.05,depth,yaw,'#666260');
      if(store)store.add(solid(offset.x+px,offset.z+pz,(right-left)/2,depth/2,yaw,
        offset.y+y-.23,offset.y+y+.48,'thing'));
    }
  }
  if(!store)return;
  const [px,,pz]=p(-9,0,5),grade=ground(px,pz)+offset.y;
  if(lamp&&Number.isFinite(grade))store.add(round(px+offset.x,pz+offset.z,.18,grade,grade+8,'thing'));
  const base=datum+offset.y;
  for(const a of howardPiers(center,length)){
    const [u,,v]=p(a,0,.68);
    const foot=howardFoot(ground,u,v,datum);
    store.add(solid(offset.x+u,offset.z+v,.52,.615,yaw,offset.y+foot,base+7.3,'wall'));
  }
  for(const [a,c] of arcade?[[0,arcade.start],[arcade.end,length]]:[[0,length]]){
    const [u,,v]=p((a+c)/2,0,.275);
    store.add(solid(offset.x+u,offset.z+v,(c-a)/2,.275,yaw,base-.35,base+7.3,'smooth'));
  }
}
function treeGrates(wells,ground,kit){
  for(const [u,v] of wells){
    const pt=(i,r)=>{
      const a=u+r*Math.cos(i*Math.PI/16),c=v+r*Math.sin(i*Math.PI/16);
      return [a,ground(a,c)+.11,c];
    };
    for(let i=0;i<32;i++){
      const fan=[pt(i,.25),pt(i+1,.25),pt(i+1,.67),pt(i,.67)];
      if(!fan.every(q=>Number.isFinite(q[1])))continue;
      kit.quad(...fan,i%2?'#777c7b':'#515a5a');
      kit.tri(pt(0,0),fan[1],fan[0],'#423e35');
    }
  }
}
// The two views from 405 show a silver curved arm at the Howard curb.
// Approximate height, reach and warm output. Keep the signal independent.
function howardWalk(b,kit,p,band,center,length){
  const walk=b.campusArt.grades.get(kit.parent);
  if(!walk)return;
  const {ground,lamp}=walk;
  const lamps=finishBatch(kit,'sf-foundry-iv/howard',true,'streetlamp');
  const [x,,z]=p(-9,0,5),y=ground(x,z)+.093;
  if(lamp&&Number.isFinite(y)){
    band(-9,y+.26,5,.33,.56,.33,'#656968');
    band(-9,y+4.47,5,.155,8.46,.155,'#a7aeaf');
    const arm=d=>y+8.57+.34*Math.sin((d-5)*Math.PI/2.6);
    for(let j=0;j<8;j++){
      const a=5+j*.325,c=a+.325;
      for(const edge of [-9.05,-8.95])
        kit.quad(p(edge,arm(a),a),p(edge,arm(a)+.1,a),p(edge,arm(c)+.1,c),p(edge,arm(c),c),'#a7aeaf');
      for(const h of [0,.1])
        kit.quad(p(-9.05,arm(a)+h,a),p(-8.95,arm(a)+h,a),p(-8.95,arm(c)+h,c),p(-9.05,arm(c)+h,c),'#91989a');
    }
    band(-9,y+8.59,7.77,.39,.17,.86,'#b9bebe');
    lamps.face('corner',p(-9.16,y+8.49,7.44),p(-8.84,y+8.49,7.44),
      p(-8.84,y+8.49,8.1),p(-9.16,y+8.49,8.1));
  }
  const arcade=b.campusArt.arcade,doorDepth=arcade?-arcade.depth:.55;
  // Manager's 189889614 dusk photograph, lit barrel at the northeast
  // soffit edge. Position relative to the corner pier is approximate.
  // Exclude the older tenant letters and flare in the canopy glass.
  const spot=finishBatch(kit,'sf-foundry-iv/soffit',true,'downlight','#fff4df');
  const a=.82,d=.98,h=kit.base+7.3;
  band(a,h-.03,d,.26,.06,.26,'#888480');
  band(a,h-.125,d,.09,.14,.09,'#7a7974');
  band(a,h-.285,d,.193,.18,.193,'#474747');
  spot.face('corner',p(a-.08,h-.377,d-.08),p(a+.08,h-.377,d-.08),
    p(a+.08,h-.377,d+.08),p(a-.08,h-.377,d+.08));
  if(arcade)entrancePaving(kit,p,center,ground,[],{
    id:'sf-foundry-iv/arcade',start:arcade.start-center,width:arcade.end-arcade.start,
    depth:arcade.depth,inset:-arcade.depth,doorDepth});
  entrancePaving(kit,p,center,ground,[...(lamps.mount()||[]),...spot.mount()],{doorDepth,
    id:'sf-foundry-iv/walk',start:-foundryWidth-center,width:length+foundryWidth,depth:5.6});
}
// Owner's roof view 191715466. The green screen wraps the two short
// returns, four main bays per wall, with the silver grid visible above.
// Keep the existing lower posts. No destination inferred through the glass.
function plazaPosts(l){
  const count=Math.round(l/2.05);
  return Array.from({length:Math.ceil(count/2)},(_,j)=>2*j*l/count+.2);
}
// Use the actual transparent batch; no additional surface. The manager's
// lobby-to-plaza and dusk photos show a clearer entrance than the screens.
// Tint/alpha are visual estimates, not measured optical specifications.
function mountFoundry(panes,kit,group,opacity,tint){
  const slot=kit.parent.children.length;
  panes.mount();
  const glass=kit.parent.children[slot];
  if(glass?.name!==group||!glass.material?.transparent)return;
  glass.material.color.set(tint);
  glass.material.opacity=opacity;
  glass.userData.glass=true;
  glass.userData.lightSource=false;
}
function plazaGlass(b,kit,side){
  const {base,top,l}=kit,rev=b.campusArt.reverse;
  const x=rev?kit.u:kit.x,z=rev?kit.v:kit.z;
  const dx=((rev?kit.x:kit.u)-x)/l,dz=((rev?kit.z:kit.v)-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const first=kit.i===b.campusArt.firstBay;
  const panes=finishBatch({...kit,indexedPanes:true},first?'sf-foundry-iv/first':'sf-foundry-iv/plaza-'+side);
  // Foundry IV gallery 191715466 (above), exterior only. No floor plan used.
  // Same wall basis as surface(). face copies coordinates before the next pane.
  const bl=[0,0,0],tl=[0,0,0],tr=[0,0,0],br=[0,0,0];
  function panel(id,u,v,lo,hi,d=0){
    bl[0]=tl[0]=x+dx*u+dz*d; bl[2]=tl[2]=z+dz*u-dx*d;
    br[0]=tr[0]=x+dx*v+dz*d; br[2]=tr[2]=z+dz*v-dx*d;
    bl[1]=br[1]=lo; tl[1]=tr[1]=hi;
    panes.face(id,bl,tl,tr,br);
  }
  const step=(top-base-7.8)/8;
  const strip=(a,c,lo,hi,d,t)=>kit.quad(p(a,lo,d),p(a,hi,d),p(c,hi,d),p(c,lo,d),t);
  strip(0,l,base-9,base+.105,0,ink);
  const pitch=l/4;
  for(let row=0;row<9;row++){
    const lo=row?base+7.8+(row-1)*step:base+.105,hi=base+7.8+row*step;
    const screened=!first&&row>0&&row<=5;
    if(row)band(l/2,lo+.09,-.48,l,.18,.96,'#a7aca8');
    for(let j=0;j<4;j++){
      const a=pitch*j,c=a+pitch;
      // Clear vision glass. Keep the projecting green screen as a separate skin.
      const count=first&&row>0&&row<=4?1:2;
      for(let k=0;k<count;k++){
        const u=a+k*pitch/count,v=u+pitch/count,id=row+'/'+j+'/'+k;
        if(first&&row===0){
          panel(id,u,v,lo,base+3.7);
          panel('transom/'+id,u,v,base+4.5,hi);
        }else panel(id,u,v,lo,hi);
      }
      if(count===2)band(a+pitch/2,(hi+lo)/2,.03,.064,hi-lo,.105,'#799a9c');
    }
    band(l/2,lo+.09,.055,l,.18,.22,metal);
    for(let j=1;j<4;j++){
      if(first&&row===0&&j===2)continue;
      band(l/2,lo+j*(hi-lo)/4,.074,l,.055,.14,'#759499');
    }
    if(screened){
      // Outer point-supported glass stops short of the inside corner.
      const cut=side?3:0;
      for(let j=0;j<4;j++){
        const a=j*pitch+(j===cut&&!side ? .45 : 0),c=(j+1)*pitch-(j===cut&&side ? .45 : 0);
        panel('outer/'+row+'/'+j,a,c,lo,hi,.44);
        band((a+c)/2,hi-.04,.44,c-a,.08,.1,'#497d78');
        band(a+.06,hi-.075,.26,.09,.12,.52,'#afc1ba');
      }
    }
  }
  for(let j=0;j<=4;j++){
    band(j*pitch,(base+top)/2,.06,.14,top-base,.24,metal);
    band(j*pitch,base+7.8+2.5*step,.31,.083,5*step,.29,'#4c807e');
  }
  for(const a of [0,l])kit.quad(p(a,base,-.85),p(a,top,-.85),p(a,top,0),p(a,base,0),ink);
  for(const h of [base+.105,top])kit.quad(p(0,h,-.85),p(l,h,-.85),p(l,h,0),p(0,h,0),ink);
  // Gallery 191715466, First Street detail. Silver beam bears directly
  // on the round columns. The plaza frame only projects to its outer skin.
  const depth=first?1.43:.47;
  band(l/2,base+7.9,depth/2,l,.2,depth,metal);
  if(first){
    band(l/2,base+4.1,0,l,.8,.125,'#8aa4ab');
    band(l/2,base+4.5,.105,l,.09,.16,metal);
    band(l/2,base+3.7,.105,l,.09,.16,metal);
  }
  band(l/2,top-.32,.14,l,.64,.38,metal);
  mountFoundry(panes,kit,first?'sf-foundry-iv/first':'sf-foundry-iv/plaza-'+side,first ? .23 : .26,'#80b7b7');
}
function howardElevation(b,kit){
  const {edge,arcade}=b.campusArt;
  if(arcade&&kit.i>edge&&kit.i<=edge+4)return true;
  if(arcade&&kit.i===edge){
    const {x,z,u,v,length:l,start,end,depth}=arcade;
    const {p}=surface(x,z,(u-x)/l,(v-z)/l,kit);
    // Restore the original roof over the notched ground footprint.
    kit.quad(p(start,kit.top,-depth),p(end,kit.top,-depth),
      p(end,kit.top,0),p(start,kit.top,0),b.tile);
    kit={...kit,x,z,u,v,l};
  }
  if(kit.i!==b.campusArt.edge){
    const side=b.campusArt.plaza?.indexOf(kit.i)??-1;
    if(side<0&&kit.i!==b.campusArt.firstBay)return false;
    plazaGlass(b,kit,side);
    return true;
  }
  // Real open facade. The office pair owns the entire reception floor.
  curtain(b,{...kit,wall:kit.top,fixtureKit:kit,open:true});
  return true;
}

function curtain(b,kit){
  const {l,i,wall,base,courtyard}=kit;
  if(courtyard||l<.6)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  // The plaza returns keep their handmade blue spandrels.
  const strip=(a,c,y,h,d,t)=>kit.quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  const rows=b.levels-1;
  const front=i===b.campusArt.edge;
  const panes=front?finishBatch(kit.fixtureKit,'sf-foundry-iv/entry'):null;
  const lobby=base+(front?7.8:6.4),step=(wall-lobby)/(front?8:rows);
  const bays=Math.max(1,Math.round(l/2.05)),w=l/bays;
  band(m,wall-.32,.14,l,.64,.38,metal);
  if(l<2)return;
  // Above the Howard colonnade, dark inset window surrounds break up
  // the reddish stone courses. Keep the plaza curtain wall on its return.
  if(front){
    // Building manager, Foundry Square IV gallery, 191715466 (from
    // 405 Howard roof) and 189889614 (dusk). Proportions estimated
    // from the converging courses. The tall base spans two levels.
    const crown=lobby+5*step,slot=l*.085,end=l*.56,split=l*.703;
    // Horizontal perimeter slab noses at the established floor rhythm.
    // Keep the existing .96 m punched reveals clear, no office partitions.
    for(let row=0;row<8;row++){
      const level=lobby+row*step;
      band(m,level-.11,-1.98,l,.22,2.04,'#a99f90');
    }
    const bay=(id,a,c,lo,hi,divisions,transom=false)=>{
      for(const edge of [a,c]){
        kit.quad(p(edge,lo,.15),p(edge,hi,.15),p(edge,hi,-.96),p(edge,lo,-.96),'#543f3b');
        strip(edge-.044,edge+.044,lo,hi-lo,.174,'#313338');
      }
      for(const h of [lo,hi]){
        kit.quad(p(a,h,.15),p(c,h,.15),p(c,h,-.96),p(a,h,-.96),ink);
        strip(a,c,h-.038,.076,.174,'#313338');
      }
      // Leave the reveal open through to the building volume.
      for(let j=0;j<divisions;j++){
        const left=a+j*(c-a)/divisions,right=a+(j+1)*(c-a)/divisions;
        panes.face(id+'/'+j,p(left,lo,.066),p(left,hi,.066),p(right,hi,.066),p(right,lo,.066));
        if(j)band(left,(lo+hi)/2,.114,.075,hi-lo,.12,'#657772');
      }
      if(transom)band((a+c)/2,hi-.68,.126,c-a,.094,.15,'#c2c5bb');
    };
    // Narrow glazed corner, four punched openings, then two broad
    // curtain-wall bays. The upper pair shares a lighter cross rail.
    for(let row=0;row<5;row++){
      const y=lobby+row*step,id='F'+(row+3)+'/',lo=y+.54,hi=y+step-.54;
      const stone=row%2?'#99574b':'#a45e50';
      bay(id+'corner',0,slot,y,y+step,1);
      for(let j=0;j<3;j++)band(slot/2,y+j*step/3,.22,slot,.105,.32,metal);
      strip(slot,end,y,.54,.15,stone);
      strip(slot,end,hi,.51,.15,stone);
      strip(slot,end,hi+.51,.03,.15,'#623e36');
      const pitch=(end-slot)/4;
      for(let j=0;j<4;j++){
        const a=slot+j*pitch,c=a+pitch;
        strip(a,a+.76,lo,hi-lo,.15,stone);
        strip(c-.76,c,lo,hi-lo,.15,stone);
        bay(id+'stone/'+j,a+.76,c-.76,lo,hi,2,true);
        band((a+c)/2,lo,.23,pitch-1.46,.085,.25,ink);
      }
      const sill=(row===0||row===3) ? .54 : .1,cap=(row===2||row===4) ? .54 : .1;
      strip(end,l,y,sill,.15,sill>.1?stone:metal);
      strip(end,l,y+step-cap,cap,.15,cap>.1?stone:metal);
      for(const [a,c,n] of [[end,split,3],[split,l,6]]){
        strip(a,a+.56,y+sill,step-sill-cap,.15,stone);
        strip(c-.56,c,y+sill,step-sill-cap,.15,stone);
        bay(id+'west/'+n,a+.56,c-.56,y+sill,y+step-cap,n,row===4||row===2);
      }
    }
    // Silver sun screen projects in front of the top glass. Retain the
    // mapped shell height until the sawtooth roof profile is measured.
    for(let row=0;row<3;row++){
      const y=crown+row*step;
      bay('F'+(8+row)+'/screen',0,l,y,y+step,28);
      for(let j=0;j<4;j++)band(m,y+j*step/4,.44,l,j ? .095 : .23,.72,metal);
    }
    for(let j=0;j<=28;j++)band(j*l/28,crown+step*1.5,.43,j%4 ? .085 : .17,3*step,.74,metal);
    band(m,wall-.14,1.08,l,.23,2.12,'#d6d5cd');
  }else for(let row=0;row<rows;row++){
    const y=lobby+row*step;
    strip(0,l,y-.38,.76,.055,ink);
    strip(0,l,y+.38,.13,.055,metal);
    // A stepped skyline reflection, interrupted by occasional warm blinds.
    const start=(row*3+i)%bays;
    const end=Math.min(bays,start+Math.ceil(bays*.28));
    strip(start*w,end*w,y+.51,step-1,.055,row>5?'#a7d9df':'#47768c');
    if(row%3===1&&start>0)strip((start-1)*w,start*w,y+.51,1.65,.055,'#ffdaaa');
  }
  if(!front)for(let j=0;j<bays;j++){
    const a=j*w;
    strip(a,a+.11,lobby-.38,wall-lobby-.03,.11,j%4?metal:ink);
  }
  if(!front)band(m,lobby-.36,.22,l,.24,.55,metal);
  if(!front){
    for(let j=0;j<bays;j+=2)band(j*w+.2,base+2.8,.18,.37,6.2,.47,'#ddd6cb');
    return;
  }
  // Korea Times / Feb 27 2026, entrance photograph 9848ea71.
  const center=(b.anchor.x-x)*dx+(b.anchor.z-z)*dz;
  howardWalk(b,kit,p,band,center,l);
  const head=lobby-.5,arcade=b.campusArt.arcade;
  const doorDepth=arcade?-arcade.depth:.55;
  const left=center-2.3,right=center+2.3;
  const twin=arcade&&b.campusArt.exteriorEntry?.officeTwin;
  const axis=twin?[center+twin.v,center]:[];
  const cuts=twin?[[0,axis[0]-twin.half],[axis[0]+twin.half,center-twin.half],[center+twin.half,l]]:[[0,left],[right,l]];
  // Align the arcade aperture to officePair's 8 m reception, including
  // fixed sidelights. Its floor begins at u=0, not behind the old mat.
  const spans=arcade?[[0,arcade.start,.55],[arcade.start,arcade.end,doorDepth],[arcade.end,l,.55]]:[[0,l,.55]];
  for(const [a,c,d] of spans){
    const back=d-2.1,entry=arcade&&a===arcade.start;
    strip(a,c,base-9,9.08,d,ink);
    // Recessed stone sills only outside the standing room. Never put
    // opaque vertical faces behind the vision panes or above the doors.
    const sill=(lo,hi)=>{
      if(hi<=lo)return;
      const h=base+.08;
      kit.quad(p(lo,h,back),p(hi,h,back),p(hi,h,d),p(lo,h,d),'#777875');
    };
    if(entry){
      sill(a,center-(twin?6.08:4.08));
      sill(center+4.08,c);
      // Brushed reveals at the two wall ends and slab edge, from the
      // interior's finished soffit (3.75 above sill) to slab top.
      for(const k of [-1,1]){
        const pos=center+(twin&&k<0?-6:4*k);
        band(pos,base+1.955,d+.024,.16,3.75,.048,'#839295');
        band(pos+k*.055,base+1.955,d+.055,.018,3.75,.014,'#dae1dd');
      }
      band(twin?center-1:center,base+3.89,d+.024,twin?10.16:8.16,.12,.048,'#879497');
    }else sill(a,c);
    for(const [start,end] of cuts){
      const lo=Math.max(a,start),hi=Math.min(c,end);
      if(hi>lo)band((lo+hi)/2,base+.13,d,hi-lo,.1,.115,metal);
    }
    for(const e of [a,c])kit.quad(p(e,base,back),p(e,head,back),p(e,head,d),p(e,base,d),ink);
    kit.quad(p(a,head,back),p(c,head,back),p(c,head,d),p(a,head,d),'#626569');
    for(const h of [3.45,4.5,5.55,6.6])band((a+c)/2,base+h,d,c-a,.08,.12,metal);
  }
  if(arcade){
    const {start,end}=arcade;
    kit.quad(p(start,head,doorDepth),p(start,head,.08),p(end,head,.08),p(end,head,doorDepth),'#827b70');
    for(const e of [start,end])kit.quad(p(e,base-.4,doorDepth),p(e,head,doorDepth),
      p(e,head,.55),p(e,base-.4,.55),'#924e40');
  }
  strip(0,l,head,.5,.08,ink);
  const leaf=(id,a,c,lo,hi,d)=>{
    const sill=Math.max(base+.08,lo);
    panes.face(id,p(a,sill,d),p(a,hi,d),p(c,hi,d),p(c,sill,d));
  };
  for(let j=0;j<bays;j++){
    const a=j*w,c=a+w,d=arcade&&a>=arcade.start&&a<arcade.end?doorDepth:.55;
    leaf('transom/'+j,a,c,base+3.45,head,d);
    for(let k=0;k<cuts.length;k++){
      const low=Math.max(a,cuts[k][0]),high=Math.min(c,cuts[k][1]);
      if(high>low)leaf(['ne/','sw/','return/'][k]+j,low,high,base,base+3.45,d);
    }
    const opening=twin?a>axis[0]-twin.half&&a<center+twin.half:a>left&&a<right;
    const lo=opening?base+3.45:base;
    band(a,(lo+head)/2,d,.085,head-lo,.12,metal);
  }
  // Pale panel joints stop at the column returns. The plaque is visible
  // on the pier to the right of the entry. No guessed lettering or logo.
  const grade=b.campusArt.grades.get(kit.parent)?.ground;
  for(const a of howardPiers(center,l)){
    const [u,,v]=p(a,0,.68),foot=howardFoot(grade,u,v,base);
    band(a,(foot+head)/2,.68,1.04,head-foot,1.23,'#e0dacb');
    for(const h of [2.28,4.58,6.88]){
      strip(a-.52,a+.52,base+h,.014,1.3,'#bdb6aa');
      for(const edge of [a-.523,a+.523])
        kit.quad(p(edge,base+h,.065),p(edge,base+h+.014,.065),
          p(edge,base+h+.014,1.295),p(edge,base+h,1.295),'#bdb6aa');
    }
  }
  band(center-2.85,base+1.44,1.309,.39,.44,.025,'#928980');
  // Close the underside of the projecting stone lintel above the piers.
  kit.quad(p(0,head,.08),p(0,head,1.31),p(l,head,1.31),p(l,head,.08),'#8e8981');
  strip(0,l,head,.5,1.31,'#985747');
  for(const a of [0,l])kit.quad(p(a,head,.08),p(a,head,1.31),
    p(a,lobby,1.31),p(a,lobby,.08),'#854d41');
  kit.quad(p(0,lobby,.08),p(l,lobby,.08),p(l,lobby,1.31),p(0,lobby,1.31),'#8b5144');
  if(twin){
    const top=base+.08+twin.height;
    for(const [i,x] of axis.entries()){
      for(const side of [-1,1])
        band(x+side*(twin.half+.031),base+.08+twin.height/2,doorDepth,.062,twin.height,.134,metal);
      band(x,top+.16,doorDepth,2*twin.half+.124,.32,.126,'#aeadab');
      leaf('header/'+i,x-twin.half,x+twin.half,top+.32,base+3.45,doorDepth);
    }
  }else for(let j=0;j<4;j++){
    if(arcade&&(j===1||j===2))continue;
    const a=left+j*1.15,c=a+1.15,pull=j%2?a+.19:c-.19;
    leaf('door/'+j,a+.048,c-.048,base+.20,base+3.41,doorDepth);
    for(const edge of [a+.024,c-.024])
      band(edge,base+1.765,doorDepth,.048,3.37,.105,metal);
    band((a+c)/2,base+.14,doorDepth,1.054,.12,.105,metal);
    for(const sign of [-1,1]){
      band(pull,base+1.23,doorDepth+sign*.145,.055,.84,.055,light);
      for(const h of [.88,1.58])
        band(pull,base+h,doorDepth+sign*.071,.043,.043,.142,metal);
    }
  }
  const y=base+5.38;
  for(let j=0;j<=4;j++){
    const a=center-3.9+j*1.95;
    band(a,y+.09,2.02,.082,.12,3.46,metal);
    // Exposed ends, standoffs and clamps above the laminated sheets.
    for(const d of [1.48,3.3]){
      band(a,y+.018,d,.17,.045,.16,'#839590');
      band(a,y-.034,d,.07,.07,.07,'#536361');
    }
    if(j<4)panes.face('canopy/'+j,p(a,y,.7),p(a,y,3.58),p(a+1.94,y,3.58),p(a+1.94,y,.7));
  }
  mountFoundry(panes,kit,'sf-foundry-iv/entry',.18,'#a4c6c9');
  band(center,y,3.58,7.8,.065,.055,'#b8ded8');
  addressDigits(band,'500',center,y,3.71,1.1,1.65,'#edf1ea');
  if(arcade)b.doors.push(officePair(kit.parent,b.campusArt.exteriorEntry,base+.08,false));
}


// +a is screen left when looking toward the facade from the pavement.
function addressDigits(band,digits,center,y,d,height,pitch,tint){
  for(let k=0;k<digits.length;k++){
    const a=center+((digits.length-1)/2-k)*pitch,h=height;
    const stroke=(u,v,w,r)=>band(a+h*u,y+h*v,d,h*w,h*r,h*.12,tint);
    if(digits[k]==='1'){
      stroke(0,0,.09,1);
      stroke(.075,.455,.21,.09);
      stroke(0,-.455,.46,.09);
      continue;
    }
    for(const s of [-1,1])stroke(0,s*.455,.54,.09);
    if(digits[k]==='5'){
      stroke(0,0,.54,.09);
      for(const s of [-1,1])stroke(.225*s,.23*s,.09,.46);
    }else for(const s of [-1,1])stroke(.225*s,0,.09,.91);
  }
}

// Southwest view, Third at Warriors Way, and the gold soffit on Pierpoint:
// https://commons.wikimedia.org/wiki/File:1515_Third_Street.jpg
// https://www.gooood.cn/topic-mission-bay-uber-headquarters-by-shop-architects.htm
// SF Public Works Street Tree List tkzw-k3nq. 1515 03rd St, 5 ft
// curb-side cutouts. The 2025-06-15 oblique confirms alternating crowns.
// Coordinates stay fixed. Crown dimensions and height are estimates.
function thirdWalk(data,frame,key){
  const wells=[];
  for(const [lat,lon,id] of [
    [37.769024,-122.389144,199444],[37.769074,-122.389151,188093],
    [37.769132,-122.389157,199445],[37.769187,-122.389160,188094],
    [37.769243,-122.389170,199446],[37.769302,-122.389172,188095],
    [37.769364,-122.389176,199447],[37.769418,-122.389182,188096],
    [37.769474,-122.389189,199448],[37.769532,-122.389194,188097],
    [37.769588,-122.389201,199449]
  ]){
    const [x,z]=frame.position(lat,lon),cell=data.cells.get(key(x,z));
    if(!cell)continue;
    wells.push([x,z]);
    let duplicate=false;
    for(const part of data.cells.values()){
      if(part.trees.some(([u,v,s])=>s==='mapped'&&Math.hypot(u-x,v-z)<2))duplicate=true;
    }
    if(duplicate)continue;
    const palm=id>=199444;
    const plant=palm?
      {kind:'fanPalm',label:'Mexican fan palm',height:10.5,spread:.52}:
      {kind:'tree_round_b',label:'Hybrid strawberry tree',rise:.73,spread:.45,tint:'#54744e'};
    plant.footwayRadius=Math.max(.2,.75*plant.spread)+.2;
    if(data.treeFits(x,z,(palm?2.85:3.37)*plant.spread+.45))cell.trees.push([x,z,'mapped',plant]);
  }
  return wells;
}

// 1515 Third, SHoP ground plan sheet 31 and west / north elevations
// (SF Planning 2008.0850OFA-02 PDF pp.67, 76 and 79). Fractions measured
// from the two outer jambs and the step in the Third Street storefront.
// Opening heights, glazing tint and relief are estimates. No tenant plan.
const southFraction=(1206-949)/(1206-233);
function entryRuns(side,length){
  // Axis is south to north on Third, west to east on Pierpoint.
  const units=side==='lane'?
    [['lane-west',.092,2],['lane-east',.633,2]]:
    side==='south'?
    [['retail-south',(2636-2595)/563,2],['office',(2636-2381)/563,2]]:
    [['retail-3',450/1563,1],['retail-2',552/1563,1],['retail-1',693/1563,1],
     ['single-3',773/1563,1],['single-2',1101/1563,1],['single-1',1345/1563,1]];
  return units.map(([id,f,n])=>{
    const a=length*f,width=n===2?1.92:1.48;
    return {id,a,n,width,lo:a-width/2,hi:a+width/2};
  });
}
function laneElevation(b,kit){
  const {i,l,base,x,z,u,v,top,quad}=kit;
  const side=({0:'lane',3:'south',5:'north'})[i]??'return-'+i;
  if(!b.campusArt.lobbyOnly||!side)return false;
  const dx=(u-x)/l,dz=(v-z)/l,{p,band}=surface(x,z,dx,dz,kit);
  const runs=side.startsWith('return-')?[]:entryRuns(side,l),group='1515/'+side;
  const glass=finishBatch(kit,group),back=-1.34,head=base+3.18;
  const frame='#384449',cap='#ccb495',bronze='#a56e49';
  const face=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,h,d),p(c,h,d),p(c,y,d),t);
  const pane=(id,a,c,y,h)=>glass.face(id,p(a,y,0),p(a,h,0),p(c,h,0),p(c,y,0));
  // Fixed transparent lites span the full ground-floor frontage.
  face(0,l,base-9,base+.075,0,frame);
  for(const a of [0,l])quad(p(a,base,back),p(a,top,back),p(a,top,0),p(a,base,0),bronze);
  const office=runs.find(q=>q.id==='office');
  const sill=base+.075;
  const capAt=(a,c,h)=>quad(p(a,h,back),p(c,h,back),p(c,h,0),p(a,h,0),'#b0997d');
  capAt(0,l,sill);
  if(office){
    capAt(0,office.a+diningBay.x,top);
    capAt(office.a+diningBay.x+diningBay.width,l,top);
  }else capAt(0,l,top);
  band(l/2,head,0,l,.1,.11,bronze);
  band(l/2,top-.06,0,l,.12,.14,frame);
  const rail=(a,c)=>band((a+c)/2,base+.09,0,c-a,.09,.12,frame);
  let railStart=0;
  for(const {lo,hi} of runs){
    rail(railStart,lo);
    railStart=hi;
  }
  rail(railStart,l);
  let bay=0;
  function fixed(left,right){
    const count=Math.max(1,Math.round((right-left)/1.62));
    for(let k=0;k<count;k++){
      // Fit the address cassette beside the office jamb. Stop the
      // lower lite at its reveal and retain the continuous transom.
      // Third runs south to north. The 2025 southwest oblique places
      // the black marker between the retail and office pairs.
      const marker=office&&right===office.lo&&count>1;
      const cut=marker?office.a-2.28:right;
      const edge=j=>marker&&j<count?left+(cut-left)*j/(count-1):left+(right-left)*j/count;
      const a=edge(k),c=edge(k+1);
      const id='fixed/'+bay;
      if(bay%3===1&&(!office||Math.abs((a+c)/2-office.a)>4.1))band((a+c)/2,(top+base)/2,-.73,.18,top-base,.2,'#b6a792');
      if(marker&&k===count-1){
        pane(id,office.a-1.1,c,base+.075,head);
        face(a,office.a-1.1,base,head,0,frame);
      }else pane(id,a,c,base+.075,head);
      pane(id+'/upper',a,c,head,top-.06);
      band(a,(top+base)/2,0,.075,top-base,.115,frame);
      if(side==='lane'&&a>l*.72){
        for(let j=0;j<6;j++)band(a+(j+.5)*(c-a)/6,(top+base)/2,.12,.057,top-base,.16,bronze);
      }
      bay++;
    }
  }
  let cursor=0;
  for(const {id,a,lo,hi,width,n} of runs){
    fixed(cursor,lo);

    for(const edge of [lo,hi]){
      band(edge,(base+top)/2,.015,.105,top-base,.16,frame);

    }
    pane(id+'/upper',lo,hi,head,top-.06);
    if(id!=='office'){
      const [x,,z]=p(a,0,0),normal=Math.atan2(dz,-dx);
      // Suite 100 is on Third north of the office entrance. Use the first
      // existing bay beyond the setback (estimated from the mapped POIs).
      // https://plenteaus.net/ · https://www.latlong.net/poi/plentea-339907
      const tea=id==='retail-3';
      const unit=id==='retail-south'?
        {left:-a+.065,right:office.a-a-6.75,depth:19.6,corner:true,
          tint:'#346259',display:0,street:'Third Street',shopName:'Third 1'}:
        b.campusArt.units.get(id);
      const shop={...unit,x,z,normal,half:width/2,unit:!tea,
        id:tea?'sf-plentea':'sf-pierpoint-'+id,
        shopName:tea?'Plentea':unit.shopName};
      b.doors.push(officePair(kit.parent,shop,sill,true));
      kit.signs.push({name:shop.shopName,theme:{tint:tea?'#31544c':shop.tint},plaque:base+3.61,
        front:{a:x,c:z,nx:dz,nz:-dx,l:Math.min(3.2,shop.right-shop.left-.2)}});
    }
    if(id==='office'){
      b.doors.push(officePair(kit.parent,b.campusArt.exteriorEntry,base+.075,true));
      // 1515 marker and pin lights in SFGATE photograph 31006653.
      band(a-1.69,base+1.55,.093,1.18,3.1,.15,'#293039');
      for(const edge of [a-1.1,a-2.28])
        band(edge,base+1.55,.089,.034,3.1,.178,'#454e56');
      band(a-1.69,base+3.095,.093,1.18,.035,.17,'#505660');
      band(a-1.69,base+1.54,.174,1.16,.018,.02,'#768085');
      addressDigits(band,'1515',a-1.69,base+1.85,.19,.32,.264,'#f3f3e9');
      const lights=finishBatch(kit,'1515/soffit',true),y=top-.21;
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const t=a+s*(1.2+j*1.64);
        if(t-a>diningBay.x&&t-a<diningBay.x+diningBay.width)continue;
        // Keep the emitting lens just below its non-emitting housing.
        // Extend through gaps in the slats to the backing at top-.06.
        band(t,y+.081,1.14,.21,.158,.21,frame);
        lights.face(s+'/'+j,p(t-.07,y,1.07),p(t+.07,y,1.07),p(t+.07,y,1.21),p(t-.07,y,1.21));
      }
      const lamps=lights.mount(),grade=b.campusArt.grades.get(kit.parent);
      if(grade)entrancePaving(kit,p,a,grade,lamps);
    }
    cursor=hi;
  }
  fixed(cursor,l);
  band(l,(base+top)/2,0,.075,top-base,.115,frame);
  glass.mount();
  if(side==='lane')laneTrim(b,kit,p,band);
  return true;
}

function laneTrim(b,kit,p,band){
  const {l,base,top:head,tri}=kit,m=l/2,w=l/24;
  const bronze='#ae7148',over=b.campusArt.walk||0;
  const lining=(d,h,depth,t)=>band(m-over/2,head-h/2,d,l+over,h,depth,t);
  // Bronze returns frame a reflective strip next to the outer slats.
  lining(.84,.085,1.2,'#b8c4be');
  for(const d of [.3,1.43])lining(d,.14,.19,'#f9b851');
  for(let j=0;j<10;j++)lining(1.62+j*.145,.155,.112,j%3?'#edac5a':'#ffda86');
  for(let j=1;j<16;j++)band(j*l/16,head-.14,1.66,.036,.029,2.76,'#664737');
  // Secondary shadow boxes behind the fins, between bridge landings.
  for(const f of [0,1,3]){
    const y=base+firstRise+f*officeRise;
    for(const j of [1,5,10,14,20]){
      band(j*w,y+.78,.3,w*1.8,.14,.19,'#663e32');
      band(j*w,y+1.73,.32,w*1.8,.07,.12,'#efd8b2');
      for(const side of [-1,1])band((j+side*.85)*w,y+1.25,.31,.065,.92,.09,bronze);
    }
  }
  {
    // Preserve the east return. The west stone and planting share a site below.
    const a=m+11.3;
    band(a,base+.09,.48,7,.46,.85,'#a69a82');
    // Cast seat ends stay inside the existing planted margin.
    for(const end of [-1,1]){
      band(a+end*2.7,base+.385,.48,1.6,.13,.85,'#e3d5bc');
      band(a+end*2.7,base+.295,.9,1.54,.05,.025,'#675748');
    }
    band(a,base+.34,.48,3.78,.09,.74,'#445847');
    for(let j=0;j<24;j++){
      const t=a-1.66+j*.144,y=base+.64+.27*Math.sin(j*2.1)**2;
      for(const d of [-1,1])tri(p(t-.19,base+.34,.8),p(t+d*.23,y,.58+d*.16),
        p(t+.2,base+.34,.71),d>0?'#94a959':'#587c57');
    }
  }
}

function thirdWall(b,kit){
  const {i,l,base,wall,quad,courtyard}=kit;
  if(courtyard||l<.8)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,m=l/2,{p,band:full}=surface(x,z,dx,dz,kit);
  const cuts=kit.cuts??[];
  const band=(a,y,d,w,h,depth,c)=>withoutBridge(a-w/2,a+w/2,y-h/2,h,cuts,
    (l,r,b,H)=>full((l+r)/2,b+H/2,d,r-l,H,depth,c));
  const west=dz<-.92,south=dx<-.92,front=i===b.campusArt.edge;
  // The split F1 elevations are handled separately by laneElevation.
  const lane=dx>.92&&l>10;
  // Height bands supply glass only. Keep authored mullions and lobby lighting.
  const layers=b.campusArt.materials?.(i);
  const pane=(height,prior,shine=0)=>{
    if(!layers)return prior;
    const row=layers.find(q=>q[0]>=height*10);
    if(!row)return prior;
    return '#'+row.slice(4).map(v=>Math.min(255,Math.max(0,v+shine)).toString(16).padStart(2,'0')).join('');
  };
  const main=b.campusArt.edge>=0;
  const bronze=main?'#ac6842':'#855942',brass='#d6a261',dark='#253342',cap='#dbc5ac';
  // Six occupied storeys (SHoP). Keep the terrace screen above F6
  // distinct from office glazing, even when the rooftop tiers stream in.
  const fitted=main&&b.levels===6&&wall-base>=31;
  const lobby=base+(fitted?firstRise:5.2),rows=b.levels-1;
  const step=fitted?officeRise:(wall-.62-lobby)/rows,top=lobby+rows*step;
  const n=Math.max(1,Math.round(l/(west?1.6:2.15))),w=l/n;
  // One plane of adjacent, non-overlapping panes and rails. The gaps
  // reveal dark gasket lines in the original solid, including at night.
  const face=(a,c,y,h,t)=>withoutBridge(a,c,y,h,cuts,(l,r,b,H)=>
    quad(p(l,b,.19),p(l,b+H,.19),p(r,b+H,.19),p(r,b,.19),t));
  if(!b.campusArt.lobbyOnly){
    const glass=['#496577','#678796','#96b7bd','#aecbd0','#628398'];
    for(let k=0;k<rows;k++){
      const y=lobby+k*step;
      // A return under each pane closes the space from the floor
      // edge to the outboard glass, including under the bronze blades.
      if(kit.clearPanes){
        band(m,y-.085,.055,l,.16,.33,bronze);
        if(!front&&!west)band(m,y+.27,.19,l,.26,.18,dark);
      }
      face(0,l,y,.14,bronze);
      for(let j=0;j<n;j++){
        const a=j*w,c=a+w;
        if(kit.clearPanes){
          withoutBridge(a,c,y+.14,step-.14,cuts,(left,right,lo,h)=>
            kit.clearPanes.face(k+'/'+j+'/'+left+'/'+lo,p(left,lo,.19),p(left,lo+h,.19),p(right,lo+h,.19),p(right,lo,.19)));
          continue;
        }
        const screen=south&&c<l-6;
        const tone=screen?['#536179','#303d50','#a6b9cd','#414c60','#93abc5'][k%5]:
          glass[(Math.floor((j+2*k)/5)+k+i)%5];
        if(!lane){
          face(a+.055,c-.055,y+.14,step-.14,screen?tone:pane(y-base+step*.5,tone));
          continue;
        }
        // At the steep angle under the spans, the floor return and the
        // vertical caps should still read separately from the sky glass.
        // Subdivide each pane in place instead of stacking decal planes.
        const left=a+.05,right=c-.05,rail=y+step*.29;
        const reflection=pane(y-base+step*.65,['#65a1b7','#94cbd5','#789faf','#bbe0df','#80b4c7'][(j+3*k)%5]);
        face(left,right,y+.14,rail-y-.14,pane(y-base+.5,j%3?'#46657a':'#354f61',-10));
        if(cuts.some(q=>q.y===y&&left<q.a+q.half&&right>q.a-q.half)){
          face(left,right,rail,y+step-rail,reflection);
          continue;
        }
        const A=p(left,y+step,.19),B=p(right,y+step,.19);
        const C=p(right,rail,.19),D=p(left,rail,.19);
        if((j+k)%4===1){
          kit.tri(A,B,D,pane(y-base+step*.65,'#d1e7df',18));
          kit.tri(B,C,D,reflection);
        }else quad(A,B,C,D,reflection);
      }
      // North elevation, SF Planning 2008.0850OFA-02 p.79. Group fine
      // teak slats at game scale, leaving the upper bridge bays glazed.
      if(front&&main){
        const start=k===0?0:k===1?l*.24:k===2?l*.2:l*.68;
        for(let r=0;r<12;r++){
          const h=y+.27+r*step/12;
          withoutBridge(start,l,h,.085,cuts,(a,b,y,H)=>
            quad(p(a,y,.216),p(a,y+H,.216),p(b,y+H,.216),p(b,y,.216),r%3?'#b4784f':'#e1a66d'));
        }
      }
      if(lane){
        band(m,y+.07,.28,l,.14,.26,dark);
        band(m,y+step*.29,.27,l,.082,.13,cap);
        band(m,y+step-.17,.26,l,.08,.11,bronze);

      }
    }
    // Projecting bronze blades, deep champagne corner posts and cornice.
    // The transparent curtain wall needs a frame even on the service
    // elevations. Keep the deep projecting fins on the public faces.
    for(let j=1;j<n;j++){
      if((south&&j*w<l-6)||!(west||front||south||lane)){
        if(kit.clearPanes)band(j*w,(top+lobby)/2,.19,.105,top-lobby,.21,dark);
        continue;
      }
      if(main&&(west||front)){
        const depth=j%3===0?.52:j%3===1?.35:.42;
        band(j*w,(top+lobby)/2,.13+depth/2,.115,top-lobby,depth,j%2?bronze:'#ce8450');
        band(j*w,(top+lobby)/2,.15+depth,.12,top-lobby,.04,'#f0b873');
      }else band(j*w,(top+lobby)/2,.32,.1,top-lobby,.39,j%3?bronze:brass);
      if(lane&&!front&&j%3===0)band(j*w,(top+lobby)/2,.55,.15,top-lobby,.1,cap);
    }
    if(fitted){
      face(0,l,top,wall-top-.62,'#46535b');
      band(m,top+.08,.22,l,.16,.39,bronze);
      const clear=wall-top-.78;
      for(let j=0;j<=n;j++)band(j*w,top+.16+clear/2,.27,.12,clear,.21,brass);
      for(let j=1;j<8;j++)band(m,top+.16+j*clear/8,.26,l,.065,.14,'#697578');
    }
    band(m,wall-.31,.21,l,.62,.48,cap);
    if(l>4)band(.15,(top+lobby)/2,.31,.3,top-lobby,.49,cap);
    const depth=front?3.1:(west&&b.lift ? .24 : 1.05);
    band(m,lobby-.4,depth/2,l,.8,depth,bronze);
    band(m,lobby-.74,depth+.08,l,.12,.16,brass);
    if(main&&(front||west)){
      const bays=Math.round(l/2.8),pitch=l/bays;
      for(let j=0;j<bays;j++)
        band((j+.5)*pitch,lobby-.36,depth+.022,pitch-.035,.625,.044,
          ['#cc8147','#db9452','#d58a48','#c77c46'][j%4]);
      band(m,lobby-.665,depth+.062,l,.04,.055,'#ffcf79');
    }
    if(b.lift&&front){
      band(-.022,lobby-.36,depth/2,.044,.625,depth,'#de9351');
      band(-.04,lobby-.735,depth/2,.08,.13,depth,'#ffc873');
    }
    if(b.lift)return;
  }
  const head=b.campusArt.lobbyOnly||fitted?base+4.4:lobby-.8;
  const corner=!b.campusArt.lobbyOnly&&b.campusArt.edge>=0&&!b.lift&&(front||west);
  if(corner)pierpointGlass({p,band},kit,l,front,pane);
  for(let j=0;j<n;j++){
    const a=j*w;
    if(corner&&(front||j>=n-15))continue;
    if(lane){
      face(a+.06,a+w-.06,base-.45,3.65,j%2?'#557e90':'#7498a2');
      face(a+.06,a+w-.06,base+3.2,head-base-3.2,'#94b9c1');
      band(a+.05,base+2,.29,.11,4.8,.25,bronze);
      band(a+w/2,base+3.2,.28,w,.1,.12,cap);
    }else face(a+.06,a+w-.06,base-.45,head-base+.45,j%4?'#213541':'#455560');
  }
  if(south&&l>14){
    // Paired splayed supports behind the Warriors Way fascia.
    for(let a=4;a<l-7;a+=7)for(const s of [-1,1]){
      const c=a+s*1.65;
      quad(p(c-.2,base-.2,.38),p(a+s*.22-.2,head,.38),p(a+s*.22+.2,head,.38),p(c+.2,base-.2,.38),'#6b6160');
    }
  }
  if(!front)return;
  // Continue the Pierpoint lining past the recessed storefront to the
  // original Third Street corner. Only the upper shell owns the end cap.
  const over=b.campusArt.walk||0;
  const lining=(d,h,depth,t)=>band(m-over/2,head-h/2,d,l+over,h,depth,t);
  // Bronze returns frame a reflective strip next to the outer slats.
  lining(.84,.085,1.2,'#b8c4be');
  for(const d of [.3,1.43])lining(d,.14,.19,'#f9b851');
  for(let j=0;j<10;j++)lining(1.62+j*.145,.155,.112,j%3?'#edac5a':'#ffda86');
  for(let j=1;j<16;j++)band(j*l/16,head-.14,1.66,.036,.029,2.76,'#664737');
  const back=kit.open ? -1.64 : .15;
  band(m,base+2,back,6.2,4,.14,'#865c3c');
  for(let j=0;j<4;j++){
    const a=m+(j-1.5)*1.39;
    band(a,base+1.7,back+.14,1.3,3.4,.08,j%2?'#485d61':'#344950');
    band(a+(j%2?-.49:.49),base+1.28,.76,.065,1.04,.12,cap);
  }
  // Dark, narrow address panel beside the glazing, SFGATE 31006653.
  band(m+3.99,base+1.55,.84,1.18,3.1,.15,'#293039');
  band(m+3.99,base+1.54,.925,1.16,.018,.02,'#768085');
  addressDigits(band,'1515',m+3.99,base+1.85,.934,.32,.264,'#f3f3e9');
  // Unregistered fallback skin. No doorway at the Pierpoint grade datum.
}


// Pierpoint Lane, westward view, Santiago Mejia / SF Chronicle, 4 May 2021.
// https://www.sfchronicle.com/local/article/Uber-delivers-a-surprise-San-Francisco-s-16146203.php
// Bronze stairs on the north terrace are distinct from 1515's south-side lobby.
// Street panes stand outside the existing shallow reveal and collision rim.
function pierpointGlass({band,p},kit,l,front,pane){
  const {base,wall,quad,tri}=kit;
  const width=front?l:l*Math.min(1,15/Math.round(l/1.6)),start=l-width;
  const n=front?24:14,w=width/n,mid=l/2;
  const panes=finishBatch(kit.fixtureKit,front?'1515/lane':'1515/third');
  const lights=front?finishBatch(kit.fixtureKit,'1515/soffit',true):null;
  const rear=kit.open ? -1.52 : .105;
  const pale='#ffdf9f',bronze='#ae7148',dark='#343e47';
  const panel=(a,c,y,h,d,t)=>quad(p(a,y,d),p(a,y+h,d),p(c,y+h,d),p(c,y,d),t);
  if(kit.open){
    panel(0,l,base-9,9,0,dark);
    for(const a of [0,l])quad(p(a,base,rear),p(a,base+4.4,rear),p(a,base+4.4,.63),p(a,base,.63),bronze);
    for(const h of [base+.09,base+4.4])quad(p(0,h,rear),p(l,h,rear),p(l,h,.63),p(0,h,.63),'#bea886');
    panel(mid-2*w,mid+2*w,base,4.4,rear-.25,dark);
    panes.face('header',p(mid-2*w,base+3.48,.63),p(mid-2*w,base+4.36,.63),
      p(mid+2*w,base+4.36,.63),p(mid+2*w,base+3.48,.63));
  }
  for(let j=0;j<n;j++){
    const a=start+j*w,c=a+w;
    if(front&&j>=10&&j<14){
      const left=mid+(j-12)*1.39,right=left+1.39;
      panes.face(j,p(left,base,.63),p(left,base+3.4,.63),p(right,base+3.4,.63),p(right,base,.63));
      band(left,base+1.7,.63,.075,3.4,.1,dark);
      if(j===13)band(right,base+1.7,.63,.075,3.4,.1,dark);
      continue;
    }
    panes.face(j,p(a,base,.63),p(a,base+4.36,.63),p(c,base+4.36,.63),p(c,base,.63));

    // Pale floor and overhead returns recede to the back of the glass.
    panel(a,c,base-.6,3.88,rear,pane(2,['#507581','#709497','#66838c','#415d67'][j%4]));
    panel(a,c,base+3.28,1.12,rear,j%3?'#a47b55':'#d4ab72');
    if(!kit.open)quad(p(a,base+.09,.13),p(c,base+.09,.13),p(c,base+.09,.74),p(a,base+.09,.74),'#bea886');
    band(a+w*.5,base+3.76,.24,w*.75,.085,.14,pale);
    if(j%3===1)band(a+w*.28,base+1.92,.33,.21,4.24,.22,'#dfc19b');
    // Short angled glints leave an unobstructed view between the posts.
    const y=base+2.45+(j%3)*.18;
    tri(p(a+.06,y,.57),p(a+.06,base+3.26,.57),p(c-.08,base+3.26,.57),pane(3,'#abc9cb',24));
    band(a+.05,base+1.96,.66,.09,4.84,.14,dark);
    band(a+w/2,base+3.32,.66,w,.1,.14,bronze);
  }
  panes.mount();
  if(!front)return;
  // Recessed pin lights visible above the 1515 address panel, SFGATE
  // 31006653. Count and spacing are estimated. Only the lenses emit.
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const a=mid+s*(1.2+j*1.64),y=base+4.2;
    band(a,y+.04,1.14,.21,.075,.21,dark);
    lights.face(s+'/'+j,p(a-.07,y,1.07),p(a+.07,y,1.07),p(a+.07,y,1.21),p(a-.07,y,1.21));
  }
  const lamps=lights.mount();
  if(kit.grade)entrancePaving(kit.fixtureKit,p,mid,kit.grade,lamps);
  band(mid,base+3.44,.63,5.64,.08,.1,dark);
  for(const side of [-1,1]){
    const lo=2.78,hi=2*w;
    if(hi<=lo)continue;
    const a=mid+side*lo,c=mid+side*hi;
    panel(Math.min(a,c),Math.max(a,c),base,3.4,.56,bronze);
  }
  // Secondary shadow boxes behind the fins, between bridge landings.
  for(const f of [0,1,3]){
    const y=base+firstRise+f*officeRise;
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
    // Cast seat ends stay inside the existing planted margin.
    for(const end of [-1,1]){
      band(a+end*2.7,base+.385,.48,1.6,.13,.85,'#e3d5bc');
      band(a+end*2.7,base+.295,.9,1.54,.05,.025,'#675748');
    }
    band(a,base+.34,.48,3.78,.09,.74,'#445847');
    for(let j=0;j<24;j++){
      const t=a-1.66+j*.144,y=base+.64+.27*Math.sin(j*2.1)**2;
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


// Pierpoint Lane, south edge at 1515. Surfacedesign photographs
// uber2106-131-edit (seated figure, rough face), 139-edit (reverse view
// toward Third) and 118 (low planting and the two distinct bridge spans).
// https://www.sdisf.com/pierpoint-lane
// https://metropolismag.com/projects/wandering-through-uber-hqs-secret-garden/
// Montana Elk Mountain sandstone. Fit within the existing western bay of
// the mapped F1 wall, OpenFreeMap 14/2621/6333. Length, bedding,
// species mix and offsets estimated. Use one site owner for both the
// physical seat and its interaction. No new plaza or walk-height layer.
function westLaneSeat(west,tx,tz,frontage,grade,kit,store,offset){
  const {p,yaw,band}=surface(west[0],west[1],tx,tz,kit);
  const mid=frontage/2-9,half=3.2,front=2.05,back=1.22;
  const at=(a,d)=>{
    const [x,,z]=p(mid+a,0,d);
    return grade(x,z)+.09;
  };
  const y=at(0,front);
  if(!Number.isFinite(y))return;
  const top=y+.45;
  // The dressed seat stops at a bevel. The split face has shallow
  // irregular breaks across the grain. Each stone face owns its edges.
  let seed=1515;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const slices=[];
  let bottom=y-.2;
  for(let i=0;i<=24;i++){
    const a=half*(i/12-1),foot=Math.min(y,at(a,front),at(a,back))-.13;
    if(!Number.isFinite(foot))return;
    bottom=Math.min(bottom,foot);
    const point=(h,d)=>p(mid+a,h,d);
    slices.push([point(foot,back),point(top,back),point(top,front-.055),
      point(top-.048,front-.014*rand()),point(y+.28+.036*rand(),front-.044*rand()),
      point(y+.13+.04*rand(),front-.057*rand()),point(foot,front-.025)]);
  }
  for(let i=1;i<slices.length;i++){
    const l=slices[i-1],r=slices[i];
    for(let j=0;j<6;j++){
      const tint=j===0?'#92745c':j===1?'#c5aa83':j===2?'#d6bb95':
        ['#997152','#a97e5e','#ad8562','#996e51','#b28d68'][Math.floor(rand()*5)];
      kit.quad(l[j],r[j],r[j+1],l[j+1],tint);
    }
  }
  for(const k of [-1,1]){
    const row=k<0?slices[0]:slices.at(-1);
    const center=p(mid+k*half,y+.22,(front+back)/2);
    for(let j=0;j<row.length;j++){
      const a=row[j],b=row[(j+1)%row.length];
      kit.tri(center,k<0?a:b,k<0?b:a,'#ad8b6a');
    }
  }
  // A bed of narrow blades and silver flower spikes behind the stone.
  // Stop below the transoms and inside the ends of the existing bay.
  band(mid,(bottom+y+.05)/2,.74,half*2,y+.05-bottom,.96,'#594836');
  for(let i=0;i<46;i++){
    const a=mid-3+i*6/45,d=.56+.38*rand(),rise=.31+.38*rand();
    for(let n=0;n<7;n++){
      const q=n*2.4+i,x=.18*Math.sin(q),z=.16*Math.cos(q);
      const h=y+.05+rise*(.56+.44*rand());
      const left=p(a-.04,y+.05,d),right=p(a+.04,y+.05,d);
      const tip=p(a+x,h,d+z);
      const tint=['#557349','#798e62','#849477','#405c40'][(i+n)%4];
      kit.tri(left,tip,right,tint);
      kit.tri(right,tip,left,tint);
      if(n===0||n===3)band(a+x,h+.05,d+z,.023,.14,.025,'#d2d1af');
    }
  }
  if(!store||!offset)return;
  const [x,,z]=p(mid,y,(front+.26)/2);
  store.add(solid(offset.x+x,offset.z+z,half,(front-.26)/2,yaw,
    offset.y+bottom,offset.y+top,'thing',{noGrip:true}));
  // The sitting line is 17 cm behind the lip. stand() advances
  // .55 m plus radius toward the promenade, clearing that lip by .38 m.
  pierpointSeat(kit,offset,p(mid,y,front-.17),yaw,2*half-.12,top-y);
}

// June 2025 southwest oblique, Wikimedia File:1515_Third_Street.jpg.
// The utility cabinet and two circular stands are south of palm 199444.
// Estimated offsets from the south jamb, in the curb strip only.
function thirdHardware([x,z],[u,v],ground,kit,store,offset){
  const l=Math.hypot(u-x,v-z),{p,band,yaw}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const d=7.04;
  const point=a=>{
    const [x,,z]=p(a,0,d);
    return [x,ground(x,z)+.087,z];
  };
  const [cx,y,cz]=point(7.43);
  if(!Number.isFinite(y))return;
  band(7.43,y+.06,d,1.27,.2,.83,'#959689');
  band(7.43,y+.91,d,1.19,1.58,.74,'#515951');
  band(7.43,y+1.73,d,1.24,.07,.8,'#717971');
  for(const side of [-1,1]){
    band(7.43+side*.29,y+.91,d+.378,.565,1.53,.023,'#60675f');
    band(7.43+side*.06,y+.78,d+.419,.024,.23,.038,'#b2b6ae');
  }
  if(store)store.add(solid(offset.x+cx,offset.z+cz,.635,.422,yaw,
    offset.y+y-.04,offset.y+y+1.765,'thing'));
  for(const a of [5.16,6.2]){
    const [rx,h,rz]=point(a);
    if(!Number.isFinite(h))continue;
    // Sweep a small tube, leaving the middle of each hoop open.
    const ring=(i,j)=>{
      const t=(i/22-.5)*4.4,q=j*Math.PI/3,r=.443+.027*Math.cos(q);
      return p(a+r*Math.sin(t),h+.246+r*Math.cos(t),d+.027*Math.sin(q));
    };
    for(let i=0;i<22;i++)for(let j=0;j<6;j++)
      kit.quad(ring(i,j),ring(i+1,j),ring(i+1,j+1),ring(i,j+1),'#c5caca');
    if(store)store.add(solid(offset.x+rx,offset.z+rz,.47,.04,yaw,offset.y+h-.025,offset.y+h+.716,'thing'));
  }
}

// Third St's covered walk widens from 12 ft to 21 ft 6 in.
// https://sfplanning.s3.amazonaws.com/commissions/cpcpackets/2008.0850OFA-02%20UBER.pdf#page=5
// Keep the four upper corners and landing positions. Only the street-level
// west wall steps back. The lower roof surfaces are quantized approximations
// of the surveyed relief, not an atrium extending to street level.
// Use the two existing mapped spans and the actual streamed wall datums.
// The span centre is projected separately onto each slightly skewed face.
function officeLinks(data,house){
  let tower;
  const bridges=[];
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.campusArt?.wall===towerWall)tower=b;
    if(b.campusArt?.officeSpan)bridges.push(b);
  }
  if(!tower||!bridges.length)return;
  // Each long edge meets the opposite buildings at different offsets.
  // Intersect both edges with the real curtain walls, retaining the
  // original winding and the two independent diagonal bearings.
  const face=(r,dir)=>r.map((p,i)=>[p,r[(i+1)%r.length]])
    .filter(([[x],[u]])=>Math.abs(u-x)>30)
    .sort((a,b)=>dir*(a[0][1]-b[0][1]))[0];
  const north=face(tower.rim[0],-1),south=face(house.rim[0],1);
  if(!north||!south)return;
  const meet=([x,z],[u,v],[[a,b],[c,d]])=>{
    const t=((a-x)*(d-b)-(b-z)*(c-a))/((u-x)*(d-b)-(v-z)*(c-a));
    return [x+t*(u-x),z+t*(v-z)];
  };
  const links=[];
  for(const bridge of bridges){
    const r=bridge.rim[0],ring=r.map((p,j)=>{
      const other=r[(j+1)%4],q=Math.abs(p[1]-other[1])>10?other:r[(j+3)%4];
      return meet(p,q,p[1]<q[1]?north:south);
    });
    const ends=ring.slice().sort((a,b)=>a[1]-b[1]);
    const [nw,ne]=ends.slice(0,2).sort((a,b)=>a[0]-b[0]);
    const [sw,se]=ends.slice(2).sort((a,b)=>a[0]-b[0]);
    if(!ring.every(([x,z])=>Number.isFinite(x+z)))continue;
    bridge.rim=[ring];
    bridge.campusArt.deck=[nw,ne,se,sw];
    links.push({i:bridge.campusArt.upper?5:3,ring:[nw,ne,se,sw]});
  }
  const campus={links,owners:new Map(),north:tower.rim[0],south:house.rim[0]};
  tower.campusArt.campus=house.campusArt.campus=campus;
}

// Split an axis-aligned facade strip at a physical bridge landing. Only
// the walls at the ends are cut. The bridge sides retain their own glass.
function bridgeCuts(campus,x,z,dx,dz,base){
  return (campus?.links??[]).map(q=>{
    const end=dx<0?q.ring.slice(0,2):q.ring.slice(2);
    const [l,r]=end.map(([u,v])=>(u-x)*dx+(v-z)*dz);
    return {a:(l+r)/2,half:Math.abs(r-l)/2+.08,y:base+firstRise+(q.i-1)*officeRise};
  });
}
function withoutBridge(a,b,y,h,cuts,draw){
  const cut=cuts.find(q=>y<q.y+3.28&&y+h>q.y&&a<q.a+q.half&&b>q.a-q.half);
  if(!cut)return draw(a,b,y,h);
  const l=Math.max(a,cut.a-cut.half),r=Math.min(b,cut.a+cut.half);
  if(l>a)draw(a,l,y,h);
  if(r<b)draw(r,b,y,h);
  if(y<cut.y)draw(l,r,y,cut.y-y);
  if(y+h>cut.y+3.28)draw(l,r,cut.y+3.28,y+h-cut.y-3.28);
}

function thirdVolumes(data,h,wells){
  const outer=h.rim[0],art=h.campusArt,i=art.edge;
  if(h.rim.length!==1||outer.length!==4||art.reverse)return;
  const [a,b,c,d]=outer.map((_,k)=>outer[(k+i)%4]);
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]),length=Math.hypot(d[0]-a[0],d[1]-a[1]);
  if(b[0]-a[0]<43||width>47||d[1]-a[1]<80||length>86)return;
  const cell=[...data.cells.values()].find(p=>p.houses.includes(h));
  if(!cell)return;
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const at=(u,v)=>mix(mix(a,b,u/width),mix(d,c,u/width),v/length);
  const walk=9.5*.3048,soffit=4.4,roof=32.6;
  // The west wall steps back another five feet at the southern lobby.
  // Rotate only this new F1 ring to start at the Pierpoint end. Preserve
  // upper indices, material samples, and both bridge attachment points.
  const turn=length*(1-southFraction),deep=walk+5*.3048;
  if(art.campus)art.campus.southEdge=length-entryRuns('south',length-turn).find(r=>r.id==='office').a;
  const doorV=length-entryRuns('south',length-turn).find(r=>r.id==='office').a;
  if(art.campus)art.campus.storefrontTurn=doorV-turn;
  const bayStart=doorV-diningBay.x-diningBay.width,bayEnd=doorV-diningBay.x;
  const ground=[at(walk,0),b,c,at(deep,length),at(deep,turn),at(walk,turn)];
  // Estimated individual shop bays. No unverified business attribution.
  const units=art.units=new Map(),shops=[];
  for(const side of ['lane','north']){
    const lane=side==='lane',l=lane?width-walk:turn;
    const entries=entryRuns(side,l);
    for(const [i,{id,a}] of entries.entries()){
      const span=lane?6:Math.min(5.4,...entries.filter(r=>r.id!==id).map(r=>Math.abs(a-r.a)-.16));
      const depth=lane?4.8:5.35;
      const tint=['#346259','#8b4436','#38566e','#7f693e'][(i+(lane?2:0))%4];
      units.set(id,{display:(i+(lane?2:0))%4,left:-span/2,right:span/2,depth,tint,street:lane?'Pierpoint Lane':'Third Street',
        shopName:(lane?'Pierpoint ':'Third ')+(i+1)});
      shops.push(lane?[doorV-depth,a+walk-deep-span/2,depth,span]:
        [doorV-turn+a-span/2,walk-deep,span,depth]);
    }
  }
  art.shops=shops;
  const [x,z]=at((walk+width)/2,0);
  // Sample the perimeter once per bake. Both connected buildings and
  // their bridges need the same level deck above the underlying terrain.
  const anchor={x,z,supportPoints:[...outer,...ground]};
  // The split volumes, bridge heights and north facade use one datum.
  // Preserve the actual XZ footprints and independent wall origins.
  for(const part of data.cells.values())for(const near of part.houses){
    if(near.campusArt?.wall===towerWall)anchor.supportPoints.push(...near.rim[0]);
    if(near.campusArt?.wall===towerWall||near.campusArt?.drawElevation&&
       typeof near.campusArt.upper==='boolean'&&Math.hypot(x-near.x,z-near.z)<40)near.anchor=anchor;
  }
  // SHoP sheet 31 and Surfacedesign views 057/139. Join the two
  // Pierpoint storefront pairs to the public promenade, ending at glass.
  // Share the actual F1 edge, never the projecting upper floor.
  const [west,east]=ground;
  const frontage=Math.hypot(east[0]-west[0],east[1]-west[1]);
  const tx=(east[0]-west[0])/frontage,tz=(east[1]-west[1])/frontage;
  const along=(x,z)=>(x-west[0])*tx+(z-west[1])*tz;
  const out=(x,z)=>(x-west[0])*tz-(z-west[1])*tx;
  for(const part of data.cells.values())for(const site of part.sites){
    if(site.draw!==pierpointStrip||!site.first)continue;
    for(const strip of site.strips){
      if(strip.branch)continue;
      strip.apron={west,frontage,tx,tz,along,out};
    }
  }
  // Site geometry receives the streamed grade before wall decoration.
  const grades=new WeakMap();
  // Carry the public pavement round the north corner. The outer edge
  // overlaps sidewalk way 675897306, not the carriageway. The recessed
  // southern bay reaches the same walk, with a wider sheltered section.
  const prior=data.mask.paving;
  const ux=(d[0]-a[0])/length,uz=(d[1]-a[1])/length;
  const curb=-3.6;
  const cuts=wells.map(([px,pz])=>[(px-a[0])*uz-(pz-a[1])*ux,(px-a[0])*ux+(pz-a[1])*uz]);
  data.mask.paving=(px,pz)=>{
    const along=(px-a[0])*ux+(pz-a[1])*uz;
    const across=(px-a[0])*uz-(pz-a[1])*ux;
    if(cuts.some(([u,v])=>Math.abs(u-across)<.65&&Math.abs(v-along)<.65))return !!prior?.(px,pz);
    return along>=-2.5&&along<length&&across>=curb&&across<=(along<turn?walk:deep)||!!prior?.(px,pz);
  };
  cell.sites.push({kind:'monument',x,z,draw(_,grade,kit,store,offset){
    const {parent,quad}=kit;
    if(parent)grades.set(parent,grade);
    thirdHardware(ground[3],ground[4],grade,kit,store,offset);
    westLaneSeat(west,tx,tz,frontage,grade,kit,store,offset);
    const point=(u,v)=>{
      const [px,pz]=at(u,v);
      return [px,grade(px,pz)+.087,pz];
    };
    for(const [start,end,inside] of [[-2.5,turn,walk],[turn,length,deep]]){
      const count=Math.ceil((end-start)/1.25);
      for(let k=0;k<count;k++){
        const v=start+(end-start)*k/count,t=start+(end-start)*(k+1)/count;
        for(const [left,right,colour] of [[curb,curb+.16,'#97999e'],[curb+.16,-.12,'#bdbcb7'],[-.12,0,'#97999e'],[0,inside,'#b5a89c']]){
          const corners=[point(left,v),point(left,t),point(right,t),point(right,v)];
          if(corners.every(q=>Number.isFinite(q[1])))quad(...corners,colour);
        }
      }
    }
    // Keep planting beds flush and clear of the curb lip. The well
    // survives when a late route or roof check suppresses its crown.
    for(const [u,v] of cuts){
      const lo=Math.max(curb+.16,u-.762),hi=lo+1.524;
      for(const [l,r,near,far,t] of [[lo,hi,-.762,.762,'#68635b'],
        [lo+.055,hi-.055,-.707,.707,'#584938']]){
        const corners=[point(l,v+near),point(l,v+far),point(r,v+far),point(r,v+near)];
        for(const q of corners)q[1]+=l===lo ? .013 : .019;
        if(corners.every(q=>Number.isFinite(q[1])))quad(...corners,t);
      }
    }
    if(!store)return;
    const base=grade(x,z)+offset.y;
    if(!Number.isFinite(base))return;
    // The district already registers the full closed F1 perimeter.
    // Only project collision for objects standing proud of the panes.
    function projection(edge){
      const [u,v]=ground[edge],[r,t]=ground[edge+1],l=Math.hypot(r-u,t-v);
      const {p,yaw}=surface(u,v,(r-u)/l,(t-v)/l,{});
      const barrier=(a,d,w,depth,top)=>{
        const [px,,pz]=p(a,0,d);
        store.add(solid(offset.x+px,offset.z+pz,w/2,depth/2,yaw,base-.35,base+top,'smooth'));
      };
      return {l,barrier,p,yaw};
    }
    const lane=projection(0),south=projection(3);
    {
      const mid=lane.l/2+11.3;
      lane.barrier(mid,.48,7,.85,.46);
      // Cast ends in laneTrim. Leave the planted middle unseatable.
      for(const end of [-1,1]){
        const at=lane.p(mid+end*2.7,base-offset.y,.55);
        pierpointSeat(kit,offset,at,lane.yaw,1.6,.45);
      }
    }
    const office=entryRuns('south',south.l).find(q=>q.id==='office');
    south.barrier(office.a-1.69,.093,1.18,.15,3.1);
  }});
  art.grades=grades;
  const cut=(u,v,r,s)=>[at(u,v),at(u,s),at(r,s),at(r,v)];
  const common={x:h.x,z:h.z,anchor,shape:'flat',tiered:true,unknown:false,
    pitched:false,part:'band',levels:1,colour:h.colour,metadata:h.metadata};
  let lift=soffit;
  const tier=(height,holes,tile)=>{
    const first=lift===soffit;
    const area=holes.reduce((s,[u,v,r,t])=>s+(r-u)*(t-v),0);
    cell.houses.push({...common,height,lift,tile,size:h.size-area,
      rim:[outer,...holes.map(rect=>cut(...rect))],
      campusArt:{edge:i,materials:art.materials,wall:first?upper:reveal,
          roof:officeRoof,drawElevation:first?upperLane:undefined}});
    lift=height;
  };
  tier(27.1,[],'#847f73');
  // A single plant enclosure above F6 leaves the two vertical cores clear.
  tier(roof,[],'#aaa9a4');
  Object.assign(h,{anchor,rim:[ground],height:soffit,levels:1,size:Math.abs(ground.reduce((sum,[x,z],j)=>{
      const [u,v]=ground[(j+1)%ground.length];return sum+x*v-u*z;
    },0))/2,
    campusArt:{...art,edge:0,drawElevation:laneElevation,roof:officeDeck,lobbyOnly:true,walk,roofLevel:roof}});
  // The first-floor cap is internal. Leave the stairwell open between
  // the lobby and dining floor. The room owns the finished slab there.
  function officeDeck(b,cap,{quad}){
    const door=entryRuns('south',length-turn).find(r=>r.id==='office');
    // F2 is already the ceiling over the lobby. Keep the exposed
    // perimeter soffit only, leaving both shafts and the overlook clear.
    const start=length-door.a;
    function patch(left,right,near,far){
      if(right<=left||far<=near)return;
      const point=(x,z)=>{const [u,v]=at(x,z);return [u,cap,v]};
      quad(point(left,near),point(left,far),point(right,far),point(right,near),'#c6c3bc');
    }
    patch(walk,deep,0,turn);
    patch(deep+38,width,0,length);
    patch(deep,deep+38,start+8,length);
    return {ownsDeck:true,clipped:true,top:cap,height:()=>cap};
  }
  // Only the first upper part paints the continuous skin. Each higher part
  // owns its collision ring, roof surface and the exposed inside of the cut.
  function upperLane(part,kit){
    const dx=(kit.u-kit.x)/kit.l,dz=(kit.v-kit.z)/kit.l;
    const cuts=kit.i===i?bridgeCuts(art.campus,kit.x,kit.z,dx,dz,kit.base-soffit):[];
    const clearPanes=finishBatch(kit,'1515/upper/'+kit.i);
    upper(part,{...kit,cuts,clearPanes,wall:kit.top});
    clearPanes.mount();
    return true;
  }
  function upper(part,kit){
    const base=kit.base-soffit;
    thirdWall({...part,levels:6},{...kit,base,wall:base+roof});
    if(kit.i!==(i+3)%4)return;
    // Third Street soffit, SHoP project photo 007. Approximate the
    // mirrored recess with folded cheeks below the intact slab.
    const pt=(u,v,h)=>{const [x,z]=at(u,v);return [x,kit.base-h,z]};
    // Open the soffit as well as the finished floor over Third Street.
    function strip(u,r,h,t,paint,start=0,end=length){
      const piece=(a,b)=>{if(b>a)kit.quad(pt(u,a,h),pt(r,a,t),pt(r,b,t),pt(u,b,h),paint)};
      piece(start,Math.min(end,bayStart));
      piece(Math.max(start,bayEnd),end);
    }
    strip(0,1.42,.025,.025,'#503729');
    for(let j=0;j<10;j++){
      const u=.025+j*.14;
      strip(u,u+.106,.128,.128,j%3?'#e6a557':'#ffcb7d');
      strip(u+.106,u+.106,.128,.025,'#92603a');
    }
    strip(1.42,1.76,.13,.035,'#f8b14b');
    strip(walk-.44,walk,.035,.13,'#ffcf81');
    strip(walk,deep,.06,.06,'#977453',turn,length);
    for(let j=0;j<8;j++)strip(walk+.19*j,walk+.19*j+.12,.128,.128,'#e1a85c',turn,length);
    const bays=Math.round(length/2.8),pitch=length/bays;
    for(let j=0;j<bays;j++){
      const v=j*pitch;
      strip(1.76,walk-.44,.035,.035,j%3?'#b9c9c7':'#e1d5ba',v,v+pitch);
      strip(0,walk,.14,.14,'#644535',v,v+.036);
      strip(.61,.8,.134,.134,'#473627',v+1,v+1.21);
      // The regular ceiling inserts are not themselves identified emitters.
      strip(.65,.76,.138,.138,'#998673',v+1.04,v+1.17);
    }
  }
  function reveal(part,kit){
    if(!kit.courtyard)return;
    const {x,z,u,v,l,wall,base}=kit;
    const {band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
    band(l/2,wall-.1,.1,l,.18,.2,'#b4aa99');
    for(let j=1;j<l-1;j+=2)band(j,(wall+base)/2,.11,.09,wall-base,.13,'#909896');
  }
}

// Mission Bay Block 26, 1455 Third, north of Pierpoint. SF Planning
// 2008.0850OFA-02, SHoP sheets 39-40 (west and south). OpenFreeMap
// z14/2621/6333: bind only the visible 59.6 x 29.8 m tower. The wider
// hide_3d envelope shares its two west corners but is not a second tower.
// The room stack owns the slabs, lift void and stair opening. Continue
// the cap only around the outer margin of each actual streamed footprint.
function officeRoof(b,cap,{quad}){
  const r=b.rim[0];
  const c=r.reduce(([x,z],[a,d])=>[x+a/r.length,z+d/r.length],[0,0]);
  const pt=([x,z],t)=>[x+(c[0]-x)*t,cap-.025,z+(c[1]-z)*t];
  for(let j=0;j<r.length;j++){
    const a=r[j],d=r[(j+1)%r.length];
    const t=b.height>40?.066:.16;
    quad(pt(a,0),pt(d,0),pt(d,t),pt(a,t),'#858f91');
  }
  return {ownsDeck:true,clipped:true,top:cap,height:()=>cap};
}
function pierpointTower(data,frame){
  const corners=[[37.77015076,-122.38921881],[37.77018893,-122.38854289],
    [37.76992178,-122.38851607],[37.76988362,-122.38919199]]
    .map(([lat,lon])=>frame.position(lat,lon));
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.lift||h.model||h.part||h.campusArt||h.height!==54||h.rim.length!==1)continue;
    const r=h.rim[0];
    if(r.length!==4||!corners.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<1)))continue;
    Object.assign(h,{name:'OpenAI · 1455 Third',levels:11,unknown:false,pitched:false,tiered:true,shape:'flat',
      colour:'#263945',metadata:{...h.metadata,'building:material':'glass'},
      campusArt:{entryId:'sf-third-1455',wall:towerWall,roof:officeRoof,drawElevation:towerCorner,reverse:winding(r)<0,fixtures:true,walks:new WeakMap()}});
    const [[x,z],,,[u,v]]=corners;
    const length=Math.hypot(x-u,z-v),dx=(x-u)/length,dz=(z-v)/length;
    // Match the exact local axes of towerWalk. The grass patch samples on
    // a coarser grid, so allow half a blade cell at the outer boundary.
    const previous=data.mask.paving;
    data.mask.paving=(px,pz)=>{
      const a=(px-u)*dx+(pz-v)*dz,d=(px-u)*dz-(pz-v)*dx;
      return (a>=-.55&&a<=length+.55&&d>=-.55&&d<=3.8)||
        (a>=-7.55&&a<=.55&&d>=-18.55&&d<=3.8)||!!previous?.(px,pz);
    };
    cell.sites.push({kind:'monument',x:u,z:v,u:x,v:z,walks:h.campusArt.walks,draw:towerWalk,
      art:{id:'sf-pierpoint-ichiren',x:u+dx*artA+dz*artD,z:v+dz*artA-dx*artD,radius:1.5}});
    return;
  }
}

// Each elevation owns its translucent panes without a solid backing.
function towerCorner(b,kit){
  towerWall(b,{...kit,wall:kit.top,fixtureKit:kit,cornerOpen:true});
  return true;
}

// Local +a runs north from the SW corner on Third and west on Pierpoint.
// The mapped solid backs the reveals. Muted panes sit behind projecting
// transoms, bronze pressure caps and the occasional folded vent frame.
function towerWall(b,kit){
  let {x,z,u,v}=kit;
  const {wall,base,l,quad,courtyard}=kit;
  if(courtyard)return;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,{p,band:full}=surface(x,z,dx,dz,kit);
  const west=dz<-.94,south=dx<-.94,commons=west||south;
  const cuts=south?bridgeCuts(b.campusArt.campus,x,z,dx,dz,base):[];
  const band=(a,y,d,w,h,depth,c)=>{
    let parts=[[a-w/2,a+w/2,y-h/2,h]];
    for(const q of cuts){
      const next=[];
      for(const part of parts)withoutBridge(...part,[q],(...args)=>next.push(args));
      parts=next;
    }
    for(const [l,r,b,H] of parts)full((l+r)/2,b+H/2,d,r-l,H,depth,c);
  };
  const n=Math.round(l/1.49),w=l/n,m=l/2;
  const bronze='#986748',rim='#d6ae7b',iron='#35434a';
  const floor=base+firstRise,top=wall-.54,step=officeRise;
  const panel=(a,c,y,h,d,t)=>withoutBridge(a,c,y,h,cuts,(l,r,b,H)=>
    quad(p(l,b,d),p(l,b+H,d),p(r,b+H,d),p(r,b,d),t));
  const glazing=kit.cornerOpen?finishBatch(kit.fixtureKit,'sf-pierpoint/glass/'+kit.i):null;
  const last=Math.min(n,Math.round(12/w));
  if(glazing){
    panel(0,l,base-9,9.075,0,iron);
    if(west){
      const a=15*w,[x,,z]=p(a,0,0),normal=Math.atan2(dz,-dx);
      const shop={x,z,normal,id:'sf-third-1r02',shopName:'1R-02',left:18.3-a,right:l-a,depth:9.87};
      b.doors.push(officePair(kit.fixtureKit.parent,shop,base+.075,true));
      kit.fixtureKit.signs.push({name:shop.shopName,theme:{tint:iron},plaque:base+3.63,
        front:{a:x,c:z,nx:dz,nz:-dx,l:3.4}});
      for(const side of [-1,1]){
        const edge=a+side*w,jamb=a+side*1.005;
        band(jamb,base+1.625,.14,.09,3.1,.18,rim);
        glazing.face('store/'+side,p(edge,base+.075,.08),p(edge,base+3.21,.08),
          p(jamb,base+3.21,.08),p(jamb,base+.075,.08));
      }
    }
    if(south){
      // The bronze entrance is on the lane side of the glazed corner.
      const a=l-3*w,[ex,,ez]=p(a,base,0),half=.96;
      const entry={x:ex,z:ez,normal:Math.atan2(dz,-dx),id:b.campusArt.entryId,
        primary:true,side:'Exterior',length:2*half,corner:3*w,campus:b.campusArt.campus};
      // Second Pierpoint entrance, three curtain-wall modules east.
      const [tx,,tz]=p(a-3*w,base,0);
      entry.officeTwin={id:entry.id+'-east',x:tx,z:tz,normal:entry.normal,
        half,height:3.105,v:-3*w,length:2*half};
      b.doors.push(officePair(kit.fixtureKit.parent,entry,base+.075,true));
      for(const center of [a,a-3*w])for(const sign of [-1,1]){
        band(center+sign*(half+.045),base+1.625,.14,.09,3.1,.18,rim);
        const edge=center+sign*w,jamb=center+sign*half;
        glazing.face('sidelight/'+center+'/'+sign,p(edge,base+.075,.08),p(edge,base+3.21,.08),
          p(jamb,base+3.21,.08),p(jamb,base+.075,.08));
      }
      addressDigits(band,'1455',a-1.84,base+1.97,.27,.23,.192,'#fff0ca');
    }
  }
  // Ten occupied levels above the storefront, then the mechanical screen.
  for(let k=0;k<11;k++){
    const y=floor+k*step;
    band(m,y+.11,.16,l,.22,.5,iron);
    band(m,y+.235,.406,l,.055,.07,rim);
    // Recessed spandrel on the two elevations without the Commons screens.
    if(glazing&&!commons)band(m,y+.36,.075,l,.28,.16,iron);
    for(let j=0;j<n;j++){
      const a=j*w+.05,c=(j+1)*w-.05,f=1-(j+.5)/n;
      // Staggered projecting glass boxes on the two Commons elevations.
      const bay=west?((k<3&&f>.7)||(k>=7&&k<=9&&f>.12&&f<.37)||
        (k>=6&&k<=8&&f>.52&&f<.69)):
        south&&((k<2&&f<.23)||(k>=5&&k<7&&f>.21&&f<.34)||
          (k>=6&&k<9&&f>.44&&f<.59)||(k>=8&&f>.82));
      const d=bay?.365:.075;
      if(glazing)withoutBridge(a,c,y+.24,step-.26,cuts,(left,right,lo,h)=>
        glazing.face('upper/'+k+'/'+j+'/'+lo+'/'+left,p(left,lo,d),p(left,lo+h,d),p(right,lo+h,d),p(right,lo,d)));
      else panel(a,c,y+.24,step-.26,d,'#577483');
      if(bay){
        for(const edge of [a,c])if(!cuts.some(q=>Math.abs(q.y-y)<.05&&Math.abs(edge-q.a)<q.half))quad(p(edge,y+.24,.08),p(edge,y+step,.08),
          p(edge,y+step,d),p(edge,y+.24,d),'#42555e');
      }
    }
    if(!commons)continue;
    // Inner wood screens stop short of the two bridge arrivals.
    const run=west?(k<3?[.32,.99]:k===3?[.63,1]:k>=7?[.34,.48]:[.63,.98]):
      k===2?[0,.7]:k===3?[0,.49]:k===4?[0,.26]:k===9?[.58,.76]:null;
    if(run)for(let t=1;t<14;t++)
      panel(l*run[0],l*run[1],y+.19+t*(step-.25)/14,.09,.16,'#b88760');
    if(south&&k>=3&&k<=6&&!cuts.some(q=>Math.abs(q.y-y)<.05||Math.abs(q.y-y-step)<.05)){
      const a=l*(.86-(k-3)*.215),c=a-l*.17;
      // Inclined cherry stringer, landing and guard inside the outer grid.
      for(const h of [0,1.04]){
        const size=h?.07:.27;
        quad(p(a,y+h,.29),p(a,y+h+size,.29),p(c,y+step+h+size,.29),p(c,y+step+h,.29),'#cf8951');
      }
      band(c-l*.0225,y+step,.29,l*.045,.18,.16,bronze);
    }
    for(let j=west?1:3;j<n-2;j+=8){
      if(k===2||k===4||k===10||cuts.some(q=>Math.abs(q.y-y)<.05&&j*w<q.a+q.half&&(j+2)*w>q.a-q.half))continue;
      const a=j*w,c=a+2*w,h=y+step-.18;
      band(a+w,h,.47,w*2,.11,.3,bronze);
      for(const s of [a,c])quad(p(s-.045,y+.34,.71),p(s+.045,y+.34,.71),p(s+.045,h,.45),p(s-.045,h,.45),rim);
      band(a+w,y+.34,.71,w*2,.1,.1,rim);
    }
  }
  for(let j=0;j<=n;j++){
    const a=j*w;
    band(a,(floor+top)/2,.29,.105,top-floor,.54,commons?bronze:iron);
    if(commons)band(a,(floor+top)/2,.575,.085,top-floor,.045,rim);
  }
  if(top>floor+11*step)panel(0,l,floor+11*step,top-floor-11*step,.075,iron);
  band(m,wall-.27,.22,l,.54,.58,bronze);
  if(commons)band(.06,(floor+top)/2,.34,.36,top-floor,.7,rim);

  const head=floor-.68,reach=commons?1.9:.48;
  band(m,head+.34,reach/2,l,.68,reach,bronze);
  band(m,head+.08,reach,l,.16,.1,'#edb969');
  if(commons)for(let j=0;j<11;j++)
    band(m,head-.04,.25+j*.15,l,.08,.112,j%3?'#da9855':'#f9ce80');
  if(west)band(-reach/2,head+.34,reach/2,reach,.68,reach,bronze);
  for(let j=0;j<n;j++){
    const a=j*w;
    const door=south&&[3,4,6,7].includes(n-j)||west&&(j===14||j===15);
    if(glazing){
      const pane=(name,lo,hi)=>glazing.face(name+'/'+j,p(a,lo,.08),p(a,hi,.08),p(a+w,hi,.08),p(a+w,lo,.08));
      if(!door)pane('fixed',base+.075,base+3.21);
      pane('transom',base+3.21,head);
    }else{
      panel(a+.055,a+w-.055,base-.65,3.86,.08,door?'#56717b':'#375564');
      panel(a+.055,a+w-.055,base+3.21,head-base-3.21,.09,'#748d90');
    }
    if(!(west&&j===15)&&(!south||(j!==n-3&&j!==n-6)))band(a,base+1.91,.21,.095,4.95,.28,door?rim:iron);
    if(commons&&j%4===0&&!(south&&l-a-w*.5<12))
      band(a+w*.5,head-.085,1.15,.65,.045,.13,'#ffedbd');
    if(south&&j>n*.53&&j<n-last)for(let t=0;t<5;t++)
      band(a+(t+.5)*w/5,base+1.98,.32,.086,4.72,.25,t%2?bronze:'#bd8658');
  }
  band(m,base+3.21,.21,l,.1,.26,bronze);
  band(m,base+.035,.14,l,.07,.23,iron);
  glazing?.mount();
  if(south&&kit.fixtureKit&&l>14){
    // Henrik Kam, 2021 Art Plugged interview p.6, view along Pierpoint.
    // Three rows visible in the soffit by Ichiren-Bozu. The six stations,
    // spacing, brightness and warm hue are estimates for this corner only.
    const lenses=finishBatch(kit.fixtureKit,'sf-pierpoint/soffit',true);
    const y=head-.104;
    for(let j=0;j<6;j++)for(let k=0;k<3;k++){
      const a=l-1-j*2,d=.4+k*.6;
      band(a,y+.054,d,.18,.105,.18,iron);
      lenses.face(j+'/'+k,p(a-.055,y,d-.055),p(a+.055,y,d-.055),
        p(a+.055,y,d+.055),p(a-.055,y,d+.055));
    }
    const lamps=lenses.mount(),walk=b.campusArt.walks.get(kit.fixtureKit.parent);
    if(walk){
      // Both patches share the tower corner datum and meet along a=0.
      // Keep below the existing Pierpoint paving at the through route.
      const patch=(id,start,width,inset,depth)=>entrancePaving(kit.fixtureKit,
        walk.p,0,walk.ground,lamps,{id:'sf-pierpoint/'+id,start,width,inset,depth,pavers:true,output:1.15});
      patch('corner',-7,7,-18,21.25);
      patch('third',0,walk.length,0,3.25);
    }
  }
}

const artA=-4.55,artD=-6.45;
// Join the Third St frontage to the Pierpoint approach in the same local
// frame. Negative a goes south, negative d goes east. Keep the bend flush.
function towerWalk({x,z,u,v,walks},ground,kit,store,offset){
  const l=Math.hypot(u-x,v-z),{p,band,yaw}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  if(kit.parent)walks.set(kit.parent,{p,ground,length:l});
  const at=(a,d)=>{const [x,,z]=p(a,0,d);return [x,ground(x,z)+.088,z]};
  // The two lit paver patches are emitted by the south wall in this
  // same cell. Avoid a duplicate surface under the illuminated slabs.
  // The two existing Third Street seats face the paved side of the
  // glass. Use the slat envelope for both the contact and sit line.
  for(const a of [9,20]){
    const d=.52,width=3,rise=.4675,depth=.606;
    const [bx,y,bz]=at(a,d);
    if(!Number.isFinite(y))continue;
    for(const side of [-1,1]){
      const center=a+side*1.12;
      const feet=[at(center-.12,d)[1],at(center+.12,d)[1]];
      const bottom=Math.min(y-.055,...feet.filter(Number.isFinite))-.02;
      const underside=y+rise-.095;
      band(center,(bottom+underside)/2,d,.24,underside-bottom,.56,'#968d7e');
    }
    for(let j=0;j<6;j++)band(a,y+rise-.0475,d+(j-2.5)*.104,width,.095,.086,j%2?'#bb8354':'#946141');
    if(store&&offset){
      store.add(solid(offset.x+bx,offset.z+bz,width/2,depth/2,yaw,offset.y+y-.055,offset.y+y+rise,'thing'));
      pierpointSeat(kit,offset,[bx,y,bz],yaw,width,rise);
    }
  }
  ichiren(p,band,at,kit,store,offset);
}

export function ichiren(p,band,at,kit,store,offset){
  // Masako Miki, Ichiren-Bozu (2020), Henrik Kam's view from the plaza.
  // https://jessicasilvermangallery.com/wp-content/uploads/2024/07/2021-November_Miki_Art-Plugged.pdf#page=6
  // Stylized estimate. Keep the west door and the centre of the lane free.
  const grade=at(artA,artD)[1];
  if(!Number.isFinite(grade))return;
  // FairShake and Art & Architecture SF, 2021: the bronze meets the
  // pavers. Nearby sandstone is separate. Miki gives the tallest work
  // as about 20 ft. Preserve the mounted anchor and lateral profile.
  const height=20*.3048;
  const level=h=>grade+h*height/5.52;
  const profile=[[0,.39,0],[.16,.56,-.04],[.51,.8,-.11],[.89,.84,-.17],[1.24,.72,-.19],
    [1.54,.46,-.11],[1.72,.44,.04],[2.13,.71,.17],[2.53,.77,.23],[2.89,.62,.21],
    [3.16,.36,.12],[3.36,.4,-.02],[3.71,.61,-.13],[4.05,.65,-.16],[4.36,.52,-.13],
    [4.62,.29,-.04],[4.81,.38,.07],[5.08,.44,.11],[5.3,.36,.12],[5.46,.21,.1],[5.52,0,.09]];
  let last;
  for(const [h,r,lean] of profile){
    const ring=Array.from({length:16},(_,i)=>{
      const t=i*Math.PI/8;
      return p(artA+lean*.53+Math.cos(t)*r*.91,level(h)-(h===0?.045:0),artD+lean+Math.sin(t)*r);
    });
    if(last)for(let j=0;j<16;j++){
      const k=(j+1)%16;
      // A narrow tonal range makes the lobes readable in night lighting.
      const shade=['#166acf','#1977d8','#2482dd','#398ee2','#247bd2','#1768c2','#1056b2','#0a50aa'][j>>1];
      kit.quad(last[j],last[k],ring[k],ring[j],shade);
    }
    last=ring;
  }
  // Each lobe leans in a different direction. Bound the projected
  // rings of that lobe around its widest section, without filling
  // the open paving beside it with a rectangular plinth.
  if(store&&offset)for(const [start,waist,end] of [[0,3,6],[6,8,10],[10,13,15],[15,17,20]]){
    const lean=profile[waist][2];
    const [x,,z]=p(artA+lean*.53,0,artD+lean);
    let radius=0;
    for(let j=start;j<=end;j++){
      const delta=profile[j][2]-lean;
      radius=Math.max(radius,profile[j][1]+Math.hypot(delta*.53,delta));
    }
    store.add(round(offset.x+x,offset.z+z,radius,offset.y+level(profile[start][0])-(start?0:.12),
      offset.y+level(profile[end][0]),'thing'));
  }
}


// 1560 Third Street, UCSF Mission Bay Housing East. Hand-marked crowns in
// metres east/south of the capture centre, estimated height and diameter.
// The three broad crowns can each span several stems. Species unknown.
function hearstCanopies(data,frame,key){
  const [ox,oz]=frame.position(37.7690864,-122.38975525);
  const scale=frame.span*16384/(40075016.686*Math.cos(37.7690864*Math.PI/180));
  for(const [east,south,height,width] of [
    [23.686,-4.314,12.6,3.1],[23.911,-11.433,8,6.3],
    [22.704,-16.441,12.5,3.3],[22.578,-23.785,7.7,7.3],
    [21.421,-30.385,12.1,3.6],[21.116,-37.883,7.6,5.8],
    [20.778,-42.453,12.4,3.5]
  ]){
    const x=ox+east*scale,z=oz+south*scale,cell=data.cells.get(key(x,z));
    if(!cell)continue;
    let occupied=false;
    for(const part of data.cells.values()){
      if(part.trees.some(([u,v,,p])=>(p?.kind??p)!=='shrub'&&(x-u)**2+(z-v)**2<12.25)){
        occupied=true;break;
      }
    }
    if(occupied)continue;
    // Match plants.js pivot heights and crown.js maximum radii. Keep the
    // stem fixed, narrowing only for facade clearance. Street acceptance
    // still checks the path, carriageway, rail, deck and adjacent walls.
    const tall=height>10,radius=tall?3.27:3.37;
    for(const fraction of [1,.8,.6]){
      const spread=width*.5*fraction/radius;
      if(!data.treeFits(x,z,radius*spread+.45))continue;
      cell.trees.push([x,z,'mapped',{kind:tall?'tree_round_b':'tree_round_a',
        spread,rise:(height+.085)/(tall?9.18:7.02),tint:tall?'#557c4e':'#466e4c',
        footwayRadius:Math.max(.2,.75*spread)+.2}]);
      break;
    }
  }
}

// 1560 Third. Hand-authored street elevation on the eight-corner mapped shell.
// Keep the full private viewer's reviewed plan when its registry is available.
// Bay spacing, back elevation, lower glazing and crown thickness are estimates.
function hearstExterior(data,frame){
  if(frame.original)return;
  const [ox,oz]=frame.position(37.7690864,-122.38975525);
  const scale=frame.span*16384/(40075016.686*Math.cos(37.7690864*Math.PI/180));
  const corners=[[2.36,-43.43],[11.33,-44.37],[10.86,-47.21],[17.47,-47.68],
    [21.24,3.30],[14.16,4.25],[14.16,-.47],[5.66,.47]];
  if(!Number.isFinite(scale)||scale<=0)return;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.part||h.lift||h.model||h.authored||h.campusArt||h.rim.length!==1)continue;
    const r=h.rim[0];
    if(r.length!==8||!corners.every(([a,b])=>r.some(([x,z])=>
      Math.hypot(x-ox-a*scale,z-oz-b*scale)<.85)))continue;
    Object.assign(h,{levels:14,height:44.18,colour:'#adb7c4',tile:'#747e85',
      shape:'flat',tiered:true,unknown:false,pitched:false,fittings:[],
      campusArt:{wall:hearstWall,reverse:winding(r)<0}});
    return;
  }
}

function hearstWall(b,kit){
  const {base,wall,l,quad}=kit;
  if(kit.courtyard)return;
  let {x,z,u,v}=kit;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l,{p,band}=surface(x,z,dx,dz,kit);
  const east=dz>.95&&l>45,west=dz<-.95&&l>40;
  const pale='#d3d4cf',metal='#adb7c4',dark='#364957';
  const panel=(a,y,w,h,d,c)=>quad(p(a-w/2,y-h/2,d),p(a-w/2,y+h/2,d),
    p(a+w/2,y+h/2,d),p(a+w/2,y-h/2,d),c);
  const pane=(a,y,w,h)=>{
    panel(a,y,w+.14,h+.14,.095,dark);
    panel(a,y,w,h,.108,'#516376');
    panel(a,y-h*.32,w,h*.05,.115,'#8394a0');
  };
  const H=wall-base;
  panel(l/2,base+H/2,l,H,.025,east||west?metal:pale);
  band(l/2,wall-.15,.09,l,.30,.18,pale);
  if(!east&&!west){
    if(l>8)for(let j=0;j<5;j++)pane(l*.5,base+9+j*6.1,1.25,1.56);
    return;
  }
  const step=(H-7.56)/12;
  if(west){
    for(let j=0;j<12;j++)for(let k=0;k<9;k++)
      pane((k+.5)*l/9,base+7.4+j*step,1.65,1.55);
    return;
  }
  // Along Third the facade runs from north to south. Station distances
  // on the artist elevation were taken from the southern end.
  const at=a=>l*(1-a/51.12);
  panel(l/2,base+3.2,l,6.4,.052,'#5b6771');
  for(let k=0;k<16;k++)pane(at(11+2*k),base+3.1,1.8,5.4);
  for(let j=0;j<13;j++){
    const y=base+8.66+j*step;
    pane(at(4.2),y,2.7,1.3);
    for(const center of [15.25,26.25,37.25])
      for(const du of [-2.58,-.83,.83,2.58])pane(at(center+du),y,1.5,1.4);
  }
  for(const a of [1.15,7.16,44.78,47.52,50.26]){
    const w=a<8?2.13:Math.min(2.74,(51.12-a)*2);
    band(at(a),base+H/2,.13,w,H,.25,pale);
  }
  for(const a of [9.25,20.4,32.25,43.08])band(at(a),base+H/2,.087,.26,H,.17,'#687886');
  band(l/2,base+6.38,.19,l,.24,.38,pale);
  // Six open bays above the roof. Light passes through the frame.
  for(const a of [9.82,15.37,20.84,26.22,31.81,37.33,42.75]){
    for(const d of [-.81,-6.88])band(at(a),wall+1.41,d,.62,2.84,.70,pale);
    band(at(a),wall+3.13,-3.845,.66,.62,6.1,pale);
  }
  for(const d of [-.81,-6.88])band(at(25.2),wall+3.13,d,l*.968,.62,.76,pale);
  for(const a of [4.97,46.55])band(at(a),wall+1.41,-3.78,a<10?9.05:6.9,2.84,6.55,pale);
}


// OSM crossing nodes at First & Howard and east of Orbital. Preserve
// the street network, stop lines, signal state and explicit no-paint flags.
function officeCrossings(data,frame,missionBay){
  const points=missionBay?[[37.7698862,-122.3877060]]:[
    [37.7884615,-122.3961299],[37.7884766,-122.3959464],
    [37.7886088,-122.3959436],[37.7886202,-122.3961296]];
  for(const pair of points){
    const [x,z]=frame.position(...pair);
    let closest,dist=2.1,existing;
    for(const cell of data.cells.values())for(const s of cell.roads){
      if(!s.road?.drivable||s[7]||s.deck||s.road.ramp)continue;
      if(s.crossing&&Math.hypot(x-s.crossing.x,z-s.crossing.z)<3)existing=s.crossing;
      const d=Math.hypot(x-s[0],z-s[1]);
      if(d<dist){dist=d;closest=s}
    }
    if(!existing&&!missionBay&&closest&&!closest.crossing){
      const [,,dx,dz,w]=closest,l=Math.hypot(dx,dz);
      if(l>.01&&w>=7&&w<=14)existing=closest.crossing={x,z,w,ux:dx/l,uz:dz/l};
    }
    if(existing){
      if(missionBay)existing.paint=false;
      else if(!existing.markings)Object.assign(existing,{markings:'zebra',tactile:true});
    }
  }
}

// Foundry Square IV, East Cut photo (2020). Estimate the two low
// circular planted seats along the plaza return. Keep the diagonal open.
// Concrete sidewalk ways 772259104 and 772259127 meet at
// 37.7885453, -122.3962359, about 15.3 m along First from the recess.
// Allow a further half walk beyond their centreline. The crossing paint
// and curb warnings remain with the street layer.
const foundryWidth=16.8;
function foundryPlaza(data,key,wallX,wallZ){
  const x=wallX-13.5*Math.SQRT1_2,z=wallZ-13.5*Math.SQRT1_2;
  const cell=data.cells.get(key(x,z));
  if(!cell)return;
  const prior=data.mask.paving,wells=[];
  data.mask.paving=(u,v)=>{
    // Leave just the root openings plantable. The normal clearance pass
    // still checks buildings, road edges, deck volumes and late arrivals.
    if(wells.some(([x,z])=>(u-x)**2+(v-z)**2<.42**2))return !!prior?.(u,v);
    const a=(u-x+v-z)*Math.SQRT1_2,d=(u-x-v+z)*Math.SQRT1_2;
    return a>=0&&a<=13.5&&d>=0&&d<=foundryWidth||!!prior?.(u,v);
  };
  // Three tree pits visible behind the seats in the East Cut view.
  // Photo estimates only, leave the southeast approach open.
  for(const [a,d] of [[6,3.6],[6,9.6],[10.3,10.5]]){
    const u=x+(a+d)*Math.SQRT1_2,v=z+(a-d)*Math.SQRT1_2;
    if(officeTree(data,key,u,v,null))wells.push([u,v]);
  }
  for(const part of data.cells.values())for(const [u,v,source] of part.trees){
    if(source!=='mapped'||wells.some(([a,c])=>Math.hypot(a-u,c-v)<1.4))continue;
    const a=(u-x+v-z)*Math.SQRT1_2,d=(u-x-v+z)*Math.SQRT1_2;
    if(a>.7&&a<12.8&&d>.7&&d<13.3)wells.push([u,v]);
  }
  const seats=[4.1,9.6].filter(d=>{
    const u=x+(2.35+d)*Math.SQRT1_2,v=z+(2.35-d)*Math.SQRT1_2;
    for(const part of data.cells.values()){
      if(part.trees.some(([a,c])=>Math.hypot(a-u,c-v)<2.2))return false;
      if(part.roads.some(([a,c,dx,dz,w])=>{
        const t=Math.max(-.5,Math.min(.5,((u-a)*dx+(v-c)*dz)/(dx*dx+dz*dz||1)));
        return Math.hypot(u-a-t*dx,v-c-t*dz)<w/2+1.55;
      }))return false;
    }
    return true;
  });
  cell.sites.push({kind:'monument',x,z,seats,wells,draw:plazaSurface});
}
function plazaSurface({x,z,seats,wells},ground,kit,store,offset){
  const {p}=surface(x,z,Math.SQRT1_2,Math.SQRT1_2,kit);
  const at=(a,d)=>{
    const [u,,v]=p(a,0,d);
    return [u,ground(u,v)+.091,v];
  };
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){
    const a=1.5*i,d=1.4*j;
    const slab=[at(a,d),at(a+1.5,d),at(a+1.5,d+1.4),at(a,d+1.4)];
    if(slab.every(q=>Number.isFinite(q[1])))kit.quad(...slab,'#bdbcb7');
  }
  treeGrates(wells,ground,kit);
  for(const d of seats){
    const [u,y,v]=at(2.35,d);
    if(!Number.isFinite(y))continue;
    const pt=(j,r,h)=>[u+Math.cos(j*Math.PI/10)*r,y+h,v+Math.sin(j*Math.PI/10)*r];
    for(let j=0;j<20;j++){
      kit.quad(pt(j,.72,-.12),pt(j,.99,.4),pt(j+1,.99,.4),pt(j+1,.72,-.12),'#31383d');
      kit.quad(pt(j,.56,.41),pt(j+1,.56,.41),pt(j+1,1.18,.4),pt(j,1.18,.4),'#465055');
      kit.tri(pt(j,.56,.41),pt(0,0,.42),pt(j+1,.56,.41),'#33442c');
      kit.tri(pt(j,.37,.42),pt(j+1,.37,.42),pt(j+.6,.58,1.02+.19*Math.sin(j*4)),j%2?'#587d46':'#365d3c');
    }
    if(store)store.add(round(offset.x+u,offset.z+v,1.18,offset.y+y-.14,offset.y+y+.48,'thing'));
  }
}


// SF Public Works Street Tree Inventory (tkzw-k3nq), retrieved 2026-12-28.
// Positions and species from inventory. Sizes and foliage are estimates.
// The owner cell's normal route and late planting filters still apply.
function officeCanopy(data,frame,key,missionBay){
  const locations=missionBay?[
    [37.769991,-122.387752], // 197318
    [37.769930,-122.387748], // 197319
    [37.769810,-122.387737]  // 197320
  ]:[
    [37.788250,-122.396540], // 49241
    [37.788225,-122.396577], // 49233
    [37.788198,-122.396621], // 49222
    [37.788167,-122.396653], // 49217
    [37.788139,-122.396690]  // 49227
  ];
  for(const pair of locations)
    officeTree(data,key,...frame.position(...pair),missionBay?'Southern live oak':'London plane');
}
function officeTree(data,key,x,z,label){
  const part=data.cells.get(key(x,z));
  if(!part)return;
  for(const cell of data.cells.values()){
    if(cell.trees.some(([u,v,source])=>(source==='mapped'||!label)&&Math.hypot(u-x,v-z)<3))return;
    if(cell.sites.some(site=>site.art&&Math.hypot(site.x-x,site.z-z)<site.art.radius+1.6))return;
  }
  const oak=label==='Southern live oak';
  for(const spread of oak?[.84,.67,.5]:[.64,.52,.42]){
    if(!data.treeFits(x,z,3.37*spread+.45))continue;
    const tree={kind:'tree_round_a',spread,rise:oak ? .86 : 1.18,
      tint:oak?'#476f48':'#608348',footwayRadius:spread*.75+.2};
    if(label)tree.label=label;
    part.trees.push([x,z,'mapped',tree]);
    return true;
  }
}


// OpenStreetMap way 1047715322 from the Third sidewalk to Bridgeview.
// SF Planning 2008.0850OFA-02 pp.91–95, OCII ground plan and
// https://www.sdisf.com/pierpoint-lane . Retain the current bends at
// Orbital and the plaza instead of straightening to the earlier proposal.
function pierpointRoute(data,frame,key){
  const path=[
    [37.7698011,-122.389214],[37.7698146,-122.3891529],
    [37.7698192,-122.3890927],[37.7698172,-122.3890507],
    [37.7698007,-122.3888158],[37.7698066,-122.3886608],
    [37.7698630,-122.3883589],[37.7698669,-122.388323],
    [37.7698714,-122.3882877],[37.7698927,-122.3881768],
    [37.7698928,-122.3881526],[37.7698928,-122.3881322],
    [37.7698818,-122.3880235],[37.7698770,-122.3879094],
    [37.7698755,-122.3878756],[37.7698764,-122.3878418],
    [37.7698769,-122.3878212],[37.7698799,-122.3877876],
    [37.7698835,-122.387750]
  ].map(pair=>frame.position(...pair));
  const post=site=>{
    const k=key(site.x,site.z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],sites:[],trees:[],rails:[]});
    data.cells.get(k).sites.push({kind:'monument',...site});
  };
  const pavingCells=new Map();
  function walk(path,branch){
    // Split each strip at the same bisector on both sides of a bend.
    const tangent=(i)=>{
      const [x,z]=path[i],[a,c]=path[i+1],l=Math.hypot(a-x,c-z);
      return [(a-x)/l,(c-z)/l];
    };
    const edges=path.map(([x,z],i)=>{
      const [u,v]=tangent(Math.max(0,i-1)),[a,c]=tangent(Math.min(i,path.length-2));
      const div=1+u*a+v*c;
      return [x,z,(v+c)/div,-(u+a)/div];
    });
    // Carry chainage over bends and cell boundaries so the paving courses
    // never restart at a streamed seam. Keep all original site anchors.
    let along=0;
    for(let i=1;i<edges.length;i++){
      const start=edges[i-1],end=edges[i];
      const x=(start[0]+end[0])/2,z=(start[1]+end[1])/2,k=key(x,z);
      const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
      if(!pavingCells.has(k))pavingCells.set(k,[]);
      const strips=pavingCells.get(k);
      const first=!strips.length;
      strips.push({start,end,branch,along,length});
      post({x,z,first,strips,draw:pierpointStrip});
      along+=length;
    }
  }
  walk(path,null);
  // Mapped paths 1047715323/24/26/27. Continue the Third sidewalk,
  // garden loop and sculpture approach. The eastern spur rounds the
  // south foot of Orbital before meeting the surveyed centre point.
  const spur=(id,points)=>walk(points.map(q=>frame.position(...q)),id);
  spur('third',[[37.7697043,-122.3892052],[37.7697084,-122.389138],
    [37.7697119,-122.3891194],[37.7697241,-122.3890938],
    [37.7697451,-122.389072],[37.7698172,-122.3890507]]);
  spur('garden',[[37.7698669,-122.388323],[37.7698017,-122.3882998],
    [37.769796,-122.3882828],[37.7697878,-122.3882136],
    [37.7697792,-122.3881862],[37.7697764,-122.3881149],
    [37.7697919,-122.388057],[37.7698211,-122.3880262],[37.7698818,-122.3880235]]);
  spur('orbital',[[37.7698211,-122.3880262],[37.7698245,-122.3878604]]);
  spur('east',[[37.7697872,-122.3878298],[37.769795,-122.387853],
    [37.769805,-122.387861],[37.7698245,-122.3878604],
    [37.7698429,-122.3878462],[37.7698764,-122.3878418]]);
  // The southern stormwater edge leaves the centre of the lane, the
  // bridge landings and the gap opposite the entrance unobstructed.
  // Offsets in metres, estimated from the published landscape sheets.
  const [ox,oz]=frame.position(37.76982,-122.3885);
  for(const [east,south] of [[-50,7.6],[-25,7.1],[-17.7,6.6],[-6,4.65],[11.6,1.3]]){
    const x=ox+east,z=oz+south;
    const occupied=[...data.cells.values()].some(part=>
      part.trees.some(([a,c])=>Math.hypot(x-a,z-c)<2.8)||
      part.roads.some(([a,c,dx,dz,w])=>{
        const t=Math.min(.5,Math.max(-.5,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)));
        return Math.hypot(x-a-t*dx,z-c-t*dz)<w*.5+2.35;
      }));
    if(!occupied)post({x,z,draw:rainGarden});
  }
  // OSM 12-place uncovered bicycle parking immediately east of Orbital.
  const [x,z]=frame.position(37.7698267,-122.3878142);
  post({x,z,draw:pierpointRacks});
}

// Surfacedesign photographs uber2107-057 and uber2106-139 (2020 park)
// https://www.sdisf.com/pierpoint-lane
// https://metropolismag.com/projects/wandering-through-uber-hqs-secret-garden/
// Precast field and inset stone courses. Module sizes, offsets, colour
// variation and aggregate are visual estimates. No photographic textures.
let laneMaterial;
function laneFinish(){
  if(laneMaterial)return laneMaterial;
  const pixels=new Uint8Array(512*512*4);
  let seed=1515;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)/16777216;
  const tones=Uint8Array.from({length:128},()=>220+28*rand());
  for(let y=0,i=0;y<512;y++)for(let x=0;x<512;x++){
    // Wrap half units at the edge with the same face and chamfer.
    const row=y>>5,u=(x+32*(row%2))&511;
    const tone=tones[row*8+(u>>6)];
    const face=!(u%64)||!(y%32)?129:y%32===1?251:u%64===63?tone-25:tone;
    const grain=rand()<.11?rand()*65-43:rand()*10-5;
    const value=Math.min(255,face+grain);
    pixels[i++]=value;pixels[i++]=value;pixels[i++]=value;pixels[i++]=255;
  }
  const map=new T.DataTexture(pixels,512,512);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  laneMaterial=new T.MeshLambertMaterial({map,vertexColors:true});
  return laneMaterial;
}

function pierpointStrip({first,strips},ground,{parent}){
  if(!first)return;
  const positions=[],colors=[],uv=[],indices=[];
  // Maintain the former grades, widths and bisectors. Only the surface
  // courses change. Keep one indexed mesh per loaded street cell.
  for(const {start,end,branch,along,length,apron} of strips){
    const n=Math.ceil(length/1.4);
    if(apron){
      // Clip the southern stone edge to the ground facade. Reuse the
      // exact strip subdivisions, including its bend mitres. No overlay
      // on the central path, second floor in the shell or new collider.
      const {west,tx,tz,frontage,along:station,out}=apron;
      const edge=t=>[0,1].map(i=>start[i]+(end[i]-start[i])*t-
        3.048*(start[i+2]+(end[i+2]-start[i+2])*t));
      const from=station(...edge(0)),span=station(...edge(1))-from;
      const tint=new T.Color('#c7c5bc'),rows=8;
      let last=-1,previous=-1;
      for(let j=0;j<=n&&span>0;j++){
        const t=Math.max(-from/span,Math.min(j/n,(frontage-from)/span));
        if(t<0||t>1||t===previous)continue;
        previous=t;
        const [ex,ez]=edge(t),a=station(ex,ez),depth=out(ex,ez);
        if(depth<=0||depth>18){last=-1;continue}
        const k=positions.length/3;
        for(let r=0;r<=rows;r++){
          const f=r/rows,x=(west[0]+tx*a)*(1-f)+ex*f,z=(west[1]+tz*a)*(1-f)+ez*f;
          const y=ground(x,z)+.087+.012*f;
          if(!Number.isFinite(y))break;
          positions.push(x,y,z);
          colors.push(tint.r,tint.g,tint.b);
          uv.push(a/3.68,depth*f/1.84);
        }
        if(positions.length!==3*(k+rows+1)){last=-1;continue}
        if(last>=0)for(let r=0;r<rows;r++){
          const u=last+r,v=k+r;
          indices.push(u,v,v+1,u,v+1,u+1);
        }
        last=k;
      }
    }
    const lift=branch?(branch==='east' ? .105 : .092):.099;
    const bands=branch?[[-1.15,1.15,'#c7c5bc',3.68,1.84]]:
      [[-3.048,-1.95,'#acafb3',2.88,1.95],[-1.95,-1.91,'#796b60',3.6,.64],
       [-1.91,1.91,'#d1cfca',2.44,2.44],[1.91,1.95,'#796b60',3.6,.64],
       [1.95,3.048,'#acafb3',2.88,1.95]];
    for(const [a,b,tint,w,h] of bands){
      const color=new T.Color(tint);
      let last=-1;
      for(let j=0;j<=n;j++){
        const coord=i=>start[i]+(end[i]-start[i])*j/n;
        const k=positions.length/3;
        for(const d of [a,b]){
          const x=coord(0)+coord(2)*d,z=coord(1)+coord(3)*d;
          const y=ground(x,z)+lift;
          if(!Number.isFinite(y))break;
          positions.push(x,y,z);
          colors.push(color.r,color.g,color.b);
          uv.push((along+length*j/n)/w,(d-a)/h);
        }
        if(positions.length!==3*(k+2)){last=-1;continue}
        if(last>=0)indices.push(last,k,k+1,last,k+1,last+1);
        last=k;
      }
    }
  }
  if(!indices.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,laneFinish());
  mesh.name='Pierpoint Lane · precast walk and stone courses';
  mesh.receiveShadow=true;
  parent.add(mesh);
}

// addBench uses a 2.78 m reference length and a .52 m reference rise.
// Face the lane so stand() steps out of the existing planter collision.
function pierpointSeat(kit,offset,at,yaw,width,rise){
  if(!kit.addBench||!kit.parent||!offset)return;
  const matrix=new T.Matrix4().makeRotationY(yaw+Math.PI);
  matrix.scale(new T.Vector3(width/2.78,rise/.52,1));
  matrix.setPosition(...at);
  kit.addBench(kit.parent,matrix,offset);
}

function rainGarden({x,z},ground,kit,store,offset){
  const {band,p,yaw}=surface(x,z,.99718,-.075,kit);
  const y=ground(x,z)+.08;
  if(!Number.isFinite(y))return;
  // 2 ft by 9 ft timber seats, 18 in high. Folded weathering-steel rim.
  band(0,y+.067,0,4.2,.32,1.72,'#774536');
  band(0,y+.23,-.15,4.06,.06,1.24,'#434537');
  for(const s of [-1,1])band(s*2.06,y+.25,0,.08,.16,1.72,'#a35a3b');
  for(let i=0;i<19;i++){
    const a=(i-9)*.203,h=y+.56+.28*Math.cos(i*2.1)**2;
    for(let j=0;j<3;j++){
      const d=-.58+j*.36;
      kit.tri(p(a-.124,y+.25,d),p(a+.103,y+.25,d+.08),p(a+.14*Math.sin(i+j),h,d+.13),
        ['#647f50','#91a65c','#526d48'][(i+j)%3]);
    }
  }
  for(const s of [-1,1])band(s*1.08,y+.23,.85,.16,.36,.49,'#574339');
  for(let j=0;j<5;j++)band(0,y+.405,.61+j*.124,2.7432,.104,.114,j%2?'#a26840':'#ba8557');
  if(store){
    pierpointSeat(kit,offset,p(0,y,.858),yaw,2.7432,.457);
    const [a,,c]=p(0,y,.16);
    store.add(solid(offset.x+a,offset.z+c,2.1,1.03,yaw,offset.y+y-.15,offset.y+y+.457,'thing'));
  }
}

function pierpointRacks({x,z},ground,kit,store,offset){
  const {p,band,yaw}=surface(x,z,.075,.99718,kit);
  for(let i=0;i<6;i++){
    const a=(i-2.5)*.89,[u,,v]=p(a,0,0),y=ground(u,v)+.08;
    if(!Number.isFinite(y))continue;
    for(const s of [-1,1])band(a,y+.37,s*.36,.055,.83,.055,'#849195');
    band(a,y+.8,0,.055,.055,.77,'#b7bfc1');
    if(store)store.add(solid(offset.x+u,offset.z+v,.035,.39,yaw,offset.y+y-.05,offset.y+y+.83,'thing'));
  }
}


// catalog/Q14684154 · corner approach and partial G, First & Mission.
// SF Planning 2012.0257, Level 1 ENTRY at the west tip in world axes.
// https://commissions.sfplanning.org/cpcpackets/2012.0257.pdf
// https://s.hdnux.com/photos/01/16/06/44/20474170/35/rawImage.jpg
// https://s.hdnux.com/photos/01/66/20/56/31001503/8/rawImage.jpg
// OFM 20261220_080001_pt z14/2621/6331. Require BOTH visible wedges.
// Neither is a whole tower. The hidden parent includes a lower projection.
function mission415Apron(data,frame,key){
  const [cx,cz]=frame.position(37.7897,-122.3969);
  const x=cx-39,z=cz-9;
  const id=key(x,z);
  if(!data.mask||data.cells.get(id)?.sites.some(s=>s.draw===draw415Apron))return;
  const candidates=[],near=[];
  for(const part of data.cells.values()){
    for(const h of part.houses){
      if(h.rim?.length!==1||h.lift||Math.abs(h.height-326)>.5||
         Math.hypot(h.x-x,h.z-z)>48)continue;
      if(h.campusArt||h.model||h.authored||h.protected||h.profile)return;
      candidates.push(h.rim[0]);
    }
    if(part.sites.some(s=>Math.hypot(s.x-x,s.z-z)<15)||
       part.trees.some(([a,c])=>Math.hypot(a-x,c-z)<15)||
       part.roads.some(([a,c])=>Math.hypot(a-x,c-z)<50))near.push(part);
  }
  const match=points=>candidates.find(r=>r.length===points.length&&
    points.every(([a,c])=>r.some(([u,v])=>Math.hypot(u-cx-a,v-cz-c)<.72)));
  const north=match([[-21.77,-27.46],[-12.8,-18.5],[-17.99,-10.95],[-18.46,-8.11],
    [-34.51,-7.64],[-34.51,-10.47],[-33.56,-13.78],[-26.48,-22.74]]);
  const south=match([[-12.33,.85],[-21.77,10.76],[-30.73,-.09],[-34.51,-7.64],
    [-18.46,-8.11],[-17.05,-5.28]]);
  if(!north||!south)return;
  const entry=register415(data,north,south,cx,cz);
  // Carry the same pavement into the recessed entry chord.
  const rows=[[-14.65,-38.30,north,-33.56,-13.78],[-10.78,-42.64,north,-34.51,-10.47],
    [-8.11,-46.31,north,-34.51,-7.64],[-.09,-38.29,south,-30.73,-.09]]
    .map(([v,u,r,a,c])=>{
      const [px,pz]=r.find(([m,n])=>Math.hypot(m-cx-a,n-cz-c)<.72);
      return [cx+u,cz+v,px-.12,pz];
    });
  if(entry){
    // Intersect each return with the apron. Add both jamb stations so
    // the sloping faces never span the chord at a diagonal.
    const {X,Z,W}=entry;
    for(const sign of [-1,1]){
      const v=Z+sign*W,i=rows.findIndex(r=>r[3]>v);
      const a=rows[i-1],b=rows[i],t=(v-a[3])/(b[3]-a[3]);
      rows.splice(i,0,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),X,v]);
    }
    for(const r of rows)if(Math.abs(r[3]-Z)<W+.001)r[2]=X;
  }
  const outline=rows.map(r=>r.slice(0,2)).concat(rows.map(r=>r.slice(2)).reverse());
  const prior=data.mask.paving;
  data.mask.paving=(u,v)=>{
    if(Math.abs(u-x)<10&&Math.abs(v-z)<11){
      let inside=false;
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [a,c]=outline[i],[b,d]=outline[j];
        if((c>v)!==(d>v)&&u<a+(b-a)*(v-c)/(d-c))inside=!inside;
      }
      if(inside)return true;
    }
    return !!prior?.(u,v);
  };
  // Photo-estimated short returns only. Preserve the clear central
  // approach and omit posts at pre-existing fixtures or on mapped paths.
  const posts=[[-36.45,-13.22],[-38.12,-11.9],[-38.08,-6.23],[-36.67,-4.81],[-35.26,-3.4]]
    .map(([a,c])=>[cx+a,cz+c]).filter(([u,v])=>!near.some(part=>
      part.trees.some(([a,c])=>Math.hypot(a-u,c-v)<1.4)||
      part.sites.some(s=>Math.hypot(s.x-u,s.z-v)<1.6)||
      part.roads.some(([a,c,dx,dz,w])=>{
        const t=Math.max(-.5,Math.min(.5,((u-a)*dx+(v-c)*dz)/(dx*dx+dz*dz||1)));
        return Math.hypot(u-a-t*dx,v-c-t*dz)<w/2+.6;
      })));
  if(!data.cells.has(id))data.cells.set(id,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  data.cells.get(id).sites.push({kind:'monument',x,z,rows,posts,entry,draw:draw415Apron});
}

function draw415Apron({rows,posts,entry},ground,{quad,tri},store,offset){
  // Sites bake before either wedge's interior. A terrain refresh reuses
  // the site closure, whose mounted floor can still be on the cold DEM.
  // Sample the current sill once per bake, even in a separate apron cell.
  const sill=entry?.level(ground);
  // Follow the local terrain continuously. Like the adjacent public walk,
  // use the district ground for support and one opaque batch for all stone.
  const mix=(a,b,t)=>a+(b-a)*t;
  const tones=['#aaa9a4','#adada9','#a7a8a5','#b0afab'];
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],n=Math.ceil(Math.max(b[1]-a[1],b[3]-a[3])/.82);
    const at=(j,k)=>{
      const t=j/n,s=k/12;
      const u=mix(mix(a[0],b[0],t),mix(a[2],b[2],t),s);
      const v=mix(mix(a[1],b[1],t),mix(a[3],b[3],t),s);
      const grade=entry?.approach(u,v,ground,sill);
      return [u,grade??ground(u,v)+mix(.088,.038,s),v];
    };
    for(let j=0;j<n;j++)for(let k=0;k<12;k++){
      const corners=[at(j,k),at(j+1,k),at(j+1,k+1),at(j,k+1)];
      if(corners.every(p=>Number.isFinite(p[1])))quad(...corners,tones[(j*3+k+i)%4]);
    }
  }
  const steel=['#69747b','#b6bec2','#d9dede','#8b989e','#5f6a71','#a7b0b4'];
  for(const [u,v] of posts){
    const foot=ground(u,v);
    if(!Number.isFinite(foot))continue;
    const at=(i,r,h)=>[u+r*Math.cos(i*Math.PI/6),foot+h,v+r*Math.sin(i*Math.PI/6)];
    for(let i=0;i<12;i++){
      quad(at(i,.123,-.04),at(i,.123,.94),at(i+1,.123,.94),at(i+1,.123,-.04),steel[i%6]);
      quad(at(i,.123,.94),at(i,.108,.957),at(i+1,.108,.957),at(i+1,.123,.94),'#c7cecf');
      tri(at(i,.108,.957),at(0,0,.957),at(i+1,.108,.957),'#b7c1c4');
    }
    if(store)store.add(round(offset.x+u,offset.z+v,.123,offset.y+foot-.04,offset.y+foot+.957,'thing'));
  }
}


// Salesforce Tower. SF Planning 2012.0257 Level 1 ENTRY, 415 photograph
// 31001503, visitor guide CPS2025 p4. Envelope and public desk limit are
// estimates. Only the clear side door is operated. No employee circulation.
function register415(data,north,south,cx,cz){
  if(!Array.isArray(north)||!Array.isArray(south)||north===south)return;
  const holders=[];
  for(const c of data.cells.values())for(const h of c.houses){
    const r=h?.rim?.[0];
    if(!Array.isArray(r)||(r!==north&&r!==south))continue;
    if(h.part||h.tiered||h.residence||h.tenants?.length||h.doors?.length)return;
    holders.push({h,r});
  }
  if(holders.length!==2||holders[0].r===holders[1].r)return;
  const at=(r,u,v)=>r.find(([x,z])=>Math.hypot(x-cx-u,z-cz-v)<.72);
  const a=at(north,-34.51,-10.47),j=at(north,-34.51,-7.64),k=at(south,-34.51,-7.64);
  const core=at(north,-18.46,-8.11),core2=at(south,-18.46,-8.11);
  const left=at(north,-33.56,-13.78),right=at(south,-30.73,-.09);
  if(![a,j,k,core,core2,left,right].every(Boolean))return;
  if(j[0]!==k[0]||j[1]!==k[1]||core[0]!==core2[0]||core[1]!==core2[1])return;
  const edge=(r,p,q)=>r.findIndex((n,i)=>n===p&&r[(i+1)%r.length]===q||n===q&&r[(i+1)%r.length]===p);
  const center=edge(north,a,j),W=2.95,H=4.85,D=7.4,Z=(a[1]+j[1])/2;
  const X=j[0]+.96,angle=-Math.PI/2,open=1.32,hinge=2.77,width=hinge-open;
  if(center<0||Z-left[1]<=W||right[1]-Z<=W)return;
  const id='Q14684154',name='Salesforce Tower',entryId='sf-415-mission-side';
  const door={x:X,z:Z+(open+hinge)/2,normal:angle,length:width,id:entryId,primary:true,
    thresholdDepth:3,glazedEntry:true,doorType:'hinged'};
  const sides=holders.map(({h,r})=>{
    const n=r===north;
    return {h,r,n,seam:n?edge(r,j,core):edge(r,k,core2),flank:n?edge(r,left,a):edge(r,k,right)};
  });
  if(sides.some(s=>s.seam<0||s.flank<0))return;
  const steel='#acb7bc',cream='#e8e0d6',ink='#343f48',oak='#876449',marble='#f1eee6';
  const point=(x,y,d)=>[X+d,y,Z+x];
  const blocks=[],trim=[],lights=[];
  const block=(x,y,d,w,h,t,color)=>blocks.push({x,y,d,w,h,t,color});
  const detail=(x,y,d,w,h,t,color)=>trim.push({x,y,d,w,h,t,color});
  // The continuous floor, side returns and ceiling share one datum.
  // Horizontal contacts never enter the 2D obstacle or map lists.
  const slabs=[[-.18,0,'smooth'],[H,H+.18,'roof']];
  for(const [lo,hi] of slabs)detail(0,(lo+hi)/2,D/2,2*W,hi-lo,D,cream);
  const installed=new WeakSet();
  for(const s of [-1,1]){
    block(s*(W-.06),H/2,D/2,.12,H,D,cream);
    for(let i=0;i<6;i++)detail(s*(W-.13),H/2,(i+.5)*D/6,.025,H,.022,steel);
    detail(s*1.76,H-.033,D/2,.11,.066,D-.4,'#fff3d2');
    lights.push([s*1.76,H-.14,D/2]);
  }
  // Inferred office bay and passenger bank. The lease includes level 3.
  const U=10.2,B=-1.20,bank=id+'-west-car',mounts=mounts415();
  const shaft=(x,d)=>Math.abs(x-B)<=1.5&&d>=D&&d<=D+2.55;
  block(-2.765,H/2,D-.08,.13,H,.16,cream);
  block(1.565,H/2,D-.08,2.53,H,.16,'#d4c6b6');
  for(let i=0;i<5;i++)detail(.57+i*.48,H/2,D-.17,.024,H,.02,oak);
  block(1.59,.53,D-.92,2.35,1.06,1.5,marble);
  detail(1.59,1.09,D-.96,2.39,.06,1.57,cream);
  detail(1.59,.11,D-1.68,2.31,.18,.025,ink);
  block((-W-1.25)/2,1.48,0,W-1.25,2.96,.09,null);
  block((1.05+open)/2,1.48,0,open-1.05,2.96,.09,null);
  block((hinge+W)/2,1.48,0,W-hinge,2.96,.09,null);
  // Stationary revolving assembly occupies its own envelope. The parallel
  // hinged leaf has an independent 1.45 m opening and swept contact.
  block(-.1,1.48,1.15,2.3,2.96,2.3,null);
  for(const x of [-W,-1.25,1.05,open,hinge,W])detail(x,H/2,0,.062,H,.095,steel);
  detail(0,3,0,2*W,.105,.14,steel);
  detail(-.1,1.49,1.15,.073,2.98,.073,ink);
  for(const [x,y,w,h] of [[-.51,3.39,.025,.27],[-.67,3.41,.025,.23],[-.59,3.33,.18,.025],
      [-.11,3.39,.025,.27],[.29,3.515,.16,.025],[.29,3.39,.16,.025],[.29,3.265,.16,.025],
      [.22,3.45,.025,.125],[.36,3.33,.025,.125]])detail(x,y,-.066,w,h,.04,steel);
  const plan={building:id,id:'G',floorLabel:'G',revision:2,y:0,confidence:'inferred',partial:true,
    source:'https://commissions.sfplanning.org/cpcpackets/2012.0257.pdf',
    rooms:[{id:'lobby',kind:'room',name:'Visitor lobby',x:-W,z:-D,w:2*W,d:D}],
    doors:[[(open+hinge)/2,0,width,0]],windows:[[(-W-1.25)/2,0,W-1.25,0]],
    features:[{id:entryId,x:(open+hinge)/2,z:0,name:'First and Mission',kind:'exit',
      outdoors:true,publicEntry:true,to:[]}],footprints:[],furniture:[]};
  const fixed=blocks.map(p=>[p.x,p.y-p.h/2,-p.d,p.w,p.h,p.t]);
  for(const p of blocks)if(p.d>0){
    const x=p.x-p.w/2,z=-p.d-p.t/2;
    plan.footprints.push({kind:p.h<2?'furniture':'partition',points:[[x,z],[x+p.w,z],[x+p.w,z+p.t],[x,z+p.t]]});
  }
  const upper={building:id,id:'3',floorLabel:'3',revision:1,y:U,confidence:'inferred',partial:true,
    source:'https://investors.bxp.com/news-releases/news-release-details/boston-properties-signs-714000-square-foot-lease-salesforcecom',
    rooms:[{id:'studio',kind:'room',name:'Project studio',x:-W,z:-D,w:2*W,d:D}],
    doors:[],doorIds:[],features:[],windows:[],footprints:[],furniture:[]};
  plan.doorIds=[entryId];
  const plans=[plan,upper],office=[],returns=[];
  function rect(f,x,z,w,d,kind='partition'){
    f.footprints.push({kind,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
  }
  for(const f of plans){
    f.rooms.push({id:bank+'-'+f.id,kind:'lift',name:'Elevator',x:B-1.5,z:-D-2.55,w:3,d:2.55});
    f.doors.push([B,-D,1.56,0]);f.doorIds.push(bank+'-'+f.id);
    f.features.push({id:bank,connectionId:bank,kind:'lift',name:'Elevator',x:B,z:-D,
      liftDir:1,shaftClear:true,to:[f===plan?'3':'G']});
  }
  for(const side of [-1,1]){
    returns.push([B+side*1.44,0,-D-1.275,.12,3.65,2.55],[B+side*1.11,0,-D+.045,.66,3.65,.23]);
  }
  returns.push([B,0,-D-2.49,2.8,3.65,.12]);
  for(const f of plans)for(const [x,,z,w,,t] of returns)rect(f,x,z,w,t);
  fixed.push(...returns);
  function fit(x,y,d,w,h,t,c,kind='partition'){
    office.push([x,y,-d,w,h,t,c]);
    rect(upper,x,-d,w,t,kind);
    if(kind==='furniture')upper.furniture.push([x,-d,w,t]);
  }
  for(const sign of [-1,1])fit(sign*(W-.06),0,D/2,.12,3.65,D,cream);
  fit(0,0,.08,2*W-.24,3.65,.16,'#cbdce1');
  fit(-2.765,0,D-.08,.13,3.65,.16,cream);
  fit(1.565,0,D-.08,2.53,3.65,.16,oak);
  for(const d of [2,4.7]){
    fit(2.24,0,d,.94,.76,1.94,oak,'furniture');
    fit(1.27,0,d,.6,.48,.59,'#42667d','furniture');
    fit(2.35,.76,d,.09,.47,.71,ink,'furniture');
  }
  fit(-1.9,0,.62,1.48,.91,.73,steel,'furniture');
  const upperHits=office.map(q=>q.slice(0,6)).concat(returns);
  const feet=()=>origin&&guest415.player?.pos?guest415.player.pos.y-origin.y-floor:0;
  const ride=()=>mounts.current?.unit.lift;
  function tickEntry(){
    const m=mounts.current,p=guest415.player?.pos;
    if(!m||!p)return;
    const x=p.z-m.offset.z-Z,z=X+m.offset.x-p.x,y=p.y-m.Y;
    const car=m.unit.lift;
    car.tick(x,z,y,Math.abs(x)<W&&z<0&&z>=-D-2.55&&y>-.4&&y<U+3.65);
    m.deck.top=m.Y+car.surface(B,-D-1.275);m.deck.lo=m.deck.top-.17;
  }
  function installBank(parent,store,offset,solid,box,Y){
    const root=new T.Group(),previous=mounts.current;
    root.position.set(X,Y-offset.y,Z);root.rotation.y=angle;parent.add(root);
    function hit(x,y,z,w,h,t,kind='smooth'){
      return store.add(solid(offset.x+X-z,offset.z+Z+x,w/2,t/2,angle,Y+y,Y+y+h,kind,{noGrip:true}));
    }
    function paint(x,y,z,w,h,t,c){
      box(X-z,Y-offset.y+y,Z+x,w,h,t,angle,c);
    }
    for(const [x,y,z,w,h,t,c] of office){
      paint(x,U+y+h/2,z,w,h,t,c);hit(x,U+y,z,w,h,t);
    }
    for(const [y,c] of [[U-.18,'#8a969e'],[U+3.65,cream]]){
      paint(0,y+.09,-D/2,2*W,.18,D,c);hit(0,y,-D/2,2*W,.18,D,y<U?'floor':'roof');
    }
    const light=new T.PointLight(0xfff4dc,20,8);light.position.set(0,U+3.2,-3.7);root.add(light);
    for(const d of [2,4.7])paint(0,U+3.6,-d,3.2,.07,.19,'#fff4de');
    function create(){
      const rig=new T.Group(),fixed=[];
      const record=wall=>(...q)=>fixed.push([wall,q]);
      const lift=lifts415({T,root:rig,base:Y,plans,fittedJambs:true,zone(){},
        box:record(false),wall:record(true),liftBanks:[{id:bank,name:'Elevator',dir:1,xs:[B],z:-D,
          levels:['G','3'],labels:{G:'G · Visitor lobby',3:'3 · Project studio'}}]});
      return {rig,lift,fixed};
    }
    const unit=previous?.unit??create();
    for(const [wall,[x,y,z,w,h,t,c]] of unit.fixed){
      paint(x,y+(wall?h/2:0),z,w,h,t,c);
      if(wall)hit(x,y,z,w,h,t);
    }
    const gates=[];
    const bind=unit.lift.prepareBind((x,z,t)=>{
      const gate=hit(x,-.2,z,1.56,U+3.85,t);gates.push(gate);return gate;
    },Y);
    const deck=hit(B,unit.lift.surface(B,-D-1.275)-.17,-D-1.275,2.78,.17,2.55,'floor');
    mounts.stage({parent,root,unit,store,offset,Y,deck,gates},()=>{
      const p=guest415.player?.pos;
      if(previous&&p&&Y!==previous.Y){
        const x=p.z-previous.offset.z-Z,z=X+previous.offset.x-p.x;
        if(shaft(x,-z)&&Math.abs(p.y-previous.deck.top)<.08)p.y+=Y-previous.Y;
      }
      bind();
    },()=>{});
  }
  let floor,terrain,origin,hit,leaf,turn=0,last=0;
  function level(ground){
    let high=ground(X,door.z);
    for(let i=0;i<=4;i++)for(let m=-1;m<=1;m++)high=Math.max(high,ground(X+D*i/4,Z+m*W));
    return high+.075;
  }
  function approach(u,v,g,sill){
    const d=u-X,x=Math.abs(v-Z);
    if(d>.00001||d< -4||x>W+.65)return;
    const base=g(u,v)+.062;
    return base+(sill-base)*Math.min(1,1+d/4)*Math.min(1,(W+.65-x)/.65);
  }
  function pose(){
    const c=Math.cos(turn),s=Math.sin(turn);
    if(leaf)leaf.rotation.y=-turn;
    if(hit){
      hit.x=origin.x+X+s*width/2;hit.z=origin.z+Z+hinge-c*width/2;
      hit.c=Math.cos(angle-turn);hit.s=Math.sin(angle-turn);
    }
  }
  function update(){
    const p=guest415.player?.pos;
    if(!origin||!p)return;
    const now=performance.now(),step=Math.min(.1,(now-last)/1000)*4.8;
    if(now-last<5)return;
    last=now;
    const x=p.z-origin.z-Z,d=p.x-origin.x-X;
    const target=x>(turn>.01?-.2:.62)&&x<3.75&&d> -3.3&&d<3.65&&Math.abs(p.y-origin.y-floor)<2.8?Math.PI/2:0;
    if(turn!==target){turn+=Math.max(-step,Math.min(step,target-turn));pose()}
  }
  function obstacles(t){
    const c=Math.cos(t),s=Math.sin(t),step=width/10,list=fixed.slice();
    for(let i=0;i<10;i++){
      const r=(i+.5)*step;
      list.push([hinge-c*r,0,-s*r,c*step+s*.074,2.96,s*step+c*.074]);
    }
    return list;
  }
  const visit={id,entryId,tickEntry,approach:6,pitch:-.09,door,
    outdoorTitleAt(u,v,y){
      if(floor!=null&&u>=X-6&&u<X&&Math.abs(v-Z)<W&&Math.abs(y-floor)<1.3)return name;
    },
    walkAt(u,v){
      if(!terrain||floor==null)return;
      const x=v-Z,d=u-X,h=feet();
      if(shaft(x,d)){
        const y=ride()?.surface(x,-d,undefined,h);
        return y==null?undefined:floor+y;
      }
      if(d< -4||d>D||Math.abs(x)>W)return;
      if(h>U-.45)return d>=0&&h<U+3.65?floor+U:undefined;
      if(h>H)return;
      update();
      return d<0?approach(u,v,terrain,floor):floor;
    },
    mapAt(u,v,y){
      const x=v-Z,d=u-X;
      if(!terrain||floor==null||d<.035||!shaft(x,d)&&(d>D||Math.abs(x)>W))return;
      const dy=y+terrain(X,door.z)-floor,from=ride()?.ridingFrom(x,-d);
      if(!from&&(dy<-.4||dy>U+3.65||dy>H&&dy<U-.4))return;
      update();
      const f=from??(dy>H?upper:plan),rows=t=>f===plan?obstacles(t):upperHits.slice();
      const current=rows(turn),m=mounts.current;
      if(m)for(const g of m.gates){
        const y=g.lo-m.Y-f.y,t=g.top-g.lo;
        if(t>0&&y<1.75&&y+t>0)current.push([B,y,X+m.offset.x-g.x,1.56,t,g.hz*2]);
      }
      return {building:id,name,id:f.id,room:shaft(x,d)?'Elevator':f.rooms[0].name,plans,x,z:-d,planAngle:-angle,
        liftStops:()=>ride()?.stops()??[],obstacles:current,reviewObstacles:()=>rows(Math.PI/2),outline:true};
    },
    components:lights.map(([x,y,d],i)=>({id:entryId+'/lamp/'+i,glass:false,lightSource:true,
      light:{kind:'lamp',position:[x,y,-d],floorId:'G',color:'#fff0ce',control:'always',groupId:id}})),
    interior(b,{ground,store,offset,solid,parent,box}){
      terrain=ground;floor=level(ground);origin=offset;
      // Only the southern host installs the two slabs. They meet the
      // walls at y=0 and H and end flush at the opening, d=0.
      // createStore.clear() replaces the inventory even on a reused store.
      if(!store)return;
      const inventory=store.all??store;
      if(installed.has(inventory))return;
      installed.add(inventory);
      const datum=offset.y+floor;
      installBank(parent,store,offset,solid,box,datum);
      for(const [lo,hi,kind] of slabs){
        store.add(solid(offset.x+X+D/2,offset.z+Z,W,D/2,angle,
          datum+lo,datum+hi,kind,{noGrip:true}));
      }
      // Cap the open door above its head. Keep the full-height upper
      // perimeter solid without reintroducing either ground-level wedge.
      store.add(solid(offset.x+X,offset.z+Z,W,.046,angle,offset.y+floor+2.96,
        offset.y+floor+H,'smooth',{noGrip:true}));
      for(const [p,q] of [[left,a],[a,j],[j,right]]){
        const dx=q[0]-p[0],dz=q[1]-p[1];
        store.add(solid(offset.x+(p[0]+q[0])/2,offset.z+(p[1]+q[1])/2,
          Math.hypot(dx,dz)/2,.09,-Math.atan2(dz,dx),offset.y+floor+H,offset.y+b.eave,
          'smooth',{noGrip:true}));
      }
      for(const p of blocks){
        const y=offset.y+floor+p.y;
        store.add(solid(offset.x+X+p.d,offset.z+Z+p.x,p.w/2,p.t/2,angle,y-p.h/2,y+p.h/2,
          'smooth',{noGrip:true}));
      }
      hit=store.add(solid(offset.x+X,offset.z+door.z,width/2,.037,angle,
        floor+offset.y,floor+offset.y+2.96,'smooth',{sweepRadius:2.9,noGrip:true}));
      pose();
    }
  };
  // Architectural Record, July 2018, p.87. Estimated rounded brow,
  // bright soffit and recessed perimeter reveal on the entry chord.
  function missionBrow(quad,y){
    const section=z=>{
      const t=z-Z,side=t<0?left:right;
      const reach=Math.abs(side[1]-Z);
      const f=Math.max(0,(Math.abs(t)-W)/(reach-W));
      const rear=X+(side[0]-X)*f;
      const edge=X-4.05+(side[0]-X+3.45)*(t/reach)**2;
      return (u,h)=>[rear+(edge-rear)*u,y+h,z];
    };
    const cuts=[left[1],Z-W,Z,Z+W,right[1]];
    for(let k=0;k<4;k++){
      const lo=cuts[k],hi=cuts[k+1],n=Math.ceil((hi-lo)/.86);
      for(let i=0;i<n;i++){
        const p=section(lo+(hi-lo)*i/n),q=section(lo+(hi-lo)*(i+1)/n);
        quad(p(0,.19),p(1,.19),q(1,.19),q(0,.19),'#96a6ab');
        for(const [a,b,c] of [[0,.86,'#ddd6c8'],[.86,.91,'#fff2d5'],[.91,1,'#b7b6ae']])
          quad(p(a,-.32),q(a,-.32),q(b,-.32),p(b,-.32),c);
        for(const [a,b,c] of [[-.32,-.26,steel],[-.26,-.20,ink],[-.20,.19,'#d9dede']])
          quad(p(1,a),q(1,a),q(1,b),p(1,b),c);
        if(!k&&!i)quad(p(0,-.32),p(1,-.32),p(1,.19),p(0,.19),steel);
        if(k===3&&i===n-1)quad(q(1,-.32),q(0,-.32),q(0,.19),q(1,.19),steel);
      }
    }
  }
  function lobby(b,kit,base){
    const {box,parent}=kit;
    b.doors.push({...door,y:base});
    for(const p of [...blocks,...trim])if(p.color)
      box(...point(p.x,base+p.y,p.d),p.w,p.h,p.t,angle,p.color);
    const glass=finishBatch({...kit,indexedPanes:true},entryId);
    const lite=(key,x,d,u,v,lo=0,hi=2.96)=>glass.face(key,point(x,base+lo,d),
      point(x,base+hi,d),point(u,base+hi,v),point(u,base+lo,v));
    lite('north',-W,0,-1.25,0);lite('divider',1.05,0,open,0);
    lite('jamb',hinge,0,W,0);lite('head',-W,0,W,0,3.05,H);
    const polar=t=>[-.1+1.15*Math.cos(t),1.15+1.15*Math.sin(t)];
    for(const side of [0,Math.PI])for(let i=-4;i<4;i++){
      const t=side+i*Math.PI/12;
      lite('drum/'+side+'/'+i,...polar(t),...polar(t+Math.PI/12));
    }
    for(let i=0;i<4;i++){
      const t=i*Math.PI/2+Math.PI/4,[x,d]=polar(t);
      lite('wing/'+i,-.1,1.15,x,d);
      box(...point(x,base+1.48,d),.038,2.96,.038,0,ink);
    }
    glass.mount();
    const root=new T.Group();
    parent.add(root);
    root.position.set(X,base,Z);root.rotation.y=angle;
    for(const [x,y,d] of lights){
      const light=new T.PointLight(0xfff0ce,14,7,2);
      light.position.set(x,y,-d);root.add(light);
    }
    const pivot=leaf=new T.Group();
    root.add(pivot);pivot.position.x=hinge;
    const pane=finishBatch({...kit,parent:pivot,indexedPanes:true},entryId+'/moving');
    pane.face('leaf',[-width+.05,.08,0],[-width+.05,2.9,0],[-.05,2.9,0],[-.05,.08,0]);
    pane.mount();
    const shape=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:steel});
    const bars=new T.InstancedMesh(shape,metal,6);
    [[-.025,1.48,0,.05,2.96,.074],[-width+.025,1.48,0,.05,2.96,.074],
      [-width/2,.04,0,width,.08,.074],[-width/2,2.93,0,width,.06,.074],
      [-width+.14,1.16,.06,.036,.53,.09],[-width+.14,1.16,-.06,.036,.53,.09]]
      .forEach(([x,y,z,w,h,t],i)=>bars.setMatrixAt(i,new T.Matrix4().makeScale(w,h,t).setPosition(x,y,z)));
    bars.onBeforeRender=update;
    shape.addEventListener('dispose',()=>metal.dispose());
    pivot.add(bars);pose();
  }
  for(const {h,r,n,seam,flank} of sides){
    const host=!n,tip=n?left:right,sign=n?-1:1;
    const cut=i=>i===flank||n&&i===center;
    const neighbor=n?at(r,-26.48,-22.74):at(r,-21.77,10.76);
    const shoulder=neighbor?edge(r,tip,neighbor):-1;
    // The west-facing chord and its two street shoulders share the
    // lower aluminum grid. The neighboring stock wall remains the backing.
    function podium({x,z,u,v,box,top},y,side){
      const dx=u-x,dz=v-z,l=Math.hypot(dx,dz),step=(top-y)/60;
      if(l<.5||step<3)return;
      const tx=dx/l,tz=dz/l,nx=-Math.abs(tz),nz=tz<0?-tx:tx;
      const yaw=-Math.atan2(dz,dx),bays=Math.max(1,Math.round(l/1.55));
      function strip(t,h,offset,w,rise,depth,color){
        box(x+tx*t+nx*offset,h,z+tz*t+nz*offset,w,rise,depth,yaw,color);
      }
      // Pale edge, a shadow line behind it and a shallow projecting blade.
      for(let i=0;i<4;i++){
        const h=y+.36+i*step;
        strip(l/2,h,.23,l-.06,.087,.46,'#aab5b9');
        strip(l/2,h,.493,l-.06,.134,.066,'#e4e6e2');
      }
      for(let i=0;i<bays;i++){
        const t=(i+.5)*l/bays;
        strip(t,y+.36+1.5*step,.14,.069,3*step,.28,'#d2dbde');
        if(side)strip(t,y-.57,.053,.062,1.14,.106,steel);
      }
      if(side)strip(l/2,y-.98,.062,l-.07,.064,.124,ink);
    }
    const art={...(host?visit:{interior(b,{ground}){floor=level(ground);terrain=ground}}),streetEdges:new Set(),
      splitContact(i,wall){
        if(i===seam||n&&i===center)return true;
        if(i!==flank)return false;
        wall(...tip,X,Z+sign*W);
        return true;
      },
      blockedAt(u,v){
        const xx=v-Z,dd=u-X,h=feet();
        if(shaft(xx,dd)||Math.abs(xx)<=W&&dd>=0&&dd<=D){
          const rows=h>U-.45?upperHits:returns;
          if(rows.some(([x,y,z,w,t,l])=>Math.abs(xx-x)<w/2&&Math.abs(dd+z)<l/2))return true;
          if(mounts.current?.gates.some(g=>Math.abs(xx-B)<.78&&Math.abs(u+origin.x-g.x)<g.hz&&
             h+origin.y+floor<g.top&&h+origin.y+floor+1.75>g.lo))return true;
          if(h>U-.45||shaft(xx,dd))return false;
        }
        if(Math.abs(v-Z)<=W&&u>=X-1.1&&u<=X+D){
          update();
          const x=v-Z,d=u-X;
          if(blocks.some(p=>Math.abs(p.x-x)<p.w/2&&Math.abs(p.d-d)<p.t/2))return true;
          const c=Math.cos(turn),s=Math.sin(turn),f=(hinge-x)*c+d*s;
          return f>=0&&f<=width&&Math.abs((hinge-x)*s-d*c)<.037;
        }
        if(Math.abs(u-h.x)>35||Math.abs(v-h.z)>35)return false;
        let inside=false;
        for(let i=0,j=r.length-1;i<r.length;j=i++){
          const [a,c]=r[i],[b,d]=r[j];
          if((c>v)!==(d>v)&&u<a+(b-a)*(v-c)/(d-c))inside=!inside;
        }
        return inside;
      },
      drawElevation(b,kit){
        if(kit.i===seam)return true;
        const {i,x,z,u,v,base,top,quad,box}=kit;
        const floorY=floor??base+.075,y=floorY+H;
        if(i===shoulder){
          podium(kit,y,true);
          return false;
        }
        if(!cut(i))return false;
        podium(kit,y,false);
        const glass=finishBatch({...kit,indexedPanes:true},entryId+'/return/'+sign+'/'+i);
        const face=(key,a,c,lo,hi,tint)=>{
          const points=[[a[0],lo,a[1]],[a[0],hi,a[1]],[c[0],hi,c[1]],[c[0],lo,c[1]]];
          if(tint)quad(...points,tint);else glass.face(key,...points);
        };
        if(i===flank){
          const end=[X,Z+sign*W];
          face('toe',tip,end,base-9,floorY,ink);
          face('side',tip,end,floorY,y);
          if(host){
            missionBrow(quad,y);
            lobby(b,kit,floorY);
          }
        }
        // Close the recessed head to the original outline at ceiling
        // height. The shared internal radial face is never a facade.
        const outer=[x,z],far=[u,v];
        const ceil=([a,c])=>[a,y,c];
        const project=([a,c])=>[X,Math.max(Z-W,Math.min(Z+W,c))];
        const anchor=ceil(project(n?a:k));
        if(i===flank){
          const end=ceil([X,Z+sign*W]);
          kit.tri(ceil(tip),end,anchor,cream);
          kit.tri(ceil(tip),anchor,ceil(n?a:k),cream);
        }else quad(ceil(a),ceil(j),ceil(project(j)),ceil(project(a)),cream);
        // Facade courses remain independent of the fitted level 3 bay.
        const count=60,step=(top-y)/count;
        for(let t=0;t<count;t++){
          const lo=y+t*step;
          face('band',outer,far,lo,lo+.49,'#374751');
          face('vision/'+t,outer,far,lo+.49,lo+step);
        }
        const cols=Math.max(1,Math.round(kit.l/1.55));
        for(let t=0;t<cols;t++)box(x+(u-x)*t/cols,(top+y)/2,z+(v-z)*t/cols,
          .098,top-y,.13,-Math.atan2(v-z,u-x),ink);
        glass.mount();
        return true;
      }
    };
    Object.assign(h,{protected:true,authored:true,detailTier:1,campusArt:art,
      shape:'flat',pitched:false,anchor:door,design:'glass',levels:61});
    if(host)h.name=name;
  }
  if(!data.names.some(([n])=>n===name))data.names.push([name,X-5,door.z,true]);
  return {X,Z,W,level,approach};
}
