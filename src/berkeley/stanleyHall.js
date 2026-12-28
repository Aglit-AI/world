// Stanley Hall. Local +z follows the west frontage from its northwest
// corner. Roof breaks measured from model.json, not the single eave value.
// Sierra white granite and copper, per Berkeley's 2007 building facts.
import {box as solid} from '../climb/solids.js';

import {glazedBlocks} from './glassOpenings.js';

export function stanleyHall(b,{box,tri,quad,glassSheet,signs,store,offset,ground,compactGraphics}){
  const rim=b.rim[0], [a,h]=rim[13], [p,q]=rim[15];
  const yaw=Math.atan2(p-a,q-h),cs=Math.cos(yaw),sn=Math.sin(yaw);
  const X=(x,z)=>a+x*cs+z*sn, Z=(x,z)=>h+z*cs-x*sn;
  const site=(x,y,z)=>[X(x,z),y,Z(x,z)];
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const block=(x,y,z,w,t,d,col)=>box(X(x,z),y,Z(x,z),w,t,d,yaw,col);
  const white=0xe0ded6, granite=0xc5c6c2, grey=0xabaeac, slate=0x77858c;
  const copper=0x48857c, mint=0x74a79c, dark=0x344852, glass=0x49617a, maple=0x90623d;
  b.ridges=[];
  function contact(x,z,w,d,low,high,kind='wall'){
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
  const northEnd=16.2,southEnd=entry+bay,depth=12,ceiling=23.9;
  // The roof stays continuous. Below it the three solids surround a void.
  mass(0,22.1,0,56.86,25.89,white,ceiling);
  for(const [x,u,z,v] of [[0,22.1,0,northEnd],[0,22.1,southEnd,56.86],
      [depth,22.1,northEnd,southEnd]]){
    skin.mass(x,u,z,v,0,ceiling,white);
    contact((x+u)/2,(z+v)/2,u-x,v-z,-Infinity,ceiling);
  }
  mass(22.1,24.48,34.98,56.86,25.89,white);
  mass(2.24,21.46,1.83,55.38,27.93,copper,25.89);
  mass(14.5,22.1,-5.86,29.63,32.57,granite,25.89);
  mass(7.98,14.5,-5.64,0,28.13);
  mass(14.5,22.1,-5.86,0,25.89);
  mass(22.1,40.34,-6.8,34.98,37.33,granite);
  mass(24.48,40.34,34.98,44.97,32.43,slate);
  mass(24.48,34.08,44.97,48.46,32.43,slate);
  // North service entrance and projecting tower.
  mass(6.9,17.92,-10.15,-5.64,23.59,grey);
  mass(17.92,34.95,-11.41,-6.8,23.59,grey);
  mass(34.95,47.56,-9.18,-6.8,23.59,grey);
  mass(40.34,47.56,-6.8,5.12,37.64,granite);
  mass(47.56,60.9,-6.94,5.12,50.83);
  mass(40.34,60.9,5.12,44.97,50.92);
  mass(34.08,59.65,44.97,57.32,50.95);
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

  const tower=facade('x',40.34,-1),upper=facade('x',34.08,-1);
  const labs=facade('z',57.32,1),returnWall=facade('z',-6.94,-1);
  const center=facade('x',22.1,-1),middle=facade('z',34.98,1);
  for(let i=0;i<7;i++){
    const y=20.13+4.68*i;
    for(let j=0;j<6;j++){
      const x=36.27+j*3.73;
      if(!i&&(j===3||j===4))continue;
      pane(labs,x,y,1.76,2.54);
    }
    if(i)for(let j=0;j<3;j++)pane(returnWall,50.08+3.72*j,y,1.68,2.47);
    if(i>=3)for(let j=0;j<3;j++)pane(upper,49.42+3.15*j,y,1.91,2.76);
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
    slab(-front/2,landing+.55,z,front,.56,white);
    for(let i=0;i<steps;i++){
      const x=-front-(i+.5)*tread,y=landing-(landing-foot)*(i+1)/(steps+1);
      slab(x,y+.54,z,tread,.56,white);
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
  const split=entry-bay, high=ceiling-landing;
  const walls=[],seats=[];
  const wall=(x,z,w,d,tone)=>{
    walls.push({x,z,w,d});
    block(x,landing+high/2,z,w,high,d,tone);
    contact(x,z,w,d,landing,ceiling);
  };
  // Adjacent full-depth blocks share one collision plane. No decal overlays.
  const span=southEnd-northEnd;
  contact(depth/2,(northEnd+southEnd)/2,depth,span,-Infinity,landing);
  for(let i=0;i<10;i++){
    const x=i*1.2;
    block(x+.57,landing/2,(northEnd+southEnd)/2,1.14,landing,span,i%2?0x515050:0x555454);
    block(x+1.17,landing/2,(northEnd+southEnd)/2,.06,landing,span,0x989793);
  }
  wall(.16,(28.2+split)/2,.32,split-28.2,granite);
  contact(.1,22.2,.2,12,landing,ceiling);
  block(.1,landing+.29,22.2,.2,.58,12,granite);
  block(.1,(landing+3.8+ceiling)/2,22.2,.2,ceiling-landing-3.8,12,white);
  wall(depth-.09,(northEnd+southEnd)/2,.18,span,maple);
  wall(depth/2,southEnd-.09,depth,.18,maple);
  wall(depth/2,northEnd+.09,depth,.18,maple);
  // Clear cross-passage from the public hall to the cafe.
  wall(2.5,split,5,.2,maple);
  wall(10,split,4,.2,maple);
  for(const z of [split+.12,southEnd-.2]){
    for(let i=0;i<14;i++){
      const x=.45+i*.84;
      if(z<entry&&x>4.95&&x<8.05)continue;
      block(x,landing+high/2,z,.78,high-.12,.06,i%2?0x955831:0xa7663e);
    }
  }
  // The central leaves stand open against the reveals. No fixed panel,
  // frame, low-detail proxy or collider crosses the clear interval.
  const head=landing+2.85;
  for(const dir of [-1,1]){
    const width=bay-clear/2;
    const side=entry+dir*(bay+clear/2)/2;
    skin.pane(sillX,landing+1.425,side,.12,2.85,width);
    contact(sillX,side,.12,width,landing,head);
    for(const delta of [clear/2+.07,bay-.07])
      block(sillX,landing+high/2,entry+dir*delta,.2,high,.14,maple);
    const z=entry+dir*(clear/2+.08);
    skin.frame(sillX+clear/4,landing+1.4,z,clear/2,2.8,.1,maple);
    skin.pane(sillX+clear/4,landing+1.62,z,clear/2-.28,1.84,.14);
    contact(sillX+clear/4,z,clear/2,.14,landing,landing+2.8);
    wall(sillX/2,entry+dir*(bay-.18),sillX,.36,granite);
  }
  block(sillX,head+.1,entry,.32,.2,bay*2,maple);
  skin.pane(sillX,(head+.2+ceiling)/2,entry,.12,ceiling-head-.2,bay*2);
  contact(sillX,entry,.32,bay*2,head,ceiling);
  for(let i=-2;i<=2;i++)
    block(sillX,(head+.2+ceiling)/2,entry+i*1.58,.19,ceiling-head-.2,.085,dark);
  block(sillX/2,ceiling-.12,entry,sillX,.24,bay*2,maple);
  const door={x:X(sillX,entry),z:Z(sillX,entry),normal:yaw-Math.PI/2,
    length:clear,primary:true,chemSill:landing};
  b.doors.push(door);
  // Keep local map bounds, seating and obstacles tied to the built floor.
  b.stanleyPublicFloor={level:1,estimated:true,landing,door,walls,seats,
    origin:[a,h],yaw,rooms:[[0,northEnd,depth,split],[0,split,depth,southEnd]]};
  for(const z of [19.4,24.2,28.3]){
    block(3,landing+.74,z,1.4,.08,1.2,maple);
    block(3,landing+.35,z,.23,.7,.23,dark);
    contact(3,z,1.4,1.2,landing,landing+.78);
    for(const dir of [-1,1]){
      const x=3+dir*1.08;
      block(x,landing+.22,z,.48,.44,.5,slate);
      contact(x,z,.48,.5,landing,landing+.44);
      seats.push({x,z,y:landing+.44});
    }
  }
  const southEntry=48.98,base=grade(southEntry,57.32);
  labs(southEntry,base+1.71,3.94,3.52,.04,.32,dark);
  for(const dir of [-1,1])labs(southEntry+dir*.73,base+1.45,1.39,2.87,.24,.18,glass);
  labs(southEntry,base+3.59,5.11,.27,.79,1.98,copper);
  contact(southEntry,58.11,5.11,1.98,base+3.45,base+3.73,'roof');
  b.doors.push({x:X(southEntry,57.32),z:Z(southEntry,57.32),normal:yaw,length:2.81,primary:false});

  // Mapped cafe to the north of the west entrance.
  for(let i=0;i<7;i++){
    const z=16.2+(i+.5)*12/7;
    west(z,landing+2.19,12/7,3.22,0,.14,glass);
    west(z-6/7,landing+2.19,.09,3.22,0,.25,dark);
  }
  west(22.2,landing+3.9,12,.2,.92,2.05,copper);
  contact(-.92,22.2,2.05,12,landing+3.8,landing+4,'roof');
  skin.finish();
}
