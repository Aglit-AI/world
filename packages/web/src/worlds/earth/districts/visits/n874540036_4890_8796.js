// Intiwatana, OSM node 874540036. East-facing openings, worn wall
// ends, local orientation and the outline of the bedrock are estimates.
import {handmade} from '../handmade.js';
import {angle as bearing,summit,ridgeRoute,crest} from '../machuPicchuRidge.js';
import {machuPicchu} from '../machuPicchu.js';
import {draw} from '../machuPicchuAshlar.js';

const id='n874540036',name='Intihuatana',C=Math.cos(bearing),S=Math.sin(bearing);
const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,z+b*d/2]);
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  const [ox,oz]=frame.position(...machuPicchu.loc);
  const X=ox+summit[0],Z=oz+summit[1];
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
  const covered=(x,z)=>Math.abs(x-X)<16&&Math.abs(z-Z)<16&&inside(...local(x,z));
  for(const group of data.cells.values())for(const h of group.houses)
    if(h.campusArt?.id===id||covered(h.x,h.z))return;
  const route=ridgeRoute.map(([x,z])=>[x+ox,z+oz]);
  function stonePath(x,z){
    if(covered(x,z))return true;
    if(x<ox-100||x>ox-41||z<oz-329||z>oz-238)return false;
    for(let k=1;k<route.length;k++){
      const [a,b]=route[k-1],dx=route[k][0]-a,dz=route[k][1]-b;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      if((x-a-t*dx)**2+(z-b-t*dz)**2<1.05)return true;
    }
    return false;
  }
  if(data.mask){
    const prior=data.mask.paving;
    data.mask.paving=(x,z,...args)=>stonePath(x,z)||prior?.(x,z,...args);
  }
  for(const group of data.cells.values()){
    const keep=([x,z,kind])=>kind==='mapped'||!stonePath(x,z);
    if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
    (group.artTreeChecks??=[]).push(keep);
  }
  const blocks=[],contacts=[],footprints=[],openings=[];
  function contact(x,z,w,d,h){
    contacts.push([x,-.12,z,w,h+.12,d]);
    footprints.push({kind:'partition',points:rect(x,z,w,d)});
  }
  contact(0,-.24,2.51,3.13,1.04);
  contact(-.27,1.72,1.61,.78,.42);
  contact(-.08,-.34,.55,.39,1.7);
  // Longitudinal walls have open lights, with the sill, lintel and
  // inner reveals built in the same courses as the solid sections.
  let seed=874540036;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function wall(side,at,l,r,n,lights=[],broken=false){
    const mid=(l+r)/2;
    contact(side?at:mid,side?mid:at,side ? .61 : r-l,side?r-l:.61,n*.265);
    const line=(x,z)=>side?[z,x]:[x,z];
    for(const a of lights)openings.push([...line(a-.33,at),...line(a+.33,at)]);
    for(let k=0;k<n;k++){
      const bottom=k*.265,top=bottom+.265;
      function segment(a,b,lintel=false){
        if(a>=b)return;
        let start=a;
        while(start<b-.01){
          const end=lintel||b-start<1.24?b:start+.42+rand()*.48;
          const cut=broken&&k>=4&&end>r-(k-3)*.39;
          if(!cut)blocks.push({l:start,r:end,left:start+.009,right:end-.009,z:at,
            d:.59+rand()*.034,bottom:k?bottom:-.12,top:top-(k===n-1?rand()*.07:0),
            alongSide:side,shade:.93+.12*rand()});
          start=end;
        }
      }
      let a=l;
      if(k>=3&&k<=8)for(const p of lights){
        const half=k===8 ? .51 : .33-(k-3)*.018;
        segment(a,p-half);
        if(k===8)segment(p-half,p+half,true);
        a=p+half;
      }
      segment(a,r);
    }
  }
  wall(true,-3.4,-8.1,-1.7,10,[-7.18,-5.65,-4.13,-2.6]);
  wall(false,-8.4,-3.7,-1.1,10,[-2.08]);
  wall(false,-1.4,-3.7,-2.03,6);
  wall(true,3.24,1.22,6.22,10,[2.23,3.99,5.8]);
  wall(false,.92,2.41,4.99,10,[4.06]);
  wall(false,6.52,2.02,3.86,7,[],true);
  wall(true,-3.85,1.02,4.62,3);
  // Open skyline behind the stone, with the north stair left clear.
  wall(false,-10.16,-1.37,1.28,2);
  wall(false,-10.16,1.28,4.43,3);
  wall(true,-1.67,-10.45,-8.75,2);
  const entries=[[5.4,8.2,1.72,0],[5.9,-11.6,1.72,Math.PI]];
  const doors=entries.map(([x,z,width,yaw],k)=>{
    const [u,v]=world(x,z);
    return {id:id+'-stair-'+k,x:u,z:v,width,length:width,normal:yaw-bearing,thresholdDepth:.1,primary:k===0};
  });
  const plan={id:'G',floorLabel:'G',building:id,estimated:true,trainingEligible:false,revision:1,y:0,
    rooms:[{id:id+'-platform',name,kind:'hall',x:-4.5,z:-11.9,w:13.5,d:22.3,polygon:crest}],
    doors:entries,windows:[],glazingLines:openings,footprints,links:[],furniture:[],
    features:[{id:id+'-stone',name:'Intiwatana',kind:'landmark',x:0,z:0},
      {id:id+'-west',name:'Wayrana',kind:'landmark',x:-1.92,z:-5.13},
      {id:id+'-east',name:'Wayrana',kind:'landmark',x:4.81,z:4.3},
      ...entries.map(([x,z],k)=>({id:doors[k].id,name:k?'Escalera norte':'Plaza Sagrada',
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
    walkAt(u,v){if(floor!=null&&covered(u,v))return floor},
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
      floor=ground(X,Z)+.04;
      for(const door of doors)h.doors.push({...door,y:floor});
      if(!offset||!store)return;
      for(const [x,y,z,w,height,d] of contacts){
        const [u,v]=world(x,z),bottom=floor+y+offset.y;
        store.add(solid(u+offset.x,v+offset.z,w/2,d/2,-bearing,bottom,bottom+height,'smooth',{noGrip:true}));
      }
    },
    drawElevation(h,{i,parent,T}){
      if(!i)draw(id,bearing,0,0,T,parent,X,Z,floor??h.base,blocks,null,sculpture);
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
  cell.houses.push({...handmade,name,x:X,z:Z,rim:[rim],size:Math.abs(area),height:2.65,
    anchor:doors[0],radius:16,lift:0,shape:'flat',levels:1,pitched:false,unknown:false,
    tile:'#887d6a',colour:'#968e7e',campusArt:art,doors:[]});
}

// Keep the unworked foot irregular and the upper carved planes sharp.
// The stele rises 69 cm above the higher step. Its long face tapers.
function sculpture(T,face){
  const earth=new T.Color('#baa47e');
  for(let i=0;i<crest.length;i++){
    const [x,z]=crest[i],[u,v]=crest[(i+1)%crest.length];
    const p=[1.75,0,-1];
    face(p,[u,0,v],[x,0,z],p,earth);
  }
  function layer(a,b,shade){
    const tint=new T.Color(shade);
    for(let k=0;k<a.length;k++){
      const j=(k+1)%a.length;
      face(a[k],b[k],b[j],a[j],tint.clone().multiplyScalar(.93+.08*Math.sin(19*k)));
    }
    const center=b.reduce((v,p)=>v.map((x,k)=>x+p[k]/b.length),[0,0,0]);
    for(let i=0;i<b.length;i++)
      face(center,b[(i+1)%b.length],b[i],center,tint.clone().multiplyScalar(1.1));
  }
  const foot=[[-1.22,-1.39],[-.57,-1.91],[.89,-1.81],[1.32,-.84],[1.19,.46],
    [.87,1.21],[.4,1.57],[-.55,2.13],[-1.02,1.92],[-1.33,.54]];
  const ledge=[.36,.28,.42,.33,.34,.25,.21,.13,.14,.3];
  const base=foot.map(([x,z])=>[x,-.14,z]);
  const rim=foot.map(([x,z],i)=>[x*.92,ledge[i],z*.93]);
  layer(base,rim,'#827c6d');
  layer(rim,foot.map(([x,z],i)=>[x*.75,ledge[i]+.1,z*.77]),'#a1947b');
  function cut(shape,lo,hi,shrink,color){
    layer(shape.map(([x,z])=>[x,lo,z]),shape.map(([x,z])=>[x*shrink,hi,z*shrink]),color);
  }
  cut([[-1,-1.29],[.84,-1.45],[1,.62],[.67,1.23],[-.69,1.39],[-1.01,1.09]],.19,.49,.97,'#999181');
  cut([[-.96,-1.34],[.9,-1.47],[.94,.53],[.63,.54],[-.9,.72]],.38,.88,.95,'#8b8683');
  cut([[-.99,.38],[-.73,.4],[-.74,1.19],[-.98,1.23]],.42,.84,.95,'#837d75');
  cut([[.52,.35],[.94,.37],[.84,1.07],[.51,1.18]],.42,.73,.98,'#92897c');
  cut([[-.89,-1.37],[.94,-1.49],[.96,-1.2],[.88,.24],[.05,-.12],[-.88,-.28]],.83,1.01,.99,'#9d968a');
  const post=[[-.355,-.535],[.195,-.535],[.195,-.145],[-.355,-.145]];
  layer(post.map(([x,z])=>[x,1,z]),[[-.28,1.7,-.5],[.17,1.7,-.5],
    [.17,1.7,-.18],[-.28,1.68,-.18]],'#837f77');
}
