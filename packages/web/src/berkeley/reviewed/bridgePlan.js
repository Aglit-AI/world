const plan={"route":"suspension","axis":[-0.09752692402296033,0.9952328868614722],"center":[-19.59380785651596,-20.716294112165038],"span":1279.6270503869687,"width":29.458452268077238,"top":[228.97999572753906,229.0],"cable":[0.00034460480273636396,0.0004388293161423664,86.14184690149179],"deck":[-1.6786448526809777e-05,0.0002695465581005619,81.69924983890506],"rail":[-14.112701178895804,13.321233618659175],"bars":[116.5,152.5,187.5,220.17455292658443],"hangerStep":15.215541621724189,"hangerPhase":-0.02625271559880677,"measuredWater":0.009999999776482582,"evidence":{"classifiedDeck":2021,"mainDeck":1019,"cableBins":94,"deckMAE50":0.06971300549227522,"cableMAE50":0.4034455226387337,"hangerReturns":2342,"hangerPeak":0.8265518005347715,"arcReturns":16379,"sourceCount":106528}};

// Match the projected centre and north tower used by sites.js. The survey
// axis is in a different frame. Keep the road visible beneath the minimap.
import {projection} from '../../worlds/earth/geography/projection.js';
const frame=projection();
frame.center(37.81975427,-122.47854393);
const [x,z]=frame.position(37.825498105,-122.4792127566);
const length=Math.hypot(x,z);
const point=(s,u)=>[(s*x-u*z)/length,(s*z+u*x)/length];

