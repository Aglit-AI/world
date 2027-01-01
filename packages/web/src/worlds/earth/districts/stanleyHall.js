// Stanley Hall. Local +z follows the west frontage from its northwest
// corner. Roof breaks measured from model.json, not the single eave value.
// Sierra white granite and copper, per Berkeley's 2007 building facts.
import * as T from 'three';
import {addBench} from '../benches.js';
import {G} from '../../../core.js';
import {NPCS,DIALOGUES} from '../../dwamptopia/content/data.js';
import {dressStudent} from './studentLooks.js';
import {retireVisitor} from './residents.js';
import {LANTERN} from '../../../characters/look/palette.js';
import {box as solid} from '../../../mechanics/climb/solids.js';

import {fitSpan} from '../../../buildings/architecture/interiorBounds.js';
import {glazedBlocks} from '../../../buildings/architecture/glassOpenings.js';

// QB3 west and atrium photographs, ODAC entrance close-up. Original
// repeating samples in physical units. No photo pixels or overlaid decals.
function stanleyFinishes(){
  const batches=new Map();
  const finishes={
    granite:[2.4,2.28,.74,0], paving:[2.4,2.4,.82,0],
    timber:[2.4,2.4,.49,0], copper:[2.4,2.4,.53,.33],
    terrazzo:[1.8,1.8,.29,0], fabric:[1.2,1.2,.92,0]
  };
  function sample(kind){
    const N=256,buf=new Uint8Array(N*N*4);
    let seed=250518;
    function noise(){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      const t=(i+j*N)*4,x=i*Math.PI/128,y=j*Math.PI/128;
      const fleck=noise(),fine=noise()-.5;
      let r=0,g=0,b=0,k=221;
      if(kind==='timber'){
        const grain=35*x+.8*Math.sin(y+3*x)+.54*Math.sin(3*y-x);
        k=214+11*Math.sin(7*x+.34*Math.sin(y))+8*Math.sin(grain)+
          6*Math.sin(grain*2)+fine*12+(i>>6)%2*9;
        if(!(i%64)||!(j%128))k=134;
        r=11;b=-10;
      }else if(kind==='copper'){
        const bloom=12*Math.sin(3*x+Math.sin(y*4))+8*Math.sin(5*y-7*x)+fine*22;
        k=222+bloom;g=5;b=bloom*.36;
        if(!(i%64))k=134;
        else if(i%64===1)k=253;
      }else if(kind==='fabric'){
        k=222+fine*27+((i^j)&1)*11;
      }else if(kind==='terrazzo'){
        // Slate floor and pale transverse inlays in the same surface.
        k=20+fine*6+(fleck<.08?4:0)+2*Math.cos(x*4)*Math.sin(y*3);
        if(!(i%128)||!(j%128))k=10;
        b=3;
        if(i<3||i>252){k=104+fine*8;r=7;b=-10}
      }else{
        const stone=kind==='granite';
        k=231+fine*(stone?26:19)+(fleck<.074?-47:fleck>.93?19:0);
        const row=j>>6,col=(i+(stone?0:64*(row%2)))%256;
        k+=((row*3+(col>>7)*5)%7-3)*2;
        if(j%64===0||col%128===0)k=159;
        else if(j%64===1||col%128===1)k=248;
        if(fleck<.035){r=9;b=-7}
      }
      buf[t]=Math.min(255,k+r);buf[t+1]=Math.min(255,k+g);
      buf[t+2]=Math.min(255,k+b);buf[t+3]=255;
    }
    const map=new T.DataTexture(buf,N,N,T.RGBAFormat);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
    map.magFilter=T.LinearFilter;map.needsUpdate=true;
    return map;
  }
  // Bake only the faces that own the finish. Local coordinates keep
  // coursing and panel joints aligned through every window cut.
  function face(kind,color,points,axis){
    let batch=batches.get(kind);
    if(!batch){
      batch={pos:[],uv:[],rgb:[],index:[]};
      batches.set(kind,batch);
    }
    const {pos,uv,rgb,index}=batch,start=pos.length/3;
    const [w,h]=finishes[kind],tint=new T.Color(color);
    for(const [x,y,z] of points){
      pos.push(x,y,z);rgb.push(tint.r,tint.g,tint.b);
      uv.push((axis===0?z:x)/w,(axis===1?z:y)/h);
    }
    index.push(start,start+1,start+2,start,start+2,start+3);
  }
  function block(kind,x,y,z,w,h,d,color){
    const l=x-w/2,r=x+w/2,n=z-d/2,s=z+d/2,b=y-h/2,t=y+h/2;
    const a=[l,b,n],c=[r,b,n],e=[r,b,s],g=[l,b,s];
    const A=[l,t,n],C=[r,t,n],E=[r,t,s],G=[l,t,s];
    face(kind,color,[a,g,G,A],0);face(kind,color,[e,c,C,E],0);
    face(kind,color,[c,a,A,C],2);face(kind,color,[g,e,E,G],2);
    face(kind,color,[A,G,E,C],1);face(kind,color,[a,c,e,g],1);
  }
  function mount(root,timber){
    for(const [kind,{pos,rgb,uv,index}] of batches){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geometry.setIndex(index);geometry.computeVertexNormals();
      const map=sample(kind),[,,roughness,metalness]=finishes[kind];
      const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness,metalness});
      if(kind==='timber'){timber.map=map;timber.needsUpdate=true}
      const mesh=new T.Mesh(geometry,material);
      mesh.name='Stanley Hall · '+kind;mesh.userData.detailTier=1;
      mesh.receiveShadow=true;root.add(mesh);
      geometry.addEventListener('dispose',()=>{map.dispose();material.dispose()});
    }
    batches.clear();
  }
  return {face,block,mount};
}

