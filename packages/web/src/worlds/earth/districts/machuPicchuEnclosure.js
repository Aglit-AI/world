// Sector I. Geometry is in metres about each independently fitted way.
// Door axes run along local x on the north and south walls, z otherwise.
// The soil follows the live terrain until surveyed floor datums are available.
import {machuPicchu} from './machuPicchu.js';
import {handmade,preserved} from './handmade.js';
import {draw} from './machuPicchuAshlar.js';

export function enclosure({id,name,frame:pose,entries,courses,gables={},recesses={},vents={}}){
  const [east,south,width,depth,angle]=pose;
  const C=Math.cos(angle),S=Math.sin(angle),w=width/2,d=depth/2;
  const corners=[[-w,-d],[w,-d],[w,d],[-w,d]];
  const half=.295,unit=.236;
  const edges={
    N:[false,-d+half,w,-1,Math.PI],S:[false,d-half,w,1,0],
    W:[true,-w+half,d-2*half,-1,-Math.PI/2],E:[true,w-half,d-2*half,1,Math.PI/2]
  };
  const line=(side,t,a=edges[side][1])=>edges[side][0]?[a,t]:[t,a];
  return function apply(data,frame,key,i,j){
    if(i!==4890||j!==8796)return;
    const [ox,oz]=frame.position(...machuPicchu.loc),X=ox+east,Z=oz+south;
    const local=(x,z)=>[C*(x-X)+S*(z-Z),C*(z-Z)-S*(x-X)];
    const world=(x,z)=>[X+C*x-S*z,Z+S*x+C*z];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(Math.hypot(h.x-X,h.z-Z)>.92||h.rim?.length!==1||h.rim[0].length!==4||
        preserved(h)||h.model||h.part||h.lift||h.profile||h.campusArt)continue;
      const rim=h.rim[0].map(p=>local(...p));
      if(!corners.every(([x,z])=>rim.some(([a,b])=>Math.hypot(x-a,z-b)<.86)))continue;
      const inside=(u,v)=>{
        const [x,z]=local(u,v);
        return Math.abs(x)<=w&&Math.abs(z)<=d;
      };
      const doors=[],portals=[],features=[],glazingLines=[],footprints=[],obstacles=[],runs=[];
      for(const [side,at,size] of entries){
        const [x,z]=line(side,at),[u,v]=world(x,z),yaw=edges[side][4];
        const tag=id+'-'+side+'-'+doors.length;
        doors.push({id:tag,x:u,z:v,width:size,length:size,normal:yaw-angle,primary:!doors.length,thresholdDepth:.12});
        portals.push([x,z,size,yaw]);
        features.push({id:tag,name:'Paso exterior',x,z,kind:'exit',outdoors:true,publicEntry:true,to:[]});
      }
      for(const side of Object.keys(edges)){
        const [along,at,end,sign]=edges[side];
        const span=(l,r)=>{
          if(r-l<.025)return;
          const [x,z]=line(side,(l+r)/2),a=along?half*2:r-l,b=along?r-l:half*2;
          footprints.push({kind:'partition',points:[[x-a/2,z-b/2],[x+a/2,z-b/2],[x+a/2,z+b/2],[x-a/2,z+b/2]]});
          obstacles.push([x,0,z,a,courses[side]*unit,b]);
          runs.push({side,l,r,at,along,sign});
        };
        let start=-end;
        for(const [,p,size] of entries.filter(e=>e[0]===side).sort((a,b)=>a[1]-b[1])){
          span(start,p-size/2);start=p+size/2;
        }
        span(start,end);
        for(const p of recesses[side]??[]){
          const [x,z]=line(side,p,at-sign*half);
          features.push({id:id+'-niche-'+features.length,x,z,kind:'landmark',name:'Hornacina'});
        }
        for(const [p] of vents[side]??[])glazingLines.push([...line(side,p-.18),...line(side,p+.18)]);
      }
      const plans=[{id:'G',floorLabel:'G',building:id,revision:1,y:0,estimated:true,trainingEligible:false,
        rooms:[{id:id+'-room',kind:'hall',name,x:-w,z:-d,w:width,d:depth}],
        doors:portals,features,windows:[],glazingLines,footprints,links:[],furniture:[]}];
      let floor,land,blocks,court;
      function build(ground,contact){
        let seed=Number(id.slice(1));
        const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
        floor=ground(X,Z);land=ground;blocks=[];court=[];
        const grade=(x,z)=>ground(...world(x,z))-floor;
        const nx=Math.ceil(width/.55),nz=Math.ceil(depth/.55);
        for(let j=0;j<=nz;j++){
          const z=-d+depth*j/nz,row=[];
          for(let k=0;k<=nx;k++){
            const x=-w+width*k/nx;
            row.push([x,grade(x,z)+.038,z]);
          }
          court.push(row);
        }
        for(const {side,l,r,at,along,sign} of runs){
          const count=courses[side],peak=gables[side]??0;
          const limits=t=>{
            const y=grade(...line(side,t));
            const extra=peak*Math.max(0,1-Math.abs(t)/edges[side][2]);
            return [Math.floor(y/unit)-1,Math.round(y/unit+count+extra)];
          };
          const slices=Math.ceil((r-l)/.48);
          let low=Infinity,high=-Infinity;
          for(let n=0;n<slices;n++){
            const a=l+(r-l)*n/slices,b=l+(r-l)*(n+1)/slices;
            const [x,z]=line(side,(a+b)/2),[bottom,top]=limits((a+b)/2);
            low=Math.min(low,bottom);high=Math.max(high,top);
            contact?.(x,z,along?half:(b-a)/2,along?(b-a)/2:half,bottom*unit,top*unit);
          }
          const cuts=[...(recesses[side]??[]).map(p=>[p,4,4,true]),...(vents[side]??[])].filter(([p])=>p>l&&p<r).sort((a,b)=>a[0]-b[0]);
          for(let k=low;k<high;k++){
            function course(a,b,recess=false,lintel=false){
              while(b-a>.01){
                const end=lintel||b-a<.93?b:a+.32+.39*rand();
                const [bottom,top]=limits((a+end)/2);
                if(k>=bottom&&k<top){
                  const tilt=(rand()-.5)*Math.min(.038,end-a);
                  blocks.push({l:a,r:end,left:a+tilt,right:end+tilt,
                    z:at+(recess?sign*.185:0),d:recess?.22:.58+.042*rand(),
                    bottom:k*unit,top:(k+1)*unit-(k===top-1?.072*rand():0),
                    shade:recess?.49:.84+.29*rand(),alongSide:along});
                }
                a=end;
              }
            }
            let from=l;
            for(const [p,sill,n,blind] of cuts){
              const row=k-Math.round(grade(...line(side,p))/unit)-sill;
              if(row<0||row>n)continue;
              const halfGap=row===n?.37:(blind?.231:.185)-row*.012;
              const a=Math.max(from,p-halfGap),b=Math.min(r,p+halfGap);
              course(from,a);
              if(row===n)course(a,b,false,true);
              else if(blind)course(a,b,true);
              from=b;
            }
            course(from,r);
          }
        }
      }
      // Use the same diagonal as the earth triangles. Avoid reentering
      // the walk sampler from a floor query.
      function surface(u,v){
        const [x,z]=local(u,v);
        const nx=court[0].length-1,nz=court.length-1;
        const a=Math.max(0,Math.min(nx,(x+w)*nx/width)),b=Math.max(0,Math.min(nz,(z+d)*nz/depth));
        const i=Math.min(nx-1,Math.floor(a)),j=Math.min(nz-1,Math.floor(b)),p=a-i,q=b-j;
        const n=court[j],s=court[j+1];
        return floor+n[i][1]*(1-Math.max(p,q))+s[i+1][1]*Math.min(p,q)+
          (p>q?n[i+1][1]*(p-q):s[i][1]*(q-p));
      }
      if(data.mask){
        const prev=data.mask.paving;
        data.mask.paving=(x,z,...args)=>inside(x,z)||prev?.(x,z,...args);
      }
      const keep=([x,z,k])=>k==='mapped'||!inside(x,z);
      for(const group of data.cells.values()){
        if(group.trees?.some(p=>!keep(p)))group.trees=group.trees.filter(keep);
        (group.artTreeChecks??=[]).push(keep);
      }
      const art={...handmade,id,plans,door:doors[0],entryId:doors[0].id,approach:1,
        wall(){},splitContact:()=>true,
        roof(b){
          b.faces.length=0;
          const y=b.base-15;
          return {clipped:true,height:()=>y,contactBounds:{underside:y-.2,top:y}};
        },
        blockedAt(u,v){
          if(!inside(u,v))return false;
          const [x,z]=local(u,v);
          return obstacles.some(([a,,b,w,,d])=>Math.abs(x-a)<=w/2&&Math.abs(z-b)<=d/2);
        },
        walkAt(u,v){if(court&&inside(u,v))return surface(u,v)},
        mapAt(u,v,y){
          if(!court||!inside(u,v)||Math.abs(y+surface(doors[0].x,doors[0].z)-surface(u,v))>3.9)return;
          const [x,z]=local(u,v);
          return {id:'G',name,room:name,plans,x,z,planAngle:angle,obstacles,outline:true,outdoors:true};
        },
        interior(b,{ground,offset,store,solid}){
          build(ground,offset&&store?(x,z,hx,hz,lo,hi)=>{
            const [u,v]=world(x,z),y=floor+offset.y;
            store.add(solid(u+offset.x,v+offset.z,hx,hz,-angle,y+lo,y+hi,'smooth',{noGrip:true}));
          }:null);
          for(const door of doors)b.doors.push({...door,y:ground(door.x,door.z)+.038});
        },
        drawElevation(b,{i,parent,T}){
          if(i===0){
            if(!blocks)build(land??(()=>b.base));
            draw(id,angle,0,0,T,parent,X,Z,floor,[],court,(lib,face)=>rubble(lib,face,blocks,Number(id.slice(1))));
            blocks=null;
          }
          return true;
        }};
      Object.assign(h,handmade,{campusArt:art,name,anchor:doors[0],height:unit*Math.max(...Object.keys(edges).map(s=>courses[s]+(gables[s]??0))),
        levels:1,pitched:false,unknown:false,shape:'flat',roofHeight:0,fittings:null,outlets:[],doors:[]});
      return;
    }
  };
}

