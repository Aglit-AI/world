// Stanley Hall. Local +z follows the west frontage from its northwest
// corner. Roof breaks measured from model.json, not the single eave value.
// Sierra white granite and copper, per Berkeley's 2007 building facts.
import * as T from 'three';
import {addBench} from '../benches.js';
import {LANTERN} from '../anime/look/palette.js';
import {box as solid} from '../climb/solids.js';

import {glazedBlocks} from './glassOpenings.js';

export function stanleyHall(b,{parent,box,tri,quad,glassSheet,signs,store,offset,ground,compactGraphics}){
  const rim=b.rim[0], [a,h]=rim[13], [p,q]=rim[15];
  const yaw=Math.atan2(p-a,q-h),cs=Math.cos(yaw),sn=Math.sin(yaw);
  const X=(x,z)=>a+x*cs+z*sn, Z=(x,z)=>h+z*cs-x*sn;
  const site=(x,y,z)=>[X(x,z),y,Z(x,z)];
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const block=(x,y,z,w,t,d,col)=>box(X(x,z),y,Z(x,z),w,t,d,yaw,col);
  const white=0xe0ded6, granite=0xc5c6c2, grey=0xabaeac, slate=0x77858c;
  const copper=0x48857c, mint=0x74a79c, dark=0x344852, glass=0x49617a, maple=0x90623d;
  b.ridges=[];
  // checkAccess takes local [centre X, bottom, centre Z, width, height, depth].
  // Record fixed contacts at construction; walkable decks and the moving
  // leaves aren't permanent barriers across their own thresholds.
  const obstacles=[];
  function contact(x,z,w,d,low,high,kind='wall'){
    if(kind==='wall'&&Number.isFinite(low))obstacles.push([x,low,z,w,high-low,d]);
    if(store)store.add(solid(X(x,z)+offset.x,Z(x,z)+offset.z,w/2,d/2,yaw,
      offset.y+low,offset.y+high,kind));
  }
  const skin=glazedBlocks(site,block,quad,glassSheet);
  function mass(x,u,z,v,top,tone=granite,low=0){
    const cx=(x+u)/2,cz=(z+v)/2,w=u-x,d=v-z;
    skin.mass(x,u,z,v,low,top,tone);
    contact(cx,cz,w,d,low===0?-Infinity:low,top,low===0?'wall':'roof');
    block(cx,top-.13,cz,w+.59,.26,d+.59,copper);
    block(cx,top-.37,cz,w+.17,.21,d+.17,white);
    block(cx,top+.024,cz,w-.31,.058,d-.31,0xa4ada9);
  }

  // Terrace heights are in campus survey metres. Keep the top of every
  // occupied volume walkable, including both sides of the deep south notch.
  // https://www.openstreetmap.org/way/24025051 (2025): two approaches,
  // high confidence. Preserve survey stations; OSM levels do not fit the tower.
  // https://qb3.berkeley.edu/facilities/stanley-hall/ (accessed 2026)
  // confirms first-floor cafe and atrium. Draft extents, not a surveyed plan.
  const entry=35.11, sillX=1.35, clear=2.74, bay=4.55;
  const foot=grade(-8.44,35.48),landing=Math.max(grade(0,entry)+1.52,foot+1.97);
  const northEnd=12,southEnd=entry+bay,ceiling=23.9;
  // Retain the survey roof steps. Carve through the adjoining masses too.
  mass(0,22.1,0,56.86,25.89,white,ceiling);
  for(const [x,u,z,v] of [[0,22.1,0,northEnd],[0,22.1,southEnd,56.86]]){
    skin.mass(x,u,z,v,0,ceiling,white);
    contact((x+u)/2,(z+v)/2,u-x,v-z,-Infinity,ceiling);
  }
  mass(22.1,24.48,34.98,44.97,25.89,white,ceiling);
  mass(22.1,24.48,44.97,56.86,25.89,white);
  mass(2.24,21.46,1.83,55.38,27.93,copper,25.89);
  mass(14.5,22.1,-5.86,29.63,32.57,granite,25.89);
  mass(7.98,14.5,-5.64,0,28.13);
  mass(14.5,22.1,-5.86,0,25.89);
  mass(22.1,40.34,-6.8,12,37.33,granite);
  mass(22.1,40.34,12,34.98,37.33,granite,ceiling);
  mass(24.48,40.34,34.98,44.97,32.43,slate,ceiling);
  mass(24.48,34.08,44.97,48.46,32.43,slate,ceiling);
  // North service entrance and projecting tower.
  mass(6.9,17.92,-10.15,-5.64,23.59,grey);
  mass(17.92,34.95,-11.41,-6.8,23.59,grey);
  mass(34.95,47.56,-9.18,-6.8,23.59,grey);
  mass(40.34,47.56,-6.8,5.12,37.64,granite);
  mass(47.56,60.9,-6.94,5.12,50.83);
  mass(40.34,60.9,5.12,12,50.92);
  mass(40.34,51,12,44.97,50.92,granite,ceiling);
  mass(51,60.9,12,44.97,50.92);
  mass(34.08,40.34,44.97,57.32,50.95);
  mass(40.34,51,44.97,57.32,50.95,granite,ceiling);
  mass(51,59.65,44.97,57.32,50.95);
  mass(60.9,65.5,1.48,44.97,47.26,slate);
  mass(59.65,65.5,44.97,55.51,42.42,slate);

  // Separate mechanical screens let the two recesses remain open to the sky.
  function services(x,u,z,v,low,y){
    mass(x,u,z,v,y,copper,low);
    for(const i of [x,u]){
      for(let j=low+.37;j<y-.3;j+=.39)block(i,j,(z+v)/2,.14,.108,v-z-.57,0x356664);
      for(let j=z+.2;j<v;j+=2.58)block(i,(low+y)/2,j,.24,y-low,.115,mint);
    }
    for(const j of [z,v])for(let i=x+.27;i<u;i+=2.13)
      block(i,(low+y)/2,j,.09,y-low,.22,mint);
  }
  services(45.87,56.17,10.28,29.43,50.92,54.14);
  services(40.77,59.64,29.6,44.37,50.92,56.13);
  services(37.18,58.36,45.53,56.82,50.95,54.07);
  for(const z of [33.47,40.37])for(const x of [44,50,56]){
    block(x,56.24,z,3.51,.24,2.76,slate);
    for(let j=-2;j<=2;j++)block(x+j*.61,56.39,z,.25,.074,2.61,grey);
  }

  // The lower auditorium bows out towards Gayley Road. Trace the original
  // edge segments directly instead of filling the curve with a square block.
  const eastRim=rim.slice(25,33).map(([x,z])=>[x,z]);
  const crown=32.57,cx=X(65.42,27),cz=Z(65.42,27);
  for(let i=0;i<eastRim.length-1;i++){
    const [x,z]=eastRim[i],[u,v]=eastRim[i+1],len=Math.hypot(u-x,v-z);
    const turn=-Math.atan2(v-z,u-x);
    const A=[x,crown,z],B=[u,crown,v];
    tri([cx,crown,cz],A,B,mint,true);
    quad(B,A,[x,0,z],[u,0,v],granite);
    box((x+u)/2,crown-.15,(z+v)/2,len+.05,.32,.69,turn,copper);
    const n=Math.max(1,Math.floor(len/2.65));
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,xx=x+t*(u-x),zz=z+t*(v-z);
      box(xx,28.43,zz,len/n-.38,4.91,.31,turn,glass);
      box(xx,29.49,zz,len/n-.29,.14,.46,turn,white);
    }
    if(store)store.add(solid(offset.x+(x+u)/2,offset.z+(z+v)/2,len/2,.13,turn,-Infinity,offset.y+crown,'wall'));
  }
  if(store){
    const arc=eastRim.map(([x,z])=>[(x-a)*cs-(z-h)*sn,(x-a)*sn+(z-h)*cs]);
    const footprint=(x,z)=>{
      x-=offset.x;z-=offset.z;
      const u=(x-a)*cs-(z-h)*sn,v=(x-a)*sn+(z-h)*cs;
      if(u<65.45||v<1.48||v>48.2)return false;
      for(let i=0;i<arc.length-1;i++){
        const [l,m]=arc[i],[r,n]=arc[i+1];
        if(v<=m&&v>=n)return u<=l+(r-l)*(v-m)/(n-m);
      }
      return false;
    };
    store.add(solid(offset.x+cx,offset.z+cz,30,30,0,crown-.31+offset.y,crown+offset.y,'roof',{footprint}));
  }

  // Each run uses its own measured cadence. Frames and glazing share the
  // native instanced materials; only muntins are distance-culled.
  function facade(axis,wall,dir){
    return (u,y,w,t,depth,d,color)=>{
      const draw=color===glass?skin.pane:t>.3&&w>.3&&d<=.32?skin.frame:block;
      if(axis==='x')draw(wall+dir*depth,y,u,d,t,w,color);
      else draw(u,y,wall+dir*depth,w,t,d,color);
    };
  }
  function pane(side,u,y,w,t,paired=false){
    side(u,y,w+.48,t+.43,.018,.19,grey);
    side(u,y,w+.18,t+.18,.088,.205,dark);
    side(u,y,w,t,.17,.225,glass);
    side(u,y-t/2-.13,w+.58,.19,.19,.51,white);
    if(paired)side(u,y,.147,t,.28,.13,mint);
    if(!compactGraphics)side(u,y+t*.29,w,.082,.29,.105,slate);
  }
  const west=facade('x',0,-1), south=facade('z',56.86,1),north=facade('z',0,-1);
  // QB3 / Peg Skorpinski (2020 upload, capture unknown), high confidence
  // in recess and broad stone courses, estimated joint spacing and shades.
  // https://qb3.berkeley.edu/wp-content/uploads/2020/05/Stanley-Hall-Front.jpg-Peg-Skorpinski-1-scaled.jpg
  west(28.42,24.61,57.18,.24,.18,.55,white);
  for(const y of [14.37,19.27])for(const [l,r] of [[0,entry-bay],[southEnd,56.86]])
    west((l+r)/2,y,r-l,.24,.18,.55,white);
  // Projecting copper eave, warm timber underside and exposed brackets.
  west(28.43,25.68,57.2,.34,.96,2.02,copper);
  west(28.43,25.44,57.1,.14,.98,1.96,maple);
  for(let i=0;i<25;i++)west(1.05+2.28*i,25.19,.16,.36,.93,2.02,0x75462e);
  for(let i=0;i<9;i++){
    const z=2.44+i*3.22;
    // Stone panels terminate above the cafe glazing.
    const low=i<5?13.97:19.39;
    for(let k=0;k<4;k++){
      const h=(23.65-low)/4;
      west(z,low+(k+.5)*h,2.36,h-.028,.035,.11,
        [0xd3d2cc,0xcbccc8,0xd9d8d1,0xd0d0cb][(k+i)%4]);
    }
    pane(west,z,21.85,1.55,4.09);
    if(i<5)pane(west,z,16.82,1.51,3.2);
    west(z-1.54,19.58,.33,10.86,.16,.64,white);
  }
  for(let i=0;i<5;i++){
    const z=41.07+3.16*i;
    for(const y of [16.39,21.38])pane(west,z,y,1.79,3.61);
    west(z+1.55,19.53,.34,10.78,.19,.72,white);
  }
  for(let i=0;i<4;i++){
    pane(south,3.31+i*4.79,21.75,2.79,3.15,true);
    pane(south,3.31+i*4.79,16.93,2.79,3.15,true);
  }
  for(let i=0;i<2;i++)pane(north,2.25+i*3.53,20.15,1.94,5.45);

  const tower=facade('x',40.34,-1),upperFacade=facade('x',34.08,-1);
  const labs=facade('z',57.32,1),returnWall=facade('z',-6.94,-1);
  const center=facade('x',22.1,-1),middle=facade('z',34.98,1);
  for(let i=0;i<7;i++){
    const y=20.13+4.68*i;
    for(let j=0;j<6;j++){
      const x=36.27+j*3.73;
      if(!i&&j<=4)continue;
      pane(labs,x,y,1.76,2.54);
    }
    if(i)for(let j=0;j<3;j++)pane(returnWall,50.08+3.72*j,y,1.68,2.47);
    if(i>=3)for(let j=0;j<3;j++)pane(upperFacade,49.42+3.15*j,y,1.91,2.76);
    if(i>=4)for(let j=0;j<10;j++)pane(tower,7.19+j*3.87,y,2.67,2.68,true);
    if(i===3)for(let j=0;j<4;j++)pane(middle,25.19+4.35*j,y,2.92,2.55,true);
    labs(46.89,y+1.93,25.64,.15,.14,.38,white);
  }
  for(let i=0;i<9;i++)pane(center,-4.55+i*4.18,35.02,2.52,2.38,true);
  for(let i=0;i<7;i++)pane(facade('x',14.5,-1),-3.29+i*4.97,30.23,3.02,2.45,true);
  for(let i=0;i<6;i++)pane(facade('z',48.46,1),25.38+1.47*i,29.7,.95,3.56);
  for(const [y,w] of [[23.1,1.03],[27.81,.76],[32.42,1.06],[37.03,.77],[41.53,.76],[46.1,.76]])
    labs(57.65,y,3.46,w,.085,.72,slate);
  for(let j=0;j<6;j++)pane(labs,57.6,25.07+4.53*j,3.18,3.34,true);

  const east=facade('x',65.5,1);
  for(let j=0;j<11;j++){
    const z=3.59+j*3.88;
    for(const y of [34.83,39.51,44.19])pane(east,z,y,3.39,3.03,true);
    east(z+1.89,39.91,.21,13.42,.29,.89,mint);
  }
  const back=facade('z',-6.8,-1);
  for(let j=0;j<6;j++)for(let i=0;i<3;i++)pane(back,24.16+j*3.91,25.94+4.53*i,2.63,2.51,true);

  // The mapped path terminates at west station 35.11. Dimension the
  // flight from the ground at its foot, not from the hill behind the labs.
  const steps=Math.ceil((landing-foot)/.154),run=5.85,tread=run/steps;
  const front=2.59,half=5.63;
  const slab=(x,top,z,w,d,col,walk=true)=>{
    block(x,(top+foot-1.5)/2,z,w,top-foot+1.5,d,col);
    if(walk)contact(x,z,w,d,-Infinity,top);
  };
  slab(-front/2,landing,entry,front,2*half,granite);
  // Local +X climbs from the west path. Keep the visible treads decorative.
  const mid=-front-run/2;
  if(store)store.add(solid(X(mid,entry)+offset.x,Z(mid,entry)+offset.z,
    half,run/2,yaw+Math.PI/2,-Infinity,foot+offset.y,"wall",
    {tilt:landing-foot,thick:landing-foot+1.5}));
  for(let i=0;i<steps;i++){
    const x=-front-(i+.5)*tread,top=landing-(landing-foot)*(i+1)/(steps+1);
    slab(x,top,entry,tread,2*half,i%2?0xc8c4b9:0xc4c2b9,false);
    block(x-tread*.5+.029,top+.006,entry,.06,.017,2*half,0xe5e1d2);
  }
  for(const dir of [-1,1]){
    const z=entry+dir*(half+.28);
    if(dir<0)slab(-front/2,landing+.55,z,front,.56,white);
    for(let i=0;i<steps;i++){
      const x=-front-(i+.5)*tread,y=landing-(landing-foot)*(i+1)/(steps+1);
      if(dir<0||x< -5)slab(x,y+.54,z,tread,.56,white);
    }
    const v=entry+dir*2.85;
    const rail=i=>site(-front-i*run,landing+.92-i*(landing-foot),v);
    const [x,y,f]=rail(0),[l,m,n]=rail(1);
    quad([x,y,f],[l,m,n],[l,m-.096,n],[x,y-.096,f],dark);
    quad([l,m,n],[x,y,f],[x,y-.096,f],[l,m-.096,n],dark);
    for(let j=0;j<=4;j++)block(-front-j*run/4,landing+.4-j*(landing-foot)/4,v,.093,1.01,.093,dark);
  }
  // https://qb3.berkeley.edu/wp-content/uploads/2025/11/2025bioscience-meeting-atrium-900x600px.jpg
  // 2025 upload. Medium confidence in wood lining and dark paving with
  // light inlays. Threshold depth, floor rhythm and partitions estimated.
  // QB3, Feb 2022 pp. 28–29. North is left on the landscape sheets.
  // Register the two atrium axes against the west and south portals.
  // Dimensions, tread rise, room partitions and finishes are estimates.
  // https://lsa2009.berkeley.edu/ClassroomDirections.pdf p2 (105 and 179)
  // https://qb3.berkeley.edu/wp-content/uploads/2020/07/Stanley-Hall_Special-Events_General-Policies-and-Guidelines2.pdf pp3–4
  // https://odac.berkeley.edu/wayfinding/campus-buildings/stanley-hall
  const source='https://qb3.berkeley.edu/wp-content/uploads/2022/03/Stanley-BEP-Feb-2022.pdf';
  const building='campus-slot-48',lower=landing-4.2;
  const plan=(id,y,page)=>({building,id,y,floorLabel:id==='1'?'F1':id,revision:5,
    source:source+'#page='+page,estimated:true,excerpt:true,trainingEligible:false,
    mapOrigin:'generated-collision',rooms:[],doors:[],features:[],footprints:[],
    furniture:[],stairs:[],lifts:[]});
  const upper=plan('1',landing,29),below=plan('B1',lower,28),plans=[below,upper];
  const root=new T.Group(),base=offset?.y??0,ox=a+(offset?.x??0),oz=h+(offset?.z??0);
  root.position.set(a,0,h);root.rotation.y=yaw;root.name='Stanley Hall · Public atriums';
  const local=(x,z)=>[(x-ox)*cs-(z-oz)*sn,(x-ox)*sn+(z-oz)*cs];
  const room=(f,x,r,z,s,name,kind='hall')=>f.rooms.push({
    id:f.id+'-'+f.rooms.length,x,z,w:r-x,d:s-z,name,kind});
  const feature=(f,kind,name,x,z,options={})=>f.features.push({
    id:f.id+'-'+f.features.length,kind,name,x,z,to:[],...options});
  const inside=(r,x,z)=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;
  function panel(f,l,r,n,s,tone=maple,top=ceiling,lo=f.y){
    const x=(l+r)/2,z=(n+s)/2;
    block(x,(top+lo)/2,z,r-l,top-lo,s-n,tone);
    contact(x,z,r-l,s-n,lo,top);
    if(lo<=f.y+1&&top>f.y+1)f.footprints.push({
      kind:'partition',points:[[l,n],[r,n],[r,s],[l,s]]});
  }
  function deck(f,l,r,n,s,color=0x49484a){
    const y=f.y;
    block((l+r)/2,y-.11,(n+s)/2,r-l,.22,s-n,color);
    contact((l+r)/2,(n+s)/2,r-l,s-n,y-.22,y,'roof');
    for(let x=Math.ceil((l+.02)/1.8)*1.8;x<r-.02;x+=1.8)
      block(x,y+.002,(n+s)/2,.038,.006,s-n,0xaca59a);
  }
  const flights=[];
  function flight(x,w,start,end,low,high){
    const run=Math.abs(end-start),dir=Math.sign(end-start),z=(end+start)/2;
    const count=Math.ceil((high-low)/.165),rise=(high-low)/count;
    const path={x,w,start,end,low,high};
    flights.push(path);
    if(store)store.add(solid(X(x,z)+offset.x,Z(x,z)+offset.z,w/2,run/2,
      yaw+(dir<0?Math.PI:0),base+low-.24,base+low,'wall',
      {tilt:high-low,thick:.28,stair:true,noGrip:true}));
    for(let i=0;i<count;i++){
      const v=start+dir*(i+.5)*run/count,y=low+(i+1)*rise;
      block(x,y-.125,v,w,.25,run/count+.003,grey);
      block(x,y+.002,v-dir*(run/count-.045)/2,w,.012,.045,white);
    }
    for(const u of [x-w/2,x+w/2]){
      for(let j=0;;j=Math.min(count,j+2)){
        const y=low+j*rise,v=start+dir*j*run/count;
        block(u,y+.52,v,.055,1.04,.055,dark);
        if(j===count)break;
        const segment=Math.min(count-j,2)*run/count;
        contact(u,v+dir*segment/2,.09,segment,y,y+1.06);
      }
      for(const dy of [.48,1.04]){
        const A=site(u,low+dy,start),B=site(u,high+dy,end);
        const C=site(u,high+dy-.07,end),D=site(u,low+dy-.07,start);
        quad(A,B,C,D,slate);quad(D,C,B,A,slate);
      }
    }
    return path;
  }
  // Winding west approach, south of the broad stair. Survey grade at toe.
  const toe=grade(-4.45,41.4),turn=(toe+landing)/2;
  slab(-2.15,turn,54.6,4.3,2.2,granite);
  for(const [x,low,high,dir] of [[-3.35,toe,turn,1],[-1.45,turn,landing,-1]]){
    const len=dir>0?10.9:12.76,z=53.5-len/2;
    if(store)store.add(solid(X(x,z)+offset.x,Z(x,z)+offset.z,.95,len/2,
      yaw+(dir<0?Math.PI:0),-Infinity,base+low,'wall',{tilt:high-low,thick:3}));
    for(let i=0;i<40;i++)slab(x,low+(high-low)*(i+.5)/40,z+dir*((i+.5)/40-.5)*len,1.9,len/40,granite,false);
    for(const u of [x-.93,x+.93])for(let i=0;i<16;i++){
      const v=z+dir*((i+.5)/16-.5)*len,y=low+(high-low)*(i+.5)/16;
      block(u,y+.48,v,.05,.96,.05,dark);
      block(u,y+.96,v,.07,.08,len/16+.01,slate);
      contact(u,v,.06,len/16,y-.1,y+1);
    }
  }

  // The low end meets the open side of the stair at the existing path.
  slab(-3.85,toe,41.92,2.5,1.36,granite);
  // F1 extends east to the auditorium doors and turns south at the stair.
  deck(upper,0,22.1,12,southEnd);
  deck(upper,22.1,24.48,12,44.97);
  // Lau 106: preserve the rear sill and split the slab around the bowl.
  // All floor heights are relative to the same baked west landing.
  const lau={l:34,r:47,n:12,s:30.38,aisle:45.1,first:15,pitch:1.5,rise:.1,rows:9};
  const base106=landing-(lau.rows-1)*lau.rise;
  const end106=lau.first+(lau.rows-1)*lau.pitch;
  const in106=(x,z)=>x>=lau.l&&x<lau.r&&z>=lau.n&&z<lau.s;
  function floor106(x,z){
    const t=Math.min(lau.rows-1,Math.max(0,(z-lau.first)/lau.pitch));
    return base106+lau.rise*(x>=lau.aisle?t:Math.floor(t));
  }
  deck(upper,24.48,lau.l,12,lau.s);
  deck(upper,lau.r,51,12,lau.s);
  deck(upper,24.48,35.6,lau.s,39.4);
  deck(upper,35.6,38.4,lau.s,34.8);
  deck(upper,38.4,40.34,lau.s,44.97);
  deck(upper,40.34,51,lau.s,46);
  deck({y:base106},lau.l,lau.r,lau.n,lau.first,0x685c51);
  for(let i=0;i<lau.rows-1;i++){
    const z=lau.first+i*lau.pitch,y=floor106(lau.l,z);
    deck({y},lau.l,lau.aisle,z,z+lau.pitch,0x4c4140);
    block((lau.l+lau.aisle)/2,y+.004,z+.03,lau.aisle-lau.l,.009,.06,0xb49761);
  }
  deck(upper,lau.l,lau.r,end106,lau.s,0x4c4140);
  // Continuous side aisle. One inclined plane spans the same endpoints
  // as the tier run, with no transverse lip at the teaching floor.
  const run106=end106-lau.first,w106=lau.r-lau.aisle;
  const cx106=lau.aisle+w106/2,cz106=lau.first+run106/2;
  const ramp106=[site(lau.aisle,base106,lau.first),site(lau.aisle,landing,end106),
    site(lau.r,landing,end106),site(lau.r,base106,lau.first)];
  quad(...ramp106,0x685c51);
  const underside=ramp106.map(([x,y,z])=>[x,y-.22,z]);
  quad(...underside.slice().reverse(),grey);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(ramp106[j],ramp106[i],underside[i],underside[j],grey);
  }
  if(store)store.add(solid(X(cx106,cz106)+offset.x,Z(cx106,cz106)+offset.z,
    w106/2,run106/2,yaw,base+base106-.22,base+base106,'wall',
    {tilt:landing-base106,thick:.22,stair:true,noGrip:true}));
  for(const [l,r,n,s] of [[34,47,12,12.18],[34,34.08,12.18,end106],[47,47.1,12.18,end106]])
    panel(upper,l,r,n,s,maple,landing,base106);
  deck(upper,40.34,46.95,46,57.32);
  deck(upper,50.95,51,46,57.32);
  deck(below,24.48,40.34,34,44.97);
  deck(below,24.48,34.08,44.97,48.46);
  deck(below,24.48,34.08,48.46,55,0xada69a);
  const stair=flight(37,2.8,42.8,34.8,lower,landing);
  const left=stair.x-stair.w/2,right=stair.x+stair.w/2;
  const midFlight=(stair.start+stair.end)/2;
  room(upper,0,9.8,16.2,30.56,'Yali’s Café','room');
  room(upper,9.8,13,12,30.56,'North passage');
  room(upper,13,22.1,12,21,'177 · Multimedia','room');
  room(upper,13,22.1,21,30.56,'179 · Classroom','room');
  room(upper,22.1,34,12,30.56,'105 · Berdahl Auditorium','room');
  room(upper,lau.l,lau.r,lau.n,30.56,'106 · Lau Auditorium','room');
  feature(upper,'service','106 · Lectern',37.6,13.7);
  room(upper,sillX,22.1,30.56,southEnd,'West entrance');
  room(upper,22.1,left,30.56,39.4,'Main atrium');
  room(upper,left,right,30.56,stair.end,'Atrium landing');
  room(upper,left,right,stair.end,midFlight,'Atrium stair','stairs');
  room(upper,right,50.95,30.56,39.4,'South passage');
  const southY=grade(48.95,57.45)+.05;
  const southSteps=flight(48.95,4,46,54,landing,southY);
  room(upper,46.95,50.95,39.4,southSteps.start,'South approach');
  room(upper,46.95,50.95,southSteps.start,southSteps.end,'South steps','stairs');
  room(upper,46.95,50.95,southSteps.end,57.32,'South entrance');
  // The low half of the flight occupies the B1 floor. Keep the clear
  // area under the high half separate from the steps and close the soffit
  // where the remaining headroom falls below two metres.
  room(below,24.48,left,34,44.97,'Lower atrium');
  room(below,right,40.34,34,44.97,'');
  room(below,left,right,34,midFlight-.45,'');
  panel(below,left,right,midFlight-.45,midFlight,maple,lower+1.82);
  room(below,left,right,midFlight,stair.start,'Atrium stair','stairs');
  room(below,left,right,stair.start,44.97,'Stair landing');
  room(below,24.48,34.08,44.97,48.46,'Terrace lobby');
  room(below,24.48,34.08,48.46,55,'Outdoor terrace');
  for(const [from,to,z] of [[upper,below,stair.end],[below,upper,stair.start]]){
    feature(from,'stairs','Atrium stair',stair.x,z,{
      connectionId:building+'-atrium',to:[to.id]});
  }
  feature(upper,'exit','Hearst Mining Circle',sillX,entry,{publicEntry:true,outdoors:true});
  feature(upper,'service','Café counter',7,22);
  feature(upper,'exit','South entrance',southSteps.x,57.32,{outdoors:true});
  feature(below,'exit','Terrace',29.28,48.46);
  // Continuous perimeter, with separate cuts for glass and moving leaves.
  const split=30.56,head=landing+2.85;
  // Stone foundation along the exposed sides of the raised south portal.
  block(45.67,landing/2,57.23,10.66,landing,.18,granite);
  panel(upper,0,51,12,12.18);
  panel(upper,0,9.8,12,16.2,granite);
  panel(upper,0,.2,28.2,split,granite);
  for(let i=0;i<7;i++){
    const z=16.2+(i+.5)*12/7;
    west(z,landing+2.19,12/7,3.22,0,.14,glass);
    west(z-6/7,landing+2.19,.09,3.22,0,.25,dark);
  }
  contact(.1,22.2,.2,12,landing,ceiling);
  block(.1,landing+.29,22.2,.2,.58,12,granite);
  block(.1,(landing+3.8+ceiling)/2,22.2,.2,ceiling-landing-3.8,12,white);
  west(22.2,landing+3.9,12,.2,.92,2.05,copper);
  contact(-.92,22.2,2.05,12,landing+3.8,landing+4,'roof');
  panel(upper,0,22.1,southEnd-.18,southEnd);
  panel(upper,22.1,24.48,39.4,44.97);
  panel(upper,38.4,46.95,39.4,44.97);
  panel(upper,40.34,46.95,44.97,57.32);

  panel(upper,50.95,51,12,57.32);
  panel(upper,47,50.95,12,split);
  panel(upper,12.92,13.08,12,16);
  panel(upper,12.92,13.08,17.8,26);
  panel(upper,12.92,13.08,27.8,split);
  panel(upper,13,22.1,20.92,21.08);
  for(const x of [22.1,34])panel(upper,x-.08,x+.08,12,split);
  for(const [l,r] of [[13,23],[25,35],[37,47]])panel(upper,l,r,split-.18,split);
  const classroomDoors=[16.9,26.9],auditoriumDoors=[24,36];
  for(const z of classroomDoors){
    panel(upper,12.92,13.08,z-.9,z+.9,maple,ceiling,head);
  }
  for(const x of auditoriumDoors){
    panel(upper,x-1,x+1,split-.18,split,maple,ceiling,head);
  }
  upper.doors.push([11.4,split,3.2,0],[9.8,26,0,3],[6.5,split,3,0]);
  panel(upper,9.72,9.88,16.2,24.5);
  panel(upper,9.72,9.88,27.5,split);
  for(const [l,r] of [[0,5],[8,9.8]])panel(upper,l,r,split-.1,split+.1);
  panel(below,24.48,40.34,34,34.18,white,landing-.22);
  panel(below,24.48,24.66,34,39.4,granite,landing-.22);
  panel(below,24.48,24.66,39.4,48.46,granite);
  panel(below,24.48,24.66,48.46,55,granite,grade(24.48,52)+.6);
  panel(below,40.16,40.34,34,44.97,maple,landing-.22);
  panel(below,34.08,40.34,44.79,44.97);
  panel(below,33.9,34.08,44.97,55,granite);
  panel(below,24.48,34.08,54.8,55,grey,grade(29,55)+.6);
  // Guard the opening, leaving both stair landings unobstructed.
  for(const [x,z,w,d] of [[30.04,39.4,11.12,.08],[35.6,37.1,.08,4.6]]){
    block(x,landing+1.07,z,w,.09,d,dark);
    skin.pane(x,landing+.53,z,w,.99,d);
    contact(x,z,w,d,landing,landing+1.12);
    upper.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]});
  }
  // Timber and glass doors. Register each swept contact before the
  // district transfers its staging store into the live climb grid.
  const poses=[],cube=new T.BoxGeometry(),metal=new T.MeshStandardMaterial({color:dark});
  const clearPane=new T.MeshStandardMaterial({color:0x9dd3dd,transparent:true,opacity:.23,depthWrite:false});
  const timber=new T.MeshStandardMaterial({color:maple,roughness:.66});
  function portal(f,x,z,angle,width,y=f.y,teaching=false){
    const c=Math.cos(angle),s=Math.sin(angle),half=width/2;
    // Door spans are unsigned. Only the moving hinge needs orientation.
    f.doors.push([x,z,Math.abs(width*c),Math.abs(width*s)]);
    for(const k of [-1,1]){
      const leaf=new T.Group(),u=x+k*c*half,v=z-k*s*half;
      leaf.position.set(u,y,v);root.add(leaf);
      function part(t,h,w,b,d,material=metal){
        const m=new T.Mesh(cube,material);
        m.position.set(-k*t,h,0);m.scale.set(w,b,d);leaf.add(m);
      }
      for(const t of [.045,half-.045])part(t,1.425,.09,2.85,.1);
      for(const h of [.06,1.05,2.79])part(half/2,h,half-.18,.12,.1);
      if(teaching){
        part(half/2,.525,half-.18,.93,.06,timber);
        part(half/2,1.95,half-.18,1.68,.06,timber);
        part(half/2,1.05,half-.18,.055,.16);
      }else part(half/2,1.425,half-.18,2.61,.03,clearPane);
      const q=solid(0,0,half/2,.065,0,base+y,base+y+2.85,'smooth',{sweepRadius:2.7,noGrip:true});
      let t=0;
      const move=(a,b,h,dt)=>{
        const near=Math.abs(h-y)<1.7&&Math.abs((a-x)*c-(b-z)*s)<half+.85&&
          Math.abs((a-x)*s+(b-z)*c)<3.4;
        t=Math.min(1,Math.max(0,t+(near?dt:-dt)/.47));
        leaf.rotation.y=angle+k*1.56*t*t*(3-2*t);
        q.c=Math.cos(yaw+leaf.rotation.y);q.s=Math.sin(yaw+leaf.rotation.y);
        q.x=ox+cs*u+sn*v-k*q.c*half/2;q.z=oz-sn*u+cs*v+k*q.s*half/2;
      };
      move(0,0,-100,0);store?.add(q);poses.push(move);
    }
  }
  // Turn into the teaching rooms, keeping the public passage and the
  // entire landing in front of 106 clear of the swept leaves.
  for(const z of classroomDoors)portal(upper,13,z,Math.PI/2,1.8,landing,true);
  for(const x of auditoriumDoors)portal(upper,x,split-.09,Math.PI,2,landing,true);
  portal(upper,sillX,entry,Math.PI/2,clear);
  for(const dir of [-1,1]){
    const side=entry+dir*(bay+clear/2)/2;
    skin.pane(sillX,landing+1.425,side,.12,2.85,bay-clear/2);
    contact(sillX,side,.12,bay-clear/2,landing,head);
    panel(upper,0,sillX,entry+dir*(bay-.12)-.12,entry+dir*(bay-.12)+.12,granite);
    for(const delta of [clear/2+.06,bay-.06])
      block(sillX,(landing+ceiling)/2,entry+dir*delta,.2,ceiling-landing,.12,maple);
  }
  block(sillX,head+.1,entry,.32,.2,bay*2,maple);
  skin.pane(sillX,(head+.2+ceiling)/2,entry,.12,ceiling-head-.2,bay*2);
  contact(sillX,entry,.32,bay*2,head,ceiling);
  for(let i=-2;i<=2;i++)block(sillX,(head+.2+ceiling)/2,entry+i*1.58,.19,ceiling-head-.2,.085,dark);
  b.doors.push({id:building,x:X(sillX,entry),z:Z(sillX,entry),normal:yaw-Math.PI/2,
    length:clear,primary:true,chemSill:landing});
  deck({...upper,y:southY},46.95,50.95,southSteps.end,57.32);
  for(const [f,x,z,w,y] of [[below,29.28,48.46,9.6,lower],[upper,48.95,57.32,4,southY]]){
    portal(f,x,z,Math.PI,2.6,y);
    for(const dir of [-1,1]){
      const t=x+dir*(w+2.6)/4;
      skin.pane(t,y+1.425,z,(w-2.6)/2,2.85,.1);
      contact(t,z,(w-2.6)/2,.1,y,y+2.85);
      block(x+dir*1.35,y+1.425,z,.1,2.85,.18,dark);
    }
    if(f===below){
      // The terrace glazing rises past the edge of the upper atrium.
      for(let i=0;i<6;i++){
        const u=x-w/2+(i+.5)*w/6;
        skin.pane(u,(y+2.85+ceiling)/2,z,w/6,ceiling-y-2.85,.12);
        block(u-w/12,(y+2.85+ceiling)/2,z,.09,ceiling-y-2.85,.2,dark);
      }
      for(const t of [y+2.85,landing,landing+3.8,ceiling-.1])block(x,t,z,w,.16,.2,dark);
      contact(x,z,w,.12,y+2.85,ceiling);
    }else panel(f,x-w/2,x+w/2,z-.1,z+.1,white,ceiling,y+2.85);
    if(f===upper)block(x,(landing+y)/2,z,w,y-landing,.18,granite);
  }
  b.doors.push({x:X(48.95,57.32),z:Z(48.95,57.32),normal:yaw,length:2.6,primary:false,chemSill:southY});
  labs(48.95,southY+3.59,5.11,.27,.79,1.98,copper);
  contact(48.95,58.11,5.11,1.98,southY+3.45,southY+3.73,'roof');
  function fitting(f,x,z,w,d,h,col){
    block(x,f.y+h/2,z,w,h,d,col);contact(x,z,w,d,f.y,f.y+h);
    f.furniture.push([x,z,w,d]);
  }
  const seating={inside:false};
  function seat(f,x,z,angle,color){
    block(x,f.y+.23,z,.5,.46,.5,color);
    block(x-.22*Math.sin(angle),f.y+.68,z-.22*Math.cos(angle),.5,.44,.08,color);
    contact(x,z,.5,.5,f.y,f.y+.46);
    const matrix=new T.Matrix4().makeRotationY(yaw+angle);
    matrix.scale(new T.Vector3(.18,.46/.52,.2));
    matrix.setPosition(...site(x,f.y,z));
    addBench(root,matrix,offset,seating);
  }
  function table(f,x,z){
    block(x,f.y+.72,z,1.3,.08,.88,maple);
    block(x,f.y+.34,z,.18,.68,.18,dark);
    contact(x,z,1.3,.88,f.y,f.y+.76);
    f.furniture.push([x,z,1.3,.88]);
    seat(f,x,z-.9,0,slate);seat(f,x,z+.9,Math.PI,slate);
  }
  fitting(upper,7.8,21,.85,5,1.02,maple);
  block(7.8,landing+1.07,21,1.05,.1,5.18,white);
  fitting(upper,9.28,21,.55,5,.9,dark);
  for(const z of [19.7,21.4])block(7.8,landing+1.35,z,.5,.48,.72,slate);
  for(const z of [18.6,22.2,25.8,29])table(upper,3,z);
  for(const x of [26.3,32])for(const z of [36.8,41.6,45.9,51.65])table(below,x,z);
  // The two classrooms have different teaching layouts. Keep a west
  // aisle behind each door and a continuous central approach to the board.
  function worktop(x,z,w){
    block(x,landing+.74,z,w,.07,.52,0xc39b68);
    for(const k of [-1,1])block(x+k*(w/2-.08),landing+.35,z,.06,.7,.44,dark);
    upper.furniture.push([x,z,w,.52]);
    contact(x,z,w,.52,landing,landing+.775);
  }
  for(const [n,front,back] of [[177,12.18,20.92],[179,21.08,30.38]]){
    const center=(front+back)/2,span=back-front;
    block(17.55,landing+3.97,center,8.94,.18,span,white);
    contact(17.55,center,8.94,span,landing+3.88,landing+4.06,'roof');
    block(17.9,landing+1.78,front+.055,6.3,1.6,.1,dark);
    block(17.9,landing+1.78,front+.115,6.12,1.45,.03,0x313d39);
    block(17.9,landing+.97,front+.15,6.32,.06,.26,grey);
    if(n===177){
      block(18,landing+2.12,front+.21,3.36,1.9,.055,white);
      block(18,landing+3.12,front+.21,3.55,.12,.16,slate);
      fitting(upper,14.9,front+1,.82,.64,1.06,maple);
      block(18,landing+3.58,center,.1,.6,.1,slate);
      block(18,landing+3.22,center,.54,.17,.4,white);
      block(18,landing+3.22,center-.21,.13,.12,.06,dark);
    }
    for(const x of [16.27,19.99])for(let i=0;i<3;i++){
      const z=front+2.22+i*2.02;
      if(n===177)worktop(x,z,2.42);
      for(const dx of [-.8,0,.8]){
        if(n===179)worktop(x+dx,z,.67);
        seat(upper,x+dx,z+.62,Math.PI,n===177?dark:0x837b6b);
        upper.furniture.push([x+dx,z+.62,.5,.5]);
      }
    }
    for(const z of [center-2.9,center+2.9])for(const x of [15.4,19.7]){
      block(x,landing+3.83,z,1.32,.1,.64,slate);
      block(x,landing+3.765,z,1.22,.045,.54,LANTERN);
    }
  }
  // QB3 room photographs show upholstered rows and dark teaching boards.
  // Leave both side aisles and a central aisle clear. Partial seating.
  for(const x of [28]){
    block(x,landing+2.1,12.25,7.4,2.8,.11,0x303935);
    fitting(upper,x-3,14,1.1,.78,1.1,maple);
    for(let i=0;i<8;i++)for(const k of [-1,1]){
      const z=16.1+1.53*i;
      upper.furniture.push([x+k*2.42,z,3.22,.5]);
      for(let j=0;j<5;j++)seat(upper,x+k*(1.06+j*.68),z,Math.PI,0x88383a);
    }
  }
  // Lau: nine rows, the shorter rear row keeps the entrance turning
  // space clear. Bench centres, contacts and symbols use the tread top.
  const viewer106={active:false,x:0,z:0,y:0};
  function chair106(x,z,tone){
    const y=floor106(x,z);
    block(x,y+.18,z,.16,.36,.28,dark);
    block(x,y+.41,z,.5,.1,.48,tone);
    block(x,y+.7,z+.215,.5,.58,.09,tone);
    for(const side of [-1,1])block(x+side*.25,y+.57,z+.05,.04,.065,.35,dark);
    contact(x,z+.01,.54,.5,y,y+.99);
    upper.furniture.push([x,z+.01,.54,.5]);
    const matrix=new T.Matrix4().makeRotationY(yaw+Math.PI);
    matrix.scale(new T.Vector3(.18,.46/.52,.2));
    matrix.setPosition(...site(x,y,z));
    addBench(root,matrix,offset,{get inside(){
      if(!viewer106.active||Math.abs(viewer106.y-y)>.13)return false;
      const dx=Math.abs(viewer106.x-x),dz=z-viewer106.z;
      // Approach from the footwell. Do not offer the seat across its
      // back, over the adjacent row, or through the auditorium wall.
      return dx<.53&&dz>=-.08&&dz<=1.06;
    }});
  }
  for(let i=0;i<lau.rows;i++){
    const z=lau.first+i*lau.pitch+.93;
    for(let j=i===lau.rows-1?3:0;j<7;j++)
      chair106(36.15+j*.56,z,j===0?0x93434a:0x343236);
    for(let j=0;j<6;j++)chair106(41.51+j*.56,z,0x343236);
  }
  const podium={y:base106,furniture:upper.furniture};
  fitting(podium,37.6,13.7,.98,.65,1.02,maple);
  block(37.6,base106+1.06,13.7,1.06,.08,.72,dark);
  block(37.6,base106+1.23,13.56,.51,.28,.06,slate);
  for(const x of [38.6,42.4]){
    block(x,base106+2.05,12.26,3.76,2.52,.14,grey);
    for(const y of [1.46,2.64])block(x,base106+y,12.35,3.62,1.12,.05,0x243330);
    block(x,base106+.82,12.41,3.74,.08,.25,slate);
    block(x,base106+3.54,12.5,3.76,.18,.22,white);
  }
  const lid106=landing+4.7;
  block(40.5,lid106+.09,21.28,13,.18,18.2,white);
  contact(40.5,21.28,13,18.2,lid106,lid106+.18,'roof');
  for(const x of [36.1,40.5,44.9])for(const z of [14.5,18.5,22.5,26.5]){
    block(x,lid106-.05,z,.35,.1,3.35,grey);
    block(x,lid106-.112,z,.26,.03,3.2,LANTERN);
  }
  const teachingLight=new T.PointLight(0xffefd4,28,11,2);
  teachingLight.position.set(40.5,lid106-.19,14.5);root.add(teachingLight);
  for(const [f,x,z] of [[upper,6,23],[upper,17,16],[upper,17,25],[upper,28,20],
    [upper,9,35],[upper,25,35],[upper,38,33],[upper,49,42],
    [below,28,37],[below,29,46]]){
    const soffit=f===below?(z>39.4?ceiling:landing-.22):
      x===17?landing+3.88:ceiling;
    const y=Math.min(soffit-.2,f.y+3.72);
    block(x,(y+soffit)/2,z,.035,soffit-y,.035,dark);
    block(x,y,z,1.9,.09,.36,dark);
    block(x,y-.065,z,1.82,.045,.29,LANTERN);
  }
  // Fixed lighting below the slab keeps the foot of the stair lit from
  // either floor. The fixture sits outside the opening and the stair run.
  block(33.8,landing-.29,38.2,1.65,.13,.4,dark);
  block(33.8,landing-.38,38.2,1.54,.055,.32,LANTERN);
  const downlight=new T.PointLight(0xffedcf,14,8,2);
  downlight.position.set(33.8,landing-.46,38.2);root.add(downlight);
  // One fixed, non-shadowing light at the atrium fixture.
  const light=new T.PointLight(0xffe3ba,12,8,2);
  light.position.set(25,landing+3.6,35);root.add(light);
  parent.add(root);
  skin.finish();
  let last=performance.now(),awake=false;
  function locate(x,z,y){
    if(Math.abs(x-ox)>72||Math.abs(z-oz)>72)return;
    const [u,v]=local(x,z),h=y-base;
    if(u<0||u>51||v<12||v>57.32)return;
    for(const path of flights){
      const t=(v-path.start)/(path.end-path.start);
      if(Math.abs(u-path.x)>path.w/2||t<0||t>1)continue;
      const floor=path.low+t*(path.high-path.low);
      if(Math.abs(h-floor)<1.7)return {u,v,floor,f:path===stair&&t<.5?below:upper};
    }
    if(in106(u,v)){
      const floor=floor106(u,v);
      if(Math.abs(h-floor)<=2.05)return {u,v,floor,f:upper};
      return;
    }
    const f=h<(landing+lower)/2?below:upper;
    const floor=f===upper&&v>=southSteps.end&&u>=46.95?southY:f.y;
    if(Math.abs(h-floor)>2.05||!f.rooms.some(r=>inside(r,u,v)))return;
    return {u,v,floor,f};
  }
  Object.defineProperty(b,'mountedFloor',{configurable:true,value:{
    surface(x,z,y){const p=locate(x,z,y);if(p)return base+p.floor},
    mapAt(x,z,y){
      const p=locate(x,z,y);if(!p)return;
      const {u,v,f}=p,r=f.rooms.find(r=>inside(r,u,v));
      return {name:'Stanley Hall',building,plans,obstacles,id:f.id,room:r?.name||'Atrium stair',x:u,z:v,planAngle:-yaw};
    },
    update(x,z,y){
      const near=Math.abs(x-ox)<75&&Math.abs(z-oz)<75;
      if(!awake&&!near)return;
      const [u,v]=local(x,z),now=performance.now(),dt=Math.min(.08,(now-last)/1000);
      const location=near&&locate(x,z,y);
      viewer106.active=!!location&&in106(u,v);
      viewer106.x=u;viewer106.z=v;viewer106.y=y-base;
      last=now;awake=near;seating.inside=!!location&&!viewer106.active;
      for(const pose of poses)pose(u,v,y-base,near?dt:1);
    }
  }});
}
