// Roca Sagrada, OSM node 9726879350. The node marks the ensemble.
// The 7 m by 3 m profile faces the plaza. Depth and offset estimated.
import {handmade} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';
const bearing=.746,origin=[-88.321,-436.806];
const crest=[[-4.31,-2.31],[4.31,-2.31],[4.31,8.5],[-4.31,8.5]];
const id='n9726879350',name='Roca Sagrada',C=Math.cos(bearing),S=Math.sin(bearing);
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc);
  const X=ox+origin[0],Z=oz+origin[1];
  const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z];
  const local=(x,z)=>[C*(x-X)+S*(z-Z),C*(z-Z)-S*(x-X)];
  function inside(x,z){
    let hit=false;
    for(let j=0,k=crest.length-1;j<crest.length;k=j++){
      const [a,b]=crest[j],[u,v]=crest[k];
      if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit;
    }
    return hit;
  }
  const covered=(x,z)=>Math.abs(x-X)<10&&Math.abs(z-Z)<10&&inside(...local(x,z));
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
  const blocks=[],contacts=[],footprints=[],openings=[];
  function contact(x,z,w,d,h){
    contacts.push([x,-.12,z,w,h+.12,d]);
    footprints.push({kind:'partition',points:rect(x,z,w,d)});
  }
  contact(0,0,7.98,2.08,.52);
  for(let k=0;k<7;k++)contact(k-3,0,1,1.24,[1.76,2.79,3.16,3.47,2.93,2.34,1.74][k]);
  for(const x of [-3.94,0,3.94])contact(x,1.36,.084,.084,.83);
  for(const z of [1.17,-.92]){
    for(let j=0;j<9;j++){
      const l=-3.99+j*7.98/9,r=l+7.98/9;
      blocks.push({l,r,left:l+.005,right:r-.005,z:z>0?.79:z,d:z>0?.5:.24,bottom:-.06,top:.52,shade:.92+.09*Math.cos(4*j)});
    }
  }
  for(const x of [-3.82,3.82])blocks.push({l:-.8,r:.54,left:-.8,right:.54,z:x,d:.34,bottom:-.05,top:.52,shade:.88,alongSide:true});
  const entries=[[0,8.45,2.4,0],[0,-2.26,1.2,Math.PI],[-4.3,3.57,2,-Math.PI/2],[4.3,2.04,2,Math.PI/2]];
  const doors=entries.map(([x,z,width,yaw],k)=>{
    const [u,v]=world(x,z);
    return {id:id+'-approach-'+k,x:u,z:v,width,length:width,normal:yaw-bearing,thresholdDepth:.1,primary:k===0};
  });
  const plan={id:'G',floorLabel:'G',building:id,estimated:true,trainingEligible:false,revision:1,y:0,
    rooms:[{id:id+'-bench',name,kind:'hall',x:-4.31,z:-2.31,w:8.62,d:10.81,polygon:crest}],
    doors:entries,windows:[],glazingLines:openings,footprints,links:[],furniture:[],
    features:[{id:id+'-stone',name,kind:'landmark',x:0,z:0},
      {id:id+'-base',name:'Basamento',kind:'landmark',x:0,z:1},
      ...entries.map(([x,z],k)=>({id:doors[k].id,name:['Plazoleta','Paso posterior','Wayrana noroeste','Wayrana sureste'][k],
        kind:'exit',x,z,publicEntry:true,outdoors:true,to:[]}))]};
  const plans=[plan];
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
      const [x,z]=local(u,v);
      return contacts.some(([a,,b,w,,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2);
    },
    mapAt(u,v,y){
      if(floor==null||y<-.7||y>3.8||!covered(u,v))return;
      const [x,z]=local(u,v);
      return {id:'G',name,room:name,plans,x,z,planAngle:bearing,obstacles:contacts,outline:true,outdoors:true};
    },
    interior(h,{ground,offset,store,solid}){
      floor=ground(X,Z);
      for(const door of doors)h.doors.push({...door,y:ground(door.x,door.z)});
      if(!offset||!store)return;
      for(const [x,y,z,w,height,d] of contacts){
        const [u,v]=world(x,z),bottom=floor+y+offset.y;
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,-bearing,bottom,bottom+height,'smooth',{noGrip:true}));
      }
    },
    drawElevation(h,{i,parent,T}){
      if(!i){
        draw(id,bearing,0,0,T,parent,X,Z,floor??h.base,blocks,null,sculpture);
        // Stipple only this rock's private granite texture with pale
        // lichen colonies. No external image or change to other stonework.
        const map=parent.children[parent.children.length-1].material.map;
        const {data,width,height}=map.image;
        let seed=9726879350;
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        for(let j=0;j<122;j++){
          const x=rand()*width,y=rand()*height,r=.5+rand()*2.7;
          for(let n=0;n<r*r*3;n++){
            const a=rand()*6.283,t=r*Math.sqrt(rand());
            const u=Math.floor(x+width+t*Math.cos(a))%width,v=Math.floor(y+height+t*Math.sin(a))%height;
            const q=4*(u+width*v);
            data[q]=data[q+1]=246;data[q+2]=222;
          }
        }
        map.needsUpdate=true;
      }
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
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:Math.abs(area),height:3.52,
    anchor:doors[0],radius:9.6,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:'#887d6a',colour:'#968e7e',campusArt:art,doors:[]});
}