// Low rubble courses have two weathered faces and worn end joints.
// Keep the rough outer edges in relief with a small number of facets.
function rubble(T,face,blocks,seed){
  const palette=['#928a78','#837c70','#ada18a','#78766d','#9a9685','#918f87'].map(x=>new T.Color(x));
  for(const {l,r,left,right,bottom,top,z,d,shade,alongSide} of blocks){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const tone=palette[seed%palette.length].clone().multiplyScalar(shade);
    const point=(x,y,t)=>alongSide?[t,y,x]:[x,y,t];
    const ring=(a,b,y,k)=>[point(a+k,y,z-d/2+k),point(b-k,y,z-d/2+k),
      point(b-k,y,z+d/2-k),point(a+k,y,z+d/2-k)];
    const base=ring(l,r,bottom,Math.min(.008,(r-l)*.2)),rim=ring(left,right,top-.036,0),cap=ring(left,right,top,Math.min(.026,(r-l)*.23));
    const light=tone.clone().multiplyScalar(1.12);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(base[i],rim[i],rim[j],base[j],tone);
      face(rim[i],cap[i],cap[j],rim[j],light);
    }
    face(cap[3],cap[2],cap[1],cap[0],light);
    face(base[0],base[1],base[2],base[3],tone.clone().multiplyScalar(.68));
  }
}
