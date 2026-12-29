// Puerta de la Ciudad, OSM node 874540069. Local metres facing north.
// Widths, masonry courses and socket depths estimated from both elevations.
import {handmade} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';

const id='n874540069',name='Puerta de la Ciudad';
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc);
  const X=ox-7.91,Z=oz-100.18;
  const world=(x,z)=>[X+x,Z+z];
  const covered=(x,z)=>Math.abs(x-X)<=2.45&&Math.abs(z-Z)<=4;
  for(const group of data.cells.values())for(const h of group.houses)
    if(h.campusArt?.id===id||covered(h.x,h.z))return;
  if(data.mask){
    const prior=data.mask.paving;
    data.mask.paving=(x,z,...args)=>covered(x,z)||prior?.(x,z,...args);
  }
  for(const group of data.cells.values()){
    const keep=([x,z,kind])=>kind==='mapped'||!covered(x,z);
    if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
    (group.artTreeChecks??=[]).push(keep);
  }
  const blocks=[],contacts=[],footprints=[];
  let seed=874540069;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function solidBox(l,r,a,b,bottom,top){
    contacts.push([(l+r)/2,bottom,(a+b)/2,r-l,top-bottom,b-a]);
    if(bottom<1)footprints.push({kind:'partition',points:[[l,a],[r,a],[r,b],[l,b]]});
  }
  function block(l,r,bottom,top,z,d,left=l,right=r,shade=1,alongSide=false){
    blocks.push({l,r,bottom,top,z,d,left,right,shade,alongSide});
  }
  // Each half of the passage has a separate lintel. The rear leaf
  // has two recessed bar holds with a stone pin left in the opening.
  for(const sign of [-1,1]){
    const row=(l,r,a,b,z,d,u=l,v=r,shade=1)=>sign>0?
      block(l,r,a,b,z,d,u,v,shade):block(-r,-l,a,b,z,d,-v,-u,shade);
    const levels=[-.65,.51,.93,1.72,2.28,2.78];
    const joints=sign>0?[1.54,1.26,1.48,1.33,1.23,1.38]:[1.35,1.51,1.49,1.41,1.2,1.22];
    const edge=y=>.75-y*.046;
    for(let k=0;k<5;k++){
      const a=levels[k],b=levels[k+1],l=edge(a),u=edge(b),r=joints[k],v=joints[k+1];
      row(l,r,a,b,.38,.76,u,v);
      if(k===2){
        row(l,r,a,b,-.22,.44,u,v,.56);
        row(l,r,a,1.22,-.61,.34,edge(1.22),r);
        row(edge(1.4),v,1.4,b,-.61,.34,u,v);
        row(edge(1.22),.89,1.22,1.4,-.61,.34,edge(1.4),.89);
        row(1.24,v,1.22,1.4,-.61,.34,1.24,v);
        row(1.02,1.11,1.2,1.42,-.66,.16);
      }else row(l,r,a,b,-.39,.78,u,v);
      const mid=(a+b)/2;
      for(const [lo,hi,p,q] of [[a,mid,r,(r+v)/2],[mid,b,(r+v)/2,v]]){
        const t=1.82+.28*rand();
        row(p,t,lo,hi,0,1.51,q,t+.035,.93);
        row(t,2.45,lo,hi,0,1.52,t+.035,2.45,.88);
      }
    }
    solidBox(sign<0?-2.45:.69,sign<0?-.69:2.45,-.78,.76,-.65,4.9);
    row(1.34,2.45,2.78,3.35,0,1.51,1.41,2.45);
  }
  block(-1.34,1.34,2.78,3.35,.38,.76,-1.41,1.41,1.15);
  block(-1.34,1.34,2.78,3.35,-.39,.78,-1.41,1.41,1.12);
  solidBox(-.69,.69,-.78,.76,2.78,4.9);
  function rubble(l,r,a,b,z,d,side=false){
    while(l<r-.01){
      const end=r-l<.95?r:l+.31+rand()*.46;
      block(l,end,a,b,z,d+.042*rand(),l+.013,end-.013,.84+rand()*.23,side);
      l=end;
    }
  }
  for(let k=0;k<6;k++)rubble(-2.45,2.45,3.35+k*.26,3.61+k*.26,0,1.42-k*.04);
  // West approach wall, and the narrower lane beyond the threshold.
  for(const [x,a,b,lo,hi] of [[-1.89,.76,4,-.45,4.97],[1.85,-4,-.78,-1.55,3.52],[-1.85,-4,-.78,-1.55,1.18]]){
    const n=Math.round((hi-lo)/.33);
    for(let k=0;k<n;k++)rubble(a,b,lo+k*(hi-lo)/n,lo+(k+1)*(hi-lo)/n,x,.74,true);
    solidBox(x-.38,x+.38,a,b,lo,hi);
  }
  // Exposed granite rising through the low west retaining wall.
  blocks.push({x:-2,z:-2.27,shade:1.02,
    rim:[[-2.43,-3.9],[-1.84,-3.86],[-1.57,-3.1],[-1.49,-2.13],[-1.54,-1.3],[-1.88,-.8],[-2.45,-.92]],
    levels:[1.49,1.52,2.03,2.62,2.92,3.13,3.21]});
  solidBox(-2.44,-1.55,-3.3,-.84,.92,2.66);
  const entries=[[0,4,2.96,0],[0,-4,2.94,Math.PI]];
  const doors=entries.map(([x,z,width,normal],k)=>({id:id+'-path-'+k,x:X+x,z:Z+z,width,length:width,normal,thresholdDepth:.1,primary:k===0}));
  const crest=[[-2.45,-4],[2.45,-4],[2.45,4],[-2.45,4]];
  const plans=[{id:'G',floorLabel:'G',building:id,estimated:true,trainingEligible:false,revision:1,y:0,
    rooms:[{id:id+'-passage',name,kind:'hall',x:-2.45,z:-4,w:4.9,d:8,polygon:crest}],
    doors:entries,windows:[],glazingLines:[],footprints,links:[],furniture:[],
    features:[{id:id+'-ring',name:'Argolla de piedra',kind:'landmark',x:0,z:-.9},
      ...entries.map(([x,z],k)=>({id:doors[k].id,name:k?'Sector urbano':'Sector agrícola',
        kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]}))]}];
  // Retain the lintel in 3D, but keep the plan clear below it.
  const obstacles=contacts.filter(([,y])=>y<1);
  let floor;

  const art={...handmade,id,plans,door:doors[0],entryId:doors[0].id,approach:3,
    wall(){},splitContact:()=>true,
    roof(h){
      h.faces.length=0;
      const y=h.base-12;
      return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
    },
    blockedAt(u,v){
      if(!covered(u,v))return false;
      const [x,z]=[u-X,v-Z];
      return obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2);
    },
    mapAt(u,v,y){
      if(floor==null||y< -1.65||y>3.8||!covered(u,v))return;
      const [x,z]=[u-X,v-Z];
      return {id:'G',name,room:name,plans,x,z,planAngle:0,obstacles,outline:true,outdoors:true};
    },
    interior(h,{ground,offset,store,solid}){
      floor=ground(X,Z);
      for(const door of doors)h.doors.push({...door,y:ground(door.x,door.z)});
      if(!offset||!store)return;
      for(const [x,y,z,w,height,d] of contacts){
        const [u,v]=world(x,z),bottom=floor+y+offset.y;
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,0,bottom,bottom+height,'smooth',{noGrip:true}));
      }
    },
    drawElevation(h,{i,parent,T}){
      if(!i)draw(id,0,0,0,T,parent,X,Z,floor??h.base,blocks,null,ring);
      return true;
    }};
  const rim=crest.map(p=>world(...p));
  const area=crest.reduce((a,[x,z],k)=>{
    const [u,v]=crest[(k+1)%crest.length];
    return a+x*v-z*u;
  },0)/2;
  if(area<0)rim.reverse();
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128);
  const cell=data.cells.get(cellKey)??{houses:[],roads:[],rails:[],trees:[],sites:[]};
  if(!data.cells.has(cellKey))data.cells.set(cellKey,cell);
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:Math.abs(area),height:4.97,
    anchor:doors[0],radius:5,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:'#887d6a',colour:'#968e7e',campusArt:art,doors:[]});
}

function ring(T,face){
  const p=(i,j)=>{
    const a=i*Math.PI/8,b=j*Math.PI/4,r=.142+.058*Math.cos(b);
    return [.058*Math.sin(b),3.47+r*Math.cos(a),-.826+r*Math.sin(a)];
  };
  for(let i=0;i<16;i++)for(let j=0;j<8;j++)
    face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),new T.Color('#928878'));
}
