// Roca Funeraria, OSM node 13198843223. Carving dimensions,
// orientation and the limits of the grassy bench are estimates.
import {handmade} from '../handmade.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';
const bearing=-2.71,origin=[27.55,-29.04];
const crest=Array.from({length:24},(_,i)=>[2.86*Math.cos(i*Math.PI/12),2.86*Math.sin(i*Math.PI/12)]);
const id='n13198843223',name='Roca Funeraria',C=Math.cos(bearing),S=Math.sin(bearing);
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
  const covered=(x,z)=>Math.abs(x-X)<3&&Math.abs(z-Z)<3&&inside(...local(x,z));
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
  contact(-1.435,0,.71,1.17,1.39);
  contact(-.46,-.36,1.26,.98,1.02);
  contact(-.46,.41,1.26,.68,.68);
  contact(.56,-.43,.8,.85,1.02);
  contact(.54,.12,.5,.24,.78);
  contact(.54,.37,.5,.25,.54);
  contact(.54,.64,.5,.29,.3);
  for(const x of [.22,.87])contact(x,.37,.13,.78,.96);
  contact(1.31,-.18,.76,1.04,.94);
  contact(1.31,.535,.76,.4,.12);
  const entries=[[0,2.82,1.45,0],[0,-2.82,1.45,Math.PI]];
  const doors=entries.map(([x,z,width,yaw],k)=>{
    const [u,v]=world(x,z);
    return {id:id+'-approach-'+k,x:u,z:v,width,length:width,normal:yaw-bearing,thresholdDepth:.1,primary:k===0};
  });
  const plan={id:'G',floorLabel:'G',building:id,estimated:true,trainingEligible:false,revision:1,y:0,
    rooms:[{id:id+'-bench',name,kind:'hall',x:-2.86,z:-2.86,w:5.72,d:5.72,polygon:crest}],
    doors:entries,windows:[],glazingLines:openings,footprints,links:[],furniture:[],
    features:[{id:id+'-stone',name,kind:'landmark',x:0,z:0},
      {id:id+'-cuts',name:'Peldaños tallados',kind:'landmark',x:.54,z:.56},
      ...entries.map(([x,z],k)=>({id:doors[k].id,name:k?'Terraza superior':'Casa del Guardián',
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
        let seed=13198843223;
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
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:Math.abs(area),height:1.49,
    anchor:doors[0],radius:3,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:'#887d6a',colour:'#968e7e',campusArt:art,doors:[]});
}

// Longitudinal sections of the same boulder. The thin strips across
// the cut edges connect the natural shoulder, ledge and three treads.
function sculpture(T,face){
  const granite=new T.Color('#837f81');
  const back=[[-.95,-.22],[-.91,.37],[-.73,.88],[-.63,1.02]];
  const shelf=[[.035,1.02],[.08,.71],[.54,.68],[.72,.62],[.79,.31],[.82,-.22]];
  const steps=[[-.035,1.02],[-.005,.79],[.23,.78],[.25,.55],[.49,.54],[.51,.31],[.77,.3],[.81,-.22]];
  const crown=[[.04,1.02],[.31,1.015],[.48,.99],[.69,.92],[.78,.55],[.87,-.22]];
  const ribs=[
    [-1.91,[[-.19,-.22],[-.17,.5],[-.13,.74],[-.09,.77],[0,.8],[.06,.77],[.12,.75],[.19,.65],[.23,.39],[.24,-.22]]],
    [-1.73,[[-.51,-.22],[-.48,.75],[-.39,1.07],[-.23,1.2],[.01,1.28],[.18,1.26],[.28,1.22],[.44,1.04],[.55,.56],[.58,-.22]]],
    [-1.36,[[-.83,-.22],[-.79,.79],[-.65,1.18],[-.33,1.39],[.02,1.49],[.32,1.41],[.5,1.34],[.64,1.18],[.74,.64],[.76,-.22]]],
    [-1.12,[[-.9,-.22],[-.87,.52],[-.76,1.05],[-.48,1.34],[.05,1.46],[.32,1.38],[.55,1.24],[.69,1.13],[.79,.53],[.8,-.22]]],
    [-.95,[...back,...shelf]],[-.1,[...back,...shelf]],[.14,[...back,...shelf]],
    [.166,[...back,...crown]],[.26,[...back,...crown]],
    [.295,[...back,...steps]],[.78,[...back,...steps]],
    [.818,[...back,...crown]],[.92,[...back,...crown]],
    [1.06,[[-.9,-.22],[-.86,.4],[-.73,.91],[-.65,1.02],[.05,1.02],[.18,.99],[.45,.22],[.48,.115],[.82,.09],[.88,-.22]]],
    [1.62,[[-.69,-.22],[-.63,.34],[-.52,.87],[-.45,.94],[.03,.93],[.12,.81],[.36,.2],[.41,.095],[.65,.08],[.69,-.22]]],
    [1.86,[[-.48,-.22],[-.41,.21],[-.3,.52],[-.24,.58],[-.04,.55],[.03,.46],[.21,.16],[.28,.08],[.48,.06],[.5,-.22]]]
  ];
  const sections=ribs.map(([x,profile])=>{
    // Repeat corners where the three small hollows meet the intact lip.
    if(profile.length===10)profile.splice(5,0,profile[4],profile[5]);
    const row=profile.map(([z,y])=>[x,y,z]);
    if(profile[4]===profile[5]){row[5]=row[4];row[7]=row[6]}
    return row;
  });
  const tri=(a,b,c,f)=>{
    if(a!==b&&b!==c&&a!==c)face(a,b,c,a,granite.clone().multiplyScalar(f));
  };
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    for(let j=1;j<a.length;j++){
      const light=(i===9&&j%2===0?1.29:.95)+.04*Math.sin(i*5+j);
      tri(a[j-1],a[j],b[j],light);tri(a[j-1],b[j],b[j-1],light);
    }
  }
  for(const i of [0,sections.length-1]){
    const row=sections[i];
    for(let j=1;j<row.length-1;j++)
      if(i)tri(row[0],row[j],row[j+1],.94);
      else tri(row[0],row[j+1],row[j],.93);
  }
}