// East sidewalk only. OFM 20261227 transportation, z14 2617/6330
// and 2617/6329. Fit turns to the wider modeled tower legs. Keep
// the same sections for both map edges, the slab and its support.
import {box as railBox} from '../../mechanics/climb/solids.js';
// Retain the authored distance and pitch. On this one registered
// approach project the sight line onto the walk, not the traffic lane.
// The original marker, other bearings and explicit headings stay intact.
export function eastBearing(chart,focus,px,pz){
 if(!Number.isFinite(focus?.[0])||!Number.isFinite(focus[1])||Math.abs(focus[0]-37.824732102)>1e-8||
    Math.abs(focus[1]+122.479070029)>1e-8)return;
 const [cx,cz]=chart.position(37.81975427,-122.47854393);
 const [sx,sz]=point(422,11.85);
 if(Math.hypot(px-cx-sx,pz-cz-sz)>.05)return;
 return Math.atan2(x,z);
}
const half=plan.span/2;
const knots=[
 [-1301.8,69],[-1276.6,52.4],[-1251.2,39.1],[-1226.6,28.5],
 [-1199.7,20.1],[-1176.1,15.2],[-1153,12.1],[-1130.2,10.9],
 [-978.7,11.6],[-half-17,11.8],[-half-7,22.7],[-half+7,22.7],
 [-half+14.7,11.85],[half-14.7,11.85],[half-7,22.7],[half+7,22.7],
 [half+17,11.8],[983.7,9.2]
];
const sections=[];
for(let i=1;i<knots.length;i++){
 const [a,u]=knots[i-1],[b,v]=knots[i],n=Math.ceil((b-a)/7.5);
 for(let k=0;k<n;k++)sections.push([a+(b-a)*k/n,u+(v-u)*k/n]);
}
sections.push(knots.at(-1));
const first=sections[0][0],last=sections.at(-1)[0];
// At the north dogleg the section is oblique to travel. Widen the
// two short transitions between the last hanger and tower leg.
// Keep both straight tie-ins and the surveyed center stations fixed.
const width=s=>{
 const d=s-half;
 if(d> -14.7+.001&&d<17-.001)return 1.53;
 return Math.abs(Math.abs(s)-half)<14.6?1.24:1.04;
};
// District bicycle study gives ten clear feet on the straight. Keep
// the surveyed hanger side fixed. Return to the original tower turn
// and terminal tie-in over two bays, without moving the grade samples.
const pathRows=sections.map(([s,u])=>{
 const w=width(s);
 const taper=Math.min(Math.abs(Math.abs(s)-half)-17,last-s);
 const extra=s< -half?0:Math.max(0,Math.min(1,taper/15))*(3.048+.11-2*w);
 return [s,u-extra/2,w+extra/2];
});
const edge=k=>pathRows.map(([s,u,w])=>point(s,u+k*w));
plan.rings=[edge(-1).concat(edge(1).reverse())];
plan.walkMap=(ctx,x,z)=>{
 ctx.save();ctx.translate(x,z);ctx.beginPath();
 plan.rings[0].forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));
 ctx.closePath();ctx.fillStyle='#efcea0';ctx.fill();
 ctx.lineWidth=.23;ctx.strokeStyle='#993e2a';ctx.stroke();ctx.restore();
};
const road=s=>(plan.deck[0]*s+plan.deck[1])*s+plan.deck[2];
plan.mountEast=(T,node,store,origin,district,cx,cz,dx,dz)=>{
 const previous=node.userData.eastWalk;
 const local=(s,u)=>[cx+s*dx-u*dz,cz+s*dz+u*dx];
 const grade=(s,u)=>{
  const [a,b]=local(s,u),g=district.ground(a,b);
  const paved=district.roadHeight(a,b);
  return origin.y+Math.max(g,Number.isFinite(paved)?paved:g)+.035;
 };
 const south=grade(...sections[0]),north=grade(...sections.at(-1));
 function height(s,u){
  if(Math.abs(s)<=half)return road(s)+.145;
  const sign=Math.sign(s),r=half*sign;
  const end=sign<0?first:last,t=(s-r)/(end-r);
  const h=road(r)+.145,delta=(sign<0?south:north)-h;
  // Preserve the surveyed tangent at the tower, easing toward the
  // measured endpoint. Never pull an intermediate span to bay water.
  const slope=(2*plan.deck[0]*r+plan.deck[1])*(end-r);
  const y=h+t*(slope+t*(delta-slope));
  return t>.8?Math.max(y,grade(s,u)):y;
 }
 const rows=pathRows.map(([s,u,w],i)=>[s,u,w,height(s,sections[i][1])]);
 const key=[cx,cz,dx,dz,origin.x,origin.z,...rows.map(r=>r[3])];
 if(previous&&key.every((v,i)=>Math.abs(v-previous.userData.key[i])<.002)){
  for(const q of previous.userData.guards)store.add(q);
  return;
 }
 if(previous){previous.removeFromParent();previous.geometry.dispose();previous.material.dispose()}
 const guards=[],pos=[],rgb=[],ink=new T.Color();
 function face(a,b,c,d,col){
  ink.set(col);
  for(const p of [a,b,c,a,c,d]){pos.push(...p);rgb.push(ink.r,ink.g,ink.b)}
 }
 // 2003 roadway safety rail. Keep the existing southern approach.
 const safetySection=(a,b)=>a>=-half+14.7-.001;
 const pt=([s,u,w,h],k,y=0,d=0)=>[s,h+y,u+k*(w+d)];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  face(pt(a,-1),pt(a,1),pt(b,1),pt(b,-1),i%3===0?'#acaaa0':'#b4b1a6');
  face(pt(a,-1,-.28),pt(b,-1,-.28),pt(b,1,-.28),pt(a,1,-.28),'#713b31');
  // Transverse joints stay within the raised wearing surface.
  const joint=[a[0]+.033,a[1]+.033*(b[1]-a[1])/(b[0]-a[0]),
    a[2]+.033*(b[2]-a[2])/(b[0]-a[0]),a[3]+.033*(b[3]-a[3])/(b[0]-a[0])];
  face(pt(a,-1,.003),pt(a,1,.003),pt(joint,1,.003),pt(joint,-1,.003),'#70695e');
  for(const k of [-1,1]){
   const A=pt(a,k),B=pt(b,k);
   face(A,B,pt(b,k,-.28),pt(a,k,-.28),'#ad4029');
   if(Math.abs((a[0]+b[0])/2)>half-15){
    face(pt(a,k,-.28,-.14),pt(b,k,-.28,-.14),pt(b,k,-.88,-.14),pt(a,k,-.88,-.14),'#893421');
    face(pt(a,k,-.88,-.24),pt(b,k,-.88,-.24),pt(b,k,-.88,-.04),pt(a,k,-.88,-.04),'#b44629');
   }
   const [ax,az]=local(A[0],A[2]),[bx,bz]=local(B[0],B[2]);
   const traffic=k<0&&safetySection(a[0],b[0]);
   const top=k>0?1.22:traffic?1.3716:1.02;
   const len=Math.hypot(bx-ax,bz-az);
   // The box retains conservative bounds for indexing. Its cap follows
   // the drawn top rail, including on the downhill return from the tower.
   const ox=origin.x+ax,oz=origin.z+az,ex=(bx-ax)/(len*len),ez=(bz-az)/(len*len);
   const low=A[1]+top,rise=B[1]-A[1];
   guards.push(railBox(ox+(bx-ax)/2,oz+(bz-az)/2,len/2+.025,.055,
    -Math.atan2(bz-az,bx-ax),Math.min(A[1],B[1])-.28,Math.max(A[1],B[1])+top,'wall',{
     noGrip:true,sampleTop(x,z){
      return low+rise*Math.max(0,Math.min(1,(x-ox)*ex+(z-oz)*ez));
     }
    }));
   for(const h of (traffic?[.12,.505,.895,top-.08]:[.12,top-.08])){
    const p=pt(a,k,h,-.045),q=pt(b,k,h,-.045),r=pt(b,k,h,.045),t=pt(a,k,h,.045);
    const up=p=>[p[0],p[1]+.08,p[2]];
    face(p,q,up(q),up(p),'#b23b23');face(t,r,up(r),up(t),'#a43522');
    face(up(p),up(q),up(r),up(t),'#df603b');face(p,t,r,q,'#742b20');
   }
   if(traffic){
    // Public safety railing cable infill. Retain the 918 stiff rails
    // and their contact. Two 3/8 inch strands per clear field (fit).
    if(A[0]>=390&&B[0]<=half+48){
     for(const h of [.30,.4025,.688,.792,1.08,1.185]){
      const r=.0047625;
      const wire=(row,e,d)=>pt(row,k,h+e*r,d*r);
      for(const sign of [-1,1]){
       face(wire(a,-1,sign),wire(b,-1,sign),wire(b,1,sign),wire(a,1,sign),'#854538');
       face(wire(a,sign,-1),wire(b,sign,-1),wire(b,sign,1),wire(a,sign,1),
        sign>0?'#ca8960':'#733d30');
      }
     }
    }
    // Boxed uprights at 12 ft 6 in centres, independent of the grade
    // tessellation. A continuous contact already follows the top rail.
    const pitch=3.81;
    for(let m=Math.ceil(A[0]/pitch);m*pitch<B[0];m++){
     const s=m*pitch,f=(s-A[0])/(B[0]-A[0]),y=A[1]+rise*f,u=A[2]+(B[2]-A[2])*f;
     const foot=(e,d)=>[s+e*.083,y+e*.083*rise/(B[0]-A[0])-.04,u+d*.055+e*.083*(B[2]-A[2])/(B[0]-A[0])];
     const post=[foot(-1,-1),foot(1,-1),foot(1,1),foot(-1,1)];
     const cap=p=>[p[0],p[1]+top+.041,p[2]];
     for(let i=0;i<4;i++){
      const p=post[i],q=post[(i+1)%4];
      face(p,q,cap(q),cap(p),i%2?'#96301e':'#c54828');
     }
     face(...post.map(cap),'#dd6039');
    }
    continue;
   }
   // East outside handrail, District 2007 wind study. Preserve the
   // existing rail envelope, adapting the eight-inch rhythm at corners.
   if(k>0&&A[0]>=390&&B[0]<=half+48){
    const count=Math.max(1,Math.round(len/.2032));
    for(let j=0;j<count;j++){
     const f=(j+.5)/count;
     const section=(e,d,h)=>{
      const t=f+e*.0508/len;
      return [A[0]+(B[0]-A[0])*t,A[1]+rise*t+h,A[2]+(B[2]-A[2])*t+d*.043];
     };
     for(const [lo,hi] of [[0,.12],[.20,top-.08]]){
      for(const d of [-1,1])face(section(-1,d,lo),section(1,d,lo),
       section(1,d,hi),section(-1,d,hi),d<0?'#bc4026':'#aa3923');
      face(section(0,-1,lo),section(0,1,lo),section(0,1,hi),section(0,-1,hi),'#81291d');
     }
    }
    continue;
   }
   const n=Math.ceil(len/(k>0?.29:1.8));
   for(let j=0;j<n;j++){
    const f=(j+.5)/n,s=A[0]+f*(B[0]-A[0]),y=A[1]+f*(B[1]-A[1]),u=A[2]+f*(B[2]-A[2]);
    const d=(B[2]-A[2])*.026/len,e=(B[0]-A[0])*.026/len;
    // A single flat picket disappears when looking along a bay.
    // Return the steel edges down to the knee rail and keep its faces clear.
    if(s<400||s>half+17){
     face([s-e,y,u-d],[s+e,y,u+d],[s+e,y+top-.08,u+d],[s-e,y+top-.08,u-d],'#a63622');
     continue;
    }
    const slant=(B[1]-A[1])*.026/len;
    const section=(v,h)=>[s+v*e,y+h+v*slant,u+v*d];
    for(const [bottom,end] of [[0,.12],[.20,top-.08]]){
     face(section(-1,bottom),section(1,bottom),section(1,end),section(-1,end),'#a63622');
     if(j%5===0||k<0)for(const v of [-1,1]){
      const lip=h=>[s+v*e,y+h+v*slant,u+v*d+k*.04];
      face(section(v,bottom),lip(bottom),lip(end),section(v,end),v<0?'#852d20':'#bf492a');
     }
    }
   }
  }
 }
 // North suspended approach. District design stats: 1125 ft from tower
 // to anchorage. Follow the existing 343.89 m tile fit and refined rows.
 // The mapped east path drifts west at the mainland end. Shift the
 // carriageway with that path after its outboard tower bypass.
 const northAxis=s=>-2.6*Math.max(0,(s-half-17)/(last-half-17));
 const northRows=rows.filter(row=>row[0]>=half-1e-6);
 const deckY=h=>h-.17;
 const girder=(a,b,w,h,c,shade)=>{
  const corner=(p,k,d)=>[p[0],p[1]+d,p[2]+k*w/2];
  for(const k of [-1,1]){
   face(corner(a,k,0),corner(b,k,0),corner(b,k,h),corner(a,k,h),shade);
  }
  for(const d of [0,h])face(corner(a,-1,d),corner(a,1,d),corner(b,1,d),corner(b,-1,d),c);
 };
 for(let j=1;j<northRows.length;j++){
  const [s,,,h]=northRows[j-1],[t,,,g]=northRows[j];
  const a=northAxis(s),b=northAxis(t);
  const at=(side,dy=0)=>[s,deckY(h)+dy,a+side];
  const to=(side,dy=0)=>[t,deckY(g)+dy,b+side];
  // Outer edges meet the main-span box. Buried top edge under the
  // east walk leaves its concrete, marker joints and rails exposed.
  const w=plan.width/2;
  girder(at(0,-1.55),to(0,-1.55),2*w,1.55,'#4a555c','#703426');
  for(const side of [-1,1]){
   const edge=side*plan.width*.47;
   for(const y of [-1.75,-8.75])girder(at(edge,y),to(edge,y),.86,1.1,'#c84a2d','#993220');
   if(side<0){
    girder(at(edge),to(edge),.86,1.045,'#eb7646','#b7472e');
    const [ax,az]=local(s,a+edge),[bx,bz]=local(t,b+edge);
    const len=Math.hypot(bx-ax,bz-az),ox=origin.x+ax,oz=origin.z+az;
    guards.push(railBox(ox+(bx-ax)/2,oz+(bz-az)/2,len/2+.015,.43,
     -Math.atan2(bz-az,bx-ax),deckY(Math.min(h,g)),deckY(Math.max(h,g))+1.045,'wall',{
      noGrip:true,sampleTop(x,z){
       const f=((x-ox)*(bx-ax)+(z-oz)*(bz-az))/(len*len);
       return deckY(h)+1.045+(g-h)*Math.max(0,Math.min(1,f));
      }
     }));
   }
   if(j===northRows.length-1){
    const cap=(u,w,y,Y,c)=>face(to(u-w,y),to(u+w,y),to(u+w,Y),to(u-w,Y),c);
    cap(edge,.43,-8.75,-7.65,'#993220');
    if(side<0){cap(0,w,-1.55,0,'#703426');cap(edge,.43,0,1.045,'#b7472e')}
   }
   face(at(side*9.36,.014),at(side*9.48,.014),to(side*9.48,.014),to(side*9.36,.014),'#ddcfa0');
   for(const lane of [3.16,6.32]){
    const p=at(side*lane,.015),q=to(side*lane,.015);
    const d=(p,k)=>[p[0],p[1],p[2]+k*.055];
    const end=p.map((v,i)=>v+.38*(q[i]-v));
    face(d(p,-1),d(p,1),d(end,1),d(end,-1),'#dfdfcf');
   }
  }
 }
 // North backstays. Surveyed tower intercept and rail offsets, District
 // nominal cable diameter and local suspender pitch. Side-span curvature
 // and the seat within the terminal slab are inferred, not surveyed.
 const crest=(plan.cable[0]*half+plan.cable[1])*half+plan.cable[2];
 const run=last-half,seat=deckY(northRows.at(-1)[3])-.73;
 for(const rail of plan.rail){
  let prev,idx=1;
  for(let n=0;;n++){
   const s=Math.min(last,half+n*plan.hangerStep),f=(s-half)/run;
   while(idx<northRows.length-1&&northRows[idx][0]<s)idx++;
   const [a,,,h]=northRows[idx-1],[b,,,g]=northRows[idx];
   const base=deckY(h+(g-h)*(s-a)/(b-a));
   const y=crest+(seat-crest)*f-48*f*(1-f);
   const u=rail+northAxis(s)+(rail>0?.16*f:0);
   const ring=Array.from({length:8},(_,i)=>{
    const angle=i*Math.PI/4;
    return [s,y+.46*Math.cos(angle),u+.46*Math.sin(angle)];
   });
   if(prev)for(let k=0;k<8;k++){
    const l=(k+1)%8;
    face(prev[k],prev[l],ring[l],ring[k],k===3||k===4?'#943421':'#cb4327');
   }
   if(prev&&y<base+3){
    const [p,H,z0]=prev[0],[ax,az]=local(p,z0),[bx,bz]=local(s,u);
    const len=Math.hypot(bx-ax,bz-az),ox=origin.x+ax,oz=origin.z+az;
    guards.push(railBox(ox+(bx-ax)/2,oz+(bz-az)/2,len/2,.46,
     -Math.atan2(bz-az,bx-ax),Math.min(H-.92,y-.46),Math.max(H,y+.46),'wall',{
      noGrip:true,sampleTop(x,z){
       const f=((x-ox)*(bx-ax)+(z-oz)*(bz-az))/(len*len);
       return H+(y+.46-H)*Math.max(0,Math.min(1,f));
      }
     }));
   }
   prev=ring;
   if(s===last)break;
   if(s<=half+17||y<=base+.5)continue;
   // Keep the first station clear of the outboard tower walk.
   for(const off of [-.115,.115]){
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>[s+off+.055*x,base-.11,u+.055*z]);
    const high=p=>[p[0],y,p[2]];
    for(let i=0;i<4;i++){
     const p=corners[i],q=corners[(i+1)%4];
     face(p,q,high(q),high(p),i%2?'#ad4029':'#c94a2b');
    }
   }
   const [x,z]=local(s,u);
   guards.push(railBox(origin.x+x,origin.z+z,.17,.055,-Math.atan2(dz,dx),base-.11,y,'wall',{noGrip:true}));
  }
 }
 // Continue the two chords' lattice below the carriageway, tying
 // diagonal ends directly into the same rows as the chords.
 for(let j=0;j<northRows.length-1;j+=2){
  const [s,,,h]=northRows[j],[t,,,g]=northRows[Math.min(j+2,northRows.length-1)];
  for(const side of [-1,1])for(const dir of [-1,1]){
   const edge=side*plan.width*.47+dir*.185;
   girder([s,deckY(h)-4.98+dir*3.5,northAxis(s)+edge],
          [t,deckY(g)-4.98-dir*3.5,northAxis(t)+edge],
          .35,.52,dir>0?'#bd4126':'#90341f','#843221');
  }
 }
 // District light standards on a 150 ft rhythm. Model the angled
 // arms and amber lenses as part of this same batched deck. Phase,
 // bracket projection, mast heights and base sizes are inferred.
 const lamps=(s,side,h,u)=>{
  const band=(along,y,w,d)=>[
   [s-w,h+y,u-side*along-d],[s+w,h+y,u-side*along-d],
   [s+w,h+y,u-side*along+d],[s-w,h+y,u-side*along+d]
  ];
  const join=(a,b,c,d)=>{
   for(let k=0;k<4;k++){
    const l=(k+1)%4;
    face(a[k],a[l],b[l],b[k],k%2?d:c);
   }
  };
  const post=[band(0,-.235,.212,.205),band(0,.24,.212,.205),
   band(0,.38,.155,.15),band(0,1.48,.155,.15),band(0,1.65,.118,.11),
   band(0,6.25,.085,.088),band(.09,6.79,.085,.09),
   band(.4,7.29,.084,.135),band(.92,7.62,.081,.16)];
  for(let i=1;i<post.length;i++)join(post[i-1],post[i],'#c5472b','#a83221');
  // Horizontal end sections in the transverse plane of the arm.
  const arm=(t,y,w,d)=>[-1,1,1,-1].map((k,i)=>[s+k*w,h+y+(i<2?-d:d),u-side*t]);
  const elbow=arm(1.09,7.68,.081,.085),tip=arm(2.29,7.84,.079,.075);
  const knee=post.at(-1);
  join(side>0?[knee[0],knee[1],knee[2],knee[3]]:[knee[3],knee[2],knee[1],knee[0]],elbow,'#d44e2f','#a83221');
  join(elbow,tip,'#d44e2f','#a83221');
  const top=band(2.62,7.97,.126,.375),rim=band(2.62,7.755,.209,.47);
  const lens=band(2.62,7.62,.144,.388);
  face(...top,'#d55936');
  join(top,rim,'#9f3828','#b64227');
  join(rim,lens,'#f7c379','#ffda94');
  face(...lens,'#ffd095');
  const [x,z]=local(s,u);
  for(const [w,d,lo,hi] of [[.212,.205,-.235,.38],[.155,.15,.38,1.65],[.118,.11,1.65,6.42]]){
   guards.push(railBox(origin.x+x,origin.z+z,w,d,-Math.atan2(dz,dx),h+lo,h+hi,'wall',{noGrip:true}));
  }
 };
 for(let i=1;i<rows.length;i++){
  const [a,u,w,h]=rows[i-1],[b,v,d,g]=rows[i];
  const pitch=45.72;
  for(let n=Math.ceil(a/pitch);n*pitch<b;n++){
   const s=n*pitch;
   if(s<=-half+32||Math.abs(s-half)<32||s>last-16)continue;
   const f=(s-a)/(b-a),y=h+f*(g-h);
   lamps(s,1,y,u-w+f*((v-d)-(u-w)));
   lamps(s,-1,deckY(y),northAxis(s)-9.73);
  }
 }
 // North portal. Use span.js's six setbacks, foot centres and batter.
 // Morrow's articulated vertical flutes, with estimated reveals.
 const W=plan.width,midRail=(plan.rail[0]+plan.rail[1])/2;
 const footY=plan.measuredWater+12,capY=plan.top[1];
 const legAt=(side,y)=>{
  const foot=midRail+side*W*.62;
  return foot+(plan.rail[side<0?0:1]-foot)*(y-footY)/(capY-footY);
 };
 const thickness=j=>W*(.27-j/6*.113);
 for(const side of [-1,1])for(let j=0;j<6;j++){
  const w=thickness(j),base=footY+(capY-footY)*j/6,end=footY+(capY-footY)*(j+1)/6;
  for(const dir of [-1,1])for(const lateral of [false,true]){
   // Long channels on the portal faces and the outboard return.
   if(lateral&&dir!==side)continue;
   const depth=lateral?w*.5:w*.62+.29;
   const cross=(y,t,r)=>[half+(lateral?t*w:dir*(depth+r)),y,
    legAt(side,y)+(lateral?dir*(depth+r):t*w)];
   for(const i of [-1,0,1]){
    const t=i*(lateral?.35:.26),rise=i===0?.31:.21;
    const row=y=>[cross(y,t-.09,-.09),cross(y,t-.067,rise),
     cross(y,t+.067,rise),cross(y,t+.09,-.09)];
    const a=row(base+.015),b=row(end-.015);
    for(let k=0;k<3;k++)face(a[k],a[k+1],b[k+1],b[k],['#922f20','#d44c2c','#b53922'][k]);
    face(...a,'#7c2c20');face(...b,'#ea693c');
   }
  }
  if(base<road(half)+2&&end>road(half)){
   const [x,z]=local(half,legAt(side,road(half))+side*.15);
   guards.push(railBox(origin.x+x,origin.z+z,w*.62+.60,w*.5+.16,
    -Math.atan2(dz,dx),base,end,'wall',{noGrip:true}));
  }
 }
 // Retain the four measured open intervals. Each stepped bracket
 // seats within the leg and meets the underside of a transverse flange.
 for(const h of plan.bars){
  const j=Math.min(5,Math.floor(6*(h-footY)/(capY-footY)));
  const lower=h-W*.09-.34;
  for(const side of [-1,1]){
   const inside=legAt(side,lower)-side*thickness(j)*.5;
   const block=(u,v,b,t,d)=>{
    const a=[half-d,b,u],c=[half+d,b,u],e=[half+d,b,v],f=[half-d,b,v];
    const up=p=>[p[0],t,p[2]];
    face(a,c,e,f,'#77291f');
    for(const [p,q] of [[a,c],[c,e],[e,f],[f,a]])face(p,q,up(q),up(p),'#bb3c24');
    face(up(a),up(c),up(e),up(f),'#da5632');
   };
   for(let k=0;k<3;k++){
    const y=lower-k*1.17;
    block(inside+side*.68,inside-side*(4.2-k*1.25),y-1.19,y+.04,3.42-.22*k);
   }
  }
  // Folded chevrons in relief on both approaches to the portal.
  for(const dir of [-1,1])for(const side of [-1,1]){
   const line=(offset,r,z)=>[half+dir*(W*.105+r),
    h+offset+z*.14,midRail+side*z];
   for(const y of [-1.63,-.38]){
    const profile=z=>[line(y,-.04,z),line(y+.22,.235,z),
     line(y+.52,.235,z),line(y+.72,-.04,z)];
    const a=profile(0),b=profile(11.5);
    for(let k=0;k<3;k++)face(a[k],a[k+1],b[k+1],b[k],['#842d20','#df5931','#ef7341'][k]);
    face(...b,'#ae3822');
   }
  }
 }
 // Daytime three-and-three median. Follow the actual central slab
 // chords then 917's north rows. Never resample bay grade here.
 const bays=Math.round(plan.span/plan.hangerStep);
 const median=Array.from({length:bays},(_,i)=>{
  const s=plan.span*(i/bays-.5);
  return [s,0,road(s)-.025];
 }).concat(northRows.map(([s,,,h])=>[s,northAxis(s),deckY(h)]));
 for(let i=1;i<median.length;i++){
  const [s,u,h]=median[i-1],[t,v,g]=median[i];
  const p=(f,d,y)=>[s+(t-s)*f,h+(g-h)*f+y,u+(v-u)*f+d];
  const strip=(a,b,d,w,y,color)=>face(p(a,d-w,y),p(a,d+w,y),p(b,d+w,y),p(b,d-w,y),color);
  const section=[[.1524,-.055],[.1524,.17],[.099,.58],[.1524,.68],[.1524,.8128]];
  for(const sign of [-1,1]){
   for(let j=1;j<section.length;j++){
    const at=(f,k)=>p(f,sign*section[k][0],section[k][1]);
    face(at(0,j-1),at(0,j),at(1,j),at(1,j-1),['','#706959','#a29b83','#756947','#c4ac64'][j]);
   }
   strip(0,1,sign*.315,.055,.014,'#e8bc4e');
   if(i<=bays){
    strip(0,1,sign*9.36,.06,.014,'#ddcfa0');
    for(const lane of [3.16,6.32])for(const a of [0,.5]){
     strip(a,a+.19,sign*lane,.055,.015,'#dfdfcf');
    }
   }
  }
  strip(0,1,0,.1524,.8128,'#d4c494');
  for(const f of [0,.5]){
   strip(f,f+.004,0,.1524,.816,'#574e3e');
  }
  for(const f of i===1?[0]:i===median.length-1?[1]:[]){
   for(let j=1;j<section.length;j++){
    const at=(sign,k)=>p(f,sign*section[k][0],section[k][1]);
    face(at(-1,j-1),at(1,j-1),at(1,j),at(-1,j),'#796d50');
   }
  }
  const [x,z]=local(s,u),[X,Z]=local(t,v),len=Math.hypot(X-x,Z-z);
  const ox=origin.x+x,oz=origin.z+z;
  guards.push(railBox(ox+(X-x)/2,oz+(Z-z)/2,len/2+.002,.1524,
   -Math.atan2(Z-z,X-x),Math.min(h,g)-.055,Math.max(h,g)+.8128,'wall',{
    noGrip:true,sampleTop(a,b){
     return h+.8128+(g-h)*Math.max(0,Math.min(1,((a-ox)*(X-x)+(b-oz)*(Z-z))/(len*len)));
    }
   }));
 }
 // East stainless catch mesh and transverse steel arms, 20 ft down
 // and 20 ft out. Fit the edge to the actual bypass, not a line
 // through the tower. Strand gauge and weave are visually simplified.
 const netDrop=6.096;
 const netEdge=row=>row[1]+row[2];
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(a[0]<-half||b[0]>last-17)continue;
  const strand=(f,d,dy=0)=>{
   const x=a[0]+(b[0]-a[0])*f,y=a[3]+(b[3]-a[3])*f-netDrop;
   const edge=netEdge(a)+(netEdge(b)-netEdge(a))*f;
   return [x,y+dy,edge+netDrop*d];
  };
  const full=a[0]>=390&&b[0]<=half+48;
  const across=full?20:9,along=Math.ceil((b[0]-a[0])/(full?.305:.72));
  for(let j=0;j<=across;j++){
   const d=j/across,w=j===0||j===across?.006:.0016;
   face(strand(0,d-w),strand(0,d+w),strand(1,d+w),strand(1,d-w),'#919999');
  }
  for(let j=0;j<along;j++){
   const f=(j+.5)/along,w=.009/(b[0]-a[0]);
   face(strand(f-w,0,.007),strand(f+w,0,.007),strand(f+w,1,.007),strand(f-w,1,.007),'#a6adac');
  }
  const p=strand(0,1),q=strand(1,1);
  girder([p[0],p[1]-.055,p[2]],[q[0],q[1]-.055,q[2]],.062,.057,'#98a0a0','#687679');
  // Attach each arm to a web between the two existing chords.
  const ends=i===rows.length-1||rows[i+1][0]>last-17;
  for(const root of ends?[a,b]:[a]){
  const axis=northAxis(root[0])+plan.width*.47;
  const at=(x,y,u)=>[root[0]+x,root[3]-netDrop+y,u];
  const end=netEdge(root)+netDrop+.035;
  for(const direction of [-1,1]){
   const x=.115*direction;
   face(at(x,-.48,axis),at(x,-.03,axis),at(x,-.03,end),at(x,-.24,end),'#b74127');
   const z=axis+.16*direction;
   face(at(-.17,-2.25,z),at(.17,-2.25,z),at(.17,4.72,z),at(-.17,4.72,z),'#a33220');
   face(at(.17*direction,-2.25,axis-.16),at(.17*direction,-2.25,axis+.16),
    at(.17*direction,4.72,axis+.16),at(.17*direction,4.72,axis-.16),'#862d20');
  }
  face(at(-.115,-.03,axis),at(.115,-.03,axis),at(.115,-.03,end),at(-.115,-.03,end),'#d34f30');
  face(at(-.115,-.48,axis),at(.115,-.48,axis),at(.115,-.24,end),at(-.115,-.24,end),'#782a1d');
  face(at(-.115,-.24,end),at(.115,-.24,end),at(.115,-.03,end),at(-.115,-.03,end),'#9e3522');
  }
 }
 // Tower turns, raised floor beams tied into the existing truss.
 // Cross sections and bracket positions are an interpretive fit.
 const metal924=(a,b,r,R,color,ends=0,n=8)=>{
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
  const x=new T.Vector3().crossVectors(v,Math.abs(v.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
  const z=new T.Vector3().crossVectors(v,x);
  const ring=(p,r)=>Array.from({length:n},(_,i)=>{
   const angle=i*2*Math.PI/n;
   return new T.Vector3(...p).addScaledVector(x,r*Math.cos(angle)).addScaledVector(z,r*Math.sin(angle)).toArray();
  });
  const A=ring(a,r),B=ring(b,R);
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   face(A[i],A[j],B[j],B[i],color);
  }
  if(ends)for(let i=1;i<n-1;i+=2){
   face(A[0],A[i],A[i+1],A[i+2],color);
   face(B[0],B[i],B[i+1],B[i+2],ends);
  }
 };
 for(const [s,u,w,y] of rows){
  // Mirror the bracket only where the main truss reaches the south turn.
  if(s< -half-.001||Math.abs(Math.abs(s)-half)>13)continue;
  const toe=u+w-.20,heel=W*.47-.22;
  const corner=(k,d,l)=>[s+k*.155,y+d,l];
  for(const k of [-1,1]){
   face(corner(k,-.271,heel),corner(k,-.271,toe),corner(k,-.77,toe),corner(k,-1.67,heel),'#b93f26');
  }
  face(corner(-1,-.77,toe),corner(1,-.77,toe),corner(1,-1.67,heel),corner(-1,-1.67,heel),'#802e20');
  face(corner(-1,-.271,heel),corner(1,-.271,heel),corner(1,-.271,toe),corner(-1,-.271,toe),'#c3492c');
 }
 // District lighting inventory, north tower. Hardware only, no
 // dynamic light budget. Estimate paired positions on three faces.
 for(const side of [-1,1])for(const dir of [-1,0,1])for(const k of [-1,1]){
  const y=road(half)+.145;
  const w=thickness(1);
  const station=(h,d,t=0)=>dir===0?
   [half+k*w*.35+t,y+h,legAt(side,y+3.2)+side*(w/2+d)]:
   [half+dir*(w*.62+.29+d),y+h,legAt(side,y+3.2)+k*w*.26+t];
  const rust='#973923',shell='#c04a2a';
  metal924(station(3.2,.16),station(3.2,.73),.098,.098,rust,rust);
  metal924(station(3.2,.62),station(2.95,.62),.053,.053,shell);
  metal924(station(2.95,.62,-.24),station(2.95,.62,.24),.127,.127,shell,rust);
  metal924(station(2.87,.62,-.2024),station(2.87,.62,.2024),.0984,.0984,'#ffd398','#d8a464',12);
  metal924(station(3.26,.54),station(3.48,.54),.101,.18,'#6a4234');
  metal924(station(3.47,.54),station(3.55,.54),.193,.193,rust,'#57382d',12);
  metal924(station(3.55,.54),station(3.564,.54),.155,.155,'#b09a73','#e5c790',12);
 }
 // Fit the band profile to the existing square proxy in span.js.
 // The survey polynomial is evaluated on its actual rendered chords.
 const arc924=s=>(plan.cable[0]*s+plan.cable[1])*s+plan.cable[2];
 for(const rail of plan.rail){
  const previousTips=[];
  for(let i=0;i<bays;i++){
   const s=(i-Math.floor(bays/2))*plan.hangerStep+plan.hangerPhase;
   if(Math.abs(s)>=half-3)continue;
   const pitch=plan.span/bays;
   const a=Math.floor((s+half)/pitch)*pitch-half;
   const slope=(arc924(a+pitch)-arc924(a))/pitch;
   const y=arc924(a)+(s-a)*slope,f=1/Math.hypot(1,slope);
   const section=(d,h,z)=>[s+(d-slope*h)*f,y+(slope*d+h)*f,rail+z];
   const collar=(d,r)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([h,z])=>section(d,h*r,z*r));
   const rings=[collar(-.68,.81),collar(-.53,.975),collar(.53,.975),collar(.68,.81)];
   for(let j=1;j<rings.length;j++){
    const p=rings[j-1],q=rings[j];
    for(let k=0;k<4;k++){
     const l=(k+1)%4;
     face(p[k],p[l],q[l],q[k],['','#e1643d','#a43321','#79291c'][j]);
    }
   }
   for(const side of [-1,1]){
    const tip=section(0,2.02,side*.82);
    metal924(section(0,.94,side*.82),tip,.058,.048,'#b74224','#d44e2e',6);
    const j=side===1?1:0;
    if(previousTips[j])metal924(previousTips[j],tip,.032,.032,'#7c4236',0,6);
    previousTips[j]=tip;
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const walk=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide}));
 walk.receiveShadow=true;walk.name='East sidewalk';node.add(walk);
 walk.userData.key=key;walk.userData.guards=guards;
 for(const q of guards)store.add(q);
 node.userData.eastWalk=walk;
 node.userData.eastHeight=(s,u)=>{
  if(s<first||s>last)return;
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(rows[m][0]<=s)lo=m;else hi=m}
  const a=rows[lo],b=rows[hi],t=(s-a[0])/(b[0]-a[0]);
  const top=a[3]+t*(b[3]-a[3]);
  if(Math.abs(u-a[1]-t*(b[1]-a[1]))<=a[2]+t*(b[2]-a[2]))return top;
  if(s>half&&Math.abs(u-northAxis(s))<=plan.width/2)return deckY(top);
 };
};
export default plan;