// Irregular crest, two dark fractures at the left shoulder and the pale
// central face. Sections are in metres from the centre of the base.
function sculpture(T,face){
  const profile=[[-3.5,.09],[-3.35,.63],[-3.25,1.24],[-2.79,1.74],[-2.55,1.94],
    [-2.22,2.27],[-1.98,2.51],[-1.22,2.65],[-.75,2.74],[-.17,3],[.28,2.82],
    [.94,2.33],[1.42,1.96],[2.02,1.64],[2.74,1.45],[3.26,.68],[3.5,.14]];
  let seed=319;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dark=new T.Color('#645e58'),pale=new T.Color('#a19580'),wood=new T.Color('#93592e');
  const tint=(x,y)=>dark.clone().lerp(pale,Math.max(0,Math.min(1,1.5-Math.hypot((x+.38)*.58,(y-.96)*1.32)+rng()*.22))).multiplyScalar(.83+.31*rng());
  const count=24;
  const samples=[];
  for(let i=0;i<profile.length-1;i++){
    const [x,h]=profile[i],[u,v]=profile[i+1],n=Math.ceil((u-x)/.115);
    for(let j=0;j<n;j++){
      const a=j/n;
      samples.push([x+(u-x)*a,h+(v-h)*a+(j?.05*(rng()-.5):0),!j&&(i===4||i===6)]);
    }
  }
  samples.push(profile[profile.length-1]);
  let prior;
  for(let i=0;i<samples.length;i++){
    const [x,h,fracture]=samples[i],front=[],back=[];
    for(let j=0;j<=count;j++){
      const t=(j+(j&&j<count?.68*(rng()-.5):0))/count,y=h*t;
      const bend=Math.max(0,1-Math.abs(x+2)*.58)*(1-t)*.56;
      const depth=.5-.29*t*t+.08*Math.sin(2*x+t*3)+.014*rng()+.024*Math.sin(6*x+4*t)*Math.cos(y*8-x);
      front.push([x+bend,.502+.013*t+y,depth]);
      back.push([x+.6*bend,.502+.013*t+y,-.59+.44*t+.057*rng()]);
    }
    if(prior){
      const [f,b]=prior;
      for(let j=0;j<count;j++){
        face(f[j],front[j],front[j+1],f[j+1],tint(x,h*j/count));
        face(back[j],b[j],b[j+1],back[j+1],dark);
      }
      face(f[count],front[count],back[count],b[count],pale);
    }
    if(i===0||i===samples.length-1)for(let j=0;j<count;j++)face(front[j],front[j+1],back[j+1],back[j],dark);
    if(fracture)for(let j=0;j<count;j++){
      const edge=p=>[p[0]+.017,p[1],p[2]+.011];
      const lip=p=>[p[0]-.009,p[1],p[2]+.011];
      face(lip(front[j]),edge(front[j]),edge(front[j+1]),lip(front[j+1]),dark.clone().multiplyScalar(.32));
    }
    prior=[front,back];
  }
  face([-3.66,.504,-.84],[-3.66,.504,.55],[3.66,.504,.55],[3.66,.504,-.84],dark);
  face([-4.3,.014,-2.29],[-4.3,.014,8.5],[4.3,.014,8.5],[4.3,.014,-2.29],new T.Color('#baa587'));
  for(const x of [-3.94,0,3.94]){
    const p=(k,y)=>[x+.042*Math.cos(k*Math.PI/4),y,1.36+.042*Math.sin(k*Math.PI/4)];
    for(let k=0;k<8;k++){
      face(p(k,0),p(k,.83),p(k+1,.83),p(k+1,0),wood);
      const a=[x,.83,1.36];
      face(a,p(k,.83),p(k+1,.83),a,wood);
    }
  }
  for(const x of [-3.94,0]){
    const p=(i,t)=>[x+3.94*i/16,.77-.115*Math.sin(Math.PI*i/16)+t,1.36];
    for(let i=0;i<16;i++)face(p(i,0),p(i,.024),p(i+1,.024),p(i+1,0),pale);
  }
}
