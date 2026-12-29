// A continuous cut through the lowest north courses. There is no interior
// scene, replacement terrain, interaction trigger or separate light rig.
import {box as solid} from '../climb/solids.js';
import {t} from '../i18n.js';
import {khufuEntry,coveredKhufuPlans} from './khufuPlan.js';

const {east,sill,lintel,half,depth,bend,run,landing,steps}=khufuEntry;
const high=lintel-sill;

export function khufuPassage({x,z,base,r,H,width,panel,box,parent,store,offset,sampleTop}){
  // u runs east, v runs south, h is measured from the walking surface.
  // Keep positions in the same buffer and materials as the pyramid.
  const front=-width(sill),recess=width(sill)-width(lintel),setback=r+front;
  const point=(u,h,v)=>[east+u,sill+h,front+v];
  function slab(a,b,c,d,colour,index,scale=1,low=1,high=1){
    const v=(index%16)/16,u=(index*.137)%1;
    panel(a,b,c,d,u,v+.002,u+scale/12,v+.060,colour,low,high);
  }
  const block=(u,h,v,w,height,length,colour)=>
    box(x+east+u,base+sill+h,z+front+v,w,height,length,0,colour);
  const stairStart=-half-run;
  // Keep the stair entirely on the exterior side of the batter. Each
  // riser shares both its lower and upper edges with the adjacent treads.
  const at=(f,h,d)=>point(stairStart+run*f,h-sill,(f-1)*setback+d);
  const faces=['#c29968','#cda579','#b99062','#d3a570'];
  // https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza#Robbers'_Tunnel
  // 2026 review, medium confidence: visitor opening ~7 m up, ~27 m to turn.
  // https://livrepository.liverpool.ac.uk/3174669/1/443915.pdf#page=70
  // Petrie (1883), via giza.js: first six courses, model-rounded metres.
  // Low confidence for modern stair masonry: inferred backing and joints,
  // not a survey. Keep the existing estimated run, tread count and sill.
  const beds=[0,1.48,2.77,3.95,5.07,6.08,sill];
  const flight=Math.hypot(run,setback);
  // Carry each atlas row around the landing, clipping at tread height
  // instead of stretching a whole row down the face of every step.
  function support(left,right,start,end,top){
    for(let i=0;i<beds.length-1&&beds[i]<top;i++){
      const lo=beds[i],hi=Math.min(top,beds[i+1]);
      const u=i*.137,v=i/16;
      panel(left(lo),right(lo),right(hi),left(hi),
        u+start/23,v,u+end/23,v+(hi-lo)/(beds[i+1]-lo)/16,faces[i%4],.84,1);
    }
  }
  for(let i=0;i<steps;i++){
    const a=i/steps,b=(i+1)/steps,h=sill*b;
    const v=(i%16)/16,u=(i*.137)%1;
    panel(at(a,h,-landing),at(a,h,0),at(b,h,0),at(b,h,-landing),
      u,v+.002,u+landing/23,v+.002+flight/steps/16,'#efd19d');
    panel(at(a,sill*a,-landing),at(a,sill*a,0),at(a,h,0),at(a,h,-landing),
      u,v+.002,u+landing/23,v+.002+sill/steps/16,faces[i%4]);
    support(y=>at(b,y,-landing),y=>at(a,y,-landing),b*flight,a*flight,h);
    support(y=>at(a,y,0),y=>at(b,y,0),a*flight,b*flight,h);
  }
  slab(point(-half,0,-landing),point(-half,0,0),point(half,0,0),point(half,0,-landing),'#e7c492',2,2.4);
  const corner=flight+2*half;
  const pier=(u,v)=>y=>point(u,y-sill,v);
  support(pier(half,-landing),pier(-half,-landing),corner,flight,sill);
  support(pier(half,0),pier(half,-landing),corner+landing,corner,sill);
  // Weathered iron balustrade on the drop side. The landing stays open
  // on the uphill and passage sides. Bars share the district box batch.
  const iron='#604e3a',brass='#b48954',rail=-landing+.07;
  for(let j=0;j<=10;j++){
    const f=j/10;
    block(stairStart+run*f,sill*(f-1)+.51,rail+(f-1)*setback,.065,1.04,.065,iron);
  }
  for(const h of [.52,.99]){
    const a=at(0,h,rail),b=at(1,sill+h,rail);
    const p=(q,i,j)=>[q[0],q[1]+i*.033,q[2]+j*.033];
    const beam=(i,j,k,l)=>slab(p(a,i,j),p(b,i,j),p(b,k,l),p(a,k,l),h>.7?brass:iron,7,1);
    beam(1,1,1,-1);beam(1,-1,-1,-1);beam(-1,-1,-1,1);beam(-1,1,1,1);
    // Seat slimmer bars inside the posts. Equal 70 mm sections left
    // coincident faces on the return and across the corner joint.
    const postX=half-.05, endZ=-.06;
    block((postX-half)/2,h,rail,postX+half,.06,.06,iron);
    block(postX,h,(rail+endZ)/2,.06,.06,endZ-rail,iron);
  }
  for(const v of [rail,-landing/2,-.06])block(half-.05,.51,v,.07,1.04,.07,iron);

  // The open apron runs from the sill to the point where the slope
  // actually covers the head of the tunnel. The jambs use the courses
  // in giza.js. Beyond them, stitch irregular sections edge to edge.
  const stone=['#d1a677','#c19668','#debb8a','#caa278','#b18b63'];
  slab(point(-half,0,0),point(-half,0,recess),point(half,0,recess),point(half,0,0),'#d4ae80',6,2.2);
  const section=(v,i)=>{
    const fade=i===0||v>=bend?0:1;
    const chip=j=>fade*(.5+.5*Math.sin(2.13*i+1.7*j));
    const flank=(s,j)=>[
      point(s*half,0,v),
      point(s*(half+.14*chip(j)),.54+.28*chip(j+2),v),
      point(s*(half+.09*chip(j+1)),1.45+.31*chip(j+3),v),
      point(s*half,high-.44*chip(j+1)-.18*fade,v),
      point(s*(.61-.22*chip(j+3)),high-.31*chip(j+4),v)
    ];
    return [...flank(-1,1),point(0,high-.21*chip(3),v),...flank(1,4).reverse()];
  };
  // Bodsworth's view towards the bend (khufuPlan.js, p. 64): daylight
  // falls away along the floor, with warm stone at the turn. Estimated
  // vertex shading, continuous across sections and shared by both views.
  const shade=v=>.46+.54*Math.exp(-(v-recess)/4)+.19*Math.exp(-Math.abs(v-bend)/2);
  const sections=24;
  let prev=section(recess,0);
  for(let i=1;i<=sections;i++){
    const v=i===sections?depth:recess+(bend-recess)*(i-1+.79+.21*Math.cos(i*1.57))/(sections-1);
    const cur=section(i===sections-1?bend:v,i);
    const near=shade(prev[0][2]-front),far=shade(cur[0][2]-front);
    for(let j=0;j<10;j++){
      // The real passage turns left here. Show the start of that turn
      // behind a physical barrier, with no speculative chamber beyond.
      if(i===sections&&j>=7)continue;
      const colour=j>=3&&j<=6?'#ac845e':stone[(3*j+i)%stone.length];
      // Rotate the panel so both vertices of each cross section share
      // the same multiplier. Keep the original winding.
      slab(cur[j],cur[j+1],prev[j+1],prev[j],colour,i+j,1.8,far,near);
    }
    slab(prev[0],prev[10],cur[10],cur[0],i%3?'#cfb189':'#d8b994',i,2.25,near,far);
    prev=cur;
  }
  slab(point(-half,0,depth),point(half,0,depth),point(half,high,depth),point(-half,high,depth),'#bb936a',8,2.2);
  const side=half+1.22;
  for(const v of [bend,depth]){
    slab(point(half,0,v),point(side,0,v),point(side,high,v),point(half,high,v),'#896748',8);
  }
  for(const y of [0,high])slab(point(half,y,bend),point(side,y,bend),point(side,y,depth),point(half,y,depth),'#71543f',6);
  slab(point(side,0,bend),point(side,0,depth),point(side,high,depth),point(side,high,bend),'#463427',5);
  for(let j=0;j<=10;j++)block(half-.02,high/2,bend+(depth-bend)*j/10,.045,high,.045,iron);
  for(const y of [.16,1.06,high-.16])block(half-.02,y,(depth+bend)/2,.07,.08,depth-bend,brass);

  if(!store)return;
  // Split the old full pyramid volume only along the walkable aperture.
  // Every outside piece keeps the same sloped top. 'wall' is deliberate:
  // a thin 'roof' collider would ignore the solid rock above the tunnel.
  const X=x+offset.x+east,Z=z+offset.z+front,Y=base+offset.y+sill;
  const bounds=(a,b,c,d,lo=-Infinity)=>store.add(solid(X+(a+b)/2,Z+(c+d)/2,
    (b-a)/2,(d-c)/2,0,lo,base+offset.y+H,'wall',{sampleTop,material:'stone'}));
  const west=-r-east,eastEdge=r-east,north=-r-front;
  bounds(west,eastEdge,depth,r-front);
  bounds(west,-half,north,depth);
  bounds(half,eastEdge,north,depth);
  bounds(-half,half,north,0);
  bounds(-half,half,recess,depth,Y+high);
  store.add(solid(X,Z+(depth-landing)/2,half,(depth+landing)/2,0,-Infinity,Y,'wall',{material:'stone'}));

  const stairX=X+stairStart;
  const f=x=>Math.max(0,Math.min(1,(x-stairX)/run));
  const stairFloor=x=>Y-sill+sill*f(x);
  const edge=x=>Z+(f(x)-1)*setback;
  const inSteps=(x,z)=>x>=stairX&&x<=X-half&&z>=edge(x)-landing&&z<=edge(x);
  store.add(solid(stairX+run/2,Z-(setback+landing)/2,run/2,(setback+landing)/2,0,-Infinity,Y,'wall',{
    material:'stone',footprint:inSteps,sampleTop:stairFloor
  }));
  const yaw=-Math.atan2(setback,run);
  store.add(solid(stairX+run/2,Z-setback/2+rail,Math.hypot(run,setback)/2,.034,yaw,
    Y-sill,Y+1.04,'smooth',{noGrip:true,sampleTop:x=>stairFloor(x)+1.04}));
  store.add(solid(X,Z+rail,half,.035,0,Y,Y+1.04,'smooth',{noGrip:true}));
  store.add(solid(X+half-.05,Z-landing/2,.035,landing/2,0,Y,Y+1.04,'smooth',{noGrip:true}));

  // Never project a climber on the intact surface into the passage.
  const onDeck=(x,z,y)=>Math.abs(x-X)<=half&&z>=Z-landing&&z<=Z+depth&&
    (y==null||y>=Y-.65&&y<Y+high-.14);
  // Never resolve an ascending stride against the base of the entire
  // pyramid. Sweep along the physical flight and around the inner corner
  // before handing a step back to the exterior at the bottom tread.
  function resolveWalk(from,x,z,r,out){
    const {x:a,z:b,y}=from;
    if(r>=half||x<stairX||(!onDeck(a,b,y)&&
       !(inSteps(a,b)&&Math.abs(y-stairFloor(a))<1.1)))return false;
    const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/.09));
    let u=a,v=b;
    const dx=(x-a)/n,dz=(z-b)/n;
    for(let i=0;i<n;i++){
      const corner=X-half+r;
      const minX=v>Z-r?corner:stairX;
      const nextX=Math.min(X+half-r-.08,Math.max(minX,u+dx));
      const lo=edge(nextX)+rail+r+.035,hi=nextX<corner?edge(nextX)-r:Z+depth-r;
      // Reject a step through the rail. Do not pull a player sideways
      // into the staircase if approaching from outside it.
      const nextZ=Math.max(lo,Math.min(hi,v+dz));
      if(Math.hypot(nextX-u,nextZ-v)>.2)break;
      u=nextX;v=nextZ;
    }
    out.x=u;out.z=v;out.tree=null;
    out.hit=Math.hypot(u-x,v-z)>.0001;
    return true;
  }
  const roofStart=Z+recess,plans=coveredKhufuPlans(recess);
  // Mark the north passage where the covered plan begins, in district coordinates.
  (parent.userData.miniDoorways??=[]).push({x:x+east,z:z+front+recess,normal:Math.PI,width:2*half});
  parent.userData.monumentVisit={resolveWalk,raisedDeck:true,
    surface(x,z,y){
      if(onDeck(x,z,y))return Y;
      if(inSteps(x,z)){
        const h=stairFloor(x);
        if(y==null||y>=h-.65&&y<h+2.4)return h;
      }
    },
    mapAt(x,z,y){
      if(z<roofStart||!onDeck(x,z,y))return;
      const name=t('art.khufuPassage','Great Pyramid of Khufu · North passage to the first bend');
      return {name,room:name,id:'1',x:x-X,z:z-roofStart,plans,planAngle:0,
        estimated:true,trainingEligible:false,partial:true,outline:false,
        orientation:t('art.planEstimate','Estimated layout · Entrance at top')};
    }
  };
}
