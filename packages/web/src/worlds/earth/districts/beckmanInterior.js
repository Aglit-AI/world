import {C,G} from '../../../core.js';
import {addBench} from '../benches.js';
import {box as solid,round,covers} from '../../../mechanics/climb/solids.js';
import {deck,balconyRows,flights,suites,radial,strip,beckmanPlans,southBank,entrance,portalAngle,portalHead,portalWidth,portalX,portalZ,stage,stageHeight,rows,house,radius} from './beckmanPlan.js';
import {t} from '../../../i18n.js';
const pi=Math.PI,cream='#f0e6d0',gold='#bc944d',walnut='#643c2b',wine='#81293f',floor='#aa7958';
const step=pi/16,doorZ=entrance.z;
const onStage=(x,z)=>stageHeight(x,z)>0;
export function beckman(h,x,z){
  // Lift the solid drum off the ground. Build the lower wall and the
  // entry gap from the same segments used by the player's collisions.
  h.lift=3.6;h.anchor={x,z:z+doorZ};
  h.rim=[Array.from({length:32},(_,i)=>{
    const a=(i+.5)*step;return [x-radius*Math.sin(a),z+radius*Math.cos(a)];
  })];
  h.x=x;h.z=z;
  const art=h.campusArt;
  art.door=h.anchor;art.entryId='caltech-drum-south';
  // Preserve the structural anchor. Emit each mounted sill once through
  // b.doors so district.miniThresholds can join it to the streamed rim.
  art.southEntries=southBank.pairs.map(({x:mid,id})=>({
    x:x+mid,z:z+doorZ,normal:0,length:2*southBank.leaf,
    primary:mid<0,id,glazedEntry:true,estimated:true
  }));
  // Travel consumes a scalar along the outward normal. Land on the
  // mall path, 77 cm beyond the toe at the Popular arrival's northing.
  art.approach=entrance.toe+.77-doorZ;
  art.interior=build;
  art.mapAt=(u,v,y)=>{
    const a=u-x,b=v-z;
    if(!art.housePlans||b>=doorZ)return;
    const H=y-art.level,R=Math.hypot(a,b),A=Math.abs(Math.atan2(a,b));
    const stairY=deck*Math.min(1,Math.max(0,(A-.68)/.665));
    const climbing=R>=20.4&&R<=22.3&&A>=.68&&A<=1.345&&Math.abs(H-stairY)<.65;
    const upper=climbing?H>=deck/2:H>4.5&&H<deck+1.25&&(
      (R>=8.86&&A<=1.465&&R<=19.4&&(A<=1.105||R>=17.30))||
      (A>=1.345&&A<=1.465&&R<=22.3&&R>=19.3)||(Math.abs(a)<=2&&b>=18.65&&b<=21.2));
    if(!upper&&!climbing&&Math.abs(H)>=1.25)return;

    const localRoom=art.housePlans[upper?'1':'0'].rooms.find(r=>
      !r.visitRings&&a>=r.x&&a<r.x+r.w&&b>=r.z&&b<r.z+r.d);
    const place=climbing?(a<0?'West stairs':'East stairs'):localRoom?.name|| (upper?
      (b>18.65&&Math.abs(a)<2?'Control booth':'Balcony'):null);
    // Test the actual drum chord, including the south opening. The
    // circumscribed circle reaches outside the wall between corners.
    const angle=Math.round(Math.atan2(a,b)/step)*step;
    if(a*Math.sin(angle)+b*Math.cos(angle)>=doorZ)return;
    const lobby=b>0&&Math.hypot(a,b)>house;
    return {id:upper?'2':'1',plans:art.housePlans,x:a,z:b,name:h.name,
      room:place|| (onStage(a,b)?t('caltech.stage','Stage'):
        lobby?t('caltech.lobby','Lobby'):t('caltech.main','Main floor'))};
  };
}
function build(b,{box,tri,ground,offset,store,parent,T}){
  const art=b.campusArt,[cx,cz]=art.center,datum=b.base-b.lift;
  let y=datum+.62;
  for(let i=0;i<16;i++)for(const r of [0,11,22.9]){
    y=Math.max(y,ground(cx+r*Math.sin(i*step*2),cz+r*Math.cos(i*step*2))+.08);
  }
  art.level=y-datum;
  // The streamed wall kit supplies Three and the shared dusk control.
  // Capture dimensions here, once, for both lit mesh and collision.
  const receivers=art.receivers=art.fixtures?{floor,boxes:[]}:null;
  const barriers=[],footprints=[],raised=[];
  // Local heights for 2D street queries. Keep the full 3D store as well.
  const feet=()=>G.player?.pos ? G.player.pos.y-offset.y-y : 0;
  const inTier=(u,v)=>v>0&&Math.abs(Math.atan2(u,v))<1.105&&
    u*u+v*v>=9.135**2&&u*u+v*v<18.55**2;
  const inBooth=(u,v)=>Math.abs(u)<1.95&&v>18.7&&v<21.15;
  // Checked by nearbyBench AND benchPrompt at use time. Re-evaluate
  // against live feet, including when the owning batch is streamed again.
  const access=(x,z,h,contains,pitch)=>({
    stagePitch:pitch,
    get inside(){
      const p=G.player?.pos;
      if(!p||Math.abs(p.y-offset.y-y-h)>.23)return false;
      const u=p.x-offset.x-cx,v=p.z-offset.z-cz;
      const dx=x-u,dz=z-v;
      if(dx*dx+dz*dz>1.55**2||!contains(u,v))return false;
      // Reject an approach across another seat, wall or desk. A segment
      // ending inside its own cushion necessarily intersects that cushion.
      const list=h>4?raised:barriers;
      for(const q of list){
        if(q.r!==undefined||q.lo>h+1.15||q.top<h+.025||
           Math.abs(q.x-u)>q.hx+q.hz+1.56||Math.abs(q.z-v)>q.hx+q.hz+1.56)continue;
        const X=u-q.x,Z=v-q.z;
        const a=X*q.c-Z*q.s,b=X*q.s+Z*q.c;
        const da=dx*q.c-dz*q.s,db=dx*q.s+dz*q.c;
        if(Math.abs(a+da)<=q.hx&&Math.abs(b+db)<=q.hz)continue;
        // Separating axes for the open approach segment and oriented box.
        if(Math.abs(a+da*.5)>q.hx+Math.abs(da)*.5||
           Math.abs(b+db*.5)>q.hz+Math.abs(db)*.5||
           Math.abs(a*db-b*da)>q.hx*Math.abs(db)+q.hz*Math.abs(da))continue;
        return false;
      }
      return true;
    }
  });
  // House plot p1, south lobby and paired passages. The venue chart
  // faces the opposite way. Trace the mounted east/south solids once,
  // retaining row angles and actual clear gaps between the portal jambs.
  function trace(x,z,w,d,a,kind){
    const c=Math.cos(a),s=Math.sin(a);
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
      [x+(u*w*c+v*d*s)/2,z+(v*d*c-u*w*s)/2]);
    footprints.push({kind,points});
  }
  function block(x,h,z,w,height,d,a,color,kind,receiver){
    if(receivers&&receiver)receivers.boxes.push({x,y:h,z,w,h:height,d,paint:color,...receiver});
    else box(cx+x,y+h,cz+z,w,height,d,a,color);
    if(!kind)return;
    if(kind==='wall'&&h-height/2<1.6&&h+height/2>0)
      trace(x,z,w,d,a,'partition');
    if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,w/2,d/2,a,
      offset.y+y+h-height/2,offset.y+y+h+height/2,kind));
    if(kind==='wall'||kind==='thing'||kind==='smooth'){
      const target=kind==='smooth'?raised:barriers;
      target.push(solid(x,z,w/2,d/2,a,h-height/2,h+height/2));
    }
  }
  const polar=(a,r,h)=>[cx+r*Math.sin(a),y+h,cz+r*Math.cos(a)];
  for(let i=0;i<32;i++){
    const a=i*step,s=Math.sin(a),c=Math.cos(a),w=2*radius*Math.sin(step/2);
    const p=polar(a-step/2,radius,0),q=polar(a+step/2,radius,0);
    if(!receivers)tri([cx,y,cz],p,q,floor);
    // Support extends down into the existing grade. Keep the south bay open.
    const lintel=b.lift-art.level;
    if(i)block(s*doorZ,(lintel-3)/2,c*doorZ,w+.05,lintel+3,.32,a,cream,'wall');
    else{
      for(const j of [-1,1])block(j*(w/2-.1),lintel/2,doorZ,.2,lintel,.4,0,walnut,'wall');
      const {post,leaf,depth,pairs}=southBank;
      block(0,lintel/2,doorZ,post,lintel,.4,0,'#949597','wall');
      const previous=art.southLeaves;
      const leaves=art.southLeaves=[];
      function pose(l,t){
        const angle=l.side*t*pi/2,c=Math.cos(angle),s=Math.sin(angle);
        return {angle,c,s,x:l.mid+l.side*leaf*(1-.5*c),
          z:doorZ+.245+l.side*leaf*.5*s};
      }
      function clear(p,x,z){
        const a=x-p.x,d=z-p.z;
        return Math.hypot(Math.max(0,Math.abs(a*p.c-d*p.s)-leaf/2),
          Math.max(0,Math.abs(a*p.s+d*p.c)-depth));
      }
      function sync(l,p){
        l.angle=p.angle;
        Object.assign(l.q,{x:p.x,z:p.z,c:p.c,s:p.s});
        if(l.hit)Object.assign(l.hit,{x:cx+offset.x+p.x,z:cz+offset.z+p.z,c:p.c,s:p.s});
      }
      for(const [i,{x:mid,id}] of pairs.entries()){
        b.doors.push({...art.southEntries[i],y});
        for(const side of [-1,1]){
          const t=previous?.[leaves.length]?.t??0;
          const l={mid,side,t,id:id+'/'+(side<0?'west':'east'),
            q:solid(0,0,leaf/2,depth)};
          const p=pose(l,t);
          if(store)l.hit=store.add(solid(cx+offset.x+p.x,cz+offset.z+p.z,leaf/2,depth,
            p.angle,offset.y+y,offset.y+y+lintel,'smooth',{noGrip:true,sweepRadius:2}));
          sync(l,p);leaves.push(l);
        }
      }
      let last;
      art.tickEntry=(px,pz)=>{
        const x=px-cx,z=pz-cz,now=performance.now();
        const delta=last==null ? .06 : Math.min(.25,(now-last)/360);
        last=now;
        let changed=false;
        for(const l of leaves){
          const near=Math.abs(x-l.mid)<leaf+1&&Math.abs(z-doorZ)<4.4;
          const goal=Math.max(0,Math.min(1,l.t+(near?delta:-delta)));
          while(goal!==l.t){
            const t=near?Math.min(goal,l.t+.01):Math.max(goal,l.t-.01);
            const p=pose(l,t),d=clear(p,x,z);
            if(d<C.HERO_RADIUS+.035&&d<=clear(l.q,x,z))break;
            l.t=t;sync(l,p);changed=true;
          }
        }
        if(changed)art.paintSouth?.();
      };
    }
    if(i===0||i===31){
      // caltech.auditorium draws the two south piers at the ends of
      // the tangent bay. Keep the widening upper bands above the walk.
      // Corner i + 1/2 is drawn by the next bay's negative tangent.
      // Bay 31 previously duplicated the next pier west of the entrance.
      const yaw=((i+1)%32)*step,half=25.6*Math.tan(step/2);
      const x=Math.sin(yaw)*25.6-Math.cos(yaw)*half;
      const z=Math.cos(yaw)*25.6+Math.sin(yaw)*half,band=(b.eave-datum)/6;
      for(let k=0;k<6;k++){
        const r=(.29+k*.056)/2;
        if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,r,r,yaw,
          offset.y+datum+k*band-.005,offset.y+datum+(k+1)*band+.005,'wall'));
        if(!k)barriers.push(solid(x,z,r,r,yaw));
      }
    }else{
      const col=a+step/2,x=Math.sin(col)*25.72,z=Math.cos(col)*25.72;
      const pierRadius=.27;
      if(store)store.add(round(offset.x+cx+x,offset.z+cz+z,pierRadius,-Infinity,offset.y+b.eave,'wall'));
      barriers.push(round(x,z,pierRadius));
    }
    // Fluted gold ceiling seen from the audience, separate from the roof.
    tri([cx,y+14,cz],polar(a+step/2,22.85,10.4),polar(a-step/2,22.85,10.4),i%2?gold:'#d3b160');
    block(s*21.8,10.35,c*21.8,4.34,.28,.5,a,cream);
  }
  if(store)store.add(round(offset.x+cx,offset.z+cz,radius,offset.y+y-.22,offset.y+y,'smooth'));
  // One shared run from the mall, with actual local grade at the outer end.
  // South elevation, Beckman Mall. Flare beyond the two tangent piers.
  // Width inferred from the doorway ratio in Caltech's frontal photo.
  const {run,stairWidth,head,neck,flare}=entrance,half=stairWidth/2;
  const cuts=20;
  const grade=Array.from({length:cuts+1},(_,i)=>
    ground(cx+stairWidth*(i/cuts-.5),cz+entrance.toe));
  const edge=Math.min(...grade),rise=y-edge;
  const n=Math.max(entrance.minRises,Math.ceil(Math.max(...grade.map(g=>Math.abs(g-y)))/.15));
  function toeAt(x){
    const u=Math.max(0,Math.min(cuts,(x/stairWidth+.5)*cuts));
    const i=Math.min(cuts-1,Math.floor(u));
    return grade[i]+(grade[i+1]-grade[i])*(u-i);
  }
  const treadHeight=(x,j)=>(toeAt(x)-y)*j/n;
  function southHeight(x,z){
    if(z<head)return y;
    if(z>=entrance.toe)return toeAt(x);
    return y+treadHeight(x,Math.min(n-1,1+Math.floor((z-head)*(n-1)/run)));
  }
  const sill=.48;
  block(0,-.675,doorZ+sill/2,neck,1.35,sill,0,'#b49d76',null,
    {id:'south/sill',type:1});
  block(0,-.675,(doorZ+sill+flare)/2,neck,1.35,flare-doorZ-sill,0,'#d6cbb6',null,
    {id:'south/walk',type:1});
  block(0,-.675,(flare+head)/2,stairWidth,1.35,head-flare,0,'#dacfb9',null,
    {id:'south/terrace',type:1});
  if(store){
    const X=offset.x+cx,Z=offset.z+cz;
    store.add(solid(X,Z+(doorZ+flare)/2,neck/2,(flare-doorZ)/2,0,
      offset.y+y-1.35,offset.y+y,'smooth'));
    store.add(solid(X,Z+(flare+entrance.toe)/2,half,(entrance.toe-flare)/2,0,
      offset.y+Math.min(y,edge)-1.35,offset.y+Math.max(y,...grade),'smooth',{
        stair:true,sampleTop:(u,v)=>offset.y+southHeight(u-X,v-Z)
      }));
  }
  art.approachProfile={run,landing:entrance.landing,width:stairWidth,rise,steps:n,headroom:b.lift-art.level};
  for(let j=1;j<n;j++){
    const crossfall=grade.map(g=>(g-y)*j/n);
    block(0,-.675,head+(j-.5)*run/(n-1),stairWidth,1.35,run/(n-1),0,
      j%2?'#cbbba6':'#cfc0ad',null,{id:'south/tread/'+(j-1),type:1,crossfall});
  }
  // Two inner divisions visible from the mall at events and after dusk.
  const railHeight=.91,railHalf=.036,steel='#6c6962';
  for(const x of entrance.rails){
    const drop=y-toeAt(x);
    const at=(t,dx,dy)=>[cx+x+dx,y+railHeight-drop*t+dy,cz+head+run*t];
    const section=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let k=0;k<4;k++){
      const [u,v]=section[k],[r,s]=section[(k+1)%4];
      const a=at(0,u*railHalf,v*railHalf),b=at(0,r*railHalf,s*railHalf);
      const c=at(1,r*railHalf,s*railHalf),d=at(1,u*railHalf,v*railHalf);
      tri(a,b,c,steel);tri(a,c,d,steel);
    }
    for(const end of [0,1]){
      const cap=section.map(([u,v])=>at(end,u*railHalf,v*railHalf));
      if(!end)cap.reverse();
      tri(cap[0],cap[1],cap[2],steel);tri(cap[0],cap[2],cap[3],steel);
    }
    for(let k=0;k<Math.min(4,n-1);k++){
      const stock=.052,along=(.5+Math.round(k*(n-2)/3))*run/(n-1),t=along/run;
      const h=southHeight(x,head+along)-y-.012;
      const height=railHeight-drop*t-h;
      block(x,h+height/2,head+along,stock,height,stock,0,steel);
    }
    const z=head+run/2;
    barriers.push(solid(x,z,railHalf,run/2));
    if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,railHalf,run/2,0,
      offset.y+Math.min(y,edge)-.16,offset.y+y+railHeight+railHalf,'wall',
      {tilt:-drop,thick:railHeight+.2,noGrip:true}));
  }
  // Turf shoulders, stopping inside the mapped side paths. The two
  // end rows meet grade. Both triangles are sampled on their own plane.
  const extent=9.7,cols=8,dr=extent-half,grid=[];
  const bankEnd=x=>entrance.toe-.53*(Math.abs(x)-half);
  const insideBank=(x,z)=>Math.abs(x)>=half&&Math.abs(x)<=extent&&z>=flare&&z<=bankEnd(x);
  for(const side of [-1,1]){
    const rows=16;
    const points=Array.from({length:cols+1},(_,i)=>{
      const u=i/cols,x=side*(half+dr*u),end=bankEnd(x);
      return Array.from({length:rows+1},(_,j)=>{
        const v=j/rows,z=flare+v*(end-flare),g=ground(cx+x,cz+z);
        const top=y+(toeAt(side*half)-y)*Math.max(0,(z-head)/(end-head));
        const blend=(1-u*u)*Math.min(1,v*6,(1-v)*9);
        return [cx+x,g+Math.max(0,top-g)*blend+.018*Math.min(1,cols-i,j,rows-j),cz+z];
      });
    });
    grid.push(points);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=points[i][j],b=points[i+1][j],c=points[i+1][j+1],d=points[i][j+1];
      // Broad mowing bands follow the slope of the existing lawn.
      const lawn=['#839443','#859745','#889947','#8b9949'];
      const turf=lawn[Math.min(3,Math.floor(i/4)+((j>>2)&1)+(i===7?1:0))];
      if(side>0){tri(a,d,c,turf);tri(a,c,b,turf)}
      else{tri(a,c,d,turf);tri(a,b,c,turf)}
    }
    if(store){
      const X=cx+offset.x,Z=cz+offset.z;
      store.add(solid(X+side*(half+extent)/2,Z+(flare+entrance.toe)/2,
        dr/2,(entrance.toe-flare)/2,0,offset.y+Math.min(y,edge)-3,offset.y+y+2,'smooth',{
          footprint:(a,b)=>insideBank(a-X,b-Z),
          sampleTop:(a,b)=>offset.y+bankHeight(a-X,b-Z)
        }));
    }
  }
  function bankHeight(x,z){
    const points=grid[x<0?0:1],rows=points[0].length-1;
    const u=(Math.abs(x)-half)*cols/dr,i=Math.max(0,Math.min(cols-1,Math.floor(u))),t=u-i;
    const j=Math.max(0,Math.min(rows-1,Math.floor((z-flare)*rows/(bankEnd(x)-flare))));
    const a=points[i][j],b=points[i+1][j],c=points[i+1][j+1],d=points[i][j+1];
    const dz=cz+z-a[2]-t*(c[2]-a[2]);
    return a[1]+t*(c[1]-a[1])+dz*(dz>0?(d[1]-a[1])/(d[2]-a[2]):(c[1]-b[1])/(c[2]-b[2]));
  }
  // Two bollards flank the steps in the daytime and dusk gallery.
  // Place each base on its own terrain sample, outside both handrails.
  art.pathPosts=[-1,1].map(side=>{
    const x=side*(stairWidth/2+.43),z=entrance.toe-.88;
    const foot=bankHeight(x,z);
    const postRadius=.13;
    if(store)store.add(round(offset.x+cx+x,offset.z+cz+z,postRadius,offset.y+foot-.14,offset.y+foot+1.28,'thing'));
    barriers.push(round(x,z,postRadius));
    return [x,foot-datum,z];
  });
  // Radial lobby partition, two audience portals and an inset control booth.
  for(let i=-10;i<=10;i++){
    const a=i*portalAngle/2,s=Math.sin(a),c=Math.cos(a);
    const passage=Math.abs(i)===2,portalTrim=.105;
    if(passage){
      // Width and head height are estimates shared by both portals.
      // The lintel blocks climbing without closing the pedestrian path.
      const x=Math.sign(i)*portalX,jamb=(2.38-portalWidth)/2;
      block(x,(5.5+portalHead)/2,portalZ,2.38,5.5-portalHead,.24,a,walnut);
      if(store)store.add(solid(offset.x+cx+x,offset.z+cz+portalZ,1.19,.12,a,
        offset.y+y+portalHead,offset.y+y+5.5,'wall',{crossbar:true,noGrip:true}));
      for(const side of [-1,1]){
        const u=side*(portalWidth+jamb)/2;
        // Keep the full clear width and follow the oak casing on the lobby side.
        const jx=x+u*c,jz=portalZ-u*s;
        block(jx,portalHead/2,jz,jamb,portalHead,.27,a,walnut);
        const stop=(d,w,lo,hi,front,back)=>{
          const r=(front+back)/2,h=(back-front)/2;
          const px=x+d*c+r*s,pz=portalZ-d*s+r*c;
          if(store)store.add(solid(offset.x+cx+px,offset.z+cz+pz,w/2,h,a,
            offset.y+y+lo,offset.y+y+hi,'wall',{noGrip:true}));
        };
        stop(u,jamb,0,portalHead,-.135,.135);
        barriers.push(solid(jx,jz,jamb/2,.135,a,0,portalHead));
        trace(jx,jz,jamb,.27,a,'partition');
        const d=side*(portalWidth+portalTrim)/2;
        stop(d,portalTrim,0,.28,.135,.210);
        stop(d,portalTrim,.28,portalHead,.135,.195);
        const px=x+d*c+.1725*s,pz=portalZ-d*s+.1725*c;
        barriers.push(solid(px,pz,portalTrim/2,.0375,a,0,portalHead));
        trace(px,pz,portalTrim,.075,a,'partition');
      }
    }else block(s*house,2.75,c*house,2.38,5.5,.24,a,walnut,'wall');
    block(s*house,5.3,c*house,2.38,.23,.42,a,gold);
    // Oak returns on the lobby face. No trim projects into either aisle.
    if(Math.abs(i)<=6){
      const panel=(d,h,w,t,depth,paint)=>block(s*(house+.15)+c*d,h,c*(house+.15)-s*d,w,t,depth,a,paint);
      // https://auditoriums.caltech.edu/documents/22112/beckman_house_venue.pdf
      // https://auditoriums.caltech.edu/beckman-auditorium (gallery)
      // Undated, reviewed 2026. Paired routes: medium confidence. Casing
      // dimensions and finish estimated. Keep both plan openings clear.
      if(passage){
        const trim=portalTrim;
        for(const side of [-1,1]){
          const d=side*(portalWidth+trim)/2;
          panel(d,portalHead/2,trim,portalHead,.09,'#ab7951');
          panel(d,.14,trim,.28,.12,'#564438');
        }
        panel(0,portalHead+.08,portalWidth+2*trim,.16,.1,'#ab7951');
      }else{
        for(let j=-3;j<=3;j++)panel(j*.32,1.54,.285,2.76,.09,j%2?'#aa704b':'#915838');
        for(const h of [.15,2.96])panel(0,h,2.35,.095,.17,gold);
        if(i%2===0){
          panel(0,2.1,.34,.76,.2,'#523929');
        }
      }
      panel(0,3.62,2.32,1.12,.11,cream);
      for(const d of [-.94,-.47,0,.47,.94])panel(d,3.6,.07,.94,.15,gold);
      block(s*20.1,4.26,c*20.1,2.62,.19,3.65,a,'#e2c7a5');
    }
  }
  // Keep the filtered floor continuous through both approaches.
  for(const side of [-1,1]){
    const wallSide=side<0?'west':'east';
    for(const [lo,hi] of [[-13,-6.8],[-5.2,4.2]])
      block(side*17,2.8,(lo+hi)/2,.42,5.6,hi-lo,0,cream,'wall',{id:'orchestra/plaster/'+wallSide+'/'+lo,type:2});
    block(side*17,4,-6,.42,3.2,1.6,0,cream,'smooth');
    // Continue to the ceiling behind the photographed upper sconces.
    // Keep the existing lower wall and all walking barriers unchanged.
    block(side*17,8,-6.5,.42,4.8,13,0,cream,null,{id:'upper/plaster/'+wallSide,type:2});
    block(side*12,3,-11.3,10.6,6,.36,0,walnut,'wall');
  }
  {
    // Curved front, concentric-looking but shallower upstage return.
    // The existing orchestra floor owns the underside. Only the reveal
    // above the adjoining tread is exposed on each descending edge.
    const {front,back,rise,opening,mainLine,midLine}=stage,halfStage=stage.width/2;
    const point=([x,z],h)=>[cx+x,y+h,cz+z];
    function face(a,b,c,d,color){
      tri(a,b,c,color);tri(a,c,d,color);
    }
    function topStrip(a,b,h,color){
      for(let i=0;i<a.length-1;i++)
        face(point(a[i],h),point(b[i],h),point(b[i+1],h),point(a[i+1],h),color);
    }
    function skirt(a,b,lo,hi,color){
      face(point(a,lo),point(b,lo),point(b,hi),point(a,hi),color);
    }
    topStrip(back,front,rise,'#272629');
    for(let i=0;i<front.length-1;i++){
      const a=front[i],b=front[i+1],u=back[i],v=back[i+1];
      const lo=stageHeight((a[0]+b[0])/2,(a[1]+b[1])/2+.001);
      skirt(a,b,lo,rise-.022,'#493834');
      skirt(a,b,rise-.022,rise,'#171719');
      // Black upstage traveler, backed by the rear contact line.
      skirt(u,v,rise,rise+opening,i%2?'#221f26':'#1b191f');
      skirt(u,v,rise+opening,7.5,'#342c31');
      const dx=v[0]-u[0],dz=v[1]-u[1],len=Math.hypot(dx,dz);
      const x=(u[0]+v[0])/2+.06*dz/len,z=(u[1]+v[1])/2-.06*dx/len,yaw=-Math.atan2(dz,dx);
      trace(x,z,len,.12,yaw,'partition');
      barriers.push(solid(x,z,len/2,.06,yaw,0,7.5));
      if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,len/2,.06,yaw,
        offset.y+y,offset.y+y+7.5,'smooth',{noGrip:true}));
    }
    for(const {a,b,height,points} of stage.treads){
      topStrip(a,b,height,'#383538');
      for(let i=0;i<b.length-1;i++)skirt(b[i],b[i+1],Math.max(0,height-rise/3),height,'#65544a');
      skirt(a[0],b[0],0,height,'#443831');
      skirt(b[b.length-1],a[a.length-1],0,height,'#443831');
      footprints.push({kind:'step',points});
    }
    // One irregular footprint per height, independent of avatar position.
    // Reject the former rectangular corners on both sides of the apron.
    if(store){
      const X=offset.x+cx,Z=offset.z+cz,Y=offset.y+y;
      for(const h of [rise,rise*2/3,rise/3]){
        store.add(solid(X,Z+stage.lip-stage.depth/2,halfStage,stage.depth/2,0,Y,Y+h,'smooth',{
          noGrip:true,stair:h<rise,footprint:(x,z)=>stageHeight(x-X,z-Z)===h
        }));
      }
    }
    // Gold main parked at the jambs. The separate red mid traveler
    // is parted in this rehearsal configuration, not a wall at the lip.
    const head=rise+opening;
    block(0,head+.42,mainLine,stage.width+.8,.84,.38,0,gold);
    for(const side of [-1,1]){
      const x=side*(halfStage+.2),rear=back[0][1];
      const k=side<0?0:front.length-1;
      if(side<0)skirt(back[k],front[k],0,rise,'#312a29');
      else skirt(front[k],back[k],0,rise,'#312a29');
      // Join the existing wing at its back face, leaving both stair mouths open.
      const cheek=6.7-halfStage;
      for(const [a,b] of [[rear,mainLine-.19],[mainLine+.19,-11.48]])
        block(side*(halfStage+cheek/2),3.75,(a+b)/2,cheek,7.5,b-a,0,walnut,'wall');
      block(x,head/2,mainLine,.4,head,.38,0,'#88642e','wall');
      block(x+side*.225,head/2,mainLine,.05,head,.38,0,cream);
      for(let j=0;j<6;j++){
        const d=.14+.04*Math.cos(j*2.3);
        block(side*(6.7+.02+j*.04),head/2,mainLine+.19+d/2,
          .04,head,d,0,j%2?'#ae813a':'#d0a453');
      }
      const w=halfStage-15*.3048;
      for(let j=0;j<20;j++){
        const d=.12+.055*Math.sin(j*1.88);
        block(side*(halfStage-(j+.5)*w/20),rise+opening/2,midLine,w/20,opening,d,0,
          [wine,'#681b2a','#912839','#571526'][j%4]);
      }
      const center=side*(halfStage-w/2);
      trace(center,midLine,w,.18,0,'partition');
      barriers.push(solid(center,midLine,w/2,.09,0,0,head));
      if(store)store.add(solid(offset.x+cx+center,offset.z+cz+midLine,w/2,.09,0,
        offset.y+y,offset.y+y+head,'smooth',{noGrip:true}));
    }
  }
  // Register the exact centers on the shared seat slab. Use the indoor
  // return path so standing never sends the player through a seat back.
  const orchestra=(u,v)=>Math.abs(u)<16.79&&v> -11.12&&
    (v<=0||Math.hypot(u,v)<house-.12);
  const chair=store&&new T.Matrix4();
  // Fictional rehearsal guests. Reserve only inner chairs in the
  // mounted fan, never aisle seats or wheelchair positions. The renderer,
  // player prompts and visitors use the exact same chair transform.
  const guests=new Map([
    ['orchestra-F-2:3','beckman_dev'],['orchestra-F-2:5','beckman_jo'],
    ['orchestra-L-1:5','beckman_ren'],['orchestra-S-3:6','beckman_ivy']
  ]);
  const audience={};
  for(const {id,x,z,w,a,seats} of rows){
    if(chair)chair.makeRotationY(a+pi).scale(new T.Vector3(.51/2.78,1,1));
    // The aisle edge, map and broad contact share the same row limits.
    // The seat surface stops 4 cm below the .52 m Sit and guest anchors.
    // Keep the front low and give the back its own non-grippable contact.
    const c=Math.cos(a),s=Math.sin(a)
    const front=-.31,rear=.375,center=(front+rear)/2
    const rx=x+center*s,rz=z+center*c
    trace(rx,rz,w,rear-front,a,'seat')
    barriers.push(solid(rx,rz,w/2,(rear-front)/2,a,0,1.11))
    if(store){
      const X=offset.x+cx+x,Z=offset.z+cz+z,Y=offset.y+y
      store.add(solid(X,Z,w/2,.31,a,Y,Y+.48,'thing',{noGrip:true}))
      const k=(.20+rear)/2
      store.add(solid(X+k*s,Z+k*c,w/2,(rear-.20)/2,a,Y+.27,Y+1.11,'smooth',{noGrip:true}))
    }
    block(x,.405,z,w,.15,.62,a,'#b57855');
    block(x+.27*Math.sin(a),.69,z+.27*Math.cos(a),w,.84,.14,a,wine);
    const back=(d,k,h,width,height,color)=>block(x+d*Math.cos(a)+k*Math.sin(a),h,
      z-d*Math.sin(a)+k*Math.cos(a),width,height,.042,a,color);
    back(0,.354,1.086,w,.045,'#c89b68');
    for(let j=0;j<seats;j++){
      const d=w*((j+.5)/seats-.5);
      const guest=guests.get(id+':'+j);
      const sx=cx+x+d*Math.cos(a),sz=cz+z-d*Math.sin(a);
      if(guest)audience[guest]={x:sx,z:sz,yaw:a+pi,height:.52};
      else if(chair)addBench(parent,chair.setPosition(sx,y,sz),offset,access(sx-cx,sz-cz,0,orchestra,.22));
      back(d,.35,.79,w/seats-.055,.53,j%2?'#ae5551':'#a14a49');
    }
    for(let j=0;j<=seats;j++){
      // Set the end standards inside the row instead of projecting into
      // the aisle. Carry each arm to the floor and retain the wood cap.
      const d=w*(j/seats-.5)+(j===0 ? .035 : j===seats ? -.035 : 0)
      const u=x+d*c,v=z-d*s
      block(u,.365,v,.067,.73,.20,a,'#514740')
      block(u,.7625,v,.07,.065,.48,a,walnut);
    }
  }
  // Side passages behind the orchestra plaster. Stage right is west.
  const sitAt=(x,z,h,a,contains)=>{
    if(!chair)return;
    chair.makeRotationY(a).scale(new T.Vector3(.48/2.78,1,1));
    addBench(parent,chair.setPosition(cx+x,y+h,cz+z),offset,access(x,z,h,contains));
  };
  for(const {side:q,lo,hi,z,name} of suites){
    const insideSuite=(u,v)=>q*u>18.66&&q*u<21.20&&v>lo+.05&&v<hi-.05;
    const wall=(u,v,w,d)=>block(q*u,1.6,v,w,3.2,d,0,cream,'wall');
    wall(21.25,z,.1,hi-lo);
    wall(19.925,lo,2.65,.1);
    if(hi===3.2)wall(19.925,hi,2.65,.1);
    for(const sign of [-1,1])wall(18.6,z+sign*1.24,.12,1.12);
    block(q*18.6,2.78,z,.12,.84,1.36,0,walnut,'smooth');
    block(q*19.93,3.28,z,2.8,.16,3.6,0,cream,'smooth');
    const item=(u,h,v,w,t,d,color)=>block(q*u,h,z+v,w,t,d,0,color,'thing');
    if(name.startsWith('Dressing')||name==='Restroom'){
      item(20.82,.22,-1.21,.61,.44,.41,'#e4dfcf');
      item(21.04,.63,-1.21,.23,.38,.45,cream);
      item(20.52,1.05,-.63,1.36,2.1,.07,walnut);
      item(20.91,.42,.93,.54,.84,1.43,walnut);
      item(20.86,.87,.93,.65,.06,1.46,cream);
      block(q*20.82,.905,z+.56,.38,.016,.42,0,'#89999b');
      block(q*21.17,1.53,z+.92,.04,1.1,1.44,0,'#a7b6b6');
      if(q<0){
        item(20.14,.24,1.25,.44,.48,.43,wine);
        sitAt(q*20.14,z+1.25,0,q*pi/2,insideSuite);
        block(q*21.17,1.04,z-.17,.04,1.92,.59,0,'#a7b6b6');
      }
    }else{
      item(20.79,.92,-1.24,.76,1.84,.75,'#ada99f');
      item(20.9,.45,.12,.56,.9,1.76,walnut);
      item(20.88,1.07,-.27,.33,.34,.29,'#393733');
      item(19.96,.24,1.36,1.85,.48,.56,wine);
      item(19.96,.7,1.64,1.85,.5,.09,walnut);
      for(const u of [19.4,20,20.56])sitAt(q*u,z+1.36,0,pi,insideSuite);
    }
  }
  // Plot p1, rear desk with flanking follow spots in standby.
  block(0,.405,15.42,2.62,.81,.51,0,walnut,'thing');
  block(0,.84,15.42,2.68,.06,.54,0,'#484242');
  for(let j=-8;j<=8;j++)block(.14*j,.88,15.42,.045,.02,.19,0,j%4?cream:gold);
  for(const side of [-1,1]){
    const x=side*2.57;
    block(x,.09,15.68,.62,.18,.58,0,'#393536');
    block(x,.70,15.68,.12,1.22,.12,0,'#514947','thing');
    block(x,1.37,15.68,.38,.35,.78,side*.10,'#353035','thing');
    block(x-side*.04,1.37,15.28,.27,.27,.04,side*.10,'#716970');
    for(const [u,v] of [[x,16.64],[side*.65,16.38]]){
      block(u,.24,v,.45,.48,.45,0,wine,'thing');
      sitAt(u,v,0,pi,(a,b)=>orchestra(a,b)&&b>15.69&&b<17.98);
    }
  }
  for(const q of [-1,1]){
    trace(q*2.57,15.68,.38,.78,q*.10,'partition');
    trace(q*2.57,16.64,.45,.45,0,'seat');
    trace(q*.65,16.38,.45,.45,0,'seat');
  }
  trace(0,15.42,2.68,.54,0,'partition');
  const upstairs=[...beckmanPlans[1].footprints];
  
  const main=beckmanPlans[0];
  art.housePlans=[{...main,rooms:main.rooms.filter(r=>r.z<doorZ),
    footprints,audience,furniture:[],features:main.features.filter(f=>f.kind==='exit'||f.kind==='stairs'&&!f.planOnly),
    doorIds:[...southBank.pairs.map(p=>p.id),...main.doors.slice(2).map(()=>null)]},
    {...beckmanPlans[1],footprints:upstairs}];
  const profile=[[9.135,5.11],[8.93,5.11],[8.93,5.22],[8.865,5.26],
    [8.865,6.31],[8.91,6.37],[9.135,6.37],[9.135,5.11]];
  const finishes=['#453639','#392f36','#d2bd9e',cream,'#e7d6b8',walnut,'#765448'];
  const section=a=>profile.map(([r,h])=>polar(a,r,h));
  let prev=section(-8.5*.13);
  for(let j=1;j<=68;j++){
    const next=section((j/4-8.5)*.13);
    for(let k=0;k<finishes.length;k++){
      tri(prev[k],prev[k+1],next[k+1],finishes[k]);
      tri(prev[k],next[k+1],next[k],finishes[k]);
    }
    prev=next;
  }
  for(const side of [-1,1]){
    const end=section(side*8.5*.13).slice(0,-1);
    if(side<0)end.reverse();
    for(let k=1;k<end.length-1;k++)tri(end[0],end[k],end[k+1],cream);
  }
  // One tier surface per angular cell. The contact is clipped to the
  // four rendered edges, so a flight cannot become a rectangular lid.
  function cell(a,b,r,R,h,base,paint,flight=false){
    const pts=[radial(a,r),radial(b,r),radial(b,R),radial(a,R)];
    const top=pts.map(([x,z])=>[cx+x,y+h,cz+z]);
    const bot=pts.map(([x,z])=>[cx+x,y+base,cz+z]);
    const face=(A,B,C,D,col)=>{tri(A,B,C,col);tri(A,C,D,col)};
    face(top[0],top[3],top[2],top[1],paint);
    face(bot[0],bot[1],bot[2],bot[3],'#513b36');
    for(let i=0;i<4;i++){
      // No coincident vertical faces at internal sector joins.
      const j=(i+1)%4;
      if(flight){
        if(i===(a<0?1:3)){
          const L=Math.max(base,h-deck/42);
          const point=k=>[top[k][0],y+L,top[k][2]];
          face(point(i),point(j),top[j],top[i],'#694637');
          continue;
        }
        if(i===(a<0?3:1)){
          const underside=Math.min(h,Math.max(base,h+deck/42-.29));
          const point=k=>[top[k][0],y+underside,top[k][2]];
          if(underside>base)face(bot[i],bot[j],point(j),point(i),'#514039');
          continue;
        }
      }else{
        if(i===1&&Math.abs(b-1.105)>.00001&&Math.abs(b-1.465)>.00001&&Math.abs(b-.13)>.00001)continue;
        if(i===3&&Math.abs(a+1.105)>.00001&&Math.abs(a+1.465)>.00001&&Math.abs(a+.13)>.00001)continue;
        if(i===0&&r>10&&r<17.32&&Math.abs(a)<1.106&&Math.abs(b)<1.106){
          const L=r<11||r>17.30? h : h-.175;
          if(L<h)face([top[i][0],y+L,top[i][2]],[top[j][0],y+L,top[j][2]],top[j],top[i],'#694637');
          continue;
        }
        if(i===2&&R<17.32)continue;
        if(i===0&&r===19.35)continue;
      }
      face(bot[i],bot[j],top[j],top[i],'#694637');
    }
    if(store){
      const X=offset.x+cx,Z=offset.z+cz,Y=offset.y+y;
      const [u,v]=radial((a+b)/2,(r+R)/2);
      const span=(R-r)/2+R*(b-a)/2+.01;
      store.add(solid(X+u,Z+v,span,span,0,Y+base,Y+h,'smooth',{
        noGrip:true,stair:true,footprint:(x,z)=>{
          x-=X;z-=Z;
          for(let i=0;i<4;i++){
            const p=pts[i],q=pts[(i+1)%4];
            if((q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])< -1e-7)return false;
          }
          return true;
        }
      }));
    }
    return pts;
  }
  function guard(a,b,r,h){
    const t=(a+b)/2,w=2*r*Math.sin((b-a)/2)+.01;
    const [x,z]=radial(t,r*Math.cos((b-a)/2));
    block(x,h+.49,z,w,.98,.075,t,walnut,'smooth');
    block(x,h+1,z,w,.045,.09,t,gold);
  }
  for(let j=-34;j<34;j++){
    const a=j*.0325,b=(j+1)*.0325;
    cell(a,b,9.135,10.73,5.56,4.94,'#783943');
    for(let k=0;k<7;k++)
      cell(a,b,10.73+k*.94,10.73+(k+1)*.94,5.56+.175*k,4.94,k%2?'#73303a':'#78313d');
    cell(a,b,17.31,19.35,deck,4.94,'#73303a');
    // The existing sculpted fascia is the front guard.
    {
      const t=(a+b)/2,[x,z]=radial(t,9);
      raised.push(solid(x,z,.151,.135,t,5.11,6.37));
      if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,.151,.135,t,
        offset.y+y+5.11,offset.y+y+6.37,'smooth',{noGrip:true}));
    }
    if(j< -4||j>=4)guard(a,b,19.31,deck);
    else cell(a,b,19.35,21.68,deck,6.32,'#915d44');
  }
  for(const f of flights){
    const side=f.side;
    const seg=(a,b)=>side<0?[-b,-a]:[a,b];
    for(let j=0;j<12;j++){
      const [a,b]=seg(1.105+j*.03,1.135+j*.03);
      cell(a,b,17.31,19.35,deck,6.32,'#73303a');
      guard(a,b,17.35,deck);
      if(j<8)guard(a,b,19.31,deck);
      else{
        cell(a,b,19.35,22.25,deck,6.32,'#73303a');
        guard(a,b,22.2,deck);
      }
    }
    const edgeWall=(a,r,R,h,low=deck)=>{
      const [x,z]=radial(side*a,(r+R)/2);
      block(x,low+h/2,z,.09,h,R-r,side*a,walnut,'smooth');
    };
    edgeWall(1.465,17.31,22.25,1.03);
    edgeWall(1.105,9.135,10.73,1.05,5.56);
    for(let j=0;j<7;j++)edgeWall(1.105,10.73+j*.94,11.67+j*.94,1.05,5.56+.175*j);
    edgeWall(1.345,19.35,20.45,1.03);
    for(let j=0;j<f.n;j++){
      const [a,b]=seg(f.a+(1.345-f.a)*j/f.n,f.a+(1.345-f.a)*(j+1)/f.n);
      const h=deck*(j+1)/f.n;
      const points=cell(a,b,f.inner,f.outer,h,Math.max(0,h-.29),j%2?'#a88565':'#ae906e',true);
      guard(a,b,f.inner+.04,h);guard(a,b,f.outer-.04,h);
      const tread={kind:'step',points};
      footprints.push(tread);upstairs.push(tread);
    }
  }
  // Seven curved rows. Seat contact, arm and back follow the local tangent.
  for(const {r,h,seats,a,da} of balconyRows){
    for(let j=0;j<seats;j++){
      const yaw=a+da*(j+.5-seats/2),[x,z]=radial(yaw,r),w=r*da;
      const [bx,bz]=radial(yaw,r+.28);
      block(x,h+.24,z,w-.015,.48,.59,yaw,wine,'smooth');
      block(bx,h+.785,bz,w-.008,.61,.15,yaw,j%2?'#984547':'#8f4043','smooth');
      block(bx,h+1.105,bz,w-.008,.03,.15,yaw,'#c39869');
      for(const dir of j?[1]:[-1,1]){
        const [u,v]=radial(yaw+dir*da*.5,r);
        block(u,h+.63,v,.048,.30,.46,yaw,walnut);
      }
      if(chair){
        chair.makeRotationY(yaw+pi).scale(new T.Vector3(w/2.78,1,1));
        addBench(parent,chair.setPosition(cx+x,y+h,cz+z),offset,access(x,z,h,inTier,.22));
      }
    }
  }
  // Booth at the rear, console in the east cutout of the last two rows.
  function booth(x,z,w,d){
    block(x,deck+1.32,z,w,2.64,d,0,walnut,'smooth');
    upstairs.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
  }
  for(const side of [-1,1]){
    booth(side*2,19.925,.10,2.55);
    // Open monitoring apertures above solid kick panels.
    block(side*1.34,deck+.42,18.65,1.32,.84,.10,0,walnut,'smooth');
    block(side*1.34,deck+2.49,18.65,1.32,.3,.1,0,walnut,'smooth');
    block(side*.714,deck+1.6,18.65,.068,1.52,.1,0,walnut,'smooth');
    upstairs.push({kind:'partition',points:[[side*.68,18.6],[side*2,18.6],[side*2,18.7],[side*.68,18.7]]});
  }
  booth(0,21.2,4,.10);
  block(0,deck+2.49,18.65,1.36,.30,.1,0,walnut,'smooth');
  block(0,deck+2.71,19.925,4.12,.14,2.65,0,cream,'smooth');
  for(const [x,z,h] of [[-1.21,19.35,deck],[1.36,15.66,deck-.175]]){
    block(x,h+.425,z,1.06,.85,.54,0,'#51443b','smooth');
    block(x,h+.89,z,.98,.08,.47,0,'#353334');
    for(let j=-4;j<=4;j++)block(x+j*.098,h+.942,z,.03,.024,.22,0,j%3?cream:gold);
    const base=x>0?deck:h;
    block(x,base+.24,z+.86,.48,.48,.42,0,wine,'smooth');
    sitAt(x,z+.86,base,pi,x<0?inBooth:inTier);
  }
  art.blockedAt=(u,v)=>{
    const dx=u-cx,dz=v-cz;
    // Include the outside ends of the rail profiles, beyond the colonnade.
    if(Math.abs(dx)>27||dz< -27||dz>entrance.toe+.32)return false;
    if(art.southLeaves?.some(l=>covers(l.q,dx,dz,C.HERO_RADIUS)))return true;
    // The street callback has no y argument. Intersect the current
    // walker with each vertical interval rather than dropping a whole
    // floor at the map switch. The stair guards rise at every tread.
    const h=feet();
    const hit=q=>q.top>h+.025&&q.lo<h+C.HERO_HEIGHT&&covers(q,dx,dz,.32);
    return barriers.some(hit)||raised.some(hit);
  };
  art.walkAt=(u,v)=>{
    const x=u-cx,z=v-cz;
    if(Math.abs(x)<=(z<flare?neck/2:half)&&z>=doorZ&&z<entrance.toe){
      return southHeight(x,z);
    }
    if(insideBank(x,z))return bankHeight(x,z);
    if(Math.hypot(x,z)<radius)return y+stageHeight(x,z);
  };
}
