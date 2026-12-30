import {linkOutlines} from './towerOutline.js';
import {preserved} from '../../worlds/earth/districts/handmade.js';

// Some vector tiles divide one tower into radial wedges. Link only
// reversed, identical map edges at exactly the same height. No polygon
// union, doorway reassignment, coordinate snapping or change of ownership.
export function towerSections(cells,coords){
  if(!coords)return;
  const heights=new Map(),profiles=new Map();
  for(const cell of cells.values())for(const h of cell.houses){
    if(!(h.height>=65)||h.lift||h.part||h.stepped||h.tiered||h.rim?.length!==1||
       h.rim[0].length>96||h.size<10||h.size>15000||h.inferred||h.model||h.profile||
       h.authored||preserved(h)||h.campusArt||h.edited||h.reviewedShell||h.heritage)continue;
    let set=heights.get(h.height);
    if(!set)heights.set(h.height,set=[]);
    set.push(h);
  }
  for(const [height,houses] of heights){
    if(houses.length<3)continue;
    const edges=new Map(),links=new Map();
    const link=(a,b)=>{
      if(!links.has(a))links.set(a,new Set());
      links.get(a).add(b);
    };
    for(const h of houses){
      const ring=h.rim[0];
      let a=ring[ring.length-1];
      for(const b of ring){
        if((a[0]-b[0])**2+(a[1]-b[1])**2>=1){
          const other=edges.get(b+'|'+a);
          if(other&&other!==h){link(other,h);link(h,other)}
          edges.set(a+'|'+b,h);
        }
        a=b;
      }
    }
    const done=new Set();
    for(const [first] of links){
      if(done.has(first))continue;
      const group=new Set([first]);
      let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,total=0;
      for(const h of group){
        done.add(h);
        for(const next of links.get(h))group.add(next);
        total+=h.size;
        for(const [x,z] of h.rim[0]){
          x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
        }
      }
      const w=x1-x0,d=z1-z0;
      if(group.size<3||group.size>64||total<400||total>15000||w*d*.3>total||
         total>w*d*1.02||Math.max(w,d)>145||Math.min(w,d)<11||height<.85*Math.max(w,d))continue;
      const x=(x0+x1)/2,z=(z0+z1)/2,[lat,lon]=coords(x,z);
      const seed=(Math.imul(Math.round(lat*1e5),73856093)^Math.imul(Math.round(lon*1e5),19349663))>>>0;
      const section={x,z,seed,count:group.size,area:total,finish:towerReference(lat,lon,height)};
      for(const h of group)h.towerSection=section;
      if(section.finish){
        const id=section.finish.id;
        if(!profiles.has(id))profiles.set(id,[]);
        profiles.get(id).push(...group);
      }
    }
  }
  if(profiles.size)linkOutlines(profiles,coords);
}

// Transfer only finishes from the reference notes in COVERAGE.md. The
// observed heights constrain the match, never the number of usable floors.
const pearl={id:'Q14684154',wall:'#c8d6db',trim:'#efefea',deck:'#a2afb5',facade:'ribbon',crown:10};
const silver={id:'Q494895',wall:'#bdcedc',trim:'#eef3f4',deck:'#a2b1bd',facade:'vertical',crown:11};
export function towerReference(lat,lon,height){
  if(Math.abs(height-326)<.6&&Math.hypot((lat-37.78976)*111320,(lon+122.39694)*88000)<40)return pearl;
  if((Math.abs(height-555)<1||Math.abs(height-520)<1)&&Math.hypot((lat-37.5125)*111320,(lon-127.1026)*88300)<48)return silver;
}

