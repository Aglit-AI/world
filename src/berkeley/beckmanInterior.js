import {box as solid,round,covers} from '../climb/solids.js';
import {beckmanPlans,entrance,portalAngle,portalHead,portalWidth,portalX,portalZ,stage,rows,house,radius} from './beckmanPlan.js';
import {t} from '../i18n.js';
const pi=Math.PI,cream='#f0e6d0',gold='#bc944d',walnut='#643c2b',wine='#81293f',floor='#aa7958';
const step=pi/16,doorZ=entrance.z;
const onStage=(x,z)=>Math.abs(x)<=stage.width/2&&z<=stage.lip&&z>=stage.lip-stage.depth;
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
  // Travel consumes a scalar along the outward normal. Land on the
  // mall path, 77 cm beyond the toe at the Popular arrival's northing.
  art.approach=entrance.toe+.77-doorZ;
  art.interior=build;
  art.mapAt=(u,v,y)=>{
    const a=u-x,b=v-z;
    const outside=b>=doorZ;
    if(outside){
      // Follow the tread underfoot. The bottom rises are more than
      // 60 cm below the lobby datum on this grade.
      const surface=art.walkAt?.(u,v);
      if(surface==null||b>=entrance.toe||Math.abs(a)>=entrance.stairWidth/2||
         y<surface-(h.base-h.lift)-.6||y>art.level+3.8)return;
    }else if(Math.hypot(a,b)>radius-.12||y<art.level-.6||y>art.level+3.8)return;
    return {id:'1',plans:beckmanPlans,x:a,z:b,name:h.name,
      room:b>entrance.head?t('caltech.stairs','Stairs'):
        b>doorZ+.2?t('caltech.southWalk','South walk'):
        Math.abs(b-doorZ)<=.2&&Math.abs(a)<entrance.width/2?t('caltech.southEntry','South entrance'):
        onStage(a,b)?t('caltech.stage','Stage'):b>0&&Math.hypot(a,b)>house?t('caltech.lobby','Lobby'):t('caltech.main','Main floor')};
  };
}
function build(b,{box,tri,ground,offset,store}){
  const art=b.campusArt,[cx,cz]=art.center,datum=b.base-b.lift;
  let y=datum+.62;
  for(let i=0;i<16;i++)for(const r of [0,11,22.9]){
    y=Math.max(y,ground(cx+r*Math.sin(i*step*2),cz+r*Math.cos(i*step*2))+.08);
  }
  art.level=y-datum;
  // The streamed wall kit supplies Three and the shared dusk control.
  // Capture dimensions here, once, for both lit mesh and collision.
  const receivers=art.receivers=art.fixtures?{floor,boxes:[]}:null;
  const barriers=[];
  function block(x,h,z,w,height,d,a,color,kind,receiver){
    if(receivers&&receiver)receivers.boxes.push({x,y:h,z,w,h:height,d,paint:color,...receiver});
    else box(cx+x,y+h,cz+z,w,height,d,a,color);
    if(!kind)return;
    if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,w/2,d/2,a,
      offset.y+y+h-height/2,offset.y+y+h+height/2,kind));
    if(kind==='wall'||kind==='thing')barriers.push(solid(x,z,w/2,d/2,a));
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
      b.doors.push({x:cx,z:cz+doorZ,normal:0,length:entrance.width,primary:true,estimated:true});
    }
    if(i===0||i===31){
      // caltech.auditorium draws the two south piers at the ends of
      // the tangent bay. Keep the widening upper bands above the walk.
      const yaw=i*step,half=25.6*Math.tan(step/2);
      const x=s*25.6-c*half,z=c*25.6+s*half,band=(b.eave-datum)/6;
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
  const {run,stairWidth,head,landing}=entrance;
  // Fit the lowest toe across the whole stair. A center-only measurement
  // left a larger first step on the low side of the cross slope.
  const toe=cz+entrance.toe;
  const west=ground(cx-stairWidth/2,toe),middle=ground(cx,toe),east=ground(cx+stairWidth/2,toe);
  const edge=Math.min(west,middle,east);
  const rise=y-edge;
  const n=Math.max(3,Math.ceil(Math.abs(rise)/.15));
  const treadHeight=j=>-rise*j/n;
  // Concrete apron from the stair head to the south sill. No claimed
  // ramp or invented side connection to the wheelchair platform.
  // Flush stone sill spans the sliding track at z + .24. Keep a single
  // level solid from the lobby chord through both finishes to the stair.
  const sill=.48;
  block(0,-.675,doorZ+sill/2,stairWidth,1.35,sill,0,'#b49d76',null,
    {id:'south/sill',type:1});
  block(0,-.675,doorZ+(landing+sill)/2,stairWidth,1.35,landing-sill,0,'#d6cbb6',null,
    {id:'south/walk',type:1});
  // Both ground queries and the player's solid follow the same grade.
  // Do not let a radius query hit the next vertical riser before its tread.
  function southHeight(x,z){
    const dt=Math.min(1,Math.abs(x)*2/stairWidth);
    const low=middle+((x<0?west:east)-middle)*dt;
    return y+(low-y)*Math.max(0,Math.min(1,(z-head)/run));
  }
  if(store)store.add(solid(offset.x+cx,offset.z+cz+(doorZ+entrance.toe)/2,
    stairWidth/2,(entrance.toe-doorZ)/2,0,offset.y+Math.min(y,edge)-1.35,
    offset.y+Math.max(y,west,middle,east),'smooth',{
      sampleTop:(u,v)=>offset.y+southHeight(u-offset.x-cx,v-offset.z-cz)
    }));
  art.approachProfile={run,landing,width:stairWidth,rise,steps:n,headroom:b.lift-art.level};
  for(let j=0;j<n-1;j++){
    const h=treadHeight(j+1);
    block(0,h-.675,head+(j+.5)*run/(n-1),stairWidth,1.35,run/(n-1),0,'#cbbba6',null,{id:'south/tread/'+j,type:1});
  }
  // Paired handrails in Caltech's oblique south entrance photograph.
  // Heights, profile and post spacing are estimated. Keep the sill clear.
  const railHeight=.91,railHalf=.036,steel='#6c6962';
  for(const side of [-1,1]){
    const x=side*2.04;
    const at=(t,dx,dy)=>[cx+x+dx,y+railHeight-rise*t+dy,cz+head+run*t];
    const section=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let k=0;k<4;k++){
      const [u,v]=section[k],[r,s]=section[(k+1)%4];
      const a=at(0,u*railHalf,v*railHalf),b=at(0,r*railHalf,s*railHalf);
      const c=at(1,r*railHalf,s*railHalf),d=at(1,u*railHalf,v*railHalf);
      tri(a,b,c,steel);tri(a,c,d,steel);
    }
    for(let k=0;k<=4;k++){
      const t=k/4,h=treadHeight(Math.min(n,1+Math.floor(t*(n-1))));
      const height=railHeight-rise*t-h;
      block(x,h+height/2,head+run*t,.072,height,.072,0,steel);
    }
    const z=head+run/2;
    barriers.push(solid(x,z,railHalf,run/2));
    if(store)store.add(solid(offset.x+cx+x,offset.z+cz+z,railHalf,run/2,0,
      offset.y+Math.min(y,edge)-.16,offset.y+y+railHeight+railHalf,'wall',
      {tilt:-rise,thick:railHeight+.2,noGrip:true}));
  }
  // Two bollards flank the steps in the daytime and dusk gallery.
  // Place each base on its own terrain sample, outside both handrails.
  art.pathPosts=[-1,1].map(side=>{
    const x=side*(stairWidth/2+.43),z=entrance.toe-.88;
    const foot=ground(cx+x,cz+z);
    const postRadius=.13;
    if(store)store.add(round(offset.x+cx+x,offset.z+cz+z,postRadius,offset.y+foot-.14,offset.y+foot+1.28,'thing'));
    barriers.push(round(x,z,postRadius));
    return [x,foot-datum,z];
  });
  // Radial lobby partition, two audience portals and an inset control booth.
  for(let i=-10;i<=10;i++){
    const a=i*portalAngle/2,s=Math.sin(a),c=Math.cos(a);
    const passage=Math.abs(i)===2;
    if(passage){
      // Width and head height are estimates shared by both portals.
      // The lintel blocks climbing without closing the pedestrian path.
      const x=Math.sign(i)*portalX,jamb=(2.38-portalWidth)/2;
      block(x,(5.5+portalHead)/2,portalZ,2.38,5.5-portalHead,.24,a,walnut);
      if(store)store.add(solid(offset.x+cx+x,offset.z+cz+portalZ,1.19,.12,a,
        offset.y+y+portalHead,offset.y+y+5.5,'wall',{crossbar:true,noGrip:true}));
      for(const side of [-1,1]){
        const u=side*(portalWidth+jamb)/2;
        block(x+u*c,portalHead/2,portalZ-u*s,jamb,portalHead,.27,a,walnut,'wall');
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
        const trim=.105;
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
    block(side*17,2.8,-4.4,.42,5.6,17.2,0,cream,'wall',{id:'orchestra/plaster/'+wallSide,type:2});
    // Continue to the ceiling behind the photographed upper sconces.
    // Keep the existing lower wall and all walking barriers unchanged.
    block(side*17,8,-4.4,.42,4.8,17.2,0,cream,null,{id:'upper/plaster/'+wallSide,type:2});
    block(side*12,3,-11.3,10.6,6,.36,0,walnut,'wall');
  }
  block(0,stage.rise/2,stage.lip-stage.depth/2,stage.width,stage.rise,stage.depth,0,'#2d2730','smooth');
  block(0,3.75,stage.lip-stage.depth,stage.width,7.5,.24,0,'#291d26','wall');
  for(let i=0;i<36;i++){
    const x=(i-17.5)*stage.width/36;
    block(x,stage.rise+stage.opening/2,stage.lip-4.9,stage.width/36+.02,stage.opening,.25,0,i%2?wine:'#66213a');
  }
  block(0,stage.opening+stage.rise+.42,stage.lip,stage.width+.8,.84,.65,0,gold);
  for(const side of [-1,1])block(side*(stage.width/2+.2),2.9,stage.lip,.4,5.8,.65,0,gold,'wall');
  for(const {x,z,w,a,seats} of rows){
    block(x,.43,z,w,.18,.62,a,'#b57855','thing');
    block(x+.27*Math.sin(a),.69,z+.27*Math.cos(a),w,.84,.14,a,wine);
    const back=(d,k,h,width,height,color)=>block(x+d*Math.cos(a)+k*Math.sin(a),h,
      z-d*Math.sin(a)+k*Math.cos(a),width,height,.042,a,color);
    back(0,.354,1.086,w,.045,'#c89b68');
    for(let j=0;j<seats;j++){
      const d=w*((j+.5)/seats-.5);
      back(d,.35,.79,w/seats-.055,.53,j%2?'#ae5551':'#a14a49');
    }
    for(let j=0;j<=seats;j++){
      const d=w*(j/seats-.5);
      block(x+d*Math.cos(a),.43,z-d*Math.sin(a),.07,.73,.48,a,walnut);
    }
  }
  for(const j of [-1,1]){
    const x=j*(stage.width/2+.2);
    for(const delta of [-.23,.23])block(x+delta,2.9,stage.lip+.35,.055,5.8,.07,0,cream);
  }
  // Balcony is visible but not a destination until vertical access is known.
  for(let i=-8;i<=8;i++){
    const a=i*.13,s=Math.sin(a),c=Math.cos(a);
    block(13*s,5.25,13*c,2.44,.62,8,a,'#795244','smooth');
    block(9*s,5.76,9*c,1.24,1.3,.27,a,cream);
    for(let k=0;k<6;k++)block((10+k)*s,6+k*.32,(10+k)*c,(10+k)*.133,.9,.52,a,wine);
  }
  art.blockedAt=(u,v)=>{
    const dx=u-cx,dz=v-cz;
    // Include the outside ends of the rail profiles, beyond the colonnade.
    if(Math.abs(dx)>27||dz< -27||dz>entrance.toe+.32)return false;
    return barriers.some(q=>covers(q,dx,dz,.32));
  };
  art.walkAt=(u,v)=>{
    const x=u-cx,z=v-cz;
    if(Math.abs(x)<stairWidth/2&&z>=doorZ&&z<entrance.toe){
      return southHeight(x,z);
    }
    if(Math.hypot(x,z)<radius)return y+(onStage(x,z)?stage.rise:0);
  };
}
