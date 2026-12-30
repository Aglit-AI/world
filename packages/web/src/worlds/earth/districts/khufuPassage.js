// A continuous cut through the lowest north courses. There is no interior
// scene, replacement terrain, interaction trigger or separate light rig.
import {box as solid} from '../../../mechanics/climb/solids.js';
import {t} from '../../../i18n.js';
import {bindVisitSlab} from './terrain.js';
import {khufuEntry,khufuSurvey} from './khufuPlan.js';

const {east,sill,lintel,half,depth,bend,run,landing,steps}=khufuEntry;
const high=lintel-sill;

export function khufuPassage({x,z,ground,base,r,H,width,panel,box,parent,store,offset,sampleTop}){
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
      // Leave the east wall open to the continuous bypass.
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

  const {plans,rows,coffer,pit}=khufuSurvey(front,recess,!!ground);
  const bedrock=['#967956','#b59770','#ad8b66','#887457','#b59e77'];
  const stonePoint=(u,h,v)=>[east+u,h,front+v];
  const stoneBox=(u,h,v,w,t,d,tint)=>block(u,h-sill,v,w,t,d,tint);
  const tile=(a,b,c,d,col,i=0,scale=2)=>slab(a,b,c,d,col,i,scale,.89,.96);
  const granite=['#b47c67','#985d52','#bb866e','#995d54','#ac7666'];
  const gold='#cb995d',wood='#835332',dark='#593d32';
  const inside=(q,u,v)=>u>=q.a&&u<=q.b&&v>=q.c&&v<=q.d;
  // Surface and ceiling contact use the same parametric floor as each
  // visible stone slab. Each cross-wall is cut to its neighbour's aperture.
  function close(q,at){
    const {a,b,c,d,clear}=q,lo=q.floor(at),top=lo+clear;
    const cut=rows.filter(p=>p!==q&&(at===c?p.d:p.c)===at&&p.a<b&&p.b>a&&
      Math.abs(p.floor(at)-lo)<.01).sort((p,r)=>p.a-r.a);
    const fill=(x,u,bottom)=>{
      if(u<=x||bottom>=top-.001)return;
      const p=(k,t)=>stonePoint(k,t,at);
      tile(p(x,bottom),p(u,bottom),p(u,top),p(x,top),q.finish==='granite'?granite[1]:stone[3],3,u-x);
    };
    let x=a;
    for(const p of cut){
      const start=Math.max(a,p.a),end=Math.min(b,p.b);
      fill(x,start,lo);fill(start,end,lo+p.clear);x=end;
    }
    fill(x,b,lo);
  }
  for(const q of rows.slice(1)){
    const {a,b,c,d,clear,key}=q,rock=q.finish==='granite'?granite:q.finish==='rock'?bedrock:stone;
    const gallery=key==='gallery'||key==='greatStep';
    const point=(u,v,h=0)=>stonePoint(u,q.floor(v)+h,v);
    const n=Math.ceil((d-c)/2.3);
    for(let i=0;i<n;i++){
      const v=c+(d-c)*i/n,w=c+(d-c)*(i+1)/n;
      if(key!=='sub')tile(point(a,v),point(b,v),point(b,w),point(a,w),rock[i%5],i,b-a);
      if(key!=='queen')tile(point(a,v,clear),point(a,w,clear),point(b,w,clear),point(b,v,clear),rock[3],i+3,b-a);
      for(const u of [a,b]){
        if((key==='bend'&&u===a)||(key==='queen'&&u===b))continue;
        const courses=Math.ceil(clear/1.13);
        for(let j=0;j<courses;j++){
          const lo=j*clear/courses,hi=(j+1)*clear/courses;
          tile(point(u,v,lo),point(u,w,lo),point(u,w,hi),point(u,v,hi),rock[(i+j*2)%5],i+j,w-v);
        }
        const sign=u===a?1:-1;
        if(gallery){
          // Seven overlapping corbel courses rise to the high centre slot.
          for(let j=0;j<7;j++){
            const lo=clear-(7-j)*.82,hi=lo+.82,t=sign*(j+1)*.074;
            tile(point(u+t,v,lo),point(u+t,w,lo),point(u+t,w,hi),point(u+t,v,hi),stone[(j+i)%5],j+3);
            tile(point(u+t-sign*.074,v,lo),point(u+t-sign*.074,w,lo),point(u+t,w,lo),point(u+t,v,lo),stone[4],j);
          }
        }
        if(q.h!==q.y){
          const e=u+sign*.12;
          tile(point(e,v,.72),point(e,w,.72),point(e,w,.81),point(e,v,.81),wood,5);
          stoneBox(e,q.floor(v)+.39,v,.075,.78,.075,wood);
        }
      }
    }
    if(q.h!==q.y){
      const count=Math.ceil((d-c)/.36);
      for(let i=0;i<count;i++){
        const v=c+(i+.5)*(d-c)/count;
        stoneBox((a+b)/2,q.floor(v)+.013,v,b-a-.32,.056,.048,gold);
      }
    }
    close(q,c);close(q,d);
    if(key==='sub'){
      // Cut four beds around the shaft. The 2.62 m depth is measured,
      // its outline and the walkable protective grille are inferred.
      const left=pit.u-pit.w/2,right=pit.u+pit.w/2,north=pit.v-pit.d/2,south=pit.v+pit.d/2;
      function bed(l,r,n,s,h=0){
        const count=Math.ceil((r-l)/1.65);
        for(let k=0;k<count;k++){
          const x=l+k*(r-l)/count,y=l+(k+1)*(r-l)/count;
          tile(point(x,n,h),point(y,n,h),point(y,s,h),point(x,s,h),bedrock[k%5],k+2,y-x);
        }
      }
      bed(a,b,c,north);bed(a,b,south,d);bed(a,left,north,south);bed(right,b,north,south);
      bed(left,right,north,south,-2.62);
      for(const x of [left,right])tile(point(x,north),point(x,south),point(x,south,-2.62),point(x,north,-2.62),bedrock[3],8);
      for(const v of [north,south])tile(point(left,v),point(right,v),point(right,v,-2.62),point(left,v,-2.62),bedrock[0],3);
      for(let i=0;i<=12;i++)stoneBox(left+i*pit.w/12,q.y-.024,pit.v,.043,.048,pit.d,iron);
      for(let j=0;j<=4;j++)stoneBox(pit.u,q.y-.082,north+j*pit.d/4,pit.w,.068,.055,iron);
      // Leave the east threshold clear. Jagged unfinished cutting along
      // the west wall stays within the collision margin.
      for(let j=0;j<17;j++){
        const v=c+(j+.5)*(d-c)/17,depth=.12+.17*Math.abs(Math.cos(j*1.46));
        const tall=.94+1.42*Math.abs(Math.sin(j*2.19+.2));
        stoneBox(a+depth/2,q.y+tall/2,v,depth,tall,(d-c)/17,bedrock[j%5]);
      }
    }
    if(key==='queen'){
      // Pitched limestone ceiling. Eastern niche with four corbel offsets.
      const m=(c+d)/2;
      for(const v of [c,d])tile(point(a,v,clear),point(a,m,6.23),point(b,m,6.23),point(b,v,clear),stone[2],12,b-a);
      for(const u of [a,b])tile(point(u,c,clear),point(u,m,6.23),point(u,d,clear),point(u,d,clear),stone[1],2);
      const niche=c+3.24;
      const face=(v,w,f,h,x=b)=>tile(point(x,v,f),point(x,w,f),point(x,w,h),point(x,v,h),stone[2],4,w-v);
      for(let i=0;i<5;i++){
        const w=(1.57-i*.265)/2,lo=i*.934,hi=lo+.934;
        face(c,niche-w,lo,hi);face(niche+w,d,lo,hi);
        face(niche-w,niche+w,lo,hi,b+1.04);
        for(const sign of [-1,1]){
          const at=niche+sign*w,z=at-sign*(i===4?w:.1325);
          tile(point(b,at,lo),point(b+1.04,at,lo),point(b+1.04,at,hi),point(b,at,hi),stone[4],2);
          tile(point(b,at,hi),point(b+1.04,at,hi),point(b+1.04,z,hi),point(b,z,hi),stone[1],3);
        }
      }
    }
    if(key==='queen'){
      const left=c+3.24-.785,right=c+3.24+.785;
      tile(point(b,left),point(b,right),point(b+1.04,right),point(b+1.04,left),stone[3],2);
      tile(point(b,c,4.67),point(b,d,4.67),point(b,d,clear),point(b,c,clear),stone[2],4);
    }
    if(key==='ante')for(const u of [a+.04,b-.04])for(let j=0;j<4;j++)
      stoneBox(u,q.y+clear/2,c+.35+j*.71,.074,clear,.16,dark);
    if(key==='king'){
      const {u,v,w,d:len}=coffer;
      stoneBox(u,q.y+.085,v,w,.17,len,granite[1]);
      for(const sign of [-1,1]){
        stoneBox(u+sign*(w-.15)/2,q.y+.61,v,.15,.88,len,granite[3]);
        stoneBox(u,q.y+.61,v+sign*(len-.15)/2,w-.3,.88,.15,granite[1]);
      }
    }
  }

  if(!store)return;
  if(ground){
    // Terrain coordinates are district-local, not shifted player coordinates.
    // The mask is owned by this mounted pyramid, not by the current camera.
    const band=parts=>[Math.min(...parts.map(p=>p.a))-.04,Math.max(...parts.map(p=>p.b))+.04,
      -Math.max(...parts.map(p=>p.d))-.04,-Math.min(...parts.map(p=>p.c))+.04];
    const lower=rows.filter(p=>p.level==='B1');
    const axes=[x+east,z+front,1,0];
    const select=(...keys)=>band(lower.filter(p=>keys.includes(p.key)));
    bindVisitSlab(ground,parent,axes,[select('downEast','downTurn'),select('descent','foot')]);
    bindVisitSlab(ground,parent,axes,[select('recess','mouth','sub'),select('blind')]);
  }
  // Keep the sloping exterior continuous. Split only the bands occupied
  // by the rooms, including the rock between the superposed passages.
  const X=x+offset.x+east,Z=z+offset.z+front,Y=base+offset.y+sill,datum=Y-sill;
  const bounds=(a,b,c,d,lo=-Infinity)=>store.add(solid(X+(a+b)/2,Z+(c+d)/2,
    (b-a)/2,(d-c)/2,0,lo,datum+H,'wall',{sampleTop,material:'stone'}));
  const west=-r-east,eastEdge=r-east,north=-r-front;
  bounds(west,-half,north,bend);
  bounds(half,eastEdge,north,bend);
  bounds(-half,half,north,0);
  bounds(-half,half,recess,bend,Y+high);
  store.add(solid(X,Z+(bend-landing)/2,half,(bend+landing)/2,0,-Infinity,Y,'wall',{material:'stone'}));
  const sorted=values=>[...new Set(values)].sort((a,b)=>a-b);
  const first=Math.min(...rows.map(q=>q.a)),last=Math.max(...rows.map(q=>q.b));
  const ends=sorted(rows.flatMap(q=>[q.c,q.d]).filter(v=>v>=bend));
  bounds(west,first,bend,r-front);bounds(last,eastEdge,bend,r-front);
  bounds(first,last,ends.at(-1),r-front);
  for(let i=1;i<ends.length;i++){
    const c=ends[i-1],d=ends[i],band=rows.filter(q=>q.c<=c&&q.d>=d);
    const edges=sorted([first,last,...band.flatMap(q=>[q.a,q.b])]);
    for(let j=1;j<edges.length;j++){
      const a=edges[j-1],b=edges[j];
      const stack=band.filter(q=>q.a<=a&&q.b>=b).sort((q,p)=>q.floor(c)-p.floor(c));
      if(!stack.length){bounds(a,b,c,d);continue}
      // sampleTop supplies a smooth ramp. Use short ceiling runs so
      // vertical sweeps still follow the incline underneath the shell.
      const n=stack.some(q=>q.h!==q.y)?Math.ceil((d-c)/1.15):1;
      for(let k=0;k<n;k++){
        const v=c+k*(d-c)/n,w=c+(k+1)*(d-c)/n;
        let bottom=-Infinity;
        for(const q of stack){
          const lo=Math.min(q.floor(v),q.floor(w)),hi=Math.max(q.floor(v),q.floor(w));
          store.add(solid(X+(a+b)/2,Z+(v+w)/2,(b-a)/2,(w-v)/2,0,bottom,datum+hi,'smooth',{
            noGrip:true,material:'stone',sampleTop:(x,z)=>datum+q.floor(z-Z)
          }));
          bottom=datum+lo+q.clear;
        }
        bounds(a,b,v,w,bottom);
      }
    }
  }
  store.add(solid(X+coffer.u,Z+coffer.v,coffer.w/2,coffer.d/2,0,datum+43,datum+44.05,
    'smooth',{material:'stone',noGrip:true}));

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
  function partAt(u,v,y){
    if(u<first||u>last||v<0||v>ends.at(-1))return;
    for(const q of rows)if(inside(q,u,v)){
      const rise=y-datum-q.floor(v);
      if(rise>=-.7&&rise<q.clear-.14)return q;
    }
  }
  function resolveWalk(from,x,z,r,out){
    const {x:a,z:b,y}=from;
    if(b>Z+5&&r<half){
      const origin=partAt(a-X,b-Z,y);
      if(!origin)return false;
      let u=a-X,v=b-Z,floor=origin.floor(v);
      const n=Math.max(1,Math.ceil(Math.hypot(x-a,z-b)/.09));
      const dx=(x-a)/n,dz=(z-b)/n;
      function take(s,t){
        const near=(x,z)=>rows.find(q=>inside(q,x,z)&&Math.abs(q.floor(z)-floor)<.7);
        const q=near(s,t);
        if(!q)return false;
        if(q.key==='king'&&Math.abs(s-coffer.u)<coffer.w/2+r&&Math.abs(t-coffer.v)<coffer.d/2+r)return false;
        // A footprint can straddle a seam between two differently sized
        // runs. Never compare an upper walker against the lower branch.
        for(const side of [-1,1]){
          if(!near(s+side*r,t)||!near(s,t+side*r)||
             !near(s+side*r*.707,t+r*.707)||!near(s+side*r*.707,t-r*.707))return false;
        }
        u=s;v=t;floor=q.floor(v);return true;
      }
      for(let i=0;i<n;i++)if(!take(u+dx,v+dz)){
        if(dx)take(u+dx,v);
        if(dz)take(u,v+dz);
      }
      out.x=X+u;out.z=Z+v;out.tree=null;
      out.hit=Math.hypot(out.x-x,out.z-z)>.0001;
      return true;
    }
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
  const roofStart=Z+recess;
  // Mark the north passage where the covered plan begins, in district coordinates.
  (parent.userData.miniDoorways??=[]).push({x:x+east,z:z+front+recess,normal:Math.PI,width:2*half});
  // At the descending dogleg the avatar can clear the corner before the
  // lens does. Sweep the whole arm across adjoining volumes at eye height.
  // Keep an open view out through the north doorway, including the landing.
  function lensClear(u,v,h){
    if(v<recess)return Math.abs(u)<=half&&h>=Y+.15&&h<Y+high-.15;
    const q=partAt(u,v,h);
    if(!q)return false;
    const above=h-datum-q.floor(v);
    return above>.18&&above<q.clear-.18;
  }
  function visitCameraLimit(x,y,z,dx,dy,dz,dist){
    const n=Math.ceil(dist/.10),pad=.26/Math.max(.01,Math.hypot(dx,dz));
    for(let i=1;i<=n;i++){
      const t=i*dist/n,u=x-X+dx*t,v=z-Z+dz*t,h=y+dy*t;
      if(v<=recess&&dz<0&&Math.abs(u)<half-.26&&h>Y+.18&&h<Y+high-.18)return dist;
      if(!lensClear(u,v,h)||!lensClear(u+dz*pad,v-dx*pad,h)||!lensClear(u-dz*pad,v+dx*pad,h))
        return Math.min(dist,Math.max(.32,t-.15));
    }
    return dist;
  }
  parent.userData.monumentVisit={resolveWalk,visitCameraLimit,
    surface(x,z,y,terrain){
      if(terrain){
        // The player controller takes max(terrain,deck). Supply the
        // current low floor here too, never the upper roof or bare DEM.
        const q=partAt(x-X,z-Z,y);
        if(q?.level==='B1')return Math.min(datum+q.floor(z-Z),ground(x-offset.x,z-offset.z)+offset.y);
        return;
      }
      if(onDeck(x,z,y))return Y;
      const q=partAt(x-X,z-Z,y);
      if(q)return datum+q.floor(z-Z);
      if(inSteps(x,z)){
        const h=stairFloor(x);
        if(y==null||y>=h-.65&&y<h+2.4)return h;
      }
    },
    mapAt(x,z,y){
      if(z<roofStart)return;
      const q=partAt(x-X,z-Z,y);
      if(!q)return;
      const name=t('art.khufuInterior','Great Pyramid of Khufu');
      return {name,room:q.name,id:q.level,x:x-X,z:z-roofStart,plans,planAngle:0,
        estimated:true,trainingEligible:false,partial:true,outline:false};
    }
  };
}