export function stanleyHall(b,{parent,box,tri,quad,glassSheet,signs,store,offset,ground,compactGraphics}){
  const rim=b.rim[0], [a,h]=rim[13], [p,q]=rim[15];
  const yaw=Math.atan2(p-a,q-h),cs=Math.cos(yaw),sn=Math.sin(yaw);
  const X=(x,z)=>a+x*cs+z*sn, Z=(x,z)=>h+z*cs-x*sn;
  const site=(x,y,z)=>[X(x,z),y,Z(x,z)];
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const finish=stanleyFinishes();
  const woodTones=new Set([0x90623d,0x925736,0xa36743,0xc39b68,0x9b623b,0xaa7048,0xa36942,0x75462e]);
  const stoneTones=new Set([0xe0ded6,0xc5c6c2,0xd3d2cc,0xcbccc8,0xd9d8d1,0xd0d0cb,0xc3c4c2,0xd1d0ca]);
  function block(x,y,z,w,t,d,col){
    const kind=woodTones.has(col)?'timber':col===copper||col===mint?'copper':
      stoneTones.has(col)?'granite':null;
    if(kind&&w>0&&t>0&&d>0&&Math.max(w*t,w*d,t*d)>.13)
      return finish.block(kind,x,y,z,w,t,d,col);
    box(X(x,z),y,Z(x,z),w,t,d,yaw,col);
  }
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
  // Texture the cut strips themselves. A second skin would close the glass.
  function wallFace(A,B,C,D,col){
    if(A[1]===B[1]&&A[1]===C[1])return quad(A,B,C,D,col);
    const points=[A,B,C,D].map(([x,y,z])=>[(x-a)*cs-(z-h)*sn,y,(x-a)*sn+(z-h)*cs]);
    const axis=Math.abs(points[1][0]-points[0][0])<.001?0:2;
    finish.face(col===copper||col===slate?'copper':'granite',col,points,axis);
  }
  const skin=glazedBlocks(site,block,wallFace,glassSheet);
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
  const terraceGlass=48.46;
  const entry=35.11, sillX=1.35, clear=2.28, bay=4.55;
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
  mass(24.48,34.08,44.97,terraceGlass,32.43,slate,ceiling);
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
    // Each facet's glass replaces the entire window cut, including the
    // old blue box. Keep the measured polyline and wall contacts.
    const at=(s,y)=>[x+s*(u-x)/len,y,z+s*(v-z)/len];
    const stone=(l,r,lo,hi)=>finish.face('granite',granite,
      [[r,hi],[l,hi],[l,lo],[r,lo]].map(([t,y])=>{
        const [px,,pz]=at(t,y);
        return [(px-a)*cs-(pz-h)*sn,y,(px-a)*sn+(pz-h)*cs];
      }),Math.abs(v-z)>Math.abs(u-x)?0:2);
    const lo=28.43-4.91/2,hi=lo+4.91;
    stone(0,len,0,lo);stone(0,len,hi,crown);
    box((x+u)/2,crown-.15,(z+v)/2,len+.05,.32,.69,turn,copper);
    const n=Math.max(1,Math.floor(len/2.65));
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,xx=x+t*(u-x),zz=z+t*(v-z);
      const l=k*len/n,r=(k+1)*len/n;
      if(r-l<=.38){stone(l,r,lo,hi);continue}
      stone(l,l+.19,lo,hi);stone(r-.19,r,lo,hi);
      glassSheet(at(l+.19,lo),at(r-.19,lo),hi-lo);
      for(const s of [l+.16,r-.16]){
        const [cx,,cz]=at(s,28.43);
        box(cx,28.43,cz,.06,hi-lo,.19,turn,dark);
      }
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
  for(let i=0;i<6;i++)pane(facade('z',terraceGlass,1),25.38+1.47*i,29.7,.95,3.56);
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
    finish.block('paving',x,(top+foot-1.5)/2,z,w,top-foot+1.5,d,col);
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
  const plan=(id,y,page)=>({building,id,y,floorLabel:id==='B1'?id:'F'+id,revision:10,
    source:source+'#page='+page,estimated:true,excerpt:true,trainingEligible:false,
    mapOrigin:'generated-collision',rooms:[],doors:[],features:[],footprints:[],
    furniture:[],stairs:[],lifts:[]});
  const upper=plan('1',landing,29),below=plan('B1',lower,28),gallery=plan('2',landing+4.2,30);
  const plans=[below,upper,gallery],galleryEdge=42.8;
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
    const record={kind:'partition',points:[[l,n],[r,n],[r,s],[l,s]]};
    if(lo<=f.y+1&&top>f.y+1)f.footprints.push(record);
    // Clip only the plan trace of the existing full-height returns.
    // Drawing these solids twice would close the adjacent stairwell.
    if(f!==gallery&&lo<=gallery.y+1&&top>gallery.y+1){
      const a=Math.max(l,24.48),b=Math.min(r,38.58);
      const c=Math.max(n,galleryEdge),d=Math.min(s,terraceGlass);
      if(a<b&&c<d)gallery.footprints.push({kind:'partition',points:[[a,c],[b,c],[b,d],[a,d]]});
    }
  }
  function deck(f,l,r,n,s,color=0x49484a){
    const y=f.y;
    const kind=color===0xada69a?'paving':color===0x49484a||color===0x554f4d?'terrazzo':'fabric';
    finish.block(kind,(l+r)/2,y-.11,(n+s)/2,r-l,.22,s-n,kind==='terrazzo'?0xffffff:color);
    contact((l+r)/2,(n+s)/2,r-l,s-n,y-.22,y,'roof');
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
      finish.block('paving',x,y-.125,v,w,.25,run/count,grey);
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
  deck(below,24.48,34.08,44.97,terraceGlass);
  deck(below,24.48,34.08,terraceGlass,55,0xada69a);
  const stair=flight(37,2.8,galleryEdge,34.8,lower,landing);
  // Level 2 open atrium gallery, outside the controlled conference suite.
  // Rise beside the existing descending run, sharing its two end stations.
  const up=flight(34.2,2.2,stair.end,stair.start,landing,gallery.y);
  const westRail=up.x-up.w/2,eastRail=up.x+up.w/2;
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
  room(upper,22.1,westRail,30.56,39.4,'Main atrium');
  room(upper,westRail,left,30.56,up.start,'');
  room(upper,westRail,eastRail,up.start,midFlight,'Gallery stair','stairs');
  room(gallery,westRail,eastRail,midFlight,up.end,'Gallery stair','stairs');
  room(gallery,33.9,38.4,up.end,44.79,'South landing');
  room(gallery,24.66,33.9,up.end,terraceGlass,'Atrium gallery','room');
  deck(gallery,24.66,38.4,up.end,44.79,0x554f4d);
  deck(gallery,24.66,33.9,44.79,terraceGlass,0x554f4d);
  // Glazed guards retain the open view to the lower atrium. Cut the
  // landing rail at the exact edges of the flight, on both floors.
  function guard(f,l,r,z){
    const x=(l+r)/2,w=r-l;
    skin.pane(x,f.y+.56,z,w,1.02,.06);
    block(x,f.y+1.11,z,w,.08,.11,dark);
    block(x,f.y+.05,z,w,.1,.1,slate);
    const n=Math.ceil(w/1.35);
    for(let j=0;j<=n;j++)block(l+j*w/n,f.y+.55,z,.05,1.1,.07,dark);
    contact(x,z,w,.11,f.y,f.y+1.15);
    f.footprints.push({kind:'partition',points:[[l,z-.055],[r,z-.055],[r,z+.055],[l,z+.055]]});
  }
  guard(gallery,24.66,westRail,up.end);
  guard(gallery,eastRail,38.4,up.end);
  // Close the narrow space between the two runs at the common landing.
  guard(upper,eastRail,left,up.start);
  for(const [f,to,z] of [[upper,gallery,up.start],[gallery,upper,up.end]])
    feature(f,'stairs','Gallery stair',up.x,z,{connectionId:building+'-gallery',to:[to.id]});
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
  room(below,24.48,34.08,44.97,terraceGlass,'Terrace lobby');
  room(below,24.48,34.08,terraceGlass,55,'Outdoor terrace');
  for(const [from,to,z] of [[upper,below,stair.end],[below,upper,stair.start]]){
    feature(from,'stairs','Atrium stair',stair.x,z,{
      connectionId:building+'-atrium',to:[to.id]});
  }
  feature(upper,'exit','Hearst Mining Circle',sillX,entry,{publicEntry:true,outdoors:true});
  feature(upper,'service','Café counter',7,22);
  feature(upper,'exit','South entrance',southSteps.x,57.32,{outdoors:true});
  feature(below,'exit','Terrace',29.28,terraceGlass,{outdoors:true});
  upper.glazingLines=[[0,16.2,0,28.2],[46.95,57.32,47.65,57.32],[50.25,57.32,50.95,57.32]];
  below.glazingLines=[[24.48,terraceGlass,27.98,terraceGlass],[30.58,terraceGlass,34.08,terraceGlass]];
  gallery.glazingLines=[[24.66,terraceGlass,33.9,terraceGlass]];
  // Continuous perimeter, with separate cuts for glass and moving leaves.
  const split=30.56,head=landing+2.85;
  // Stone foundation along the exposed sides of the raised south portal.
  block(45.67,landing/2,57.23,10.66,landing,.18,granite);
  panel(upper,0,51,12,12.18);
  // Retain the existing floor, glazing, sill and contacts around the
  // north bay. Internal fit inferred from the adjacent café and passage.
  const washX=5.84,doorZ=14.22,leafWidth=1.23;
  room(upper,0,washX,12.18,16.2,'Study nook','room');
  room(upper,washX,9.8,12.18,16.2,'Restroom','room');
  skin.mass(0,.18,12.18,16.2,landing,ceiling,granite);
  contact(.09,14.19,.18,4.02,landing,ceiling);
  upper.footprints.push({kind:'partition',points:[[0,12.18],[.18,12.18],[.18,16.2],[0,16.2]]});
  panel(upper,washX-.08,washX+.08,12.18,16.12);
  panel(upper,washX-.08,9.72,16.12,16.28,white);
  for(const [n,s] of [[12.18,doorZ-leafWidth/2],[doorZ+leafWidth/2,16.2]])
    panel(upper,9.72,9.88,n,s);
  panel(upper,9.72,9.88,doorZ-leafWidth/2,doorZ+leafWidth/2,maple,ceiling,head);
  upper.doors.push([2.97,16.2,5.58,0]);
  feature(upper,'restroom','Restroom',8.35,14.22);
  feature(upper,'seat','Study counter',3.5,14.45);
  // Low backsplash and millwork sit below the west light.
  finish.block('timber',.23,landing+.45,14.19,.10,.9,4.02,0xb7804a);
  block(7.82,landing+3.19,14.15,3.8,.16,3.94,white);
  contact(7.82,14.15,3.8,3.94,landing+3.11,landing+3.27,'roof');
  for(const [x,z,t] of [[7.82,14.18,3.11],[3.25,14.25,3.32]]){
    if(x<washX)for(const dx of [-.58,.58])
      block(x+dx,(landing+t+ceiling)/2,z,.024,ceiling-landing-t,.024,dark);
    block(x,landing+t-.04,z,1.58,.08,.32,dark);
    block(x,landing+t-.091,z,1.48,.022,.24,LANTERN);
  }
  const washLight=new T.PointLight(0xfff5dc,9,4,2);
  washLight.position.set(7.82,landing+2.96,14.18);root.add(washLight);
  panel(upper,0,.2,28.2,split,granite);
  for(let i=0;i<7;i++){
    const z=16.2+(i+.5)*12/7;
    west(z,landing+2.19,12/7,3.22,0,.14,glass);
    west(z-6/7,landing+2.19,.09,3.22,0,.25,dark);
  }
  contact(.1,22.2,.2,12,landing,ceiling);
  block(.1,landing+.29,22.2,.2,.58,12,granite);
  skin.frame(.1,(landing+3.8+ceiling)/2,22.2,.2,ceiling-landing-3.8,12,white);
  // Full height café lights. Return the jamb at the south end and
  // carry the transom through each clear bay without covering the panes.
  west(28.2,landing+2.19,.09,3.22,0,.25,dark);
  for(let j=0;j<7;j++){
    const z=16.2+(j+.5)*12/7;
    west(z,landing+2.73,12/7-.09,.095,0,.18,dark);
    west(z,landing+.59,12/7-.09,.07,0,.21,slate);
  }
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
  // The two auditorium pairs open into shallow pockets on the foyer
  // side. Use the same shoulder lines for casing, sill, aperture and map.
  const classroomDoors=[16.9,26.9];
  const auditoriumDoors=[24,36].map(x=>({x,z:split-1.08,width:2.16}));
  let wallStart=13;
  for(const {x,z,width} of auditoriumDoors){
    const l=x-width/2,r=x+width/2;
    panel(upper,wallStart,l,split-.18,split);
    for(const [a,b] of [[l-.14,l],[r,r+.14]]){
      panel(upper,a,b,z-.07,split-.18);
      block((a+b)/2,landing+1.425,split+.012,b-a,2.85,.024,dark);
    }
    panel(upper,l,r,z-.07,split,maple,ceiling,head);
    block(x,head+.07,split+.012,width,.14,.024,dark);
    block(x,landing+.004,z,width,.008,.16,grey);
    wallStart=r;
  }
  panel(upper,wallStart,47,split-.18,split);
  // Split the maple veneer at every opening, leaving the returns exposed.
  const edges=[13,...auditoriumDoors.flatMap(({x,width})=>[x-width/2,x+width/2]),47];
  for(let j=0;j<edges.length;j+=2){
    const l=edges[j],r=edges[j+1];
    const n=Math.ceil((r-l)/.82),w=(r-l)/n;
    for(let i=0;i<n;i++){
      const x=l+(i+.5)*w;
      block(x,landing+1.51,split+.016,w-.014,2.78,.032,
        [0x9b623b,0xaa7048,0xa36942][i%3]);
      block(x,landing+.06,split+.025,w,.12,.05,dark);
    }
  }
  for(const z of classroomDoors){
    panel(upper,12.92,13.08,z-.9,z+.9,maple,ceiling,head);
  }
  upper.doors.push([11.4,split,3.2,0],[9.8,26,0,3],[6.5,split,3,0]);
  panel(upper,9.72,9.88,16.2,24.5);
  panel(upper,9.72,9.88,27.5,split);
  for(const [l,r] of [[0,5],[8,9.8]])panel(upper,l,r,split-.1,split+.1);
  panel(below,24.48,40.34,34,34.18,white,landing-.22);
  panel(below,24.48,24.66,34,39.4,granite,landing-.22);
  panel(below,24.48,24.66,39.4,terraceGlass,granite);
  panel(below,24.48,24.66,terraceGlass,55,granite,grade(24.48,52)+.6);
  panel(below,40.16,40.34,34,44.97,maple,landing-.22);
  panel(below,34.08,40.34,44.79,44.97);
  panel(below,33.9,34.08,44.97,terraceGlass,granite);
  panel(below,33.9,34.08,terraceGlass,55,granite,Math.max(lower+1.1,grade(34.08,52)+.6));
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
  function portal(f,x,z,angle,width,y=f.y,teaching=false,hinge=0,westBank=false){
    const c=Math.cos(angle),s=Math.sin(angle),half=hinge?width:width/2;
    // Door spans are unsigned. Only the moving hinge needs orientation.
    f.doors.push([x,z,Math.abs(width*c),Math.abs(width*s)]);
    for(const k of hinge?[hinge]:[-1,1]){
      const leaf=new T.Group(),u=x+k*c*width/2,v=z-k*s*width/2;
      leaf.position.set(u,y,v);root.add(leaf);
      function part(t,h,w,b,d,material=metal){
        const m=new T.Mesh(cube,material);
        m.position.set(-k*t,h,0);m.scale.set(w,b,d);leaf.add(m);
      }
      const stile=westBank?timber:metal;
      for(const t of [.045,half-.045])part(t,1.425,.09,2.85,.1,stile);
      if(!westBank)for(const h of [.06,1.05,2.79])part(half/2,h,half-.18,.12,.1);
      if(westBank){
        // ODAC west entrance: timber kick panel and rail between two lights.
        part(half/2,.235,half-.18,.47,.09,timber);
        part(half/2,.72,half-.18,.5,.03,clearPane);
        part(half/2,1.045,half-.18,.15,.09,timber);
        part(half/2,1.93,half-.18,1.62,.03,clearPane);
        part(half/2,2.795,half-.18,.11,.09,timber);
        part(half-.13,1.17,.035,.84,.13);
      }else if(teaching){
        part(half/2,.525,half-.18,.93,.06,timber);
        part(half/2,1.95,half-.18,1.68,.06,timber);
        part(half/2,1.05,half-.18,.055,.16);
      }else part(half/2,1.425,half-.18,2.61,.03,clearPane);
      const q=solid(0,0,half/2,teaching ? .08:.065,0,base+y,base+y+2.85,'smooth',{sweepRadius:2.7,noGrip:true});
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
  // The single timber leaf swings into the empty north end of the room.
  portal(upper,9.8,doorZ,-Math.PI/2,leafWidth,landing,true,-1);
  // Classroom leaves swing east. Auditorium leaves swing south into
  // their pockets, leaving the back row and the atrium landing clear.
  for(const z of classroomDoors)portal(upper,13,z,Math.PI/2,1.8,landing,true);
  for(const {x,z,width} of auditoriumDoors)portal(upper,x,z,0,width,landing,true);
  // QB3 BEP p29: one west opening with a centre pair and a single
  // outboard leaf on either side. Keep the survey arrival on its centre.
  const jamb=.14,outerLeaf=1.26,edge=clear/2+jamb+outerLeaf;
  portal(upper,sillX,entry,-Math.PI/2,clear,landing,false,0,true);
  for(const dir of [-1,1]){
    const side=entry+dir*(edge-outerLeaf/2);
    portal(upper,sillX,side,-Math.PI/2,outerLeaf,landing,false,dir,true);
    upper.doors.at(-1).outdoors=true;
    const post=entry+dir*(clear/2+jamb/2);
    panel(upper,sillX-.1,sillX+.1,post-jamb/2,post+jamb/2,dark,head);
    const z=entry+dir*(bay+edge)/2;
    panel(upper,sillX-.12,sillX+.12,z-(bay-edge)/2,z+(bay-edge)/2,granite,head);
    panel(upper,0,sillX,entry+dir*(bay-.12)-.12,entry+dir*(bay-.12)+.12,granite);
    for(let i=0;i<5;i++){
      const t=(head-landing)/5;
      block(sillX-.135,landing+(i+.5)*t,z,.035,t-.018,bay-edge-.02,
        i%2?0xc3c4c2:0xd1d0ca);
    }
    block(sillX,head+(ceiling-head)/2,post,.2,ceiling-head,jamb,dark);
  }
  // Underside of the recessed west entrance. The timber terminates
  // against the high transom, clear of the full moving bank below.
  const reveal=2*(bay-.24),depth=sillX-.17;
  finish.block('timber',depth/2,ceiling-.07,entry,depth,.14,reveal,0xa55834);
  contact(depth/2,entry,depth,reveal,ceiling-.14,ceiling,'roof');
  for(let j=1;j<12;j++)
    block(depth/2,ceiling-.15,entry+reveal*(j/12-.5),depth,.02,.026,0x633924);
  for(const dir of [-1,1]){
    const z=entry+dir*bay/2;
    block(.64,ceiling-.167,z,.23,.055,.23,dark);
    block(.64,ceiling-.201,z,.17,.014,.17,LANTERN);
  }
  block(sillX,head+.1,entry,.32,.2,bay*2,maple);
  skin.pane(sillX,(head+.2+ceiling)/2,entry,.12,ceiling-head-.2,bay*2);
  contact(sillX,entry,.32,bay*2,head,ceiling);
  for(const delta of [-edge,0,edge])block(sillX,(head+.2+ceiling)/2,entry+delta,.19,ceiling-head-.2,.085,dark);
  b.doors.push({id:building,x:X(sillX,entry),z:Z(sillX,entry),normal:yaw-Math.PI/2,
    length:clear,primary:true,chemSill:landing});
  for(const dir of [-1,1]){
    const side=entry+dir*(edge-outerLeaf/2);
    b.doors.push({x:X(sillX,side),z:Z(sillX,side),normal:yaw-Math.PI/2,
      length:outerLeaf,primary:false,chemSill:landing});
  }
  deck({...upper,y:southY},46.95,50.95,southSteps.end,57.32);
  for(const [f,x,z,w,y] of [[below,29.28,terraceGlass,9.6,lower],[upper,48.95,57.32,4,southY]]){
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
  b.doors.push({x:X(29.28,terraceGlass),z:Z(29.28,terraceGlass),normal:yaw,length:2.6,primary:false,chemSill:lower});
  b.doors.push({x:X(48.95,57.32),z:Z(48.95,57.32),normal:yaw,length:2.6,primary:false,chemSill:southY});
  labs(48.95,southY+3.59,5.11,.27,.79,1.98,copper);
  contact(48.95,58.11,5.11,1.98,southY+3.45,southY+3.73,'roof');
  function fitting(f,x,z,w,d,h,col){
    block(x,f.y+h/2,z,w,h,d,col);contact(x,z,w,d,f.y,f.y+h);
    f.furniture.push([x,z,w,d]);
  }
  const galleryView={active:false,x:0,z:0};
  const cafeView={active:false,x:0,z:0};
  const seating={inside:false},berdahl={inside:false,x:0,z:0};
  const in105=(x,z)=>x>22.18&&x<33.92&&z>12.18&&z<auditoriumDoors[0].z;
  function seat(f,x,z,angle,color){
    const lecture=f===upper&&in105(x,z),loft=f===gallery;
    if(lecture){
      block(x,f.y+.185,z,.18,.37,.32,dark);
      block(x,f.y+.415,z,.5,.09,.5,color);
      for(const dx of [-.24,.24])block(x+dx,f.y+.57,z+.03,.04,.055,.36,dark);
    }else if(f===upper&&x===3){
      for(const a of [-1,1])for(const b of [-1,1])
        block(x+a*.19,f.y+.2,z+b*.19,.035,.4,.035,0x27292b);
      finish.block('timber',x,f.y+.43,z,.5,.06,.5,0xd8aa72);
      color=0xd8aa72;
    }else block(x,f.y+.23,z,.5,.46,.5,color);
    block(x-.22*Math.sin(angle),f.y+.68,z-.22*Math.cos(angle),.5,.44,.08,color);
    const span=lecture||loft ? .52:.5;
    contact(x,z,span,span,f.y,f.y+(lecture||loft ? .9:.46));
    const cafe=f===upper&&x===3&&z>16.2&&z<30.56;
    if(loft||cafe||f===below)f.furniture.push([x,z,span,span]);
    const matrix=new T.Matrix4().makeRotationY(yaw+angle);
    matrix.scale(new T.Vector3(.18,.46/.52,.2));
    matrix.setPosition(...site(x,f.y,z));
    addBench(root,matrix,offset,lecture?{get inside(){
      const dz=z-berdahl.z;
      return berdahl.inside&&Math.abs(x-berdahl.x)<.55&&dz>=-.08&&dz<1.07;
    }}:loft?{get inside(){
      // Approach from the side without reaching across the table.
      const dx=Math.abs(galleryView.x-x),dz=Math.abs(galleryView.z-z);
      return galleryView.active&&dx<1.16&&dz<.42;
    }}:cafe?{get inside(){
      return cafeView.active&&Math.abs(cafeView.x-x)<1.35&&Math.abs(cafeView.z-z)<.56;
    }}:seating);
  }
  function table(f,x,z){
    if(f===upper)finish.block('timber',x,f.y+.72,z,1.3,.08,.88,0xe2bd85);
    else block(x,f.y+.72,z,1.3,.08,.88,maple);
    block(x,f.y+.34,z,.18,.68,.18,dark);
    contact(x,z,1.3,.88,f.y,f.y+.76);
    f.furniture.push([x,z,1.3,.88]);
    seat(f,x,z-.9,0,slate);seat(f,x,z+.9,Math.PI,slate);
  }
  // Leave the full south-landing width open in front of the seating.
  for(const x of [26.55,31.75]){
    table(gallery,x,46.32);
    const top=gallery.y+2.93;
    block(x,(ceiling+top)/2,46.32,.035,ceiling-top,.035,dark);
    block(x,top,46.32,1.43,.11,.34,slate);
    block(x,top-.076,46.32,1.34,.046,.29,LANTERN);
  }
  const readingLight=new T.PointLight(0xffe6c9,13,7,2);
  readingLight.position.set(31.75,gallery.y+2.78,46.32);root.add(readingLight);
  // Fascia, transom and contact meet the existing terrace window wall.
  const fasciaDepth=.13,fasciaZ=fitSpan(48.41,fasciaDepth,44.79,terraceGlass);
  const near=fasciaZ-fasciaDepth/2,far=fasciaZ+fasciaDepth/2;
  block(29.28,gallery.y-.11,fasciaZ,9.24,.22,fasciaDepth,dark);
  gallery.footprints.push({kind:'partition',points:[
    [24.66,near],[33.9,near],[33.9,far],[24.66,far]]});
  for(let i=0;i<8;i++){
    const z=43.13+i*.68;
    block(24.686,gallery.y+1.62,z,.052,3.24,.667,i%2?0x925736:0xa36743);
  }
  fitting(upper,7.8,21,.85,5,1.02,maple);
  block(7.8,landing+1.07,21,1.05,.1,5.18,white);
  fitting(upper,9.28,21,.55,5,.9,dark);
  for(const z of [19.7,21.4])block(7.8,landing+1.35,z,.5,.48,.72,slate);
  // Wilder Design, Yali’s Stanley Hall views 088 / 106 / 114.
  // Pale window ledge, wood returns, pendant downlights and loose stools.
  const oak=0xd5a46e,iron=0x28292b;
  finish.block('timber',.45,landing+1.015,21.8,.5,.07,10.8,oak);
  contact(.45,21.8,.5,10.8,landing,landing+1.05);
  upper.furniture.push([.45,21.8,.5,10.8]);
  for(const z of [16.6,19.9,23.5,27])
    block(.43,landing+.49,z,.42,.98,.065,iron);
  for(const z of [20.4,24]){
    const x=1.03,top=.7;
    finish.block('timber',x,landing+top-.035,z,.38,.07,.38,oak);
    for(const a of [-1,1])for(const b of [-1,1])
      block(x+a*.145,landing+.315,z+b*.145,.034,.63,.034,iron);
    block(x-.145,landing+.23,z,.032,.032,.32,iron);
    contact(x,z,.38,.38,landing,landing+top);
    upper.furniture.push([x,z,.38,.38]);
    const m=new T.Matrix4().makeRotationY(yaw-Math.PI/2);
    m.scale(new T.Vector3(.38/2.78,top/.52,1));m.setPosition(...site(x,landing,z));
    addBench(root,m,offset,{get inside(){
      return cafeView.active&&Math.abs(cafeView.z-z)<.6&&
        cafeView.x>=x&&cafeView.x<x+1.2;
    }});
  }
  feature(upper,'seat','Window counter',1.75,20.4);
  for(let j=0;j<28;j++){
    const w=4.96/28;
    finish.block('timber',7.358,landing+.54,18.52+(j+.5)*w,.034,.94,w-.005,
      [0x73513d,0xa16b46,0x825f4f,0xb78e6b,0x634739][j%5]);
  }
  // West lobby seats face the auditorium entries. Preserve the open
  // central sightline and use the same datum for seats and floor plans.
  const lounge={active:false,x:0,z:0};
  function rest(x,z,width,angle){
    const dir=Math.cos(angle);
    for(const side of [-1,1])
      block(x+side*(width/2-.15),landing+.19,z,.09,.38,.44,dark);
    finish.block('timber',x,landing+.41,z,width,.08,.54,0xc28b56);
    finish.block('timber',x,landing+.64,z-dir*.23,width,.38,.08,0xb87646);
    for(const k of [-1,1])block(x+k*(width/2-.055),landing+.53,z,.055,.19,.44,dark);
    contact(x,z,width,.54,landing,landing+.83);
    upper.furniture.push([x,z,width,.54]);
    const m=new T.Matrix4().makeRotationY(yaw+angle);
    m.scale(new T.Vector3((width-.16)/2.78,.45/.52,1));
    m.setPosition(...site(x,landing,z));
    addBench(root,m,offset,{get inside(){
      const front=dir*(lounge.z-z);
      if(width<1)return lounge.active&&Math.abs(lounge.x-x)<.96&&
        Math.abs(lounge.z-z)<.47&&Math.abs(lounge.x-x)>.44;
      return lounge.active&&front>.34&&front<1.48&&Math.abs(lounge.x-x)<width/2+.35;
    }});
  }
  for(const x of [5.6,9.5,17.2,20.2])rest(x,39.08,2.55,Math.PI);
  feature(upper,'seat','Lobby seating',9.5,38.1);
  for(const x of [5.6,9.5,17.2,20.2]){
    block(x,landing+2.12,39.4,1.28,.095,.16,dark);
    block(x,landing+2.058,39.4,1.21,.03,.12,LANTERN);
  }
  // Reading ledge with a low bookcase and task lamp.
  finish.block('timber',2.9,landing+.75,12.69,4.88,.08,.84,0xe1bd89);
  for(const x of [.62,2.9,5.18])block(x,landing+.355,12.69,.09,.71,.74,dark);
  contact(2.9,12.69,4.88,.84,landing,landing+.79);
  upper.furniture.push([2.9,12.69,4.88,.84]);
  for(const x of [1.23,2.91,4.59])rest(x,13.71,.75,Math.PI);
  for(let i=0;i<6;i++){
    const h=.23+(i%3)*.025;
    block(2.26+i*.055,landing+.79+h/2,12.5,.05,h,.18,[0x994535,0x425865,0xad883d][i%3]);
  }
  block(4.87,landing+.816,12.54,.23,.052,.18,dark);
  block(4.87,landing+1.04,12.54,.034,.4,.034,dark);
  block(4.87,landing+1.25,12.67,.14,.06,.36,dark);
  block(4.87,landing+1.212,12.72,.104,.016,.23,LANTERN);
  // WC on the west wall and basin on the south wall. No hot spots
  // behind the leaf. The approach and turning area stay open.
  const china=0xf1efe9;
  fitting(upper,6.42,12.86,.88,.52,.39,china);
  block(6.09,landing+.64,12.86,.26,.50,.54,china);
  block(6.53,landing+.41,12.86,.66,.05,.51,white);
  block(6.56,landing+.44,12.86,.45,.015,.31,0xabbabf);
  block(6.55,landing+.82,12.29,1.03,.045,.055,slate);
  block(6.03,landing+.82,13.39,.055,.045,.86,slate);
  fitting(upper,7.13,15.76,1.25,.65,.82,maple);
  block(7.13,landing+.855,15.76,1.3,.07,.68,china);
  block(7.13,landing+.895,15.71,.71,.014,.37,0xabbabf);
  block(7.13,landing+.98,16,.05,.18,.05,slate);
  block(7.13,landing+1.07,15.91,.05,.05,.22,slate);
  block(7.13,landing+1.65,16.08,.96,1.04,.062,dark);
  block(7.13,landing+1.65,16.039,.88,.96,.024,0xb2ccd0);
  for(const z of [18.6,22.2,25.8,29]){
    table(upper,3,z);
    const drop=landing+2.47;
    block(3,(ceiling+drop)/2,z,.019,ceiling-drop,.019,iron);
    block(3,drop+.13,z,.19,.26,.19,iron);
    block(3,drop,z,.31,.11,.31,iron);
    block(3,drop-.066,z,.267,.023,.267,LANTERN);
  }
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
    block(x,landing+3.58,12.43,6.2,.16,.22,grey);
    block(x,landing+2.12,12.44,5.42,2.78,.05,white);
    for(const z of [14.5,17.6,22.4,25.5,28]){
      block(x,landing+4.93,z,10.9,.18,1.2,granite);
      block(x,landing+4.815,z,8.4,.06,.21,LANTERN);
    }
    block(x,landing+5.11,20.84,11.84,.2,17.32,white);
    contact(x,20.84,11.84,17.32,landing+5.01,landing+5.21,'roof');
    feature(upper,'service','105 · Lectern',25,14);
    fitting(upper,x-3,14,1.1,.78,1.1,maple);
    for(let i=0;i<8;i++)for(const k of [-1,1]){
      const z=16.1+1.53*i;
      upper.furniture.push([x+k*2.42,z,3.24,.52]);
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
    const soffit=f===below?(z>39.4?gallery.y-.22:landing-.22):
      x===17?landing+3.88:x===28?landing+5.01:ceiling;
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
  finish.mount(root,timber);
  // Mounted halls bypass the street host. Keep one fictional reader on
  // this floor using the same registration and retirement as campus cast.
  const readerId='cal_stanley_foyer_mira';
  let reader;
  function dismiss(){
    if(reader&&NPCS[readerId]===reader)retireVisitor(readerId,reader);
    reader=null;
  }
  root.addEventListener('removed',dismiss);
  function meet(location,u,v){
    const id=readerId;
    if(reader&&G.dialogue?.active&&G.dialogue.npcId===id)return;
    if(!location||location.f!==upper||v<30.56||v>39.4||u>32||!root.parent||!G.sys.real){
      if(reader)dismiss();
      return;
    }
    if(reader||G.mode!=='play'||NPCS[id]||DIALOGUES[id]||G.dialogue?.active)return;
    const x=X(13.32,38.16)+offset.x,z=Z(13.32,38.16)+offset.z,y=base+landing;
    if(Math.hypot(u-13.32,v-38.16)<1.35||G.npcs.some(n=>n.id===id||
       n.visible&&Math.abs(n.y-y)<1.9&&Math.hypot(n.x-x,n.z-z)<1.35))return;
    const model={height:1.67,skin:'#ae7556',hair:{style:'bun',color:'#342a23'},
      extras:['backpack'],outfit:{style:'jacket',top:'#33605b'}};
    dressStudent(id,'Mira','study',model,31,{base:'F'});
    const line=['I keep mixing up the two lecture halls.',
      'Look for the red seats in Berdahl. Lau has the sloping side aisle.'];
    const facing=yaw+Math.PI;
    const def={id,name:'Mira',title:'Berkeley student',model,x,y,z,yaw:facing,services:[],
      talk:[{when:null,dialogue:id}],line,routine:{ownDialogue:true,
        move(n){
          if(!G.sys.real||!root.parent){
            if(reader===def)queueMicrotask(()=>{if(reader===def)dismiss()});
            return;
          }
          n.x=n._it.x=x;n.y=n._it.y=y;n.z=n._it.z=z;
          const p=G.player.pos;
          n.yaw=Math.hypot(p.x-x,p.z-z)<3?Math.atan2(p.x-x,p.z-z):facing;
          if(n.humanoid){
            n.humanoid.root.position.set(x,y,z);n.humanoid.root.rotation.y=n.yaw;
          }
        },
        animate(h,dt){
          const pose=G.dialogue?.active&&G.dialogue.npcId===id?'talk':'idle';
          if(h.anim!==pose)h.setAnim(pose);
          h.update(dt,0);
        }
      }};
    reader=NPCS[id]=def;
    DIALOGUES[id]={lines:line.map(text=>[id,text])};
  }
  let last=performance.now(),awake=false;
  function locate(x,z,y){
    if(Math.abs(x-ox)>72||Math.abs(z-oz)>72)return;
    const [u,v]=local(x,z),h=y-base;
    if(u<0||u>51||v<12||v>57.32)return;
    for(const path of flights){
      const t=(v-path.start)/(path.end-path.start);
      if(Math.abs(u-path.x)>path.w/2||t<0||t>1)continue;
      const floor=path.low+t*(path.high-path.low);
      if(Math.abs(h-floor)<1.7){
        const f=path===up&&t>=.5?gallery:path===stair&&t<.5?below:upper;
        return {u,v,floor,f};
      }
    }
    if(Math.abs(h-gallery.y)<1.85&&v>=up.end&&gallery.rooms.some(r=>inside(r,u,v)))
      return {u,v,floor:gallery.y,f:gallery};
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
      if(offset&&(reader||location))meet(location,u,v);
      galleryView.active=location?.f===gallery&&Math.abs(y-base-gallery.y)<.55;
      galleryView.x=u;galleryView.z=v;
      cafeView.active=location?.f===upper&&u<9.72&&v>16.2&&v<30.46;
      cafeView.x=u;cafeView.z=v;
      lounge.active=location?.f===upper&&Math.abs(y-base-landing)<.55;
      lounge.x=u;lounge.z=v;
      viewer106.active=!!location&&in106(u,v);
      viewer106.x=u;viewer106.z=v;viewer106.y=y-base;
      berdahl.inside=!!location&&in105(u,v)&&Math.abs(y-base-landing)<.55;
      berdahl.x=u;berdahl.z=v;
      last=now;awake=near;seating.inside=!!location&&location.f!==gallery&&!viewer106.active&&!berdahl.inside;
      for(const pose of poses)pose(u,v,y-base,near?dt:1);
    }
  }});
}
